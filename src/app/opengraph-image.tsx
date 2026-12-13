import { hangingPass, shareCard, ShareName, shareSize } from "@/app/share-card";
import { headlineCardAlt, sharePage } from "@/content/share";
import { opening } from "@/content/stretch/opening";

export const alt = headlineCardAlt;
export const size = shareSize;
export const contentType = "image/png";

// Satori lays out flex boxes, not inline text, so the headline wraps chunk by chunk.
// Reuse opening.headlineRuns so marked phrases ("BNP Paribas", "products of my own.") stay unbroken,
// attaching any immediately following punctuation (e.g. the comma after BNP Paribas) to its phrase.
const chunks: { text: string; mark?: "employer" | "emphasis" }[] = [];
for (const run of opening.headlineRuns) {
  if (run.mark) {
    chunks.push({ text: run.text, mark: run.mark });
    continue;
  }
  const parts = run.text.split(" ").filter(Boolean);
  if (parts[0] && /^[,.;:!?]+$/.test(parts[0]) && chunks.length) {
    chunks[chunks.length - 1] = { ...chunks[chunks.length - 1], text: chunks[chunks.length - 1].text + parts.shift() };
  }
  for (const part of parts) chunks.push({ text: part });
}

/**
 * The homepage's card, and the card of the Résumé and the 404: the opening line at the left, "ELIAS BENNETT" at its foot,
 * and the current BNP Paribas pass hanging at the right.
 */
export default async function OpenGraphImage() {
  return shareCard({
    field: sharePage.field,
    ink: sharePage.ink,
    children: (
      <>
        {await hangingPass("bnp-paribas", 590)}
        <div style={{ position: "absolute", left: 80, top: 64, width: 540, display: "flex", flexWrap: "wrap", columnGap: 13.5, fontSize: 50, lineHeight: 1.1, letterSpacing: -1.2 }}>
          {chunks.map(({ text, mark }, index) => (
            // "BNP Paribas," stays on one line, as the opening holds it; "products of my own." is in cobalt.
            <span key={index} style={mark === "employer" ? { whiteSpace: "nowrap" } : mark === "emphasis" ? { color: sharePage.cobalt } : undefined}>
              {text}
            </span>
          ))}
        </div>
        <ShareName style={{ left: 80, bottom: 64 }} />
      </>
    ),
  });
}
