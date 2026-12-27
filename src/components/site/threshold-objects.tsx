"use client";

import { useState } from "react";
import { calculator } from "@/content/stretch/threshold-answer";
import { calculateMonthly, calculateUpfront, pounds, propertyTypes, totalsScenario, type PropertyType } from "@/content/stretch/threshold-calculator";

/*
 * Threshold's case study: the two receipts beside its first decision, worked by the product's own sums
 * (threshold-calculator.ts) and drawn whole on the server. Their code comes as they approach (threshold-deferred.tsx).
 * Styles in threshold-objects.css.
 */

/* ---- Upfront and monthly stay separate: two till receipts ---- */

const UPFRONT_ROWS = [
  ["securityDeposit", "Security deposit"],
  ["firstMonthRent", "First month’s rent"],
  ["movingCosts", "Moving costs"],
  ["furniture", "Furniture & setup"],
] as const;
const MONTHLY_ROWS = [
  ["rent", "Rent"],
  ["councilTax", "Council tax"],
  ["utilities", "Utilities"],
  ["broadband", "Broadband"],
  ["tvLicence", "TV licence"],
  ["contentsInsurance", "Contents insurance"],
  ["transport", "Transport"],
  ["food", "Food"],
] as const;

/** The two totals for a property type, a receipt each, in the City of London, just you: the site's costs scenario. The property type is set on the receipts' own row, under them (run 41). */
export function Receipts() {
  const [type, setType] = useState<PropertyType>(totalsScenario.type);
  const [printed, setPrinted] = useState(0);
  const up = calculateUpfront(totalsScenario.district, type);
  const month = calculateMonthly(totalsScenario.district, type, totalsScenario.occupants);
  const slips = [
    { label: calculator.upfront, total: up.total, rows: UPFRONT_ROWS.map(([key, name]) => [name, up[key]] as const) },
    { label: calculator.monthly, total: month.total, rows: MONTHLY_ROWS.map(([key, name]) => [name, month[key]] as const) },
  ];
  return (
    <div className="tro-rc__obj">
      <div className="tro-rc__desk">
        {slips.map(({ label, total, rows }, index) => (
          <div key={label} className={`tro-rc__slip tro-rc__slip--${index}`} role="img" aria-label={`${label} ${pounds(total)}: ${rows.map(([name, value]) => `${name} ${pounds(value)}`).join(", ")}.`}>
            <div className="tro-rc__paper">
              <div key={printed} className="tro-rc__print" data-fed={printed ? "" : undefined} aria-hidden="true">
                <p className="tro-rc__head">
                  {calculator.types[type]} · City of London
                </p>
                {rows.map(([name, value]) => (
                  <p key={name} className="tro-rc__row">
                    <span>{name}</span>
                    <i />
                    <span>{pounds(value)}</span>
                  </p>
                ))}
                <p className="tro-rc__total">
                  <span>{label}</span>
                  <b>{pounds(total)}</b>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="case-seg" role="group" aria-label={calculator.type}>
        {propertyTypes.map((each) => (
          <button
            key={each}
            type="button"
            aria-pressed={each === type}
            onClick={() => {
              setType(each);
              setPrinted((count) => count + 1);
            }}
          >
            {calculator.types[each]}
          </button>
        ))}
      </div>
    </div>
  );
}
