import { addVisitor, fromThisSite, isRobot } from "@/integrations/visitors";

/**
 * Counts one visitor and answers with their number (calm climb; src/integrations/visitors.ts). Every answer is a 200, with
 * `null` where there is no number: the pass is whole without one, and a failed request would be an error in the console.
 */
export async function POST({ headers }: Request) {
  const visitor = fromThisSite(headers) && !isRobot(headers.get("user-agent")) ? await addVisitor(process.env) : null;
  return Response.json({ visitor }, { headers: { "Cache-Control": "no-store" } });
}
