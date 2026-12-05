/**
 * PLAN CROWNS CHECK: every plan card on the pricing page opens with its own crown (founder's drawings, 2 Dec 2026).
 *
 *   node scripts/plan-crowns-check.mjs
 *
 * Reads pricing.html as built by build-site.mjs and checks: six plan cards in order (Free, Lite, Basic, Standard,
 * Business Pro, Enterprise); each banner holds exactly one inline crown, the one for its own plan, drawn in
 * currentColor with real paths; no two cards share a crown; each crown's source file is in assets/crowns; the line
 * weight comes from CSS (--sw / --sw0, no stroke-width left on the page) and site.css has --crown-line and a size and
 * weight for every crown; nothing points at the old assets/plans drawings, and there are no em or en dashes.
 * No network, no dependencies. Exit code 0 when all pass.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
let passed = 0, failed = 0;
const ok = (c, n) => { if (c) passed++; else { failed++; console.log(`FAIL ${n}`); } };

const WANT = [
  ["free", "Free", "free"], ["lite", "Lite", "lite"], ["basic", "Basic", "basic"], ["standard", "Standard", "standard"],
  ["business_pro", "Business Pro", "pro"], ["enterprise", "Enterprise", "enterprise"],
];
const html = readFileSync(join(ROOT, "pricing.html"), "utf8");
const css = readFileSync(join(ROOT, "assets/css/site.css"), "utf8");

const cards = html.split('<div class="plan" data-rise>').slice(1);
ok(cards.length === WANT.length, `pricing.html has ${WANT.length} plan cards (found ${cards.length})`);
const seen = new Set();
WANT.forEach(([key, name, file], i) => {
  const card = cards[i] || "";
  const banner = (card.match(/<div class="pbn"[^>]*>[\s\S]*?<\/svg><\/div>/) || [""])[0];
  ok(banner.includes(`data-plan="${key}"`) && banner.includes(`<b class="pn">${name}</b>`), `card ${i + 1} is ${name}`);
  const crowns = banner.match(/<svg\b[^>]*class="crown[^"]*"[^>]*>/g) || [];
  ok(crowns.length === 1, `${name}: exactly one crown in its banner (found ${crowns.length})`);
  ok(crowns[0]?.includes(`class="crown crown-${file}"`), `${name}: the crown is its own (crown-${file})`);
  ok(!seen.has(file), `${name}: no other card shows crown-${file}`);
  seen.add(file);
  ok(/stroke="currentColor"/.test(crowns[0] || "") && (banner.match(/<path /g) || []).length >= 3, `${name}: the crown is inline, in currentColor, with its paths`);
  ok(/style="--sw0:[\d.]+;--sw:[\d.]+"/.test(banner) && !/stroke-width=/.test(banner), `${name}: line weight comes from CSS (--sw0, --sw), no stroke-width left`);
  ok(/aria-hidden="true"/.test(crowns[0] || ""), `${name}: the crown is hidden from screen readers (the name is the text)`);
  ok(existsSync(join(ROOT, `assets/crowns/crown-${file}.svg`)), `${name}: assets/crowns/crown-${file}.svg exists`);
  ok(new RegExp(`\\.plan \\.crown-${file}\\{--cw:[\\d.]+px;--cpx:[\\d.]+px\\}`).test(css), `${name}: site.css gives crown-${file} a width and a line weight`);
});
ok(/\.plans\{--crown-line:1\}/.test(css), "site.css has the one --crown-line knob for every crown");
ok(/\.plan \.crown \*\{vector-effect:non-scaling-stroke;stroke-width:calc\(var\(--cpx[^}]*var\(--crown-line[^}]*var\(--sw\) \/ var\(--sw0\)\)\}/.test(css), "site.css scales each line from the crown's weight, --crown-line and --sw / --sw0");
ok(!/assets\/plans\//.test(html) && !/assets\/plans\//.test(readFileSync(join(ROOT, "scripts/build-site.mjs"), "utf8")), "nothing points at the old assets/plans drawings");
ok(!/[\u2013\u2014]/.test(html) && !/[\u2013\u2014]/.test(readFileSync(fileURLToPath(import.meta.url), "utf8")), "no em or en dashes");

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
