import assert from "node:assert/strict";
import { answerSaid, caseStudyPictures } from "../src/content/stretch/case-study-pictures.ts";
import { calculateMonthly, calculateUpfront, pounds, thresholdAnswer, thresholdScenario, totalsScenario } from "../src/content/stretch/threshold-calculator.ts";
import { thresholdCities } from "../src/content/stretch/threshold-link.ts";

// Threshold's calculation on its case study (Take D 8), pinned to what the site states: the copy deck's examples, the
// totals scene's figures and the three answers the Decisions chapter names. A change to the port that moves any of them
// fails here before it reaches the page.
const whole = (record) => Object.fromEntries(Object.entries(record).map(([key, value]) => [key, typeof value === "number" ? Math.round(value) : value]));

// A room in Hackney, the picture's start: five weeks' deposit of £1,067, then the rent, moving and furniture.
assert.deepEqual(whole(calculateUpfront("hackney", "room")), { securityDeposit: 1067, firstMonthRent: 925, movingCosts: 1000, furniture: 2500, total: 5492 });

// With two others, £2,400 a month and £2,500 saved: three months, £2,992 still needed upfront, £1,496 a month over.
const start = thresholdAnswer(thresholdScenario);
assert.deepEqual(whole(start.affordability), { status: "saving", surplus: 1496, months: 3, shortfall: 2992 });
assert.equal(answerSaid(start.affordability), "Three months until you can move in. £2,992 still needed upfront, £1,496 monthly surplus.");

// The totals scene: a 1-bed in the City of London, just you.
assert.deepEqual(whole(calculateUpfront(totalsScenario.district, totalsScenario.type)), { securityDeposit: 2712, firstMonthRent: 2350, movingCosts: 1000, furniture: 2500, total: 8562 });
assert.deepEqual(whole(calculateMonthly(totalsScenario.district, totalsScenario.type, totalsScenario.occupants)), {
  rent: 2350,
  councilTax: 89,
  utilities: 154,
  broadband: 32,
  tvLicence: 15,
  contentsInsurance: 15,
  transport: 149,
  food: 300,
  total: 3104,
});

// The answer is one of three, and each sentence in Decisions sets the picture to its own: move now, not yet, too little.
const kinds = caseStudyPictures.threshold.sets.answers.map(({ pay, savings }) => thresholdAnswer({ ...thresholdScenario, pay, savings }).affordability);
assert.deepEqual(kinds.map(({ status }) => status), ["now", "saving", "short"]);
assert.equal(pounds(-kinds[2].surplus), "£104", "The shortfall the deck gives");

// The maps' real boundaries, as How it's built counts them: 33 London boroughs, Zurich's 12 Kreise, Basel in seven areas.
assert.deepEqual(Object.fromEntries(thresholdCities.map(({ id, districts }) => [id, districts.length])), { london: 33, basel: 7, zurich: 12 });

assert.equal(pounds(5492.4), "£5,492");
assert.equal(pounds(-104), "−£104");
console.log("Threshold calculator checks passed: the deck's examples, the totals scene and the three answers.");
