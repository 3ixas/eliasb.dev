"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { SIM, simulate, statsOf, type Simulation } from "@/components/site/simulation-model";
import { simulationCopy as copy } from "@/content/stretch/simulation-copy";

/** The most walks a run holds. */
export const MOST = 1000;
/** A new seed for each run Run again asks for, a prime step away from the last. */
export const NEXT_SEED = 7919;
export const grouped = new Intl.NumberFormat("en-GB");

let first: Simulation | undefined;
/** The run the page opens with: the same thousand walks on the server and in every browser. */
export const opening = () => (first ??= simulate(SIM.seed, MOST));

type Stats = ReturnType<typeof statsOf>;
/** Where Run again finds the engine: the canvas registers its run, the button calls it. */
type Engine = {
  register: (again: (() => void) | null) => void;
  again: () => void;
  /** The run the page came with lies faint until the sheet is first seen, and is then inked in, in place. */ onSight: boolean;
};
export const EngineContext = createContext<Engine | null>(null);

/**
 * BNP Paribas's picture's engine (DESIGN.md "Pictures"; Take D 4): its canvas and readout in the picture, and Run again
 * beside it, share one run through this provider, so the plate's words stay the server's.
 */
export function BnpEngine({ children, onSight = false }: { children: ReactNode; onSight?: boolean }) {
  const [engine] = useState<Engine>(() => {
    let run: (() => void) | null = null;
    return {
      register: (again) => {
        run = again;
      },
      again: () => run?.(),
      onSight,
    };
  });
  return <EngineContext value={engine}>{children}</EngineContext>;
}

/** Run again: the engine runs as many walks as it shows now, from a new seed, and its settled line is read. */
export function RunAgain() {
  const engine = useContext(EngineContext);
  return (
    <button type="button" className="plate__again" onClick={() => engine?.again()}>
      {copy.again}
    </button>
  );
}

export const readout = (stats: Stats) => [grouped.format(stats.paths), copy.formatPrice(stats.change), copy.formatSpread(stats.spread)] as const;
