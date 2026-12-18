/* Board 8: Argus Risk's numbers in its own shapes, from src/content/stretch/argus-provenance.ts. Illustrative. */
"use strict";
const AR = (() => {
  const usdPer = { USD: 1, GBP: 1.27, EUR: 1.08 };
  const positions = [
    { symbol: "AAPL", currency: "USD", quantity: 120, cost: 171.2, price: 182.4, age: 1 },
    { symbol: "HSBA.L", currency: "GBP", quantity: 2000, cost: 6.31, price: 6.52, age: 3 },
    { symbol: "TTE.PA", currency: "EUR", quantity: 150, cost: 64.1, price: 61.85, age: 7 },
  ];
  const steps = [0.004, -0.006, 0.009, -0.003, 0.005, -0.008];
  const value = (p) => p.quantity * (p.price - p.cost) * usdPer[p.currency];
  const usd = (v) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0, signDisplay: "always" }).format(Math.round(v)).replace("-", "−");
  const sum = (p) => [p.quantity.toLocaleString("en-GB"), p.price.toFixed(2), p.cost.toFixed(2), usdPer[p.currency].toFixed(2), usd(value(p))];
  /** Twelve price ticks, one position at a time, as the simulator publishes them; each event is [symbol, price]. */
  function events(n = 12) {
    const now = positions.map((p) => ({ ...p })), out = [];
    for (let i = 0; i < n; i++) { const p = now[i % 3]; p.price = Math.round(p.price * (1 + steps[i % 6]) * 100) / 100; out.push({ i, symbol: p.symbol, price: p.price, currency: p.currency, values: now.map(value) }); }
    return out;
  }
  return { positions, usdPer, value, usd, sum, events };
})();
