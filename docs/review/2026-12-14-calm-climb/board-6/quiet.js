/*
 * Board 6, direction B: the same page set as type, with one quiet figure to each decision and to what changed, drawn in
 * hairline ink and nothing else. The plotter sheet stays at the top; the certificate is a plain print. Each figure is
 * after its direction-A object, so the switch in the reviewer's bar shows one or the other.
 */
"use strict";
(() => {
  const fig = (after, cls, html) => { const f = document.createElement("figure"); f.className = `quiet dir-b ${cls}`; f.innerHTML = html; document.getElementById(after).after(f); return f; };
  Board.section("decisions", {
    init() {
      const flag = fig("flag-obj", "decision__obj q-flag", `
        <div class="q-flag__lanes">
          <p class="q-lane q-lane--up"><span>Live pricing · today’s path</span></p>
          <p class="q-lane q-lane--down"><span>New path · no stale file · cached</span></p>
        </div>
        <p class="q-flag__ctl"><button class="q-switch" type="button" role="switch" aria-checked="false" aria-label="New path · no stale file · cached"><span></span></button> off by default</p>
        <figcaption class="cap">Protect the blast radius.</figcaption>`);
      const sw = flag.querySelector(".q-switch");
      sw.addEventListener("click", () => { const on = sw.getAttribute("aria-checked") !== "true"; sw.setAttribute("aria-checked", String(on)); flag.toggleAttribute("data-on", on); });
      // Ten records, linked; the seventh tied to nothing, ringed.
      const at = [[20, 20], [80, 14], [140, 22], [200, 16], [260, 24], [30, 84], [120, 118], [150, 80], [210, 86], [266, 78]];
      const links = [[0, 1], [1, 2], [0, 5], [2, 3], [3, 4], [5, 7], [7, 8], [8, 9], [2, 7], [4, 9]];
      fig("records-obj", "decision__obj q-rec", `<svg viewBox="0 0 300 140" role="img" aria-label="Ten file types as records linked to each other; one orphaned record is caught on load.">
        <g stroke="currentColor" stroke-width="1" fill="none">${links.map(([a, b]) => `<path d="M${at[a][0] + 11} ${at[a][1] + 7}L${at[b][0] + 11} ${at[b][1] + 7}"/>`).join("")}</g>
        <g fill="var(--page)" stroke="currentColor" stroke-width="1.2">${at.map(([x, y]) => `<rect x="${x}" y="${y}" width="22" height="14" rx="1.5"/>`).join("")}</g>
        <circle cx="${at[6][0] + 11}" cy="${at[6][1] + 7}" r="17" fill="none" stroke="var(--red)" stroke-width="1.4"/>
      </svg><figcaption class="cap">ten file types · records linked to each other · an orphaned record gets caught on load</figcaption>`);
      fig("phases-obj", "decision__obj q-ph", `<ol class="q-ph__list">${["grill the problem", "plan", "build test-first", "self-review", "health review"].map((s, i) => `<li><b>${i + 1}</b>${s}</li>`).join("")}</ol>`);
      fig("measures", "changed__fig q-ms", [["Integrating a pricer", [["Usually", "about two weeks", 100], ["With my phased agentic workflow", "a couple of days", 20]]], ["The competition dashboard’s data load", [["Before", "30–40 min", 100, 75], ["After", "under 5 min", 12.5]]]]
        .map(([w, rows]) => `<div class="q-ms__row"><p class="q-ms__what">${w}</p>${rows.map(([a, b, n, l]) => `<p class="q-ms__say"><span>${a}</span><b>${b}</b></p><span class="q-ms__bar" style="--w:${n}%;--l:${l || 100}%"></span>`).join("")}</div>`).join("") + `<figcaption class="cap">Bars to scale. Two weeks is taken as ten working days.</figcaption>`);
    },
  });
})();
