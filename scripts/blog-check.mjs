#!/usr/bin/env node
/**
 * BLOG CHECK (founder, 2 Dec 2026): the pages made by scripts/build-blog.mjs, in the pattern of ai-discovery-check.mjs.
 *
 *   node scripts/blog-check.mjs [--vocab <schemaorg-current-https.jsonld>]
 *
 * Holds, with no network but schema.org's vocabulary (as check-jsonld.mjs; without it the JSON-LD is only parsed):
 *   - /blog and every /blog/<slug>: a title, a description, a canonical address that is its own, Open Graph and Twitter
 *     tags (og:type article on the articles), one h1, indexable, in sitemap.xml, a link to /beta;
 *   - JSON-LD that parses and passes the schema.org check: Blog on the index listing every article; on each article a
 *     BlogPosting whose headline is the h1, with a publish date, the Organization (Relynked Ltd, RC 9837720), a FAQPage
 *     whose every question is on the page, and breadcrumbs; no rating, review, offer or price in JSON-LD;
 *   - each article: 1,000 to 1,800 words; the short answer first and "How Relynked does it" after the guide; the plans
 *     exactly as /pricing has them and the call to apply at https://relynked.com/beta; sources linked outside the site;
 *     where Meta's charges come up, the approved sentence and the link to Meta's pricing page;
 *   - visible and honest: no hidden text in the main content or footer, no collapsed <details>, nothing written to AI
 *     models; no em or en dash anywhere in the file; no Meta rate figures (no dollar, euro, cent or kobo amounts, no
 *     naira amount per message, no free allowance figure); never "free forever", "cheapest", a guarantee, "the Remy app",
 *     a Meta partner claim, a review or testimonial, "draft"; none of the switched off features claimed; nothing about
 *     delivery in what Relynked does;
 *   - around the site: the Learn menu and the footer link /blog; _routes.json keeps /blog with the site; the shop pages
 *     never take "blog" or "articles"; robots.txt does not block them; llms.txt lists every article.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { jsonLdBlocks, readVocab, validateJsonLd } from "./check-jsonld.mjs";
import { DASH, TO_MODELS, hiddenText, region } from "./page-rules.mjs";
import { ARTICLES, META, META_PRICING } from "./blog-content.mjs";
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
const unent = (s) => String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const textOf = (html) => unent(html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<\/?(a|strong|em|b|i|span)\b[^>]*>/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

const args = process.argv.slice(2);
const vi = args.indexOf("--vocab");
let vocab = null;
try {
  vocab = await readVocab(vi >= 0 ? args[vi + 1] : null);
} catch (e) {
  console.log(`  note  schema.org vocabulary not available (${e.message}): JSON-LD parsed and its types checked here only`);
}

// ---------------------------------------------------------------- the words
/** Meta's rates are never stated (founder, 2 Dec 2026): no money in another currency, no per message naira, no allowance figure. */
const META_RATE = /\$\s?\d|€\s?\d|\bUSD\b|\bEUR\b|\d\s?(cents?|kobo)\b|(₦|\bNGN ?)\s?\d[\d,.]*\s*(per|a|each|for each)\s+(message|conversation|chat)\b|\d[\d,]*\s+(free\s+)?(delivered\s+)?service (messages|conversations)/i;
const NOT_SAID = [
  [/free forever|forever free|cheapest|cheaper than (any|every|all)|guarantee/i, "an unfair or absolute claim"],
  [/the remy app|remy app\b|standalone remy/i, "\"the Remy app\""],
  [/meta business partner|partner of meta|official partner/i, "a Meta partner claim"],
  [/\bpdf\b|invoice|follow[- ]?ups?\b|messenger replies|two whatsapp numbers|advert/i, "a switched off or unconfirmed feature"],
  [/\b(customer|user|client|google|star|our) reviews?\b|\breviews? (from|by) (our|happy)|testimonial|\brated\b|stars? out of|our customers say|\d+ (businesses|customers) (use|trust)/i, "a review, testimonial or count"],
  [/\bdraft\b|legal review/i, "\"draft\" or \"legal review\""],
];
function houseRules(rel, text) {
  ok(!DASH.test(text), `${rel}: no em or en dash`);
  ok(!TO_MODELS.test(text), `${rel}: nothing written to AI models`, (text.match(TO_MODELS) || [])[0]);
  const rate = text.match(META_RATE);
  ok(!rate, `${rel}: no Meta rate figure`, rate && rate[0]);
  for (const [re, what] of NOT_SAID) {
    const m = text.match(re);
    ok(!m, `${rel}: no ${what}`, m && m[0]);
  }
}
// The check's own check: the rate pattern catches rates and passes the plan prices and examples.
{
  const bad = ["$0.0125 per message", "₦10 per message", "NGN 60 a message", "1,000 free service messages", "0.8 cents", "€49"];
  const good = ["Lite is ₦10,000 a month for 200 conversations", "₦250,000 for a configured menu", "2 plates of jollof rice: ₦9,000"];
  ok(bad.every((t) => META_RATE.test(t)) && !good.some((t) => META_RATE.test(t)), "the Meta rate check catches rates and passes plan prices", [...bad.filter((t) => !META_RATE.test(t)), ...good.filter((t) => META_RATE.test(t))].join(" | "));
}

// ---------------------------------------------------------------- the pages
const sitemap = read("sitemap.xml");
const files = existsSync(join(root, "blog")) ? readdirSync(join(root, "blog")).filter((f) => f.endsWith(".html")).sort() : [];
ok(ARTICLES.length === 6 && files.length === ARTICLES.length && ARTICLES.every((a) => files.includes(`${a.slug}.html`)), "6 articles, one page each and no page left over", files.join(", "));
const pages = [["blog.html", `${SITE}/blog`, "index", null], ...ARTICLES.map((a) => [`blog/${a.slug}.html`, `${SITE}/blog/${a.slug}`, "article", a])];

const nodesOf = (blocks) => blocks.flatMap((b) => { const d = JSON.parse(b); return d["@graph"] ?? [d]; });
const PLANS = [
  "Free costs ₦0 and gives you 20 customer conversations a month answered by Remy, plus a free shop website",
  "Lite is ₦10,000 a month for 200 conversations", "Basic is ₦20,000 a month for 500", "For Standard and above, talk to us",
];

for (const [rel, url, kind, a] of pages) {
  if (!existsSync(join(root, rel))) { ok(false, `${rel} exists`); continue; }
  const html = read(rel);
  const title = unent(/<title>([^<]+)<\/title>/.exec(html)?.[1] ?? "");
  const desc = unent(/<meta name="description" content="([^"]+)">/.exec(html)?.[1] ?? "");
  ok(title.length >= 10 && title.length <= 120, `${rel}: a title`, title);
  ok(desc.length >= 50 && desc.length <= 320, `${rel}: a description`, String(desc.length));
  ok(/<link rel="canonical" href="([^"]+)">/.exec(html)?.[1] === url, `${rel}: canonical is ${url}`);
  ok(html.includes(`<meta property="og:url" content="${url}">`) && /<meta property="og:title" content="[^"]+">/.test(html) && /<meta property="og:description" content="[^"]+">/.test(html) && /<meta property="og:image" content="https:\/\/relynked\.com\/[^"]+">/.test(html) && /<meta name="twitter:card"/.test(html), `${rel}: Open Graph and Twitter tags`);
  ok(html.includes(`<meta property="og:type" content="${kind === "article" ? "article" : "website"}">`), `${rel}: og:type ${kind === "article" ? "article" : "website"}`);
  ok(!/<meta name="robots" content="[^"]*noindex/i.test(html), `${rel}: indexable`);
  ok(sitemap.includes(`<loc>${url}</loc>`), `${rel}: in sitemap.xml`);
  ok(html.includes('href="/beta"'), `${rel}: links the application at /beta`);
  ok((html.match(/<h1[\s>]/g) || []).length === 1, `${rel}: one h1`);

  const blocks = jsonLdBlocks(html);
  let nodes = [];
  try {
    nodes = nodesOf(blocks);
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
  const main = region(html, "<main", "</main>");
  const foot = region(html, "<footer", "</footer>");
  const h1 = unent(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1].replace(/<[^>]+>/g, "") ?? "");

  if (kind === "index") {
    const blog = nodes.find((n) => n["@type"] === "Blog");
    ok(!!blog && blog.blogPost?.length === ARTICLES.length && ARTICLES.every((x) => blog.blogPost.some((p) => p.url === `${SITE}/blog/${x.slug}` && p.headline === x.title)), `${rel}: Blog JSON-LD lists every article`);
    for (const x of ARTICLES) ok(main.includes(`href="/blog/${x.slug}"`), `${rel}: links /blog/${x.slug}`);
  }
  if (kind === "article") {
    const post = nodes.find((n) => n["@type"] === "BlogPosting");
    ok(!!post && post.headline === h1 && h1 === a.title, `${rel}: BlogPosting, its headline the h1`, `${post?.headline} / ${h1}`);
    ok(!!post && /^\d{4}-\d{2}-\d{2}$/.test(post.datePublished || "") && post.mainEntityOfPage === url && post.image?.startsWith(`${SITE}/`), `${rel}: BlogPosting has a publish date, its page and a picture on this site`);
    ok(post?.headline?.length <= 110, `${rel}: headline at most 110 characters`, String(post?.headline?.length));
    const org = nodes.find((n) => n["@type"] === "Organization") || {};
    ok(org.legalName === "Relynked Ltd" && org.identifier?.value === "9837720" && post?.author?.["@id"] === org["@id"] && post?.publisher?.["@id"] === org["@id"], `${rel}: written and published by Relynked Ltd, RC 9837720`);
    const faq = nodes.find((n) => n["@type"] === "FAQPage");
    ok(!!faq && faq.mainEntity?.length >= 2 && faq.mainEntity.every((q) => q.acceptedAnswer?.text && textOf(main).includes(q.name) && textOf(main).includes(q.acceptedAnswer.text)), `${rel}: FAQPage, every question and answer on the page`);
    ok(nodes.some((n) => n["@type"] === "BreadcrumbList"), `${rel}: breadcrumbs`);

    const article = region(main, '<div class="legal">', '<h3 id="more">');
    const n = (textOf(article).replace(/^Published .*? · Relynked /, "").match(/[\p{L}\p{N}₦][\p{L}\p{N}₦,.'%]*/gu) || []).length;
    ok(n >= 1000 && n <= 1950, `${rel}: about 1,000 to 1,800 words (${n} on the page with headings and sources)`);
    const ia = main.indexOf('id="answer"');
    const ir = main.indexOf('id="relynked"');
    const firstGuide = main.indexOf(`id="${a.sections[0].id}"`);
    ok(ia > 0 && ia < firstGuide && firstGuide < ir, `${rel}: the short answer first, then the guide, then how Relynked does it`);
    const rel2 = textOf(region(main, 'id="relynked"', '<h3 id="more">'));
    ok(PLANS.every((p) => rel2.includes(p)), `${rel}: the plans as on /pricing`, PLANS.filter((p) => !rel2.includes(p)).join(" | "));
    ok(rel2.includes("Relynked is in testing now and places are limited. Businesses we accept use it free while testing lasts.") && region(main, 'id="relynked"', '<h3 id="more">').includes('href="https://relynked.com/beta"') && region(main, 'id="relynked"', '<h3 id="more">').includes('href="/beta"'), `${rel}: ends with the honest testing note and the call to apply at relynked.com/beta`);
    ok(!/deliver/i.test(rel2), `${rel}: nothing about delivery in what Relynked does`, (rel2.match(/.{0,40}deliver.{0,40}/i) || [])[0]);
    ok(!/voice notes?/i.test(rel2) || /does not understand voice notes yet/i.test(rel2), `${rel}: voice notes only as "not yet"`);
    const src = region(main, 'id="sources"', 'id="relynked"');
    const outside = [...src.matchAll(/<a href="(https:\/\/[^"]+)" rel="noopener">/g)].map((m) => m[1]).filter((h) => !h.startsWith(SITE));
    ok(outside.length >= 1, `${rel}: sources linked (${outside.length})`);
    const bodyLinks = [...region(main, 'id="answer"', 'id="sources"').matchAll(/<a href="(https:\/\/[^"]+)"/g)].map((m) => m[1]);
    ok(bodyLinks.every((h) => outside.includes(h) || h.startsWith(SITE)), `${rel}: every outside link in the guide is listed in its sources`, bodyLinks.filter((h) => !outside.includes(h)).join(", "));
    const t = textOf(main);
    if (/Meta charges|Meta's charges|Meta bills/i.test(t.replace(/Meta's charges for WhatsApp messages are not part of your plan/g, ""))) {
      const metaPlain = META.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
      ok(t.includes(metaPlain) && main.includes(`href="${META_PRICING}"`), `${rel}: Meta's charges in the approved words, with the link to Meta's pricing`);
    }
    const nivarix = /₦(250,000|650,000|1,700,000|3,200,000)/.test(t);
    if (nivarix) ok(main.includes('href="https://nivarix.com/insights/whatsapp-chatbot-cost-nigeria"') && /not verified market averages/.test(t), `${rel}: Nivarix's figures named, linked and called illustrations`);
  }

  const hid = hiddenText(main + foot);
  ok(!hid.length, `${rel}: no hidden text in the main content or footer`, hid.map(([w, x]) => `${w}: ${x}`).slice(0, 3).join("; "));
  const skips = hiddenText(html).filter(([w]) => /left|skip/.test(w));
  ok(!skips.length && (html.match(/class="skip"/g) || []).length === 1, `${rel}: the only off screen text is the skip link`);
  const legalBtns = [...region(html, '<div class="legal">', "</section>").matchAll(/<a class="btn[^"]*"([^>]*)>/g)];
  ok(legalBtns.every((m) => /style="color:var\(--on-forest\)"/.test(m[1])), `${rel}: buttons in the article show their label`);
  houseRules(rel, textOf(main) + "\n" + ldText + `\n${title}\n${desc}`);
  ok(!DASH.test(html), `${rel}: no em or en dash in the whole file`);
}

// ---------------------------------------------------------------- around the site
for (const rel of ["index.html", "faq.html", "pricing.html", "relynked.html", "industries/spa.html", "privacy.html", "questions.html", "for-ai-assistants.html", "blog.html"]) {
  const html = read(rel);
  const learn = (html.match(/<summary>Learn<\/summary>[\s\S]*?<\/details>/) || [""])[0];
  ok(learn.includes('href="/blog"') && region(html, "<footer", "</footer>").includes('href="/blog"'), `${rel}: the Learn menu and the footer link /blog`);
}
const robots = read("robots.txt");
const blocked = [...robots.matchAll(/^Disallow:\s*(\S*)/gm)].map((m) => m[1]).filter(Boolean);
ok(!blocked.some((b) => "/blog".startsWith(b) || "/blog/x".startsWith(b)), "robots.txt does not block the blog", blocked.join(" "));
ok(["blog", "articles"].every((n) => !isHandle(n)), "the shop pages never take \"blog\" or \"articles\"");
const routes = JSON.parse(read("_routes.json")).exclude;
ok(["/blog", "/blog/*"].every((r) => routes.includes(r)), "_routes.json keeps /blog and /blog/* with the site");
const llms = read("llms.txt");
ok(llms.includes(`${SITE}/blog)`) && ARTICLES.every((x) => llms.includes(`(${SITE}/blog/${x.slug})`)), "llms.txt lists the blog and every article");
ok(ARTICLES.every((x) => read("llms-full.txt").includes(`${SITE}/blog/${x.slug}`)), "llms-full.txt lists every article");
ok(new Set(ARTICLES.map((x) => x.slug)).size === ARTICLES.length && ARTICLES.every((x) => x.phrases?.length >= 2), "each article has its own address and its target search phrases written down");

console.log(`\nblog-check: ${passed} passed, ${failed} failed${vocab ? "" : " (no schema.org vocabulary: JSON-LD only parsed)"}`);
process.exit(failed ? 1 : 0);
