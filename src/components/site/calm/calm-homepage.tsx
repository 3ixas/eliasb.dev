import type { ReactNode } from "react";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { noticed } from "@/components/parts/brief";
import { PathLineDrawing } from "@/components/site/calm/path-line";
import { CalmOffTheClock } from "@/components/site/calm/calm-off-the-clock";
import { ShelfThings, ShelfWork } from "@/components/site/calm/shelf";
import { GuestPassSlot } from "@/components/site/guest-pass-slot";
import { Homepage } from "@/components/site/homepage";
import type { Year } from "@/components/site/off-the-clock";
import { Opening } from "@/components/site/opening";
import { SayHello } from "@/components/site/say-hello";
import { SiteHeader } from "@/components/site/site-header";
import { ThingsIMake } from "@/components/site/things-i-make";
import { Work } from "@/components/site/work";
import { homeGlance } from "@/content/stretch/glance";
import { pathCopy, pathLines } from "@/content/stretch/path-copy";
import { passRecords } from "@/content/stretch/staff-pass";
import { work } from "@/content/stretch/work";

export const levels = ["0", "1", "2", "3"] as const;
export type Level = (typeof levels)[number];

/**
 * Three calmer versions of the homepage, side by side for a choice (docs/review/2026-12-26-calmer/CLIMB.md); the live
 * homepage is untouched. 0 is the homepage as it is, to compare with. 1 is the homepage itself, smaller and shorter. 2 keeps every object, whole and still, in one
 * arrangement. 3 stands them on a shelf. Styles are in app/calm/calm.css.
 */
export function CalmHomepage({ level, year }: { level: Level; year?: Year }) {
  if (level === "0") return <Homepage year={year} />;
  if (level === "1")
    return (
      <div data-calm="1">
        <Homepage year={year} />
      </div>
    );
  const shelf = level === "3";
  return (
    <div data-calm={level} data-rest="">
      <div data-site data-home="">
        <SiteHeader home />
        <main id="main-content" tabIndex={-1}>
          <Opening />
          <Line told={!shelf} />
          {shelf ? <ShelfWork /> : <Work results={{ bnp: homeGlance.pricers, joveen: pageLoad }} onSight />}
          {shelf ? <ShelfThings /> : <ThingsIMake />}
          <Headed />
          <CalmOffTheClock year={year} />
          <SayHello pass={<GuestPassSlot />} />
        </main>
      </div>
    </div>
  );
}

/** How he came to it: the opening and Work already tell both engineering jobs. */
const [marketing, coding, firstJob] = pathCopy.beats;
const steps = [marketing, { lead: coding.lead, text: firstJob.lead }];

/** Joveen's result as the path's rows say it: page load, which is what its film shows. */
const pageLoad = pathLines.find((line) => line.row.title === passRecords.joveen.short)?.row.text;

/** The path on one screen: the line and what he does now; where `told`, two steps lead up to what he does in his own time, in one row. */
function Line({ told }: { told: boolean }) {
  const { heading, bank, own } = pathCopy.now;
  return (
    <section className="line frame" aria-labelledby="line-heading">
      <PathLineDrawing />
      {told && (
        <ol className="line__steps">
          {steps.map(({ lead, text }) => (
            <li key={lead}>
              <b>{lead}</b> <span>{text}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="line__now">
        <h2 id="line-heading">{heading}</h2>
        {(told ? [own] : [bank, own]).map(({ where, text }) => (
          <div key={where}>
            <h3>{where}</h3>
            <p>{noticed(text)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Where I'm headed in words, each point under its strand's line (headed.css, "No rope"). */
function Headed() {
  const { heading, line, intro, towards } = work.headed;
  const points: ReactNode = towards.map(({ aim, rest }) => (
    <li key={aim}>
      <span className="headed__strand" aria-hidden="true" />
      <p>
        <span className="headed__aim">{aim}</span>
        {rest}
      </p>
    </li>
  ));
  return (
    <section id="how-i-work" className="section headed" aria-labelledby="headed-heading" data-rope="none">
      <div className="headed__stage">
        <div className="frame">
          <SectionHeading id="headed-heading" mark={sectionMarks["how-i-work"]}>
            {heading}
          </SectionHeading>
          <p className="headed__lead">{line}</p>
          <div className="headed__towards">
            <p className="headed__intro" id="headed-intro">
              {intro}
            </p>
            <ul className="headed__parts" aria-labelledby="headed-intro">
              {points}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
