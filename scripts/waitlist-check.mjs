/**
 * relynked.com/waitlist: its Pages Functions (functions/api/waitlist) with no network, and the page's words.
 *
 *   node scripts/waitlist-check.mjs
 *
 * Holds: join, status and place go to the API's /waitlist routes with the secret and the visitor's address and
 * nothing else of the visitor's; a GET to join is refused; another site's Origin is refused; place passes only a code
 * of the right shape and answers 404 itself for anything else; /waitlist stays with the site (_routes.json) and is never
 * a shop name; since 30 Nov 2026 the page is gone and /waitlist is a 301 to the beta; the privacy page still says what
 * is kept; the home page's main button is Join the beta.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { onRequestPost as joinPost, onRequestGet as joinGet } from "../functions/api/waitlist/join.js";
import { onRequestGet as statusGet } from "../functions/api/waitlist/status.js";
import { onRequestGet as placeGet, codeFrom } from "../functions/api/waitlist/place.js";
import { isHandle } from "../functions/_shop.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (p) => readFileSync(join(root, p), "utf8");
let failed = 0;
let passed = 0;
const ok = (c, n, d = "") => {
  if (c) passed++;
  else failed++;
  console.log(`  ${c ? "ok  " : "FAIL"}  ${n}${c || !d ? "" : "  (" + d + ")"}`);
};

const calls = [];
globalThis.fetch = async (url, init = {}) => {
  calls.push({ url: String(url), init, headers: new Headers(init.headers || {}) });
  return new Response(JSON.stringify({ ok: true, place: 3 }), { status: 200, headers: { "content-type": "application/json", "set-cookie": "x=1" } });
};
const SECRET = "p".repeat(40);
const ENV = { SHOP_PAGES_API: "https://api.example.com", SHOP_PAGES_PROXY_SECRET: SECRET };
const ctx = (method, url, body, headers = {}, env = ENV) => ({
  request: new Request(url, { method, headers: { "cf-connecting-ip": "102.89.1.2", cookie: "session=abc", referer: "https://relynked.com/waitlist", ...headers }, ...(body !== undefined ? { body } : {}) }),
  env,
});

let r = await statusGet(ctx("GET", "https://relynked.com/api/waitlist/status"));
let c = calls.at(-1);
ok(r.status === 200 && c.url === "https://api.example.com/waitlist/status", "status goes to /waitlist/status");
ok(c.headers.get("x-relynked-proxy") === SECRET && c.headers.get("x-relynked-client-ip") === "102.89.1.2" && !c.headers.has("cookie") && !c.headers.has("referer"), "with the secret and the address, nothing else of the visitor's");
ok(!r.headers.has("set-cookie"), "the API's own headers never reach the visitor");

const body = JSON.stringify({ name: "Ada", phone: "08031234567" });
r = await joinPost(ctx("POST", "https://relynked.com/api/waitlist/join", body, { "content-type": "application/json", origin: "https://relynked.com" }));
c = calls.at(-1);
ok(r.status === 200 && c.url === "https://api.example.com/waitlist/join" && c.init.method === "POST" && c.init.body === body, "join goes to /waitlist/join as typed");
ok(r.headers.get("cache-control") === "no-store", "a join is never kept");
const before = calls.length;
r = await joinPost(ctx("POST", "https://relynked.com/api/waitlist/join", body, { "content-type": "application/json", origin: "https://evil.example" }));
ok(r.status === 403 && calls.length === before, "another site's page: 403, the API is never asked");
r = await joinPost(ctx("POST", "https://relynked.com/api/waitlist/join", "x=1", { "content-type": "application/x-www-form-urlencoded" }));
ok(r.status === 415 && calls.length === before, "JSON only");
r = await joinGet(ctx("GET", "https://relynked.com/api/waitlist/join"));
ok(r.status === 405, "a GET to join is refused");

r = await placeGet(ctx("GET", "https://relynked.com/api/waitlist/place?code=ab3cde"));
c = calls.at(-1);
ok(r.status === 200 && c.url === "https://api.example.com/waitlist/place?code=AB3CDE", "place passes the code, upper cased");
const n = calls.length;
for (const bad of ["", "AB3CD", "AB3CDE7", "IL0O10", "%3Cscript%3E", "AB3CDE%26x%3D1"]) {
  r = await placeGet(ctx("GET", `https://relynked.com/api/waitlist/place?code=${bad}`));
  ok(r.status === 404 && calls.length === n, `place refuses "${bad}" itself`);
}
ok(codeFrom("not a url") === null, "a broken address is no code");
r = await placeGet(ctx("GET", "https://relynked.com/api/waitlist/place?code=AB3CDE&code=ZZZZZZ&x=1"));
ok(calls.at(-1).url === "https://api.example.com/waitlist/place?code=AB3CDE", "only the one code goes on, nothing else from the address");

// A place in line is never cached (privacy review of website#21); the status may be, a minute.
r = await placeGet(ctx("GET", "https://relynked.com/api/waitlist/place?code=AB3CDE"));
ok(r.headers.get("cache-control") === "no-store", "a place answer is never cached", r.headers.get("cache-control"));
r = await statusGet(ctx("GET", "https://relynked.com/api/waitlist/status"));
ok(r.headers.get("cache-control") === "public, max-age=60", "the status may be kept a minute");

const routes = JSON.parse(read("_routes.json"));
ok(routes.exclude.includes("/waitlist") && routes.exclude.includes("/waitlist.html"), "/waitlist stays a page of the site (_routes.json)");
ok(!isHandle("waitlist"), "and waitlist is never a shop name");

// THE PAGE IS GONE (coordinator, 30 Nov 2026): /waitlist is a 301 to the beta, and the page, its stylesheet and its
// script are deleted. The functions above stay: a shared place link still answers, and the API keeps the list.
const redirects = read("_redirects");
ok(/^\/waitlist\s+\/beta\s+301$/m.test(redirects) && /^\/waitlist\.html\s+\/beta\s+301$/m.test(redirects), "/waitlist and /waitlist.html are 301s to the beta");
for (const gone of ["waitlist.html", "assets/css/waitlist.css", "assets/js/waitlist.js"]) ok(!existsSync(join(root, gone)), `${gone} is gone`);
const added = [read("functions/api/waitlist/join.js"), read("functions/api/waitlist/status.js"), read("functions/api/waitlist/place.js")].join("\n");
ok(!/[\u2013\u2014]/.test(added), "no em or en dash in the functions");
const privacy = read("privacy.html");
ok(!/Relynked Business|both (Relynked )?products|our products/.test(privacy), "the privacy page no longer calls Relynked and Remy two products");
ok(privacy.includes('id="waitlist"') && /To be removed, reply to our email or message us on WhatsApp/.test(privacy), "the privacy page says what is kept and how to be removed");
ok(/remove your name, number, email and business details from the list, and keep only what the law requires/.test(privacy) && !/we delete your details/.test(privacy), "removal is described as it is done, not as a deletion");
ok(privacy.includes("12 months after the waitlist closes, or until you ask to be removed, whichever is sooner"), "the waitlist has an end date");
const home = read("index.html");
// The site's main button is Join the beta, not the waitlist (founder, 30 Nov 2026): the home page no longer
// carries the button that turned into Join the waitlist.
ok(!home.includes("data-waitlist-cta") && !home.includes("waitlist-cta.js") && home.includes('href="/beta">Join the beta'), "the home page's main button is Join the beta, and nothing on it turns into the waitlist");

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
