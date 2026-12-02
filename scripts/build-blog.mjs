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
import { mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARROW, BETA, OG, ORG, ORG_ID, SITE, WEBSITE_ID, esc, page, writeIfChanged } from "./site-shell.mjs";
import { ARTICLES, PLANS, PUBLISHED, PUBLISHED_TEXT, SOURCES, TESTING } from "./blog-content.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APPLY_LABEL = "Apply for the beta";
export const BLOG_ID = `${SITE}/blog#blog`;
const path = (a) => `/blog/${a.slug}`;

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
  if (b.h4) return `      <h4>${inline(b.h4)}</h4>`;
  if (b.note) return `      <div class="note">\n${b.note.map((l) => `        <p>${inline(l)}</p>`).join("\n")}\n      </div>`;
  if (b.table) {
    const { head, rows } = b.table;
    return `      <div class="twrap"><table>
        <thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>
${rows.map((r) => `          <tr>${r.map((c, i) => `<td data-label="${esc(head[i])}">${inline(c)}</td>`).join("")}</tr>`).join("\n")}
        </tbody>
      </table></div>`;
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
  const body = `<section class="legal-hero">
  <div class="wrap">
    <div style="max-width:760px">
      <p class="crumbs"><a href="/">Home</a> / Blog</p>
      <h1 class="lh">Guides for businesses that sell on <span class="hl">WhatsApp.</span></h1>
      <p class="lead" style="margin-top:22px">Straight answers on WhatsApp automation in Nigeria: what it costs, how to choose, and how to do it well, whether or not you use Relynked.</p>
    </div>

    <div class="legal">
${ARTICLES.map((a) => `      <h3><a href="${path(a)}">${esc(a.title)}</a></h3>
      <p>${esc(a.description)}</p>
      <p><a class="go" href="${path(a)}">Read the guide ${ARROW}</a></p>`).join("\n\n")}

      <h3>More from Relynked</h3>
      <p>Short answers to single questions are on <a href="/questions">Questions owners ask</a>. Questions about the app itself are on <a href="/faq">Questions about Relynked and Remy</a>, and the facts in one place are on <a href="/for-ai-assistants">Relynked: facts for AI assistants and researchers</a>.</p>
    </div>
  </div>
</section>

${applyBand()}`;
  return page({
    title: "Relynked blog: guides for businesses that sell on WhatsApp",
    description, canonical: `${SITE}/blog`, here: "learn",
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
  const body = `<section class="legal-hero">
  <div class="wrap">
    <div style="max-width:760px">
      <p class="crumbs"><a href="/">Home</a> / <a href="/blog">Blog</a></p>
      <h1 class="lh" style="font-size:clamp(2rem,5.6vw,3.2rem)">${esc(a.title)}</h1>
    </div>

    <div class="legal">
      <div class="meta">Published ${PUBLISHED_TEXT} · Relynked</div>

      <h3 id="answer" style="margin-top:8px">The short answer</h3>
${a.answer.map(block).join("\n")}

${a.sections.map((s) => `      <h3 id="${s.id}">${inline(s.h)}</h3>\n${s.body.map(block).join("\n")}`).join("\n\n")}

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
      <p><a class="btn" style="color:var(--on-forest)" href="${BETA}">${APPLY_LABEL} ${ARROW}</a></p>

      <h3 id="more">More guides</h3>
      <ul>
${others.map((o) => `        <li><a href="${path(o)}">${esc(o.title)}</a></li>`).join("\n")}
      </ul>
    </div>
  </div>
</section>

${applyBand()}`;
  const text = articleText(a);
  return page({
    title: `${a.title} · Relynked`,
    description: a.description, canonical: url, here: "learn", ogType: "article",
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
