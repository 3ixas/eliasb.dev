/*
 * The count of visitors (calm climb): one number in a Redis store, raised over its REST address. Nothing about a visitor is
 * sent there, kept or logged: the only thing said is "add one".
 */
import { counted } from "../components/site/visitor-number.ts";

/** What it reads of the server's environment: the store's address and its token, and which deployment this is. */
type Environment = Readonly<Partial<Record<string, string>>>;

/** How long the store has to answer, in ms. */
const PATIENCE_MS = 2000;

/** Production's number, and one for everywhere else, so a preview never raises the real one. */
export const countKey = ({ VERCEL_ENV }: Environment) => (VERCEL_ENV === "production" ? "visitors:production" : "visitors:preview");

/** Adds one and returns the new number; null with no store, a slow one, an error, or an answer that is not a count. */
export async function addVisitor(environment: Environment, patience = PATIENCE_MS): Promise<number | null> {
  const { KV_REST_API_URL: address, KV_REST_API_TOKEN: token } = environment;
  if (!address || !token) return null;
  try {
    const response = await fetch(address, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["INCR", countKey(environment)]),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(patience),
    });
    if (!response.ok) return null;
    return counted(((await response.json()) as { result?: unknown } | null)?.result);
  } catch {
    return null;
  }
}

// Cubot makes telephones, and people hold them.
const ROBOTS = /(?<!cu)bot(?![a-z])|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|curl|wget|python|node|axios|okhttp|go-http|java\/|libwww|httpclient|scrapy|phantom|puppeteer|playwright|selenium|monitor|uptime|pingdom/i;

/** Whether this names itself a robot, or will not say what it is. */
export const isRobot = (agent: string | null) => !agent || ROBOTS.test(agent);

/** Whether a page of this site is asking: browsers name the page's own address on every POST, and say how it stands to this one. */
export function fromThisSite(headers: Headers): boolean {
  const relation = headers.get("sec-fetch-site");
  if (relation && relation !== "same-origin") return false;
  try {
    return new URL(headers.get("origin") ?? "").host === (headers.get("x-forwarded-host") ?? headers.get("host"));
  } catch {
    return false;
  }
}
