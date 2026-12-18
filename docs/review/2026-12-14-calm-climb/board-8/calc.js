/*
 * Board 8: Threshold's own calculation, ported line for line from src/content/stretch/threshold-calculator.ts (itself
 * from 3ixas/threshold at its April 2026 snapshot), and Threshold's link (threshold-link.ts). London only for the sums.
 */
"use strict";
const TH = (() => {
  const types = ["room", "studio", "1bed", "2bed", "3bed"];
  const typeName = { room: "Room", studio: "Studio", "1bed": "1-bed", "2bed": "2-bed", "3bed": "3-bed" };
  const defaults = { utilities: 154, broadband: 32, food: 300, contentsInsurance: 15, tvLicence: 15, moving: 1000, furniture: 2500 };
  const travelcard = { 1: 1788, 2: 1788, 3: 2100, 4: 2568, 5: 3056, 6: 3264 };
  const D = {
    "city-of-london": [1, 1419, [1100, 1850, 2350, 3100, 3500]], camden: [1, 2106, [875, 1285, 1800, 2500, 3250]], hackney: [2, 1967, [925, 1280, 2000, 2350, 3055]],
    islington: [1, 2012, [967, 1400, 1975, 2500, 3100]], lambeth: [1, 1954, [721, 1350, 1800, 2250, 2867]], lewisham: [2, 2135, [893, 1150, 1450, 1750, 2200]],
  };
  const round = (v) => Math.round(v * 100) / 100;
  const rent = (id, t) => D[id][2][types.indexOf(t)];
  function upfront(id, t) {
    const r = rent(id, t), securityDeposit = round(((r * 12) / 52) * 5);
    return { securityDeposit, firstMonthRent: r, movingCosts: defaults.moving, furniture: defaults.furniture, total: round(securityDeposit + r + defaults.moving + defaults.furniture) };
  }
  function monthly(id, t, occ) {
    const [zone, ct] = D[id], r = rent(id, t) / occ, bandD = ct / 12;
    const m = { rent: r, councilTax: (occ === 1 ? bandD * 0.75 : bandD) / occ, utilities: defaults.utilities / occ, broadband: defaults.broadband / occ,
      tvLicence: defaults.tvLicence, contentsInsurance: defaults.contentsInsurance, transport: (travelcard[zone] ?? 172 * 12) / 12, food: defaults.food };
    m.total = round(Object.values(m).reduce((a, b) => a + b, 0));
    return m;
  }
  function afford(pay, savings, mon, up) {
    const surplus = round(pay - mon);
    if (surplus <= 0) return { status: "short", surplus };
    if (savings >= up) return { status: "now", surplus };
    const shortfall = round(up - savings);
    return { status: "saving", surplus, months: Math.ceil(shortfall / surplus), shortfall };
  }
  const words = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const months = (n) => `${n <= 12 ? words[n] : n} month${n === 1 ? "" : "s"}`;
  const pounds = (v) => `${v < 0 ? "−" : ""}£${Math.abs(Math.round(v)).toLocaleString("en-GB")}`;
  return { types, typeName, upfront, monthly, afford, months, pounds,
    upKeys: { securityDeposit: "Security deposit", firstMonthRent: "First month’s rent", movingCosts: "Moving costs", furniture: "Furniture & setup" },
    monKeys: { rent: "Rent", councilTax: "Council tax", utilities: "Utilities", broadband: "Broadband", tvLicence: "TV licence", contentsInsurance: "Contents insurance", transport: "Transport", food: "Food" } };
})();
