/*
 * Threshold's own calculation, for the case study's opening picture (Take D 8; DESIGN.md "Long-form pages"). Ported
 * from the Threshold repository (`3ixas/threshold`, read-only at `82547f5`, its April 2026 snapshot), as the approved
 * prototype ported it (docs/review/2026-12-06-stories/final/NOTES.md, "Where the calculation and defaults came from"):
 *
 * - `src/data/london.ts` 33–42 (the defaults), 46–53 (TfL annual travelcards by zone) and 55–309 (the 33 districts: TfL
 *   zone, council tax Band D and rent by type, in the product's order);
 * - `src/lib/calculate.ts` 18–35 (`calculateUpfront`: London's five weeks' deposit) and 37–100 (`calculateMonthly`:
 *   shared costs divided by occupants, a 25% single-person council tax discount, the TfL zone's travelcard);
 * - `src/lib/affordability.ts` 25–40 (`calculateAffordability`: three statuses, months rounded up).
 *
 * Lifestyle costs are zero and nothing is overridden, as the product starts. `scripts/verify-threshold-calculator.mjs`
 * pins the answers the site states elsewhere. No runtime imports, so Node can load it directly as well as Next.
 */

/** The product's property types, in its order. */
export const propertyTypes = ["room", "studio", "1bed", "2bed", "3bed"] as const;
export type PropertyType = (typeof propertyTypes)[number];

/** London's defaults (`london.ts` 33–42), in pounds a month, moving and furniture once. */
const defaults = { utilities: 154, broadband: 32, food: 300, contentsInsurance: 15, tvLicence: 15, moving: 1000, furniture: 2500 } as const;

/** TfL's annual travelcard by zone (`london.ts` 46–53); the product's fallback is £172 a month. */
const travelcard: Readonly<Record<number, number>> = { 1: 1788, 2: 1788, 3: 2100, 4: 2568, 5: 3056, 6: 3264 };
const TRAVEL_FALLBACK_MONTHLY = 172;

type District = { zone: number; councilTax: number; rent: readonly [number, number, number, number, number] };

/**
 * The 33 districts by id (`london.ts` 55–309): TfL zone, annual council tax at Band D, and monthly rent for a room, a
 * studio and a 1-, 2- and 3-bed. City of London's room rent is the product's `[est]` default (ONS suppressed).
 */
const districts: Readonly<Record<string, District>> = {
  "city-of-london": { zone: 1, councilTax: 1419, rent: [1100, 1850, 2350, 3100, 3500] },
  camden: { zone: 1, councilTax: 2106, rent: [875, 1285, 1800, 2500, 3250] },
  hackney: { zone: 2, councilTax: 1967, rent: [925, 1280, 2000, 2350, 3055] },
  islington: { zone: 1, councilTax: 2012, rent: [967, 1400, 1975, 2500, 3100] },
  "kensington-chelsea": { zone: 1, councilTax: 1569, rent: [1123, 1579, 2600, 3510, 5954] },
  lambeth: { zone: 1, councilTax: 1954, rent: [721, 1350, 1800, 2250, 2867] },
  southwark: { zone: 1, councilTax: 1878, rent: [826, 1550, 1800, 2250, 2750] },
  "tower-hamlets": { zone: 1, councilTax: 1755, rent: [855, 1723, 1850, 2250, 2750] },
  wandsworth: { zone: 2, councilTax: 990, rent: [1029, 1450, 1900, 2320, 2994] },
  westminster: { zone: 1, councilTax: 1017, rent: [1006, 1647, 2492, 3354, 4471] },
  brent: { zone: 2, councilTax: 2133, rent: [726, 1213, 1650, 2000, 2500] },
  ealing: { zone: 2, councilTax: 2041, rent: [793, 1300, 1550, 1900, 2450] },
  greenwich: { zone: 2, councilTax: 2012, rent: [700, 1215, 1555, 1900, 2162] },
  "hammersmith-fulham": { zone: 2, councilTax: 1451, rent: [871, 1350, 1800, 2230, 3300] },
  hounslow: { zone: 2, councilTax: 2086, rent: [826, 1195, 1500, 1800, 2300] },
  lewisham: { zone: 2, councilTax: 2135, rent: [893, 1150, 1450, 1750, 2200] },
  newham: { zone: 2, councilTax: 1856, rent: [726, 1475, 1654, 1967, 2250] },
  barnet: { zone: 3, councilTax: 2036, rent: [825, 1150, 1475, 1775, 2400] },
  bromley: { zone: 3, councilTax: 2042, rent: [751, 1000, 1300, 1650, 1990] },
  croydon: { zone: 3, councilTax: 2480, rent: [676, 1050, 1250, 1575, 2000] },
  haringey: { zone: 3, councilTax: 2208, rent: [721, 1100, 1600, 1925, 2400] },
  merton: { zone: 3, councilTax: 2088, rent: [801, 1200, 1500, 1750, 2400] },
  "richmond-thames": { zone: 3, councilTax: 2372, rent: [850, 1085, 1475, 2000, 2600] },
  "waltham-forest": { zone: 3, councilTax: 2278, rent: [716, 1175, 1400, 1700, 2135] },
  "barking-dagenham": { zone: 4, councilTax: 2098, rent: [726, 1100, 1350, 1700, 2000] },
  bexley: { zone: 4, councilTax: 2258, rent: [776, 975, 1290, 1600, 1950] },
  enfield: { zone: 4, councilTax: 2164, rent: [776, 1148, 1350, 1675, 2070] },
  "kingston-thames": { zone: 4, councilTax: 2488, rent: [750, 1300, 1380, 1700, 2250] },
  redbridge: { zone: 4, councilTax: 2190, rent: [776, 1100, 1400, 1700, 2100] },
  sutton: { zone: 4, councilTax: 2270, rent: [776, 956, 1250, 1575, 2000] },
  harrow: { zone: 5, councilTax: 2396, rent: [836, 1000, 1400, 1745, 2236] },
  hillingdon: { zone: 5, councilTax: 1952, rent: [675, 1020, 1300, 1628, 1840] },
  havering: { zone: 6, councilTax: 2314, rent: [801, 1000, 1250, 1550, 1900] },
};

/** Every district id the calculation knows, for the select and its checks. */
export const calculatorDistricts = Object.keys(districts);

/** One scenario, as the calculator's controls set it. */
export type Scenario = { district: string; type: PropertyType; occupants: 1 | 2 | 3 | 4; pay: number; savings: number };

/** The site's own answer (the homepage picture's, `projects.ts`): a room in Hackney with two others, £2,400 a month, £2,500 saved. */
export const thresholdScenario: Scenario = { district: "hackney", type: "room", occupants: 3, pay: 2400, savings: 2500 };

/** The scenario the totals scene draws, as the site's costs screenshot has it: a 1-bed in the City of London, just you. */
export const totalsScenario = { district: "city-of-london", type: "1bed", occupants: 1 } as const satisfies Omit<Scenario, "pay" | "savings">;

const toPence = (value: number) => Math.round(value * 100) / 100;

function district(id: string) {
  const found = districts[id];
  if (!found) throw new Error(`Threshold has no district "${id}"`);
  return found;
}

const rentFor = (id: string, type: PropertyType) => district(id).rent[propertyTypes.indexOf(type)];

/** `calculateUpfront`: London's five weeks' deposit, the first month's rent, moving costs and furniture. */
export function calculateUpfront(id: string, type: PropertyType) {
  const rent = rentFor(id, type);
  const securityDeposit = toPence(((rent * 12) / 52) * 5);
  return { securityDeposit, firstMonthRent: rent, movingCosts: defaults.moving, furniture: defaults.furniture, total: toPence(securityDeposit + rent + defaults.moving + defaults.furniture) };
}

/** `calculateMonthly`: shared costs divided by the occupants, a single person's council tax discounted by 25%. */
export function calculateMonthly(id: string, type: PropertyType, occupants: number) {
  const place = district(id);
  const rent = rentFor(id, type) / occupants;
  const bandD = place.councilTax / 12;
  const councilTax = (occupants === 1 ? bandD * 0.75 : bandD) / occupants;
  const transport = (travelcard[place.zone] ?? TRAVEL_FALLBACK_MONTHLY * 12) / 12;
  const utilities = defaults.utilities / occupants;
  const broadband = defaults.broadband / occupants;
  const { tvLicence, food, contentsInsurance } = defaults;
  const total = toPence(rent + transport + utilities + broadband + councilTax + tvLicence + food + contentsInsurance);
  return { rent, councilTax, utilities, broadband, tvLicence, contentsInsurance, transport, food, total };
}

export type Affordability =
  | { status: "now"; surplus: number }
  | { status: "saving"; surplus: number; months: number; shortfall: number }
  | { status: "short"; surplus: number };

/** `calculateAffordability`: move now, how many months of saving (rounded up), or the income doesn't cover the month. */
export function calculateAffordability(pay: number, savings: number, monthly: number, upfront: number): Affordability {
  const surplus = toPence(pay - monthly);
  if (surplus <= 0) return { status: "short", surplus };
  if (savings >= upfront) return { status: "now", surplus };
  const shortfall = toPence(upfront - savings);
  return { status: "saving", surplus, months: Math.ceil(shortfall / surplus), shortfall };
}

/** A scenario's whole answer: both totals and what they mean for the pay and savings. */
export function thresholdAnswer({ district: id, type, occupants, pay, savings }: Scenario) {
  const upfront = calculateUpfront(id, type);
  const monthly = calculateMonthly(id, type, occupants);
  return { upfront, monthly, affordability: calculateAffordability(pay, savings, monthly.total, upfront.total) };
}

/** "£5,492" or "−£104", whole pounds, as Threshold shows them. */
export const pounds = (value: number) => `${value < 0 ? "−" : ""}£${Math.abs(Math.round(value)).toLocaleString("en-GB")}`;
