"use client";

import { createContext, useContext, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { HoldPhrase, PhraseButton, PressPhrase, Status, useReady, useSaid } from "@/components/site/story-finds";
import { ThresholdLinkView, type LinkPart } from "@/components/site/threshold-link";
import { caseStudyPictures } from "@/content/stretch/case-study-pictures";
import { firstDistrict, thresholdCities, thresholdStart, type ThresholdChoice, type ThresholdCity } from "@/content/stretch/threshold-link";

/*
 * The case studies' small finds in the words (DESIGN.md "Small finds"; Take D 8), from the prototypes
 * (stories/final/final.js and shared-stories/stories.js), and Threshold's working link, which its city finds set. Each
 * find is a phrase the study already says: the plain phrase on the server and without script (its small drawing beside
 * it, hidden from assistive technology), the control once the page is up. Styles are in story-finds.css and case-study.css.
 */

const threshold = caseStudyPictures.threshold.finds;
const argus = caseStudyPictures["argus-risk"].finds;
const flowtime = caseStudyPictures.flowtime.finds;
const many = (count: number) => Array.from({ length: count }, (_, index) => <i key={index} />);

/* ---- Threshold ---- */

type Link = { choice: ThresholdChoice; changed: readonly LinkPart[]; choose: (part: LinkPart, value: string) => void };
const LinkContext = createContext<Link | null>(null);

/** Threshold's link, shared by the working link and the city finds in How it's built that set its city. */
export function ThresholdLinkState({ children }: { children: ReactNode }) {
  const [{ choice, changed }, setState] = useState<Pick<Link, "choice" | "changed">>({ choice: thresholdStart, changed: [] });
  // A new city starts on its first district, Threshold's own default, so both of those parts change.
  const choose = (part: LinkPart, value: string) =>
    setState(({ choice: last }) => {
      if (part !== "city") return { choice: { ...last, [part]: value }, changed: [part] };
      if (value === last.city) return { choice: last, changed: [] };
      const city = value as ThresholdCity;
      return { choice: { ...last, city, district: firstDistrict(city) }, changed: ["city", "district"] };
    });
  return <LinkContext value={{ choice, changed, choose }}>{children}</LinkContext>;
}

const useLink = () => {
  const link = useContext(LinkContext);
  if (!link) throw new Error("Threshold's link sits inside ThresholdLinkState.");
  return link;
};

/** How many districts each city's map draws a row of. */
const columns: Record<ThresholdCity, number> = { london: 11, zurich: 6, basel: 7 };

/** The working link, with the city's map beside its choices: a cell a district, the chosen one filled. */
export function ThresholdLink() {
  const ready = useReady();
  const { choice, changed, choose } = useLink();
  const city = thresholdCities.find(({ id }) => id === choice.city)!;
  return (
    <ThresholdLinkView
      choice={choice}
      changed={changed}
      choose={ready ? choose : undefined}
      map={
        <div className="tlink__map" aria-hidden="true">
          <span className="tlink__cells" style={{ "--cols": columns[city.id] } as CSSProperties}>
            {city.districts.map(([id], index) => (
              <i key={`${city.id}-${id}`} data-on={id === choice.district ? "" : undefined} style={{ "--i": index } as CSSProperties} />
            ))}
          </span>
          <span className="tlink__count">{threshold.cities[city.id]}</span>
        </div>
      }
    />
  );
}

/** "33 London boroughs", "Zurich’s 12 Kreise", "Basel in seven areas": pressed, the working link below takes the city. */
export function CityFind({ city }: { city: ThresholdCity }) {
  const ready = useReady();
  const { choice, choose } = useLink();
  const press = () => choose("city", city);
  return (
    <span
      className="sf sf--city"
      role={ready ? "button" : undefined}
      tabIndex={ready ? 0 : undefined}
      aria-pressed={ready ? choice.city === city : undefined}
      aria-controls={ready ? "threshold-link" : undefined}
      onClick={ready ? press : undefined}
      onKeyDown={
        ready
          ? (event: KeyboardEvent) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              press();
            }
          : undefined
      }
    >
      {threshold.cities[city]}
    </span>
  );
}

/** "five weeks’ deposit in London, or three months’ in Switzerland": pressed, the five weeks become thirteen. */
export function Deposit() {
  const [on, setOn] = useState(false);
  const [said, say] = useSaid();
  return (
    <>
      <PhraseButton
        className="sf sf--weeks"
        pressed={on}
        onPress={() => {
          if (!on) say(threshold.deposit.said);
          setOn(!on);
        }}
      >
        {threshold.deposit.phrase}
        <span className="sf__g sf__weeks" aria-hidden="true">
          {many(13)}
        </span>
      </PhraseButton>
      <Status>{said}</Status>
    </>
  );
}

/** "19 Wohnviertel": hold, and Basel's seven areas split into its nineteen. */
export function Wohnviertel() {
  return (
    <HoldPhrase
      kind="wv"
      ms={700}
      phrase={threshold.wohnviertel}
      glyph={
        <span className="sf__wv" aria-hidden="true">
          {many(19)}
        </span>
      }
    />
  );
}

/* ---- Argus Risk ---- */

/** "up to 60 times speed": hold, and a minute of history plays in a second, sixty ticks. */
export function Speed() {
  return (
    <HoldPhrase
      kind="speed"
      ms={1000}
      phrase={argus.speed}
      glyph={
        <span className="sf__min" aria-hidden="true">
          {many(60)}
        </span>
      }
    />
  );
}

/** "under 500 ms": pressed, a price change runs to the dashboard inside the 500 ms line. */
export function Latency() {
  const [run, setRun] = useState(0);
  return (
    <PhraseButton className="sf sf--latency" data-run={run ? "" : undefined} onPress={() => setRun((count) => count + 1)}>
      {argus.latency}
      {/* A new key each press, so the change runs again. */}
      <span key={run} className="sf__lat" aria-hidden="true">
        <i />
      </span>
    </PhraseButton>
  );
}

/* ---- Flowtime ---- */

/** "Twenty-five minutes in": pressed, the ticks run to twenty-five and the timer cuts them off. */
export function Cut() {
  return (
    <PressPhrase
      kind="cut"
      phrase={flowtime.cut}
      glyph={
        <span className="sf__cut" aria-hidden="true">
          {many(25)}
          <b />
        </span>
      }
    />
  );
}

/** "A sleeping tab never loses minutes.": hold, and the tab sleeps while its minutes carry on. */
export function Sleep() {
  return (
    <HoldPhrase
      kind="sleep"
      ms={1000}
      phrase={flowtime.sleep}
      glyph={
        <span className="sf__tab" aria-hidden="true">
          <b />
          {many(10)}
        </span>
      }
    />
  );
}
