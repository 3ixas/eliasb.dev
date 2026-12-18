/*
 * Board 8, Flowtime, "Ask, don't assume": the same time card, left unfinished: in at a time, nothing out, and a question
 * mark pencilled in the out column, drawn by the scroll (backwards too). Flowtime's own two answers aren't in the copy,
 * so the card asks without them.
 */
"use strict";
(() => {
  let card, q, pencil, len = 1, lastP = -1;
  Board.section("f-ask-row", {
    init() {
      const el = document.getElementById("f-ask");
      el.innerHTML = `<div class="ak"><div class="tc__card" role="img" aria-label="An unfinished session, with a question mark where it should end"><span class="tc__notch"></span><div class="tc__band"></div>
        ${Array.from({ length: 5 }, (_, i) => `<div class="tc__row"><span>${i + 1}</span><span>${i === 0 ? `<span class="tc__ink">09:12:04</span>` : ""}</span><span>${i === 0 ? `<svg class="ak__q" viewBox="0 0 54 76"><path d="M10 20C10 9 18 4 27 4s17 6 17 15c0 12-15 14-16 27v6"/><path d="M27.6 66.5l.4.6"/></svg>` : ""}</span></div>`).join("")}
        <svg class="ak__pencil" viewBox="0 0 240 22" aria-hidden="true"><path d="M0 11L24 3V19Z" fill="#e8c9a0"/><path d="M0 11L8 8.3V13.7Z" fill="#3a3a3a"/><rect x="24" y="3" width="176" height="16" fill="#e6b532"/><rect x="24" y="3" width="176" height="5" fill="#f3cf62"/><rect x="200" y="2" width="20" height="18" fill="#bfc2c6"/><rect x="220" y="2" width="18" height="18" rx="3" fill="#d9827a"/></svg></div></div>`;
      card = el.querySelector(".tc__card"); q = [...el.querySelectorAll(".ak__q path")]; pencil = el.querySelector(".ak__pencil");
      len = q[0].getTotalLength(); q[0].style.strokeDasharray = len;
    },
    frame(top) {
      const p = Board.arrive(top, 1);
      if (p === lastP) return; lastP = p;
      const a = Board.out(Board.span(p, 0, 0.45)), d = Board.span(p, 0.5, 0.85);
      card.style.transform = `translate(${((1 - a) * 40).toFixed(1)}px,${((1 - a) * 90).toFixed(1)}px) rotate(${(1.8 + (1 - a) * 5).toFixed(2)}deg)`;
      q[0].style.strokeDashoffset = (len * (1 - d)).toFixed(1);
      q[1].style.visibility = p > 0.9 ? "visible" : "hidden";
      pencil.style.transform = `translate(${(-30 + (1 - Board.out(Board.span(p, 0.3, 0.5))) * -260).toFixed(1)}px,${(-6 - d * 30).toFixed(1)}px) rotate(${(-28 + d * 8).toFixed(1)}deg)`;
    },
  });
})();
