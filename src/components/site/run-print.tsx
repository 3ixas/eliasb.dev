"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { offTheClock } from "@/content/stretch/off-the-clock";
import { siteCopy } from "@/content/stretch/site-copy";

const { photo, photoCaption } = offTheClock.training;

/** The most it is enlarged, the room left round it, and how far the page can be scrolled before it goes back, in px. */
const MOST = 4.4;
const ROOM = { across: 20, down: 24 } as const;
const SCROLLS = 60;

/**
 * The running photo as a small print leaning on the calendar, its caption written on its white edge (calm climb). Pressed,
 * it comes up large where it is and straightens; pressed again, or with Escape, a press beside it or a scroll, it goes back.
 * It is one button throughout, so focus never moves. `writing` is the caption, drawn on the server.
 */
export function RunPrint({ writing }: { writing: ReactNode }) {
  const button = useRef<HTMLButtonElement>(null);
  const print = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  /** The larger file is asked for when it is about to be wanted. */
  const [wanted, setWanted] = useState(false);

  const bring = () => {
    const thing = button.current!.closest<HTMLElement>(".still__thing")!;
    const box = thing.getBoundingClientRect();
    const [wide, high] = [thing.offsetWidth, thing.offsetHeight];
    const scale = Math.min((window.innerHeight - ROOM.down * 2) / high, (document.documentElement.clientWidth - ROOM.across * 2) / wide, MOST);
    const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
    const reach = (wide * scale) / 2 + ROOM.across;
    const to = [Math.max(reach, Math.min(document.documentElement.clientWidth - reach, x)) - x, window.innerHeight / 2 - y];
    // It moves inside a thing that leans, so the way there is turned back by as much.
    const lean = new DOMMatrix(getComputedStyle(thing).transform);
    const turn = Math.atan2(lean.b, lean.a);
    const across = to[0] * Math.cos(turn) + to[1] * Math.sin(turn);
    const down = to[1] * Math.cos(turn) - to[0] * Math.sin(turn);
    print.current!.style.transform = `translate(${across.toFixed(1)}px, ${down.toFixed(1)}px) rotate(${((-turn * 180) / Math.PI).toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    setWanted(true);
    setOpen(true);
  };
  const back = () => {
    print.current?.style.removeProperty("transform");
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const from = window.scrollY;
    const key = (event: KeyboardEvent) => event.key === "Escape" && back();
    const press = (event: PointerEvent) => !button.current?.contains(event.target as Node) && back();
    const scroll = () => Math.abs(window.scrollY - from) > SCROLLS && back();
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", press);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", back);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", press);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", back);
    };
  }, [open]);

  return (
    <button
      ref={button}
      type="button"
      className="print"
      aria-expanded={open}
      aria-label={siteCopy.larger.name(`${photo.alt}: ${photoCaption}`)}
      onClick={() => (open ? back() : bring())}
      onPointerEnter={() => setWanted(true)}
      onFocus={() => setWanted(true)}
    >
      <span ref={print} className="print__paper">
        <Image src={photo.src} alt="" width={photo.width} height={photo.height} sizes={wanted ? "640px" : "142px"} draggable={false} />
        {writing}
      </span>
    </button>
  );
}
