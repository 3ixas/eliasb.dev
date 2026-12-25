import { innerCard, Placed, shareSize, shareStill } from "@/app/share-card";
import { siteCopy, workArchive } from "@/content/stretch/site-copy";

export const alt = siteCopy.socialImage.archiveAlt;
export const size = shareSize;
export const contentType = "image/png";

/** The line the jar and the timer stand on, level with the foot of the words. */
const floor = 566;

/** Things I make's card: the three projects' objects together, the tag hanging over the jar and the timer. */
export default async function ThingsIMakeImage() {
  const [jar, tag, timer] = await Promise.all(["jar.png", "swing-tag.png", "timer.png"].map(shareStill));
  return innerCard({
    object: (
      <>
        <Placed still={jar} left={56} foot={floor} width={196} />
        <Placed still={tag} left={318} width={124} />
        <Placed still={timer} left={272} foot={floor} width={262} />
      </>
    ),
    name: workArchive.heading,
    size: 52,
    line: workArchive.note,
  });
}
