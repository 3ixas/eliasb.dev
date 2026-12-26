"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { printSize, spineSize } from "@/components/site/cover-lettering";

/** The paperback's height in the scene's units, and the widths a real one comes in; a squarer cover makes a shorter book. */
const HIGH = 261;
const WIDE = { least: 148, most: 188 } as const;

/** Whether the cover's left edge, which the spine carries on, is light enough to be lettered dark. */
function lightEdge(cover: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 12;
  const ink = canvas.getContext("2d", { willReadFrequently: true });
  if (!ink) return false;
  ink.drawImage(cover, 0, 0, cover.naturalWidth * 0.1, cover.naturalHeight, 0, 0, 1, 12);
  const { data } = ink.getImageData(0, 0, 1, 12);
  let light = 0;
  for (let at = 0; at < data.length; at += 4) light += data[at] * 0.299 + data[at + 1] * 0.587 + data[at + 2] * 0.114;
  return light / 12 > 138;
}

/**
 * The book he is reading as a paperback standing on its tail, turned so its spine meets the light (calm climb). Its cover
 * is the live one and its spine carries the cover's own edge on round, so it suits any; the title is lettered along it when
 * it fits. Once the cover is here the book takes its shape and the spine's lettering its colour. With no cover it is bound
 * in cloth, its title and author on the front.
 */
export function Paperback({ title, author, cover }: { title: string; author: string; cover: { src: string; alt: string } | null }) {
  const book = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLImageElement>(null);
  const lettering = spineSize(title);

  // Read from the smallest file there is of the cover, off the page: asking the one that shows its size lays the page out again.
  useEffect(() => {
    const image = front.current;
    if (!image || !book.current) return;
    const { style, dataset } = book.current;
    const small = new window.Image();
    small.onload = () => {
      const shape = small.naturalWidth / small.naturalHeight;
      const wide = Math.min(WIDE.most, Math.max(WIDE.least, HIGH * shape));
      const high = Math.min(HIGH, wide / shape);
      style.setProperty("--wide", wide.toFixed(1));
      style.setProperty("--high", high.toFixed(1));
      if (spineSize(title, high / HIGH)) delete dataset.bare;
      else dataset.bare = "";
      dataset.edge = lightEdge(small) ? "light" : "dark";
    };
    small.src = image.srcset.split(" ")[0] || image.src;
    return () => {
      small.onload = null;
    };
  }, [cover?.src, title]);

  return (
    <div ref={book} className="book" data-bound={cover ? undefined : "cloth"}>
      <div className="book__box">
        {/* Seen only while the book is open (press-to-play.tsx): the page it falls open at, and the leaves that turn, title page first. */}
        <div className="book__leaves" aria-hidden="true">
          <i />
          <i />
          <i />
          <i>
            <span style={{ fontSize: `calc(${printSize(title, 104, 17)} * var(--u))` }}>{title}</span>
            <span>{author}</span>
          </i>
        </div>
        <div className="book__inside" aria-hidden="true" />
        <div className="book__front">
          {cover ? (
            <Image ref={front} src={cover.src} alt={cover.alt} width={158} height={261} sizes="158px" draggable={false} />
          ) : (
            <p className="book__print" aria-hidden="true">
              <span style={{ fontSize: `calc(${printSize(title, 116, 21)} * var(--u))` }}>{title}</span>
              <span style={{ fontSize: `calc(${printSize(author, 116, 15)} * var(--u))` }}>{author}</span>
            </p>
          )}
        </div>
        <div className="book__spine" aria-hidden="true">
          {cover && <Image src={cover.src} alt="" width={158} height={261} sizes="158px" draggable={false} />}
          {lettering && <span style={{ "--letter": lettering } as CSSProperties}>{title}</span>}
        </div>
        <div className="book__pages" />
      </div>
    </div>
  );
}
