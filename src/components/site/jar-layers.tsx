import type { CSSProperties, ReactNode } from "react";
import { Hand, rng } from "@/components/site/hand";
import { AXIS, BODY, DISTRICTS, FILM, FOOT, LABEL, LID, NOTE, PITCH, ringPose, STANDS, STRIP, stripPose, u, wallPose, type Ring } from "@/components/site/jar-geometry";

/*
 * Threshold's savings jar in its layers, back to front (calm climb): the glass's far side, its near side with the thread,
 * the rim and the heavy base, the kraft label in strips so it can come off its curve, the twine, the lid's cream sealing
 * disc, the copper lid with its knurls and the engraving on its top, and the engraving every note is printed from. Each
 * is drawn whole at the size it is seen and only ever moved (glass-jar-build.ts); where each stands is jar-geometry.ts's.
 * The light is at the upper left. Drawn on the server; styles in jar.css.
 */

const r2 = (value: number) => Math.round(value * 100) / 100;
const stops = (list: readonly (readonly [offset: number, color: string, opacity?: number])[]) => list.map(([offset, color, opacity]) => <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />);
/** The glass's own colours follow the page's theme, so they are the stylesheet's. */
const glass = (list: readonly (readonly [offset: number, color: "deep" | "mid" | "lit", opacity: number])[]) =>
  list.map(([offset, color, opacity]) => <stop key={offset} offset={offset} style={{ stopColor: `var(--g-${color})`, stopOpacity: opacity }} />);

/** A drawing in a box of the stand, in millimetres; `about` is the point it turns about, in the same. */
export function Piece({ part, x, y, w, h, about, pose, className, children, view }: { part?: string; x: number; y: number; w: number; h: number; about?: readonly [number, number]; pose?: string; className?: string; children?: ReactNode; view?: string }) {
  const [ax, ay] = about ?? [x + w / 2, y + h / 2];
  return (
    <div
      className={className ? `gj__p ${className}` : "gj__p"}
      data-part={part}
      style={{ left: u(x), top: u(y), width: u(w), height: u(h), transformOrigin: `${u(ax - x)} ${u(ay - y)}`, transform: pose } as CSSProperties}
    >
      <svg viewBox={view ?? `${x} ${y} ${w} ${h}`} focusable="false">
        {children}
      </svg>
    </div>
  );
}

/** A ring of the glass, drawn as a circle about the middle of the foot and laid at its own height. */
function RingPiece({ ring, r, children }: { ring: Ring; r: number; children: ReactNode }) {
  return (
    <Piece part={`ring-${ring}`} x={AXIS - r} y={FOOT - r} w={2 * r} h={2 * r} view={`${-r} ${-r} ${2 * r} ${2 * r}`} pose={ringPose(ring, STANDS)}>
      {children}
    </Piece>
  );
}
/** The wall through the jar's axis, seen square on. */
function Wall({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Piece part="wall" className={className} x={0} y={FOOT - 156} w={100} h={160} view="-50 -156 100 160" about={[AXIS, FOOT]} pose={wallPose(STANDS)}>
      {children}
    </Piece>
  );
}

const NECK = 36.5;
const MOUTH = 32.8;
const OUTSIDE = `M${-NECK} -151V-136C${-NECK} -126 ${-BODY} -127 ${-BODY} -114V-13C${-BODY} -8 -44 -6 -44 -1.4H44C44 -6 ${BODY} -8 ${BODY} -13V-114C${BODY} -127 ${NECK} -126 ${NECK} -136V-151Z`;
/** Its two sides alone: where they meet the mouth and the foot is the rings' to draw. */
const SIDES = [-1, 1].map((way) => `M${way * NECK} -151V-136C${way * NECK} -126 ${way * BODY} -127 ${way * BODY} -114V-13C${way * BODY} -8 ${way * 44} -6 ${way * 44} -1.4`).join("");
const HOLLOWS = [-1, 1].map((way) => `M${way * 32.8} -151V-135C${way * 32.8} -124 ${way * 41.2} -125 ${way * 41.2} -113V-15C${way * 41.2} -12 ${way * 40} -11 ${way * 38} -11`).join("");
const INSIDE = `M${-MOUTH} -151V-135C${-MOUTH} -124 -41.2 -125 -41.2 -113V-15C-41.2 -12 -40 -11 -38 -11H38C40 -11 41.2 -12 41.2 -15V-113C41.2 -125 ${MOUTH} -124 ${MOUTH} -135V-151Z`;
const BASE = "M-44.9 -15C-45 -8 -44 -6 -44 -1.4H44C44 -6 45 -8 44.9 -15L40.4 -15.4C40 -11.6 39 -11 38 -11H-38C-39 -11 -40 -11.6 -40.4 -13.4Z";
const half = (r: number, front: boolean) => `M${-r} 0A${r} ${r} 0 0 ${front ? 0 : 1} ${r} 0`;
const halfRing = (r: number, hole: number, front: boolean) => `${half(r, front)}H${hole}A${hole} ${hole} 0 0 ${front ? 1 : 0} ${-hole} 0Z`;

/** Behind the notes: the far wall, the floor they stand on, the foot's thick disc and the far half of the mouth. */
export function FarGlass() {
  return (
    <>
      <RingPiece ring="foot" r={46}>
        <circle r="44" fill="url(#gj-foot)" />
        <circle r="43.7" fill="none" className="gj__edge" strokeWidth="1.1" strokeOpacity=".7" />
        <circle r="30" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" filter="url(#gj-soft)" />
        <path d="M-38 13A40 40 0 0 0 8 39.4" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="2.2" strokeLinecap="round" filter="url(#gj-hair)" />
      </RingPiece>
      <Wall>
        <path d={OUTSIDE} fill="url(#gj-body)" />
        <path d={BASE} fill="url(#gj-basefill)" />
      </Wall>
      <RingPiece ring="floor" r={42}>
        <circle r="39.4" fill="url(#gj-floor)" />
        <circle r="39.2" fill="none" className="gj__edge" strokeWidth=".8" strokeOpacity=".5" />
        <path d={half(38, false)} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.1" />
      </RingPiece>
      <RingPiece ring="rim" r={38}>
        <path d={halfRing(NECK, MOUTH, false)} fill="url(#gj-rim)" />
        <path d={half(NECK, false)} fill="none" className="gj__edge" strokeWidth=".7" strokeOpacity=".75" />
        <path d={half(MOUTH, false)} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth=".7" />
      </RingPiece>
    </>
  );
}

/** One turn of the thread: a bead of glass standing off the neck, its near half in front and its far half through it. */
function Thread({ ring }: { ring: "thread1" | "thread2" | "thread3" }) {
  return (
    <RingPiece ring={ring} r={40}>
      <g fill="none">
        <path d={half(37.4, false)} className="gj__edge" strokeWidth=".8" strokeOpacity=".2" />
        <path d={half(37.9, true)} className="gj__edge" strokeWidth="2.6" strokeOpacity=".3" />
        <path d={half(38.3, true)} className="gj__edge" strokeWidth=".7" strokeOpacity=".55" />
        <path d="M-33 18A37.4 37.4 0 0 0 6 36.9" stroke="#fff" strokeOpacity=".95" strokeWidth="2" strokeLinecap="round" />
        <path d="M18 32.6A37.4 37.4 0 0 0 33 17" stroke="#fff" strokeOpacity=".6" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </RingPiece>
  );
}

/** In front of the notes: the near wall with its two thick sides, what the glass bends at them, the base and the light. */
export function NearGlass() {
  return (
    <>
      <Wall>
        <path d={INSIDE} fill="url(#gj-tint)" />
        <path d={`${OUTSIDE}${INSIDE}`} fillRule="evenodd" fill="url(#gj-wall)" />
        <path d={BASE} fill="url(#gj-basefill)" opacity=".75" />
        <path d={HOLLOWS} fill="none" className="gj__edge" strokeWidth=".4" strokeOpacity=".5" />
        <g clipPath="url(#gj-outside)" fill="none">
          <path d={SIDES} className="gj__edge" strokeWidth="6" strokeOpacity=".24" filter="url(#gj-soft)" />
          <path d={SIDES} className="gj__edge" strokeWidth="1.3" strokeOpacity=".7" />
        </g>
        {/* Light carried down inside each side, and round each shoulder. */}
        <path d="M-43.4 -112V-13C-43.4 -7 -42.2 -3.4 -40 -2.8" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth=".55" />
        <path d="M43.4 -112V-13C43.4 -7 42.2 -3.4 40 -2.8" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth=".5" />
        <path d="M-33.6 -129C-36 -122.4 -41 -122 -42 -112" fill="none" stroke="#fff" strokeOpacity=".95" strokeWidth="1.7" strokeLinecap="round" filter="url(#gj-hair)" />
        <path d="M34 -128C36.4 -122 40.6 -121 41.8 -113" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1" strokeLinecap="round" filter="url(#gj-hair)" />
        {/* The window the light comes from, bent down the near side, and its far edge on the other. */}
        <path d="M-37.6 -108C-38.2 -80 -38.2 -44 -37.4 -20C-36.8 -17.6 -33.4 -17.2 -32.8 -19.8C-33.4 -44 -33.4 -80 -32.6 -108C-33.6 -110 -36.6 -110.4 -37.6 -108Z" fill="url(#gj-tall)" filter="url(#gj-hair)" />
        <path d="M-30.4 -107C-31 -80 -31 -44 -30.2 -20" fill="none" stroke="url(#gj-tall)" strokeWidth=".8" strokeOpacity=".7" strokeLinecap="round" />
        <path d="M37.8 -104C38.3 -78 38.3 -44 37.6 -22" fill="none" stroke="url(#gj-tall)" strokeWidth="1.3" strokeLinecap="round" filter="url(#gj-hair)" />
        <path d="M-34.6 -150V-138" stroke="#fff" strokeOpacity=".8" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M34.8 -150V-138" stroke="#fff" strokeOpacity=".5" strokeWidth=".8" strokeLinecap="round" />
      </Wall>
      <RingPiece ring="floor" r={42}>
        <path d={half(39.2, true)} fill="none" className="gj__edge" strokeWidth="1.6" strokeOpacity=".42" />
        <path d={half(38, true)} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.1" />
      </RingPiece>
      <RingPiece ring="foot" r={46}>
        <circle r="44" fill="url(#gj-footedge)" />
        <path d={half(43.7, true)} fill="none" className="gj__edge" strokeWidth="1.8" strokeOpacity=".75" />
        <path d="M-37.6 14A40 40 0 0 0 4 39.8" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="2.2" strokeLinecap="round" filter="url(#gj-hair)" />
        <path d="M21 34A40 40 0 0 0 35.6 18.4" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.3" strokeLinecap="round" filter="url(#gj-hair)" />
      </RingPiece>
      <Thread ring="thread1" />
      <Thread ring="thread2" />
      <Thread ring="thread3" />
      <RingPiece ring="rim" r={38}>
        <path d={halfRing(NECK, MOUTH, true)} fill="url(#gj-rim)" />
        <path d={half(NECK, true)} fill="none" className="gj__edge" strokeWidth=".9" strokeOpacity=".8" />
        <path d={half(MOUTH, true)} fill="none" className="gj__edge" strokeWidth=".7" strokeOpacity=".55" />
        <path d="M-31 15.6A34.7 34.7 0 0 0 4 34.5" fill="none" stroke="#fff" strokeOpacity=".98" strokeWidth="2" strokeLinecap="round" />
        <path d="M20 28.4A34.7 34.7 0 0 0 31 15.6" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.2" strokeLinecap="round" />
      </RingPiece>
    </>
  );
}

/* ---- The label: kraft paper in strips, each showing its own slice of one flat drawing ---- */

const WIDE = STRIP * LABEL.strips;
/** The label's outline as it goes round the jar. */
const CURVED = (() => {
  const r = BODY + 0.3;
  const [x, y] = [r2(r * Math.sin(LABEL.arc / 2)), r2(r * STANDS.s * (Math.cos(LABEL.arc / 2) - 1))];
  return `M${-x} ${y}A${r} ${r2(r * STANDS.s)} 0 0 0 ${x} ${y}V${r2(y + LABEL.deep)}A${r} ${r2(r * STANDS.s)} 0 0 1 ${-x} ${r2(y + LABEL.deep)}Z`;
})();
export function PaperLabel() {
  const top = FOOT - (LABEL.h + LABEL.deep) * STANDS.c + BODY * STANDS.s;
  return (
    <div className="gj__label" data-part="label">
      {Array.from({ length: LABEL.strips }, (_, k) => {
        const x = -WIDE / 2 + k * STRIP;
        // A hair wider than its place, so no seam opens between one strip and the next.
        const over = 0.16;
        return (
          <Piece key={k} part={`strip-${k}`} className="gj__strip" x={AXIS + x - over} y={top} w={STRIP + 2 * over} h={LABEL.deep + 2} view={`${r2(x - over)} 0 ${r2(STRIP + 2 * over)} ${LABEL.deep + 2}`} pose={stripPose(k, 0)}>
            <use href="#gj-label" />
          </Piece>
        );
      })}
      {/* The curve's own shade, one piece over them all, which goes as the first of the paper leaves the glass. */}
      <Piece part="curve" x={AXIS - 43} y={top - 9} w={86} h={LABEL.deep + 10} view={`-43 -9 86 ${LABEL.deep + 10}`}>
        <path d={CURVED} fill="url(#gj-curve)" />
      </Piece>
    </div>
  );
}

/** Kraft paper's fibres, long and lying mostly along it: the brown ones, then the pale. */
const FIBRES = [1, 2].map((seed) => {
  const random = rng(seed * 17);
  return Array.from({ length: 210 }, () => {
    const [x, y, long, way] = [(random() - 0.5) * WIDE, 0.8 + random() * (LABEL.deep - 1.6), 0.6 + random() * 2.2, (random() - 0.5) * 0.9];
    return `M${r2(x)} ${r2(y)}q${r2(long / 2)} ${r2(way)} ${r2(long)} ${r2(way * 0.4)}`;
  }).join("");
});

function LabelArt() {
  return (
    <g id="gj-label">
      <rect x={-WIDE / 2 - 1} y="0" width={WIDE + 2} height={LABEL.deep} fill="url(#gj-kraft)" />
      <path d={FIBRES[0]} stroke="#6a4520" strokeOpacity=".3" strokeWidth=".22" strokeLinecap="round" fill="none" />
      <path d={FIBRES[1]} stroke="#fff1d6" strokeOpacity=".42" strokeWidth=".26" strokeLinecap="round" fill="none" />
      <path d={`M${-WIDE / 2 - 1} .25H${WIDE / 2 + 1}`} stroke="#fff3dc" strokeOpacity=".8" strokeWidth=".5" />
      <path d={`M${-WIDE / 2 - 1} ${LABEL.deep - 0.2}H${WIDE / 2 + 1}`} stroke="#4b2f13" strokeOpacity=".7" strokeWidth=".5" />
      <path d={`M${-WIDE / 2 - 1} 2.2H${WIDE / 2 + 1}M${-WIDE / 2 - 1} ${LABEL.deep - 2.2}H${WIDE / 2 + 1}`} stroke="#5d3c1c" strokeOpacity=".55" strokeWidth=".35" />
      <g stroke="#2a180a" strokeWidth="1.45">
        <Hand text="Threshold" x={-28.5} y={15.4} size={7.2} rotate={-1.2} seed={3} />
      </g>
    </g>
  );
}

/* ---- The twine: a loop round the neck, its far half behind the glass ---- */

const TWINE = { y: 34.4, rx: 37.4, ry: 9.7 };
function Cord({ d, width = 1.5 }: { d: string; width?: number }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#6f5128" strokeWidth={width + 0.35} />
      <path d={d} stroke="#b18c56" strokeWidth={width} />
      <path d={d} stroke="#6b4c25" strokeOpacity=".7" strokeWidth={width * 0.94} strokeLinecap="butt" strokeDasharray=".35 .85" />
      <path d={d} stroke="#f6e2bd" strokeOpacity=".55" strokeWidth={width * 0.2} transform="translate(0 -.42)" />
    </g>
  );
}
const twine = (front: boolean, y: number) => `M${AXIS - TWINE.rx} ${y}A${TWINE.rx} ${TWINE.ry} 0 0 ${front ? 0 : 1} ${AXIS + TWINE.rx} ${y}`;
export function FarTwine() {
  return (
    <Piece part="twine" x={8} y={20} w={86} h={32}>
      <g opacity=".9">
        <Cord d={twine(false, TWINE.y)} />
        <Cord d={twine(false, TWINE.y + 1.7)} />
      </g>
    </Piece>
  );
}
export function NearTwine() {
  return (
    <Piece part="twine" x={8} y={20} w={86} h={32}>
      <path d={twine(true, TWINE.y + 3)} fill="none" stroke="#1d1408" strokeOpacity=".4" strokeWidth="2" filter="url(#gj-soft)" />
      <Cord d={twine(true, TWINE.y)} />
      <Cord d={twine(true, TWINE.y + 1.7)} />
      {/* The knot, and the twine's two cut ends. */}
      <Cord d="M80.6 41Q78.6 45.6 80.4 49.6" width={1.1} />
      <Cord d="M82.4 41Q85.4 44.4 84.6 48" width={1.1} />
      <ellipse cx="81.6" cy="39.8" rx="2.5" ry="2" fill="#b08b55" stroke="#6b4c25" strokeWidth=".4" />
      <path d="M79.8 39Q81.8 41 83.6 39.2M80.6 41Q82 39.6 83 41.2" fill="none" stroke="#6b4c25" strokeWidth=".4" />
    </Piece>
  );
}

/* ---- The sealing disc: cream, pressed against the mouth ---- */

export function SealingDisc() {
  const r = 34.5;
  const ry = r * STANDS.s;
  return (
    <Piece part="seal" x={AXIS - 38} y={4} w={76} h={26} view="-38 -11 76 26">
      <ellipse cx="0" cy="3.2" rx={r} ry={ry} fill="#8d7d62" />
      <path d={`M${-r} 0V3A${r} ${r2(ry)} 0 0 0 ${r} 3V0Z`} fill="url(#gj-cork)" />
      <ellipse cx="0" cy="0" rx={r} ry={ry} fill="url(#gj-seal)" />
      <ellipse cx="0" cy="0" rx={r - 0.3} ry={ry - 0.2} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth=".5" />
      {/* Where the rim has pressed into it, and its turned middle. */}
      <ellipse cx="0" cy="0" rx="30.6" ry={30.6 * STANDS.s} fill="none" stroke="#7c6a4c" strokeOpacity=".55" strokeWidth="1.7" />
      <ellipse cx="0" cy=".5" rx="30.6" ry={30.6 * STANDS.s} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth=".6" />
      {[22, 15, 8].map((ring) => (
        <ellipse key={ring} cx="0" cy="0" rx={ring} ry={ring * STANDS.s} fill="none" stroke="#7c6a4c" strokeOpacity=".28" strokeWidth=".4" />
      ))}
    </Piece>
  );
}

/* ---- The lid: turned copper, knurled, its top engraved with a line for every district ---- */

const { r: R, deep: DEEP } = LID;
const RY = r2(R * STANDS.s);
const SIDE = `M${-R} 0V${DEEP}A${R} ${RY} 0 0 0 ${R} ${DEEP}V0Z`;
const band = (y: number) => `M${-R} ${y}A${R} ${RY} 0 0 0 ${R} ${y}`;

/** The knurls' shaded and lit sides with the lid turned `frame` of FILM of the way to the next. */
function knurls(frame: number) {
  const cut = (from: number, to: number) => {
    let d = "";
    for (let k = -17; k <= 17; k++) {
      const at = (k + frame / FILM) * PITCH;
      const [a, b] = [at + from, at + to].map((turn) => (Math.max(-90, Math.min(90, turn)) * Math.PI) / 180);
      if (b - a < 0.002) continue;
      const point = (angle: number, y: number) => `${r2(Math.sin(angle) * R)} ${r2(Math.cos(angle) * RY + y)}`;
      d += `M${point(a, 3.3)}L${point(b, 3.3)}L${point(b, DEEP - 3.1)}L${point(a, DEEP - 3.1)}Z`;
    }
    return d;
  };
  return { shade: cut(-1.5, 0.1), light: cut(0.5, 1.7) };
}

const LID_BOX = { x: AXIS - 44, y: LID.y - 13, w: 88, h: 46, view: "-44 -13 88 46" };
/** The films twice: one the scroll turns (the build) and one the hand does (glass-jar.tsx). */
function Film({ by }: { by: "scroll" | "hand" }) {
  return (
    <div className="gj__film" data-film={by}>
      {Array.from({ length: FILM }, (_, frame) => {
        const { shade, light } = knurls(frame);
        return (
          <Piece key={frame} part={by === "scroll" ? `film-${frame}` : undefined} className="gj__frame" {...LID_BOX}>
            <path d={shade} fill="#3c2009" fillOpacity=".62" />
            <path d={light} fill="#ffe9cf" fillOpacity=".46" />
          </Piece>
        );
      })}
    </div>
  );
}

const onTop = (r: number, turn: number) => {
  const angle = ((turn - 90) * Math.PI) / 180;
  return `${r2(Math.cos(angle) * r)} ${r2(Math.sin(angle) * r)}`;
};
const TICKS = Array.from({ length: DISTRICTS }, (_, k) => `M${onTop(34.2, (k * 360) / DISTRICTS + 180)}L${onTop(k % 11 ? 30.6 : 28, (k * 360) / DISTRICTS + 180)}`).join("");

export function CopperLid() {
  return (
    <>
      <Piece {...LID_BOX}>
        <path d={`M${-R} ${DEEP + 1}A${R} ${RY} 0 0 0 ${R} ${DEEP + 1}V${DEEP + 3.4}A${R} ${RY} 0 0 1 ${-R} ${DEEP + 3.4}Z`} fill="#0c1d17" opacity=".2" filter="url(#gj-soft)" />
        <path d={SIDE} fill="url(#gj-copper)" />
      </Piece>
      <Film by="scroll" />
      <Film by="hand" />
      <Piece {...LID_BOX}>
        {/* The rolled edge over the knurls, and the bead turned in at the foot. */}
        <path d={`${SIDE}`} fill="url(#gj-round)" />
        <path d={`M${-R} 0V2.8A${R} ${RY} 0 0 0 ${R} 2.8V0A${R} ${RY} 0 0 1 ${-R} 0Z`} fill="url(#gj-copper)" />
        <path d={band(2.8)} fill="none" stroke="#4a2a10" strokeOpacity=".75" strokeWidth=".5" />
        <path d={band(0.6)} fill="none" stroke="#fff1de" strokeOpacity=".75" strokeWidth=".7" />
        <path d={`${band(DEEP - 2.9)}V${DEEP}A${R} ${RY} 0 0 1 ${-R} ${DEEP}Z`} fill="url(#gj-copper)" />
        <path d={band(DEEP - 2.9)} fill="none" stroke="#4a2a10" strokeOpacity=".75" strokeWidth=".5" />
        <path d={band(DEEP - 2)} fill="none" stroke="#fff0dc" strokeOpacity=".75" strokeWidth=".6" />
        <path d={band(DEEP - 0.2)} fill="none" stroke="#2f1a09" strokeOpacity=".7" strokeWidth=".5" />
        <path d={`M-29.6 ${r2(RY * 0.65)}V${r2(DEEP + RY * 0.62)}L-21 ${r2(DEEP + RY * 0.84)}V${r2(RY * 0.85)}Z`} fill="#fff" opacity=".3" filter="url(#gj-soft)" />
      </Piece>
      {/* The top: turned metal, whose light stays where it is while the engraving goes round under it. */}
      <Piece x={AXIS - R} y={LID.y - R} w={2 * R} h={2 * R} view={`${-R} ${-R} ${2 * R} ${2 * R}`} pose={`scaleY(${STANDS.s})`}>
        <circle r={R} fill="url(#gj-top)" />
      </Piece>
      <div className="gj__p gj__crown" style={{ left: u(AXIS - R), top: u(LID.y - R), width: u(2 * R), height: u(2 * R), transform: `scaleY(${STANDS.s})` }} />
      <div className="gj__p gj__top" style={{ left: u(AXIS - R), top: u(LID.y - R), width: u(2 * R), height: u(2 * R), transform: `scaleY(${STANDS.s})` }}>
        <div className="gj__spin" data-part="spin">
          <div className="gj__spin" data-turns="lid">
            <svg viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} focusable="false">
              <path d={TICKS} transform="translate(.35 .7)" stroke="#fff0dc" strokeOpacity=".85" strokeWidth=".9" strokeLinecap="round" />
              <path d={TICKS} stroke="#472509" strokeOpacity=".85" strokeWidth=".9" strokeLinecap="round" />
              {/* The one line that says which way round it is: a notch filled with dark enamel, at the front as it stands. */}
              <path d={`M${onTop(35.4, 180)}L${onTop(26.5, 176.2)}L${onTop(26.5, 183.8)}Z`} fill="#2c1607" stroke="#fff0dc" strokeOpacity=".7" strokeWidth=".5" />
              {/* A front door, the product's name drawn. */}
              <g transform="translate(0 1) scale(1.25)" fill="none" strokeLinecap="round" strokeLinejoin="round">
                {[0, 1].map((cut) => (
                  <g key={cut} transform={cut ? undefined : "translate(.3 .6)"} stroke={cut ? "#472509" : "#fff0dc"} strokeOpacity={cut ? 0.85 : 0.7} strokeWidth=".9">
                    <path d="M-6 9V-4A6 6 0 0 1 6 -4V9M-9 9H9M-6 -3.5H6M0 -3.5V-9.8M-3.2 -.5H3.2V6H-3.2Z" />
                  </g>
                ))}
              </g>
            </svg>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---- The notes' engraving, shared by every note: their sums are cut into each (glass-jar.tsx) ---- */

/** A closed engine-turned line about (0, 0): `lobes` waves of `depth` round a circle of `radius`. */
function rosette(radius: number, depth: number, lobes: number) {
  const steps = lobes * 10;
  return `${Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * Math.PI * 2;
    const r = radius + depth * Math.sin(a * lobes);
    return `${i ? "L" : "M"}${r2(Math.cos(a) * r)} ${r2(Math.sin(a) * r)}`;
  }).join("")}Z`;
}
const ROSE = rosette(9.4, 3.4, 11);
const HEART = rosette(4.6, 1.7, 8);
const CORNER = rosette(2.5, 0.9, 6);
/** Interlaced waves the width of the note: the ground it is printed on. */
const WAVES = Array.from({ length: 17 }, (_, k) => `M4 ${r2(5 + k * 2.88)}${Array.from({ length: 23 }, (_, i) => `q1 ${(i + k) % 2 ? 1.7 : -1.7} 2 0q1 ${(i + k) % 2 ? -1.7 : 1.7} 2 0`).join("")}`).join("");
/** The border: a chain of small loops, as a lathe turns them. */
const CHAIN = (() => {
  const loop = (x: number, y: number, w: number, h: number) => `M${r2(x)} ${r2(y)}a${w} ${h} 0 1 0 ${2 * w} 0a${w} ${h} 0 1 0 ${-2 * w} 0`;
  const across = Array.from({ length: 46 }, (_, k) => loop(3.5 + k * 2, 3.3, 1.35, 1) + loop(3.5 + k * 2, NOTE.h - 3.3, 1.35, 1)).join("");
  const down = Array.from({ length: 24 }, (_, k) => loop(2.3, 5.2 + k * 1.98, 1, 1.35) + loop(NOTE.w - 4.3, 5.2 + k * 1.98, 1, 1.35)).join("");
  return across + down;
})();
/** A terrace's front, hatched as an engraver shades: the door, its fanlight and steps, a window either side, and the sky. */
const HATCH = (x: number, y: number, w: number, h: number, gap: number) => Array.from({ length: Math.floor(h / gap) }, (_, k) => `M${r2(x)} ${r2(y + k * gap)}h${w}`).join("");
const HOUSE = {
  line: "M39 47.6H68M40.6 46V13.6L53.5 7.6L66.4 13.6V46M39.4 14.2L53.5 7.6L67.6 14.2M40.6 16.4H66.4M48.8 46V28A4.7 4.7 0 0 1 58.2 28V46M50.2 46V30.4H56.8V46M50.2 29.2A3.3 3.3 0 0 1 56.8 29.2ZM53.5 29.2V26M51.2 29.2L52.2 26.8M55.8 29.2L54.8 26.8M51.3 32H53V37.2H51.3ZM54 32H55.7V37.2H54ZM51.3 38.8H53V44.4H51.3ZM54 38.8H55.7V44.4H54ZM42.6 29H46.8V38.6H42.6ZM44.7 29V38.6M42.6 33.8H46.8M60.2 29H64.4V38.6H60.2ZM62.3 29V38.6M60.2 33.8H64.4M42.6 18.6H46.8V25.4H42.6ZM44.7 18.6V25.4M60.2 18.6H64.4V25.4H60.2ZM62.3 18.6V25.4M51.4 18.6H55.6V24H51.4ZM53.5 18.6V24M47.4 47.6V46H59.6V47.6M46.2 49.4V47.6H60.8V49.4",
  shade: HATCH(40.9, 39.8, 7.6, 6, 0.62) + HATCH(58.5, 39.8, 7.6, 6, 0.62) + HATCH(47.2, 17.4, 3.8, 10, 0.72) + HATCH(56, 17.4, 3.8, 10, 0.72) + HATCH(40.9, 26.2, 7.4, 2.2, 0.55) + HATCH(58.6, 26.2, 7.4, 2.2, 0.55) + HATCH(50.4, 10.6, 6.2, 5, 0.55),
  glass: "M42.6 29H46.8L42.6 38.6ZM60.2 29H64.4L60.2 38.6ZM42.6 18.6H46.8L42.6 25.4ZM60.2 18.6H64.4L60.2 25.4ZM51.4 18.6H55.6L51.4 24Z",
};
export const INKS = {
  saved: { ink: "#6d3a12", tint: "#f3dfc1", wash: "#e2b98a", shade: "#8a5a2c" },
  month: { ink: "#22482c", tint: "#e3ecd3", wash: "#b3cda0", shade: "#4f6b45" },
} as const;

function NoteArt({ of }: { of: keyof typeof INKS }) {
  const { ink, tint } = INKS[of];
  return (
    <g id={`gj-note-${of}`}>
      <rect width={NOTE.w} height={NOTE.h} rx=".9" fill={tint} />
      <rect width={NOTE.w} height={NOTE.h} rx=".9" fill={`url(#gj-wash-${of})`} />
      <g fill="none" stroke={ink}>
        <path d={WAVES} strokeOpacity=".24" strokeWidth=".22" />
        <rect x="1.5" y="1.5" width={NOTE.w - 3} height={NOTE.h - 3} strokeOpacity=".8" strokeWidth=".4" />
        <rect x="5.3" y="5.3" width={NOTE.w - 10.6} height={NOTE.h - 10.6} strokeOpacity=".75" strokeWidth=".3" />
        <path d={CHAIN} strokeOpacity=".62" strokeWidth=".2" />
        {/* The vignette's own ground, cleared of the waves. */}
        <g transform="translate(15.4 4) scale(.85)">
        <ellipse cx="53.5" cy="28" rx="17.5" ry="21.6" fill={tint} fillOpacity=".92" strokeOpacity=".5" strokeWidth=".25" />
        <path d={HOUSE.shade} strokeOpacity=".5" strokeWidth=".24" />
        <path d={HOUSE.glass} fill={ink} fillOpacity=".24" stroke="none" />
        <path d={HOUSE.line} strokeOpacity=".95" strokeWidth=".42" strokeLinejoin="round" />
        </g>
        <g transform="translate(84.6 33) scale(.74)">
          <circle r="13.4" fill={tint} fillOpacity=".7" stroke="none" />
          {[0, 8.2, 16.4, 24.6].map((turn) => (
            <path key={turn} d={ROSE} transform={`rotate(${turn})`} strokeOpacity=".7" strokeWidth=".24" />
          ))}
          <circle r="5.9" fill={tint} fillOpacity=".85" strokeOpacity=".7" strokeWidth=".3" />
          <path d={HEART} strokeOpacity=".9" strokeWidth=".3" />
          <path d={HEART} transform="rotate(22.5)" strokeOpacity=".6" strokeWidth=".24" />
          <circle r="13.6" strokeOpacity=".55" strokeWidth=".25" />
        </g>
        {[14, 24].map((x) => (
          <path key={x} d={CORNER} transform={`translate(${x} 44.5)`} strokeOpacity=".8" strokeWidth=".28" />
        ))}
        {/* A woven thread, in and out of the paper. */}
        <path d="M78.4 .6V55.4" strokeOpacity=".5" strokeWidth="1" strokeDasharray="3 2.4" />
      </g>
      <rect x="7.5" y="8.4" width="36.5" height="13.6" rx="1.2" fill={tint} fillOpacity=".86" />
    </g>
  );
}

export function JarDefs() {
  return (
    <svg className="gj__defs" focusable="false">
      <defs>
        <clipPath id="gj-outside">
          <path d={OUTSIDE} />
        </clipPath>
        <linearGradient id="gj-tint">
          {glass([[0, "deep", 0.34], [0.1, "mid", 0.18], [0.26, "lit", 0.08], [0.74, "lit", 0.05], [0.9, "mid", 0.16], [1, "deep", 0.36]])}
        </linearGradient>
        <linearGradient id="gj-wall">
          {glass([[0, "deep", 0.9], [0.014, "mid", 0.75], [0.028, "lit", 0.85], [0.045, "mid", 0.6], [0.12, "mid", 0.16], [0.2, "mid", 0], [0.8, "mid", 0], [0.88, "mid", 0.18], [0.955, "mid", 0.62], [0.972, "lit", 0.7], [0.986, "mid", 0.75], [1, "deep", 0.92]])}
        </linearGradient>
        <linearGradient id="gj-basefill">
          {glass([[0, "deep", 0.8], [0.08, "mid", 0.5], [0.2, "lit", 0.3], [0.32, "lit", 0], [0.68, "lit", 0], [0.8, "lit", 0.24], [0.92, "mid", 0.5], [1, "deep", 0.85]])}
        </linearGradient>
        <linearGradient id="gj-body" x1="0" y1="0" x2="0" y2="1">
          {[0, 0.14, 0.86, 1].map((offset, index) => (
            <stop key={offset} offset={offset} style={{ stopColor: "var(--g-body)", stopOpacity: index % 3 ? 1 : 0 }} />
          ))}
        </linearGradient>
        <radialGradient id="gj-footedge">
          {glass([[0, "mid", 0], [0.8, "mid", 0.06], [0.94, "mid", 0.4], [1, "deep", 0.6]])}
        </radialGradient>
        <radialGradient id="gj-foot" cx=".4" cy=".6" r=".62">
          {glass([[0, "lit", 0.5], [0.6, "mid", 0.36], [0.88, "deep", 0.5], [1, "deep", 0.75]])}
        </radialGradient>
        <radialGradient id="gj-floor" cx=".4" cy=".66" r=".7">
          {glass([[0, "lit", 0.6], [0.55, "lit", 0.26], [1, "mid", 0.42]])}
        </radialGradient>
        <linearGradient id="gj-rim">
          {glass([[0, "deep", 0.75], [0.12, "lit", 0.9], [0.3, "mid", 0.5], [0.5, "lit", 0.65], [0.72, "mid", 0.45], [0.9, "lit", 0.7], [1, "deep", 0.8]])}
        </linearGradient>
        <linearGradient id="gj-tall" x1="0" y1="0" x2="0" y2="1">
          {stops([[0, "#fff", 0.95], [0.5, "#fff", 0.62], [1, "#fff", 0.2]])}
        </linearGradient>
        <linearGradient id="gj-copper">
          {stops([[0, "#5a3416"], [0.05, "#8d5a2b"], [0.15, "#dba977"], [0.23, "#f6d9b5"], [0.33, "#cb9564"], [0.6, "#ae7745"], [0.82, "#8d5a2b"], [0.93, "#cb9766"], [1, "#4d2c0e"]])}
        </linearGradient>
        <linearGradient id="gj-round" x1="0" y1="0" x2="0" y2="1">
          {stops([[0, "#fff", 0.26], [0.2, "#fff", 0.02], [0.7, "#2a1505", 0], [1, "#2a1505", 0.36]])}
        </linearGradient>
        <radialGradient id="gj-top" cx=".4" cy=".35" r=".75">
          {stops([[0, "#f2cfa6"], [0.5, "#cf9a69"], [0.9, "#a87142"], [1, "#e9c39a"]])}
        </radialGradient>
        <linearGradient id="gj-cork">{stops([[0, "#a38e69"], [0.2, "#efe2c5"], [0.4, "#d8c6a0"], [0.8, "#ab966f"], [1, "#857250"]])}</linearGradient>
        <linearGradient id="gj-seal" x1="0" y1="0" x2="1" y2=".4">{stops([[0, "#fffdf4"], [0.5, "#f1e7d0"], [1, "#d9c9a6"]])}</linearGradient>
        <linearGradient id="gj-curve">{stops([[0, "#2b1a08", 0.62], [0.08, "#2b1a08", 0.3], [0.23, "#2b1a08", 0], [0.5, "#2b1a08", 0.02], [0.79, "#2b1a08", 0.2], [1, "#2b1a08", 0.66]])}</linearGradient>
        <linearGradient id="gj-kraft" x1="0" y1="0" x2="0" y2="1">{stops([[0, "#dcbf92"], [1, "#cbaa78"]])}</linearGradient>
        {(["saved", "month"] as const).map((of) => (
          <linearGradient key={of} id={`gj-wash-${of}`} x1="0" y1="0" x2="1" y2=".5">
            {stops([[0, INKS[of].wash, 0.15], [0.45, INKS[of].wash, 0.05], [1, INKS[of].wash, 0.62]])}
          </linearGradient>
        ))}
        {/* A leaf's own light: the upper one turned a little up to it, the lower one a little away, both darker at the crease. */}
        <linearGradient id="gj-leaf-up" x1="0" y1="0" x2="0" y2="1">{stops([[0, "#fff", 0.4], [0.5, "#fff", 0], [0.86, "#2a1a08", 0.05], [1, "#2a1a08", 0.26]])}</linearGradient>
        <linearGradient id="gj-leaf-low" x1="0" y1="0" x2="0" y2="1">{stops([[0, "#fff", 0.55], [0.1, "#2a1a08", 0.02], [1, "#2a1a08", 0.15]])}</linearGradient>
        <filter id="gj-hair" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation=".35" />
        </filter>
        <filter id="gj-soft" x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation=".9" />
        </filter>
        <LabelArt />
        <NoteArt of="saved" />
        <NoteArt of="month" />
      </defs>
    </svg>
  );
}

/** The drawing the client's jar moves, made on the server: its script carries none of it. */
export const jarArt = { defs: <JarDefs />, far: <FarGlass />, farTwine: <FarTwine />, near: <NearGlass />, label: <PaperLabel />, nearTwine: <NearTwine />, seal: <SealingDisc />, lid: <CopperLid /> };
export type JarArt = { [part in keyof typeof jarArt]: ReactNode };
