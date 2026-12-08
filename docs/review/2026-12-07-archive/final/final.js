// PROTOTYPE · the final Work archive. take.js assembles every plate from the scroll and archive.js runs the scenes'
// replays, exactly as in option 1. This file draws the timeline:
//  1. The strand's course, from the layout (offsets, never transforms or the viewport's height, so a second call gives
//     the same path and nothing accumulates on resize): pinned at the top, threaded through each year's tag, then down
//     between each project's picture and its words (wide) or down the lane its picture leaves open (narrow).
//  2. The reading: the ink follows a line two thirds down the screen; as it reaches a tag the tag swings and its air
//     comes up; as it reaches a project, the project's knot and stitch take its colour, and so does its tile on the tag.
//  3. The layout test repeats Take D's three plates, whose controls take.js wires only once; the copies are wired here.
(() => {
  const { reduced, clamp, tween, ease } = window.EB;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const NS = "http://www.w3.org/2000/svg";
  const tl = $("[data-tl]");
  if (!tl) return;
  const svg = $(".tl__line", tl), bed = $(".tl__bed", svg), ink = $(".tl__ink", svg), grad = $(".tl__grad", svg);
  const ties = $(".tl__ties", svg), pin = $(".tl__pin", svg), end = $(".tl__end", svg);
  ink.setAttribute("stroke", `url(#${grad.id})`);
  const narrow = matchMedia("(max-width: 1024px)");
  const years = $$(".yr", tl).map((sec) => ({ head: $("[data-yr]", sec), tag: $(".yr__tag", sec), tiles: $$(".yr__tiles i", sec), plates: $$("[data-plate]", sec) }));

  // Position in the timeline's own box, from offsets: layout only.
  const pos = (el) => { let x = 0, y = 0; for (let e = el; e && e !== tl; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y]; };
  const f = (v) => v.toFixed(1);

  let L = 1, table = [[0, 0]], knots = [], tags = [], built = "";
  // A cubic's length and its y-to-length samples, worked out here so the scroll needs no path queries.
  const cubic = (p0, p1, p2, p3, out, at) => {
    let [px, py] = p0, len = at;
    for (let k = 1; k <= 24; k++) {
      const t = k / 24, u = 1 - t;
      const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
      const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
      len += Math.hypot(x - px, y - py); out.push([y, len]); [px, py] = [x, y];
    }
    return len;
  };

  // ---- 1. The course. ----
  const shape = () => {
    const W = tl.clientWidth, H = tl.offsetHeight, wide = !narrow.matches;
    const nodes = [];
    years.forEach((yr, yi) => {
      const [tx, ty] = pos(yr.tag);
      nodes.push({ tag: true, yi, x: tx + yr.tag.offsetWidth / 2, y: ty });
      yr.plates.forEach((plate, pi) => {
        const pic = $(".plate__pic", plate), [px, py] = pos(pic), pw = pic.offsetWidth, ph = pic.offsetHeight;
        const row = wide && plate.closest("[data-row]");
        const knotY = py + Math.min(ph * (wide ? 0.22 : 0.3), 130);
        if (row) {
          // A row: each picture hangs on its own stitch from a run of the strand across the top of the row.
          const bottom = pos(plate)[1] + plate.offsetHeight, hang = { pi, key: plate.dataset.key, x: px + pw * 0.5, top: py };
          const last = nodes[nodes.length - 1];
          if (last?.row === row) { last.bottom = Math.max(last.bottom, bottom); last.hangs.push(hang); return; }
          const [rx, ry] = pos(row);
          nodes.push({ yi, row, left: rx, right: rx + row.offsetWidth, lineY: ry + 26, bottom, hangs: [hang], knots: [] });
          return;
        }
        let x, edge, bottom;
        if (wide) {
          const textRight = pos($(".plate__text", plate))[0] > px;
          edge = textRight ? px + pw : px; x = edge + (textRight ? 26 : -26); bottom = py + ph;
        } else {
          const left = plate.dataset.lane === "l";
          edge = left ? px : px + pw; x = left ? px / 2 : (px + pw + W) / 2;
          bottom = pos(plate)[1] + plate.offsetHeight;
        }
        nodes.push({ yi, pi, x, top: py, bottom, knots: [{ pi, key: plate.dataset.key, y: knotY, edge }] });
      });
    });
    if (!nodes.length) return;
    const x0 = wide ? 10 : 12, out = [[0, 0]];
    let d = `M${f(x0)} 0`, at = 0, cur = [x0, 0], dir = 0;
    const C = (a, b, c) => { d += ` C${f(a[0])} ${f(a[1])} ${f(b[0])} ${f(b[1])} ${f(c[0])} ${f(c[1])}`; at = cubic(cur, a, b, c, out, at); cur = c; };
    const stops = [[0, "--s-yr"]];
    nodes.forEach((n, i) => {
      if (n.tag) {
        // Into the tag's loop travelling across, out of it the same way: the strand is pulled through the loop.
        const dy = n.y - cur[1], s = Math.sign(n.x - cur[0]) || 1, dx = Math.abs(n.x - cur[0]);
        C([cur[0], cur[1] + dy * 0.62], [n.x - s * Math.max(40, dx * 0.55), n.y], [n.x, n.y]);
        dir = s; n.len = at; stops.push([n.y, "--s-yr"]);
        return;
      }
      if (n.row) {
        // Down the row's open side nearer where the strand comes from (or, from a tag, the side it is already heading
        // for), a quarter turn into the run, through each hang point (a little lower each time, so the run always
        // falls), then out past the far end and down the other open side.
        const pics = $$(".plate__pic", n.row).map((p) => [pos(p)[0], pos(p)[0] + p.offsetWidth]);
        const laneL = (n.left + Math.min(...pics.map((p) => p[0]))) / 2, laneR = (n.right + Math.max(...pics.map((p) => p[1]))) / 2;
        const mid = (laneL + laneR) / 2, s = dir ? -dir : cur[0] <= mid ? 1 : -1;
        const hs = [...n.hangs].sort((a, b) => s * (a.x - b.x));
        hs.forEach((h, k) => { h.y = n.lineY + 4 + k * 16; });
        const inX = s > 0 ? laneL : laneR, turnY = n.lineY - 40, dx = Math.abs(inX - cur[0]);
        C(dir ? [cur[0] + dir * Math.max(40, dx * 0.55), cur[1]] : [cur[0], cur[1] + (turnY - cur[1]) * 0.55], [inX, cur[1] + (turnY - cur[1]) * 0.45], [inX, turnY]);
        C([inX, n.lineY - 16], [inX + s * 16, n.lineY], [inX + s * 40, n.lineY]);
        const first = hs[0], m0 = (first.x - (inX + s * 40)) / 2;
        C([inX + s * 40 + m0, n.lineY], [first.x - m0, first.y], [first.x, first.y]);
        for (let k = 1; k < hs.length; k++) { const a = hs[k - 1], b = hs[k], m = (b.x - a.x) / 2; C([a.x + m, a.y], [b.x - m, b.y], [b.x, b.y]); }
        const lastH = hs[hs.length - 1], ex = s > 0 ? laneR : laneL;
        C([lastH.x + (ex - lastH.x) * 0.6, lastH.y], [ex, lastH.y + 4], [ex, lastH.y + 40]);
        C([ex, lastH.y + 40 + (n.bottom - lastH.y) / 3], [ex, n.bottom - (n.bottom - lastH.y) / 3], [ex, n.bottom]);
        hs.forEach((h) => n.knots.push({ pi: h.pi, key: h.key, y: h.y, x: h.x, edge: h.top, down: true }));
        stops.push([n.lineY, "--s-yr"], [n.bottom, "--s-yr"]);
        dir = 0;
        return;
      }
      if (dir) {
        // Leaving a tag: across, then down into this project's line.
        const dx = Math.abs(n.x - cur[0]);
        C([cur[0] + dir * Math.max(40, dx * 0.55), cur[1]], [n.x, n.top - (n.top - cur[1]) * 0.62], [n.x, n.top]);
        dir = 0;
      } else if (i) {
        const g = n.top - cur[1];
        C([cur[0], cur[1] + g * 0.55], [n.x, n.top - g * 0.55], [n.x, n.top]);
      }
      // Down beside the project, with a little give in it.
      const h = n.bottom - n.top, sway = (n.pi % 2 ? -1 : 1) * Math.min(7, h * 0.02);
      C([n.x + sway, n.top + h / 3], [n.x - sway, n.bottom - h / 3], [n.x, n.bottom]);
      n.knots.forEach((k, j) => stops.push([j ? k.y : n.top, `--s-${k.key}`]));
      stops.push([n.bottom, `--s-${n.knots[n.knots.length - 1].key}`]);
    });
    const tail = Math.min(H - 8, cur[1] + 40);
    C([cur[0], cur[1] + 14], [cur[0], tail - 14], [cur[0], tail]);
    // Skip identical writes, so observers firing again cost nothing.
    const sig = d + stops.map((s) => s[0]).join(",") + H;
    if (sig === built) return;
    built = sig;
    L = at; table = out;
    bed.setAttribute("d", d); ink.setAttribute("d", d);
    ink.setAttribute("pathLength", L.toFixed(1));
    ink.style.strokeDasharray = `${L.toFixed(1)} ${L.toFixed(1)}`;
    grad.setAttribute("y2", String(H));
    grad.innerHTML = stops.map(([y, v]) => `<stop offset="${clamp(y / H).toFixed(4)}" style="stop-color: var(${v})"/>`).join("");
    pin.setAttribute("transform", `translate(${f(x0)} -1) scale(1.3)`);
    end.setAttribute("cx", f(cur[0])); end.setAttribute("cy", f(tail));
    // Knots and stitches.
    ties.textContent = "";
    knots = nodes.filter((n) => !n.tag).flatMap((n) => n.knots.map((k) => {
      const g = document.createElementNS(NS, "g"), ln = document.createElementNS(NS, "line"), c = document.createElementNS(NS, "circle");
      g.setAttribute("class", `k--${k.key}`);
      const kx = k.x ?? n.x, x2 = k.down ? kx : k.edge, y2 = k.down ? k.edge : k.y;
      ln.setAttribute("x1", f(kx)); ln.setAttribute("y1", f(k.y)); ln.setAttribute("x2", f(x2)); ln.setAttribute("y2", f(y2)); ln.style.setProperty("--len", Math.ceil(Math.hypot(x2 - kx, y2 - k.y)) + 1);
      c.setAttribute("cx", f(kx)); c.setAttribute("cy", f(k.y)); c.setAttribute("r", wide ? "6" : "5.5");
      g.append(ln, c); ties.append(g);
      return { g, y: k.y, tile: years[n.yi].tiles[k.pi], lit: null };
    }));
    tags = nodes.filter((n) => n.tag).map((n) => ({ head: years[n.yi].head, y: n.y, lit: null }));
    draw();
  };

  // ---- 2. The reading. ----
  const lenAt = (y) => {
    if (y <= 0) return 0;
    if (y >= table[table.length - 1][0]) return L;
    let lo = 0, hi = table.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (table[m][0] < y) lo = m; else hi = m; }
    const [y0, l0] = table[lo], [y1, l1] = table[hi];
    return l0 + (l1 - l0) * (y1 > y0 ? (y - y0) / (y1 - y0) : 1);
  };
  let intro = reduced ? 1 : 0;
  const draw = () => {
    let front = Infinity;
    if (!reduced) {
      const r = tl.getBoundingClientRect(), rest = document.documentElement.scrollHeight - innerHeight - scrollY;
      front = rest < 4 ? Infinity : (innerHeight * (narrow.matches ? 0.7 : 0.66) - r.top) * intro;
    }
    ink.style.strokeDashoffset = (L - lenAt(front)).toFixed(1);
    for (const k of knots) {
      const on = front >= k.y;
      if (on === k.lit) continue;
      k.lit = on; k.g.classList.toggle("is-lit", on); k.tile?.classList.toggle("is-lit", on);
    }
    for (const t of tags) {
      const on = front >= t.y;
      if (on === t.lit) continue;
      t.lit = on; t.head.classList.toggle("is-lit", on);
      if (on && !reduced) t.head.classList.add("is-swung");
    }
  };
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  addEventListener("load", shape);
  narrow.addEventListener?.("change", shape);
  document.fonts?.ready.then(shape);
  if ("ResizeObserver" in window) { const ro = new ResizeObserver(shape); ro.observe(tl); years.forEach((y) => ro.observe(y.tag)); }
  shape();
  // On arrival the ink runs down from the pin to where the reading is.
  if (!reduced) tween(1100, (t) => { intro = ease(t); draw(); });

  // ---- 3. The layout test's repeated copies of Take D's three plates. ----
  const copies = (sel) => $$(sel).slice(1);
  copies("[data-link]").forEach((plate) => {
    const keys = $$("[data-step]", plate), parts = $$(".link__part", plate), shots = $$("[data-shot]", plate);
    const set = (s) => {
      parts.forEach((p, i) => p.classList.toggle("is-on", i <= s));
      shots.forEach((img, i) => img.classList.toggle("is-on", i === s));
      plate.classList.toggle("is-answer", s === 2);
      keys.forEach((k, i) => k.setAttribute("aria-pressed", String(i === s)));
    };
    keys.forEach((k) => k.addEventListener("click", () => set(Number(k.dataset.step))));
    set(2);
  });
  copies("[data-flow]").forEach((plate) => {
    const range = $(".flow__range", plate), dial = $("[data-dial]", plate), MAX = 90, marks = [];
    if (dial) {
      dial.innerHTML = '<circle class="dial__face" cx="80" cy="80" r="76"/>';
      for (let k = 0; k < MAX; k++) {
        const a = (k + 0.5) * 2 * Math.PI / MAX, r0 = k % 5 === 4 ? 52 : 57, l = document.createElementNS(NS, "line");
        l.setAttribute("x1", (80 + Math.sin(a) * r0).toFixed(2)); l.setAttribute("y1", (80 - Math.cos(a) * r0).toFixed(2));
        l.setAttribute("x2", (80 + Math.sin(a) * 66).toFixed(2)); l.setAttribute("y2", (80 - Math.cos(a) * 66).toFixed(2));
        dial.append(l); marks.push(l);
      }
      dial.insertAdjacentHTML("beforeend", '<line class="dial__hand" x1="80" y1="80" x2="80" y2="30"/><circle class="dial__hub" cx="80" cy="80" r="5"/>');
    }
    const set = (v) => {
      const focus = Math.round(v), rest = Math.ceil(focus / 5);
      marks.forEach((m, k) => m.setAttribute("class", k < focus ? "is-f" : k < focus + rest ? "is-b" : ""));
      dial?.style.setProperty("--turn", `${(focus / MAX) * 360}deg`);
      $("[data-flow-focus]", plate).textContent = `${focus} min`;
      $("[data-flow-break]", plate).textContent = `${rest} min`;
      range.style.setProperty("--fill", `${((focus - 5) / 85) * 100}%`);
      range.setAttribute("aria-valuetext", `${focus} minutes of focus, a ${rest}-minute break`);
    };
    range.addEventListener("input", () => set(Number(range.value)));
    set(Number(range.value));
  });
  copies("[data-argus]").forEach((argus) => {
    const live = $("[data-argus-live]", argus), rows = $$(".stream__tags li", argus);
    $("[data-argus-new]", argus).addEventListener("click", () => {
      const li = rows.find((r) => r.classList.contains("is-stale")) || rows[rows.length - 1];
      $("[data-age]", li).textContent = "1 s"; li.classList.remove("is-stale"); li.style.setProperty("--left", "0.8");
      live.textContent = `${$(".tag__sym", li).textContent}: a new price of ${$("[data-p]", li).textContent} ${li.dataset.ccy}, unrealised P&L ${$("[data-v]", li).textContent}`;
    });
  });
})();
