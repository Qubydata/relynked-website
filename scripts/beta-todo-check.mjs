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
import { onRequestPost as openFn, onRequestGet as openGet } from "../functions/api/beta/todo/open.js";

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

for (const [name, fn, getFn] of [["me", me, meGet], ["tap", tap, tapGet], ["open", openFn, openGet]]) {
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
ok(/IntersectionObserver/.test(js) && /prefers-reduced-motion: reduce/.test(js) && /prefers-reduced-motion:reduce/.test(css) && /document\.hidden/.test(js), "loops play only on screen and while the page is shown; still for reduced motion");
ok(!/\b(bonus|earn|salary)\b/i.test(page + js), "nothing about tester pay on the page");
const kb = (page.length + js.length + css.length) / 1024;
ok(kb < 90, `light on data: page, script and styles ${kb.toFixed(1)} KB before compression`);
const keys = ["sign_in", "create_business", "add_items", "three_ways", "shop_details", "shop_page", "message_shop", "place_order", "voice_photo", "change_mind", "handover", "ask_remy", "orders", "once", "checkin", "final_report"];
ok(keys.every((k) => new RegExp(`\\n    ${k}: \\{ ms: (\\d+)`).test(js)) && [...js.matchAll(/\n    [a-z_]+: \{ ms: (\d+)/g)].every((m) => +m[1] >= 3000 && +m[1] <= 5000), "a loop for each of the 16 tasks, each 3 to 5 seconds");

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
