// Lighthouse's mobile simulation, run several times against a running build, with the medians (#572, #612). It runs in
// `.github/workflows/lighthouse.yml` on demand; a run against a slow or busy machine reads slower, so compare branches
// on the same runner rather than against an absolute figure.
//
//   node scripts/lighthouse.mjs --base-url http://127.0.0.1:3100 --runs 7 / /things-i-make
//
// LCP is held by what loads before the largest text first paints: Lighthouse counts every request that finishes before
// it, so a fade-in on that text makes the whole page's scripts and images count (DESIGN.md "Arrival on load" and
// the Craft bar's "Largest paint").
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";

const LIGHTHOUSE = "lighthouse@12.8.2";
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args.splice(index, 2)[1];
};
const baseUrl = option("--base-url", "http://127.0.0.1:3100");
const runs = Number(option("--runs", "7"));
const outDir = option("--out", "lighthouse");
const routes = args.length ? args : ["/"];
mkdirSync(outDir, { recursive: true });

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length / 2;
  return Number.isInteger(middle) ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[Math.floor(middle)];
};

for (const route of routes) {
  const results = [];
  for (let run = 0; run < runs; run++) {
    const out = `${outDir}/${route === "/" ? "home" : route.replace(/\W+/g, "-").replace(/^-/, "")}-${run}.json`;
    try {
      execFileSync("pnpm", ["dlx", LIGHTHOUSE, new URL(route, baseUrl).href, "--only-categories=performance", "--form-factor=mobile", "--throttling-method=simulate", "--output=json", `--output-path=${out}`, "--quiet", "--chrome-flags=--headless=new --no-sandbox"], { stdio: ["ignore", "ignore", "inherit"] });
    } catch {
      // A trace now and then fails to record (NO_NAVSTART); the median is taken over the runs that did.
      console.log(`${route} run ${run + 1}: Lighthouse failed, skipped`);
      continue;
    }
    const { audits } = JSON.parse(readFileSync(out, "utf8"));
    const result = {
      lcp: audits["largest-contentful-paint"].numericValue,
      fcp: audits["first-contentful-paint"].numericValue,
      si: audits["speed-index"].numericValue,
      tbt: audits["total-blocking-time"].numericValue,
      element: audits["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet ?? "",
    };
    results.push(result);
    console.log(`${route} run ${run + 1}: LCP ${Math.round(result.lcp)} ms, FCP ${Math.round(result.fcp)} ms, Speed Index ${Math.round(result.si)} ms, TBT ${Math.round(result.tbt)} ms; LCP element ${result.element.slice(0, 80)}`);
  }
  if (!results.length) {
    console.error(`${route}: no Lighthouse run completed`);
    process.exitCode = 1;
    continue;
  }
  const m = (key) => Math.round(median(results.map((result) => result[key])));
  console.log(`${route}: median of ${results.length} runs: LCP ${m("lcp")} ms, FCP ${m("fcp")} ms, Speed Index ${m("si")} ms, TBT ${m("tbt")} ms`);
}
