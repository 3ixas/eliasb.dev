import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Arrow } from "@/components/parts/panel";
import { hostLabel } from "@/components/site/host-label";
import { SceneReplay } from "@/components/site/scene-replay";
import { SiteLink } from "@/components/site/site-link";
import { after, PlateHead, type PlateShow } from "@/components/site/things-i-make";
import type { ProjectImage } from "@/content/projects";
import { siteCopy, workArchive } from "@/content/stretch/site-copy";

/*
 * The Work archive's three new scenes (DESIGN.md "The Work archive"; Take D 9), from the prototype
 * (docs/review/2026-12-07-archive/shared/archive.css): Home Secretary's noticeboard, Risk Event Tracker's request and
 * response, and Ask Professor Past's answer written out with a quill. Each is built from crops of its project's real
 * screenshot and a drawn thing of its own, assembles from --a as it climbs the screen (ScrollAssembly), and plays again
 * when its object is pressed (SceneReplay). Its words link to its code. Styles are in archive.css.
 */

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/** Where a crop sits in its screenshot, in the image's pixels. */
type CropBox = { x: number; y: number; w: number; h: number };

/** A crop of the project's screenshot: its box is the crop's own ratio, and the image inside is moved, never stretched. */
function Crop({ className, shot, box, inner = false, children }: { className: string; shot: ProjectImage; box: CropBox; inner?: boolean; children?: ReactNode }) {
  const style = { "--x": box.x, "--y": box.y, "--w": box.w, "--h": box.h, "--W": shot.width } as CSSProperties;
  const image = <Image src={shot.src} alt="" width={shot.width} height={shot.height} sizes="(max-width: 720px) 160vw, (max-width: 1024px) 130vw, 900px" />;
  return (
    <span className={`crop ${className}`} aria-hidden="true" style={style}>
      {inner ? <span className="crop__in">{image}</span> : image}
      {children}
    </span>
  );
}

/** The link under a scene's words, to its code in a new tab. */
function CodeLink({ href, at }: { href: string; at: number }) {
  return (
    <SiteLink className="plate__link" href={href} style={order(at)}>
      {workArchive.codeLink}
      <Arrow out />
      <span className="sr-only"> {siteCopy.newTab(hostLabel(href))}</span>
    </SiteLink>
  );
}

/** A scene's plate: its picture (the scene, described by its screenshot's words, and its object), then its words. */
function ScenePlate({ show, plate, scene, Art, object }: { show: PlateShow; plate: string; scene: string; Art: (props: { shot: ProjectImage }) => ReactNode; object: ReactNode }) {
  const { project } = show;
  const shot = project.screenshot!;
  return (
    <article className={`plate ${plate}`} id={project.slug}>
      <div className={`plate__pic plate__pic--${scene}`} data-asm="picture" data-scene={scene}>
        <div className="sc-img" role="img" aria-label={shot.alt}>
          <Art shot={shot} />
        </div>
        {object}
      </div>
      <div className="plate__text" data-asm="0.55">
        <PlateHead {...show} />
        <CodeLink href={project.links.code!} at={after(show, 2)} />
      </div>
    </article>
  );
}

/** The board, the form pinned to it, and the dinner's card with its pin, the ring of the press and the sync dot. */
function HomeSecretaryArt({ shot }: { shot: ProjectImage }) {
  return (
    <>
      <span className="hs-board" aria-hidden="true" />
      <Crop className="hs-form" shot={shot} box={{ x: 0, y: 0, w: 836, h: 320 }}>
        <i className="hs-ring" />
        <i className="hs-sync" />
      </Crop>
      <Crop className="hs-card" shot={shot} box={{ x: 0, y: 334, w: 836, h: 262 }} inner>
        <span className="hs-pin">
          <svg viewBox="0 0 34 40" focusable="false">
            <path d="M17 23v15" stroke="#9a9ca3" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M8 20c0-3 2.2-4.6 4-5.4V7.6C10.4 6.9 9.4 5.6 9.4 4 9.4 2 13 1 17 1s7.6 1 7.6 3c0 1.6-1 2.9-2.6 3.6v7c1.8.8 4 2.4 4 5.4z" fill="#c2412d" stroke="#5b1a10" strokeWidth="1" />
            <path d="M12.6 4.2c1.4-.9 3.4-1.2 5.4-1" stroke="#fff" strokeOpacity=".7" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          </svg>
        </span>
      </Crop>
    </>
  );
}

/** The request, the wire it runs along with its envelope, and the response that comes back, its 201 ringed. */
function RiskEventTrackerArt({ shot }: { shot: ProjectImage }) {
  return (
    <>
      <Crop className="ret-req" shot={shot} box={{ x: 0, y: 30, w: 1732, h: 395 }} />
      <i className="ret-w ret-w1" aria-hidden="true" />
      <i className="ret-w ret-w2" aria-hidden="true" />
      <i className="ret-w ret-w3" aria-hidden="true" />
      <span className="ret-env" aria-hidden="true">
        <svg viewBox="0 0 58 40" focusable="false">
          <rect x="1" y="1" width="56" height="38" rx="5" fill="#f4f7f5" stroke="#0e161d" strokeWidth="1.6" />
          <path d="M3 4l26 19L55 4" fill="none" stroke="#0e161d" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="29" cy="25" r="5" fill="#0f7a4f" />
        </svg>
      </span>
      <Crop className="ret-res" shot={shot} box={{ x: 0, y: 690, w: 1732, h: 370 }} inner>
        <i className="ret-201" />
      </Crop>
    </>
  );
}

/** The question, the answer written out under it, and the quill that writes it. */
function AskProfessorPastArt({ shot }: { shot: ProjectImage }) {
  return (
    <>
      <Crop className="apl-q" shot={shot} box={{ x: 955, y: 425, w: 530, h: 120 }} />
      <Crop className="apl-a" shot={shot} box={{ x: 90, y: 578, w: 1315, h: 422 }} inner />
      <span className="apl-quill" aria-hidden="true">
        <svg viewBox="0 0 40 80" focusable="false">
          <path d="M3 78C8 58 14 36 26 16 30 9 35 4 38 2c1 6-2 15-6 22-6 10-13 18-17 26l-4 9z" fill="#f3ead8" stroke="#3b2a1c" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M5 74C13 52 22 31 35 6" fill="none" stroke="#3b2a1c" strokeWidth="1" strokeLinecap="round" />
          <path d="M9 60l7-2M12 52l7-2.5M15 44l7-3M19 36l7-3.5" stroke="#c9b896" strokeWidth="1" strokeLinecap="round" />
          <path d="M1.5 79.5 4 72l3 2z" fill="#1a120b" />
        </svg>
      </span>
    </>
  );
}

/** Home Secretary: a household's noticeboard. The form is on the board; Add event pins the dinner under Coming up. */
export function HomeSecretaryPlate(show: PlateShow) {
  return (
    <ScenePlate show={show} plate="plate--g" scene="hs" Art={HomeSecretaryArt} object={<SceneReplay className="sc-obj hs-press" name={workArchive.replay["home-secretary"]} from={0.4} ms={1800} />} />
  );
}

/** Risk Event Tracker: the request goes in along the wire, the API's rack lights, and 201 comes back with the event. */
export function RiskEventTrackerPlate(show: PlateShow) {
  return (
    <ScenePlate
      show={show}
      plate="plate--h"
      scene="ret"
      Art={RiskEventTrackerArt}
      object={
        <SceneReplay className="sc-obj ret-rack" name={workArchive.replay["risk-event-tracker"]} from={0.26} ms={2200}>
          <svg viewBox="0 0 64 78" aria-hidden="true" focusable="false">
            <rect x="2" y="2" width="60" height="74" rx="7" fill="#0e161d" stroke="#7fd8b4" strokeWidth="2" />
            <g fill="#33485a" stroke="#0a1015" strokeWidth="1">
              <rect x="8" y="9" width="48" height="16" rx="3" />
              <rect x="8" y="31" width="48" height="16" rx="3" />
              <rect x="8" y="53" width="48" height="16" rx="3" />
            </g>
            <g>
              <circle className="led" cx="15" cy="17" r="2.6" />
              <circle className="led" cx="15" cy="39" r="2.6" />
              <circle className="led" cx="15" cy="61" r="2.6" />
            </g>
            <path d="M26 17h24M26 39h24M26 61h24" stroke="#5e7488" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </SceneReplay>
      }
    />
  );
}

/** Ask Professor Past: in the professor's study, you ask; the answer is written out a line at a time with a quill. */
export function AskProfessorPastPlate(show: PlateShow) {
  return (
    <ScenePlate
      show={show}
      plate="plate--i"
      scene="apl"
      Art={AskProfessorPastArt}
      object={
        <SceneReplay className="sc-obj apl-well" name={workArchive.replay["ask-professor-past"]} from={0.36} ms={3000}>
          <svg viewBox="0 0 60 60" aria-hidden="true" focusable="false">
            <ellipse cx="30" cy="52" rx="25" ry="6" fill="#1a120b" opacity=".5" />
            <path d="M10 26c0-6 9-10 20-10s20 4 20 10v22c0 4-9 7-20 7s-20-3-20-7z" fill="#22303a" stroke="#9fb3c4" strokeWidth="1.8" />
            <ellipse cx="30" cy="26" rx="20" ry="7" fill="#33485a" stroke="#9fb3c4" strokeWidth="1.4" />
            <rect x="21" y="10" width="18" height="12" rx="3" fill="#c9a36a" stroke="#3b2a1c" strokeWidth="1.4" />
            <ellipse cx="30" cy="11" rx="9" ry="3" fill="#0c0a08" />
            <path d="M15 34c3 9 3 14 1 20" stroke="#fff" strokeOpacity=".3" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </svg>
        </SceneReplay>
      }
    />
  );
}
