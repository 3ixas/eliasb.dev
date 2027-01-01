import { useEffect, useRef, type RefObject } from "react";
import { smooth } from "@/components/parts/assembly";

/*
 * The Work archive's strand (DESIGN.md "The Work archive"), from the prototype (docs/review/2026-12-07-archive/final/
 * final.js). One strand runs from the pin under the title through each year's tag, then down past every project in that
 * year: from 1025 px in the gutter between each picture and its words, tied to the picture's edge with a knot; narrower,
 * down the lane each picture leaves open; and across the top of a busy year's rows, each picture hanging from its own
 * stitch. It inks in as the page is read, down to a line two thirds of the way down the screen: reaching a tag, the tag
 * swings (`data-swung`) and its glow rises (`data-lit`); reaching a project, its knot and stitch take its
 * colour (`data-lit`).
 *
 * The course is worked out from offsets, never transforms or the viewport's height, so it comes out the same however
 * often it is drawn, and again whenever the timeline's size changes. With reduced motion the strand is drawn whole and
 * everything on it lit; the stylesheet shows that state without script too, and switches to the reading's only once
 * `data-reading` is on the timeline.
 */

const NS = "http://www.w3.org/2000/svg";
const f = (value: number) => value.toFixed(1);
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

type Point = [number, number];
type Hang = { pi: number; key: string; x: number; top: number; y?: number };
type Knot = { pi: number; key: string; y: number; x?: number; edge: number; down?: boolean };
type Node =
  | { kind: "tag"; yi: number; x: number; y: number }
  | { kind: "row"; yi: number; row: Element; left: number; right: number; lineY: number; bottom: number; hangs: Hang[]; knots: Knot[] }
  | { kind: "entry"; yi: number; pi: number; x: number; top: number; bottom: number; knots: Knot[] };

/** Draws and reads the strand on the timeline `timeline`; `layout` names what is shown, so a filter redraws it. */
export function useStrand(timeline: RefObject<HTMLDivElement | null>, layout: string) {
  // The ink runs down from the pin once, on arrival; a filter redraws the strand already read.
  const arrived = useRef(false);
  useEffect(() => {
    const tl = timeline.current;
    const svg = tl?.querySelector(".tl__line");
    if (!tl || !svg) return;
    const q = <T extends Element>(selector: string, within: ParentNode = svg) => within.querySelector<T>(selector)!;
    const bed = q<SVGPathElement>(".tl__bed");
    const ink = q<SVGPathElement>(".tl__ink");
    const grad = q<SVGLinearGradientElement>("linearGradient");
    const ties = q<SVGGElement>(".tl__ties");
    const pin = q<SVGGElement>(".tl__pin");
    const end = q<SVGCircleElement>(".tl__end");
    const narrow = window.matchMedia("(max-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const years = [...tl.querySelectorAll(".yr")].map((section) => ({
      head: q<HTMLElement>("[data-yr]", section),
      tag: q<HTMLElement>(".yr__tag", section),
      entries: [...section.querySelectorAll<HTMLElement>("[data-entry]")],
    }));

    /** Where an element sits in the timeline's own box, from offsets: layout only. */
    const pos = (element: HTMLElement): Point => {
      let x = 0;
      let y = 0;
      for (let at: HTMLElement | null = element; at && at !== tl; at = at.offsetParent as HTMLElement | null) {
        x += at.offsetLeft;
        y += at.offsetTop;
      }
      return [x, y];
    };

    let length = 1;
    let table: Point[] = [[0, 0]];
    let knots: { g: SVGGElement; y: number; lit: boolean | null }[] = [];
    let tags: { head: HTMLElement; y: number; lit: boolean | null }[] = [];
    let built = "";

    // ---- The course ----
    const shape = () => {
      const width = tl.clientWidth;
      const height = tl.offsetHeight;
      const wide = !narrow.matches;
      const nodes: Node[] = [];
      years.forEach((year, yi) => {
        const [tx, ty] = pos(year.tag);
        nodes.push({ kind: "tag", yi, x: tx + year.tag.offsetWidth / 2, y: ty });
        year.entries.forEach((entry, pi) => {
          const pic = q<HTMLElement>(".plate__pic", entry);
          const [px, py] = pos(pic);
          const pw = pic.offsetWidth;
          const ph = pic.offsetHeight;
          const key = entry.dataset.key!;
          const row = wide ? entry.closest<HTMLElement>("[data-row]") : null;
          if (row) {
            // A row: each picture hangs on its own stitch from a run of the strand across the top of the row.
            const bottom = pos(entry)[1] + entry.offsetHeight;
            const hang = { pi, key, x: px + pw * 0.5, top: py };
            const last = nodes.at(-1);
            if (last?.kind === "row" && last.row === row) {
              last.bottom = Math.max(last.bottom, bottom);
              last.hangs.push(hang);
              return;
            }
            const [rx, ry] = pos(row);
            nodes.push({ kind: "row", yi, row, left: rx, right: rx + row.offsetWidth, lineY: ry + 26, bottom, hangs: [hang], knots: [] });
            return;
          }
          const knotY = py + Math.min(ph * (wide ? 0.22 : 0.3), 130);
          let x: number;
          let edge: number;
          let bottom: number;
          if (wide) {
            const textRight = pos(q<HTMLElement>(".plate__text", entry))[0] > px;
            edge = textRight ? px + pw : px;
            x = edge + (textRight ? 26 : -26);
            bottom = py + ph;
          } else {
            const left = entry.dataset.lane === "l";
            edge = left ? px : px + pw;
            // Down the middle of the lane the picture leaves, or, where it leaves none, the page's own margin beside it.
            const lane = left ? px : width - px - pw;
            const off = lane > 0 ? lane / 2 : -10;
            x = left ? off : width - off;
            bottom = pos(entry)[1] + entry.offsetHeight;
          }
          // Where the words stand over the picture, the strand is beside the project from its first word.
          const top = wide ? py : Math.min(py, pos(q<HTMLElement>(".plate__text", entry))[1]);
          nodes.push({ kind: "entry", yi, pi, x, top, bottom, knots: [{ pi, key, y: knotY, edge }] });
        });
      });
      if (!nodes.length) return;

      const x0 = wide ? 10 : 12;
      const samples: Point[] = [[0, 0]];
      let d = `M${f(x0)} 0`;
      let at = 0;
      let cur: Point = [x0, 0];
      let dir = 0;
      // Each cubic's length, sampled against its height, so the reading needs no path queries.
      const C = (a: Point, b: Point, c: Point) => {
        d += ` C${f(a[0])} ${f(a[1])} ${f(b[0])} ${f(b[1])} ${f(c[0])} ${f(c[1])}`;
        let [px, py] = cur;
        for (let k = 1; k <= 24; k++) {
          const t = k / 24;
          const u = 1 - t;
          const x = u * u * u * cur[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * c[0];
          const y = u * u * u * cur[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * c[1];
          at += Math.hypot(x - px, y - py);
          samples.push([y, at]);
          [px, py] = [x, y];
        }
        cur = c;
      };
      const stops: [number, string][] = [[0, "--s-yr"]];
      const tagYs: { yi: number; y: number }[] = [];
      nodes.forEach((n, i) => {
        if (n.kind === "tag") {
          // Into the tag's loop travelling across, and out of it the same way: the strand is pulled through the loop.
          const dy = n.y - cur[1];
          const s = Math.sign(n.x - cur[0]) || 1;
          const dx = Math.abs(n.x - cur[0]);
          C([cur[0], cur[1] + dy * 0.62], [n.x - s * Math.max(40, dx * 0.55), n.y], [n.x, n.y]);
          dir = s;
          tagYs.push({ yi: n.yi, y: n.y });
          stops.push([n.y, "--s-yr"]);
          return;
        }
        if (n.kind === "row") {
          // Down the row's open side nearer where the strand comes from (or, from a tag, the side it is heading for), a
          // quarter turn into the run, through each hang point (a little lower each time, so the run always falls), then
          // out past the far end and down the other open side.
          const pics = [...n.row.querySelectorAll<HTMLElement>(".plate__pic")].map((p): Point => [pos(p)[0], pos(p)[0] + p.offsetWidth]);
          const laneL = (n.left + Math.min(...pics.map((p) => p[0]))) / 2;
          const laneR = (n.right + Math.max(...pics.map((p) => p[1]))) / 2;
          const s = dir ? -dir : cur[0] <= (laneL + laneR) / 2 ? 1 : -1;
          const hs = [...n.hangs].sort((a, b) => s * (a.x - b.x));
          hs.forEach((h, k) => (h.y = n.lineY + 4 + k * 16));
          const inX = s > 0 ? laneL : laneR;
          const turnY = n.lineY - 40;
          const dx = Math.abs(inX - cur[0]);
          C(dir ? [cur[0] + dir * Math.max(40, dx * 0.55), cur[1]] : [cur[0], cur[1] + (turnY - cur[1]) * 0.55], [inX, cur[1] + (turnY - cur[1]) * 0.45], [inX, turnY]);
          C([inX, n.lineY - 16], [inX + s * 16, n.lineY], [inX + s * 40, n.lineY]);
          const first = hs[0];
          const m0 = (first.x - (inX + s * 40)) / 2;
          C([inX + s * 40 + m0, n.lineY], [first.x - m0, first.y!], [first.x, first.y!]);
          for (let k = 1; k < hs.length; k++) {
            const a = hs[k - 1];
            const b = hs[k];
            const m = (b.x - a.x) / 2;
            C([a.x + m, a.y!], [b.x - m, b.y!], [b.x, b.y!]);
          }
          const lastH = hs[hs.length - 1];
          const ex = s > 0 ? laneR : laneL;
          C([lastH.x + (ex - lastH.x) * 0.6, lastH.y!], [ex, lastH.y! + 4], [ex, lastH.y! + 40]);
          C([ex, lastH.y! + 40 + (n.bottom - lastH.y!) / 3], [ex, n.bottom - (n.bottom - lastH.y!) / 3], [ex, n.bottom]);
          hs.forEach((h) => n.knots.push({ pi: h.pi, key: h.key, y: h.y!, x: h.x, edge: h.top, down: true }));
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
        const h = n.bottom - n.top;
        const sway = (n.pi % 2 ? -1 : 1) * Math.min(7, h * 0.02);
        C([n.x + sway, n.top + h / 3], [n.x - sway, n.bottom - h / 3], [n.x, n.bottom]);
        n.knots.forEach((k, j) => stops.push([j ? k.y : n.top, `--s-${k.key}`]));
        stops.push([n.bottom, `--s-${n.knots[n.knots.length - 1].key}`]);
      });
      const tail = Math.min(height - 8, cur[1] + 40);
      C([cur[0], cur[1] + 14], [cur[0], tail - 14], [cur[0], tail]);

      // An unchanged course is left as it is, so observers firing again cost nothing.
      const signature = d + stops.map(([y]) => y).join(",") + height;
      if (signature === built) return;
      built = signature;
      length = at;
      table = samples;
      bed.setAttribute("d", d);
      ink.setAttribute("d", d);
      ink.setAttribute("pathLength", f(length));
      ink.style.strokeDasharray = `${f(length)} ${f(length)}`;
      grad.setAttribute("y2", String(height));
      grad.replaceChildren(
        ...stops.map(([y, colour]) => {
          const stop = document.createElementNS(NS, "stop");
          stop.setAttribute("offset", clamp01(y / height).toFixed(4));
          stop.style.setProperty("stop-color", `var(${colour})`);
          return stop;
        }),
      );
      pin.setAttribute("transform", `translate(${f(x0)} -1) scale(1.3)`);
      end.setAttribute("cx", f(cur[0]));
      end.setAttribute("cy", f(tail));

      // The knots and their stitches.
      knots = nodes.flatMap((n) =>
        n.kind === "tag"
          ? []
          : n.knots.map((k) => {
              const g = document.createElementNS(NS, "g");
              const line = document.createElementNS(NS, "line");
              const circle = document.createElementNS(NS, "circle");
              g.setAttribute("class", `k--${k.key}`);
              const kx = k.x ?? (n.kind === "entry" ? n.x : 0);
              const x2 = k.down ? kx : k.edge;
              const y2 = k.down ? k.edge : k.y;
              line.setAttribute("x1", f(kx));
              line.setAttribute("y1", f(k.y));
              line.setAttribute("x2", f(x2));
              line.setAttribute("y2", f(y2));
              line.style.setProperty("--len", String(Math.ceil(Math.hypot(x2 - kx, y2 - k.y)) + 1));
              circle.setAttribute("cx", f(kx));
              circle.setAttribute("cy", f(k.y));
              circle.setAttribute("r", wide ? "6" : "5.5");
              g.append(line, circle);
              return { g, y: k.y, lit: null };
            }),
      );
      ties.replaceChildren(...knots.map(({ g }) => g));
      tags = tagYs.map(({ yi, y }) => ({ head: years[yi].head, y, lit: null }));
      draw();
    };

    // ---- The reading ----
    const lengthAt = (y: number) => {
      if (y <= 0) return 0;
      if (y >= table[table.length - 1][0]) return length;
      let lo = 0;
      let hi = table.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (table[mid][0] < y) lo = mid;
        else hi = mid;
      }
      const [y0, l0] = table[lo];
      const [y1, l1] = table[hi];
      return l0 + (l1 - l0) * (y1 > y0 ? (y - y0) / (y1 - y0) : 1);
    };
    /** How far down it has been read: what is inked stays inked. */
    let read = 0;
    let intro = reduced.matches || arrived.current ? 1 : 0;
    const draw = () => {
      let front = Infinity;
      if (!reduced.matches) {
        // At the page's foot the whole strand is read.
        const rest = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
        front = read = rest < 4 ? Infinity : Math.max(read, (window.innerHeight * (narrow.matches ? 0.7 : 0.66) - tl.getBoundingClientRect().top) * intro);
      }
      ink.style.strokeDashoffset = f(length - lengthAt(front));
      for (const knot of knots) {
        const on = front >= knot.y;
        if (on === knot.lit) continue;
        knot.lit = on;
        knot.g.toggleAttribute("data-lit", on);
      }
      for (const tag of tags) {
        const on = front >= tag.y;
        if (on === tag.lit) continue;
        tag.lit = on;
        tag.head.toggleAttribute("data-lit", on);
        if (on && !reduced.matches) tag.head.setAttribute("data-swung", "");
      }
    };

    let queued = 0;
    const queue = () => {
      if (!queued) queued = requestAnimationFrame(() => ((queued = 0), draw()));
    };
    // Reduced motion coming on mid-visit inks the whole strand at once.
    const settle = () => {
      if (reduced.matches) intro = 1;
      tl.toggleAttribute("data-reading", !reduced.matches);
      draw();
    };
    tl.toggleAttribute("data-reading", !reduced.matches);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    narrow.addEventListener("change", shape);
    reduced.addEventListener("change", settle);
    // ResizeObserver fires its initial callback before first paint, avoiding a forced layout during route commits.
    const observer = new ResizeObserver(shape);
    observer.observe(tl);
    years.forEach(({ tag }) => observer.observe(tag));
    let alive = true;
    void document.fonts?.ready.then(() => alive && shape());

    // On arrival the ink runs down from the pin to where the reading is.
    let frame = 0;
    if (!reduced.matches && !arrived.current) {
      let start = -1;
      const run = (now: number) => {
        if (start < 0) start = now;
        const t = Math.min(1, (now - start) / 1100);
        intro = smooth(t);
        draw();
        if (t < 1) frame = requestAnimationFrame(run);
        else arrived.current = true;
      };
      frame = requestAnimationFrame(run);
    }

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(queued);
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      narrow.removeEventListener("change", shape);
      reduced.removeEventListener("change", settle);
    };
  }, [timeline, layout]);
}
