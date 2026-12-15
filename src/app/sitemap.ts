import type { MetadataRoute } from "next";
import { LOCALES, localeUrl } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { POST_SLUGS, postLocales } from "@/lib/blog";
import { TOOL_SLUGS } from "@/lib/tools";
import { languageAlternates } from "@/lib/seo";

const LAST_MODIFIED = new Date("2026-11-22T00:00:00.000Z");

const STATIC_PAGES = [
  { path: "/", priority: 1 },
  { path: "/tools", priority: 0.9 },
  { path: "/about", priority: 0.5 },
  { path: "/blog", priority: 0.6 },
  { path: "/contact", priority: 0.4 },
  { path: "/privacy-policy", priority: 0.3 },
];

/**
 * Every page of every language, with the hreflang alternates attached so
 * search engines can see the full translation cluster for each page.
 *
 * A blog post is published in English first and translated afterwards, so the
 * posts are listed per language: only the languages that carry a post get an
 * entry for it, and the cluster names only those languages. A cluster that
 * pointed at a translation that does not exist would send Google to a 404.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...STATIC_PAGES.map((page) => ({
      path: page.path,
      priority: page.priority,
    })),
    ...TOOL_SLUGS.map((slug) => ({
      path: `/tools/${slug}`,
      priority: 0.9,
    })),
  ];

  const pages = LOCALES.flatMap((locale) =>
    paths.map((page) => ({
      url: localeUrl(SITE.url, locale.code, page.path),
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly" as const,
      priority: page.priority,
      alternates: {
        languages: languageAlternates(page.path),
      },
    })),
  );

  const posts = POST_SLUGS.flatMap((slug) => {
    const locales = postLocales(slug);
    const path = `/blog/${slug}`;

    return locales.map((code) => ({
      url: localeUrl(SITE.url, code, path),
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      alternates: {
        languages: languageAlternates(path, locales),
      },
    }));
  });

  return [...pages, ...posts];
}
