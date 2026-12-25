import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { newsreader } from "@/app/og-font";
import { sharePage } from "@/content/share";
import { siteCopy } from "@/content/stretch/site-copy";
import { ImageResponse } from "next/og";
import type { CSSProperties, ReactNode } from "react";

/*
 * The share cards (docs/design/DESIGN.md "Share cards and favicon"; Take D 12; drawn from
 * docs/review/2026-12-07-endings/final/cards/src/): 1200 × 630, Newsreader 400 only, flex boxes and absolute positions
 * only, and every drawn thing a still from public/share/, so Satori draws them. The seven inner cards put one large object
 * at the left and the page's words in a column from x 600, "ELIAS BENNETT" at its top and the name and its line at its
 * foot, so a centre-square crop keeps the name. The homepage's card is its own (opengraph-image.tsx).
 */

export const shareSize = { width: 1200, height: 630 };

/** Where the inner cards' words start, and their margin from the top and the foot. */
export const shareColumn = { left: 600, edge: 64 } as const;

type Point = { x: number; y: number };
type Box = Point & { width: number; height: number };
type ManifestAsset = { width: number; height: number; box?: Box; fingerprint: string };
type ShareManifest = { version: number; assets: Record<string, ManifestAsset> };

let manifestPromise: Promise<ShareManifest> | undefined;
function readManifest(): Promise<ShareManifest> {
  if (!manifestPromise) {
    manifestPromise = readFile(join(process.cwd(), "public/share/manifest.json"), "utf8").then((text) => JSON.parse(text) as ShareManifest);
  }
  return manifestPromise;
}

/** A still, with (for an object) its own box in the still's pixels, shadow aside. */
export type ShareStill = { src: string; width: number; height: number; box?: Box };

const stillCache = new Map<string, Promise<ShareStill>>();

/** Reads a committed still and its manifest entry from public/share/ for Satori, cached per file name. */
export function shareStill(name: string): Promise<ShareStill> {
  let pending = stillCache.get(name);
  if (!pending) {
    pending = Promise.all([readFile(join(process.cwd(), "public/share", name), "base64"), readManifest()]).then(([base64, manifest]) => {
      const entry = manifest.assets[name];
      if (!entry) throw new Error(`Share still "${name}" is missing from public/share/manifest.json.`);
      return { src: `data:image/png;base64,${base64}`, width: entry.width, height: entry.height, box: entry.box };
    });
    stillCache.set(name, pending);
  }
  return pending;
}

/** A still drawn `width` wide with its top-left at (`left`, `top`), its height kept to its own proportions. */
export function Still({ still, left, top, width }: { still: ShareStill; left: number; top: number; width: number }) {
  const height = Math.round((width * still.height) / still.width);
  // eslint-disable-next-line @next/next/no-img-element -- Satori ImageResponse renders raw <img> elements
  return <img src={still.src} alt="" width={width} height={height} style={{ position: "absolute", left, top }} />;
}

/** The top of a string's loop, in a still's pixels, which the card's edge cuts so the string runs on out of sight. */
const LOOP = 28;

/**
 * An object's still placed by its own box: drawn so the box is `width` wide with its left edge at `left` and its top at
 * `top` or its foot at `foot`, its shadow falling where it falls. With neither, the still hangs from the card's top edge.
 */
export function Placed({ still, left, width, top, foot }: { still: ShareStill; left: number; width: number; top?: number; foot?: number }) {
  const { box } = still;
  if (!box) throw new Error("A placed share still needs its box in public/share/manifest.json.");
  const scale = width / box.width;
  const y = foot !== undefined ? foot - (box.y + box.height) * scale : top !== undefined ? top - box.y * scale : -LOOP * scale;
  return <Still still={still} left={Math.round(left - box.x * scale)} top={Math.round(y)} width={Math.round(still.width * scale)} />;
}

/** A Staff pass hanging from the top edge, cut off above its card, as the homepage and the Role stories draw it. */
export async function hangingPass(slug: string, left: number) {
  return <Still still={await shareStill(`pass-${slug}.png`)} left={left} top={-318} width={585} />;
}

/** "ELIAS BENNETT", spaced capitals at 20 px. */
export function ShareName({ style }: { style: CSSProperties }) {
  return <div style={{ position: "absolute", display: "flex", fontSize: 20, letterSpacing: 4, lineHeight: 1, ...style }}>{siteCopy.socialImage.name}</div>;
}

/** The card's page, ink and font around its absolutely placed parts: every card is a piece of the site's own page. */
export async function shareCard({ children }: { children: ReactNode }) {
  return new ImageResponse(
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        color: sharePage.ink,
        backgroundColor: sharePage.field,
        fontFamily: "Newsreader",
        fontWeight: 400,
        overflow: "hidden",
      }}
    >
      {children}
    </div>,
    { ...shareSize, fonts: [await newsreader()] },
  );
}

/**
 * An inner card: its object at the left, "ELIAS BENNETT" at the top of the words' column, and at its foot the page's
 * name (`size` px, in a 330 px measure that breaks a long name over lines; the prototype set 315, which Satori measures a few pixels short of "Things I make") and its line (30 px in `measure`).
 */
export function innerCard({
  object,
  name,
  size,
  line,
  measure = 380,
}: {
  object: ReactNode;
  name: string;
  size: number;
  line: string;
  measure?: number;
}) {
  return shareCard({
    children: (
      <>
        {object}
        <ShareName style={{ left: shareColumn.left, top: shareColumn.edge }} />
        <div style={{ position: "absolute", left: shareColumn.left, bottom: shareColumn.edge, display: "flex", flexDirection: "column", rowGap: 12 }}>
          <div style={{ display: "flex", width: 330, fontSize: size, lineHeight: 1.02, letterSpacing: -0.024 * size }}>{name}</div>
          <div style={{ display: "flex", width: measure, fontSize: 30, lineHeight: 1.2, color: sharePage.quiet }}>{line}</div>
        </div>
      </>
    ),
  });
}
