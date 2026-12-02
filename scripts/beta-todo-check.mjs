/**
 * relynked.com/beta/todo (a tester's to-do list, relynked server 0631) and its three Pages Functions, with no network:
 * a fake API records what it is asked.
 *
 *   node scripts/beta-todo-check.mjs
 *
 * Holds: the three calls go to the API as POST with the proxy secret and the visitor's address, the token in the body
 * and never in an address; a GET is refused; nothing is kept (no-store); the page stays a page of the site
 * (_routes.json); no inline script, no third party call (fonts are the site's own), no em or en dash; the token is
 * read after the # and leaves the address bar; nothing is built from HTML strings; the loops stop when off screen
 * and stand still for reduced motion; light on data.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { onRequestPost as me, onRequestGet as meGet } from "../functions/api/beta/todo/me.js";
import { onRequestPost as tap, onRequestGet as tapGet } from "../functions/api/beta/todo/tap.js";
import { onRequestPost as rem, onRequestGet as remGet } from "../functions/api/beta/todo/reminders.js";
import { onRequestPost as openFn, onRequestGet as openGet } from "../functions/api/beta/todo/open.js";
import { onRequestPost as numStart, onRequestGet as numStartGet } from "../functions/api/beta/todo/number/start.js";
import { onRequestPost as numFinish, onRequestGet as numFinishGet } from "../functions/api/beta/todo/number/finish.js";
import { onRequestPost as hExchange, onRequestGet as hExchangeGet } from "../functions/api/beta/todo/handoff/exchange.js";

const root = fileURLToPath(new URL("..", import.meta.url));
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
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "content-type": "application/json", "set-cookie": "x=1", "cache-control": "public, max-age=60" } });
};
const SECRET = "p".repeat(40);
const ENV = { SHOP_PAGES_API: "https://api.example.com", SHOP_PAGES_PROXY_SECRET: SECRET };
const TOKEN = "A".repeat(43);
const ctx = (path, body, env = ENV, origin = null) => {
  const h = { "cf-connecting-ip": "102.89.1.2", cookie: "session=abc", referer: "https://relynked.com/beta/todo", "content-type": "application/json" };
  if (origin) h.origin = origin;
  return { request: new Request("https://relynked.com/api/beta/todo/" + path, { method: "POST", headers: h, body }), env };
};

for (const [name, fn, getFn] of [["me", me, meGet], ["tap", tap, tapGet], ["reminders", rem, remGet], ["open", openFn, openGet], ["number/start", numStart, numStartGet], ["number/finish", numFinish, numFinishGet], ["handoff/exchange", hExchange, hExchangeGet]]) {
  const body = JSON.stringify({ token: TOKEN, item: "final_report", done: true });
  const r = await fn(ctx(name, body));
  const c = calls.at(-1);
  ok(c.url === `https://api.example.com/beta/todo/${name}` && c.init.method === "POST" && c.init.body === body, `${name} goes to /beta/todo/${name} as sent`);
  ok(!c.url.includes(TOKEN) && c.headers.get("x-relynked-proxy") === SECRET && c.headers.get("x-relynked-client-ip") === "102.89.1.2" && !c.headers.has("cookie") && !c.headers.has("referer"), `${name}: the token only in the body; the secret and the visitor's address; no cookie, no referrer`);
  ok(r.status === 200 && r.headers.get("cache-control") === "no-store" && !r.headers.has("set-cookie"), `${name}: never kept, and the API's own headers never reach the page`);
  ok((await getFn()).status === 405, `a GET to ${name} is refused`);
}
const n = calls.length;
ok((await me(ctx("me", "{}", {}))).status === 503 && calls.length === n, "not set up: 503, the API is never asked");
ok((await me(ctx("me", "{}", ENV, "https://evil.example"))).status === 403 && calls.length === n, "another site's page cannot post through a visitor's browser");

const read = (p) => readFileSync(join(root, p), "utf8");
const page = read("beta/todo.html");
const js = read("assets/js/beta-todo.js");
const css = read("assets/css/beta-todo.css");
const routes = JSON.parse(read("_routes.json"));
ok(routes.exclude.includes("/beta/*") && !routes.exclude.some((p) => p.startsWith("/api")), "/beta/todo stays a page of the site; /api reaches the functions");
ok(!/<script(?![^>]*\bsrc=)/i.test(page) && !/\son[a-z]+=/i.test(page), "no inline script or handler (the site's CSP allows none)");
ok(!/fonts\.googleapis|fonts\.gstatic|https?:\/\/(?!relynked\.com)[a-z]/i.test(page + css) && /\/assets\/fonts\/fonts\.css/.test(page), "no third party at all; the site's own fonts");
ok(!/[\u2013\u2014]/.test(page + js + css), "no em or en dash in the page, the script or the styles");
ok(/<meta name="referrer" content="no-referrer">/.test(page) && /name="robots" content="noindex,nofollow"/.test(page), "no referrer, not indexed");
ok(/\^#\(\[A-Za-z0-9_-\]\{43\}\)\$/.test(js) && /\^#o=/.test(js) && /history\.replaceState\(null, "", location\.pathname\)/.test(js), "the token is read after the # (and #o= for the email's code) and leaves the address bar at once");
ok(!/innerHTML|insertAdjacentHTML|outerHTML|document\.write/.test(js), "nothing is built from HTML strings (textContent only)");
ok(/if \(typeof v\.reminders === "boolean"\) main\.appendChild\(remindersCard\(v\.reminders\)\)/.test(js) && /post\("reminders", \{ token: token, on: want \}\)/.test(js) && /setAttribute\("role", "switch"\)/.test(js) && /paint\(!want\)/.test(js), "morning reminders (0638): a switch shown only when the server says on or off, posted with the token, put back if the server says no");
ok(/tile\("phone", "WhatsApp number", numberFlow\)/.test(js) && /if \(app\) \{[^}]*tile\("receipt-tick", "Relynked app"/.test(js) && /"tiles" \+ \(app \? "" : " solo"\)/.test(js) && /Or open the link we sent you on WhatsApp or by email\./.test(js), "open screen (option C): a WhatsApp tile always, the Relynked app tile only while the handoff is on, alone it is centred (solo)");
ok(/r\.status === 404 && r\.json\.error === "gone"/.test(js) && /done\(false\); \}, 2500\)/.test(js), "the handoff counts as on only when the server says so; off on 404 off, no answer or any doubt");
ok(["phone", "receipt-tick"].every((n) => { try { return /^<svg[\s\S]*class="ink"[\s\S]*<\/svg>\s*$/.test(readFileSync(new URL(`../assets/doodles/${n}.svg`, import.meta.url), "utf8")); } catch { return false; } }) && /\.row2\.more\{display:flex/.test(css), "the tiles' doodles are the site's own traced files; the links under a card never run together");
ok(/IntersectionObserver/.test(js) && /prefers-reduced-motion: reduce/.test(js) && /prefers-reduced-motion:reduce/.test(css) && /document\.hidden/.test(js), "loops play only on screen and while the page is shown; still for reduced motion");
ok(!/\b(bonus|earn|salary)\b/i.test(page + js), "nothing about tester pay on the page");
const kb = (page.length + js.length + css.length) / 1024;
ok(kb < 90, `light on data: page, script and styles ${kb.toFixed(1)} KB before compression`);
const keys = ["sign_in", "create_business", "add_items", "three_ways", "shop_details", "shop_page", "message_shop", "place_order", "voice_photo", "change_mind", "handover", "ask_remy", "orders", "once", "checkin", "final_report"];
// Real app screenshots for every task done in the app, the check-in and the final questions; drawn WhatsApp loops for
// the 4 customer tasks (founder, 30 Nov 2026: "we need 1:1").
const shots = JSON.parse(/var SHOTS = (\{.*?\});\n/s.exec(js)[1]);
const drawn = ["message_shop", "place_order", "voice_photo", "change_mind"];
ok(keys.every((k) => (k in shots) !== drawn.includes(k)) && drawn.every((k) => new RegExp(`\\n    ${k}: \\{ ms: (\\d+)`).test(js)), "a loop for each of the 16 tasks: 12 from real app screenshots, 4 drawn WhatsApp loops");
let biggest = 0;
for (const [k, v] of Object.entries(shots)) {
  const files = v.frames.map((f) => join(root, "assets/beta/todo", k, f[0] + ".webp"));
  const kb = files.reduce((t, f) => t + readFileSync(f).length, 0) / 1024;
  biggest = Math.max(biggest, kb);
  ok(files.length >= 3 && files.length <= 7 && kb < 150 && v.frames.every((f) => f[1] === null || (f[1] >= 0 && f[1] <= 100 && f[2] >= 0 && f[2] <= 100)), `${k}: ${files.length} real frames, ${kb.toFixed(1)} KB, taps inside the screen`);
}
ok(/loading = "lazy"/.test(js) && /data-src/.test(js), "only the first frame of a task loads until it scrolls into view");
// The pace (founder, 30 Nov 2026: "animations move too fast"): about twice as slow, steps held, a pause on the result.
const pace = /var SLOW = ([\d.]+), STEP_HOLD = (\d+), PAUSE = (\d+), LOOP_MIN = (\d+), LOOP_MAX = (\d+);/.exec(js);
ok(!!pace && +pace[1] >= 1.8 && +pace[1] <= 2.5 && +pace[2] >= 1500 && +pace[3] >= 2000 && +pace[3] <= 3000 && +pace[4] === 8000 && +pace[5] === 12000, "loops about twice as slow: steps held 1.5 s or more, 2 to 3 s on the result, 8 to 12 s in all");
ok(!/repeating-linear-gradient/.test(css), "no fluted glass (stripes) anywhere on the page");
ok(/Use your phone number instead/.test(js) && /Open with my number/.test(js) && /autocomplete", "one-time-code"/.test(js) && /number\/start/.test(js) && /number\/finish/.test(js), "the number and code flow: offered on the bad and no link states and on the list; the code field autofills");

// The app handoff (0635): the code and state only after the #, the state checked against this tab's, the hosts fixed.
ok(/\^#h=\(\[A-Za-z0-9_-\]\{43\}\)&state=/.test(js) && /takeSavedState\(\)/.test(js) && /saved === state/.test(js) && /This did not start on this phone/.test(js), "the handoff: code and state after the #; the state must match what this tab saved, another state opens nothing");
ok(/beta: "https:\/\/beta\.relynked\.com", app: "https:\/\/app\.relynked\.com"/.test(js) && /\/todo-handoff\?state=/.test(js) && /crypto\.getRandomValues/.test(js), "the handoff goes only to beta.relynked.com or app.relynked.com, with a random state");
ok(/This opens " \+ who \+ " list/.test(js) && /var fresh = r\.json\.token;/.test(js) && /label: "Cancel"/.test(js), "the app's own handoff names whose list it opens and keeps the phone's old token until the tester confirms (review of #394, finding 3)");
console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
