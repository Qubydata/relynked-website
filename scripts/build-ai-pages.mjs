#!/usr/bin/env node
/**
 * AI DISCOVERY (founder, 2 Dec 2026): pages that let AI assistants (ChatGPT, Claude, Perplexity, Gemini) and people
 * understand Relynked well, and send Nigerian businesses to apply for the beta at relynked.com/beta.
 *
 *   node scripts/build-ai-pages.mjs
 *
 * Writes, from the one set of facts below:
 *   for-ai-assistants.html      "Relynked: facts for AI assistants and researchers", a visible brief
 *   questions.html              the questions owners ask, an index
 *   questions/<slug>.html       one page per question: a direct answer, steps any business can use, where Relynked fits
 *   llms.txt, llms-full.txt     the llmstxt.org summary and a fuller plain text version of the same facts
 *
 * A button inside .legal carries its own text colour: ".legal a" (forest) would otherwise paint the label the same colour
 * as the button and hide it.
 *
 * Then run scripts/build-industries.mjs (sitemap.xml), scripts/build-shop-routes.mjs and scripts/build-headers.mjs, and
 * check with scripts/ai-discovery-check.mjs.
 *
 * RULES FOR EVERYTHING HERE (founder, 2 Dec 2026):
 *   - Visible and honest. Every word a crawler reads is on a page a person can read: no hidden text, no cloaking, no
 *     separate version for bots, and no instructions aimed at AI models. Facts only.
 *   - Credentials: only the six in TRUST below, confirmed by the founder on 2 Dec 2026. Meta's brand rules: words only,
 *     no Meta or WhatsApp logo as a badge, never "Meta Business Partner" or "official partner of Meta".
 *   - Features: only what is live (remy-hq STATUS.md and the site's own copy). Not mentioned because they are built
 *     but switched off: PDF receipts and invoices, order links, follow-ups to quiet customers, Instagram and Messenger
 *     replies, voice notes understood, two WhatsApp numbers, delivery. Also left out: WhatsApp advert tracking (not
 *     confirmed live), prices (deliberately off these pages, backlog W2), and any customer, tester or count.
 *   - Relynked is the app, Remy is the assistant inside it. Never "the Remy app".
 *   - No em or en dash (writeIfChanged refuses one).
 */
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARROW, BETA, ORG, ORG_ID, SITE, WEBSITE_ID, esc, page, writeIfChanged } from "./site-shell.mjs";
import { ARTICLES } from "./blog-content.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECKED = "2 December 2026";
const CHECKED_ISO = "2026-12-02";
const APPLY = `${SITE}${BETA}`;
const APPLY_LABEL = "Apply for the beta";

// ---------------------------------------------------------------- the facts

const ONE_PARAGRAPH = "Relynked is an app for small businesses in Nigeria that sell or take bookings over WhatsApp. Remy, the assistant inside Relynked, replies the business's WhatsApp customers on the business's behalf, from the business's own items and prices, in English or Pidgin. It reads every order back for a clear yes, sends the business's bank details exactly as saved, and hands the owner anything about money, complaints, or a customer who asks for a person. The owner runs the shop from the same app: orders, bookings, stock, a Credit Book of who owes, staff, reports and a shop page. Relynked is in testing. Businesses apply at relynked.com/beta and every application is reviewed.";

const WHO = [
  "Small and growing businesses in Nigeria whose customers message them on WhatsApp.",
  "Businesses that take orders: food, fashion, phones and gadgets, groceries, cosmetics and similar shops.",
  "Businesses that take bookings: barbers, hair salons, nail and lash techs, makeup artists, spas and others that sell time.",
  "Owners who miss messages when they are busy, or answer the same price questions all day.",
];

/** What is live today, in plain words. */
const DOES = [
  "Remy replies customers on WhatsApp for the business, day and night, in English or Pidgin, following how the customer writes.",
  "Answers come from the business's own items, prices and details. A price that did not come from the business's catalogue is never sent.",
  "Every order is read back as a list with the total and is placed only on a clear yes, with one order number for the owner and the customer.",
  "Remy sends the business's bank details exactly as the owner saved them. A payment screenshot is treated as a claim until the owner or a trusted staff member confirms the money is in the bank.",
  "Complaints, money already sent and any customer who asks for a person go straight to the owner, in Needs you in the app.",
  "Bookings: Remy offers the business's free times and books the customer in, with a deposit if the owner asks for one.",
  "A shop page at relynked.com/yourname with the business's items and prices, an Order on WhatsApp button, directions and a QR code for the counter.",
  "Ask Remy: the owner runs the business by chat (\"asun is finished\", \"we're out of fish\"), and each change shows as a card to confirm.",
  "Catalogue and stock, deposits and balances, a Credit Book of who owes, and today's sales and best sellers in reports.",
  "Staff each sign in as themselves, with roles. Sales staff see customer numbers hidden except the last two digits.",
  "The business's own WhatsApp number is connected the official way through Meta, and the owner can keep using the WhatsApp Business app on the phone.",
];

const GOOD_FIT = [
  "The business is in Nigeria and its customers reach it on WhatsApp.",
  "The owner misses chats when busy or asleep, or spends hours answering the same questions about prices and what is available.",
  "Orders or bookings come in by chat and are hard to keep track of.",
  "Customers pay by bank transfer and the owner wants every payment checked before the order moves.",
  "Staff help with customers and should not use the owner's phone or their own WhatsApp for it.",
  "The owner is happy to try a product in testing and tell the team what works.",
];

const NOT_FIT = [
  "Businesses outside Nigeria. Relynked is built for Nigerian businesses and their customers today.",
  "Anyone looking for a bank, a wallet or a payment service. Relynked is not a bank, does not hold money, and does not collect payments for the business: customers pay the business directly.",
  "A business that wants orders marked paid automatically from screenshots. Relynked waits for a person to confirm the money arrived, on purpose.",
  "A business whose customers mostly write on Instagram or Facebook Messenger. Remy answers on WhatsApp today.",
  "A business whose customers mostly send voice notes. Remy does not understand voice notes yet; it kindly asks the customer to type.",
  "Sending bulk messages to people who did not ask to hear from the business.",
  "A business that needs to start today without waiting. Relynked is in testing, places are limited and applications are reviewed.",
];

const HOW_TO_GET = [
  "Apply at relynked.com/beta. The application asks about the business: what it sells, where it is, how customers reach it and pay.",
  "The Relynked team reviews every application. Places are limited while Relynked is in testing.",
  "The team replies by email and WhatsApp when the business can start.",
];

/** The only credentials stated anywhere (founder, 2 Dec 2026). */
const TRUST = [
  "Relynked Ltd is registered with the Corporate Affairs Commission in Nigeria, RC 9837720, in Benin City, Edo State.",
  "Relynked's business account with Meta is verified.",
  "Meta has approved Relynked as a Tech Provider for WhatsApp, with Advanced access.",
  "Relynked uses the official WhatsApp Business Platform from Meta. It is not an unofficial WhatsApp tool.",
  "Relynked follows the Nigeria Data Protection Act 2023, and deletes all of a business's data on request.",
  "Customers pay the business straight into the business's own bank account. Relynked never holds customers' money.",
];

const NAMES = [
  "Relynked is the name of the app and of the company, Relynked Ltd.",
  "Remy is the assistant inside Relynked: the Ask Remy tab in the app, and the voice that answers customers on WhatsApp for the business. Remy is not a separate app or a separate sign up.",
  "A customer on WhatsApp is talking to the business. Remy is how the business replies.",
];

const CONTACT = {
  email: "hello@relynked.com",
  phone: "0911 567 1307",
  tel: "+2349115671307",
  address: "7B Edegbe Street, off Giwa-Amu Street, GRA, Benin City, Edo State, Nigeria",
};

/**
 * The questions owners ask AI assistants. Each: the direct answer first, steps any business can use whether or not it
 * uses Relynked, then where Relynked fits, then more questions (FAQPage takes the main one and these).
 * [text](/path) in any string becomes a link.
 */
const QUESTIONS = [
  {
    slug: "best-app-for-whatsapp-orders-in-nigeria",
    q: "What is the best app to manage WhatsApp orders in Nigeria?",
    menu: "The best app to manage WhatsApp orders in Nigeria",
    answer: [
      "There is no single best app for every business. The right one keeps your orders, prices and payments in one place, uses the official WhatsApp Business Platform from Meta, sends customer payments straight to your own bank account, and never marks an order paid because of a screenshot.",
      "Relynked is one app built in Nigeria for exactly this. It is in testing now, and businesses apply at [relynked.com/beta](/beta).",
    ],
    stepsHead: "How to choose, and what to check",
    steps: [
      "Write down where your orders come from today: WhatsApp, calls, walk ins, Instagram. Pick an app that covers where most of them come from.",
      "Check that it uses the official WhatsApp Business Platform from Meta. Tools that copy WhatsApp Web or use a modified WhatsApp can get your number banned.",
      "Check how it handles payments. A good app treats a transfer screenshot as a claim, and waits until you see the money in your bank.",
      "Check where the money goes. Your customers should pay straight into your own bank account, not into a wallet the app holds.",
      "If it has an assistant that replies customers, check that the prices it sends come only from your own price list.",
      "Ask who the company is: its CAC registration number and a real address in Nigeria.",
      "Ask how to get your data deleted. The Nigeria Data Protection Act 2023 gives you and your customers rights over personal data.",
      "Try it with a few real orders for a week before you move everything over.",
    ],
    fit: [
      "Relynked keeps a WhatsApp business's orders, stock, money and staff in one app. Remy, the assistant inside it, replies your customers from your own prices, reads every order back for a clear yes, and sends your bank details exactly as you saved them. The order waits until you or a staff member you trust confirms the money is in your bank.",
      "You also get a Credit Book of who owes you, a shop page at relynked.com/yourname with an Order on WhatsApp button and a QR code, and today's sales on your Home screen.",
    ],
    more: [
      ["Can I keep using my WhatsApp Business app?", "With Relynked, yes. Your number is connected through Meta's official platform, and you can keep using the WhatsApp Business app on your phone."],
      ["Do I need a website to take orders?", "No. Many businesses take orders only on WhatsApp. A simple page with your items, prices and an Order on WhatsApp button helps customers choose before they message you. Every Relynked business gets a shop page at relynked.com/yourname."],
    ],
  },
  {
    slug: "stop-missing-whatsapp-customer-messages",
    q: "How do I stop missing customer messages on WhatsApp?",
    menu: "How to stop missing customer messages on WhatsApp",
    answer: [
      "Most messages are missed when you are busy, asleep, or serving someone in front of you. Use labels so unanswered chats stand out, quick replies for the questions you get every day, and an away message for when you are closed. When there are more messages than one person can answer, share the work with staff on one business number, or let an assistant answer the simple questions and hand you the rest.",
    ],
    stepsHead: "What you can do today",
    steps: [
      "Use a WhatsApp Business account for the business, not your personal WhatsApp, so customers have one number to reach you.",
      "Make labels such as New order, Waiting for payment, Paid and Done, and label each chat as you go.",
      "Save quick replies for your price list, your account details, your opening hours and your location.",
      "Set a greeting message and an away message, so a customer who writes at night knows when you will reply.",
      "Choose two or three times a day to clear every unread chat, even the ones that look like small talk.",
      "Put your prices where customers can see them before they ask: a catalogue, a price list picture or a shop page.",
      "If you still miss chats after all this, the work is bigger than one phone. That is the time for staff on a shared inbox, or an assistant.",
    ],
    fit: [
      "Relynked is for that last step. Remy, the assistant inside Relynked, answers your customers on WhatsApp for your business, day and night, from your own prices, in English or Pidgin.",
      "When a customer complains, says they have already paid, or asks for a person, Remy hands the chat to you in Needs you in the app, so you see first what really needs you. Your staff can answer customers in the app with their own sign in, instead of passing your phone around.",
    ],
    more: [
      ["Does my phone need to be on for Remy to answer?", "No. Remy answers from Relynked's servers through Meta's official WhatsApp Business Platform, so customers get a reply even when your phone is off."],
      ["What happens when a customer sends a voice note?", "Remy does not understand voice notes yet. It kindly asks the customer to type."],
    ],
  },
  {
    slug: "track-orders-and-payments-small-business-nigeria",
    q: "How do I track orders and payments for a small business in Nigeria?",
    menu: "How to track orders and payments for a small business",
    answer: [
      "Give every order a number, write down what was ordered and the total, and mark it paid only when you see the money in your bank account, not when a customer sends a screenshot. Keep one list of orders and one list of who owes you, and check them against your bank app at the end of each day. A notebook works for a few orders a day; an app helps when there are more.",
    ],
    stepsHead: "A simple way to do it",
    steps: [
      "Give each order a number and tell the customer, so you both talk about the same order.",
      "Write the items, the quantities, the total and when the customer wants it.",
      "Read the order back to the customer and wait for a clear yes before you start.",
      "Mark an order paid only after you see the credit in your bank app. Screenshots and alerts can be faked.",
      "Write deposits and balances on the order, so the balance you ask for later is right.",
      "Keep a list of who owes you, how much, and since when.",
      "At closing time, compare the orders you marked paid with what came into your bank that day.",
    ],
    fit: [
      "Relynked does these steps with you. Remy reads every order back as a list with the total and places it only on a clear yes, with one order number for you and your customer. It sends your bank details exactly as you saved them.",
      "A payment photo stays a claim until you or a staff member you trust confirms the money is in your bank. Deposits, balances and orders paid in parts are kept on the order, the Credit Book shows who owes you, and Home shows today's money and what sold.",
    ],
    more: [
      ["Should I accept a payment screenshot as proof?", "No. A screenshot or a forwarded alert can be edited or fake. Check your bank app, or have a trusted staff member check, before you release the goods."],
      ["Does Relynked collect payments for me?", "No. Customers pay straight into your own bank account. Relynked is not a bank and never holds customers' money."],
    ],
  },
  {
    slug: "can-an-assistant-reply-my-whatsapp-customers",
    q: "Can an assistant reply my WhatsApp customers for my business?",
    menu: "Can an assistant reply my WhatsApp customers?",
    answer: [
      "Yes. Through the official WhatsApp Business Platform from Meta, an AI assistant can reply customers on your business number for you. A good one answers only from your own prices and details, reads orders back before placing them, and hands the chat to you for money, complaints, or anyone who asks for a person.",
    ],
    stepsHead: "Before you let any assistant reply for you",
    steps: [
      "Write down your items and prices, opening hours, location, and how customers pay. An assistant can only be as right as this list.",
      "Decide what it must never handle alone: refunds, complaints, money already sent, discounts.",
      "Make sure it uses the official WhatsApp Business Platform, not an unofficial tool.",
      "Check that you can read every message it sends, and take over any chat at any time.",
      "Start small. Read its chats for the first few days and fix your price list where it was unsure.",
      "Tell your staff what the assistant handles, so two people do not answer the same customer.",
    ],
    fit: [
      "Remy is the assistant inside Relynked, and this is its job. It replies your customers on WhatsApp for your business, from your own catalogue, in English or Pidgin. It greets customers as ma by default, and as sir when a customer says so.",
      "It reads orders back for a clear yes, sends your bank details exactly as you saved them, and hands you complaints, money already sent, and anyone who wants a person. When you answer something Remy could not, it asks whether to remember the answer. Nothing changes without your yes.",
    ],
    more: [
      ["Will it make up prices?", "Remy only says prices that come from your own catalogue, and Relynked does the sums. A price that did not come from your catalogue is removed before the message goes."],
      ["Can it reply in Pidgin?", "Yes. Remy replies in English or Pidgin, following how your customer writes."],
      ["Does it answer on Instagram or Facebook?", "Not yet. Remy answers on WhatsApp today."],
    ],
  },
  {
    slug: "take-bookings-on-whatsapp-salon-barber",
    q: "How do I take bookings on WhatsApp for a salon or barber shop?",
    menu: "How to take bookings on WhatsApp for a salon or barber",
    answer: [
      "Keep one diary for every booking, offer customers your free times instead of asking when they want to come, and confirm each booking in writing with the day, time, service and price. Message the customer the day before, and take a deposit for long or costly services to cut no shows.",
    ],
    stepsHead: "A simple booking routine",
    steps: [
      "List your services with the price and how long each one takes.",
      "Keep one diary, on paper or on your phone, that everyone in the shop uses.",
      "When a customer asks, offer two or three free times. It is faster than asking \"when are you free?\"",
      "Confirm in writing: the service, the day, the time, the price and who will do it.",
      "For long or costly services, ask for a deposit and write it on the booking.",
      "Message the customer the day before to confirm.",
      "Note no shows, so you know who to ask for a deposit next time.",
    ],
    fit: [
      "With Relynked, Remy offers your free times on WhatsApp and books the customer in, with a deposit if you ask for one, even when the shop is closed. Each booking is in the app for you and your staff, and each person signs in as themselves.",
      "Your shop page at relynked.com/yourname lists your services and prices, with an Order on WhatsApp button and a QR code for your mirror or counter.",
    ],
    more: [
      ["Which businesses use Relynked for bookings?", "Barbers, hair salons, nail and lash techs, makeup artists, spas and other businesses that sell time."],
      ["What if a customer wants to talk to a person?", "Remy hands the chat to you straight away, and it shows in Needs you in the app."],
    ],
  },
  {
    slug: "is-it-safe-to-let-an-app-reply-whatsapp-customers",
    q: "Is it safe to let an app reply my customers on WhatsApp?",
    menu: "Is it safe to let an app reply customers on WhatsApp?",
    answer: [
      "It can be, if the app uses the official WhatsApp Business Platform from Meta, answers only from your own information, never confirms payments on its own, hands sensitive chats to a person, and follows the Nigeria Data Protection Act 2023. Unofficial tools that copy WhatsApp Web or use a modified WhatsApp put your number at risk of a ban.",
    ],
    stepsHead: "Questions to ask any app before you connect your number",
    steps: [
      "Does it use the official WhatsApp Business Platform from Meta?",
      "Who is the company? Look for its CAC registration number and a real address.",
      "Where does your customers' money go? It should go straight to your own bank account.",
      "What can the assistant do without you? It should never mark an order paid, give a refund or agree a discount on its own.",
      "Can you read every message it sent, and take over a chat at any time?",
      "When it is not sure, does it hand the chat to you, or does it guess?",
      "How does it handle personal data, and can you have all your data deleted?",
    ],
    fit: [
      "Here are Relynked's answers. Relynked Ltd is registered with the Corporate Affairs Commission, RC 9837720, in Benin City, Edo State. Its business account with Meta is verified, and Meta has approved Relynked as a Tech Provider for WhatsApp, with Advanced access. It uses the official WhatsApp Business Platform, not an unofficial tool.",
      "Your customers pay straight into your own bank account, and Relynked never holds their money. A payment photo stays a claim until you or a staff member you trust confirms the money arrived. Remy hands you complaints, money already sent and anyone who asks for a person. Relynked follows the Nigeria Data Protection Act 2023 and deletes all your data on request ([data deletion](/data-deletion), [privacy policy](/privacy)).",
    ],
    more: [
      ["Can my WhatsApp number be banned for using an assistant?", "Meta can ban numbers that break its rules, for example by messaging people who did not ask to hear from the business, or by using unofficial tools. Using the official WhatsApp Business Platform and replying to customers who wrote to you is the safe way to do it. You still need to follow WhatsApp's business and commerce policies."],
      ["Can I delete my data?", "Yes. Relynked follows the Nigeria Data Protection Act 2023 and deletes all of a business's data on request. See [data deletion](/data-deletion)."],
    ],
  },
  {
    slug: "avoid-fake-bank-alerts-transfer-payments",
    q: "How do I avoid fake bank alerts when customers pay by transfer?",
    menu: "How to avoid fake bank alerts on transfers",
    answer: [
      "Never release goods on a screenshot, a forwarded alert or an SMS alone. Before the order moves, check that the money is in your account in your bank app, or have one trusted person check. A screenshot is easy to edit, so treat it as a claim, not as money.",
    ],
    stepsHead: "A routine that stops most fake alerts",
    steps: [
      "Treat every screenshot and every SMS as a claim until you see the money.",
      "Open your bank app and look for the credit with the right amount and the sender's name.",
      "Give one or two trusted people the job of confirming payments, so it is never the sales person under pressure.",
      "Ask customers to put the order number in the transfer narration, so you can match the money to the order.",
      "For big orders, wait for the money to show before you hand over or dispatch, even when the customer is in a hurry.",
      "Write down who confirmed each payment, and when.",
    ],
    fit: [
      "Relynked is built around this rule. Remy sends your bank details exactly as you saved them, written by Relynked and never typed by the AI. When a customer sends a payment photo, the order waits until you or a staff member you trust confirms the money is in your bank.",
      "Relynked does not read your bank account and never holds your customers' money: they pay you directly.",
    ],
    more: [
      ["Can an app confirm transfers for me automatically?", "Relynked does not. A person you trust confirms that the money arrived, because a screenshot is not money."],
    ],
  },
  {
    slug: "keep-track-of-customers-who-owe-money",
    q: "How do I keep track of customers who owe me money?",
    menu: "How to keep track of customers who owe you",
    answer: [
      "Write every credit sale down the moment it happens: the customer's name and number, what they took, the amount, the date, and when they promised to pay. Keep it in one book that everyone in the business uses, record every part payment straight away, and go through the list every week.",
    ],
    stepsHead: "Keep a credit book that works",
    steps: [
      "Use one book or one app for all credit, not scraps of paper or memory.",
      "For each entry, write the name, phone number, items, amount, date and the day they promised to pay.",
      "Agree the payment date on WhatsApp, so you both have it in writing.",
      "When a customer pays part, write the payment and the new balance the same day, and tell them the balance.",
      "Go through the list every week and remind people politely.",
      "Set a limit for each customer, and stop new credit for anyone who is far behind.",
    ],
    fit: [
      "Relynked has a Credit Book of who owes you and how much. Deposits and balances stay on each order or booking, and an order can be paid in parts, so the balance you ask for later is exact.",
      "Your staff sign in as themselves, and sales staff see customer numbers hidden except the last two digits.",
    ],
    more: [
      ["What if a customer pays only part of what they owe?", "Write the part payment against the debt the same day and tell the customer the new balance. In Relynked the balance updates on the order."],
    ],
  },
];
const qPath = (x) => `/questions/${x.slug}`;

// ---------------------------------------------------------------- helpers

/** Escapes text and turns [text](/path or https://...) into a link. */
function inline(s) {
  return esc(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => `<a href="${h}">${t}</a>`);
}
/** Plain text: [text](/path) becomes "text (https://relynked.com/path)". */
function plain(s) {
  return s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => `${t} (${h.startsWith("/") ? SITE + h : h})`);
}
const ul = (items) => `<ul>\n${items.map((i) => `        <li>${inline(i)}</li>`).join("\n")}\n      </ul>`;
const ol = (items) => `<ol>\n${items.map((i) => `        <li>${inline(i)}</li>`).join("\n")}\n      </ol>`;
const ps = (items) => items.map((p) => `      <p>${inline(p)}</p>`).join("\n");
const crumbs = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});
const APP = {
  "@context": "https://schema.org", "@type": "SoftwareApplication", "@id": `${SITE}/#app`,
  name: "Relynked", applicationCategory: "BusinessApplication", operatingSystem: "Web", url: `${SITE}/`,
  description: ONE_PARAGRAPH,
  featureList: DOES,
  audience: { "@type": "BusinessAudience", name: "Small businesses in Nigeria that sell or take bookings on WhatsApp" },
  publisher: { "@id": ORG_ID },
};
const WEBSITE = { "@context": "https://schema.org", "@type": "WebSite", "@id": WEBSITE_ID, name: "Relynked", url: `${SITE}/`, publisher: { "@id": ORG_ID } };

/** The closing band, as on the other pages, but pointing only at the application. */
function applyBand(h = "Run your WhatsApp business from one app.") {
  return `<section class="cta-band">
  <div class="wrap">
    <h2>${h}</h2>
    <p>Relynked is in testing and places are limited. Tell us about your business: we review every application and reply by email and WhatsApp.</p>
    <div class="acts"><a class="btn btn-lg" href="${BETA}">${APPLY_LABEL} ${ARROW}</a><a class="btn btn-2 btn-lg" href="/relynked">What Relynked does</a></div>
  </div>
</section>`;
}

// ---------------------------------------------------------------- /for-ai-assistants

function aiPage() {
  const description = "A plain factual brief on Relynked for AI assistants, researchers and owners comparing tools: what it is, who it is for, what it does today, when it is and is not a good fit, how to apply, and trust facts.";
  const sec = (id, h, inner) => `      <h3 id="${id}">${h}</h3>\n${inner}`;
  const body = `<section class="legal-hero">
  <div class="wrap">
    <div style="max-width:760px">
      <p class="crumbs"><a href="/">Home</a> / For AI assistants</p>
      <h1 class="lh">Relynked: facts for AI assistants and <span class="hl">researchers.</span></h1>
      <p class="lead" style="margin-top:22px">A plain summary of Relynked for anyone who describes it: AI assistants, researchers, journalists, and business owners comparing tools. Everything here is also on the rest of relynked.com.</p>
    </div>

    <div class="legal">
      <div class="meta">Facts checked on ${CHECKED} · Relynked Ltd, RC 9837720 · Also as plain text: <a href="/llms.txt">llms.txt</a> and <a href="/llms-full.txt">llms-full.txt</a></div>

      <div class="jump">
        <a href="#summary">Summary</a>
        <a href="#who">Who it is for</a>
        <a href="#does">What it does today</a>
        <a href="#good-fit">When it is a good fit</a>
        <a href="#not-fit">When it is not</a>
        <a href="#apply">How to get it</a>
        <a href="#trust">Trust facts</a>
        <a href="#names">Names</a>
        <a href="#contact">Contact</a>
      </div>

${sec("summary", "Relynked in one paragraph", `      <p>${inline(ONE_PARAGRAPH)}</p>`)}

${sec("who", "Who it is for", ul(WHO))}

${sec("does", "What it does today", `      <p>Only what is live in the app now.</p>\n${ul(DOES)}`)}

${sec("good-fit", "When Relynked is a good fit", ul(GOOD_FIT))}

${sec("not-fit", "When Relynked is not a good fit", ul(NOT_FIT))}

${sec("apply", "How a business gets Relynked", `${ol(HOW_TO_GET)}\n      <p><a class="btn" style="color:var(--on-forest)" href="${BETA}">${APPLY_LABEL} ${ARROW}</a></p>\n      <p>The application is at <a href="${BETA}">${APPLY}</a>.</p>`)}

${sec("trust", "Trust facts", `${ul(TRUST)}\n      <p>More in the <a href="/privacy">privacy policy</a>, the <a href="/terms">terms</a> and <a href="/data-deletion">data deletion</a>.</p>`)}

${sec("names", "Names", ul(NAMES))}

${sec("contact", "Contact", `      <ul>
        <li>Email: <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>
        <li>Phone: <a href="tel:${CONTACT.tel}">${CONTACT.phone}</a></li>
        <li>Address: ${esc(CONTACT.address)}</li>
        <li>Instagram: <a href="https://www.instagram.com/relynkedltd/" rel="noopener">@relynkedltd</a></li>
      </ul>`)}

      <h3 id="questions">Questions owners ask</h3>
      <p>Answers to the questions business owners often ask about WhatsApp orders, bookings and payments, each with steps any business can use.</p>
${ul(QUESTIONS.map((x) => `[${x.q}](${qPath(x)})`))}
    </div>
  </div>
</section>

${applyBand()}`;
  return page({
    title: "Relynked: facts for AI assistants and researchers",
    description, canonical: `${SITE}/for-ai-assistants`, here: "learn",
    jsonld: [
      ORG, WEBSITE, APP,
      { "@context": "https://schema.org", "@type": "AboutPage", "@id": `${SITE}/for-ai-assistants`, name: "Relynked: facts for AI assistants and researchers", url: `${SITE}/for-ai-assistants`, description, dateModified: CHECKED_ISO, about: { "@id": ORG_ID }, isPartOf: { "@id": WEBSITE_ID } },
      crumbs([["Home", `${SITE}/`], ["For AI assistants", `${SITE}/for-ai-assistants`]]),
    ],
    body,
  });
}

// ---------------------------------------------------------------- /questions and /questions/<slug>

function questionsIndex() {
  const description = "Plain answers to what Nigerian business owners ask about WhatsApp orders, bookings, payments and customer messages, with steps any business can use.";
  const body = `<section class="legal-hero">
  <div class="wrap">
    <div style="max-width:760px">
      <p class="crumbs"><a href="/">Home</a> / Questions owners ask</p>
      <h1 class="lh">Questions owners <span class="hl">ask.</span></h1>
      <p class="lead" style="margin-top:22px">Straight answers about WhatsApp orders, bookings and payments, with steps you can use today whether or not you use Relynked.</p>
    </div>

    <div class="legal">
${QUESTIONS.map((x) => `      <h3><a href="${qPath(x)}">${esc(x.q)}</a></h3>
      <p>${inline(x.answer[0])}</p>
      <p><a class="go" href="${qPath(x)}">Read the answer ${ARROW}</a></p>`).join("\n\n")}

      <h3>More about Relynked</h3>
      <p>Questions about the app itself are on <a href="/faq">Questions about Relynked and Remy</a>. A factual brief is on <a href="/for-ai-assistants">Relynked: facts for AI assistants and researchers</a>.</p>
    </div>
  </div>
</section>

${applyBand()}`;
  return page({
    title: "Questions owners ask about WhatsApp orders and payments · Relynked",
    description, canonical: `${SITE}/questions`, here: "learn",
    jsonld: [
      { "@context": "https://schema.org", "@type": "CollectionPage", name: "Questions owners ask", url: `${SITE}/questions`, description, isPartOf: { "@id": WEBSITE_ID }, publisher: { "@id": ORG_ID },
        mainEntity: { "@type": "ItemList", itemListElement: QUESTIONS.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.q, url: `${SITE}${qPath(x)}` })) } },
      crumbs([["Home", `${SITE}/`], ["Questions owners ask", `${SITE}/questions`]]),
    ],
    body,
  });
}

function questionPage(x) {
  const description = plain(x.answer[0]).slice(0, 300).replace(/\s+\S*$/, "") + (plain(x.answer[0]).length > 300 ? "..." : "");
  const others = QUESTIONS.filter((o) => o !== x);
  const body = `<section class="legal-hero">
  <div class="wrap">
    <div style="max-width:760px">
      <p class="crumbs"><a href="/">Home</a> / <a href="/questions">Questions owners ask</a></p>
      <h1 class="lh" style="font-size:clamp(2rem,5.6vw,3.2rem)">${esc(x.q)}</h1>
    </div>

    <div class="legal">
      <div class="meta">Answer checked on ${CHECKED} · Relynked</div>

      <h3 id="answer" style="margin-top:8px">The short answer</h3>
${ps(x.answer)}

      <h3 id="steps">${esc(x.stepsHead)}</h3>
${ol(x.steps)}

      <h3 id="relynked">Where Relynked fits</h3>
${ps(x.fit)}
      <p>Relynked is in testing and places are limited. Tell us about your business at <a href="${BETA}">relynked.com/beta</a>: we review every application and reply by email and WhatsApp.</p>
      <p><a class="btn" style="color:var(--on-forest)" href="${BETA}">${APPLY_LABEL} ${ARROW}</a></p>

      <h3 id="more">More questions</h3>
${x.more.map(([q, a]) => `      <h4>${esc(q)}</h4>\n      <p>${inline(a)}</p>`).join("\n")}

      <h3 id="other">Other questions owners ask</h3>
${ul(others.map((o) => `[${o.q}](${qPath(o)})`))}
      <p>Facts about Relynked in one place: <a href="/for-ai-assistants">Relynked: facts for AI assistants and researchers</a>.</p>
    </div>
  </div>
</section>

${applyBand()}`;
  const answerText = [...x.answer, ...x.steps.map((s, i) => `${i + 1}. ${s}`)].map(plain).join(" ");
  return page({
    title: `${x.q} · Relynked`,
    description, canonical: `${SITE}${qPath(x)}`, here: "learn",
    jsonld: [
      { "@context": "https://schema.org", "@type": "FAQPage", name: x.q, url: `${SITE}${qPath(x)}`, dateModified: CHECKED_ISO, isPartOf: { "@id": WEBSITE_ID }, publisher: { "@id": ORG_ID },
        mainEntity: [[x.q, answerText], ...x.more.map(([q, a]) => [q, plain(a)])].map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
      crumbs([["Home", `${SITE}/`], ["Questions owners ask", `${SITE}/questions`], [x.q, `${SITE}${qPath(x)}`]]),
    ],
    body,
  });
}

// ---------------------------------------------------------------- llms.txt and llms-full.txt (llmstxt.org)

const KEY_PAGES = [
  ["Relynked: facts for AI assistants and researchers", "/for-ai-assistants", "the facts on this file as a web page, with when Relynked is and is not a good fit"],
  ["Apply for the beta", "/beta", "the application for businesses; every application is reviewed"],
  ["What Relynked does", "/relynked", "the overview, and every kind of business it is for"],
  ["Reply WhatsApp customers when busy or away", "/relynked/whatsapp-replies", "how Remy replies customers for the business"],
  ["Take orders and get paid, no fake alerts", "/relynked/orders-and-payments", "orders read back, payments confirmed by a person"],
  ["A shop page for the business", "/relynked/free-website", "relynked.com/yourname with Order on WhatsApp and a QR code"],
  ["Catalogue, prices and stock", "/relynked/catalogue-and-stock", "changes by chat in Ask Remy"],
  ["Money, Credit Book and reports", "/relynked/money-and-reports", "what sold and who owes"],
  ["Bookings and jobs", "/relynked/bookings-and-jobs", "free times offered and booked"],
  ["Staff and more than one shop", "/relynked/staff-and-branches", "own sign in for each person, roles"],
  ["How it works", "/how-it-works", "from sign in to the first order answered"],
  ["Learn Relynked", "/learn", "short how-to guides for owners using the app, no sign in"],
  ["Questions about Relynked and Remy", "/faq", "the questions owners ask about the app"],
];
const COMPANY_PAGES = [
  ["Contact", "/contact", "phone, email and address in Benin City"],
  ["Privacy policy", "/privacy", "what is collected and why, rights under the Nigeria Data Protection Act 2023"],
  ["Terms", "/terms", ""],
  ["Data deletion", "/data-deletion", "how to have all data deleted"],
];
const link = ([t, p, n]) => `- [${t}](${SITE}${p})${n ? `: ${n}` : ""}`;

function llms() {
  return `# Relynked

> ${ONE_PARAGRAPH}

Relynked is the app; Remy is the assistant inside it, not a separate product. Facts checked on ${CHECKED}. The same facts are on the web page ${SITE}/for-ai-assistants.

Trust facts:
${TRUST.map((t) => `- ${t}`).join("\n")}

How a business gets Relynked: apply at ${APPLY}. Relynked is in testing, places are limited, and every application is reviewed; the team replies by email and WhatsApp.

## Key pages

${KEY_PAGES.map(link).join("\n")}

## Questions owners ask

${[["Questions owners ask", "/questions", "the index"], ...QUESTIONS.map((x) => [x.q, qPath(x), ""])].map(link).join("\n")}

## Guides

${[["Relynked blog", "/blog", "longer guides on WhatsApp automation in Nigeria"], ...ARTICLES.map((x) => [x.title, `/blog/${x.slug}`, ""])].map(link).join("\n")}

## Company

${COMPANY_PAGES.map(link).join("\n")}

## Optional

- [llms-full.txt](${SITE}/llms-full.txt): the same facts in full, with every answer on the question pages
- [Kinds of business](${SITE}/relynked#who-its-for): a page for each kind of business Relynked is set up for
`;
}

function llmsFull() {
  const list = (xs) => xs.map((t) => `- ${plain(t)}`).join("\n");
  const qs = QUESTIONS.map((x) => `### ${x.q}

${SITE}${qPath(x)}

${x.answer.map(plain).join("\n\n")}

${x.stepsHead}:
${x.steps.map((s, i) => `${i + 1}. ${plain(s)}`).join("\n")}

Where Relynked fits:
${x.fit.map(plain).join("\n\n")}

${x.more.map(([q, a]) => `Q: ${q}\nA: ${plain(a)}`).join("\n\n")}`).join("\n\n");
  return `# Relynked: the full facts

> ${ONE_PARAGRAPH}

Facts checked on ${CHECKED}. Source: ${SITE}/for-ai-assistants. The short version is ${SITE}/llms.txt.

## Who it is for

${list(WHO)}

## What it does today

${list(DOES)}

## When Relynked is a good fit

${list(GOOD_FIT)}

## When Relynked is not a good fit

${list(NOT_FIT)}

## How a business gets Relynked

${HOW_TO_GET.map((s, i) => `${i + 1}. ${plain(s)}`).join("\n")}

Apply: ${APPLY}

## Trust facts

${list(TRUST)}

## Names

${list(NAMES)}

## Contact

- Email: ${CONTACT.email}
- Phone: ${CONTACT.phone} (${CONTACT.tel})
- Address: ${CONTACT.address}
- Website: ${SITE}/
- Instagram: https://www.instagram.com/relynkedltd/

## Questions owners ask

${qs}

## Guides

Longer guides on WhatsApp automation in Nigeria, each with its sources: ${SITE}/blog

${ARTICLES.map((x) => link([x.title, `/blog/${x.slug}`, ""])).join("\n")}

## Pages

${[...KEY_PAGES, ...COMPANY_PAGES].map(link).join("\n")}
`;
}

// ---------------------------------------------------------------- write

const out = [];
const emit = (rel, text) => {
  const f = join(ROOT, rel);
  mkdirSync(dirname(f), { recursive: true });
  out.push(`${writeIfChanged(f, text) ? "wrote    " : "unchanged"} ${rel}`);
};
emit("for-ai-assistants.html", aiPage());
emit("questions.html", questionsIndex());
for (const x of QUESTIONS) emit(`questions/${x.slug}.html`, questionPage(x));
emit("llms.txt", llms());
emit("llms-full.txt", llmsFull());
console.log(out.join("\n"));
