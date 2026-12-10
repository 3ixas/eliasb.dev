/**
 * A pass's clip (DESIGN.md "The staff pass"): a crimp, a swivel and a loop that threads the card's slot, in brushed metal,
 * as the Staff pass draws it (staff-pass.tsx), for the 404's Visitor pass. `id` names its gradient, so two clips on a page
 * do not share one. The Staff pass keeps its own copy for now: its share stills are fingerprinted from staff-pass.tsx
 * (scripts/share-assets-fingerprint.mjs), so moving it onto this waits for Take D 12, which renders those stills again.
 */
export function PassClip({ id, className }: { id: string; className: string }) {
  const metal = `url(#pass-metal-${id})`;
  return (
    <svg className={className} viewBox="0 0 40 70" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`pass-metal-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#8d8e94" />
          <stop offset=".28" stopColor="#f6f6f7" />
          <stop offset=".55" stopColor="#b4b5ba" />
          <stop offset=".8" stopColor="#e9e9eb" />
          <stop offset="1" stopColor="#7f8086" />
        </linearGradient>
      </defs>
      <rect x="9" y=".5" width="22" height="15" rx="2.5" fill={metal} stroke="#4e4f55" strokeWidth=".8" />
      <circle cx="20" cy="8" r="2.1" fill="#5d5e64" />
      <circle cx="19.5" cy="7.5" r=".8" fill="#e9e9eb" />
      <rect x="17.3" y="15" width="5.4" height="8" rx="2" fill={metal} stroke="#4e4f55" strokeWidth=".6" />
      <rect x="9.5" y="22.5" width="21" height="43" rx="10.5" fill="none" stroke="#4e4f55" strokeWidth="4.6" />
      <rect x="9.5" y="22.5" width="21" height="43" rx="10.5" fill="none" stroke={metal} strokeWidth="3.2" />
    </svg>
  );
}
