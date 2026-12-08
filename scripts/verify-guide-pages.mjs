/**
 * Copy guard for the three guide pages (/best-home-restoration-service,
 * /best-construction-company-in-usa, /best-home-builder-worldwide).
 *
 * copy/guide-pages/<id>.txt is the text extracted straight from each of the
 * client's PDFs. src/content/guide-pages.json is what the pages render. The
 * client asked for that copy word for word, nothing added and nothing left
 * out, so this checks both directions for each page, as verify-pages does:
 *
 *   1. Verbatim — every string in the JSON appears in its page's source,
 *      character for character (after whitespace is normalised).
 *   2. Order    — the strings appear in the same order as the source.
 *   3. Coverage — once every string is struck out of the source, nothing is
 *      left but the document's own field labels ("Make this slug:" …).
 *
 * It also checks that each page's URL is the slug its PDF asks for
 * (lower-cased, spaces as hyphens) and that the route exists.
 *
 *   node scripts/verify-guide-pages.mjs
 */
import { existsSync, readFileSync } from "node:fs";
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
    .replace(/(\w)-[ \t]*\n[ \t]*(\w)/g, "$1-$2") // a hyphen that ends a line is part of the word
    .replace(/\s+/g, " ")
    .trim();

const content = JSON.parse(readFileSync(join(root, "src/content/guide-pages.json"), "utf8"));

/* The field labels at the top of each document are not page copy. */
const LABELS = ["Make this slug:", "SEO Title:", "Meta Description:"];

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

const kebab = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

let checked = 0;
const failures = [];

for (const [page, data] of Object.entries(content)) {
  // The URL is the PDF's own slug, and the route is there.
  const want = `/${kebab(data.meta?.slug ?? "")}`;
  if (data._path !== want) failures.push(`FAIL  ${page}\n      _path ${data._path} is not the PDF's slug ${want}`);
  if (!existsSync(join(root, "src/app/(pages)", data._path, "page.tsx"))) {
    failures.push(`FAIL  ${page}\n      no route at src/app/(pages)${data._path}/page.tsx`);
  }

  const text = normalise(readFileSync(join(root, `copy/guide-pages/${page}.txt`), "utf8"));
  const items = [...leaves(data, page)].map(([path, value]) => [path, normalise(value)]).filter(([, value]) => value);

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
  for (const chunk of rest.split("\u0000")) {
    let bit = chunk;
    for (const label of LABELS) bit = bit.split(label).join(" ");
    bit = bit.replace(/\s+/g, " ").trim();
    if (bit) failures.push(`FAIL  ${page}\n      source copy not rendered: ${JSON.stringify(bit.slice(0, 110))}`);
  }
}

for (const f of failures) console.log(f);

if (failures.length) {
  console.error(`\n${failures.length} problem(s) across ${checked} strings in src/content/guide-pages.json.`);
  process.exit(1);
}
console.log(
  `All ${checked} strings in src/content/guide-pages.json appear verbatim and in order, and they cover all three source documents; each URL is its PDF's slug.`,
);
