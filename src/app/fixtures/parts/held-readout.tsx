"use client";

import { useRef } from "react";
import { useHeld } from "@/components/parts/held-scene";

/** What the held scene in /fixtures/parts holds: a bar that fills across the hold, and where it is, for the specs. */
export function HeldReadout() {
  const bar = useRef<HTMLSpanElement>(null);
  const out = useRef<HTMLOutputElement>(null);
  useHeld(({ holding, held }) => {
    bar.current?.style.setProperty("--fill", String(held));
    if (out.current) out.current.value = `${holding ? "holding" : "not holding"} ${held.toFixed(2)}`;
  });
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <span aria-hidden="true" style={{ display: "block", height: 12, borderRadius: 6, background: "var(--hair)", overflow: "hidden" }}>
        <span ref={bar} data-held-bar style={{ display: "block", height: "100%", width: "calc(var(--fill, 1) * 100%)", background: "var(--ink)" }} />
      </span>
      <output ref={out} data-held-readout style={{ fontSize: "var(--type-small)", fontVariantNumeric: "tabular-nums" }}>
        not holding 1.00
      </output>
    </div>
  );
}
