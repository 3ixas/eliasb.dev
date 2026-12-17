/*
 * What the visitor's pass hangs by (calm climb; approved on board 5): a steel peg, a strap in two plies over it, and the clip.
 * Drawn in px with the peg at 0, 0, lit from the upper left, with their own shadows.
 */

/** How far the strap hangs below the peg. */
const DROP = 214;

type Stop = readonly [offset: number, colour: string, opacity?: number];
const stops = (list: readonly Stop[]) => list.map(([offset, colour, opacity]) => <stop key={offset} offset={offset} stopColor={colour} stopOpacity={opacity} />);
const url = (id: string) => `url(#guest-${id})`;

/** One piece of the strap: its dye, its weave, and the light across it. */
const Ribbon = ({ d, light }: { d: string; light: string }) => ["#2c43ad", url("weave"), url(light)].map((fill) => <path key={fill} d={d} fill={fill} />);

const under = `M4 -4L18 -3L8 ${DROP - 12}L-6 ${DROP - 12}Z`;
const over = `M-18 -2L-4 -4L7 ${DROP - 12}L-8 ${DROP - 12}Z`;
const bend = "M-18 1C-18 -17 18 -17 18 1L5 5C5 -5 -4 -5 -4 5Z";

export const Strap = () => (
  <svg className="guest__strap" data-give="" viewBox="-60 -30 120 300" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="guest-metal">
        {stops([[0, "#8d8e94"], [0.28, "#f6f6f7"], [0.55, "#b4b5ba"], [0.8, "#e9e9eb"], [1, "#7f8086"]])}
      </linearGradient>
      <pattern id="guest-weave" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="scale(.7)">
        <path d="M0 4L4 0M-1 1L1 -1M3 5L5 3" stroke="#fff" strokeOpacity=".1" />
        <path d="M0 0L4 4" stroke="#000" strokeOpacity=".13" />
      </pattern>
      <linearGradient id="guest-near">{stops([[0, "#000", 0.3], [0.16, "#fff", 0.16], [0.5, "#fff", 0.05], [0.84, "#000", 0.04], [1, "#000", 0.36]])}</linearGradient>
      <linearGradient id="guest-far">{stops([[0, "#000", 0.5], [0.3, "#000", 0.28], [1, "#000", 0.5]])}</linearGradient>
      <linearGradient id="guest-top" x2="0" y2="1">
        {stops([[0, "#fff", 0.34], [0.35, "#fff", 0.05], [1, "#000", 0.32]])}
      </linearGradient>
      <filter id="guest-soft" x="-60%" y="-20%" width="220%" height="140%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
    </defs>
    <path d={`M-11 4L-2 ${DROP - 12}H12L20 4Z`} transform="translate(7 9)" fill="#14100a" opacity=".2" filter={url("soft")} />
    <Ribbon d={under} light="far" />
    <Ribbon d={over} light="near" />
    <Ribbon d={bend} light="top" />
    <path d={`M-7 ${DROP - 40}h13M-7 ${DROP - 36}h13`} stroke="#fff" strokeOpacity=".5" strokeWidth=".8" strokeDasharray="2.2 1.6" />
    <g transform={`translate(-20 ${DROP - 22})`}>
      <rect x="11" y="3" width="22" height="16" rx="2.5" opacity=".28" filter={url("soft")} />
      <rect x="9" y=".5" width="22" height="15" rx="2.5" fill={url("metal")} stroke="#4e4f55" strokeWidth=".8" />
      <circle cx="20" cy="8" r="2.1" fill="#5d5e64" />
      <circle cx="19.5" cy="7.5" r=".8" fill="#e9e9eb" />
      <rect x="17.3" y="15" width="5.4" height="8" rx="2" fill={url("metal")} stroke="#4e4f55" strokeWidth=".6" />
    </g>
  </svg>
);

/** Half of the clip's loop: the far one goes behind the holder and the near one through its slot and in front. */
export const Loop = ({ near = false }: { near?: boolean }) => {
  const d = near ? "M0 4C-8 4 -10.5 10 -10.5 17V33C-10.5 37.5 -6 39.5 2 39.5" : "M0 4C8 4 10.5 10 10.5 17V34C10.5 38 7 39.5 1 39.5";
  return (
    <svg className={near ? "guest__loop guest__loop--near" : "guest__loop"} data-give="" viewBox="-20 -10 40 70" aria-hidden="true" focusable="false" fill="none" strokeLinecap="round">
      <path d={d} stroke="#4e4f55" strokeWidth="4.6" />
      <path d={d} stroke="#c9cace" strokeWidth="3.2" />
      <path d={d} transform="translate(-.7 0)" stroke="#fff" strokeOpacity=".85" />
    </svg>
  );
};

export const Peg = () => (
  <svg className="guest__peg" viewBox="-30 -30 60 60" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="guest-peg" cx=".36" cy=".3" r=".8">
        {stops([[0, "#fff"], [0.3, "#d9dadd"], [0.65, "#8f9197"], [1, "#4b4d53"]])}
      </radialGradient>
      <radialGradient id="guest-dish" cx=".36" cy=".3" r=".8">
        {stops([[0, "#f4f4f5"], [0.6, "#a7a9ae"], [1, "#5f6167"]])}
      </radialGradient>
    </defs>
    <ellipse cx="5" cy="8" rx="12" ry="11" fill="#14100a" opacity=".34" filter={url("soft")} />
    <circle r="11" fill={url("dish")} stroke="#44464b" strokeWidth=".6" />
    <circle r="7.6" fill="none" stroke="#3b3d42" strokeOpacity=".5" strokeWidth=".8" />
    <circle r="6.8" fill={url("peg")} />
    <ellipse cx="-2.2" cy="-2.6" rx="2.4" ry="1.6" fill="#fff" opacity=".9" transform="rotate(-35)" />
  </svg>
);
