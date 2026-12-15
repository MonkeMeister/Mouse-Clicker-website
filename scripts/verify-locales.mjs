/**
 * Structural verification for the localised content bundles.
 *
 * Every locale must ship the same shape as English: the same pages, the same
 * number of sections and FAQ entries, and the same interpolation placeholders.
 *
 * Blog posts are the exception, and deliberately so. A post is written in
 * English first and translated afterwards, so a locale legitimately carries
 * fewer posts than English does. Posts are therefore compared per slug, over
 * the posts both languages publish, and the registry that says which language
 * publishes which post is checked against the bundles themselves.
 *
 * The bundles are parsed with the TypeScript compiler API rather than
 * imported, so the check works without a bundler and without disturbing the
 * import style used inside the content files.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  readBlogPosts,
  readPostLocales,
  shapeOfFile,
} from "./lib/content-ast.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.resolve(here, "..", "src", "content");
const typesFile = path.join(contentDir, "types.ts");

const FILES = [
  "ui.ts",
  "site.ts",
  "blog.ts",
  "labels.ts",
  "mouse-test.ts",
  "scroll-test.ts",
  "keyboard-test.ts",
  "cps-test.ts",
  "polling-rate-test.ts",
];

/**
 * Every locale, or just one when a name is passed on the command line.
 *
 * Checking a single locale keeps the signal clean while the other bundles are
 * still being written.
 */
const ALL_LOCALES = ["en", "de", "es", "hi", "ja", "pl", "pt-br", "tr"];
const only = process.argv[2];
const LOCALES = only ? ALL_LOCALES.filter((code) => code === only) : ALL_LOCALES;

if (LOCALES.length === 0) {
  console.log(`FAIL — unknown locale "${only}"`);
  process.exit(1);
}

const PLACEHOLDER = /\{[a-zA-Z]+\}/g;

/** A post has to be substantial enough to be a page in its own right. */
const MIN_SECTIONS = 5;
const MIN_FAQS = 4;

const problems = [];

function fail(locale, where, message) {
  problems.push({ locale, where, message });
}

/** The path of the bundle that holds a locale's content. */
function bundleFile(locale, file) {
  return locale === "en"
    ? path.join(contentDir, "en", file)
    : path.join(contentDir, "locales", locale, file);
}

/* ---- The registry that says which language publishes which post -------- */
const registry = readPostLocales(typesFile);
const registrySlugs = Object.keys(registry);

if (registrySlugs.length === 0) {
  console.log("FAIL — POST_LOCALES could not be read from src/content/types.ts");
  process.exit(1);
}

for (const [slug, locales] of Object.entries(registry)) {
  if (locales.length === 0) {
    fail("registry", slug, "no language publishes this post");
  }
  for (const locale of locales) {
    if (!ALL_LOCALES.includes(locale)) {
      fail("registry", slug, `unknown language "${locale}"`);
    }
  }
}

/* ---- Read every locale's blog bundle ---------------------------------- */
const blogs = new Map();

for (const locale of LOCALES) {
  const file = bundleFile(locale, "blog.ts");
  if (!fs.existsSync(file)) {
    fail(locale, "blog.ts", "file missing");
    continue;
  }
  blogs.set(locale, readBlogPosts(file));
}

/* ---- The English reference shape -------------------------------------- */
const reference = new Map();
for (const file of FILES) {
  reference.set(file, shapeOfFile(path.join(contentDir, "en", file)));
}

/**
 * The parts of a blog bundle that are not posts: the title, the description,
 * the heading and the lead. Those are translated in every language.
 */
function blogShell(entries) {
  return entries.filter((entry) => !entry.path.startsWith("blog.posts"));
}

/* ---- Compare every locale against the English reference ---------------- */
for (const locale of LOCALES) {
  if (locale === "en") continue;

  for (const file of FILES) {
    const fullPath = bundleFile(locale, file);
    if (!fs.existsSync(fullPath)) {
      fail(locale, file, "file missing");
      continue;
    }

    const expected = reference.get(file);
    const actual = shapeOfFile(fullPath);

    if (expected.exports.join(",") !== actual.exports.join(",")) {
      fail(
        locale,
        file,
        `exported names differ: [${actual.exports.join(",")}] vs English [${expected.exports.join(",")}]`,
      );
      continue;
    }

    /*
     * Blog posts are compared per slug below, because a locale legitimately
     * carries fewer of them than English does.
     */
    if (file === "blog.ts") {
      compareShell(locale, expected, actual);
      continue;
    }

    if (expected.entries.length !== actual.entries.length) {
      fail(
        locale,
        file,
        `value count differs: ${actual.entries.length} vs English ${expected.entries.length}`,
      );
      continue;
    }

    for (let i = 0; i < expected.entries.length; i += 1) {
      const want = expected.entries[i];
      const got = actual.entries[i];

      if (want.path !== got.path) {
        fail(locale, `${file}:${got.path}`, `structure drift, expected ${want.path}`);
        continue;
      }

      if (want.kind !== got.kind) {
        fail(locale, `${file}:${got.path}`, `value type changed from ${want.kind} to ${got.kind}`);
        continue;
      }

      if (want.kind === "number" && want.value !== got.value) {
        fail(locale, `${file}:${got.path}`, `number changed from ${want.value} to ${got.value}`);
        continue;
      }

      if (want.kind === "string") {
        checkString(locale, file, want, got);
      }
    }
  }

  /* ---- The blog copy must be written in the target language ------------ */
  const englishPosts = blogs.get("en");
  if (!englishPosts) continue;

  /*
   * Posts both languages publish are compared one by one.
   *
   * The shape has to match exactly: the same fields, the same number of
   * sections, the same number of FAQs and the same placeholders. The wording
   * does not, because that is the translation.
   */
  const englishBySlug = new Map(englishPosts.map((post) => [post.slug, post]));

  for (const post of blogs.get(locale) ?? []) {
    const english = englishBySlug.get(post.slug);
    if (!english) continue;

    if (english.entries.length !== post.entries.length) {
      fail(
        locale,
        `blog.ts:${post.slug}`,
        `value count differs: ${post.entries.length} vs English ${english.entries.length}`,
      );
      continue;
    }

    for (let i = 0; i < english.entries.length; i += 1) {
      const want = english.entries[i];
      const got = post.entries[i];

      if (want.path !== got.path) {
        fail(locale, `blog.ts:${post.slug}:${got.path}`, `structure drift, expected ${want.path}`);
        continue;
      }

      if (want.kind !== got.kind) {
        fail(
          locale,
          `blog.ts:${post.slug}:${got.path}`,
          `value type changed from ${want.kind} to ${got.kind}`,
        );
        continue;
      }

      if (want.kind === "number" && want.value !== got.value) {
        fail(
          locale,
          `blog.ts:${post.slug}:${got.path}`,
          `number changed from ${want.value} to ${got.value}`,
        );
        continue;
      }

      if (want.kind === "string") {
        checkString(locale, "blog.ts", want, got);
      }
    }
  }

  const englishText = new Set(
    englishPosts.flatMap((post) =>
      post.entries.filter((entry) => entry.kind === "string").map((entry) => entry.value),
    ),
  );

  for (const post of blogs.get(locale) ?? []) {
    for (const entry of post.entries) {
      if (entry.kind !== "string") continue;
      /* Short values are slugs and identifiers, which are deliberately shared. */
      if (entry.value.trim().length < 60) continue;
      if (englishText.has(entry.value)) {
        fail(locale, `blog.ts:${post.slug}:${entry.path}`, "paragraph copied from the English text");
      }
    }
  }
}

/** Compares the translated parts of a blog bundle. */
function compareShell(locale, expected, actual) {
  const want = blogShell(expected.entries);
  const got = blogShell(actual.entries);

  if (want.length !== got.length) {
    fail(
      locale,
      "blog.ts",
      `value count differs outside the posts: ${got.length} vs English ${want.length}`,
    );
    return;
  }

  for (let i = 0; i < want.length; i += 1) {
    if (want[i].path !== got[i].path) {
      fail(locale, `blog.ts:${got[i].path}`, `structure drift, expected ${want[i].path}`);
      continue;
    }
    if (want[i].kind !== got[i].kind) {
      fail(locale, `blog.ts:${got[i].path}`, `value type changed from ${want[i].kind} to ${got[i].kind}`);
      continue;
    }
    if (want[i].kind === "string") {
      checkString(locale, "blog.ts", want[i], got[i]);
    }
  }
}

/** Compares one string value: never empty, same placeholders. */
function checkString(locale, file, want, got) {
  // An empty English string is intentional; an empty translation is not.
  if (!got.value.trim() && want.value.trim()) {
    fail(locale, `${file}:${got.path}`, "empty string");
    return;
  }

  const wantMarks = (want.value.match(PLACEHOLDER) ?? []).sort().join(",");
  const gotMarks = (got.value.match(PLACEHOLDER) ?? []).sort().join(",");
  if (wantMarks !== gotMarks) {
    fail(
      locale,
      `${file}:${got.path}`,
      `placeholder mismatch: expected [${wantMarks}], got [${gotMarks}]`,
    );
  }
}

/* ---- The registry and the bundles must agree --------------------------- */
for (const locale of LOCALES) {
  const posts = blogs.get(locale);
  if (!posts) continue;

  const actualSlugs = posts.map((post) => post.slug);
  const expectedSlugs = registrySlugs
    .filter((slug) => registry[slug].includes(locale))
    .sort();

  for (const slug of expectedSlugs) {
    if (!actualSlugs.includes(slug)) {
      fail(locale, `blog.ts:${slug}`, "the registry says this language publishes the post, the bundle does not");
    }
  }

  for (const slug of actualSlugs) {
    if (!expectedSlugs.includes(slug)) {
      fail(locale, `blog.ts:${slug}`, "the bundle publishes a post the registry does not list");
    }
  }

  for (const post of posts) {
    if (!post.slug) {
      fail(locale, "blog.ts", "a post has no slug");
      continue;
    }
    checkDepth(locale, post);
  }
}

/* ---- Every post has to be a real article ------------------------------- */
function checkDepth(locale, post) {
  const numberAt = (suffix) =>
    Number(
      post.entries.find(
        (entry) => entry.path === `post.${suffix}` && entry.kind === "number",
      )?.value ?? "0",
    );

  const sections = numberAt("sections.length");
  const faqs = numberAt("faqs.length");

  if (sections < MIN_SECTIONS) {
    fail(locale, `blog.ts:${post.slug}`, `${sections} sections, expected at least ${MIN_SECTIONS}`);
  }
  if (faqs < MIN_FAQS) {
    fail(locale, `blog.ts:${post.slug}`, `${faqs} FAQs, expected at least ${MIN_FAQS}`);
  }

  const lead = post.entries.find(
    (entry) => entry.path === "post.lead" && entry.kind === "string",
  )?.value;
  if (!lead || !lead.trim()) {
    fail(locale, `blog.ts:${post.slug}`, "no lead paragraph");
  }
}

/* ---- Two languages must not publish the same post twice ---------------- */
for (const slug of registrySlugs) {
  const seen = new Set();
  for (const locale of registry[slug]) {
    if (seen.has(locale)) {
      fail("registry", slug, `language "${locale}" is listed twice`);
    }
    seen.add(locale);
  }
}

/* ---- Report ---------------------------------------------------------- */
const byLocale = new Map();
for (const problem of problems) {
  const list = byLocale.get(problem.locale) ?? [];
  list.push(problem);
  byLocale.set(problem.locale, list);
}

for (const locale of LOCALES) {
  const list = byLocale.get(locale) ?? [];
  if (list.length === 0) {
    const posts = blogs.get(locale) ?? [];
    console.log(`PASS  ${locale} — bundle matches the English structure (${posts.length} post(s))`);
  } else {
    console.log(`FAIL  ${locale} — ${list.length} problem(s)`);
    for (const problem of list.slice(0, 15)) {
      console.log(`      ${problem.where}: ${problem.message}`);
    }
    if (list.length > 15) console.log(`      ... and ${list.length - 15} more`);
  }
}

const registryProblems = byLocale.get("registry") ?? [];
if (registryProblems.length > 0) {
  console.log(`FAIL  registry — ${registryProblems.length} problem(s)`);
  for (const problem of registryProblems.slice(0, 15)) {
    console.log(`      ${problem.where}: ${problem.message}`);
  }
}

console.log(`\n${problems.length} problem(s) across ${LOCALES.length} locales`);
process.exit(problems.length > 0 ? 1 : 0);
