"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { calculator } from "@/content/stretch/threshold-answer";
import { calculateAffordability, calculateMonthly, calculateUpfront, pounds, propertyTypes, totalsScenario, thresholdScenario, type PropertyType } from "@/content/stretch/threshold-calculator";

/*
 * Threshold's case study under the calm variant (calm climb, board 8, run 40): the decisions' objects, each worked by
 * the product's own sums (threshold-calculator.ts) and drawn whole on the server. The scroll lays each from --a, which
 * the page's assembly writes both ways (`data-asm="picture"`); without script or with reduced motion --a is not written
 * and each rests finished. Their code comes as they approach (threshold-deferred.tsx). Styles in threshold-objects.css.
 */

const style = (props: Record<string, string | number>) => props as CSSProperties;

/* ---- Upfront and monthly stay separate: two till receipts ---- */

const UPFRONT_ROWS = [
  ["securityDeposit", "Security deposit"],
  ["firstMonthRent", "First month’s rent"],
  ["movingCosts", "Moving costs"],
  ["furniture", "Furniture & setup"],
] as const;
const MONTHLY_ROWS = [
  ["rent", "Rent"],
  ["councilTax", "Council tax"],
  ["utilities", "Utilities"],
  ["broadband", "Broadband"],
  ["tvLicence", "TV licence"],
  ["contentsInsurance", "Contents insurance"],
  ["transport", "Transport"],
  ["food", "Food"],
] as const;

/** The two totals for a property type, a receipt each, in the City of London, just you: the site's costs scenario. */
export function Receipts() {
  const [type, setType] = useState<PropertyType>(totalsScenario.type);
  const [printed, setPrinted] = useState(0);
  const up = calculateUpfront(totalsScenario.district, type);
  const month = calculateMonthly(totalsScenario.district, type, totalsScenario.occupants);
  const slips = [
    { label: calculator.upfront, total: up.total, rows: UPFRONT_ROWS.map(([key, name]) => [name, up[key]] as const) },
    { label: calculator.monthly, total: month.total, rows: MONTHLY_ROWS.map(([key, name]) => [name, month[key]] as const) },
  ];
  return (
    <div className="tro-rc__obj">
      <div className="tro-seg" role="group" aria-label={calculator.type}>
        {propertyTypes.map((each) => (
          <button
            key={each}
            type="button"
            aria-pressed={each === type}
            onClick={() => {
              setType(each);
              setPrinted((count) => count + 1);
            }}
          >
            {calculator.types[each]}
          </button>
        ))}
      </div>
      <div className="tro-rc__desk">
        {slips.map(({ label, total, rows }, index) => (
          <div key={label} className={`tro-rc__slip tro-rc__slip--${index}`} role="img" aria-label={`${label} ${pounds(total)}: ${rows.map(([name, value]) => `${name} ${pounds(value)}`).join(", ")}.`}>
            <div className="tro-rc__paper">
              <div key={printed} className="tro-rc__print" data-fed={printed ? "" : undefined} aria-hidden="true">
                <p className="tro-rc__head">
                  {calculator.types[type]} · City of London
                </p>
                {rows.map(([name, value]) => (
                  <p key={name} className="tro-rc__row">
                    <span>{name}</span>
                    <i />
                    <span>{pounds(value)}</span>
                  </p>
                ))}
                <p className="tro-rc__total">
                  <span>{label}</span>
                  <b>{pounds(total)}</b>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- The answer is one of three: pay and savings on two rules, three rubber stamps ---- */

type Status = "now" | "saving" | "short";
const STAMPS: readonly Status[] = ["now", "saving", "short"];
const RULES = [
  { key: "pay", label: calculator.pay, max: 5000, step: 50, marks: [0, 1000, 2000, 3000, 4000, 5000] },
  { key: "savings", label: calculator.savings, max: 8000, step: 100, marks: [0, 2000, 4000, 6000, 8000] },
] as const;

/** The stamp's words for an answer: Move now; the months until you can move in; or the income doesn't cover the month. */
function stampWords(status: Status, months?: number): [string, string] {
  if (status === "now") return [calculator.now, ""];
  if (status === "short") return ["Your income doesn’t cover", "the monthly costs"];
  return [months ? calculator.months(months) : "", calculator.until];
}

function Ticks({ max, marks }: { max: number; marks: readonly number[] }) {
  const steps = Array.from({ length: 41 }, (_, k) => (k * max) / 40);
  return (
    <svg className="tro-steel__ticks" viewBox="0 0 1000 13" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <g stroke="#2c3035" strokeWidth="1.2" vectorEffect="non-scaling-stroke">
        {steps.map((value) => (
          <path key={value} d={`M${((value / max) * 1000).toFixed(1)} 0V${marks.includes(value) ? 12 : value % (max / 10) === 0 ? 8 : 5}`} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}

/** A room in Hackney with two others, the site's own scenario: set the pay and the savings, and one stamp presses its answer. */
export function Stamps() {
  const [values, setValues] = useState({ pay: thresholdScenario.pay, savings: thresholdScenario.savings });
  const up = calculateUpfront(thresholdScenario.district, thresholdScenario.type).total;
  const month = calculateMonthly(thresholdScenario.district, thresholdScenario.type, thresholdScenario.occupants).total;
  const answer = calculateAffordability(values.pay, values.savings, month, up);
  const key = `${answer.status}-${answer.status === "saving" ? answer.months : ""}`;
  // The answer stamped: it changes only once the hand has rested, and then by a press.
  const [stamped, setStamped] = useState({ key, answer, presses: 0 });
  const rest = useRef(0);
  useEffect(() => {
    if (key === stamped.key) return;
    window.clearTimeout(rest.current);
    rest.current = window.setTimeout(() => setStamped((last) => ({ key, answer, presses: last.presses + 1 })), 420);
    return () => window.clearTimeout(rest.current);
  }, [key, answer, stamped.key]);
  const shown = stamped.answer;
  const [big, small] = stampWords(shown.status, shown.status === "saving" ? shown.months : undefined);
  return (
    <div className="tro-st__obj" data-own={stamped.presses ? "" : undefined}>
      {RULES.map(({ key: part, label, max, step, marks }) => (
        <div key={part} className="tro-st__rule">
          <p className="tro-st__say">
            <label htmlFor={`tro-${part}`}>{label}</label>
            <b aria-hidden="true">{pounds(values[part])}</b>
          </p>
          <div className="tro-steel">
            <Ticks max={max} marks={marks} />
            <div className="tro-steel__nums" aria-hidden="true">
              {marks.map((mark) => (
                <span key={mark} style={style({ "--n": mark / max })}>
                  {mark ? `${mark / 1000}k` : 0}
                </span>
              ))}
            </div>
            <div className="tro-steel__track" aria-hidden="true">
              <span className="tro-steel__slide" style={style({ "--v": Math.min(1, values[part] / max) })}>
                <i />
              </span>
            </div>
            <input
              className="tro-steel__range"
              id={`tro-${part}`}
              type="range"
              min={0}
              max={max}
              step={step}
              value={values[part]}
              aria-valuetext={pounds(values[part])}
              onChange={(event) => setValues((last) => ({ ...last, [part]: Number(event.target.value) }))}
            />
          </div>
        </div>
      ))}
      <div className="tro-st__desk">
        <div className="tro-st__slip">
          <div key={stamped.presses} className="tro-st__mark" data-pressed={stamped.presses ? "" : undefined} data-status={shown.status}>
            <b>{big}</b>
            {small && <span>{small}</span>}
          </div>
          <p className="tro-st__figs">
            {shown.status === "saving" && (
              <span>
                <b>{pounds(shown.shortfall)}</b> {calculator.still}
              </span>
            )}
            <span>
              <b>{pounds(Math.abs(shown.surplus))}</b> {shown.status === "short" ? calculator.shortfall : calculator.surplus}
            </span>
          </p>
        </div>
        <div className="tro-st__stamps" aria-hidden="true">
          {STAMPS.map((status, index) => {
            const [word, rest] = stampWords(status);
            const pressing = status === shown.status;
            return (
              <div
                key={status === shown.status ? `${status}-${stamped.presses}` : status}
                className="tro-st__stamp"
                data-status={status}
                data-press={pressing && stamped.presses ? "" : undefined}
                style={style({ "--i": index, "--dx": 1 - index })}
              >
                <span className="tro-st__shadow" />
                <span className="tro-st__handle">
                  <i />
                </span>
                <span className="tro-st__block">
                  <span className="tro-st__label">
                    {status === "saving" && <em>{shown.status === "saving" ? shown.months : "–"}</em>}
                    {word} {rest}
                  </span>
                </span>
                <span className="tro-st__rubber" />
              </div>
            );
          })}
        </div>
      </div>
      <p className="sr-only" role="status">
        {stamped.presses ? [big, small].filter(Boolean).join(" ") : ""}
      </p>
    </div>
  );
}

/* ---- Each city keeps its own rules: the deposit laid out in weeks ---- */

/** Five weeks' deposit in London, three months' (13 weeks) in Basel or Zurich, as the study's words give them. */
const CITY_WEEKS = [
  ["london", "London", 5],
  ["basel", "Basel", 13],
  ["zurich", "Zurich", 13],
] as const;
const WEEKS = 13;

export function Deposit() {
  const [city, setCity] = useState<string | null>(null);
  const laid = CITY_WEEKS.find(([id]) => id === (city ?? "london"))![2];
  return (
    <div className="tro-dp__obj" data-own={city ? "" : undefined}>
      <div className="tro-seg" role="group" aria-label="City">
        {CITY_WEEKS.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={(city ?? "london") === id} onClick={() => setCity(id)}>
            {name}
          </button>
        ))}
      </div>
      <div className="tro-dp__desk" aria-hidden="true">
        <div className="tro-dp__strip">
          {Array.from({ length: WEEKS }, (_, week) => (
            <span key={week} className="tro-dp__wk">
              {week + 1}
            </span>
          ))}
        </div>
        <div className="tro-dp__notes">
          {Array.from({ length: WEEKS }, (_, k) => (
            <span key={k} className="tro-dp__note" data-laid={k < laid ? "" : undefined} style={style({ "--k": k, "--j": ((k * 53) % 9) / 2 - 2, "--y": ((k * 37) % 7) - 3 })}>
              <i className="tro-dp__oval" />
              <i className="tro-dp__num">{k + 1}</i>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
