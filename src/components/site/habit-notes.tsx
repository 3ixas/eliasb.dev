import { Brief } from "@/components/parts/brief";
import { HabitPencil } from "@/components/site/habit-pencil";
import { HowFlagSwitch } from "@/components/site/how-flag-switch";
import { caseStudies } from "@/content/stretch/case-studies";
import { homeGlance } from "@/content/stretch/glance";
import { howIWork, shortPrdDate } from "@/content/stretch/how-i-work";

/*
 * The four habits as notes beside the pictures that prove them (DESIGN.md "The picture", Habits; the Take D deck):
 * Ship it on BNP Paribas with its flag, Measure on Optegra, and Start and Write it down on Threshold with the pencil.
 * Under the calm variant Measure and Start are not shown: the path says both (glance.css).
 * Each note assembles with the scroll (`data-asm`); its rule draws and its words rise. Styles are in habits.css.
 */

const { ship, measure, start, write, flag, prd, pencil } = howIWork;

/** The id of the words the flag's switch is described by: "defaults to off", in Ship it's own note. */
const FLAG_DESCRIPTION = "habit-flag-default";

/** Ship it so it's safe to undo, with the flag that defaults to off. */
export function ShipNote() {
  const at = ship.note.indexOf(flag.describedBy);
  if (at < 0) throw new Error(`Ship it's note does not say "${flag.describedBy}", which describes its flag`);
  return (
    <div className="note note--a" data-asm="">
      <h4>{ship.habit}</h4>
      <p>
        <Brief full={ship.note.slice(0, at)} short={homeGlance.ship.before} />
        <span id={FLAG_DESCRIPTION}>{flag.describedBy}</span>
        <Brief full={ship.note.slice(at + flag.describedBy.length)} short={homeGlance.ship.after} />
      </p>
      <HowFlagSwitch off={flag.off} on={flag.on} currentPath={flag.currentPath} newPath={flag.newPath} said={flag.said} describedBy={FLAG_DESCRIPTION} />
    </div>
  );
}

/** Measure whether it works. */
export function MeasureNote() {
  return (
    <div className="note note--c" data-asm="">
      <h4>{measure.habit}</h4>
      <p>{measure.note}</p>
    </div>
  );
}

/** Start from a real problem, and Write it down first, where a pencil writes out the first line Threshold's PRD put down. */
export function ThresholdNotes() {
  const { quote, date } = caseStudies.threshold.prd;
  if (!date) throw new Error("The Threshold PRD has no date for the pencil's link to show");
  return (
    <div className="note note--d" data-asm="">
      <h4 className="note__start">{start.habit}</h4>
      <p className="note__start">{start.note}</p>
      <HabitPencil
        habit={write.habit}
        note={write.note}
        name={pencil.name}
        quote={quote}
        link={{ label: `${prd.title}, ${shortPrdDate(date)}`, href: prd.href }}
        said={pencil.said(quote, date)}
      />
    </div>
  );
}
