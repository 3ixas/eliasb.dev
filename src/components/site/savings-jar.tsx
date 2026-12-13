import type { CSSProperties } from "react";
import { thingsPictures } from "@/content/stretch/things-pictures";

const { jar } = thingsPictures.threshold;
// What is saved, then a month's surplus at a time, each stacked on what came before, to scale against the whole.
const fills = [jar.saved, ...Array.from({ length: jar.months }, () => jar.surplus)];
const whole = fills.reduce((sum, { amount }) => sum + amount, 0);
const below = (k: number) => fills.slice(0, k).reduce((sum, { amount }) => sum + amount, 0);
const share = (amount: number) => `${((amount / whole) * 100).toFixed(2)}%`;

/**
 * Threshold's savings jar (things-objects.css): what is saved, then the monthly surplus, up to the line of what the move
 * needs. In Threshold's picture it is a picture named by its answer (`named`); on the Résumé it is a drawing inside the
 * link that names it.
 */
export function SavingsJar({ named = false }: { named?: boolean }) {
  return (
    <div className="jar" {...(named ? { role: "img", "aria-label": jar.description } : { "aria-hidden": true })}>
      <span className="jar__lid" aria-hidden="true" />
      <span className="jar__glass" aria-hidden="true">
        <i className="jar__line" />
        {fills.map((fill, k) => (
          <i key={k} className={k === 0 ? "jar__fill jar__fill--saved" : "jar__fill"} style={{ "--h": share(fill.amount), "--o": share(below(k)), "--k": k } as CSSProperties}>
            <s>{fill.label}</s>
          </i>
        ))}
      </span>
    </div>
  );
}
