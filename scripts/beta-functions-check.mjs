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
 * onboarding only (17 Nov 2026): the short form, no quiz, no pay, no marketing. Your business online (2 Dec 2026,
 * API 0643): rows of where and handle up to 5, or the tick, sent as socials and noSocials. The business door (2 Dec 2026): the
 * application goes to /beta/business-apply, the page asks every question with the agreed values, demo mode never sends,
 * and WhatsApp numbers are read the ways Nigerians write them.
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
ok(!/https?:\/\/(?!relynked\.com|www\.instagram\.com)/.test(html.replace(/xmlns="[^"]+"/g, "")) && !/https?:\/\//.test(jsNoAccountCheck) && jsNoAccountCheck !== js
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
const ids = [...html.matchAll(/<input[^>]*\sid="([^"]+)"/g)].map((m) => m[1]).filter((id) => !["website", "consent", "bz-website", "bz-agree", "bz-noSocials"].includes(id));
ok(/<label class="check"><input type="checkbox" id="bz-noSocials"[^>]*><span>We are not on social media yet<\/span><\/label>/.test(html), "the no social media box sits inside its label");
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
for (const n of ["name", "email", "whatsapp", "businessName", "businessType", "businessTypeOther", "city", "area", "messagesPerDay", "channels", "mostly", "payments", "staff", "records", "headache", "agree"]) ok(new RegExp(`id="biz-form"[\\s\\S]*name="${n}"`).test(html) && js.includes(`${n}:`) , `the business form asks ${n} and the script sends it`);
for (const v of ["food", "fashion", "beauty_salon", "barber", "phones_gadgets", "groceries", "pharmacy", "laundry", "events", "services", "other", "lt10", "10to30", "30to100", "100plus", "whatsapp", "instagram", "facebook", "calls", "walk_in", "tiktok", "orders", "bookings", "both", "transfer", "cash", "pos", "pay_on_delivery", "card_link", "solo", "2to5", "6plus", "notebook", "excel", "an_app", "none"]) ok(html.includes(`value="${v}"`), `option ${v}`);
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
ok(/<title>Try Relynked for your business · Relynked<\/title>/.test(html) && /<meta name="description" content="Apply to try Relynked[^"]{40,}">/.test(html), "a title and description for businesses");
for (const m of ["og:type", "og:site_name", "og:title", "og:description", "og:image", "og:image:width", "og:image:height", "og:image:alt", "twitter:card", "twitter:title", "twitter:description", "twitter:image"]) ok(html.includes(`"${m}"`), `${m}, like the site's other pages`);
ok(/if \(invite \|\| params\.get\("demo"\) !== null\)[\s\S]{0,200}robots\.content = "noindex"/.test(js), "a tester link (?k=) or a demo (?demo=1) says noindex");

// Review fixes (2 Dec 2026): the API keeps no application without formMs, and names wrong fields in snake_case.
const bizBodyLiteral = js.match(/var body = \{\s*name: valueOf\("name"\)[\s\S]*?\n      \};/)?.[0] ?? "";
ok(/formMs: Date\.now\(\) - started/.test(bizBodyLiteral), "the business application's posted body carries formMs (the API drops it otherwise)");
ok(/Date\.now\(\) - started < 4000/.test(js) && !/< 3000/.test(js), "the page's own bot floor is 4 seconds, the API's minFormMs");
const serverFields = new Function(js.match(/var SERVER_FIELDS = \{[\s\S]*?\};/)[0] + "; return SERVER_FIELDS;")();
for (const f of ["name", "email", "whatsapp", "business_name", "business_type", "business_type_other", "city", "area", "messages_per_day", "channels", "mostly", "payments", "staff", "records", "socials", "no_socials", "headache", "agree", "agreement_version"])
  ok(typeof serverFields[f] === "string" && html.includes(`id="bz-${serverFields[f]}-err"`), `the API's field ${f} shows its error on the page (${serverFields[f]})`);

// Required fields (founder, 3 Dec 2026): what the API requires (beta/business-application.ts on release/relynked-2026-11)
// is marked with a red star and a hidden "(required)"; the headache is optional; the button looks grey until ready.
const bizForm = html.slice(html.indexOf('<form id="biz-form"'), html.indexOf("</form>", html.indexOf('<form id="biz-form"')));
const REQ_MARK = '<span class="req" aria-hidden="true">*</span><span class="vh"> (required)</span>';
ok(bizForm.includes("Fields marked <span class=\"req\" aria-hidden=\"true\">*</span>") && /are required\./.test(bizForm), "the form starts with: Fields marked * are required");
for (const id of ["name", "businessName", "businessTypeOther", "city", "area", "whatsapp", "email"]) {
  ok(new RegExp(`<label for="bz-${id}">[^<]+ ${REQ_MARK.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</label>`).test(bizForm), `${id}: a red star and "required" for screen readers by its label`);
  ok(new RegExp(`<input id="bz-${id}" aria-required="true"`).test(bizForm), `${id}: aria-required`);
}
const legends = bizForm.match(/<legend>[\s\S]*?<\/legend>/g) || [];
ok(legends.length === 8 && legends.every((l) => l.includes(REQ_MARK)), "every question with choices is marked required (8, with where the business is online)");
for (const n of ["businessType", "messagesPerDay", "mostly", "staff", "records"]) {
  const i = bizForm.indexOf(`name="${n}"`);
  ok(bizForm.lastIndexOf('<div class="chips" role="radiogroup" aria-required="true">', i) > bizForm.lastIndexOf("<legend>", i), `${n}: a required radio group`);
}
ok(/id="bz-agree" name="agree" required aria-required="true"/.test(bizForm) && /my application\.&nbsp;<span class="req"/.test(bizForm), "the agreement box: required, marked");
ok(/biggest headache[^<]*<span class="opt">\(optional\)<\/span><\/label>/.test(bizForm) && !/id="bz-headache"[^>]*\brequired\b/.test(bizForm) && !/headache"\)\.length < /.test(js), "the headache is optional, as on the server");
ok((bizForm.match(/class="req"/g) || []).length === 17, "17 stars: the note, 7 labels, 8 questions, the agreement");

// Your business online (founder, 2 Dec 2026; API 0643): rows of where and handle, Add another up to 5, or the tick.
// The follower question was dropped the same day ("we will look up their accounts and see things for ourselves").
{
  const online = bizForm.slice(bizForm.indexOf('<h3 class="bz-group">Your business online</h3>'), bizForm.indexOf('<h3 class="bz-group">How we reach you</h3>'));
  ok(online.length > 0 && bizForm.indexOf("Your business online") > bizForm.indexOf('id="bz-headache"') && bizForm.indexOf("Your business online") < bizForm.indexOf("How we reach you"), "the section Your business online comes after the business questions, before how we reach you");
  ok(/<legend>Where can we see your business online\? <span class="req"/.test(online), "its question carries the red star");
  const opts = [...online.matchAll(/<option value="([^"]+)">([^<]+)<\/option>/g)].map((m) => m[1]);
  ok(JSON.stringify(opts) === JSON.stringify(["instagram", "tiktok", "facebook", "x", "website", "other"]), "the platforms are the API's six, in order", JSON.stringify(opts));
  ok((online.match(/class="bz-social"/g) || []).length === 1 && /id="bz-social-handle-1"[^>]*maxlength="120"/.test(online), "one row to start; a handle is at most 120");
  ok(/<label class="vh" for="bz-social-platform-1">/.test(online) && /<label class="vh" for="bz-social-handle-1">/.test(online), "each row's select and box has a label for screen readers");
  ok(online.includes('id="bz-social-add">Add another</button>') && /var SOCIALS_MAX = 5;/.test(js), "Add another, up to 5");
  ok(online.includes('<span>We are not on social media yet</span>') && /id="bz-noSocials" name="noSocials"/.test(online), "the tick: We are not on social media yet");
  ok(!/follower/i.test(html + js), "no follower question anywhere (dropped by the founder)");
  ok(/socials: noSocials\.checked \? \[\] : sentSocials\.map/.test(bizBodyLiteral) && /noSocials: noSocials\.checked/.test(bizBodyLiteral), "the body sends socials and noSocials with the API's keys");
  ok(serverFields.socials === "socials" && serverFields.no_socials === "noSocials" && html.includes('id="bz-socials-err"') && html.includes('id="bz-noSocials-err"'), "the API's socials and no_socials errors land on the new section");
  ok(/res\.j\.index/.test(js), "the API's index names the row");
  // The page's own rule, the same as the API's (beta/business-application.ts cleanSocialHandle).
  const src = js.match(/var SOCIAL_DOMAINS = [\s\S]*?\n    function socialRows/)[0].replace(/\n    function socialRows$/, "");
  const socialOk = new Function(src + "; return socialOk;")();
  const cases = [
    ["instagram", "@ada.kitchen", true], ["instagram", "ada.kitchen", true], ["instagram", "https://www.instagram.com/ada.kitchen/?igsh=1", true], ["instagram", "instagram.com/ada", true],
    ["instagram", "https://www.tiktok.com/@ada", false], ["instagram", "https://instagram.com.evil.ng/ada", false], ["instagram", "https://instagram.com/", false], ["instagram", "@ada kitchen", false],
    ["tiktok", "@ada_kitchen", true], ["tiktok", "https://vm.tiktok.com/ZMabc/", true], ["facebook", "https://web.facebook.com/AdaKitchen", true], ["facebook", "https://www.facebook.com/profile.php?id=1000123", true],
    ["facebook", "https://www.facebook.com/profile.php", false], ["x", "@ada_k", true], ["x", "https://twitter.com/ada_k", true], ["x", "@ada.k", false],
    ["website", "adakitchen.ng", true], ["website", "https://adakitchen.ng/menu", true], ["website", "http://adakitchen.ng", false], ["website", "@ada", false], ["website", "javascript:alert(1)", false],
    ["website", "https://adakitchen.ng:8443", false], ["other", "@ada-store", true], ["other", "jiji.ng/ada", true], ["other", "adastore", true], ["instagram", "<b>", false],
  ];
  for (const [p, h, want] of cases) ok(socialOk(p, h) === want, `the page's rule: ${p} ${h} is ${want ? "taken" : "refused"}, as the API`);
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
    await page.goto(`http://localhost:${server.address().port}/beta.html`);
    const state = () => page.evaluate(() => [document.getElementById("bz-biz-send").getAttribute("aria-disabled"), document.getElementById("bz-send-hint").hidden, document.getElementById("bz-biz-send").disabled]);
    let st = await state();
    ok(st[0] === "true" && st[1] === false && st[2] === false, "browser: an empty form shows a grey, focusable Send and the line", JSON.stringify(st));
    // Playwright treats aria-disabled as not enabled; a person's tap still reaches the button, so this one is forced.
    await page.click("#bz-biz-send", { force: true });
    ok(await page.isVisible("#bz-name-err") && await page.isVisible("#bz-agree-err") && (await page.evaluate(() => document.activeElement.id)) === "bz-name" && posts.length === 0, "browser: a tap while not ready shows the errors, focuses the first missing field, sends nothing");
    await page.fill("#bz-name", "Ada Obi"); await page.fill("#bz-businessName", "Ada Kitchen"); await page.check('input[name=businessType][value="food"]');
    await page.fill("#bz-city", "Lagos"); await page.fill("#bz-area", "Yaba");
    for (const [n, v] of [["messagesPerDay", "lt10"], ["channels", "whatsapp"], ["mostly", "orders"], ["payments", "cash"], ["staff", "solo"], ["records", "none"]]) await page.check(`input[name=${n}][value="${v}"]`);
    await page.fill("#bz-whatsapp", "0803 123 4567"); await page.fill("#bz-email", "ada@example.com");
    st = await state();
    ok(st[0] === "true", "browser: still grey until the agreement is ticked");
    await page.check("#bz-agree");
    st = await state();
    ok(st[0] === "true", "browser: still grey until an account is added or the no social media box is ticked");
    await page.fill("#bz-social-handle-1", "@ada kitchen");
    ok((await state())[0] === "true", "browser: a handle with a space: not ready");
    await page.click("#bz-biz-send", { force: true });
    ok(await page.isVisible("#bz-socials-err") && (await page.textContent("#bz-socials-err")).includes("account 1") && (await page.evaluate(() => document.activeElement.id)) === "bz-social-handle-1" && (await page.getAttribute("#bz-social-handle-1", "aria-invalid")) === "true" && posts.length === 0, "browser: a tap shows which account is wrong and focuses it, sends nothing");
    await page.fill("#bz-social-handle-1", "ada.kitchen");
    st = await state();
    ok(st[0] === "false" && st[1] === true, "browser: every required field, an account and the tick, no headache: Send is ready and the line goes", JSON.stringify(st));
    for (let i = 0; i < 4; i++) await page.click("#bz-social-add");
    ok((await page.locator(".bz-social").count()) === 5 && await page.isHidden("#bz-social-add"), "browser: Add another up to 5 rows, then it goes");
    ok((await page.inputValue("#bz-social-platform-2")) === "tiktok" && (await page.getAttribute("#bz-social-handle-3", "placeholder")) === "facebook.com/yourbusiness", "browser: a new row starts on a platform not used yet, with its own example");
    ok((await state())[0] === "false", "browser: empty extra rows do not stop the form");
    await page.click('.bz-social[data-n="5"] .bz-remove');
    ok((await page.locator(".bz-social").count()) === 4 && await page.isVisible("#bz-social-add") && (await page.getAttribute('.bz-social[data-n="4"] .bz-remove', "aria-label")) === "Remove account 4", "browser: Remove takes a row away, renumbers, Add another is back");
    await page.selectOption("#bz-social-platform-2", "website");
    await page.fill("#bz-social-handle-2", "adakitchen.ng");
    await page.check("#bz-noSocials");
    ok((await state())[0] === "false" && await page.isDisabled("#bz-social-handle-1") && await page.isDisabled("#bz-social-add"), "browser: the tick sets the rows aside");
    await page.uncheck("#bz-noSocials");
    ok(await page.isEnabled("#bz-social-handle-1"), "browser: unticked, the rows are back");
    await page.check('input[name=businessType][value="other"]');
    ok((await state())[0] === "true", "browser: Other without saying what: not ready");
    await page.fill("#bz-businessTypeOther", "Printing");
    ok((await state())[0] === "false", "browser: Other with words: ready");
    await page.waitForTimeout(4100);
    await page.click("#bz-biz-send");
    await page.waitForTimeout(300);
    const sent = posts.at(-1);
    ok(posts.length === 1 && sent && typeof sent.formMs === "number" && sent.formMs >= 4000 && sent.headache === "" && sent.businessTypeOther === "Printing", "browser: a ready form posts with formMs, an empty headache is fine", JSON.stringify(sent));
    ok(JSON.stringify(sent.socials) === JSON.stringify([{ platform: "instagram", handle: "ada.kitchen" }, { platform: "website", handle: "adakitchen.ng" }]) && sent.noSocials === false && !("followers" in sent), "browser: the filled rows are sent as socials, noSocials false, no followers", JSON.stringify(sent.socials));
    // The server names a wrong row by its index in the list sent.
    const page2 = await browser.newPage();
    const posts2 = [];
    let answer = { status: 400, body: '{"ok":false,"error":"invalid","field":"socials","index":1}' };
    await page2.route("**/api/**", (r) => { posts2.push(r.request().postDataJSON?.() ?? null); r.fulfill({ status: answer.status, contentType: "application/json", body: answer.body }); });
    await page2.goto(`http://localhost:${server.address().port}/beta.html`);
    await page2.fill("#bz-name", "Ada Obi"); await page2.fill("#bz-businessName", "Ada Kitchen"); await page2.check('input[name=businessType][value="food"]');
    await page2.fill("#bz-city", "Lagos"); await page2.fill("#bz-area", "Yaba");
    for (const [n, v] of [["messagesPerDay", "100plus"], ["channels", "whatsapp"], ["mostly", "orders"], ["payments", "cash"], ["staff", "solo"], ["records", "none"]]) await page2.check(`input[name=${n}][value="${v}"]`);
    await page2.fill("#bz-whatsapp", "0803 123 4567"); await page2.fill("#bz-email", "ada@example.com"); await page2.check("#bz-agree");
    await page2.fill("#bz-social-handle-1", "@ada");
    await page2.click("#bz-social-add"); await page2.click("#bz-social-add");
    await page2.fill("#bz-social-handle-3", "@adafb");
    await page2.waitForTimeout(4100);
    await page2.click("#bz-biz-send");
    await page2.waitForTimeout(300);
    ok(posts2.length === 1 && posts2[0].socials.length === 2 && await page2.isVisible("#bz-socials-err") && (await page2.getAttribute("#bz-social-handle-3", "aria-invalid")) === "true" && (await page2.textContent("#bz-socials-err")).includes("account 3") && (await page2.evaluate(() => document.activeElement.id)) === "bz-social-handle-3", "browser: the API's index 1 (of the filled rows sent) marks row 3 on the page", JSON.stringify(posts2[0]?.socials));
    answer = { status: 200, body: '{"ok":true}' };
    await page2.check("#bz-noSocials");
    await page2.click("#bz-biz-send");
    await page2.waitForTimeout(300);
    ok(posts2.length === 2 && JSON.stringify(posts2[1].socials) === "[]" && posts2[1].noSocials === true && await page2.isVisible("#biz-done"), "browser: ticked, the form sends socials [] and noSocials true, and thanks", JSON.stringify(posts2[1]));
    await page2.close();
  } finally {
    await browser.close();
    server.close();
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
