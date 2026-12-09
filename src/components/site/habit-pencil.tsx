"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Arrow } from "@/components/parts/panel";

/** How long the pencil takes to write the line out (habits.css). */
const WRITE_MS = 1300;

/**
 * Write it down first (DESIGN.md "Finds", the pencil): a pencil rests on the habit. Pressed, it writes out the first
 * line Threshold's PRD put down, with the link to the PRD under it, and a screen reader is told the line; pressed
 * again, the habit's own words return. Both sit in one cell, so turning between them moves nothing; the one not shown is
 * hidden (habits.css), so its link is never a Tab stop. With reduced
 * motion the line is there at once. Without script the habit's words show and the pencil does nothing.
 */
export function HabitPencil({ habit, note, name, quote, link, said }: { habit: string; note: string; name: string; quote: string; link: { label: string; href: string }; said: string }) {
  const [written, setWritten] = useState(false);
  const [writing, setWriting] = useState(false);
  const [status, setStatus] = useState("");
  const timer = useRef(0);
  const press = () => {
    const next = !written;
    setWritten(next);
    setStatus(next ? said : "");
    window.clearTimeout(timer.current);
    setWriting(next);
    if (next) timer.current = window.setTimeout(() => setWriting(false), WRITE_MS);
  };
  return (
    <div className="wd" data-written={written || undefined} data-writing={writing || undefined}>
      <h4>{habit}</h4>
      <button type="button" className="pencil" aria-pressed={written} onClick={press}>
        <span className="sr-only">{name}</span>
        <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path className="pencil__wood" d="M12 36 34.5 13.5l4 4L16 40z" />
          <path className="pencil__band" d="M34.5 13.5l2.2-2.2a2.8 2.8 0 0 1 4 0l0 0a2.8 2.8 0 0 1 0 4l-2.2 2.2z" />
          <path className="pencil__tip" d="M12 36l4 4-6.2 2.2z" />
          <path className="pencil__lead" d="M9.8 42.2l1.1-3.1 2 2z" />
          <path className="pencil__edge" d="M14 38 36.5 15.5" />
        </svg>
      </button>
      <div className="writ">
        <p className="writ__said" aria-hidden={written || undefined}>
          {note}
        </p>
        <div className="writ__page" aria-hidden={!written || undefined}>
          <p>{quote}</p>
          <Link className="text-link writ__link" href={link.href}>
            {link.label}
            <Arrow />
          </Link>
        </div>
      </div>
      <span className="sr-only" role="status">
        {status}
      </span>
    </div>
  );
}
