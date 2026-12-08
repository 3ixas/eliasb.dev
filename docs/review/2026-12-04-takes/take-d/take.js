// PROTOTYPE — Take D, "The three together": C's look, A's atmosphere, B's performing work.
(() => {
  const { inView, through, reduced, fine, clamp, ease, tween } = window.EB;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const say = (text) => { const live = $("#live-status"); if (live) { live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); } };

  // The visit's receipt.
  const tally = { paths: 0, flags: 0 };
  function count(key, n = 1) {
    tally[key] += n;
    const out = $(`[data-r-${key}]`);
    if (out) out.textContent = tally[key].toLocaleString("en-GB");
  }
  document.addEventListener("click", (e) => { if (e.target.closest('[role="switch"]')) count("flags"); });

  inView("[data-plate]", null, { threshold: 0.25 });

  // Assembly (round 2). Each [data-asm] gets --a from 0 to 1 while it climbs the screen, and CSS reads its own stages
  // from it. A held scene can add a second source (_held); --a is the larger. .is-asm is on only mid-assembly.
  // Focus inside something unassembled finishes it at once. Handlers (_on) are set below; registration is at the end.
  const more = $(".more-projects");
  if (more) { more.setAttribute("data-asm", "0.7"); [...more.children].forEach((el, i) => el.style.setProperty("--i", i)); }
  $(".archive-link")?.setAttribute("data-asm", "0.4");
  $$("#contrib-grid .contrib-cell").forEach((c, i) => { c.style.setProperty("--x52", ((i % 52) / 51).toFixed(3)); c.style.setProperty("--x26", ((i % 26) / 25).toFixed(3)); });
  // BNP Paribas (round 6): the projects land scattered across the grid, drifting Today to Horizon, so the half-built
  // engine reads as a mosaic filling in, never as bars; then the page between them goes and they give way, column by
  // column, to the paths.
  $$(".asm-cells").forEach((box) => {
    for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) {
      const i = document.createElement("i");
      i.style.setProperty("--s", (0.02 + (c / 13) * 0.14 + (((c * 37 + r * 61) % 23) / 22) * 0.24).toFixed(3));
      i.style.setProperty("--c", (c / 13).toFixed(3));
      box.append(i);
    }
  });
  // Threshold (round 6): thirteen real slices of the page, each set down in turn under the sun (no masks to repaint).
  $$(".thr-slices").forEach((box) => {
    const src = box.closest(".plate__pic").querySelector("[data-shot]")?.getAttribute("src");
    for (let k = 0; k < 13; k++) { const i = document.createElement("i"); i.style.setProperty("--k", k); i.style.backgroundImage = `url("${src}")`; i.style.backgroundPosition = `${(k / 12) * 100}% 0`; box.append(i); }
  });
  // Joveen's load as a filmstrip: a frame for each tenth of the old load; it is whole by the sixth now.
  $$(".jt[data-frames]").forEach((el) => {
    const n = Number(el.dataset.frames), whole = Number(el.dataset.whole);
    const strip = document.createElement("span");
    strip.className = "jt__strip";
    for (let k = 0; k < n; k++) { const f = document.createElement("i"); f.className = k < whole ? "jt__f" : "jt__f is-saved"; f.style.setProperty("--k", k); f.style.setProperty("--fill", Math.min(1, (k + 1) / whole).toFixed(3)); strip.append(f); }
    el.prepend(strip);
  });
  $$(".days[data-n], .mins[data-n]").forEach((el) => el.style.setProperty("--n", el.dataset.n));
  $$("[data-asm] [data-units]").forEach((el) => el.removeAttribute("data-units"));

  const smooth = (v) => v * v * (3 - 2 * v);
  function write(el) {
    const v = el.classList.contains("is-done") ? 1 : Math.max(el._pos || 0, el._held || 0);
    if (v === el._v) return;
    el._v = v;
    const e = smooth(v);
    // A plate's value is written on its picture, the only part that reads it, so the words beside it are not restyled.
    (el._styleEl || el).style.setProperty("--a", e.toFixed(3));
    el.classList.toggle("is-asm", v < 1);
    // The first time a thing is whole, its picture's object catches the light once.
    if (v === 1 && !el._whole) { el._whole = true; el.classList.add("is-whole"); el._onWhole?.(); }
    el._on?.(e);
  }
  document.addEventListener("focusin", (ev) => {
    for (let el = ev.target.closest?.("[data-asm]"); el; el = el.parentElement?.closest("[data-asm]")) {
      if (el._v !== 1) { el.classList.add("is-done"); write(el); }
    }
  });
  // Round 6: when. Every assembly starts as its thing comes in at the foot of the screen. A picture (a plate's picture,
  // a scene, a photo) finishes as its middle reaches the middle of the screen, so its main movement happens where the
  // eye is, not low down; on a phone, where a picture is a smaller part of the screen, a little higher. Words finish
  // earlier, before they need reading. The last things on the page finish at its foot. All the positions are read
  // first and all the values written after, once a frame, so the scroll never forces layout element by element.
  const narrow = matchMedia("(max-width: 720px)");
  const START = 0.94;
  $$(".plate[data-asm]").forEach((el) => { el._styleEl = $(".plate__pic", el); });
  const asm = $$("[data-asm]").map((el) => ({
    el,
    ref: (el.matches(".plate") && $(".plate__pic", el)) || el,
    pic: el.matches(".plate, .essay__scene, .otc-c__run, .otc-c__hist"),
    k: Number(el.dataset.asm) || 0.55,
  }));
  const drift = reduced ? [] : [...$$("[data-plate] > .plate__pic"), ...$$(".essay__scene")];
  let queuedAsm = false;
  const tickAsm = () => {
    queuedAsm = false;
    const vh = innerHeight, rest = document.documentElement.scrollHeight - vh - scrollY;
    const ra = asm.map((a) => a.ref.getBoundingClientRect()), rd = drift.map((el) => el.getBoundingClientRect());
    asm.forEach((a, i) => {
      const r = ra[i], start = vh * START;
      let end = a.pic ? vh * (narrow.matches ? 0.46 : 0.52) - Math.min(r.height, vh * 0.7) / 2 : vh * (START - a.k * 0.82);
      end = Math.min(start - 80, Math.max(end, r.top - rest + 8));
      a.el._pos = clamp((start - r.top) / (start - end));
      write(a.el);
    });
    // Pictures travel a little against the scroll.
    drift.forEach((el, i) => { const r = rd[i]; el.style.setProperty("--p", clamp((vh - r.top) / (r.height + vh)).toFixed(3)); });
  };
  const queueAsm = () => { if (!queuedAsm) { queuedAsm = true; requestAnimationFrame(tickAsm); } };
  const registerAssembly = () => {
    if (reduced) { asm.forEach((a) => { a.el._pos = 1; write(a.el); }); return; }
    addEventListener("scroll", queueAsm, { passive: true });
    addEventListener("resize", queueAsm);
    addEventListener("load", queueAsm);
    tickAsm();
  };

  // Round 4's scenes perform; round 6 puts Joveen's and Optegra's on the scroll, as the later part of their picture's
  // assembly, so the page loading and the lens clearing happen while they are watched and reverse on the way back.
  // --pl runs 0 to 1 from data-play (where in the assembly it starts); without script, still or reduced motion it is 1.
  $$("[data-play]").forEach((pic) => {
    if (reduced) return;
    const plate = pic.closest("[data-asm]"), from = Number(pic.dataset.play) || 0.2;
    pic.style.setProperty("--pl", "0");
    pic.classList.add("is-pre");
    const prev = plate._on;
    plate._on = (e) => {
      const pl = clamp((e - from) / (1 - from));
      pic.style.setProperty("--pl", pl.toFixed(4));
      pic.classList.toggle("is-pre", pl < 1);
      prev?.(e);
    };
  });

  // Drawn figures beside the pictures, each in its own unit.
  const NS = "http://www.w3.org/2000/svg";
  const tick = (svg, cx, cy, a, r0, r1, cls, k) => {
    const l = document.createElementNS(NS, "line"), s = Math.sin(a), c = -Math.cos(a);
    l.setAttribute("x1", (cx + s * r0).toFixed(2)); l.setAttribute("y1", (cy + c * r0).toFixed(2));
    l.setAttribute("x2", (cx + s * r1).toFixed(2)); l.setAttribute("y2", (cy + c * r1).toFixed(2));
    if (cls) l.setAttribute("class", cls);
    if (k != null) l.style.setProperty("--k", k);
    svg.append(l);
  };
  // Working days crossed off a two-week calendar sheet.
  $$("[data-cal]").forEach((el) => {
    const n = Number(el.dataset.cal);
    el.style.setProperty("--n", n);
    el.innerHTML = '<span class="cal__rings"><i></i><i></i></span>';
    for (let k = 0; k < 10; k++) { const d = document.createElement("i"); if (k < n) { d.className = "is-x"; d.style.setProperty("--k", k); } el.append(d); }
  });
  // A clock a tick a minute: the minutes it took full length, the uncertain ones short.
  $$("svg.clock").forEach((svg) => {
    const lo = Number(svg.dataset.min), hi = Number(svg.dataset.max);
    svg.style.setProperty("--n", hi);
    svg.innerHTML = '<circle class="clock__face" cx="32" cy="32" r="30"/>';
    for (let k = 0; k < 60; k++) {
      const a = (k + 0.5) * Math.PI / 30, big = k % 5 === 4;
      if (k < lo) tick(svg, 32, 32, a, big ? 17 : 19.5, 26.5, "is-on", k);
      else if (k < hi) tick(svg, 32, 32, a, 22.5, 26.5, "is-on is-unsure", k);
      else tick(svg, 32, 32, a, big ? 23 : 25, 26.5, "", null);
    }
    svg.insertAdjacentHTML("beforeend", '<circle class="clock__pin" cx="32" cy="32" r="2.2"/>');
  });
  // Optegra: the pass rate as an iris of a hundred ticks.
  $$("svg.iris").forEach((svg) => {
    const was = Number(svg.dataset.was), now = Number(svg.dataset.now);
    for (let k = 0; k < 100; k++) tick(svg, 60, 60, (k + 0.5) * Math.PI / 50, k < now ? 36 : 44, 54, k < was ? "is-was" : k < now ? "is-gain" : "", k);
    svg.insertAdjacentHTML("beforeend", '<circle class="iris__pupil" cx="60" cy="60" r="20"/><circle class="iris__glint" cx="53" cy="53" r="4"/>');
  });
  $$(".opt-lens__ticks").forEach((g) => { for (let k = 0; k < 48; k++) tick(g, 50, 50, k * Math.PI / 24, k % 4 ? 31.5 : 29, 33.5, "", null); });

  // Key API p95 on a stopwatch lap of 600 ms, a tick every 10 ms: the ticks it took lit.
  $$("svg.lap").forEach((svg) => {
    const n = Number(svg.dataset.ms) / 10;
    svg.style.setProperty("--n", n);
    svg.innerHTML = '<circle class="clock__face" cx="32" cy="32" r="30"/>';
    for (let k = 0; k < 60; k++) {
      const a = (k + 0.5) * Math.PI / 30, big = k % 10 === 9;
      tick(svg, 32, 32, a, big ? 18 : 21, 26.5, k < n ? "is-on" : "", k < n ? k : null);
    }
    svg.insertAdjacentHTML("beforeend", `<line class="lap__hand" x1="32" y1="32" x2="32" y2="12" style="--to:${(n / 60) * 360}deg"/><circle class="clock__pin" cx="32" cy="32" r="2.2"/>`);
  });
  // Optegra: the fog over the page is the page itself, softened; the lens wipes it away (moved, not re-clipped).
  $$(".opt-fog").forEach((fog) => { const shot = fog.parentElement.querySelector(".plate__shot"); if (shot) { const c = shot.cloneNode(); c.alt = ""; c.removeAttribute("class"); c.setAttribute("aria-hidden", "true"); fog.append(c); } });

  // Where I'm headed reads itself in a word at a time.
  // Round 7: the words are wrapped where they stand, so the statement keeps the three ends you can press.
  $$("[data-words]").forEach((p) => {
    let i = 0;
    (function walk(n) {
      [...n.childNodes].forEach((c) => {
        if (c.nodeType === 1) return walk(c);
        if (c.nodeType !== 3) return;
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) return f.append(document.createTextNode(" "));
          const s = document.createElement("span");
          s.className = "w"; s.style.setProperty("--w", i++); s.textContent = t;
          f.append(s);
        });
        n.replaceChild(f, c);
      });
    })(p);
    p.style.setProperty("--n", i);
  });

  // Every engine on the page, so the seed can be changed for all of them at once. Since round 10 the homepage has one,
  // the BNP Paribas picture's (the opening no longer draws its own); the receipt counts the paths it runs.
  const engines = [];
  const hooks = {};

  // Round 5: the arrival (html.dl, set before first paint by the page). Its clock starts with its first part, the
  // header's rule; at(ms) is how long until ms into it. It is lifted once played, or at once on a key press.
  const root = document.documentElement;
  const arriving = root.classList.contains("dl");
  const now = () => document.timeline?.currentTime ?? performance.now();
  // While html.dl-hold is on (the words' faces still loading, 450 ms at most) only the rule draws; the rest starts
  // when it lifts, and `begun` resolves then.
  let t0 = now();
  const held0 = () => Number(root.dataset.dlT) || document.getAnimations?.().find((x) => x.animationName === "dl-line")?.startTime || now();
  const begun = new Promise((go) => {
    if (!root.classList.contains("dl-hold")) { t0 = held0(); go(); return; }
    const mo = new MutationObserver(() => { if (!root.classList.contains("dl-hold")) { mo.disconnect(); t0 = now(); go(); } });
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
  });
  const at = (ms) => Math.max(0, ms - (now() - t0));
  // Round 10: the pass's drop is cued, not timed by CSS. The live 3D pass (pass3d/mount.js) loads after the first paint;
  // if it is ready by the cue, or soon after (up to WAIT ms), it drops in itself, on its own lanyard; if not, the flat
  // pass drops as before and the 3D pass takes over once the arrival is done. data-cue on the stage says which: wait,
  // 3d or flat (take.css). The arrival is lifted only once a flat drop has finished, so it is never cut short.
  const stages = $$(".pass-stage").filter((s) => $(".pass-3d", s));
  let flatEnd = 0;
  const WAIT = 600;
  const cue = (stage, how) => {
    if (stage.dataset.cue !== "wait") return;
    stage.dataset.cue = how;
    if (how === "3d") stage.pass3d.drop();
    else flatEnd = Math.max(flatEnd, now() + (stage.closest(".story-c") ? 950 : 1050));
  };
  if (arriving) {
    stages.forEach((stage) => { stage.dataset.cue = "wait"; });
    const done = () => {
      root.classList.remove("dl", "dl-hold");
      // Lifted early (a key pressed): a 3D pass that was waiting for its cue takes over with the site's arrival swing.
      stages.forEach((stage) => { if (stage.dataset.cue === "wait") { delete stage.dataset.cue; stage.pass3d?.swing(); } });
    };
    const finish = () => { const left = flatEnd - now(); if (left > 0) setTimeout(finish, left + 30); else done(); };
    begun.then(() => setTimeout(finish, at(innerWidth > 1024 ? 1650 : 1800)));
    addEventListener("keydown", done, { once: true });
    stages.forEach((stage) => {
      const story = !!stage.closest(".story-c"), wide = innerWidth > 1024;
      const lo = story ? (wide ? 260 : 500) : (wide ? 420 : 600);
      begun.then(() => setTimeout(() => {
        if (stage.pass3d?.ready) return cue(stage, "3d");
        if (stage.dataset.lanyard === "failed") return cue(stage, "flat");
        stage.addEventListener("pass3d:ready", () => cue(stage, "3d"), { once: true });
        stage.addEventListener("pass3d:failed", () => cue(stage, "flat"), { once: true });
        setTimeout(() => cue(stage, "flat"), WAIT);
      }, at(lo)));
    });
  }

  // Round 10: the 3D pass is a light cord too; the scene reprints the card's stock for the new theme. Round 11: it
  // switches the lights the moment the cord clicks, while still held (the scene feels for it: resistance, then a give).
  stages.forEach((stage) => stage.addEventListener("pass3d:pull", () => {
    if (stage.matches("[data-pull]")) document.getElementById("theme-toggle")?.click();
  }));

  // The held scene: on wide screens with motion, the BNP Paribas plate stays centred for most of a screen while its
  // engine runs and its note assembles. held runs 0 to 1 across the hold.
  const hold = $("[data-hold]");
  const wide = matchMedia("(min-width: 1025px)");
  const holding = () => !reduced && !!hold && wide.matches;
  let held = 0;
  if (hold && !reduced) {
    const plate = $(".plate", hold), room = $(".hold__room", hold), note = $(".note", plate);
    let top = 0, roomH = 1;
    const place = () => {
      const h = plate.offsetHeight, vh = innerHeight;
      top = h < vh - 32 ? (vh - h) / 2 : vh - h - 16;
      hold.style.setProperty("--top", `${Math.round(top)}px`);
      roomH = Math.max(1, room.offsetHeight);
    };
    place();
    addEventListener("resize", place);
    addEventListener("load", place);
    document.fonts?.ready.then(place);
    through(hold, (_, r) => {
      held = holding() ? clamp((top - r.top) / roomH) : 0;
      if (note) { note._held = clamp((held - 0.4) / 0.45); write(note); }
      hooks.drive?.();
    }, { span: () => 1e6 });
  }

  // BNP Paribas: the scroll runs the engine from 10 to 1,000 paths.
  const runEl = $("[data-run]");
  if (runEl) {
    const nOut = $("[data-run-n]"), priceOut = $("[data-run-price]"), spreadOut = $("[data-run-spread]");
    const sim = window.EB.sim($(".plate__sim canvas", runEl), {
      rest: 1000, seed: 9137, padL: 8,
      onStats(s) {
        nOut.textContent = s.n.toLocaleString("en-GB");
        priceOut.textContent = s.mean.toFixed(1);
        spreadOut.textContent = `${s.spread.toFixed(1)} pts`;
      },
    });
    // Held (wide, motion on): the first ten walks arrive as the engine comes together, then the hold runs ten to a
    // thousand. Otherwise the scroll runs it as the picture crosses the screen.
    let peak = 0, cur = 1000, playing = false, approach = 0, tp = 0;
    const drive = () => {
      if (holding()) cur = held > 0 ? Math.pow(10, 1 + 2 * clamp(held / 0.8)) : 10 * approach;
      else { const t = clamp((tp - 0.1) / 0.42); cur = t < 0.1 ? (t / 0.1) * 10 : Math.pow(10, 1 + 2 * ((t - 0.1) / 0.9)); }
      if (!playing) sim.set(cur);
      if (cur > peak) { count("paths", Math.round(cur - peak)); peak = cur; }
    };
    hooks.drive = drive;
    runEl._on = (e) => { approach = e; drive(); };
    through(runEl, (p) => { tp = p; drive(); });
    const again = () => {
      const n = Math.max(10, Math.round(cur));
      playing = true; sim.rerun(n, 1400); count("paths", n);
      setTimeout(() => { playing = false; }, 1450);
    };
    engines.push(again);
    hooks.bnpAgain = again;
    $("[data-again]")?.addEventListener("click", again);
  }

  // Threshold: the link builds a part at a time and the product follows. The scroll leads until a key is pressed.
  const link = $("[data-link]");
  if (link) {
    const keys = $$("[data-step]", link), parts = $$(".link__part", link), shots = $$("[data-shot]", link);
    let step = -1, manual = false;
    const set = (s) => {
      if (s === step) return;
      parts.forEach((part, i) => {
        const on = i <= s;
        if (on && !part.classList.contains("is-on") && !reduced) { part.classList.add("is-new"); requestAnimationFrame(() => requestAnimationFrame(() => part.classList.remove("is-new"))); }
        part.classList.toggle("is-on", on);
      });
      shots.forEach((img, i) => img.classList.toggle("is-on", i === s));
      // The answer fills the jar.
      link.classList.toggle("is-answer", s === 2);
      keys.forEach((k, i) => k.setAttribute("aria-pressed", String(i === s)));
      step = s;
    };
    keys.forEach((k) => k.addEventListener("click", () => { manual = true; set(Number(k.dataset.step)); }));
    if (reduced) set(2);
    // The keys wait for the picture to be whole, so the slices land on the first page.
    else through(link, (p) => { if (!manual) set(!link._whole ? 0 : p < 0.3 ? 0 : p < 0.42 ? 1 : 2); });
  }

  // Argus Risk: the site's own illustrative positions hang on the stream as price ticks, each with the number it priced
  // and its age. The ages count while the stream is on screen, and stop once every tick is stale (Argus's rule: older
  // than 5 seconds). New event brings the next price (the site's fixed steps) for the oldest, which runs in fresh.
  const argus = $("[data-argus]");
  if (argus) {
    const usdPer = { USD: 1, GBP: 1.27, EUR: 1.08 }, steps = [0.004, -0.006, 0.009, -0.003, 0.005, -0.008];
    const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0, signDisplay: "always" });
    const usd = (v) => fmt.format(Math.round(v)).replace("-", "−");
    const rows = $$(".stream__tags li", argus).map((li) => ({ li, age: Number(li.dataset.age), price: Number($("[data-p]", li).textContent), qty: Number(li.dataset.qty), cost: Number(li.dataset.cost), ccy: li.dataset.ccy }));
    const live = $("[data-argus-live]", argus);
    let step = 0, timer = null, onScreen = false;
    const paint = () => rows.forEach((r) => {
      $("[data-age]", r.li).textContent = r.age > 5 ? "Stale" : `${r.age} s`;
      r.li.classList.toggle("is-stale", r.age > 5);
      r.li.style.setProperty("--left", Math.max(0, 1 - r.age / 5).toFixed(2));
    });
    paint();
    const run = () => {
      clearInterval(timer); timer = null;
      if (!onScreen || reduced || rows.every((r) => r.age > 5)) return;
      timer = setInterval(() => { rows.forEach((r) => { if (r.age <= 5) r.age++; }); paint(); if (rows.every((r) => r.age > 5)) { clearInterval(timer); timer = null; } }, 1000);
    };
    if (!reduced && "IntersectionObserver" in window) new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); }).observe(argus);
    $("[data-argus-new]", argus).addEventListener("click", () => {
      const r = rows.reduce((a, b) => (b.age > a.age ? b : a));
      r.price = +(r.price * (1 + steps[step++ % steps.length])).toFixed(2);
      r.age = 0;
      $("[data-v]", r.li).textContent = usd(r.qty * (r.price - r.cost) * usdPer[r.ccy]);
      $("[data-p]", r.li).textContent = r.price.toFixed(2);
      if (!reduced) { r.li.classList.remove("is-new"); void r.li.offsetWidth; r.li.classList.add("is-new"); }
      paint(); run();
      live.textContent = `${$(".tag__sym", r.li).textContent}: a new price of ${r.price.toFixed(2)} ${r.ccy}, unrealised P&L ${$("[data-v]", r.li).textContent}`;
    });
  }

  // Flowtime: the break is a fifth of the focus, rounded up.
  const flow = $("[data-flow]");
  if (flow) {
    const range = $(".flow__range", flow), dial = $("[data-dial]", flow);
    // The dial: a tick a minute round to 90, the slider's top; the focus counted up from the top, then its break.
    const MAX = 90, marks = [];
    if (dial) {
      dial.innerHTML = '<circle class="dial__face" cx="80" cy="80" r="76"/>';
      for (let k = 0; k < MAX; k++) { tick(dial, 80, 80, (k + 0.5) * 2 * Math.PI / MAX, k % 5 === 4 ? 52 : 57, 66, "", null); marks.push(dial.lastChild); }
      dial.insertAdjacentHTML("beforeend", '<line class="dial__hand" x1="80" y1="80" x2="80" y2="30"/><circle class="dial__hub" cx="80" cy="80" r="5"/>');
    }
    const draw = (focus, rest) => {
      marks.forEach((m, k) => m.setAttribute("class", k < focus ? "is-f" : k < focus + rest ? "is-b" : ""));
      dial?.style.setProperty("--turn", `${(focus / MAX) * 360}deg`);
    };
    const set = (v) => {
      const focus = Math.round(v), rest = Math.ceil(focus / 5);
      draw(focus, rest);
      $("[data-flow-focus]", flow).textContent = `${focus} min`;
      $("[data-flow-break]", flow).textContent = `${rest} min`;
      range.style.setProperty("--fill", `${((focus - 5) / 85) * 100}%`);
      range.setAttribute("aria-valuetext", `${focus} minutes of focus, a ${rest}-minute break`);
    };
    // The scroll counts the focus up to 38 minutes as the words arrive; once moved by hand, the slider is the visitor's.
    let manual = false;
    range.addEventListener("input", () => { manual = true; set(Number(range.value)); });
    set(reduced ? 38 : 5);
    const text = $(".plate__text", flow);
    if (text) text._on = (e) => { if (manual) return; const v = 5 + 33 * clamp((e - 0.25) / 0.65); range.value = Math.round(v); set(v); };
  }

  // Drawn parts that repeat: tiles, cards, dots, squares and ticks.
  const fill = (sel, key, each) => $$(sel).forEach((el) => { for (let i = 0; i < Number(el.dataset[key]); i++) { const t = document.createElement("i"); t.style.setProperty("--k", i); each?.(t, i, el); el.append(t); } });
  fill("[data-tiles]", "tiles", (t, i, el) => { if (i === Number(el.dataset.lit)) t.className = "is-lit"; });
  fill("[data-cards]", "cards");
  fill("[data-dots]", "dots");
  // Optegra: a square per point of the pass rate. The first 62 pass before the fixes; the next 26 pass after.
  fill("[data-cells]", "cells", (t, i, el) => { const was = Number(el.dataset.was), now = Number(el.dataset.now); t.className = i < was ? "is-was" : i < now ? "is-gain" : ""; if (i >= was) t.style.setProperty("--g", i - was); });
  // Flowtime: a tick a minute, the focus then the break; a Pomodoro's cut leaves the rest of the focus unlived.
  $$("[data-focus]").forEach((el) => {
    const focus = Number(el.dataset.focus), cut = Number(el.dataset.cut) || focus, rest = Number(el.dataset.break);
    for (let i = 0; i < focus + rest; i++) {
      const t = document.createElement("i");
      t.style.setProperty("--k", i < cut ? i : i < focus ? cut : cut + (i - focus));
      t.className = i < cut ? "" : i < focus ? "is-lost" : "is-break";
      if (i === cut && cut < focus) t.classList.add("is-cut");
      if (i === focus) t.classList.add("is-first");
      el.append(t);
    }
  });

  // The signature: every picture has a back, drawn. A small object of its own sits in each picture; press it and the
  // picture turns over the way its subject would (a chip's projects flip, a shop window rolls up, an eye blinks, a
  // door opens, a stream runs in, a timer winds, a load is checked). --rv runs 0 to 1 and CSS reads its stages from it.
  // The back performs once it is open. Press the object again, press the back, or Escape, to turn it back.
  const OBJ = {
    chip: ["chip", '<g stroke="url(#obj-gold)" stroke-width="3" stroke-linecap="round"><path d="M17 7v6M24 7v6M31 7v6M17 35v6M24 35v6M31 35v6M7 17h6M7 24h6M7 31h6M35 17h6M35 24h6M35 31h6"/></g><rect x="11" y="11" width="26" height="26" rx="5" fill="url(#obj-gold)" stroke="#3a2a08"/><rect x="14.5" y="14.5" width="19" height="19" rx="3" fill="#00965e"/><rect class="o-core" x="19" y="19" width="10" height="10" rx="1.5" fill="url(#obj-gold)"/><path d="M16.5 18c1.6-1.8 3.4-2.4 5.4-2.4" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" fill="none" stroke-linecap="round"/>'],
    watch: ["stopwatch", '<rect x="20" y="3.5" width="8" height="5.5" rx="1.5" fill="url(#obj-gold)" stroke="#3a2a08"/><circle cx="24" cy="27" r="17" fill="url(#obj-gold)" stroke="#3a2a08"/><circle cx="24" cy="27" r="13.5" fill="#1a1a1f"/><circle cx="24" cy="27" r="10.5" fill="#f3f2ee"/><path d="M24 18.5v2.5M32.5 27H30M15.5 27H18" stroke="#1a1a1f" stroke-width="1.4" stroke-linecap="round"/><path class="o-hand" d="M24 27l5.5-6" stroke="#c2412d" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="27" r="1.8" fill="#1a1a1f"/>'],
    eye: ["eye", '<path d="M3 24C11 10.5 37 10.5 45 24C37 37.5 11 37.5 3 24Z" fill="url(#obj-gold)" stroke="#3a2a08"/><path d="M8 24C14.5 14.5 33.5 14.5 40 24C33.5 33.5 14.5 33.5 8 24Z" fill="#f2fbfc"/><circle cx="24" cy="24" r="7.5" fill="#0f7f8a"/><circle cx="24" cy="24" r="3.6" fill="#03272b"/><circle cx="21.8" cy="21.8" r="1.5" fill="#fff"/>'],
    key: ["key", '<circle cx="15" cy="24" r="10.5" fill="url(#obj-gold)" stroke="#3a2a08"/><circle cx="15" cy="24" r="6.5" fill="#c58f5e"/><circle cx="15" cy="24" r="2.4" fill="#33210f"/><path d="M24.5 21.5h19v5h-3v5h-4v-5h-3v4h-4v-4h-5z" fill="url(#obj-gold)" stroke="#3a2a08" stroke-linejoin="round"/>'],
    glass: ["hourglass", '<path d="M15 9h18c0 8-6 11-6 15s6 7 6 15H15c0-8 6-11 6-15s-6-7-6-15z" fill="#eaf1ff" stroke="url(#obj-gold)" stroke-width="2.6"/><path d="M18.6 13h10.8c-1 4-5.4 6.4-5.4 9.4 0-3-4.4-5.4-5.4-9.4zM17.6 37c1-4 6.4-6 6.4-9 0 3 5.4 5 6.4 9z" fill="#2f5fcf"/><path d="M11 4.5h26v4.5H11zM11 39h26v4.5H11z" fill="url(#obj-gold)" stroke="#3a2a08"/>'],
    tomato: ["tomato timer", '<circle cx="24" cy="27" r="17" fill="url(#obj-gold)" stroke="#3a2a08"/><circle cx="24" cy="27" r="14" fill="#d9473a"/><path d="M24 15.5c-4-3-8-2-10 0 3 1 6 1.5 10 0zm0 0c4-3 8-2 10 0-3 1-6 1.5-10 0zM24 15.5l2.5-6" fill="#3e8a3a" stroke="#1f4d1d" stroke-linejoin="round"/><path d="M24 20.5v3M30.5 27h-3M24 33.5v-3M17.5 27h3" stroke="#fbe9e4" stroke-width="1.6" stroke-linecap="round"/><path d="M15.5 25c1.5-4 4-6 7-6.5" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>'],
    file: ["data file", '<path d="M12 4h17l9 9v29a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="url(#obj-gold)" stroke="#3a2a08"/><path d="M14 8h13v7h7v25H14z" fill="#f6f4ee"/><path d="M18 21h12M18 26h12M18 31h7" stroke="#00965e" stroke-width="2" stroke-linecap="round"/><path class="o-tick" d="M27 33.5l2.5 2.5 5-5.5" fill="none" stroke="#00965e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 4v9h9" fill="#f2d685" stroke="#3a2a08" stroke-linejoin="round"/>'],
  };
  const art = (k) => `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${OBJ[k][1]}</svg>`;
  document.body.insertAdjacentHTML("afterbegin", '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="obj-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e6a8"/><stop offset=".42" stop-color="#d1a546"/><stop offset=".68" stop-color="#f2d685"/><stop offset="1" stop-color="#94701f"/></linearGradient></defs></svg>');

  // The visit's finds, across the homepage and the Role story; the receipt keeps the set.
  const ORDER = Object.keys(OBJ), found = new Set();
  try { JSON.parse(sessionStorage.getItem("eb-d-found") || "[]").forEach((k) => OBJ[k] && found.add(k)); } catch {}
  const sockets = $("[data-sockets]");
  if (sockets) ORDER.forEach((k, n) => { const s = document.createElement("i"); s.dataset.socket = k; s.style.setProperty("--k", n); sockets.append(s); });
  const receipt = () => {
    const out = $("[data-r-found]");
    if (out) out.textContent = !found.size ? `${ORDER.length} to find` : found.size === ORDER.length ? `All ${ORDER.length} found` : `${found.size} of ${ORDER.length} found`;
    const rf = $(".receipt__found"), all = found.size === ORDER.length;
    rf?.classList.toggle("is-all", all);
    // The thread is strung when the receipt is next seen, not off-screen at the moment of the seventh find.
    if (rf && all && !rf.classList.contains("is-strung")) { if (receipt.ran && !reduced) seen(rf, () => rf.classList.add("is-strung", "is-new")); else rf.classList.add("is-strung"); }
    if (rf && !all) rf.classList.remove("is-strung", "is-new");
    $$("[data-socket]").forEach((s) => { const on = found.has(s.dataset.socket); if (on && !s.firstChild) s.innerHTML = art(s.dataset.socket); s.classList.toggle("is-on", on); });
    const printed = passBacks();
    if (!pins(receipt.ran) && printed && receipt.ran) $$(".pass-3d__band").forEach((band) => reprint(band, false));
    receipt.ran = true;
  };
  // Round 12: the pass's back, drawn here and nowhere else: the flat pass shows it when turned (no 3D scene), and the 3D
  // card prints it (pass3d-src/face.ts lays it out at the card's size). Only what the pass and the page already hold: the
  // employer's colour along the top, where the slot is cut; a magnetic stripe and a laminate edge (drawn furniture, no
  // data on them); a strip with a hole punched for every month from the pass's first date ("Jul 2025") to this month,
  // ringed in the page's cobalt, with a longer rule where a year turns; the two ends of the dates under it; and a board of
  // seven sockets, one for each find, empty with a pinhole until found, then holding its object on a raised disc.
  // Units: the card is 145 a side (10 to an em of the card). passBacks() returns whether any back changed.
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const SOCKETS = [[26.75, 93.5], [57.25, 93.5], [87.75, 93.5], [118.25, 93.5], [42, 120], [72.5, 120], [103, 120]];
  function backArt(dates) {
    const [from = ""] = dates.split(/\s+[–-]\s+/);
    const m = from.match(/^([A-Z][a-z]{2})[a-z]*\s+(\d{4})$/);
    const now = new Date();
    const first = m ? MONTHS.indexOf(m[1]) : -1;
    const n = first < 0 ? 0 : Math.max(1, (now.getFullYear() - Number(m[2])) * 12 + now.getMonth() - first + 1);
    const f = (v) => +v.toFixed(2);
    const pitch = 122 / Math.max(1, n), r = Math.min(2.1, pitch * 0.3);
    let strip = "";
    for (let i = 0; i < n; i++) {
      const cx = f(11.5 + pitch * (i + 0.5)), x = f(11.5 + pitch * i);
      if (i) strip += (first + i) % 12 === 0 ? `<path d="M${x} 47.6V64.9" stroke="#5f5c55" stroke-width=".6"/>` : `<path d="M${x} 50.4V62.1" stroke="#b5b2a9" stroke-width=".35"/>`;
      strip += `<circle cx="${cx}" cy="56.25" r="${f(r)}" fill="url(#pk-hole)"/><path d="M${f(cx - r * 0.8)} ${f(56.25 + r * 0.55)}A${f(r)} ${f(r)} 0 0 0 ${f(cx + r * 0.8)} ${f(56.25 + r * 0.55)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".35"/>`;
      if (i === n - 1) strip += `<circle cx="${cx}" cy="56.25" r="${f(r + 1.15)}" fill="none" stroke="#2443d6" stroke-width=".8"/>`;
    }
    const sockets = SOCKETS.map(([x, y], i) => found.has(ORDER[i])
      ? `<circle cx="${x + 0.5}" cy="${y + 1}" r="10.6" fill="#000" fill-opacity=".24" filter="url(#pk-soft)"/><circle cx="${x}" cy="${y}" r="10.6" fill="url(#pk-gold)"/><circle cx="${x}" cy="${y}" r="9.3" fill="#f8f6f0"/><circle cx="${x}" cy="${y}" r="9.3" fill="none" stroke="#000" stroke-opacity=".14" stroke-width=".35"/>`
      : `<circle cx="${x}" cy="${y}" r="10.5" fill="url(#pk-well)"/><circle cx="${x}" cy="${y}" r="10.5" fill="none" stroke="#99968d" stroke-width=".55" stroke-dasharray="1.9 1.3"/><path d="M${x - 8.6} ${y + 6}A10.5 10.5 0 0 0 ${x + 8.6} ${y + 6}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".4"/><circle cx="${x}" cy="${y}" r=".95" fill="#3a3732"/><circle cx="${x - 0.28}" cy="${y - 0.3}" r=".32" fill="#fff" fill-opacity=".55"/>`).join("");
    return `<svg class="pk__art" viewBox="0 0 145 145" aria-hidden="true" focusable="false"><defs>`
      + `<pattern id="pk-lines" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width=".5" height="3" fill="#fff" fill-opacity=".06"/></pattern>`
      + `<linearGradient id="pk-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>`
      + `<linearGradient id="pk-mag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d3631"/><stop offset=".45" stop-color="#221e1b"/><stop offset="1" stop-color="#2e2824"/></linearGradient>`
      + `<linearGradient id="pk-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4e0a0"/><stop offset=".5" stop-color="#c99a3d"/><stop offset="1" stop-color="#8f6a20"/></linearGradient>`
      + `<radialGradient id="pk-hole" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#0e0d0c"/><stop offset=".7" stop-color="#2c2a26"/><stop offset="1" stop-color="#5a574f"/></radialGradient>`
      + `<radialGradient id="pk-well" cx=".5" cy=".62" r=".62"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></radialGradient>`
      + `<filter id="pk-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".7"/></filter></defs>`
      + `<rect width="145" height="23.5" fill="#00965e"/><rect width="145" height="23.5" fill="url(#pk-lines)"/><rect width="145" height="23.5" fill="url(#pk-sheen)"/><rect y="23.2" width="145" height=".4" fill="#000" fill-opacity=".12"/>`
      + `<rect x="57.3" y="8.3" width="30.4" height="9.4" rx="4.7" fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".7"/>`
      + `<rect y="29" width="145" height="13" fill="url(#pk-mag)"/><rect y="29" width="145" height=".45" fill="#fff" fill-opacity=".1"/>`
      + `<rect x="11.5" y="50" width="122" height="12.5" rx="2" fill="#fff" fill-opacity=".4" stroke="#8a877f" stroke-width=".5"/>${strip}`
      + `<rect x="11.5" y="78" width="122" height="57.5" rx="5" fill="#000" fill-opacity=".03"/><rect x="13.3" y="79.8" width="118.4" height="53.9" rx="3.6" fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".4" stroke-dasharray="1.6 1.2"/>${sockets}`
      + `<rect x="1.4" y="1.4" width="142.2" height="142.2" rx="6.6" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width=".35"/><rect x="1.8" y="1.8" width="141.4" height="141.4" rx="6.2" fill="none" stroke="#000" stroke-opacity=".05" stroke-width=".35"/>`
      + `</svg>`;
  }
  function passBacks() {
    let changed = false;
    $$(".pass-3d").forEach((pass) => {
      const pk = $(".pass-3d__back .pk", pass);
      if (!pk) return;
      const dates = ($$(".pass-3d__who span", pass)[1]?.textContent || "").replace(/\s+/g, " ").trim();
      const key = `${dates}|${new Date().getMonth()}|${ORDER.map((k) => (found.has(k) ? 1 : 0)).join("")}`;
      if (pk.dataset.key === key) return;
      pk.dataset.key = key;
      changed = true;
      const [from = "", to = ""] = dates.split(/\s+[–-]\s+/);
      pk.innerHTML = `<span class="pk__slot"></span>${backArt(dates)}<span class="pk__span"><span>${from}</span><span>${to}</span></span>`
        + `<span class="pk__board">${SOCKETS.map(([x, y], i) => `<i data-k="${ORDER[i]}" style="left:${x / 10}em;top:${y / 10}em">${found.has(ORDER[i]) ? art(ORDER[i]) : ""}</i>`).join("")}</span>`;
    });
    return changed;
  }
  // Round 7: once all seven are found, the pass wears them, pinned to its band like enamel pins, on both pages.
  function seen(el, fn) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: "0px 0px -15% 0px" });
    io.observe(el);
  }
  // Round 10: the 3D pass paints the pins into its card's print (pass3d-src/face.ts), so they swing with it; each change
  // asks its stage to reprint, and a fresh pinning gives the pass a small knock.
  const reprint = (band, fresh) => band.closest(".pass-stage")?.dispatchEvent(new CustomEvent("pass:print", { detail: { fresh } }));
  // Returns whether it asked for a reprint (round 11).
  function pins(fresh) {
    const all = found.size === ORDER.length;
    let asked = false;
    document.querySelectorAll(".pass-3d__band").forEach((band) => {
      let box = band.querySelector(".pins");
      if (!all) { if (box) { box.remove(); reprint(band, false); asked = true; } return; }
      if (box) return;
      asked = true;
      box = document.createElement("span");
      box.className = "pins";
      box.setAttribute("aria-hidden", "true");
      ORDER.forEach((k, n) => { const i = document.createElement("i"); i.style.setProperty("--k", n); i.innerHTML = art(k); box.append(i); });
      band.append(box);
      // Found further down the page, they are pinned on when the pass is next seen.
      if (fresh && !reduced) { box.classList.add("is-due"); reprint(band, false); seen(band, () => { box.classList.replace("is-due", "is-new"); reprint(band, true); }); }
      else reprint(band, false);
    });
    return asked;
  }
  receipt();

  // Opening is the deliberate move and takes its time; turning back is quicker.
  const OPEN = { bnp: 1150, joveen: 1000, optegra: 950, threshold: 1150, argus: 1000, flowtime: 1100, loader: 900 };
  const backs = [];
  $$("[data-under]").forEach((pic) => {
    const kind = pic.dataset.under, btn = $(".handle", pic), back = $(".under", pic);
    if (!btn || !back) return;
    const k = btn.dataset.obj;
    btn.insertAdjacentHTML("afterbegin", `<span class="handle__obj">${art(k)}</span>`);
    // BNP Paribas: the picture is the engine's projects, 14 by 5; each turns over in turn, outward from the chip.
    if (kind === "bnp") {
      const cells = document.createElement("div");
      cells.className = "flip-cells"; cells.setAttribute("aria-hidden", "true");
      for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) {
        const i = document.createElement("i");
        i.style.setProperty("--d", (Math.hypot((13 - c) / 13, (4 - r) / 4 * 0.45) / Math.hypot(1, 0.45)).toFixed(3));
        cells.append(i);
      }
      back.before(cells);
    }
    const front = [...pic.children].filter((el) => el !== btn && el !== back && !el.matches(".flip-cells, .lids"));
    let rv = 0, stop = () => {};
    const set = (v) => { rv = v; pic.style.setProperty("--rv", v.toFixed(3)); pic.classList.toggle("is-open", v > 0); };
    const go = (to, ms, curve, done) => {
      stop();
      const from = rv;
      stop = tween(Math.max(1, ms * Math.abs(to - from)), (t) => set(from + (to - from) * curve(t)), done);
    };
    const isOpen = () => btn.getAttribute("aria-expanded") === "true";
    // The object is the only way back (with Escape and the back itself), so its name says which way it turns.
    const nameEl = $(".sr-only", btn), lookName = nameEl?.textContent || "";
    const backName = lookName.replace(/^Look behind/, "Turn back");
    const open = (on) => {
      if (on === isOpen()) return;
      btn.setAttribute("aria-expanded", String(on));
      if (nameEl) nameEl.textContent = on ? backName : lookName;
      front.forEach((el) => { el.inert = on; });
      pic.classList.remove("is-shown");
      if (on) {
        // The reveal starts where the object sits in the picture, before it moves aside.
        const r = pic.getBoundingClientRect(), b = btn.getBoundingClientRect();
        pic.style.setProperty("--hx", `${(b.left + b.width / 2 - r.left).toFixed(0)}px`);
        pic.style.setProperty("--hy", `${(b.top + b.height / 2 - r.top).toFixed(0)}px`);
        pic.style.setProperty("--ph", `${r.height.toFixed(0)}px`);
        if (!found.has(k)) {
          found.add(k);
          try { sessionStorage.setItem("eb-d-found", JSON.stringify([...found])); } catch {}
          receipt();
          say(`Found the ${OBJ[k][0]}. ${found.size === ORDER.length ? `All ${ORDER.length} found.` : `${found.size} of ${ORDER.length}.`}`);
        }
        go(1, OPEN[kind], smooth, () => pic.classList.add("is-shown"));
      } else {
        go(0, OPEN[kind] * 0.5, ease);
      }
    };
    backs.push({ pic, btn, open, isOpen });
    btn.addEventListener("click", () => open(!isOpen()));
    back.addEventListener("click", () => { if (isOpen()) { open(false); btn.focus({ preventScroll: true }); } });
    // Under a mouse, resting on the object starts the turn, a little, and lets go.
    if (fine && !reduced) {
      btn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !isOpen()) go(0.07, 2600, ease); });
      btn.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !isOpen()) go(0, 2600, ease); });
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    backs.forEach(({ pic, btn, open, isOpen }) => {
      if (!isOpen()) return;
      const inside = pic.contains(document.activeElement);
      open(false);
      if (inside) btn.focus({ preventScroll: true });
    });
  });

  // Smaller discovery: pull the pass down like a light cord to switch the lights.
  const stage = $("[data-pull]");
  const pass = stage && $(".pass-3d", stage);
  const card = pass && $(".pass-3d__card", pass);
  const toggle = document.getElementById("theme-toggle");
  if (card && toggle) {
    // Round 14: the flat pass (reduced motion, ?still, no WebGL, a lost context) follows the 3D scene's one rule
    // (pass3d-src/scene.ts): only the card takes a touch (take.css), and a touch that starts on it is its own from the
    // first moment (touch-action: none, touchstart cancelled), so the page scrolls everywhere else and never from the card.
    // Let go within the slop, a tap turns it over; moved, the card is held, and pulled down past 0.3 of its width (77 px
    // at 390) the lights switch, once; let go, it springs back. A lift, a cancel, a second finger, the page scrolling,
    // the tab hidden or a second without a move all end it. Round 13's first-move claim (up scrolled, the rest pulled) is
    // gone: on Elias's iPhone it blocked scrolling beside the pass.
    const SLOP = 10, IDLE = 1000;
    let g = null, ghost = 0, self = false, dog = 0;
    const set = (v) => pass.style.setProperty("--pull", `${v.toFixed(1)}px`);
    const flat = () => stage.dataset.lanyard !== "3d";
    const finish = (lifted) => {
      const c = g;
      if (!c) return;
      g = null; clearInterval(dog); stage.classList.remove("is-pulling"); set(0);
      if (c.kind === "mouse") { try { if (card.hasPointerCapture(c.id)) card.releasePointerCapture(c.id); } catch {} }
      // A click the browser makes after a touch (or after a drag of the mouse) is not a second tap.
      if (c.kind === "touch" || c.moved) ghost = performance.now() + (c.kind === "touch" ? 800 : 400);
      // A touch's tap turns the card itself (its touchstart was cancelled, so no click comes); a mouse's click does.
      if (lifted && !c.moved && c.kind === "touch") { self = true; pass.click(); self = false; }
    };
    const letGo = () => finish(false);
    const begin = (kind, id, x, y) => {
      if (g) letGo();
      g = { kind, id, x0: x, y0: y, moved: false, clicked: false, last: performance.now(), scroll: scrollY };
      clearInterval(dog);
      dog = setInterval(() => { if (!g) clearInterval(dog); else if (g.moved && performance.now() - g.last > IDLE) letGo(); }, 200);
    };
    const drag = (x, y) => {
      if (!g) return;
      if (!flat()) return letGo();
      g.last = performance.now();
      const dx = x - g.x0, dy = y - g.y0, w = card.offsetWidth || 256;
      if (!g.moved && Math.hypot(dx, dy) > SLOP) { g.moved = true; stage.classList.add("is-pulling"); }
      if (!g.moved) return;
      set(Math.min(0.4 * w, Math.pow(Math.max(0, dy), 0.82)));
      if (!g.clicked && dy >= 0.3 * w && dy > Math.abs(dx)) { g.clicked = true; toggle.click(); }
    };
    const ours = (e) => g?.kind === "touch" ? [...e.changedTouches].find((t) => t.identifier === g.id) : null;
    card.addEventListener("touchstart", (e) => {
      if (!e.cancelable) return;
      e.preventDefault();
      if (e.touches.length > 1) return letGo();
      const t = e.changedTouches[0];
      if (t) begin("touch", t.identifier, t.clientX, t.clientY);
    }, { passive: false });
    card.addEventListener("touchmove", (e) => {
      if (e.cancelable) e.preventDefault();
      if (e.touches.length > 1) return letGo();
      const t = ours(e);
      if (t) drag(t.clientX, t.clientY);
    }, { passive: false });
    const touchEnd = (e) => { if (ours(e)) finish(e.type === "touchend"); };
    card.addEventListener("touchend", touchEnd);
    card.addEventListener("touchcancel", touchEnd);
    card.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch" || e.button) return;
      begin("mouse", e.pointerId, e.clientX, e.clientY);
      try { card.setPointerCapture(e.pointerId); } catch {}
    });
    card.addEventListener("lostpointercapture", (e) => { if (g?.kind === "mouse" && g.id === e.pointerId) letGo(); });
    addEventListener("pointermove", (e) => {
      if (g?.kind !== "mouse" || g.id !== e.pointerId) return;
      if (!(e.buttons & 1)) return finish(true);
      drag(e.clientX, e.clientY);
    });
    const up = (e) => { if (g?.kind === "mouse" && g.id === e.pointerId) finish(e.type === "pointerup"); };
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    addEventListener("touchstart", (e) => { if (g?.kind === "touch" && e.touches.length > 1) letGo(); }, { capture: true, passive: true });
    addEventListener("scroll", () => { if (g && Math.abs(scrollY - g.scroll) > 2) letGo(); }, { passive: true });
    addEventListener("blur", letGo);
    addEventListener("pagehide", letGo);
    document.addEventListener("visibilitychange", () => document.hidden && letGo());
    // The flip is the button's click (mount.js): a ghost click after a touch or a drag is not one.
    pass.addEventListener("click", (e) => { if (!self && performance.now() < ghost) e.preventDefault(); }, true);
    card.addEventListener("contextmenu", (e) => e.preventDefault());
    pass.addEventListener("dragstart", (e) => e.preventDefault());
  }

  // Smaller discovery: the receipt holds the seed. A new one reruns every engine on the page.
  $("[data-seed]")?.addEventListener("click", () => engines.forEach((run) => run()));

  // The Role story: the title sinks as the story takes over, and the certificate stands up as it arrives.
  const title = $(".story-c h1");
  if (title && !reduced) through($(".story-c"), (p) => title.style.setProperty("--out-p", clamp((p - 0.5) * 2).toFixed(3)));
  // The Role story's simulation: the scroll draws the walks, a hundred by the time the scene is whole. Pressing a
  // control hands it over.
  const simScene = $(".essay__scene--sim"), simCard = simScene && $("[data-sim]", simScene);
  if (simCard?.sim) {
    let manual = false;
    simCard.addEventListener("click", (e) => { if (e.target.closest("button")) manual = true; });
    simScene._on = (e) => { if (!manual) simCard.sim.set(100 * clamp((e - 0.3) / 0.6)); };
  }

  // ---- Round 5: Take D's header. ----
  const dh = $("[data-dh]");
  if (dh) {
    // The greeting's scene: drawn on arrival, then its one arrival plays; pressed, it plays again and says London's time.
    const greet = $(".dh__greet", dh), scene = $("#greeting-scene"), time = $(".dh__time > span", dh);
    $$("path, circle", scene).forEach((el) => el.setAttribute("pathLength", "1"));
    // app.js draws the scene without the parts its arrival moves; name them (the clock's minute hand, the moon).
    const h = new Date().getHours();
    if (h >= 12 && h < 17) scene.querySelectorAll(".scene__ink")[2]?.classList.add("scene__minute");
    if (h >= 22 || h < 5) scene.querySelector(".scene__ink")?.classList.add("scene__moon");
    const play = () => {
      if (reduced) return;
      greet.classList.remove("is-playing"); void greet.offsetWidth; greet.classList.add("is-playing");
      clearTimeout(play.t); play.t = setTimeout(() => greet.classList.remove("is-playing"), 1500);
    };
    if (arriving) begun.then(() => { greet.style.setProperty("--sd", `${at(240)}ms`); greet.classList.add("is-ready"); setTimeout(play, at(760)); });
    const london = () => {
      try { time.textContent = `It’s ${new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date())} here in London`; } catch {}
    };
    const setGreet = (on) => { greet.setAttribute("aria-expanded", String(on)); if (on) { london(); play(); say(time.textContent); } };
    greet.addEventListener("pointerenter", london);
    greet.addEventListener("click", () => setGreet(greet.getAttribute("aria-expanded") !== "true"));

    // The way around on a phone: the miniature opens the sections; choosing one, Escape, or a press elsewhere closes it.
    const mapBtn = $(".dh__map", dh), nav = $("#dh-nav");
    const isMap = () => mapBtn.getAttribute("aria-expanded") === "true";
    const setMap = (on, back) => {
      mapBtn.setAttribute("aria-expanded", String(on));
      nav.toggleAttribute("data-open", on);
      dh.classList.toggle("is-map", on);
      if (on) { dh.classList.remove("is-away"); setGreet(false); }
      if (!on && back) mapBtn.focus();
    };
    mapBtn.addEventListener("click", () => setMap(!isMap()));
    nav.addEventListener("click", (e) => { if (e.target.closest("a") && isMap()) setMap(false); });
    document.addEventListener("click", (e) => {
      if (isMap() && !dh.contains(e.target)) setMap(false);
      if (!greet.contains(e.target)) greet.setAttribute("aria-expanded", "false");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (isMap()) setMap(false, nav.contains(document.activeElement) || document.activeElement === mapBtn);
      greet.setAttribute("aria-expanded", "false");
    });
    matchMedia("(min-width: 900px)").addEventListener("change", (m) => { if (m.matches) setMap(false); });

    // Scrolling: pills once the page moves under it; away going down, back going up; away while the scene is held.
    // The miniature's line follows the page, and on the homepage the section in view is marked.
    const home = dh.dataset.page === "index";
    const secs = home ? ["work", "things-i-make", "how-i-work", "off-the-clock", "say-hello"].map((id) => document.getElementById(id)).filter(Boolean) : [];
    const links = $$("a[data-sec]", nav);
    let lastY = scrollY, away = false, queued = false;
    const update = () => {
      queued = false;
      const y = scrollY, H = dh.offsetHeight, max = document.documentElement.scrollHeight - innerHeight;
      dh.classList.toggle("is-scrolled", y > 2);
      dh.style.setProperty("--sp", clamp(y / Math.max(1, max)).toFixed(3));
      const dy = y - lastY; lastY = y;
      if (y <= H) away = false; else if (dy > 3) away = true; else if (dy < -3) away = false;
      const heldNow = y > H && holding() && held > 0 && held < 1;
      dh.classList.toggle("is-away", !isMap() && (away || heldNow));
      let cur = null;
      for (const s of secs) if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id;
      links.forEach((a) => (a.dataset.sec === cur ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current")));
    };
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", update);
    update();
  }

  // ============ Round 7: smaller discoveries, each made of the thing where it sits. ============
  // Each is a quiet control (a pencil, three words, the week, a date, the six months, two words) that does once what its
  // content is about, then rests. Reduced motion and ?still take each straight to its end state.
  const once = (el, cls, ms) => {
    if (reduced) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    clearTimeout(el["_" + cls]); el["_" + cls] = setTimeout(() => el.classList.remove(cls), ms);
  };
  // A span that acts as a button wraps with its sentence; Enter and Space press it.
  const pressable = (el, fn) => {
    el.addEventListener("click", fn);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(e); } });
  };

  // Write it down first: the pencil writes out the first line Threshold's PRD put down; pressed again, the habit returns.
  $$(".pencil").forEach((btn) => {
    const wd = btn.closest(".wd"), page = $(".writ__page", wd), said = $(".writ__said", wd);
    btn.addEventListener("click", () => {
      const on = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(on));
      wd.classList.toggle("is-written", on);
      page.setAttribute("aria-hidden", String(!on));
      said.setAttribute("aria-hidden", String(on));
      if (on) { once(wd, "is-writing", 1500); say(page.textContent.replace("Threshold’s PRD", " Threshold’s PRD,")); }
    });
  });

  // Where I'm headed: the statement holds its three strands. Press one of its three ends and it and its noun take the
  // strand's colour, and the strand's rule below draws again.
  const headed = $(".headed-c");
  if (headed) {
    const ends = $$(".hw", headed), strands = $$(".headed-c__parts > li", headed);
    ends.forEach((b) => pressable(b, () => {
      const s = Number(b.dataset.s), on = b.getAttribute("aria-pressed") !== "true";
      ends.forEach((x) => x.setAttribute("aria-pressed", String(on && x === b)));
      headed.dataset.lit = on ? s : "";
      strands.forEach((li, i) => li.classList.toggle("is-lit", on && i === s));
      if (on) { once(strands[s], "is-drawing", 1000); say($("h3", strands[s]).textContent); }
    }));
  }

  // The training week: choose a day (press, drag along the week, or the arrow keys) and its session is the workout;
  // its kit does one rep.
  const week = $(".otc-c__train .week-strip");
  if (week) {
    const tiles = $$("[data-day-tile]", week), train = week.closest(".otc-c__train");
    const head = $(".otc-c__k", train), title = $("#training-session"), sub = $("#training-sub");
    const todayIdx = (new Date().getDay() + 6) % 7;
    week.setAttribute("role", "radiogroup");
    title.setAttribute("aria-live", "polite");
    tiles.forEach((li) => { li.setAttribute("role", "radio"); li.setAttribute("aria-label", `${li.dataset.long}, ${li.dataset.session}`); });
    const KIT = {
      lift: '<g class="tw__kit"><path class="tw__bar" d="M5 24h38"/><rect x="9" y="14" width="5" height="20" rx="1.6"/><rect x="15.5" y="17.5" width="3.5" height="13" rx="1.2"/><rect x="34" y="14" width="5" height="20" rx="1.6"/><rect x="29" y="17.5" width="3.5" height="13" rx="1.2"/></g>',
      bike: '<g class="tw__kit"><circle cx="24" cy="24" r="16.5" class="tw__line"/><path class="tw__blade" d="M24 24c-2.5-5-1.5-10.5 3-13.5 2 4.6.6 10-3 13.5zM24 24c5.5.4 9.6 4.2 10.2 9.6-5 .4-9.4-3-10.2-9.6zM24 24c-3 4.6-8.2 6.6-13.2 4.6 2-4.6 7.2-6.6 13.2-4.6z"/><circle cx="24" cy="24" r="2.6"/></g>',
      rope: '<rect x="9.5" y="3" width="6" height="12" rx="2.4"/><rect x="32.5" y="3" width="6" height="12" rx="2.4"/><g class="tw__kit"><path class="tw__line tw__arc" d="M12.5 14C12.5 46 35.5 46 35.5 14"/></g>',
    };
    const kitOf = (s) => (/rope/i.test(s) ? "rope" : /bike/i.test(s) ? "bike" : "lift");
    const glyph = document.createElement("span");
    glyph.className = "tw"; glyph.setAttribute("aria-hidden", "true");
    train.append(glyph);
    let cur = -1;
    const pick = (i, { play = true, focus = false } = {}) => {
      if (focus) tiles[i].focus();
      if (i === cur) return;
      cur = i;
      tiles.forEach((li, k) => { li.setAttribute("aria-checked", String(k === i)); li.tabIndex = k === i ? 0 : -1; });
      const li = tiles[i], kit = kitOf(li.dataset.session), today = i === todayIdx;
      title.textContent = li.dataset.session;
      head.textContent = today ? "Today’s workout" : `${li.dataset.long}’s workout`;
      sub.textContent = today ? `Today (${li.dataset.long}), from my training week` : `${li.dataset.long}, from my training week`;
      glyph.dataset.kit = kit; glyph.dataset.move = /lower/i.test(li.dataset.session) ? "squat" : kit === "lift" ? "press" : kit;
      if (glyph.dataset.drawn !== kit) { glyph.dataset.drawn = kit; glyph.innerHTML = `<svg viewBox="0 0 48 48" focusable="false">${KIT[kit]}</svg>`; }
      if (play) once(glyph, "is-going", 1300);
    };
    pick(todayIdx, { play: false });
    week.addEventListener("click", (e) => { const li = e.target.closest("[data-day-tile]"); if (li) { const i = tiles.indexOf(li); if (i === cur) once(glyph, "is-going", 1300); else pick(i); } });
    week.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (step) { e.preventDefault(); pick((cur + step + 7) % 7, { focus: true }); }
      else if (e.key === "Home" || e.key === "End") { e.preventDefault(); pick(e.key === "Home" ? 0 : 6, { focus: true }); }
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); once(glyph, "is-going", 1300); }
    });
    // Dragged along, the week follows the finger (the strip lets the page scroll up and down).
    let dragging = false;
    week.addEventListener("pointerdown", () => { dragging = true; });
    week.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const li = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-day-tile]");
      if (li && week.contains(li)) pick(tiles.indexOf(li));
    });
    for (const t of ["pointerup", "pointercancel"]) addEventListener(t, () => { dragging = false; });
  }

  // This week in history: the date is a calendar leaf. Turned back, it is 19 September 1783: the November picture steps
  // aside and who flew first stands under the entry (round 8: never drawn into the November balloon).
  const leaf = $(".leaf");
  if (leaf) {
    const fig = leaf.closest("figure"), src = $(".otc-c__src", fig), src0 = src.textContent;
    const now = $(".leaf__d--now", leaf), then = $(".leaf__d--then", leaf), sr = $(".sr-only", leaf);
    leaf.addEventListener("click", () => {
      const on = leaf.getAttribute("aria-pressed") !== "true";
      leaf.setAttribute("aria-pressed", String(on));
      fig.classList.toggle("is-before", on);
      now.setAttribute("aria-hidden", String(on)); then.setAttribute("aria-hidden", String(!on));
      sr.textContent = on ? ", two months earlier" : ", and who flew before";
      $(".leaf__now", fig).setAttribute("aria-hidden", String(on));
      $(".leaf__then", fig).setAttribute("aria-hidden", String(!on));
      // The site's own words for a fact it keeps rather than fetches.
      src.textContent = on ? "From the archive · Image: Wikimedia Commons" : src0;
      once(fig, "is-turning", 1600);
      if (on) say(`19 September 1783. ${$(".leaf__then", fig).textContent}`);
    });
  }

  // The Role story: hold on to the six months. They run from July 2025; at six, production code; held on, to now.
  const h6 = $(".hold6");
  if (h6) {
    const strip = $(".months", h6), live = $("[data-hold6-live]");
    const d = new Date(), total = Math.max(7, (d.getFullYear() - 2025) * 12 + d.getMonth() - 6 + 1);
    for (let k = 0; k < total; k++) { const i = document.createElement("i"); if (k === 5) i.className = "is-six"; if (k === total - 1) i.classList.add("is-now"); strip.append(i); }
    let n = 0, to = 6, timer = null, held = false;
    const show = (v) => {
      n = v;
      [...strip.children].forEach((i, k) => i.classList.toggle("is-on", k < v));
      h6.classList.toggle("is-six", v >= 6); h6.classList.toggle("is-now", v >= total);
    };
    const tell = () => { live.textContent = n >= total ? "July 2025 to now." : "Six months: production code."; };
    const run = (from) => {
      clearInterval(timer); show(from);
      if (reduced) { show(to); tell(); return; }
      timer = setInterval(() => {
        if (n === 6 && held) to = total;
        if (n >= to) { clearInterval(timer); timer = null; h6.classList.remove("is-running"); tell(); return; }
        show(n + 1);
      }, 105);
      h6.classList.add("is-running");
    };
    show(6);
    h6.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      held = true; to = reduced ? total : 6;
      try { h6.setPointerCapture(e.pointerId); } catch {}
      run(reduced ? 6 : 0);
    });
    const letGo = () => { if (!held) return; held = false; if (n >= 6 && timer) to = n; };
    h6.addEventListener("pointerup", letGo);
    h6.addEventListener("pointercancel", letGo);
    h6.addEventListener("contextmenu", (e) => e.preventDefault());
    // From the keyboard: the first press runs on to now, the next back through the six months.
    h6.addEventListener("click", (e) => { if (e.detail) return; held = false; if (n >= total) { to = 6; run(0); } else { to = total; run(n); } });
  }

  // The Role story: try skipping ahead and the workflow takes its phases in order, each as its own stage.
  const skipBtn = $(".skip__btn");
  if (skipBtn) {
    const li = skipBtn.closest("li"), phases = $$(".ph", li), live = $("[data-skip-live]", li);
    let timers = [];
    pressable(skipBtn, () => {
      timers.forEach(clearTimeout); timers = [];
      phases.forEach((p) => p.classList.remove("is-done"));
      once(skipBtn, "is-held", 500);
      phases.forEach((p, k) => { const go = () => p.classList.add("is-done"); if (reduced) go(); else timers.push(setTimeout(go, 380 + k * 420)); });
      live.textContent = "";
      requestAnimationFrame(() => { live.textContent = "In order: grill the problem, plan, build test-first, self-review, then a health review."; });
    });
  }

  // The Role story: the two execution paths. Run them and the same tests land on each, CPU, then GPU.
  const runs = $(".runs");
  if (runs) {
    const live = $("[data-runs-live]");
    pressable(runs, () => {
      runs.classList.add("is-run");
      once(runs, "is-running", 1500);
      live.textContent = "";
      requestAnimationFrame(() => { live.textContent = "The same tests, on CPU and on GPU."; });
    });
  }

  // ============ Round 9. ============
  // Section headings: the one whose section you are in carries the header's cobalt "here" line under its drawing.
  const secHs = $$("h2.sec-h");
  if (secHs.length) {
    let queuedHere = false;
    const here = () => {
      queuedHere = false;
      let cur = null;
      for (const h of secHs) if (h.getBoundingClientRect().top < innerHeight * 0.45) cur = h;
      secHs.forEach((h) => h.classList.toggle("is-here", h === cur));
    };
    addEventListener("scroll", () => { if (!queuedHere) { queuedHere = true; requestAnimationFrame(here); } }, { passive: true });
    addEventListener("resize", here);
    here();
  }
  registerAssembly();
})();
