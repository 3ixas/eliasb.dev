import { RowLink } from "@/components/site/things-i-make";
import { ZoomableImage } from "@/components/site/zoomable-image";
import type { Project } from "@/content/projects";

/** One of the other projects with its screenshot beside it, which a press opens large; the words are the link, as in ProjectRow. */
export function PicturedRow({ project }: { project: Project }) {
  return (
    <li className="pictured">
      {project.screenshot && (
        <div className="pictured__shot">
          <ZoomableImage {...project.screenshot} sizes="(max-width: 720px) 112px, 144px" />
        </div>
      )}
      <RowLink project={project} />
    </li>
  );
}
