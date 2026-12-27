import { assemble, type Key, type Track } from "@/components/parts/assembly-engine";

/*
 * BNP Paribas's plotter sheet, made as it comes up the screen: the clip is slid home on its top edge, the plotter's rail
 * crosses the paper from Today and leaves the run in ink behind it, the readout prints, and the calliper closes on the
 * spread. The run is uncovered by a window that slides as its canvas slides back, so nothing is painted.
 */

const HOME = "cubic-bezier(.45,0,.25,1)";
/** The rail's way across: off gently, home gently, at a plotter's even pace between. */
const ACROSS = { from: 0.08, until: 0.7, ease: "cubic-bezier(.4,.1,.5,1)" };

const part = (name: string, keys: Key[]): Track => ({ part: name, keys });
const across = (name: string, from: number): Track => part(name, [{ at: ACROSS.from, transform: `translateX(${from}%)`, ease: ACROSS.ease }, { at: ACROSS.until, transform: "translateX(0%)" }]);
const prints = (name: string, from: number): Track => part(name, [{ at: from, opacity: 0 }, { at: from + 0.16, opacity: 1 }]);
const jaw = (name: string, open: number): Track => part(name, [{ at: 0.52, transform: `translateY(${open}%)`, ease: HOME }, { at: 1, transform: "translateY(0%)" }]);

export const buildSheet = (row: HTMLElement) =>
  assemble(row, {
    tracks: [
      part("clip", [{ at: 0, transform: "translate(-12%, 5%) rotate(7deg)", ease: HOME }, { at: 0.4, transform: "translate(0%, 0%) rotate(0deg)" }]),
      across("run", -100),
      across("inked", 100),
      across("rail", -100),
      part("carriage", [{ at: 0, opacity: 1 }, { at: 0.42, opacity: 1 }, { at: 0.5, opacity: 0 }]),
      prints("ends", 0.5),
      prints("price", 0.6),
      prints("readout", 0.62),
      jaw("jaw-high", -44),
      jaw("jaw-low", 44),
    ],
  });
