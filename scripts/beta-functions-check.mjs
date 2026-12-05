/**
 * relynked.com/beta's Pages Functions (functions/api/beta), with no network: a fake API records what it is asked.
 *
 *   node scripts/beta-functions-check.mjs
 *
 * Holds: off (503) without an https API and a long secret; the settings and an application go to the API with the
 * secret and the visitor's address and nothing else of the visitor's (no cookie, no referrer); JSON only, and small;
 * the visitor gets JSON back and never the API's own headers; the settings may be kept a minute, an application never;
 * a GET to apply is refused; another site's Origin is refused and a preview's own only with the flag; a body that says
 * it is too large is refused unread; the invite word (k) goes to the API with the form and the page hides the form
 * without one; /beta stays a page of the site (_routes.json) and is never a shop name; the page is
 * onboarding only (17 Nov 2026): the short form, no quiz, no pay, no marketing. The business door (2 Dec 2026): the
 * application goes to /beta/business-apply, demo mode never sends, and WhatsApp numbers are read the ways Nigerians write
 * them. The short business form (founder, Dec 2026; API 0646): exactly name, WhatsApp, email, business name, what they
 * sell, messages a day, one optional link and the agreement, in that order, about a minute; nothing else asked or sent.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { onRequestGet as settings } from "../functions/api/beta/settings.js";
import { onRequestPost as apply, onRequestGet as applyGet } from "../functions/api/beta/apply.js";
import { onRequestPost as businessApply, onRequestGet as businessApplyGet } from "../functions/api/beta/business-apply.js";
import { betaApi, originAllowed } from "../functions/api/beta/_proxy.js";
import { isHandle } from "../functions/_shop.js";

const root = fileURLToPath(new URL("..", import.meta.url));
let failed = 0;
let passed = 0;
const ok = (c, n, d = "") => {
  if (c) passed++;
  else failed++;
  console.log(`  ${c ? "ok  " : "FAIL"}  ${n}${c || !d ? "" : "  (" + d + ")"}`);
};

const calls = [];
let answer = () => new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "content-type": "application/json", "set-cookie": "x=1", "x-powered-by": "api", "cache-control": "public, max-age=60" } });
globalThis.fetch = async (url, init = {}) => {
  calls.push({ url: String(url), init, headers: new Headers(init.headers || {}) });
  return answer();
};
const SECRET = "p".repeat(40);
const ENV = { SHOP_PAGES_API: "https://api.example.com", SHOP_PAGES_PROXY_SECRET: SECRET };
const ctx = (method, body, env = ENV, headers = {}) => ({
  request: new Request("https://relynked.com/api/beta/x", { method, headers: { "cf-connecting-ip": "102.89.1.2", cookie: "session=abc", referer: "https://relynked.com/beta", ...headers }, ...(body !== undefined ? { body } : {}) }),
  env,
});

ok(betaApi(ENV) === "https://api.example.com", "the API from SHOP_PAGES_API");
ok(betaApi({ ...ENV, BETA_API: "https://beta.example.com" }) === "https://beta.example.com", "BETA_API wins when set");
ok(betaApi({ ...ENV, SHOP_PAGES_PROXY_SECRET: "short" }) === null && betaApi({ ...ENV, SHOP_PAGES_API: "http://api.example.com" }) === null, "off without a long secret or an https API");
ok(betaApi({ ...ENV, SHOP_PAGES_ENABLED: "false" }) !== null, "on whether or not shop pages are on");

let r = await settings(ctx("GET", undefined, {}));
ok(r.status === 503 && calls.length === 0, "not set up: 503, the API is never asked");

r = await settings(ctx("GET"));
let c = calls.at(-1);
ok(c.url === "https://api.example.com/beta/settings" && c.init.method === "GET", "settings go to /beta/settings");
ok(c.headers.get("x-relynked-proxy") === SECRET && c.headers.get("x-relynked-client-ip") === "102.89.1.2", "with the secret and the visitor's address");
ok(!c.headers.has("cookie") && !c.headers.has("referer"), "and nothing else of the visitor's");
ok(r.headers.get("cache-control") === "public, max-age=60" && !r.headers.has("set-cookie") && !r.headers.has("x-powered-by"), "kept a minute; the API's own headers never reach the visitor");

const body = JSON.stringify({ name: "Ada" });
r = await apply(ctx("POST", body, ENV, { "content-type": "application/json" }));
c = calls.at(-1);
ok(c.url === "https://api.example.com/beta/apply" && c.init.method === "POST" && c.init.body === body, "an application goes to /beta/apply as typed");
ok(c.headers.get("x-relynked-proxy") === SECRET && !c.headers.has("cookie"), "with the secret, without the cookie");
ok(r.status === 200 && r.headers.get("cache-control") === "no-store", "an application is never kept");

const before = calls.length;
r = await apply(ctx("POST", "name=Ada", ENV, { "content-type": "application/x-www-form-urlencoded" }));
ok(r.status === 415 && calls.length === before, "JSON only");
r = await apply(ctx("POST", JSON.stringify({ x: "y".repeat(9000) }), ENV, { "content-type": "application/json" }));
ok(r.status === 413 && calls.length === before, "and small");
r = await applyGet();
ok(r.status === 405, "a GET to apply is refused");

// The invite word goes with the form.
const invited = JSON.stringify({ name: "Ada", k: "abc23456de" });
r = await apply(ctx("POST", invited, ENV, { "content-type": "application/json", origin: "https://relynked.com" }));
c = calls.at(-1);
ok(r.status === 200 && JSON.parse(c.init.body).k === "abc23456de" && !c.url.includes("abc23456de") && !c.headers.has("origin"), "the invite word reaches the API in the form, from this site's own page");

// A body that says it is too large is refused before it is read.
const unread = () => {
  let read = false;
  const request = new Request("https://relynked.com/api/beta/apply", { method: "POST", headers: { "content-type": "application/json", "content-length": "9000", "cf-connecting-ip": "102.89.1.2" }, body: "{}" });
  const text = request.text.bind(request);
  request.text = () => { read = true; return text(); };
  // undici sets the header from the real body; say what a large request would say.
  const headers = new Headers(request.headers);
  headers.set("content-length", "9000");
  Object.defineProperty(request, "headers", { value: headers });
  return { ctx: { request, env: ENV }, wasRead: () => read };
};
let n = calls.length;
const u = unread();
r = await apply(u.ctx);
ok(r.status === 413 && !u.wasRead() && calls.length === n, "content-length over 8192: refused before the body is read");

// Only this site's own page.
n = calls.length;
for (const origin of ["https://evil.example", "http://relynked.com", "https://relynked.com.evil.example", "https://www.relynked.com", "null", "https://x.relynked.pages.dev"]) {
  r = await apply(ctx("POST", body, ENV, { "content-type": "application/json", origin }));
  ok(r.status === 403 && calls.length === n, `another Origin is refused, the API never asked: ${origin}`);
}
r = await settings(ctx("GET", undefined, ENV, { origin: "https://evil.example" }));
ok(r.status === 403 && calls.length === n, "and for the settings too");
r = await apply(ctx("POST", body, ENV, { "content-type": "application/json" }));
ok(r.status === 200, "no Origin at all (not a browser's cross site post): let through to the API's own checks");
const preview = (flag, origin, url = "https://abc123.relynked.pages.dev/api/beta/apply") => originAllowed(new Request(url, { method: "POST", headers: { origin }, body: "{}" }), { ...ENV, ...(flag ? { BETA_ALLOW_PREVIEW_ORIGIN: flag } : {}) });
ok(!preview(null, "https://abc123.relynked.pages.dev") && !preview("false", "https://abc123.relynked.pages.dev") && !preview("1", "https://abc123.relynked.pages.dev"), "a Pages preview is refused without the flag");
ok(preview("true", "https://abc123.relynked.pages.dev"), "with BETA_ALLOW_PREVIEW_ORIGIN=true a preview's own page may post to itself");
ok(!preview("true", "https://other.pages.dev") && !preview("true", "https://evil.example", "https://evil.example/api/beta/apply") && !preview("true", "https://abc123.relynked.pages.dev.evil.example", "https://abc123.relynked.pages.dev.evil.example/x"), "even with the flag: never another preview, never a site that is not pages.dev");

answer = () => new Response(JSON.stringify({ ok: false, error: "slow_down" }), { status: 429, headers: { "content-type": "application/json", "retry-after": "600" } });
r = await apply(ctx("POST", body, ENV, { "content-type": "application/json" }));
ok(r.status === 429 && r.headers.get("retry-after") === "600", "the API's limit and its wait reach the page");
globalThis.fetch = async () => { throw new Error("down"); };
r = await apply(ctx("POST", body, ENV, { "content-type": "application/json" }));
ok(r.status === 503, "the API down: 503, the page says try again");

const routes = JSON.parse(readFileSync(join(root, "_routes.json"), "utf8"));
ok(routes.exclude.includes("/beta") && routes.exclude.includes("/beta.html"), "/beta stays a page of the site (_routes.json)");
ok(!isHandle("beta"), "and beta is never a shop name");
ok(!routes.exclude.some((p) => p.startsWith("/api")), "/api still reaches the functions");

const html = readFileSync(join(root, "beta.html"), "utf8");
const js = readFileSync(join(root, "assets/js/beta.js"), "utf8");
const css = readFileSync(join(root, "assets/css/beta.css"), "utf8");
ok(!/<script(?![^>]*\ssrc=)[^>]*>/i.test(html), "the page has no inline script (CSP: scripts from this site only)");
// The account check (Your business online) builds https links from what a person typed, only to check them: it calls
// nothing. Outside it the script holds no address, and every fetch goes to this site's /api/.
const jsNoAccountCheck = js.replace(/function httpsUrl\(t, allowHttp\) \{[\s\S]*?\n    \}\n/, "");
ok(!/https?:\/\/(?!relynked\.com|beta\.relynked\.com|www\.instagram\.com)/.test(html.replace(/xmlns="[^"]+"/g, "")) && !/https?:\/\//.test(jsNoAccountCheck) && jsNoAccountCheck !== js
  && [...js.matchAll(/fetch\(([^,)]+)/g)].every((m) => /^"\/api\//.test(m[1].trim())), "no third party script or call");
ok(!/[–—]/.test(html + js + css), "no em or en dash in the page, its script or its styles");
// Onboarding only (founder, 17 Nov 2026): the testing partner recruits, trains and pays the testers. No quiz, no
// marketing, no pay; one line sends pay, schedule and training questions to the partner.
ok(!/wrongPrice|"total"|name="bug"|name="pidgin"|chapman|9500/i.test(html + js) && !/quiz/i.test(html), "no quiz on the page or in its script");
ok(!/name="minutes"|minutes:/.test(html + js), "no minutes a day asked");
ok(!/₦|naira|bonus|paid|earn|per active day|data top up|#pay\b/i.test(html + js), "no pay shown: no amount, no bonus, no pay timing");
const testerHtml = html.slice(html.indexOf('id="tester-door"'));
ok((testerHtml.match(/\bpay\b/gi) || []).length === 1 && html.includes("Questions about pay, schedule or training? Ask your testing partner."), "the one pay line: ask your testing partner");
ok(!/<nav\b|class="links"|burger|<figure|faq|fluted|bh-flute|orb|class="sprite"|<symbol/i.test(html), "no menu, no hero chat, no FAQ, no glass, no doodle sprite");
ok(/get\("k"\)/.test(js) && /k: invite/.test(js) && html.includes('<div id="tester-door" hidden>') && /testerDoor\.hidden = false/.test(js) && /businessDoor\.hidden = true/.test(js), "with no invite word the tester form stays hidden and the business door shows; with one, the tester form shows and the word is sent as k");
ok(html.includes("Here from a testing partner? Open the link they sent you."), "the business door keeps one small line for testers");
ok(html.includes("are kept by Relynked and shared with your testing partner"), "the consent line says the details are shared with the testing partner");
ok(html.includes("Relynked beta: tester onboarding") && html.includes("Your testing partner has signed you up."), "the title and the one line");
ok((html.match(/<ol class="ob-steps"[\s\S]*?<\/ol>/)?.[0].match(/<li>/g) || []).length === 3, "three steps");
ok(html.includes('<label for="phone">WhatsApp number you will test with</label>') && html.includes('aria-describedby="phone-help phone-err"') && html.includes("We match your test shops and chats to this number."), "the sign up asks for the WhatsApp number they will TEST with, and says why (testers are matched by it)");
for (const n of ["name", "email", "phone", "phoneType", "city", "ranBusiness", "businessKind", "pidginComfort", "otherLanguages", "consent"]) ok(html.includes(`name="${n}"`) && js.includes(`"${n}"`), `the form asks ${n} and the script sends it`);
ok((html.match(/name="pidginComfort"/g) || []).length === 4, "Pidgin comfort: four options");
ok(html.includes("Thanks. Check your email.") && html.includes("We'll email you your role, tasks and codes."), "the success line, the same for everyone (founder, 29 Nov 2026, after the security review)");
ok((css.match(/var\(--lime\)/g) || []).length === 0 && html.includes('class="btn lime ob-send"'), "lime is used once, on the Submit button (the site's .btn.lime)");
const ids = [...html.matchAll(/<input[^>]*\sid="([^"]+)"/g)].map((m) => m[1]).filter((id) => !["website", "consent", "bz-website", "bz-agree"].includes(id));
ok(ids.every((id) => html.includes(`for="${id}"`)), "every text field has a real label", ids.filter((id) => !html.includes(`for="${id}"`)).join(","));

// The business door (founder, 2 Dec 2026).
globalThis.fetch = async (url, init = {}) => {
  calls.push({ url: String(url), init, headers: new Headers(init.headers || {}) });
  return answer();
};
answer = () => new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "content-type": "application/json" } });
const before2 = calls.length;
const bizBody = JSON.stringify({ name: "Ada", businessName: "Ada Foods" });
r = await businessApply(ctx("POST", bizBody, ENV, { "content-type": "application/json" }));
c = calls.at(-1);
ok(calls.length === before2 + 1 && c.url === "https://api.example.com/beta/business-apply" && c.init.body === bizBody && c.headers.get("x-relynked-proxy") === SECRET && !c.headers.has("cookie"), "a business application goes to /beta/business-apply as typed, with the secret, without the cookie");
ok(r.status === 200 && r.headers.get("cache-control") === "no-store", "and is never kept");
ok((await businessApplyGet()).status === 405, "a GET to business-apply is refused");
ok(html.includes("Try Relynked for your business") && html.includes('id="business"') && html.includes("Send my application"), "the business door: its heading, the #business anchor and the button");
ok(html.includes("Thanks. We have your application.") && html.includes("We review every application and reply by email and WhatsApp, usually within 2 days."), "the business thanks lines");
for (const n of ["name", "email", "whatsapp", "businessName", "businessType", "businessTypeOther", "messagesPerDay", "link", "agree"]) ok(new RegExp(`id="biz-form"[\\s\\S]*name="${n}"`).test(html) && js.includes(`${n}:`) , `the business form asks ${n} and the script sends it`);
for (const v of ["food", "fashion", "beauty_salon", "barber", "phones_gadgets", "groceries", "pharmacy", "laundry", "events", "services", "other", "lt10", "10to30", "30to100", "100plus"]) ok(html.includes(`value="${v}"`), `option ${v}`);
ok(/agreementVersion: "2026-12"/.test(js) && /agree: true/.test(js), "the agreement version is sent");
ok(/demo/.test(js) && /if \(demo \|\|/.test(js), "demo mode never calls the API");
ok(!/draft|legal review/i.test(html), "no draft or legal review wording on the page");
ok(!/[\u2013\u2014]/.test(html) && !/[\u2013\u2014]/.test(js), "no em or en dashes");
const nn = new Function(js.match(/function nigerianNumber\(raw\) \{[\s\S]*?\n    \}/)[0] + "; return nigerianNumber;")();
ok(["0803 123 4567", "803 123 4567", "+234 803 123 4567", "2348031234567", "0803-123-4567"].every((x) => nn(x) === "+2348031234567"), "WhatsApp numbers in every common way become +2348031234567");
ok(["", "12345", "0603 123 4567", "+44 7700 900123", "0803 123 456"].every((x) => nn(x) === ""), "and anything else is refused");

// Search (founder, 2 Dec 2026): /beta is in Google; tester links and demos are not, and never name a tester word.
ok(!/<meta name="robots"[^>]*noindex/i.test(html), "/beta itself is indexable: no noindex in the page");
const headersFile = readFileSync(join(root, "_headers"), "utf8");
ok(!/\/beta[^\n]*\n(?:[ \t]+[^\n]*\n)*?[ \t]+X-Robots-Tag:[^\n]*noindex/i.test(headersFile + "\n") || !/^\/beta\b/m.test(headersFile), "no X-Robots-Tag noindex for /beta in _headers");
const robotsTxt = readFileSync(join(root, "robots.txt"), "utf8");
ok(!/^Disallow:\s*\/beta\b/im.test(robotsTxt), "robots.txt does not disallow /beta");
ok(readFileSync(join(root, "sitemap.xml"), "utf8").includes("<loc>https://relynked.com/beta</loc>"), "/beta is in the sitemap");
ok(html.includes('<link rel="canonical" href="https://relynked.com/beta">') && html.includes('<meta property="og:url" content="https://relynked.com/beta">'), "canonical and og:url are exactly https://relynked.com/beta");
ok((html.match(/rel="canonical"[^>]*>/g) || []).every((t) => !/[?#]/.test(t)) && (html.match(/og:url"[^>]*>/g) || []).every((t) => !/[?#]/.test(t)) && !/rel=.?canonical|og:url|setAttribute\("href"/.test(js), "no query (so no tester word) in a canonical or og:url, and the script never changes them");
ok(/<title>Try Relynked for your business · Relynked<\/title>/.test(html) && /<meta name="description" content="Try Relynked[^"]{40,}">/.test(html), "a title and description for businesses");
for (const m of ["og:type", "og:site_name", "og:title", "og:description", "og:image", "og:image:width", "og:image:height", "og:image:alt", "twitter:card", "twitter:title", "twitter:description", "twitter:image"]) ok(html.includes(`"${m}"`), `${m}, like the site's other pages`);
ok(/if \(invite \|\| params\.get\("demo"\) !== null\)[\s\S]{0,200}robots\.content = "noindex"/.test(js), "a tester link (?k=) or a demo (?demo=1) says noindex");

// Review fixes (2 Dec 2026): the API keeps no application without formMs, and names wrong fields in snake_case.
const bizBodyLiteral = js.match(/var body = \{\s*name: valueOf\("name"\)[\s\S]*?\n      \};/)?.[0] ?? "";
ok(/formMs: Date\.now\(\) - started/.test(bizBodyLiteral), "the business application's posted body carries formMs (the API drops it otherwise)");
ok(/Date\.now\(\) - started < 4000/.test(js) && !/< 3000/.test(js), "the page's own bot floor is 4 seconds, the API's minFormMs");
const serverFields = new Function(js.match(/var SERVER_FIELDS = \{[\s\S]*?\};/)[0] + "; return SERVER_FIELDS;")();
for (const f of ["name", "email", "whatsapp", "business_name", "business_type", "business_type_other", "messages_per_day", "link", "agree", "agreement_version"])
  ok(typeof serverFields[f] === "string" && html.includes(`id="bz-${serverFields[f]}-err"`), `the API's field ${f} shows its error on the page (${serverFields[f]})`);

// Required fields (founder, 3 Dec 2026): what the API requires (beta/business-application.ts on release/relynked-2026-11)
// is marked with a red star and a hidden "(required)"; the link is optional; the button looks grey until ready.
const bizForm = html.slice(html.indexOf('<form id="biz-form"'), html.indexOf("</form>", html.indexOf('<form id="biz-form"')));
const REQ_MARK = '<span class="req" aria-hidden="true">*</span><span class="vh"> (required)</span>';
ok(bizForm.includes("Fields marked <span class=\"req\" aria-hidden=\"true\">*</span>") && /are required\./.test(bizForm), "the form starts with: Fields marked * are required");
for (const id of ["name", "whatsapp", "email", "businessName", "businessTypeOther"]) {
  ok(new RegExp(`<label for="bz-${id}">[^<]+ ${REQ_MARK.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</label>`).test(bizForm), `${id}: a red star and "required" for screen readers by its label`);
  ok(new RegExp(`<input id="bz-${id}" aria-required="true"`).test(bizForm), `${id}: aria-required`);
}
const legends = bizForm.match(/<legend>[\s\S]*?<\/legend>/g) || [];
ok(legends.length === 2 && legends.every((l) => l.includes(REQ_MARK)) && legends[0].startsWith("<legend>What do you sell? ") && legends[1].startsWith("<legend>About how many customer messages do you get a day? "), "two questions with choices, both marked required: what do you sell, messages a day");
for (const n of ["businessType", "messagesPerDay"]) {
  const i = bizForm.indexOf(`name="${n}"`);
  ok(bizForm.lastIndexOf('<div class="chips" role="radiogroup" aria-required="true">', i) > bizForm.lastIndexOf("<legend>", i), `${n}: a required radio group`);
}
ok(/id="bz-agree" name="agree" required aria-required="true"/.test(bizForm) && /my application\.&nbsp;<span class="req"/.test(bizForm), "the agreement box: required, marked");
ok((bizForm.match(/class="req"/g) || []).length === 9, "9 stars: the note, 5 labels, 2 questions, the agreement");

// The short form (founder, Dec 2026; API 0646): exactly these, in this order, about a minute.
{
  const order = ['name="name"', 'name="whatsapp"', 'name="email"', 'name="businessName"', 'name="businessType"', 'name="businessTypeOther"', 'name="messagesPerDay"', 'name="link"', 'name="agree"'];
  const at = order.map((n) => bizForm.indexOf(n));
  ok(at.every((x, i) => x > 0 && (i === 0 || x > at[i - 1])), "the fields in the agreed order: name, WhatsApp, email, business name, what you sell (Other's words), messages a day, the link, the agreement", JSON.stringify(at));
  const named = [...new Set([...bizForm.matchAll(/\sname="([^"]+)"/g)].map((m) => m[1]))];
  ok(JSON.stringify(named) === JSON.stringify(["website", "name", "whatsapp", "email", "businessName", "businessType", "businessTypeOther", "messagesPerDay", "link", "agree"]), "nothing else is asked (the hidden bot box aside)", JSON.stringify(named));
  for (const gone of ["city", "area", "channels", "mostly", "payments", "staff", "records", "headache", "socialHandle", "socialPlatform", "noSocials"]) ok(!bizForm.includes(`name="${gone}"`) && !new RegExp(`\\b${gone}:`).test(bizBodyLiteral), `no longer asked or sent: ${gone}`);
  ok(!/bz-social|Add another|not on social media|biggest headache/i.test(html + js), "no accounts rows, no tick, no headache left on the page or in its script");
  const types = [...bizForm.matchAll(/name="businessType" value="([^"]+)"[^>]*><span>([^<]+)<\/span>/g)].map((m) => `${m[1]}:${m[2]}`);
  ok(JSON.stringify(types) === JSON.stringify(["food:Food", "fashion:Fashion", "beauty_salon:Beauty and salon", "barber:Barber", "phones_gadgets:Phones and gadgets", "groceries:Groceries", "pharmacy:Pharmacy", "laundry:Laundry", "events:Events", "services:Services", "other:Other"]), "what do you sell: the agreed list, in order", JSON.stringify(types));
  const msgs = [...bizForm.matchAll(/name="messagesPerDay" value="([^"]+)"[^>]*><span>([^<]+)<\/span>/g)].map((m) => `${m[1]}:${m[2]}`);
  ok(JSON.stringify(msgs) === JSON.stringify(["lt10:Under 10", "10to30:10 to 30", "30to100:30 to 100", "100plus:More than 100"]), "messages a day: one tap of four", JSON.stringify(msgs));
  ok(/id="bz-type-other-wrap" hidden/.test(bizForm) && /id="bz-businessTypeOther"[^>]*maxlength="60"/.test(bizForm), "Other opens a short box (60, as the API)");
  ok(/<label for="bz-link">Your Instagram, TikTok or website link <span class="opt">\(optional\)<\/span><\/label>/.test(bizForm) && !/id="bz-link"[^>]*\b(required|aria-required)\b/.test(bizForm) && /id="bz-link"[^>]*maxlength="120"/.test(bizForm), "the link: one optional box, at most 120");
  ok(/link: valueOf\("link"\)/.test(bizBodyLiteral) && serverFields.link === "link" && html.includes('id="bz-link-err"'), "the link is sent as link, and the API's link error lands on it");
  ok(/We email you here when you are accepted\./.test(bizForm), "the email says why: it is how we tell them they are accepted");
  // The open beta (founder, 5 Dec 2026): Start now leads, to beta.relynked.com, with the one line; the form is the
  // folded fallback (opened by #business, where the app's Apply first sends people while the open beta is off).
  const door = html.slice(html.indexOf('<div id="business-door">'), html.indexOf('<div id="tester-door"'));
  ok(/<a class="btn lime ob-send bz-start" id="bz-start" href="https:\/\/beta\.relynked\.com">Start now<\/a>/.test(door) && door.indexOf('id="bz-start"') < door.indexOf('<form id="biz-form"'), "Start now is the main call to action, to https://beta.relynked.com, before the form");
  ok(door.includes('<p class="bz-start-line" id="bz-start-line">It takes about a minute: sign in with your WhatsApp number and tell us about your business</p>'), "the line under Start now");
  ok(/<details class="bz-fallback" id="bz-fallback">\s*<summary>[^<]+<\/summary>\s*<section class="ob-card" id="business"/.test(door) && !/<details[^>]*\sopen/.test(door) && /<\/section>\s*<\/details>/.test(door), "the short form is a folded fallback, closed by default");
  ok(/fallback\.open = true/.test(js) && js.indexOf("fallback.open = true") > js.indexOf("if (wantsBusiness)"), "#business opens the fallback");
  ok(!/fetch\([^)]*settings/.test(js.slice(js.indexOf("function business()"), js.indexOf("function tester()"))), "the business door reads nothing from the server to decide");
  ok((html.match(/https:\/\/beta\.relynked\.com/g) || []).length === 1, "one link to the beta app");
  ok(/agreementVersion: "2026-12"/.test(bizBodyLiteral) && /agree: true/.test(bizBodyLiteral), "the agreement and its version are still sent");
  ok(!/follower/i.test(html + js), "no follower question anywhere (dropped by the founder)");
  // The page's own rule, the same as the API's (beta/business-application.ts cleanLink).
  const src = js.match(/var SOCIAL_DOMAINS = [\s\S]*?\n    function linkOk\(raw\) \{[\s\S]*?\n    \}\n/)[0];
  const linkOk = new Function(src + "; return linkOk;")();
  const cases = [
    ["", true], ["   ", true], ["@ada.kitchen", true], ["adakitchen", true], ["instagram.com/ada.kitchen", true], ["https://www.instagram.com/ada.kitchen/?igsh=1", true],
    ["https://www.tiktok.com/@adakitchen?lang=en", true], ["https://vm.tiktok.com/ZMabc/", true], ["http://facebook.com/adakitchen", true], ["https://www.facebook.com/profile.php?id=1000123", true],
    ["x.com/ada_k", true], ["twitter.com/ada_k", true], ["adakitchen.ng", true], ["http://linktr.ee/adakitchen", true], ["https://adakitchen.ng/menu", true],
    ["instagram.com", false], ["https://www.facebook.com/profile.php", false], ["ada kitchen", false], ["javascript:alert(1)", false], ["<b>", false], ["@", false],
    ["https://adakitchen.ng:8443", false], ["https://" + "a".repeat(130) + ".com", false],
  ];
  for (const [h, want] of cases) ok(linkOk(h) === want, `the page's rule: "${h.slice(0, 40)}" is ${want ? "taken" : "refused"}, as the API`);
}
ok(/<button class="btn lime ob-send" type="submit" id="bz-biz-send" aria-disabled="true" aria-describedby="bz-send-hint">Send my application<\/button>/.test(bizForm) && !/id="bz-biz-send"[^>]*\sdisabled/.test(bizForm), "Send starts aria-disabled, never the disabled attribute (it stays focusable)");
ok(bizForm.includes('<p class="bz-send-hint" id="bz-send-hint">Fill the fields marked * to send.</p>'), "the line under the button while not ready");
ok(/setAttribute\("aria-disabled", ready \? "false" : "true"\)/.test(js) && /hint\.hidden = ready/.test(js), "the button and the line follow the form");
ok(readFileSync(join(root, "assets/css/beta-door.css"), "utf8").includes(".beta .ob-send[aria-disabled=true]{background:#e6e9e9"), "not ready looks grey");

// The same, in a real browser where Playwright is installed (skipped, and said, where it is not).
let pw = null;
try { pw = (await import("node:module")).createRequire(import.meta.url)("playwright"); } catch { pw = null; }
if (!pw) console.log("  skip  the browser checks (no Playwright here)");
else {
  const http = await import("node:http");
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
  const server = http.createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    try {
      const body = readFileSync(join(root, path === "/" ? "beta.html" : path));
      res.writeHead(200, { "content-type": types[path.slice(path.lastIndexOf("."))] || "application/octet-stream" });
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, r));
  const browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage();
    const posts = [];
    await page.route("**/api/**", (r) => { posts.push(r.request().postDataJSON?.() ?? null); r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }); });
    await page.goto(`http://localhost:${server.address().port}/beta.html#business`);
    ok(await page.evaluate(() => document.getElementById("bz-fallback").open), "browser: #business opens the folded form");
    const state = () => page.evaluate(() => [document.getElementById("bz-biz-send").getAttribute("aria-disabled"), document.getElementById("bz-send-hint").hidden, document.getElementById("bz-biz-send").disabled]);
    let st = await state();
    ok(st[0] === "true" && st[1] === false && st[2] === false, "browser: an empty form shows a grey, focusable Send and the line", JSON.stringify(st));
    // Playwright treats aria-disabled as not enabled; a person's tap still reaches the button, so this one is forced.
    await page.click("#bz-biz-send", { force: true });
    ok(await page.isVisible("#bz-name-err") && await page.isVisible("#bz-whatsapp-err") && await page.isVisible("#bz-messagesPerDay-err") && await page.isVisible("#bz-agree-err") && await page.isHidden("#bz-link-err") && (await page.evaluate(() => document.activeElement.id)) === "bz-name" && posts.length === 0, "browser: a tap while not ready shows the errors (not the optional link's), focuses the first missing field, sends nothing");
    await page.fill("#bz-name", "Ada Obi"); await page.fill("#bz-whatsapp", "0803 123 4567"); await page.fill("#bz-email", "ada@example.com");
    await page.fill("#bz-businessName", "Ada Kitchen"); await page.check('input[name=businessType][value="food"]');
    st = await state();
    ok(st[0] === "true", "browser: still grey until messages a day is picked");
    await page.check('input[name=messagesPerDay][value="30to100"]');
    st = await state();
    ok(st[0] === "true", "browser: still grey until the agreement is ticked");
    await page.check("#bz-agree");
    st = await state();
    ok(st[0] === "false" && st[1] === true, "browser: the six answers and the tick, no link: Send is ready and the line goes", JSON.stringify(st));
    await page.fill("#bz-link", "@ada kitchen");
    ok((await state())[0] === "true", "browser: a link with a space: not ready");
    await page.click("#bz-biz-send", { force: true });
    ok(await page.isVisible("#bz-link-err") && (await page.evaluate(() => document.activeElement.id)) === "bz-link" && (await page.getAttribute("#bz-link", "aria-invalid")) === "true" && posts.length === 0, "browser: a tap shows the link's error and focuses it, sends nothing");
    await page.fill("#bz-link", "instagram.com/ada.kitchen");
    ok((await state())[0] === "false", "browser: a good link: ready");
    await page.check('input[name=businessType][value="other"]');
    ok(await page.isVisible("#bz-businessTypeOther") && (await state())[0] === "true", "browser: Other opens its box, and without words: not ready");
    await page.fill("#bz-businessTypeOther", "Printing");
    ok((await state())[0] === "false", "browser: Other with words: ready");
    await page.waitForTimeout(4100);
    await page.click("#bz-biz-send");
    await page.waitForTimeout(300);
    const sent = posts.at(-1);
    ok(posts.length === 1 && sent && typeof sent.formMs === "number" && sent.formMs >= 4000 && sent.businessTypeOther === "Printing" && sent.link === "instagram.com/ada.kitchen" && sent.whatsapp === "+2348031234567" && sent.messagesPerDay === "30to100" && sent.agree === true, "browser: a ready form posts with formMs, the link as typed", JSON.stringify(sent));
    ok(JSON.stringify(Object.keys(sent).sort()) === JSON.stringify(["agree", "agreementVersion", "businessName", "businessType", "businessTypeOther", "email", "formMs", "link", "messagesPerDay", "name", "whatsapp"]), "browser: the body carries exactly the short form's keys", JSON.stringify(Object.keys(sent)));
    ok(await page.isVisible("#biz-done"), "browser: then the thanks");
    // The server names a wrong field: it shows on the page.
    const page2 = await browser.newPage();
    const posts2 = [];
    let answer = { status: 400, body: '{"ok":false,"error":"invalid","field":"link"}' };
    await page2.route("**/api/**", (r) => { posts2.push(r.request().postDataJSON?.() ?? null); r.fulfill({ status: answer.status, contentType: "application/json", body: answer.body }); });
    await page2.goto(`http://localhost:${server.address().port}/beta.html#business`);
    await page2.fill("#bz-name", "Ada Obi"); await page2.fill("#bz-whatsapp", "0803 123 4567"); await page2.fill("#bz-email", "ada@example.com");
    await page2.fill("#bz-businessName", "Ada Kitchen"); await page2.check('input[name=businessType][value="food"]'); await page2.check('input[name=messagesPerDay][value="100plus"]');
    await page2.fill("#bz-link", "@adakitchen"); await page2.check("#bz-agree");
    await page2.waitForTimeout(4100);
    await page2.click("#bz-biz-send");
    await page2.waitForTimeout(300);
    ok(posts2.length === 1 && await page2.isVisible("#bz-link-err") && (await page2.getAttribute("#bz-link", "aria-invalid")) === "true" && (await page2.evaluate(() => document.activeElement.id)) === "bz-link", "browser: the API's field link marks the link box and focuses it");
    answer = { status: 400, body: '{"ok":false,"error":"invalid","field":"business_name"}' };
    await page2.click("#bz-biz-send");
    await page2.waitForTimeout(300);
    ok(posts2.length === 2 && await page2.isVisible("#bz-businessName-err") && (await page2.evaluate(() => document.activeElement.id)) === "bz-businessName", "browser: the API's business_name marks the business name");
    answer = { status: 200, body: '{"ok":true}' };
    await page2.fill("#bz-link", "");
    await page2.click("#bz-biz-send");
    await page2.waitForTimeout(300);
    ok(posts2.length === 3 && posts2[2].link === "" && await page2.isVisible("#biz-done"), "browser: no link is fine: sent empty, and thanks", JSON.stringify(posts2[2]));
    await page2.close();
  } finally {
    await browser.close();
    server.close();
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
