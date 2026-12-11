// Lighthouse's mobile simulation, run several times against a running build, with the medians (#572, #612, #623). It
// runs in `.github/workflows/lighthouse.yml` on demand. The runner's speed varies from job to job, so a figure from
// another day is no baseline: with `--compare-url`, a second build (production's, by default) is measured in the same
// job, the two taking turns run by run, and both medians are printed.
//
//   node scripts/lighthouse.mjs --base-url http://127.0.0.1:3100 --compare-url http://127.0.0.1:3200 --runs 9 /
//
// LCP is held by what finishes before the largest text first paints: Lantern counts every request that ends before it
// (scripts only if they run before that frame is shown) and the main-thread work before it, slowed fourfold. A fade-in
// on that text makes the whole page's scripts and images count (DESIGN.md "Arrival on load" and the Craft bar's
// "Largest paint"). #623 found each build's `/` reads at two levels, about half a second apart, by whether its larger
// script chunks happen to run before the first frame is shown, so read medians over more than one job.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";

const LIGHTHOUSE = "lighthouse@12.8.2";
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args.splice(index, 2)[1];
};
const baseUrl = option("--base-url", "http://127.0.0.1:3100");
const compareUrl = option("--compare-url", "");
const runs = Number(option("--runs", "7"));
const outDir = option("--out", "lighthouse");
const routes = args.length ? args : ["/"];
const targets = [["this", baseUrl], ...(compareUrl ? [["compare", compareUrl]] : [])];
mkdirSync(outDir, { recursive: true });

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length / 2;
  return Number.isInteger(middle) ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[Math.floor(middle)];
};

for (const route of routes) {
  const slug = route === "/" ? "home" : route.replace(/\W+/g, "-").replace(/^-/, "");
  const results = Object.fromEntries(targets.map(([label]) => [label, []]));
  for (let run = 0; run < runs; run++) {
    // Take turns, and swap who goes first each run, so neither build always meets the warmer machine.
    for (const [label, url] of run % 2 ? [...targets].reverse() : targets) {
      const name = compareUrl ? `${label} ${route}` : route;
      const out = `${outDir}/${slug}${compareUrl ? `-${label}` : ""}-${run}.json`;
      try {
        execFileSync("pnpm", ["dlx", LIGHTHOUSE, new URL(route, url).href, "--only-categories=performance", "--form-factor=mobile", "--throttling-method=simulate", "--output=json", `--output-path=${out}`, "--quiet", "--chrome-flags=--headless=new --no-sandbox"], { stdio: ["ignore", "ignore", "inherit"] });
      } catch {
        // A trace now and then fails to record (NO_NAVSTART); the median is taken over the runs that did.
        console.log(`${name} run ${run + 1}: Lighthouse failed, skipped`);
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
      results[label].push(result);
      console.log(`${name} run ${run + 1}: LCP ${Math.round(result.lcp)} ms, FCP ${Math.round(result.fcp)} ms, Speed Index ${Math.round(result.si)} ms, TBT ${Math.round(result.tbt)} ms; LCP element ${result.element.slice(0, 80)}`);
    }
  }
  for (const [label, url] of targets) {
    const name = compareUrl ? `${label} ${route} (${url})` : route;
    const list = results[label];
    if (!list.length) {
      console.error(`${name}: no Lighthouse run completed`);
      process.exitCode = 1;
      continue;
    }
    const m = (key) => Math.round(median(list.map((result) => result[key])));
    console.log(`${name}: median of ${list.length} runs: LCP ${m("lcp")} ms, FCP ${m("fcp")} ms, Speed Index ${m("si")} ms, TBT ${m("tbt")} ms`);
  }
}
