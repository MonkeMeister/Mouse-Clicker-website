import { getContent } from "@/content/registry";
import type { BlogPost } from "@/content/types";
import { localePath, type Locale } from "@/lib/i18n";

/**
 * Slugs of every blog post, independent of language.
 *
 * Re-exported from the content contract rather than declared here, so the
 * proxy can check a slug without pulling the whole content registry into the
 * middleware bundle.
 */
export { POST_SLUGS, postLocales } from "@/content/types";

/**
 * Publication date of the articles, as an ISO 8601 date.
 *
 * It is a constant rather than a `new Date()` call during render, so the
 * structured data stays identical between builds and the pages stay
 * prerenderable.
 */
export const POST_PUBLISHED_AT = "2026-11-23";

/**
 * The publication date of one post.
 *
 * Posts written after the first batch carry their own date, so the structured
 * data never claims a date the page does not show.
 */
export function postPublishedAt(post: BlogPost): string {
  return post.publishedAt ?? POST_PUBLISHED_AT;
}

/**
 * Every blog post for one locale, in display order.
 *
 * Newest first. The sort is stable, so posts published on the same day keep
 * the order they are written in the bundle.
 */
export function getPosts(locale: Locale): BlogPost[] {
  const posts = getContent(locale).blog.posts;
  return [...posts].sort((a, b) => {
    const left = postPublishedAt(a);
    const right = postPublishedAt(b);
    if (left === right) return 0;
    return left < right ? 1 : -1;
  });
}

export function getPost(locale: Locale, slug: string): BlogPost | undefined {
  return getPosts(locale).find((post) => post.slug === slug);
}

/** Lightweight registry used by the blog index. */
export function getPostNav(locale: Locale) {
  return getPosts(locale).map((post) => ({
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    readTime: post.readTime,
    dateLabel: post.dateLabel,
    href: localePath(locale, `/blog/${post.slug}`),
  }));
}
