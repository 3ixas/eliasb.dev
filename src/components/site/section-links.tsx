"use client";

import { useEffect, useId, useRef, useState } from "react";
import { sectionMarks } from "@/components/parts/section-marks";
import { breakpoints } from "@/components/site/breakpoints";
import type { SectionAnchor } from "@/components/site/sections";
import { useSectionInView } from "@/components/site/use-section-in-view";

type Props = { home: boolean; label: string; menuLabel: string; sections: readonly { id: SectionAnchor; label: string }[] };

/** The page in miniature (DESIGN.md "The header"): its pictures in their colours, and a cobalt line where you are. */
function PageMiniature() {
  return (
    <svg viewBox="0 0 22 30" aria-hidden="true" focusable="false">
      <rect className="miniature__page" x="1" y="1" width="20" height="28" rx="3.5" />
      <rect className="mark--bnp" x="4" y="5" width="10" height="3" rx="1" />
      <rect className="mark--joveen" x="9" y="9.5" width="9" height="2.5" rx="1" />
      <rect className="mark--optegra" x="4" y="13" width="8" height="2.5" rx="1" />
      <rect className="mark--threshold" x="8" y="16.5" width="10" height="3" rx="1" />
      <rect className="mark--argus" x="4" y="20.5" width="9" height="2.5" rx="1" />
      <rect className="mark--flowtime" x="10" y="24" width="8" height="2.5" rx="1" />
      <path className="miniature__here" d="M2.5 4h17" />
    </svg>
  );
}

/**
 * The header's links to the homepage's sections, and the menu, which holds them under 900 px (DESIGN.md "The header").
 * The links are in the server HTML and show without script (shell.css hides them only once the boot script has marked
 * the page `data-script`). The menu's button is the page in miniature, named "Menu" with no word on screen; it opens the
 * sections as rows, each with its section's small drawing. While open, Tab stays within the button and the rows;
 * Escape, a press elsewhere or choosing a row closes it, and Escape gives focus back to the button.
 */
export function SectionLinks({ home, label, menuLabel, sections }: Props) {
  const [ids] = useState(() => sections.map(({ id }) => id));
  const current = useSectionInView(ids, home);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const navId = useId();

  useEffect(() => {
    if (!open) return;
    const close = (giveBack: boolean) => {
      setOpen(false);
      if (giveBack) button.current?.focus();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") return close(true);
      if (event.key !== "Tab" || !button.current || !nav.current) return;
      // Focus stays within the menu: from the last row Tab goes back to the button, and from the button Shift+Tab to the last row.
      const stops = [button.current, ...nav.current.querySelectorAll<HTMLElement>("a")];
      const at = stops.indexOf(document.activeElement as HTMLElement);
      const next = at === -1 ? 0 : (at + (event.shiftKey ? -1 : 1) + stops.length) % stops.length;
      event.preventDefault();
      stops[next].focus();
    };
    const onPress = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!nav.current?.contains(target) && !button.current?.contains(target)) close(false);
    };
    // Widening past the menu shows the links anyway; the menu should not be found open on the way back.
    const narrow = window.matchMedia(breakpoints.menu);
    const onWiden = () => !narrow.matches && close(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    narrow.addEventListener("change", onWiden);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
      narrow.removeEventListener("change", onWiden);
    };
  }, [open]);

  return (
    <>
      <button ref={button} type="button" className="menu-button" aria-expanded={open} aria-controls={navId} onClick={() => setOpen(!open)}>
        <PageMiniature />
        <span className="sr-only">{menuLabel}</span>
      </button>
      <nav ref={nav} id={navId} aria-label={label} className="site-nav" data-open={open || undefined}>
        <ul>
          {sections.map(({ id, label: name }) => (
            <li key={id} data-to={id}>
              <a href={home ? `#${id}` : `/#${id}`} aria-current={current === id ? "location" : undefined} onClick={() => setOpen(false)}>
                <span className="site-nav__mark" aria-hidden="true">
                  {sectionMarks[id]}
                </span>
                <span>{name}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
