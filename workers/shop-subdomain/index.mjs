/**
 * <handle>.relynked.com: EVERY SHOP'S OWN ADDRESS (founder, Dec 2026: "I want the website to be adastore.relynked.com
 * instead of relynked.com/adastore"). Replaces the October draft in the backend repo (deploy/shop-subdomains-worker).
 *
 * Cloudflare Pages takes no wildcard custom domain, so this small Worker runs on the route *.relynked.com/* (with a
 * proxied wildcard DNS record, *.relynked.com) and asks the relynked.com Pages project's shop function for the page,
 * which asks the API and keeps each answer at the edge (functions/_shop.js). It draws nothing itself: same HTML, same
 * photos, same limits, same cache as relynked.com/<handle>.
 *
 *   https://adastore.relynked.com/                        the page          (asks https://relynked.com/adastore)
 *   https://adastore.relynked.com/?r=K7Q4M, ?utm_...      a TikTok link or ad: only those values go on
 *   https://adastore.relynked.com/adastore                301 to / (the page draws its links under /<handle>/)
 *   https://adastore.relynked.com/adastore/photo/<id>.jpg its photos; /video/<id>, /banner/<art>.svg, /report, /order (POST)
 *   https://adastore.relynked.com/robots.txt              allows the page, names its sitemap (only for a real shop)
 *   https://adastore.relynked.com/sitemap.xml             the shop's sitemap (relynked.com/sitemap-shop-adastore.xml)
 *   anything else on that host                            the friendly "isn't a shop" page, 404, never indexed
 *
 * NEVER A SHOP. Relynked's own hosts pass straight through, untouched, to wherever they point: every word in
 * functions/_hosts.js RESERVED_HOSTS (www, app, staff, api, beta, nana, remy, tiles, floor, ...) and any name with a
 * brand word in it (vettar-api, vettar-build). A host with two labels before relynked.com (a.b.relynked.com) passes too.
 * Belt and braces: in the dashboard each existing Relynked host also gets its own route with no Worker, so this code is
 * never even run for them (remy-hq/runbooks/shop-subdomains.md).
 *
 * THE VISITOR. The Pages function counts its limits by visitor; a request from here would otherwise count as
 * Cloudflare. So the Worker names the visitor in x-relynked-visitor and proves itself with x-relynked-worker
 * (SHOP_WORKER_SECRET, 32 characters or more, the same value on this Worker and on the Pages project). The same proof
 * tells the Pages function not to send this request on to the subdomain again (no redirect loop). Nothing else of the
 * visitor's goes on: no cookies, no referrer.
 *
 * A SHOP HOST NEVER TOUCHES SIGN IN (security review RC4, web-26, decided 11 Oct 2026). No Set-Cookie ever leaves here
 * (only the headers on PASS_BACK are copied); every app and API cookie is host-only; an answer without a policy gets a
 * strict one; the page's own policy runs no script but Relynked's, by hash.
 *
 * ONLY A REAL SHOP, NEVER A BRAND NAME (founder, Dec 2026). Nothing is drawn for a name unless the API answers for it,
 * and the API answers only for a handle a business has claimed (current, or an old name still kept for a while). On
 * top of that, every API answer says (x-relynked-subdomain) whether the handle passes today's full handle rules: the
 * reserved and host words, Relynked's brand words, the bank and telco look-alikes and the reserved bank of about
 * 19,000 famous names (server/api/src/shop-pages/config.ts subdomainAllowed). Anything not marked "ok" gets the
 * friendly 404 here, so google.relynked.com, dangote.relynked.com or mtn.relynked.com can never show a shop, even if
 * such a name had been claimed under an older rule (it keeps relynked.com/<handle>).
 *
 * OFF WITHOUT ITS SECRET: shop hosts get a short "not available right now" (503, never kept); Relynked's hosts pass
 * through as always.
 */
import { handleShaped, isRelynkedHost, RESERVED_HOSTS } from "../../functions/_hosts.js";
import { SUBDOMAIN_HEADER, TIKTOK_KEYS } from "../../functions/_shop.js";

export { RESERVED_HOSTS };
export const ZONE = "relynked.com";

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const PHOTO = new RegExp(`^photo/${UUID}-(t|l)\\.jpg$`);
const VIDEO = new RegExp(`^video/${UUID}$`);
const BANNER = /^banner\/[a-z0-9-]{1,40}\.svg$/;

/** The query values a page address may carry on: a TikTok link's code and a TikTok ad's own values. Pure. */
export function pageQuery(search) {
  const q = new URLSearchParams(search || "");
  const out = new URLSearchParams();
  for (const k of ["r", ...TIKTOK_KEYS]) {
    const v = q.get(k);
    if (typeof v === "string" && v.length > 0 && v.length <= 1000) out.set(k, v);
  }
  const s = out.toString();
  return s ? `?${s}` : "";
}

/** A banner's two tint values, in the order and form the Pages function reads them (functions/[handle]/[[rest]].js). Pure. */
function bannerQuery(search) {
  const q = new URLSearchParams(search || "");
  const c = q.get("c") || "";
  const m = q.get("m") || "";
  const parts = [];
  if (/^[0-9a-fA-F]{6}(,[0-9a-fA-F]{6})?$/.test(c)) parts.push("c=" + c.toLowerCase());
  if (m === "d" || m === "l") parts.push("m=" + m);
  return parts.length ? "?" + parts.join("&") : "";
}

/** The shop label of a host on the zone, or null when the host is not one label under it. Pure. */
export function labelOf(hostname, zone = ZONE) {
  const host = String(hostname || "").toLowerCase().replace(/\.$/, "");
  if (!host.endsWith(`.${zone}`)) return null;
  const label = host.slice(0, -(zone.length + 1));
  return label && !label.includes(".") ? label : null;
}

/**
 * Where a request goes. Pure.
 *   { kind: "pass" }                               Relynked's own host, or not ours: send it where it was going
 *   { kind: "not_found", handle }                  the friendly 404
 *   { kind: "redirect", location }                 301 on this host
 *   { kind: "robots", handle }                     this host's robots.txt
 *   { kind: "page", handle, path, query, page }    ask relynked.com for path + query (page: the shop page itself)
 */
export function routeFor(hostname, pathname, search = "", zone = ZONE) {
  const label = labelOf(hostname, zone);
  if (label === null || isRelynkedHost(label)) return { kind: "pass" };
  if (!handleShaped(label)) return { kind: "not_found", handle: label };
  const path = String(pathname || "/");
  if (path === "/") return { kind: "page", handle: label, path: `/${label}`, query: pageQuery(search), page: true };
  if (path === `/${label}` || path === `/${label}/`) return { kind: "redirect", location: `/${pageQuery(search)}` };
  if (path === "/robots.txt") return { kind: "robots", handle: label };
  if (path === "/sitemap.xml") return { kind: "page", handle: label, path: `/sitemap-shop-${label}.xml`, query: "", page: false };
  if (path.startsWith(`/${label}/`)) {
    const rest = path.slice(label.length + 2);
    if (PHOTO.test(rest) || VIDEO.test(rest) || rest === "report" || rest === "order") return { kind: "page", handle: label, path, query: "", page: false };
    if (BANNER.test(rest)) return { kind: "page", handle: label, path, query: bannerQuery(search), page: false };
  }
  return { kind: "not_found", handle: label };
}

/**
 * A redirect relynked.com sent for a page (a kept old name leads to the new one), as this host family shows it:
 * "/newname", "https://relynked.com/newname" and "https://newname.relynked.com" all become https://newname.relynked.com/.
 * Anything else is dropped (null). Pure.
 */
export function rewriteLocation(location, zone = ZONE) {
  if (!location) return null;
  const esc = zone.replace(/\./g, "\\.");
  // The site's own path in full: the API's word that this name may never have a subdomain (a brand, a bank name, a
  // name only an older rule let through). Kept on the site, never made a subdomain.
  const site = new RegExp(`^https://${esc}/([a-z0-9-]+)/?$`).exec(location)?.[1];
  if (site) return handleShaped(site) && !isRelynkedHost(site) ? `https://${zone}/${site}` : null;
  const m = /^\/([a-z0-9-]+)\/?$/.exec(location) ?? new RegExp(`^https://([a-z0-9-]+)\\.${esc}/?$`).exec(location);
  const h = m?.[1];
  if (!h || !handleShaped(h)) return null;
  return isRelynkedHost(h) ? null : `https://${h}.${zone}/`;
}

/** The most a cart or a report may carry (the API's own limit for both, bodyLimit 4096). */
export const MAX_POST_BYTES = 4096;

/** A request's body as text, or null when it is larger than max bytes (read no further than that). */
export async function bodyUpTo(request, max = MAX_POST_BYTES) {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > max) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const parts = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel().catch(() => {});
      return null;
    }
    parts.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.byteLength;
  }
  return new TextDecoder().decode(all);
}

/** This host's robots.txt: the page may be read (the page itself says noindex when its owner said no), never the forms. */
export function robotsTxt(handle, zone = ZONE) {
  return `User-agent: *\nAllow: /\nDisallow: /${handle}/report\nDisallow: /${handle}/order\n\nSitemap: https://${handle}.${zone}/sitemap.xml\n`;
}

const PASS_BACK = ["content-type", "cache-control", "content-security-policy", "x-robots-tag", "link", "retry-after", "referrer-policy", "x-content-type-options", "x-frame-options", "permissions-policy"];

/** The policy put on an answer that arrives without one, and on this Worker's own pages: nothing loads, nothing runs, no framing. */
export const FALLBACK_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

const HSTS = "max-age=31536000";

/** The friendly page for a name that is not a shop: plain, never indexed, the way into Relynked. */
export function notFoundPage(handle, zone = ZONE) {
  const safe = String(handle || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 63);
  const title = safe ? `${safe}.${zone} isn't a shop yet` : "This page isn't here";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Page not found</title>
<style>:root{color-scheme:light dark;--bg:#f6f6f4;--ink:#111513;--muted:#5e6662;--card:#fff;--line:#e5e7e5;--btn:#0b3d2e;--on:#fff}
@media (prefers-color-scheme:dark){:root{--bg:#0d0f0e;--ink:#eef1ef;--muted:#a3aca8;--card:#171a19;--line:#272c2a;--btn:#dcef4e;--on:#0b3d2e}}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:420px;margin:24px 16px;padding:28px 24px;background:var(--card);border:1px solid var(--line);border-radius:22px;text-align:center;overflow-wrap:anywhere}
h1{font-size:21px;margin:0 0 8px}p{color:var(--muted);margin:0 0 18px}
a{display:inline-flex;align-items:center;height:48px;padding:0 22px;border-radius:999px;background:var(--btn);color:var(--on);font-weight:700;text-decoration:none}</style></head>
<body><main><h1>${title}</h1><p>There is no shop page at this address. If you were sent here, ask the business for its link.</p><a href="https://${zone}/">Get your own shop page free</a></main></body></html>`;
}

function ownHeaders(extra) {
  return { "x-content-type-options": "nosniff", "content-security-policy": FALLBACK_CSP, "strict-transport-security": HSTS, ...extra };
}

function notFound(handle, zone, method) {
  return new Response(method === "HEAD" ? null : notFoundPage(handle, zone), {
    status: 404,
    headers: ownHeaders({ "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex, nofollow", "cache-control": "public, max-age=60" }),
  });
}

function notReady() {
  return new Response("This shop page is not available right now. Please try again later.", {
    status: 503,
    headers: ownHeaders({ "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "retry-after": "60", "x-robots-tag": "noindex" }),
  });
}

function selfLoop() {
  return new Response("This shop page is not available right now. Please try again later.", {
    status: 503,
    headers: ownHeaders({ "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "retry-after": "60", "x-robots-tag": "noindex" }),
  });
}

export default {
  async fetch(request, env = {}) {
    const zone = env.SHOP_ZONE || ZONE;
    const url = new URL(request.url);
    const route = routeFor(url.hostname, url.pathname, url.search, zone);
    // Relynked's own hosts, and anything that is not one label under the zone: exactly as without this Worker.
    if (route.kind === "pass") return fetch(request);
    const method = request.method;
    if (route.kind === "not_found") return notFound(route.handle, zone, method);
    if ((env.SHOP_WORKER_SECRET || "").length < 32) return notReady();
    if (method !== "GET" && method !== "HEAD" && method !== "POST") return new Response("Method not allowed", { status: 405, headers: ownHeaders({ allow: "GET, HEAD, POST" }) });
    if (route.kind === "redirect") return new Response(null, { status: 301, headers: ownHeaders({ location: route.location, "cache-control": "public, max-age=300" }) });
    if (route.kind === "robots") {
      // Only a real shop has a robots.txt naming a sitemap: the page is asked for (kept at the edge, so this is cheap).
      let page;
      try {
        page = await fetch(`https://${zone}/${route.handle}`, { method: "GET", headers: { accept: "text/html", "x-relynked-worker": env.SHOP_WORKER_SECRET, "x-relynked-visitor": request.headers.get("cf-connecting-ip") || "" }, redirect: "manual" });
      } catch {
        page = null;
      }
      if (!page || page.status !== 200 || page.headers.get(SUBDOMAIN_HEADER) !== "ok") return notFound(route.handle, zone, method);
      return new Response(method === "HEAD" ? null : robotsTxt(route.handle, zone), { status: 200, headers: ownHeaders({ "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" }) });
    }
    // Only a cart or a report is ever posted, and only to its own address.
    if (method === "POST" && !/\/(order|report)$/.test(route.path)) return new Response("Method not allowed", { status: 405, headers: ownHeaders({ allow: "GET, HEAD" }) });

    const headers = new Headers({
      accept: request.headers.get("accept") || "*/*",
      "x-relynked-worker": env.SHOP_WORKER_SECRET,
      "x-relynked-visitor": request.headers.get("cf-connecting-ip") || "",
    });
    const type = request.headers.get("content-type");
    if (method === "POST" && type) headers.set("content-type", type);
    let body;
    if (method === "POST") {
      body = await bodyUpTo(request);
      if (body === null) return new Response("Too large", { status: 413, headers: ownHeaders({ "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }) });
    }
    let upstream;
    try {
      upstream = await fetch(`https://${zone}${route.path}${route.query}`, {
        method: method === "HEAD" ? "GET" : method,
        headers,
        body,
        redirect: "manual",
      });
    } catch {
      return new Response("Busy. Please try again in a moment.", { status: 503, headers: ownHeaders({ "content-type": "text/plain; charset=utf-8", "retry-after": "5", "cache-control": "no-store" }) });
    }
    // An unknown, switched off or taken down page: the friendly page, not the site's own.
    if (route.page && upstream.status === 404) return notFound(route.handle, zone, method);
    // A name that may not be a subdomain (a brand, a bank or telco look-alike, a reserved name, a host word), or an
    // answer that does not say: the friendly page. A redirect to a kept old name's new name is checked on arrival there.
    const isRedirect = upstream.status >= 300 && upstream.status < 400;
    if (!isRedirect && upstream.status !== 429 && upstream.status < 500 && upstream.headers.get(SUBDOMAIN_HEADER) !== "ok") return notFound(route.handle, zone, method);

    const out = new Headers();
    for (const h of PASS_BACK) {
      const v = upstream.headers.get(h);
      if (v) out.set(h, v);
    }
    // A shop host never sets a cookie, whatever the answer carried (web-26). PASS_BACK never copies one; said twice.
    out.delete("set-cookie");
    out.delete("set-cookie2");
    if (!out.has("content-security-policy")) out.set("content-security-policy", FALLBACK_CSP);
    const loc = upstream.headers.get("location");
    if (loc && upstream.status >= 300 && upstream.status < 400) {
      // A video answers with a short lived signed link to the media bucket: passed on as it is (https only).
      // A page's kept old name: the new name's own host. Anything else is not followed.
      const next = /\/video\//.test(route.path) ? (/^https:\/\//.test(loc) ? loc : null) : rewriteLocation(loc, zone);
      if (!next) return notFound(route.handle, zone, method);
      // Never back to this same host: that is a loop (a secret that differs between this Worker and the site makes the
      // site answer every request as a visitor's, with a 301 here). Not kept anywhere (independent review S1).
      const bare = (h) => h.toLowerCase().replace(/\.$/, "");
      if (bare(new URL(next).hostname) === bare(url.hostname)) return selfLoop();
      out.set("location", next);
    }
    out.set("strict-transport-security", HSTS);
    return new Response(method === "HEAD" ? null : upstream.body, { status: upstream.status, headers: out });
  },
};
