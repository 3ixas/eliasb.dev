/*
 * Board 6, what I took: the Take Ownership certificate as a photographic print, pinned to the ground by one green
 * drawing pin, its lower corners lifting off. Pressing it opens it large. Scroll drops the print and then the pin.
 */
"use strict";
(() => {
  const ALT = "_nology’s Q1 2026 Take Ownership award certificate for Elias Bennett, citing his move into a C# role with no prior experience, production C# in pricing and risk systems, onboarding documentation and a winning digitisation project.";
  let el, print, pin, dlg;
  Board.section("took", {
    init() {
      el = document.getElementById("print");
      el.innerHTML = `
        <div class="pr">
          <button class="pr__print" type="button" aria-haspopup="dialog" aria-label="${ALT} (view larger)">
            <span class="pr__paper"><img src="img/take-ownership.png" width="1600" height="900" alt=""></span>
          </button>
          <span class="pr__pin" aria-hidden="true"><svg viewBox="-20 -20 40 40"><ellipse cx="7" cy="9" rx="9" ry="6" fill="#000" opacity=".35" filter="url(#b6-soft)"/><path d="M2 3L12 15" stroke="#000" stroke-opacity=".3" stroke-width="1.4" filter="url(#b6-soft)"/><circle r="9.5" fill="url(#b6-pin)"/><circle r="9.5" fill="none" stroke="#023322" stroke-width=".6"/><ellipse cx="-3.4" cy="-3.8" rx="3.4" ry="2.4" fill="#fff" opacity=".75" transform="rotate(-30 -3.4 -3.8)"/></svg></span>
        </div>
        <figcaption class="cap pr__cap">Take Ownership · _nology · Q1 2026 · awarded May 2026</figcaption>
        <dialog class="pr__dlg" aria-label="Take Ownership · _nology · Q1 2026 · awarded May 2026"><form method="dialog"><button class="pr__close" aria-label="Close">×</button></form><img src="img/take-ownership.png" width="1600" height="900" alt="${ALT}"></dialog>`;
      print = el.querySelector(".pr__print"); pin = el.querySelector(".pr__pin"); dlg = el.querySelector(".pr__dlg");
      print.addEventListener("click", () => dlg.showModal());
      dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    },
    frame(top, env) {
      const p = env.reduced ? 1 : Board.clamp((env.vh - top) / (env.vh * 0.7));
      const a = Board.out(Board.span(p, 0, 0.6)), b = Board.out(Board.span(p, 0.6, 0.9));
      print.style.transform = `translate(${((1 - a) * -30).toFixed(1)}px, ${((1 - a) * -60).toFixed(1)}px) rotate(${(-1.4 - (1 - a) * 5).toFixed(2)}deg)`;
      pin.style.transform = `translate(${((1 - b) * -50).toFixed(1)}px, ${((1 - b) * -70).toFixed(1)}px) scale(${(1 + (1 - b) * 0.5).toFixed(3)})`;
      el.style.setProperty("--lift", (1 - a).toFixed(3));
    },
  });
})();
