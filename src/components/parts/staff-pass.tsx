import Image from "next/image";
import type { CSSProperties } from "react";
import { siteName } from "@/content/site";
import { roleStories } from "@/content/stretch/role-stories";
import type { RoleStorySlug } from "@/content/stretch/role-story";
import { passName } from "@/content/stretch/pass-name";
import { dateEnds, passHang, passPortrait, passRecords, passStatus, unbrokenEnds, type PassRecord } from "@/content/stretch/staff-pass";
import { PassBack, PassBackNote, PassPins } from "./pass-back";
import type { PanelColours } from "@/content/stretch/story";

/**
 * A staff pass (DESIGN.md "The staff pass", R-12): a printed CR80 card hanging from a two-ply lanyard by a metal clip
 * whose legs pass through the slot. Top to bottom it prints the employer's band, the portrait with the name, role and
 * dates and the status with a barcode: who and when, never results, which Work draws (#493). The current pass is in colour with a hologram; a returned one is
 * greyscale. It keeps its printed colours in both themes. Its back is drawn (PassBack). The pass is a button that turns
 * over: `aria-pressed` says whether its back shows, and the rail it hangs in (PassLight, lanyard.ts) turns it and lets
 * it be held and pulled. The drawing is hidden from assistive technology; the pass's name is its print, and its
 * description what its back holds. Sizes inside are in em of the card's width ÷ 14.5 (pass.css).
 */
export function StaffPass({ slug, lead = false, priority = false }: { slug: RoleStorySlug; lead?: boolean; priority?: boolean }) {
  const { role, dates, panel } = roleStories[slug];
  return <PassCard id={slug} name={passName(slug)} record={passRecords[slug]} hang={passHang[slug]} role={role} dates={dates} panel={panel} lead={lead} priority={priority} />;
}

type PassCardProps = {
  /** Names the clip's gradient, so two passes on a page do not share one. */
  id: string;
  name: string;
  record: PassRecord;
  hang: (typeof passHang)[RoleStorySlug];
  role: string;
  dates: string;
  panel: PanelColours;
  lead?: boolean;
  priority?: boolean;
};

/** The pass from the values it prints, so a fixture can print any values through the same markup. */
export function PassCard({ id, name, record, hang, role, dates, panel, lead = false, priority = false }: PassCardProps) {
  const [from, to] = dateEnds(dates);
  return (
    <button type="button" className={lead ? "pass pass--lead" : "pass"} style={passStyle(record, hang, panel)} data-state={hang.state} aria-label={name} aria-pressed="false" aria-describedby={`${id}-back`}>
      <PassPrint id={id} record={record} state={hang.state} role={role} dates={dates} priority={priority} />
      <PassBack id={id} from={from} to={to} field={panel.field} current={hang.state === "current"} />
      <PassBackNote id={`${id}-back`} from={from} to={to} />
    </button>
  );
}

/**
 * The pass as a picture only: the same print, lanyard and clip, still and never turned, for a page that shows the pass
 * as a subject's object inside a link that names it (the Résumé). Hidden from assistive technology; whatever holds it
 * names it.
 */
export function PassPicture({ slug }: { slug: RoleStorySlug }) {
  const { role, dates, panel } = roleStories[slug];
  const hang = passHang[slug];
  return (
    <span className="pass pass--still" style={passStyle(passRecords[slug], hang, panel)} data-state={hang.state} aria-hidden="true">
      <PassPrint id={`still-${slug}`} record={passRecords[slug]} state={hang.state} role={role} dates={dates} />
    </span>
  );
}

const passStyle = (record: PassRecord, hang: PassCardProps["hang"], panel: PanelColours) =>
  ({ "--field": panel.field, "--band-ink": panel.ink, "--lanyard": record.lanyard, "--tilt": `${hang.tilt}deg` }) as CSSProperties;

type PassPrintProps = Pick<PassCardProps, "id" | "record" | "role" | "dates" | "priority"> & { state: PassCardProps["hang"]["state"] };

/** What every pass prints and hangs by: the lanyard, the clip and the card. */
function PassPrint({ id, record, state, role, dates, priority = false }: PassPrintProps) {
  return (
    <>
      <span className="pass__lanyard" aria-hidden="true">
        <i />
        <i />
      </span>
      <svg className="pass__clip" viewBox="0 0 40 70" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`pass-metal-${id}`} x1="0" x2="1">
            <stop offset="0" stopColor="#8d8e94" />
            <stop offset=".28" stopColor="#f6f6f7" />
            <stop offset=".55" stopColor="#b4b5ba" />
            <stop offset=".8" stopColor="#e9e9eb" />
            <stop offset="1" stopColor="#7f8086" />
          </linearGradient>
        </defs>
        <rect x="9" y=".5" width="22" height="15" rx="2.5" fill={`url(#pass-metal-${id})`} stroke="#4e4f55" strokeWidth=".8" />
        <circle cx="20" cy="8" r="2.1" fill="#5d5e64" />
        <circle cx="19.5" cy="7.5" r=".8" fill="#e9e9eb" />
        <rect x="17.3" y="15" width="5.4" height="8" rx="2" fill={`url(#pass-metal-${id})`} stroke="#4e4f55" strokeWidth=".6" />
        <rect x="9.5" y="22.5" width="21" height="43" rx="10.5" fill="none" stroke="#4e4f55" strokeWidth="4.6" />
        <rect x="9.5" y="22.5" width="21" height="43" rx="10.5" fill="none" stroke={`url(#pass-metal-${id})`} strokeWidth="3.2" />
      </svg>
      <span className="pass__card" aria-hidden="true">
        <span className="pass__band">
          <span>{record.short}</span>
          <PassPins />
        </span>
        <i className="pass__slot" />
        <Image className="pass__photo" src={passPortrait.src} width={passPortrait.width} height={passPortrait.height} alt="" sizes="80px" preload={priority} />
        <span className="pass__who">
          <b>{siteName}</b>
          <span>{role}</span>
          <span>{unbrokenEnds(dates)}</span>
        </span>
        <span className="pass__foot">
          <span className="pass__status">
            {state === "current" && <i className="pass__holo" />}
            {passStatus(state)}
          </span>
          <i className="pass__code" />
        </span>
        <i className="pass__sheen" />
      </span>
    </>
  );
}
