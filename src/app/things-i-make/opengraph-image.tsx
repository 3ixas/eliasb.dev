import { innerCard, Placed, shareSize, shareStill } from "@/app/share-card";
import { sharePage } from "@/content/share";
import { catalogue } from "@/content/projects";
import { siteCopy, workArchive } from "@/content/stretch/site-copy";

export const alt = siteCopy.socialImage.archiveAlt;
export const size = shareSize;
export const contentType = "image/png";

const newestYear = Math.max(...catalogue.map((project) => project.year));
/** Where the tag's loop hangs: its string runs down from the top edge to it. */
const loop = { x: 297, y: 201 };
/** The tag's own width, as it hangs (its turned box). */
const tagWidth = 460;

/** A soft glow behind the tag, as the archive's year has its projects' colours in its air. */
const glow = (left: number, top: number, colour: string, alpha: number) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width: 520,
      height: 520,
      borderRadius: 260,
      // Satori has no closest-side: a circle's farthest corner is √2 its side's half, so the glow ends at 70.7%.
      backgroundImage: `radial-gradient(circle, rgba(${colour}, ${alpha}) 0%, rgba(${colour}, 0) 70.7%)`,
    }}
  />
);

/** Things I make's card: the newest year's tag from the Work archive, hanging into the page's name and its note. */
export default async function ThingsIMakeImage() {
  const tag = await shareStill(`tag-${newestYear}.png`);
  return innerCard({
    field: sharePage.field,
    ink: sharePage.ink,
    object: (
      <>
        {glow(-60, 40, "233, 170, 110", 0.34)}
        {glow(200, 110, "127, 168, 255", 0.3)}
        <div style={{ position: "absolute", left: loop.x - 2, top: 0, width: 4, height: loop.y - 8, borderRadius: 2, backgroundColor: "#5f5b55" }} />
        <Placed still={tag} left={loop.x} top={loop.y} width={tagWidth} anchor />
      </>
    ),
    name: workArchive.heading,
    size: 52,
    line: workArchive.note,
    lineInk: sharePage.quiet,
  });
}
