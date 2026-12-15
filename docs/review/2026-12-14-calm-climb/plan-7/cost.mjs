import { createRequire } from "node:module";
const require = createRequire("/Users/elias/.t3/worktrees/eliasb.dev/prototype-calm-climb-4fc8867d368a8476/package.json");
const { chromium } = require("@playwright/test");
const b = await chromium.launch({ channel: "chromium", headless: true, args: ["--enable-gpu", "--use-angle=metal"] });
const p = await (await b.newContext({ viewport: { width: 1432, height: 850 }, deviceScaleFactor: 2 })).newPage();
await p.goto("http://127.0.0.1:3645/?v=1", { waitUntil: "load" }); await p.waitForTimeout(3000);
for (const id of ["bnp-paribas","joveen","optegra","threshold","argus-risk","flowtime"]) {
  const r = await p.evaluate((id) => {
    const host = document.querySelector(`#${id} [data-asm]`) ?? document.querySelector(`#${id} .plate__pic`);
    host.scrollIntoView({ block: "center" });
    const all = [host, ...host.querySelectorAll("*")];
    const t = (f) => { const n = 60; f(0); getComputedStyle(all.at(-1)).opacity; const s = performance.now(); for (let i = 0; i < n; i++) { f(i / n); all.forEach(() => 0); getComputedStyle(all.at(-1)).opacity; document.body.offsetWidth; } return +((performance.now() - s) / n).toFixed(2); };
    const was = host.style.getPropertyValue("--a");
    const out = { host: host.className.toString().slice(0, 40), nodes: all.length };
    out.a = t((v) => host.style.setProperty("--a", v.toFixed(3)));
    host.style.setProperty("--a", was);
    out.unusedInherited = t((v) => host.style.setProperty("--zz-unused", v.toFixed(3)));
    const parts = all.filter((e) => e !== host && e.style).slice(0, 12);
    out.twelveTransforms = t((v) => parts.forEach((e) => (e.style.translate = `0 ${v * 10}px`)));
    parts.forEach((e) => (e.style.translate = ""));
    return out;
  }, id);
  console.log(id, JSON.stringify(r));
}
await b.close();
