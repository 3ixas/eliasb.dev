import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCalmVariant } from "@/components/parts/calm";
import { jarStart, read, restore, save, type Jar } from "@/components/site/jar-state";
import { answerSaid } from "@/content/stretch/threshold-answer";

const KEPT = "threshold-jar";
/** An answer has settled once nothing has changed for this long, in ms. */
const SETTLES = 420;

/**
 * Threshold's jar on the page (calm climb): jar-state.ts, kept for the visit. `reading` is the answer as it stands, and
 * `settled` the one the notes are counted to, which waits until the hand rests; only then is the answer said. `live` is
 * false until the variant is known, and stays so outside it.
 */
export function useJar() {
  const live = useCalmVariant() > 0;
  const [jar, setJar] = useState<Jar>(jarStart);
  const [settled, setSettled] = useState<Jar>(jarStart);
  const [said, setSaid] = useState("");
  const rest = useRef(0);

  const put = useCallback((next: Jar) => {
    setJar(next);
    setSaid("");
    try {
      sessionStorage.setItem(KEPT, save(next));
    } catch {
      // Without storage it still answers; it is only not kept.
    }
    window.clearTimeout(rest.current);
    rest.current = window.setTimeout(() => {
      setSettled(next);
      setSaid(answerSaid(read(next).answer));
    }, SETTLES);
  }, []);
  useEffect(() => () => window.clearTimeout(rest.current), []);

  // The visit's jar, as it was left.
  useEffect(() => {
    if (!live) return;
    const frame = requestAnimationFrame(() => {
      let kept: string | null = null;
      try {
        kept = sessionStorage.getItem(KEPT);
      } catch {}
      const found = restore(kept);
      if (!found) return;
      setJar(found);
      setSettled(found);
    });
    return () => cancelAnimationFrame(frame);
  }, [live]);

  const reading = useMemo(() => read(jar), [jar]);
  const counted = useMemo(() => read(settled), [settled]);
  return { live, jar, reading, counted, said, put };
}
