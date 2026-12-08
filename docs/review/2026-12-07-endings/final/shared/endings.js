// PROTOTYPE · Endings options round: shared by every page, after Take D's scripts.
// 1. Assembly ([data-end]): --a runs 0 to 1 as the thing climbs the screen, on Take D's timing (take.js "Round 6: when").
//    Unlike take.js, a thing already on screen when the page opens (an ending under a short page, the 404) plays in over
//    time instead of arriving whole. Reduced motion and ?still: --a = 1 from the first frame. Only --a is written, and it
//    is read by transforms, opacity and clips alone, so no layout depends on it.
// 2. Copy ([data-hcopy]): the site's CopyButton. 3. The visitor pass: the address asked for.
(() => {
  const root = document.documentElement;
  const reduced = root.classList.contains("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (v) => v * v * (3 - 2 * v);
  const say = (text) => { const live = document.getElementById("live-status"); if (live) { live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); } };
  function tween(ms, step, done) {
    let t0 = null, raf = 0;
    const f = (t) => { if (t0 === null) t0 = t; const p = clamp((t - t0) / ms); step(p); if (p < 1) raf = requestAnimationFrame(f); else done?.(); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }

  // ---- 1. Assembly. ----
  const items = $$("[data-end]").map((el) => ({ el, k: Number(el.dataset.end) || 0.55, delay: Number(el.dataset.endDelay) || 0, ms: Number(el.dataset.endMs) || 1500, v: -1 }));
  const write = (it, v) => {
    if (v === it.v) return;
    it.v = v;
    it.el.style.setProperty("--a", smooth(v).toFixed(3));
    it.el.classList.toggle("is-asm", v < 1);
    if (v === 1 && !it.whole) { it.whole = true; it.el.classList.add("is-whole"); it.el.dispatchEvent(new CustomEvent("end:whole")); }
  };
  const START = 0.94;
  const at = (it, r, vh, rest) => {
    const start = vh * START;
    let end = vh * (START - it.k * 0.82);
    end = Math.min(start - 80, Math.max(end, r.top - rest + 8));
    return clamp((start - r.top) / (start - end));
  };
  let queued = false;
  const tick = () => {
    queued = false;
    const vh = innerHeight, rest = root.scrollHeight - vh - scrollY;
    const rs = items.map((it) => it.el.getBoundingClientRect());
    items.forEach((it, i) => { if (!it.playing) write(it, it.done ? 1 : at(it, rs[i], vh, rest)); });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  const finish = (it) => { it.done = true; it.stop?.(); it.playing = false; write(it, 1); };
  document.addEventListener("focusin", (e) => items.forEach((it) => { if (it.v !== 1 && it.el.contains(e.target)) finish(it); }));
  if (reduced) items.forEach((it) => write(it, 1));
  else {
    // What is on screen at the start plays in once the words' faces are ready (Take D's dl-hold, 450 ms at most).
    const vh = innerHeight;
    const onScreen = items.filter((it) => it.el.getBoundingClientRect().top < vh * START && scrollY === 0 && !location.hash);
    onScreen.forEach((it) => { it.playing = true; write(it, 0); });
    const play = () => onScreen.forEach((it) => {
      const t = setTimeout(() => { it.stop = tween(it.ms, (p) => write(it, p), () => { it.playing = false; it.done = true; queue(); }); }, it.delay);
      it.stop = () => clearTimeout(t);
    });
    if (root.classList.contains("dl-hold")) {
      const mo = new MutationObserver(() => { if (!root.classList.contains("dl-hold")) { mo.disconnect(); play(); } });
      mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    } else play();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    addEventListener("load", queue);
    // The page can change height under a still scroll position (the fonts arriving, Take D's hold lifting) with no scroll
    // event, which left a reader who had jumped to the foot with a part-built ending in WebKit. Look again when it does.
    new ResizeObserver(queue).observe(document.body);
    document.fonts?.ready.then(queue);
    tick();
  }

  // ---- 2. Copy (src/components/site/copy-button.tsx): it morphs at once to "✓ Copied" before the clipboard answers,
  // says "Copied" once it has, and returns after two seconds; refused, it returns and selects the address instead. ----
  const CHECK = "✓︎";
  $$("[data-hcopy]").forEach((btn) => {
    const word = btn.querySelector("[data-hcopy-word]"), status = btn.nextElementSibling?.matches("[data-hcopy-status]") ? btn.nextElementSibling : null;
    const target = () => document.getElementById(btn.dataset.hcopyFor);
    let attempt = 0, timer = 0;
    const show = (on) => {
      btn.toggleAttribute("data-copied", on);
      word.innerHTML = on ? `<span class="hcopy__check" aria-hidden="true">${CHECK}</span> Copied` : "Copy";
    };
    const reset = (id) => { clearTimeout(timer); timer = setTimeout(() => { if (attempt === id) { show(false); if (status) status.textContent = ""; btn.dispatchEvent(new CustomEvent("hcopy:reset")); } }, 2000); };
    const fail = (id) => {
      if (attempt !== id) return;
      clearTimeout(timer); show(false);
      btn.dispatchEvent(new CustomEvent("hcopy:reset"));
      const t = target(), sel = getSelection();
      if (t && sel) sel.setBaseAndExtent(t, 0, t, t.childNodes.length);
    };
    btn.addEventListener("click", () => {
      const id = ++attempt, clip = navigator.clipboard;
      if (!clip?.writeText) return fail(id);
      let write;
      try { write = clip.writeText(btn.dataset.hcopy); } catch { return fail(id); }
      show(true);
      btn.dispatchEvent(new CustomEvent("hcopy:copied"));
      reset(id);
      write.then(() => { if (attempt !== id) return; if (status) status.textContent = "Copied"; reset(id); }, () => fail(id));
    });
  });

  // ---- 3. The visitor pass (src/components/site/visitor-pass.tsx): the address asked for, shortened in the middle to
  // 32 units (a wide character is two), struck through. The prototype has no real missing path, so it shows
  // /this-page-does-not-exist, or ?path=. Without script the pass prints no address. ----
  const LIMIT = 32;
  const wide = /[\p{Extended_Pictographic}ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦\u{20000}-\u{3FFFD}]/u;
  const units = (c) => (wide.test(c) ? 2 : 1);
  const fit = (chars, budget) => { const kept = []; for (const c of chars) { budget -= units(c); if (budget < 0) break; kept.push(c); } return kept; };
  const shortened = (address) => {
    const chars = Array.from(address);
    if (chars.reduce((n, c) => n + units(c), 0) <= LIMIT) return address;
    const half = Math.floor((LIMIT - 1) / 2);
    return `${fit(chars, half).join("")}…${fit([...chars].reverse(), half).reverse().join("")}`;
  };
  const decoded = (p) => { try { return decodeURI(p); } catch { return p; } };
  const asked = decoded(new URLSearchParams(location.search).get("path") || "/this-page-does-not-exist");
  $$("[data-asked]").forEach((el) => { el.textContent = shortened(asked); });
  $$("[data-pass-name]").forEach((el) => el.setAttribute("aria-label", `Visitor. ${asked}, struck through. Not on file.`));

  window.END = { reduced, tween, clamp, say, items };
})();
