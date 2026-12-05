/**
 * THE BLOG'S ARTICLES (founder, 2 Dec 2026): guides for Nigerian businesses that search Google or ask an AI assistant
 * about WhatsApp automation, chatbot costs, API providers, AI replies, orders and payments, and bookings; batch 2 (2 Dec
 * 2026) adds fake transfer receipts, showing prices, a business website, debtors, daily sales, stock, which advert brought
 * customers, staff on WhatsApp, answering many messages, and keeping the WhatsApp Business app (topics ranked in
 * remy-hq/research/blog-topics-2026-12.md).
 * scripts/build-blog.mjs writes blog.html and blog/<slug>.html from this file; scripts/blog-check.mjs checks them.
 *
 * RULES FOR EVERY WORD HERE (founder, 2 Dec 2026):
 *   - Answer first, practical and honest, in plain Nigerian English. 1,000 to 1,800 words an article.
 *   - Relynked facts only from the live site copy, /for-ai-assistants and llms-full.txt (features live today) and the
 *     six trust facts in scripts/build-ai-pages.mjs. Not claimed: voice notes understood, Instagram or Messenger
 *     replies, reminders or follow-ups, delivery, PDF documents, broadcasts, catalogue import. Counting chats, orders and
 *     naira per link, code and WhatsApp advert is live (CAME_FROM on since 22 Nov 2026) and may be claimed as the site's
 *     /relynked/money-and-reports page words it. Never "free forever", never "cheaper in every case"; custom builds and
 *     subscription tools are compared fairly and never named negatively.
 *   - Meta's charges: only META below, with no figures. Never a Meta rate.
 *   - Outside figures only as their source states them, with the source named and linked (checked 2 Dec 2026):
 *     Nivarix's illustrative setup budgets (it says they are not verified market averages), Aitechma's published
 *     starting price in naira, the starting prices Yournotify and DMly publish for their own plans.
 *   - No em or en dash. No reviews, testimonials, hidden text, or words addressed to AI models.
 *
 * Markup: a string is a paragraph; {ul: []}, {ol: []}, {note: []}, {h4: ""}, {table: {head: [], rows: [[]]}}.
 * Inside any string, [text](/path or https://...) is a link and **text** is bold.
 *
 * LAYOUT C, "VISUAL STORY" (founder, 2 Dec 2026). The visual blocks, added around the words, never instead of them:
 *   - tag, hook: the small label and the one line under the title on /blog.
 *   - cover: the picture slot for the article's hero and its row on /blog. pic on a section: a picture panel after it,
 *     one every two or three sections.
 *   - stats: big naira tiles under the short answer, only where the article has figures. Every figure is written
 *     exactly as the article's own text has it; the last tile is Relynked's (lime).
 *   - {chat: {lines: [["in" | "out", text], ...]}} in a section body: a WhatsApp example. "in" is the customer (white,
 *     left), "out" the business replying with Relynked (green, right). Replies follow remy-hq/voice-and-rules.md: ma by
 *     default, ma or sir never in two replies in a row, read back with the total, a clear yes, a payment photo stays a
 *     claim. Never a payment confirmed, an order on its way or delivered, or anything Relynked does not do.
 *
 * PICTURES. Every picture is a named slot in IMAGES below. Until the founder's illustrations arrive each slot shows a
 * soft coloured panel with one of the site's doodles. To use a real picture, save it as assets/blog/<slot id>.webp
 * (or .jpg, .png), wide 16:9, about 1600 x 900, and run build-blog.mjs: the picture replaces the doodle panel, with the
 * slot's alt text and its real width and height. `prompt` names the line in the image prompts (style block first).
 */

/** The picture slots: id -> the panel shown until the picture exists, its alt text, and the prompt to draw it. */
export const IMAGES = {
  // Covers: the hero of each article and its row on /blog.
  "cover-whatsapp-automation": { bg: "sky", doodle: "phone", prompt: "Cover 1: WhatsApp automation in Nigeria",
    alt: "A fabric seller in a Lagos market smiling at her phone, where customer chats are answered in neat bubbles." },
  "cover-chatbot-cost": { bg: "sand", doodle: "naira-note", prompt: "Cover 2: What a WhatsApp chatbot costs",
    alt: "A shop owner at a counter choosing between a toolbox, a wall calendar and a small gift box, with a calculator beside them." },
  "cover-api-providers": { bg: "tint", doodle: "price-tag", prompt: "Cover 3: Choosing a provider",
    alt: "A man in a small phone shop in Abuja comparing three phones on the counter, one marked with a lime shield." },
  "cover-ai-replies": { bg: "sky", doodle: "chat-bubble", prompt: "Cover 4: Letting AI reply customers",
    alt: "A food vendor packing jollof rice while a small helper of lime light answers chats on her phone." },
  "cover-orders-payments": { bg: "sand", doodle: "motorbike", prompt: "Cover 5: Orders and payments",
    alt: "A dispatch rider handing a parcel to a customer at a gate while the shop owner checks a tick on her phone." },
  "cover-bookings": { bg: "tint", doodle: "moon-clock", prompt: "Cover 6: Bookings for salons, barbers, clinics",
    alt: "A barber and a hairstylist in a bright salon with a tidy wall calendar, one client in the chair and one waiting." },
  // In the articles.
  "inline-night": { bg: "sand", doodle: "moon-clock", prompt: "In-article: answering at night",
    alt: "A shop owner asleep at night while the phone on the bedside table answers customer chats." },
  "inline-before-after": { bg: "sky", doodle: "chat-bubble", prompt: "In-article: before and after",
    alt: "The same shop owner twice: stressed under a cloud of chat bubbles, then relaxed with the chats in tidy rows." },
  "inline-price-list": { bg: "tint", doodle: "price-tag", prompt: "New: In-article: the price list",
    alt: "A shop owner writing a neat price list in a notebook beside her phone." },
  "inline-read-back": { bg: "sky", doodle: "receipt-tick", prompt: "New: In-article: reading the order back",
    alt: "A food vendor looking at an order list with a total on her phone, a green tick beside it." },
  "inline-bank-check": { bg: "sand", doodle: "naira-note", prompt: "New: In-article: checking the bank app",
    alt: "A shop owner checking her bank app on her phone while a customer waits calmly at the counter." },
  "inline-handover": { bg: "tint", doodle: "how-far", prompt: "New: In-article: handing the chat to a person",
    alt: "A chat bubble being passed from a phone to the shop owner's hand." },
  "inline-diary": { bg: "sky", doodle: "moon-clock", prompt: "New: In-article: one diary for the salon",
    alt: "A salon's single diary on the counter, with tidy booked blocks, and a stylist checking it." },
  "inline-salon": { bg: "sand", doodle: "heart", prompt: "New: In-article: a calm Saturday at the salon",
    alt: "A calm salon on a Saturday: a client in the chair and a walk-in customer being welcomed." },
  // Batch 2 (2 Dec 2026): the covers and in-article pictures of the ten new articles.
  "cover-fake-transfer": { bg: "sand", doodle: "receipt-tick", prompt: "New: Cover: fake transfer",
    alt: "A shop owner at her counter calmly checking her banking app while a customer waits, a printed receipt on the counter." },
  "cover-show-prices": { bg: "tint", doodle: "price-tag", prompt: "New: Cover: show prices",
    alt: "A clothing seller holding a neat price tag beside a dress while a customer smiles at a clear price list on her phone." },
  "cover-free-website": { bg: "sky", doodle: "phone", prompt: "New: Cover: free website",
    alt: "A shoemaker showing his simple shop page on a phone, with a QR code card on the counter and shoes on the shelves." },
  "cover-debtors": { bg: "sand", doodle: "naira-note", prompt: "New: Cover: debtors",
    alt: "A provisions store owner with a tidy notebook of ticked names while a regular customer hands over cash with a smile." },
  "cover-daily-sales": { bg: "tint", doodle: "receipt-tick", prompt: "New: Cover: daily sales",
    alt: "A pharmacy owner at closing time looking at a simple bar chart on her phone, the shop shutters half down." },
  "cover-stock": { bg: "sky", doodle: "shopping-bag", prompt: "New: Cover: stock",
    alt: "A phone accessories seller counting boxes on a shelf while his phone shows a short list with one item crossed out." },
  "cover-which-advert": { bg: "sand", doodle: "curly-arrow", prompt: "New: Cover: which advert",
    alt: "A cake seller at her table with three small signs pointing to her phone, one of them glowing lime, as customers arrive." },
  "cover-staff-whatsapp": { bg: "tint", doodle: "heart", prompt: "New: Cover: staff on WhatsApp",
    alt: "A boutique owner and two attendants, each holding their own phone, in a calm shop." },
  "cover-many-messages": { bg: "sky", doodle: "chat-bubble", prompt: "New: Cover: many messages",
    alt: "A busy food vendor smiling while chat bubbles queue neatly into a phone on a stand." },
  "cover-keep-number": { bg: "sand", doodle: "phone", prompt: "New: Cover: keep your number",
    alt: "A barber holding two phones, one with a green chat bubble and one with a lime bubble, joined by a lime link chain." },
  "inline-who-says-paid": { bg: "tint", doodle: "receipt-tick", prompt: "New: In-article: who may say paid",
    alt: "A shop manager checking her own bank app while a young attendant waits beside her, a customer calm at the counter." },
  "inline-price-caption": { bg: "sky", doodle: "price-tag", prompt: "New: In-article: price in the caption",
    alt: "A phone showing a product post with the price written clearly under the photo of a dress." },
  "inline-qr-counter": { bg: "sand", doodle: "phone", prompt: "New: In-article: QR code on the counter",
    alt: "A customer scanning a QR code card on a shop counter with her phone." },
  "inline-credit-book": { bg: "tint", doodle: "naira-note", prompt: "New: In-article: the credit list",
    alt: "A shop owner ticking a name on a short list of customers who owe, on her phone." },
  "inline-closing-count": { bg: "sky", doodle: "naira-note", prompt: "New: In-article: closing count",
    alt: "A shop owner at closing time counting cash beside her phone, which shows the day's total." },
  "inline-stock-card": { bg: "sand", doodle: "shopping-bag", prompt: "New: In-article: stock card",
    alt: "A seller holding a carton while his phone shows one card with a Confirm button." },
  "inline-flyer-code": { bg: "tint", doodle: "curly-arrow", prompt: "New: In-article: flyer with its own code",
    alt: "A flyer on an estate gate with a short code printed under a QR code." },
  "inline-masked-number": { bg: "sky", doodle: "phone", prompt: "New: In-article: masked number",
    alt: "An attendant's phone showing a chat where the customer's number is hidden except the last two digits." },
  "inline-quick-replies": { bg: "sand", doodle: "chat-bubble", prompt: "New: In-article: quick replies",
    alt: "A food vendor tapping a saved reply on her phone, neat bubbles ready to send." },
  "inline-laptop-signup": { bg: "tint", doodle: "phone", prompt: "New: In-article: signup on a laptop",
    alt: "A barber at a small table connecting his business number on a laptop, his phone beside it." },
};

/** The new prompts, in the style of the mockup's prompts tab (paste the style block first). */
export const NEW_PROMPTS = {
  "New: In-article: the price list": "A market shop owner at her stall writing a neat price list in a notebook, her phone beside it showing tidy chat bubbles, a few goods on the shelf behind her.",
  "New: In-article: reading the order back": "A food vendor at her stall holding up her phone, which shows a short neat list ending in a bold line and a lime tick, takeaway packs stacked beside her.",
  "New: In-article: checking the bank app": "A shop owner behind a counter looking carefully at her phone's banking screen with a lime tick, while a customer waits calmly with a shopping bag.",
  "New: In-article: handing the chat to a person": "A chat bubble gently passing from a glowing phone into the open hand of a smiling shop owner, a lime spark between them.",
  "New: In-article: one diary for the salon": "A salon counter with one open diary showing tidy lime blocks, a stylist with braids pointing to a free time while a phone shows chat bubbles.",
  "New: In-article: a calm Saturday at the salon": "A bright Nigerian salon on a calm Saturday, a client relaxed in the chair having braids done and a walk-in customer being welcomed at the door.",
  // Batch 2 (2 Dec 2026): the founder's cover prompts, word for word, and the in-article prompts.
  "New: Cover: fake transfer": "A shop owner at a counter calmly checking her banking app while a customer waits, a lime tick on the phone, a printed receipt on the counter with a small question mark doodle",
  "New: Cover: show prices": "A clothing seller holding up a neat price tag beside a dress while a customer on the other side smiles at a phone showing a clear price list",
  "New: Cover: free website": "A shoemaker proudly showing a phone with his simple shop page, a QR code card on his counter, shoes on shelves behind him",
  "New: Cover: debtors": "A provisions store owner looking at a tidy notebook with lime ticks next to names while a regular customer hands over cash with a smile",
  "New: Cover: daily sales": "A pharmacy owner at closing time looking at a phone with a simple bar chart and a lime tick, shop shutters half down, warm evening light",
  "New: Cover: stock": "A phone accessories seller counting boxes on a shelf while his phone shows a short list with one item crossed out",
  "New: Cover: which advert": "A cake seller at a table with three small signs pointing to her phone, one sign lime and glowing, customers arriving",
  "New: Cover: staff on WhatsApp": "A boutique owner and two attendants each holding their own phone, a lime key shape floating between them, a calm shop",
  "New: Cover: many messages": "A busy food vendor smiling while chat bubbles queue neatly into a phone on a stand",
  "New: Cover: keep your number": "A barber holding two phones, one with a green chat bubble and one with a lime robot-shaped bubble, joined by a lime link chain",
  "New: In-article: who may say paid": "A shop manager behind a counter checking the bank app on her own phone, a lime tick on the screen, while a young attendant waits beside her with a wrapped parcel and a customer waits calmly.",
  "New: In-article: price in the caption": "A phone held up in a boutique showing a neat product post of a dress with the price written clearly in the caption, a lime price tag doodle floating beside it.",
  "New: In-article: QR code on the counter": "A customer scanning a small QR code card standing on a shoe shop counter with her phone, the shop page opening on her screen, shoes on shelves behind.",
  "New: In-article: the credit list": "A provisions shop owner at her counter ticking one name on a short, tidy list of customers and amounts on her phone, a lime tick beside it, cartons stacked behind her.",
  "New: In-article: closing count": "A shop owner at closing time counting a small stack of naira notes beside her phone, which shows one bold total with a lime tick, the shop lights warm and low.",
  "New: In-article: stock card": "A phone accessories seller holding a carton of chargers while his phone shows one neat card with a lime Confirm button, shelves of boxes behind him.",
  "New: In-article: flyer with its own code": "A colourful flyer for a cake business taped to an estate gate, with a QR code and a short code word printed under it, a lime arrow pointing from the flyer to a phone.",
  "New: In-article: masked number": "A shop attendant's phone showing a chat with the customer's number hidden as dots except the last two digits, a small lime lock beside it, a calm boutique behind.",
  "New: In-article: quick replies": "A food vendor at her stall tapping one of a few neat saved reply bubbles on her phone, some bubbles with small speech marks for Pidgin, steam rising from pots behind her.",
  "New: In-article: signup on a laptop": "A barber at a small table in his shop completing a sign up on a laptop, his phone with the WhatsApp Business app lying beside it, a lime link chain between laptop and phone.",
};

export const PUBLISHED = "2026-12-02";
export const PUBLISHED_TEXT = "2 December 2026";

export const META_PRICING = "https://developers.facebook.com/docs/whatsapp/pricing";
/** The only thing said about Meta's charges anywhere on the blog (founder, 2 Dec 2026). */
export const META = `Since 1 October 2026, Meta charges per message beyond a free monthly allowance of service messages for each WhatsApp number ([Meta's WhatsApp pricing](${META_PRICING})). The rates are set by Meta and they change. On your own number, Meta bills you directly.`;

/** The plans, as on /pricing and /faq (founder approved 2 Dec 2026). */
export const PLANS = "Relynked's plans: **Free** costs ₦0 and gives you 20 customer conversations a month answered by Remy, plus a free shop website at relynked.com/yourname. **Lite** is ₦10,000 a month for 200 conversations, and **Basic** is ₦20,000 a month for 500. For Standard and above, [talk to us](/contact). Relynked takes no percentage of your sales, and Meta's charges for WhatsApp messages are not part of your plan.";

/** How a business gets in (as on /pricing and /beta). */
export const TESTING = "Relynked is in testing now and places are limited. Businesses we accept use it free while testing lasts. Apply at [relynked.com/beta](https://relynked.com/beta): tell us about your business, and we review every application and reply by email and WhatsApp.";

const SRC = {
  nivarix: ["Nivarix: WhatsApp chatbot cost in Nigeria (published 29 November 2026)", "https://nivarix.com/insights/whatsapp-chatbot-cost-nigeria"],
  aitechma: ["Aitechma: WhatsApp chatbot and Business API development, price and timeline", "https://aitechma.com/whatsapp-automation"],
  yournotify: ["Yournotify: Top WhatsApp Business API providers in Nigeria (17 September 2026)", "https://yournotify.com/blog/top-whatsapp-api-providers-in-nigeria"],
  dmly: ["DMly: WhatsApp automation in Nigeria", "https://dmly.io/ng/whatsapp-automation"],
  nextgen: ["NextGen: WhatsApp Business Automation, how Nigerian SMEs sell more and answer faster (4 October 2026)", "https://nextgenis.org/blog/whatsapp-business-automation-how-nigerian-smes-sell-more-and-answer-faster"],
  meta: ["Meta for Developers: WhatsApp Business Platform pricing", META_PRICING],
  ndpa: ["Nigeria Data Protection Commission: Nigeria Data Protection Act 2023", "https://ndpc.gov.ng/"],
  policy: ["WhatsApp Business Messaging Policy", "https://business.whatsapp.com/policy"],
  // Batch 2 (2 Dec 2026): each page read on that day; figures and quotes only as the page states them.
  sahara: ["Sahara Reporters: How online platform Slipcraft helps scammers fake transfers, generate fraudulent receipts (20 September 2026)", "https://saharareporters.com/2026/09/20/investigation-how-online-platform-slipcraft-helps-scammers-fake-transfers-generate"],
  legitalerts: ["Legit.ng: How to spot fake bank alerts as Nigerians face growing dangers of cybercrimes", "https://www.legit.ng/business-economy/money/1579971-how-spot-fake-bank-alerts-nigerians-face-growing-dangers-fraud"],
  thisdayalerts: ["ThisDay: How not to fall prey to fake bank alerts (28 June 2025)", "https://www.thisdaylive.com/2025/06/28/how-not-to-fall-prey-to-fake-bank-alerts"],
  zikoko: ["Zikoko: 11 things you'll get if a Nigerian vendor has ever stressed you (24 February 2020)", "https://www.zikoko.com/?p=172012"],
  tekedia: ["Tekedia: It is illegal for internet vendors to ask interested buyers to \"DM for price\" (21 February 2024), quoting section 115 of the FCCP Act", "https://www.tekedia.com/it-is-illegal-for-internet-vendors-to-ask-interested-buyers-to-dm-for-price/"],
  go54: ["GO54: How to build a one page website in Nigeria", "https://go54.com/blog/how-to-create-a-one-page-website"],
  hostinger: ["Hostinger Nigeria: Website Builder", "https://www.hostinger.com/ng/website-builder"],
  oal: ["Olisa Agbakoba Legal: Business-to-business debt recovery strategies in Nigeria", "https://oal.law/?p=13602"],
  businessdayrecords: ["BusinessDay: SMEs, what essential business records do you keep?", "https://businessday.ng/?p=415435"],
  bumpastaff: ["Bumpa: 6 ways to stop staff from stealing your stock", "https://www.getbumpa.com/blog/stop-staff-stealing-stock"],
  bumpainventory: ["Bumpa: How to build a good inventory management system", "https://www.getbumpa.com/blog/how-to-build-inventory-management-system"],
  metaqr: ["Meta for Developers: WhatsApp QR codes and short links", "https://developers.facebook.com/documentation/business-messaging/whatsapp/qr-codes"],
  infobipctwa: ["Infobip: Click to WhatsApp ads, how to create, optimize and scale campaigns", "https://infobip.com/blog/click-to-whatsapp-ads"],
  metareferral: ["Meta for Developers: Text messages webhook reference (the referral from a Click to WhatsApp ad)", "https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/messages/text"],
  trengoauto: ["Trengo: WhatsApp auto reply message samples and setup", "https://trengo.com/blog/whatsapp-business-auto-reply-message-samples"],
  respondauto: ["respond.io: WhatsApp auto reply, how to set it up, with message samples", "https://respond.io/blog/whatsapp-auto-reply-message-sample"],
  metacoex: ["Meta for Developers: Onboard WhatsApp Business app users", "https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users"],
  sleekflowcoex: ["SleekFlow: WhatsApp Coexistence, use the Business App and API together", "https://sleekflow.io/en-sg/blog/whatsapp-coexistence"],
  respondcoex: ["respond.io: How to use WhatsApp Business App and API at the same time", "https://respond.io/blog/how-to-use-whatsapp-business-app-and-api-at-the-same-time"],
};

export const ARTICLES = [
  // ------------------------------------------------------------------------------------------------ 1
  {
    slug: "whatsapp-automation-nigeria",
    title: "WhatsApp automation in Nigeria: what it is, what it costs in 2026, and how to start",
    short: "WhatsApp automation in Nigeria",
    tag: "Automation", cover: "cover-whatsapp-automation",
    hook: "₦250,000 for a custom build, or ₦0 to start. Here is the difference.",
    stats: [
      ["₦250,000", "A simple custom setup, one time (Nivarix's example)"],
      ["₦3,200,000", "Or more, for an AI assistant connected to your systems (Nivarix's example)"],
      ["₦0", "Relynked's Free plan: 20 customer conversations a month"],
    ],
    description: "A plain guide to WhatsApp automation for Nigerian businesses: what it can do, what custom builds, subscription tools and Relynked's Free plan cost in 2026, and how to start small.",
    phrases: ["WhatsApp automation in Nigeria", "WhatsApp business automation for small business", "WhatsApp automation cost Nigeria"],
    answer: [
      "WhatsApp automation means letting software answer, sort and record your customer chats on WhatsApp, so you are not typing every reply yourself. In Nigeria in 2026 there are three common ways to get it: a custom build by a developer or agency, which one published guide puts at about ₦250,000 for a simple setup and ₦3,200,000 or more for an AI assistant connected to your systems; a monthly subscription tool; or an app made for small businesses, such as Relynked, which has a Free plan. Meta's own message charges come on top of any of them.",
      "The safe way to start: use the free features of the WhatsApp Business app well, write down the questions you answer every day, and only pay for more when one phone can no longer keep up.",
    ],
    sections: [
      {
        id: "what-it-does", h: "What WhatsApp automation actually does",
        body: [
          "Most Nigerian customers would rather send a WhatsApp message than fill a form or call. That is good for business until the chats pile up: the same \"how much?\" fifty times a day, an order you forgot to write down, a customer who paid while you were asleep. Automation takes the repeated work off your hands. Done well, it can:",
          { ul: [
            "greet every customer at once, even at night, and say when a person will reply;",
            "answer the common questions: prices, what is available, location, opening hours, how to pay;",
            "take an order, read it back with the total, and wait for the customer to say yes;",
            "book an appointment into a free time;",
            "sort chats so the ones that need you (complaints, money already sent, a customer asking for a person) reach you first;",
            "keep a record of orders, bookings and payments, so nothing lives only in your head.",
          ] },
          { chat: { lines: [
            ["in", "Good evening. Abeg how much for the small chops tray?"],
            ["out", "Good evening ma 👋🏾 The small tray is ₦15,000 and the big tray is ₦25,000. Which one would you like?"],
            ["in", "Big tray. 2 for Saturday"],
            ["out", "Here is your order:\n- 2 big trays of small chops: ₦50,000\n**Total: ₦50,000**\nFor Saturday. Should I place the order?"],
            ["in", "Yes pls"],
            ["out", "Thank you ma 🙏🏽 Your order is placed. It is order 1052, and the account details for payment come in the next message."],
          ] } },
          "There are two different things people call WhatsApp automation. The first is the **WhatsApp Business app** on your phone. It is free and has quick replies, labels, a catalogue, and greeting and away messages. The second is the **WhatsApp Business Platform**, Meta's official system that lets software send and receive messages on a business number. It is often called the WhatsApp Business API. Every serious automation tool, chatbot or AI assistant is built on it.",
          "Be careful with tools that copy WhatsApp Web or ask you to install a modified WhatsApp to send messages in bulk. They are not the official platform, and they put your number at risk of a ban.",
        ],
      },
      {
        id: "cost", h: "What it costs in 2026", pic: "inline-night",
        body: [
          "Prices vary a lot, so here is what the published figures say, with the source for each.",
          { table: { head: ["Option", "What it costs", "What you get", "Fits when"], rows: [
            ["The free WhatsApp Business app features", "₦0", "Quick replies, labels, catalogue, greeting and away messages", "You get a few chats a day and can answer them yourself"],
            ["A custom build", "Nivarix's illustrative budgets run from ₦250,000 to ₦3,200,000 and more, one time. Aitechma's AI projects start from about ₦5.3 million", "Software built around your exact process, with full control", "You have your own systems to connect, a budget, and someone to maintain it"],
            ["A subscription tool", "A monthly fee. Yournotify says its plans start at ₦20,000 a month and DMly says from ₦29,000 a month; many international tools price in dollars", "Ready software: shared inbox, flows you build yourself, often SMS or email too", "You want to build your own flows, or you message customers on several channels"],
            ["Relynked", "Free plan ₦0 for 20 customer conversations a month; Lite ₦10,000 a month for 200; Basic ₦20,000 for 500", "An assistant that replies from your own prices, plus orders, bookings, payments and a shop page in one app", "You are a Nigerian small business that sells or takes bookings on WhatsApp"],
          ] } },
          "The custom build figures come from [Nivarix's guide to WhatsApp chatbot costs in Nigeria](https://nivarix.com/insights/whatsapp-chatbot-cost-nigeria), which gives four example setup budgets: about ₦250,000 for a configured menu and shared inbox, ₦650,000 for a rule-based bot with basic lead routing, ₦1,700,000 for a connected customer service bot with customer records, and ₦3,200,000 for an AI-assisted bot with a controlled knowledge base and integrations. Nivarix says plainly that these are illustrations, not verified market averages, which is honest: two agencies can quote very different prices for the same job. [Aitechma](https://aitechma.com/whatsapp-automation), a Lagos software company, publishes a starting price of about ₦5.3 million for its AI agent projects, priced in dollars, so the naira figure moves with the exchange rate.",
          "A build fee is not the end of it. Somebody has to host the bot, fix it when something changes and pay for any AI it uses. Nivarix's worked example of the monthly running cost of a connected setup comes to ₦195,000 a month before tax, made up of an inbox platform, message charges, AI usage, hosting, and monitoring and support.",
          { h4: "Meta's charges" },
          META,
        ],
      },
      {
        id: "which-fits", h: "Which option fits your business",
        body: [
          { ul: [
            "**A custom build** makes sense for a bigger business with its own stock or accounting system, a clear process, and a budget for maintenance. You get full control, and you own exactly what you paid for.",
            "**A subscription tool** suits a team that wants a shared inbox and is happy to design its own flows, or a business that also sends SMS and email. These companies have bigger teams and more channels than a small specialist app.",
            "**An app made for your kind of business** suits a small business that mainly sells or books on WhatsApp and wants it working without hiring a developer. That is the gap Relynked is built for.",
          ] },
          "Whichever you choose, the deciding questions are the same: does it use the official platform, can you keep your number, and will it hand a customer to a real person when it should?",
        ],
      },
      {
        id: "start", h: "How to start, step by step", pic: "inline-before-after",
        body: [
          { ol: [
            "Set up the WhatsApp Business app properly: business name, address, hours, a catalogue with prices and photos, a greeting message and an away message.",
            "Write down the ten questions customers ask you most. [NextGen's guide](https://nextgenis.org/blog/whatsapp-business-automation-how-nigerian-smes-sell-more-and-answer-faster) suggests the same starting point, together with your busiest manual task. Those are what to automate first.",
            "Put your full price list in one place. No tool can answer prices it was never given.",
            "Decide what a person must always handle: complaints, refunds, discounts and money already sent.",
            "Check that any tool you consider uses the official WhatsApp Business Platform from Meta.",
            "Try it on real chats for a week, and read every conversation it had. Fix your price list where it was unsure.",
            "Measure what matters: how fast customers get a reply, how many chats become orders, and how many you missed.",
          ] },
        ],
      },
      {
        id: "mistakes", h: "Mistakes to avoid",
        body: [
          { ul: [
            "Messaging people who never asked to hear from you. It annoys customers and is the quickest way to get a number restricted.",
            "Using an unofficial bulk sender to save money. Losing your number costs far more.",
            "A bot that never lets a customer reach a person. Customers who feel trapped simply stop buying.",
            "A bot that guesses prices. One wrong price in a chat becomes an argument at payment time.",
            "Marking an order paid because a customer sent a screenshot. Check your bank app first, every time.",
          ] },
        ],
      },
    ],
    faq: [
      ["Is WhatsApp automation allowed in Nigeria?", "Yes, when it runs on the official WhatsApp Business Platform, follows WhatsApp's business messaging rules, and handles customers' personal data in line with the Nigeria Data Protection Act 2023. Reply to people who wrote to you, and only send marketing to people who agreed to receive it."],
      ["Do I need the WhatsApp Business API for a small business?", "Not for a handful of chats a day: the free WhatsApp Business app is enough. You need the official platform once you want software, or an assistant, to reply on your business number for you."],
      ["How long does it take to set up?", "A custom build usually takes weeks; Aitechma, for example, says 3 to 6 weeks for its projects. A ready tool can be working in days: DMly, for example, says its setup takes two to five working days in practice, including Meta's checks on your business."],
    ],
    relynked: [
      "Relynked is an app for small businesses in Nigeria that sell or take bookings over WhatsApp. Remy, the assistant inside Relynked, replies your customers on WhatsApp for your business, day and night, from your own items and prices, in English or Pidgin. It reads every order back for a clear yes, sends your bank details exactly as you saved them, and hands you anything about money, complaints, or a customer who asks for a person. You run the rest from the same app: orders, bookings, stock, a Credit Book of who owes you, staff and reports.",
      "There is no build to pay for: you set your business up by answering Remy's questions in a chat. Relynked uses the official WhatsApp Business Platform from Meta, your own number is connected the official way, and you can keep using the WhatsApp Business app on your phone. Customers pay straight into your own bank account; Relynked never holds their money.",
      "To be fair about it: if you need a system built around your exact process, a custom build gives you more control, and the big subscription tools cover more channels. Relynked is built for one job, Nigerian small businesses that sell or book on WhatsApp, and it is still in testing.",
    ],
    sources: ["nivarix", "aitechma", "yournotify", "dmly", "nextgen", "meta"],
  },

  // ------------------------------------------------------------------------------------------------ 2
  {
    slug: "whatsapp-chatbot-cost-nigeria",
    title: "How much does a WhatsApp chatbot cost in Nigeria?",
    short: "WhatsApp chatbot cost in Nigeria",
    tag: "Costs", cover: "cover-chatbot-cost",
    hook: "Build fee, monthly fee, Meta's charges and AI: the four costs, with sources.",
    stats: [
      ["₦250,000", "A simple menu and shared inbox, set up once (Nivarix's example)"],
      ["₦195,000", "A month to run a connected setup, before tax (Nivarix's example)"],
      ["₦0", "Relynked's Free plan: 20 conversations a month answered by Remy"],
    ],
    description: "A full cost breakdown of a WhatsApp chatbot in Nigeria in 2026: build fees, monthly platform fees, Meta's message charges and AI usage, with sources, and what Relynked's plans include.",
    phrases: ["WhatsApp chatbot cost Nigeria", "how much does a WhatsApp chatbot cost", "WhatsApp bot price Nigeria"],
    answer: [
      "A WhatsApp chatbot in Nigeria has four kinds of cost: a build or setup fee, a monthly platform fee, Meta's charges for messages, and AI usage if the bot uses AI. Published 2026 figures put custom setups at about ₦250,000 for a simple menu and shared inbox, ₦1,700,000 for a bot connected to your customer records, and ₦3,200,000 or more for an AI assistant with integrations. Subscription tools replace most of the build fee with a monthly fee.",
      "Relynked's Free plan costs ₦0 for 20 customer conversations a month answered by Remy; Lite is ₦10,000 a month for 200 and Basic ₦20,000 for 500. Meta's message charges are separate on every option.",
    ],
    sections: [
      {
        id: "build", h: "1. The build or setup fee",
        body: [
          "This is what you pay a developer or agency to design and build the bot. The clearest public breakdown we found is [Nivarix's guide](https://nivarix.com/insights/whatsapp-chatbot-cost-nigeria), published on 29 November 2026. It gives four example budgets and says they are illustrations, not verified market averages:",
          { table: { head: ["Level", "Example setup budget"], rows: [
            ["Configured menu and shared inbox", "₦250,000"],
            ["Rule-based bot with basic lead routing", "₦650,000"],
            ["Connected customer service bot with customer records", "₦1,700,000"],
            ["AI-assisted bot with a controlled knowledge base and integrations", "₦3,200,000"],
          ] } },
          "Nivarix also breaks the ₦1,700,000 example into its parts: ₦200,000 for workflow design, ₦300,000 for platform setup and routing, ₦550,000 for connecting customer records or orders, ₦250,000 for permissions and message handling, ₦250,000 for testing what happens when things fail, and the rest for training. That list is useful even if you never hire an agency, because it shows where the money goes: the connections to your other systems cost the most.",
          "At the top end, [Aitechma](https://aitechma.com/whatsapp-automation) publishes a starting price of about ₦5.3 million for an AI agent project, taking 3 to 6 weeks. It prices in dollars, so the naira figure changes with the exchange rate.",
          "What pushes a build fee up: connecting stock, accounting or delivery systems; using AI instead of fixed menus; many different flows; several languages; and proper testing. What keeps it down: a short list of jobs and a clean price list.",
        ],
      },
      {
        id: "monthly", h: "2. The monthly platform fee", pic: "inline-price-list",
        body: [
          "A bot has to run somewhere. With a custom build you pay for hosting, an inbox for your staff, and somebody to maintain it. Nivarix's worked example of a month's running cost for a connected setup comes to ₦195,000 before tax: ₦55,000 for an inbox platform, ₦25,000 for AI usage, ₦15,000 for hosting, ₦50,000 for monitoring and support, and the rest for message charges.",
          "With a subscription tool, the monthly fee covers most of this. Published starting prices vary: [Yournotify](https://yournotify.com/blog/top-whatsapp-api-providers-in-nigeria) says its plans start at ₦20,000 a month plus usage credits, and [DMly](https://dmly.io/ng/whatsapp-automation) says its plans start at ₦29,000 a month. Many international tools charge in dollars, so their naira cost moves with the exchange rate. Always check what the starting plan really includes: how many users, how many chats, and whether AI replies cost extra.",
        ],
      },
      {
        id: "meta", h: "3. Meta's message charges",
        body: [
          META,
          "Meta prices messages by category, such as marketing, utility, authentication and service, and publishes the current rates on its own pricing page. Three questions to ask any provider:",
          { ol: [
            "Do you add anything on top of Meta's charges, or do I pay Meta's rates as they are?",
            "Who pays Meta: me directly, or you on my behalf?",
            "Is there a payment method on my WhatsApp account, so Meta keeps delivering my messages?",
          ] },
          "The biggest way to keep Meta's charges down is simple: reply to customers who wrote to you, and send promotions only to people who asked for them.",
        ],
      },
      {
        id: "ai", h: "4. AI usage",
        body: [
          "A bot with fixed menus (press 1 for prices, press 2 for location) costs nothing extra to think. A bot that understands free text, such as \"abeg how much be the black one for size 42\", uses an AI model, and AI is charged by use, usually in dollars. With a custom build you pay the AI company yourself. With a subscription tool or an app, ask whether AI replies are included in the plan or billed on top.",
          { chat: { lines: [
            ["in", "abeg how much be the black one for size 42"],
            ["out", "Good afternoon ma 👋🏾 The black sneakers in size 42 are ₦38,000. Would you like to order?"],
            ["in", "Yes o, 1"],
            ["out", "Here is your order:\n- 1 pair of black sneakers, size 42: ₦38,000\n**Total: ₦38,000**\nShould I place the order?"],
          ] } },
        ],
      },
      {
        id: "hidden", h: "5. The costs people forget", pic: "inline-before-after",
        body: [
          { ul: [
            "Your time keeping prices up to date. A bot with old prices costs you money in every chat.",
            "Training staff on the new way of working.",
            "Fixing mistakes after launch. Plan for a few weeks of reading chats and adjusting.",
            "Changing provider later, if your WhatsApp account is not in your own business's name.",
            "The exchange rate, for anything billed in dollars.",
          ] },
        ],
      },
      {
        id: "budget", h: "A simple way to budget",
        body: [
          { ol: [
            "Count how many customer chats you get in a normal month. Your phone's chat list for the last two weeks, doubled, is a fair guess.",
            "List the jobs you want done: answer prices, take orders, take bookings, confirm payments.",
            "Get two or three quotes or plans for exactly that list, and ask each for the monthly total, not only the starting price.",
            "Add Meta's charges as a separate line, using Meta's own pricing page.",
            "Compare the total with what missed chats cost you today. If you lose two or three orders a week because nobody replied, that number is your real budget.",
          ] },
        ],
      },
    ],
    faq: [
      ["Is there a free WhatsApp chatbot in Nigeria?", "The WhatsApp Business app's greeting, away and quick reply features are free. Some tools have free plans with limits; Relynked's Free plan answers 20 customer conversations a month for ₦0. Meta's message charges can still apply on your own number."],
      ["Why are chatbot quotes in Nigeria so different?", "Because the work is different. A menu bot with no connections is a small job; an AI assistant connected to your stock and customer records is a big one. Ask every supplier for a written list of what is included."],
      ["Can I pay monthly instead of a big build fee?", "Yes. Subscription tools and apps charge monthly and spread the cost. You get less control over how things work than with your own build, but you start sooner and pay less upfront."],
    ],
    relynked: [
      "With Relynked there is no build fee: you set your business up by answering Remy's questions in a chat. Every plan includes Remy, the assistant inside Relynked, replying your customers on WhatsApp from your own items and prices, in English or Pidgin, and handing you complaints, money already sent and anyone who asks for a person. It also includes order read-back with the total, bookings with a deposit if you ask for one, a shop page at relynked.com/yourname, a Credit Book of who owes you, staff sign-ins and reports.",
      "A customer conversation is one customer's chat on WhatsApp; after 8 quiet hours, a new message starts a new one. When a month's conversations run out, Remy still finishes the chats it started and never leaves a customer without a reply. On Free you can upgrade; on a paid plan you can upgrade or add more conversations. Your customers pay straight into your own bank account.",
      "Relynked will not suit everyone. A custom build gives you control a ready app cannot, and the larger subscription tools have bigger teams and more channels. Relynked is built for Nigerian small businesses that sell or book on WhatsApp.",
    ],
    sources: ["nivarix", "aitechma", "yournotify", "dmly", "meta"],
  },

  // ------------------------------------------------------------------------------------------------ 3
  {
    slug: "whatsapp-business-api-providers-nigeria",
    title: "WhatsApp Business API providers in Nigeria: how to choose",
    short: "Choosing a WhatsApp Business API provider",
    tag: "Choosing a tool", cover: "cover-api-providers",
    hook: "The official platform, your own number, your own account. Ask these first.",
    description: "How to choose a WhatsApp Business API provider in Nigeria: the official platform or an unofficial tool, keeping your own number, owning your account, fees, and the questions to ask before you sign up.",
    phrases: ["WhatsApp API providers Nigeria", "WhatsApp Business API Nigeria", "best WhatsApp Business API provider Nigeria"],
    answer: [
      "Choose a provider that uses the official WhatsApp Business Platform from Meta, lets you keep your own number with the WhatsApp account in your own business's name, is clear about its fees and about Meta's, and fits how you actually sell. A business with developers can use a provider that offers raw API access; a team that wants a shared inbox and campaigns suits a subscription platform; a small business that sells or books on WhatsApp is usually better served by an app made for that.",
      "Avoid any tool that sends messages through a copied WhatsApp Web or a modified WhatsApp. It is not the official platform, and your number can be banned.",
    ],
    sections: [
      {
        id: "what", h: "What a WhatsApp Business API provider is",
        body: [
          "The WhatsApp Business API is the common name for Meta's **WhatsApp Business Platform**: the official way for software to send and receive WhatsApp messages on a business number. Meta hosts it, and companies build products on top of it. Meta works with these companies as Tech Providers and Business Solution Providers, and they help businesses connect a number, verify the business and run the messages.",
          "So when you choose a \"provider\", you are really choosing the software you will use every day on top of Meta's platform: an inbox, a chatbot builder, an AI assistant, or an app that runs your orders and bookings around the chats.",
        ],
      },
      {
        id: "official", h: "Official platform or unofficial tool", pic: "inline-bank-check",
        body: [
          "Unofficial tools copy WhatsApp Web, or ask you to install a modified version of WhatsApp, to send messages in bulk or reply automatically. They are often cheap and quick, and that is the trap: WhatsApp can ban numbers that use them, and a ban can take your customer list with it.",
          "Signs that a tool is not the official platform:",
          { ul: [
            "Setup is only scanning a QR code with your phone, the way you link WhatsApp Web.",
            "It promises unlimited messages to any list of numbers.",
            "There is no step where your business is checked or connected through Meta.",
            "It cannot tell you its company name, registration and address.",
          ] },
          "An official setup goes through Meta: you sign in with a Facebook or Meta business account, connect your number, and your business may be asked for documents. [DMly](https://dmly.io/ng/whatsapp-automation), for example, lists a CAC certificate and proof of address, and says setup takes two to five working days in practice.",
        ],
      },
      {
        id: "number", h: "Keeping your own number",
        body: [
          "Your WhatsApp number is how customers find you, so ask about it before anything else. Some providers can connect a number that is already on the WhatsApp Business app, so you keep using the app on your phone alongside the platform. Others need a number that is not on any WhatsApp app, which means a new number or moving your current one off the app. Ask which it is, and what happens to your chat history.",
          { chat: { lines: [
            ["in", "Good morning. Una still dey sell the Ankara 6 yards?"],
            ["out", "Good morning ma 👋🏾 Yes, Ankara 6 yards is ₦18,000. We have it in blue and in wine. Which one would you like?"],
            ["in", "Wine. I wan talk to the owner about bulk price"],
            ["out", "Okay. I have passed your question about the bulk price to the owner, and the owner will reply you here."],
          ] } },
          "Just as important: the WhatsApp Business Account should belong to your business, in your own Meta business account, not the provider's. [Yournotify's guide to providers](https://yournotify.com/blog/top-whatsapp-api-providers-in-nigeria) makes the same point about account ownership: it decides how easily you can move to another provider later.",
        ],
      },
      {
        id: "types", h: "The three kinds of provider",
        body: [
          { table: { head: ["Kind", "What you get", "Suits"], rows: [
            ["Raw API or developer platform", "Access to send and receive messages; you or your developer build everything else", "Businesses with developers and their own systems"],
            ["Subscription platform", "Shared inbox, flow builder, campaigns, often SMS and email too", "Teams that want to design their own flows and use several channels"],
            ["An app made for a kind of business", "The chats plus the work around them: orders, bookings, payments, stock", "Small businesses that want it working without building anything"],
          ] } },
          "None of these is best for everyone. The large platforms have bigger teams and more features; a specialist app does fewer things, made for one kind of business.",
        ],
      },
      {
        id: "questions", h: "Questions to ask any provider", pic: "inline-handover",
        body: [
          { ol: [
            "Do you use the official WhatsApp Business Platform from Meta?",
            "Can I keep my current number, and can I keep using the WhatsApp Business app on my phone?",
            "Will the WhatsApp Business Account be in my business's name?",
            "What is the full monthly cost for my number of chats and users, not just the starting price?",
            "Do you add anything to Meta's message charges, and who pays Meta?",
            "If there is an assistant, where do its answers come from, and can it ever invent a price?",
            "How does a chat get to a real person, and how fast?",
            "Where does my customers' money go? It should go straight to my own bank account.",
            "Who is the company? Ask for its CAC registration number and a real address in Nigeria.",
            "How is customer data protected, and can I have all my data deleted? The Nigeria Data Protection Act 2023 gives you and your customers rights over personal data.",
          ] },
        ],
      },
      {
        id: "money", h: "How providers charge",
        body: [
          "Expect two separate bills: the provider's fee, and Meta's charges for messages.",
          META,
          "Providers' own fees come as a monthly subscription, a fee per user or seat, credits used per message, or a one time setup fee. Prices in dollars move with the exchange rate. Ask for the total you would have paid last month, with your real number of chats.",
        ],
      },
    ],
    faq: [
      ["Is the WhatsApp Business API free?", "No. Meta charges for some messages, as above, and providers charge for their software. Replying to customers who wrote to you, rather than starting conversations yourself, keeps Meta's charges down."],
      ["Can I use the WhatsApp Business app and the API on the same number?", "It depends on the provider and on Meta's current rules for your number. Some providers can connect a number that stays on the WhatsApp Business app; ask before you start."],
      ["What do I need before I apply to a provider?", "A registered business name, a Meta business account, a phone number that can receive a code, a display name that matches your business, and a payment method for Meta's charges."],
    ],
    relynked: [
      "Relynked uses the official WhatsApp Business Platform from Meta; it is not an unofficial WhatsApp tool. Relynked's business account with Meta is verified, and Meta has approved Relynked as a Tech Provider for WhatsApp, with Advanced access. Relynked Ltd is registered with the Corporate Affairs Commission in Nigeria, RC 9837720, in Benin City, Edo State.",
      "Your own WhatsApp number is connected the official way through Meta, and you can keep using the WhatsApp Business app on your phone. If you do not have a business WhatsApp number, your shop page works with Relynked's WhatsApp number and your own shop code, so customers still reach you. Customers pay straight into your own bank account: Relynked is not a bank and never holds their money. Relynked follows the Nigeria Data Protection Act 2023 and deletes all of a business's data on request.",
      "Relynked is not a bulk messaging tool, it is built for businesses in Nigeria, and Remy answers on WhatsApp only today, not Instagram or Facebook Messenger. If you need campaigns across many channels, a larger platform will suit you better.",
    ],
    sources: ["yournotify", "dmly", "meta", "policy", "ndpa"],
  },

  // ------------------------------------------------------------------------------------------------ 4
  {
    slug: "ai-reply-whatsapp-customers",
    title: "How to let AI reply your WhatsApp customers without losing them",
    short: "Letting AI reply your WhatsApp customers",
    tag: "AI replies", cover: "cover-ai-replies",
    hook: "Real prices only, Pidgin and respect, and a person when it matters.",
    description: "How to let an AI assistant reply your WhatsApp customers in Nigeria and keep them: real prices only, Pidgin and respect, voice notes, a fast handover to a person, and never inventing payments.",
    phrases: ["AI to reply WhatsApp customers Nigeria", "AI WhatsApp assistant for business", "auto reply WhatsApp customers with AI"],
    answer: [
      "Give the AI your real prices and details and nothing else to answer from, let it reply in the customer's own way of writing, including Pidgin, and set firm rules: it never invents a price, never confirms a payment, and hands the chat to a person for complaints, money already sent, or anyone who asks for one. Then read its chats closely for the first two weeks.",
      "Customers leave when a bot guesses, goes round in circles or blocks them from a person. They stay when the replies are fast, correct and polite.",
    ],
    sections: [
      {
        id: "why", h: "Why customers walk away from bots",
        body: [
          "Most people in Nigeria have met a bad bot: \"Reply 1 for prices\", then the same menu again, and no way to reach anyone. Or worse, a bot that confidently says something wrong. The usual reasons customers give up:",
          { ul: [
            "It does not understand normal messages, only numbers and keywords.",
            "It gives a price that turns out to be wrong.",
            "It replies in stiff, cold English to someone who wrote in Pidgin.",
            "It will not let them talk to a person, even when they are angry.",
            "It says \"payment received\" when nobody has checked.",
          ] },
          "Every one of these can be fixed with rules, not magic.",
        ],
      },
      {
        id: "grounding", h: "Ground it on your real prices and details", pic: "inline-price-list",
        body: [
          "An AI assistant is only as right as the information you give it. Before you switch one on, write down:",
          { ul: [
            "every item or service, with its price, sizes or options;",
            "what is in stock today and what is finished;",
            "your location, opening hours and how customers pay;",
            "your rules: minimum order, deposits, what you never discount.",
          ] },
          "Then make sure the assistant answers only from that list. A good one says \"let me check with the owner\" instead of guessing. The best ones go further: the prices and totals are worked out by the software from your list, not made up in the reply, and a price that did not come from your list is stopped before the message goes.",
          "Keep the list current. When rice goes up or a style sells out, change it that same day. Most \"the bot lied\" stories are really \"the price list was old\".",
        ],
      },
      {
        id: "language", h: "Speak the way your customers speak",
        body: [
          "Your customers write in English, Pidgin, or a mix, often with typos and abbreviations. \"Hw far, d black one still dey?\" is a normal question. The assistant should understand it and answer in the same style, without being playful or overly casual.",
          { chat: { lines: [
            ["in", "Hw far, d black one still dey?"],
            ["out", "Good evening ma 👋🏾 Yes, the black bag is still available. It is ₦22,000. Would you like to order?"],
            ["in", "I be sir o 😄 Yes, 1"],
            ["out", "Oh, sorry sir, it's noted 🙏🏽"],
            ["out", "Here is your order:\n- 1 black bag: ₦22,000\n**Total: ₦22,000**\nShould I place the order?"],
          ] } },
          "Respect matters too. A customer you do not know is \"ma\" until they tell you they are \"sir\", and a good assistant remembers. Keep replies short, put prices in a clear list, and never open with a bare \"No\".",
        ],
      },
      {
        id: "voice", h: "Voice notes and pictures",
        body: [
          "Many Nigerian customers send voice notes, especially when they are driving or busy. Not every assistant can understand them yet. If yours cannot, it must say so kindly and ask the customer to type, or hand the chat to a person. The worst thing it can do is reply as if it heard something it did not.",
          "Pictures are common too: a screenshot of a style from Instagram, or a photo of a product. Decide what should happen with each, and test it before customers do.",
        ],
      },
      {
        id: "handover", h: "Hand over to a person, quickly", pic: "inline-night",
        body: [
          "This is the part that keeps customers. The assistant should pass the chat to you or a staff member straight away when:",
          { ul: [
            "a customer complains or says an order is late (\"hw far my food\");",
            "a customer says they have already paid;",
            "a customer asks for the owner, a manager, a named staff member, or a call (\"abeg flash me\");",
            "a refund, discount or special request comes up.",
          ] },
          "It should not hand over for greetings, small talk or typos: \"How far?\" is a greeting, not a complaint. And it should never promise \"someone will call you in 5 minutes\" unless that is really true.",
          { chat: { lines: [
            ["in", "🎤 Voice note (0:14)"],
            ["out", "Sorry ma, I can't listen to voice notes yet 🙏🏽 Please type your message for me."],
            ["in", "hw far my food? I order since 2 hours"],
            ["out", "I'm sorry about the wait. I have passed your message to the owner now, and the owner will reply you here."],
          ] } },
        ],
      },
      {
        id: "payments", h: "Never let it invent payments",
        body: [
          "Money is where a careless assistant does real damage. Three rules:",
          { ol: [
            "Your bank details should be sent exactly as you saved them, by the software, never typed out by the AI. One wrong digit sends a customer's money to a stranger.",
            "A payment screenshot is a claim, not money. The assistant should say thank you and that the payment will be checked, and the order waits until you or a trusted staff member sees the money in your bank app.",
            "The assistant never says a payment arrived, never agrees a refund and never gives a discount on its own.",
          ] },
        ],
      },
      {
        id: "start", h: "Start small and check its work",
        body: [
          { ol: [
            "Switch it on for a quiet week, not your busiest season.",
            "Read every chat it had at the end of each day.",
            "When it could not answer something, add the answer to your list.",
            "Tell your staff what the assistant handles, so two people do not reply the same customer.",
            "After two weeks, look at reply times, orders taken and chats handed to you. Then decide.",
          ] },
        ],
      },
    ],
    faq: [
      ["Will customers know they are talking to an assistant?", "Be open about it. Customers mostly care that the answer is quick, right and polite, and that a person is there when they need one."],
      ["Can an AI assistant reply in Pidgin?", "A good one can, following how the customer writes. Test it with real messages from your own chats before you rely on it."],
      ["What if the assistant gets something wrong?", "You should be able to read every message it sent, take over any chat, and correct the information it answered from, so the same mistake does not happen twice."],
    ],
    relynked: [
      "Remy, the assistant inside Relynked, works by these rules. It replies your customers on WhatsApp for your business from your own catalogue, in English or Pidgin, following how the customer writes. Relynked does the sums, and a price that did not come from your catalogue is removed before the message goes. Remy greets customers as ma by default, and as sir when a customer says so, and remembers.",
      "Complaints, money already sent and anyone who asks for a person go straight to you, in Needs you in the app. When you answer something Remy could not, it asks whether it should remember the answer; nothing changes without your yes. Your bank details are written by Relynked, never typed by the AI, and a payment photo stays a claim until you or a staff member you trust confirms the money is in your bank.",
      "Honestly: Remy does not understand voice notes yet. When a customer sends one, it kindly asks them to type. And Remy answers on WhatsApp only today.",
    ],
    sources: ["policy", "ndpa"],
  },

  // ------------------------------------------------------------------------------------------------ 5
  {
    slug: "whatsapp-orders-and-payments-nigeria",
    title: "Taking orders and payments on WhatsApp in Nigeria",
    short: "Orders and payments on WhatsApp",
    tag: "Orders and payments", cover: "cover-orders-payments",
    hook: "Read back, confirm, check the bank. Every time.",
    description: "How to take orders and payments on WhatsApp in Nigeria without mistakes: read the order back, number it, send account details safely, confirm transfers in your bank app, stop fake alerts, and agree delivery fees.",
    phrases: ["take orders on WhatsApp Nigeria", "WhatsApp payment confirmation Nigeria", "avoid fake bank alerts WhatsApp orders"],
    answer: [
      "Read every order back as a list with quantities, prices, any delivery fee and the total, and start only on a clear yes. Give the order a number, send your account details from a saved message, and release goods only when you see the money in your bank app, never because of a screenshot or an SMS alert. Agree delivery fees by area before the customer pays.",
    ],
    sections: [
      {
        id: "readback", h: "Read the order back, every time",
        body: [
          "Most WhatsApp order problems start with a misunderstanding: two packs or two plates, the red one or the wine one, size 42 or 43. Reading the order back fixes that before money moves. Make it a list the customer can check at a glance:",
          { note: [
            "Your order, ma:",
            "- 2 plates of jollof rice with chicken: ₦9,000",
            "- 1 bottle of zobo: ₦1,500",
            "- Delivery to Yaba: ₦2,000",
            "**Total: ₦12,500**",
            "Should I place the order?",
          ] },
          "Wait for a clear yes. \"Ok\" after a question about something else is not a yes to the order. If the customer changes anything, send the new list and ask again.",
        ],
      },
      {
        id: "numbers", h: "Give every order a number",
        body: [
          "A number turns \"the one I ordered on Tuesday\" into \"order 1047\". Tell the customer the number, ask them to put it in the transfer narration, and use it in every message after. It makes matching payments to orders far easier, especially when two customers order the same thing on the same day.",
        ],
      },
      {
        id: "account", h: "Send your account details safely", pic: "inline-read-back",
        body: [
          "Save your account details once, check them twice, and always send the saved version. Typing them fresh in a hurry is how one digit goes wrong. If you use more than one account, say clearly which one each order should go to.",
          "Be wary of anyone in a chat who claims to be from your business and sends different account details. Tell customers you will only ever send your details from your business number, and that you never change accounts in the middle of an order.",
        ],
      },
      {
        id: "fake-alerts", h: "Confirm transfers in your bank app, not the chat",
        body: [
          "Fake payment proof is common. The usual tricks:",
          { ul: [
            "an edited screenshot of a transfer that never happened;",
            "a fake SMS alert made to look like your bank's;",
            "\"It has left my account, it is pending on your side\", to rush you;",
            "paying more than the total, then asking you to send back the difference before the first payment has really arrived.",
          ] },
          "The fix is one routine: a screenshot or alert is a claim until you see the credit in your bank app, with the right amount and the sender's name. Give that job to you or one or two trusted people, never the sales person under pressure, and write down who confirmed each payment. For big orders, wait for the money even when the customer is in a hurry. A real customer understands.",
          { chat: { lines: [
            ["in", "I want 2 plates of jollof rice with chicken and 1 zobo"],
            ["out", "Good afternoon ma 👋🏾 Here is your order:\n- 2 plates of jollof rice with chicken: ₦9,000\n- 1 bottle of zobo: ₦1,500\n**Total: ₦10,500**\nShould I place the order?"],
            ["in", "Yes"],
            ["out", "Your order is placed ✅ It is order 1047. Please put 1047 in your transfer narration."],
            ["in", "I don send am. See the screenshot"],
            ["out", "Thank you ma 🙏🏽 I have passed it to the owner to check. Order 1047 goes ahead once the money is confirmed in the bank."],
          ] } },
        ],
      },
      {
        id: "delivery", h: "Delivery fees",
        body: [
          "Delivery fees cause more arguments than prices. Make them boring:",
          { ul: [
            "Keep a list of areas and fees, and share it before the customer pays.",
            "Put the delivery fee on the read-back as its own line, inside the total.",
            "Say who pays the rider and when: in the transfer, or cash on arrival.",
            "Say what happens if the address changes after the order is placed.",
            "For pay on delivery, decide your limit. Many businesses ask for part payment on big orders so a rider is not sent for nothing.",
          ] },
        ],
      },
      {
        id: "deposits", h: "Deposits, part payments and credit", pic: "inline-bank-check",
        body: [
          "For orders made to order, such as cakes, outfits or bulk foodstuff, take a deposit and write it on the order with the balance. When the balance comes in, update the order the same day and tell the customer what is left, even if it is zero. If you sell on credit, keep one list of who owes you, how much and since when, and go through it every week.",
        ],
      },
      {
        id: "changes", h: "Changes and cancellations",
        body: [
          "Decide your rules before you need them. A simple one: changes and cancellations are free before payment; after payment, they need the owner's approval. Write the rule where customers can see it, and stick to it for everyone.",
        ],
      },
      {
        id: "close", h: "Close each day properly",
        body: [
          { ol: [
            "List the orders you marked paid today.",
            "Match each one to a credit in your bank app, using the order number in the narration.",
            "Check again any order marked paid with no matching credit, before it goes out.",
            "Note any deposits and balances still owed.",
          ] },
          "Ten minutes at closing time saves a lot of loss.",
        ],
      },
    ],
    faq: [
      ["Should I accept a payment screenshot as proof?", "No. A screenshot or a forwarded alert can be edited or fake. Check your bank app, or have a trusted staff member check, before you release the goods."],
      ["How do I stop customers from disputing the total?", "Send the order back as a list with every item, the delivery fee and the total, and start only after a clear yes. Keep that message: it is your record."],
      ["Should I use a payment link or a bank transfer?", "Both work. Transfers are what most Nigerian customers know; payment links can confirm themselves but the provider takes a fee. Whatever you use, the money should go straight to your own business account."],
    ],
    relynked: [
      "Relynked does these steps with you. Remy, the assistant inside Relynked, reads every order back as a list with the total and places it only on a clear yes, and never twice. Each order gets a number, the same one for you and your customer. The day and time the customer wants it stays on the order.",
      "Your bank details are written by Relynked, never typed by the AI. You can keep up to 3 accounts, and a change needs your PIN. A payment photo is a claim: the order waits until you or a staff member you trust confirms the money is in your bank. Customers can change or cancel before they pay, and after paying with your approval. Deposits, balances and orders paid in parts are kept on the order, the Credit Book shows who owes you, and Home shows today's money and what sold.",
      "Relynked does not read your bank account and never holds your customers' money: they pay you directly, into your own account.",
    ],
    sources: ["policy"],
  },

  // ------------------------------------------------------------------------------------------------ 6
  {
    slug: "whatsapp-bookings-salons-barbers-clinics",
    title: "WhatsApp bookings for salons, barbers and clinics",
    short: "WhatsApp bookings for salons, barbers and clinics",
    tag: "Bookings", cover: "cover-bookings",
    hook: "One diary, offered times, a written confirmation and a deposit.",
    description: "How salons, barbers, spas and clinics in Nigeria can take bookings on WhatsApp: a service list with times, one diary, offering free times, written confirmations, deposits, reminders and no shows.",
    phrases: ["WhatsApp booking for salon Nigeria", "barber appointment booking WhatsApp", "clinic appointment booking WhatsApp Nigeria"],
    answer: [
      "Keep one diary for every booking, list each service with its price and how long it takes, offer customers two or three free times instead of asking when they want to come, and confirm every booking in writing with the service, day, time, price and who will do it. Take a deposit for long or costly services, send a reminder the day before, and keep a note of no shows.",
      "Clinics should take extra care: collect only what is needed to book, and keep medical questions for the clinician, not the chat.",
    ],
    sections: [
      {
        id: "problem", h: "Why WhatsApp bookings go wrong",
        body: [
          "A busy salon or barber shop gets booking requests all day, often while the owner has clippers in hand or a client in the chair. Replies come late, two customers get the same 2pm, someone forgets a booking made by voice, and Saturday becomes chaos. None of this is because WhatsApp is a bad booking tool; it is because there is no system behind it.",
        ],
      },
      {
        id: "services", h: "Start with a service list",
        body: [
          "Write down every service with its price and how long it really takes, including setting up and cleaning. For example:",
          { table: { head: ["Service", "Price", "Time"], rows: [
            ["Low cut with beard shape", "₦5,000", "40 minutes"],
            ["Knotless braids, mid back", "₦25,000", "5 hours"],
            ["Gel polish, hands", "₦8,000", "1 hour"],
          ] } },
          "These figures are only an example; use your own. Knowing the time is what lets you see real gaps in the day, and the price list answers the first question most customers ask.",
        ],
      },
      {
        id: "diary", h: "One diary, used by everyone", pic: "inline-diary",
        body: [
          "Paper, a phone calendar or an app all work, as long as there is only one and every staff member uses it. Two diaries are how double bookings happen. If customers can ask for a particular stylist or barber, the diary should show each person's time separately.",
        ],
      },
      {
        id: "offer", h: "Offer times, do not ask",
        body: [
          "\"When are you free?\" starts a long back and forth. \"I have Thursday 11am or 3pm, or Friday 10am. Which one works for you?\" usually gets an answer in one message. Offer two or three real free times that fit the length of the service.",
          { chat: { lines: [
            ["in", "Good morning. Una dey do knotless braids? I wan come this week"],
            ["out", "Good morning ma 👋🏾 Yes. Knotless braids, mid back, is ₦25,000 and takes about 5 hours. I have Thursday 11am or 3pm, or Friday 10am. Which one works for you?"],
            ["in", "Thursday 11"],
            ["out", "Here is your booking:\n- Knotless braids, mid back: ₦25,000\n- Thursday, 11am\nA deposit of ₦10,000 holds the time. Should I book it?"],
            ["in", "Yes. I don pay the deposit"],
            ["out", "Thank you ma 🙏🏽 I have passed it to the owner to check. Thursday at 11am is yours once the ₦10,000 deposit is confirmed in the bank."],
          ] } },
        ],
      },
      {
        id: "confirm", h: "Confirm in writing",
        body: [
          "Once the customer picks a time, send one clear confirmation and keep it:",
          { note: [
            "You are booked, ma:",
            "- Knotless braids, mid back: ₦25,000",
            "- Thursday, 11am, with Blessing",
            "- Deposit paid: ₦10,000. Balance on the day: ₦15,000",
            "Please come with your hair washed and stretched. See you Thursday 🙏🏽",
          ] },
          "That one message settles most arguments before they start: the price, the time, who is doing it, and what is still to pay.",
        ],
      },
      {
        id: "deposits", h: "Deposits that customers accept", pic: "inline-salon",
        body: [
          "A deposit is the most effective way to cut no shows on long or costly services. Keep it simple: a fixed amount or a share of the price, stated before the booking is confirmed. Say clearly what happens if the customer cancels early, cancels late, or does not come, and apply the same rule to everyone. Check the deposit in your bank app before you hold the slot, as you would any payment.",
        ],
      },
      {
        id: "reminders", h: "Reminders and no shows",
        body: [
          "Message each customer the day before to confirm. A short, friendly note is enough, and it gives them a chance to move the booking instead of simply not coming. Keep a note of who did not show up, and ask those customers for a deposit next time. Decide how late is too late, for example 20 minutes for a 40 minute service, and tell customers when they book.",
        ],
      },
      {
        id: "walkins", h: "Walk-ins and staff",
        body: [
          "Walk-in customers still belong in the diary. Put them in as they arrive, so the times you offer on WhatsApp stay true. Give each staff member their own way to see the day, so nobody needs to borrow the owner's phone to check a booking.",
        ],
      },
      {
        id: "clinics", h: "Extra care for clinics",
        body: [
          "Clinics, dental practices and physiotherapists can book appointments on WhatsApp the same way, with a few more rules. Health information is sensitive personal data under the [Nigeria Data Protection Act 2023](https://ndpc.gov.ng/).",
          { ul: [
            "Collect only what you need to book: name, phone number, the kind of appointment and the time.",
            "Do not ask for symptoms, test results or medical history in the booking chat. That conversation belongs with the clinician.",
            "Never let an automated reply give medical advice. Point urgent cases to call the clinic or go to the nearest hospital.",
            "Decide who on your team can read the booking chats, and keep that list short.",
          ] },
        ],
      },
    ],
    faq: [
      ["Should I take bookings on WhatsApp or a booking website?", "Use whichever your customers already use, and in Nigeria that is usually WhatsApp. A page with your services and prices helps customers choose before they message you."],
      ["How much deposit should a salon ask for?", "There is no fixed rule. Many businesses ask for a share of the price on long or costly services. Whatever you choose, state it before you confirm the booking and apply it to everyone."],
      ["Can a booking assistant work when the shop is closed?", "Yes, if it can see your real free times. It should only offer times that are actually free, and hand anything unusual to a person."],
    ],
    relynked: [
      "With Relynked, Remy, the assistant inside it, offers your free times on WhatsApp and books the customer in, with a deposit if you ask for one, even when the shop is closed. Each booking is in the app for you and your staff, and each person signs in as themselves. A deposit payment photo is a claim until you or someone you trust confirms the money is in your bank.",
      "Your shop page at relynked.com/yourname lists your services and prices, with an Order on WhatsApp button and a QR code for your mirror or counter. When a customer wants a person, Remy hands the chat to you straight away, and it shows in Needs you in the app.",
      "Relynked is set up today for barbers, hair salons, nail and lash techs, makeup artists, spas and other businesses that sell time. If you run a clinic, tell us about it when you apply, and we will say honestly whether it fits.",
    ],
    sources: ["ndpa", "policy"],
  },
  // ------------------------------------------------------------------------------------------------ 7 (batch 2, 2 Dec 2026)
  {
    slug: "spot-fake-transfer-receipt-nigeria",
    title: "How to spot a fake transfer or bank alert before you release goods",
    short: "Spotting a fake transfer receipt",
    tag: "Payments", cover: "cover-fake-transfer",
    hook: "A screenshot is not money. Your own bank app is the only proof.",
    description: "How Nigerian sellers can spot fake transfer receipts and fake bank alerts before releasing goods: how the fakes work in 2026, the one check that works, who may say paid, and what to tell staff.",
    phrases: ["how to know a fake transfer receipt", "fake alert app in Nigeria", "how to know fake transfer alert", "fake Opay transfer receipt"],
    answer: [
      "Treat every transfer receipt, screenshot and SMS alert as a claim, not money. Before goods or cash leave your hands, open your own bank app, or check with your bank's USSD code, and confirm that the credit is there with the right amount and the sender's full name, and that your balance went up. Decide in advance who in your business may say \"paid\", and tell your staff that nothing is released on a screenshot, even for a regular customer.",
      "Fake receipts are easy to make in 2026, so no detail on a receipt can prove it is real. The bank app check takes about a minute, and it is the only check that works every time.",
    ],
    sections: [
      {
        id: "how-fakes-work", h: "How the fakes work in 2026",
        body: [
          "In September 2026, [Sahara Reporters published an investigation](https://saharareporters.com/2026/09/20/investigation-how-online-platform-slipcraft-helps-scammers-fake-transfers-generate) into a website that generates receipts for transfers that never happened, made to look like receipts from Nigerian apps including PalmPay, OPay and Kuda. [Legit.ng](https://www.legit.ng/business-economy/money/1579971-how-spot-fake-bank-alerts-nigerians-face-growing-dangers-fraud) describes apps with names like \"Flash fund\" and \"Flash alert\" that make fake SMS alerts which look like a bank's. The tools change; the tricks around them stay the same:",
          { ul: [
            "a receipt or screenshot of a transfer that was never made, or was made and then reversed;",
            "an SMS alert that appears on the buyer's phone, or even on yours, but never in your bank app;",
            "\"It has left my account, it is pending on your side\", to make you feel the delay is the bank's fault;",
            "\"I sent too much by mistake, please refund the balance\", before any money has really arrived;",
            "pressure: a rider waiting at the gate, a customer in a hurry, a regular who \"always pays\".",
          ] },
          "[ThisDay](https://www.thisdaylive.com/2025/06/28/how-not-to-fall-prey-to-fake-bank-alerts) tells the story of a POS operator in Lagos who handed ₦50,000 cash to a regular customer after he showed her a debit message on his own phone. Her bank never received anything, and the customer never came back. The lesson is not that customers are bad. It is that the proof has to come from your side.",
        ],
      },
      {
        id: "signs", h: "Signs a receipt may be fake",
        body: [
          "These signs should make you slow down. None of them proves a receipt is real.",
          { ul: [
            "The name does not match. A security consultant quoted by ThisDay checks the full account name: if your account is in a company's name ending in \"Limited\" and the receipt leaves it out, he treats it as fake.",
            "Odd capital letters, spelling mistakes, or an amount written in a strange format.",
            "The customer shows you an alert on their phone, but nothing arrives on yours.",
            "The customer keeps pushing you to release the goods now.",
            "A refund request for an \"overpayment\" comes before you have seen any money.",
          ] },
          "A receipt can look perfect and still be fake. Use these signs to raise your guard, never to decide that money has arrived.",
        ],
      },
      {
        id: "one-rule", h: "The one rule: check your own bank app", pic: "inline-who-says-paid",
        body: [
          "Make this a routine for every transfer, big or small:",
          { ol: [
            "Open your own bank app, or use your bank's USSD code. Never judge from the customer's screenshot or phone.",
            "Find the credit itself: the amount, the sender's name and the time.",
            "Check that your balance went up by that amount.",
            "If you cannot see it yet, wait. Tell the customer kindly that the order is released once the money shows.",
            "If it still has not come after a reasonable time, ask the customer to check with their own bank. A real payment that is delayed will arrive; a fake one never does.",
          ] },
          "A real customer understands a short wait. Someone who gets angry because you want to see the money in your own account is telling you something.",
          { chat: { lines: [
            ["in", "Good afternoon. I don transfer ₦45,000 for the 2 bags. See the receipt. Abeg my rider dey your gate"],
            ["out", "Good afternoon ma 👋🏾 Thank you. I have passed your receipt to the owner to check. Your order is released once the ₦45,000 is confirmed in the bank."],
            ["in", "Ah, but e don leave my account o"],
            ["out", "I understand. Every payment is checked in the bank app before an order is released. Thank you for your patience 🙏🏽"],
          ] } },
        ],
      },
      {
        id: "who-says-paid", h: "Decide who may say \"paid\"",
        body: [
          "Most fake receipts work because the person holding the goods is not the person who can see the bank account. A sales attendant under pressure, with a customer and a rider waiting, is in the worst position to judge. So take that job away from them.",
          { ul: [
            "Name one or two people who may say an order is paid: you, and perhaps one manager you trust with the account.",
            "Tell everyone else the rule in plain words: \"No goods leave on a screenshot. Call me, and wait.\"",
            "When you are away, staff send you the order number and the amount, and wait for your yes.",
            "Write down who confirmed each payment, so there is never a question later.",
            "Never give your banking app password or PIN to a staff member so they can check for you.",
          ] },
          "This is not about distrust. It protects your staff too: nobody wants to be the person who released ₦200,000 of goods on a fake receipt.",
        ],
      },
      {
        id: "wrong-transfer", h: "\"Wrong transfer, please refund\"",
        body: [
          "A message saying someone sent you money by mistake, or sent more than the total, deserves the same care. Check your bank app first. If the money is really there, refund only the extra, only to the same account it came from, and only after it shows. If you see no credit, there is nothing to refund, however urgent the message sounds. When in doubt, call your bank before you send anything back.",
        ],
      },
      {
        id: "if-caught", h: "If you have been caught", pic: "inline-bank-check",
        body: [
          { ol: [
            "Call your bank straight away and report it. When anything about an alert is in doubt, Legit.ng's advice is the same: go to the bank directly.",
            "Keep everything: the chat, the receipt, the customer's number and any CCTV.",
            "Report to the police with those records.",
            "Change your routine the same day, so it cannot happen the same way twice.",
          ] },
        ],
      },
    ],
    faq: [
      ["How do I know if a transfer receipt is fake?", "You cannot know from the receipt alone, because fake receipts can look perfect. Check your own bank app or your bank's USSD code for the credit, with the right amount and the sender's name, before you release anything."],
      ["Is an SMS alert enough proof of payment?", "No. SMS alerts can be faked. Confirm the credit in your bank app and check that your balance went up."],
      ["What should my staff do when I am not around?", "Send you the order number and amount, and wait for your yes. Only the people you have named should ever say an order is paid."],
    ],
    relynked: [
      "Relynked is built around this rule. When a customer sends a payment photo on WhatsApp, Remy, the assistant inside Relynked, thanks them and passes it to you. A photo is a claim: the order waits until you or a staff member you trust confirms the money is in your bank, and nothing marks an order paid because of a screenshot. Money already sent is one of the things Remy always hands to a person, in Needs you in the app.",
      "Your bank details are written by Relynked exactly as you saved them, never typed by the AI, so a wrong digit cannot slip into a chat. You can keep up to 3 accounts, and a change needs your PIN. Every order has a number, the same one for you and your customer, which makes matching a credit to an order quick. The full routine is in [Taking orders and payments on WhatsApp in Nigeria](/blog/whatsapp-orders-and-payments-nigeria).",
      "Relynked does not read your bank account, and it cannot tell a real transfer from a fake one by itself. What it does is make sure an order is only called paid after a person you trust has looked.",
    ],
    sources: ["sahara", "legitalerts", "thisdayalerts"],
  },

  // ------------------------------------------------------------------------------------------------ 8
  {
    slug: "dm-for-price-show-prices-whatsapp",
    title: "DM for price loses you sales: how to show your prices on WhatsApp",
    short: "Showing your prices on WhatsApp",
    tag: "Prices", cover: "cover-show-prices",
    hook: "Put the price where the customer first sees the item.",
    description: "Why \"DM for price\" costs Nigerian sellers customers, what the FCCP Act says about displaying prices, three ways to show prices on WhatsApp, and how to keep them right when prices change every week.",
    phrases: ["DM for price", "how to show prices on WhatsApp", "WhatsApp catalogue link", "price list template for business"],
    answer: [
      "Put the price where the customer first sees the item: in the caption, in your WhatsApp catalogue, on a price list, or on a shop page with prices. Buyers say \"DM for price\" is one of the things that annoys them most, and Nigeria's consumer protection law asks businesses to display prices. When prices change, change them everywhere on the same day, and answer every \"how much?\" from one list.",
      "Showing prices does not stop you from talking to customers. It means the people who message you already know the price and are closer to buying.",
    ],
    sections: [
      {
        id: "why", h: "Why buyers hate \"DM for price\"",
        body: [
          "Zikoko's list of things that stress buyers about Nigerian vendors puts it first: \"Whenever you see 'DM for price'. Will it kill you to put the price in your caption?\" ([Zikoko](https://www.zikoko.com/?p=172012)). Second on the same list is waiting years for a reply after you DM.",
          "Think about what the buyer does next. They message you and two other sellers with the same item. Whoever answers first with a clear price usually gets the sale, and the buyer forgets the others. If you are serving a customer, cooking or asleep when that message comes, a hidden price has cost you the sale before you even saw it.",
          "Hiding prices also costs you time. You answer the same question again and again, often to people who were never going to buy at that price. A visible price filters them out for you.",
        ],
      },
      {
        id: "law", h: "What the law says",
        body: [
          "Section 115 of the Federal Competition and Consumer Protection Act deals with displaying prices. As [Tekedia quotes it](https://www.tekedia.com/it-is-illegal-for-internet-vendors-to-ask-interested-buyers-to-dm-for-price/), subsection (1) says: \"An undertaking shall not display any goods or services for sale without adequately displaying to the consumer a price of those goods or services.\" Subsection (3) says a business shall not make a consumer pay more than the displayed price.",
          "Tekedia's writer reads this as covering online vendors, so that asking buyers to DM for the price is itself an offence. The Act, as quoted there, also expects the price to be written in naira. That is one writer's reading, not a court ruling, and this article is not legal advice. If the law matters to a decision you are making, ask a lawyer. For most sellers the practical point is simple: showing your prices is good business and keeps you on the safe side.",
        ],
      },
      {
        id: "three-ways", h: "Three ways to show your prices", pic: "inline-price-caption",
        body: [
          { table: { head: ["Way", "Good for", "Watch out for"], rows: [
            ["The price in every caption and status", "Instagram, TikTok and WhatsApp status posts", "Old posts keep old prices. Add \"price as at\" and a date on items whose price moves"],
            ["Your WhatsApp catalogue", "Customers already in your chat", "Fill in the price on every item, and remove items you no longer sell"],
            ["A price list or shop page with prices", "Everything in one place, one link to share", "It must be the one you update first, so it is always the true price"],
          ] } },
          "You do not have to choose one. Many sellers post the price in the caption, keep a full list or shop page as the master copy, and send its link whenever someone asks for \"everything you have\".",
        ],
      },
      {
        id: "changes", h: "When prices change every week",
        body: [
          "Rice, fabric, phones and building materials can change price weekly. That is a reason to manage prices well, not to hide them.",
          { ol: [
            "Keep one master price list. Everything else, captions included, is copied from it.",
            "When a price changes, change the master list first, then the catalogue, then pin a fresh status.",
            "Put \"price as at\" with the date on items that move often.",
            "Never charge more than the price the customer saw. If you got it wrong, honour it this once and fix the list.",
            "Tell staff about every change, so two people in your shop never quote two prices.",
          ] },
        ],
      },
      {
        id: "how-much", h: "Answering \"how much?\" at night",
        body: [
          "Even with prices everywhere, customers will still ask. Answer with the price in the first line, then one question that moves the sale forward: which size, which colour, how many.",
          { chat: { lines: [
            ["in", "Good evening. How much for the wine gown? Size 12"],
            ["out", "Good evening ma 👋🏾 The wine gown in size 12 is ₦28,000. Would you like to order?"],
            ["in", "Una get am for black too?"],
            ["out", "Yes, it also comes in black, at the same price, ₦28,000. Which colour would you like?"],
            ["in", "Black. 1"],
            ["out", "Here is your order:\n- 1 black gown, size 12: ₦28,000\n**Total: ₦28,000**\nShould I place the order?"],
          ] } },
          "Save that kind of answer as a quick reply in the WhatsApp Business app, so you or your staff can send it in seconds.",
        ],
      },
      {
        id: "bargaining", h: "What about bargaining and bulk prices?", pic: "inline-price-list",
        body: [
          "Nigerian buyers like to price, and a displayed price does not stop that. Show the price you are happy to sell at, and decide in advance how much room you have. For bulk buyers and resellers, write the rule down too: \"10 pieces and above, ₦X each\". A written rule is fair to everyone, and it stops a staff member from giving a discount you never agreed.",
        ],
      },
    ],
    faq: [
      ["Is it illegal to say \"DM for price\" in Nigeria?", "Section 115 of the FCCP Act says goods and services displayed for sale must have their price displayed, and one published reading applies that to online vendors. This is not legal advice; ask a lawyer if you need a firm answer."],
      ["Should I put prices in my WhatsApp catalogue?", "Yes. Customers already in your chat see the price at once, and you answer fewer questions. Keep it in step with your master price list."],
      ["What if my prices change often?", "Keep one master list, change it first, and add the date on items that move. Never charge more than the price the customer saw."],
    ],
    relynked: [
      "With Relynked, your prices answer customers for you. Remy, the assistant inside Relynked, replies on WhatsApp from your own catalogue, in English or Pidgin, and a price that did not come from your catalogue is removed before the message goes. A reply lists at most 6 items, then sends your shop link, and \"show me your catalogue\" gets the link straight away.",
      "Your shop page at relynked.com/yourname shows your items and prices, sorted the way you sell them, with search and an Order on WhatsApp button. When a price changes, you tell Ask Remy in the app, \"Asun is now 4,000\", and you get one card to confirm; nothing changes until you do. Reseller prices, bulk discounts and promo codes are worked out by Relynked, never the AI.",
    ],
    sources: ["zikoko", "tekedia"],
  },

  // ------------------------------------------------------------------------------------------------ 9
  {
    slug: "free-business-website-nigeria",
    title: "A website for your business in Nigeria, without paying a web designer",
    short: "A business website without a web designer",
    tag: "Website", cover: "cover-free-website",
    hook: "One page with your prices, a WhatsApp button, directions and a QR code.",
    description: "What a small Nigerian business really needs from a website, the options compared fairly (website builders, online store tools, shop pages), and how to set up and share one page without a web designer.",
    phrases: ["free website for business in Nigeria", "how to create a website for my business", "how to make my business visible online"],
    answer: [
      "A small business in Nigeria does not need an expensive website to start. It needs one page that shows what you sell with prices, a button that opens WhatsApp with the item already chosen, your location with directions, and a link and QR code for your Instagram or TikTok bio and your counter. Website builders, online store tools and shop pages from business apps can all give you that without hiring a designer.",
      "Relynked includes a shop page at relynked.com/yourname in every plan, including Free.",
    ],
    sections: [
      {
        id: "needs", h: "What a small business actually needs from a website",
        body: [
          "Most of your customers will see your website on a phone, often on slow data, usually after tapping a link in your bio or a status. They want answers to four questions, fast: what do you sell, how much, where are you, and how do I order? So a good small business page has:",
          { ul: [
            "your items or services with clear photos and prices;",
            "a way to order that fits how you already sell, which in Nigeria usually means WhatsApp;",
            "your address, opening hours and a Directions button;",
            "a short link you can put in your Instagram and TikTok bio;",
            "a QR code you can print for your counter, shop door or flyer.",
          ] },
          "Everything else, from a blog to an About Us page with your history, can come later. [GO54's guide to one page websites](https://go54.com/blog/how-to-create-a-one-page-website) makes the same point: a single scrolling page loads faster, works better on phones and saves your customers' data.",
        ],
      },
      {
        id: "options", h: "Your options, compared fairly",
        body: [
          { table: { head: ["Option", "What you get", "What to think about", "Suits"], rows: [
            ["A website builder, such as [Hostinger](https://www.hostinger.com/ng/website-builder) or GO54", "Templates, your own domain name, full control of the design", "Yearly domain and hosting costs, and someone has to build and update it, usually on a laptop", "A business that wants its own .com or .ng and has time to design"],
            ["An online store tool", "A cart, online payment, stock and orders", "Monthly fees, and customers check out on the web, not in a chat", "Sellers whose customers are happy to pay on a website"],
            ["A shop page from a WhatsApp business app", "Items and prices with an Order on WhatsApp button", "It lives on the app's address, not your own domain", "Businesses that sell mainly on WhatsApp"],
            ["Social media only", "Posts and a bio link", "Prices get lost in old posts, and there is no single list", "Testing an idea before you set anything up"],
          ] } },
          "None of these is wrong. Choose by how your customers actually buy from you. If nine in ten orders come through WhatsApp, the page's main job is to send people into your chat already knowing what they want.",
        ],
      },
      {
        id: "domain", h: "Do you need your own .com or .ng name?",
        body: [
          "Not to start. Your own domain looks more established and is yours to keep, but it costs money every year and needs someone to set it up. Many small businesses start on a shop page with a simple address, prove that customers use it, and buy a domain later. If you do buy one, register it in your business's name and keep the login yourself, not with whoever built the site.",
        ],
      },
      {
        id: "set-up", h: "Setting up a simple page, step by step", pic: "inline-qr-counter",
        body: [
          { ol: [
            "List every item or service with its price. Group them the way customers ask: by category, size or occasion.",
            "Take clear photos in daylight on a plain background. One good photo beats five dark ones.",
            "Add your address, landmark, opening hours and the number customers should message.",
            "Make sure the order button opens WhatsApp with the item already named, so the customer does not have to explain.",
            "Open the page on your own phone using mobile data, not Wi-Fi, and check that it loads quickly and every price is right.",
            "Print the QR code and put it where customers wait: the counter, the door, the mirror in a salon.",
          ] },
          { chat: { lines: [
            ["in", "Good morning. I saw this on your page: black leather sandals, size 43"],
            ["out", "Good morning ma 👋🏾 Here is your order:\n- 1 pair of black leather sandals, size 43: ₦22,000\n**Total: ₦22,000**\nShould I place the order?"],
            ["in", "I be sir o 😄 Yes"],
            ["out", "Oh, sorry sir, it's noted 🙏🏽"],
            ["out", "Your order is placed ✅ It is order 1063, and the account details for payment come in the next message."],
          ] } },
        ],
      },
      {
        id: "sharing", h: "Getting customers to use it",
        body: [
          "A page nobody opens does nothing. Put the link in your Instagram and TikTok bios, your WhatsApp Business profile and your status every few days. Send it to customers who ask \"what do you have?\". Put the QR code on every flyer and receipt you print.",
          "Be careful with promises about Google. Nobody can promise that a new page will show up at the top of Google, and anyone who does is guessing. Search engines decide that themselves. The customers you already have, and the people who see your posts, are the ones who will use your page first.",
        ],
      },
      {
        id: "mistakes", h: "Mistakes to avoid", pic: "inline-before-after",
        body: [
          { ul: [
            "A page with no prices. It sends people back to \"DM for price\".",
            "Prices that are older than your last price change.",
            "An order button that opens an empty chat, so the customer has to start from scratch.",
            "Ten pages where one would do.",
            "Paying for a site and then never updating it.",
          ] },
        ],
      },
    ],
    faq: [
      ["Can I get a website for my business in Nigeria without paying a designer?", "Yes. Website builders, online store tools and shop pages from business apps all let you make a page yourself. Some cost a monthly or yearly fee; Relynked includes a shop page in every plan, including Free."],
      ["Do I need a website if I already sell on WhatsApp and Instagram?", "It helps. One page with all your prices and an order button answers most questions before a customer messages you, and gives you one link to share everywhere."],
      ["Will my page show on Google?", "Nobody can promise that. Search engines decide what they show. Share your link and QR code directly with customers first."],
    ],
    relynked: [
      "Every Relynked plan, including Free, includes a shop page at relynked.com/yourname. It shows your items and prices, sorted the way you sell them, with search, and an Order on WhatsApp button that brings the customer's choice into your chat. It has Directions, Share, and a QR code for your counter or flyer, and you edit your banner and brand colour on the page itself. Orders from your page come straight to your app.",
      "You set the business up by answering Remy's questions in a chat, and the page is made from your answers. You get a link for your TikTok bio, counted so you can see who came from TikTok. You choose whether Google and AI assistants may read your page, but we cannot promise where it shows. If you do not have a business WhatsApp number yet, customers reach you on Relynked's number with your own shop code.",
    ],
    sources: ["go54", "hostinger"],
  },

  // ------------------------------------------------------------------------------------------------ 10
  {
    slug: "customers-who-owe-you-debtors-list",
    title: "Customers who owe you: how to keep a debtors list that gets paid",
    short: "Keeping a debtors list that gets paid",
    tag: "Credit", cover: "cover-debtors",
    hook: "Write it down the moment it happens, set a limit, check it every week.",
    description: "A practical guide for Nigerian shop owners who sell on credit: what to write for every credit sale, credit limits, part payments and deposits, reminding customers politely, and what to do when someone will not pay.",
    phrases: ["how to collect debt from customer", "customers who owe you money", "how to keep record of debtors", "selling on credit in Nigeria"],
    answer: [
      "Write every credit sale down the moment it happens: the customer's name and number, what they took, the amount, the date and the day they promised to pay. Set a limit for each customer, record every part payment, go through the list once a week, and remind people early and politely. A clear list is what turns \"I will pay you tomorrow\" into money in your account.",
      "Most unpaid debts are not stolen; they are forgotten, by the customer and often by the seller too.",
    ],
    sections: [
      {
        id: "why", h: "Why selling on credit is hard to avoid",
        body: [
          "Regular customers expect it, especially in provision stores, pharmacies, building materials and wholesale. Saying no can send a good customer to the shop next door. But every sale on credit is money you have already spent on stock and have not yet got back. As [Olisa Agbakoba Legal](https://oal.law/?p=13602) puts it in its guide to debt recovery, a client who does not pay on time creates a cash flow gap in your business, and you have less cash to pay your own bills.",
          "The same guide notes that many businesses lose money to \"forgotten debts\" because nobody kept a proper reminder system. The fix starts long before any lawyer: with a list.",
        ],
      },
      {
        id: "what-to-write", h: "What to write for every credit sale", pic: "inline-credit-book",
        body: [
          { table: { head: ["Write down", "Example", "Why"], rows: [
            ["The customer's full name and phone number", "Mama Tobi, 0803 000 0000", "\"Mama Tobi\" is not enough if two customers share the name"],
            ["What they took", "2 cartons of noodles, 1 bag of sugar", "Settles any argument about what was sold"],
            ["The amount", "₦38,500", "The total, at the price on the day"],
            ["The date", "Monday 1 December", "Shows how long it has been"],
            ["The promised date", "Friday", "Gives you a fair moment to remind them"],
            ["Every part payment", "₦10,000 on Wednesday", "So the balance you ask for is exact"],
          ] } },
          "Write it at the moment of the sale, not at closing time. A credit sale you meant to write later is the one that disappears.",
        ],
      },
      {
        id: "limits", h: "Set a limit for each customer",
        body: [
          { ol: [
            "Decide the most you will give on credit to any one customer, and start new customers low.",
            "Raise the limit only after they have paid on time a few times.",
            "No new credit while an old balance is overdue. Say it kindly, and say it to everyone.",
            "Keep credit for regular customers you can find. A stranger from a WhatsApp chat pays first.",
          ] },
          "A limit is not an insult. It protects the relationship, because a small debt is easy to pay and a big one is easy to run from.",
        ],
      },
      {
        id: "part-payments", h: "Part payments and deposits",
        body: [
          "Many customers pay in pieces. That is fine as long as every piece is written down the same day and the customer is told what is left. For goods made or ordered specially, take a deposit before you start, and write the balance on the order. Check each payment in your bank app before you write it down, as you would any transfer.",
          { chat: { lines: [
            ["in", "Good morning. How much remain for my order 1088?"],
            ["out", "Good morning ma 👋🏾 For order 1088 you paid a deposit of ₦20,000, so the balance is ₦30,000."],
            ["in", "Ok. I go send ₦15,000 today, the rest Friday"],
            ["out", "Thank you 🙏🏽 Please put 1088 in your transfer narration. Once the ₦15,000 is confirmed in the bank, the balance will be ₦15,000."],
          ] } },
        ],
      },
      {
        id: "reminders", h: "Reminding without losing the customer",
        body: [
          "Remind on the promised day, not three weeks later. Be warm, give the exact amount, and make paying easy. Wording you can copy and send yourself:",
          { note: [
            "Good morning ma 👋🏾 Just a reminder about the balance of ₦18,500 for the noodles and sugar from Monday 1 December. You can pay to the usual account. Thank you 🙏🏽",
          ] },
          { note: [
            "Good morning sir 👋🏾 Abeg, na reminder for the ₦18,500 balance from last Monday. You fit send am to the usual account. Thank you 🙏🏽",
          ] },
          "If there is no reply, call. People avoid messages more easily than voices. Never shame a customer in a group or on your status: it ends the relationship and rarely brings the money.",
        ],
      },
      {
        id: "weekly", h: "Ten minutes every week", pic: "inline-bank-check",
        body: [
          { ol: [
            "Add up everything owed to you. That number is money you cannot spend this week.",
            "Mark every debt older than the promised date, and remind those customers today.",
            "Stop new credit for anyone more than a few weeks late.",
            "Check part payments against your bank app, so the list matches the money.",
          ] },
          "[BusinessDay](https://businessday.ng/?p=415435) puts this among the essential records for any small business: keep a record of the money owed to you, and try to recover it as soon as possible.",
        ],
      },
      {
        id: "will-not-pay", h: "When someone will not pay",
        body: [
          "Stop further credit first. Then send a calm written message with the full amount, the dates and what was taken: your records are your strongest point. For a large amount, a lawyer's letter of demand often settles it, and Olisa Agbakoba Legal's guide describes the steps a business can take beyond that. This is not legal advice; for a big debt, talk to a lawyer before you act. And sometimes the wisest choice is to write it off, learn, and lower that customer's limit to zero.",
        ],
      },
    ],
    faq: [
      ["How do I collect money from a customer who owes me?", "Remind them on the promised day with the exact amount, make paying easy, and call if they do not reply. Stop further credit until the balance is paid, and for a big debt, ask a lawyer about a letter of demand."],
      ["Should I stop selling on credit?", "Not necessarily. Credit can keep good customers. Set a limit for each person, write every sale and payment down, and check the list every week."],
      ["What is the best way to record debtors?", "One list, kept on your phone or in one notebook, with the name, number, items, amount, dates and every part payment. What matters is that it is updated at the moment of each sale and payment."],
    ],
    relynked: [
      "Relynked keeps this list for you in the Credit Book: who owes your business and how much. Deposits are kept on the order, so the balance Remy, the assistant inside Relynked, tells a customer later is exact. An order or booking can also be paid in parts, for example ₦300,000 in 3 parts, with what is paid and what is left on the order.",
      "A payment photo stays a claim until you or a staff member you trust confirms the money is in your bank, so part payments are only counted when they are real. Home shows today's money and what sold. Relynked does not send reminders to people who owe you; you remind them yourself, with the exact amount from the Credit Book.",
    ],
    sources: ["oal", "businessdayrecords"],
  },

  // ------------------------------------------------------------------------------------------------ 11
  {
    slug: "record-daily-sales-on-phone",
    title: "How to keep a record of daily sales on your phone",
    short: "Recording daily sales on your phone",
    tag: "Records", cover: "cover-daily-sales",
    hook: "Counter sales and WhatsApp orders in one place, and ten minutes at closing time.",
    description: "A simple routine for Nigerian shop owners to record daily sales on a phone: what to write for each sale, notebook or app, joining counter sales and WhatsApp orders, and closing the day in ten minutes.",
    phrases: ["how to keep record of daily sales", "daily sales record app", "daily sales record book", "how to keep record of my business"],
    answer: [
      "Record every sale when it happens, in one place, whether it was at the counter, on WhatsApp, in cash or by transfer. At closing time, add up the day, match transfers to your bank app and cash to the drawer, and write down what is still owed. A notebook works if you use it every time; a phone app saves you the adding up and catches the WhatsApp orders that never reach the notebook.",
    ],
    sections: [
      {
        id: "notebook-misses", h: "Why the notebook misses money",
        body: [
          "Most shops in Nigeria still keep sales in a notebook, and a notebook can work well. The trouble is what never gets written:",
          { ul: [
            "WhatsApp orders agreed late at night and paid the next morning;",
            "transfers that came in while you were serving someone else;",
            "a quick sale by a staff member while you were out;",
            "goods given on credit \"just till Friday\";",
            "the day's discounts, which make the total smaller than you expected.",
          ] },
          "At the end of the month the notebook says one thing, the bank says another, and nobody can say why. The cure is not a better notebook. It is one place for every sale, filled in at the moment of the sale.",
        ],
      },
      {
        id: "what-to-record", h: "What to record for each sale",
        body: [
          { table: { head: ["Record", "Why it matters"], rows: [
            ["What was sold and how many", "Shows your best sellers and what is running low"],
            ["The price charged", "Catches discounts you did not agree"],
            ["Cash, transfer or POS", "Lets you match the day to the drawer and the bank"],
            ["Counter or WhatsApp", "Shows where your sales really come from"],
            ["Who made the sale", "Matters as soon as you have staff"],
            ["Paid, part paid or on credit", "So money owed is never counted as money in hand"],
          ] } },
          "That sounds like a lot, but on a phone most of it is one or two taps. In a notebook, use one line per sale with short columns.",
        ],
      },
      {
        id: "notebook-or-app", h: "Notebook, spreadsheet or app", pic: "inline-closing-count",
        body: [
          { table: { head: ["Way", "Good", "Not so good"], rows: [
            ["Notebook", "Costs almost nothing, works without data or light", "You do the adding up, it misses WhatsApp orders, and it can get lost or wet"],
            ["Spreadsheet on the phone", "Adds up for you and is easy to copy", "Fiddly at a busy counter, and staff can change old figures"],
            ["A sales app", "Totals, best sellers and who sold what, without adding up", "Needs a phone with charge, and some cost a monthly fee"],
          ] } },
          "Pick the one you will actually use on your busiest day. A simple method used every time beats a clever one used now and then. If you choose an app, test it for a week alongside your notebook before you drop the notebook, and check that staff can record a sale without seeing things they should not, such as your bank details.",
        ],
      },
      {
        id: "routine", h: "One day's routine",
        body: [
          { ol: [
            "Morning: count the cash in the drawer and write the opening amount.",
            "Each counter sale: record it before the customer leaves.",
            "Each WhatsApp order: give it a number and record it when the customer says yes.",
            "Each payment: check transfers in your bank app before you mark them paid.",
            "Closing time: total the day and close it, as below.",
          ] },
          { chat: { lines: [
            ["in", "Good evening. Abeg 2 bottles of hand sanitiser and 1 pack of plasters"],
            ["out", "Good evening ma 👋🏾 Here is your order:\n- 2 bottles of hand sanitiser: ₦3,400\n- 1 pack of plasters: ₦800\n**Total: ₦4,200**\nShould I place the order?"],
            ["in", "Yes"],
            ["out", "Your order is placed ✅ It is order 1104, and the account details for payment come in the next message."],
          ] } },
        ],
      },
      {
        id: "closing", h: "Closing the day in ten minutes",
        body: [
          { ol: [
            "Add up the day's sales: counter and WhatsApp together.",
            "Split them into cash, transfer and POS.",
            "Count the drawer: opening cash plus cash sales should match.",
            "Match every transfer and POS payment to a credit in your bank app.",
            "Write down any sale on credit or part paid, with the balance.",
            "Note anything that did not match, and find out why tomorrow morning, while people still remember.",
          ] },
          "[BusinessDay's guide to business records](https://businessday.ng/?p=415435) calls this bank reconciliation: checking your own records against the bank, which helps you avoid fraudulent transactions and gives you the right picture of your income and expenses.",
        ],
      },
      {
        id: "weekly", h: "What to look at every week", pic: "inline-read-back",
        body: [
          "Once a week, look back over the days. Which items sold most? Which days were slow? Did WhatsApp sales grow or shrink? Is the money owed to you going up? [Bumpa's guide on staff theft](https://www.getbumpa.com/blog/stop-staff-stealing-stock) points to a repeated gap between recorded sales and actual stock or cash as the clearest warning sign, so watch for gaps that keep coming back, not one-off mistakes.",
        ],
      },
    ],
    faq: [
      ["What is the easiest way to record daily sales?", "Use one place for every sale, counter and WhatsApp together, and record each sale when it happens. A notebook works if you are strict; a phone app adds up for you."],
      ["Is there a daily sales record app for small businesses in Nigeria?", "Yes, several. Choose one that records both counter sales and the orders you take on WhatsApp, and that shows today's total without you adding up."],
      ["How do I know if my sales record is correct?", "At closing time, match cash sales to the drawer and every transfer or POS payment to a credit in your bank app. Anything that does not match, check the next morning."],
    ],
    relynked: [
      "With Relynked, counter sales and WhatsApp orders end up in the same place. Walk-in sales go in on your phone with the phone till, and every order Remy, the assistant inside Relynked, takes on WhatsApp is read back with the total, placed only on a clear yes and given a number, the same one for you and your customer.",
      "Home shows today's money and what sold, and you can ask Remy in the app what sold today. Deposits and balances stay on each order, the Credit Book shows who owes you, and each staff member signs in as themselves. A payment photo is a claim until you or a staff member you trust confirms the money is in your bank. Relynked does not read your bank account, so matching transfers to your bank app is still your ten minutes at closing time.",
    ],
    sources: ["businessdayrecords", "bumpastaff"],
  },

  // ------------------------------------------------------------------------------------------------ 12
  {
    slug: "track-stock-on-phone-nigeria",
    title: "Stop selling what you no longer have: tracking stock on your phone",
    short: "Tracking stock on your phone",
    tag: "Stock", cover: "cover-stock",
    hook: "One stock list, changed the moment something finishes.",
    description: "How Nigerian shops can track stock on a phone without a big system: one list, stock in and out as it happens, reorder points, a weekly count, and keeping what customers are told on WhatsApp in step.",
    phrases: ["how to keep record of stock", "inventory app for small business free", "stock management for small business Nigeria"],
    answer: [
      "Keep one stock list on your phone, change it the moment something finishes or new goods arrive, and make sure whatever answers your customers reads from that same list. Count what you have once a week, set a reorder point for your fast sellers, and never tell a customer \"it's available\" from memory.",
      "Perfect stock records are not the goal. The goal is that nobody pays for something you no longer have, and that you never turn a customer away while the item sits in a carton at the back.",
    ],
    sections: [
      {
        id: "cost", h: "What \"sorry, it has finished\" costs you",
        body: [
          "A customer asks if you have an item. You say yes, from memory. They pay, and then you find the last one went yesterday. Now you are refunding, apologising and hoping they come back. [Bumpa's guide to inventory](https://www.getbumpa.com/blog/how-to-build-inventory-management-system) describes the slower damage well: when you have been wrong before, customers stop believing you when you say something is in stock.",
          "The opposite problem costs money too: stock you think is finished, sitting in a carton at the back, while you turn customers away or buy more of it.",
        ],
      },
      {
        id: "one-list", h: "One list, not three",
        body: [
          "The same Bumpa guide names the root cause of most stock confusion: stock recorded in more than one place. A notebook at the counter, a list in your head and a WhatsApp catalogue that nobody updates will never agree. Choose one list and make it the truth. Everything else, including what your staff and your WhatsApp replies say, comes from it.",
        ],
      },
      {
        id: "low-effort", h: "Stock keeping that takes minutes", pic: "inline-stock-card",
        body: [
          { ul: [
            "**When something finishes, mark it at once**, before you serve the next customer.",
            "**When goods arrive, add them before you shelve them**: \"20 crates of eggs came in\".",
            "**Name items the way customers ask for them**, with the size or colour in the name, so \"iPhone 13 case, black\" and \"iPhone 13 case, blue\" are not mixed up.",
            "**Start with your top 20 items.** Fast sellers cause most of the \"sorry, it has finished\" messages. Add the rest later.",
            "**Write down damaged and spoilt stock** as you remove it, so your count still makes sense.",
          ] },
        ],
      },
      {
        id: "reorder", h: "Reorder points for your fast sellers",
        body: [
          "A reorder point is the number at which you buy more. Bumpa suggests setting one for every product, based on how fast it sells and how long it takes to restock. An example, with made up figures:",
          { table: { head: ["Item", "Sells in a week", "Days to restock", "Reorder when you have"], rows: [
            ["20W phone charger", "15", "3", "10 left"],
            ["Screen guard, iPhone 13", "30", "2", "12 left"],
            ["Power bank, 20,000mAh", "4", "7", "5 left"],
          ] } },
          "Use your own numbers. The idea is to buy before you run out, not after a customer has already been told no. When a supplier is slow, or prices are about to go up, raise the reorder point for a while. When something sells slowly, lower it, so your money is not sitting on a shelf.",
        ],
      },
      {
        id: "count", h: "A weekly count",
        body: [
          { ol: [
            "Pick a quiet time every week, the same day if you can.",
            "Count the fast sellers first, then the rest.",
            "Compare the count with your list, and correct the list.",
            "Look for gaps that keep coming back on the same items. One gap is a mistake; the same gap every week is a problem to look into.",
          ] },
        ],
      },
      {
        id: "sizes", h: "Sizes, colours and options",
        body: [
          "Fashion, shoes and phone accessories are where stock records go wrong most often, because \"the black one in 42\" is a different item from \"the black one in 43\". Keep each size and colour as its own line with its own count, even if they share a price. When a customer asks for a size you do not have, you can say so at once and offer the sizes you do have, instead of promising and checking later.",
        ],
      },
      {
        id: "in-step", h: "Keep what customers are told in step", pic: "inline-handover",
        body: [
          "Your stock list is only useful if it decides what customers hear. Whoever answers WhatsApp, you, a staff member or an assistant, should read availability from the list, not guess. When something is finished, say so plainly and offer the nearest thing you do have, with its price. A customer who hears \"finished, but we have this\" often still buys.",
          { chat: { lines: [
            ["in", "Good afternoon. Una still get the 20W charger for iPhone?"],
            ["out", "Good afternoon ma 👋🏾 Sorry, the 20W iPhone charger has finished for now. We have the 25W fast charger at ₦9,500. Would you like that one?"],
            ["in", "Ok. Add 1 screen guard for 13 Pro"],
            ["out", "Here is your order:\n- 1 25W fast charger: ₦9,500\n- 1 screen guard for iPhone 13 Pro: ₦3,500\n**Total: ₦13,000**\nShould I place the order?"],
          ] } },
        ],
      },
    ],
    faq: [
      ["How do I keep a record of stock in a small shop?", "Keep one list, ideally on your phone, and change it the moment something finishes or arrives. Count once a week and correct the list."],
      ["Is there a free inventory app for small businesses?", "Some apps have free plans with limits. Whatever you choose, the habit matters more than the app: one list, updated as it happens."],
      ["How often should I count my stock?", "Weekly for fast sellers works for most small shops, with a full count once a month or once a quarter."],
    ],
    relynked: [
      "In Relynked, you change stock the way you would tell a staff member. Tell Ask Remy in the app \"we're out of fish\" or \"20 crates came in\", and you get one card for each change; nothing changes until you confirm. A photo of your price list becomes one card per item, photos from your gallery go onto the right items, and items can have sizes, colours and other options.",
      "Remy, the assistant inside Relynked, answers customers on WhatsApp from that same list, so what customers hear about prices and what is in stock comes from your catalogue, not from memory. Reports show what sold and what is running low. Staff can use Remy too, within limits: no price changes and no adding staff.",
    ],
    sources: ["bumpainventory"],
  },

  // ------------------------------------------------------------------------------------------------ 13
  {
    slug: "which-advert-brought-customers-whatsapp",
    title: "Which advert brought your customers? Tracking WhatsApp chats to the post, flyer or ad",
    short: "Tracking which advert brought your customers",
    tag: "Customers", cover: "cover-which-advert",
    hook: "Give every place its own link or code, then count orders and naira, not likes.",
    description: "How Nigerian businesses can tell which Instagram post, flyer, promoter, TikTok video or Click to WhatsApp ad brought their customers, by giving each one its own link or code and counting chats, orders and naira.",
    phrases: ["click to WhatsApp ads", "how to track where customers come from", "how to get more customers for my business", "WhatsApp link with tracking"],
    answer: [
      "Give every place you advertise its own link or code, so each WhatsApp chat that starts from it can be counted: one for your Instagram bio, one for the flyer at the gate, one for each promoter, one for each TikTok video. For Click to WhatsApp ads, Meta itself tells the business's software which ad the customer tapped. Then compare chats, orders and naira from each source, not likes or views, and stop paying for what brings chats but no orders.",
    ],
    sections: [
      {
        id: "asking-fails", h: "Why \"where did you see us?\" is not enough",
        body: [
          "Asking customers is better than nothing, but the answers are weak. Many forget, many say \"Instagram\" for everything, and the busiest customers never answer at all. You also cannot ask the people who saw your advert, messaged, and never bought, and they are the ones who tell you whether an advert is working.",
          "The usual free tools do not help much either. Meta's own page on WhatsApp QR codes and short links says plainly that analytics are not available for them, because Meta limits what it logs to protect users' privacy ([Meta for Developers](https://developers.facebook.com/documentation/business-messaging/whatsapp/qr-codes)). One QR code on every flyer, poster and post tells you nothing about which one worked.",
        ],
      },
      {
        id: "one-link-per-place", h: "Give every place its own link or code", pic: "inline-flyer-code",
        body: [
          "The fix is simple: each place gets something of its own that comes with the customer into the chat.",
          { ul: [
            "**Your Instagram bio**: one link, used only there.",
            "**Each flyer or poster**: its own QR code, or a short code printed under it, such as \"Say GATE when you message us\".",
            "**Each promoter or influencer**: their own link, so you can see what each one brings.",
            "**Each TikTok video**: its own link in the comments or bio while that video is running.",
            "**Each WhatsApp status campaign**: a code in the status text.",
          ] },
          "A WhatsApp link can carry a first message for the customer to send. Meta's page notes that a QR code can start a chat with a pre-filled message of up to 140 characters. A word in that message, used only for one place, is enough to tell you where the chat came from, as long as someone records it.",
        ],
      },
      {
        id: "ctwa", h: "Click to WhatsApp ads",
        body: [
          "Click to WhatsApp ads are adverts on Facebook and Instagram whose button opens a WhatsApp chat with your business, instead of a website. [Infobip's guide](https://infobip.com/blog/click-to-whatsapp-ads) explains how they work and how to set them up. Their big advantage for counting is that you do not need your own codes: when a customer's first message comes from one of these ads, the WhatsApp Business Platform includes details of the ad with that message, as [Meta's webhook reference](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/messages/text) documents. Software connected to your number can read it and count the chat against that ad.",
          "On the WhatsApp Business app alone, you will not see that detail. That is one of the reasons businesses that spend real money on ads move to software on the official platform.",
          { chat: { lines: [
            ["in", "Hello. I want the birthday cake in your advert"],
            ["out", "Good morning ma 👋🏾 That is the 8 inch red velvet birthday cake, ₦35,000. Which day would you like it?"],
            ["in", "Saturday. 1"],
            ["out", "Here is your order:\n- 1 red velvet birthday cake, 8 inch: ₦35,000\nFor Saturday.\n**Total: ₦35,000**\nShould I place the order?"],
          ] } },
        ],
      },
      {
        id: "measure", h: "Count orders and naira, not likes",
        body: [
          "Likes, views and even chats can fool you. What matters is how many chats became orders, and how much money those orders brought. Here is an example with made up figures for one month:",
          { table: { head: ["Source", "Chats", "Orders", "Naira from orders"], rows: [
            ["Instagram bio link", "60", "18", "₦540,000"],
            ["Click to WhatsApp ad", "140", "12", "₦300,000"],
            ["Flyer at the estate gate", "15", "9", "₦310,000"],
            ["Promoter A", "40", "2", "₦50,000"],
          ] } },
          "In this example the ad brings the most chats but not the most money, the flyer brings few chats that nearly all buy, and Promoter A brings people who ask and leave. Without counting, the ad would look like the winner because the phone was busiest.",
        ],
      },
      {
        id: "decide", h: "When to stop paying for an advert", pic: "inline-read-back",
        body: [
          { ol: [
            "Give it a fair test: at least a week or two, at your normal prices.",
            "Compare the naira from orders with what the advert cost you.",
            "If chats are many but orders are few, check the advert first: is the price in it, and is it the same price you charge?",
            "Check your replies too. Slow or unclear answers lose customers that a good advert brought.",
            "Stop or change what still does not pay, and put the money into what does.",
          ] },
        ],
      },
      {
        id: "promoters", h: "Promoters and influencers",
        body: [
          "With each person on their own link or code, paying them becomes fairer for both sides. You can agree a fee per order counted against their code, or a flat fee you review after a month of real numbers. Tell them how it is counted at the start, so nobody argues later.",
        ],
      },
    ],
    faq: [
      ["How do I know which advert brought a customer on WhatsApp?", "Give each advert, post, flyer and promoter its own link or code that comes into the chat with the customer. For Click to WhatsApp ads, the official platform includes the ad's details with the customer's first message."],
      ["Can I see how many people scanned my WhatsApp QR code?", "Not from Meta: its page on QR codes and short links says analytics are not available for them. Give each QR code its own pre-filled word and count the chats yourself or with software."],
      ["Are Click to WhatsApp ads worth it in Nigeria?", "It depends on your product and your replies. Count the orders and naira each ad brings, compare with what it cost, and decide from those numbers."],
    ],
    relynked: [
      "Relynked counts this for you. Name a place, like your Instagram bio, a flyer or a promoter, and you get a link and a code for it. Chats that arrive with it are counted, and the Customers screen and Home show the chats, orders and naira each one brought. TikTok bio and video links are counted the same way, and you can ask Remy in the app to make a TikTok link in one sentence.",
      "WhatsApp adverts are counted too: Relynked reads which advert the customer tapped, and Remy, the assistant inside Relynked, is told what it was about, while the price still comes only from your catalogue. You see chats, orders and naira per advert. Relynked does not create or pay for your adverts; you still run them in Meta's own tools.",
    ],
    sources: ["metaqr", "infobipctwa", "metareferral"],
  },

  // ------------------------------------------------------------------------------------------------ 14
  {
    slug: "staff-whatsapp-customer-numbers-safe",
    title: "When staff handle your WhatsApp: keeping customers' numbers and money safe",
    short: "Staff on your WhatsApp: numbers and money",
    tag: "Staff", cover: "cover-staff-whatsapp",
    hook: "Own sign in for each person, numbers kept on the business line, one person confirms money.",
    description: "How Nigerian business owners can let staff answer WhatsApp customers without losing customer numbers or money: own sign in per person, the business line instead of personal phones, masked numbers, and separating selling from confirming payment.",
    phrases: ["how to know if staff is stealing", "how to manage staff in a shop", "staff using business WhatsApp", "protect customer contacts from employees"],
    answer: [
      "Give each person their own sign in instead of sharing one phone or password, keep customer chats on the business's WhatsApp line rather than staff's personal phones, show sales staff only what their job needs, and let only you or one trusted person say that a payment is in. Prices and discounts stay with the owner.",
      "These controls do not assume anyone is a thief. They remove the easy chances, protect honest staff, and mean your customers stay with your business when someone leaves.",
    ],
    sections: [
      {
        id: "risks", h: "The real risks when staff answer customers",
        body: [
          "Most owners worry about stock walking out of the door. With WhatsApp selling, the quieter risks are these:",
          { ul: [
            "**Customers' numbers leave with staff.** A sales attendant who answers from their own phone has your customer list. When they leave, or start selling on the side, those customers go with them.",
            "**\"Paid\" is said too early.** The person under pressure at the counter accepts a screenshot.",
            "**Small discounts add up.** [Bumpa's guide on staff theft](https://www.getbumpa.com/blog/stop-staff-stealing-stock) describes how a \"small discount\" for a friend, or a price changed \"just this once\", looks harmless alone and costs real money over months.",
            "**Nobody knows who did what.** When everyone uses one phone or one password, a mistake cannot be traced to anyone, and honest staff share the blame.",
          ] },
        ],
      },
      {
        id: "own-sign-in", h: "One person, one sign in",
        body: [
          "The same Bumpa guide starts here: stop sharing one login, and give every staff member their own. When every action sits under a person's own name, behaviour changes by itself, not because you are watching but because everyone knows their work is theirs. It also makes it painless to remove one person's access without changing everyone else's.",
          "The same goes for phones. A shared shop phone that anyone can pick up is a shared password. If staff must use a shop phone, lock it with a PIN that only the person on duty knows, and change it when the shift changes hands.",
          "Own sign in also helps you train people. When you can see which attendant handled which chats, you can praise the one whose customers keep buying and help the one whose customers keep asking twice.",
        ],
      },
      {
        id: "business-line", h: "Keep chats on the business line", pic: "inline-masked-number",
        body: [
          "Customers should message the business's number, and staff should answer them on it, never from a personal WhatsApp. That way the chats, the history and the numbers belong to the business. Tell customers too: put the business number on your page, your flyers and your status, and say it is the only number you sell from.",
          { chat: { lines: [
            ["in", "Good afternoon. Abeg tell madam make she do ₦25,000 for the brown bag. I be regular customer"],
            ["out", "Good afternoon ma 👋🏾 Thank you for coming back. I have passed your request about the price to the owner, and the owner will reply you here."],
            ["in", "Ok, I go wait"],
          ] } },
        ],
      },
      {
        id: "only-what-job-needs", h: "Show staff only what their job needs",
        body: [
          "A sales attendant needs to see the order and the chat, not the customer's full phone number, your monthly takings or your bank details. Customers' names and numbers are personal data under the [Nigeria Data Protection Act 2023](https://ndpc.gov.ng/), and keeping them to the people who need them is part of looking after them. Decide, for each role, what it can see and change, and write it down. A simple split works for most shops: sales staff see chats and orders; a manager also sees payments; only the owner sees the full customer list, the money totals and the bank details.",
        ],
      },
      {
        id: "money", h: "Separate selling from confirming money",
        body: [
          "The person who sells should not be the person who says the money is in. Name one or two people who check payments in the bank app, usually you and perhaps a manager. Everyone else waits for that yes before goods leave. It is the single control that stops most fake receipt losses, and it protects your staff from being blamed for one.",
        ],
      },
      {
        id: "prices", h: "Prices and discounts need the owner",
        body: [
          "Write down your prices and any standing discounts, such as bulk or reseller prices, so staff can quote them confidently. Anything outside the list comes to you. A customer who asks for a special price should hear \"let me ask the owner\", not a number made up on the spot.",
        ],
      },
      {
        id: "leaving", h: "When a staff member leaves", pic: "inline-handover",
        body: [
          { ol: [
            "Remove their access the same day, before they leave the building if you can.",
            "Change any PIN or password they knew, including the shop phone's.",
            "Check the last few days of orders and payments they handled.",
            "Tell regular customers, warmly, that the business number is still the place to reach you.",
          ] },
        ],
      },
    ],
    faq: [
      ["How do I stop staff from taking my customers?", "Keep every customer chat on the business's WhatsApp number, never staff's personal phones, give each person their own sign in, and show sales staff only what their job needs."],
      ["Should my sales girl confirm payments?", "Better not. Name one or two people who check payments in the bank app, and have everyone else wait for their yes before goods leave."],
      ["How do I know if a staff member is stealing?", "Look for patterns: sales that do not match stock or cash, again and again, frequent unexplained discounts or damaged stock. Controls like own sign in and separate payment checks make these easier to see."],
    ],
    relynked: [
      "Relynked is built for a team. On Basic and every plan above it you can add as many staff as you like, each with their own sign in. Your team answers customers in the app, on the business's number, not from personal WhatsApp. Sales staff see customer numbers hidden except the last two digits, even when a number is typed in a message.",
      "Staff can use Remy, the assistant inside Relynked, within limits: no price changes and no adding staff. A payment photo stays a claim until you or a staff member you trust confirms the money is in your bank. Sign in uses a code on WhatsApp, a 6 digit PIN and the devices you trust. Relynked does not stop theft by itself; it takes away the easy chances.",
    ],
    sources: ["bumpastaff", "ndpa"],
  },

  // ------------------------------------------------------------------------------------------------ 15
  {
    slug: "too-many-whatsapp-messages-reply-samples",
    title: "Too many WhatsApp messages? How to answer every customer, with sample replies",
    short: "Answering every customer on WhatsApp",
    tag: "Replies", cover: "cover-many-messages",
    hook: "Free tools first, sample replies in English and Pidgin, and what to do when it is not enough.",
    description: "How busy Nigerian businesses can answer every WhatsApp customer: the WhatsApp Business app's free tools, sample greeting, away and quick replies in English and Pidgin, which chats to answer first, and when to get help.",
    phrases: ["WhatsApp business auto reply message sample", "WhatsApp auto reply message for business", "too many WhatsApp messages business"],
    answer: [
      "Start with the WhatsApp Business app's free tools: a greeting message, an away message that says when you will reply, quick replies for the questions you answer every day, and labels to sort chats. Write them the way your customers write, in English or Pidgin, and answer money and complaints first.",
      "When chats still wait for hours, or a post goes viral and buries you, an away message is no longer enough, because it does not answer anything. Then you need more hands: a staff member, or an assistant that replies from your real prices and hands the hard chats to you.",
    ],
    sections: [
      {
        id: "free-tools", h: "The free tools in the WhatsApp Business app",
        body: [
          { ul: [
            "**Greeting message**: sent automatically when a customer messages you for the first time, or after 14 days without messages, as [Trengo's guide](https://trengo.com/blog/whatsapp-business-auto-reply-message-samples) explains.",
            "**Away message**: sent automatically during the times you choose, such as after closing.",
            "**Quick replies**: saved answers you insert yourself by typing a shortcut, such as /price. They are not automatic, but they turn a two minute answer into two seconds.",
            "**Labels**: tags like New order, Paid, Waiting for payment and Complaint, so you can see at a glance what needs you.",
          ] },
          "Set all four up this week. They cost nothing and they make every other step easier.",
        ],
      },
      {
        id: "samples", h: "Sample replies you can copy", pic: "inline-quick-replies",
        body: [
          { h4: "Greeting, English" },
          { note: ["Welcome to Ada's Kitchen 👋🏾 Our menu and prices are here: [your link]. Tell us what you would like, and we will reply as soon as we can."] },
          { h4: "Greeting, Pidgin" },
          { note: ["You don reach Ada's Kitchen 👋🏾 Our menu and price dey here: [your link]. Tell us wetin you want, we go answer you sharp sharp."] },
          { h4: "Away message, English" },
          { note: ["Thank you for your message 🙏🏽 We are closed now and open again at 8am. Your message is safe with us, and we will reply first thing in the morning."] },
          { h4: "Away message, Pidgin" },
          { note: ["Thank you for your message 🙏🏽 We don close for today, we go open by 8am. We don see your message, we go answer you first thing for morning."] },
          { h4: "Quick reply: how to pay" },
          { note: ["To pay, please transfer to [bank], [account number], [account name], and put your order number in the narration. We release your order once the money shows in our account 🙏🏽"] },
          "Keep your bank details in one saved reply and send that, never typed fresh. One wrong digit sends a customer's money to a stranger.",
        ],
      },
      {
        id: "order", h: "Answer in the right order",
        body: [
          { ol: [
            "**Money already sent and complaints.** These customers are worried, and a slow reply turns worry into anger.",
            "**Customers ready to pay.** They have chosen; do not make them wait for the account details.",
            "**New questions about prices and availability.** Answer with the price in the first line.",
            "**Everything else**, including \"good morning\" and \"how far\", which a quick reply can greet.",
          ] },
          "Labels make this easy: one look at Complaint and Paid tells you where to start.",
        ],
      },
      {
        id: "viral", h: "After a viral post",
        body: [
          { ul: [
            "Pin your price list or shop link in your status, and put it in your greeting message.",
            "Change your away message to say you are busy and will reply in order, instead of \"we are closed\".",
            "Bring in a second person for the evening, answering from the business line, not a personal phone.",
            "Do not promise times you cannot keep. \"We reply everyone in order\" is better than \"in 5 minutes\".",
          ] },
        ],
      },
      {
        id: "signs", h: "Signs the free tools are no longer enough",
        body: [
          { ul: [
            "Customers often wait more than an hour for a reply in your open hours.",
            "You find unread chats from yesterday, and some were orders.",
            "You answer \"how much?\" from bed at midnight.",
            "Customers complain that they asked twice.",
          ] },
          "An away message only tells customers to wait. If they are waiting too long, you need something, or someone, that actually answers.",
        ],
      },
      {
        id: "assistant", h: "If you bring in an assistant", pic: "inline-night",
        body: [
          "An AI assistant can answer the routine questions at any hour, but only if you set firm rules, as our guide on [letting AI reply your WhatsApp customers](/blog/ai-reply-whatsapp-customers) explains. It should answer from your real prices and nothing else, reply in the customer's own way of writing, hand complaints and money matters to you, and never invent a payment.",
          { chat: { lines: [
            ["in", "Abeg una dey open today? Wetin be price of fried rice and chicken?"],
            ["out", "Good morning ma 👋🏾 Yes, we dey open today till 8pm. Fried rice and chicken na ₦4,500. How many plates you want?"],
            ["in", "2 plates"],
            ["out", "Here is your order:\n- 2 plates of fried rice and chicken: ₦9,000\n**Total: ₦9,000**\nShould I place the order?"],
          ] } },
        ],
      },
    ],
    faq: [
      ["What is a good WhatsApp auto reply message for a business?", "Say who you are, share your price list or link, and say honestly when you will reply. Keep it short and write it the way your customers write."],
      ["Can I set up automatic replies in Pidgin?", "Yes. The WhatsApp Business app sends whatever greeting and away messages you write, in any language. Pidgin is fine if that is how your customers write to you."],
      ["Is an away message enough when I am busy?", "Only for short gaps. An away message does not answer questions or take orders, so long waits still lose customers."],
    ],
    relynked: [
      "With Relynked, Remy, the assistant inside it, answers your customers on WhatsApp for your business, day and night, from your own catalogue: prices, what is in stock and your opening hours. It replies in English or Pidgin, following how the customer writes, greets customers as ma by default and as sir when they say so, and remembers. A reply lists at most 6 items, then sends your shop link.",
      "Complaints, money already sent and anyone who asks for a person go straight to you, in Needs you in the app, and a chat left unanswered for 2 minutes shows there too. After you answer something Remy could not, it asks whether it should remember the answer; nothing changes without your yes. Honestly: Remy does not understand voice notes yet, and kindly asks the customer to type.",
    ],
    sources: ["trengoauto", "respondauto"],
  },

  // ------------------------------------------------------------------------------------------------ 16
  {
    slug: "whatsapp-business-app-and-api-same-number-nigeria",
    title: "Can you keep your WhatsApp Business app and still use the API in Nigeria?",
    short: "Keeping your WhatsApp Business app with the API",
    tag: "Your number", cover: "cover-keep-number",
    hook: "What coexistence means, why answers online conflict, and what we have seen on live.",
    description: "Whether a Nigerian business can keep using the WhatsApp Business app on its number while connecting the WhatsApp Business API (coexistence): what changes on the phone, what Meta charges, the signup, and honest limits.",
    phrases: ["WhatsApp Business API Nigeria", "use WhatsApp Business app and API at the same time", "WhatsApp coexistence Nigeria", "how to get WhatsApp Business API"],
    answer: [
      "It can be done. Meta calls it onboarding WhatsApp Business app users, and providers call it coexistence: your number stays on the WhatsApp Business app on your phone and is also connected to the WhatsApp Business Platform, so software can reply on it too. Some guides say Nigeria has been on Meta's list of countries where this is not offered, and Meta updates that list.",
      "What we can say for certain: on 9 November 2026 Relynked connected a Nigerian business this way on its own number, with the app kept on the owner's phone. Whether your number can be connected is decided by Meta during signup.",
    ],
    sections: [
      {
        id: "what", h: "What \"coexistence\" means",
        body: [
          "For years, connecting a number to the WhatsApp Business API meant taking it off the WhatsApp Business app. You lost the app on that number, and the chats on your phone stayed behind. Coexistence changes that. According to [Meta's own guide](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users), a business already using the WhatsApp Business app can connect the same number to the platform through a provider, and messages sent and received are mirrored between the platform and the app.",
          "Meta lists what the business needs: WhatsApp Business app version 2.24.17 or higher, and a provider that is a Tech Provider or Solution Partner using Meta's Embedded Signup.",
        ],
      },
      {
        id: "conflict", h: "Why answers online conflict for Nigeria",
        body: [
          "If you search for this, you will find different answers. [SleekFlow's guide](https://sleekflow.io/en-sg/blog/whatsapp-coexistence) says Meta's list of unsupported countries and regions has included Nigeria, and adds that Meta updates the list, so you should check it before you start. Availability depends on your country, your app version and Meta's checks during signup.",
          "Our own experience is narrower but real: a Nigerian business connected its existing number on Relynked's live service in November 2026 and kept using the app on the phone. That shows it can work for a Nigerian number today. It does not show that every Nigerian number will be accepted, and nobody outside Meta can promise that.",
        ],
      },
      {
        id: "what-changes", h: "What changes on your phone", pic: "inline-laptop-signup",
        body: [
          "Meta's guide sets out what happens to the app's features once a number is connected:",
          { table: { head: ["Feature", "After connecting"], rows: [
            ["One to one chats", "Mirrored between the app and the platform; the most recent 6 months can be synced"],
            ["Contacts", "No change on the phone; they can be synced"],
            ["Group chats", "No change on the phone; not synced to the platform"],
            ["Disappearing messages", "Turned off for one to one chats"],
            ["View once messages", "Turned off for one to one chats"],
          ] } },
          "[respond.io's guide](https://respond.io/blog/how-to-use-whatsapp-business-app-and-api-at-the-same-time) adds that WhatsApp calls stay in the app while coexistence is active. One more rule matters: Meta can disconnect the number from the platform if the app on the primary phone is not used for about 14 days, so keep opening it.",
        ],
      },
      {
        id: "costs", h: "What it costs",
        body: [
          "Meta's guide says that messages the business sends from the WhatsApp Business app stay free, while messages sent through the platform follow the platform's pricing.",
          META,
          "On top of that, the provider charges for its software. Ask for the full monthly cost for your number of chats.",
        ],
      },
      {
        id: "signup", h: "The signup, and what to have ready",
        body: [
          { ol: [
            "Update the WhatsApp Business app on the phone that holds the number.",
            "Use a laptop or desktop computer for the signup. In our experience on phones, Facebook can drop the owner back on the Facebook feed after its security checks, and the signup does not finish.",
            "Sign in with the Facebook account of the person who owns the business, not a staff member's or a consultant's.",
            "Have the business's name, address and email ready, and keep the phone with the number close: you confirm on it.",
            "When asked whether the number is already on WhatsApp, say yes. That is what keeps the app.",
          ] },
        ],
      },
      {
        id: "two-places", h: "Replying from two places", pic: "inline-before-after",
        body: [
          "With coexistence, a customer can get replies from you on the app and from software on the platform. Good software steps back when you take over, so the customer does not get two answers. Ask any provider exactly what happens when you reply from your phone.",
          { chat: { lines: [
            ["in", "Good evening. Una dey open for Sunday?"],
            ["out", "Good evening ma 👋🏾 Yes, on Sunday we are open from 1pm to 6pm."],
            ["in", "Ok. I go come with my sister"],
            ["out", "You are welcome. See you on Sunday 🙏🏽"],
          ] } },
          "If your number cannot be connected, you still have choices: a new number used only on the platform, or a tool that lets customers reach you through its own number.",
        ],
      },
    ],
    faq: [
      ["Can I use the WhatsApp Business app and the API on the same number in Nigeria?", "Meta offers it as onboarding WhatsApp Business app users, often called coexistence. Some guides list Nigeria as unsupported, but Meta updates its list, and a Nigerian business was connected this way on Relynked's live service in November 2026. Meta decides at signup."],
      ["Will I lose my chats if I connect my number to the API?", "Not with coexistence. The app keeps your chats, and recent one to one chats can be synced to the platform. Group chats stay on the phone only."],
      ["Is the WhatsApp Business API free?", "No. Messages sent through the platform follow Meta's pricing, and providers charge for their software. Messages you send from the app itself stay free, according to Meta."],
    ],
    relynked: [
      "Relynked uses the official WhatsApp Business Platform, and Meta has approved Relynked as a Tech Provider for WhatsApp. Your own WhatsApp number is connected the official way through Meta, and you can keep using the WhatsApp Business app on your phone. When you reply a customer yourself from the app, Remy, the assistant inside Relynked, steps back from that customer for a few hours, and what the customer writes meanwhile still shows in Relynked.",
      "The signup works best from a laptop or computer. If Meta does not accept your number, or you have no business WhatsApp number yet, your shop page at relynked.com/yourname works with Relynked's WhatsApp number and your own shop code, so customers still reach you.",
    ],
    sources: ["metacoex", "sleekflowcoex", "respondcoex", "meta"],
  },
];

export const SOURCES = SRC;
