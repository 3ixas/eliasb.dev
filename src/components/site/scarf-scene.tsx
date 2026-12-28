"use client";

import { ahead } from "@/components/parts/ahead";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { whenIdle } from "@/components/parts/when-idle";
import type { CompactActivity } from "@/components/site/contribution-calendar-model";
import type { Year } from "@/components/site/scarf-state";
import { offTheClock } from "@/content/stretch/off-the-clock";

const copy = offTheClock.github;

/** The scarf's code comes when the section is this near, so it is drawn before it is seen. */
const NEAR = "300% 0px";

export type ScarfWords = { /** The year as it is told: its total, and today. */ total: string; today: string; months: readonly { column: number; label: string }[] };

/**
 * GitHub's year as a scarf still on the needles (calm climb): the total, the day beside it, and the ground the scarf is
 * laid on (scarf.ts). The words are the server's; once the scarf is drawn it tells them how far it is knitted. The scarf is
 * one control, a slider along the year's days. If its code never comes, the year is the plain one (off-the-clock.css).
 */
export function ScarfScene({ year, activity, words, stale, children }: { year: Pick<Year, "weeks" | "total">; activity: CompactActivity; words: ScarfWords; stale: ReactNode; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const here = row.current;
    if (!here) return;
    let gone = false;
    let takeAway: (() => void) | undefined;
    const callOff = ahead(here, NEAR, () => {
      Promise.all([import("@/components/site/scarf"), import("@/components/site/scarf-state")])
        // Knitted and laid in a quiet moment, three screens ahead, so its first drawing never takes a frame of the scroll.
        .then(([{ layScarf }, { knit }]) =>
          whenIdle(() => {
            const knitted = knit(activity, year.total);
            if (gone || !knitted) return;
            const part = (name: string) => here.querySelector<HTMLElement>(`.scarf__${name}`)!;
            takeAway = layScarf(knitted, {
              row: here,
              stage: part("stage"),
              ground: part("ground"),
              hit: part("hit"),
              total: part("number"),
              day: part("day"),
              swatch: part("swatch"),
              count: part("count"),
              unit: part("unit"),
              date: part("date"),
            });
          }),
        )
        .catch(() => {
          here.closest<HTMLElement>("section")!.dataset.scarf = "none";
        });
    });
    return () => {
      gone = true;
      callOff();
      takeAway?.();
    };
  }, [activity, year.total]);
  return (
    <div ref={row} className="scarf" style={{ "--weeks": year.weeks } as CSSProperties}>
      <div className="scarf__stage">
        <div className="frame">
          <div className="scarf__side">
            <div className="scarf__words">
              <h3 className="still__label">{copy.heading}</h3>
              <p className="scarf__total" data-long={words.total.length > 5 ? "" : undefined}>
                <span className="sr-only">{copy.contributions(words.total)}</span>
                <span aria-hidden="true">
                  <span className="scarf__number">{words.total}</span> {copy.unit.many}
                  <span className="scarf__over"> {copy.over}</span>
                </span>
              </p>
              {stale}
            </div>
          </div>
          {children}
        </div>
        <div className="scarf__ground">
          <div className="scarf__months" aria-hidden="true">
            {words.months.map(({ column, label }) => (
              <span key={`${column}-${label}`} data-week={column} style={{ "--week": column } as CSSProperties}>
                {label}
              </span>
            ))}
          </div>
          <div
            className="scarf__hit"
            role="slider"
            tabIndex={0}
            aria-label={copy.name(words.total)}
            aria-valuemin={1}
            aria-valuemax={activity.counts.length}
            aria-valuenow={activity.counts.length}
            aria-valuetext={words.today}
          />
          <div className="scarf__beside" aria-hidden="true">
            <div className="scarf__day">
              <span className="scarf__swatch" />
              <span className="scarf__count" />
              <span className="scarf__unit" />
              <span className="scarf__date" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
