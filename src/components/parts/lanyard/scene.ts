/*
 * The 3D staff pass (#448): plain three.js over the CSS pass, which stays as the page's print and its fallback. Loaded
 * only when the pass comes into view (lanyard.ts). One canvas covers the stage (the homepage's rail, a Role story's),
 * scrolling with it where the rail scrolls; the card is laid where its CSS card is, at the same size, so nothing moves
 * when the scene takes over. Then it hangs from its two plies, swings once and settles.
 *
 * The strap runs on up past the top of the window, and the card roams: pulled past the strap's
 * stretch it comes off its clip (physics.ts UNCLIP) and goes wherever the pointer does, the canvas reaching to the
 * window's edges while it is out; let go, it flies home to the clip. There the theme switches only when the card is let
 * go still clipped after the cord's click.
 *
 * Handling (DESIGN.md "The staff pass"): only the card as drawn and a band along each ply take a pointer (hit targets laid
 * over them each frame, read by ../press.ts). A tap turns the card over, and the next turns it back; a press that moves
 * takes hold, and the card follows on its strap within reach of where it hangs; pulled down past press.ts's PULL, the
 * cord clicks once, the clip glints and the theme switches. Let go, the card goes home to its face and its place.
 *
 * The light is a small studio (studio()): a soft box high to the left, a strip to the right, a dim room, so the laminate
 * shows a soft sheen that moves as the card turns. The card's shadow falls on a wall behind it, far enough back for the
 * card to turn over, cast only round the card; in the dark the wall takes a faint pool of the same light. The page
 * scrolling past and a mouse brushing by nudge the card a little; the loop then sleeps within seconds.
 */
import {
  AmbientLight,
  BackSide,
  BufferAttribute,
  CanvasTexture,
  Color,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  PMREMGenerator,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  SRGBColorSpace,
  VSMShadowMap,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { HAND_HELD, handlePresses, type Press } from "../press";
import { HangingPass, type Look as Laminate } from "./hanging";
import { FACE_Z, em } from "./models";
import { STEP, type Vec3 } from "./physics";
import { createWebbing, strapMaterial } from "./strap";

/** The camera's vertical field of view: long, so the cards are not distorted near the edges of the view. */
const FOV = 20;
/**
 * A frame that takes longer than this (ms) is drawn on the processor, not a graphics chip. A graphics chip draws the
 * scene in a few ms; CI's headless WebKit, which draws in software and names a GPU, takes about 35 ms at 390 px.
 */
const SLOW = 25;
/** How far the canvas draws below its stage: as far as the rails' clip lets a card hang (opening.css, story.css). At the sides it reaches the window's edges. */
const BLEED = 320;
/** The card's lower edge in pass.css. */
const EDGE = new Color(0xc9c8c1);
/** The arrival: the pass is set swinging as if it had just been hung, mostly a turn and a sway towards the viewer. */
const ARRIVAL = { velocity: { x: 0.22, y: 0, z: 0.55 }, spin: 1.8 };

/**
 * The look, in one place. `wall` is how far behind the card its shadow falls (card widths) and `caster` where the light
 * that casts it comes from (x tall); the shadow's blur grows by `soften` texels for each card width the card swings away
 * from the wall. `hold` is how far the held point may be taken from where it hangs (card widths: either side, down, up);
 * `strapReach` how far past a ply's edge a press still takes the strap (px); `click` how far the strap gives when the
 * cord clicks (card widths).
 */
const LOOK = {
  exposure: 1.7,
  key: 2.1,
  ambient: 0.05,
  room: 1,
  softbox: 10.5,
  strip: 2.2,
  front: 1,
  clearcoat: 0.55,
  clearcoatRoughness: 0.4,
  faceEnv: 1.5,
  printRoughness: 0.62,
  printSpecular: 0.25,
  metalEnv: 2,
  strapEnv: 2,
  wall: 0.62,
  caster: [-0.2, 0.3, 1.4] as const,
  casterBias: -0.001,
  shadow: { light: 0.24, dark: 0.55 },
  blur: 14,
  soften: 70,
  pool: 0.075,
  strapReach: 10,
  click: 0.07,
  holoEnv: 2.4,
  holoFilm: [280, 820] as [number, number],
  blurSamples: 32,
  /** How big the dark theme's pool of light is (card widths, at most). */
  poolSize: 2.6,
  /** In the dark, an even light on the strap's dyed weave, so it reads as a lit lanyard against the dark ground. */
  strapGlowDark: 0.8,
  /** The shadow's map: how many texels make a card width, and the most a side. */
  shadowTexels: 85,
  shadowMost: 1024,
};

export type Mount = {
  stage: HTMLElement;
  pass: HTMLElement;
  textures: { webbing: HTMLImageElement; foil: HTMLImageElement | null };
  /** The face the flat pass shows now, which the card starts on: 0 the front, 1 the back. */
  facing: () => 0 | 1;
  isWanted: () => boolean;
  onReady: () => void;
  onHide: () => void;
  onContextLost: () => void;
  /** A tap on a card. */
  onTap: () => void;
  /** The cord clicked: a card pulled down far enough. */
  onPull: () => void;
};

export type LanyardScene = {
  /** Turns the card over (+1 one way, -1 the other; by default the way that unwinds the strap). Returns the face now shown. */
  turn: (direction?: 1 | -1) => 0 | 1;
  /** The focus ring on the card as drawn, or not. */
  ring: (on: boolean) => void;
  dispose: () => void;
};

export async function mountLanyard({ stage, pass: element, textures, facing, isWanted, onReady, onHide, onContextLost, onTap, onPull }: Mount): Promise<LanyardScene | undefined> {
  const { webbing: webbingImage, foil: foilImage } = textures;

  // The canvas reaches the window's sides, and multisampling resolves all of it every frame: at twice the pixels it cost
  // six times the frame (37 ms against 6). On a 2x screen the pixels themselves smooth the card's edges, so it is kept
  // for 1x screens, where the canvas has a quarter of the pixels.
  const renderer = new WebGLRenderer({ antialias: window.devicePixelRatio < 2, alpha: true, failIfMajorPerformanceCaveat: true });
  // Skip synchronous getProgramInfoLog / getShaderInfoLog IPC stalls on every new shader program.
  renderer.debug.checkShaderErrors = false;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = LOOK.exposure;
  renderer.shadowMap.enabled = true;
  // Variance shadows blur into a wide penumbra, like the CSS pass's soft shadows; only the backdrop receives them.
  renderer.shadowMap.type = VSMShadowMap;
  const canvas = renderer.domElement;
  canvas.className = "lanyard__scene";
  canvas.setAttribute("aria-hidden", "true");
  // The canvas draws past the stage, so a card swung to the side is never cut at the stage's edge, and takes no pointer,
  // so the page beside it scrolls and its text stays live. A pointer meets only the targets laid over the card as drawn
  // and along each ply (place()).
  const target = (part: "card" | "strap") => {
    const element = document.createElement("div");
    element.className = "lanyard__hit";
    element.dataset.part = part;
    element.setAttribute("aria-hidden", "true");
    return element;
  };
  const hits = [target("card"), target("strap"), target("strap")] as const;
  // The focus ring, drawn round the card where the scene has put it.
  const SVG = "http://www.w3.org/2000/svg";
  const ringSvg = document.createElementNS(SVG, "svg");
  ringSvg.setAttribute("class", "lanyard__ring");
  ringSvg.setAttribute("aria-hidden", "true");
  const ringPath = document.createElementNS(SVG, "path");
  ringSvg.append(ringPath);

  const scene = new Scene();
  let environment: ReturnType<PMREMGenerator["fromScene"]>["texture"] | null = null;
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  // The key stays high to the left, where its highlight keeps off the print. The shadow comes from its own light, which
  // adds none, cast from nearer the viewer, so it sits close under the card on a wall far enough back for it to turn.
  const key = new DirectionalLight(0xffffff, LOOK.key);
  const caster = new DirectionalLight(0xffffff, 0);
  caster.castShadow = true;
  caster.shadow.radius = LOOK.blur;
  caster.shadow.blurSamples = LOOK.blurSamples;
  // Without a little bias the wall shadows itself in a fine grain where the light meets it this squarely.
  caster.shadow.bias = LOOK.casterBias;
  scene.add(key, key.target, caster, caster.target, new AmbientLight(0xffffff, LOOK.ambient));

  const shadow = new ShadowMaterial();
  // The blur falls away in a straight line, so its far side would show as a faint outline: the shadow eases
  // out instead, and has no edge anywhere.
  shadow.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("opacity * ( 1.0 - getShadowMask() )", "opacity * smoothstep( 0.0, 1.0, 1.0 - getShadowMask() )");
  };
  const backdrop = new Mesh(new PlaneGeometry(1, 1), shadow);
  backdrop.receiveShadow = true;
  backdrop.position.z = -LOOK.wall;
  backdrop.renderOrder = 1;
  scene.add(backdrop);
  // In the dark, the light's pool on the wall behind the card.
  const poolTexture = new CanvasTexture(radial());
  const poolMaterial = new MeshBasicMaterial({ map: poolTexture, transparent: true, depthWrite: false, toneMapped: false, opacity: LOOK.pool / 0.1 });
  const pool = new Mesh(new PlaneGeometry(1, 1), poolMaterial);
  pool.position.z = -LOOK.wall - 0.001;
  pool.renderOrder = 0;
  scene.add(pool);

  // The card's edge (the white core between two films: satin, a touch glossy), the clip's
  // nickel-plated steel, brushed along it, and the darker steel of its rivet, lit more by the room than the card is.
  const edge = new MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  const metal = new MeshPhysicalMaterial({ color: 0xb9bcc3, metalness: 1, roughness: 0.24, anisotropy: 0.6, envMapIntensity: LOOK.metalEnv });
  const rivet = new MeshPhysicalMaterial({ color: 0x55565c, metalness: 1, roughness: 0.4, envMapIntensity: 1 });
  const look: Laminate = {
    holoEnv: LOOK.holoEnv,
    holoFilm: LOOK.holoFilm,
    clearcoat: LOOK.clearcoat,
    clearcoatRoughness: LOOK.clearcoatRoughness,
    faceEnv: LOOK.faceEnv,
    printRoughness: LOOK.printRoughness,
    printSpecular: LOOK.printSpecular,
  };
  let fabric: MeshPhysicalMaterial | null = null;
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  let webbing: ReturnType<typeof createWebbing> | null = null;
  let hanging: HangingPass | null = null;
  const lost = () => onContextLost();

  const cleanupInit = () => {
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.remove();
    hits.forEach((element) => element.remove());
    ringSvg.remove();
    hanging?.dispose();
    backdrop.geometry.dispose();
    pool.geometry.dispose();
    poolTexture.dispose();
    [edge, metal, rivet, shadow, poolMaterial].forEach((material) => material.dispose());
    fabric?.map?.dispose();
    fabric?.dispose();
    webbing?.normalMap.dispose();
    environment?.dispose();
    renderer.dispose();
    renderer.getContext().getExtension("WEBGL_lose_context")?.loseContext();
  };

  try {
    // Split WebGL context creation, PMREM prefiltering, webbing relief and card painting across frames so setup never forms one long task.
    await nextFrame();
    if (!isWanted()) {
      cleanupInit();
      return undefined;
    }
    const pmrem = new PMREMGenerator(renderer);
    const room = studio();
    // Kick off studio and cubemap shader compilation and flush to the GPU process so Metal links them off-thread.
    renderer.compile(room, camera);
    pmrem.compileCubemapShader();
    renderer.getContext().flush();
    await nextFrames(3);
    if (!isWanted()) {
      pmrem.dispose();
      cleanupInit();
      return undefined;
    }
    environment = pmrem.fromScene(room, 0.035).texture;
    pmrem.dispose();
    scene.environment = environment;
    scene.environmentIntensity = LOOK.room * 0.4;
    metal.envMap = environment;
    rivet.envMap = environment;

    await nextFrame();
    if (!isWanted()) {
      cleanupInit();
      return undefined;
    }
    webbing = createWebbing(webbingImage, anisotropy);
    const loadedWebbing = webbing;
    const dyed = (colour: string) => {
      fabric = strapMaterial(colour, loadedWebbing, anisotropy);
      // The dyed yarn takes the room's light on its shaded side too, and in the dark glows evenly (shade()).
      fabric.envMapIntensity = LOOK.strapEnv;
      fabric.emissiveMap = fabric.map;
      return fabric;
    };
    await nextFrame();
    if (!isWanted()) {
      cleanupInit();
      return undefined;
    }
    hanging = await HangingPass.paint(element, { edge, metal, rivet, look, environment, anisotropy, foil: foilImage, fabric: dyed });
    if (!isWanted()) {
      cleanupInit();
      return undefined;
    }
    scene.add(...hanging.meshes);
    // Yield before the first shader compile and render so painting the card texture does not chain into GPU upload.
    await nextFrame();
    if (!isWanted()) {
      cleanupInit();
      return undefined;
    }
  } catch (error) {
    cleanupInit();
    throw error;
  }
  const pass = hanging;

  // Laying out: the stage's pixels map to world units at the card's plane, where its width is 1 (`view.unit` px). Where the
  // stage scrolls sideways (the homepage's rail on a phone), the canvas spans all it scrolls through. `top` is how far
  // the canvas reaches above the stage (to the page's own top).
  let view = { width: 0, height: 0, unit: 0, left: 0, right: 0, bottom: 0, top: 0 };
  const measure = () => ({ width: contentWidth(), height: stage.clientHeight, unit: pass.printed.offsetWidth, ...bleed() });
  // The canvas and the hit targets overflow the stage at its last size, so they are taken out of the measure: a narrower
  // stage shrinks them. A stage that doesn't scroll is its own width: the tilted card pokes past it.
  const contentWidth = () => {
    if (getComputedStyle(stage).overflowX === "visible") return stage.clientWidth;
    const was = [canvas.style.width, ringSvg.style.width, ...hits.map((element) => element.style.display)];
    canvas.style.width = ringSvg.style.width = "0";
    hits.forEach((element) => (element.style.display = "none"));
    const width = stage.scrollWidth;
    [canvas.style.width, ringSvg.style.width] = was;
    hits.forEach((element, i) => (element.style.display = was[2 + i]));
    return width;
  };
  // The nearest ancestor that clips the sides, and the nearest that clips the top (the page's main clips only its sides, so
  // a strap runs on up behind the bar); the window's sides and the page's top when none does.
  const clipBounds = () => {
    let sides: DOMRect | undefined;
    let above: DOMRect | undefined;
    for (let at = stage.parentElement; at && at !== document.documentElement && !(sides && above); at = at.parentElement) {
      const { overflowX, overflowY } = getComputedStyle(at);
      if (overflowX !== "visible") sides ??= at.getBoundingClientRect();
      if (overflowY !== "visible") above ??= at.getBoundingClientRect();
    }
    return { left: sides?.left ?? 0, right: sides?.right ?? document.documentElement.clientWidth, top: above?.top ?? -window.scrollY };
  };
  // How far the canvas draws past the stage: to its clipping bounds (the window's sides or enclosing panel), never past
  // them, BLEED below, its rise above, and not at all sideways where the stage scrolls sideways itself.
  const bleed = () => {
    const style = getComputedStyle(stage);
    // The canvas starts at the top of what the pass hangs in, the page or the panel that clips it, so the strap is never
    // seen to begin.
    const rise = stage.getBoundingClientRect().top - clipBounds().top;
    const top = Math.max(0, Math.round(rise || 0));
    if (style.overflowX !== "visible") return { left: 0, right: 0, bottom: 0, top };
    const { left, right } = stage.getBoundingClientRect();
    const bounds = clipBounds();
    const side = (room: number) => Math.max(0, Math.floor(room));
    return { left: side(left - bounds.left), right: side(bounds.right - right), bottom: BLEED, top };
  };
  const size = () => ({ width: view.left + view.width + view.right, height: view.top + view.height + view.bottom });
  // The canvas as drawn: the size above, and while the card is out, on down to the window's foot. The camera's view is
  // the size above either way (fit()), so nothing in the scene moves when the canvas grows.
  let reach = 0;
  const shown = () => ({ width: size().width, height: size().height + reach });
  // A point in the stage, in world units: the camera looks at the middle of the canvas, which reaches past the stage.
  const toWorld = (x: number, y: number): Vec3 => {
    const { width, height } = size();
    return { x: (view.left + x - width / 2) / view.unit, y: (height / 2 - view.top - y) / view.unit, z: 0 };
  };

  // The state the draw reads: the caster's offset from the card, the canvas's top edge in world units.
  let texelsPerCard = 100;
  const castFrom = new Vector3();
  let canvasTop = 1;
  let shadowBase: number = LOOK.shadow.light;
  let ringOn = false;
  let glint = 0;
  const point = new Vector3();

  function prepareLayout(arrive: boolean) {
    view = measure();
    const { width, height } = size();
    reach = 0;
    renderer.setSize(width, height);
    camera.clearViewOffset();
    canvas.style.left = `${-view.left}px`;
    canvas.style.top = `${-view.top}px`;
    ringSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    Object.assign(ringSvg.style, { left: `${-view.left}px`, top: `${-view.top}px`, width: `${width}px`, height: `${height}px` });
    const tall = height / view.unit;
    const wide = width / view.unit;
    camera.aspect = width / height;
    camera.position.set(0, 0, tall / 2 / Math.tan((FOV * Math.PI) / 360));
    camera.far = camera.position.z + 20;
    camera.updateProjectionMatrix();

    key.position.set(-tall * 0.5, tall * 0.9, tall * 1.4);
    castFrom.set(tall * LOOK.caster[0], tall * LOOK.caster[1], tall * LOOK.caster[2]);
    canvasTop = tall / 2;
    Object.assign(caster.shadow.camera, { near: 0.1, far: tall * 4 });
    lightAll(wide, tall);

    const card = pass.printed;
    const { left, top } = offsetWithin(card, stage);
    const centre = toWorld(left + card.offsetWidth / 2, top + card.offsetHeight / 2);
    // A card already turned over stays turned over when it is laid out again; at first it shows what the flat pass shows.
    pass.layout(centre, 1, tall / 2 + 0.3, pass.lanyard ? pass.lanyard.facing : facing());
    if (arrive) pass.lanyard.push(ARRIVAL.velocity, ARRIVAL.spin);
    // The pool of light sits behind the card, a little up and to the light's side, never larger than the canvas has room
    // for round the card, so it never meets the canvas's edge.
    const room = 2 * Math.min(tall / 2 - centre.y, centre.y + tall / 2, wide / 2 + Math.abs(centre.x)) * 0.94;
    const across = Math.min(LOOK.poolSize, room);
    pool.scale.set(across, across, 1);
    pool.position.set(centre.x - across * 0.03, centre.y + across * 0.03, pool.position.z);
  }

  function layout(arrive: boolean) {
    prepareLayout(arrive);
    draw(true);
  }

  /** Grows the canvas down to the window's foot (`out`), or puts it back, without moving anything in the scene. */
  function fit(out: boolean) {
    const { width, height } = size();
    const foot = window.innerHeight - canvas.getBoundingClientRect().top;
    const next = out ? Math.max(0, Math.ceil(foot - height)) : 0;
    if (next === reach) return;
    reach = next;
    renderer.setSize(width, height + reach);
    if (reach) camera.setViewOffset(width, height, 0, 0, width, height + reach);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  /**
   * One light covers everywhere it can go: the canvas and a window's height below it. Nothing about
   * the shadow follows the card, so it has no edge to show, at rest or in the hand.
   */
  function lightAll(wide: number, tall: number) {
    const below = window.innerHeight / view.unit;
    const across = wide + 2;
    const high = tall + below + 2;
    const density = Math.min(LOOK.shadowTexels, LOOK.shadowMost / Math.max(across, high));
    caster.shadow.map?.dispose();
    caster.shadow.map = null;
    caster.shadow.mapPass?.dispose();
    caster.shadow.mapPass = null;
    caster.shadow.mapSize.set(Math.round(across * density), Math.round(high * density));
    // VSM's blur is in shadow-map texels; this many texels make one card width.
    texelsPerCard = density;
    Object.assign(caster.shadow.camera, { left: -across / 2, right: across / 2, top: high / 2, bottom: -high / 2 });
    caster.shadow.camera.updateProjectionMatrix();
    caster.target.position.set(0, -below / 2, 0);
    caster.position.copy(castFrom).add(caster.target.position);
    caster.target.updateMatrixWorld();
  }

  /** The wall round all that casts a shadow now, well past where each fades, and on past the canvas's top. */
  function wallBehind() {
    const { lanyard } = pass;
    const box = { left: Infinity, right: -Infinity, bottom: Infinity };
    for (let index = 0; index < lanyard.pos.length; index += 3) {
      box.left = Math.min(box.left, lanyard.pos[index]);
      box.right = Math.max(box.right, lanyard.pos[index]);
      box.bottom = Math.min(box.bottom, lanyard.pos[index + 1]);
    }
    const margin = 1.3;
    const top = canvasTop + margin;
    backdrop.scale.set(box.right - box.left + 2 * margin, top - box.bottom + margin, 1);
    backdrop.position.set((box.left + box.right) / 2, (top + box.bottom - margin) / 2, -LOOK.wall);
  }

  function draw(resetHits = false) {
    pass.draw();
    // The shadow softens and fades as the card swings away from the wall; the clip glints when the cord clicks; the
    // ring and the hit targets follow the card.
    const centre = pass.lanyard.cardCentre();
    const away = Math.max(0.02, centre.z + LOOK.wall);
    caster.shadow.radius = (LOOK.blur + LOOK.soften * 0.5 * (away - LOOK.wall)) * (texelsPerCard / 100);
    shadow.opacity = shadowBase * Math.min(1.15, Math.sqrt(LOOK.wall / away));
    wallBehind();
    const shine = glint ? Math.max(0, 1 - (performance.now() - glint) / 380) : 0;
    metal.emissive.setScalar(0.55 * shine * shine);
    if (!shine) glint = 0;
    renderer.render(scene, camera);
    if (ringOn) traceRing();
    place(resetHits, resetHits);
  }

  // A point in world space, in the stage's pixels.
  const onStage = new Vector3();
  const stagePoint = (at: Vec3) => {
    const { width, height } = shown();
    onStage.set(at.x, at.y, at.z).project(camera);
    return { x: ((onStage.x + 1) / 2) * width - view.left, y: ((1 - onStage.y) / 2) * height - view.top };
  };
  // Whether the card is back where it rests, squarely on its face (within 2 px and a degree).
  const placed = () => {
    const { lanyard } = pass;
    const now = stagePoint(lanyard.cardCentre());
    const rest = stagePoint(lanyard.home);
    return !lanyard.held && !lanyard.free && Math.hypot(now.x - rest.x, now.y - rest.y) <= 2 && Math.abs(lanyard.turned - lanyard.settlesOn) <= Math.PI / 180;
  };
  // Base dimensions of each hit target, set on layout so per-frame updates use transform alone and never trigger Layout.
  const hitBase = hits.map(() => ({ w: 0, h: 0 }));
  let lastPlaced = { x: NaN, y: NaN, a: NaN };
  const lay = (index: number, a: { x: number; y: number }, b: { x: number; y: number }, wide: number, reset: boolean) => {
    const element = hits[index];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const long = Math.max(1, Math.hypot(dx, dy));
    const angle = Math.atan2(-dx, dy);
    const base = hitBase[index];
    if (reset || !base.h) {
      base.w = wide;
      base.h = long;
      element.style.width = `${wide.toFixed(1)}px`;
      element.style.height = `${long.toFixed(1)}px`;
      element.style.transform = `translate3d(${((a.x + b.x) / 2 - wide / 2).toFixed(1)}px, ${((a.y + b.y) / 2 - long / 2).toFixed(1)}px, 0) rotate(${angle.toFixed(4)}rad)`;
      return;
    }
    const sy = long / base.h;
    element.style.transform = `translate3d(${((a.x + b.x) / 2 - base.w / 2).toFixed(1)}px, ${((a.y + b.y) / 2 - base.h / 2).toFixed(1)}px, 0) rotate(${angle.toFixed(4)}rad) scaleY(${sy.toFixed(4)})`;
  };
  /**
   * Lays the hit targets over the card and its plies as drawn, in the stage's pixels: the card's outline (as wide as the
   * card however far it has turned, so a second tap lands mid-turn; as tall and as leaning as drawn), and each ply from
   * the stage's top edge to the card's slot, the ply's width and LOOK.strapReach either side. Skips DOM writes during
   * small passive sway so WebGL frames never force full-document layerization; exact on layout, drag, focus and settle.
   */
  function place(reset = false, force = false) {
    const { top, bottom } = pass.outline();
    const topPt = stagePoint(top);
    const botPt = stagePoint(bottom);
    const cx = (topPt.x + botPt.x) / 2;
    const cy = (topPt.y + botPt.y) / 2;
    const angle = Math.atan2(-(botPt.x - topPt.x), botPt.y - topPt.y);
    if (!reset && !force && !presses.pressed && !pass.lanyard.free && !ringOn && Math.hypot(cx - lastPlaced.x, cy - lastPlaced.y) < 3 && Math.abs(angle - lastPlaced.a) < 0.03) {
      return;
    }
    lastPlaced = { x: cx, y: cy, a: angle };
    lay(0, topPt, botPt, view.unit, reset);
    const { lanyard } = pass;
    const slot = stagePoint(lanyard.hook);
    const wide = view.unit * em + 2 * LOOK.strapReach;
    lanyard.plies.forEach((ply, i) => {
      // From the crimp up the ply to where it crosses the stage's top edge (above it the page is the page's).
      let from = stagePoint(lanyard.get(ply[0]));
      let end = from;
      for (let k = 1; k < ply.length; k++) {
        const next = stagePoint(lanyard.get(ply[k]));
        if (next.y <= 0) {
          const u = from.y === next.y ? 0 : from.y / (from.y - next.y);
          end = { x: from.x + (next.x - from.x) * u, y: 0 };
          break;
        }
        end = from = next;
      }
      lay(1 + i, end, slot, wide, reset);
    });
  }

  function traceRing() {
    const { width, height } = shown();
    const out = 5 / view.unit;
    pass.card.updateMatrixWorld();
    const d = roundedOutline(0.5 + out, pass.halfHeight + out, 0.8 * em + out)
      .map(([x, y], i) => {
        point.set(x, y, FACE_Z).applyMatrix4(pass.card.matrixWorld).project(camera);
        return `${i ? "L" : "M"}${(((point.x + 1) / 2) * width).toFixed(1)} ${(((1 - point.y) / 2) * height).toFixed(1)}`;
      })
      .join("");
    ringPath.setAttribute("d", `${d}Z`);
  }

  // The loop: fixed steps, drawn each frame while the stage is in view and something is moving.
  let frame = 0;
  let last = 0;
  let owed = 0;
  const startRect = stage.getBoundingClientRect();
  let visible = startRect.top < window.innerHeight && startRect.bottom > 0;
  let lift = 0;
  let out = false;
  // A card off its clip is drawn all the way home, even when the stage it hangs in has scrolled away.
  const live = () => visible || pass.lanyard.free;
  const run = () => {
    if (frame || !live()) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  function tick(now: number) {
    frame = 0;
    owed = Math.min(owed + (now - last) / 1000, 8 * STEP);
    last = now;
    // No card is held without a press: one found held (by any path) is let go.
    if (!presses.pressed && pass.lanyard.held) pass.lanyard.release(pass.lanyard.settlesOn);
    while (owed >= STEP) {
      pass.lanyard.step();
      owed -= STEP;
    }
    // The clip glints as it lets the card go, and as it catches it.
    if (out !== pass.lanyard.free) {
      out = pass.lanyard.free;
      glint = performance.now();
    }
    draw();
    // A glint still fading or a strap still unwinding keeps it going. Off screen the loop ends here; the observer starts
    // it again when the stage returns.
    const moving = !!glint || !pass.lanyard.asleep || !pass.calm;
    // Back in its place, the card goes back under the page's next section, which it no longer reaches.
    if (!presses.pressed && (!moving || placed())) {
      clearTimeout(lift);
      delete stage.dataset.held;
      if (reach) {
        fit(false);
        draw();
      }
    }
    if (!moving) place(false, true);
    if (live() && moving) frame = requestAnimationFrame(tick);
  }

  // Holding a card: the point pressed follows the pointer in the card's plane until let go, within reach of where it
  // is; let go, the card settles on the face it had when the press began (`side`).
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const plane = new Plane(new Vector3(0, 0, 1), 0);
  const hit = new Vector3();
  const aim = (x: number, y: number) => {
    const box = canvas.getBoundingClientRect();
    raycaster.setFromCamera(pointer.set(((x - box.left) / box.width) * 2 - 1, -((y - box.top) / box.height) * 2 + 1), camera);
  };
  type Hold = { point: Vector3; offset: Vector3; side: number };
  let held: Hold | null = null;

  /** Where a press takes hold: the point of the card under it, or (on the strap, or a card turned edge-on) the slot, or the card's middle. */
  const takeHold = (press: Press) => {
    const { lanyard } = pass;
    if (press.target.dataset.part === "strap") {
      const slot = lanyard.get(lanyard.card[0]);
      return new Vector3(slot.x, slot.y, slot.z);
    }
    aim(press.x, press.y);
    pass.card.updateMatrixWorld();
    const found = raycaster.intersectObject(pass.card, false)[0];
    if (found) return found.point.clone();
    const centre = lanyard.cardCentre();
    return new Vector3(centre.x, centre.y, centre.z);
  };

  /** Where the press took hold, and how: worked out where it lands, before the card moves under it. */
  const grip = (press: Press): Hold => {
    const at = takeHold(press);
    aim(press.x, press.y);
    plane.constant = -at.z;
    const offset = raycaster.ray.intersectPlane(plane, hit) ? at.clone().sub(hit) : new Vector3();
    return { point: at, offset, side: pass.lanyard.settlesOn };
  };
  let gripped: Hold | null = null;

  const presses = handlePresses(
    hits,
    () => view.unit,
    {
      begin: (press) => {
        gripped = grip(press);
        // A finger landing on the card presses it back a little: it is there to take. Not on the strap, where the push
        // tipped the card back over its slot as the pull took hold.
        if (press.kind !== "touch" || press.target.dataset.part === "strap") return;
        pass.lanyard.nudge({ x: 0, y: 0, z: -0.2 });
        run();
      },
      hold: (press) => {
        if (!gripped) return;
        held = gripped;
        plane.constant = -held.point.z;
        pass.hold(held.point);
        stage.dataset.holding = press.target.dataset.part;
        // Held, the card is lifted over the page's next section (pass.css), until it is home.
        clearTimeout(lift);
        stage.dataset.held = "";
        fit(true);
        draw();
        run();
      },
      // A finger that has rested on it has hold of it: the card gives under it, so the hand knows.
      rest: () => {
        pass.lanyard.nudge({ x: 0, y: 0.05, z: -0.45 });
        run();
      },
      move: (_press, x, y) => {
        if (!held) return;
        aim(x, y);
        if (!raycaster.ray.intersectPlane(plane, hit)) return;
        hit.add(held.offset);
        pass.lanyard.move({ x: hit.x, y: hit.y, z: hit.z });
      },
      // The cord clicks once: the strap gives a little more at once, the clip glints, the lights change. The card is still
      // held, and goes home when let go; the lights wait for it to be let go still clipped (release).
      pull: () => {
        if (!held || pass.lanyard.free) return;
        pass.lanyard.click(LOOK.click);
        glint = performance.now();
      },
      tap: onTap,
      release: (_press, lifted) => {
        delete stage.dataset.holding;
        if (!held) return;
        const clicked = pass.lanyard.release(held.side);
        if (lifted && clicked) onPull();
        held = gripped = null;
        run();
        // Back under the page's next section once home (tick()), or after 4 s whatever happens.
        clearTimeout(lift);
        lift = window.setTimeout(() => delete stage.dataset.held, 4000);
      },
    },
    HAND_HELD,
  );

  // The reader's draught. The page scrolling past sways the card a little, and a mouse moving close by brushes it; both
  // are small, and neither runs with reduced motion (the scene is not there).
  let scrolled = window.scrollY;
  let draught = 0;
  let brush = { x: 0, y: 0, t: 0 };
  const settled = () => visible && !presses.pressed;
  const breathe = () => {
    draught = 0;
    const dy = window.scrollY - scrolled;
    scrolled = window.scrollY;
    if (!settled() || !dy) return;
    const k = Math.max(-1, Math.min(1, dy / 60));
    pass.lanyard.nudge({ x: 0, y: 0, z: -0.09 * k }, 0.1 * k);
    run();
  };
  const onScroll = () => {
    if (!settled() || draught) return;
    draught = requestAnimationFrame(breathe);
  };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !settled()) return;
    const now = performance.now();
    const vx = brush.t ? (event.clientX - brush.x) / Math.max(8, now - brush.t) : 0;
    brush = { x: event.clientX, y: event.clientY, t: now };
    const box = pass.printed.getBoundingClientRect();
    const near = event.clientX > box.left - 70 && event.clientX < box.right + 70 && event.clientY > box.top - 90 && event.clientY < box.bottom + 50;
    const over = event.clientX > box.left && event.clientX < box.right && event.clientY > box.top && event.clientY < box.bottom;
    if (!near || over || Math.abs(vx) < 0.2) return;
    const k = Math.max(-1, Math.min(1, vx / 2.5));
    pass.lanyard.nudge({ x: 0.03 * k, y: 0, z: -0.03 * Math.abs(k) }, -0.12 * k);
    run();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });

  // Off screen the loop stops; a resize lays the pass out again at rest; a theme change reprints the card stock.
  // Observed only after initial shader warm-up and timing complete so tick() cannot preempt staged compilation.
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) return;
    scrolled = window.scrollY;
    if (!!glint || !pass.lanyard.asleep || !pass.calm) run();
  });
  // The stage resizing, or the window around it (which moves the stage and so how far the canvas reaches past it), lays
  // the pass out again, and a press on the old layout ends; if a media query hides the stage (`0×0`), dispose it and
  // let `useLanyard` re-arm for when it returns. Observing reports the stage's size once at the start, so only a real
  // change re-lays out.
  let resizing = 0;
  const relayout = () => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => {
      const next = measure();
      if (!next.width || !next.height || !next.unit) {
        onHide();
        return;
      }
      if ((["width", "height", "unit", "left", "right", "bottom", "top"] as const).every((key) => next[key] === view[key])) return;
      presses.letGo();
      layout(false);
    });
  };
  const resized = new ResizeObserver(relayout);
  const shade = () => {
    const dark = getComputedStyle(document.documentElement).getPropertyValue("--dark").trim() === "1";
    shadowBase = dark ? LOOK.shadow.dark : LOOK.shadow.light;
    shadow.color.set(dark ? 0x000000 : 0x1e1c16);
    pool.visible = dark;
    fabric?.emissive.setScalar(dark ? LOOK.strapGlowDark : 0);
    const stock = getComputedStyle(pass.printed).getPropertyValue("--stock-end").trim() || "#f5f4f0";
    edge.color.set(stock).lerp(EDGE, 0.6);
    // The card's sides face away from every light: so they carry a little of their own, so the thin line of
    // them seen past the print reads as white board, not a black hair.
    edge.emissive.set(EDGE).multiplyScalar(dark ? 0.3 : 0.45);
  };
  // A theme change shades the scene at once and prints the card again once its stock has settled: with motion on, the
  // palette crossfades while the root carries data-theme-changing (theme.ts), so the print waits for that mark to go.
  // Only the latest print is shown, and none once the scene is gone; a print that fails keeps the last one.
  let disposed = false;
  let printing = 0;
  const rethemed = async () => {
    shade();
    draw();
    // A newer change outdates any print still being made.
    const run = ++printing;
    if (document.documentElement.hasAttribute("data-theme-changing")) return;
    const shown = await pass.reprint(() => !disposed && run === printing).catch(() => false);
    if (!shown) return;
    shade();
    draw();
  };
  const themed = new MutationObserver(() => void rethemed());
  themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-theme-changing"] });
  const scheme = window.matchMedia("(prefers-color-scheme: dark)");
  const schemeChanged = () => void rethemed();
  scheme.addEventListener("change", schemeChanged);

  const dispose = () => {
    disposed = true;
    cancelAnimationFrame(frame);
    cancelAnimationFrame(resizing);
    cancelAnimationFrame(draught);
    presses.dispose();
    clearTimeout(lift);
    delete stage.dataset.held;
    delete stage.dataset.holding;
    seen.disconnect();
    resized.disconnect();
    window.removeEventListener("resize", relayout);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onPointer);
    themed.disconnect();
    scheme.removeEventListener("change", schemeChanged);
    cleanupInit();
  };

  // If a resize/rotation hid the stage while textures or cards were loading, abandon the mount without dividing by zero.
  const initial = measure();
  if (!initial.width || !initial.height || !initial.unit) {
    dispose();
    return undefined;
  }

  shade();
  // Keep the canvas hidden across async shader compilation and the frame-cost check so it fades in cleanly on onReady().
  canvas.style.visibility = "hidden";
  stage.append(canvas, ...hits, ringSvg);
  prepareLayout(true);
  pass.draw();
  wallBehind();
  await nextFrame();
  if (!isWanted()) {
    dispose();
    return undefined;
  }
  // Compile each material group on its own frame, flush so Metal links them off-thread, then split the first uniform
  // reflection + texture upload pass from the VSM shadow-map pass so no single frame stalls past budget.
  const holoMesh = pass.card.children[0];
  if (holoMesh) holoMesh.visible = false;
  const parts = [pass.card, ...(holoMesh ? [holoMesh] : []), pass.clip, pass.plies[0].mesh, backdrop, ...(pool.visible ? [pool] : [])];
  for (const part of parts) {
    if (part === holoMesh) holoMesh.visible = true;
    renderer.compile(part, camera, scene);
    renderer.getContext().flush();
    await nextFrame();
    if (!isWanted()) {
      dispose();
      return undefined;
    }
  }
  // Warm scene materials' uniform reflection and textures without running VSM shadow shaders in the same frame.
  renderer.shadowMap.autoUpdate = false;
  renderer.render(scene, camera);
  await nextFrame();
  if (!isWanted()) {
    dispose();
    return undefined;
  }
  renderer.shadowMap.autoUpdate = true;
  renderer.shadowMap.needsUpdate = true;
  draw(true);
  await nextFrames(3);
  if (!isWanted()) {
    dispose();
    return undefined;
  }
  // The shaders and VSM shadow map are now compiled; the next frame, read back once drawn, says what a steady frame
  // costs here, and a slow one is timed again (the faster counts, so one hiccup does not). Drawn on the processor (a
  // software renderer that names itself as a GPU), it would take the page's time from everything else, so the printed
  // pass stays. Reading one pixel waits for the frame to finish, as finish() does not everywhere.
  const gl = renderer.getContext();
  const timed = () => {
    const started = performance.now();
    draw();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return performance.now() - started;
  };
  const first = timed();
  const cost = first > SLOW ? Math.min(first, timed()) : first;
  stage.dataset.lanyardFrame = `${Math.round(cost)} ms`;
  if (gl.isContextLost()) {
    dispose();
    throw new Error("WebGL context lost");
  }
  if (cost > SLOW) {
    dispose();
    throw new Error(`Too slow to draw (${Math.round(cost)} ms a frame)`);
  }
  canvas.style.removeProperty("visibility");
  canvas.addEventListener("webglcontextlost", lost);
  seen.observe(stage);
  resized.observe(stage);
  window.addEventListener("resize", relayout);
  onReady();
  run();
  return {
    turn: (direction) => {
      pass.lanyard.turn(direction ?? (pass.lanyard.facing === 0 ? 1 : -1));
      run();
      return pass.lanyard.facing;
    },
    ring: (on) => {
      ringOn = on;
      ringSvg.toggleAttribute("data-on", on);
      if (on) draw();
    },
    dispose,
  };
}

/** Yields one animation frame so heavy setup stages do not chain into one long task. */
function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

/** Yields `count` animation frames so background GPU shader linking and command buffers settle off the main thread. */
async function nextFrames(count: number): Promise<void> {
  for (let i = 0; i < count; i++) await nextFrame();
}

/** The element's layout position within the stage, ignoring transforms (the CSS pass is turned by its tilt). */
function offsetWithin(element: HTMLElement, stage: HTMLElement) {
  let left = 0;
  let top = 0;
  for (let at: HTMLElement | null = element; at && at !== stage; at = at.offsetParent as HTMLElement | null) {
    left += at.offsetLeft;
    top += at.offsetTop;
  }
  return { left, top };
}

/**
 * The room the card's finish reflects, for PMREM. A dim, slightly warm room (darker below, lighter above); a large soft
 * box high to the left and in front, where the key light is; a narrow cool strip to the right; and a faint wash behind
 * the viewer. Facing the viewer, the laminate reflects the faint wash, so the print keeps its colours; turned or tipped,
 * it catches the soft box or the strip, and the sheen moves across it.
 */
function studio() {
  const room = new Scene();
  const sphere = new SphereGeometry(20, 32, 16);
  const colours: number[] = [];
  const position = sphere.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i) / 20;
    const v = 0.05 + 0.16 * Math.max(0, y) + 0.04 * (1 + Math.min(0, y));
    colours.push(v * 1.01, v, v * 0.98);
  }
  sphere.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
  room.add(new Mesh(sphere, new MeshBasicMaterial({ vertexColors: true, side: BackSide })));
  // Each light is brightest in its middle and fades to nothing at its edges, so what the film reflects has no hard line.
  const panel = (w: number, h: number, intensity: number, tint: number, at: [number, number, number]) => {
    const material = new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(intensity), side: BackSide, vertexColors: true });
    const plane = new PlaneGeometry(w, h, 12, 12);
    const corners = plane.getAttribute("position");
    const fade: number[] = [];
    const soft = (u: number) => {
      const t = Math.min(1, Math.max(0, u / 0.36));
      return t * t * (3 - 2 * t);
    };
    for (let i = 0; i < corners.count; i++) {
      const v = soft(0.5 - Math.abs(corners.getX(i) / w)) * soft(0.5 - Math.abs(corners.getY(i) / h));
      fade.push(v, v, v);
    }
    plane.setAttribute("color", new BufferAttribute(new Float32Array(fade), 3));
    const mesh = new Mesh(plane, material);
    mesh.position.set(...at);
    // A plane faces +z; lookAt turns -z towards the target, so the lit side (BackSide) faces the room's middle.
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel(11, 8, LOOK.softbox, 0xfffaf3, [-6, 8, 9]);
  panel(2.6, 12, LOOK.strip, 0xeaf2ff, [10, 1, -2]);
  panel(18, 11, LOOK.front, 0xffffff, [0, -1, 15]);
  return room;
}

/** The pool of light's falloff, white with its alpha fading from the middle. */
function radial() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d")!;
  const glow = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, "rgb(255 248 236 / 0.1)");
  glow.addColorStop(0.45, "rgb(255 248 236 / 0.055)");
  glow.addColorStop(1, "rgb(255 248 236 / 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, 128, 128);
  return canvas;
}

/** A rounded rectangle's outline about the card's middle, as points, for the focus ring. */
function roundedOutline(halfWidth: number, halfHeight: number, radius: number) {
  const points: [number, number][] = [];
  const corners: [number, number, number][] = [
    [halfWidth - radius, halfHeight - radius, 0],
    [-halfWidth + radius, halfHeight - radius, Math.PI / 2],
    [-halfWidth + radius, -halfHeight + radius, Math.PI],
    [halfWidth - radius, -halfHeight + radius, (3 * Math.PI) / 2],
  ];
  for (const [cx, cy, start] of corners) {
    for (let k = 0; k <= 6; k++) {
      const a = start + (k / 6) * (Math.PI / 2);
      points.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
    }
  }
  return points;
}
