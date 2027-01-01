import { DotLine } from "@/components/parts/dot-line";
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { siteName } from "@/content/site";
import { roleStories } from "@/content/stretch/role-stories";
import type { RoleStorySlug } from "@/content/stretch/role-story";
import { passName } from "@/content/stretch/pass-name";
import { dateEnds, passHang, passPortrait, passRecords, passStatus, unbrokenEnds, type PassRecord } from "@/content/stretch/staff-pass";
import { PassBack, PassBackNote } from "./pass-back";
import { PassClip } from "./pass-clip";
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
export function StaffPass({ slug, lead = false }: { slug: RoleStorySlug; lead?: boolean }) {
  const { role, dates, panel } = roleStories[slug];
  return <PassCard id={slug} name={passName(slug)} record={passRecords[slug]} hang={passHang[slug]} role={role} dates={dates} panel={panel} lead={lead} />;
}

/** Whose pass it is: the name and the portrait it prints. */
type Bearer = { name: string; photo: { src: string; width: number; height: number } };
const elias: Bearer = { name: siteName, photo: passPortrait };

/** A pass made out to nobody: what stands where a name would, and its status. */
type Blank = { who: ReactNode; status: string };

type PassCardProps = {
  /** Names the clip's gradient, so two passes on a page do not share one. */
  id: string;
  name: string;
  record: Pick<PassRecord, "short" | "lanyard">;
  bearer?: Bearer;
  /** Printed in place of the name, role and dates, and of the status, on a pass made out to nobody (the 404's). */
  blank?: Blank;
  hang: (typeof passHang)[RoleStorySlug];
  role: string;
  dates: string;
  panel: PanelColours;
  lead?: boolean;
};

/** The pass from the values it prints, so a fixture can print any values through the same markup. */
export function PassCard({ id, name, record, bearer = elias, blank, hang, role, dates, panel, lead = false }: PassCardProps) {
  const [from, to] = dateEnds(dates);
  return (
    <button
      type="button"
      className={lead ? "pass pass--lead" : "pass"}
      style={passStyle(record, hang, panel)}
      data-state={hang.state}
      aria-label={name}
      aria-pressed="false"
      aria-describedby={`${id}-back`}
    >
      <PassPrint id={id} record={record} bearer={bearer} blank={blank} state={hang.state} role={role} dates={dates} eager />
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
  return <PassStill id={`still-${slug}`} record={passRecords[slug]} hang={passHang[slug]} role={role} dates={dates} panel={panel} />;
}

/** A still pass from the values it prints: an employer's other pass, printed by the same markup (Optegra's Role story). */
export function PassStill({ id, record, bearer = elias, hang, role, dates, panel, className }: Omit<PassCardProps, "name" | "lead" | "blank"> & { className?: string }) {
  return (
    <span className={`pass pass--still${className ? ` ${className}` : ""}`} style={passStyle(record, hang, panel)} data-state={hang.state} aria-hidden="true">
      <PassPrint id={id} record={record} bearer={bearer} state={hang.state} role={role} dates={dates} />
    </span>
  );
}

const passStyle = (record: PassCardProps["record"], hang: PassCardProps["hang"], panel: PanelColours) =>
  ({ "--field": panel.field, "--band-ink": panel.ink, "--lanyard": record.lanyard, "--tilt": `${hang.tilt}deg` }) as CSSProperties;

type PassPrintProps = Pick<PassCardProps, "id" | "record" | "blank" | "role" | "dates"> & { bearer: Bearer; state: PassCardProps["hang"]["state"]; /** Its portrait is fetched as soon as the browser reads it: the pass is on the first screen. */ eager?: boolean };

/** What every pass prints and hangs by: the lanyard, the clip and the card. */
function PassPrint({ id, record, bearer: { name, photo }, blank, state, role, dates, eager = false }: PassPrintProps) {
  return (
    <>
      <span className="pass__lanyard" aria-hidden="true">
        <i />
        <i />
      </span>
      <PassClip id={id} className="pass__clip" />
      <span className="pass__card" aria-hidden="true">
        <span className="pass__band">
          <span>{record.short}</span>
        </span>
        <i className="pass__slot" />
        <Image className="pass__photo" src={photo.src} width={photo.width} height={photo.height} alt="" sizes="80px" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "low" : undefined} unoptimized={photo.src.startsWith("data:")} />
        <span className="pass__who">
          {blank?.who ?? (
            <>
              <b>{name}</b>
              <span>{role}</span>
              <span>{unbrokenEnds(dates)}</span>
            </>
          )}
        </span>
        <span className="pass__foot">
          <span className="pass__status">
            {state === "current" && !blank && <i className="pass__holo" />}
            <DotLine facts={blank?.status ?? passStatus(state)} />
          </span>
          <i className="pass__code" />
        </span>
        <i className="pass__sheen" />
      </span>
    </>
  );
}
