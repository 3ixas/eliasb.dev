import assert from "node:assert/strict";
import { createServer } from "node:http";
import { counted, ordinal } from "../src/components/site/visitor-number.ts";
import { addVisitor, countKey, fromThisSite, isRobot } from "../src/integrations/visitors.ts";

// The visitor's own pass: which visitor, and the one number that counts them.

/* ---- Which visitor ---- */

for (const [number, said] of [[1, "1st"], [2, "2nd"], [3, "3rd"], [4, "4th"], [10, "10th"], [11, "11th"], [12, "12th"], [13, "13th"], [21, "21st"], [22, "22nd"], [101, "101st"], [111, "111th"], [113, "113th"], [1000, "1,000th"], [1204, "1,204th"], [1234567, "1,234,567th"]]) assert.equal(ordinal(number), said);
for (const value of [1, 1204]) assert.equal(counted(value), value);
for (const value of [0, -1, 1.5, NaN, Infinity, "12", "", null, undefined, {}, [3], 2 ** 60]) assert.equal(counted(value), null, `${value} is no count`);

/* ---- The count ---- */

assert.equal(countKey({ VERCEL_ENV: "production" }), "visitors:production");
for (const VERCEL_ENV of ["preview", "development", "", undefined]) assert.equal(countKey({ VERCEL_ENV }), "visitors:preview");

const numbers = new Map();
const asked = [];
let answer = null;
const store = createServer((request, response) => {
  let body = "";
  request.on("data", (part) => (body += part));
  request.on("end", () => {
    asked.push({ method: request.method, headers: request.headers, body });
    if (answer) return answer(response);
    const [command, key] = JSON.parse(body);
    assert.equal(command, "INCR");
    numbers.set(key, (numbers.get(key) ?? 0) + 1);
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify({ result: numbers.get(key) }));
  });
});
await new Promise((ready) => store.listen(0, "127.0.0.1", ready));
const environment = { KV_REST_API_URL: `http://127.0.0.1:${store.address().port}`, KV_REST_API_TOKEN: "stand-in", VERCEL_ENV: "production" };
try {
  assert.deepEqual([await addVisitor(environment), await addVisitor(environment)], [1, 2]);
  assert.equal(await addVisitor({ ...environment, VERCEL_ENV: "preview" }), 1, "a preview has a number of its own");
  assert.equal(numbers.get("visitors:production"), 2);
  const together = await Promise.all(Array.from({ length: 20 }, () => addVisitor(environment)));
  assert.equal(new Set(together).size, 20, "no two visitors have one number");
  for (const { method, headers, body } of asked) {
    assert.equal(method, "POST");
    assert.equal(headers.authorization, "Bearer stand-in");
    assert.match(body, /^\["INCR","visitors:(production|preview)"\]$/, "nothing else is said");
    assert.equal(headers.cookie ?? headers["x-forwarded-for"] ?? headers.referer, undefined);
  }
  const json = (value) => (response) => response.end(JSON.stringify(value));
  for (const [what, says] of [
    ["an error", (response) => ((response.statusCode = 500), response.end('{"result":7}'))],
    ["a refused token", (response) => ((response.statusCode = 401), response.end('{"error":"unauthorized"}'))],
    ["a redirect", (response) => (response.writeHead(302, { Location: "/elsewhere" }), response.end())],
    ["words", json({ result: "12" })],
    ["a fraction", json({ result: 1.5 })],
    ["nothing", json(null)],
    ["no result", json({ error: "WRONGTYPE" })],
    ["zero", json({ result: 0 })],
    ["not JSON", (response) => response.end("<html>")],
    ["a closed line", (response) => response.destroy()],
  ]) {
    answer = says;
    assert.equal(await addVisitor(environment), null, `${what} is no number`);
  }
  answer = (response) => setTimeout(() => response.end('{"result":9}'), 600).unref();
  assert.equal(await addVisitor(environment, 100), null, "a slow store is not waited for");
  answer = (response) => (response.write('{"result":'), setTimeout(() => response.end("9}"), 600).unref());
  assert.equal(await addVisitor(environment, 100), null, "nor one that starts and stops");
} finally {
  store.closeAllConnections();
  store.close();
}
assert.equal(await addVisitor(environment), null, "a store that is gone is no number");
const before = asked.length;
for (const none of [{}, { KV_REST_API_URL: environment.KV_REST_API_URL }, { KV_REST_API_TOKEN: "x" }, { KV_REST_API_URL: "not an address", KV_REST_API_TOKEN: "x" }]) assert.equal(await addVisitor(none), null);
assert.equal(asked.length, before);

for (const agent of [null, "", "Googlebot/2.1", "Mozilla/5.0 (compatible; bingbot/2.0)", "Mozilla/5.0 (compatible; GPTBot/1.2)", "ClaudeBot/1.0", "AhrefsBot/7.0", "Baiduspider", "Mozilla/5.0 HeadlessChrome/140.0", "curl/8.4", "python-requests/2.3", "facebookexternalhit/1.1", "Mozilla/5.0 Chrome-Lighthouse"]) assert.equal(isRobot(agent), true, `${agent} is a robot`);
for (const agent of ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Safari/605.1.15", "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1", "Mozilla/5.0 (Linux; Android 15; CUBOT KINGKONG 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36", "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0"]) assert.equal(isRobot(agent), false, `${agent} is someone`);

const from = (headers) => fromThisSite(new Headers(headers));
assert.equal(from({ origin: "https://www.eliasb.dev", host: "www.eliasb.dev", "sec-fetch-site": "same-origin" }), true);
assert.equal(from({ origin: "https://www.eliasb.dev", host: "www.eliasb.dev" }), true, "an older browser names only where it is");
assert.equal(from({ origin: "https://www.eliasb.dev", host: "internal", "x-forwarded-host": "www.eliasb.dev" }), true);
for (const other of [{ host: "www.eliasb.dev" }, { origin: "null", host: "www.eliasb.dev" }, { origin: "https://elsewhere.example", host: "www.eliasb.dev" }, { origin: "https://www.eliasb.dev", host: "www.eliasb.dev", "sec-fetch-site": "cross-site" }, { origin: "https://eliasb.dev", host: "www.eliasb.dev", "sec-fetch-site": "same-site" }]) assert.equal(from(other), false);

console.log("The visitor's pass: its name, its swing and the count hold.");
