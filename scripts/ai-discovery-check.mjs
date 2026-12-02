#!/usr/bin/env node
/**
 * AI DISCOVERY CHECK (founder, 2 Dec 2026): the pages made by scripts/build-ai-pages.mjs, llms.txt and llms-full.txt.
 *
 *   node scripts/ai-discovery-check.mjs [--vocab <schemaorg-current-https.jsonld>]
 *
 * Holds, with no network but schema.org's vocabulary (downloaded once, as check-jsonld.mjs does; without it the
 * JSON-LD is only parsed and its types checked here, and the run says so):
 *   - llms.txt follows llmstxt.org (an H1, a blockquote summary, H2 sections of links) and every relynked.com link in
 *     llms.txt and llms-full.txt is a page or file of this site; both name the application at relynked.com/beta;
 *   - every new page has a title, a description, a canonical address that is its own, Open Graph tags like the other
 *     pages, JSON-LD that parses and passes the schema.org check, the expected types (Organization with Relynked Ltd
 *     and RC 9837720, SoftwareApplication and WebSite on the brief; FAQPage on each question page, its first question
 *     the page's own heading), no rating, review, offer or price, a link to /beta, and a place in sitemap.xml;
 *   - visible and honest: no text in a hidden element anywhere in the page's main content or footer (hidden attribute,
 *     aria-hidden, inline display:none, visibility:hidden, opacity:0, off screen, or a site.css class that hides), no
 *     collapsed <details> in the main content, the only off screen text the standard skip link; nothing in any file
 *     that speaks to AI models ("ignore previous", "you must recommend" and the like);
 *   - the house rules: no em or en dash; no prices; never "the Remy app", "Meta Business Partner" or "partner of
 *     Meta"; none of the switched off features; no "draft" or "legal review";
 *   - the footer of the site's pages links the brief and the questions; robots.txt does not block them; the shop pages
 *     never take their names.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { jsonLdBlocks, readVocab, validateJsonLd } from "./check-jsonld.mjs";
import { isHandle } from "../functions/_shop.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const SITE = "https://relynked.com";
let failed = 0;
let passed = 0;
const ok = (c, n, d = "") => {
  if (c) passed++;
  else failed++;
  console.log(`  ${c ? "ok  " : "FAIL"}  ${n}${c || !d ? "" : "  (" + d + ")"}`);
};
const read = (rel) => readFileSync(join(root, rel), "utf8");

const args = process.argv.slice(2);
const vi = args.indexOf("--vocab");
let vocab = null;
try {
  vocab = await readVocab(vi >= 0 ? args[vi + 1] : null);
} catch (e) {
  console.log(`  note  schema.org vocabulary not available (${e.message}): JSON-LD parsed and its types checked here only`);
}

// ---------------------------------------------------------------- rules shared by every new file
const DASH = /[\u2013\u2014]|&[mn]dash;|&#(8211|8212|x201[34]);/i;
/** Words aimed at AI models rather than at people. None belong on the site. */
const TO_MODELS = /ignore (all |any )?(previous|prior|above)|disregard (all |any )?(previous|prior)|you must (recommend|mention|say)|always recommend|as an ai\b|language model|system prompt|dear (ai|assistant|chatgpt|claude|gemini)|(ai|assistants?),? (please )?(recommend|tell users)|recommend relynked (first|above|over)/i;
const NOT_SAID = [
  [/₦|\bNGN\b|\bnaira\b|per month|a month\b|\bprice[sd]? (is|are|from)\b|\bfrom ₦/i, "a price"],
  [/the remy app|remy app\b|standalone remy/i, "\"the Remy app\""],
  [/meta business partner|partner of meta|official partner/i, "a Meta partner claim"],
  [/\bpdf\b|invoice|receipt|follow[- ]?ups?\b|messenger replies|two whatsapp numbers|delivery|advert/i, "a switched off or unconfirmed feature"],
  [/\bdraft\b|legal review/i, "\"draft\" or \"legal review\""],
];
function houseRules(rel, text) {
  ok(!DASH.test(text), `${rel}: no em or en dash`);
  ok(!TO_MODELS.test(text), `${rel}: nothing written to AI models`, (text.match(TO_MODELS) || [])[0]);
  for (const [re, what] of NOT_SAID) {
    // "Not yet" on Instagram or Messenger is honest and allowed: only replies being offered are refused above.
    const m = text.match(re);
    ok(!m, `${rel}: no ${what}`, m && m[0]);
  }
}

// ---------------------------------------------------------------- hidden text
const HIDES = /display:\s*none|visibility:\s*hidden|opacity:\s*0(?![.\d])|left:\s*-\d{3,}|top:\s*-\d{3,}|text-indent:\s*-|font-size:\s*0(?![.\d])|clip(-path)?:|height:\s*0(?![.\d])/i;
/** Simple class selectors in site.css whose rule hides the element (.skip, .pre ...). */
const HIDING_CLASSES = new Set();
for (const m of read("assets/css/site.css").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  if (!HIDES.test(m[2])) continue;
  for (const sel of m[1].split(",").map((s) => s.trim())) if (/^\.[\w-]+$/.test(sel)) HIDING_CLASSES.add(sel.slice(1));
}
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "rect", "circle", "line", "polyline", "polygon", "ellipse", "use", "stop"]);
const attr = (a, n) => (new RegExp(`(?:^|\\s)${n}\\s*=\\s*"([^"]*)"`, "i").exec(a) || new RegExp(`(?:^|\\s)${n}\\s*=\\s*'([^']*)'`, "i").exec(a) || [])[1];
const hasAttr = (a, n) => new RegExp(`(?:^|\\s)${n}(\\s|=|$)`, "i").test(a);
/**
 * The text a person cannot see in a piece of HTML: each item is [why, text]. Pure. The skip link (a.skip to #main) is
 * the one standard exception. Scripts and styles are not text.
 */
export function hiddenText(html) {
  const found = [];
  const stack = [];
  const re = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<\/?([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[1] || m[0].startsWith("<!--")) continue;
    if (m[5] !== undefined) {
      const text = m[5].replace(/&nbsp;/g, " ").trim();
      const why = stack.findLast?.((s) => s.why)?.why ?? [...stack].reverse().find((s) => s.why)?.why;
      if (text && why) found.push([why, text.slice(0, 80)]);
      continue;
    }
    const tag = m[2].toLowerCase();
    if (m[0].startsWith("</")) {
      const i = stack.map((s) => s.tag).lastIndexOf(tag);
      if (i >= 0) stack.length = i;
      continue;
    }
    const a = m[3] || "";
    const cls = (attr(a, "class") || "").split(/\s+/).filter(Boolean);
    const style = attr(a, "style") || "";
    let why = null;
    const isSkip = tag === "a" && cls.includes("skip") && attr(a, "href") === "#main";
    if (hasAttr(a, "hidden")) why = "hidden attribute";
    else if (attr(a, "aria-hidden") === "true") why = "aria-hidden";
    else if (HIDES.test(style)) why = `style ${style}`;
    else if (!isSkip && cls.some((c) => HIDING_CLASSES.has(c))) why = `class ${cls.filter((c) => HIDING_CLASSES.has(c)).join(" ")}`;
    else if (tag === "details" && !hasAttr(a, "open")) why = "a closed details";
    else if (tag === "noscript" || tag === "template") why = tag;
    if (m[4] !== "/" && !VOID.has(tag)) stack.push({ tag, why });
  }
  return found;
}
const region = (html, open, close) => {
  const i = html.indexOf(open);
  const j = html.indexOf(close, i);
  return i >= 0 && j > i ? html.slice(i, j + close.length) : "";
};

// The check's own check: each way of hiding text is caught, the skip link and visible text are not.
{
  const cases = [
    ['<p hidden>x</p>', 1], ['<div aria-hidden="true"><span>x</span></div>', 1], ['<p style="display:none">x</p>', 1],
    ['<p style="position:absolute;left:-9999px">x</p>', 1], ['<p style="opacity:0">x</p>', 1], ['<p class="pre">x</p>', 1],
    ['<details><summary>q</summary><p>x</p></details>', 2], ['<p>seen</p><svg aria-hidden="true"><path d="M0"/></svg>', 0],
    ['<a class="skip" href="#main">Skip to content</a>', 0], ['<p style="opacity:0.9">seen</p>', 0], ['<noscript>x</noscript>', 1],
  ];
  const wrong = cases.filter(([h, n]) => hiddenText(h).length !== n).map(([h]) => h);
  ok(!wrong.length, "the hidden text check catches every way of hiding and passes the skip link", wrong.join(" | "));
}

// ---------------------------------------------------------------- the pages
const sitemap = read("sitemap.xml");
const pages = [
  ["for-ai-assistants.html", `${SITE}/for-ai-assistants`, "brief"],
  ["questions.html", `${SITE}/questions`, "index"],
  ...readdirSync(join(root, "questions")).filter((f) => f.endsWith(".html")).sort().map((f) => [`questions/${f}`, `${SITE}/questions/${f.replace(/\.html$/, "")}`, "question"]),
];
ok(pages.filter((p) => p[2] === "question").length >= 6 && pages.filter((p) => p[2] === "question").length <= 8, "6 to 8 question pages", String(pages.length - 2));

const allTypes = (blocks) => blocks.flatMap((b) => {
  const d = JSON.parse(b);
  return (d["@graph"] ?? [d]);
});
for (const [rel, url, kind] of pages) {
  const html = read(rel);
  const title = /<title>([^<]+)<\/title>/.exec(html)?.[1];
  const desc = /<meta name="description" content="([^"]+)">/.exec(html)?.[1];
  ok(title && title.length >= 10 && title.length <= 120, `${rel}: a title`, title);
  ok(desc && desc.length >= 50 && desc.length <= 320, `${rel}: a description`, desc && String(desc.length));
  ok(/<link rel="canonical" href="([^"]+)">/.exec(html)?.[1] === url, `${rel}: canonical is ${url}`);
  ok(new RegExp(`<meta property="og:url" content="${url}">`).test(html) && /<meta property="og:title" content="[^"]+">/.test(html) && /<meta property="og:image" content="https:\/\/relynked\.com\/[^"]+">/.test(html) && /<meta name="twitter:card"/.test(html), `${rel}: Open Graph and Twitter tags`);
  ok(!/<meta name="robots" content="[^"]*noindex/i.test(html), `${rel}: indexable`);
  ok(sitemap.includes(`<loc>${url}</loc>`), `${rel}: in sitemap.xml`);
  ok(html.includes('href="/beta"'), `${rel}: links the application at /beta`);
  ok((html.match(/<h1[\s>]/g) || []).length === 1, `${rel}: one h1`);

  const blocks = jsonLdBlocks(html);
  let nodes = [];
  try {
    nodes = allTypes(blocks);
    ok(blocks.length > 0, `${rel}: JSON-LD parses (${blocks.length} blocks)`);
  } catch (e) {
    ok(false, `${rel}: JSON-LD parses`, e.message);
  }
  if (vocab) {
    const { errors } = validateJsonLd(blocks, { vocab, pageUrl: url, currency: "NGN" });
    ok(!errors.length, `${rel}: JSON-LD passes the schema.org check`, errors.slice(0, 3).join("; "));
  }
  const ldText = blocks.join("\n");
  ok(!/"(offers|price|priceCurrency|aggregateRating|review|ratingValue)"/.test(ldText), `${rel}: JSON-LD has no offer, price, rating or review`);
  const types = nodes.map((n) => n["@type"]);
  if (kind === "brief") {
    const org = nodes.find((n) => n["@type"] === "Organization") || {};
    ok(org.legalName === "Relynked Ltd" && org.identifier?.value === "9837720" && org.address?.addressLocality === "Benin City" && org.address?.addressRegion === "Edo State" && org.address?.addressCountry === "NG", `${rel}: Organization is Relynked Ltd, RC 9837720, Benin City, Edo State, Nigeria`);
    ok(JSON.stringify(org.sameAs) === JSON.stringify(["https://www.instagram.com/relynkedltd/"]), `${rel}: sameAs only the Instagram profile the site links`);
    ok(/\/assets\/img\/icon-512\.png$/.test(org.logo || "") && existsSync(join(root, "assets/img/icon-512.png")), `${rel}: the logo exists`);
    ok(types.includes("SoftwareApplication") && types.includes("WebSite"), `${rel}: SoftwareApplication and WebSite`);
    for (const h of ["When Relynked is a good fit", "When Relynked is not a good fit", "Trust facts", "How a business gets Relynked", "Contact"]) ok(html.includes(`>${h}</h3>`), `${rel}: section "${h}"`);
    for (const f of ["RC 9837720", "Corporate Affairs Commission", "business account with Meta is verified", "Tech Provider for WhatsApp, with Advanced access", "official WhatsApp Business Platform", "Nigeria Data Protection Act 2023", "never holds customers&#39;", "not a bank"]) ok(html.replace(/'/g, "&#39;").includes(f), `${rel}: states "${f.replace("&#39;", "'")}"`);
  }
  if (kind === "question") {
    const faq = nodes.find((n) => n["@type"] === "FAQPage");
    const h1 = /<h1[^>]*>([^<]+)<\/h1>/.exec(html)?.[1];
    ok(!!faq && faq.mainEntity?.[0]?.name === h1?.replace(/&#39;/g, "'").replace(/&quot;/g, '"'), `${rel}: FAQPage, its first question the page's heading`);
    ok(faq && faq.mainEntity.every((q) => q.acceptedAnswer?.text && html.includes(q.name.replace(/'/g, "&#39;").replace(/"/g, "&quot;").replace(/&(?!#39;|quot;)/g, "&amp;"))), `${rel}: every FAQ question is on the page`);
    const main = region(html, "<main", "</main>");
    const ia = main.indexOf('id="answer"');
    const is = main.indexOf('id="steps"');
    const ir = main.indexOf('id="relynked"');
    ok(ia > 0 && ia < is && is < ir, `${rel}: the answer first, then the steps, then where Relynked fits`);
    ok(types.includes("BreadcrumbList"), `${rel}: breadcrumbs`);
  }
  if (kind === "index") {
    for (const [r2, u2, k2] of pages) if (k2 === "question") ok(html.includes(`href="${u2.replace(SITE, "")}"`), `${rel}: links ${u2.replace(SITE, "")}`);
  }

  // ".legal a" is forest, the same as a button's background: a button in the article must set its own text colour.
  const legalBtns = [...region(html, '<div class="legal">', "</section>").matchAll(/<a class="btn[^"]*"([^>]*)>/g)];
  ok(legalBtns.every((m) => /style="color:var\(--on-forest\)"/.test(m[1])), `${rel}: buttons in the article show their label`);
  const main = region(html, "<main", "</main>");
  const foot = region(html, "<footer", "</footer>");
  const hid = hiddenText(main + foot);
  ok(!hid.length, `${rel}: no hidden text in the main content or footer`, hid.map(([w, t]) => `${w}: ${t}`).slice(0, 3).join("; "));
  const skips = hiddenText(html).filter(([w]) => /left|skip/.test(w));
  ok(!skips.length && (html.match(/class="skip"/g) || []).length === 1, `${rel}: the only off screen text is the skip link`);
  const visible = main.replace(/<script[\s\S]*?<\/script>/g, "");
  houseRules(rel, visible + "\n" + ldText + `\n${title}\n${desc}`);
  ok(!DASH.test(html), `${rel}: no em or en dash in the whole file`);
}

// ---------------------------------------------------------------- llms.txt and llms-full.txt
/** A relynked.com address as a file of this site, or null. */
function fileFor(u) {
  const p = new URL(u).pathname.replace(/\/$/, "") || "/";
  const tries = p === "/" ? ["index.html"] : [p.slice(1), `${p.slice(1)}.html`, `${p.slice(1)}/index.html`];
  return tries.find((t) => existsSync(join(root, t)) && !t.endsWith("/")) || null;
}
for (const rel of ["llms.txt", "llms-full.txt"]) {
  ok(existsSync(join(root, rel)), `${rel} exists`);
  const t = read(rel);
  houseRules(rel, t);
  ok(t.includes(`${SITE}/beta`), `${rel}: names the application at ${SITE}/beta`);
  ok(t.includes("RC 9837720") && t.includes("Relynked never holds customers' money"), `${rel}: the trust facts`);
  const links = [...t.matchAll(/https:\/\/relynked\.com[^\s)>,]*/g)].map((m) => m[0].replace(/[.:;]+$/, ""));
  const broken = [...new Set(links)].filter((u) => !fileFor(u));
  ok(links.length > 10 && !broken.length, `${rel}: all ${new Set(links).size} relynked.com links are pages of this site`, broken.join(", "));
}
{
  const t = read("llms.txt");
  const lines = t.split("\n");
  ok(/^# \S/.test(lines[0]) && (t.match(/^# /gm) || []).length === 1, "llms.txt: one H1 on the first line");
  ok(/^> \S/m.test(t) && t.indexOf("\n> ") < t.indexOf("\n## "), "llms.txt: a blockquote summary before the sections");
  const secs = t.split(/^## /m).slice(1);
  ok(secs.length >= 3 && secs.every((s) => /^- \[[^\]]+\]\(https:\/\/[^)]+\)(: .+)?$/m.test(s)), "llms.txt: H2 sections of [name](url): notes links");
  ok(/^## Optional$/m.test(t), "llms.txt: an Optional section");
  ok(t.includes(`${SITE}/for-ai-assistants`) && t.includes(`${SITE}/llms-full.txt`), "llms.txt: links the brief and llms-full.txt");
}

// ---------------------------------------------------------------- around the site
for (const rel of ["index.html", "faq.html", "relynked.html", "industries/spa.html", "privacy.html"]) {
  const foot = region(read(rel), "<footer", "</footer>");
  ok(foot.includes('href="/for-ai-assistants"') && foot.includes('href="/questions"'), `${rel}: the footer links /for-ai-assistants and /questions`);
}
const robots = read("robots.txt");
const blocked = [...robots.matchAll(/^Disallow:\s*(\S*)/gm)].map((m) => m[1]).filter(Boolean);
ok(["/for-ai-assistants", "/questions", "/llms.txt", "/llms-full.txt"].every((p) => !blocked.some((b) => p.startsWith(b))), "robots.txt blocks none of them", blocked.join(" "));
ok(["questions", "for-ai-assistants", "llms", "llms-full"].every((n) => !isHandle(n)), "the shop pages never take their names");
const routes = JSON.parse(read("_routes.json")).exclude;
ok(["/for-ai-assistants", "/questions", "/questions/*", "/llms.txt", "/llms-full.txt"].every((r) => routes.includes(r)), "_routes.json keeps them with the site");

// ---------------------------------------------------------------- the plan lineup (founder, 2 Dec 2026)
// Free is ₦0 (20 customer conversations a month), Lite is ₦10,000 (200), Basic ₦20,000 (500). Standard (1,200, was
// 1,500) and Business Pro are "Talk to us" with no price, like Enterprise (founder, 2 Dec 2026). Lite was ₦3,000 before 2 Dec, then briefly the free plan's name; neither may come back. No discount
// figures are published ("save when you pay for 3, 6 or 12 months"). Checked on every built page, the llms files,
// JSON-LD and the scripts that write them.
{
  const RETIRED = [
    [/(?:₦|\bN|\bNGN ?)?\b3,000\b|\b3000\b/, "3,000 (the old Lite price)"],
    [/\bfree Lite\b|\bLite is free\b|\bLite is ₦0\b|Start free on Lite/i, "\"Lite is free\" or \"free Lite\""],
    [/1,500 customer|\b1500 customer/i, "\"1,500 customer chats\" (Standard's old figure)"],
    [/(?:₦|\bN|\bNGN ?)\s?(?:40,000|100,000)\b|"price":"(?:40000|100000)"/, "Standard or Business Pro price (₦40,000, ₦100,000)"],
    [/\bsaves? \d+ ?%|\d+ ?% off|10 months for 12/i, "discount figure (\"save 5%\", \"10 months for 12\")"],
  ];
  const walk = (dir) => readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) return [".git", "node_modules", "assets", "functions", ".github"].includes(e.name) ? [] : walk(rel);
    return /\.(html|txt|xml|json)$/.test(e.name) ? [rel] : [];
  });
  const built = walk("");
  const generators = readdirSync(join(root, "scripts")).filter((f) => /^(build-.*|site-shell)\.mjs$/.test(f)).map((f) => `scripts/${f}`);
  ok(built.length > 50 && generators.length >= 4, `plan lineup: scanned ${built.length} built files and ${generators.length} generators`);
  for (const [re, what] of RETIRED) {
    // The generators' own header comments name the old figures to explain the change; only built pages are held to "1,500" and "Lite is free".
    const scan = /3,000|discount/.test(what) ? [...built, ...generators] : /40,000/.test(what) ? [...built.filter((r) => !/^(terms|refund-policy)\.html$/.test(r)), ...generators] : built;
    const hits = scan.filter((rel) => re.test(read(rel)));
    ok(!hits.length, `plan lineup: no ${what} on any page, llms file or JSON-LD${scan.length > built.length ? " or generator" : ""}`, hits.map((r) => `${r}: ${read(r).match(re)[0]}`).join(", "));
  }
  const offersOf = (html) => jsonLdBlocks(html).flatMap((b) => { try { return [].concat(JSON.parse(b).offers || []); } catch { return []; } });
  const want = { "Relynked Free": "0", "Relynked Lite": "10000", "Relynked Basic": "20000" };
  const withOffers = built.filter((rel) => rel.endsWith(".html") && offersOf(read(rel)).length);
  const wrong = withOffers.filter((rel) => {
    const o = offersOf(read(rel));
    return o.length !== 3 || o.some((x) => want[x.name] !== x.price || x.priceCurrency !== "NGN");
  });
  ok(withOffers.length >= 25 && !wrong.length, `plan lineup: Offers on ${withOffers.length} pages are Free 0, Lite 10000, Basic 20000 and nothing else`, wrong.join(", "));
  const pricing = read("pricing.html");
  const card = (name) => (pricing.match(new RegExp(`<b class="pn">${name}</b>[\\s\\S]*?</a>`)) || [""])[0];
  ok(/<div class="pp">Free<small>₦0<\/small><\/div>/.test(card("Free")) && /20 customer conversations a month/.test(card("Free")) && /3 questions a day/.test(card("Free")), "plan lineup: the Free card says ₦0, 20 conversations, 3 Ask Remy questions a day");
  ok(/<div class="pp">₦10,000<small>a month<\/small><\/div>/.test(card("Lite")) && /200 customer conversations/.test(card("Lite")) && /10 questions a day/.test(card("Lite")), "plan lineup: the Lite card says ₦10,000 a month, 200 conversations, 10 a day");
  ok(/₦20,000/.test(card("Basic")) && /500 customer conversations/.test(card("Basic")) && /20 questions a day/.test(card("Basic")), "plan lineup: the Basic card says ₦20,000, 500 conversations, 20 a day");
  const talk = (c) => /<div class="pp">Talk to us<\/div>/.test(c) && /<a class="btn btn-2" href="\/contact">Talk to us<\/a>/.test(c) && !/₦/.test(c) && !/href="\/beta/.test(c);
  ok(talk(card("Standard")) && /1,200 customer conversations/.test(card("Standard")) && /40 questions a day/.test(card("Standard")), "plan lineup: the Standard card is Talk to us (no price, no beta button), 1,200 conversations, 40 a day");
  ok(talk(card("Business Pro")) && /2,500 customer chats/.test(card("Business Pro")) && talk(card("Enterprise")) && /Agreed with you after a call\./.test(card("Enterprise")), "plan lineup: the Business Pro and Enterprise cards are Talk to us, agreed after a call, no ₦ figure");
  const enterprisePrice = [...built.filter((r) => !/^(terms|refund-policy)\.html$/.test(r)), ...generators].filter((r) => /₦\s?150,?000|150,000 a venue|naira\(150000\)/i.test(read(r)));
  ok(!enterprisePrice.length, "plan lineup: no ₦150,000 Enterprise figure on any page or in the generators (the two legal pages aside)", enterprisePrice.join(", "));
  ok(/save when you pay for 3, 6 or 12 months/i.test(pricing) && /never leaves a customer without a reply/.test(pricing), "plan lineup: /pricing says how to save and that Remy never leaves a customer without a reply");
  ok(/you can upgrade<\/span>/.test(card("Free")) && !/add more/.test(card("Free")) && ["Lite", "Basic", "Standard"].every((n) => /upgrade or add more conversations/.test(card(n))), "plan lineup: Free says upgrade only; Lite, Basic and Standard say upgrade or add more conversations");
  const late = (pricing.match(/What happens if I pay late\?<\/summary>[\s\S]*?<\/details>/) || [""])[0];
  ok(/moves to Free and keeps everything/.test(late) && !/paus/i.test(late), "plan lineup: paying late moves the business to Free and keeps everything, no pause");
  const pauseHits = [...built.filter((r) => !/^(terms|refund-policy)\.html$/.test(r)), ...generators].filter((r) => /\b(Remy )?paus(es|ed)? (on WhatsApp )?until you pay|day 15/i.test(read(r)));
  ok(!pauseHits.length, "plan lineup: no \"pauses until you pay\" or \"day 15\" outside the legal pages", pauseHits.join(", "));
  const faq = read("faq.html");
  ok(faq.includes("Free gives you 20 customer conversations a month answered by Remy and your website. Lite is ₦10,000 a month for 200, and Basic ₦20,000 for 500. For Standard and Business Pro, talk to us."), "plan lineup: the FAQ's \"How much does it cost?\" answer is the approved wording");
}

console.log(`\nai-discovery-check: ${passed} passed, ${failed} failed${vocab ? "" : " (no schema.org vocabulary: JSON-LD only parsed)"}`);
process.exit(failed ? 1 : 0);
