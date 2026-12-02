#!/usr/bin/env node
/**
 * LEARN CHECK (founder, 2 Dec 2026): the pages made by scripts/build-learn.mjs, in the pattern of blog-check.mjs.
 *
 *   node scripts/learn-check.mjs
 *
 * Checks, with no network and nothing deployed:
 *   - learn.html and every learn/<slug>.html are what build-learn.mjs writes now (no stale page), and no other page
 *     sits in learn/;
 *   - the index: "Learn Relynked", the search box, the topic groups in the owner's order, every guide linked once;
 *   - each guide: a title, 3 to 5 numbered steps, the loop (its frames exist on disk, its steps exist), the first frame
 *     already in the page for reduced motion and no JavaScript, "Still stuck? Message us on WhatsApp" with the support
 *     line the footer shows, canonical and Open Graph, valid JSON-LD (HowTo whose steps match the page, or Article for
 *     the guides that explain), BreadcrumbList;
 *   - only live features (nothing from NOT_LIVE), no em or en dash, nothing written to AI models, no inline script;
 *   - the Learn menu and the footer link to /learn; sitemap.xml lists every page; llms.txt names /learn; _routes.json
 *     keeps /learn static and functions/_shop.js never takes "learn" as a shop name;
 *   - the tester's /beta/todo is untouched by Learn (its own script and assets).
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { DASH, TO_MODELS } from "./page-rules.mjs";
import { GROUPS, GUIDES, NOT_LIVE, SCENES, SUPPORT } from "./learn-content.mjs";
import { LEARN_CSS, LEARN_JS, guide, index, path, plain } from "./build-learn.mjs";
import { NOT_A_PAGE } from "../functions/_shop.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (rel) => readFileSync(join(root, rel), "utf8");
let fails = 0, passes = 0;
const ok = (cond, what) => { if (cond) passes++; else { fails++; console.log(`FAIL ${what}`); } };
const SITE = "https://relynked.com";
const ldBlocks = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

// ---------------------------------------------------------------- content
ok(GUIDES.length >= 15, `at least 15 guides (${GUIDES.length})`);
ok(new Set(GUIDES.map((g) => g.slug)).size === GUIDES.length, "guide slugs are unique");
ok(GROUPS.map((g) => g.title).join("|") === "Get started|Your catalogue|Your shop page|Customers and orders|Money|Ask Remy|Your team|Settings and help", "the topic groups in the owner's order");
for (const gr of GROUPS) ok(GUIDES.some((g) => g.group === gr.id), `group ${gr.id} has a guide`);
ok(GROUPS.every((gr) => existsSync(join(root, `assets/doodles/${gr.doodle}.svg`))), "every group's doodle exists");
const NOT_LIVE_WORDS = /voice note|follow[- ]?up|excel|csv|\bpdf\b|invoice|instagram|messenger|morning brief|daily brief|order link|second (whatsapp )?number|two (whatsapp )?numbers|delivery partner|rider/i;
ok(NOT_LIVE.length > 0, "the left out features are listed");
for (const g of GUIDES) {
  const all = [g.title, g.summary, ...g.steps, ...(g.scene ? SCENES[g.scene].map((b) => b.in || b.out || b.note || b.receipt) : [])].join("\n");
  ok(g.steps.length >= 3 && g.steps.length <= 5, `${g.slug}: 3 to 5 steps (${g.steps.length})`);
  ok(!DASH.test(all), `${g.slug}: no em or en dash`);
  ok(!NOT_LIVE_WORDS.test(all.replace(/your Instagram bio/gi, "")), `${g.slug}: only live features`);
  ok(GROUPS.some((gr) => gr.id === g.group), `${g.slug}: in a known group`);
  ok(!!g.frames !== !!g.scene, `${g.slug}: a loop, either frames or a scene`);
  if (g.frames) {
    ok(g.frames.length >= 2, `${g.slug}: at least two frames`);
    for (const [src, x, y, step] of g.frames) {
      ok(existsSync(join(root, `assets/${src}.webp`)), `${g.slug}: frame assets/${src}.webp exists`);
      ok(step >= 0 && step < g.steps.length, `${g.slug}: frame ${src} lights a real step`);
      ok((x === null) === (y === null) && (x === null || (x >= 0 && x <= 100 && y >= 0 && y <= 100)), `${g.slug}: frame ${src} tap inside the screen`);
    }
    ok(g.frames.at(-1)[1] === null, `${g.slug}: the loop ends on its result, with no tap`);
  } else {
    const beats = SCENES[g.scene] || [];
    ok(beats.length > 0, `${g.slug}: scene ${g.scene} exists`);
    const steps = beats.filter((b) => b.step !== undefined).map((b) => b.step);
    ok(steps.every((s, i) => s === i), `${g.slug}: the scene lights every step in order (${steps})`);
    ok(steps.length === g.steps.length, `${g.slug}: the scene lights each of the ${g.steps.length} steps`);
    ok(beats.filter((b) => b.in).every((b) => !/^No\b/.test(b.in)), `${g.slug}: Remy never opens with a bare No`);
  }
}

// ---------------------------------------------------------------- pages are up to date
const files = readdirSync(join(root, "learn")).filter((f) => f.endsWith(".html")).sort();
ok(files.join() === GUIDES.map((g) => `${g.slug}.html`).sort().join(), "learn/ holds exactly one page per guide");
ok(read("learn.html") === index(), "learn.html is up to date (run node scripts/build-learn.mjs)");
for (const g of GUIDES) ok(existsSync(join(root, `learn/${g.slug}.html`)) && read(`learn/${g.slug}.html`) === guide(g), `learn/${g.slug}.html is up to date`);
const cssV = LEARN_CSS.split("?")[0], jsV = LEARN_JS.split("?")[0];
ok(existsSync(join(root, cssV.slice(1))) && existsSync(join(root, jsV.slice(1))), "learn.css and learn.js exist");
ok(!DASH.test(read(cssV.slice(1)) + read(jsV.slice(1))), "learn.css and learn.js: no em or en dash");

// ---------------------------------------------------------------- every learn page
const pages = [["/learn", read("learn.html")], ...GUIDES.map((g) => [path(g), read(`learn/${g.slug}.html`), g])];
for (const [p, html, g] of pages) {
  const url = `${SITE}${p}`;
  ok(html.includes(`<link rel="canonical" href="${url}">`), `${p}: canonical`);
  ok(html.includes(`<meta property="og:url" content="${url}">`) && /<meta property="og:title" content="[^"]+">/.test(html) && /<meta property="og:image" content="https:\/\/relynked\.com\/[^"]+">/.test(html), `${p}: Open Graph`);
  ok(!/<meta name="robots" content="[^"]*noindex/.test(html), `${p}: indexable`);
  ok(!DASH.test(html), `${p}: no em or en dash`);
  ok(!TO_MODELS.test(html), `${p}: nothing written to AI models`);
  ok(![...html.matchAll(/<script(?![^>]*type="application\/ld\+json")([^>]*)>([\s\S]*?)<\/script>/g)].some((m) => m[2].trim()), `${p}: no inline script (the CSP allows only the site's own files)`);
  ok(html.includes(`<script src="${LEARN_JS}" defer></script>`) && html.includes(`href="${LEARN_CSS}"`), `${p}: loads learn.css and learn.js`);
  ok(/<details class="dd" data-here>\s*<summary>Learn<\/summary>[\s\S]*?<a href="\/learn">Learn Relynked<\/a>/.test(html), `${p}: the Learn menu, marked current, links to /learn`);
  ok(/<p class="fh">Learn<\/p>\s*<a href="\/learn">Learn Relynked<\/a>/.test(html), `${p}: the footer links to /learn`);
  ok(html.includes("Still stuck? Message us on WhatsApp") && html.includes(`href="${SUPPORT.wa}"`) && html.includes(SUPPORT.shown), `${p}: the WhatsApp help box with the support line`);
  ok(read("index.html").includes(`<a href="tel:+${SUPPORT.wa.replace(/\D/g, "")}">${SUPPORT.shown}</a>`), `${p}: the support line is the one the footer shows`);
  let blocks = [];
  try { blocks = ldBlocks(html); } catch { ok(false, `${p}: JSON-LD parses`); }
  ok(blocks.some((b) => b["@type"] === "BreadcrumbList" && b.itemListElement.at(-1).item === url), `${p}: BreadcrumbList ends at the page`);
  if (!g) {
    ok(/<h1>Learn <span class="hl">Relynked<\/span><\/h1>/.test(html), "/learn: the header is Learn Relynked");
    ok(/<input id="lx-q"[^>]*type="search"/.test(html), "/learn: the search box");
    const order = GROUPS.map((gr) => html.indexOf(`id="${gr.id}-h"`));
    ok(order.every((x, i) => x > 0 && (i === 0 || x > order[i - 1])), "/learn: the groups in order");
    for (const x of GUIDES) ok(html.split(`href="${path(x)}"`).length === 2, `/learn: links ${path(x)} once`);
    const list = blocks.find((b) => b["@type"] === "CollectionPage");
    ok(list && list.mainEntity.itemListElement.length === GUIDES.length, "/learn: CollectionPage lists every guide");
    continue;
  }
  ok(html.includes(`<h1>${g.title.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}</h1>`), `${p}: the title`);
  const lis = [...html.matchAll(/<li id="step-(\d)">([\s\S]*?)<\/li>/g)];
  ok(lis.length === g.steps.length && lis.every((m, i) => +m[1] === i + 1), `${p}: ${g.steps.length} numbered steps`);
  const loop = /<figure class="lx-ph" role="img" aria-label="[^"]+" data-loop="([^"]+)">/.exec(html);
  ok(!!loop, `${p}: the loop`);
  if (loop) {
    const data = JSON.parse(loop[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
    if (g.frames) {
      ok(data.frames.length === g.frames.length && data.frames.every((f) => existsSync(join(root, f[0].slice(1)))), `${p}: the loop's frames exist`);
      ok(html.includes(`<img class="on" src="${data.frames[0][0]}"`), `${p}: the first frame is in the page (still for reduced motion)`);
    } else {
      ok(Array.isArray(data.scene), `${p}: the loop's scene`);
      ok((html.match(/class="lx-bb/g) || []).length === SCENES[g.scene].filter((b) => b.in || b.out || b.receipt).length, `${p}: the finished chat is in the page`);
    }
  }
  const main = blocks.find((b) => b["@id"] === `${url}#guide`);
  if (g.explains) ok(main && main["@type"] === "Article", `${p}: Article JSON-LD (it explains, so HowTo would not be valid)`);
  else {
    ok(main && main["@type"] === "HowTo" && main.name === g.title, `${p}: HowTo JSON-LD`);
    ok(main && main.step.length === g.steps.length && main.step.every((s, i) => s["@type"] === "HowToStep" && s.text === plain(g.steps[i]) && s.url === `${url}#step-${i + 1}`), `${p}: HowTo steps match the page`);
  }
}

// ---------------------------------------------------------------- the rest of the site
const sitemap = read("sitemap.xml");
ok(sitemap.includes(`<loc>${SITE}/learn</loc>`), "sitemap.xml lists /learn");
for (const g of GUIDES) ok(sitemap.includes(`<loc>${SITE}${path(g)}</loc>`), `sitemap.xml lists ${path(g)}`);
ok(read("llms.txt").includes(`(${SITE}/learn)`), "llms.txt names /learn");
const routes = JSON.parse(read("_routes.json")).exclude;
ok(routes.includes("/learn") && routes.includes("/learn/*") && routes.includes("/learn.html"), "_routes.json keeps /learn static");
ok(NOT_A_PAGE.has("learn"), "functions/_shop.js: learn is never a shop page");
ok(read("index.html").includes('<li><a href="/learn">Learn Relynked</a></li>'), "the home page's Learn menu links to /learn");
const todo = read("beta/todo.html");
ok(!/learn/i.test(todo) && todo.includes("/assets/js/beta-todo.js"), "/beta/todo is the tester's own page, untouched");

console.log(`\nlearn check: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
