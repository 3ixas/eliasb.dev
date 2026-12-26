"use client";

import { useState } from "react";
import { PassLight } from "@/components/parts/pass-light";
import { PassCard } from "@/components/parts/staff-pass";
import { visitorPrint } from "@/components/site/visitor-print";
import { useVisitorNumber } from "@/components/site/visitor-count";
import { ordinal } from "@/components/site/visitor-number";
import { visitorPass as copy } from "@/content/stretch/site-copy";

const HANG = { state: "current", tilt: 1.2 } as const;

/**
 * The visitor's own pass (docs/design/DESIGN.md "Say hello"): the Staff pass itself, printed for whoever is reading. The
 * same card, strap, clip and hands (parts/staff-pass.tsx, parts/lanyard): it hangs in 3D, swings, turns over, comes off
 * its clip and switches the lights. It says which visitor they are when that is known, and since when: this month, which
 * is the one hole punched in its back. Loaded when the end of the page is near (guest-pass-slot.tsx).
 */
export function GuestPass({ visitor }: { visitor?: number | null }) {
  const own = useVisitorNumber();
  const number = visitor === undefined ? own : visitor;
  const [month] = useState(() => new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }));
  const role = number ? copy.nth(ordinal(number)) : copy.unknown;
  return (
    <PassLight key={role} className="guest__rail">
      <PassCard id="visitor-pass" name={copy.name(role)} record={visitorPrint.record} hang={HANG} bearer={{ name: copy.you, photo: visitorPrint.photo }} role={role} dates={copy.dates(month)} panel={visitorPrint.panel} />
    </PassLight>
  );
}
