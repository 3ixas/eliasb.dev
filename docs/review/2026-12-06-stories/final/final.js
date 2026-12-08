/* PROTOTYPE · stories, final round (2026-12-06). One script for the five pages, loaded after Take D's take.js and
   shared-stories/stories.js. It holds: each page's own turn-to-back object (not take.js's [data-under], so the homepage's
   seven are neither counted nor changed); the small finds in the words; the sentences that set the opening picture
   ("Back to {chapter}"); Optegra's returned pass; and the three working openings: Threshold's calculator on the product's
   own calculation, Argus Risk's stream and Flowtime's dial. Copied from o1/ and o2/ where it says so; nothing is imported
   from them. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { reduced, fine, tween, clamp, ease, inView } = window.EB;
  const { say } = window.ST;
  const smooth = (v) => v * v * (3 - 2 * v);
  const NS = "http://www.w3.org/2000/svg";
  const page = document.body.dataset.story;
  const gbp = (v) => `${v < 0 ? "−" : ""}£${Math.abs(Math.round(v)).toLocaleString("en-GB")}`;

  // A pressable phrase (o2): a span with the button role wraps with the sentence, unlike a <button>, and keeps the
  // button's name, focus, Enter and Space.
  function pressable(cls = "") {
    const b = document.createElement("span");
    b.setAttribute("role", "button");
    b.tabIndex = 0;
    if (cls) b.className = cls;
    b.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); b.click(); }
    });
    return b;
  }
  // The first occurrence of `phrase` in `box`'s text, as its own span.
  function phraseSpan(box, phrase) {
    if (!box) return null;
    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
      const i = n.textContent.indexOf(phrase);
      if (i < 0) continue;
      const rest = n.splitText(i);
      rest.splitText(phrase.length);
      const span = document.createElement("span");
      span.textContent = rest.textContent;
      rest.replaceWith(span);
      return span;
    }
    return null;
  }
  // Hold (stories.js's holdable, for a span): pressing fills over --hold; let go early and it springs back; held through,
  // it stays. Keys toggle at once.
  function holdable(b, ms, onSet) {
    let timer = 0, was = false;
    b.style.setProperty("--hold", `${ms}ms`);
    const set = (on) => { b.setAttribute("aria-pressed", String(on)); onSet?.(on); };
    const stop = () => { clearTimeout(timer); b.classList.remove("is-holding"); };
    b.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      was = b.getAttribute("aria-pressed") === "true";
      if (was) return;
      b.classList.add("is-holding");
      timer = setTimeout(() => { stop(); set(true); }, ms);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => b.addEventListener(ev, stop));
    b.addEventListener("contextmenu", (e) => e.preventDefault());
    b.addEventListener("click", (e) => {
      if (e.detail === 0) set(b.getAttribute("aria-pressed") !== "true");
      else if (was) { set(false); was = false; }
    });
    set(false);
  }
  // A find: the phrase becomes the control, with its small drawing after the words.
  function find(span, kind, glyph, cls = "") {
    if (!span) return null;
    const b = pressable(`sf ff ff--${kind} ${cls}`.trim());
    b.dataset.ff = kind;
    b.innerHTML = `${span.innerHTML}${glyph}`;
    span.replaceWith(b);
    return b;
  }

  // ======================= Own objects: one per page, turned like Take D's, counted nowhere. =======================
  // Drawn in Take D's gold (take.js inserts #obj-gold), each with a near-black edge (take.css .handle__obj).
  const OWN = {
    bag: '<path d="M10.5 17h27l2.6 25.2a2.2 2.2 0 0 1-2.2 2.4H10.1a2.2 2.2 0 0 1-2.2-2.4z" fill="url(#obj-gold)" stroke="#3a2a08"/><path d="M13.6 20.5h20.8l2 20.6H11.6z" fill="#1a1a1f"/><path class="o-strap" d="M18 17v-3.6a6 6 0 0 1 12 0V17" fill="none" stroke="#3a2a08" stroke-width="2.6" stroke-linecap="round"/><circle cx="18" cy="23.5" r="1.7" fill="#f2d685"/><circle cx="30" cy="23.5" r="1.7" fill="#f2d685"/><path d="M18 23.5c0 5 12 5 12 0" fill="none" stroke="#f2d685" stroke-width="1.6" stroke-linecap="round"/>',
    chart: '<rect x="9" y="3" width="30" height="42" rx="3" fill="url(#obj-gold)" stroke="#3a2a08"/><rect x="12.5" y="6.5" width="23" height="35" rx="1.5" fill="#f2fbfc"/><g class="o-rows" fill="#03272b"><path d="M19.5 10.5h9v2.4h-6.2v1.7h5.2v2.3h-5.2v1.8h6.2v2.4h-9z"/><rect x="16" y="24.5" width="6.5" height="3.6" rx=".8"/><rect x="25.5" y="24.5" width="6.5" height="3.6" rx=".8"/><rect x="15" y="31" width="4" height="2.4" rx=".6"/><rect x="22" y="31" width="4" height="2.4" rx=".6"/><rect x="29" y="31" width="4" height="2.4" rx=".6"/><rect x="16" y="36.3" width="16" height="1.6" rx=".6" fill="#0f7f8a"/></g>',
    box: '<path class="o-lid" d="M7 17l17-8 17 8-17 8z" fill="#f2d685" stroke="#3a2a08" stroke-linejoin="round"/><path d="M7 17v19l17 8V25z" fill="url(#obj-gold)" stroke="#3a2a08" stroke-linejoin="round"/><path d="M41 17v19l-17 8V25z" fill="#c9a24b" stroke="#3a2a08" stroke-linejoin="round"/><path d="M15.5 21v6l3 1.4v-6z" fill="#c58f5e" stroke="#3a2a08" stroke-width=".8" stroke-linejoin="round"/><path d="M29 35.5l7-3.3" stroke="#3a2a08" stroke-width="1.4" stroke-linecap="round"/>',
    tag: '<path d="M8 10.5a2.5 2.5 0 0 1 2.5-2.5h16.2l13.8 13.8a2.5 2.5 0 0 1 0 3.5L26.3 39.5a2.5 2.5 0 0 1-3.5 0L8 24.7z" fill="url(#obj-gold)" stroke="#3a2a08" stroke-linejoin="round"/><path d="M12 12h13.4l11.6 11.6L25 35.6 12 22.7z" fill="#eaf1ff"/><circle cx="17" cy="17" r="3" fill="#4f86f7" stroke="#3a2a08"/><path d="M20 26l5-5M23 29l5-5" stroke="#0b1b46" stroke-width="2" stroke-linecap="round"/>',
    cup: '<path class="o-steam" d="M18 4.5c-2 2.2 2 3.6 0 6M25 3c-2 2.4 2 4 0 6.8" fill="none" stroke="#ece4d8" stroke-width="1.8" stroke-linecap="round"/><path d="M8.5 15h27l-2.6 23.5a4 4 0 0 1-4 3.5H15.1a4 4 0 0 1-4-3.5z" fill="url(#obj-gold)" stroke="#3a2a08" stroke-linejoin="round"/><path d="M35 19.5h3a5.5 5.5 0 0 1 0 11h-4.1" fill="none" stroke="#3a2a08" stroke-width="5.2"/><path d="M35 19.5h3a5.5 5.5 0 0 1 0 11h-4.1" fill="none" stroke="url(#obj-gold)" stroke-width="2.8"/><ellipse cx="22" cy="15.5" rx="12.5" ry="2.6" fill="#4a382c" stroke="#3a2a08"/><path d="M14.5 21.5l1.6 15" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>',
  };
  const OPEN = { shop: 1000, months: 950, box: 1150, sum: 1000, ratios: 1100 };
  const owns = [];
  $$("[data-own]").forEach((pic) => {
    const kind = pic.dataset.own, btn = $(":scope > .own", pic), back = $(":scope > .under", pic);
    if (!btn || !back) return;
    btn.insertAdjacentHTML("afterbegin", `<span class="handle__obj"><svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${OWN[btn.dataset.ownObj]}</svg></span>`);
    const front = [...pic.children].filter((el) => el !== btn && el !== back);
    back.inert = true;
    let rv = 0, stop = () => {};
    const set = (v) => { rv = v; pic.style.setProperty("--rv", v.toFixed(3)); pic.classList.toggle("is-open", v > 0); };
    const go = (to, ms, curve, done) => { stop(); const from = rv; stop = tween(Math.max(1, ms * Math.abs(to - from)), (t) => set(from + (to - from) * curve(t)), done); };
    const isOpen = () => btn.getAttribute("aria-expanded") === "true";
    const nameEl = $(".sr-only", btn), lookName = nameEl.textContent, backName = btn.dataset.back;
    const open = (on) => {
      if (on === isOpen()) return;
      btn.setAttribute("aria-expanded", String(on));
      nameEl.textContent = on ? backName : lookName;
      front.forEach((el) => { el.inert = on; });
      back.inert = !on;
      pic.classList.remove("is-shown");
      pic.dispatchEvent(new CustomEvent("own", { detail: on }));
      if (on) {
        const r = pic.getBoundingClientRect(), b = btn.getBoundingClientRect();
        pic.style.setProperty("--hx", `${(b.left + b.width / 2 - r.left).toFixed(0)}px`);
        pic.style.setProperty("--hy", `${(b.top + b.height / 2 - r.top).toFixed(0)}px`);
        pic.style.setProperty("--ph", `${r.height.toFixed(0)}px`);
        go(1, OPEN[kind], smooth, () => pic.classList.add("is-shown"));
      } else go(0, OPEN[kind] * 0.5, ease);
    };
    owns.push({ pic, btn, open, isOpen });
    btn.addEventListener("click", () => open(!isOpen()));
    back.addEventListener("click", () => { if (isOpen()) { open(false); btn.focus({ preventScroll: true }); } });
    if (fine && !reduced) {
      btn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !isOpen()) go(0.07, 2600, ease); });
      btn.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !isOpen()) go(0, 2600, ease); });
    }
    // An opening picture has no assembly to say it is whole; the object stirs once when it first comes into view.
    if (!pic.closest("[data-asm]")) inView(pic, () => setTimeout(() => pic.classList.add("is-hinted"), 900), { threshold: 0.5 });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    owns.forEach(({ pic, btn, open, isOpen }) => {
      if (!isOpen()) return;
      const inside = pic.contains(document.activeElement);
      open(false);
      if (inside) btn.focus({ preventScroll: true });
    });
  });
  const ownOf = (pic) => owns.find((o) => o.pic === pic);

  // ======================= Refer-backs (case studies): a sentence sets the picture at the top. =======================
  // o2's: the picture is shown in the state the words describe, with a pill under it back to the chapter.
  const pic = $("#picture");
  const field = pic && $(".fo-field", pic);
  const ret = pic && $(".fo-return", pic);
  let backTo = null;
  const ICON = '<svg viewBox="0 0 14 10" aria-hidden="true" focusable="false"><rect x=".8" y=".8" width="12.4" height="8.4" rx="1.6"/><path d="M.8 3.4h12.4"/></svg>';
  let refDesc = null;
  function refButton(el) {
    if (!refDesc) {
      refDesc = document.createElement("span");
      refDesc.id = "fo-ref-desc"; refDesc.className = "sr-only"; refDesc.textContent = "Shows it in the picture at the top";
      document.body.append(refDesc);
    }
    const b = pressable();
    b.setAttribute("aria-describedby", refDesc.id);
    if (el.tagName === "STRONG") { b.className = "fo-ref"; b.innerHTML = el.innerHTML + ICON; el.replaceChildren(b); return b; }
    b.className = `fo-ref ${el.className || ""}`.trim();
    if (el.dataset.ans) b.dataset.ans = el.dataset.ans;
    b.innerHTML = el.innerHTML + ICON;
    el.replaceWith(b);
    return b;
  }
  function show(btn) {
    const sec = btn.closest("section");
    backTo = btn;
    ret.textContent = `Back to ${$(".sec-h__t", sec)?.textContent || "the story"}`;
    ret.href = `#${sec.id}`;
    ret.hidden = false;
    const r = field.getBoundingClientRect();
    const top = scrollY + r.top - Math.max(84, (innerHeight - r.height - 60) / 2);
    scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" });
    ret.focus({ preventScroll: true });
    // A turned picture turns back first, so what the sentence sets is what shows.
    const own = ownOf(field);
    if (own?.isOpen()) own.open(false);
  }
  ret?.addEventListener("click", (e) => {
    e.preventDefault();
    if (!backTo) return;
    const r = backTo.getBoundingClientRect();
    scrollTo({ top: Math.max(0, scrollY + r.top - innerHeight * 0.4), behavior: reduced ? "auto" : "smooth" });
    backTo.focus({ preventScroll: true });
    ret.hidden = true;
  });
  const ring = (el) => { if (!el) return; el.classList.add("fo-lit"); clearTimeout(el._lit); el._lit = setTimeout(() => el.classList.remove("fo-lit"), 3200); };
  const later = (fn) => setTimeout(fn, reduced ? 0 : 620);
  // The picture arrives after the words (Take D's load assembly, html.dl).
  if (pic && document.documentElement.classList.contains("dl")) { pic.classList.add("is-arriving"); setTimeout(() => pic.classList.remove("is-arriving"), 1800); }

  // ======================= Joveen =======================
  if (page === "joveen") {
    // The filmstrip: ten frames of the same page, each painted as far as that tenth of the old load had got.
    $$(".fj-film__row").forEach((row) => {
      const whole = Number(row.dataset.whole), box = $(".fj-frames", row);
      row.style.setProperty("--w", whole);
      for (let k = 0; k < 10; k++) {
        const f = document.createElement("i");
        f.style.setProperty("--k", k);
        if (k >= whole) f.className = "is-saved";
        else f.innerHTML = '<img src="../../../../public/work/joveen/home-desktop.webp" alt="" width="1600" height="800" loading="lazy" decoding="async">';
        box.append(f);
      }
    });
    // Mobile retention: a phone for every ten, the three more in cobalt.
    $$(".fj-phones[data-n]").forEach((box) => {
      const n = Number(box.dataset.n), was = Number(box.dataset.was || n);
      for (let k = 0; k < n; k++) { const i = document.createElement("i"); i.style.setProperty("--i", k); if (k >= was) i.className = "is-new"; box.append(i); }
    });
    // A find (press): the thousand code items, a square each, reviewed a row at a time. The site holds no split by
    // language and no count behind the 97%, so the scene the grid had is folded into the words.
    const took = $("#what-i-took p");
    const items = find(phraseSpan(took, "1,000 code items"), "items",
      '<span class="sf__g ff__items" aria-hidden="true"><i class="ff__items-all"></i><i class="ff__items-lit"></i></span>');
    if (items) {
      items.setAttribute("aria-pressed", "false");
      items.addEventListener("click", () => items.setAttribute("aria-pressed", String(items.getAttribute("aria-pressed") !== "true")));
    }
  }

  // ======================= Optegra =======================
  if (page === "optegra") {
    // The pass, returned: its print out of colour, its back in Optegra's band with Sep 2021 to Aug 2024, a hole a month
    // (stories.js does this for Joveen; the same, with Optegra's numbers).
    $$(".pass-stage--opt").forEach((stage) => {
      new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
        const copy = n.nodeType === 1 && (n.matches(".p3print") ? n : n.querySelector?.(".p3print"));
        if (copy) copy.dataset.state = "returned";
      }))).observe(stage, { childList: true });
      const pk = $(".pass-3d__back .pk", stage);
      if (!pk) return;
      const fix = () => {
        const svg = $(".pk__art", pk);
        if (!svg || svg.dataset.st) return;
        svg.dataset.st = "1";
        svg.querySelector('rect[width="145"][height="23.5"]')?.setAttribute("fill", "#006765");
        const a = svg.querySelector('rect[x="11.5"][y="50"]'), b = svg.querySelector('rect[x="11.5"][y="78"]');
        if (!a || !b) return;
        while (a.nextSibling && a.nextSibling !== b) a.nextSibling.remove();
        const first = 8, n = 36, f = (v) => +v.toFixed(2), pitch = 122 / n, r = Math.min(2.1, pitch * 0.3);
        let strip = "";
        for (let i = 0; i < n; i++) {
          const cx = f(11.5 + pitch * (i + 0.5)), x = f(11.5 + pitch * i);
          if (i) strip += (first + i) % 12 === 0 ? `<path d="M${x} 47.6V64.9" stroke="#5f5c55" stroke-width=".6"/>` : `<path d="M${x} 50.4V62.1" stroke="#b5b2a9" stroke-width=".35"/>`;
          strip += `<circle cx="${cx}" cy="56.25" r="${f(r)}" fill="url(#pk-hole)"/>`;
          if (i === n - 1) strip += `<circle cx="${cx}" cy="56.25" r="${f(r + 1.15)}" fill="none" stroke="#2443d6" stroke-width=".8"/>`;
        }
        a.insertAdjacentHTML("afterend", strip);
      };
      fix();
      new MutationObserver(fix).observe(pk, { childList: true });
    });
    // The back of the homepage: thirty-six months, a mark a month, the year turning between December and January.
    const strip = $(".fo-months__strip");
    if (strip) for (let m = 0; m < 36; m++) {
      const i = document.createElement("i");
      i.style.setProperty("--m", m);
      if ((8 + m) % 12 === 0) i.className = "is-jan";
      strip.append(i);
    }
    // Consultation conversion: a booking for every five.
    $$(".fo-cards[data-n]").forEach((box) => {
      const n = Number(box.dataset.n), was = Number(box.dataset.was || n);
      for (let k = 0; k < n; k++) { const i = document.createElement("i"); i.style.setProperty("--i", k); if (k >= was) i.className = "is-new"; box.append(i); }
    });
    // Finds. Press: the split test's two pages, and which one is lit, swap.
    const ab = find($('[data-ff="ab"]'), "ab", '<svg class="sf__g ff__ab" viewBox="0 0 22 16" aria-hidden="true" focusable="false"><rect class="ff__a" x="1" y="2" width="9" height="12" rx="1.6"/><rect class="ff__b" x="12" y="2" width="9" height="12" rx="1.6"/></svg>');
    if (ab) { ab.setAttribute("aria-pressed", "false"); ab.addEventListener("click", () => ab.setAttribute("aria-pressed", String(ab.getAttribute("aria-pressed") !== "true"))); }
    // Drag: tear the ticket's stub off along its perforation (a switch: on is torn off). Keys toggle it.
    const tk = find($('[data-ff="ticket"]'), "ticket", '<span class="ff__ticket" aria-hidden="true"><i class="ff__ticket-body"></i><i class="ff__ticket-stub"></i></span>');
    if (tk) {
      tk.setAttribute("role", "switch");
      tk.setAttribute("aria-checked", "false");
      const stub = $(".ff__ticket", tk);
      const setT = (v) => tk.style.setProperty("--tear", clamp(v).toFixed(3));
      const done = (on) => { tk.setAttribute("aria-checked", String(on)); setT(on ? 1 : 0); };
      let x0 = null, moved = false;
      stub.addEventListener("pointerdown", (e) => { x0 = e.clientX; moved = false; stub.setPointerCapture?.(e.pointerId); tk.classList.add("is-dragging"); });
      stub.addEventListener("pointermove", (e) => { if (x0 === null) return; const d = (e.clientX - x0) / 26; if (Math.abs(d) > 0.08) moved = true; const on = tk.getAttribute("aria-checked") === "true"; setT(on ? 1 + Math.min(0, d) : d); });
      const end = () => { if (x0 === null) return; x0 = null; tk.classList.remove("is-dragging"); if (moved) { const v = parseFloat(tk.style.getPropertyValue("--tear")) || 0; done(v > 0.55); } };
      stub.addEventListener("pointerup", end); stub.addEventListener("pointercancel", end);
      tk.addEventListener("click", (e) => { if (moved) { moved = false; e.preventDefault(); return; } done(tk.getAttribute("aria-checked") !== "true"); });
    }
    // Hold: the code types itself in, a mark at a time.
    const code = find($('[data-ff="code"]'), "code", '<svg class="sf__g ff__code" viewBox="0 0 30 16" aria-hidden="true" focusable="false"><path class="ff__br" d="M6 3 1.8 8 6 13M24 3l4.2 5L24 13"/><rect class="ff__c" style="--c:0" x="8.5" y="6.8" width="3.4" height="2.4" rx="1"/><rect class="ff__c" style="--c:1" x="13.3" y="6.8" width="3.4" height="2.4" rx="1"/><rect class="ff__c" style="--c:2" x="18.1" y="6.8" width="3.4" height="2.4" rx="1"/></svg>', "sf--hold");
    if (code) holdable(code, 800);
  }

  // ======================= Threshold: the calculator, on the product's own calculation. =======================
  if (page === "threshold" && pic) {
    // Ported from the Threshold repository (read-only, HEAD 82547f5), April 2026 snapshot:
    //   src/data/london.ts 33–42 (defaults), 46–53 (TfL annual costs), 56–309 (the 33 districts: id, name, TfL zone,
    //   council tax Band D, rent by type); src/lib/calculate.ts 18–35 (calculateUpfront), 37–100 (calculateMonthly);
    //   src/lib/affordability.ts 25–40 (calculateAffordability). Lifestyle costs are zero and nothing is overridden, as
    //   the product starts; the deposit rule is London's five weeks.
    const D = { utilities: 154, broadband: 32, food: 300, contents: 15, moving: 1000, furniture: 2500, tv: 15 };
    const TFL = { 1: 1788, 2: 1788, 3: 2100, 4: 2568, 5: 3056, 6: 3264 };
    const TYPES = ["room", "studio", "1bed", "2bed", "3bed"];
    const DISTRICTS = [["city-of-london","City of London",1,1419,1100,1850,2350,3100,3500],["camden","Camden",1,2106,875,1285,1800,2500,3250],["hackney","Hackney",2,1967,925,1280,2000,2350,3055],["islington","Islington",1,2012,967,1400,1975,2500,3100],["kensington-chelsea","Kensington & Chelsea",1,1569,1123,1579,2600,3510,5954],["lambeth","Lambeth",1,1954,721,1350,1800,2250,2867],["southwark","Southwark",1,1878,826,1550,1800,2250,2750],["tower-hamlets","Tower Hamlets",1,1755,855,1723,1850,2250,2750],["wandsworth","Wandsworth",2,990,1029,1450,1900,2320,2994],["westminster","Westminster",1,1017,1006,1647,2492,3354,4471],["brent","Brent",2,2133,726,1213,1650,2000,2500],["ealing","Ealing",2,2041,793,1300,1550,1900,2450],["greenwich","Greenwich",2,2012,700,1215,1555,1900,2162],["hammersmith-fulham","Hammersmith & Fulham",2,1451,871,1350,1800,2230,3300],["hounslow","Hounslow",2,2086,826,1195,1500,1800,2300],["lewisham","Lewisham",2,2135,893,1150,1450,1750,2200],["newham","Newham",2,1856,726,1475,1654,1967,2250],["barnet","Barnet",3,2036,825,1150,1475,1775,2400],["bromley","Bromley",3,2042,751,1000,1300,1650,1990],["croydon","Croydon",3,2480,676,1050,1250,1575,2000],["haringey","Haringey",3,2208,721,1100,1600,1925,2400],["merton","Merton",3,2088,801,1200,1500,1750,2400],["richmond-thames","Richmond upon Thames",3,2372,850,1085,1475,2000,2600],["waltham-forest","Waltham Forest",3,2278,716,1175,1400,1700,2135],["barking-dagenham","Barking & Dagenham",4,2098,726,1100,1350,1700,2000],["bexley","Bexley",4,2258,776,975,1290,1600,1950],["enfield","Enfield",4,2164,776,1148,1350,1675,2070],["kingston-thames","Kingston upon Thames",4,2488,750,1300,1380,1700,2250],["redbridge","Redbridge",4,2190,776,1100,1400,1700,2100],["sutton","Sutton",4,2270,776,956,1250,1575,2000],["harrow","Harrow",5,2396,836,1000,1400,1745,2236],["hillingdon","Hillingdon",5,1952,675,1020,1300,1628,1840],["havering","Havering",6,2314,801,1000,1250,1550,1900]];
    const r2 = (v) => Math.round(v * 100) / 100;
    const district = (id) => DISTRICTS.find((d) => d[0] === id);
    const rentOf = (d, type) => d[4 + TYPES.indexOf(type)];
    function calculateUpfront(d, type) {
      const rent = rentOf(d, type);
      const securityDeposit = r2((rent * 12 / 52) * 5);
      return { securityDeposit, firstMonthRent: rent, movingCosts: D.moving, furnitureBudget: D.furniture, total: r2(securityDeposit + rent + D.moving + D.furniture) };
    }
    function calculateMonthly(d, type, occupants) {
      const rent = rentOf(d, type);
      const monthlyBandD = d[3] / 12;
      const councilTax = (occupants === 1 ? monthlyBandD * 0.75 : monthlyBandD) / occupants;
      const transport = (TFL[d[2]] ?? 172 * 12) / 12;
      const total = r2(rent / occupants + transport + D.utilities / occupants + D.broadband / occupants + councilTax + 0 + 0 + D.tv + D.food + D.contents + 0);
      return { rent: rent / occupants, councilTax, transport, total };
    }
    function calculateAffordability(takeHome, savings, monthlyTotal, upfrontTotal) {
      const surplus = r2(takeHome - monthlyTotal);
      if (surplus <= 0) return { status: "INCOME_INSUFFICIENT", surplus, months: null, shortfall: r2(upfrontTotal - savings) };
      if (savings >= upfrontTotal) return { status: "CAN_AFFORD_NOW", surplus, months: 0, shortfall: 0 };
      const shortfall = r2(upfrontTotal - savings);
      return { status: "NOT_YET", surplus, months: Math.ceil(shortfall / surplus), shortfall };
    }
    window.FO_THRESHOLD = { calculateUpfront, calculateMonthly, calculateAffordability, district };

    const calc = $("#calc"), out = $(".fo-out", field);
    const pay = $("#pay"), saved = $("#saved"), ranges = $$(".fo-range", calc);
    const distSel = $("#district"), typeSel = $("#type"), peopleSel = $("#people");
    distSel.innerHTML = DISTRICTS.map(([id, name]) => `<option value="${id}"${id === "hackney" ? " selected" : ""}>${name.replace(/&/g, "&amp;")}</option>`).join("");
    const o = (k) => $(`[data-out="${k}"]`, field);
    const glass = $(".fo-jar__glass", field), fill = $(".fo-jar__fill", field);
    const WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
    const num = (el) => Math.min(99999, Number(String(el.value).replace(/[^\d]/g, "")) || 0);
    let last = null, sayT = 0, blocks = 0, now = null;
    function render(from) {
      const d = district(distSel.value), type = typeSel.value, occ = Number(peopleSel.value);
      const a = num(pay), s = num(saved);
      const up = calculateUpfront(d, type), mo = calculateMonthly(d, type, occ), r = calculateAffordability(a, s, mo.total, up.total);
      now = { d, type, occ, up, mo, r };
      if (from !== "pay") pay.value = a; if (from !== "saved") saved.value = s;
      ranges.forEach((rg) => { if (rg.dataset.for !== from) rg.value = rg.dataset.for === "pay" ? a : s; });
      o("upfront").textContent = gbp(up.total);
      o("monthly").textContent = gbp(mo.total);
      const words = r.status === "INCOME_INSUFFICIENT" ? ["Your income doesn’t cover the monthly costs", ""] : r.status === "CAN_AFFORD_NOW" ? ["Move now", ""] : [r.months <= 12 ? `${WORDS[r.months]} month${r.months > 1 ? "s" : ""}` : `${r.months} months`, "until you can move in"];
      o("big").textContent = words[0];
      o("small").textContent = words[1];
      o("small").hidden = !words[1];
      o("big").parentElement.classList.toggle("is-long", r.status === "INCOME_INSUFFICIENT");
      // As the product's AffordabilityPanel.tsx shows it: the upfront gap only while saving (NOT_YET), and a negative
      // surplus as a shortfall.
      const still = Math.max(0, r.shortfall), short = r.status === "INCOME_INSUFFICIENT";
      o("still").innerHTML = `<b>${gbp(still)}</b> still needed upfront`;
      o("still").hidden = r.status !== "NOT_YET";
      o("surplus").innerHTML = short ? `<b>${gbp(-r.surplus)}</b> monthly shortfall` : `<b>${gbp(r.surplus)}</b> monthly surplus`;
      out.classList.toggle("is-short", r.status === "INCOME_INSUFFICIENT");
      // The jar (o2's, from the homepage picture): to one scale, the upfront line, what is saved, then a block for each
      // month's surplus.
      const months = r.status === "NOT_YET" ? r.months : 0;
      const top = Math.max(up.total, s + months * Math.max(0, r.surplus)) * 1.06;
      glass.style.setProperty("--line", `${((up.total / top) * 100).toFixed(2)}%`);
      const hs = [Math.min(s, top) / top, ...Array(Math.min(months, 48)).fill(Math.max(0, r.surplus) / top)];
      if (months > 48) hs[hs.length - 1] = ((months - 47) * r.surplus) / top;
      const kids = [...fill.children];
      hs.forEach((h, k) => {
        let i = kids[k];
        if (!i) { i = document.createElement("i"); fill.append(i); if (!reduced) { i.classList.add("is-in"); i.style.setProperty("--k", k - blocks); } }
        i.className = `${k === 0 ? "is-saved" : ""}${hs.length > 14 && k ? " is-thin" : ""}${i.classList.contains("is-in") ? " is-in" : ""}`;
        i.style.setProperty("--h", `calc(${(h * 100).toFixed(3)}% - ${k ? 2 : 0}px)`);
      });
      kids.slice(hs.length).forEach((i) => i.remove());
      blocks = hs.length;
      // Inside the box: this move's upfront costs, the deposit as its five weeks.
      const key = (k) => $(`[data-key="${k}"]`, field);
      key("dep").textContent = gbp(up.securityDeposit); key("rent").textContent = gbp(up.firstMonthRent);
      key("move").textContent = gbp(up.movingCosts); key("furn").textContent = gbp(up.furnitureBudget);
      const most = Math.max(up.securityDeposit, up.firstMonthRent, up.movingCosts, up.furnitureBudget);
      $(".fo-keys", field).style.setProperty("--most", most);
      [["rent", up.firstMonthRent], ["move", up.movingCosts], ["furn", up.furnitureBudget]].forEach(([k, v]) => $(`[data-bar="${k}"]`, field).style.setProperty("--v", v));
      $(".fo-keys__weeks", field).style.setProperty("--v", up.securityDeposit);
      $(".fo-keys", field).setAttribute("aria-label", `Before you get the keys, for a ${typeSel.selectedOptions[0].text.toLowerCase()} in ${d[1]}: security deposit ${gbp(up.securityDeposit)}, five weeks’ deposit; first month’s rent ${gbp(up.firstMonthRent)}; moving costs ${gbp(up.movingCosts)}; furniture and setup ${gbp(up.furnitureBudget)}. Total upfront ${gbp(up.total)}.`);
      // Said once the answer settles, not at every step of a slider.
      const line = `${words[0]}${words[1] ? ` ${words[1]}` : ""}. ${r.status === "NOT_YET" ? `${gbp(still)} still needed upfront, ` : ""}${short ? `${gbp(-r.surplus)} monthly shortfall` : `${gbp(r.surplus)} monthly surplus`}.`;
      if (line !== last && last !== null) { clearTimeout(sayT); sayT = setTimeout(() => say(line), 700); }
      last = line;
    }
    pay.addEventListener("input", () => render("pay"));
    saved.addEventListener("input", () => render("saved"));
    [pay, saved].forEach((el) => el.addEventListener("blur", () => render()));
    ranges.forEach((rg) => rg.addEventListener("input", () => { $(`#${rg.dataset.for}`).value = rg.value; render(rg.dataset.for); }));
    [distSel, typeSel, peopleSel].forEach((sel) => sel.addEventListener("change", () => render()));
    render();
    if (!reduced) [...fill.children].forEach((i, k) => { i.classList.add("is-in"); i.style.setProperty("--k", k + 8); });
    window.FO_THRESHOLD.now = () => now;
    const set = (v) => {
      distSel.value = v.district; typeSel.value = v.type; peopleSel.value = String(v.people);
      pay.value = v.pay; saved.value = v.saved;
      [...fill.children].slice(1).forEach((i) => i.remove()); blocks = 1;
      render();
    };
    window.FO_THRESHOLD.set = set;

    // The answer's three parts set the calculator to an answer of that kind (a room in Hackney, with two others, as the
    // site's answer); the first of the decisions shows the totals kept apart, on a 1-bed in the City of London, just you.
    const HACKNEY = { district: "hackney", type: "room", people: 3 };
    const VALUES = [{ ...HACKNEY, pay: 2400, saved: 6000 }, { ...HACKNEY, pay: 2400, saved: 2500 }, { ...HACKNEY, pay: 800, saved: 2500 }];
    $$("#decisions .ans").forEach((span) => {
      const k = Number(span.dataset.ans), b = refButton(span);
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        $$("#decisions .fo-ref.ans").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
        show(b);
        later(() => { set(VALUES[k]); ring($(".fo-answer", field)); });
      });
    });
    const apart = $$("#decisions li strong").find((s) => !s.closest(".answers"));
    if (apart) {
      const b = refButton(apart);
      b.addEventListener("click", () => { show(b); later(() => { set({ district: "city-of-london", type: "1bed", people: 1, pay: num(pay), saved: num(saved) }); ring($(".fo-totals", field)); }); });
    }

    // A find (press, o2's): the deposit, in weeks: five in London, then thirteen for three months in Switzerland.
    const wk = find(phraseSpan($("#where-it-started p:not(.st-lead)"), "five weeks’ deposit in London, or three months’ in Switzerland"), "weeks", `<span class="sf__weeks" aria-hidden="true">${"<i></i>".repeat(13)}</span>`, "sf--weeks");
    if (wk) {
      wk.dataset.find = "weeks";
      wk.setAttribute("aria-pressed", "false");
      wk.addEventListener("click", () => { const on = wk.getAttribute("aria-pressed") !== "true"; wk.setAttribute("aria-pressed", String(on)); if (on) say("Five weeks, then thirteen."); });
    }
  }

  // ======================= Argus Risk: the stream, playable. =======================
  if (page === "argus-risk" && pic) {
    // The site's argus-provenance, in the homepage's picture: its positions, rates, steps, strings and rule (a price older
    // than 5 seconds is stale, as Argus.Domain/Services/RiskCalculator.cs:17 and :76 have it).
    const usdPer = { USD: 1, GBP: 1.27, EUR: 1.08 }, steps = [0.004, -0.006, 0.009, -0.003, 0.005, -0.008];
    const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0, signDisplay: "always" });
    const usd = (v) => fmt.format(Math.round(v)).replace("-", "−");
    const stream = $("[data-arg]", field), from = $("#arg-from"), live = $("[data-arg-live]", stream);
    const rows = $$(".fo-tags li", stream).map((li) => ({ li, sym: li.dataset.sym, age: Number(li.dataset.age), price: Number(li.dataset.price), qty: Number(li.dataset.qty), cost: Number(li.dataset.cost), ccy: li.dataset.ccy, btn: $(".fo-tag__v", li) }));
    const value = (r) => r.qty * (r.price - r.cost) * usdPer[r.ccy];
    let open = null, step = 0, timer = null, onScreen = false;
    const stale = (r) => Math.floor(r.age) > 5;
    function paint() {
      rows.forEach((r) => {
        $("[data-age]", r.li).textContent = stale(r) ? "Stale" : `${r.age} s`;
        r.li.classList.toggle("is-stale", stale(r));
        r.li.style.setProperty("--left", Math.max(0, 1 - r.age / 5).toFixed(2));
        $("[data-v]", r.li).textContent = usd(value(r));
        $("[data-p]", r.li).textContent = r.price.toFixed(2);
        r.btn.setAttribute("aria-label", `${r.sym}, ${usd(value(r))}`);
      });
      if (open) {
        $("[data-from-at]", from).textContent = `${open.sym} at ${open.price.toFixed(2)} ${open.ccy}`;
        const fx = $("[data-from-fx]", from);
        fx.hidden = open.ccy === "USD";
        fx.textContent = `Converted at ${open.ccy}/USD ${usdPer[open.ccy].toFixed(2)}`;
        $("[data-from-age]", from).textContent = `${open.age} s`;
        $("[data-from-stale]", from).hidden = !stale(open);
      }
      // Behind the picture: the sum the open number (or the first) comes from.
      const r = open || rows[0];
      $("[data-sum-sym]", field).textContent = r.sym;
      $("[data-sum-eq]", field).textContent = `${r.qty.toLocaleString("en-GB")} × (${r.price.toFixed(2)} − ${r.cost.toFixed(2)}) × ${usdPer[r.ccy].toFixed(2)} = ${usd(value(r))}`;
      const sfx = $("[data-sum-fx]", field);
      sfx.hidden = r.ccy === "USD";
      sfx.textContent = `Converted at ${r.ccy}/USD ${usdPer[r.ccy].toFixed(2)}`;
      $(".fo-sum", field).setAttribute("aria-label", `${r.sym}: ${r.qty.toLocaleString("en-GB")} × (${r.price.toFixed(2)} − ${r.cost.toFixed(2)}) × ${usdPer[r.ccy].toFixed(2)} = ${usd(value(r))}. Illustrative.`);
    }
    const run = () => {
      clearInterval(timer); timer = null;
      if (!onScreen || reduced) return;
      if (rows.every(stale) && !open) return;
      timer = setInterval(() => { rows.forEach((r) => { if (!stale(r) || r === open) r.age++; }); paint(); if (rows.every(stale) && !open) { clearInterval(timer); timer = null; } }, 1000);
    };
    if (!reduced) new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); }).observe(field);
    function select(r) {
      open = open === r ? null : r;
      rows.forEach((x) => { x.btn.setAttribute("aria-expanded", String(x === open)); x.li.classList.toggle("is-open", x === open); });
      from.hidden = !open;
      paint(); run();
    }
    rows.forEach((r) => r.btn.addEventListener("click", () => select(r)));
    function next() {
      const r = rows.reduce((a, b) => (b.age > a.age ? b : a));
      r.price = +(r.price * (1 + steps[step++ % steps.length])).toFixed(2);
      r.age = 0;
      if (!reduced) { r.li.classList.remove("is-new"); void r.li.offsetWidth; r.li.classList.add("is-new"); }
      paint(); run();
      live.textContent = `${r.sym}: a new price of ${r.price.toFixed(2)}, unrealised P&L ${usd(value(r))}`;
      return r;
    }
    $("[data-arg-new]", stream).addEventListener("click", next);
    paint();

    // Sentences that set the picture: freshness opens the oldest number; an event brings the oldest a new price.
    const lis = $$("#decisions li strong");
    const fresh = lis.find((s) => s.textContent.startsWith("Freshness"));
    if (fresh) {
      const b = refButton(fresh);
      b.addEventListener("click", () => { show(b); later(() => { const r = rows.reduce((a, x) => (x.age > a.age ? x : a)); if (open !== r) select(r); ring(from); }); });
    }
    const ev = lis.find((s) => s.textContent.startsWith("Every change"));
    if (ev) {
      const b = refButton(ev);
      b.addEventListener("click", () => { show(b); later(() => { const r = next(); ring(r.li); }); });
    }
    // Finds. Hold: a minute of history in a second, sixty ticks. Press: a price change reaches the dashboard inside the
    // 500 ms line, a tick each 100 ms.
    const speed = find($('[data-ff="speed"]'), "speed", `<span class="ff__min" aria-hidden="true">${"<i></i>".repeat(60)}</span>`, "sf--hold");
    if (speed) holdable(speed, 1000);
    const lat = find($('[data-ff="latency"]'), "latency", '<span class="ff__lat" aria-hidden="true"><i></i></span>');
    if (lat) {
      let t = 0;
      lat.addEventListener("click", () => { lat.classList.remove("is-run"); void lat.offsetWidth; lat.classList.add("is-run"); clearTimeout(t); t = setTimeout(() => lat.classList.remove("is-run"), reduced ? 0 : 1400); });
    }
  }

  // ======================= Flowtime: the dial and the slider. =======================
  if (page === "flowtime" && pic) {
    // The site's flowtime-break: the break is a fifth of the focus, rounded up to the minute (the product's
    // calculateBreakDuration, 880c56d:src/hooks/useTimer.ts 76–79, with DEFAULT_BREAK_RATIO 5 at src/lib/constants.ts 29);
    // the slider from 5 to 90, starting at 45; a Pomodoro is 25 and 5.
    const MAX = 90, range = $("#flow-range"), dial = $(".fo-dial", field);
    const tick = (svg, a, r0, r1) => {
      const l = document.createElementNS(NS, "line"), s = Math.sin(a), c = -Math.cos(a);
      l.setAttribute("x1", (80 + s * r0).toFixed(2)); l.setAttribute("y1", (80 + c * r0).toFixed(2));
      l.setAttribute("x2", (80 + s * r1).toFixed(2)); l.setAttribute("y2", (80 + c * r1).toFixed(2));
      svg.append(l); return l;
    };
    dial.innerHTML = '<circle class="dial__face" cx="80" cy="80" r="76"/>';
    const marks = Array.from({ length: MAX }, (_, k) => tick(dial, (k + 0.5) * 2 * Math.PI / MAX, k % 5 === 4 ? 52 : 57, 66));
    dial.insertAdjacentHTML("beforeend", '<line class="dial__hand" x1="80" y1="80" x2="80" y2="30"/><circle class="dial__hub" cx="80" cy="80" r="5"/>');
    const rows = {};
    $$("[data-ticks]", field).forEach((box) => { box.innerHTML = "<i></i>".repeat(MAX); rows[box.dataset.ticks] = [...box.children]; });
    const lightRow = (k, n) => rows[k].forEach((i, j) => i.classList.toggle("is-on", j < n));
    lightRow("pom-focus", 25); lightRow("pom-break", 5);
    const breakOf = (focus, ratio = 5) => Math.ceil(focus / ratio);
    const article = (n) => ([8, 11, 18].includes(n) ? "an" : "a");
    // Behind the timer: the same focus at each setting, a third to an eighth.
    const ratios = $(".fo-ratios", field);
    const NAMES = { 3: "a third", 4: "a quarter", 5: "a fifth", 6: "a sixth", 7: "a seventh", 8: "an eighth" };
    ratios.innerHTML = [3, 4, 5, 6, 7, 8].map((r) => `<div class="fo-ratio${r === 5 ? " is-default" : ""}" style="--r:${r}" aria-hidden="true"><span class="fo-ratio__k">${[3, 5, 8].includes(r) ? NAMES[r] : ""}</span><span class="fo-ratio__bar"><i></i></span><b data-ratio="${r}"></b></div>`).join("");
    let focus = 45;
    function set(v, quiet) {
      focus = Math.round(v);
      const rest = breakOf(focus);
      marks.forEach((m, k) => m.setAttribute("class", k < focus ? "is-f" : k < focus + rest ? "is-b" : ""));
      dial.style.setProperty("--turn", `${(focus / MAX) * 360}deg`);
      $("[data-ft-focus]", field).textContent = `${focus} min`;
      $("[data-ft-break]", field).textContent = `${rest} min`;
      lightRow("ft-focus", focus); lightRow("ft-break", rest);
      range.style.setProperty("--fill", `${((focus - 5) / 85) * 100}%`);
      range.setAttribute("aria-valuetext", `${focus} minutes of focus, ${article(rest)} ${rest}-minute break`);
      $$("[data-ratio]", ratios).forEach((b) => { const r = Number(b.dataset.ratio), m = breakOf(focus, r); b.textContent = `${m} min`; b.parentElement.style.setProperty("--m", m); });
      ratios.setAttribute("aria-label", `${focus} minutes of focus. The break at each setting, rounded up to the minute: ${[3, 4, 5, 6, 7, 8].map((r) => `${NAMES[r]}, ${breakOf(focus, r)} min`).join("; ")}. A fifth is the default.`);
      if (!quiet && range.value !== String(focus)) range.value = focus;
    }
    let manual = false;
    range.addEventListener("input", () => { manual = true; set(Number(range.value), true); });
    // Arriving: the timer's sweep brings the picture in, then the focus counts up to 45 and the break follows.
    if (reduced) set(45);
    else {
      set(5);
      inView(field, () => {
        field.classList.add("is-sweeping");
        setTimeout(() => { if (!manual) tween(1400, (t) => { if (!manual) set(5 + 40 * ease(t)); }); }, 900);
        setTimeout(() => { field.classList.remove("is-sweeping"); field.classList.add("is-swept"); }, 1300);
      }, { threshold: 0.35 });
    }
    // The sentence that sets the picture: the break follows the focus, shown on the site's 38-minute session.
    const follows = $$("#decisions li strong").find((s) => s.textContent.startsWith("The break follows"));
    if (follows) {
      const b = refButton(follows);
      b.addEventListener("click", () => { show(b); later(() => { manual = true; const v0 = focus; tween(700, (t) => set(v0 + (38 - v0) * ease(t))); ring($(".fo-dialbox", field)); }); });
    }
    // Finds. Press: the ticks run to twenty-five and the timer cuts them off. Hold: the tab sleeps and its minutes carry on.
    const cut = find($('[data-ff="cut"]'), "cut", `<span class="ff__cut" aria-hidden="true">${"<i></i>".repeat(25)}<b></b></span>`);
    if (cut) { cut.setAttribute("aria-pressed", "false"); cut.addEventListener("click", () => cut.setAttribute("aria-pressed", String(cut.getAttribute("aria-pressed") !== "true"))); }
    const sleep = find($('[data-ff="sleep"]'), "sleep", `<span class="ff__tab" aria-hidden="true"><b></b>${"<i></i>".repeat(10)}</span>`, "sf--hold");
    if (sleep) holdable(sleep, 1000);
  }
})();
