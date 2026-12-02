#!/usr/bin/env node
/**
 * LEARN RELYNKED (founder, 2 Dec 2026): the tester to-do list's looping animations, turned into a public tutorial and
 * help centre at relynked.com/learn, like help in most apps. No sign in. Testers keep their own /beta/todo unchanged.
 *
 *   node scripts/build-learn.mjs
 *
 * Writes, from scripts/learn-content.mjs (the words, the loops) and scripts/site-shell.mjs (the look):
 *   learn.html           the index: "Learn Relynked", a search box (assets/js/learn.js, in the browser), the topic groups
 *                        in the order an owner needs them; CollectionPage, ItemList and BreadcrumbList JSON-LD
 *   learn/<slug>.html    one guide: the loop (the to-do page's real app screens, or its drawn WhatsApp chat), a short
 *                        title, 3 to 5 numbered steps, "Still stuck? Message us on WhatsApp"; HowTo (or Article, for
 *                        the guides that explain rather than instruct) and BreadcrumbList JSON-LD
 *
 * The loop is drawn in the page as its first frame (a picture, or the finished chat), so it reads without JavaScript
 * and stands still when the phone asks for reduced motion; learn.js plays it only while it is on screen.
 * Then run scripts/build-industries.mjs (sitemap.xml), scripts/build-shop-routes.mjs, and check with
 * scripts/learn-check.mjs.
 */
import { mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARROW, ORG_ID, SITE, WEBSITE_ID, drawing, esc, page, writeIfChanged } from "./site-shell.mjs";
import { GROUPS, GUIDES, SCENES, SUPPORT } from "./learn-content.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
/** Bump after changing assets/css/learn.css or assets/js/learn.js, so phones do not keep the old file. */
export const LEARN_CSS = "/assets/css/learn.css?v=20261202a";
export const LEARN_JS = "/assets/js/learn.js?v=20261202a";
export const path = (g) => `/learn/${g.slug}`;
const TITLE = "Learn Relynked";
const INDEX_DESC = "Short guides to the Relynked app, each with a looping picture of the real screens: sign in, set up your business, add items, share your shop page, orders, payments, Ask Remy, staff and settings.";

/** Plain text of a step (it may hold <b> for a button name). */
export const plain = (s) => s.replace(/<\/?b>/g, "");
/** A step for the page: escaped, with only <b> kept. */
const stepHtml = (s) => esc(s).replace(/&lt;(\/?)b&gt;/g, "<$1b>");
const group = (id) => GROUPS.find((g) => g.id === id) || (() => { throw new Error(`no group ${id}`); })();

const crumbs = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});

// ---------------------------------------------------------------- the loop

/** WhatsApp text: *bold* and new lines, escaped. */
const waText = (t) => esc(t).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
const WA_HEAD = `<div class="lx-wah"><svg class="bk" viewBox="0 0 8 13"><path d="M6.5 1.2L1.6 6.5l4.9 5.3"/></svg><span class="av"><i></i></span><span class="nm"><b>Mama Put Grill</b><small>Business account</small></span></div>`;
const WA_INPUT = `<div class="lx-wai"><svg class="plus" viewBox="0 0 12 12"><path d="M6 1v10M1 6h10"/></svg><span class="fld">Message</span><span class="go"><svg class="mic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg><svg class="snd" viewBox="0 0 24 24"><path d="M12 4l7 7-1.6 1.6-4.3-4.3V20h-2.2V8.3l-4.3 4.3L5 11z"/></svg></span></div>`;
const STATUS = `<div class="lx-sb"><span>9:41</span><span class="ic"><svg viewBox="0 0 17 11" width="11" height="7"><rect x="0" y="7" width="3" height="4" rx=".8"/><rect x="4.6" y="5" width="3" height="6" rx=".8"/><rect x="9.2" y="2.6" width="3" height="8.4" rx=".8"/><rect x="13.8" y="0" width="3" height="11" rx=".8"/></svg><svg viewBox="0 0 25 12" width="16" height="8"><rect x=".5" y=".5" width="21" height="11" rx="3.2" fill="none" stroke="#000" stroke-opacity=".4"/><rect x="2" y="2" width="16" height="8" rx="2"/></svg></span></div><span class="lx-island"></span><span class="lx-hi"></span>`;

function bubble(b) {
  if (b.out) return `<p class="lx-bb out">${waText(b.out)}</p>`;
  if (b.in) return `<p class="lx-bb">${waText(b.in)}</p>`;
  if (b.receipt) return `<p class="lx-bb out lx-rc"><span class="rc"><b>Transfer successful</b><span>${esc(b.receipt)}</span><i></i><i></i></span>I have paid</p>`;
  return "";
}
/** The loop's phone, drawn in its first state: the first screenshot, or the finished chat. */
function loop(g) {
  let inner, data;
  if (g.frames) {
    data = { frames: g.frames.map(([src, x, y, step]) => [`/assets/${src}.webp`, x, y, step]) };
    inner = `<div class="lx-shots"><img class="on" src="/assets/${g.frames[0][0]}.webp" width="300" height="613" alt="" fetchpriority="high" decoding="async"></div>`;
  } else {
    const beats = SCENES[g.scene];
    if (!beats) throw new Error(`${g.slug}: no scene ${g.scene}`);
    data = { scene: beats };
    inner = `<div class="lx-wa">${WA_HEAD}<div class="lx-wab">${beats.map(bubble).join("")}</div>${WA_INPUT}</div>`;
  }
  const label = g.frames ? "A looping picture of these steps in the Relynked app" : "A looping picture of a WhatsApp chat with a business that uses Relynked";
  return `<figure class="lx-ph" role="img" aria-label="${label}" data-loop="${esc(JSON.stringify(data))}"><span class="sbtn a"></span><span class="sbtn v1"></span><span class="sbtn v2"></span><span class="sbtn p"></span><div class="lx-scr"><div class="lx-ui" aria-hidden="true">${STATUS}${inner}</div></div></figure>`;
}

// ---------------------------------------------------------------- shared bits

const WA_ICON = '<svg class="wa-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M9 8.5c.2-.5.5-.5.8-.5h.5c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.6 1 1.4 1.8 2.4 2.4.2.1.4.1.5 0l.6-.7c.2-.2.3-.2.6-.1l1.6.8c.3.1.4.2.4.4 0 .7-.4 1.6-1.4 1.8-.8.2-1.9 0-3.4-.8a9 9 0 0 1-3.3-3.4C8.4 10.6 8.7 9.2 9 8.5z"/></svg>';
function stuck() {
  return `<aside class="lx-stuck" aria-labelledby="stuck-h">
      <div>
        <h2 id="stuck-h">Still stuck? Message us on WhatsApp</h2>
        <p>A real person at Relynked will help. WhatsApp or call <a href="tel:+${SUPPORT.wa.replace(/\D/g, "")}">${esc(SUPPORT.shown)}</a>, or email <a href="mailto:hello@relynked.com">hello@relynked.com</a>.</p>
      </div>
      <a class="btn" href="${SUPPORT.wa}" rel="noopener">${WA_ICON} Message us on WhatsApp</a>
    </aside>`;
}

// ---------------------------------------------------------------- /learn

function card(g) {
  const k = [g.title, g.summary, g.keywords, ...g.steps.map(plain)].join(" ").toLowerCase();
  return `        <li><a class="lx-card" href="${path(g)}" data-k="${esc(k)}"><b>${esc(g.title)}</b><span>${esc(g.summary)}</span><span class="n">${g.steps.length} steps ${ARROW}</span></a></li>`;
}
function index() {
  const body = `<section class="lx-top">
  <div class="wrap">
    <p class="crumbs"><a href="/">Home</a> / Learn</p>
    <h1>Learn <span class="hl">Relynked</span></h1>
    <p class="lead">Short guides to the app, each with a picture of the real screens that plays the steps for you. No sign in needed.</p>
    <form class="lx-search" role="search" action="/learn" hidden>
      <label for="lx-q">Search the guides</label>
      <div class="box"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="lx-q" name="q" type="search" placeholder="Try: bank, price, staff, QR" autocomplete="off" enterkeyhint="search"></div>
      <p class="lx-count" id="lx-count" role="status" aria-live="polite"></p>
    </form>
    <nav class="lx-topics" aria-label="Topics">
${GROUPS.map((gr) => `      <a href="#${gr.id}">${esc(gr.title)}</a>`).join("\n")}
    </nav>
  </div>
</section>

<section class="lx-groups">
  <div class="wrap">
${GROUPS.map((gr) => `    <section class="lx-group" id="${gr.id}" aria-labelledby="${gr.id}-h">
      <div class="lx-gh">${drawing(`assets/doodles/${gr.doodle}.svg`, { cls: "dw", size: 56 })}<div><h2 id="${gr.id}-h">${esc(gr.title)}</h2><p>${esc(gr.blurb)}</p></div></div>
      <ul class="lx-cards">
${GUIDES.filter((g) => g.group === gr.id).map(card).join("\n")}
      </ul>
    </section>`).join("\n")}
    <p class="lx-none" id="lx-none" hidden>No guide matches that yet. Try another word, or message us on WhatsApp and we will help.</p>
    ${stuck()}
  </div>
</section>
<script src="${LEARN_JS}" defer></script>`;
  const url = `${SITE}/learn`;
  return page({
    title: `${TITLE}: help and how-to guides`,
    description: INDEX_DESC, canonical: url, here: "learn", extraCss: [LEARN_CSS],
    jsonld: [
      { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${url}#page`, name: TITLE, url, description: INDEX_DESC, inLanguage: "en-NG",
        isPartOf: { "@id": WEBSITE_ID }, publisher: { "@id": ORG_ID },
        mainEntity: { "@type": "ItemList", itemListElement: GUIDES.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}${path(g)}`, name: g.title })) } },
      crumbs([["Home", `${SITE}/`], ["Learn", url]]),
    ],
    body,
  });
}

// ---------------------------------------------------------------- /learn/<slug>

function guide(g) {
  const gr = group(g.group);
  const url = `${SITE}${path(g)}`;
  const same = GUIDES.filter((o) => o.group === g.group && o !== g);
  const i = GUIDES.indexOf(g);
  const next = GUIDES[i + 1];
  const body = `<section class="lx-guide">
  <div class="wrap">
    <p class="crumbs"><a href="/">Home</a> / <a href="/learn">Learn</a> / <a href="/learn#${gr.id}">${esc(gr.title)}</a></p>
    <h1>${esc(g.title)}</h1>
    <p class="lead">${esc(g.summary)}</p>
    <div class="lx-g">
      <div class="lx-gp">
        ${loop(g)}
        <p class="lx-cap">${g.frames ? "The real Relynked app, with an invented test shop." : "An example chat, with an invented test shop."}</p>
      </div>
      <ol class="lx-steps" id="steps">
${g.steps.map((s, n) => `        <li id="step-${n + 1}">${stepHtml(s)}</li>`).join("\n")}
      </ol>
    </div>
    ${stuck()}
    <nav class="lx-more" aria-label="More guides">
${same.length ? `      <h2>More in ${esc(gr.title)}</h2>
      <ul>
${same.map((o) => `        <li><a href="${path(o)}">${esc(o.title)}</a></li>`).join("\n")}
      </ul>
` : ""}      <p>${next ? `<a class="btn btn-2" href="${path(next)}">Next: ${esc(next.title)} ${ARROW}</a>` : ""}<a class="btn btn-2" href="/learn">All guides</a></p>
    </nav>
  </div>
</section>
<script src="${LEARN_JS}" defer></script>`;
  const steps = g.steps.map(plain);
  const main = g.explains
    ? { "@context": "https://schema.org", "@type": "Article", "@id": `${url}#guide`, headline: g.title, description: g.summary, url, mainEntityOfPage: url, inLanguage: "en-NG",
        author: { "@id": ORG_ID }, publisher: { "@id": ORG_ID }, isPartOf: { "@id": `${SITE}/learn#page` }, articleBody: steps.join(" ") }
    : { "@context": "https://schema.org", "@type": "HowTo", "@id": `${url}#guide`, name: g.title, description: g.summary, url, inLanguage: "en-NG",
        ...(g.frames ? { image: `${SITE}/assets/${g.frames[g.frames.length - 1][0]}.webp` } : {}),
        tool: [{ "@type": "HowToTool", name: "A phone with the Relynked app" }],
        step: steps.map((text, n) => ({ "@type": "HowToStep", position: n + 1, name: `Step ${n + 1}`, text, url: `${url}#step-${n + 1}` })) };
  return page({
    title: `${g.title} · ${TITLE}`,
    description: g.summary, canonical: url, here: "learn", ogType: "article", extraCss: [LEARN_CSS],
    jsonld: [main, crumbs([["Home", `${SITE}/`], ["Learn", `${SITE}/learn`], [g.title, url]])],
    body,
  });
}

// ---------------------------------------------------------------- write

export { index, guide };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = [];
  const emit = (rel, text) => {
    const f = join(ROOT, rel);
    mkdirSync(dirname(f), { recursive: true });
    out.push(`${writeIfChanged(f, text) ? "wrote    " : "unchanged"} ${rel}`);
  };
  emit("learn.html", index());
  for (const g of GUIDES) emit(`learn/${g.slug}.html`, guide(g));
  const keep = new Set(GUIDES.map((g) => `${g.slug}.html`));
  for (const f of readdirSync(join(ROOT, "learn"))) if (f.endsWith(".html") && !keep.has(f)) { unlinkSync(join(ROOT, "learn", f)); out.push(`removed   learn/${f}`); }
  console.log(out.join("\n"));
}
