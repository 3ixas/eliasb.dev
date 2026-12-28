import type { ReactNode } from "react";

type Thing = "book" | "ticket" | "print";

/** Each thing's shadow on the ground, on one 280 × 30 sheet: a dark line where it touches and a soft one thrown to the lower right, with the light a dark room's floor takes under it. */
const SHADES: Record<Thing, { floor: readonly [cx: number, rx: number]; soft: ReactNode; touch: string }> = {
  book: { floor: [90, 130], soft: <path d="M12 13L26 20L178 6L214 9L60 27Z" opacity=".24" />, touch: "M8 12L23 17.6L164 3.5L166 7L24 20.5L8 14Z" },
  ticket: { floor: [52, 90], soft: <ellipse cx="62" cy="13" rx="58" ry="4.5" opacity=".22" />, touch: "M4 11L70 9.5L4 15Z" },
  print: { floor: [96, 120], soft: <ellipse cx="106" cy="12.5" rx="84" ry="4.5" opacity=".2" />, touch: "M168 11L72 9.5L168 15Z" },
};

/** The paints and the grain the things share: the light the floor takes, a shadow's two edges and a card's fibres. */
export function StillPaints() {
  return (
    <svg className="still__paints" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="sl-floor">
          <stop offset="0" stopColor="#f0e9dc" stopOpacity="0.15" />
          <stop offset="0.6" stopColor="#f0e9dc" stopOpacity="0.05" />
          <stop offset="1" stopColor="#f0e9dc" stopOpacity="0" />
        </radialGradient>
        <filter id="sl-fibre" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".5 .7" numOctaves={3} seed={4} />
          <feColorMatrix values="0 0 0 0 .34  0 0 0 0 .27  0 0 0 0 .16  0 0 0 -1.5 .82" />
        </filter>
        <filter id="sl-soft-1" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1" />
        </filter>
        <filter id="sl-soft-2" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>
    </svg>
  );
}

/** One of Off the clock's things: the thing itself, standing on its line, its shadow, and the words that come with it. */
export function StillThing({ thing, words, children }: { thing: Thing; words?: ReactNode; children: ReactNode }) {
  const { floor, soft, touch } = SHADES[thing];
  return (
    <div className="still__item" data-item={thing}>
      <div className="still__shade" aria-hidden="true">
        <svg viewBox="0 0 280 30" focusable="false">
          <ellipse className="still__floor" cx={floor[0]} cy="14" rx={floor[1]} ry="15" fill="url(#sl-floor)" />
          <g fill="#14100a" filter="url(#sl-soft-2)">
            {soft}
          </g>
          <path d={touch} fill="#0a0703" opacity=".64" filter="url(#sl-soft-1)" />
        </svg>
      </div>
      <div className="still__thing" data-thing={thing}>
        {children}
      </div>
      {words && (
        <div className="still__words">
          {words}
        </div>
      )}
    </div>
  );
}
