import assert from "node:assert/strict";
import { createServer } from "node:http";
import { arriving, atRest, bars, hanging, held, swung } from "../src/components/site/guest-pass-state.ts";
import { createSignature, inHand, LINE } from "../src/components/site/signature-state.ts";
import { counted, ordinal } from "../src/components/site/visitor-number.ts";
import { addVisitor, countKey, fromThisSite, isRobot } from "../src/integrations/visitors.ts";

// The visitor's own pass: which visitor, the name on its line, how it swings, and the one number that counts them.

/* ---- Which visitor ---- */

for (const [number, said] of [[1, "1st"], [2, "2nd"], [3, "3rd"], [4, "4th"], [10, "10th"], [11, "11th"], [12, "12th"], [13, "13th"], [21, "21st"], [22, "22nd"], [101, "101st"], [111, "111th"], [113, "113th"], [1000, "1,000th"], [1204, "1,204th"], [1234567, "1,234,567th"]]) assert.equal(ordinal(number), said);
for (const value of [1, 1204]) assert.equal(counted(value), value);
for (const value of [0, -1, 1.5, NaN, Infinity, "12", "", null, undefined, {}, [3], 2 ** 60]) assert.equal(counted(value), null, `${value} is no count`);

/* ---- The name on the line ---- */

const signature = createSignature();
assert.equal(signature.signed, false);
assert.equal(signature.kept(), null, "nothing written, nothing kept");
signature.begin(30, 50, 0);
for (let k = 1; k <= 20; k += 1) signature.move(30 + k * 6, 50 - Math.sin(k) * 10, k * 4);
const quick = signature.strokes()[0].at(-1)[2];
signature.end();
signature.begin(30, 30, 1000);
for (let k = 1; k <= 20; k += 1) signature.move(30 + k, 30 + k, 1000 + k * 40);
const slow = signature.strokes()[1].at(-1)[2];
assert.ok(slow > quick + 0.5, "a slow pen leaves a wide line and a quick one a thin line");
for (let k = 0; k < 40; k += 1) signature.rest(2000 + k);
assert.ok(signature.strokes()[1].at(-1)[2] > slow, "and where it rests the ink pools");
assert.ok(signature.strokes()[1].at(-1)[2] < 2.4, "but not for ever");
assert.equal(signature.writing, signature.strokes()[1], "a stroke is not finished until the pen is lifted");
signature.end();
assert.equal(signature.writing, null);

// A finger on its way up the page leaves nothing; a tall letter does.
signature.begin(100, 10, 3000);
for (let k = 1; k <= 20; k += 1) signature.move(100 + k * 0.5, 10 - k * 8, 3000 + k * 8);
signature.end();
assert.equal(signature.strokes().length, 2);
signature.begin(100, 60, 4000);
for (let k = 1; k <= 20; k += 1) signature.move(100, 60 - k * 2.4, 4000 + k * 8);
signature.end();
assert.equal(signature.strokes().length, 3);

// Kept, and brought back dry and the same.
signature.type("Ada", 5000);
const back = createSignature(signature.kept());
assert.equal(back.kept(), signature.kept());
assert.equal(back.typed, "Ada");
assert.equal(back.strokes().length, signature.strokes().length);
assert.ok(back.strokes().flat().every(([, , , at]) => at < 0), "and nothing is written again");
for (const broken of ["", "{", "null", "7", "[]", "{}", '{"strokes":[[["a",1,2]]]}', '{"strokes":[[]],"typed":4}', '{"strokes":[[[1,2]]]}']) assert.equal(createSignature(broken).signed, false, `${broken} is no signature`);

// Typed, it is written letter by letter, each after the last, inside the line.
const typed = createSignature();
assert.equal(typed.type("Ada Byron", 100), "Ada Byron");
const strokes = typed.strokes();
assert.ok(strokes.length >= 8);
strokes.slice(1).forEach((stroke, k) => assert.ok(stroke[0][3] >= strokes[k].at(-1)[3], "one stroke after another"));
const first = strokes[0];
typed.type("Ada Byro", 9000);
assert.equal(typed.strokes()[0], first, "what is already written stays as it was");
typed.type("Ada Byrne", 9100);
assert.equal(typed.typed, "Ada Byrne");
for (const name of ["Bartholomew Featherstone", "An extraordinarily long name that goes on and on and on"]) {
  const long = createSignature();
  const kept = long.type(name, 0, true);
  assert.ok(name.startsWith(kept) && kept.length >= 24, `${name} is written smaller (${kept})`);
  assert.ok(long.strokes().flat().every(([x, y, half, at]) => [x, y, half, at].every(Number.isFinite) && x < LINE.width && half > 0 && at === 0), "inside the line, and all at once with no movement");
}

// Every letter of the hand, and the ones it lacks.
for (const ch of "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-'’.éÜñçŁ") {
  const one = createSignature();
  one.type(ch, 0, true);
  assert.equal(one.typed, ch);
  if (inHand(ch)) assert.ok(one.strokes().length > 0 && !one.print, `${ch} is written`);
  else assert.equal(one.print?.text, ch, `${ch} is set in type`);
}
for (const name of ["李小龍", "محمد", "Jürgen Ångström", "Agent 47", "👩‍🚀 Ada", "𝒜da", "a\u0000b\nc", "\ud800x"]) {
  const one = createSignature();
  one.type(name, 0);
  assert.ok(one.signed && createSignature(one.kept()).typed === one.typed, `${name} is kept as it was typed`);
  assert.ok(one.strokes().flat().flat().every(Number.isFinite));
  one.type("", 10);
  assert.equal(one.signed, false);
}
assert.ok(inHand("Zoë O’Brien-Smith Jr."));
typed.clear();
assert.deepEqual([typed.signed, typed.typed, typed.strokes().length, typed.kept()], [false, "", 0, null]);

/* ---- How it hangs ---- */

for (const wide of [true, false]) {
  assert.ok(Math.abs(arriving(0, wide)) > 0.8, "it comes in from the side");
  assert.equal(Math.abs(arriving(1, wide)), 0, "and hangs straight");
  let most = Infinity;
  for (let part = 0; part < 4; part += 1) {
    const here = Math.max(...Array.from({ length: 25 }, (_, k) => Math.abs(arriving((part + k / 25) / 4, wide))));
    assert.ok(here < most, "less each way");
    most = here;
  }
}
let swing = { ...hanging(), angle: 0.5, give: 20 };
let time = 0;
let widest = 0;
while (!atRest(swing) && time < 20) {
  swing = swung(swing, 1 / 60, null);
  time += 1 / 60;
  widest = Math.max(widest, Math.abs(swing.angle));
}
assert.ok(time < 10 && widest < 0.51, `let go, it comes to rest (${time.toFixed(1)} s)`);
swing = hanging();
const hand = held(0, 200, 90);
for (let k = 0; k < 60; k += 1) swing = swung(swing, 1 / 60, hand);
assert.ok(Math.abs(swing.angle - hand.angle) < 0.001 && hand.angle < 0 && hand.give < 26);
assert.equal(bars(5), bars(5));
assert.notEqual(bars(5), bars(6));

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
