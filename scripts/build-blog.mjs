#!/usr/bin/env node
/**
 * THE BLOG (founder, 2 Dec 2026): guides that bring owners who search Google or ask AI assistants about WhatsApp
 * automation in Nigeria to relynked.com, and send the ones who fit to the beta application.
 *
 *   node scripts/build-blog.mjs
 *
 * Writes, from scripts/blog-content.mjs (the words) and scripts/site-shell.mjs (the look):
 *   blog.html            the index, with Blog JSON-LD
 *   blog/<slug>.html     one page per article: the short answer first, the guide, questions people ask, the sources,
 *                        then how Relynked does it and the application; BlogPosting, FAQPage and BreadcrumbList JSON-LD
 *
 * Then run scripts/build-industries.mjs (sitemap.xml), scripts/build-shop-routes.mjs, scripts/build-headers.mjs, and
 * check with scripts/blog-check.mjs. The rules for the words are at the top of scripts/blog-content.mjs.
 */
import { existsSync, mkdirSync, openSync, readSync, closeSync, readdirSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARROW, BETA, OG, ORG, ORG_ID, SITE, WEBSITE_ID, drawing, esc, page, writeIfChanged } from "./site-shell.mjs";
import { ARTICLES, IMAGES, PLANS, PUBLISHED, PUBLISHED_TEXT, SOURCES, TESTING } from "./blog-content.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APPLY_LABEL = "Apply for the beta";
export const BLOG_ID = `${SITE}/blog#blog`;
const path = (a) => `/blog/${a.slug}`;
/** Bump after changing assets/css/blog.css, so phones do not keep the old file. */
export const BLOG_CSS = "/assets/css/blog.css?v=20261202e";
/** The tables' fade and "Swipe to see more" hint on phones; bump with blog.js. */
export const BLOG_JS = "/assets/js/blog.js?v=20261202e";

// ---------------------------------------------------------------- pictures (layout C)

/** Width and height of a PNG, JPEG or WebP, read from its header (no dependencies). */
function imageSize(file) {
  const fd = openSync(file, "r");
  const b = Buffer.alloc(65536);
  const n = readSync(fd, b, 0, b.length, 0);
  closeSync(fd);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const k = b.toString("ascii", 12, 16);
    if (k === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (k === "VP8L") { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
    if (k === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < n - 9;) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  throw new Error(`${file}: not a PNG, JPEG or WebP whose size can be read`);
}
/** The file for a picture slot in assets/blog, or null while it has not arrived. */
export function slotFile(id) {
  for (const ext of ["webp", "jpg", "jpeg", "png"]) if (existsSync(join(ROOT, "assets/blog", `${id}.${ext}`))) return `/assets/blog/${id}.${ext}`;
  return null;
}
/**
 * A picture slot: the real picture when assets/blog/<id>.* exists (lazy unless it is the first thing on the page, with
 * its own width and height so nothing jumps), else a soft coloured panel with one of the site's doodles.
 */
function pic(id, { cls = "", eager = false } = {}) {
  const slot = IMAGES[id];
  if (!slot) throw new Error(`no picture slot ${id} in blog-content.mjs IMAGES`);
  const file = slotFile(id);
  const c = `pic pic-${slot.bg}${cls ? " " + cls : ""}`;
  if (file) {
    const [w, h] = imageSize(join(ROOT, file));
    return `<figure class="${c} has-img" data-slot="${id}"><img src="${file}" width="${w}" height="${h}" alt="${esc(slot.alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></figure>`;
  }
  return `<div class="${c}" data-slot="${id}">${drawing(`assets/doodles/${slot.doodle}.svg`, { cls: "dw", size: 160 })}</div>`;
}
/** Minutes to read, at 200 words a minute. */
const minutes = (a) => Math.max(1, Math.round(words(articleText(a)) / 200));

/** A WhatsApp example: customer bubbles white on the left, the business's replies green on the right. */
function chat({ lines }) {
  return `      <figure class="chat">
        <div class="bubbles">
${lines.map(([who, t]) => `          <p class="b ${who === "out" ? "out" : "in"}">${t.split("\n").map(inline).join("<br>")}</p>`).join("\n")}
        </div>
        <figcaption>An example chat. The customer is on the left; the business, replying with Relynked, is on the right.</figcaption>
      </figure>`;
}
/** Big naira tiles; the last is Relynked's, in lime. */
function stats(list) {
  return `      <div class="stats">
${list.map(([fig, label], i) => `        <div class="stat${i === list.length - 1 ? " hi" : ""}"><p class="fig">${esc(fig)}</p><p>${esc(label)}</p></div>`).join("\n")}
      </div>`;
}
/** The forest box that ends the article, with the lime button to the application. */
const ctaBox = () => `      <div class="cta-box">
        <div><p class="cta-h">Try Relynked for your business</p><p>Businesses we accept use it free while testing lasts. Places are limited.</p></div>
        <a class="btn btn-lime" href="${BETA}">Apply now ${ARROW}</a>
      </div>`;

// ---------------------------------------------------------------- markup

/** Escapes text; [text](/path or https://...) becomes a link (outside links open safely), **text** becomes bold. */
function inline(s) {
  return esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => `<a href="${h}"${/^https?:/.test(h) && !h.startsWith(SITE) ? ' rel="noopener"' : ""}>${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}
/** Plain text for JSON-LD: links become their text, bold marks go. */
const plain = (s) => s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1").replace(/\*\*/g, "");

function block(b) {
  if (typeof b === "string") return `      <p>${inline(b)}</p>`;
  if (b.ul) return `      <ul>\n${b.ul.map((i) => `        <li>${inline(i)}</li>`).join("\n")}\n      </ul>`;
  if (b.ol) return `      <ol>\n${b.ol.map((i) => `        <li>${inline(i)}</li>`).join("\n")}\n      </ol>`;
  if (b.chat) return chat(b.chat);
  if (b.h4) return `      <h4>${inline(b.h4)}</h4>`;
  if (b.note) return `      <div class="note">\n${b.note.map((l) => `        <p>${inline(l)}</p>`).join("\n")}\n      </div>`;
  if (b.table) {
    const { head, rows } = b.table;
    // Layout C on phones (founder, 2 Dec 2026): still a table, scrolling sideways in its own box (blog.css, blog.js).
    return `      <div class="tbox"><div class="twrap" tabindex="0" role="region" aria-label="${esc(head.join(", "))}: a table that scrolls sideways on small screens"><table>
        <thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>
${rows.map((r) => `          <tr>${r.map((c, i) => `<td data-label="${esc(head[i])}">${inline(c)}</td>`).join("")}</tr>`).join("\n")}
        </tbody>
      </table></div></div>`;
  }
  throw new Error(`unknown block ${JSON.stringify(b).slice(0, 80)}`);
}
/** Every string of an article a reader sees in the article itself (for the word count in the check, and JSON-LD). */
export function articleText(a) {
  const flat = (b) => (typeof b === "string" ? [b] : b.ul || b.ol || b.note || (b.h4 ? [b.h4] : b.table ? [...b.table.head, ...b.table.rows.flat()] : []));
  return [
    ...a.answer,
    ...a.sections.flatMap((s) => [s.h, ...s.body.flatMap(flat)]),
    ...a.faq.flat(),
    ...a.relynked, PLANS, TESTING,
  ].map(plain).join("\n");
}
const words = (t) => (t.match(/[\p{L}\p{N}₦][\p{L}\p{N}₦,.'%]*/gu) || []).length;

const crumbs = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});

/** The closing band, pointing at the application. */
function applyBand() {
  return `<section class="cta-band">
  <div class="wrap">
    <h2>Run your WhatsApp business from one app.</h2>
    <p>Relynked is in testing and places are limited. Tell us about your business: we review every application and reply by email and WhatsApp.</p>
    <div class="acts"><a class="btn btn-lg" href="${BETA}">${APPLY_LABEL} ${ARROW}</a><a class="btn btn-2 btn-lg" href="/relynked">What Relynked does</a></div>
  </div>
</section>`;
}

// ---------------------------------------------------------------- /blog

function index() {
  const description = "Practical guides for Nigerian businesses that sell or take bookings on WhatsApp: automation, chatbot costs, choosing an API provider, AI replies, orders and payments, and bookings.";
  const body = `<section class="blog-top">
  <div class="wrap">
    <p class="crumbs"><a href="/">Home</a> / Blog</p>
    <h1 class="lh">Guides for businesses that sell on <span class="hl">WhatsApp.</span></h1>
    <p class="lead">Straight answers on WhatsApp automation in Nigeria: what it costs, how to choose, and how to do it well, whether or not you use Relynked.</p>
  </div>
</section>

<section class="blog-list">
  <div class="wrap">
${ARTICLES.map((a, i) => `    <a class="brow${i % 2 ? " rev" : ""}" href="${path(a)}">
      ${pic(a.cover, { eager: i === 0 })}
      <div class="brow-t">
        <span class="tag">${esc(a.tag)}</span>
        <h2>${esc(a.title)}</h2>
        <p class="hook">${esc(a.hook)}</p>
        <p class="desc">${esc(a.description)}</p>
        <span class="go">Read the guide, ${minutes(a)} min ${ARROW}</span>
      </div>
    </a>`).join("\n")}

    <div class="legal blog-more">
      <h3>More from Relynked</h3>
      <p>Short answers to single questions are on <a href="/questions">Questions owners ask</a>. Questions about the app itself are on <a href="/faq">Questions about Relynked and Remy</a>, and the facts in one place are on <a href="/for-ai-assistants">Relynked: facts for AI assistants and researchers</a>.</p>
    </div>
  </div>
</section>

${applyBand()}`;
  return page({
    title: "Relynked blog: guides for businesses that sell on WhatsApp",
    description, canonical: `${SITE}/blog`, here: "learn", extraCss: [BLOG_CSS],
    jsonld: [
      { "@context": "https://schema.org", "@type": "Blog", "@id": BLOG_ID, name: "Relynked blog", url: `${SITE}/blog`, description, inLanguage: "en-NG", publisher: { "@id": ORG_ID }, isPartOf: { "@id": WEBSITE_ID },
        blogPost: ARTICLES.map((a) => ({ "@type": "BlogPosting", headline: a.title, url: `${SITE}${path(a)}`, datePublished: PUBLISHED })) },
      crumbs([["Home", `${SITE}/`], ["Blog", `${SITE}/blog`]]),
    ],
    body,
  });
}

// ---------------------------------------------------------------- /blog/<slug>

function article(a) {
  const url = `${SITE}${path(a)}`;
  const others = ARTICLES.filter((o) => o !== a);
  const sources = a.sources.map((k) => SOURCES[k] || (() => { throw new Error(`${a.slug}: no source ${k}`); })());
  const body = `<section class="post-hero">
  <div class="ph-t">
    <p class="crumbs"><a href="/">Home</a> / <a href="/blog">Blog</a></p>
    <span class="tag">${esc(a.tag)}</span>
    <h1>${esc(a.title)}</h1>
    <p class="ph-m">${minutes(a)} min read · Published ${PUBLISHED_TEXT} · Relynked</p>
  </div>
  ${pic(a.cover, { cls: "ph-pic", eager: true })}
</section>

<section class="post">
  <div class="wrap">
    <div class="legal post-col">
      <div class="short">
      <h3 id="answer">The short answer</h3>
${a.answer.map(block).join("\n")}
      </div>
${a.stats ? stats(a.stats) + "\n" : ""}
${a.sections.map((s) => `      <h3 id="${s.id}">${inline(s.h)}</h3>\n${s.body.map(block).join("\n")}${s.pic ? `\n      ${pic(s.pic)}` : ""}`).join("\n\n")}

      <h3 id="questions">Questions people ask</h3>
${a.faq.map(([q, ans]) => `      <h4>${esc(q)}</h4>\n      <p>${inline(ans)}</p>`).join("\n")}

      <h3 id="sources">Sources</h3>
      <p>Checked on ${PUBLISHED_TEXT}. Figures from other companies are theirs, as they publish them.</p>
      <ul>
${sources.map(([name, href]) => `        <li><a href="${href}" rel="noopener">${esc(name)}</a></li>`).join("\n")}
      </ul>

      <h3 id="relynked">How Relynked does it</h3>
${a.relynked.map(block).join("\n")}
${block(PLANS)}
${block(TESTING)}
${ctaBox()}

      <h3 id="more">More guides</h3>
      <ul>
${others.map((o) => `        <li><a href="${path(o)}">${esc(o.title)}</a></li>`).join("\n")}
      </ul>
    </div>
  </div>
</section>

${applyBand()}${a.sections.some((x) => x.body.some((b) => b.table)) ? `\n<script src="${BLOG_JS}" defer></script>` : ""}`;
  const text = articleText(a);
  return page({
    title: `${a.title} · Relynked`,
    description: a.description, canonical: url, here: "learn", ogType: "article", extraCss: [BLOG_CSS],
    jsonld: [
      ORG,
      { "@context": "https://schema.org", "@type": "BlogPosting", "@id": `${url}#article`, headline: a.title, description: a.description, url,
        mainEntityOfPage: url, image: `${SITE}${OG}`, datePublished: PUBLISHED, dateModified: PUBLISHED, inLanguage: "en-NG", wordCount: words(text),
        author: { "@id": ORG_ID }, publisher: { "@id": ORG_ID }, isPartOf: { "@id": BLOG_ID },
        citation: sources.map(([, href]) => href) },
      { "@context": "https://schema.org", "@type": "FAQPage", "@id": `${url}#questions`, url,
        mainEntity: a.faq.map(([q, ans]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plain(ans) } })) },
      crumbs([["Home", `${SITE}/`], ["Blog", `${SITE}/blog`], [a.title, url]]),
    ],
    body,
  });
}

// ---------------------------------------------------------------- write

export { words };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = [];
  const emit = (rel, text) => {
    const f = join(ROOT, rel);
    mkdirSync(dirname(f), { recursive: true });
    out.push(`${writeIfChanged(f, text) ? "wrote    " : "unchanged"} ${rel}`);
  };
  emit("blog.html", index());
  for (const a of ARTICLES) emit(`blog/${a.slug}.html`, article(a));
  // An article taken out of blog-content.mjs leaves no page behind.
  const keep = new Set(ARTICLES.map((a) => `${a.slug}.html`));
  for (const f of readdirSync(join(ROOT, "blog"))) if (f.endsWith(".html") && !keep.has(f)) { unlinkSync(join(ROOT, "blog", f)); out.push(`removed   blog/${f}`); }
  console.log(out.join("\n"));
}
