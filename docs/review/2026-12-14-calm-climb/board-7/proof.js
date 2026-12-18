/*
 * Board 7, "Make the front end do less up front": two page proofs of the joveen.com homepage on one desk, Before and
 * After, each with its layout pencilled in and crop marks at the corners. A steel rule under both counts the same time
 * for each; its needle runs as the parts are laid. Before, nothing comes until everything has loaded, then it all lands
 * at once; after, the page lays what it needs first: the header, then the words, then the picture, and the products
 * last, lazily. Each proof's brass slide rides the needle until its page is whole: 100 and 60, page load −40%.
 * Scroll lays it (backwards too); Run again lays it again.
 */
"use strict";
(() => {
  // The parts of the page, in per cent of it.
  const PART = { header: [0, 0, 100, 16.5], photo: [0, 16.5, 100, 39.5], words: [21, 21, 35, 35], products: [0, 56, 100, 44] };
  // When each is laid, in the rule's units (0 to 100): [part, from, to].
  const LAY = {
    before: [["header", 64, 72], ["photo", 70, 82], ["words", 78, 88], ["products", 86, 100]],
    after: [["header", 3, 11], ["words", 11, 20], ["photo", 20, 36], ["products", 42, 60]],
  };
  const DONE = { before: 100, after: 60 };
  let el, parts = [], needle, slides = {}, run, desk, rule;

  const crop = ([x, y, w, h]) => `left:${x}%;top:${y}%;width:${w}%;height:${h}%;background-size:${(100 / w) * 100}% ${(100 / h) * 100}%;background-position:${w < 100 ? (x / (100 - w)) * 100 : 0}% ${h < 100 ? (y / (100 - h)) * 100 : 0}%`;
  const sheet = (side) => `
    <div class="pf__sheet pf__sheet--${side}">
      <span class="pf__key">${side === "before" ? "Before" : "After"}</span>
      <div class="pf__page">
        ${Object.entries(PART).map(([k, r]) => `<i class="pf__pencil" style="${crop(r)}"></i>`).join("")}
        ${LAY[side].map(([k]) => `<i class="pf__part pf__part--${k}" data-side="${side}" data-k="${k}" style="${crop(PART[k])}"></i>`).join("")}
      </div>
      <i class="pf__crop pf__crop--tl"></i><i class="pf__crop pf__crop--tr"></i><i class="pf__crop pf__crop--bl"></i><i class="pf__crop pf__crop--br"></i>
    </div>`;
  const ticks = () => { let t = ""; for (let i = 0; i <= 100; i += 2) t += `<path d="M${i * 10} 0V${i % 50 === 0 ? 13 : i % 10 === 0 ? 9 : 5.5}"/>`; return t; };

  Board.section("proof-row", {
    init() {
      el = document.getElementById("proof");
      el.innerHTML = `
        <div class="pf" role="img" aria-label="Page load: −40%. A change in per cent is drawn from 100.">
          <div class="pf__desk">${sheet("before")}${sheet("after")}</div>
          <div class="pf__rule">
            <div class="pf__steel"><svg class="pf__ticks" viewBox="0 0 1000 14" preserveAspectRatio="none" aria-hidden="true"><g stroke="#2c3035" stroke-width="1.2" vector-effect="non-scaling-stroke">${ticks()}</g></svg>
              <div class="pf__nums" aria-hidden="true"><span style="--n:0">0</span><span style="--n:.5">50</span><span style="--n:1">100</span></div>
            </div>
            <div class="pf__track"><span class="pf__slide pf__slide--before"><i></i><b>Before</b></span><span class="pf__slide pf__slide--after"><i></i><b>After −40%</b></span><i class="pf__needle"></i></div>
          </div>
        </div>
        <button class="chip again" type="button">Run again</button>
        <figcaption class="cap pf__cap">A change in per cent is drawn from 100.</figcaption>`;
      parts = [...el.querySelectorAll(".pf__part")].map((n) => ({ n, at: LAY[n.dataset.side].find(([k]) => k === n.dataset.k) }));
      needle = el.querySelector(".pf__needle"); desk = el.querySelector(".pf__desk"); rule = el.querySelector(".pf__rule");
      slides = { before: el.querySelector(".pf__slide--before"), after: el.querySelector(".pf__slide--after") };
      run = Board.run("proof-row", 3600);
      el.querySelector(".again").addEventListener("click", () => run.start());
    },
    frame(top) {
      const q = Board.arrive(top, 0.85), p = run.at(Board.span(q, 0.22, 1));
      const sa = Board.out(Board.span(q, 0, 0.28)), ra = Board.out(Board.span(q, 0.1, 0.36));
      desk.style.transform = `translateY(${((1 - sa) * 46).toFixed(1)}px)`;
      rule.style.transform = `translateX(${((1 - ra) * 48).toFixed(1)}px)`;
      const t = p * 104;
      for (const { n, at: [, a, b] } of parts) {
        const k = Board.out(Board.clamp((t - a) / (b - a)));
        n.style.clipPath = `inset(0 0 ${((1 - k) * 100).toFixed(2)}% 0)`;
        n.style.transform = `translateY(${((1 - k) * -6).toFixed(2)}px)`;
      }
      const now = Math.min(t, 100);
      needle.style.transform = `translateX(${now.toFixed(2)}cqw)`;
      for (const side of ["before", "after"]) slides[side].style.setProperty("--at", (Math.min(now, DONE[side]) / 100).toFixed(4));
      el.querySelector(".pf").toggleAttribute("data-done", t >= 100);
      slides.after.toggleAttribute("data-held", t >= DONE.after);
    },
  });
})();
