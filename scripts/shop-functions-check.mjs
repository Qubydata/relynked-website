/**
 * The shop page functions' routing and safety rules, with no network and no Cloudflare: a fake API and a fake edge
 * cache drive functions/[handle].js, functions/[handle]/[[rest]].js and functions/s/[code].js as Pages would call them.
 *
 *   node scripts/shop-functions-check.mjs
 *
 * Holds: everything is off unless SHOP_PAGES_ENABLED is exactly "true" with an https API and a long secret; the site's
 * own pages, files and folders are never a shop (by _routes.json, which must be up to date, and by name); a handle
 * goes to the API with the secret and the visitor's address and nothing else of the visitor's; capital letters
 * redirect; only a page's own photos, its report page and its cart (POST) pass under its name; the short link takes
 * only a real code; the subdomain Worker's word for the visitor counts only with its secret; carts and reports are
 * small and typed; the visitor gets the API's safe headers plus HSTS and nothing else.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { isHandle, isPageRef, NOT_A_PAGE, shopsOn, subdomainRedirectOn, subdomainTarget, tiktokQuery, TIKTOK_KEYS } from "../functions/_shop.js";
import { onRequest as page } from "../functions/[handle].js";
import { onRequest as rest } from "../functions/[handle]/[[rest]].js";
import { onRequest as short } from "../functions/s/[code].js";
import { shopRoutes } from "./build-shop-routes.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
let failed = 0;
let passed = 0;
const ok = (c, n, d = "") => {
  if (c) passed++;
  else failed++;
  console.log(`  ${c ? "ok  " : "FAIL"}  ${n}${c || !d ? "" : "  (" + d + ")"}`);
};

// The edge cache: empty each time (the cache itself is shop-edge-check.mjs's).
globalThis.caches = { default: { match: async () => undefined, put: async () => undefined } };

// The API: records what it was asked, answers with a page and some headers the visitor must never see.
const calls = [];
/** A test may answer for the API itself (a sitemap, a failure); otherwise the API answers with a page. */
let apiAnswers = null;
globalThis.fetch = async (url, init = {}) => {
  calls.push({ url: String(url), init, headers: new Headers(init.headers || {}) });
  if (apiAnswers) return apiAnswers(String(url));
  return new Response("<html>from the api</html>", {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy": "default-src 'none'",
      "x-content-type-options": "nosniff",
      "set-cookie": "session=1",
      "x-powered-by": "api",
      "x-relynked-proxy": "echo",
    },
  });
};

const SECRET = "p".repeat(40);
const WORKER = "w".repeat(40);
const ON = { SHOP_PAGES_ENABLED: "true", SHOP_PAGES_API: "https://api.example.com", SHOP_PAGES_PROXY_SECRET: SECRET, SHOP_WORKER_SECRET: WORKER };
const NEXT = "the site's own file";

/** Calls a function as Pages would, with the params its file name gives. */
async function call(fn, path, { env = ON, params, method = "GET", headers = {}, body } = {}) {
  calls.length = 0;
  const request = new Request(`https://relynked.com${path}`, { method, headers: { "cf-connecting-ip": "203.0.113.7", ...headers }, body });
  let nexted = false;
  const context = {
    request,
    env,
    params: params ?? {},
    waitUntil: () => {},
    next: async () => {
      nexted = true;
      return new Response(NEXT, { status: 200 });
    },
  };
  const res = await fn(context);
  return { res, nexted, calls: [...calls], text: await res.text() };
}
const segs = (path) => path.split("?")[0].split("/").filter(Boolean);
const asPage = (path, o = {}) => call(page, path, { ...o, params: { handle: segs(path)[0] } });
const asRest = (path, o = {}) => call(rest, path, { ...o, params: { handle: segs(path)[0], rest: segs(path).slice(1) } });
const asShort = (code, o = {}) => call(short, `/s/${code}`, { ...o, params: { code } });

console.log("Off unless switched on and configured");
ok(!shopsOn({}), "no settings: off");
ok(!shopsOn({ ...ON, SHOP_PAGES_ENABLED: "TRUE" }) && !shopsOn({ ...ON, SHOP_PAGES_ENABLED: "1" }), "SHOP_PAGES_ENABLED must be exactly true");
ok(!shopsOn({ ...ON, SHOP_PAGES_API: "http://api.example.com" }) && !shopsOn({ ...ON, SHOP_PAGES_API: "https://api.example.com/x" }) && !shopsOn({ ...ON, SHOP_PAGES_API: "https://api.example.com:8443" }), "the API must be a bare https origin");
ok(!shopsOn({ ...ON, SHOP_PAGES_PROXY_SECRET: "s".repeat(31) }), "the proxy secret must be 32 characters or more");
ok(shopsOn(ON), "all three set: on");
for (const [what, fn] of [["a handle", () => asPage("/mama-put", { env: {} })], ["a photo", () => asRest(`/mama-put/photo/${"0".repeat(8)}-0000-0000-0000-${"0".repeat(12)}-t.jpg`, { env: {} })], ["a short link", () => asShort("abcdefg", { env: {} })]]) {
  const r = await fn();
  ok(r.nexted && r.calls.length === 0, `off: ${what} goes on to the site's files, the API is never asked`);
}

console.log("\nThe site's own names are never a shop");
const routes = shopRoutes(root);
let committed = null;
try {
  committed = JSON.parse(readFileSync(join(root, "_routes.json"), "utf8"));
} catch {
  committed = null;
}
ok(JSON.stringify(committed) === JSON.stringify(routes), "_routes.json is up to date (node scripts/build-shop-routes.mjs)");
ok(routes.include.length + routes.exclude.length <= 100, "within Cloudflare's 100 rules", String(routes.include.length + routes.exclude.length));
const topNames = [...new Set(routes.exclude.map((r) => r.replace(/^\//, "").replace(/\/\*$/, "").replace(/\.html$/, "")).filter(Boolean))];
const missing = topNames.filter((n) => isHandle(n));
ok(missing.length === 0, "every page, file and folder at the top of the site is also on the never-a-shop list (in case _routes.json is ever stale)", missing.join(", "));
for (const name of ["faq", "console", "pricing", "privacy", "data-deletion", "dashboard", "industries", "assets", "api", "o", "s"]) {
  const r = await asPage(`/${name}`);
  ok(r.nexted && r.calls.length === 0, `/${name} goes on to the site, never to the API`);
}
for (const name of ["www", "app", "staff", "admin", "login", "staging", "preview", "floor", "kitchen", "report", "remy", "relynked"]) ok(NOT_A_PAGE.has(name), `${name} is never a shop`);
for (const bad of ["ab", "-bad", "bad-", "x--y", "12345", "has_underscore", "a".repeat(31), "with.dot"]) ok(!isHandle(bad), `${JSON.stringify(bad)} cannot be a handle`);
ok(isHandle("mama-put") && isHandle("abc") && isHandle("shop-24"), "mama-put, abc and shop-24 can");

console.log("\nA handle");
const p = await asPage("/mama-put", { headers: { cookie: "a=b", referer: "https://elsewhere.example/", authorization: "Bearer x" } });
const asked = p.calls[0];
ok(p.res.status === 200 && p.text === "<html>from the api</html>", "/mama-put is the API's page");
ok(asked?.url === "https://api.example.com/shop-pages/mama-put", "asked at /shop-pages/<handle>", asked?.url);
ok(asked?.headers.get("x-relynked-proxy") === SECRET && asked?.headers.get("x-relynked-client-ip") === "203.0.113.7", "with the proxy secret and the visitor's address");
ok(!asked?.headers.get("cookie") && !asked?.headers.get("referer") && !asked?.headers.get("authorization"), "and nothing else of the visitor's: no cookie, referrer or authorization");
ok(!p.res.headers.get("set-cookie") && !p.res.headers.get("x-powered-by") && !p.res.headers.get("x-relynked-proxy"), "the visitor gets no cookie and no other header of the API's");
ok(p.res.headers.get("content-security-policy") === "default-src 'none'" && p.res.headers.get("x-content-type-options") === "nosniff" && /max-age=\d{7,}/.test(p.res.headers.get("strict-transport-security") || ""), "the API's policy and nosniff, plus HSTS");
const bare = await asRest("/mama-put");
ok(bare.calls[0]?.url === "https://api.example.com/shop-pages/mama-put", "a bare /<handle> reaching the catch-all is the same page");
const upper = await asPage("/Mama-Put");
ok(upper.res.status === 301 && upper.res.headers.get("location") === "https://relynked.com/mama-put" && upper.calls.length === 0, "capital letters redirect to the lower case address", `${upper.res.status} ${upper.res.headers.get("location")}`);
const del = await asPage("/mama-put", { method: "DELETE" });
ok(del.res.status === 405 && del.calls.length === 0, "a method other than GET, HEAD or POST is refused");

console.log("\nUnder a handle");
const PHOTO = `${"a".repeat(8)}-bbbb-cccc-dddd-${"e".repeat(12)}-l.jpg`;
const ph = await asRest(`/mama-put/photo/${PHOTO}`);
ok(ph.calls[0]?.url === `https://api.example.com/shop-pages/mama-put/photo/${PHOTO}`, "its own photo goes to the API");
for (const odd of ["/mama-put/photo/evil.jpg", "/mama-put/photo/../../app", "/mama-put/photo", "/mama-put/admin", "/mama-put/report/x", "/pricing/report"]) {
  const r = await asRest(odd);
  ok(r.nexted && r.calls.length === 0, `${odd} goes on to the site, never to the API`);
}
const VID = `${"a".repeat(8)}-bbbb-cccc-dddd-${"e".repeat(12)}`;
const vid = await asRest(`/mama-put/video/${VID}`);
ok(vid.calls[0]?.url === `https://api.example.com/shop-pages/mama-put/video/${VID}` && vid.calls[0]?.init.redirect === "manual", "its own video goes to the API, whose redirect is passed back, not followed");
for (const oddv of [`/mama-put/video/${VID}.mp4`, "/mama-put/video/evil", "/mama-put/video", `/mama-put/video/${VID}/x`]) {
  const r = await asRest(oddv);
  ok(r.nexted && r.calls.length === 0, `${oddv} goes on to the site, never to the API`);
}
const rep = await asRest("/mama-put/report");
ok(rep.calls[0]?.url === "https://api.example.com/shop-pages/mama-put/report", "the report page goes to the API");
const orderGet = await asRest("/mama-put/order");
ok(orderGet.nexted && orderGet.calls.length === 0, "the cart address answers POST only");
const order = await asRest("/mama-put/order", { method: "POST", headers: { "content-type": "application/json", cookie: "a=b" }, body: '{"lines":[]}' });
ok(order.calls[0]?.url === "https://api.example.com/shop-pages/mama-put/order" && order.calls[0]?.init.method === "POST" && order.calls[0]?.init.body === '{"lines":[]}', "a cart is passed to the API as it came");
ok(order.calls[0]?.headers.get("x-relynked-proxy") === SECRET && !order.calls[0]?.headers.get("cookie"), "with the secret and without the visitor's cookie");
const odd = await asRest("/mama-put/report", { method: "POST", headers: { "content-type": "text/plain" }, body: "x" });
ok(odd.res.status === 415 && odd.calls.length === 0, "a report in an odd format is refused at the edge");
const big = await asRest("/mama-put/report", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "note=" + "x".repeat(5000) });
ok(big.res.status === 413 && big.calls.length === 0, "a report over 4 KB is refused at the edge");

console.log("\nThe short link");
const s1 = await asShort("abc2def");
ok(s1.calls[0]?.url === "https://api.example.com/shop-pages/s/abc2def", "a real code goes to the API");
for (const bad of ["abc", "ABCDEFG", "abcdef1", "abcdefgh", "abc-def"]) {
  const r = await asShort(bad);
  ok(r.nexted && r.calls.length === 0, `/s/${bad} goes on to the site`);
}

console.log("\nWho the visitor is");
const viaWorker = await asPage("/mama-put", { headers: { "x-relynked-worker": WORKER, "x-relynked-visitor": "198.51.100.4" } });
ok(viaWorker.calls[0]?.headers.get("x-relynked-client-ip") === "198.51.100.4", "the subdomain Worker's word counts when it carries its secret");
const forged = await asPage("/mama-put", { headers: { "x-relynked-worker": "w".repeat(39) + "x", "x-relynked-visitor": "198.51.100.4" } });
ok(forged.calls[0]?.headers.get("x-relynked-client-ip") === "203.0.113.7", "a wrong Worker secret is ignored: the request's own address counts");
const noWorker = await asPage("/mama-put", { env: { ...ON, SHOP_WORKER_SECRET: "" }, headers: { "x-relynked-worker": "", "x-relynked-visitor": "198.51.100.4" } });
ok(noWorker.calls[0]?.headers.get("x-relynked-client-ip") === "203.0.113.7", "with no Worker secret set, the visitor header is ignored");

console.log("\nThe sitemaps");
const INDEX_XML = '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://relynked.com/sitemap.xml</loc></sitemap><sitemap><loc>https://relynked.com/sitemap-shop-mama-put.xml</loc></sitemap></sitemapindex>';
const xmlFrom = (body, status = 200) => () => new Response(body, { status, headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=600", "x-robots-tag": "noindex" } });
const offIndex = await asPage("/sitemap-index.xml", { env: {} });
ok(offIndex.res.status === 200 && /xml/.test(offIndex.res.headers.get("content-type")) && offIndex.calls.length === 0 && offIndex.text.includes("<loc>https://relynked.com/sitemap.xml</loc>") && !offIndex.text.includes("sitemap-shop-"), "off: the index still answers, with the site's own sitemap only, and the API is not asked");
ok(offIndex.res.headers.get("x-robots-tag") === "noindex" && /<sitemapindex xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(offIndex.text), "it is a sitemap index, itself never indexed");
const offHead = await asPage("/sitemap-index.xml", { env: {}, method: "HEAD" });
ok(offHead.res.status === 200 && offHead.text === "", "HEAD gets the headers and no body");
apiAnswers = xmlFrom(INDEX_XML);
const onIndex = await asPage("/sitemap-index.xml");
ok(onIndex.calls[0]?.url === "https://api.example.com/shop-pages/sitemap-index.xml" && onIndex.calls[0]?.headers.get("x-relynked-proxy") === SECRET && onIndex.text === INDEX_XML, "on: the index comes from the API, asked with the secret, as the API wrote it");
const viaRest = await asRest("/sitemap-index.xml");
ok(viaRest.text === INDEX_XML, "and the same when the catch-all function answers the bare address");
for (const [why, answer] of [["a 404", xmlFrom("gone", 404)], ["an HTML answer", () => new Response("<html>", { status: 200, headers: { "content-type": "text/html" } })], ["no answer at all", () => { throw new Error("down"); }]]) {
  apiAnswers = answer;
  const r = await asPage("/sitemap-index.xml");
  ok(r.res.status === 200 && r.text.includes("<loc>https://relynked.com/sitemap.xml</loc>") && !r.text.includes("sitemap-shop-"), `on, the API giving ${why}: the site's own sitemap only, never a broken index`);
}
apiAnswers = xmlFrom('<?xml version="1.0"?><urlset/>');
const oneShop = await asPage("/sitemap-shop-mama-put.xml");
ok(oneShop.calls[0]?.url === "https://api.example.com/shop-pages/mama-put/sitemap.xml" && /xml/.test(oneShop.res.headers.get("content-type")), "a shop's sitemap goes to the API under that shop's name");
for (const bad of ["/sitemap-shop-admin.xml", "/sitemap-shop-ab.xml", "/sitemap-shop-Mama.xml", "/sitemap-shop-mama--put.xml", "/sitemap-shop-mama-put.txt", "/sitemap-shop-.xml"]) {
  const r = await asPage(bad);
  ok(r.nexted && r.calls.length === 0, `${bad} is not a shop's sitemap: it goes on to the site`);
}
const offShop = await asPage("/sitemap-shop-mama-put.xml", { env: {} });
ok(offShop.nexted && offShop.calls.length === 0, "off: a shop's sitemap goes on to the site, the API is not asked");
const posted = await asPage("/sitemap-index.xml", { method: "POST", body: "x" });
ok(posted.res.status === 405 && posted.calls.length === 0, "a sitemap is read only");
apiAnswers = null;
ok(readFileSync(join(root, "robots.txt"), "utf8").includes("Sitemap: https://relynked.com/sitemap-index.xml") && readFileSync(join(root, "robots.txt"), "utf8").includes("Sitemap: https://relynked.com/sitemap.xml"), "robots.txt names the sitemap index beside the site's own sitemap");
ok(!shopRoutes(root).exclude.includes("/sitemap-index.xml"), "no file is called sitemap-index.xml, so the function answers it");

console.log("\nTikTok links and ads, read on the server (API 0614)");
// Pages' HTMLRewriter, faked: it sets the attribute on <body> the way the real one does, on the streamed page.
globalThis.HTMLRewriter = class {
  on(sel, h) {
    this.h = h;
    return this;
  }
  transform(res) {
    const h = this.h;
    const body = new ReadableStream({
      async start(c) {
        const t = (await res.text()).replace(/<body([^>]*)>/, (m, attrs) => {
          const set = {};
          h.element({ setAttribute: (k, v) => (set[k] = v) });
          return `<body${attrs}${Object.entries(set).map(([k, v]) => ` ${k}="${v}"`).join("")}>`;
        });
        c.enqueue(new TextEncoder().encode(t));
        c.close();
      },
    });
    return new Response(body, { status: res.status, headers: res.headers });
  }
};
const PAGE_HTML = "<html><body class=k>shop</body></html>";
let arrival = { ref: "TK7Q4M2P" };
apiAnswers = (url) =>
  url.endsWith("/arrival")
    ? typeof arrival === "function"
      ? arrival()
      : new Response(JSON.stringify(arrival), { status: 200, headers: { "content-type": "application/json" } })
    : new Response(PAGE_HTML, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=2" } });
{
  const bio = await asPage("/mama-put?r=k7q4m");
  ok(bio.calls.length === 1 && !bio.calls[0].url.includes("arrival") && bio.text.includes('data-cf="K7Q4M"') && bio.res.headers.get("cache-control") === "private, no-store", "a TikTok bio link (?r=CODE): the code goes on the page's body, no extra call, and that answer is never kept", bio.text);
  const badR = await asPage("/mama-put?r=TK7Q4M2P");
  ok(!badR.text.includes("data-cf") && badR.calls.length === 1, "?r= takes a link code only, never a tap's token (a shared address can never carry someone's tap)");
  for (const r of ["ABCDO", "22222", "<scr>", "K7Q4M%22%3E"]) {
    const x = await asPage(`/mama-put?r=${r}`);
    ok(!x.text.includes("data-cf"), `?r=${r} is not a code: the page is as it always is`);
  }
  const ad = await asPage("/mama-put?utm_source=tiktok&utm_medium=paid&utm_campaign=Ankara%20sale&utm_id=1790000000001&aid=1790000000002&cid=1790000000003&ttclid=E.C.P.abcdefgh&fbclid=xyz&email=a%40b.c");
  const posted = ad.calls.find((c) => c.url.endsWith("/shop-pages/mama-put/arrival"));
  const sent = posted ? JSON.parse(posted.init.body).q : {};
  ok(!!posted && posted.init.method === "POST" && posted.headers.get("x-relynked-proxy") === SECRET && posted.headers.get("x-relynked-client-ip") === "203.0.113.7", "a TikTok ad: the API is asked server to server, with the secret and the visitor's address");
  ok(sent.utm_campaign === "Ankara sale" && sent.ttclid === "E.C.P.abcdefgh" && sent.aid === "1790000000002" && !("fbclid" in sent) && !("email" in sent) && Object.keys(sent).every((k) => TIKTOK_KEYS.includes(k)), "only TikTok's own values are passed on; nothing else of the address leaves the edge", JSON.stringify(sent));
  ok(ad.text.includes('data-cf="TK7Q4M2P"') && ad.res.headers.get("cache-control") === "private, no-store", "the API's ref goes on the page for this answer only");
  ok(!(await asPage("/mama-put?utm_source=facebook&utm_campaign=x")).calls.some((c) => c.url.endsWith("/arrival")), "not TikTok: the API is not asked about it");
  ok((await asPage("/mama-put?utm_source=TikTok&utm_campaign=x")).calls.some((c) => c.url.endsWith("/arrival")), "TikTok's Auto-attach writes TikTok with a capital: still read");
  arrival = { ref: '"><script>alert(1)</script>' };
  const evil = await asPage("/mama-put?utm_source=tiktok&utm_campaign=x");
  ok(!evil.text.includes("data-cf") && !evil.text.includes("<script>"), "an answer that is not a ref is never written on the page");
  arrival = () => new Response("no", { status: 404 });
  ok(!(await asPage("/mama-put?utm_source=tiktok")).text.includes("data-cf"), "the API refusing: the page as it always is");
  arrival = () => Promise.reject(new Error("down"));
  const down = await asPage("/mama-put?utm_source=tiktok&ttclid=abcdefghij");
  ok(down.res.status === 200 && down.text === PAGE_HTML, "the API down: the page as it always is");
  const long = await asPage(`/mama-put?utm_source=tiktok&utm_campaign=${"A".repeat(5000)}`);
  const lq = JSON.parse(long.calls.find((c) => c.url.endsWith("/arrival"))?.init.body ?? "{}").q ?? {};
  ok(!("utm_campaign" in lq), "a value over 1000 characters is never passed on");
  arrival = { ref: "K7Q4M" };
  const head = await asPage("/mama-put?utm_source=tiktok", { method: "HEAD" });
  ok(!head.calls.some((c) => c.url.endsWith("/arrival")), "a HEAD is not an arrival");
  ok(isPageRef("K7Q4M") && isPageRef("TK7Q4M2P") && !isPageRef("23456") && !isPageRef("K7Q4M.T8RX") && !isPageRef("TK7Q4M2") && !isPageRef("23456789") && !isPageRef("K7Q4O"), "the ref's shape matches the API's and the page script's");
  ok(tiktokQuery("https://relynked.com/x?utm_source=x") === null && tiktokQuery("https://relynked.com/x?ttclid=abc").ttclid === "abc", "a ttclid alone is a TikTok ad too");
  // The ref is asked for while the page is fetched, not after it (both requests are out before either answers).
  const events = [];
  const slowApi = apiAnswers;
  apiAnswers = (url) => {
    const what = url.endsWith("/arrival") ? "arrival" : "page";
    events.push(`start ${what}`);
    return new Promise((res) => setTimeout(() => { events.push(`end ${what}`); res(slowApi(url)); }, 30));
  };
  arrival = { ref: "TK7Q4M2P" };
  // (With the subdomain move possible the page is asked first, so a page that moves never counts an arrival here: see below.)
  const both = await asPage("/mama-put?utm_source=tiktok&utm_campaign=x", { env: { ...ON, SHOP_SUBDOMAIN_REDIRECT: "off" } });
  ok(events.indexOf("start page") >= 0 && events.indexOf("start page") < events.indexOf("end arrival") && events.indexOf("start arrival") < events.indexOf("end page") && both.text.includes('data-cf="TK7Q4M2P"'), "the ref and the page are asked for together (Promise.all), not one after the other", events.join(", "));
  apiAnswers = slowApi;
  const caps = await asPage("/Mama-Put?r=K7Q4M");
  ok(caps.res.status === 301 && caps.res.headers.get("location") === "https://relynked.com/mama-put?r=K7Q4M", "capital letters redirect and keep the ref");
}
apiAnswers = null;

console.log("\nrelynked.com/<handle> moves to <handle>.relynked.com (301) only when the API says the page lives there");
{
  /** The API's page, its canonical address on the subdomain (SHOP_SUBDOMAINS_ENABLED on the API) or on the path. */
  let canonical = "https://mama-put.relynked.com";
  let mark = "ok";
  let arrivals = 0;
  apiAnswers = (url) => {
    if (url.endsWith("/arrival")) {
      arrivals++;
      return new Response(JSON.stringify({ ref: "TK7Q4M2P" }), { status: 200, headers: { "content-type": "application/json" } });
    }
    if (url.endsWith("/shop-pages/nobody-here")) return new Response("gone", { status: 404, headers: { "cache-control": "no-store" } });
    return new Response("<html><body>page</body></html>", { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", link: `<${canonical}>; rel="canonical"`, "x-relynked-subdomain": mark } });
  };
  ok(subdomainRedirectOn(ON) && !subdomainRedirectOn({ ...ON, SHOP_WORKER_SECRET: "" }) && !subdomainRedirectOn({ ...ON, SHOP_SUBDOMAIN_REDIRECT: "off" }), "the move needs the Worker's secret here, and SHOP_SUBDOMAIN_REDIRECT=off stops it");
  const moved = await asPage("/mama-put");
  ok(moved.res.status === 301 && moved.res.headers.get("location") === "https://mama-put.relynked.com/", "a page whose canonical address is its subdomain: 301 there", `${moved.res.status} ${moved.res.headers.get("location")}`);
  ok(/max-age=300\b/.test(moved.res.headers.get("cache-control") || "") && moved.text === "", "kept 5 minutes (so turning it off is felt within minutes), no body");
  const withQ = await asPage("/mama-put?r=K7Q4M&utm_source=tiktok&ttclid=abc");
  ok(withQ.res.headers.get("location") === "https://mama-put.relynked.com/?r=K7Q4M&utm_source=tiktok&ttclid=abc" && arrivals === 0, "the query goes with it (printed TikTok links keep their ref) and no arrival is counted here: it is counted once, on the subdomain");
  ok((await asPage("/mama-put", { method: "HEAD" })).res.status === 301, "HEAD moves too");
  const post = await asRest("/mama-put/order", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
  ok(post.res.status === 200, "a cart posted by an old page here still works (never redirected)");
  const photo = await asRest(`/mama-put/photo/${"0".repeat(8)}-0000-0000-0000-${"0".repeat(12)}-t.jpg`);
  ok(photo.res.status === 200, "an old page's photo here still works (never redirected)");
  const viaWorker = await asPage("/mama-put", { headers: { "x-relynked-worker": "w".repeat(40), "x-relynked-visitor": "198.51.100.4" } });
  ok(viaWorker.res.status === 200 && viaWorker.text.includes("page"), "the Worker's own request is served, never sent back to the subdomain (no loop)");
  const fakeWorker = await asPage("/mama-put", { headers: { "x-relynked-worker": "x".repeat(40) } });
  ok(fakeWorker.res.status === 200, "a request with the Worker's header but the wrong secret is never moved (a mismatched secret must not send the Worker to its own host)");
  ok(!fakeWorker.res.headers.has("location"), "and it carries no redirect at all");
  ok((await asPage("/mama-put", { env: { ...ON, SHOP_SUBDOMAIN_REDIRECT: "off" } })).res.status === 200, "SHOP_SUBDOMAIN_REDIRECT=off: the page answers here again");
  ok((await asPage("/mama-put", { env: { ...ON, SHOP_WORKER_SECRET: undefined } })).res.status === 200, "no Worker secret on this project: never moved");
  ok((await asPage("/nobody-here")).res.status === 404, "a name with no page is not moved (the API's 404)");
  mark = "no";
  ok((await asPage("/mama-put")).res.status === 200, "a handle the API marks as not allowed a subdomain (a brand name claimed under an older rule) is never moved");
  mark = "ok";
  const passed = await asPage("/mama-put", { headers: { "x-relynked-worker": "w".repeat(40) } });
  ok(passed.res.headers.get("x-relynked-subdomain") === "ok", "the API's mark is passed back to the Worker");
  canonical = "https://relynked.com/mama-put";
  const stays = await asPage("/mama-put?utm_source=tiktok&utm_campaign=x");
  ok(stays.res.status === 200 && stays.text.includes('data-cf="TK7Q4M2P"') && arrivals === 1, "the API's switch off (canonical on the path): the page answers here, its TikTok ref still read once");
  for (const c of ["https://evil.example", "https://other.relynked.com", "https://mama-put.relynked.com.evil.example", "http://mama-put.relynked.com", "https://mama-put.relynked.com/x"]) {
    canonical = c;
    ok((await asPage("/mama-put")).res.status === 200, `a canonical address that is not exactly the page's own subdomain is never followed (${c})`);
  }
  const fake = (link, status = 200) => ({ status, headers: new Headers(link ? { link, "x-relynked-subdomain": "ok" } : {}) });
  ok(subdomainTarget(fake('<https://floor.relynked.com>; rel="canonical"'), "floor", "https://relynked.com/floor") === null, "a Relynked host word never moves");
  ok(subdomainTarget(fake('<https://mama-put.relynked.com/>; rel="canonical"', 301), "mama-put", "https://relynked.com/mama-put") === null, "only a 200 page moves");
  ok(subdomainTarget(fake('<https://mama-put.relynked.com/>; rel="canonical"'), "mama-put", "https://relynked.com/mama-put?r=K7Q4M") === "https://mama-put.relynked.com/?r=K7Q4M", "a trailing slash on the canonical address is the same address");
}
apiAnswers = null;

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
