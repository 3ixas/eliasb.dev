"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { calmVariant } from "@/components/parts/calm";

/**
 * Calm climb prototype: one of the opening's two marked phrases, drawn once. It is an `a` with no `href`, which is plain
 * text to the page and to assistive technology (the baseline's span), until a calm variant shows, when it becomes the
 * link to its section. Drawing the words once keeps the heading's text the sentence it is, with or without script.
 */
export function CalmLink({ className, href, children }: { className: string; href: string; children: ReactNode }) {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (calmVariant() > 0) link.current?.setAttribute("href", href);
  }, [href]);
  return (
    <a ref={link} className={className}>
      {children}
    </a>
  );
}
