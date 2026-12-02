/**
 * THE BLOG'S ARTICLES (founder, 2 Dec 2026): guides for Nigerian businesses that search Google or ask an AI assistant
 * about WhatsApp automation, chatbot costs, API providers, AI replies, orders and payments, and bookings.
 * scripts/build-blog.mjs writes blog.html and blog/<slug>.html from this file; scripts/blog-check.mjs checks them.
 *
 * RULES FOR EVERY WORD HERE (founder, 2 Dec 2026):
 *   - Answer first, practical and honest, in plain Nigerian English. 1,000 to 1,800 words an article.
 *   - Relynked facts only from the live site copy, /for-ai-assistants and llms-full.txt (features live today) and the
 *     six trust facts in scripts/build-ai-pages.mjs. Not claimed: voice notes understood, Instagram or Messenger
 *     replies, reminders or follow-ups, delivery, PDF documents, advert tracking. Never "free forever", never "cheaper
 *     in every case"; custom builds and subscription tools are compared fairly and never named negatively.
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
};

/** The new prompts, in the style of the mockup's prompts tab (paste the style block first). */
export const NEW_PROMPTS = {
  "New: In-article: the price list": "A market shop owner at her stall writing a neat price list in a notebook, her phone beside it showing tidy chat bubbles, a few goods on the shelf behind her.",
  "New: In-article: reading the order back": "A food vendor at her stall holding up her phone, which shows a short neat list ending in a bold line and a lime tick, takeaway packs stacked beside her.",
  "New: In-article: checking the bank app": "A shop owner behind a counter looking carefully at her phone's banking screen with a lime tick, while a customer waits calmly with a shopping bag.",
  "New: In-article: handing the chat to a person": "A chat bubble gently passing from a glowing phone into the open hand of a smiling shop owner, a lime spark between them.",
  "New: In-article: one diary for the salon": "A salon counter with one open diary showing tidy lime blocks, a stylist with braids pointing to a free time while a phone shows chat bubbles.",
  "New: In-article: a calm Saturday at the salon": "A bright Nigerian salon on a calm Saturday, a client relaxed in the chair having braids done and a walk-in customer being welcomed at the door.",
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
];

export const SOURCES = SRC;
