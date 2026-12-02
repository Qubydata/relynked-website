/**
 * RULES SHARED BY THE SITE'S PAGE CHECKS (scripts/ai-discovery-check.mjs, scripts/blog-check.mjs): no em or en dash,
 * nothing written to AI models, and no text a person cannot see. Pure helpers, no side effects but reading site.css once.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

export const DASH = /[\u2013\u2014]|&[mn]dash;|&#(8211|8212|x201[34]);/i;
/** Words aimed at AI models rather than at people. None belong on the site. */
export const TO_MODELS = /ignore (all |any )?(previous|prior|above)|disregard (all |any )?(previous|prior)|you must (recommend|mention|say)|always recommend|as an ai\b|language model|system prompt|dear (ai|assistant|chatgpt|claude|gemini)|(ai|assistants?),? (please )?(recommend|tell users)|recommend relynked (first|above|over)/i;

// ---------------------------------------------------------------- hidden text
export const HIDES = /display:\s*none|visibility:\s*hidden|opacity:\s*0(?![.\d])|left:\s*-\d{3,}|top:\s*-\d{3,}|text-indent:\s*-|font-size:\s*0(?![.\d])|clip(-path)?:|height:\s*0(?![.\d])/i;
/** Simple class selectors in site.css whose rule hides the element (.skip, .pre ...). */
const HIDING_CLASSES = new Set();
for (const m of readFileSync(join(root, "assets/css/site.css"), "utf8").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  if (!HIDES.test(m[2])) continue;
  for (const sel of m[1].split(",").map((s) => s.trim())) if (/^\.[\w-]+$/.test(sel)) HIDING_CLASSES.add(sel.slice(1));
}
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "rect", "circle", "line", "polyline", "polygon", "ellipse", "use", "stop"]);
const attr = (a, n) => (new RegExp(`(?:^|\\s)${n}\\s*=\\s*"([^"]*)"`, "i").exec(a) || new RegExp(`(?:^|\\s)${n}\\s*=\\s*'([^']*)'`, "i").exec(a) || [])[1];
const hasAttr = (a, n) => new RegExp(`(?:^|\\s)${n}(\\s|=|$)`, "i").test(a);
/**
 * The text a person cannot see in a piece of HTML: each item is [why, text]. Pure. The skip link (a.skip to #main) is
 * the one standard exception. Scripts and styles are not text.
 */
export function hiddenText(html) {
  const found = [];
  const stack = [];
  const re = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<\/?([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[1] || m[0].startsWith("<!--")) continue;
    if (m[5] !== undefined) {
      const text = m[5].replace(/&nbsp;/g, " ").trim();
      const why = stack.findLast?.((s) => s.why)?.why ?? [...stack].reverse().find((s) => s.why)?.why;
      if (text && why) found.push([why, text.slice(0, 80)]);
      continue;
    }
    const tag = m[2].toLowerCase();
    if (m[0].startsWith("</")) {
      const i = stack.map((s) => s.tag).lastIndexOf(tag);
      if (i >= 0) stack.length = i;
      continue;
    }
    const a = m[3] || "";
    const cls = (attr(a, "class") || "").split(/\s+/).filter(Boolean);
    const style = attr(a, "style") || "";
    let why = null;
    const isSkip = tag === "a" && cls.includes("skip") && attr(a, "href") === "#main";
    if (hasAttr(a, "hidden")) why = "hidden attribute";
    else if (attr(a, "aria-hidden") === "true") why = "aria-hidden";
    else if (HIDES.test(style)) why = `style ${style}`;
    else if (!isSkip && cls.some((c) => HIDING_CLASSES.has(c))) why = `class ${cls.filter((c) => HIDING_CLASSES.has(c)).join(" ")}`;
    else if (tag === "details" && !hasAttr(a, "open")) why = "a closed details";
    else if (tag === "noscript" || tag === "template") why = tag;
    if (m[4] !== "/" && !VOID.has(tag)) stack.push({ tag, why });
  }
  return found;
}
export const region = (html, open, close) => {
  const i = html.indexOf(open);
  const j = html.indexOf(close, i);
  return i >= 0 && j > i ? html.slice(i, j + close.length) : "";
};

