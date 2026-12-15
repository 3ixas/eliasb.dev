import { Hand } from "@/components/site/hand";
import { passRecords } from "@/content/stretch/staff-pass";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * The drawn parts of Joveen's lightbox (calm climb, crafted objects), all the server's, so its script carries none of
 * them: the aluminium frame in four mitred lengths, its cord, what is written on the glass, the grease pencil's ring and
 * the tape it writes on, the curl the films go round into, and the box's back with the cross-section card taped to it.
 * The films are painted (film-ink.ts), the box is worked in lightbox.tsx, and its sizes are lightbox.css's.
 */

const { joveen } = workPictures;

/** The filters the lightbox's drawings share: waxy pencil, brushed metal and its grain. */
export function LightboxDefs() {
  return (
    <svg className="lb-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        {/* Grease pencil: a waxy line that skips on what it is drawn on. */}
        <filter id="lb-grease" x="-10%" y="-20%" width="120%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="8" result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="1.5" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="2" result="wax" />
          <feColorMatrix in="wax" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.5 2.2" result="mask" />
          <feComposite in="d" in2="mask" operator="in" />
        </filter>
        {/* A film's back, wound round: one window's light down it, and the glass's along its near side. */}
        <linearGradient id="lb-coil">
          {(
            [
              [0, "#060607"],
              [0.08, "#1b1b1f"],
              [0.2, "#4a4a52"],
              [0.27, "#8e8e98"],
              [0.32, "#56565f"],
              [0.5, "#26262b"],
              [0.74, "#111113"],
              [0.9, "#2c2a2c"],
              [1, "#0a0a0b"],
            ] as const
          ).map(([offset, colour]) => (
            <stop key={offset} offset={offset} stopColor={colour} />
          ))}
        </linearGradient>
        {/* Brushed along its length: fine streaks, light and dark. */}
        <filter id="lb-brush" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".006 1.1" numOctaves="3" seed="4" />
          <feColorMatrix values="0 0 0 0 .1  0 0 0 0 .11  0 0 0 0 .13  0 0 0 -2.4 1.36" />
        </filter>
        <filter id="lb-brush-up" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1 .006" numOctaves="3" seed="9" />
          <feColorMatrix values="0 0 0 0 .1  0 0 0 0 .11  0 0 0 0 .13  0 0 0 -2.4 1.36" />
        </filter>
      </defs>
    </svg>
  );
}

/** The box itself: its near side and feet, and the frame's four lengths, each with its own light, mitred at the corners. */
export function LightboxFrame() {
  return (
    <span className="lb__box" aria-hidden="true">
      <i className="lb__foot lb__foot--a" />
      <i className="lb__foot lb__foot--b" />
      <i className="lb__side" />
      {(["top", "left", "right", "foot"] as const).map((rail) => (
        <i key={rail} className={`lb__rail lb__rail--${rail}`}>
          <svg width="100%" height="100%" aria-hidden="true" focusable="false">
            <rect width="100%" height="100%" filter={`url(#lb-brush${rail === "left" || rail === "right" ? "-up" : ""})`} />
          </svg>
        </i>
      ))}
      <i className="lb__bevel" />
    </span>
  );
}

/** The cord, out of the box's top edge and away along the ground, above the films. */
export function LightboxCord() {
  const run = "M20 50C20 32 22 20 40 14C70 4 110 22 170 20C260 17 330 8 440 12C640 19 800 10 1000 13S1500 14 2400 12";
  return (
    <svg className="lb__cord" viewBox="0 0 2400 60" aria-hidden="true" focusable="false">
      <path d={run} transform="translate(3 6)" className="lb__cord-shade" />
      <path d={run} className="lb__cord-run" />
      <path d={run} transform="translate(-.7 -1.2)" className="lb__cord-light" />
      <rect x="14.5" y="34" width="11" height="20" rx="3" className="lb__cord-boot" />
      <path d="M15.5 39h9M15.5 43h9M15.5 47h9" stroke="#000" strokeOpacity=".6" strokeWidth="1.2" />
    </svg>
  );
}

/** "Before" and "After", in black pencil on the glass over each film. */
export function GlassWords() {
  const { before, after } = joveen.latency;
  return (
    <>
      {[before.name, after.name].map((word, k) => (
        <svg key={word} className={`lb__word lb__word--${k}`} viewBox="0 0 90 34" aria-hidden="true" focusable="false">
          <g filter="url(#lb-grease)" stroke="#26262b" strokeWidth="2">
            <Hand text={word} x={5} y={25} size={11} rotate={-2.5} seed={k + 3} />
          </g>
        </svg>
      ))}
    </>
  );
}

/** The ring round the sixth frame, drawn from the top, clockwise, and a little past where it began. */
export function PencilRing() {
  return (
    <svg viewBox="-120 -90 240 180" aria-hidden="true" focusable="false">
      <g filter="url(#lb-grease)" stroke="#d23a18" fill="none" strokeLinecap="round">
        <path d="M2 -73C58 -76 105 -52 106 -8C107 44 62 72 -2 73C-66 74 -107 46 -106 -4C-105 -46 -62 -70 -1 -67" strokeWidth="4.6" />
        <path d="M-58 -62C-34 -70 -14 -72 3 -71" strokeWidth="3" />
      </g>
    </svg>
  );
}

/** The editor's tape stuck to the film under the sixth frame. */
export function FilmTape() {
  return (
    <svg className="lb__tape" viewBox="0 0 176 40" aria-hidden="true" focusable="false">
      <path d="M2 4L5 1.5L8 4L11 1.5L14 3.5L172 1L170 6L174 10L170.5 15L174 20L171 25L174.5 30L172 37L9 39L5 35L7.5 30L3.5 25L6.5 20L3 14L5.5 9Z" fill="#000" opacity=".28" transform="translate(1.5 2.5)" />
      <path d="M2 4L5 1.5L8 4L11 1.5L14 3.5L172 1L170 6L174 10L170.5 15L174 20L171 25L174.5 30L172 37L9 39L5 35L7.5 30L3.5 25L6.5 20L3 14L5.5 9Z" fill="#f3ead0" />
      <path d="M8 4.5L171 2" stroke="#fff" strokeOpacity=".8" strokeWidth="1" />
      <path d="M9 13.5H171M9 22H171M9 30.5H171" stroke="#b39a5e" strokeOpacity=".16" strokeWidth=".8" />
    </svg>
  );
}

/** The headline, in red pencil on the tape: "page load −40%". */
export function TapeWords() {
  const { label, value } = passRecords.joveen.headline;
  return (
    <svg viewBox="0 0 176 40" aria-hidden="true" focusable="false">
      <g filter="url(#lb-grease)" stroke="#c22f10" strokeWidth="2.2">
        <Hand text={`${label} ${value}`} x={13} y={27} size={11.2} rotate={-1} seed={6} />
      </g>
    </svg>
  );
}

/** The curl a film goes round into past the box's edge, seen from a little in front: its back, its holes, its coiled end. */
export function FilmCurl() {
  const holes = Array.from({ length: 5 }, (_, k) => {
    // Round the curl, the holes crowd together towards either side.
    const from = -Math.cos(((k + 0.22) / 5) * Math.PI);
    const to = -Math.cos(((k + 0.78) / 5) * Math.PI);
    return { x: 50 + from * 49, w: (to - from) * 49 };
  });
  const bow = (x: number) => 7 * Math.sqrt(Math.max(0, 1 - ((x - 50) / 50) ** 2));
  return (
    <svg className="lb__coil" viewBox="0 0 100 184" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 8A50 7 0 0 1 100 8V174A50 8 0 0 1 0 174Z" fill="url(#lb-coil)" />
      {holes.map(({ x, w }) => (
        <g key={x} fill="#050506" stroke="#fff" strokeOpacity=".22" strokeWidth=".8">
          <rect x={x} y={18 - bow(x + w / 2)} width={w} height="10.5" rx="1.6" />
          <rect x={x} y={157 - bow(x + w / 2) + 7} width={w} height="10.5" rx="1.6" />
        </g>
      ))}
      <path d="M0 8A50 7 0 0 1 100 8" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="1" />
      <ellipse cx="50" cy="174" rx="50" ry="8" fill="#09090b" />
      <g fill="none" stroke="#8d8a92" strokeWidth=".9">
        {[49, 41, 33.5, 26.5, 20].map((r, k) => (
          <ellipse key={r} cx={50 + k * 0.8} cy="174" rx={r} ry={r * 0.16} strokeOpacity={0.75 - k * 0.11} />
        ))}
      </g>
      <ellipse cx="53" cy="174" rx="15" ry="2.3" fill="#000" />
    </svg>
  );
}

const BANDS = ["plain", "hatch", "dots"] as const;

/**
 * The back: the lightbox turned over, its steel underside screwed on with a foot at each corner, and the cross-section
 * card taped to it: "Under the shop window." over the three bands, React, PHP to Spring Boot and MySQL.
 */
export function LightboxBack() {
  const { back } = joveen;
  return (
    <div className="lb lb--back">
      <span className="lb__cast" aria-hidden="true" />
      <span className="lb__glow" aria-hidden="true" />
      <LightboxFrame />
      <span className="lb__under" aria-hidden="true">
        {["a", "b", "c", "d"].map((corner) => (
          <i key={corner} className={`lb__pad lb__pad--${corner}`} />
        ))}
        <svg className="lb__vents" viewBox="0 0 120 40" aria-hidden="true" focusable="false">
          {Array.from({ length: 10 }, (_, k) => (
            <g key={k}>
              <rect x={4 + k * 11.5} y="2" width="5" height="36" rx="2.5" fill="#08080a" />
              <path d={`M${9.5 + k * 11.5} 4.5V35.5`} stroke="#fff" strokeOpacity=".28" strokeWidth=".8" />
            </g>
          ))}
        </svg>
      </span>
      <div className="xcard" role="img" aria-label={back.description}>
        <div aria-hidden="true">
          <p className="xcard__h">{back.heading}</p>
          <ol className="xcard__bands">
            {back.bands.map((band, index) => (
              <li key={band}>
                <span className="xcard__name">{band}</span>
                <span className={`xcard__band xcard__band--${BANDS[index]}`} />
              </li>
            ))}
          </ol>
        </div>
        <span className="xcard__tape xcard__tape--a" aria-hidden="true" />
        <span className="xcard__tape xcard__tape--b" aria-hidden="true" />
      </div>
    </div>
  );
}
