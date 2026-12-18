/*
 * Board 7, "Test, then build": a split test on the desk. Two prints of Optegra's dry AMD page in June 2024, A as it was
 * and B pasted up with the callback form moved up into view, taped in place. Under each, the consultations it brought
 * in are tallied in pencil as the test runs; when it ends, the winner is ringed and slides onto the engineers' pile to
 * be built next. Scroll runs the test (backwards too); Run again runs it again. Illustrative: the story names no test.
 */
"use strict";
(() => {
  const TALLY = { a: 11, b: 17 };
  let el, prints = {}, marks = { a: [], b: [] }, ring, run, pile;
  const gates = (n, side) => Array.from({ length: n }, (_, k) => {
    const g = (k / 5) | 0, j = k % 5, x = 4 + g * 30;
    return j < 4 ? `<path data-side="${side}" d="M${x + j * 5} 2l${(k % 3) - 1} 20"/>` : `<path data-side="${side}" d="M${x - 3} 17L${x + 20} 5"/>`;
  }).join("");
  const print = (side) => `
    <div class="sp__print sp__print--${side}">
      <div class="sp__page">${side === "b" ? `<i class="sp__paste"></i><i class="sp__tape sp__tape--1"></i><i class="sp__tape sp__tape--2"></i>` : ""}</div>
      <span class="sp__letter">${side.toUpperCase()}</span>
    </div>`;
  Board.section("split-row", {
    init() {
      el = document.getElementById("split");
      el.innerHTML = `
        <div class="sp" role="img" aria-label="A split test of Optegra’s dry AMD page: two versions, consultations tallied under each, and the one that helped moved to the pile to be built next.">
          <div class="sp__pile"><i></i><i></i><i></i></div>
          <div class="sp__desk">
            <div class="sp__col">${print("a")}<svg class="sp__tally" viewBox="0 0 120 24"><g fill="none" stroke="#3b3a37" stroke-width="1.6" stroke-linecap="round" filter="url(#b7-ink)">${gates(TALLY.a, "a")}</g></svg></div>
            <div class="sp__col sp__col--b">${print("b")}<svg class="sp__tally" viewBox="0 0 120 24"><g fill="none" stroke="#3b3a37" stroke-width="1.6" stroke-linecap="round" filter="url(#b7-ink)">${gates(TALLY.b, "b")}</g></svg>
              <svg class="sp__ring" viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M70 6C50 0 8 4 5 20C3 36 60 38 88 30C100 26 98 10 78 6" fill="none" stroke="#b3261e" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke" filter="url(#b7-ink)"/></svg></div>
          </div>
        </div>
        <button class="chip again" type="button">Run again</button>
        <figcaption class="cap sp__cap">Optegra’s dry AMD page in June 2024. Illustrative.</figcaption>`;
      prints = { a: el.querySelector(".sp__print--a"), b: el.querySelector(".sp__col--b .sp__print") };
      for (const s of ["a", "b"]) marks[s] = [...el.querySelectorAll(`path[data-side=${s}]`)];
      ring = el.querySelector(".sp__ring");
      pile = el.querySelector(".sp__pile");
      run = Board.run("split-row", 4600);
      el.querySelector(".again").addEventListener("click", () => run.start());
    },
    measure() {
      const go = el.style.getPropertyValue("--go"); el.style.setProperty("--go", "0");
      const d = el.querySelector(".sp__col--b").getBoundingClientRect(), q = pile.getBoundingClientRect();
      el.style.setProperty("--tox", (q.left + q.width / 2 - (d.left + d.width / 2)).toFixed(1) + "px");
      el.style.setProperty("--toy", (q.top - d.top + 6).toFixed(1) + "px");
      el.style.setProperty("--go", go);
    },
    frame(top) {
      const p = run.at(Board.arrive(top, 0.8));
      const a = Board.out(Board.span(p, 0, 0.22)), b = Board.out(Board.span(p, 0.06, 0.28));
      prints.a.style.transform = `translateY(${((1 - a) * 50).toFixed(1)}px) rotate(${(-1.4 + (1 - a) * -4).toFixed(2)}deg)`;
      prints.b.parentElement.style.setProperty("--in", (1 - b).toFixed(3));
      // The test runs: a mark at a time, B's coming faster.
      for (const s of ["a", "b"]) { const n = marks[s].length; marks[s].forEach((m, k) => { const at = 0.3 + (k / n) * 0.38 * (s === "a" ? 1 : TALLY.a / TALLY.b * 1.12); m.style.clipPath = p >= at ? "inset(-3px)" : "inset(0 0 100% 0)"; }); }
      ring.style.clipPath = `inset(-4px ${((1 - Board.span(p, 0.72, 0.8)) * 100).toFixed(1)}% -4px -4px)`;
      el.style.setProperty("--go", Board.out(Board.span(p, 0.84, 1)).toFixed(4));
    },
  });
})();
