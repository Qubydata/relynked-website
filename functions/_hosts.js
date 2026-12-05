/**
 * RELYNKED'S OWN HOSTS: <word>.relynked.com names that are never a shop (founder, Dec 2026: "I want the website to be
 * adastore.relynked.com instead of relynked.com/adastore").
 *
 * One list, used by the shop subdomain Worker (workers/shop-subdomain, which passes every one of these straight through
 * to wherever it already points) and by functions/_shop.js (which never sends relynked.com/<word> to <word>.relynked.com).
 * The API keeps the same list (relynked server/api/src/shop-pages/reserved-hosts.ts RESERVED_HOSTS) and refuses every
 * one of them as a handle, as does the database (shop_handle_blocked, migration 0650). scripts/shop-subdomain-check.mjs
 * compares this list with the API's when the backend checkout sits next to this one, in both directions.
 *
 * Add a word here AND in reserved-hosts.ts AND in a new migration that replaces shop_handle_blocked. A new Relynked
 * subdomain (a new app, a new service) must be added BEFORE its DNS record exists, so no shop can claim it first.
 *
 * Also never a shop, by rule rather than by list: any name with Relynked's own brand words in it (vettar-api,
 * vettar-build, vettar-owners, relynked-app ...), the same rule the API and the database apply to handles.
 */

export const RESERVED_HOSTS = Object.freeze([
  // Relynked's apps and services.
  "www", "app", "staff", "api", "mail", "email", "admin", "login", "support", "help", "status", "cdn", "static", "assets",
  "floor", "kitchen", "bar", "pos", "waiter", "till", "store", "storekeeper", "cashier", "bartender", "docs", "git", "next", "pages",
  "remy", "relynked", "vettar", "qubydata", "dashboard", "auth", "oauth", "webhooks", "health", "pay", "payments", "checkout", "billing", "wallet",
  // The site's own pages.
  "signup", "sign-up", "signin", "sign-in", "register", "account", "settings", "security", "legal", "blog", "about", "pricing", "product",
  "careers", "contact", "press", "privacy", "terms", "refund-policy", "data-deletion", "how-it-works", "industries", "reference", "scripts",
  "functions", "robots", "sitemap", "favicon", "index", "shop", "shops", "order", "orders",
  // The names a mail or web host uses.
  "ftp", "smtp", "imap", "pop", "pop3", "webmail", "vpn", "autodiscover", "autoconfig", "ns1", "ns2", "mx",
  "staging", "dev", "beta", "preview", "stage", "new", "test", "demo", "example",
  // Relynked subdomains that exist in DNS today or are planned (DNS listing, 5 Dec 2026): the test app, the tiles
  // preview, the simple demo, the mail sending name, and the owner and manager apps that were talked about.
  "nana", "tiles", "simple", "send", "owners", "manage",
  // Planned or risky host words, reserved before any DNS record exists (independent review, 5 Dec 2026): the chef app,
  // live app updates, the client view, an owner app, build and file hosts, and the names browsers and single sign on
  // look for (wpad is fetched by some browsers on their own).
  "chef", "updates", "client", "owner", "build", "images", "files", "video", "app2", "api2", "sso", "wpad",
  // Too short to be a handle; kept so the Worker passes them through (my: the planned client view, my.relynked.com).
  "o", "s", "ns", "my",
]);

const SET = new Set(RESERVED_HOSTS);

/**
 * Relynked's own brand words, exactly the API's (shop-pages/handles.ts BRAND_WORDS; scripts/shop-subdomain-check.mjs
 * compares them): a host with one in it, hyphens or not, is Relynked's (vettar-api, vettar-build), never a shop.
 */
export const BRAND_WORDS = Object.freeze(["relynked", "vettar", "qubydata", "tevavid", "relinked"]);
/** The API's rule for "remy" in a handle (shop-pages/handles.ts remyBlocked, database 0154). */
const REMY = /^remy|(^|-)(remy|askremy|heyremy|remyai)(-|$)/;

/** Whether <label>.relynked.com is one of Relynked's own hosts: listed, or carrying a brand word. Pure. */
export function isRelynkedHost(label) {
  const l = String(label || "").toLowerCase();
  const flat = l.replace(/-/g, "");
  return SET.has(l) || BRAND_WORDS.some((w) => flat.includes(w)) || REMY.test(l);
}

/**
 * Whether a label has a handle's shape, exactly as the database's shop_handles_shape allows (3 to 30 characters,
 * lower case letters and digits with single hyphens inside, at least one letter). Every such label is a valid DNS
 * label too (63 at most, no leading or trailing hyphen). Pure.
 */
export function handleShaped(label) {
  return typeof label === "string" && label.length >= 3 && label.length <= 30 && /^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(label) && !label.includes("--") && /[a-z]/.test(label);
}
