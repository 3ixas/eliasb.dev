"use client";

import { startTransition, useEffect, useRef, useState, type ComponentType } from "react";
import { whenIdle } from "@/components/parts/when-idle";
import { calmVariant, useCalmVariant } from "@/components/parts/calm";

/** The pass's code comes when the end of the page is this near, so it hangs there before it is seen. */
const NEAR = "300% 0px";

/**
 * Where the visitor's own pass hangs at the end of the homepage (calm climb): room kept for it, and then the pass
 * (guest-pass.tsx). If its code never comes the section closes over the room, as it stands on every other page (ending.css).
 * `visitor` is a number to show instead of this browser's own, for the fixture.
 */
export function GuestPassSlot({ visitor }: { visitor?: number | null }) {
  const slot = useRef<HTMLDivElement>(null);
  const variant = useCalmVariant();
  const [Pass, setPass] = useState<ComponentType<{ visitor?: number | null }> | null>(null);

  useEffect(() => {
    const here = slot.current;
    if (!here || calmVariant() === 0) return;
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("@/components/site/guest-pass").then(
          // Mounted in a quiet moment and in a transition, three screens ahead, so building it never takes a frame of the scroll.
          ({ GuestPass }) => whenIdle(() => gone || startTransition(() => setPass(() => GuestPass))),
          () => here.closest("section")?.setAttribute("data-pass", "none"),
        );
      },
      { rootMargin: NEAR },
    );
    near.observe(here);
    return () => {
      gone = true;
      near.disconnect();
    };
  }, [variant]);

  if (variant === 0) return null;
  return (
    <div ref={slot} className="guest">
      {Pass && <Pass visitor={visitor} />}
    </div>
  );
}
