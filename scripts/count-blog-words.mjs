/**
 * Counts the words in each locale's article body.
 *
 * Body = the opening lead plus every section heading, paragraph and bullet.
 * The FAQ is counted separately, since it is a different kind of content.
 *
 * A locale carries as many posts as it has translations, so the posts are
 * counted per slug and the totals are per language.
 *
 * Japanese does not separate words with spaces, so it is counted per
 * character against the usual expansion factor instead.
 *
 * Run: node scripts/count-blog-words.mjs
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readBlogPosts, readPostLocales } from "./lib/content-ast.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.join(here, "..", "src", "content");
const typesFile = path.join(contentDir, "types.ts");
const LOCALES = ["en", "de", "es", "hi", "ja", "pl", "pt-br", "tr"];

/** Languages written without spaces between words. */
const NO_SPACES = new Set(["ja"]);

function bundleFile(locale) {
  return locale === "en"
    ? path.join(contentDir, "en", "blog.ts")
    : path.join(contentDir, "locales", locale, "blog.ts");
}

/**
 * Splits a post into its body text and its FAQ text.
 *
 * The paths come from the shape walk, so a post written in its own file is
 * counted exactly like a post written inline.
 */
function splitPost(post) {
  const body = [];
  const faq = [];

  for (const entry of post.entries) {
    if (entry.kind !== "string") continue;
    if (/^post\.(lead|excerpt|metaTitle|metaDescription)$/.test(entry.path)) continue;
    if (/^post\.sections\[\d+\]\.(heading|paragraphs\[\d+\]|bullets\[\d+\])$/.test(entry.path)) {
      body.push(entry.value);
      continue;
    }
    if (/^post\.faqs\[\d+\]\.(question|answer)$/.test(entry.path)) {
      faq.push(entry.value);
    }
  }

  return { body, faq };
}

/**
 * Counts words. Languages written without spaces are counted per character
 * against the standard expansion factor, which is how they are normally
 * compared for length.
 */
function count(texts, locale) {
  const joined = texts.join(" ");
  if (NO_SPACES.has(locale)) {
    return Math.round([...joined.replace(/\s+/g, "")].length / 2.5);
  }
  return joined.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

console.log(`\n  locale   posts     body      FAQ     total`);
console.log(`  -------  -----  --------  --------  --------`);

let grand = 0;
const grandBody = {};
const grandFaq = {};

for (const locale of LOCALES) {
  const posts = readBlogPosts(bundleFile(locale));

  let body = 0;
  let faq = 0;

  for (const post of posts) {
    const parts = splitPost(post);
    body += count(parts.body, locale);
    faq += count(parts.faq, locale);
  }

  const total = body + faq;
  grand += total;
  grandBody[locale] = body;
  grandFaq[locale] = faq;

  console.log(
    `  ${locale.padEnd(8)} ${String(posts.length).padStart(5)}  ${String(body).padStart(8)}  ${String(faq).padStart(8)}  ${String(total).padStart(8)}`,
  );
}

console.log(`\n  ${String(grand).padStart(8)} words across all eight languages\n`);

/* ---- Every locale's articles, one by one ------------------------------- */
console.log(`  Articles per language`);
console.log(`  ----------------------------------------------------`);
for (const locale of LOCALES) {
  const posts = readBlogPosts(bundleFile(locale));
  for (const post of posts) {
    const parts = splitPost(post);
    const body = count(parts.body, locale);
    const faq = count(parts.faq, locale);
    console.log(
      `  ${locale.padEnd(8)} ${post.slug.padEnd(36)} ${String(body).padStart(6)} body ${String(faq).padStart(5)} faq`,
    );
  }
}
console.log();

/* ---- Which articles each language is still missing --------------------- */
const registry = readPostLocales(typesFile);
const slugs = Object.keys(registry);

/* What each locale's bundle actually carries. */
const carried = new Map();
for (const locale of LOCALES) {
  const posts = readBlogPosts(bundleFile(locale));
  carried.set(locale, new Set(posts.map((post) => post.slug)));
}

console.log(`  Coverage against the registry`);
console.log(`  ----------------------------------------------------`);
console.log(`  ${"article".padEnd(36)} languages still missing it`);
for (const slug of slugs) {
  const missing = LOCALES.filter((locale) => !carried.get(locale).has(slug));
  console.log(
    `  ${slug.padEnd(36)} ${missing.length === 0 ? "—" : missing.join(", ")}`,
  );
}
console.log();
