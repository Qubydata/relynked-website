/**
 * THE WORDS OF /learn (founder, 2 Dec 2026: "turn the tester to-do list's looping animations into a public tutorial and
 * help centre ... like help in most apps", no sign in). Read by scripts/build-learn.mjs (the pages and assets/js/learn.js)
 * and scripts/learn-check.mjs.
 *
 * Rules for the words:
 *   - Only what is LIVE today (remy-hq research/relynked-feature-inventory-2026-11.md section 1 and the production
 *     switches read on 26 Nov). Built but switched off is left out: customer voice notes, follow-ups to quiet customers,
 *     catalogue import from files, PDF receipts and invoices, order links, Instagram and Messenger, two WhatsApp
 *     numbers, the delivery handoff. Delivery is live but stays off the website (founder, 26 Nov). The morning brief
 *     is planned (plans/plan-lineup-2026-12.md P8), so Ask Remy has no daily brief guide.
 *   - Steps in plain words, 3 to 5 per guide, the app's own button names (taken from the real screens the loops show
 *     and the app's in-app help, server/api/src/help/help-topics.json). No em or en dashes.
 *   - Each guide's loop is drawn with the tester to-do page's kit (assets/js/beta-todo.js): either real screens of the
 *     app, frame by frame (frames: [image under /assets/, tap x %, tap y %, the step it lights]), or a WhatsApp chat
 *     (scene). CURRENT UI (founder, 5 Dec 2026: the frames showed the old Home): every frame in assets/learn/app is the
 *     current app (Qubydata/Remy integration/assistant-first, what app.relynked.com runs), built and driven in an iPhone
 *     13 profile with every API call answered by a mock (no live call), for an invented test shop (Mama Put Grill, Ikeja;
 *     owner Amaka; numbers 0803 000 00xx; Test Bank 0123456789). 390 x 797 (the screen under the drawn status bar) at
 *     2x, saved as 300 x 613 WebP. The Ask Remy cards and the shop page preview were built by the server's own code.
 *     /beta/todo shows the same frames (copied into assets/beta/todo/<task>/).
 *   - Public page, so nothing an abuser or a competitor could use (audit, 2 Dec 2026): no exact limits, holds, timers,
 *     counts or how a check works inside, only what the owner must do ("check your bank app"); no internal names,
 *     billing or plan internals; no phone numbers, addresses or names that could be real (0803 000 0000 style only);
 *     nothing that is not live and nothing about delivery. Three frames hide one thing the current screen shows: the
 *     attach menu's PDF row (add-items-from-a-photo-2), "We deliver to" on the Shop page screen (share-your-shop-3, 4)
 *     and "Rider not available" in the cancel sheet (orders-6, 7).
 */

/** The topic groups, in the order an owner needs them. `doodle` is a file in assets/doodles. */
export const GROUPS = [
  { id: "start", title: "Get started", blurb: "Sign in, set up your business and your PIN.", doodle: "phone" },
  { id: "catalogue", title: "Your catalogue", blurb: "Add what you sell, keep prices and stock right.", doodle: "price-tag" },
  { id: "shop", title: "Your shop page", blurb: "Your own page of items and prices, and how to share it.", doodle: "shopping-bag" },
  { id: "orders", title: "Customers and orders", blurb: "How Remy answers, and what you do with orders.", doodle: "chat-bubble" },
  { id: "money", title: "Money", blurb: "Where customers pay, and how to confirm a payment safely.", doodle: "naira-note" },
  { id: "ask", title: "Ask Remy", blurb: "Ask about your business, or tell Remy what changed.", doodle: "how-far" },
  { id: "team", title: "Your team", blurb: "Bring in staff and choose what each person can do.", doodle: "star-burst" },
  { id: "help", title: "Settings and help", blurb: "Find any setting, set your hours, and reach us.", doodle: "receipt-tick" },
];

const A = (name) => `learn/app/${name}`;

/**
 * The guides. `steps` may hold <b> for a button or screen name, nothing else. `keywords` only feed the search box on
 * /learn (they are in the page as a data attribute, not as text).
 */
export const GUIDES = [
  // ------------------------------------------------------------------------------------------------ Get started
  {
    slug: "sign-in", group: "start",
    title: "Sign in with your WhatsApp number",
    summary: "No password to remember. Relynked sends a code to your WhatsApp and you are in.",
    steps: [
      "Open Relynked: tap <b>Sign in</b> at the top of this website. On a phone you can install it, or tap <b>Continue in browser</b>.",
      "Type your WhatsApp number and tap <b>Send code</b>.",
      "Type the 6 digit code WhatsApp sends you.",
      "Type your 6 digit PIN, and you are in. Never share the code or your PIN: Relynked will never ask you for them.",
    ],
    frames: [[A("sign-in-1"), 50.0, 94.9, 0], [A("sign-in-2"), 64.6, 47.9, 1], [A("sign-in-3"), 50.0, 56.6, 1], [A("sign-in-4"), null, null, 2], [A("sign-in-5"), null, null, 3], [A("sign-in-6"), null, null, 3]],
    keywords: "login log in code otp number phone account",
  },
  {
    slug: "create-your-business", group: "start",
    title: "Create your business and your PIN",
    summary: "Remy sets you up by asking a few questions. It takes about two minutes.",
    steps: [
      "Remy asks your business name. Type it and send.",
      "Tell Remy about your business in your own words, like: We sell jollof rice, suya and grills.",
      "Remy reads it back. Tap <b>Yes, that's me</b>, or <b>Not quite</b> to put it right.",
      "Type where you are, like Ikeja, Lagos.",
      "Choose a 6 digit PIN, then type it again. You type it when you sign in on a new phone.",
    ],
    frames: [[A("create-your-business-1"), 43.3, 84.7, 0], [A("create-your-business-2"), 91.3, 84.7, 0], [A("create-your-business-3"), 91.3, 84.7, 1], [A("create-your-business-4"), 20.5, 83.4, 2], [A("create-your-business-5"), 91.3, 84.7, 3], [A("create-your-business-6"), null, null, 4], [A("create-your-business-7"), null, null, 4]],
    keywords: "set up setup new business sign up pin start register",
  },

  // ------------------------------------------------------------------------------------------------ Your catalogue
  {
    slug: "add-items-by-typing", group: "catalogue",
    title: "Add items by typing to Remy",
    summary: "The quickest way: tell Remy the item and its price, then check the card.",
    steps: [
      "On Home, tap <b>Talk to Remy</b>.",
      "Type the item and its price, like: Add fried rice, 2500. You can also tap the mic and say it.",
      "Remy shows a card. Check it and tap <b>Add Fried rice</b>. Nothing is added until you do, and <b>Undo</b> takes it back.",
    ],
    frames: [[A("add-items-by-typing-1"), 50.0, 86.1, 0], [A("add-items-by-typing-2"), 89.2, 95.5, 1], [A("add-items-by-typing-3"), 35.1, 74.8, 2], [A("add-items-by-typing-4"), null, null, 2]],
    keywords: "add product item menu catalogue price new type remy",
  },
  {
    slug: "add-an-item-with-a-photo", group: "catalogue",
    title: "Add an item with a photo",
    summary: "Add one item from your list, with its price and a photo.",
    steps: [
      "Tap your list at the bottom, like <b>Menu</b>, then <b>Add</b>.",
      "Type the name and the price.",
      "Tap <b>Add photos or videos</b> and pick a clear photo.",
      "Tap <b>Save</b>. The item is in your list, and Remy can offer it to customers.",
    ],
    frames: [[A("add-an-item-with-a-photo-1"), 61.3, 94.2, 0], [A("add-an-item-with-a-photo-2"), 85.6, 3.5, 0], [A("add-an-item-with-a-photo-3"), 50.0, 34.6, 1], [A("add-an-item-with-a-photo-4"), 17.4, 17.7, 2], [A("add-an-item-with-a-photo-5"), 88.2, 3.5, 3], [A("add-an-item-with-a-photo-6"), null, null, 3]],
    keywords: "add product item photo picture stock quantity opening stock price save",
  },
  {
    slug: "add-items-from-a-photo", group: "catalogue",
    title: "Add items from a photo of your price list",
    summary: "Send Remy a photo of your price list, or photos of your items from your gallery, and confirm what it reads.",
    steps: [
      "On Home, tap <b>Talk to Remy</b>, then the <b>+</b> button.",
      "Tap <b>Photo or video</b> and pick a clear photo of your price list. Photos of your items from your gallery work too.",
      "Send it. Remy reads each item and price it can see.",
      "Check each card and add it, or tap <b>Apply all</b> when they are all right.",
    ],
    frames: [[A("add-items-from-a-photo-1"), 10.8, 95.5, 0], [A("add-items-from-a-photo-2"), 26.9, 89.5, 1], [A("add-items-from-a-photo-3"), 89.2, 95.5, 2], [A("add-items-from-a-photo-4"), 58.5, 45.4, 3], [A("add-items-from-a-photo-5"), null, null, 3]],
    keywords: "price list photo picture gallery camera menu board import upload",
  },
  {
    slug: "change-a-price", group: "catalogue",
    title: "Change a price",
    summary: "Tell Remy the new price. Customers get it from the moment you confirm.",
    steps: [
      "On Home, tap <b>Talk to Remy</b>.",
      "Say the new price, like: Make suya 3500.",
      "Check the card: the new price, ₦3,500, with the old one crossed out. Tap <b>Change price</b>. Remy quotes the new price from then on.",
    ],
    frames: [[A("change-a-price-1"), 50.0, 86.1, 0], [A("change-a-price-2"), 89.2, 95.5, 1], [A("change-a-price-3"), 34.4, 64.7, 2], [A("change-a-price-4"), null, null, 2]],
    keywords: "price change new price increase reduce cost went up edit",
  },
  {
    slug: "out-of-stock", group: "catalogue",
    title: "Mark an item finished, or back in stock",
    summary: "When something runs out, tell Remy, and it stops offering it to customers.",
    steps: [
      "On Home, tap <b>Talk to Remy</b>.",
      "Say what has finished, like: Asun is finished.",
      "Remy marks it finished at once. Tap <b>Undo</b> if you made a mistake.",
      "When it is back, tell Remy, like: Asun is available again.",
    ],
    frames: [[A("out-of-stock-1"), 50.0, 86.1, 0], [A("out-of-stock-2"), 89.2, 95.5, 1], [A("out-of-stock-3"), 50.0, 95.6, 2], [A("out-of-stock-4"), 89.2, 95.5, 3], [A("out-of-stock-5"), null, null, 3]],
    keywords: "stock finished sold out out of stock available again restock quantity",
  },

  // ------------------------------------------------------------------------------------------------ Your shop page
  {
    slug: "your-shop-page", group: "shop",
    title: "Turn on your shop page and choose its look",
    summary: "Your own page at relynked.com with your items and prices, and a button to order on WhatsApp.",
    steps: [
      "Open <b>Settings</b> and tap <b>Edit page</b>. The first time, pick your address, like relynked.com/yourname, and publish.",
      "Pick a layout, like <b>Grid</b>, then tap the colour dot and choose your colour. <b>Banner</b> changes the top of your page.",
      "Your page changes at once. Your items and prices are read fresh each time someone opens it.",
    ],
    frames: [[A("your-shop-page-1"), 84.1, 94.2, 0], [A("your-shop-page-2"), 50.0, 70.6, 0], [A("your-shop-page-3"), 56.9, 13.9, 1], [A("your-shop-page-4"), 90.5, 88.1, 1], [A("your-shop-page-5"), 61.8, 50.2, 1], [A("your-shop-page-6"), 50.0, 93.7, 1], [A("your-shop-page-7"), null, null, 2]],
    keywords: "shop page website store link banner colour color layout publish online",
  },
  {
    slug: "share-your-shop", group: "shop",
    title: "Share your shop link and QR code",
    summary: "Put your link where customers already look: your status, your bio, a flyer.",
    steps: [
      "Open <b>Settings</b>, then <b>Shop page</b>.",
      "Tap <b>Copy link</b>, or <b>Share</b> to send it straight from your phone.",
      "Paste it in your WhatsApp status, your Instagram bio or a flyer. Customers see your items and tap to order on WhatsApp.",
      "For a QR code customers can scan, tap <b>QR code</b>. You can save it as a picture or print it.",
    ],
    frames: [[A("share-your-shop-1"), 84.1, 94.2, 0], [A("share-your-shop-2"), 50.0, 62.4, 0], [A("share-your-shop-3"), 38.2, 65.7, 1], [A("share-your-shop-4"), 61.8, 65.7, 2], [A("share-your-shop-5"), null, null, 3]],
    keywords: "share link qr code status bio flyer copy link",
  },

  // ------------------------------------------------------------------------------------------------ Customers and orders
  {
    slug: "how-remy-answers", group: "orders", explains: true,
    title: "How Remy answers your customers",
    summary: "Remy replies on your WhatsApp number, in your business's name, from your own items and prices.",
    steps: [
      "A customer messages your business on WhatsApp, at any time of day.",
      "Remy answers from your own items, prices and hours. It never makes up a price.",
      "Remy calls a customer ma until they say they are sir, then remembers it. It answers in English or Pidgin, as they write.",
      "When a customer asks for a person, complains or says they have sent money, Remy hands the chat to you.",
    ],
    scene: "answer",
    keywords: "whatsapp answer reply customers chat ma sir pidgin english how it works",
  },
  {
    slug: "read-back-and-confirm", group: "orders", explains: true,
    title: "How an order is read back and confirmed",
    summary: "Every order is read back as a list with the total before it is placed.",
    steps: [
      "The customer says what they want.",
      "Remy reads the order back, one line per item, with the total.",
      "Only a clear yes, or the <b>Yes</b> button, places the order. It is never placed twice.",
      "The order shows in <b>Orders</b> with its number, and Remy sends the customer your bank details.",
    ],
    scene: "order",
    keywords: "order confirm read back total yes place order number",
  },
  {
    slug: "changes-and-cancels", group: "orders", explains: true,
    title: "When a customer changes or cancels an order",
    summary: "Customers can add, swap or cancel. Remy reads the new order back first.",
    steps: [
      "After ordering, the customer says what to change: add, swap or cancel.",
      "Remy reads the new order back with the new total.",
      "The customer replies <b>Yes</b> and the order is updated.",
      "Before payment this happens by itself. After payment, the change waits for you to approve it.",
    ],
    scene: "change",
    keywords: "change order cancel swap add remove edit order customer",
  },
  {
    slug: "orders", group: "orders",
    title: "Get an order ready, or cancel it",
    summary: "Move each order along from your phone. The customer is told on WhatsApp.",
    steps: [
      "On Home, tap <b>See all</b> next to Orders now. Your orders are also in <b>Chats</b>, under Orders.",
      "Tap an order to open it, then tap the tick, <b>Ready</b>, when it is ready. The customer is told.",
      "To cancel, tap <b>Cancel or change</b> and say what happened, like An item finished.",
    ],
    frames: [[A("orders-1"), 89.2, 30.5, 0], [A("orders-2"), 51.5, 37.3, 1], [A("orders-3"), 18.2, 52.6, 1], [A("orders-4"), 51.5, 23.1, 2], [A("orders-5"), 60.8, 41.5, 2], [A("orders-6"), 21.3, 55.6, 2], [A("orders-7"), null, null, 2]],
    keywords: "orders ready cancel order status picked up preparing waiting",
  },
  {
    slug: "reply-to-a-customer", group: "orders",
    title: "Reply when Remy hands a chat to you",
    summary: "Some chats need you. Remy hands them over and you answer from the app.",
    steps: [
      "Tap <b>Chats</b> at the bottom. Chats waiting for you are under <b>Needs you</b>.",
      "Open the chat. You see everything the customer and Remy said.",
      "Type your reply and send it. It goes to the customer on WhatsApp.",
      "WhatsApp lets you reply within 24 hours of the customer's last message.",
    ],
    frames: [[A("reply-to-a-customer-1"), 38.7, 94.2, 0], [A("reply-to-a-customer-2"), 52.1, 16.9, 1], [A("reply-to-a-customer-3"), 44.1, 96.0, 2], [A("reply-to-a-customer-4"), 92.1, 96.0, 2], [A("reply-to-a-customer-5"), null, null, 2]],
    keywords: "need a person handover handed over reply chat complaint talk to customer",
  },

  // ------------------------------------------------------------------------------------------------ Money
  {
    slug: "add-your-bank-account", group: "money",
    title: "Add your bank account",
    summary: "The account Remy gives customers to pay into. You can keep up to 3.",
    steps: [
      "Open <b>Settings</b>, then <b>Getting paid</b>.",
      "Tap <b>Add bank account</b>.",
      "Type your PIN, then the 10 digit account number. Relynked finds your bank; tap <b>Change bank</b> if it is wrong.",
      "Check the account name the bank gives back, tap <b>Yes, that's my account</b>, then <b>Continue</b>. Remy gives these details to customers, so a later change needs your PIN and waits a while, for your safety.",
    ],
    frames: [[A("add-your-bank-account-1"), 84.1, 94.2, 0], [A("add-your-bank-account-2"), 52.8, 44.2, 0], [A("add-your-bank-account-3"), 50.0, 81.4, 1], [A("add-your-bank-account-4"), null, null, 2], [A("add-your-bank-account-5"), 50.0, 56.7, 3], [A("add-your-bank-account-6"), 50.0, 81.4, 3], [A("add-your-bank-account-7"), null, null, 3]],
    keywords: "bank account number payment pay into transfer nuban account name",
  },
  {
    slug: "confirm-a-payment", group: "money",
    title: "Confirm a payment: check your bank, not the screenshot",
    summary: "A payment screenshot is a claim, not money. Relynked never marks an order paid from a picture alone.",
    steps: [
      "When a customer sends a payment screenshot, Remy keeps it and tells them you are checking.",
      "Open your bank app and find the money. A screenshot can be fake, and a transfer can still fail.",
      "In Relynked, tap the bell at the top of Home. The receipt waits there, like: Did Funmi pay \u20a69,000?",
      "Money there? Tap <b>Confirm, I got \u20a69,000</b> and approve with your PIN or fingerprint. Not there? Tap <b>Not received yet</b>.",
    ],
    scene: "receipt",
    keywords: "payment paid screenshot receipt fake alert confirm money transfer proof",
  },

  // ------------------------------------------------------------------------------------------------ Ask Remy
  {
    slug: "ask-remy", group: "ask",
    title: "Ask Remy about your business",
    summary: "Ask in your own words, by typing or talking. Remy answers from your own records.",
    steps: [
      "On Home, tap <b>Talk to Remy</b>.",
      "Type or say your question, like: How much did I sell today?",
      "Remy answers from your own sales, stock and orders.",
      "To change something, just say it. Remy shows a card, and nothing changes until you tap its button.",
    ],
    frames: [[A("ask-remy-1"), 50.0, 86.1, 0], [A("ask-remy-2"), 89.2, 95.5, 1], [A("ask-remy-3"), null, null, 2]],
    keywords: "ask remy question sales today report voice mic talk chat assistant",
  },

  // ------------------------------------------------------------------------------------------------ Your team
  {
    slug: "add-staff", group: "team",
    title: "Add staff and choose what they can do",
    summary: "Each person signs in on their own phone, with only the powers you give them.",
    steps: [
      "On Home, tap <b>Talk to Remy</b> and say: Add a staff member. Then tap <b>Open Staff</b>.",
      "Tap <b>Add staff</b> and type their full name.",
      "Pick what they can do, like <b>Sales staff</b> or <b>Manager</b>. For most roles, add their phone number too.",
      "Tap <b>Send the invitation</b>. They get a WhatsApp message with a link to join.",
      "Sales staff never see a customer's full number, only the last two digits.",
    ],
    frames: [[A("add-staff-1"), 50.0, 86.1, 0], [A("add-staff-2"), 89.2, 95.5, 0], [A("add-staff-3"), 54.6, 29.4, 0], [A("add-staff-4"), 50.0, 11.5, 1], [A("add-staff-5"), 50.0, 64.2, 2], [A("add-staff-6"), 50.0, 94.5, 3], [A("add-staff-7"), null, null, 3]],
    keywords: "staff team employee worker sales girl manager role invite user add people",
  },

  // ------------------------------------------------------------------------------------------------ Settings and help
  {
    slug: "find-a-setting", group: "help",
    title: "Find any setting",
    summary: "Ask Remy where it is, and tap the button it gives you.",
    steps: [
      "On Home, tap <b>Talk to Remy</b>.",
      "Ask where it is, like: Where do I change my bank account?",
      "Remy answers and shows a button, like <b>Open Bank account</b>. Tap it to go straight there.",
      "Your main settings are also in <b>Settings</b>: Business profile, Connect, Getting paid and your shop page.",
    ],
    frames: [[A("find-a-setting-1"), 50.0, 86.1, 0], [A("find-a-setting-2"), 89.2, 95.5, 1], [A("find-a-setting-3"), 54.6, 37.0, 2], [A("find-a-setting-4"), null, null, 2]],
    keywords: "settings search find setting where is",
  },
  {
    slug: "opening-hours", group: "help",
    title: "Set your opening hours",
    summary: "Remy answers \"are you open?\" from these hours.",
    steps: [
      "Open <b>Settings</b>, then <b>How your business works</b>.",
      "Under When you're open, tap <b>Change with Remy</b>.",
      "Say your hours, like: We open on Sundays from 12 to 9pm. Remy saves them at once, with <b>Undo</b> if you made a mistake.",
    ],
    frames: [[A("opening-hours-1"), 84.1, 94.2, 0], [A("opening-hours-2"), 50.0, 79.0, 0], [A("opening-hours-3"), 50.0, 55.3, 1], [A("opening-hours-4"), 89.2, 95.5, 2], [A("opening-hours-5"), null, null, 2]],
    keywords: "opening hours open close time days holiday business hours",
  },
  {
    slug: "get-help", group: "help",
    title: "Get help from the Relynked team",
    summary: "A real person at Relynked, on WhatsApp, a call or email.",
    steps: [
      "Open <b>Settings</b> and tap <b>Help</b>.",
      "Tap <b>Chat with us on WhatsApp</b>, <b>Call us</b> or <b>Email us</b>.",
      "Tell us what you were trying to do and what went wrong. <b>Report a problem</b> sends it from the app.",
    ],
    frames: [[A("get-help-1"), 84.1, 94.2, 0], [A("get-help-2"), 50.0, 50.1, 0], [A("get-help-3"), 50.0, 68.8, 1], [A("get-help-4"), 50.0, 93.4, 2], [A("get-help-5"), null, null, 2]],
    keywords: "help support contact call email whatsapp problem bug report talk to someone",
  },
];

/**
 * The WhatsApp scenes, for the guides that happen on the customer's side (our app cannot capture WhatsApp). The same
 * drawn chat as the to-do page's WhatsApp loops, as data: each beat is a customer message (`out`, typed in, then sent),
 * a reply from the business (`in`), or a `note` shown over the chat for what happens off screen. `step` lights that
 * numbered step from that beat on. *Bold* as WhatsApp writes it. Words as the server writes them
 * (customer-bot/payment-messages.ts, engine.ts, voice-and-rules.md: ma by default, sir once corrected, the apology as
 * its own message). The shop is the to-do page's invented test shop, Mama Put Grill; the bank is a made up one.
 */
export const SCENES = {
  answer: [
    { step: 0, out: "Good evening, do you have suya?" },
    { step: 1, in: "Good evening ma \u{1F64F}\u{1F3FD} Yes, we have:\n- Beef Suya: \u20a64,000\n- Chicken Suya: \u20a64,500" },
    { step: 2, out: "Abeg I be sir o" },
    { in: "Oh, sorry sir, it's noted \u{1F64F}\u{1F3FD}" },
    { step: 3, out: "Make I talk to the owner" },
    { in: "Okay sir, I don pass your message to the owner. Dem go reply you for here." },
  ],
  order: [
    { step: 0, out: "2 jollof rice and 1 beef suya" },
    { step: 1, in: "So that's:\n- 2 plates of Jollof Rice: \u20a65,000\n- 1 Beef Suya: \u20a64,000\n*Total: \u20a69,000*\n\nShould I place the order?" },
    { step: 2, out: "Yes" },
    { in: "Thank you ma, order #1001 is placed." },
    { step: 3, in: "To pay for order #1001, please transfer *\u20a69,000* to:\n*Test Bank*\n0123456789\nMama Put Grill\n\nWhen you have paid, send me the receipt here." },
  ],
  change: [
    { pre: true, in: "Thank you ma, order #1001 is placed." },
    { step: 0, out: "Please add 1 Coke" },
    { step: 1, in: "So that's:\n- 2 plates of Jollof Rice: \u20a65,000\n- 1 can of Coke: \u20a6600\n*Total: \u20a65,600*\n\nShould I change the order?" },
    { step: 2, out: "Yes" },
    { in: "Done ma, I have added 1 can of Coke. Your total is now \u20a65,600." },
    { step: 3, note: "Not paid yet, so it changed at once" },
  ],
  receipt: [
    { pre: true, in: "To pay for order #1001, please transfer *\u20a69,000* to:\n*Test Bank*\n0123456789\nMama Put Grill" },
    { step: 0, receipt: "\u20a69,000" },
    { in: "We have your receipt for order #1001 ma. We are checking our account and I will come back to you here." },
    { step: 1, note: "You check your bank app: the money is there" },
    { step: 2, note: "In Relynked: the bell on Home, Did Funmi pay \u20a69,000?" },
    { step: 3, note: "Confirm, I got \u20a69,000, then your PIN" },
    { in: "Thank you ma, we have confirmed your *\u20a69,000* for order #1001. We are preparing it now. We will let you know here as soon as it is ready for pickup." },
  ],
};

/** The support line, as the app and the footer show it (Remy repo src/next/contact.ts, scripts/site-shell.mjs). */
export const SUPPORT = { shown: "0911 567 1307", wa: "https://wa.me/2349115671307" };

/** What was left out because it is not live, for the record (and the report). */
export const NOT_LIVE = [
  "Customer voice notes (CUSTOMER_VOICE_NOTES off)",
  "Follow-ups to customers who went quiet (ORDER_FOLLOWUPS off)",
  "Catalogue import from Excel, CSV or PDF (IMPORT_CATALOGUE off)",
  "PDF receipts and invoices (RECEIPTS off)",
  "Instagram and Messenger (off for every business)",
  "The morning brief in Ask Remy (planned, plan-lineup P8)",
];
