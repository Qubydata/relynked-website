/**
 * The shop subdomain Worker (workers/shop-subdomain/index.mjs), with no network and no Cloudflare: a fake relynked.com
 * answers the Worker's requests.
 *
 *   node scripts/shop-subdomain-check.mjs
 *
 * Holds: Relynked's own hosts (the list in functions/_hosts.js, the hosts in DNS today, any name with a brand word)
 * pass straight through untouched; a name that is not a shop gets the friendly 404 page; a shop's page, photos,
 * videos, banners, report and cart are asked of relynked.com/<handle> with the Worker's secret and the visitor's
 * address and nothing else of the visitor's; /<handle> on its own host goes to /; a TikTok link's values go on, nothing
 * else of the address; no cookie ever leaves; redirects only to the new name's own host; robots.txt and sitemap.xml;
 * off without its secret. When the backend checkout is next to this one (or RELYNKED_BACKEND names it), the host list
 * is compared with the API's in both directions.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import worker, { bodyUpTo, labelOf, MAX_POST_BYTES, notFoundPage, pageQuery, RESERVED_HOSTS, rewriteLocation, robotsTxt, routeFor } from "../workers/shop-subdomain/index.mjs";
import { BRAND_WORDS, handleShaped, isRelynkedHost } from "../functions/_hosts.js";
import { NOT_A_PAGE } from "../functions/_shop.js";

const root = fileURLToPath(new URL("..", import.meta.url));
let failed = 0;
let passed = 0;
const ok = (c, n, d = "") => {
  if (c) passed++;
  else failed++;
  console.log(`  ${c ? "ok  " : "FAIL"}  ${n}${c || !d ? "" : "  (" + d + ")"}`);
};

const SECRET = "w".repeat(40);
const ENV = { SHOP_WORKER_SECRET: SECRET };
const calls = [];
/** relynked.com as the Worker sees it; a test may answer itself. */
let upstream = null;
globalThis.fetch = async (input, init = {}) => {
  const req = input instanceof Request ? input : null;
  calls.push({ url: req ? req.url : String(input), passed: !!req, init, headers: new Headers(req ? req.headers : init.headers || {}), body: init.body });
  if (upstream) return upstream(req ? req.url : String(input), init);
  return new Response("<html>the page</html>", {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=2", "content-security-policy": "default-src 'none'; img-src 'self'", "set-cookie": "rl_session=evil; Domain=.relynked.com; Path=/", "x-powered-by": "api", link: '<https://mama-put.relynked.com>; rel="canonical"', "x-relynked-subdomain": "ok" },
  });
};

async function hit(url, { method = "GET", headers = {}, body, env = ENV } = {}) {
  calls.length = 0;
  const res = await worker.fetch(new Request(url, { method, headers: { "cf-connecting-ip": "203.0.113.9", ...headers }, body }), env);
  return { res, text: method === "HEAD" ? "" : await res.text(), calls: [...calls] };
}

console.log("Relynked's own hosts pass straight through");
// The proxied hosts in DNS on 5 Dec 2026 (dns.google listing of every name in the handbook and the code repos), and the planned ones.
const LIVE_DNS = ["www", "app", "staff", "floor", "remy", "vettar", "beta", "nana", "tiles", "simple", "vettar-build", "vettar-api", "vettar-owners", "send", "mail"];
for (const h of LIVE_DNS) {
  const r = await hit(`https://${h}.relynked.com/some/path?x=1`, { headers: { cookie: "s=1" } });
  ok(r.calls.length === 1 && r.calls[0].passed && r.calls[0].url === `https://${h}.relynked.com/some/path?x=1` && r.calls[0].headers.get("cookie") === "s=1", `${h}.relynked.com (in DNS today) passes through untouched, cookies and all`);
}
const notPassed = RESERVED_HOSTS.filter((h) => routeFor(`${h}.relynked.com`, "/").kind !== "pass");
ok(notPassed.length === 0, `every one of the ${RESERVED_HOSTS.length} reserved host words passes through`, notPassed.join(", "));
for (const h of ["api", "beta", "staff", "status", "owners", "manage", "relynked-app", "myvettar", "remyhelper", "ask-remy"]) ok(routeFor(`${h}.relynked.com`, "/").kind === "pass", `${h}.relynked.com is Relynked's, never a shop`);
for (const host of ["relynked.com", "www.mama-put.relynked.com", "a.b.relynked.com", "mama-put.example.com", "relynked.com.evil.example"]) ok(routeFor(host, "/").kind === "pass", `${host} is not one label under relynked.com: passed through`);
ok((await hit("https://app.relynked.com/", { env: {} })).calls[0]?.passed === true, "with no secret at all, Relynked's hosts still pass through");
ok(isRelynkedHost("NANA") && !isRelynkedHost("mama-put"), "isRelynkedHost reads one label, any case");

console.log("\nA name that is not a shop: the friendly page");
for (const label of ["ab", "x--y", "12345", "a_b", "x".repeat(31), "xn--80ak6aa92e"]) {
  const r = await hit(`https://${label}.relynked.com/`);
  ok(r.res.status === 404 && r.calls.length === 0 && /isn't a shop yet/.test(r.text), `${label}.relynked.com: 404 page, relynked.com never asked`, `${r.res.status} ${r.calls.length}`);
}
upstream = () => new Response("gone", { status: 404, headers: { "cache-control": "public, max-age=60" } });
const unknown = await hit("https://nobodyhasthis.relynked.com/");
ok(unknown.res.status === 404 && unknown.text.includes("nobodyhasthis.relynked.com isn't a shop yet"), "an unknown handle (relynked.com answers 404): the friendly page with its name");
ok(/noindex/.test(unknown.res.headers.get("x-robots-tag") || "") && /<meta name="robots" content="noindex/.test(unknown.text), "never indexed");
ok(/default-src 'none'/.test(unknown.res.headers.get("content-security-policy") || "") && !unknown.res.headers.has("set-cookie"), "a strict policy, no cookie");
ok(unknown.text.includes('href="https://relynked.com/"') && unknown.text.includes("Get your own shop page free"), "a way into Relynked");
ok(!/[–—]/.test(notFoundPage("x")), "no long dashes on the page");
ok(!notFoundPage('"><script>').includes("<script>"), "the name on the page is only letters, digits and hyphens");
for (const path of ["/pricing", "/beta", "/admin", "/other-shop/photo/x.jpg", "/mama-put/photo/not-a-photo.jpg", "/mama-put/anything", "/.env", "/wp-login.php"]) {
  const r = await hit(`https://mama-put.relynked.com${path}`);
  ok(r.res.status === 404 && r.calls.length === 0, `mama-put.relynked.com${path}: the friendly 404 (the rest of the site is never served under a shop)`);
}
upstream = null;

console.log("\nA shop's page");
const pg = await hit("https://mama-put.relynked.com/", { headers: { cookie: "rl_session=1", referer: "https://elsewhere.example/", authorization: "Bearer x", "x-relynked-worker": "forged" } });
const up = pg.calls[0];
ok(pg.res.status === 200 && pg.text === "<html>the page</html>", "the page is relynked.com's page");
ok(up?.url === "https://relynked.com/mama-put" && !up.passed, "asked at https://relynked.com/<handle>", up?.url);
ok(up?.headers.get("x-relynked-worker") === SECRET && up?.headers.get("x-relynked-visitor") === "203.0.113.9", "with the Worker's secret (not the visitor's forged one) and the visitor's address");
ok(!up?.headers.has("cookie") && !up?.headers.has("referer") && !up?.headers.has("authorization"), "and nothing else of the visitor's: no cookie, referrer or authorization");
ok(up?.init.redirect === "manual", "redirects are not followed by the Worker");
ok(!pg.res.headers.has("set-cookie") && !pg.res.headers.has("x-powered-by") && !pg.res.headers.has("x-relynked-subdomain"), "the answer's cookie and other headers never reach the shop host (web-26)");
ok(pg.res.headers.get("content-security-policy") === "default-src 'none'; img-src 'self'" && /max-age=31536000/.test(pg.res.headers.get("strict-transport-security") || ""), "the page's own policy is kept, plus HSTS");
ok(pg.res.headers.get("link") === '<https://mama-put.relynked.com>; rel="canonical"', "the canonical address is passed back");
const head = await hit("https://mama-put.relynked.com/", { method: "HEAD" });
ok(head.res.status === 200 && head.calls[0]?.init.method === "GET" && (await head.res.text()) === "", "HEAD: asked as GET, answered with no body");
const q = await hit("https://mama-put.relynked.com/?r=K7Q4M&utm_source=tiktok&ttclid=abc&fbclid=x&email=a@b.c");
ok(q.calls[0]?.url === "https://relynked.com/mama-put?r=K7Q4M&utm_source=tiktok&ttclid=abc", "a TikTok link's ref and an ad's own values go on; nothing else of the address", q.calls[0]?.url);
ok(pageQuery("?utm_campaign=" + "A".repeat(1001)) === "" && pageQuery("") === "", "a value over 1000 characters does not go on");
const upper = await hit("https://Mama-Put.relynked.com/");
ok(upper.calls[0]?.url === "https://relynked.com/mama-put", "capital letters in the host are the same shop");
const self = await hit("https://mama-put.relynked.com/mama-put?r=K7Q4M&junk=1");
ok(self.res.status === 301 && self.res.headers.get("location") === "/?r=K7Q4M" && self.calls.length === 0, "/<handle> on its own host goes to / (the page's address), with its ref");
ok((await hit("https://mama-put.relynked.com/", { method: "POST", body: "x" })).res.status === 405, "nothing is posted to the page itself");
ok((await hit("https://mama-put.relynked.com/", { method: "PUT" })).res.status === 405, "only GET, HEAD and POST");

console.log("\nIts photos, videos, banners, report and cart");
const id = "0123abcd-0000-4000-8000-0123456789ab";
for (const [path, want] of [
  [`/mama-put/photo/${id}-t.jpg`, `https://relynked.com/mama-put/photo/${id}-t.jpg`],
  [`/mama-put/photo/${id}-l.jpg`, `https://relynked.com/mama-put/photo/${id}-l.jpg`],
  [`/mama-put/video/${id}`, `https://relynked.com/mama-put/video/${id}`],
  ["/mama-put/banner/market-1.svg?c=AABBCC,112233&m=d&x=1", "https://relynked.com/mama-put/banner/market-1.svg?c=aabbcc,112233&m=d"],
  ["/mama-put/report", "https://relynked.com/mama-put/report"],
  ["/sitemap.xml", "https://relynked.com/sitemap-shop-mama-put.xml"],
]) {
  const r = await hit(`https://mama-put.relynked.com${path}`);
  ok(r.res.status === 200 && r.calls[0]?.url === want, `${path} is asked as ${want.replace("https://relynked.com", "")}`, r.calls[0]?.url);
}
const cart = await hit("https://mama-put.relynked.com/mama-put/order", { method: "POST", headers: { "content-type": "application/json", cookie: "c=1" }, body: '{"items":[]}' });
ok(cart.calls[0]?.url === "https://relynked.com/mama-put/order" && cart.calls[0]?.init.method === "POST" && cart.calls[0]?.body === '{"items":[]}' && cart.calls[0]?.headers.get("content-type") === "application/json" && !cart.calls[0]?.headers.has("cookie"), "a cart is posted on as it came, with its type and no cookie");
ok((await hit(`https://mama-put.relynked.com/mama-put/photo/${id}-t.jpg`, { method: "POST", body: "x" })).res.status === 405, "nothing is posted to a photo");
const robots = await hit("https://mama-put.relynked.com/robots.txt");
ok(robots.res.status === 200 && robots.calls.length === 1 && robots.calls[0].url === "https://relynked.com/mama-put" && robots.text === robotsTxt("mama-put") && robots.text.includes("Sitemap: https://mama-put.relynked.com/sitemap.xml") && /Disallow: \/mama-put\/report/.test(robots.text), "robots.txt: the page may be read, the forms not, and it names the shop's sitemap");

console.log("\nBrand names and refused handles are never a shop subdomain (founder, Dec 2026)");
{
  // Not claimed by anyone (the API keeps every brand out of claims): relynked.com answers 404.
  upstream = () => new Response("gone", { status: 404, headers: { "x-relynked-subdomain": "no" } });
  for (const brand of ["google", "dangote", "mtn", "meta", "facebook", "gtbank", "opay"]) {
    const r = await hit(`https://${brand}.relynked.com/`);
    ok(r.res.status === 404 && r.text.includes(`${brand}.relynked.com isn't a shop yet`), `${brand}.relynked.com: the friendly not found page`);
    const rb = await hit(`https://${brand}.relynked.com/robots.txt`);
    ok(rb.res.status === 404 && !rb.text.includes("Sitemap"), `${brand}.relynked.com/robots.txt: no robots, no sitemap`);
    const ph = await hit(`https://${brand}.relynked.com/${brand}/photo/${"0".repeat(8)}-0000-4000-8000-${"0".repeat(12)}-t.jpg`);
    ok(ph.res.status === 404 && /isn't a shop yet/.test(ph.text), `${brand}.relynked.com photos: the friendly 404`);
  }
  // Even if such a name had been claimed under an older rule (or approved from the bank), the API marks it "no": never served here.
  upstream = () => new Response("<html>a page</html>", { status: 200, headers: { "content-type": "text/html", "x-relynked-subdomain": "no" } });
  for (const brand of ["google", "dangote", "mtn"]) {
    const r = await hit(`https://${brand}.relynked.com/`);
    ok(r.res.status === 404 && !r.text.includes("a page"), `${brand}.relynked.com, claimed under an older rule: still the friendly 404 (it keeps relynked.com/${brand})`);
    ok((await hit(`https://${brand}.relynked.com/robots.txt`)).res.status === 404, `${brand}.relynked.com/robots.txt, claimed under an older rule: 404`);
  }
  // An answer that does not say (an API before this change): never served.
  upstream = () => new Response("<html>a page</html>", { status: 200, headers: { "content-type": "text/html" } });
  ok((await hit("https://mama-put.relynked.com/")).res.status === 404, "an answer without the API's mark is never served");
  upstream = () => new Response("busy", { status: 503, headers: { "retry-after": "5" } });
  ok((await hit("https://mama-put.relynked.com/")).res.status === 503, "the API busy: busy, not 'isn't a shop'");
  upstream = null;
}

console.log("\nRedirects");
upstream = () => new Response(null, { status: 301, headers: { location: "/new-name", "cache-control": "public, max-age=300" } });
const renamed = await hit("https://old-name.relynked.com/");
ok(renamed.res.status === 301 && renamed.res.headers.get("location") === "https://new-name.relynked.com/", "a kept old name leads to the new name's own host");
for (const [loc, want] of [
  ["https://new-name.relynked.com", "https://new-name.relynked.com/"],
  ["https://relynked.com/new-name", "https://relynked.com/new-name"],
  ["https://relynked.com/app", null],
  ["https://relynked.com/s/abc", null],
  ["https://evil.example/", null],
  ["//evil.example", null],
  ["/app", null],
  ["https://app.relynked.com/", null],
  ["/new-name/photo/x", null],
]) ok(rewriteLocation(loc) === want, `${loc} -> ${want}`);
upstream = () => new Response(null, { status: 302, headers: { location: "https://evil.example/" } });
ok((await hit("https://old-name.relynked.com/")).res.status === 404, "a redirect anywhere else is never followed or passed on");
upstream = () => new Response(null, { status: 302, headers: { location: "https://media.example-bucket.com/v/abc?sig=1" } });
const vid = await hit(`https://mama-put.relynked.com/mama-put/video/${id}`);
ok(vid.res.status === 302 && vid.res.headers.get("location") === "https://media.example-bucket.com/v/abc?sig=1", "a video's short lived signed link is passed back as it is");
upstream = () => Promise.reject(new Error("down"));
const down = await hit("https://mama-put.relynked.com/");
ok(down.res.status === 503 && down.res.headers.get("cache-control") === "no-store", "relynked.com not answering: busy, try again, never kept");
upstream = null;

// The API's full address on the site: a new name that may never have a subdomain (a brand, a bank name) stays there.
upstream = () => new Response(null, { status: 301, headers: { location: "https://relynked.com/peakmilk", "cache-control": "public, max-age=300" } });
const toSite = await hit("https://old-name.relynked.com/");
ok(toSite.res.status === 301 && toSite.res.headers.get("location") === "https://relynked.com/peakmilk", "a kept old name whose new name may not have a subdomain leads to https://relynked.com/<new name>");
// A secret that differs between this Worker and the site: the site would send the Worker to its own host (S1).
upstream = () => new Response(null, { status: 301, headers: { location: "https://mama-put.relynked.com/", "cache-control": "public, max-age=3600" } });
const loop = await hit("https://mama-put.relynked.com/");
ok(loop.res.status === 503 && loop.res.headers.get("cache-control") === "no-store" && !loop.res.headers.has("location"), "a redirect back to this same host is refused (503, never kept), never a loop");
upstream = () => new Response(null, { status: 301, headers: { location: "/mama-put" } });
ok((await hit("https://mama-put.relynked.com/")).res.status === 503, "the same with a relative address");
upstream = () => new Response(null, { status: 301, headers: { location: "https://mama-put.relynked.com/" } });
ok((await hit("https://mama-put.relynked.com./")).res.status === 503, "the same when the visitor's host ends in a dot (mama-put.relynked.com.)");
upstream = null;
const slash = await hit("https://mama-put.relynked.com/mama-put?r=K7Q4M");
ok(slash.res.status === 301 && /max-age=300\b/.test(slash.res.headers.get("cache-control") || ""), "the Worker's own 301 (/<handle> to /) is kept 5 minutes, so a rollback is quick");

console.log("\nA cart or a report is never larger than the API takes");
const big = await hit("https://mama-put.relynked.com/mama-put/order", { method: "POST", headers: { "content-type": "application/json" }, body: "x".repeat(MAX_POST_BYTES + 1) });
ok(big.res.status === 413 && big.calls.length === 0, `over ${MAX_POST_BYTES} bytes: 413, relynked.com never asked`);
const fits = await hit("https://mama-put.relynked.com/mama-put/order", { method: "POST", headers: { "content-type": "application/json" }, body: "x".repeat(MAX_POST_BYTES) });
ok(fits.calls.length === 1 && fits.calls[0].body.length === MAX_POST_BYTES, "exactly the limit: passed on whole");
const lying = new Request("https://mama-put.relynked.com/mama-put/report", { method: "POST", body: new ReadableStream({ start(c) { for (let i = 0; i < 10; i++) c.enqueue(new Uint8Array(1000)); c.close(); } }), duplex: "half" });
ok((await bodyUpTo(lying)) === null, "a body with no length that runs past the limit is cut off while it is read");

console.log("\nOff without its secret");
const off = await hit("https://mama-put.relynked.com/", { env: { SHOP_WORKER_SECRET: "short" } });
ok(off.res.status === 503 && off.calls.length === 0 && off.res.headers.get("cache-control") === "no-store", "a shop host: not available right now (503, never kept), relynked.com not asked");

console.log("\nHandles and hosts agree");
for (const h of ["chef", "updates", "client", "owner", "build", "images", "files", "video", "app2", "api2", "sso", "wpad", "my"]) ok(routeFor(`${h}.relynked.com`, "/").kind === "pass", `${h}.relynked.com (planned or risky) is Relynked's, never a shop`);
ok(["rel-ynked", "vet-tar-api", "qubydata-x", "my-tevavid", "relinked"].every((h) => isRelynkedHost(h)), "Relynked's brand words count with hyphens in them too, as the API counts them");
const missingHere = RESERVED_HOSTS.filter((h) => !NOT_A_PAGE.has(h));
ok(missingHere.length === 0, "every reserved host word is also never a page on relynked.com/<word> (NOT_A_PAGE)", missingHere.join(", "));
ok(handleShaped("mama-put") && handleShaped("abc") && handleShaped("sport4me") && !handleShaped("ab") && !handleShaped("a".repeat(31)) && !handleShaped("-ab") && !handleShaped("ab-") && !handleShaped("a--b") && !handleShaped("12345"), "a handle's shape is the database's (3 to 30, single inner hyphens, a letter), always a valid DNS label");
ok(labelOf("Mama-Put.relynked.com.") === "mama-put" && labelOf("relynked.com") === null && labelOf("a.b.relynked.com") === null, "labelOf");
const toml = readFileSync(join(root, "workers/shop-subdomain/wrangler.toml"), "utf8");
ok(!/^\s*\[\[routes\]\]/m.test(toml) && /^# pattern = "\*\.relynked\.com\/\*"/m.test(toml), "wrangler.toml: the route stays commented out until the founder's DNS steps are done");
ok(!/SHOP_WORKER_SECRET\s*=/.test(toml), "no secret in wrangler.toml");

const candidates = [process.env.RELYNKED_BACKEND, join(root, "../relynked-backend"), join(root, "../relynked")].filter(Boolean);
const backend = candidates.map((d) => join(d, "server/api/src/shop-pages/reserved-hosts.ts")).find((f) => existsSync(f));
if (backend) {
  const text = readFileSync(backend, "utf8");
  const body = /RESERVED_HOSTS: readonly string\[\] = \[([\s\S]*?)\];/.exec(text)?.[1] ?? "";
  const api = new Set([...body.replace(/\/\/.*$/gm, "").matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]));
  const mine = new Set(RESERVED_HOSTS);
  ok(api.size > 0 && [...api].every((h) => mine.has(h)), `every host word the API refuses is passed through here (${backend})`, [...api].filter((h) => !mine.has(h)).join(", "));
  ok([...mine].every((h) => api.has(h)), "and the API refuses every word passed through here", [...mine].filter((h) => !api.has(h)).join(", "));
  const handlesTs = backend.replace(/reserved-hosts\.ts$/, "handles.ts");
  const brand = /BRAND_WORDS: readonly string\[\] = \[([^\]]*)\]/.exec(readFileSync(handlesTs, "utf8"))?.[1] ?? "";
  const apiBrand = [...brand.matchAll(/"([a-z0-9]+)"/g)].map((m) => m[1]);
  ok(apiBrand.length > 0 && apiBrand.join(",") === BRAND_WORDS.join(","), "the Worker's brand words are exactly the API's (handles.ts BRAND_WORDS)", apiBrand.join(","));
} else {
  console.log("  note  the backend checkout is not next to this one (set RELYNKED_BACKEND): the API's list was not compared");
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
