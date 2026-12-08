/*
 * The lanyard's physics (#448): position-based Verlet at a fixed 1/120 s step, so the swing is the same at any frame rate.
 * Two plies of strap run from two fixed anchors above the view down to one crimp; the clip is a rigid rod from the crimp
 * to the card's slot; the card is a rigid body of five particles (its slot, its two lower corners, and a point either side
 * of its centre, so its centre of mass is the card's). No three.js here: plain numbers, so it can be checked on its own.
 *
 * Ideas from Hanging Pass (MIT, xu-yaoting/hanging-pass): the fixed step, gravity from a target pendulum period, a bend
 * constraint against the strap folding into an S, the dragged point held within the cord's reach. From the Vercel Ship
 * 2024 badge write-up: the card is turned back towards the viewer about its vertical axis, so the pass stays readable.
 */

export type Vec3 = { x: number; y: number; z: number };

/** Where the pass rests, in world units (the card's width is 1). */
export type Rest = {
  /** Where each ply leaves the view's top, and beyond: fixed. */
  anchors: readonly [Vec3, Vec3];
  /** The crimp at the foot of the strap, where the clip begins. */
  crimp: Vec3;
  /** The card's centre at rest. */
  centre: Vec3;
};

export type CardShape = {
  width: number;
  height: number;
  /** The slot's upper edge, where the clip's loop carries the card, as a height above the card's centre. */
  hangY: number;
};

export const STEP = 1 / 120;
/** The swing's period as a pendulum, which sets gravity for any size of view. */
const PERIOD = 1.86;
const SEGMENTS = 14;
const ITERATIONS = 10;
/** The strap's own mass and the card's, per particle. The card is far heavier, so the strap follows it. */
const STRAP_MASS = 0.02;
const CRIMP_MASS = 0.08;
/** Velocity lost per second: air on the card, more on the strap. */
const CARD_DAMPING = 0.55;
const STRAP_DAMPING = 1.6;
/** How hard the card is turned back towards the viewer about its vertical axis (rad/s² per radian). */
const FACING = 26;
/**
 * The strap is elastic: pulled past its length, it stretches by up to this many card widths, harder the further it goes,
 * and springs back when let go. Measured against the card, not the strap, so a short strap on a phone gives as much. The
 * give eases in and out over these times (s), so the card is never jerked.
 */
// PROTOTYPE (Take D, round 11): was 1. The pull cord's resistance: a pull now moves the card about half as far as the
// hand, so the click (`click`) is felt as a give.
// PROTOTYPE (Take D, round 14): was 0.55. On a phone the card could be pulled most of its own height below its rest
// (Elias's screenshot); 0.3 keeps the give and its click but stops it a fifth of a card down at most.
const STRETCH = 0.3;
const GIVE_IN = 0.03;
const GIVE_OUT = 0.45;
/**
 * PROTOTYPE (Take D, round 11): the loop sleeps sooner. Once nothing has disturbed the card for CALM_AFTER seconds, the
 * air thickens by CALM_RATE a second, up to CALM_MAX, so the last millimetres of swing die out in a second or two
 * instead of twenty; the swing itself, in its first seconds, is the site's. Still for STILL seconds, it sleeps.
 */
const CALM_AFTER = 1.6;
const CALM_RATE = 3;
const CALM_MAX = 9;
const STILL = 0.35;
/**
 * PROTOTYPE (Take D, round 11): a pass has two faces. The facing torque turns the card to whichever face it is nearer
 * (front or back), so a card thrown past edge-on settles on its back, as a real one does. A guided turn (a flick, the
 * arrow keys, the arrival's glance at the back) eases the card round under a limited torque with its own damping, so it
 * turns once and settles without spinning on.
 */
const TURN_LIMIT = 0.95;
const TURN_DAMPING = 7;
/**
 * PROTOTYPE (Take D, round 12): a tap turns the card over in TURN_TIME seconds: the hand's turn follows an eased path
 * (off at once, slowing into the far face) and the card follows the hand on a spring a little softer than the path, so
 * it lags, catches up and swings a few degrees past before it settles. TURN_K and TURN_C are that spring (rad/s² per
 * radian, per rad/s). A second turn while one is under way starts from where the card is, so it reverses at once.
 */
const TURN_TIME = 0.56;
const TURN_K = 120;
const TURN_C = 12.5;
/**
 * PROTOTYPE (Take D, round 12): let go after a pull, the strap takes its length back in RECOIL seconds rather than
 * GIVE_OUT, so it throws the card up past where it hangs: the strap goes slack and bows, then catches the card again.
 * (0.07 threw the card a third of its height above its rest at 1440; 0.11 keeps the bow and halves the throw.)
 */
const RECOIL = 0.11;
/**
 * PROTOTYPE (Take D, round 14): let go, the card goes home. It swings back freely for HOME_AFTER seconds, then the air
 * round it thickens by HOME_RATE a second up to HOME_MAX, and a spring (HOME_K, ramped in with the air) draws the card's
 * centre to where it rests, so it comes back once without swinging on and is at rest, squarely facing, within about a
 * second. Damping alone (round 14's first try, HOME_MAX 6 and no spring) took up to 2.5 s in the browser after a grab by
 * the strap: the swing's own period (about 1.9 s) is too slow for a critically damped return to beat 1.5 s from a card
 * width away. Simulated (nine grabs by the card and the strap, held 0.6 s, let go): 0.2 to 0.9 s to within 2 px and 1°,
 * asleep by 2.1 s; with damping alone 0.4 to 1.5 s, asleep by 3.9 s.
 */
const HOME_AFTER = 0.1;
const HOME_RATE = 60;
const HOME_MAX = 10;
const HOME_K = 80;

type Link = { a: number; b: number; length: number; mode: "rigid" | "rope" | "apart" };

export class Lanyard {
  readonly pos: Float64Array;
  readonly prev: Float64Array;
  readonly inverseMass: Float64Array;
  readonly links: Link[] = [];
  /** Indices: 0 the crimp, 1 and 2 the anchors, then each ply's inner particles, then the card's five. */
  readonly crimp = 0;
  readonly plies: readonly [number[], number[]];
  readonly card: readonly [number, number, number, number, number];
  /** The card's five particles in the card's own frame (origin at its centre, y up, z out of the face). */
  readonly local: readonly Vec3[];
  readonly strapLength: number;
  readonly clipLength: number;
  readonly gravity: number;
  /** How far the strap can stretch, in world units. */
  private readonly room: number;
  private grab: { weights: number[]; target: Vec3; reach: number } | null = null;
  private still = 0;
  /** How far the strap is stretched now (1 is its own length), and how far the pull asks it to be. */
  private give = 1;
  private wantGive = 1;
  // PROTOTYPE (Take D, round 11): see CALM_AFTER and TURN_LIMIT. `side` is the face to settle on (0 the front, π the
  // back, counted round, so turns wind the strap); `yaw` follows the card's turn continuously; `peek` is a guided glance
  // (an angle over time); `age` is the seconds since anything moved the card; `slack` is the pull cord's give.
  private side = 0;
  private yaw = 0;
  private yawLast = 0;
  private guided = false;
  private peekAt: { t: number; length: number; angle: number } | null = null;
  private age = 0;
  private slack = 0;
  private landing: { t: number; at: number; amount: number } | null = null;
  // PROTOTYPE (Take D, round 12): the timed turn under way (see TURN_TIME), and how fast the strap takes its length back.
  private turning: { from: number; to: number; t: number; length: number } | null = null;
  private recoil = GIVE_OUT;
  private settling = false;
  // PROTOTYPE (Take D, round 14): let go and going home (see HOME_AFTER).
  private homing = false;

  /** PROTOTYPE (Take D, round 14): where the card's centre was laid at rest, for the hold's reach (scene.ts). */
  readonly home: Vec3;

  constructor(rest: Rest, shape: CardShape, facing: 0 | 1 = 0) {
    const { width, height, hangY } = shape;
    this.home = { ...rest.centre };
    this.room = width * STRETCH;
    const depth = width / 2;
    this.local = [
      { x: 0, y: hangY, z: 0 },
      { x: -width / 2, y: -height / 2, z: 0 },
      { x: width / 2, y: -height / 2, z: 0 },
      { x: 0, y: 0, z: depth },
      { x: 0, y: 0, z: -depth },
    ];
    const count = 3 + 2 * (SEGMENTS - 1) + 5;
    this.pos = new Float64Array(count * 3);
    this.prev = new Float64Array(count * 3);
    this.inverseMass = new Float64Array(count);

    const plyInner = (side: 0 | 1) => Array.from({ length: SEGMENTS - 1 }, (_, i) => 3 + side * (SEGMENTS - 1) + i);
    const left = plyInner(0);
    const right = plyInner(1);
    // Each ply from the crimp up to its anchor.
    this.plies = [[0, ...left, 1], [0, ...right, 2]];
    const firstCard = 3 + 2 * (SEGMENTS - 1);
    this.card = [firstCard, firstCard + 1, firstCard + 2, firstCard + 3, firstCard + 4];

    this.set(0, rest.crimp);
    this.set(1, rest.anchors[0]);
    this.set(2, rest.anchors[1]);
    this.plies.forEach((ply) => {
      const top = this.get(ply[ply.length - 1]);
      ply.forEach((index, i) => {
        if (i === 0 || i === ply.length - 1) return;
        const t = i / SEGMENTS;
        this.set(index, { x: rest.crimp.x + (top.x - rest.crimp.x) * t, y: rest.crimp.y + (top.y - rest.crimp.y) * t, z: rest.crimp.z + (top.z - rest.crimp.z) * t });
      });
    });
    // PROTOTYPE (Take D, round 12): a card already turned over (by a tap before the scene came, or before a resize) hangs on its back.
    const flip = facing ? -1 : 1;
    this.card.forEach((index, i) => this.set(index, add(rest.centre, { x: this.local[i].x * flip, y: this.local[i].y, z: this.local[i].z * flip })));
    this.prev.set(this.pos);
    if (facing) this.side = this.yaw = this.yawLast = Math.PI;

    // A card particle weighs enough that the card's centre of mass is its centre: the slot is above it, the corners below.
    const cornerMass = 1;
    const slotMass = (2 * cornerMass * (height / 2)) / hangY;
    this.inverseMass[0] = 1 / CRIMP_MASS;
    this.inverseMass[1] = 0;
    this.inverseMass[2] = 0;
    [...left, ...right].forEach((index) => (this.inverseMass[index] = 1 / STRAP_MASS));
    [slotMass, cornerMass, cornerMass, cornerMass, cornerMass].forEach((mass, i) => (this.inverseMass[this.card[i]] = 1 / mass));

    this.strapLength = distance(rest.anchors[0], rest.crimp);
    const segment = this.strapLength / SEGMENTS;
    for (const ply of this.plies) {
      for (let i = 0; i < ply.length - 1; i++) this.links.push({ a: ply[i], b: ply[i + 1], length: segment, mode: "rope" });
      // Webbing resists folding back on itself.
      for (let i = 0; i < ply.length - 2; i++) this.links.push({ a: ply[i], b: ply[i + 2], length: segment * 1.6, mode: "apart" });
      // Tethers: no particle is further from its anchor than the strap between them, so the light strap cannot stretch
      // under the heavy card however few iterations the step has (long-range attachments).
      const anchor = ply[ply.length - 1];
      for (let i = 0; i < ply.length - 2; i++) this.links.push({ a: anchor, b: ply[i], length: segment * (ply.length - 1 - i), mode: "rope" });
    }
    this.clipLength = distance(rest.crimp, this.get(this.card[0]));
    this.links.push({ a: 0, b: this.card[0], length: this.clipLength, mode: "rigid" });
    // The slot too is tethered to each anchor, so the heavy card cannot drag the light crimp down the clip.
    for (const ply of this.plies) this.links.push({ a: ply[ply.length - 1], b: this.card[0], length: this.strapLength + this.clipLength, mode: "rope" });
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) this.links.push({ a: this.card[i], b: this.card[j], length: distance(this.local[i], this.local[j]), mode: "rigid" });
    }

    // A pendulum of the card's hanging length swings with PERIOD.
    const pivot = midpoint(rest.anchors[0], rest.anchors[1]);
    this.gravity = (4 * Math.PI ** 2 * distance(pivot, rest.centre)) / PERIOD ** 2;
  }

  get(index: number): Vec3 {
    const i = index * 3;
    return { x: this.pos[i], y: this.pos[i + 1], z: this.pos[i + 2] };
  }

  private set(index: number, { x, y, z }: Vec3) {
    const i = index * 3;
    this.pos[i] = x;
    this.pos[i + 1] = y;
    this.pos[i + 2] = z;
  }

  /** Sets the card moving, as if it had just been let go: the arrival's one swing. */
  push(velocity: Vec3, spin = 0) {
    const centre = this.cardCentre();
    this.card.forEach((index) => {
      const i = index * 3;
      const p = this.get(index);
      // Spin about the vertical axis through the centre, plus the push.
      const vx = velocity.x + spin * (p.z - centre.z);
      const vz = velocity.z - spin * (p.x - centre.x);
      this.prev[i] = p.x - vx * STEP;
      this.prev[i + 1] = p.y - velocity.y * STEP;
      this.prev[i + 2] = p.z - vz * STEP;
    });
    this.still = 0;
    this.age = 0;
    this.homing = false;
  }

  /**
   * PROTOTYPE (Take D, round 11): a small push that adds to the card's motion rather than setting it (the draught of the
   * page scrolling past, a pointer brushing by, a finger landing on it). `velocity` in card widths a second.
   */
  nudge(velocity: Vec3, spin = 0) {
    const centre = this.cardCentre();
    this.card.forEach((index) => {
      const i = index * 3;
      const p = this.get(index);
      this.prev[i] -= (velocity.x + spin * (p.z - centre.z)) * STEP;
      this.prev[i + 1] -= velocity.y * STEP;
      this.prev[i + 2] -= (velocity.z - spin * (p.x - centre.x)) * STEP;
    });
    this.still = 0;
    this.age = 0;
  }

  /**
   * PROTOTYPE (Take D, round 11, timed in round 12): turns the card over, one way (+1) or the other (-1), from the face
   * it is settling on (or `from`), in TURN_TIME from wherever it is now; a glance under way gives way to it.
   */
  turn(direction: 1 | -1, from = this.side) {
    this.side = from + Math.PI * direction;
    const left = Math.abs(this.side - this.yaw);
    this.turning = { from: this.yaw, to: this.side, t: 0, length: Math.max(0.22, TURN_TIME * Math.min(1.25, left / Math.PI)) };
    this.peekAt = null;
    this.guided = this.settling = true;
    this.still = 0;
    this.age = 0;
  }

  /** PROTOTYPE (Take D, round 11): the turn (rad) the card is settling on; a flick turns over from it. */
  get settlesOn() {
    return this.side;
  }

  /** PROTOTYPE (Take D, round 11): which face is towards the viewer once the card settles: 0 the front, 1 the back. */
  get facing(): 0 | 1 {
    return (((Math.round(this.side / Math.PI) % 2) + 2) % 2) as 0 | 1;
  }

  /** PROTOTYPE (Take D, round 11): the card's turn now, in radians from its front, counted round. */
  get turned() {
    return this.yaw;
  }

  /** PROTOTYPE (Take D, round 11): a guided glance: turns `angle` (rad) and back over `length` seconds. */
  peek(angle: number, length: number) {
    this.peekAt = { t: 0, length, angle };
    this.guided = true;
    this.still = 0;
    this.age = 0;
  }

  /** PROTOTYPE (Take D, round 11): the pull cord's click: while held, the strap gives `units` more, at once. */
  click(units: number) {
    this.slack = units;
    this.age = 0;
  }

  /** PROTOTYPE (Take D, round 11): for the captures only: turns the card to `angle` (rad from its front) and keeps it there. */
  aim(angle: number) {
    this.side = angle;
    this.turning = null;
    this.settling = false;
    this.guided = true;
    this.still = 0;
    this.age = 0;
  }

  /**
   * PROTOTYPE (Take D, round 11): the arrival's catch. `seconds` after a drop, as the strap takes the card's weight, it
   * gives by `amount` of its length for a moment and takes it back over GIVE_OUT, so the card lands with weight.
   */
  catchAt(seconds: number, amount: number) {
    this.landing = { t: 0, at: seconds, amount };
  }

  private nearestSide() {
    return Math.round(this.yaw / Math.PI) * Math.PI;
  }

  /** The card's frame: its centre, and its x (right), y (up) and z (out of the face) axes in world space. */
  frame() {
    const [s, l, r] = this.card.map((index) => this.get(index));
    const x = normalise(sub(r, l));
    const foot = midpoint(l, r);
    const up = sub(s, foot);
    const y = normalise(sub(up, scale(x, dot(up, x))));
    const z = cross(x, y);
    // The slot sits hangY above the centre along y.
    const centre = sub(s, scale(y, this.local[0].y));
    return { centre, x, y, z };
  }

  cardCentre(): Vec3 {
    return this.frame().centre;
  }

  /** Takes hold of the card at a point in its own frame; the point then follows `target` until let go. */
  hold(point: Vec3, target: Vec3) {
    // The point as an affine mix of the slot, the two corners and the front point: those weights move it with the card.
    const [o, a, b, c] = this.local;
    const weights = solveAffine(sub(a, o), sub(b, o), sub(c, o), sub(point, o));
    const reach = this.strapLength + this.clipLength + distance(point, o);
    this.grab = { weights: [1 - weights.x - weights.y - weights.z, weights.x, weights.y, weights.z], target, reach };
    this.still = 0;
    // PROTOTYPE (Take D, round 11): a hand overrides any guided turn.
    this.age = 0;
    this.guided = this.settling = false;
    this.turning = null;
    this.peekAt = null;
    this.homing = false;
  }

  move(target: Vec3) {
    if (this.grab) this.grab.target = target;
  }

  /** PROTOTYPE (Take D, round 13): `keep`, the face (rad) a pull let go settles on, whatever the strap twisted it to.
   *  PROTOTYPE (Take D, round 14): and it goes home (HOME_AFTER), turning squarely to that face on the turn's own spring. */
  release(keep?: number) {
    const was = this.grab !== null;
    this.grab = null;
    this.wantGive = 1;
    // PROTOTYPE (Take D, round 12): a stretched strap recoils (see RECOIL).
    this.recoil = this.give > 1.02 ? RECOIL : GIVE_OUT;
    // PROTOTYPE (Take D, round 11): let go, the card settles on the face it is nearer; the give goes with the hand.
    this.slack = 0;
    this.age = 0;
    this.still = 0;
    this.side = keep ?? this.nearestSide();
    if (was) {
      this.homing = true;
      this.turning = null;
      this.peekAt = null;
      this.guided = this.settling = true;
    }
  }

  get held() {
    return this.grab !== null;
  }

  /** True once nothing has moved for a second, the card is not held and the strap is back to its length: the loop can sleep. */
  get asleep() {
    // PROTOTYPE (Take D, round 11): was `this.still > 1 / STEP`; see STILL. A guided turn is never asleep.
    return !this.grab && this.give === 1 && !this.guided && this.still > STILL / STEP;
  }

  wake() {
    this.still = 0;
    this.age = 0;
  }

  /**
   * How far the pointer pulls past the cord's reach asks the strap to stretch: ever less the further it goes, up to
   * STRETCH card widths. Only the strap stretches; the clip and the card do not.
   */
  private pulled({ target, reach }: { target: Vec3; reach: number }) {
    const over = Math.max(0, distance(target, midpoint(this.get(1), this.get(2))) - reach);
    const room = this.room;
    return 1 + (room * (1 - Math.exp(-over / room))) / this.strapLength;
  }

  /** The held point's target, within what the strap reaches as stretched now, so the hold never strains the strap. */
  private withinReach({ target, reach }: { target: Vec3; reach: number }): Vec3 {
    const pivot = midpoint(this.get(1), this.get(2));
    const away = sub(target, pivot);
    const length = Math.hypot(away.x, away.y, away.z);
    const allowed = reach + this.strapLength * (this.give - 1);
    return length > allowed ? add(pivot, scale(away, allowed / length)) : target;
  }

  step() {
    const { pos, prev, inverseMass } = this;
    // The strap's give follows the pull, quickly while held and more slowly as it springs back.
    // PROTOTYPE (Take D, round 11): plus the pull cord's click, `slack`.
    if (this.grab) this.wantGive = this.pulled(this.grab) + this.slack / this.strapLength;
    else if (this.landing) {
      const landing = this.landing;
      landing.t += STEP;
      if (landing.t >= landing.at) this.wantGive = landing.t < landing.at + 0.07 ? 1 + landing.amount : 1;
      if (landing.t >= landing.at + 0.07) this.landing = null;
    }
    const ease = this.wantGive > this.give ? GIVE_IN : this.grab ? GIVE_OUT : this.recoil;
    this.give += (this.wantGive - this.give) * Math.min(1, STEP / ease);
    if (Math.abs(this.give - this.wantGive) < 1e-4) {
      this.give = this.wantGive;
      if (this.give === 1) this.recoil = GIVE_OUT;
    }
    const aim = this.grab && this.withinReach(this.grab);
    const card = new Set(this.card);
    let fastest = 0;
    // PROTOTYPE (Take D, round 11): see CALM_AFTER.
    this.age += STEP;
    if (this.peekAt) this.age = 0;
    const calm = this.grab ? 0 : Math.min(CALM_MAX, Math.max(0, (this.age - CALM_AFTER) * CALM_RATE));
    // PROTOTYPE (Take D, round 14): going home (see HOME_AFTER).
    const home = this.grab || !this.homing ? 0 : Math.min(HOME_MAX, Math.max(0, (this.age - HOME_AFTER) * HOME_RATE));
    let draw: Vec3 | null = null;
    if (home > 0 && HOME_K > 0) {
      const centre = this.cardCentre();
      const k = ((HOME_K * home) / HOME_MAX) * STEP * STEP;
      draw = { x: (this.home.x - centre.x) * k, y: (this.home.y - centre.y) * k, z: (this.home.z - centre.z) * k };
    }
    for (let index = 0; index < inverseMass.length; index++) {
      if (inverseMass[index] === 0) continue;
      const keep = 1 - ((card.has(index) ? CARD_DAMPING : STRAP_DAMPING) + Math.max(calm, home)) * STEP;
      const i = index * 3;
      for (let k = 0; k < 3; k++) {
        const velocity = (pos[i + k] - prev[i + k]) * keep;
        prev[i + k] = pos[i + k];
        pos[i + k] += velocity + (k === 1 ? -this.gravity * STEP * STEP : 0) + (draw && card.has(index) ? (k === 0 ? draw.x : k === 1 ? draw.y : draw.z) : 0);
        fastest = Math.max(fastest, Math.abs(velocity));
      }
    }
    this.face();
    for (let iteration = 0; iteration < ITERATIONS; iteration++) {
      for (const link of this.links) this.solve(link);
      if (this.grab && aim) this.pull(this.grab.weights, aim);
    }
    this.still = fastest < 2e-5 ? this.still + 1 : 0;
    // PROTOTYPE (Take D, round 14): home and still, it is the card at rest again (a tap then turns it as round 12's did).
    if (this.homing && this.still > STILL / STEP) this.homing = false;
  }

  /** Turns the card back towards the viewer about the vertical axis through its centre, as an angular acceleration. */
  private face() {
    // PROTOTYPE (Take D, round 11): the turn is followed round (held or not), and the card is turned to its `side`
    // (front or back) rather than always to its front; a guided turn limits the torque and damps the turn's speed.
    const { centre, x } = this.frame();
    const now = Math.atan2(x.z, x.x);
    const delta = wrap(now - this.yawLast);
    this.yawLast = now;
    this.yaw += delta;
    if (this.grab) return;
    let target = this.side;
    // PROTOTYPE (Take D, round 12): the timed turn: the hand's path and its speed (see TURN_TIME).
    let rate = 0;
    if (this.turning) {
      const turn = this.turning;
      turn.t += STEP;
      const u = Math.min(1, turn.t / turn.length);
      const span = turn.to - turn.from;
      const rest = 1 - u;
      target = turn.from + span * (1 - rest * rest * rest);
      rate = (span * 3 * rest * rest) / turn.length;
      if (u >= 1) this.turning = null;
    }
    if (this.peekAt) {
      const peek = this.peekAt;
      peek.t += STEP;
      const u = Math.min(1, peek.t / peek.length);
      target += peek.angle * Math.sin(Math.PI * u) ** 2;
      if (u >= 1) this.peekAt = null;
    }
    const error = this.yaw - target;
    let acceleration = -FACING * error;
    if (this.guided && this.settling) {
      // PROTOTYPE (Take D, round 12): a tapped turn, and its settling on the far face, on the turn's own spring.
      acceleration = -TURN_K * error - TURN_C * (delta / STEP - rate);
      if (!this.turning && Math.abs(error) < 0.02 && Math.abs(delta / STEP) < 0.15) this.guided = this.settling = false;
    } else if (this.guided) {
      acceleration = -FACING * Math.max(-TURN_LIMIT, Math.min(TURN_LIMIT, error)) - TURN_DAMPING * (delta / STEP);
      if (!this.peekAt && Math.abs(error) < 0.02 && Math.abs(delta / STEP) < 0.15) this.guided = false;
    }
    const angle = -acceleration * STEP * STEP;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (const index of this.card) {
      const i = index * 3;
      const dx = this.pos[i] - centre.x;
      const dz = this.pos[i + 2] - centre.z;
      this.pos[i] = centre.x + dx * cos + dz * sin;
      this.pos[i + 2] = centre.z - dx * sin + dz * cos;
    }
  }

  private solve({ a, b, length: rest, mode }: Link) {
    const { pos, inverseMass } = this;
    // The strap and its tethers stretch with the give; the clip and the card are rigid.
    const length = mode === "rigid" ? rest : rest * this.give;
    const wa = inverseMass[a];
    const wb = inverseMass[b];
    if (wa + wb === 0) return;
    const ia = a * 3;
    const ib = b * 3;
    const dx = pos[ib] - pos[ia];
    const dy = pos[ib + 1] - pos[ia + 1];
    const dz = pos[ib + 2] - pos[ia + 2];
    const d = Math.hypot(dx, dy, dz) || 1e-9;
    if (mode === "rope" && d <= length) return;
    if (mode === "apart" && d >= length) return;
    const k = (d - length) / (d * (wa + wb));
    pos[ia] += dx * k * wa;
    pos[ia + 1] += dy * k * wa;
    pos[ia + 2] += dz * k * wa;
    pos[ib] -= dx * k * wb;
    pos[ib + 1] -= dy * k * wb;
    pos[ib + 2] -= dz * k * wb;
  }

  /** Moves the held point to its target, sharing the move among the four particles that carry it by their weights. */
  private pull(weights: number[], target: Vec3) {
    const carriers = this.card.slice(0, 4);
    const now = carriers.reduce((sum, index, i) => add(sum, scale(this.get(index), weights[i])), { x: 0, y: 0, z: 0 });
    const gap = sub(target, now);
    const share = carriers.reduce((sum, index, i) => sum + this.inverseMass[index] * weights[i] ** 2, 0);
    carriers.forEach((index, i) => {
      const k = (this.inverseMass[index] * weights[i]) / share;
      const at = index * 3;
      this.pos[at] += gap.x * k;
      this.pos[at + 1] += gap.y * k;
      this.pos[at + 2] += gap.z * k;
    });
  }
}

export const add = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
export const sub = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
export const scale = (a: Vec3, k: number): Vec3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });
export const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
export const distance = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
export const midpoint = (a: Vec3, b: Vec3): Vec3 => scale(add(a, b), 0.5);
export const normalise = (a: Vec3): Vec3 => scale(a, 1 / (Math.hypot(a.x, a.y, a.z) || 1));
/** PROTOTYPE (Take D, round 11): an angle brought into (-π, π]. */
const wrap = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

/** Solves a·u + b·v + c·w = p for (u, v, w), by Cramer's rule. */
function solveAffine(a: Vec3, b: Vec3, c: Vec3, p: Vec3): Vec3 {
  const det = dot(a, cross(b, c));
  return { x: dot(p, cross(b, c)) / det, y: dot(a, cross(p, c)) / det, z: dot(a, cross(b, p)) / det };
}
