/*
 * The 3D staff passes (#448): plain three.js over the CSS passes, which stay as the page's print and its fallback. Loaded
 * only when the passes come into view (lanyard.ts). One canvas covers the stage (the homepage's rail, a Role story's, the
 * prototype's), scrolling with it where the rail scrolls; each card is laid where its CSS card is, at the same size, so
 * nothing moves when the scene takes over. Then each hangs from its two plies, swings once and settles.
 *
 * A mouse or pen takes hold of a card at once. A touch takes hold only after a short press, so a swipe across the passes
 * scrolls the page or the rail as before. A press that does not drag follows the pass's link, if it has one.
 * (PROTOTYPE, round 12: no longer; see below.)
 *
 * PROTOTYPE (Take D, round 11), marked where it differs from the site's scene.ts:
 * PROTOTYPE (Take D, round 12):
 * - A tap or a click on the card (or its strap) turns it over, and the next turns it back: a press that moves less than
 *   SLOP and lets go within TAP_MS. A press that moves is a hold (a swing, a pull, a flick). Touch no longer takes hold by
 *   waiting; the pass is a button, so Enter and Space turn it too (mount.js).
 * - The canvas reaches above the stage by the stage's --rise, where the strap fades in, so the lanyard comes from above
 *   rather than stopping at the stage's edge.
 * - The shadow is cast and received only round the card (its own camera and wall follow it), on a 256 px map.
 * - A press inside the card's resting box counts as on the card, so a second tap lands even while it is edge-on.
 * - The light is a small studio (studio(), Look): a soft box high to the left, a strip to the right, a dim room, so the
 *   laminate shows a soft sheen that moves as the card turns, rather than a grey haze over the whole print. In the dark,
 *   the wall behind the card takes a faint pool of the same light, and the card is the lit thing in it.
 * - The card's shadow falls on a wall behind it, far enough back for the card to turn over, and grows softer and fainter as the card swings away from it.
 * - A card has two printed faces and settles on whichever is nearer; a flick, the arrow keys (mount.js) or the first
 *   arrival's glance turn it over (physics.ts). Take D's pins stand on it as enamel pins (hanging.ts).
 * - Touch: a deliberate pull down on the card or the strap takes hold at once, a sideways drag too; a quick swipe still
 *   scrolls. Pulled past the cord's reach the card resists, then gives with a click, and the clip glints: the pull cord.
 *   PROTOTYPE (Take D, round 13): a touch on the pass is decided on its first move, the move iOS Safari decides on
 *   (claim()): going up, it is the page's and scrolls; any other way, it is the pass's (its touchmoves are cancelled, so
 *   the browser never starts a scroll under it) and it takes hold once past the tap's slop, with no rest first. The cord
 *   clicks on the finger's travel, not the card's (LOOK.pull).
 * - The page scrolling past and a mouse brushing by nudge the card a little; the loop then sleeps within seconds.
 * - A held card is lifted above the page's next section; the focus ring follows the card as drawn (an SVG over the canvas).
 *
 * PROTOTYPE (Take D, round 14), replacing round 13's input (claim(), the pad): on Elias's iPhone nothing beside the
 * pass scrolled and the card stayed held with no finger on it. Now:
 * - Only the card and its strap take a touch. The canvas and everything round it take none; three small elements laid
 *   over the card as drawn and over each ply (with a little reach) are the only things a pointer meets (hits(), place()),
 *   and they take every touch that starts on them (touch-action: none, touchstart cancelled), so Safari never starts a
 *   scroll from the pass and never a click after it.
 * - One gesture, one outcome: let go within the slop, a tap turns the card over; moved past it, the card is held and
 *   follows the finger on its strap, within reach of where it hangs (LOOK.hold); pulled down past LOOK.pull, the cord
 *   clicks once and the lights change, and the card is still held; let go, it goes home (physics.ts HOME_AFTER) to its
 *   face and its place. No rests or waits decide anything.
 * - Nothing can keep it held without a hand (end()): a lift, a cancel, a second finger, the page scrolling, the tab
 *   hidden, the window losing focus, a relayout, lost capture, and a watchdog (no move for LOOK.idle ms) all let go,
 *   and the loop lets go of any hold it finds without a press.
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
  MeshStandardMaterial,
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
import { HangingPass, type Look as Laminate } from "./hanging";
import { FACE_Z, em } from "./models";
import { STEP, type Vec3 } from "./physics";
import { createWebbing, strapMaterial } from "./strap";

/** The camera's vertical field of view: long, so the cards are not distorted near the edges of the view. */
const FOV = 20;
/** How far a press may wander and still be a tap. PROTOTYPE (Take D, round 12): and how long it may last; touch no longer
 *  takes hold by resting (was HOLD_MS, 250 ms), only by moving. */
const SLOP = 8;
const TOUCH_SLOP = 10;
// PROTOTYPE (Take D, round 14): TAP_MS (650) is gone: a press that has not moved is a tap however long it lasts.
/** A frame that takes longer than this (ms) is drawn on the processor, not a graphics chip. */
const SLOW = 50;
/** How far the canvas draws below its stage: as far as the rails' clip lets a card hang (opening.css, story.css). At the sides it reaches the window's edges. */
const BLEED = 320;
/** The card's lower edge in pass.css. */
const EDGE = new Color(0xc9c8c1);
/**
 * The arrival: each pass is set swinging, the next a little the other way, as if each had just been hung. The swing is
 * mostly a turn and a sway towards the viewer: sideways it stays within the gap between passes (about 20 px), so a pass
 * never swings into its neighbour.
 */
const ARRIVALS = [
  { velocity: { x: 0.22, y: 0, z: 0.55 }, spin: 1.8 },
  { velocity: { x: -0.18, y: 0, z: 0.45 }, spin: -1.5 },
  { velocity: { x: 0.16, y: 0, z: -0.45 }, spin: 1.3 },
];

/**
 * PROTOTYPE (Take D, round 11): the look, in one place. `wall` is how far behind the card its shadow falls (card widths),
 * and `caster` where the light that casts it comes from (x tall, as the key);
 * the shadow's blur grows by `soften` texels for each card width the card swings away from the wall. `peek` is the
 * first arrival's glance at the back (rad, s). `rest` (round 13, was `deliberate`): see claim(); `pull` is how far down
 * (card widths) the finger travels before the cord clicks; `flick` how fast (px/ms) a
 * sideways throw turns the card over. A capture script may override any of it (window.__p3look) before the page loads.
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
  pinEnv: 1.2,
  pinLift: 0.006,
  wall: 0.62,
  caster: [-0.2, 0.3, 1.4] as [number, number, number],
  casterBias: -0.001,
  shadow: { light: 0.24, dark: 0.55 },
  blur: 14,
  soften: 70,
  pool: 0.075,
  peek: { angle: 2.3, length: 1.7 },
  land: 0.035,
  // PROTOTYPE (Take D, round 13): `pull` was 0.36 (92 px of finger travel at 390, 104 at 1440); 0.3 is 77 and 86.
  // PROTOTYPE (Take D, round 14): round 13's `rest` and `directional` (its first-move claim) are gone. `hold` is how far
  // the held point may be taken from where it hangs (card widths: either side, down, up); `strapReach` how far past a
  // ply's edge a press still takes the strap (px); `idle` how long (ms) a held card waits for its finger to move or lift
  // before it lets go by itself (a touch whose end never came).
  hold: { side: 0.6, down: 0.3, up: 0.45 },
  strapReach: 10,
  idle: 1000,
  pull: 0.3,
  click: 0.07,
  flick: 0.75,
  // PROTOTYPE (Take D, round 12): the hologram's disc; the shadow's map (texels a side) and blur samples; how far the
  // shadow's region reaches round the card (card widths); how big the dark theme's pool of light is (card widths, at most).
  holoEnv: 2.4,
  holoFilm: [280, 820] as [number, number],
  shadowMap: 256,
  blurSamples: 16,
  reach: 1.5,
  poolSize: 2.6,
  // PROTOTYPE (Take D, round 13): in the dark an even light on the strap's dyed weave (emissive through its own texture),
  // so it reads as a lit lanyard against the dark ground in its own green. A stronger reflection of the room (tried first)
  // lit only the parts facing its light and made the ribbon read as twisted.
  strapGlowDark: 0.8,
  ...((globalThis as { __p3look?: object }).__p3look ?? {}),
};

export type Mount = {
  stage: HTMLElement;
  passes: HTMLElement[];
  textures: { webbing: HTMLImageElement; foil: HTMLImageElement | null };
  isWanted: () => boolean;
  onReady: () => void;
  onHide: () => void;
  onContextLost: () => void;
  // PROTOTYPE (Take D, round 10): how the prototype drives the scene. `arrive: false` hangs the passes at rest, without
  // the arrival swing, for the prototype's load assembly to cue; `onRelease` reports how far a held card was dragged
  // (screen px); `onControl` hands over the drop, the swing and a reprint (for the pins).
  arrive?: boolean;
  onRelease?: (drag: { dx: number; dy: number }) => void;
  onControl?: (control: Control) => void;
  // PROTOTYPE (Take D, round 11): the pull cord clicked (the scene has given way and glinted); a card turned over.
  onPull?: () => void;
  onTurn?: (facing: 0 | 1) => void;
  // PROTOTYPE (Take D, round 12): a tap on a card (mount.js turns it); and the face the cards start on.
  onTap?: () => void;
  facing?: 0 | 1;
};

// PROTOTYPE (Take D, round 10, extended in round 11): see Mount.
export type Control = {
  /** Lifts each card `px` screen pixels, at rest, and lets it fall onto its lanyard, with the arrival swing; `glance` adds a look at its back. */
  drop: (px: number, glance?: boolean) => void;
  /** The arrival swing (the site's), scaled by `k`. */
  swing: (k?: number) => void;
  /** Paints the cards again from their prints. */
  reprint: () => Promise<void>;
  /** Turns the cards over (+1 one way, -1 the other; by default the way that unwinds the strap). Returns the face now shown. */
  turn: (direction?: 1 | -1) => 0 | 1;
  /** The face each card is settling on: 0 the front, 1 the back. */
  facing: () => 0 | 1;
  /** The focus ring on the card as drawn, or not. */
  ring: (on: boolean) => void;
  /** For the captures only: turns the cards to `degrees` and holds them there (null lets go). */
  pose: (degrees: number | null) => void;
  /** For the captures only: whether the loop is drawing. */
  awake: () => boolean;
  /** PROTOTYPE (Take D, round 12), for the captures only: the first card's turn now, in degrees from its front. */
  angle: () => number;
  /** PROTOTYPE (Take D, round 14), for the tests only: where the first card is against where it was laid at rest (screen
   *  px), its turn from the face it settles on (degrees), and whether anything holds it. */
  probe: () => { dx: number; dy: number; turn: number; held: boolean; pressed: boolean; calm: boolean; asleep: boolean; sim: number };
};

export async function mountLanyard({ stage, passes, textures, isWanted, onReady, onHide, onContextLost, arrive = true, onRelease, onControl, onPull, onTurn, onTap, facing = 0 }: Mount): Promise<(() => void) | undefined> {
  const { webbing: webbingImage, foil: foilImage } = textures;

  // The canvas reaches the window's sides, and multisampling resolves all of it every frame: at twice the pixels it cost
  // six times the frame (37 ms against 6). On a 2x screen the pixels themselves smooth the card's edges, so it is kept
  // for 1x screens, where the canvas has a quarter of the pixels.
  const renderer = new WebGLRenderer({ antialias: window.devicePixelRatio < 2, alpha: true, failIfMajorPerformanceCaveat: true });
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
  // The canvas draws past the stage, so a card swung to the side is never cut at the stage's edge; it takes no pointer,
  // so the text beside it stays live.
  // PROTOTYPE (Take D, round 14): the pad (the stage's whole box, round 13) is gone. What a pointer takes hold of the card
  // through is the card's own outline and a band along each ply (place()); everywhere else the page scrolls.
  const target = (part: "card" | "strap") => {
    const element = document.createElement("div");
    element.className = "lanyard__hit";
    element.dataset.part = part;
    element.setAttribute("aria-hidden", "true");
    return element;
  };
  const hits = [target("card"), target("strap"), target("strap")] as const;
  // PROTOTYPE (Take D, round 11): the focus ring, drawn round the card where the scene has put it.
  const SVG = "http://www.w3.org/2000/svg";
  const ringSvg = document.createElementNS(SVG, "svg");
  ringSvg.setAttribute("class", "lanyard__ring");
  ringSvg.setAttribute("aria-hidden", "true");
  const ringPath = document.createElementNS(SVG, "path");
  ringSvg.append(ringPath);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  // PROTOTYPE (Take D, round 11): was the RoomEnvironment at 0.04; see studio().
  const environment = pmrem.fromScene(studio(), 0.035).texture;
  pmrem.dispose();
  scene.environment = environment;
  scene.environmentIntensity = LOOK.room * 0.4;

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  const key = new DirectionalLight(0xffffff, LOOK.key);
  // PROTOTYPE (Take D, round 11): the shadow comes from its own light, which adds no light: the key stays high to the
  // left (where its highlight keeps off the print), while the shadow is cast from nearer the viewer, so it sits close
  // under the card on a wall far enough back for the card to turn over in front of it.
  const caster = new DirectionalLight(0xffffff, 0);
  caster.castShadow = true;
  // PROTOTYPE (Take D, round 12): was 1024 at 16 samples over the whole canvas; now 256 at 16 over the card's own region.
  caster.shadow.mapSize.set(LOOK.shadowMap, LOOK.shadowMap);
  caster.shadow.radius = 14;
  caster.shadow.blurSamples = LOOK.blurSamples;
  // Without a little bias the wall shadows itself in a fine grain where the light meets it this squarely.
  caster.shadow.bias = LOOK.casterBias;
  scene.add(key, key.target, caster, caster.target, new AmbientLight(0xffffff, LOOK.ambient));

  const shadow = new ShadowMaterial();
  const backdrop = new Mesh(new PlaneGeometry(1, 1), shadow);
  backdrop.receiveShadow = true;
  // PROTOTYPE (Take D, round 11): was 0.35; now behind any turn of the card (Look.wall).
  backdrop.position.z = -LOOK.wall;
  backdrop.renderOrder = 1;
  scene.add(backdrop);
  // PROTOTYPE (Take D, round 11): in the dark, the light's pool on the wall behind the card.
  const poolTexture = new CanvasTexture(radial());
  const pool = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: poolTexture, transparent: true, depthWrite: false, toneMapped: false }));
  pool.position.z = -LOOK.wall - 0.001;
  pool.renderOrder = 0;
  scene.add(pool);

  // Shared by every pass: the card's plain back and its edge (the white core, a step greyer than its face), the clip's
  // nickel-plated steel, brushed along it, and the darker steel of its rivet, lit more by the room than the card is.
  const back = new MeshStandardMaterial({ roughness: 0.72 });
  // PROTOTYPE (Take D, round 11): the edge is the white core between two films: satin, a touch glossy.
  const edge = new MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  const metal = new MeshPhysicalMaterial({ color: 0xb9bcc3, metalness: 1, roughness: 0.24, anisotropy: 0.6, envMap: environment, envMapIntensity: LOOK.metalEnv });
  const rivet = new MeshPhysicalMaterial({ color: 0x55565c, metalness: 1, roughness: 0.4, envMap: environment, envMapIntensity: 1 });
  // PROTOTYPE (Take D, round 11): the pins' brass, for their clutches.
  const brass = new MeshPhysicalMaterial({ color: 0xc9a24c, metalness: 1, roughness: 0.32, envMap: environment, envMapIntensity: LOOK.pinEnv });
  const look: Laminate = { holoEnv: LOOK.holoEnv, holoFilm: LOOK.holoFilm, clearcoat: LOOK.clearcoat, clearcoatRoughness: LOOK.clearcoatRoughness, faceEnv: LOOK.faceEnv, printRoughness: LOOK.printRoughness, printSpecular: LOOK.printSpecular, pinEnv: LOOK.pinEnv, pinLift: LOOK.pinLift };
  const fabrics = new Map<string, MeshPhysicalMaterial>();
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  let webbing: ReturnType<typeof createWebbing> | null = null;
  let hanging: HangingPass[] = [];
  const lost = () => onContextLost();

  const cleanupInit = () => {
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.remove();
    hits.forEach((element) => element.remove());
    ringSvg.remove();
    hanging.forEach((pass) => pass.dispose());
    backdrop.geometry.dispose();
    pool.geometry.dispose();
    poolTexture.dispose();
    [back, edge, metal, rivet, brass, shadow, pool.material, ...fabrics.values()].forEach((material) => material.dispose());
    [...fabrics.values()].forEach((material) => material.map?.dispose());
    webbing?.normalMap.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.getContext().getExtension("WEBGL_lose_context")?.loseContext();
  };

  try {
    // Yield after WebGL/PMREM creation so setup splits across frames instead of forming one long main-thread task.
    await nextFrame();
    if (!isWanted()) {
      cleanupInit();
      return undefined;
    }
    webbing = createWebbing(webbingImage, anisotropy);
    const loadedWebbing = webbing;
    const fabric = (colour: string) => {
      if (!fabrics.has(colour)) {
        const material = strapMaterial(colour, loadedWebbing, anisotropy);
        // PROTOTYPE (Take D, round 11): the dyed yarn takes the room's light on its shaded side too.
        material.envMapIntensity = LOOK.strapEnv;
        material.emissiveMap = material.map;
        fabrics.set(colour, material);
      }
      return fabrics.get(colour)!;
    };
    const painted = await Promise.allSettled(
      passes.map((pass) => HangingPass.paint(pass, { back, edge, metal, rivet, brass, look, environment, anisotropy, foil: foilImage, fabric })),
    );
    hanging = painted.filter((result): result is PromiseFulfilledResult<HangingPass> => result.status === "fulfilled").map((result) => result.value);
    const failed = painted.find((result): result is PromiseRejectedResult => result.status === "rejected");
    if (failed) throw failed.reason;
    if (!isWanted()) {
      cleanupInit();
      return undefined;
    }
    hanging.forEach((pass) => scene.add(...pass.meshes));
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

  // Laying out: the stage's pixels map to world units at the cards' plane, where the widest card's width is 1. Where the
  // stage scrolls sideways (the homepage's rail on a phone), the canvas spans all it scrolls through.
  // PROTOTYPE (Take D, round 12): `top` is how far the canvas reaches above the stage (the stage's --rise).
  let view = { width: 0, height: 0, unit: 0, left: 0, right: 0, bottom: 0, top: 0 };
  const measure = () => ({ width: contentWidth(), height: stage.clientHeight, unit: Math.max(...hanging.map((pass) => pass.printed.offsetWidth)), ...bleed() });
  // The canvas overflows the stage at its last size, so it is taken out of the measure: a narrower stage shrinks it.
  // PROTOTYPE (Take D, round 14): the touch targets too (a turned one can reach past the stage's side).
  const contentWidth = () => {
    const was = [canvas.style.width, ringSvg.style.width, ...hits.map((element) => element.style.display)];
    canvas.style.width = ringSvg.style.width = "0";
    hits.forEach((element) => (element.style.display = "none"));
    const width = stage.scrollWidth;
    [canvas.style.width, ringSvg.style.width] = was;
    hits.forEach((element, i) => (element.style.display = was[2 + i]));
    return width;
  };
  // Nearest horizontally clipping ancestor, or the window's sides when nothing clips.
  const clipBounds = () => {
    for (let at = stage.parentElement; at && at !== document.documentElement; at = at.parentElement) {
      if (getComputedStyle(at).overflowX !== "visible") return at.getBoundingClientRect();
    }
    return { left: 0, right: document.documentElement.clientWidth };
  };
  // How far the canvas draws past the stage: to its clipping bounds (the window's sides or enclosing panel), never past
  // them, BLEED below, and not at all where the stage scrolls sideways itself.
  const bleed = () => {
    const top = Math.max(0, Math.round(parseFloat(getComputedStyle(stage).getPropertyValue("--rise")) || 0));
    if (getComputedStyle(stage).overflowX !== "visible") return { left: 0, right: 0, bottom: 0, top };
    const { left, right } = stage.getBoundingClientRect();
    const bounds = clipBounds();
    const side = (room: number) => Math.max(0, Math.floor(room));
    return { left: side(left - bounds.left), right: side(bounds.right - right), bottom: BLEED, top };
  };
  // A point in the stage, in world units: the camera looks at the middle of the canvas, which reaches past the stage.
  const toWorld = (x: number, y: number): Vec3 => {
    const width = view.left + view.width + view.right;
    const height = view.top + view.height + view.bottom;
    return { x: (view.left + x - width / 2) / view.unit, y: (height / 2 - view.top - y) / view.unit, z: 0 };
  };

  function layout(arrive: boolean) {
    view = measure();
    const width = view.left + view.width + view.right;
    const height = view.top + view.height + view.bottom;
    renderer.setSize(width, height);
    canvas.style.left = `${-view.left}px`;
    // PROTOTYPE (Take D, round 12): above the stage by its rise, where the strap fades in (take.css masks the canvas).
    canvas.style.top = `${-view.top}px`;
    // PROTOTYPE (Take D, round 11): the ring's layer lies over the canvas.
    ringSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    Object.assign(ringSvg.style, { left: `${-view.left}px`, top: `${-view.top}px`, width: `${width}px`, height: `${height}px` });
    const tall = height / view.unit;
    const wide = width / view.unit;
    camera.aspect = width / height;
    camera.position.set(0, 0, tall / 2 / Math.tan((FOV * Math.PI) / 360));
    camera.far = camera.position.z + 20;
    camera.updateProjectionMatrix();

    key.position.set(-tall * 0.5, tall * 0.9, tall * 1.4);
    // PROTOTYPE (Take D, round 12): the caster's direction; draw() moves it, its camera and the wall with the card.
    castFrom.set(tall * LOOK.caster[0], tall * LOOK.caster[1], tall * LOOK.caster[2]);
    canvasTop = tall / 2;
    Object.assign(caster.shadow.camera, { near: 0.1, far: tall * 4 });
    // PROTOTYPE (Take D, round 11): VSM's blur is in shadow-map texels; this many texels make one card width.
    texelsPerCard = LOOK.shadowMap / (2 * LOOK.reach);

    hanging.forEach((pass, i) => {
      const card = pass.printed;
      const { left, top } = offsetWithin(card, stage);
      const centre = toWorld(left + card.offsetWidth / 2, top + card.offsetHeight / 2);
      // PROTOTYPE (Take D, round 12): a card already turned over stays turned over when it is laid out again.
      pass.layout(centre, card.offsetWidth / view.unit, tall / 2 + 0.3, pass.lanyard ? pass.lanyard.facing : facing);
      const { velocity, spin } = ARRIVALS[i % ARRIVALS.length];
      if (arrive) pass.lanyard.push(velocity, spin);
      // PROTOTYPE (Take D, round 11): the pool of light sits behind the first card, a little up and to the left (the light's
      // side). Round 12: never larger than the canvas has room for above the card, so it never meets the canvas's edge.
      if (i === 0) {
        const room = 2 * Math.min(tall / 2 - centre.y, centre.y + tall / 2, wide / 2 + Math.abs(centre.x)) * 0.94;
        const size = Math.min((card.offsetWidth / view.unit) * LOOK.poolSize, room);
        pool.scale.set(size, size, 1);
        pool.position.set(centre.x - size * 0.03, centre.y + size * 0.03, pool.position.z);
      }
    });
    draw();
  }

  // PROTOTYPE (Take D, round 11): the state the draw reads.
  let texelsPerCard = 100;
  // PROTOTYPE (Take D, round 12): the caster's offset from the card, and the canvas's top edge, in world units.
  const castFrom = new Vector3();
  let canvasTop = 1;
  let region = { left: 0, right: 0, top: 0, bottom: 0 };
  let ringOn = false;
  let glint = 0;
  const outline = ringOutline();
  const point = new Vector3();

  function draw() {
    hanging.forEach((pass) => pass.draw());
    // PROTOTYPE (Take D, round 11): the shadow softens and fades as the card swings away from the wall; the clip
    // glints when the cord clicks; the ring follows the card.
    const first = hanging[0];
    if (first) {
      const centre = first.lanyard.cardCentre();
      const away = Math.max(0.02, centre.z + LOOK.wall);
      // PROTOTYPE (Take D, round 12): the blur scaled to the map (LOOK.blur was set for about 100 texels to a card width).
      caster.shadow.radius = (LOOK.blur + LOOK.soften * (away - LOOK.wall)) * (texelsPerCard / 100);
      shadow.opacity = shadowBase * Math.min(1.15, Math.sqrt(LOOK.wall / away));
      follow(centre);
    }
    const shine = glint ? Math.max(0, 1 - (performance.now() - glint) / 380) : 0;
    metal.emissive.setScalar(0.55 * shine * shine);
    if (!shine) glint = 0;
    renderer.render(scene, camera);
    if (ringOn && first) traceRing(first);
    if (first) place(first);
  }

  /**
   * PROTOTYPE (Take D, round 14): lays the touch targets over the card and its plies as drawn, in the stage's pixels: the
   * card's outline (as wide as the card, however far it has turned, so a second tap lands mid-turn; as tall and as
   * leaning as drawn), and along each ply from the stage's top edge to the card's slot, the ply's width and LOOK.strapReach
   * either side. Only moved while the scene draws, so at rest it costs nothing.
   */
  const onStage = new Vector3();
  const stagePoint = (at: Vec3) => {
    const width = view.left + view.width + view.right;
    const height = view.top + view.height + view.bottom;
    onStage.set(at.x, at.y, at.z).project(camera);
    return { x: ((onStage.x + 1) / 2) * width - view.left, y: ((1 - onStage.y) / 2) * height - view.top };
  };
  // PROTOTYPE (Take D, round 14): whether a pass is back where it rests, squarely on its face.
  const placed = (pass: HangingPass) => {
    const { lanyard } = pass;
    const now = stagePoint(lanyard.cardCentre());
    const rest = stagePoint(lanyard.home);
    return !lanyard.held && Math.hypot(now.x - rest.x, now.y - rest.y) <= 2 && Math.abs(lanyard.turned - lanyard.settlesOn) <= Math.PI / 180;
  };
  const lay = (element: HTMLElement, a: { x: number; y: number }, b: { x: number; y: number }, wide: number) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const long = Math.max(1, Math.hypot(dx, dy));
    element.style.width = `${wide.toFixed(1)}px`;
    element.style.height = `${long.toFixed(1)}px`;
    element.style.transform = `translate(${((a.x + b.x) / 2 - wide / 2).toFixed(1)}px, ${((a.y + b.y) / 2 - long / 2).toFixed(1)}px) rotate(${Math.atan2(-dx, dy).toFixed(4)}rad)`;
  };
  function place(pass: HangingPass) {
    const cardPx = pass.printed.offsetWidth;
    const { top, bottom } = pass.outline();
    const upper = stagePoint(top);
    const lower = stagePoint(bottom);
    lay(hits[0], upper, lower, cardPx);
    const { lanyard } = pass;
    const slot = stagePoint(lanyard.get(lanyard.card[0]));
    const wide = cardPx / 14.5 + 2 * LOOK.strapReach;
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
      lay(hits[1 + i], end, slot, wide);
    });
  }

  /**
   * PROTOTYPE (Take D, round 12): the shadow is cast and caught only round the card: the caster and its camera, and the
   * wall that catches it, follow the card's centre, reaching LOOK.reach card widths to either side and below it, and up
   * to the canvas's top edge so the strap's shadow is never cut short.
   */
  function follow(centre: Vec3) {
    const r = LOOK.reach;
    const next = { left: -r, right: r, bottom: -r, top: Math.max(r, canvasTop - centre.y + 0.1) };
    caster.position.set(centre.x + castFrom.x, centre.y + castFrom.y, castFrom.z);
    caster.target.position.set(centre.x, centre.y, 0);
    caster.target.updateMatrixWorld();
    if (next.top !== region.top || next.left !== region.left) {
      region = next;
      Object.assign(caster.shadow.camera, next);
      caster.shadow.camera.updateProjectionMatrix();
    }
    // The wall's shadow falls a little down and to the right of the card, the way the caster's light runs.
    backdrop.scale.set(next.right - next.left + 0.6, next.top - next.bottom + 0.6, 1);
    backdrop.position.set(centre.x + 0.08, centre.y + (next.top + next.bottom) / 2 - 0.1, -LOOK.wall);
  }

  function traceRing(pass: HangingPass) {
    const width = view.left + view.width + view.right;
    const height = view.top + view.height + view.bottom;
    const out = 5 / pass.printed.offsetWidth;
    const half = pass.halfHeight;
    pass.card.updateMatrixWorld();
    const d = outline(0.5 + out, half + out, 0.8 * em + out)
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
  // PROTOTYPE (Take D, round 14): the seconds simulated so far (the probe reports it, so a test on a starved machine can
  // time the card's return in its own time as well as the wall's).
  let simulated = 0;
  let visible = true;
  const run = () => {
    if (frame || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  function tick(now: number) {
    frame = 0;
    owed = Math.min(owed + (now - last) / 1000, 8 * STEP);
    last = now;
    // PROTOTYPE (Take D, round 14): no card is held without a press: one found held (by any path) is let go.
    if (!press) hanging.forEach((pass) => pass.lanyard.held && pass.lanyard.release(pass.lanyard.settlesOn));
    while (owed >= STEP) {
      hanging.forEach((pass) => pass.lanyard.step());
      owed -= STEP;
      simulated += STEP;
    }
    draw();
    // Off screen the loop ends here; the observer starts it again when the stage returns.
    // PROTOTYPE (Take D, round 11): a glint still fading keeps it going. Round 14: and a strap still unwinding.
    const moving = !!glint || hanging.some((pass) => !pass.lanyard.asleep || !pass.calm);
    // PROTOTYPE (Take D, round 14): back in its place (within 2 px and a degree of its rest), the card goes back under the
    // page's next section, which it no longer reaches; it need not wait to be still.
    if (!press && (!moving || hanging.every(placed))) {
      clearTimeout(lift);
      delete stage.dataset.held;
    }
    if (visible && moving) frame = requestAnimationFrame(tick);
  }

  // Holding a card: the point pressed follows the pointer in the card's plane until let go.
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const plane = new Plane(new Vector3(0, 0, 1), 0);
  const hit = new Vector3();
  const aim = (x: number, y: number) => {
    const box = canvas.getBoundingClientRect();
    raycaster.setFromCamera(pointer.set(((x - box.left) / box.width) * 2 - 1, -((y - box.top) / box.height) * 2 + 1), camera);
  };

  /**
   * PROTOTYPE (Take D, round 14): one press, from its start on a touch target to its end. `home` is where the held point
   * hangs at rest (the hold is kept within LOOK.hold of it); `side` the face the card settles on when the press began (it
   * settles there again when let go); `last` when the finger last moved (the watchdog's clock).
   */
  type Press = { pass: HangingPass; point: Vector3; offset: Vector3; home: Vector3; kind: "touch" | "mouse"; id: number; target: HTMLElement; x: number; y: number; lx: number; ly: number; last: number; scroll: number; side: number; held: boolean; moved: boolean; strap: boolean; clicked: boolean };
  let press: Press | null = null;
  let lift = 0;
  let watchdog = 0;

  /** Where a press on a target takes hold: the point of the card under it, or (the strap, or a card turned edge-on) the
   *  slot, or the card's middle. */
  const takeHold = (pass: HangingPass, x: number, y: number, strap: boolean) => {
    const { lanyard } = pass;
    if (strap) {
      const slot = lanyard.get(lanyard.card[0]);
      return new Vector3(slot.x, slot.y, slot.z);
    }
    aim(x, y);
    pass.card.updateMatrixWorld();
    const found = raycaster.intersectObject(pass.card, false)[0];
    if (found) return found.point.clone();
    const centre = lanyard.cardCentre();
    return new Vector3(centre.x, centre.y, centre.z);
  };

  const begin = (x: number, y: number, kind: "touch" | "mouse", id: number, target: HTMLElement) => {
    // A press that never ended (its end never came) gives way to the new one: nothing waits on it.
    if (press) end(false);
    const pass = hanging[0];
    if (!pass) return false;
    const strap = target.dataset.part === "strap";
    const at = takeHold(pass, x, y, strap);
    aim(x, y);
    plane.constant = -at.z;
    const offset = raycaster.ray.intersectPlane(plane, hit) ? at.clone().sub(hit) : new Vector3();
    const centre = pass.lanyard.cardCentre();
    const { home: rest } = pass.lanyard;
    const home = at.clone().sub(new Vector3(centre.x - rest.x, centre.y - rest.y, centre.z - rest.z));
    press = { pass, point: at, offset, home, kind, id, target, x, y, lx: x, ly: y, last: performance.now(), scroll: window.scrollY, side: pass.lanyard.settlesOn, held: false, moved: false, strap, clicked: false };
    // PROTOTYPE (Take D, round 11): a finger landing on the card presses it back a little: it is there to take. Round 12:
    // not on the strap, where the push tipped the card back over its slot as the pull took hold.
    if (kind === "touch" && !strap) {
      pass.lanyard.nudge({ x: 0, y: 0, z: -0.2 });
      run();
    }
    return true;
  };

  const grab = (current: Press) => {
    plane.constant = -current.point.z;
    current.pass.hold(current.point);
    current.held = true;
    stage.dataset.holding = current.strap ? "strap" : "card";
    // PROTOTYPE (Take D, round 11): held, the card is lifted over the page's next section (take.css), until it is home.
    clearTimeout(lift);
    stage.dataset.held = "";
    clearInterval(watchdog);
    watchdog = window.setInterval(watch, 200);
    run();
  };

  const drag = (x: number, y: number) => {
    const current = press;
    if (!current) return;
    current.last = performance.now();
    current.lx = x;
    current.ly = y;
    const dx = x - current.x;
    const dy = y - current.y;
    if (!current.moved && Math.hypot(dx, dy) > (current.kind === "touch" ? TOUCH_SLOP : SLOP)) {
      // Moved past the slop it is no longer a tap: the card is held.
      current.moved = true;
      grab(current);
    }
    if (!current.held) return;
    aim(x, y);
    if (raycaster.ray.intersectPlane(plane, hit)) {
      hit.add(current.offset);
      // Within reach of where the held point hangs: never a card's height below it, never off past the strap's swing.
      const { home } = current;
      const unit = current.pass.outline().width;
      const { side, down, up } = LOOK.hold;
      hit.x = Math.min(home.x + side * unit, Math.max(home.x - side * unit, hit.x));
      hit.y = Math.min(home.y + up * unit, Math.max(home.y - down * unit, hit.y));
      current.pass.lanyard.move({ x: hit.x, y: hit.y, z: hit.z });
    }
    // PROTOTYPE (Take D, round 11): the pull cord. Down past `pull` card widths of the finger's travel (round 13), within
    // 45° of straight down, it clicks once: the strap gives a little more at once, the clip glints, the lights change
    // (take.js). The card is still held, and goes home when let go.
    const card = current.pass.printed.offsetWidth;
    if (!current.clicked && dy > LOOK.pull * card && dy > Math.abs(dx)) {
      current.clicked = true;
      current.pass.lanyard.click((LOOK.click * card) / view.unit);
      glint = performance.now();
      onPull?.();
    }
  };

  /**
   * PROTOTYPE (Take D, round 14): the only way a press ends, for every reason. `lifted` is a finger or button let go in
   * the ordinary way (a press that never moved is then a tap, and turns the card); anything else (a cancel, a second
   * finger, the page scrolling, the tab hidden, the watchdog) just lets go. Held, the card always goes home, to the face
   * it had when the press began.
   */
  function end(lifted: boolean) {
    const current = press;
    if (!current) return;
    press = null;
    clearInterval(watchdog);
    watchdog = 0;
    delete stage.dataset.holding;
    if (current.kind === "mouse") {
      try {
        if (current.target.hasPointerCapture(current.id)) current.target.releasePointerCapture(current.id);
      } catch {}
    }
    if (current.held) {
      current.pass.lanyard.release(current.side);
      run();
      // Back in its place under the page's next section once home (tick()), or after 2.5 s whatever happens.
      clearTimeout(lift);
      lift = window.setTimeout(() => delete stage.dataset.held, 2500);
      onRelease?.({ dx: current.lx - current.x, dy: current.ly - current.y });
      return;
    }
    if (lifted && !current.moved) onTap?.();
  }
  const letGo = () => end(false);

  /** The watchdog: a held card whose finger has not moved for LOOK.idle ms, or whose mouse capture is gone, is let go. */
  function watch() {
    const current = press;
    if (!current) {
      clearInterval(watchdog);
      watchdog = 0;
      return;
    }
    if (!current.held) return;
    const idle = performance.now() - current.last > LOOK.idle;
    let captured = true;
    try {
      captured = current.target.hasPointerCapture(current.id);
    } catch {}
    if (current.kind === "touch" ? idle : !captured) letGo();
  }

  // Touch: a touch that starts on a target is the pass's from its first moment (touch-action: none there, and its
  // touchstart is cancelled, so Safari neither scrolls from it nor sends a click after it). Its moves, its end and its
  // cancel come to the element it started on, wherever the finger goes.
  const ours = (event: TouchEvent) => (press?.kind === "touch" ? [...event.changedTouches].find((touch) => touch.identifier === press!.id) : undefined);
  const touchStart = (event: TouchEvent) => {
    // A touch the browser has already taken (a scroll under way) is left to it.
    if (!event.cancelable) return;
    event.preventDefault();
    // A second finger is a pinch: the page's, and the pass lets go.
    if (event.touches.length > 1) return letGo();
    const touch = event.changedTouches[0];
    if (touch) begin(touch.clientX, touch.clientY, "touch", touch.identifier, event.currentTarget as HTMLElement);
  };
  const touchMove = (event: TouchEvent) => {
    if (event.cancelable) event.preventDefault();
    if (event.touches.length > 1) return letGo();
    const touch = ours(event);
    if (touch) drag(touch.clientX, touch.clientY);
  };
  const touchEnd = (event: TouchEvent) => {
    if (ours(event)) end(event.type === "touchend");
  };
  // A second finger anywhere on the page.
  const anyTouch = (event: TouchEvent) => {
    if (press?.kind === "touch" && event.touches.length > 1) letGo();
  };

  // A mouse or pen: kept (captured) by the target it pressed until let go, wherever that is.
  const pointerDown = (event: PointerEvent) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    if (!begin(event.clientX, event.clientY, "mouse", event.pointerId, target)) return;
    try {
      target.setPointerCapture(event.pointerId);
    } catch {
      letGo();
    }
  };
  const pointerMove = (event: PointerEvent) => {
    if (press?.kind !== "mouse" || press.id !== event.pointerId) return;
    // The button came up where the page could not see it (outside the window): that was the end.
    if (!(event.buttons & 1)) return end(true);
    drag(event.clientX, event.clientY);
  };
  const pointerUp = (event: PointerEvent) => {
    if (press?.kind === "mouse" && press.id === event.pointerId) end(event.type === "pointerup");
  };
  const lostCapture = (event: PointerEvent) => {
    if (press?.kind === "mouse" && press.id === event.pointerId) letGo();
  };
  const noMenu = (event: Event) => event.preventDefault();
  for (const element of hits) {
    element.addEventListener("touchstart", touchStart, { passive: false });
    element.addEventListener("touchmove", touchMove, { passive: false });
    element.addEventListener("touchend", touchEnd);
    element.addEventListener("touchcancel", touchEnd);
    element.addEventListener("pointerdown", pointerDown);
    element.addEventListener("lostpointercapture", lostCapture);
    element.addEventListener("contextmenu", noMenu);
  }
  window.addEventListener("touchstart", anyTouch, { capture: true, passive: true });
  window.addEventListener("pointermove", pointerMove);
  window.addEventListener("pointerup", pointerUp);
  window.addEventListener("pointercancel", pointerUp);
  // The tab hidden, the window left, the page put away: whatever was held is let go.
  const hidden = () => document.hidden && letGo();
  document.addEventListener("visibilitychange", hidden);
  window.addEventListener("blur", letGo);
  window.addEventListener("pagehide", letGo);

  // PROTOTYPE (Take D, round 11): the reader's draught. The page scrolling past sways the card a little, and a mouse
  // moving close by brushes it; both are small, both wait for the arrival to finish, and neither runs with reduced motion
  // (the scene is not there).
  const root = document.documentElement;
  let scrolled = window.scrollY;
  let draught = 0;
  let brush = { x: 0, y: 0, t: 0 };
  const settled = () => hanging.length && visible && !press && !root.classList.contains("dl");
  const breathe = () => {
    draught = 0;
    const dy = window.scrollY - scrolled;
    scrolled = window.scrollY;
    if (!settled() || !dy) return;
    const k = Math.max(-1, Math.min(1, dy / 60));
    hanging.forEach((pass) => pass.lanyard.nudge({ x: 0, y: 0, z: -0.09 * k }, 0.1 * k));
    run();
  };
  const onScroll = () => {
    // PROTOTYPE (Take D, round 14): a press cannot scroll the page (its touch is the pass's), so a page that scrolls
    // under one (a script, a key, the browser) ends it.
    if (press && Math.abs(window.scrollY - press.scroll) > 2) letGo();
    if (!draught) draught = requestAnimationFrame(breathe);
  };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !settled()) return;
    const now = performance.now();
    const vx = brush.t ? (event.clientX - brush.x) / Math.max(8, now - brush.t) : 0;
    brush = { x: event.clientX, y: event.clientY, t: now };
    const box = hanging[0].printed.getBoundingClientRect();
    const near = event.clientX > box.left - 70 && event.clientX < box.right + 70 && event.clientY > box.top - 90 && event.clientY < box.bottom + 50;
    const over = event.clientX > box.left && event.clientX < box.right && event.clientY > box.top && event.clientY < box.bottom;
    if (!near || over || Math.abs(vx) < 0.2) return;
    const k = Math.max(-1, Math.min(1, vx / 2.5));
    hanging[0].lanyard.nudge({ x: 0.03 * k, y: 0, z: -0.03 * Math.abs(k) }, -0.12 * k);
    run();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });

  // Off screen the loop stops; a resize lays the passes out again at rest; a theme change reprints the card stock.
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) run();
  });
  seen.observe(stage);
  // The stage resizing, or the window around it (which moves the stage and so how far the canvas reaches past it), lays
  // the passes out again; if a media query hides the stage (`0×0`), dispose it and let `useLanyard` re-arm for when it
  // returns. Observing reports the stage's size once at the start, so only a real change re-lays out.
  let resizing = 0;
  const relayout = () => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => {
      const next = measure();
      if (!next.width || !next.height || !next.unit) {
        onHide();
        return;
      }
      if ((["width", "height", "unit", "left", "right", "bottom"] as const).every((key) => next[key] === view[key])) return;
      // PROTOTYPE (Take D, round 14): laid out again, the card hangs anew: a press on the old one ends.
      letGo();
      layout(false);
    });
  };
  const resized = new ResizeObserver(relayout);
  let shadowBase = LOOK.shadow.light;
  const shade = () => {
    const dark = getComputedStyle(document.documentElement).getPropertyValue("--dark").trim() === "1";
    // PROTOTYPE (Take D, round 11): was 0.5 / 0.22 at a fixed blur; the pool of light only in the dark.
    shadowBase = dark ? LOOK.shadow.dark : LOOK.shadow.light;
    shadow.color.set(dark ? 0x000000 : 0x1e1c16);
    pool.visible = dark;
    (pool.material as MeshBasicMaterial).opacity = LOOK.pool / 0.1;
    // PROTOTYPE (Take D, round 13): the strap's light in the dark (see LOOK.strapGlowDark).
    fabrics.forEach((material) => material.emissive.setScalar(dark ? LOOK.strapGlowDark : 0));
    const stock = getComputedStyle(hanging[0].printed).getPropertyValue("--stock-end").trim() || "#f5f4f0";
    back.color.set(stock);
    edge.color.set(stock).lerp(EDGE, 0.6);
  };
  const reprint = async () => {
    await Promise.all(hanging.map((pass) => pass.reprint()));
    shade();
    draw();
  };
  // With motion on, the palette crossfades while the root carries data-theme-changing (theme.ts), so the stock is read
  // again when that mark goes, once the colours have settled.
  const themed = new MutationObserver(() => void reprint());
  themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-theme-changing"] });
  const scheme = window.matchMedia("(prefers-color-scheme: dark)");
  const schemeChanged = () => void reprint();
  scheme.addEventListener("change", schemeChanged);

  const dispose = () => {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(resizing);
    cancelAnimationFrame(draught);
    // PROTOTYPE (Take D, round 14): a press under way ends with the scene, and every listener goes.
    press = null;
    clearInterval(watchdog);
    clearTimeout(lift);
    delete stage.dataset.held;
    delete stage.dataset.holding;
    window.removeEventListener("touchstart", anyTouch, true);
    window.removeEventListener("pointermove", pointerMove);
    window.removeEventListener("pointerup", pointerUp);
    window.removeEventListener("pointercancel", pointerUp);
    document.removeEventListener("visibilitychange", hidden);
    window.removeEventListener("blur", letGo);
    window.removeEventListener("pagehide", letGo);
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
  stage.append(canvas, ...hits, ringSvg);
  // PROTOTYPE (Take D, round 10): was layout(true).
  layout(arrive);
  // The first frame compiled the shaders; the second, read back once drawn, says what a frame costs here. Drawn on the
  // processor (a software renderer that names itself as a GPU), it would take the page's time from everything else, so
  // the printed passes stay. Reading one pixel waits for the frame to finish, as finish() does not everywhere.
  const gl = renderer.getContext();
  const started = performance.now();
  draw();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const cost = performance.now() - started;
  stage.dataset.lanyardFrame = `${Math.round(cost)} ms`;
  if (gl.isContextLost()) {
    dispose();
    throw new Error("WebGL context lost");
  }
  if (cost > SLOW) {
    dispose();
    throw new Error(`Too slow to draw (${Math.round(cost)} ms a frame)`);
  }
  canvas.addEventListener("webglcontextlost", lost);
  resized.observe(stage);
  window.addEventListener("resize", relayout);
  onReady();
  run();
  // PROTOTYPE (Take D, round 10): see Control. A lifted card's lanyard is left slack (the strap only resists stretching),
  // so it falls freely until the strap takes its weight.
  onControl?.({
    drop: (px, glance = false) => {
      const rise = px / view.unit;
      hanging.forEach((pass) => {
        const { pos, prev } = pass.lanyard;
        for (let index = 0; index < pos.length / 3; index++) {
          if (index === 1 || index === 2) continue;
          pos[index * 3 + 1] += rise;
        }
        prev.set(pos);
      });
      hanging.forEach((pass, i) => {
        const { velocity, spin } = ARRIVALS[i % ARRIVALS.length];
        pass.lanyard.push(velocity, spin);
        // PROTOTYPE (Take D, round 11): it lands with weight (the strap gives as it catches), and on a first visit it
        // turns far enough on its catch to show an edge of its back, then comes round again.
        pass.lanyard.catchAt(Math.sqrt((2 * rise) / pass.lanyard.gravity), LOOK.land);
        if (glance) pass.lanyard.peek(LOOK.peek.angle, LOOK.peek.length);
      });
      draw();
      run();
    },
    swing: (k = 1) => {
      hanging.forEach((pass, i) => {
        const { velocity, spin } = ARRIVALS[i % ARRIVALS.length];
        pass.lanyard.push({ x: velocity.x * k, y: velocity.y * k, z: velocity.z * k }, spin * k);
      });
      run();
    },
    reprint: async () => {
      await reprint();
      run();
    },
    turn: (direction) => {
      hanging.forEach((pass) => pass.lanyard.turn(direction ?? (pass.lanyard.facing === 0 ? 1 : -1)));
      run();
      const facing = hanging[0]?.lanyard.facing ?? 0;
      onTurn?.(facing);
      return facing;
    },
    facing: () => hanging[0]?.lanyard.facing ?? 0,
    ring: (on) => {
      ringOn = on;
      ringSvg.toggleAttribute("data-on", on);
      if (on) draw();
    },
    pose: (degrees) => {
      hanging.forEach((pass) => (degrees === null ? pass.lanyard.release() : pass.lanyard.aim((degrees * Math.PI) / 180)));
      run();
    },
    awake: () => frame !== 0,
    angle: () => ((hanging[0]?.lanyard.turned ?? 0) * 180) / Math.PI,
    probe: () => {
      const pass = hanging[0];
      const { lanyard } = pass;
      const now = stagePoint(lanyard.cardCentre());
      const rest = stagePoint(lanyard.home);
      return { dx: now.x - rest.x, dy: now.y - rest.y, turn: ((lanyard.turned - lanyard.settlesOn) * 180) / Math.PI, held: lanyard.held, pressed: !!press, calm: pass.calm, asleep: lanyard.asleep, sim: simulated };
    },
  });
  return dispose;
}

/** Yields one animation frame so heavy setup stages do not chain into one long task. */
function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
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
 * PROTOTYPE (Take D, round 11): the room the card's finish reflects, for PMREM. A dim, slightly warm room (darker below,
 * lighter above); a large soft box high to the left and in front, where the key light is; a narrow cool strip to the
 * right; and a faint wash behind the viewer. Facing the viewer, the laminate reflects the faint wash, so the print keeps
 * its colours; turned or tipped, it catches the soft box or the strip, and the sheen moves across it.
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
    const soft = (u: number) => Math.min(1, Math.max(0, u / 0.36)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, u / 0.36)));
    for (let i = 0; i < corners.count; i++) {
      const v = soft(0.5 - Math.abs(corners.getX(i) / w)) * soft(0.5 - Math.abs(corners.getY(i) / h));
      fade.push(v, v, v);
    }
    plane.setAttribute("color", new BufferAttribute(new Float32Array(fade), 3));
    const mesh = new Mesh(plane, material);
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    // A plane faces +z; lookAt turns -z towards the target, so the lit side (BackSide) faces the room's middle.
    room.add(mesh);
  };
  panel(11, 8, LOOK.softbox, 0xfffaf3, [-6, 8, 9]);
  panel(2.6, 12, LOOK.strip, 0xeaf2ff, [10, 1, -2]);
  panel(18, 11, LOOK.front, 0xffffff, [0, -1, 15]);
  return room;
}

/** PROTOTYPE (Take D, round 11): the pool of light's falloff, white with its alpha fading from the middle. */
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

/** PROTOTYPE (Take D, round 11): a rounded rectangle's outline about the card's middle, as points, for the focus ring. */
function ringOutline() {
  return (halfWidth: number, halfHeight: number, radius: number) => {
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
  };
}
