/*
 * One pass in the scene (#448): its card, painted from its own print, its clip and its two plies, and the lanyard that
 * moves them. The scene lays it where its printed card is and draws it each frame; materials shared between passes (the
 * stock, the metal) are the scene's.
 */
import { CanvasTexture, CircleGeometry, DoubleSide, Group, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, Texture, Vector3, type Material } from "three";
import { paintPrint, type Pin, type Print } from "./face";
import { BACK, CLIP, EDGE, FACE, FACE_Z, SLOT, cardGeometry, clipModel, clutchModel } from "./models";
import { Lanyard, add, cross, dot, normalise, scale, sub, type Vec3 } from "./physics";
import { Strap } from "./strap";

/** How far the plies open from vertical, each way (DESIGN.md "The staff pass"). PROTOTYPE (Take D, round 12): was 4.5°;
 *  with more strap in view, a little wider, so both plies read as a lanyard's two sides rather than one band. */
const SPREAD = (6 * Math.PI) / 180;

export type Shared = {
  back: Material;
  /** PROTOTYPE (Take D, round 11): the pins' brass, for their clutches on the back. */
  brass: Material;
  /** PROTOTYPE (Take D, round 11): the laminate's finish, for the face and the printed back. */
  look: Look;
  edge: Material;
  metal: Material;
  rivet: Material;
  environment: Texture;
  anisotropy: number;
  /** The generated hologram foil texture when any pass in the stage carries a hologram (#486). */
  foil: HTMLImageElement | null;
  /** The strap's fabric in a colour, shared by every pass on that colour. */
  fabric: (colour: string) => MeshPhysicalMaterial;
};

export class HangingPass {
  readonly card: Mesh;
  readonly clip: Group;
  readonly plies: readonly [Strap, Strap];
  /** The printed card it takes the place of. */
  readonly printed: HTMLElement;
  lanyard!: Lanyard;
  private size = 1;
  private readonly aspect: number;
  private readonly face: MeshPhysicalMaterial;
  private readonly foil: HTMLImageElement | null;
  private readonly textures: [CanvasTexture];
  // PROTOTYPE (Take D, round 12): the hologram is its own disc of foil laid on the print (see holoDisc).
  private readonly holo: Mesh | null;
  // PROTOTYPE (Take D, round 11): the printed back, and the pins with their clutches, which stand on the card.
  private readonly backFace: MeshPhysicalMaterial;
  private readonly backTexture: CanvasTexture;
  private readonly pinned = new Group();
  private readonly shared: Shared;

  static async paint(pass: HTMLElement, shared: Shared) {
    return new HangingPass(pass, await paintPrint(pass, shared.foil), shared);
  }

  private constructor(private readonly pass: HTMLElement, print: Print, shared: Shared) {
    const printed = pass.querySelector<HTMLElement>(".pass__card");
    if (!printed) throw new Error("The pass has no card");
    this.printed = printed;
    this.aspect = print.aspect;
    this.foil = shared.foil;
    this.shared = shared;

    const colour = new CanvasTexture(print.canvas);
    colour.colorSpace = SRGBColorSpace;
    colour.anisotropy = shared.anisotropy;
    this.textures = [colour];
    // A laminated card: satin print under a glossy film.
    // PROTOTYPE (Take D, round 12): the print is plain satin (was metal and thin film over the whole face, by maps that
    // were zero everywhere but the hologram); the hologram is a disc of its own (holoDisc), so the face's shading is cheaper.
    this.face = new MeshPhysicalMaterial({ map: colour, roughness: 0.5, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.18, envMap: shared.environment, envMapIntensity: 0.6 });
    // PROTOTYPE (Take D, round 11): the laminate's finish comes from Look (see scene.ts), and the back is printed.
    laminate(this.face, shared.look);
    this.backTexture = new CanvasTexture(print.back);
    this.backTexture.colorSpace = SRGBColorSpace;
    this.backTexture.anisotropy = shared.anisotropy;
    this.backFace = new MeshPhysicalMaterial({ map: this.backTexture, envMap: shared.environment });
    laminate(this.backFace, shared.look);
    this.backFace.roughness = shared.look.printRoughness;
    const materials: Material[] = [];
    materials[FACE] = this.face;
    materials[BACK] = this.backFace;
    materials[EDGE] = shared.edge;
    this.card = new Mesh(cardGeometry(this.aspect), materials);
    this.card.castShadow = true;
    this.card.matrixAutoUpdate = false;
    this.clip = clipModel(shared.metal, shared.rivet);
    this.clip.matrixAutoUpdate = false;
    const fabric = shared.fabric(getComputedStyle(pass).getPropertyValue("--lanyard").trim() || "#0b6b47");
    this.plies = [new Strap(fabric, -0.6), new Strap(fabric, 0.6)];
    this.card.add(this.pinned);
    this.pin(print.pins);
    this.holo = print.holo ? holoDisc(print.holo, this.aspect, shared) : null;
    if (this.holo) this.card.add(this.holo);
  }

  /**
   * PROTOTYPE (Take D, round 11): Take D's pins as enamel pins on the band: each its drawing, die-cut, standing a little
   * proud of the face on a brass edge, under a glossy enamel coat with its gold parts metal; and behind the card, where
   * each post comes through, its butterfly clutch.
   */
  private pin(pins: Pin[]) {
    this.pinned.children.forEach((part) => part.traverse((mesh) => {
      if (!(mesh instanceof Mesh)) return;
      mesh.geometry.dispose();
      if (mesh.userData.own) [mesh.material].flat().forEach((material: Material & { map?: Texture | null; metalnessMap?: Texture | null }) => { material.map?.dispose(); material.metalnessMap?.dispose(); material.dispose(); });
    }));
    this.pinned.clear();
    const { look, brass, environment } = this.shared;
    for (const pin of pins) {
      const { colour, finish } = enamel(pin.image);
      const x = pin.x - 0.5;
      const y = (0.5 - pin.y) * this.aspect;
      const top = new MeshPhysicalMaterial({ map: colour, metalness: 1, metalnessMap: finish, roughness: 1, roughnessMap: finish, clearcoat: 1, clearcoatRoughness: 0.08, alphaTest: 0.5, envMap: environment, envMapIntensity: look.pinEnv });
      const edge = new MeshStandardMaterial({ map: colour, color: 0x6e5216, metalness: 0.85, roughness: 0.35, alphaTest: 0.5, side: DoubleSide, envMap: environment, envMapIntensity: look.pinEnv });
      const face = new Mesh(new PlaneGeometry(pin.w, pin.h * this.aspect), top);
      face.position.set(x, y, FACE_Z + look.pinLift);
      const rim = new Mesh(new PlaneGeometry(pin.w * 1.05, pin.h * this.aspect * 1.05), edge);
      rim.position.set(x + 0.0012, y - 0.0016, FACE_Z + look.pinLift * 0.35);
      const clutch = clutchModel(brass, pin.w * 0.36);
      clutch.position.set(x, y, -FACE_Z);
      face.userData.own = rim.userData.own = true;
      this.pinned.add(face, rim, clutch);
    }
  }

  get meshes() {
    return [this.card, this.clip, ...this.plies.map((ply) => ply.mesh)];
  }

  /** Hangs the pass at rest with its card's centre at `centre`, `size` units wide, its plies leaving the view at `top`. */
  layout(centre: Vec3, size: number, top: number, facing: 0 | 1 = 0) {
    this.size = size;
    const height = size * this.aspect;
    const hangY = height / 2 - SLOT * size;
    const crimp = add(centre, { x: 0, y: hangY + CLIP * size, z: 0 });
    const rise = top - crimp.y;
    const anchors = [-1, 1].map((side) => ({ x: crimp.x + side * Math.tan(SPREAD) * rise, y: top, z: 0 })) as [Vec3, Vec3];
    this.lanyard = new Lanyard({ anchors, crimp, centre }, { width: size, height, hangY }, facing);
    this.plies.forEach((ply) => (ply.scale = size));
  }

  /** Takes hold of the card at a point on it, in world space. */
  hold(point: Vector3) {
    const local = this.card.worldToLocal(point.clone()).multiplyScalar(this.size);
    this.lanyard.hold({ x: local.x, y: local.y, z: local.z }, { x: point.x, y: point.y, z: point.z });
  }

  draw() {
    const { lanyard, size } = this;
    const { centre, x, y, z } = lanyard.frame();
    place(this.card, x, y, z, centre, size);
    const crimp = lanyard.get(lanyard.crimp);
    const slot = lanyard.get(lanyard.card[0]);
    const up = normalise(sub(crimp, slot));
    const across = normalise(sub(x, scale(up, dot(x, up))));
    place(this.clip, across, up, cross(across, up), crimp, size);
    // PROTOTYPE (Take D, round 14): unheld, the plies let go of the turns wound into them (strap.ts).
    lanyard.plies.forEach((ply, i) => this.plies[i].update(ply.map((index) => lanyard.get(index)), across, !lanyard.held));
  }

  /** PROTOTYPE (Take D, round 14): both plies hang untwisted (the loop draws on until they do). */
  get calm() {
    return this.plies.every((ply) => ply.settled);
  }

  /**
   * PROTOTYPE (Take D, round 14): the card's outline in world space, for the scene's touch targets: its centre and the
   * middles of its top and bottom edges, and its width (world units) as it hangs facing.
   */
  outline() {
    const { centre, y } = this.lanyard.frame();
    const half = (this.size * this.aspect) / 2;
    return { centre, top: add(centre, scale(y, half)), bottom: add(centre, scale(y, -half)), width: this.size };
  }

  /** Paints the card again, for a change of theme (its stock is a step darker in dark). */
  async reprint() {
    const print = await paintPrint(this.pass, this.foil);
    [print.canvas].forEach((image, i) => {
      this.textures[i].image = image;
      this.textures[i].needsUpdate = true;
    });
    // PROTOTYPE (Take D, round 11): the back and the pins too.
    this.backTexture.image = print.back;
    this.backTexture.needsUpdate = true;
    this.pin(print.pins);
  }

  /** PROTOTYPE (Take D, round 11): the card's lower edge, at rest, as a fraction of its width below its centre. */
  get halfHeight() {
    return this.aspect / 2;
  }

  dispose() {
    this.pin([]);
    for (const mesh of this.meshes) mesh.traverse((part) => part instanceof Mesh && part.geometry.dispose());
    this.face.dispose();
    this.backFace.dispose();
    this.backTexture.dispose();
    this.textures.forEach((texture) => texture.dispose());
    if (this.holo) {
      this.holo.geometry.dispose();
      const material = this.holo.material as MeshPhysicalMaterial;
      [material.map, material.roughnessMap, material.iridescenceMap].forEach((texture) => texture?.dispose());
      material.dispose();
    }
  }
}

const basis = new Matrix4();
const v = ({ x, y, z }: Vec3) => new Vector3(x, y, z);

/** Sets an object's matrix from its axes, its origin and its size. */
function place(object: Mesh | Group, x: Vec3, y: Vec3, z: Vec3, at: Vec3, size: number) {
  object.matrix.copy(basis.makeBasis(v(x), v(y), v(z)).scale(new Vector3(size, size, size)).setPosition(at.x, at.y, at.z));
  object.matrixWorldNeedsUpdate = true;
}

/**
 * PROTOTYPE (Take D, round 11): the laminate. The print is satin under a clear film (clearcoat) that carries a soft, moving
 * sheen; Look sets how glossy and how much of the room it shows.
 */
export type Look = {
  /** PROTOTYPE (Take D, round 12): the hologram's light from the room, and its film's thinnest and thickest (nm). */
  holoEnv: number;
  holoFilm: [number, number];
  clearcoat: number;
  clearcoatRoughness: number;
  faceEnv: number;
  printRoughness: number;
  printSpecular: number;
  pinEnv: number;
  pinLift: number;
};

function laminate(material: MeshPhysicalMaterial, look: Look) {
  material.clearcoat = look.clearcoat;
  material.clearcoatRoughness = look.clearcoatRoughness;
  material.envMapIntensity = look.faceEnv;
  // The print itself is ink on paper: it reflects little of the room; the film over it carries the sheen.
  material.specularIntensity = look.printSpecular;
}

/**
 * PROTOTYPE (Take D, round 11): an enamel pin's colour and finish from its drawing. The finish map puts roughness in green
 * and metalness in blue (as three.js reads them): the drawing's gold (its stamped brass) is metal and smoother; its
 * enamel colours are not metal.
 */
function enamel(image: HTMLImageElement) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d")!;
  context.drawImage(image, 0, 0, size, size);
  const finish = document.createElement("canvas");
  finish.width = finish.height = size;
  const paint = finish.getContext("2d")!;
  const data = context.getImageData(0, 0, size, size).data;
  const out = paint.createImageData(size, size);
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const gold = r > 140 && g > 95 && b < 150 && r - b > 60 && r - g < 95 && g - b > 25;
    out.data[i] = 0;
    out.data[i + 1] = gold ? 70 : 115;
    out.data[i + 2] = gold ? 235 : 0;
    out.data[i + 3] = 255;
  }
  paint.putImageData(out, 0, 0);
  const colour = new CanvasTexture(canvas);
  colour.colorSpace = SRGBColorSpace;
  return { colour, finish: new CanvasTexture(finish) };
}

/**
 * PROTOTYPE (Take D, round 12): the hologram, a disc of metal foil laid on the print. Its engraved guilloche (face.ts) sets
 * where it is rougher and how thick its film is, so face-on it shows the silver pattern with a little colour, and as the
 * card turns a band of colour sweeps across it. Only this disc pays for the foil's shading, not the whole face.
 */
function holoDisc(holo: NonNullable<Print["holo"]>, aspect: number, shared: Shared) {
  const colour = new Texture(holo.image);
  colour.colorSpace = SRGBColorSpace;
  colour.anisotropy = shared.anisotropy;
  colour.needsUpdate = true;
  const surface = new CanvasTexture(holo.surface);
  const film = new CanvasTexture(holo.film);
  const material = new MeshPhysicalMaterial({
    map: colour,
    metalness: 1,
    roughness: 1,
    roughnessMap: surface,
    clearcoat: shared.look.clearcoat,
    clearcoatRoughness: shared.look.clearcoatRoughness,
    iridescence: 1,
    iridescenceMap: film,
    iridescenceThicknessMap: film,
    iridescenceThicknessMinimum: shared.look.holoFilm[0],
    iridescenceThicknessMaximum: shared.look.holoFilm[1],
    iridescenceIOR: 1.6,
    envMap: shared.environment,
    envMapIntensity: shared.look.holoEnv,
  });
  material.userData.film = film;
  const disc = new Mesh(new CircleGeometry(holo.r, 48), material);
  disc.position.set(holo.x - 0.5, (0.5 - holo.y) * aspect, FACE_Z + 0.0004);
  return disc;
}
