/*
 * One pass in the scene (#448): its card, painted from its own print, its clip and its two plies, and the lanyard that
 * moves them. The scene lays it where its printed card is and draws it each frame; materials shared between passes (the
 * stock, the metal) are the scene's.
 */
import { CanvasTexture, CircleGeometry, Matrix4, Mesh, MeshPhysicalMaterial, SRGBColorSpace, Texture, Vector3, type Group, type Material } from "three";
import { paintPrint, type Print } from "./face";
import { BACK, CLIP, EDGE, FACE, FACE_Z, SLOT, cardGeometry, clipModel } from "./models";
import { Lanyard, add, cross, dot, normalise, scale, sub, type Vec3 } from "./physics";
import { Strap } from "./strap";

/** How far the plies open from vertical, each way: wide enough that both plies read as a lanyard's two sides rather than one band. */
const SPREAD = 6;

export type Shared = {
  /** The laminate's finish, for the face and the printed back. */
  look: Look;
  edge: Material;
  metal: Material;
  rivet: Material;
  environment: Texture;
  anisotropy: number;
  /** The generated hologram foil texture when any pass in the stage carries a hologram (#486). */
  foil: HTMLImageElement | null;
  /** The strap's fabric, dyed the pass's lanyard colour. */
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
  /** The clip's sideways direction as last drawn, which it keeps when the card comes off it. */
  private across: Vec3 = { x: 1, y: 0, z: 0 };
  private readonly aspect: number;
  private readonly face: MeshPhysicalMaterial;
  private readonly foil: HTMLImageElement | null;
  private readonly faceTexture: CanvasTexture;
  /** The hologram, its own disc of foil laid on the print (see holoDisc). */
  private readonly holo: Mesh | null;
  /** The printed back (DESIGN.md "The staff pass": the drawn back). */
  private readonly backFace: MeshPhysicalMaterial;
  private readonly backTexture: CanvasTexture;

  static async paint(pass: HTMLElement, shared: Shared) {
    const print = await paintPrint(pass, shared.foil);
    // Yield before building geometry and weaving the strap texture so painting and mesh setup stay in separate frames.
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    return new HangingPass(pass, print, shared);
  }

  private constructor(private readonly pass: HTMLElement, print: Print, shared: Shared) {
    const printed = pass.querySelector<HTMLElement>(".pass__card");
    if (!printed) throw new Error("The pass has no card");
    this.printed = printed;
    this.aspect = print.aspect;
    this.foil = shared.foil;

    const colour = new CanvasTexture(print.canvas);
    colour.colorSpace = SRGBColorSpace;
    colour.anisotropy = shared.anisotropy;
    this.faceTexture = colour;
    // A laminated card: satin print under a glossy film, its finish from Look (scene.ts). The hologram is a disc of its
    // own (holoDisc), so only the disc pays for the foil's shading.
    this.face = new MeshPhysicalMaterial({ map: colour, roughness: 0.5, metalness: 0, envMap: shared.environment });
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
    this.holo = print.holo ? holoDisc(print.holo, this.aspect, shared) : null;
    if (this.holo) this.card.add(this.holo);
  }

  get meshes() {
    return [this.card, this.clip, ...this.plies.map((ply) => ply.mesh)];
  }

  /** Hangs the pass at rest with its card's centre at `centre`, `size` units wide, its plies leaving the view at `top`. */
  layout(centre: Vec3, size: number, top: number, facing: 0 | 1 = 0) {
    this.size = size;
    // The plies close up, so they pass between two of the top bar's links (calm.css).
    const spread = parseFloat(getComputedStyle(this.pass).getPropertyValue("--splay")) || SPREAD;
    const height = size * this.aspect;
    const hangY = height / 2 - SLOT * size;
    const crimp = add(centre, { x: 0, y: hangY + CLIP * size, z: 0 });
    const rise = top - crimp.y;
    const anchors = [-1, 1].map((side) => ({ x: crimp.x + side * Math.tan((spread * Math.PI) / 180) * rise, y: top, z: 0 })) as [Vec3, Vec3];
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
    const up = normalise(sub(crimp, lanyard.hook));
    // Off the card, the clip turns back square to the viewer, by whichever side is nearer.
    const level = lanyard.free ? { x: this.across.x < 0 ? -1 : 1, y: 0, z: 0 } : x;
    const side = lanyard.free ? add(scale(this.across, 0.9), scale(level, 0.1)) : level;
    const across = normalise(sub(side, scale(up, dot(side, up))));
    this.across = across;
    place(this.clip, across, up, cross(across, up), crimp, size);
    // Unheld, the plies let go of the turns wound into them (strap.ts).
    lanyard.plies.forEach((ply, i) => this.plies[i].update(ply.map((index) => lanyard.get(index)), across, !lanyard.held || lanyard.free));
  }

  /** Both plies hang untwisted (the loop draws on until they do). */
  get calm() {
    return this.plies.every((ply) => ply.settled);
  }

  /**
   * The card's outline in world space, for the scene's touch targets: its centre and the
   * middles of its top and bottom edges, and its width (world units) as it hangs facing.
   */
  outline() {
    const { centre, y } = this.lanyard.frame();
    const half = (this.size * this.aspect) / 2;
    return { centre, top: add(centre, scale(y, half)), bottom: add(centre, scale(y, -half)), width: this.size };
  }

  /**
   * Paints both faces again, for a change of theme (its stock is a step darker in dark), and shows them if `current` still
   * holds once they are painted. Says whether it did.
   */
  async reprint(current: () => boolean) {
    const print = await paintPrint(this.pass, this.foil, { holo: false });
    if (!current()) return false;
    this.faceTexture.image = print.canvas;
    this.faceTexture.needsUpdate = true;
    this.backTexture.image = print.back;
    this.backTexture.needsUpdate = true;
    return true;
  }

  /** The card's lower edge, at rest, as a fraction of its width below its centre. */
  get halfHeight() {
    return this.aspect / 2;
  }

  dispose() {
    for (const mesh of this.meshes) mesh.traverse((part) => part instanceof Mesh && part.geometry.dispose());
    this.face.dispose();
    this.backFace.dispose();
    this.backTexture.dispose();
    this.faceTexture.dispose();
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
 * The laminate. The print is satin under a clear film (clearcoat) that carries a soft, moving
 * sheen; Look sets how glossy and how much of the room it shows.
 */
export type Look = {
  /** The hologram's light from the room, and its film's thinnest and thickest (nm). */
  holoEnv: number;
  holoFilm: [number, number];
  clearcoat: number;
  clearcoatRoughness: number;
  faceEnv: number;
  printRoughness: number;
  printSpecular: number;
};

function laminate(material: MeshPhysicalMaterial, look: Look) {
  material.clearcoat = look.clearcoat;
  material.clearcoatRoughness = look.clearcoatRoughness;
  material.envMapIntensity = look.faceEnv;
  // The print itself is ink on paper: it reflects little of the room; the film over it carries the sheen.
  material.specularIntensity = look.printSpecular;
}

/**
 * The hologram, a disc of metal foil laid on the print. Its engraved guilloche (face.ts) sets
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
  const disc = new Mesh(new CircleGeometry(holo.r, 48), material);
  disc.position.set(holo.x - 0.5, (0.5 - holo.y) * aspect, FACE_Z + 0.0004);
  return disc;
}
