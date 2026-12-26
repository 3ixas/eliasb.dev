"use client";

import { choose, type Jar, type Reading } from "@/components/site/jar-state";
import { answerLines, answerWords, calculator } from "@/content/stretch/threshold-answer";
import { propertyTypes } from "@/content/stretch/threshold-calculator";
import { thresholdCities } from "@/content/stretch/threshold-link";

const london = thresholdCities.find(({ id }) => id === "london")!.districts;

/** What the jar answers, in the calculator's own words, under the choice the lid does not make: the property type. */
export function JarAnswer({ jar, reading, put }: { jar: Jar; reading: Reading; put: (jar: Jar) => void }) {
  const { big, small } = answerWords(reading.answer);
  const { still, month } = answerLines(reading.answer);
  return (
    <div className="ja" data-part="panel" data-answer="">
      <p className="ja__where">
        {calculator.district} <b>{london.find(([id]) => id === jar.district)![1]}</b>
      </p>
      <fieldset className="ja__types">
        <legend className="sr-only">{calculator.type}</legend>
        {propertyTypes.map((type) => (
          <label key={type} className="ja__type">
            <input type="radio" name="jar-type" value={type} checked={jar.type === type} onChange={() => put(choose(jar, type))} />
            <span>{calculator.types[type]}</span>
          </label>
        ))}
      </fieldset>
      <p className="ja__big">
        <b>{big}</b>
        {small && <span> {small}</span>}
      </p>
      <p className="ja__line">
        {still && (
          <span>
            <b>{still.amount}</b> {still.words}
          </span>
        )}
        <span>
          <b>{month.amount}</b> {month.words}
        </span>
      </p>
    </div>
  );
}
