"use client";

import { GlassJar } from "@/components/site/deferred-objects";
import { JarAnswer } from "@/components/site/jar-answer";
import type { JarArt } from "@/components/site/jar-layers";
import { useJar } from "@/components/site/use-jar";

/**
 * Threshold's case study opens on the homepage's savings jar under the calm variant (calm climb, board 8, run 40): the
 * same jar (glass-jar.tsx) and its answer beside it (jar-answer.tsx), sharing one jar (use-jar.ts), built by its own
 * engine in this row (`data-engine`). Whole and still: it has no room to ride. Styles in threshold-objects.css and jar.css.
 */
export function CaseJar({ art, newTab }: { art: JarArt; newTab: string }) {
  const { jar, reading, counted, put, said } = useJar();
  return (
    <div className="case-jar" data-engine="" data-picture="">
      <div className="case-jar__stands">
        <GlassJar jar={jar} reading={reading} counted={counted} put={put} art={art} newTab={newTab} />
      </div>
      <div className="ja__ride" data-part="ride">
        <JarAnswer jar={jar} reading={reading} put={put} />
      </div>
      <span className="sr-only" role="status">
        {said}
      </span>
    </div>
  );
}
