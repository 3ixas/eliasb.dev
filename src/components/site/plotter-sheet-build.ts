import { assemble, type Track } from "@/components/parts/assembly-engine";

/* BNP Paribas's plotter sheet lies whole on the page, its run in ink, and as it comes up the screen the calliper closes on the run. */

const jaw = (part: string, open: number): Track => ({ part, keys: [{ at: 0.2, transform: `translateY(${open}%)`, ease: "cubic-bezier(.45,0,.25,1)" }, { at: 1, transform: "translateY(0%)" }] });

export const buildSheet = (row: HTMLElement) => assemble(row, { tracks: [jaw("jaw-high", -34), jaw("jaw-low", 34)] });
