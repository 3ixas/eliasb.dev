// PROTOTYPE · Work archive options round: the three smaller projects' scenes. Each picture's stages read --a (0 to 1);
// take.js writes it from the scroll in o1, and ARC.play() runs it over time in o2 and o3. Each scene's own object runs
// its performance again. Reduced motion and ?still: everything at its end state, a press changes nothing visible.
(() => {
  const { reduced, tween } = window.EB;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const say = (text) => { const live = document.getElementById("live-status"); if (live) { live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); } };
  const stops = new WeakMap();
  const set = (pic, v) => pic.style.setProperty("--a", v.toFixed(3));
  // Runs the picture's stages from `from` to 1 over ms (scaled by what is left), then leaves it whole.
  function play(pic, from = 0, ms = 2400, done) {
    stops.get(pic)?.();
    if (reduced) { set(pic, 1); done?.(); return; }
    set(pic, from);
    stops.set(pic, tween(Math.max(1, ms * (1 - from)), (t) => set(pic, from + (1 - from) * t), done));
  }
  // Where each scene's performance starts, what it does, and what is said when it is done (the screenshots' own words).
  const SCENES = {
    hs: { from: 0.4, ms: 1800, said: "Coming up: John’s birthday dinner." },
    ret: { from: 0.26, ms: 2200, said: "201. Counterparty limit breach." },
    apl: { from: 0.36, ms: 3000, said: "Professor Past: Ah, ancient Egypt!" },
  };
  $$("[data-replay]").forEach((btn) => btn.addEventListener("click", () => {
    const pic = btn.closest("[data-scene]"), s = SCENES[pic?.dataset.scene];
    if (!s) return;
    pic.classList.remove("is-sent"); void pic.offsetWidth; pic.classList.add("is-sent");
    play(pic, s.from, s.ms, () => { pic.classList.remove("is-sent"); });
    say(s.said);
  }));
  window.ARC = { play, set, say, SCENES };
})();
