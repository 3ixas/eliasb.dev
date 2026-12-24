import { CalmOnly } from "@/components/parts/calm-only";
import { RunAgain, BnpEngine } from "@/components/site/bnp-engine";
import { PlotterSheet } from "@/components/site/deferred-objects";
import { FlagSwitch } from "@/components/site/story-deferred";
import { PlotterDefs, sheetArt } from "@/components/site/plotter-parts";
import { columnImageSizes } from "@/components/site/story-parts";
import { ZoomableImage } from "@/components/site/zoomable-image";
import { howIWork } from "@/content/stretch/how-i-work";
import { roleStories } from "@/content/stretch/role-stories";
import { roleStoryScenes } from "@/content/stretch/role-story-scenes";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * BNP Paribas's Role story under the calm variant (calm climb, board 6 "Take it apart", run 35): the homepage's plotter
 * sheet at the opening, and the flag as a switch on a steel plate beside the strip it
 * switches. Only under the variant; `main`'s page hides them all (role-story-objects.css) and shows its own scenes.
 */

/** The opening's plotter sheet: the homepage's own, whole on its clip from the first frame, and Run again under it. */
export function StorySheet() {
  return (
    <CalmOnly>
      <BnpEngine>
        <div className="story-sheet" data-engine="" data-picture="">
          <PlotterDefs />
          <div className="story-sheet__paper">
            <PlotterSheet
              description={workPictures.bnp.simulation.description}
              art={sheetArt}
              still
            />
          </div>
          <div className="story-sheet__again">
            <RunAgain />
          </div>
        </div>
      </BnpEngine>
    </CalmOnly>
  );
}

/* ---- The flag ---- */

/** The flag beside Decisions: its switch on a steel plate, off by default, beside a strip with both paths drawn on it. */
export function FlagObject() {
  const flag = roleStories["bnp-paribas"].figures?.decisions;
  if (flag?.kind !== "flag")
    throw new Error(
      'Role story "bnp-paribas": its decisions figure should be a flag',
    );
  return (
    <CalmOnly>
      <figure className="fs" data-asm="picture" data-picture="">
        <FlagSwitch
          live={flag.live}
          toggled={flag.toggled}
          state={flag.state}
          on={roleStoryScenes["bnp-paribas"].flagOn}
          said={howIWork.flag.said}
        />
        <figcaption className="fs__cap">{flag.caption}</figcaption>
      </figure>
    </CalmOnly>
  );
}

/**
 * The Take Ownership certificate as a print held to the ground by one drawing pin, its lower corners lifting off, under
 * the homepage's light (board 6, run 37). The print is the site's zoomable image: pressing it opens it large in place
 * and back, Escape too. Scroll lays the print and then the pin (`data-asm="picture"`); reduced motion rests it.
 */
export function TakenPrint() {
  const certificate = roleStories["bnp-paribas"].figures?.["what-i-took-with-me"];
  if (certificate?.kind !== "certificate") throw new Error('Role story "bnp-paribas": what I took with me should be a certificate');
  return (
    <CalmOnly>
      <figure className="tp" data-asm="picture" data-picture="">
        <div className="tp__obj">
          <div className="tp__paper">
            <ZoomableImage src={certificate.src} alt={certificate.alt} width={certificate.width} height={certificate.height} sizes={columnImageSizes} />
          </div>
          <svg className="tp__pin" viewBox="-20 -20 40 40" aria-hidden="true" focusable="false">
            <defs>
              <radialGradient id="tp-pin" cx=".36" cy=".32" r=".75">
                <stop offset="0" stopColor="#5fd3a1" />
                <stop offset=".45" stopColor="#0f8a5c" />
                <stop offset="1" stopColor="#024a30" />
              </radialGradient>
            </defs>
            <ellipse cx="7" cy="9" rx="9" ry="6" fill="#000" opacity=".35" filter="url(#pl-soft)" />
            <path d="M2 3L12 15" stroke="#000" strokeOpacity=".3" strokeWidth="1.4" filter="url(#pl-soft)" />
            <circle r="9.5" fill="url(#tp-pin)" />
            <circle r="9.5" fill="none" stroke="#023322" strokeWidth=".6" />
            <ellipse cx="-3.4" cy="-3.8" rx="3.4" ry="2.4" fill="#fff" opacity=".75" transform="rotate(-30 -3.4 -3.8)" />
          </svg>
        </div>
        <figcaption className="tp__cap">{certificate.caption}</figcaption>
      </figure>
    </CalmOnly>
  );
}
