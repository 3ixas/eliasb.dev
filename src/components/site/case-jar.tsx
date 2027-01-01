"use client";

import { GlassJar } from "@/components/site/deferred-objects";
import { JarAnswer } from "@/components/site/jar-answer";
import { useJar } from "@/components/site/use-jar";

/**
 * Threshold's case study opens on the homepage's savings jar (board 8): the same jar (glass-jar.tsx) and its answer
 * beside it (jar-answer.tsx), sharing one jar (use-jar.ts). Styles in threshold-objects.css and jar.css.
 */
export function CaseJar({ newTab }: { newTab: string }) {
  const { jar, reading, counted, put, said } = useJar();
  return (
    <div className="case-jar" data-engine="" data-picture="">
      <div className="case-jar__stands">
        <GlassJar jar={jar} reading={reading} counted={counted} put={put} newTab={newTab} eager />
      </div>
      <div className="ja__ride">
        <JarAnswer jar={jar} reading={reading} put={put} />
      </div>
      <span className="sr-only" role="status">
        {said}
      </span>
    </div>
  );
}
