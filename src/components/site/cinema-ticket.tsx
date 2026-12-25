import Image from "next/image";
import { printSize } from "@/components/site/cover-lettering";
import { rng } from "@/components/site/hand";

const WIDE = 96;
const HIGH = 208;
/** Where the poster ends and the stub with the date begins. */
const STUB = 147;
const r2 = (value: number) => Math.round(value * 100) / 100;

/** What is left of a ticket when the usher has torn it: the half holes it came off the roll by, ragged where a finger pulled. */
function torn() {
  const random = rng(12);
  const holes = Array.from({ length: WIDE / 4 }, (_, n) => {
    const x = n * 4;
    return { x, y: r2(6 + random() * 1.6 + (x > 56 && x < 78 ? random() * 4 - 1 : 0)) };
  });
  const edge = `M0 9${holes.map(({ x, y }) => `L${x + 0.9} ${y}A1.5 1.5 0 0 0 ${r2(x + 3.1)} ${y}`).join("")}L${WIDE} 8`;
  // The poster is printed short of the tear, and stops round the notches at its foot.
  const print = [...holes.map(({ x, y }) => [x + 2, y + 3.4]), [WIDE, 10.5], [WIDE, 143], [WIDE - 3.2, 144.3], [WIDE - 4.4, STUB], [4.4, STUB], [3.2, 144.3], [0, 143], [0, 11]];
  return { edge, print: `polygon(${print.map(([x, y]) => `${r2((x / WIDE) * 100)}% ${r2((y / HIGH) * 100)}%`).join(", ")})` };
}

/** The bars on its stub. */
function bars() {
  const random = rng(34);
  const all: { x: number; width: number }[] = [];
  for (let x = 10; ; ) {
    const width = [1, 1, 2, 3][Math.floor(random() * 4)];
    if (x + width > 86) return all;
    all.push({ x, width });
    x += width + 1 + Math.floor(random() * 2.4);
  }
}

const TEAR = torn();
const BARS = bars();
const CARD = `${TEAR.edge}V143a4.5 4.5 0 0 0 0 9V${HIGH - 3}Q${WIDE} ${HIGH} ${WIDE - 3} ${HIGH}H3Q0 ${HIGH} 0 ${HIGH - 3}V152a4.5 4.5 0 0 0 0 -9Z`;

const STAR = "M0-6.4 1.9-2.1 6.4-1.7 3 1.4 4 6 0 3.5-4 6-3 1.4-6.4-1.7-1.9-2.1Z";

/** The back of the ticket, seen as a press flicks it round (press-to-play.tsx): the stars he gave the film. */
function Back({ rating }: { rating: number | null }) {
  return (
    <svg className="ticket__back" viewBox={`0 0 ${WIDE} ${HIGH}`} aria-hidden="true" focusable="false">
      <path d={CARD} fill="#efe5cf" />
      <path d={`M6 ${STUB + 0.5}H${WIDE - 6}`} stroke="#8f7c58" strokeWidth="1.3" strokeDasharray="3 2.6" />
      {rating !== null &&
        [0, 1, 2, 3, 4].map((n) => (
          <g key={n} transform={`translate(${16 + n * 16} 82)`}>
            <path d={STAR} fill="none" stroke="#b3261e" strokeWidth=".9" strokeLinejoin="round" />
            <path d={STAR} fill="#b3261e" clipPath={rating - n === 0.5 ? "inset(0 50% 0 0)" : undefined} opacity={rating > n ? 1 : 0} />
          </g>
        ))}
      <g fill="#2a2118">
        {BARS.map(({ x, width }) => (
          <rect key={x} x={x} y="160" width={width} height="37" />
        ))}
      </g>
    </svg>
  );
}

/**
 * The last film he watched as the cinema ticket he kept (calm climb): torn at the top, the film's poster printed on its
 * card, and the day he watched it on the stub. With no poster the title is printed there instead; with no date, the bars alone.
 */
export function CinemaTicket({ title, day, rating, poster }: { title: string; day: string | null; /** Out of five, in halves. */ rating: number | null; poster: { src: string; alt: string } | null }) {
  return (
    <div className="ticket">
      <svg viewBox={`0 0 ${WIDE} ${HIGH}`} aria-hidden="true" focusable="false">
        <path d={CARD} transform="translate(1.5 1.6)" fill="#b3a27f" />
        <path d={CARD} fill={poster ? "#f5eedd" : "#d8472f"} />
      </svg>
      {poster ? (
        <span className="ticket__poster" style={{ clipPath: TEAR.print }}>
          <Image src={poster.src} alt={poster.alt} width={96} height={144} sizes="96px" draggable={false} />
        </span>
      ) : (
        <span className="ticket__title" aria-hidden="true">
          <span style={{ fontSize: `calc(${printSize(title, 78, 16)} * var(--u))` }}>{title}</span>
        </span>
      )}
      <svg viewBox={`0 0 ${WIDE} ${HIGH}`} aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="sl-ticket">
            <path d={CARD} />
          </clipPath>
          <linearGradient id="sl-ticket-light" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".34" />
            <stop offset=".35" stopColor="#fff" stopOpacity=".04" />
            <stop offset=".7" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#2a1600" stopOpacity=".2" />
          </linearGradient>
        </defs>
        <g clipPath="url(#sl-ticket)">
          <path d={TEAR.edge} fill="none" stroke="#fffdf4" strokeWidth="5" />
          <rect y={STUB} width={WIDE} height="64" fill="#f3ead5" />
          <rect y={STUB} width={WIDE} height="64" filter="url(#sl-fibre)" opacity=".2" />
          <path d={`M6 ${STUB + 0.5}H${WIDE - 6}`} stroke="#8f7c58" strokeWidth="1.3" strokeDasharray="3 2.6" />
          {day && (
            <text className="ticket__day" x="10" y="171" fontSize="15" fontWeight="600" fill="#2a2118">
              {day}
            </text>
          )}
          <g fill="#2a2118">
            {BARS.map(({ x, width }) => (
              <rect key={x} x={x} y={day ? 180 : 160} width={width} height={day ? 19 : 37} />
            ))}
          </g>
          <rect width={WIDE} height={HIGH} fill="url(#sl-ticket-light)" />
        </g>
        <path d="M.6 10V142M.6 153V205" stroke="#fff" strokeOpacity=".8" />
      </svg>
      <Back rating={rating} />
    </div>
  );
}
