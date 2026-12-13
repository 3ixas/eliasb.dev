"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Turnable } from "@/components/parts/turnable";
import { usePictureCommands, useRing } from "@/components/site/case-study-picture";
import { Status, useReady, useSaid } from "@/components/site/story-finds";
import { answerLines, answerSaid, answerWords, caseStudyPictures } from "@/content/stretch/case-study-pictures";
import { propertyTypes, pounds, thresholdAnswer, thresholdScenario, type PropertyType, type Scenario } from "@/content/stretch/threshold-calculator";
import { thresholdCities } from "@/content/stretch/threshold-link";

/*
 * Threshold's opening picture (Take D 8), from the prototype (stories/final/threshold.html): the homepage's Threshold
 * picture grown and working on the product's own calculation (threshold-calculator.ts). The two totals, the jar filling
 * with what is saved and then a block for each month's surplus up to the upfront line, and the answer, beside the pay,
 * the savings and the place. The moving box turns it over to what this move needs before you get the keys. The server
 * draws it at the site's own answer, which is also what a visitor without script sees.
 */

const { calculator, box, sets } = caseStudyPictures.threshold;
const london = thresholdCities.find(({ id }) => id === "london")!.districts;
const districtName = (id: string) => london.find(([district]) => district === id)?.[1] ?? id;
/** The amounts as typed: whole pounds, up to £99,999. Pence after a point are left off, never joined on to the pounds. */
const amount = (typed: string) => Math.min(99999, Number(typed.split(".")[0].replace(/[^\d]/g, "")) || 0);
/** The jar holds what is saved, then up to 48 months of surplus; past that, the last block holds the rest. */
const MOST_BLOCKS = 48;

type Typed = Omit<Scenario, "pay" | "savings"> & { pay: string; savings: string };
const typed = (scenario: Scenario): Typed => ({ ...scenario, pay: String(scenario.pay), savings: String(scenario.savings) });

/** The jar's blocks, as fractions of its height, and where the upfront line sits. */
function jar(upfront: number, savings: number, answer: ReturnType<typeof thresholdAnswer>["affordability"]) {
  const months = answer.status === "saving" ? answer.months : 0;
  const surplus = Math.max(0, answer.surplus);
  const top = Math.max(upfront, savings + months * surplus) * 1.06;
  const blocks = [Math.min(savings, top) / top, ...Array.from({ length: Math.min(months, MOST_BLOCKS) }, () => surplus / top)];
  if (months > MOST_BLOCKS) blocks[blocks.length - 1] = ((months - MOST_BLOCKS + 1) * surplus) / top;
  return { line: upfront / top, blocks };
}

export function ThresholdPicture() {
  const [state, setState] = useState<Typed>(() => typed(thresholdScenario));
  // Each set of blocks drops in from the first block it adds; a sentence's answer starts the jar over.
  const [drawn, setDrawn] = useState({ count: 0, from: 0, round: 0 });
  const [lit, ring] = useRing<"answer" | "totals">();
  const [said, say] = useSaid();
  // Without script the calculator shows the site's own answer and its controls are held still.
  const ready = useReady();
  const nameId = useId();

  const pay = amount(state.pay);
  const savings = amount(state.savings);
  const { upfront, monthly, affordability } = thresholdAnswer({ ...state, pay, savings });
  const words = answerWords(affordability);
  const { still, month } = answerLines(affordability);
  const { line, blocks } = jar(upfront.total, savings, affordability);
  if (drawn.count !== blocks.length) setDrawn({ ...drawn, count: blocks.length, from: Math.min(drawn.count, blocks.length) });

  // The answer is said once it settles, not at every step of a slider; the answer the page opens on is not said.
  const spoken = answerSaid(affordability);
  const lastSaid = useRef(spoken);
  useEffect(() => {
    if (spoken === lastSaid.current) return;
    const timer = window.setTimeout(() => {
      lastSaid.current = spoken;
      say(spoken);
    }, 700);
    return () => clearTimeout(timer);
  }, [spoken, say]);

  usePictureCommands((command) => {
    if (command === "apart") {
      setState((last) => ({ ...last, district: "city-of-london", type: "1bed", occupants: 1 }));
      ring("totals");
      return;
    }
    const index = Number(command.slice(-1));
    const answer = sets.answers[index];
    if (!answer) return;
    setState({ ...typed(thresholdScenario), pay: String(answer.pay), savings: String(answer.savings) });
    setDrawn((last) => ({ count: 1, from: 1, round: last.round + 1 }));
    ring("answer");
  });

  const set = (part: keyof Typed, value: string) => setState((last) => ({ ...last, [part]: part === "occupants" ? Number(value) : value }));
  const most = Math.max(upfront.securityDeposit, upfront.firstMonthRent, upfront.movingCosts, upfront.furniture);
  const bar = (value: number) => ({ "--v": value, "--most": most }) as CSSProperties;

  return (
    <Turnable
      className="case-field case-field--threshold"
      under="box"
      object="box"
      names={box}
      ms={1150}
      handle={{ "--r": "-8deg" } as CSSProperties}
      front={
        <>
          <div className="thr-out" data-short={affordability.status === "short" ? "" : undefined}>
            <div className="thr-totals" data-lit={lit === "totals" ? "" : undefined}>
              <p>
                <span>{calculator.upfront}</span> <b>{pounds(upfront.total)}</b>
              </p>
              <p>
                <span>{calculator.monthly}</span> <b>{pounds(monthly.total)}</b>
              </p>
            </div>
            <div className="thr-answer" data-lit={lit === "answer" ? "" : undefined}>
              <div className="thr-jar" aria-hidden="true">
                <span className="thr-jar__lid" />
                <span className="thr-jar__glass" style={{ "--line": `${(line * 100).toFixed(2)}%` } as CSSProperties}>
                  <i className="thr-jar__line" />
                  <span key={drawn.round} className="thr-jar__fill">
                    {blocks.map((height, index) => (
                      <i
                        key={index}
                        data-saved={index === 0 ? "" : undefined}
                        data-thin={blocks.length > 14 && index > 0 ? "" : undefined}
                        style={{ "--h": `calc(${(height * 100).toFixed(3)}% - ${index ? 2 : 0}px)`, "--k": index - drawn.from } as CSSProperties}
                      />
                    ))}
                  </span>
                </span>
              </div>
              <div className="thr-answer__words">
                <p className="thr-answer__big" data-long={words.small ? undefined : ""}>
                  <b>{words.big}</b>
                  {words.small && <span> {words.small}</span>}
                </p>
                {still && (
                  <p className="thr-answer__line">
                    <b>{still.amount}</b> {still.words}
                  </p>
                )}
                <p className="thr-answer__line">
                  <b>{month.amount}</b> {month.words}
                </p>
              </div>
            </div>
          </div>
          <form className="thr-calc" aria-labelledby={nameId} onSubmit={(event) => event.preventDefault()}>
            <h2 className="sr-only" id={nameId}>
              {calculator.name}
            </h2>
            <Amount id="thr-pay" label={calculator.pay} value={state.pay} max={6000} step={50} ready={ready} onChange={(value) => set("pay", value)} />
            <Amount id="thr-savings" label={calculator.savings} value={state.savings} max={12000} step={100} ready={ready} onChange={(value) => set("savings", value)} />
            <div className="thr-calc__picks">
              <label className="thr-calc__pick thr-calc__pick--wide">
                <span className="thr-calc__label">{calculator.district}</span>
                <select value={state.district} disabled={!ready} onChange={(event) => set("district", event.target.value)}>
                  {london.map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="thr-calc__pick">
                <span className="thr-calc__label">{calculator.type}</span>
                <select value={state.type} disabled={!ready} onChange={(event) => set("type", event.target.value as PropertyType)}>
                  {propertyTypes.map((type) => (
                    <option key={type} value={type}>
                      {calculator.types[type]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="thr-calc__pick">
                <span className="thr-calc__label">{calculator.arrangement}</span>
                <select value={state.occupants} disabled={!ready} onChange={(event) => set("occupants", event.target.value)}>
                  {calculator.occupants.map((name, index) => (
                    <option key={name} value={index + 1}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </form>
          <Status>{said}</Status>
        </>
      }
      back={
        <>
          <p className="under__h">{box.heading}</p>
          <div className="ud thr-keys" role="img" aria-label={box.description(calculator.types[state.type], districtName(state.district), upfront)}>
            <div className="thr-keys__row" aria-hidden="true">
              <span>
                {box.keys.securityDeposit} <b>{pounds(upfront.securityDeposit)}</b>
              </span>
              <span className="thr-keys__weeks" style={bar(upfront.securityDeposit)}>
                {Array.from({ length: 5 }, (_, week) => (
                  <i key={week} style={{ "--w": week } as CSSProperties} />
                ))}
              </span>
            </div>
            {(["firstMonthRent", "movingCosts", "furniture"] as const).map((key) => (
              <div key={key} className="thr-keys__row" aria-hidden="true">
                <span>
                  {box.keys[key]} <b>{pounds(upfront[key])}</b>
                </span>
                <span className="thr-keys__bar" style={bar(upfront[key])} />
              </div>
            ))}
          </div>
        </>
      }
    />
  );
}

/**
 * An amount typed or slid: its label, a text box that takes digits, and a slider that leaves a vertical swipe to the
 * page. Held still (`ready` false) until the page can work it.
 */
function Amount({ id, label, value, max, step, ready, onChange }: { id: string; label: string; value: string; max: number; step: number; ready: boolean; onChange: (value: string) => void }) {
  const whole = amount(value);
  return (
    <div className="thr-calc__amount">
      <label className="thr-calc__label" htmlFor={id}>
        {label}
      </label>
      <span className="thr-calc__box">
        <span aria-hidden="true">£</span>
        <input id={id} type="text" inputMode="numeric" autoComplete="off" value={value} disabled={!ready} onChange={(event) => onChange(event.target.value)} onBlur={() => onChange(String(whole))} />
      </span>
      <input className="thr-calc__range" type="range" min={0} max={max} step={step} value={Math.min(max, whole)} aria-label={label} disabled={!ready} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
