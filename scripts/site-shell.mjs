/**
 * THE SITE'S SHARED PARTS (white redesign, founder approved 30 Nov 2026).
 *
 * One place for what every marketing page shares: the head, the header with its menus, the footer, the seven
 * needs (R1 to R7, research/website-structure-by-needs-2026-11.md in remy-hq) and the kinds of business in the
 * menu. scripts/build-site.mjs writes the main pages from these, and scripts/build-industries.mjs writes the
 * industry pages from them, so a change here reaches every page on the next run of both.
 *
 * Rules that hold for everything in here:
 *   - Relynked is the app, Remy is the assistant inside it. Never "the Remy app".
 *   - No em or en dash anywhere (writeIfChanged refuses a page that has one).
 *   - Only what is live is claimed. Not claimed (switched off): customer voice notes understood, follow-ups to
 *     quiet customers, Instagram and Messenger replies, PDF receipts and invoices, order links, catalogue import
 *     from Excel, CSV or PDF, two WhatsApp numbers, delivery.
 *   - Nothing from another site: fonts, scripts, styles and pictures are all served from relynked.com.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const SITE = "https://relynked.com";
/** The main button everywhere (founder, 30 Nov 2026): the beta, not the waitlist. */
export const BETA = "/beta";
export const BETA_LABEL = "Join the beta";
/** Where an owner or tester signs in (coordinator, 30 Nov 2026: app.relynked.com is being retired). */
export const SIGN_IN = "https://beta.relynked.com";
/** Bump after changing site.css or site.js, so phones do not keep the old file. */
export const V = "20261202q";
export const OG = "/assets/og/relynked.png";
/**
 * The plans with a fixed monthly price, for structured data. The plan lineup approved by the founder on 2 Dec 2026
 * (remy-hq decisions/structured.md, 2026-12-02 "Plan names" and "Plan design approved"): Free ₦0, Lite ₦10,000,
 * Basic ₦20,000. Standard, Business Pro and Enterprise are "Talk to us" with no price on the site (founder, 2 Dec 2026:
 * "standard and pro cant be available on the beta it will drain us out... it should be talk to us"), so they have no Offer.
 */
export const PLAN_OFFERS = [["Free", 0], ["Lite", 10000], ["Basic", 20000]]
  .map(([name, price]) => ({ "@type": "Offer", name: `Relynked ${name}`, price: String(price), priceCurrency: "NGN", url: "https://relynked.com/pricing" }));

/**
 * The company, for structured data on every page that names it (founder, 2 Dec 2026: Relynked Ltd, registered with the
 * Corporate Affairs Commission, RC 9837720, Benin City). sameAs lists only profiles that really exist and are linked
 * from the site (the footer's Instagram).
 */
export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;
export const ORG = {
  "@context": "https://schema.org", "@type": "Organization", "@id": ORG_ID, name: "Relynked", legalName: "Relynked Ltd",
  url: `${SITE}/`, logo: `${SITE}/assets/img/icon-512.png`, sameAs: ["https://www.instagram.com/relynkedltd/"],
  identifier: { "@type": "PropertyValue", propertyID: "CAC RC number", value: "9837720" },
  address: { "@type": "PostalAddress", streetAddress: "7B Edegbe Street, off Giwa-Amu Street, GRA", addressLocality: "Benin City", addressRegion: "Edo State", addressCountry: "NG" },
  areaServed: { "@type": "Country", name: "Nigeria" },
  telephone: "+2349115671307", email: "hello@relynked.com",
};

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
export const ARROW = '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
export const TICK = '<svg class="tk" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

/**
 * The seven needs, in the customer's words. `old` lists the anchors the old Products page used, so
 * relynked.com/product#remy still lands on the right tile after the redirect to /relynked.
 * `shot` names the screenshot each need page shows (assets/shots/, see the README there).
 */
export const NEEDS = [
  {
    id: "r1", slug: "whatsapp-replies", old: ["remy", "what-it-does"],
    menu: "Reply customers when you are away",
    title: "Reply my WhatsApp customers when I'm busy or away",
    line: "Remy, the assistant inside Relynked, answers every chat from your real prices, day or night, in English or Pidgin, and calls you in when a person is needed.",
    shot: "whatsapp-chat", plan: "On every plan. Free answers 20 customer conversations a month, Lite 200, Basic 500 and Standard 1,200.",
  },
  {
    id: "r2", slug: "free-website", old: [],
    menu: "A free website for your business",
    title: "A free website for my business",
    line: "Your shop page on relynked.com comes with every plan: your items, your prices, Order on WhatsApp, and a QR code for your counter.",
    shot: "shop-page", plan: "Included in every plan, including Free. No extra charge.",
  },
  {
    id: "r3", slug: "orders-and-payments", old: ["payments"],
    menu: "Take orders, no fake alerts",
    title: "Take orders and get paid, no fake alerts",
    line: "Every order is read back for a clear yes, your bank details go out exactly as you saved them, and nothing is marked paid until the money is in your bank.",
    shot: "order-payment", plan: "Remy takes orders on every plan, from Free up. Orders from your shop page come straight to your app.",
  },
  {
    id: "r4", slug: "catalogue-and-stock", old: ["stock"],
    menu: "Your catalogue, prices and stock",
    title: "Manage my catalogue, prices and stock in one place",
    line: "Send a photo of your price list, or just tell Remy \"we're out of fish\". Bulk, reseller and promo prices are worked out for you.",
    shot: "ask-remy", plan: "Ask Remy is on Basic and every plan above it.",
  },
  {
    id: "r5", slug: "money-and-reports", old: [],
    menu: "Know your money",
    title: "Know my money: what sold, who owes me, which advert worked",
    line: "Today's money, best sellers, deposits and balances, a Credit Book, and every link and advert counted in naira.",
    shot: "money", plan: "",
  },
  {
    id: "r6", slug: "bookings-and-jobs", old: [],
    menu: "Bookings and jobs",
    title: "Take bookings and track jobs",
    line: "Remy offers free times and books them, tailors and photographers track each job to Ready, and agents turn posts into listings.",
    shot: "bookings", plan: "",
  },
  {
    id: "r7", slug: "staff-and-branches", old: ["staff", "floor"],
    menu: "Staff and more than one shop",
    title: "Let my staff help, and run more than one shop",
    line: "Everyone signs in as themselves, sales staff never see full customer numbers, and one account runs several businesses.",
    shot: "staff", plan: "Several businesses on one account: up to 2 on Standard, up to 5 on Business Pro.",
  },
];
export const needPath = (n) => `/relynked/${n.slug}`;

/** "Your kind of business" in the menu: industry pages built from the app's own list (build-industries.mjs). */
export const KINDS = [
  ["Restaurants and food", "/industries/restaurant"],
  ["Clothing, shoes and bags", "/industries/clothing-store"],
  ["Hair, beauty and salons", "/industries/hair-salon"],
  ["Phones and gadgets", "/industries/phones-and-gadgets"],
  ["Supermarkets and foodstuff", "/industries/supermarket"],
  ["Real estate", "/industries/real-estate"],
  ["Car dealers", "/industries/car-dealer"],
];

export const LOGO = '<svg class="mk" viewBox="0 0 336 338" aria-hidden="true"><rect width="336" height="338" rx="84" fill="#013F32"/><rect x="54" y="85" width="176" height="65" rx="32.5" fill="#fff"/><rect x="54" y="186" width="227" height="67" rx="33.5" fill="#C6F432"/></svg>';

/** Everything in <head> after the title and description. */
export function head({ title, description, canonical, image = OG, noindex = false, jsonld = [], extraCss = [], ogType = "website" }) {
  const img = `${SITE}${image}`;
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ""}<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Relynked">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Relynked: your business runs from one app">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${img}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/assets/img/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#FFFFFF">
<meta name="facebook-domain-verification" content="74552wk1m4gs2ef8486bti48wu3oaa" />
<link rel="preload" href="/assets/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/fonts/fonts.css?v=20261130b">
<link rel="stylesheet" href="/assets/css/site.css?v=${V}">
${extraCss.map((c) => `<link rel="stylesheet" href="${c}">\n`).join("")}${jsonld.map(ld).join("\n")}${jsonld.length ? "\n" : ""}<script src="/assets/js/site.js?v=${V}" defer></script>`;
}

/** The header: logo, the four menus, Sign in and the main button. `here` marks the current top item. */
export function header(here = "") {
  const cur = (k) => (k === here ? ' aria-current="page"' : "");
  return `<!-- SITE-HEADER:START (scripts/site-shell.mjs) -->
<a class="skip" href="#main">Skip to content</a>
<header class="hd" id="hd">
  <div class="wrap hd-in">
    <a class="logo" href="/" aria-label="Relynked home">${LOGO}<span class="wm">Relynked</span></a>
    <button class="burger" id="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav"><span></span><span></span></button>
    <nav class="nav" id="nav" aria-label="Main">
      <details class="dd"${here === "relynked" ? " data-here" : ""}>
        <summary>Relynked</summary>
        <div class="panel panel-2">
          <div>
            <p class="ph">What you need</p>
            <ul>
${NEEDS.map((n) => `              <li><a href="${needPath(n)}">${esc(n.menu)}</a></li>`).join("\n")}
            </ul>
            <a class="all" href="/relynked">See all of Relynked ${ARROW}</a>
          </div>
          <div>
            <p class="ph">Your kind of business</p>
            <ul>
${KINDS.map(([l, h]) => `              <li><a href="${h}">${esc(l)}</a></li>`).join("\n")}
            </ul>
            <a class="all" href="/relynked#who-its-for">Every kind of business ${ARROW}</a>
          </div>
        </div>
      </details>
      <a class="top" href="/pricing"${cur("pricing")}>Pricing</a>
      <details class="dd"${here === "learn" ? " data-here" : ""}>
        <summary>Learn</summary>
        <div class="panel">
          <ul>
            <li><a href="/learn">Learn Relynked</a></li>
            <li><a href="/how-it-works">How it works</a></li>
            <li><a href="/faq">Questions</a></li>
            <li><a href="/questions">Questions owners ask</a></li>
            <li><a href="/blog">Blog</a></li>
          </ul>
        </div>
      </details>
      <details class="dd"${here === "company" ? " data-here" : ""}>
        <summary>Company</summary>
        <div class="panel">
          <ul>
            <li><a href="/contact">Contact</a></li>
            <li><a href="/careers">Careers</a></li>
            <li><a href="/press">Press</a></li>
          </ul>
        </div>
      </details>
      <div class="nav-end">
        <a class="signin" href="${SIGN_IN}">Sign in</a>
        <a class="btn" href="${BETA}">${BETA_LABEL}</a>
      </div>
    </nav>
  </div>
</header>
<!-- SITE-HEADER:END -->`;
}

export function footer() {
  return `<!-- SITE-FOOTER:START (scripts/site-shell.mjs) -->
<footer class="ft">
  <div class="wrap">
    <div class="ft-grid">
      <div class="ft-brand">
        <a class="logo" href="/" aria-label="Relynked home">${LOGO}<span class="wm">Relynked</span></a>
        <p>The app that runs your business. Remy, the assistant inside it, answers your customers on WhatsApp.</p>
        <p class="ft-c"><a href="tel:+2349115671307">0911 567 1307</a><br><a href="mailto:hello@relynked.com">hello@relynked.com</a><br>7B Edegbe Street, off Giwa-Amu Street, GRA, Benin City, Edo State, Nigeria</p>
        <a class="soc" href="https://www.instagram.com/relynkedltd/" rel="noopener" aria-label="Relynked on Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg></a>
      </div>
      <div>
        <p class="fh">Relynked</p>
${NEEDS.map((n) => `        <a href="${needPath(n)}">${esc(n.menu)}</a>`).join("\n")}
      </div>
      <div>
        <p class="fh">Learn</p>
        <a href="/learn">Learn Relynked</a>
        <a href="/relynked">Relynked overview</a>
        <a href="/pricing">Pricing</a>
        <a href="/how-it-works">How it works</a>
        <a href="/faq">Questions</a>
        <a href="/relynked#who-its-for">Kinds of business</a>
        <a href="/questions">Questions owners ask</a>
        <a href="/blog">Blog</a>
        <a href="/for-ai-assistants">For AI assistants</a>
      </div>
      <div>
        <p class="fh">Company</p>
        <a href="/contact">Contact</a>
        <a href="/careers">Careers</a>
        <a href="/press">Press</a>
        <a href="${BETA}">${BETA_LABEL}</a>
        <a href="${SIGN_IN}">Sign in</a>
      </div>
    </div>
    <div class="ft-b">
      <span>© 2026 Relynked Ltd. Relynked™ is a trademark of Relynked Ltd. RC 9837720</span>
      <span class="ft-l"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/refund-policy">Refund policy</a><a href="/data-deletion">Data deletion</a></span>
    </div>
  </div>
</footer>
<!-- SITE-FOOTER:END -->`;
}

/** A whole page. */
export function page({ title, description, canonical, here = "", body, jsonld = [], noindex = false, image, extraCss = [], mark = "", ogType }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
${mark ? mark + "\n" : ""}${head({ title, description, canonical, image, noindex, jsonld, extraCss, ogType })}
</head>
<body>
${header(here)}

<main id="main">
${body}
</main>

${footer()}
</body>
</html>
`;
}

/** The closing band every marketing page ends on. */
export function ctaBand(h = "Run your business from one app.", p = "Relynked is in a private beta. Join it, set up your shop with Remy, and tell us what works.") {
  return `<section class="cta-band">
  <div class="wrap">
    <h2>${h}</h2>
    <p>${p}</p>
    <div class="acts"><a class="btn btn-lg" href="${BETA}">${BETA_LABEL} ${ARROW}</a><a class="btn btn-2 btn-lg" href="/pricing">See pricing</a></div>
  </div>
</section>`;
}

/**
 * THE PHONE FRAME, one component for the whole site (founder, 30 Nov 2026: Apple style). A modern iPhone shape
 * drawn in CSS: thin even bezel, large rounded corners, a pill at the top for the island, side buttons, and an
 * iOS style status bar (time; signal, wifi, battery). No Apple logo or trademark, and none of Apple's own frame
 * images. The screen is 390 x 844 points, a 6.1 inch iPhone: the status bar takes the top 47, so each screenshot
 * is the 390 x 797 an app really gets under it (assets/shots/*.webp, 600 x 1226). Swap the frame here and in
 * the .phone rules of site.css, nowhere else.
 */
const STATUS_ICONS = '<svg class="sb-i" viewBox="0 0 68 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="4.6" y="5.8" width="3" height="6.2" rx=".8"/><rect x="9.2" y="3.4" width="3" height="8.6" rx=".8"/><rect x="13.8" y="1" width="3" height="11" rx=".8"/><path d="M29.5 3.2a8.4 8.4 0 0 1 11 0l-1.3 1.4a6.5 6.5 0 0 0-8.4 0zM31.7 5.6a5.3 5.3 0 0 1 6.6 0L37 7a3.4 3.4 0 0 0-4 0zM35 11.2l-1.8-2a2.4 2.4 0 0 1 3.6 0z"/><rect x="45.5" y=".8" width="19" height="10.4" rx="3" fill="none" stroke="currentColor" stroke-opacity=".4"/><rect x="47.2" y="2.5" width="13.6" height="7" rx="1.6"/><path d="M66 4.2v3.6a1.9 1.9 0 0 0 0-3.6z" opacity=".45"/></svg>';
/** The status bar takes the colour of the top of each screen, as iOS does; light text on a dark top. */
const SHOT_TOP = {
  "whatsapp-chat": "#F6F6F6", "needs-you": "#F5F5F5", "order-payment": "#F5F5F5", "ask-remy": "#F5F5F5",
  money: "#F5F8F7", bookings: "#F5F8F7", staff: "#F5F8F7", "shop-page": ["#245C39", "#FFFFFF"], "ask-remy-owner": "#F5F5F5",
};
export function phone(shot, alt, { eager = false, cls = "" } = {}) {
  const top = [].concat(SHOT_TOP[shot] ?? "#FFFFFF");
  return `<figure class="phone${cls ? " " + cls : ""}" style="--sb-bg:${top[0]};--sb-ink:${top[1] ?? "#000000"}"><span class="pb pb-a"></span><span class="pb pb-u"></span><span class="pb pb-d"></span><span class="pb pb-p"></span><div class="scr"><div class="sb" aria-hidden="true"><span class="sb-t">10:24</span><span class="isl"></span>${STATUS_ICONS}</div><img src="/assets/shots/${shot}.webp" width="390" height="797" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"><span class="hi" aria-hidden="true"></span></div></figure>`;
}

/**
 * A drawing from assets/doodles or assets/needs, put into the page itself at build time (founder, 30 Nov 2026), so
 * CSS colours it: the line from --doodle-ink and the highlight patch from --doodle-mark, through the file's
 * <g class="ink"> and <g class="mark"> (site.css). An <img> could not be recoloured. Comments, the XML line and the
 * root's own size go; ids are made unique per drawing so two drawings on one page never share one. After replacing
 * a drawing, run build-site.mjs and build-industries.mjs again.
 */
const SITE_ROOT = fileURLToPath(new URL("..", import.meta.url));
const svgCache = new Map();
export function drawing(rel, { cls = "", size = 48, style = "", label = "" } = {}) {
  if (!svgCache.has(rel)) {
    let t = readFileSync(SITE_ROOT + rel, "utf8")
      .replace(/<\?xml[\s\S]*?\?>/g, "").replace(/<!DOCTYPE[\s\S]*?>/gi, "").replace(/<!--[\s\S]*?-->/g, "").trim();
    const key = rel.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
    t = t.replace(/\bid="([^"]+)"/g, `id="${key}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${key}-$1)`).replace(/href="#([^"]+)"/g, `href="#${key}-$1"`);
    if (t.length > 12000) console.warn(`! ${rel} is ${Math.round(t.length / 1024)} KB inlined on every page that shows it; simplify the paths if pages get slow.`);
    svgCache.set(rel, t);
  }
  const root = svgCache.get(rel).match(/^<svg\b[^>]*>/);
  if (!root) throw new Error(`${rel} does not start with <svg>`);
  const keep = root[0].replace(/\s(width|height|class|style|aria-hidden|role|focusable)="[^"]*"/g, "").replace(/>$/, "");
  const a11y = label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true" focusable="false"';
  return `${keep} class="${cls}" width="${size}" height="${size}"${style ? ` style="${style}"` : ""}${a11y}>` + svgCache.get(rel).slice(root[0].length).replace(/\s+/g, " ").trim();
}

/** Writes a file only when it changed, and refuses an em or en dash anywhere in it. */
export function writeIfChanged(file, content) {
  if (/[\u2013\u2014]/.test(content)) throw new Error(`${file} contains an em dash or en dash. House style forbids them.`);
  if (existsSync(file) && readFileSync(file, "utf8") === content) return false;
  writeFileSync(file, content);
  return true;
}

/** Replaces the header and footer between their markers in a page this script did not write (legal pages, contact). */
export function reshell(html, here = "") {
  const h = header(here);
  const f = footer();
  if (!html.includes("<!-- SITE-HEADER:START") || !html.includes("<!-- SITE-FOOTER:START")) throw new Error("page has no SITE-HEADER or SITE-FOOTER markers");
  return html
    .replace(/<!-- SITE-HEADER:START[\s\S]*?<!-- SITE-HEADER:END -->/, () => h)
    .replace(/<!-- SITE-FOOTER:START[\s\S]*?<!-- SITE-FOOTER:END -->/, () => f)
    .replace(/\/assets\/css\/site\.css\?v=[A-Za-z0-9]+/g, `/assets/css/site.css?v=${V}`)
    .replace(/\/assets\/js\/site\.js\?v=[A-Za-z0-9]+/g, `/assets/js/site.js?v=${V}`);
}
