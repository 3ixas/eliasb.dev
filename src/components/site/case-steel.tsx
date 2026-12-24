import type { CSSProperties, ReactNode } from "react";

const style = (props: Record<string, string | number>) => props as CSSProperties;

/** A clear native range laid over the rule, for the hand and the keys: the brass slide under it is what shows. */
type Range = { id: string; min?: number; step: number; valueText: string; onChange: (value: number) => void };

/**
 * A steel rule from 0 to `max` (calm climb, board 8): a tick every `every`, a longer one every `mid`, the longest and a
 * numeral at each of `marks`, and a brass slide at `value`. With `range` it is set by hand and by keys; without, it only
 * reads. `children` are laid on the steel, under the slide (a Pomodoro's hairline). Styles in case-calm.css.
 */
export function Steel({
  max,
  every,
  mid,
  marks,
  value,
  numeral = String,
  range,
  children,
}: {
  max: number;
  every: number;
  mid: number;
  marks: readonly number[];
  value: number;
  numeral?: (mark: number) => string;
  range?: Range;
  children?: ReactNode;
}) {
  const steps = Array.from({ length: Math.round(max / every) + 1 }, (_, k) => k * every);
  return (
    <div className="case-steel" style={style({ "--v": Math.min(1, value / max) })}>
      <svg className="case-steel__ticks" viewBox="0 0 1000 13" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <g stroke="#2c3035" strokeWidth="1.2" vectorEffect="non-scaling-stroke">
          {steps.map((at) => (
            <path key={at} d={`M${((at / max) * 1000).toFixed(1)} 0V${marks.includes(at) ? 12 : at % mid === 0 ? 8 : 5}`} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      </svg>
      <div className="case-steel__nums" aria-hidden="true">
        {marks.map((mark) => (
          <span key={mark} style={style({ "--n": mark / max })}>
            {numeral(mark)}
          </span>
        ))}
      </div>
      {children}
      <div className="case-steel__track" aria-hidden="true">
        <span className="case-steel__slide">
          <i />
        </span>
      </div>
      {range && (
        <input
          className="case-steel__range"
          id={range.id}
          type="range"
          min={range.min ?? 0}
          max={max}
          step={range.step}
          value={value}
          aria-valuetext={range.valueText}
          onChange={(event) => range.onChange(Number(event.target.value))}
        />
      )}
    </div>
  );
}
