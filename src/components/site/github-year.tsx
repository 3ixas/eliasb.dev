"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { Count } from "@/components/parts/on-view";
import { contributionLevel, createContributionCalendar, unpackContributionActivity, type CompactActivity } from "@/components/site/contribution-calendar-model";
import { offTheClock } from "@/content/stretch/off-the-clock";

const copy = offTheClock.github;

/** A count with thousands commas, written by the site so server and browser agree in every locale. */
const grouped = (value: number) => String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/**
 * The GitHub year (DESIGN.md "Accessibility"; S6): its total, which rolls up the first time it is on screen, and the
 * year as squares in GitHub's own greens with today ringed in cobalt, one picture named by its total. On a phone the
 * picture scrolls sideways inside itself, opening on today, and takes focus so the keyboard can scroll it.
 */
export function GitHubYear({ activity, total }: { activity: CompactActivity; total: number }) {
  const calendar = createContributionCalendar(unpackContributionActivity(activity));
  const scroller = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = scroller.current;
    if (element) element.scrollLeft = element.scrollWidth;
  }, [calendar?.weekCount]);

  if (!calendar) return null;
  const { days, weekCount } = calendar;
  const today = days.length - 1;
  const totalText = grouped(total);

  return (
    <>
      <p className="otc__count">
        <Count value={totalText} /> {copy.contributions(totalText).slice(totalText.length + 1)}
      </p>
      <div ref={scroller} className="gh-year" data-asm="picture" data-picture="" role="img" aria-label={copy.name(totalText)} tabIndex={0} data-github-scroll>
        <div className="gh-year__sheet" style={{ "--weeks": weekCount } as CSSProperties}>
          <div className="gh-year__months">
            {calendar.monthLabels.map(({ column, label, row, span }) => (
              <span key={`${column}-${label}`} style={{ gridColumn: `${column + 1} / span ${span}`, gridRow: row + 1 }}>
                {label}
              </span>
            ))}
          </div>
          <div className="gh-year__days">
            {Array.from({ length: calendar.startWeekday }, (_, gap) => (
              <i key={`gap-${gap}`} />
            ))}
            {days.map((day, index) => (
              <i key={day.date} className="gh-year__day" data-level={contributionLevel(day.count)} data-today={index === today ? "" : undefined} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
