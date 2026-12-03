/**
 * Page copy guard for /about, /contact and /services.
 *
 * copy/pages-source.txt is the text extracted straight from the client's
 * "about, service and contactus" document. src/content/pages.json is what the
 * three pages render. The client asked for that copy word for word, nothing
 * added and nothing left out, so this checks both directions for each page:
 *
 *   1. Verbatim — every string in the JSON appears in that page's part of the
 *      source, character for character (after whitespace is normalised).
 *   2. Order    — the strings appear in the same order as the source.
 *   3. Coverage — once every string is struck out of the source, nothing is
 *      left but the document's own page labels.
 *
 *   node scripts/verify-pages.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const normalise = (s) =>
  s
    .replace(/^PAGES: \d+$/gm, "")
    .replace(/^===== PAGE \d+ =====$/gm, "")
    .replace(/​/g, "") // zero-width spaces inside the document's list markers
    .replace(/●/g, "") // bullet glyphs
    .replace(/ /g, " ")
    .replace(/\s+/g, " ")
    .trim();

const source = normalise(readFileSync(join(root, "copy/pages-source.txt"), "utf8"));
const content = JSON.parse(readFileSync(join(root, "src/content/pages.json"), "utf8"));

/* The document labels each page; the labels are not page copy. */
const LABELS = { about: "ABOUT PAGE:", contact: "Contact Page", services: "Service page" };

function part(start, end) {
  const from = source.indexOf(start);
  const to = end ? source.indexOf(end) : source.length;
  if (from < 0 || to < 0 || to < from) throw new Error(`Cannot find "${start}" in the source.`);
  return source.slice(from + start.length, to).trim();
}

const parts = {
  about: part(LABELS.about, LABELS.contact),
  contact: part(LABELS.contact, LABELS.services),
  services: part(LABELS.services),
};

/** Every leaf string under a node, in document order, skipping "_" keys. */
function* leaves(node, path) {
  if (typeof node === "string") {
    yield [path, node];
    return;
  }
  if (Array.isArray(node)) {
    for (const [i, v] of node.entries()) yield* leaves(v, `${path}[${i}]`);
    return;
  }
  if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith("_")) continue;
      yield* leaves(v, `${path}.${k}`);
    }
  }
}

let checked = 0;
const failures = [];

for (const page of Object.keys(LABELS)) {
  const text = parts[page];
  const items = [...leaves(content[page], page)]
    .map(([path, value]) => [path, normalise(value)])
    .filter(([, value]) => value);

  // 1 + 2. Verbatim, and in source order.
  let cursor = 0;
  for (const [path, value] of items) {
    checked += 1;
    if (!text.includes(value)) {
      failures.push(`FAIL  ${path}\n      not in the ${page} source: ${JSON.stringify(value.slice(0, 110))}`);
      continue;
    }
    const at = text.indexOf(value, cursor);
    if (at < 0) {
      failures.push(`FAIL  ${path}\n      out of order against the ${page} source: ${JSON.stringify(value.slice(0, 110))}`);
      continue;
    }
    cursor = at + value.length;
  }

  // 3. Coverage: strike each string out once, longest first, so a short
  // string can't consume part of a longer one that contains it.
  let rest = text;
  for (const [, value] of [...items].sort((a, b) => b[1].length - a[1].length)) {
    rest = rest.replace(value, "\u0000");
  }
  const leftover = rest
    .split("\u0000")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const bit of leftover) {
    failures.push(`FAIL  ${page}\n      source copy not rendered: ${JSON.stringify(bit.slice(0, 110))}`);
  }
}

for (const f of failures) console.log(f);

if (failures.length) {
  console.error(`\n${failures.length} problem(s) across ${checked} strings in src/content/pages.json.`);
  process.exit(1);
}
console.log(
  `All ${checked} strings in src/content/pages.json appear verbatim and in order, and they cover the whole source document.`,
);
