import { HabitPencil } from "@/components/site/habit-pencil";
import { caseStudies } from "@/content/stretch/case-studies";
import { howIWork, shortPrdDate } from "@/content/stretch/how-i-work";

/*
 * One of the four habits, as a note beside the picture that proves it (DESIGN.md "The picture", Habits): Write it down on
 * Threshold, with the pencil. The path says the others, and BNP Paribas's story has the flag. Styles are in habits.css.
 */

const { write, prd, pencil } = howIWork;

/** Write it down first, where a pencil writes out the first line Threshold's PRD put down. */
export function ThresholdNotes() {
  const { quote, date } = caseStudies.threshold.prd;
  if (!date) throw new Error("The Threshold PRD has no date for the pencil's link to show");
  return (
    <div className="note note--d">
      <HabitPencil habit={write.habit} note={write.note} name={pencil.name} quote={quote} link={{ label: `${prd.title}, ${shortPrdDate(date)}`, href: prd.href }} said={pencil.said(quote, date)} />
    </div>
  );
}
