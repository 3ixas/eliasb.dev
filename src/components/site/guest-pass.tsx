"use client";

import { useState } from "react";
import { PassLight } from "@/components/parts/pass-light";
import { PassCard } from "@/components/parts/staff-pass";
import { useVisitorNumber } from "@/components/site/visitor-count";
import { ordinal } from "@/components/site/visitor-number";
import { visitorPass as copy } from "@/content/stretch/site-copy";

/** Nobody's photo: a head and shoulders, drawn as a picture so the 3D card prints it as it prints his. */
const SILHOUETTE = {
  src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="352" height="426" viewBox="0 0 40 48.4"><g fill="#b3ab9d"><circle cx="20" cy="18" r="8.4"/><path d="M3 49c0-11 7.400-17.600 17-17.600S37 38 37 49z"/></g></svg>')}`,
  width: 352,
  height: 426,
};
const HANG = { state: "current", tilt: 1.2 } as const;
const PANEL = { field: "#2f4a8a", ink: "#f4f6fc" };
const RECORD = { short: copy.title, lanyard: "#233a70" };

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
      <PassCard id="visitor-pass" name={copy.name(role)} record={RECORD} hang={HANG} bearer={{ name: copy.you, photo: SILHOUETTE }} role={role} dates={copy.dates(month)} panel={PANEL} />
    </PassLight>
  );
}
