/* PROTOTYPE · stories round (2026-12-06). Shared by every option, loaded after Take D's take.js: Joveen's returned
   pass, the counted drawings, the totals' labels, Threshold's tag and working link, and the small finds in the words.
   Each option's own script adds its choreography with ST.onAsm. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { reduced } = window.EB || { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches };
  const live = $("#live-status");
  const say = (t) => { if (!live) return; live.textContent = ""; requestAnimationFrame(() => { live.textContent = t; }); };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // A handler on take.js's assembly value (--a, eased), chained after any it already has, and run once now.
  function onAsm(el, fn) {
    const prev = el._on;
    el._on = (e) => { prev?.(e); fn(e); };
    const a = parseFloat((el._styleEl || el).style.getPropertyValue("--a"));
    fn(Number.isNaN(a) ? 1 : a);
  }
  const gbp = (v) => `£${Math.round(v).toLocaleString("en-GB")}`;

  // ---------- Counted drawings: one element for each thing counted. ----------
  $$("[data-n]").forEach((box) => {
    if (!box.matches(".st-phones, .st-weeks, .st-cards, .st-slices, .st-tests")) return;
    const n = Number(box.dataset.n), was = Number(box.dataset.was || n);
    for (let k = 0; k < n; k++) {
      const i = document.createElement("i");
      i.style.setProperty("--i", k);
      i.style.setProperty("--f", (k / Math.max(1, n - 1)).toFixed(3));
      if (k >= was) i.className = "is-new";
      box.append(i);
    }
  });

  // ---------- Joveen's pass, returned: its print out of colour, its back in Joveen's band and months. ----------
  $$(".pass-stage--jov").forEach((stage) => {
    // The 3D card prints from an off-screen copy appended to the stage; the copy says it is returned before it paints.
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
      const band = svg.querySelector('rect[width="145"][height="23.5"]');
      band?.setAttribute("fill", "#1a1a1f");
      const a = svg.querySelector('rect[x="11.5"][y="50"]'), b = svg.querySelector('rect[x="11.5"][y="78"]');
      if (!a || !b) return;
      while (a.nextSibling && a.nextSibling !== b) a.nextSibling.remove();
      // Aug 2024 to Jun 2025: eleven months, ringed in cobalt on the last; the longer rule where the year turns.
      const first = 7, n = 11, f = (v) => +v.toFixed(2), pitch = 122 / n, r = Math.min(2.1, pitch * 0.3);
      let strip = "";
      for (let i = 0; i < n; i++) {
        const cx = f(11.5 + pitch * (i + 0.5)), x = f(11.5 + pitch * i);
        if (i) strip += (first + i) % 12 === 0 ? `<path d="M${x} 47.6V64.9" stroke="#5f5c55" stroke-width=".6"/>` : `<path d="M${x} 50.4V62.1" stroke="#b5b2a9" stroke-width=".35"/>`;
        strip += `<circle cx="${cx}" cy="56.25" r="${f(r)}" fill="url(#pk-hole)"/><path d="M${f(cx - r * 0.8)} ${f(56.25 + r * 0.55)}A${f(r)} ${f(r)} 0 0 0 ${f(cx + r * 0.8)} ${f(56.25 + r * 0.55)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".35"/>`;
        if (i === n - 1) strip += `<circle cx="${cx}" cy="56.25" r="${f(r + 1.15)}" fill="none" stroke="#2443d6" stroke-width=".8"/>`;
      }
      a.insertAdjacentHTML("afterend", strip);
    };
    fix();
    new MutationObserver(fix).observe(pk, { childList: true });
  });

  // ---------- Threshold's tag: turn it for the other side of the answer. ----------
  $$(".st-tag").forEach((tag) => {
    const [front, back] = $$(".st-tag__face", tag);
    tag.addEventListener("click", () => {
      const on = tag.getAttribute("aria-pressed") !== "true";
      tag.setAttribute("aria-pressed", String(on));
      front.setAttribute("aria-hidden", String(on));
      back.setAttribute("aria-hidden", String(!on));
    });
  });

  // ---------- The totals: each label set beside its block, pushed clear of its neighbours, with a lead to it. ----------
  function layPiles() {
    $$(".st-pile").forEach((pile) => {
      const blocks = $$(".st-pile__stack i", pile), ol = $(".st-pile__keys", pile), keys = $$("li", ol);
      // Measured from the pile's natural height every time, and laid from the bottom block upwards, so a second call
      // (a resize; iOS Safari sends one whenever its toolbar shows or hides) gives the same answer and never adds height.
      ol.style.minHeight = "";
      const stack = $(".st-pile__stack", pile), top = stack.offsetTop;
      const raw = blocks.map((b) => b.offsetTop + b.offsetHeight / 2 - top);
      const order = raw.map((y, i) => i).sort((p, q) => raw[q] - raw[p]);
      const up = [];
      let prev = Infinity;
      order.forEach((i) => { const y = Math.min(raw[i], prev - 20); up[i] = y; prev = y; });
      const shift = Math.max(0, 9 - prev);
      const ys = raw.map((y) => y + shift), at = up.map((y) => y + shift);
      keys.forEach((li, i) => li.style.setProperty("--y", `${at[i].toFixed(1)}px`));
      ol.style.minHeight = `${Math.ceil(stack.offsetHeight + shift)}px`;
      let svg = $(".st-pile__lead", pile.querySelector(".st-pile__body"));
      if (!svg) { svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "st-pile__lead"); svg.setAttribute("aria-hidden", "true"); ol.prepend(svg); }
      svg.innerHTML = keys.map((li, i) => `<path d="M-1 ${ys[i].toFixed(1)}C10 ${ys[i].toFixed(1)} 12 ${at[i].toFixed(1)} 24 ${at[i].toFixed(1)}"/>`).join("");
    });
  }
  if ($(".st-pile")) { layPiles(); addEventListener("resize", layPiles); document.fonts?.ready.then(layPiles); }
  const countTo = (box, k) => $$("[data-count]", box).forEach((b) => { b.textContent = gbp(Number(b.dataset.count) * k); });

  // ---------- Threshold's link, working: every choice rewrites it. ----------
  const D = {
    london: "city-of-london City of London|camden Camden|hackney Hackney|islington Islington|kensington-chelsea Kensington & Chelsea|lambeth Lambeth|southwark Southwark|tower-hamlets Tower Hamlets|wandsworth Wandsworth|westminster Westminster|brent Brent|ealing Ealing|greenwich Greenwich|hammersmith-fulham Hammersmith & Fulham|hounslow Hounslow|lewisham Lewisham|newham Newham|barnet Barnet|bromley Bromley|croydon Croydon|haringey Haringey|merton Merton|richmond-thames Richmond upon Thames|waltham-forest Waltham Forest|barking-dagenham Barking & Dagenham|bexley Bexley|enfield Enfield|kingston-thames Kingston upon Thames|redbridge Redbridge|sutton Sutton|harrow Harrow|hillingdon Hillingdon|havering Havering",
    basel: "altstadt Altstadt & Vorstädte|gundeldingen Gundeldingen & St. Alban|bachletten Bachletten & Gotthelf|iselin Iselin & St. Johann|bruderholz Bruderholz|kleinbasel-nord Kleinbasel Nord|kleinbasel-sued Kleinbasel Süd",
    zurich: Array.from({ length: 12 }, (_, i) => `kreis-${i + 1} Kreis ${i + 1}`).join("|"),
  };
  const DIST = Object.fromEntries(Object.entries(D).map(([c, s]) => [c, s.split("|").map((p) => [p.slice(0, p.indexOf(" ")), p.slice(p.indexOf(" ") + 1)])]));
  const COUNT = { london: "33 London boroughs", zurich: "Zurich’s 12 Kreise", basel: "Basel in seven areas" };
  const COLS = { london: 11, zurich: 6, basel: 7 };
  const ORIGIN = "https://threshold-beta.vercel.app";
  let demo = null;
  $$(".st-ld").forEach((box) => {
    const pick = (k) => $(`[data-pick="${k}"]`, box);
    const city = pick("city"), district = pick("district"), place = pick("place");
    const part = (k) => $(`.st-url [data-part="${k}"]`, box), url = $(".st-url", box);
    const copyBtn = $("[data-st-copy]", box), openA = $("[data-open]", box);
    const cells = $(".st-ld__cells", box), count = $(".st-ld__count", box);
    url.setAttribute("aria-atomic", "true");
    const fill = (c, sel) => { district.innerHTML = DIST[c].map(([id, name]) => `<option value="${id}"${id === sel ? " selected" : ""}>${name.replace(/&/g, "&amp;")}</option>`).join(""); };
    fill("london", "hackney");
    const flash = (el) => { if (reduced) return; el.classList.add("is-new"); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("is-new"))); };
    let drawn = "";
    const render = (changed = []) => {
      const c = city.value, d = district.value, p = place.value;
      const link = `${ORIGIN}/${c}?${new URLSearchParams({ district: d, type: p })}`;
      part("city").textContent = `/${c}`;
      part("district").textContent = `?district=${d}`;
      part("place").textContent = `&type=${p}`;
      changed.forEach((k) => flash(part(k)));
      copyBtn.dataset.stCopy = link;
      openA.href = link;
      if (drawn !== c) {
        drawn = c;
        cells.style.setProperty("--cols", COLS[c]);
        cells.innerHTML = DIST[c].map((_, i) => `<i style="--i:${i}"></i>`).join("");
        count.textContent = COUNT[c];
      }
      $$("i", cells).forEach((i, k) => i.classList.toggle("is-on", DIST[c][k][0] === d));
      $$('[data-find="city"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.city === c)));
    };
    city.addEventListener("change", () => { fill(city.value, DIST[city.value][0][0]); render(["city", "district"]); });
    district.addEventListener("change", () => render(["district"]));
    place.addEventListener("change", () => render(["place"]));
    let t = 0;
    copyBtn.addEventListener("click", () => {
      try { navigator.clipboard?.writeText(copyBtn.dataset.stCopy)?.catch(() => {}); } catch {}
      copyBtn.textContent = "Copied";
      say("Copied");
      clearTimeout(t);
      t = setTimeout(() => { copyBtn.textContent = "Copy link"; }, 2000);
    });
    demo = { setCity: (c) => { if (city.value === c) return; city.value = c; fill(c, DIST[c][0][0]); render(["city", "district"]); }, render };
    render();
  });

  // ---------- Finds. ----------
  const button = (cls, html) => { const b = document.createElement("button"); b.type = "button"; b.className = `sf ${cls}`; b.innerHTML = html; return b; };
  const words = (t) => t.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
  // Hold: pressing fills over --hold; let go early and it springs back; held through, it stays. Keys toggle at once.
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

  // Joveen · press: the words break, then mend.
  $$('[data-find="broke"]').forEach((span) => {
    const b = button("sf--broke", `${words(span.textContent)}<svg class="sf__g" viewBox="0 0 14 18" aria-hidden="true" focusable="false"><path d="M4 1h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z"/><path class="crack" d="M4.5 4.5l4 3.2-3 2 4 4"/></svg>`);
    b.dataset.find = "broke";
    span.replaceWith(b);
    let t = 0;
    b.addEventListener("click", () => {
      $$(".w", b).forEach((w, i) => {
        w.style.setProperty("--bx", `${((i % 2 ? 1 : -1) * (2 + (i * 7) % 4)).toFixed(0)}px`);
        w.style.setProperty("--by", `${(((i * 5) % 7) - 3).toFixed(0)}px`);
        w.style.setProperty("--br", `${(((i * 11) % 9) - 4) * 1.6}deg`);
      });
      b.classList.add("is-broken");
      clearTimeout(t);
      t = setTimeout(() => b.classList.remove("is-broken"), reduced ? 700 : 420);
    });
  });

  // Joveen · drag: eight modules, moved to Spring Boot one at a time.
  $$('[data-find="modules"]').forEach((span) => {
    span.id ||= "find-modules";
    const s = document.createElement("span");
    s.className = "sf-mods";
    s.tabIndex = 0;
    s.setAttribute("role", "slider");
    s.setAttribute("aria-labelledby", span.id);
    s.setAttribute("aria-valuemin", "0");
    s.setAttribute("aria-valuemax", "8");
    s.innerHTML = "<i></i>".repeat(8);
    span.after(s);
    const tiles = $$("i", s);
    const set = (v) => {
      v = clamp(Math.round(v), 0, 8);
      s.setAttribute("aria-valuenow", v);
      s.setAttribute("aria-valuetext", `${v} of 8`);
      tiles.forEach((t, k) => t.classList.toggle("is-on", k < v));
    };
    set(0);
    const fromX = (x) => { const r = s.getBoundingClientRect(); return ((x - r.left) / r.width) * 8 + 0.5; };
    let down = false;
    s.addEventListener("pointerdown", (e) => { down = true; s.setPointerCapture?.(e.pointerId); set(fromX(e.clientX)); });
    s.addEventListener("pointermove", (e) => { if (down) set(fromX(e.clientX)); });
    ["pointerup", "pointercancel"].forEach((ev) => s.addEventListener(ev, () => { down = false; }));
    s.addEventListener("keydown", (e) => {
      const v = Number(s.getAttribute("aria-valuenow"));
      const to = { ArrowRight: v + 1, ArrowUp: v + 1, ArrowLeft: v - 1, ArrowDown: v - 1, Home: 0, End: 8, PageUp: v + 2, PageDown: v - 2 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      set(to);
    });
  });

  // Joveen · hold: the cloud shrinks to what it costs now (82% of its area).
  const CLOUD = "M8 17h15.5a5 5 0 0 0 .7-9.9A7.2 7.2 0 0 0 10.4 6 5.6 5.6 0 0 0 8 17z";
  $$('[data-find="cloud"]').forEach((span) => {
    const b = button("sf--hold", `${span.innerHTML}<svg class="sf__g" viewBox="0 0 30 18" aria-hidden="true" focusable="false"><path class="sf__was" d="${CLOUD}"/><path class="sf__cloud" d="${CLOUD}"/></svg>`);
    b.dataset.find = "cloud";
    b.style.setProperty("--to", Math.sqrt(0.82).toFixed(4));
    span.replaceWith(b);
    holdable(b, 900);
  });

  // Threshold · cycle: the answer is one of three; each press opens the door to the next.
  $$('[data-find="answer"]').forEach((strong) => {
    const li = strong.closest("li"), ans = $$(".ans", li);
    const b = button("sf--cycle", `${strong.innerHTML}<svg class="sf__g sf__door" viewBox="0 0 16 18" aria-hidden="true" focusable="false"><path class="frame" d="M2 17.5V1h12v16.5"/><rect class="leaf" x="4" y="3" width="8" height="14.5" rx=".5"/></svg>`);
    strong.removeAttribute("data-find");
    strong.textContent = "";
    strong.append(b);
    b.dataset.find = "answer";
    const DOOR = [0.18, 0.6, 1];
    let at = -1;
    b.addEventListener("click", () => {
      at = (at + 1) % ans.length;
      ans.forEach((a, k) => a.classList.toggle("is-on", k === at));
      b.style.setProperty("--door", DOOR[at]);
      say(ans[at].textContent);
    });
  });

  // Threshold · press a city: the working link below takes it.
  $$('[data-find="city"]').forEach((span) => {
    const b = button("sf--city", span.innerHTML);
    b.dataset.find = "city";
    b.dataset.city = span.dataset.city;
    b.setAttribute("aria-controls", "threshold-link");
    b.setAttribute("aria-pressed", String(span.dataset.city === "london"));
    span.replaceWith(b);
    b.addEventListener("click", () => demo?.setCity(b.dataset.city));
  });

  // Threshold · hold: Basel's seven areas split into its 19 Wohnviertel.
  $$('[data-find="basel"]').forEach((span) => {
    const b = button("sf--hold sf--wv", `${span.innerHTML}<span class="sf__wv" aria-hidden="true">${"<i></i>".repeat(19)}</span>`);
    b.dataset.find = "basel";
    span.replaceWith(b);
    holdable(b, 700);
  });

  window.ST = { onAsm, countTo, layPiles, clamp, say, reduced };
})();
