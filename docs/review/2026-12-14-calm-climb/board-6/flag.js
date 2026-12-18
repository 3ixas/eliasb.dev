/*
 * Board 6, the flag: a bat-handle toggle switch on a brushed steel plate, beside a strip cut from the plotter sheet with
 * both paths drawn on it. Up, which is where it rests, feeds Live pricing along today's path (through the data file,
 * drawn dashed: no longer reliably there). Throw it down and the ink leaves that branch and runs the new path, through
 * the cache. The switch is one button (role=switch); the ink moves by clip-path only.
 *
 * Scroll lays it down: the strip slides in, the plate rises, the pencil is drawn, then today's path is inked. Backwards
 * too. Reduced motion: it rests finished and the switch changes without movement.
 */
"use strict";
(() => {
  const K = 2.9; // the strip's millimetres to the drawing's units
  const BR = { up: "M34 40C46 40 46 22 58 22H124C136 22 138 40 150 40", down: "M34 40C46 40 46 58 58 58H124C136 58 138 40 150 40" };
  const COMMON = "M12 40H34M150 40H168";
  let el, art, on = false, parts = {};

  /** The bat handle seen from above: a tapered shaft that flips through upright, and its ball, which travels with the tip. */
  const lever = () => `
    <g transform="translate(9 11)" filter="url(#b6-blur3)" opacity=".45" fill="#14110c">
      <path class="fl__flip" d="M-6 0L-4.2 -52L4.2 -52L6 0Z"/>
      <circle class="fl__tip" r="8"/>
    </g>
    <path class="fl__flip" d="M-6.2 0L-4.6 -53H4.6L6.2 0Z" fill="url(#b6-bat)" stroke="#3d4146" stroke-width=".9"/>
    <path class="fl__flip" d="M-3.4 -4L-2.6 -50" stroke="#fff" stroke-opacity=".85" stroke-width="1.6" stroke-linecap="round"/>
    <g class="fl__tip"><circle r="8.4" fill="url(#b6-dome)" stroke="#3d4146" stroke-width=".9"/><ellipse cx="-2.8" cy="-3.1" rx="3" ry="2.2" fill="#fff" opacity=".9"/></g>`;

  function draw() {
    const screw = (x, y, a) => `<g transform="translate(${x} ${y})"><circle r="7.4" fill="#000" opacity=".28" filter="url(#b6-soft)" transform="translate(1.2 1.6)"/><circle r="6.6" fill="url(#b6-dome)" stroke="#5a5f65" stroke-width=".7"/><path d="M-5 0H5" transform="rotate(${a})" stroke="#4a4e54" stroke-width="1.6" stroke-linecap="round"/><path d="M-5 .9H5" transform="rotate(${a})" stroke="#fff" stroke-opacity=".7" stroke-width=".6"/></g>`;
    const hex = Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i + Math.PI / 6; return `${(Math.cos(a) * 21).toFixed(2)},${(Math.sin(a) * 21).toFixed(2)}`; }).join(" ");
    return `
    <svg class="fl__art" viewBox="0 0 700 300" aria-hidden="true" focusable="false">
      <g class="fl__strip">
        <g transform="translate(176 34) rotate(.5) scale(${K})">
          <g class="fl__stripshadow"><rect x="1.5" y="2.6" width="180" height="80" fill="var(--cast)" filter="url(#b6-blur3)"/><rect x=".2" y=".5" width="180" height="80" fill="var(--contact)" filter="url(#b6-soft)"/></g>
          ${B6.paper(180, 80)}
          <g class="fl__pencil" fill="none" stroke="#8b8a82" stroke-width=".42" stroke-linecap="round">
            <path d="${COMMON}"/><path d="${BR.up}"/><path d="${BR.down}"/>
            <g transform="translate(87 16.5)"><path d="M0 0H6.2L9 2.8V11H0Z" fill="#f7f5ee" stroke-dasharray="1 .8"/><path d="M6.2 0V2.8H9" stroke-dasharray="1 .8"/></g>
            <g transform="translate(91 58)"><path d="M-5 -4V4A5 1.8 0 0 0 5 4V-4" fill="#f7f5ee"/><ellipse cy="-4" rx="5" ry="1.8" fill="#f7f5ee"/><path d="M-5 0A5 1.8 0 0 0 5 0"/></g>
          </g>
          <g class="fl__inkg" fill="none" stroke="#0b6a45" stroke-width=".85" stroke-linecap="round" filter="url(#b6-ink)">
            <path d="${COMMON}"/>
            <path class="fl__ink fl__ink--up" d="${BR.up}"/>
            <path class="fl__ink fl__ink--down" d="${BR.down}"/>
          </g>
          <circle cx="12" cy="40" r="1.7" fill="#0b6a45"/>
          <circle cx="168" cy="40" r="2.2" fill="#f7f5ee" stroke="#0b6a45" stroke-width=".7"/><circle cx="168" cy="40" r=".8" fill="#0b6a45"/>
        </g>
      </g>
      <g class="fl__plate">
        <rect x="26" y="74" width="122" height="196" rx="10" fill="var(--cast)" filter="url(#b6-blur3)" transform="translate(7 10)"/>
        <rect x="20" y="64" width="122" height="196" rx="10" fill="var(--contact)" filter="url(#b6-soft)" transform="translate(1 2)"/>
        <rect x="18" y="60" width="122" height="196" rx="10" fill="url(#b6-plate)" stroke="#6c7177" stroke-width="1"/>
        <rect x="18" y="60" width="122" height="196" rx="10" filter="url(#b6-fibre)" opacity=".5"/>
        <path d="M27 61.5H131" stroke="#fff" stroke-width="1.4" stroke-opacity=".9"/><path d="M19.5 70V246" stroke="#fff" stroke-width="1.2" stroke-opacity=".7"/>
        <path d="M30 254.5H128" stroke="#5b6066" stroke-width="1.2" stroke-opacity=".6"/>
        ${screw(79, 80, 28)}${screw(79, 236, -40)}
        <path d="M70 108H88" stroke="#3e4248" stroke-width="2" stroke-linecap="round"/><path d="M70 109.4H88" stroke="#fff" stroke-opacity=".8" stroke-width=".7"/>
        <circle cx="79" cy="207" r="3" fill="#3e4248"/><circle cx="79.4" cy="207.8" r="3" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".6"/>
        <g transform="translate(79 158)">
          <polygon points="${hex}" fill="#000" opacity=".3" filter="url(#b6-soft)" transform="translate(2 3)"/>
          <polygon points="${hex}" fill="url(#b6-beam)" stroke="#55595f" stroke-width=".9"/>
          <polygon points="${hex}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".8" transform="scale(.9)"/>
          <circle r="13.5" fill="url(#b6-bat)" stroke="#4b4f55" stroke-width=".9"/>
          <circle r="8.4" fill="#1a1c1f"/><circle r="8.4" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".8" transform="translate(.6 .8)"/>
          ${lever()}
        </g>
      </g>
    </svg>`;
  }

  function set(v, quiet) {
    on = v;
    el.toggleAttribute("data-on", on);
    parts.btn.setAttribute("aria-checked", String(on));
  }

  Board.section("flag", {
    init() {
      el = document.getElementById("flag-obj");
      el.classList.add("dir-a");
      el.innerHTML = `
        <div class="fl">
          ${draw()}
          <span class="fl__lab fl__lab--up">Live pricing · today’s path</span>
          <span class="fl__lab fl__lab--down">New path · no stale file · cached</span>
          <button class="fl__switch" type="button" role="switch" aria-checked="false" aria-label="New path · no stale file · cached"></button>
          <span class="fl__default">off by default</span>
        </div>
        <figcaption class="fl__cap">Protect the blast radius.</figcaption>`;
      parts = { btn: el.querySelector(".fl__switch"), strip: el.querySelector(".fl__strip"), plate: el.querySelector(".fl__plate"), pencil: el.querySelector(".fl__pencil"),
        inkg: el.querySelector(".fl__inkg"), labs: el.querySelectorAll(".fl__lab,.fl__default,.fl__cap"), lever: el.querySelector(".fl__lever") };
      parts.btn.addEventListener("click", () => set(!on));
    },
    frame(_top, env) {
      // 0 as its top meets the foot of the window, 1 once it stands well into view.
      const p = env.reduced ? 1 : Board.clamp((env.vh - _top) / (env.vh * 0.62));
      const s = (a, b) => Board.out(Board.span(p, a, b));
      const a = s(0, 0.4), b = s(0.12, 0.5), c = s(0.4, 0.72), d = s(0.68, 0.95);
      parts.strip.style.transform = `translate(${((1 - a) * 90).toFixed(1)}px, ${((1 - a) * 14).toFixed(1)}px) rotate(${((1 - a) * 3).toFixed(2)}deg)`;
      parts.plate.style.transform = `translateY(${((1 - b) * 70).toFixed(1)}px)`;
      parts.pencil.style.clipPath = `inset(-4px ${((1 - c) * 100).toFixed(1)}% -4px -4px)`;
      parts.inkg.style.clipPath = `inset(-4px ${((1 - d) * 100).toFixed(1)}% -4px -4px)`;
      el.style.setProperty("--d", d.toFixed(3));
      for (const l of parts.labs) l.style.opacity = s(0.55, 0.9).toFixed(3);
    },
  });
})();
