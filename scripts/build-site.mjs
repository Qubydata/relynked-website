#!/usr/bin/env node
/**
 * Writes the main pages of relynked.com (white redesign, founder approved 30 Nov 2026):
 *
 *   index.html                 home
 *   relynked.html              the Relynked overview: the seven needs and every kind of business
 *   relynked/<need>.html       one page per need, R1 to R7 (site-shell.mjs NEEDS)
 *   pricing.html, how-it-works.html, faq.html, contact.html
 *
 * and puts the shared header and footer on the long-form pages (privacy, terms, refund-policy, data-deletion)
 * between their SITE-HEADER and SITE-FOOTER markers, leaving their text alone.
 *
 *   node scripts/build-site.mjs
 *
 * Then run scripts/build-industries.mjs (industry pages, the kinds of business list on relynked.html, sitemap.xml),
 * scripts/build-shop-routes.mjs and scripts/build-headers.mjs, as the README says.
 *
 * PRICES AND LIMITS. Every figure below was checked on 30 Nov 2026 against the plan rows in the backend
 * (relynked server/api/db/migrations 0069, 0119, 0174, 0571, 0572, 0593, 0594, 0601, 0602, on the live line
 * 3dcb71ea) and the decision log (14, 15 and 23 Nov 2026). Left out on purpose, because the code and the decisions
 * disagree or the figure is provisional: staff seats per plan (Standard 5 in the data, 3 by the founder), Basic
 * seats (open), Business Pro seats and screens (provisional), floor screens per plan (not confirmed live), Lite and
 * Business Pro quarterly and yearly prices (provisional), the free trial (during the beta new accounts become
 * testers), two WhatsApp numbers (switched off).
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ARROW, BETA, BETA_LABEL, NEEDS, PLAN_OFFERS, SITE, TICK, ctaBand, drawing, esc, needPath, page, phone, reshell, writeIfChanged,
} from "./site-shell.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = [];
const emit = (rel, html) => {
  const f = join(ROOT, rel);
  mkdirSync(dirname(f), { recursive: true });
  out.push(`${writeIfChanged(f, html) ? "wrote    " : "unchanged"} ${rel}`);
};
const pts = (items) => `<ul class="points">\n${items.map((i) => `        <li>${TICK}<span>${i}</span></li>`).join("\n")}\n      </ul>`;
const crumbs = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});
const ORG = {
  "@context": "https://schema.org", "@type": "Organization", name: "Relynked", legalName: "Relynked Ltd",
  url: `${SITE}/`, logo: `${SITE}/assets/img/logo.svg`, sameAs: ["https://www.instagram.com/relynkedltd/"],
  address: { "@type": "PostalAddress", streetAddress: "7B Edegbe Street, off Giwa-Amu Street, GRA", addressLocality: "Benin City", addressRegion: "Edo State", addressCountry: "NG" },
  telephone: "+2349115671307", email: "hello@relynked.com",
};

// ---------------------------------------------------------------- the plans (see PRICES AND LIMITS above)
const PLANS = [
  { key: "lite", name: "Lite", price: 3000, desc: "Your website, and orders straight to your app.",
    lines: ["1 business", "Customers who message Relynked's WhatsApp number with your shop code get your store link", "Orders from your page come straight to your app", "No AI on Lite: Remy does not answer here"] },
  { key: "basic", name: "Basic", price: 20000, q: 57000, y: 200000, desc: "Remy answers your customers.",
    lines: ["1 business", "Remy answers your customers on WhatsApp", "Up to 500 customer chats a month", "Ask Remy: 50 big tasks a month", "Your menu, prices, orders and payments in one place", "Unlimited staff"] },
  { key: "standard", name: "Standard", price: 40000, q: 114000, y: 400000, desc: "For a busier business, or two.",
    lines: ["Everything in Basic, plus:", "Up to 2 businesses on one account", "Up to 1,500 customer chats a month, shared", "Ask Remy: 80 big tasks a month, shared", "Priority help"] },
  { key: "business_pro", name: "Business Pro", price: 100000, desc: "For an owner with several businesses.",
    lines: ["Everything in Standard, plus:", "Up to 5 businesses on one account", "Up to 2,500 customer chats a month, shared", "Ask Remy: 150 big tasks a month, shared"] },
];
const naira = (n) => `₦${n.toLocaleString("en-NG")}`;
/**
 * THE PLAN BANNER (founder, 30 Nov 2026): each card opens with the app's own lime plan banner (Remy repo
 * ui/lookRows.tsx LkPlanBanner): the plan's name in bold and its hand drawn crown with the sparkle on the right.
 * The crowns are the app's PlanCrown drawings, exported 1:1 to assets/plans/<the app's plan key>.svg; Lite is the
 * ace card, as in the app. Each crown keeps the app's relative size through its viewBox width (--vbw).
 */
const CROWN_FILE = { lite: "lite", basic: "starter", standard: "standard", business_pro: "business_pro", enterprise: "venue" };
function planBanner(key, name) {
  const rel = `assets/plans/${CROWN_FILE[key]}.svg`;
  const vbw = Number((readFileSync(join(ROOT, rel), "utf8").match(/viewBox="[\d.]+ [\d.]+ ([\d.]+)/) || [])[1] || 196);
  return `<div class="pbn"><b class="pn">${name}</b>${drawing(rel, { cls: "crown dw", size: 64, style: `--vbw:${vbw}` })}</div>`;
}
function planCards() {
  const cards = PLANS.map((p) => `      <div class="plan" data-rise>
        ${planBanner(p.key, p.name)}
        <div class="pp">${naira(p.price)}<small>a month</small></div>
        ${p.q ? `<div class="pq">Or ${naira(p.q)} a quarter, ${naira(p.y)} a year.</div>` : '<div class="pq">Paid monthly.</div>'}
        <p class="pd">${p.desc}</p>
        <ul>
          <li class="first">${TICK}<span>Your website included</span></li>
${p.lines.map((l) => (/^Everything in/.test(l) ? `          <li class="plus"><span>${esc(l)}</span></li>` : `          <li>${TICK}<span>${esc(l)}</span></li>`)).join("\n")}
        </ul>
        <a class="btn btn-2" href="${BETA}">${BETA_LABEL}</a>
      </div>`);
  cards.push(`      <div class="plan" data-rise>
        ${planBanner("enterprise", "Enterprise")}
        <div class="pp">From ${naira(150000)}<small>a venue, a month</small></div>
        <div class="pq">Agreed with you after a call.</div>
        <p class="pd">For bars, restaurants and shops with venues.</p>
        <ul>
          <li class="first">${TICK}<span>Your website included</span></li>
          <li>${TICK}<span>Till, kitchen and bar screens, set up with you</span></li>
          <li>${TICK}<span>Customer chats and big tasks agreed with you</span></li>
        </ul>
        <a class="btn btn-2" href="/contact">Talk to us</a>
      </div>`);
  return `<div class="plans">\n${cards.join("\n")}\n    </div>`;
}
const OFFERS = PLAN_OFFERS;
const APP_LD = (url, description) => ({
  "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Relynked", applicationCategory: "BusinessApplication",
  operatingSystem: "Web", url, description,
  offers: PLAN_OFFERS,
  publisher: { "@type": "Organization", name: "Relynked Ltd", url: `${SITE}/` },
});

// ---------------------------------------------------------------- shared blocks
function needTiles({ withVettar = false, ids = false } = {}) {
  const tiles = NEEDS.map((n, i) => `      <li${ids ? ` id="${n.id}"` : ""} data-rise>${ids ? n.old.map((o) => `<span id="${o}"></span>`).join("") : ""}<a class="tile" href="${needPath(n)}">
        ${drawing(`assets/needs/${n.id}.svg`, { cls: "ic dw" })}
        <h3>${esc(n.title)}</h3>
        <p>${esc(n.line)}</p>
        <span class="go">See how ${ARROW}</span>
      </a></li>`);
  if (withVettar) tiles.push(vettarTile());
  return `<ul class="tiles">\n${tiles.join("\n")}\n    </ul>`;
}

/**
 * Vettar: one tile only until its status is confirmed (founder, 30 Nov 2026). Text only and neutral. When the
 * Vettar brand kit lands (branch vettar-brand-kit, assets/vettar/), drop its logo in as assets/vettar/logo.svg and
 * this tile shows it in place of the word; its colours go in the .tile-vettar rule in site.css.
 */
function vettarTile() {
  const logo = existsSync(join(ROOT, "assets/vettar/logo.svg"))
    ? '<img class="vlogo" src="/assets/vettar/logo.svg" height="32" alt="Vettar">'
    : '<span class="brand">Vettar</span>';
  return `      <li data-rise><a class="tile tile-alt tile-vettar" href="/contact">
        ${logo}
        <h3>Run a construction or professional firm?</h3>
        <p>Vettar, from the team behind Relynked, is for site teams, approvals and project records.</p>
        <span class="go">Talk to us ${ARROW}</span>
      </a></li>`;
}

/**
 * THE NEEDS ON THE HOME PAGE, as a bento (founder, 30 Nov 2026: "too generic" as a 4 by 2 grid). R1 is the big tile with
 * two real chat lines (Remy's wording from layout.ts menuText, voice.ts greeting, honorific.ts ma); R2 is tall with a
 * crop of the real shop page; the rest are small. Big hand drawn icons (assets/needs/rN.svg, inlined, so a new file
 * needs only a rebuild) sit over the top edge of each card. R3 is on a lime tint and Vettar on near black, for rhythm.
 */
function needBento() {
  const n = Object.fromEntries(NEEDS.map((x) => [x.id, x]));
  const icon = (id) => drawing(`assets/needs/${id}.svg`, { cls: "dw bt-ic", size: 84 });
  const tile = (id, extra = "", inner = "") => `      <li class="bt bt-${id}${extra}" data-rise><a href="${needPath(n[id])}">
        ${icon(id)}
        <h3>${esc(n[id].title)}</h3>
        <p>${esc(n[id].line)}</p>${inner}
        <span class="go">See how ${ARROW}</span>
      </a></li>`;
  const chat = `
        <div class="bt-chat" aria-hidden="true">
          <span class="b out">Good afternoon. How much is your asun?</span>
          <span class="b in">Good afternoon ma \u{1F64F}\u{1F3FD} See what we have:<br><b>Grills</b><br>- Asun: \u20A64,000 (plate)</span>
          <span class="b out">2 plates please</span>
          <span class="b in">Just to confirm, you're getting:<br>- 2 plates of Asun: \u20A68,000<br><b>Total: \u20A68,000</b><br><br>Should I place it now?</span>
        </div>`;
  const shop = `
        <div class="bt-shot" aria-hidden="true"><img src="/assets/shots/shop-page.webp" width="390" height="797" alt="" loading="lazy" decoding="async"></div>`;
  const logo = existsSync(join(ROOT, "assets/vettar/logo.svg"))
    ? '<img class="vlogo" src="/assets/vettar/logo.svg" height="32" alt="Vettar">'
    : '<span class="brand">Vettar</span>';
  return `<ul class="bento">
${tile("r1", "", chat)}
${tile("r2", "", shop)}
${tile("r3", " bt-lime")}
${tile("r4")}
${tile("r5")}
${tile("r6")}
${tile("r7")}
      <li class="bt bt-vt bt-dark" data-rise><a href="/contact">
        ${logo}
        <h3>Run a construction or professional firm?</h3>
        <p>Vettar, from the team behind Relynked, is for site teams, approvals and project records.</p>
        <span class="go">Talk to us ${ARROW}</span>
      </a></li>
    </ul>`;
}

const DOODLES = [
  // file, left %, top %, size px, seconds, delay, dx, dy, shown on phones. The phones are fanned, so the drawings sit
  // where no phone is: the band above, the gap between the two tops, the outer edges low down, and the band below.
  ["chat-bubble", 2, 0, 58, 17, 0, 10, -12, true],
  ["naira-note", 80, 0, 66, 21, -4, -12, 10, true],
  ["how-far", 40, 2, 64, 19, -8, 12, 8, true],
  ["receipt-tick", 54, -4, 52, 23, -2, -10, -10, false],
  ["shopping-bag", 2, 91, 54, 18, -6, 8, -8, true],
  ["star-burst", 86, 92, 44, 25, -11, -8, 12, true],
  ["phone", 24, -2, 40, 22, -3, 6, 10, false],
  ["moon-clock", 64, -2, 48, 20, -9, -6, 8, false],
  ["price-tag", 72, 95, 46, 24, -5, -10, -6, false],
  ["heart", 46, 22, 36, 16, -7, 10, -10, false],
  ["motorbike", 56, 96, 60, 26, -12, -12, -6, false],
  ["parcel", -6, 78, 46, 21, -10, 8, 10, false],
  ["curly-arrow", 38, 94, 50, 27, -1, 10, 8, false],
  ["squiggle", 24, 98, 64, 18, -13, -8, -4, false],
];
function doodles() {
  return `<div class="dd-set" aria-hidden="true">
${DOODLES.map(([f, l, t, s, sec, dl, dx, dy, phoneToo]) => `        ${drawing(`assets/doodles/${f}.svg`, { cls: `ddl dw${phoneToo ? "" : " x"}`, size: s, style: `left:${l}%;top:${t}%;--s:${s}px;--t:${sec}s;--dl:${dl}s;--dx:${dx}px;--dy:${dy}px` })}`).join("\n")}
      </div>`;
}

// ---------------------------------------------------------------- home
function home() {
  const description = "Relynked is the app that runs your business in Nigeria. Remy, the assistant inside it, replies your WhatsApp customers from your real prices when you are busy or away. A free website comes with every plan.";
  const body = `<section class="hero">
  <div class="wrap hero-in">
    <div>
      <h1 class="rise">Your business runs from <span class="hl">one app.</span></h1>
      <p class="lead rise d1">Relynked keeps your items, prices, orders, money and staff in one place. Remy, the assistant inside it, replies your WhatsApp customers when you are busy or away.</p>
      <div class="acts rise d2"><a class="btn btn-lg" href="${BETA}">${BETA_LABEL} ${ARROW}</a><a class="btn btn-2 btn-lg" href="/pricing">See pricing</a></div>
      <p class="note rise d3">From ₦3,000 a month, with your website included. No cut of your sales.</p>
    </div>
    <div class="stage rise d2">
      ${doodles()}
      <div class="duo">
        <figure class="duo-a">${phone("whatsapp-chat", "A customer asking Mama Put Grill for asun and suya on WhatsApp, and Remy replying with the prices and reading the order back", { eager: true })}<figcaption>Your customer, on WhatsApp</figcaption></figure>
        <figure class="duo-b">${phone("ask-remy-owner", "The owner telling Ask Remy in the Relynked app that asun is finished and suya is now 3,000, with Remy's two cards", {})}<figcaption>You, in Relynked</figcaption></figure>
      </div>
    </div>
  </div>
</section>

<section class="sec" id="needs">
  <div class="wrap">
    <div class="sec-head bento-head" data-rise>
      <h2>What do you <span class="hl">need?</span></h2>
      ${drawing("assets/doodles/squiggle.svg", { cls: "dw bh-squiggle", size: 120 })}
      <p class="lead">Start with the problem you have today. Each one is something Relynked does now, not a promise.</p>
    </div>
    ${needBento()}
  </div>
</section>

<section class="sec">
  <div class="wrap band">
    <div class="band-shot" data-rise>${phone("needs-you", "The Relynked app's Needs you list, with a chat Remy handed to the owner", { cls: "phone-sm" })}</div>
    <div class="band-text" data-rise>
      <h2>An AI that handles your WhatsApp when you are <span class="hl">not around.</span></h2>
      <p class="lead">Remy replies from your own prices, never a guess, and hands you anything about money or complaints.</p>
      ${pts(["Answers day and night, in English or Pidgin", "Calls you in when a customer wants a person", "Asks before it learns a new answer from you"])}
      <a class="go" href="${needPath(NEEDS[0])}">How Remy replies ${ARROW}</a>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap band flip">
    <div class="band-shot" data-rise>${phone("shop-page", "A test shop's page on relynked.com with its items, a QR code and an Order on WhatsApp button", { cls: "phone-sm" })}</div>
    <div class="band-text" data-rise>
      <h2>A free website with <span class="hl">every plan.</span></h2>
      <p class="lead">Included in your Relynked subscription, from ₦3,000 a month. No extra charge.</p>
      ${pts(["relynked.com/yourname, with your items and prices", "Order on WhatsApp, Directions and a QR code for your counter", "Edit it on the page itself"])}
      <a class="go" href="${needPath(NEEDS[1])}">See the shop page ${ARROW}</a>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap band">
    <div class="band-shot" data-rise>${phone("order-payment", "Remy reading an order back with the total and sending the shop's bank details on WhatsApp", { cls: "phone-sm" })}</div>
    <div class="band-text" data-rise>
      <h2>A screenshot is <span class="hl">not money.</span></h2>
      <p class="lead">Remy sends your bank details exactly as you saved them. The order waits until someone you trust sees the money in your bank.</p>
      ${pts(["Every order read back, and placed only on a clear yes", "One order number for you and your customer", "Payment photos are a claim until you confirm"])}
      <a class="go" href="${needPath(NEEDS[2])}">Orders and payments ${ARROW}</a>
    </div>
  </div>
</section>

<section class="sec-tight">
  <div class="wrap">
    <div class="teaser" data-rise>
      <div>
        <p class="big">From ₦3,000 a month.</p>
        <p class="lead" style="margin-top:14px">Your website is included on every plan, and Relynked takes no cut of your sales. Remy answers your customers from Basic at ₦20,000 a month.</p>
      </div>
      <div class="acts" style="margin-top:0"><a class="btn btn-lg" href="/pricing">See every plan ${ARROW}</a></div>
    </div>
  </div>
</section>

${ctaBand()}`;
  return page({
    title: "Relynked: your business runs from one app",
    description, canonical: `${SITE}/`,
    jsonld: [ORG, { "@context": "https://schema.org", "@type": "WebSite", name: "Relynked", url: `${SITE}/` }, APP_LD(`${SITE}/`, description)],
    body,
  });
}

// ---------------------------------------------------------------- the Relynked overview
/** The kinds of business list is written by build-industries.mjs between these markers; a rebuild here keeps it. */
function whoBlock() {
  const f = join(ROOT, "relynked.html");
  const m = existsSync(f) && readFileSync(f, "utf8").match(/<!-- WHO-ITS-FOR:START -->[\s\S]*?<!-- WHO-ITS-FOR:END -->/);
  return m ? m[0] : "<!-- WHO-ITS-FOR:START -->\n<!-- WHO-ITS-FOR:END -->";
}
function overview() {
  const description = "Relynked runs your business from one app: Remy replies your WhatsApp customers, a free website comes with every plan, orders wait for real money, and your catalogue, money, bookings and staff live in one place.";
  const body = `<section class="hero">
  <div class="wrap hero-in">
    <div>
      <h1 class="rise">Relynked runs your shop. Remy answers your <span class="hl">customers.</span></h1>
      <p class="lead rise d1">One app for what you sell, your orders, your money and your staff. Remy is the assistant inside it: it replies your customers on WhatsApp and helps you run the shop by chat.</p>
      <div class="acts rise d2"><a class="btn btn-lg" href="${BETA}">${BETA_LABEL} ${ARROW}</a><a class="btn btn-2 btn-lg" href="/how-it-works">How it works</a></div>
    </div>
    <div class="stage rise d2" style="min-height:0">
      ${phone("whatsapp-chat", "Remy replying a customer on WhatsApp for a shop", { eager: true })}
    </div>
  </div>
</section>

<section class="sec" id="what-you-need">
  <div class="wrap">
    <div class="sec-head" data-rise>
      <h2>Seven things it does for you, <span class="hl">today.</span></h2>
      <p class="lead">Each one is live in the app now. Pick the one you need most.</p>
    </div>
    ${needTiles({ ids: true })}
  </div>
</section>

${whoBlock()}

${ctaBand()}`;
  return page({
    title: "Relynked: what it does for your business",
    description, canonical: `${SITE}/relynked`, here: "relynked",
    jsonld: [APP_LD(`${SITE}/relynked`, description), crumbs([["Home", `${SITE}/`], ["Relynked", `${SITE}/relynked`]])],
    body,
  });
}

// ---------------------------------------------------------------- the seven need pages
const NEED_BODY = {
  r1: {
    h: "Reply my WhatsApp customers when I'm busy or <span class=\"hl\">away.</span>",
    lead: "An AI that handles your WhatsApp when you are not around. Remy replies from your own prices, never a guess, and hands you anything about money or complaints.",
    points: [
      "Answers from your own catalogue: prices, what is in stock, and your opening hours. A price that did not come from your catalogue is never sent.",
      "English or Pidgin, following how your customer writes.",
      "Ma by default, sir when a customer says so, and it remembers.",
      "A customer sends a photo, Remy finds the item in your photos.",
      "Sizes and colours: \"show me the black one\" works.",
      "Complaints, money already sent and anyone who asks for a person go straight to you, in Needs you.",
      "After you answer something Remy could not, it asks if it should remember the answer. Nothing changes without your yes.",
      "Knows which WhatsApp advert the customer tapped.",
      "Your own WhatsApp number, connected the official way through Meta. You can keep using the WhatsApp Business app on your phone.",
    ],
  },
  r2: {
    h: "A free website for <span class=\"hl\">your business.</span>",
    lead: "A free website with every plan: your shop page at relynked.com/yourname. Included in your Relynked subscription, from ₦3,000 a month. No extra charge.",
    points: [
      "Your items and prices, sorted the way you sell them, with search.",
      "An Order on WhatsApp button that brings the customer's choice into your chat.",
      "Directions, Share, and a QR code for your counter or flyer.",
      "Your banner and brand colour, edited on the page itself.",
      "A link for your TikTok bio, counted so you see who came from TikTok.",
      "You choose whether Google and AI assistants may read your page.",
      "No business WhatsApp number yet? Customers reach you on Relynked's number with your shop code.",
    ],
  },
  r3: {
    h: "Take orders and get paid, no <span class=\"hl\">fake alerts.</span>",
    lead: "A screenshot is not money. Remy reads every order back, sends your bank details exactly as you saved them, and nothing is marked paid until the money is in your bank.",
    points: [
      "Every order is read back as a list with the total. Only a clear yes places it, and never twice.",
      "Each order gets a number, the same one for you and your customer.",
      "Your bank details are written by Relynked, never typed by the AI. Keep up to 3 accounts, and a change needs your PIN.",
      "A payment photo is a claim. The order waits until someone you trust confirms the money is in your bank.",
      "Customers can change or cancel before they pay, and after paying with your approval.",
      "The day and time the customer wants it stays on the order.",
      "Walk-in sales on your phone, with the phone till.",
    ],
  },
  r4: {
    h: "Your catalogue, prices and stock in <span class=\"hl\">one place.</span>",
    lead: "Tell Remy what changed, the way you would tell a staff member. Ask Remy shows a card for each change, and nothing changes until you confirm.",
    points: [
      "\"Asun is now 4,000.\" \"We're out of fish.\" One card each, then Confirm.",
      "Talk instead of typing: Ask Remy has a mic.",
      "Send a photo of your price list and get one card per item.",
      "Share photos from your gallery and Remy puts each one on the right item.",
      "Sizes, colours and other options on each item.",
      "Reseller prices, bulk discounts and promo codes. Relynked works out which price applies, never the AI.",
      "Pre-orders with a ready date.",
      "Ask Remy big tasks each month: 50 on Basic, 80 on Standard, 150 on Business Pro. Everyday questions are not counted.",
    ],
  },
  r5: {
    h: "Know your money: what sold, who owes you, which <span class=\"hl\">advert worked.</span>",
    lead: "Today's money and best sellers on your Home screen, every deposit and balance, and every link and advert counted in naira.",
    points: [
      "Today's money and what sold, on Home and in reports.",
      "Deposits noted, so the balance you ask for later is exact.",
      "Payment plans: an order or booking paid in parts.",
      "A Credit Book of who owes you and how much.",
      "Name a place, like your Instagram bio, a flyer or a promoter, and get a link. See the chats, orders and naira each one brought.",
      "TikTok bio and video links, counted the same way.",
      "WhatsApp adverts counted too: chats, orders and naira per advert.",
    ],
  },
  r6: {
    h: "Take bookings and <span class=\"hl\">track jobs.</span>",
    lead: "For businesses that sell time or make things to order. Remy offers free times and books them, and each job is tracked until it is ready.",
    points: [
      "Remy offers your free times and books the customer in, with a deposit if you ask for one.",
      "Jobs for tailors, photographers and other made to order work: stages, measurements, price and deposit.",
      "Tap Ready and the customer gets a message that it is ready.",
      "Quotes and extra costs on a job.",
      "Real estate and car dealers: paste a post or tour video into Ask Remy and it becomes listings. Customers asking for an area get the listings that fit.",
    ],
  },
  r7: {
    h: "Let your staff help, and run more than <span class=\"hl\">one shop.</span>",
    lead: "Everyone signs in as themselves and sees what their job needs. One account can run several businesses.",
    points: [
      "Unlimited staff, each with their own sign in.",
      "Sales staff see customer numbers hidden except the last two digits.",
      "Staff can use Remy too, within limits: no price changes and no adding staff.",
      "Your team answers customers in the app, not from personal WhatsApp.",
      "Sign in with a code on WhatsApp, a 6 digit PIN and the devices you trust.",
      "Several businesses on one account: up to 2 on Standard, up to 5 on Business Pro, with customer chats shared across them.",
    ],
  },
};
const SHOT_ALT = {
  "whatsapp-chat": "Remy replying a customer on WhatsApp for a shop",
  "shop-page": "A test shop's page on relynked.com with its items, a QR code and an Order on WhatsApp button",
  "order-payment": "Remy reading an order back with the total and sending the shop's bank details on WhatsApp",
  "ask-remy": "Ask Remy in the Relynked app showing a price change card with Confirm",
  "money": "The Relynked app's Home screen with today's money and where customers came from",
  "bookings": "A shop's bookings and jobs in the Relynked app",
  "staff": "Staff and their roles in the Relynked app",
};
function needPage(n) {
  const b = NEED_BODY[n.id];
  const others = NEEDS.filter((o) => o !== n);
  const description = `${n.title}. ${n.line}`.slice(0, 300);
  const body = `<section class="page-hero">
  <div class="wrap band">
    <div class="band-text">
      <p class="crumbs"><a href="/relynked">Relynked</a> / What you need</p>
      <h1 class="rise" style="font-size:clamp(2.1rem,6.6vw,3.8rem)">${b.h}</h1>
      <p class="lead rise d1">${b.lead}</p>
      <div class="acts rise d2"><a class="btn btn-lg" href="${BETA}">${BETA_LABEL} ${ARROW}</a><a class="btn btn-2 btn-lg" href="/pricing">See pricing</a></div>
    </div>
    <div class="band-shot rise d2">${phone(n.shot, SHOT_ALT[n.shot], { eager: true, cls: "phone-sm" })}</div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head" data-rise><h2>What you get</h2>${n.plan ? `<p class="lead">${esc(n.plan)}</p>` : ""}</div>
    <div data-rise style="max-width:820px">${pts(b.points)}</div>
  </div>
</section>

<section class="sec sec-soft">
  <div class="wrap">
    <div class="sec-head" data-rise><h2>Also in Relynked</h2></div>
    <ul class="tiles">
${others.map((o) => `      <li data-rise><a class="tile" href="${needPath(o)}">${drawing(`assets/needs/${o.id}.svg`, { cls: "ic dw" })}<h3>${esc(o.title)}</h3><span class="go">See how ${ARROW}</span></a></li>`).join("\n")}
    </ul>
  </div>
</section>

${ctaBand()}`;
  return page({
    title: `${n.title} · Relynked`,
    description, canonical: `${SITE}${needPath(n)}`, here: "relynked",
    jsonld: [crumbs([["Home", `${SITE}/`], ["Relynked", `${SITE}/relynked`], [n.title, `${SITE}${needPath(n)}`]])],
    body,
  });
}

// ---------------------------------------------------------------- pricing
const PRICING_QA = [
  ["Is my website really included?", "Yes. Your shop page at relynked.com/yourname is part of every plan, from Lite at ₦3,000 a month. There is no extra charge for it."],
  ["What does Lite not include?", "Lite has no AI. Remy does not answer your customers and there is no Ask Remy. Customers who message Relynked's WhatsApp number with your shop code get your store link, and the orders they place on your page come straight to your app."],
  ["What is a customer chat?", "One customer's conversation with your business on WhatsApp. If they go quiet for 8 hours and then write again, that is a new chat. Your chats start again every month, even if you pay quarterly or yearly. When a month's chats run out, new chats come to you instead of Remy, and a chat Remy is already in carries on."],
  ["What is a big task?", "Heavier work in Ask Remy, like reading a photo of your price list or setting up your business. Everyday questions are not counted, and past the limit Remy keeps answering them."],
  ["How many staff can I add?", "As many as you like, on Basic and every plan above it."],
  ["Do you take a percentage of my sales?", "No. Relynked charges one flat price. We take no percentage of your sales and no fee per transaction. Your customers pay you straight into your own bank account, and Relynked never holds that money."],
  ["Are WhatsApp message charges included?", "No. Meta, the company behind WhatsApp, charges for some messages. That charge is not part of your plan."],
  ["How do I pay for my plan?", "From the Plan screen in the app, through Paystack, by card, bank transfer or USSD. When the payment lands, your plan is paid. If a payment goes through twice or is the wrong amount, it goes back to where it came from."],
  ["What happens if I pay late?", "We remind you 3 days before your renewal date. After it, you get 7 days with everything working, then 7 more days with warnings. On day 15 Remy pauses on WhatsApp until you pay. Nothing is deleted."],
  ["Can prices change?", "We give at least 30 days' notice before a new price applies to your account."],
];
const qa = (items) => `<div class="qa">\n${items.map(([q, a]) => `      <details><summary>${esc(q)}</summary><div class="ans"><p>${esc(a)}</p></div></details>`).join("\n")}\n    </div>`;
const faqLd = (items) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});
function pricing() {
  const description = "Relynked plans from ₦3,000 a month, with your website included on every plan. Remy answers your WhatsApp customers from Basic at ₦20,000. No cut of your sales.";
  const body = `<section class="page-hero">
  <div class="wrap">
    <h1 class="rise" style="max-width:14ch">One flat price. Your website <span class="hl">included.</span></h1>
    <p class="lead rise d1">No cut of your sales and no fee per transaction. Relynked is in a private beta now, and these are the plans you choose from when you subscribe.</p>
  </div>
</section>

<section class="sec-tight" id="plans">
  <div class="wrap">
    ${planCards()}
    <p class="plan-note">Prices in naira. Quarterly saves 5% and yearly is 10 months for 12, on Basic and Standard. A customer chat is one customer's conversation on WhatsApp; after 8 quiet hours a new message starts a new chat. Meta's charges for WhatsApp messages are not part of your plan. <a href="/terms#chats">How chats are counted</a>.</p>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head" data-rise><h2>Questions about <span class="hl">paying.</span></h2></div>
    ${qa(PRICING_QA)}
    <p class="plan-note">The full rules are in our <a href="/terms#fees">terms</a> and <a href="/refund-policy">refund policy</a>.</p>
  </div>
</section>

${ctaBand()}`;
  return page({
    title: "Pricing: from ₦3,000 a month, website included · Relynked",
    description, canonical: `${SITE}/pricing`, here: "pricing",
    jsonld: [
      { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Relynked", applicationCategory: "BusinessApplication", operatingSystem: "Web", url: `${SITE}/pricing`, description, offers: OFFERS },
      faqLd(PRICING_QA),
      crumbs([["Home", `${SITE}/`], ["Pricing", `${SITE}/pricing`]]),
    ],
    body,
  });
}

// ---------------------------------------------------------------- how it works
function howItWorks() {
  const description = "How Relynked works: sign in with a code on WhatsApp, tell Remy about your business, add what you sell, connect WhatsApp, and let Remy answer your customers while you check the money.";
  const steps = [
    ["Sign in with your WhatsApp number", "We send you a code on WhatsApp, and a 6 digit PIN keeps the important things safe."],
    ["Tell Remy about your business", "Answer Remy's questions in a chat and your business is set up."],
    ["Add what you sell", "Type it, say it, or send a photo of your price list. Remy makes a card for each item and you confirm."],
    ["Connect WhatsApp", "Connect your own number the official way through Meta and keep the WhatsApp Business app on your phone. No business number yet? Start with your shop page on Relynked's number and your shop code."],
    ["Remy answers your customers", "From your real prices, in English or Pidgin. Every order is read back for a clear yes, and anything that needs a person comes to you in Needs you."],
    ["You check the money", "A payment photo is only a claim. You or a trusted staff member confirm the money is in the bank, and the order moves on."],
  ];
  const nigeria = [
    ["A transfer is not money until it lands", "Orders wait for a person to confirm the money in the bank. A screenshot never marks an order paid."],
    ["Prices only from your catalogue", "Remy never makes up a price. Every naira figure comes from your own items, and Relynked does the sums."],
    ["English or Pidgin", "Remy replies the way your customer writes."],
    ["Ma or sir", "Customers are greeted with respect, and a correction is remembered."],
    ["Who owes you, in one book", "Deposits, balances and credit, written down where everyone can see them."],
    ["Your staff on their own sign in", "No shared shop phone with a PIN written on tape. Each person signs in as themselves."],
  ];
  const body = `<section class="page-hero">
  <div class="wrap">
    <h1 class="rise" style="max-width:16ch">How Relynked <span class="hl">works.</span></h1>
    <p class="lead rise d1">From sign in to your first order answered by Remy. Most of it happens in a chat.</p>
  </div>
</section>

<section class="sec-tight">
  <div class="wrap">
    <ol class="steps">
${steps.map(([h, p]) => `      <li data-rise><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join("\n")}
    </ol>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head" data-rise><h2>Built for how business runs <span class="hl">here.</span></h2></div>
    <div class="grid3">
${nigeria.map(([h, p]) => `      <div class="card" data-rise><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("\n")}
    </div>
  </div>
</section>

${ctaBand()}`;
  return page({
    title: "How Relynked works · Relynked",
    description, canonical: `${SITE}/how-it-works`, here: "learn",
    jsonld: [
      { "@context": "https://schema.org", "@type": "HowTo", name: "How to start with Relynked", description, step: steps.map(([h, p], i) => ({ "@type": "HowToStep", position: i + 1, name: h, text: p })) },
      crumbs([["Home", `${SITE}/`], ["How it works", `${SITE}/how-it-works`]]),
    ],
    body,
  });
}

// ---------------------------------------------------------------- questions
const FAQ = [
  ["What is Relynked?", "Relynked is an app that runs your business: your items and prices, orders, money, staff and customer chats, in one place. It is built in Nigeria for businesses that sell, many of them on WhatsApp."],
  ["Who is Remy?", "Remy is the assistant inside Relynked. On WhatsApp, Remy replies your customers on your business's behalf. In the app, Ask Remy is where you run your shop by chat."],
  ["Does Remy ever make up a price?", "No. Remy only says prices that come from your own catalogue, and Relynked does the sums. A price that did not come from your catalogue is removed before the message goes."],
  ["What if a customer wants to talk to a person?", "Remy hands the chat to you straight away for a complaint, money already sent, or anyone who asks for a person. It shows in Needs you in the app."],
  ["Do I keep my WhatsApp Business app?", "Yes. Your number is connected the official way through Meta, and you can keep using the WhatsApp Business app on your phone."],
  ["I don't have a business WhatsApp number. Can I still use it?", "Yes. Your shop page works with Relynked's WhatsApp number and your own shop code, so customers still reach you."],
  ["Does Remy answer on Instagram or Facebook Messenger?", "Not yet. Remy answers on WhatsApp today."],
  ["Can Remy understand voice notes?", "Not yet. When a customer sends a voice note, Remy kindly asks them to type."],
  ["Does Relynked hold my money or take a cut?", "No. Your customers pay straight into your own bank account. Relynked charges a flat monthly price and takes no percentage of your sales."],
  ["How much does it cost?", "From ₦3,000 a month on Lite, which includes your website but no AI. Remy answers your customers from Basic at ₦20,000 a month. See the pricing page for every plan."],
  ["How do I start?", "Relynked is in a private beta. Join the beta and we send you what to do next."],
];
function faq() {
  const description = "Questions about Relynked and Remy: what it is, how Remy replies your WhatsApp customers, prices, your WhatsApp number, and your money.";
  const body = `<section class="page-hero">
  <div class="wrap">
    <h1 class="rise" style="max-width:14ch">Questions, <span class="hl">answered.</span></h1>
    <p class="lead rise d1">The things owners ask us first. Something missing? <a href="/contact">Ask us</a>.</p>
  </div>
</section>

<section class="sec-tight" style="padding-bottom:88px">
  <div class="wrap">
    ${qa(FAQ)}
  </div>
</section>

${ctaBand()}`;
  return page({
    title: "Questions about Relynked and Remy · Relynked",
    description, canonical: `${SITE}/faq`, here: "learn",
    jsonld: [faqLd(FAQ), crumbs([["Home", `${SITE}/`], ["Questions", `${SITE}/faq`]])],
    body,
  });
}

// ---------------------------------------------------------------- contact
function contact() {
  const description = "Call, email or visit Relynked in GRA, Benin City. 0911 567 1307, hello@relynked.com.";
  const body = `<section class="page-hero">
  <div class="wrap split">
    <div>
      <h1 class="rise" style="max-width:12ch">Talk to <span class="hl">us.</span></h1>
      <p class="lead rise d1">Questions about Relynked, or Enterprise for your venue? Call, email or come and see us.</p>
      <ul class="contact-list rise d2">
        <li><span class="k">Phone</span><a class="v" href="tel:+2349115671307">0911 567 1307</a></li>
        <li><span class="k">Email</span><a class="v" href="mailto:hello@relynked.com">hello@relynked.com</a></li>
        <li><span class="k">Address</span><span class="v">7B Edegbe Street, off Giwa-Amu Street<br>GRA, Benin City, Edo State, Nigeria</span></li>
      </ul>
      <div class="acts rise d3"><a class="btn btn-lg" href="tel:+2349115671307">Call us</a><a class="btn btn-2 btn-lg" href="https://www.google.com/maps/search/?api=1&amp;query=6.305370654006558%2C5.605225258378263" rel="noopener">Open in Google Maps</a></div>
    </div>
    <div class="card rise d2" style="background:var(--soft);border-color:var(--soft)">
      <h3>Want to try Relynked?</h3>
      <p style="margin-top:8px">Relynked is in a private beta. Join it and we send you what to do next.</p>
      <div class="acts" style="margin-top:18px"><a class="btn" href="${BETA}">${BETA_LABEL} ${ARROW}</a></div>
    </div>
  </div>
</section>
<div style="height:72px"></div>`;
  return page({
    title: "Contact Relynked · Relynked",
    description, canonical: `${SITE}/contact`, here: "company",
    jsonld: [ORG],
    body,
  });
}

// ---------------------------------------------------------------- the needs: four options for the founder to choose from
/**
 * FOUR WAYS TO SHOW THE NEEDS (founder, 30 Nov 2026: the bento was "terrible"; they want coloured tiles and another
 * arrangement, and options to choose from). Preview pages only, noindex, not linked from the site: /options/needs-a to
 * -d. The home page is unchanged until one is picked. Same copy, the same eight (seven needs and Vettar), the founder's
 * doodles as icons, coloured for a dark ground through --doodle-ink and --doodle-mark.
 *   A  forest 3 by 3, the ninth cell a lime Join the beta
 *   B  near black 3 by 3, the ninth cell a forest Join the beta
 *   C  mixed 3 by 3: the title in the top left, forest and black in a checkerboard, lime at the centre and the corner
 *   D  a big numbered list on a forest band, 01 to 07 in two columns, Vettar closing
 */
const OPTION_LINES = {
  a: "Forest green, 3 by 3",
  b: "Black, 3 by 3",
  c: "Mixed colours, 3 by 3, title in the grid",
  d: "Big numbered list on a forest band",
};
function optCell(n, tone, num = "") {
  return `      <li class="oc oc-${tone}" data-rise><a href="${needPath(n)}">
        ${num ? `<span class="on">${num}</span>` : ""}${drawing(`assets/needs/${n.id}.svg`, { cls: "dw oc-ic", size: 76 })}
        <h3>${esc(n.title)}</h3>
        <p>${esc(n.line)}</p>
        <span class="go">See how ${ARROW}</span>
      </a></li>`;
}
function optVettar(tone) {
  return `      <li class="oc oc-${tone} oc-vt" data-rise><a href="/contact">
        <span class="brand">Vettar</span>
        <h3>Run a construction or professional firm?</h3>
        <p>Vettar, from the team behind Relynked, is for site teams, approvals and project records.</p>
        <span class="go">Talk to us ${ARROW}</span>
      </a></li>`;
}
function optJoin(tone) {
  return `      <li class="oc oc-${tone} oc-join" data-rise><a href="${BETA}">
        <h3>Ready to try it?</h3>
        <p>Relynked is in a private beta. Join it and set up your shop with Remy.</p>
        <span class="go">${BETA_LABEL} ${ARROW}</span>
      </a></li>`;
}
const OPT_HEAD = `<h2>What do you <span class="hl">need?</span></h2>
      <p class="lead">Start with the problem you have today. Each one is something Relynked does now, not a promise.</p>`;
function optSection(letter) {
  if (letter === "a" || letter === "b") {
    const tone = letter === "a" ? "forest" : "black";
    return `<section class="sec opt opt-${letter}" id="needs">
  <div class="wrap">
    <div class="sec-head" data-rise>
      ${OPT_HEAD}
    </div>
    <ul class="og og3">
${NEEDS.map((n) => optCell(n, tone)).join("\n")}
${optVettar(tone)}
${optJoin(letter === "a" ? "lime" : "forest")}
    </ul>
  </div>
</section>`;
  }
  if (letter === "c") {
    const tones = { r1: "forest", r2: "black", r3: "black", r4: "lime", r5: "forest", r6: "forest", r7: "black" };
    return `<section class="sec opt opt-c" id="needs">
  <div class="wrap">
    <ul class="og og3">
      <li class="oc oc-title" data-rise><div>
      ${OPT_HEAD}
      </div></li>
${NEEDS.map((n) => optCell(n, tones[n.id])).join("\n")}
${optVettar("lime")}
    </ul>
  </div>
</section>`;
  }
  return `<section class="opt opt-d" id="needs">
  <div class="wrap">
    <div class="sec-head" data-rise>
      ${OPT_HEAD}
    </div>
    <ol class="ol2">
${NEEDS.map((n, i) => `      <li class="orow" data-rise><a href="${needPath(n)}">
        <span class="on">${String(i + 1).padStart(2, "0")}</span>
        <span class="ot"><span class="oh">${esc(n.title)}</span><span class="op">${esc(n.line)}</span><span class="go">See how ${ARROW}</span></span>
        ${drawing(`assets/needs/${n.id}.svg`, { cls: "dw or-ic", size: 84 })}
      </a></li>`).join("\n")}
      <li class="orow orow-vt" data-rise><a href="/contact">
        <span class="on">08</span>
        <span class="ot"><span class="oh">Vettar: run a construction or professional firm?</span><span class="op">Vettar, from the team behind Relynked, is for site teams, approvals and project records.</span><span class="go">Talk to us ${ARROW}</span></span>
      </a></li>
    </ol>
  </div>
</section>`;
}
function optionPage(letter) {
  const nav = ["a", "b", "c", "d"].map((l) => (l === letter ? `<b>${l.toUpperCase()}</b>` : `<a href="/options/needs-${l}">${l.toUpperCase()}</a>`)).join(" ");
  const body = `<div class="opt-bar"><div class="wrap">Design option ${letter.toUpperCase()} of 4 for "What do you need?": ${esc(OPTION_LINES[letter])}. Not live; the home page is unchanged. Options: ${nav}</div></div>
${optSection(letter)}`;
  return page({ title: `Needs option ${letter.toUpperCase()} · Relynked`, description: "A design option, not part of the live site.", canonical: `${SITE}/options/needs-${letter}`, noindex: true, body });
}

// ---------------------------------------------------------------- not found
/**
 * The page Cloudflare Pages serves, with a 404, for any address the site has no file for (a 404.html at the top
 * turns off Pages' habit of answering every unknown address with the home page). Shop pages are not touched:
 * relynked.com/<handle> goes to the shop pages function first (_routes.json), which answers a real shop from the
 * API and hands everything else to the site's files, and only then can this page appear.
 */
function notFound() {
  const body = `<section class="page-hero" style="padding-bottom:96px">
  <div class="wrap">
    <h1 class="rise" style="max-width:14ch">This page is <span class="hl">not here.</span></h1>
    <p class="lead rise d1">The link may be old or mistyped. Looking for a shop? Check the name after relynked.com/ with the business.</p>
    <div class="acts rise d2"><a class="btn btn-lg" href="/">Go home ${ARROW}</a><a class="btn btn-2 btn-lg" href="/pricing">See pricing</a><a class="btn btn-2 btn-lg" href="${BETA}">${BETA_LABEL}</a></div>
  </div>
</section>`;
  return page({ title: "Page not found · Relynked", description: "This page is not on relynked.com.", canonical: `${SITE}/`, noindex: true, body });
}

// ---------------------------------------------------------------- write
emit("index.html", home());
emit("relynked.html", overview());
for (const n of NEEDS) emit(`relynked/${n.slug}.html`, needPage(n));
emit("pricing.html", pricing());
emit("how-it-works.html", howItWorks());
emit("faq.html", faq());
emit("contact.html", contact());
emit("404.html", notFound());
for (const l of ["a", "b", "c", "d"]) emit(`options/needs-${l}.html`, optionPage(l));

// The long-form pages keep their words; only the header and footer come from here.
for (const f of ["privacy.html", "terms.html", "refund-policy.html", "data-deletion.html"]) {
  const file = join(ROOT, f);
  out.push(`${writeIfChanged(file, reshell(readFileSync(file, "utf8"))) ? "wrote    " : "unchanged"} ${f} (header and footer)`);
}
console.log(out.join("\n"));
