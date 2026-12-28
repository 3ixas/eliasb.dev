import type { CSSProperties } from "react";
import { roleStoryScenes } from "@/content/stretch/role-story-scenes";

/*
 * BNP Paribas's phased workflow, as a wooden tray of five bays. Drawn on the server; styles in role-story-objects.css.
 */

const style = (props: Record<string, string | number>) => props as CSSProperties;
const { skip } = roleStoryScenes["bnp-paribas"];

/** The stages as the tray's labels: the story's own words, without their article. */
const STAGES = skip.phases.map((phase) => phase.replace(/^a /, ""));
const TILT = [-9, 6, -3, 12, -14];

/** The stamps' numerals, drawn as strokes: marks on the slip, not text (each number is read on its label). */
const NUMERALS = [
  "M-1.6 -2.4L.4 -4V4",
  "M-2.5 -2.4C-2.5 -5 2.5 -5 2.5 -2.2C2.5 0 -2.5 1.5 -2.5 4H2.7",
  "M-2.5 -3.8H2.4L-.2 -.6C2.8 -.6 3 4.2 -.2 4.2C-1.5 4.2 -2.5 3.5 -2.7 2.8",
  "M1.2 4V-4L-2.8 1.8H3",
  "M2.4 -4H-1.9L-2.3 -.4C1.6 -1.6 3.4 1 2.4 2.8C1.4 4.6 -1.8 4.6 -2.7 3",
];

/** A stage's stamp: a ringed, milled seal with its number, drawn. */
function Stamp({ n }: { n: number }) {
  const mill = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return `M${(Math.cos(a) * 8.2).toFixed(2)} ${(Math.sin(a) * 8.2).toFixed(2)}L${(Math.cos(a) * 9.6).toFixed(2)} ${(Math.sin(a) * 9.6).toFixed(2)}`;
  }).join("");
  return (
    <svg viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">
      <g filter="url(#pl-ink)" fill="none" stroke="currentColor">
        <circle r="10.4" strokeWidth="1.5" />
        <circle r="7.4" strokeWidth=".6" />
        <path d={mill} strokeWidth=".55" />
        <path d={NUMERALS[n - 1]} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** A slip of the plotter sheet: grid, a few faint paths, the level. */
function Slip() {
  return (
    <svg className="pt__slipart" viewBox="0 0 96 150" aria-hidden="true" focusable="false">
      <rect width="96" height="150" fill="#f7f5ee" />
      <rect width="96" height="150" filter="url(#pl-grain)" opacity=".26" />
      <rect x="6" y="6" width="84" height="138" fill="url(#pl-grid)" />
      <path d="M10 40C24 34 30 46 44 30S70 40 86 22M10 40C26 44 36 34 50 48S74 44 86 56M10 40C22 40 40 36 54 40S76 36 86 38" fill="none" stroke="#0b6a45" strokeOpacity=".4" strokeWidth=".7" />
      <path d="M6 40H86" stroke="#06120d" strokeOpacity=".5" strokeWidth=".4" strokeDasharray="1.4 1" />
    </svg>
  );
}

/**
 * Five roll-top bays, each with a brass label, and the work as a slip of the plotter sheet: it has been through every
 * bay in order, and each has stamped its number on it.
 */
export function PhaseTray() {
  return (
    <figure className="pt" data-picture="">
      <div className="pt__obj" role="img" aria-label={skip.said}>
        <div className="pt__tray">
          {STAGES.map((stage, i) => (
            <div key={stage} className="pt__bay">
              <div className="pt__well">
                <div className="pt__shutter">
                  <span className="pt__pull" />
                </div>
              </div>
              <span className="pt__label">
                <b>{i + 1}</b> {stage}
              </span>
            </div>
          ))}
        </div>
        <div className="pt__slip">
          <Slip />
          <div className="pt__stamps">
            {STAGES.map((stage, i) => (
              <span key={stage} className="pt__stamp" style={style({ "--r": `${TILT[i]}deg` })}>
                <Stamp n={i + 1} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}
