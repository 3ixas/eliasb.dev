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
// 0.3 keeps the pull cord's give and its click (`click`) but stops the card a fifth of a card down at most: more let a
// phone pull it most of its own height below its rest (CLIMB round 14).
const STRETCH = 0.3;
const GIVE_IN = 0.03;
const GIVE_OUT = 0.45;
/**
 * The loop sleeps soon. Once nothing has disturbed the card for CALM_AFTER seconds, the
 * air thickens by CALM_RATE a second, up to CALM_MAX, so the last millimetres of swing die out in a second or two
 * instead of twenty; the swing itself, in its first seconds, is the site's. Still for STILL seconds, it sleeps.
 */
const CALM_AFTER = 1.6;
const CALM_RATE = 3;
const CALM_MAX = 9;
const STILL = 0.35;
/**
 * A pass has two faces. The facing torque turns the card to whichever face it is nearer (front or back), so a card
 * thrown past edge-on settles on its back, as a real one does.
 *
 * A tap turns the card over in TURN_TIME seconds: the hand's turn follows an eased path
 * (off at once, slowing into the far face) and the card follows the hand on a spring a little softer than the path, so
 * it lags, catches up and swings a few degrees past before it settles. TURN_K and TURN_C are that spring (rad/s² per
 * radian, per rad/s). A second turn while one is under way starts from where the card is, so it reverses at once.
 */
const TURN_TIME = 0.56;
const TURN_K = 120;
const TURN_C = 12.5;
/**
 * Let go after a pull, the strap takes its length back in RECOIL seconds rather than
 * GIVE_OUT, so it throws the card up past where it hangs: the strap goes slack and bows, then catches the card again.
 * (0.07 threw the card a third of its height above its rest at 1440; 0.11 keeps the bow and halves the throw.)
 */
const RECOIL = 0.11;
/**
 * Let go, the card goes home. It swings back freely for HOME_AFTER seconds, then the air
 * round it thickens by HOME_RATE a second up to HOME_MAX, and a spring (HOME_K, ramped in with the air) draws the card's
 * centre to where it rests, so it comes back once without swinging on and is at rest, squarely facing, within about a
 * second. Damping alone (HOME_MAX 6 and no spring) took up to 2.5 s in the browser after a grab by
 * the strap: the swing's own period (about 1.9 s) is too slow for a critically damped return to beat 1.5 s from a card
 * width away. Simulated (nine grabs by the card and the strap, held 0.6 s, let go): 0.2 to 0.9 s to within 2 px and 1°,
 * asleep by 2.1 s; with damping alone 0.4 to 1.5 s, asleep by 3.9 s.
 */
const HOME_AFTER = 0.1;
const HOME_RATE = 60;
const HOME_MAX = 10;
const HOME_K = 80;

/**
 * A card that roams (calm climb) comes off its clip once the hand is UNCLIP card widths past the strap's length. From then
 * it is a free body the hand carries: the held point follows on a tight spring (GRIP, rad/s), and the card trails the
 * movement, leaning, tipping and turning on a loose one (TRAIL, rad/s, with its damping ratio). Let go, it flies to where
 * it hangs on a spring (FLY) that tightens as it goes, so it cannot dawdle; the clip catches it as it arrives, at CATCH
 * card widths a second at most, and the strap takes the rest of the swing. FLY_MAX seconds is the longest it may take.
 */
export const UNCLIP = 0.5;
const GRIP = 62;
const TRAIL = { rate: 12, damping: 0.42 };
const FLY = { rate: 7, gains: 6, damping: 0.62 };
const FLY_MAX = 1.1;
const CATCH = 2.1;
/** The card in the hand comes this much nearer than the wall it hangs on (card widths), so its shadow softens. */
const LIFT = 0.16;
/** How hard a held, still clipped card keeps itself upright in the plane of the view (rad/s² per radian). */
const UPRIGHT = 90;
/** With no card on it, the strap draws in to this much of its length, and the air stops its swing sooner. */
const SLACK_STRAP = 0.93;
const SLACK_DAMPING = 3.4;

type Link = { a: number; b: number; length: number; mode: "rigid" | "rope" | "apart"; clip?: true };

/** A card off its clip: its centre, its lean (in the plane of the view), tip (top towards the viewer) and turn, each with its speed. */
type Body = { centre: Vec3; velocity: Vec3; lean: Spun; tip: Spun; turn: Spun; held: { point: Vec3; at: Vec3 } | null; flying: number };
type Spun = { at: number; speed: number };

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
  // `side` is the face to settle on (0 the front, π the back, counted round, so turns wind the strap); `yaw` follows the
  // card's turn continuously; `guided` while a turn or a return home settles on the turn's own spring; `age` is the
  // seconds since anything moved the card (see CALM_AFTER); `slack` is the pull cord's give.
  private side = 0;
  private yaw = 0;
  private yawLast = 0;
  private guided = false;
  private age = 0;
  private slack = 0;
  /** The timed turn under way (see TURN_TIME), how fast the strap takes its length back, and whether it is going home. */
  private turning: { from: number; to: number; t: number; length: number } | null = null;
  private recoil = GIVE_OUT;
  private homing = false;

  /** Whether the card may come off its clip (calm climb); off, the strap always holds it. */
  roams = false;
  private body: Body | null = null;
  /** Where the clip's loop is: in the slot, or with no card on it, hanging free. */
  private readonly loop: number;
  private clicked = false;
  private leant = 0;

  /** Where the card's centre was laid at rest, for the hold's reach (scene.ts). */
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
    const count = 3 + 2 * (SEGMENTS - 1) + 5 + 1;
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

    this.loop = count - 1;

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
    // A card already turned over (by a tap before the scene came, or before a resize) hangs on its back.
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
    this.links.push({ a: 0, b: this.card[0], length: this.clipLength, mode: "rigid", clip: true });
    // The slot too is tethered to each anchor, so the heavy card cannot drag the light crimp down the clip.
    for (const ply of this.plies) this.links.push({ a: ply[ply.length - 1], b: this.card[0], length: this.strapLength + this.clipLength, mode: "rope", clip: true });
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

  /** Whether the card is off its clip: in the hand, or on its way home. */
  get free() {
    return this.body !== null;
  }

  /** The foot of the clip's loop. */
  get hook(): Vec3 {
    return this.get(this.body ? this.loop : this.card[0]);
  }

  /** Sets the card moving, as if it had just been let go: the arrival's one swing. */
  push(velocity: Vec3, spin = 0) {
    if (this.body) return;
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
   * A small push that adds to the card's motion rather than setting it (the draught of the
   * page scrolling past, a pointer brushing by, a finger landing on it). `velocity` in card widths a second.
   */
  nudge(velocity: Vec3, spin = 0) {
    if (this.body) return;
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
   * Turns the card over, one way (+1) or the other (-1), from the face it is settling on, in TURN_TIME from wherever it
   * is now.
   */
  turn(direction: 1 | -1) {
    this.side += Math.PI * direction;
    const left = Math.abs(this.side - this.yaw);
    this.turning = { from: this.yaw, to: this.side, t: 0, length: Math.max(0.22, TURN_TIME * Math.min(1.25, left / Math.PI)) };
    this.guided = true;
    this.still = 0;
    this.age = 0;
  }

  /** The turn (rad) the card is settling on. */
  get settlesOn() {
    return this.side;
  }

  /** Which face is towards the viewer once the card settles: 0 the front, 1 the back. */
  get facing(): 0 | 1 {
    return (((Math.round(this.side / Math.PI) % 2) + 2) % 2) as 0 | 1;
  }

  /** The card's turn now, in radians from its front, counted round. */
  get turned() {
    return this.yaw;
  }

  /** The pull cord's click: while held, the strap gives `units` more, at once. */
  click(units: number) {
    this.slack = units;
    this.clicked = true;
    this.age = 0;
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
    this.clicked = false;
    if (this.body) {
      // Caught on its way home.
      this.body.held = { point, at: this.carried(this.body, point) };
      this.body.flying = 0;
    }
    // The point as an affine mix of the slot, the two corners and the front point: those weights move it with the card.
    const [o, a, b, c] = this.local;
    const weights = solveAffine(sub(a, o), sub(b, o), sub(c, o), sub(point, o));
    const reach = this.strapLength + this.clipLength + distance(point, o);
    this.grab = { weights: [1 - weights.x - weights.y - weights.z, weights.x, weights.y, weights.z], target, reach };
    this.still = 0;
    const { y } = this.frame();
    this.leant = Math.atan2(-y.x, y.y);
    // A hand overrides any turn.
    this.age = 0;
    this.guided = false;
    this.turning = null;
    this.homing = false;
  }

  move(target: Vec3) {
    if (this.grab) this.grab.target = target;
  }

  /** Lets go. `keep` is the face (rad) the card then settles on, whatever the strap twisted it to; it goes home
   *  (HOME_AFTER), turning squarely to that face on the turn's own spring. Says whether the cord had clicked with the card
   *  still on its clip. */
  release(keep?: number): boolean {
    const was = this.grab !== null;
    const clicked = this.clicked && !this.body;
    this.clicked = false;
    this.grab = null;
    this.wantGive = 1;
    // A stretched strap recoils (see RECOIL).
    this.recoil = this.give > 1.02 ? RECOIL : GIVE_OUT;
    // The give goes with the hand.
    this.slack = 0;
    this.age = 0;
    this.still = 0;
    this.side = keep ?? this.nearestSide();
    if (was) {
      this.homing = true;
      this.turning = null;
      this.guided = true;
    }
    if (this.body) {
      // It leaves the hand at the hand's speed, within reason.
      const { velocity } = this.body;
      this.body.velocity = scale(velocity, Math.min(1, 8 / (Math.hypot(velocity.x, velocity.y, velocity.z) || 1)));
      this.body.held = null;
      this.body.flying = 0;
    }
    return clicked;
  }

  get held() {
    return this.grab !== null;
  }

  /** True once nothing has moved for STILL, the card is not held or turning and the strap is back to its length: the loop can sleep. */
  get asleep() {
    return !this.grab && !this.body && this.give === 1 && !this.guided && this.still > STILL / STEP;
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

  /** How far the hand is past the strap's own length. */
  private strained({ target, reach }: { target: Vec3; reach: number }) {
    return distance(target, midpoint(this.get(1), this.get(2))) - reach;
  }

  /** The card comes off: its body carries on from where the strap had it, and the loop hangs from the crimp on its own. */
  private unclip(point: Vec3) {
    const { centre, x, y } = this.frame();
    const speed = (index: number): Vec3 => {
      const i = index * 3;
      return { x: (this.pos[i] - this.prev[i]) / STEP, y: (this.pos[i + 1] - this.prev[i + 1]) / STEP, z: (this.pos[i + 2] - this.prev[i + 2]) / STEP };
    };
    const front = speed(this.card[3]);
    const back = speed(this.card[4]);
    // Its frame as a turn about the vertical, then a tip and a lean in the plane of the view (see `carried`).
    const lean = Math.atan2(-y.x, y.y);
    const tip = Math.asin(Math.max(-1, Math.min(1, y.z)));
    const level = { x: x.x * Math.cos(lean) + x.y * Math.sin(lean), y: -x.x * Math.sin(lean) + x.y * Math.cos(lean), z: x.z };
    const turn = Math.atan2(level.z * Math.cos(tip) - level.y * Math.sin(tip), level.x);
    this.body = {
      centre,
      velocity: midpoint(front, back),
      lean: { at: lean, speed: 0 },
      tip: { at: tip, speed: 0 },
      turn: { at: this.yaw + wrap(turn - this.yaw), speed: 0 },
      held: null,
      flying: 0,
    };
    this.body.held = { point, at: this.carried(this.body, point) };
    this.place(this.loop, this.get(this.card[0]), this.card[0]);
    this.inverseMass[this.loop] = 1 / CRIMP_MASS;
    this.slack = 0;
    this.clicked = false;
    this.recoil = RECOIL;
  }

  /** The clip catches the card: its loop and the crimp meet the slot where it is, and the strap has it again. */
  private catch(body: Body) {
    const speed = Math.hypot(body.velocity.x, body.velocity.y, body.velocity.z);
    const keep = Math.min(1, CATCH / (speed || 1));
    this.body = null;
    this.card.forEach((index) => {
      for (let i = index * 3; i < index * 3 + 3; i++) this.prev[i] = this.pos[i] - (this.pos[i] - this.prev[i]) * keep;
    });
    const slot = this.get(this.card[0]);
    const { y } = this.frame();
    this.inverseMass[this.loop] = 0;
    this.place(0, add(slot, scale(y, this.clipLength)), this.card[0]);
    // However far it was caught from its place, the strap has that much give and takes it back, so nothing jerks.
    const pivot = midpoint(this.get(1), this.get(2));
    this.give = Math.max(1, (distance(pivot, slot) - this.clipLength) / this.strapLength);
    this.wantGive = 1;
    this.recoil = GIVE_OUT / 2;
    this.yawLast = this.yaw;
    this.homing = true;
    this.guided = true;
    this.turning = null;
    this.age = 0;
    this.still = 0;
  }

  /** Puts a particle somewhere, moving as another does. */
  private place(index: number, at: Vec3, like: number) {
    const speed = [0, 1, 2].map((k) => this.pos[like * 3 + k] - this.prev[like * 3 + k]);
    this.set(index, at);
    speed.forEach((value, k) => (this.prev[index * 3 + k] = this.pos[index * 3 + k] - value));
  }

  /** A point of the free card (in its own frame) in world space: turned about the vertical, tipped, then leant. */
  private carried({ centre, lean, tip, turn }: Body, point: Vec3): Vec3 {
    return add(centre, spun(point, lean.at, tip.at, turn.at));
  }

  /** One step of a card off its clip (see UNCLIP). */
  private roam(body: Body) {
    const { held } = body;
    const was = body.centre;
    if (held && this.grab) {
      // The held point keeps to the hand, a little nearer the viewer than the wall.
      const target = { ...this.grab.target, z: this.grab.target.z + LIFT };
      const pace = { x: body.velocity.x, y: body.velocity.y, z: body.velocity.z };
      for (const k of ["x", "y", "z"] as const) {
        pace[k] += (GRIP * GRIP * (target[k] - held.at[k]) - 2 * GRIP * pace[k]) * STEP;
        held.at[k] += pace[k] * STEP;
      }
      body.velocity = pace;
    } else {
      body.flying += STEP;
      const rate = FLY.rate + FLY.gains * body.flying;
      for (const k of ["x", "y", "z"] as const) {
        body.velocity[k] += (rate * rate * (this.home[k] - body.centre[k]) - 2 * FLY.damping * rate * body.velocity[k]) * STEP;
      }
      body.centre = add(body.centre, scale(body.velocity, STEP));
    }
    // It trails the movement: the far end lags, the air tips it and turns it a little off its face.
    const { velocity } = body;
    const within = (value: number, most: number) => Math.max(-most, Math.min(most, value));
    // Held off its middle, it hangs a little to that side.
    const hang = held ? within(held.point.x * Math.cos(body.turn.at) * 0.35, 0.16) : 0;
    const toward = (angle: Spun, target: number, rate: number, damping: number) => {
      angle.speed += (rate * rate * (target - angle.at) - 2 * damping * rate * angle.speed) * STEP;
      angle.at += angle.speed * STEP;
    };
    const settle = held ? 1 : Math.max(0, 1 - distance(body.centre, this.home) * 2);
    const trail = held ? 1 : 1 - settle;
    toward(body.lean, hang + within(-velocity.x * 0.045, 0.42) * trail, TRAIL.rate, TRAIL.damping);
    toward(body.tip, within(-velocity.y * 0.04, 0.4) * trail, TRAIL.rate, TRAIL.damping);
    toward(body.turn, this.side + within(velocity.x * 0.04, 0.42) * trail, TRAIL.rate, 0.6);
    // The held point stays under the hand however the card leans about it.
    if (held) body.centre = sub(held.at, spun(held.point, body.lean.at, body.tip.at, body.turn.at));
    this.card.forEach((index, i) => {
      for (let k = index * 3; k < index * 3 + 3; k++) this.prev[k] = this.pos[k];
      this.set(index, this.carried(body, this.local[i]));
    });
    this.yaw = this.yawLast = body.turn.at;
    if (held) return;
    // Home: at its place, or just past it.
    const gap = distance(body.centre, this.home);
    const past = dot(sub(this.home, body.centre), sub(body.centre, was)) <= 0;
    if (gap < 0.04 || (past && gap < 0.3) || body.flying > FLY_MAX) this.catch(body);
  }

  step() {
    if (this.roams && this.grab && !this.body && this.strained(this.grab) > UNCLIP) {
      const [slot, left, right, front] = this.grab.weights;
      const at = [slot, left, right, front].reduce((sum, weight, i) => add(sum, scale(this.local[i], weight)), { x: 0, y: 0, z: 0 });
      this.unclip(at);
    }
    const { pos, prev, inverseMass } = this;
    // The strap's give follows the pull, quickly while held and more slowly as it springs back.
    // Plus the pull cord's click, `slack`.
    if (this.body) this.wantGive = SLACK_STRAP;
    else if (this.grab) this.wantGive = this.pulled(this.grab) + this.slack / this.strapLength;
    const ease = this.wantGive > this.give ? GIVE_IN : this.grab ? GIVE_OUT : this.recoil;
    this.give += (this.wantGive - this.give) * Math.min(1, STEP / ease);
    if (Math.abs(this.give - this.wantGive) < 1e-4) {
      this.give = this.wantGive;
      if (this.give === 1) this.recoil = GIVE_OUT;
    }
    const free = this.body;
    const aim = this.grab && !free && this.withinReach(this.grab);
    const card = new Set(this.card);
    let fastest = 0;
    // See CALM_AFTER.
    this.age += STEP;
    const calm = this.grab ? 0 : Math.min(CALM_MAX, Math.max(0, (this.age - CALM_AFTER) * CALM_RATE));
    // Going home (see HOME_AFTER).
    const home = free || this.grab || !this.homing ? 0 : Math.min(HOME_MAX, Math.max(0, (this.age - HOME_AFTER) * HOME_RATE));
    let draw: Vec3 | null = null;
    if (home > 0 && HOME_K > 0) {
      const centre = this.cardCentre();
      const k = ((HOME_K * home) / HOME_MAX) * STEP * STEP;
      draw = { x: (this.home.x - centre.x) * k, y: (this.home.y - centre.y) * k, z: (this.home.z - centre.z) * k };
    }
    for (let index = 0; index < inverseMass.length; index++) {
      if (inverseMass[index] === 0 || (free && card.has(index))) continue;
      const keep = 1 - ((card.has(index) ? CARD_DAMPING : free ? SLACK_DAMPING : STRAP_DAMPING) + Math.max(calm, home)) * STEP;
      const i = index * 3;
      for (let k = 0; k < 3; k++) {
        const velocity = (pos[i + k] - prev[i + k]) * keep;
        prev[i + k] = pos[i + k];
        pos[i + k] += velocity + (k === 1 ? -this.gravity * STEP * STEP : 0) + (draw && card.has(index) ? (k === 0 ? draw.x : k === 1 ? draw.y : draw.z) : 0);
        fastest = Math.max(fastest, Math.abs(velocity));
      }
    }
    if (free) {
      this.roam(free);
      this.still = 0;
      // Caught this step, the strap takes it from the next.
      if (!this.body) return;
    } else this.face();
    for (let iteration = 0; iteration < ITERATIONS; iteration++) {
      for (const link of this.links) if (!free || !link.clip) this.solve(link);
      if (free) this.solve({ a: 0, b: this.loop, length: this.clipLength, mode: "rigid" });
      if (this.grab && aim) this.pull(this.grab.weights, aim);
    }
    this.still = fastest < 2e-5 ? this.still + 1 : 0;
    // Home and still, it is the card at rest again.
    if (this.homing && this.still > STILL / STEP) this.homing = false;
  }

  /** Turns the card back towards the viewer about the vertical axis through its centre, as an angular acceleration. */
  private face() {
    // The turn is followed round (held or not), and the card is turned to its `side` (front or back).
    const { centre, x } = this.frame();
    const now = Math.atan2(x.z, x.x);
    const delta = wrap(now - this.yawLast);
    this.yawLast = now;
    this.yaw += delta;
    if (this.grab) {
      if (this.roams) this.upright();
      return;
    }
    let target = this.side;
    // The timed turn: the hand's path and its speed (see TURN_TIME).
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
    const error = this.yaw - target;
    let acceleration = -FACING * error;
    if (this.guided) {
      // A tapped turn, or a return home, settles on the face on the turn's own spring.
      acceleration = -TURN_K * error - TURN_C * (delta / STEP - rate);
      if (!this.turning && Math.abs(error) < 0.02 && Math.abs(delta / STEP) < 0.15) this.guided = false;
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

  /** In the hand with the strap slack, nothing but the hand holds the card: it keeps itself upright, as a wrist would. */
  private upright() {
    const { centre, y } = this.frame();
    const lean = Math.atan2(-y.x, y.y);
    const speed = wrap(lean - this.leant) / STEP;
    this.leant = lean;
    const angle = -(UPRIGHT * lean + 2 * 0.6 * Math.sqrt(UPRIGHT) * speed) * STEP * STEP;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (const index of this.card) {
      const i = index * 3;
      const dx = this.pos[i] - centre.x;
      const dy = this.pos[i + 1] - centre.y;
      this.pos[i] = centre.x + dx * cos - dy * sin;
      this.pos[i + 1] = centre.y + dx * sin + dy * cos;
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
/** A vector turned about the vertical (counted as `Lanyard.turned` is), tipped (top towards the viewer), then leant in the view's plane. */
function spun({ x, y, z }: Vec3, lean: number, tip: number, turn: number): Vec3 {
  const across = x * Math.cos(turn) - z * Math.sin(turn);
  const out = x * Math.sin(turn) + z * Math.cos(turn);
  const up = y * Math.cos(tip) - out * Math.sin(tip);
  return { x: across * Math.cos(lean) - up * Math.sin(lean), y: across * Math.sin(lean) + up * Math.cos(lean), z: y * Math.sin(tip) + out * Math.cos(tip) };
}
/** An angle brought into (-π, π]. */
const wrap = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

/** Solves a·u + b·v + c·w = p for (u, v, w), by Cramer's rule. */
function solveAffine(a: Vec3, b: Vec3, c: Vec3, p: Vec3): Vec3 {
  const det = dot(a, cross(b, c));
  return { x: dot(p, cross(b, c)) / det, y: dot(a, cross(p, c)) / det, z: dot(a, cross(b, p)) / det };
}
