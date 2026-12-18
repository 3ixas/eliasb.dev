/*
 * Board 8, On paper: the spec's quoted line on a sheet of A4 lying on the ground, two punched holes, a fold. Scroll lays
 * it: it slides up off the page's foot and turns flat to rest a little askew (backwards too). Words only from the study.
 */
"use strict";
(() => {
  const SHEETS = {
    threshold: { quote: "People in their 20s and 30s make the decision to move out … without a clear, honest view of what it will actually cost.", date: "16 April 2026", tilt: -1.4 },
    argus: { lead: "The spec names the simulated user, a risk or portfolio manager, and the real audience:", quote: "hiring managers and engineers at banks, hedge funds, and trading firms", tilt: 1.1 },
    flowtime: { quote: "Practitioners manually time sessions with phone stopwatches, calculate break durations mentally.", after: "The spec’s test: finish a first full cycle within two minutes of landing.", date: "3 January 2026", tilt: -0.9 },
  };
  for (const [k, s] of Object.entries(SHEETS)) {
    let sheet;
    Board.section(k + "-paper", {
      init() {
        const fig = document.getElementById(k + "-sheet");
        fig.innerHTML = `<div class="sh"><div class="sh__sheet"><span class="sh__hole" style="top:22%" aria-hidden="true"></span><span class="sh__hole" style="top:72%" aria-hidden="true"></span><span class="sh__line" aria-hidden="true"></span>
          <p class="sh__from">From the PRD</p><blockquote class="sh__q"><p>“${s.quote}”</p></blockquote>${s.date ? `<p class="sh__date">${s.date}</p>` : ""}</div></div>`;
        sheet = fig.querySelector(".sh__sheet");
        const lead = document.getElementById(k + "-paper-lead");
        if (s.lead || s.after) lead.textContent = s.lead || s.after; else lead.remove();
      },
      frame(top) {
        const p = Board.out(Board.arrive(top, 0.9));
        sheet.style.transform = `translate(${((1 - p) * 40).toFixed(1)}px,${((1 - p) * 120).toFixed(1)}px) rotate(${(s.tilt + (1 - p) * 9).toFixed(2)}deg)`;
      },
    });
  }
})();
