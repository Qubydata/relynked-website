# Relynked website

Static site. The pages are written by small Node scripts with no dependencies (see "Building the pages"). Live at https://relynked.com.

Hosted on Cloudflare Pages, project `relynked`, in the Qubydata Cloudflare account.
Deploying is one command, run from this folder:

    node scripts/build-site.mjs && node scripts/build-blog.mjs && node scripts/build-industries.mjs && node scripts/build-shop-routes.mjs && node scripts/build-headers.mjs && CLOUDFLARE_API_TOKEN=$(cat ~/cf-token.txt)     CLOUDFLARE_ACCOUNT_ID=d98789131749b5406fb336071454a0d4     npx wrangler pages deploy . --project-name relynked --branch main

`scripts/build-headers.mjs` writes `_headers`: the content security policy and
the other security headers (security review 2026-09-30). Pages allow scripts only
from this site, and a script inside a page (careers, press, the dashboard)
only by the hash of its exact text, so the script must run after any
change to such a script, or that page's script stops working on the live site.
A new outside source (a font, an embed, an API) must be added to the policy in
that script first.

Links and assets are root absolute, so this no longer previews over file://.
To view it locally, run `python -m http.server` in this folder and open
http://localhost:8000.

## The white redesign (founder approved 30 Nov 2026)

White page, near black text, forest green for buttons and links, and lime only as a highlighter stroke
behind one accent word (`.hl`), never as text. Colours are tokens at the top of `assets/css/site.css`.
Doodles float in the home hero only, around a real phone screen. One entrance motion (rise and fade
once) and the doodles' slow drift, both still under `prefers-reduced-motion`. Mobile first: 360 px
with no sideways scroll, up to 1440 on desktop. Nothing loads from another site.

The structure follows `remy-hq/research/website-structure-by-needs-2026-11.md`: seven needs, R1 to R7,
each with its own page under `/relynked/`, an overview at `/relynked`, and the industry pages as search
landing pages that open with the three or four needs their kind of business has most.

The main button everywhere is **Join the beta** (`/beta`). **Sign in** opens
https://beta.relynked.com (app.relynked.com is being retired). Both are constants at the top of `scripts/site-shell.mjs`.

## Building the pages

The marketing pages are written by scripts, from one shared shell (`scripts/site-shell.mjs`: head,
header with its menus, footer, the seven needs, the plan offers). Run, in this order:

    node scripts/build-site.mjs          index, relynked (+ relynked/<need>), pricing, how-it-works, faq,
                                         contact; header and footer on privacy, terms, refund-policy,
                                         data-deletion (between their SITE-HEADER and SITE-FOOTER markers)
    node scripts/build-industries.mjs    industries/<type>.html from the app's business types, the
                                         kinds of business list on relynked.html, sitemap.xml, robots.txt
    node scripts/build-shop-routes.mjs   _routes.json (every file, folder and _redirects source stays static)
    node scripts/build-headers.mjs       _headers

The plan cards on the pricing page each open with their own crown, the founder's drawings traced to
`assets/crowns/crown-<plan>.svg` (tracer in `assets/crowns/src/trace.py`). `build-site.mjs` puts them into the page,
so the ink is the text colour and the line weight is CSS: `--crown-line` on `.plans` in `site.css` makes every crown
thicker or thinner, and each crown's width and main line are next to it. `node scripts/plan-crowns-check.mjs` checks
that every card has its own.

Edit the scripts, not the generated pages. Careers, press, the dashboard, the waitlist and the beta
pages are hand written and keep their own look.

## Prices on the site

Every price and limit was checked on 30 Nov 2026 against the plan rows in the backend migrations
(0069, 0119, 0174, 0571, 0572, 0593, 0594, 0601, 0602 on the live line) and the decision log. The
comment at the top of `scripts/build-site.mjs` lists them and the figures left out on purpose (staff
seats per plan, floor screens per plan, Lite and Business Pro quarterly and yearly prices, the trial,
two WhatsApp numbers). Never publish a figure that the code and the decisions do not both say.

The plan lineup (founder approved 2 Dec 2026, remy-hq decision log): Free ₦0 (20 customer conversations a month
answered by Remy, a one time setup with Remy, 3 Ask Remy questions a day), Lite ₦10,000 (200, 10 a day), Basic
₦20,000 (500, 20 a day), Standard ₦40,000 (1,200, 40 a day). Business Pro and Enterprise are unchanged. Billing is
monthly, or prepaid for 3, 6 or 12 months ("save when you pay for 3, 6 or 12 months", no discount figures).
`scripts/ai-discovery-check.mjs` checks the cards, the FAQ answer and the Offers on every page, and fails if ₦3,000,
"Lite is free", Standard's old 1,500 or a discount figure comes back.

## Pictures and the phone frame

- **Phone frame:** one component, `phone()` in `scripts/site-shell.mjs` and the `.phone` rules in
  `assets/css/site.css`: a modern iPhone shape drawn in CSS (thin bezel, island, side buttons, an iOS style
  status bar). No Apple logo or artwork. The screen is 390 x 844 points; the status bar is its top 47.
- **Screens:** `assets/shots/*.webp`, 600 x 1226 WebP (390 x 797 points, captured at 2x and scaled). All are
  real: the app's own screens run against its mock API with invented test data (Remy repo
  `scripts/adaptive/mock-api.mjs`), the public page of the test shop Ada's Closet, and `whatsapp-chat.webp`, an
  iOS style chat built in HTML with Remy's real wording (WhatsApp's own screen cannot be captured).
- **Drawings:** `assets/doodles/*.svg` (14, the hero) and `assets/needs/r1.svg` to `r7.svg` (the need tiles) are
  placeholders until the founder's traced drawings arrive. Keep the file names. Each file is a square viewBox with
  `<g class="mark">` (the highlight patch) and `<g class="ink">` (the line), drawn with `currentColor`.
  `build-site.mjs` and `build-industries.mjs` put them into the pages, so CSS colours them from `--doodle-ink`
  and `--doodle-mark`. After replacing one, run both scripts again.
- `assets/og/relynked.png`: the share picture, 1200 x 630.
- Vettar has one tile on the home page, text only until its brand kit lands: put its logo at
  `assets/vettar/logo.svg` and `build-site.mjs` shows it.

## Not found

`404.html` (written by `build-site.mjs`) is what Pages serves, with a 404, for an address the site has no
file for. Shop pages are untouched: `relynked.com/<handle>` reaches the shop pages function first
(`_routes.json`), which answers a real shop from the API and passes everything else on to the files.

## Company details

Relynked Ltd, RC 9837720, 7B Edegbe Street, off Giwa-Amu Street, GRA, Benin City, Edo State,
Nigeria. Phone 0911 567 1307 (`tel:+2349115671307`), hello@relynked.com. They live in the footer in
`scripts/site-shell.mjs` and on the contact page.

## Dashes

House style is no em dashes and no en dashes. The build scripts refuse to write a page that has one.

## Shop pages (relynked.com/<handle>, relynked.com/s/<code>)

Pages Functions in `functions/` (`[handle].js`, `[handle]/[[rest]].js`, `s/[code].js`, helper `_shop.js`) pass a
business's shop page, its photos and its report page to the Relynked API, which draws them. They are OFF unless
the Pages project has `SHOP_PAGES_ENABLED=true`, `SHOP_PAGES_API` (the API's https origin) and
`SHOP_PAGES_PROXY_SECRET` (32 characters or more, the same value as the API's `SHOP_PAGES_PROXY_SECRET`);
off, every path is served as before. Pages answers any path it has no file for with the home page, so the site's
own files are kept out of the function by `_routes.json`: run `node scripts/build-shop-routes.mjs` before every
deploy (the deploy line above does) and add any new reserved word to `NOT_A_PAGE` in `functions/_shop.js`.
Test it on the preview first (`--branch shop-staging`, preview environment variables) with `node scripts/shop-e2e.mjs`.

### Every shop on its own address: `<handle>.relynked.com` (founder, Dec 2026)

`workers/shop-subdomain` is a small Worker for the route `*.relynked.com/*` (with a proxied wildcard DNS record). It
asks this project's shop function for `relynked.com/<handle>` with its secret `SHOP_WORKER_SECRET` (the same value on
the Worker and on this Pages project), so the page, photos, cache and limits are the same ones. Relynked's own hosts
(`functions/_hosts.js`, the same list as the API's `reserved-hosts.ts`) pass straight through. Once the API's
`SHOP_SUBDOMAINS_ENABLED` is `true`, a page's canonical address is its subdomain and `relynked.com/<handle>` answers
301 there, with its query (never for photos, reports or carts, never for the Worker's own request).
`SHOP_SUBDOMAIN_REDIRECT=off` on this project stops the 301 at once. Not deployed from here: steps, order and
rollback are in `remy-hq/runbooks/shop-subdomains.md`. Check with `node scripts/shop-subdomain-check.mjs` (also in CI).

## AI discovery pages (founder, 2 Dec 2026)

`/for-ai-assistants` (a factual brief: what Relynked is, who it is for, what it does today, when it is and is not a
good fit, how to apply, trust facts), `/questions` and `/questions/<slug>` (what owners ask AI assistants: a direct
answer, steps any business can use, then where Relynked fits), `llms.txt` and `llms-full.txt` (llmstxt.org) are all
written from one set of facts by `scripts/build-ai-pages.mjs`. Change the facts there, then run it,
`build-industries.mjs` (sitemap), `build-shop-routes.mjs`, and check with `node scripts/ai-discovery-check.mjs`
(also in CI). Everything is visible to people: no hidden text, nothing written to AI models, only the credentials the
founder confirmed, only live features, no prices.

## Learn Relynked (founder, 2 Dec 2026)

`/learn` and `/learn/<slug>`: the public help centre, no sign in. Each guide is a short title, 3 to 5 numbered steps and
the tester to-do page's looping picture (the real app screens in `assets/beta/todo` and `assets/learn/app`, or the drawn
WhatsApp chat), still on its first frame for reduced motion, then "Still stuck? Message us on WhatsApp". The words and
loops are in `scripts/learn-content.mjs` (only live features; its top says what was left out); `scripts/build-learn.mjs`
writes the pages with HowTo (or Article) and BreadcrumbList JSON-LD; `assets/js/learn.js` runs the search box and the
loops. Then run `build-industries.mjs` (sitemap), `build-shop-routes.mjs`, and check with `node scripts/learn-check.mjs`
(also in CI). `/beta/todo` stays the testers' own page. `learn` is never a shop name (`functions/_shop.js`).

## The blog (founder, 2 Dec 2026)

`/blog` and `/blog/<slug>`: guides for owners who search Google or ask AI assistants about WhatsApp automation in
Nigeria, chatbot costs, API providers, AI replies, orders and payments, and bookings. The words are in
`scripts/blog-content.mjs` (rules at its top: answer first, only live Relynked facts, outside figures only as their
source states them and linked, Meta's charges only in the one approved sentence with no rates); `scripts/build-blog.mjs`
writes the pages in the site's look, with BlogPosting, FAQPage and BreadcrumbList JSON-LD. Then run
`build-ai-pages.mjs` (llms.txt lists the guides), `build-industries.mjs` (sitemap), `build-shop-routes.mjs`, and check
with `node scripts/blog-check.mjs` (also in CI). `blog` and `articles` are never shop names (`functions/_shop.js`).
