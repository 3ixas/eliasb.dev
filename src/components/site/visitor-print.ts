import { visitorPass as copy } from "@/content/stretch/site-copy";

/** Nobody's photo: a head and shoulders, drawn as a picture so the 3D card prints it as it prints his. */
const SILHOUETTE = {
  src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="352" height="426" viewBox="0 0 40 48.4"><g fill="#b3ab9d"><circle cx="20" cy="18" r="8.4"/><path d="M3 49c0-11 7.400-17.600 17-17.600S37 38 37 49z"/></g></svg>')}`,
  width: 352,
  height: 426,
};
/** What both visitors' passes print alike, the one beside Say hello (guest-pass.tsx) and the 404's (visitor-pass.tsx). */
export const visitorPrint = {
  photo: SILHOUETTE,
  panel: { field: "#2f4a8a", ink: "#f4f6fc" },
  record: { short: copy.title, lanyard: "#233a70" },
};
