/*
 * Board 8, Threshold, "The link is the save file": a manila folder on the ground with the link typed on its tab label,
 * and a print of the calculator it opens tucked inside. City, District and Place change the link (Threshold's own
 * format and districts, from threshold-link.ts); the label is typed again from the left. Copy link copies it; Open this
 * scenario opens Threshold on those choices. Scroll lays the folder and types the label (backwards too).
 */
"use strict";
(() => {
  const ORIGIN = "https://threshold-beta.vercel.app";
  const CITIES = {
    london: ["London", [["city-of-london", "City of London"], ["camden", "Camden"], ["hackney", "Hackney"], ["islington", "Islington"], ["kensington-chelsea", "Kensington & Chelsea"], ["lambeth", "Lambeth"], ["southwark", "Southwark"], ["tower-hamlets", "Tower Hamlets"], ["wandsworth", "Wandsworth"], ["westminster", "Westminster"], ["brent", "Brent"], ["ealing", "Ealing"], ["greenwich", "Greenwich"], ["hammersmith-fulham", "Hammersmith & Fulham"], ["hounslow", "Hounslow"], ["lewisham", "Lewisham"], ["newham", "Newham"], ["barnet", "Barnet"], ["bromley", "Bromley"], ["croydon", "Croydon"], ["haringey", "Haringey"], ["merton", "Merton"], ["richmond-thames", "Richmond upon Thames"], ["waltham-forest", "Waltham Forest"], ["barking-dagenham", "Barking & Dagenham"], ["bexley", "Bexley"], ["enfield", "Enfield"], ["kingston-thames", "Kingston upon Thames"], ["redbridge", "Redbridge"], ["sutton", "Sutton"], ["harrow", "Harrow"], ["hillingdon", "Hillingdon"], ["havering", "Havering"]]],
    basel: ["Basel", [["altstadt", "Altstadt & Vorstädte"], ["gundeldingen", "Gundeldingen & St. Alban"], ["bachletten", "Bachletten & Gotthelf"], ["iselin", "Iselin & St. Johann"], ["bruderholz", "Bruderholz"], ["kleinbasel-nord", "Kleinbasel Nord"], ["kleinbasel-sued", "Kleinbasel Süd"]]],
    zurich: ["Zurich", Array.from({ length: 12 }, (_, i) => [`kreis-${i + 1}`, `Kreis ${i + 1}`])],
  };
  const choice = { city: "london", district: "hackney", place: "room" };
  let el, label, folder, sel, open, lastP = -1;
  const link = () => `${ORIGIN}/${choice.city}?${new URLSearchParams({ district: choice.district, type: choice.place })}`;
  const esc = (s) => s.replace(/&/g, "&amp;");
  function write(type) {
    const shown = link().replace(/^https:\/\//, ""), q = shown.indexOf("?"), a = shown.indexOf("&"), slash = shown.indexOf("/") + 1;
    label.innerHTML = `${esc(shown.slice(0, slash))}<br><b>${shown.slice(slash, q)}</b>?district=<b>${esc(shown.slice(q + 10, a))}</b>&amp;type=<b>${shown.slice(a + 6)}</b>`;
    open.href = link(); folder.setAttribute("aria-label", "The link: " + shown);
    if (type && !Board.env.reduced) label.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 640, easing: "steps(28,end)" });
  }
  function districts() { sel.innerHTML = CITIES[choice.city][1].map(([id, n]) => `<option value="${id}"${id === choice.district ? " selected" : ""}>${n}</option>`).join(""); }
  Board.section("threshold-built", {
    init() {
      el = document.getElementById("t-save");
      el.innerHTML = `<div class="sv">
        <div class="sv__ctl" role="group" aria-label="City"><span class="label" aria-hidden="true">City</span>${Object.entries(CITIES).map(([c, [n]]) => `<button class="seg" type="button" data-c="${c}" aria-pressed="${c === choice.city}">${n}</button>`).join("")}</div>
        <div class="sv__ctl"><label class="label" for="sv-d">District</label><select class="sv__sel" id="sv-d"></select></div>
        <div class="sv__ctl" role="group" aria-label="Place"><span class="label" aria-hidden="true">Place</span>${TH.types.map((t) => `<button class="seg" type="button" data-p="${t}" aria-pressed="${t === choice.place}">${TH.typeName[t]}</button>`).join("")}</div>
        <div class="sv__desk"><div class="sv__folder" role="img"><div class="sv__back"><span class="sv__tab"></span></div>
          <div class="sv__print"><img src="img/calculator.webp" alt="" width="2296" height="1748"></div><div class="sv__front"><span class="sv__crease"></span></div><span class="sv__label"><span></span></span></div></div>
        <p class="sv__acts"><button class="chip" type="button" id="sv-copy">Copy link</button><a class="pen" id="sv-open" href="#">Open this scenario ↗</a></p>
        <figcaption class="cap sv__cap">Change a choice and the link changes with it. Copy it, or open the scenario straight in Threshold.</figcaption></div>`;
      label = el.querySelector(".sv__label span"); folder = el.querySelector(".sv__folder"); sel = el.querySelector("select"); open = el.querySelector("#sv-open");
      districts(); write(false);
      el.querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => {
        choice.city = b.dataset.c; choice.district = CITIES[choice.city][1][0][0];
        el.querySelectorAll("[data-c]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); districts(); write(true);
      }));
      el.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => {
        choice.place = b.dataset.p; el.querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); write(true);
      }));
      sel.addEventListener("change", () => { choice.district = sel.value; write(true); });
      el.querySelector("#sv-copy").addEventListener("click", (e) => navigator.clipboard?.writeText(link()).then(() => { e.target.textContent = "Copied"; setTimeout(() => (e.target.textContent = "Copy link"), 1600); }, () => {}));
    },
    frame(top) {
      const p = Board.arrive(top, 1);
      if (p === lastP) return; lastP = p;
      const a = Board.out(Board.span(p, 0, 0.5));
      folder.style.transform = `translate(${((1 - a) * 50).toFixed(1)}px,${((1 - a) * 90).toFixed(1)}px) rotate(${(-1.2 + (1 - a) * 6).toFixed(2)}deg)`;
      label.style.clipPath = `inset(0 ${((1 - Board.span(p, 0.5, 0.9)) * 100).toFixed(1)}% 0 0)`;
    },
  });
})();
