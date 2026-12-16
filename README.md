# MouseLab

Free, browser-based diagnostics for mouse, keyboard and pointer hardware.
Every test reads the events your computer actually receives — no download, no
signup, nothing uploaded.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build      # production build
npm start          # serve the production build
npm test           # 40 assertions over the diagnostic rules
```

```bash
npm run verify:locales   # every locale bundle matches the English structure
npm run audit:characters # no stray characters from another writing system
npm run sweep:locales    # live sweep of every route, hreflang, canonicals
npm run verify:notfound  # every locale returns a real 404 in its own language
npm run count:blog       # word count per language and per English article
```

The three `verify`/`sweep` scripts expect a server on `http://localhost:3000`.
They take a base URL argument, so they can also be pointed at a preview:

```bash
npm run sweep:locales -- http://localhost:8787
```

## Deploying to Cloudflare Workers

The site runs on Cloudflare Workers through the OpenNext adapter.

```bash
npm run preview     # build + serve in the real Workers runtime (workerd)
npm run deploy      # build + deploy to your Cloudflare account
npm run upload      # build + upload a version without promoting it
```

The Cloudflare configuration is committed rather than generated, so it cannot
drift between builds:

| File | Purpose |
|---|---|
| `wrangler.jsonc` | The Worker itself — name, entry point, assets, compatibility flags |
| `open-next.config.ts` | Adapter settings; the read-only static-assets cache, since nothing revalidates |
| `public/_headers` | Long-lived cache headers for the hashed build assets |
| `.dev.vars` | Local-only variables for `next dev`; gitignored |

**The Worker name must match in two places:** the `name` in `wrangler.jsonc` and
the Worker in the Cloudflare dashboard. If they diverge, the deploy fails with a
name error from Wrangler.

This project deliberately has **no `WORKER_SELF_REFERENCE` binding**. The
self-reference is only used by the Durable Object queue and by the Pages Router
`res.revalidate` patch, and MouseLab needs neither — every route is
prerendered and never revalidated. It also cannot work on a first deploy: the
binding names the Worker that is being created, and Wrangler resolves service
bindings against Workers that already exist, so the first build fails and the
Worker never gets created.

**Connecting a GitHub repository.** Cloudflare's Workers Builds can build and
deploy on every push:

- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Root directory: `/`

Set the Worker name in the dashboard to `mouselab` so it matches
`wrangler.jsonc`.

**One thing to know about 404s.** With Cache Components, routes are partially
prerendered: the static shell — and the `200` status line that arrives with
it — is on the wire before the page component runs. A `notFound()` raised that
late can no longer change the status, so an unknown tool or blog URL would
answer `200` with a not-found page: a soft 404. `src/proxy.ts` therefore checks
the tool and post slug before the request reaches the route and rewrites
unknown ones to the catch-all, which is not prerendered and so answers a real
`404` — with the not-found page still in the visitor's language.

**Every path has to go through the proxy.** The proxy matcher excludes only the
routes Next serves itself (`robots.txt`, `sitemap.xml`, `icon.svg` and
`favicon.ico`). Everything else — including paths that contain a dot and paths
under `/api` — is rewritten to a locale-prefixed URL first, so an unknown path
lands on the prerendered catch-all and answers a real `404`.

That exclusion matters because of how the Workers runtime behaves. A path with
no prerendered entry has to be rendered on the fly, and a runtime render of the
root `/_not-found` never settles on workerd: Cloudflare gives up on the request
and answers **error 1101, "Worker threw exception"**, instead of a 404. Routing
those paths through the proxy keeps them off that code path entirely.

**The `cookie` package is pinned.** `package.json` carries an npm `override` for
`cookie`, which OpenNext uses to parse the incoming cookie header.

```json
"overrides": { "cookie": "0.7.2" }
```

From `cookie@1.0.0` onwards the package is compiled from TypeScript and its
CommonJS entry point sets `__esModule: true`. esbuild's `__toESM` interop then
skips the `default` export for such a module, so OpenNext's
`cookieParser.parse(cookieHeader)` reads `.default` of `undefined` and throws.
The result is a `TypeError` on **every request that carries a `Cookie` header**
— which is every request from a real browser, and none of them from `curl`.
That is Cloudflare error 1101 again, on the site itself rather than on a stray
URL. `cookie@0.7.2` is plain CommonJS without the `__esModule` marker, so the
interop behaves as OpenNext expects.

**Deploy with `npm run deploy`, not `wrangler deploy`.** Two steps matter here,
and the script runs them in this order.

`opennextjs-cloudflare build` compiles the app and writes `.open-next/`.
`opennextjs-cloudflare deploy` then **deploys that build** — it does not compile
anything itself, so a deploy without a fresh build ships the previous
artifacts and quietly leaves the change undeployed.

The deploy step also runs `populateCache`, which copies the read-only
incremental cache into the Worker assets under
`cdn-cgi/_next_cache/<build id>/`. A plain `wrangler deploy` skips that, so
every request misses the cache and has to be rendered on the fly — slow, and
with the 404 problem above.

## Advertising

The site is funded by Google AdSense. The publisher ID lives in `src/lib/site.ts`:

```ts
export const ADSENSE = {
  client: "ca-pub-9908657950336504",
  slots: {
    leaderboard: "8407273822",
    rectangle: "7094192153",
  },
  autoAds: false,
} as const;
```

The two slot IDs are the ad units in the AdSense dashboard, both responsive
display units:

| Placement | Slot ID | Where it renders |
|---|---|---|
| `leaderboard` | `8407273822` | Below the tool on a tool page, below the hero on the home page |
| `rectangle` | `7094192153` | Mid-page on a tool page, below the article body on a blog post |

A placement whose slot ID is empty renders the neutral placeholder instead, so a
missing ID never leaves a broken frame on the page.

**The script is loaded up front, in the `<head>`.**
`src/app/[locale]/layout.tsx` renders Google's own snippet with
`next/script` and `strategy="beforeInteractive"`, so it is in the HTML the
server actually sends. That is not a stylistic choice: AdSense's site
verification and site review look for the snippet in the raw HTML, and the
AdSense crawler never scrolls or clicks, so a script injected by JavaScript
after the page loads is invisible to it. The tag is Google's snippet
unmodified and `async`, so it never blocks rendering or the tester.

**Auto ads are off by default.** `autoAds: true` adds `data-ad-client` to the
`<body>`, which lets Google place units wherever it likes. MouseLab places its
own units deliberately, so turn it on only if you want automatic placements as
well as the manual ones. Auto ads are also off in the AdSense dashboard.

**`public/ads.txt` carries the certified record.**

```
google.com, pub-9908657950336504, DIRECT, f08c47fec0942fa0
```

That line came from AdSense → Sites → `mouselab.io` → Verify site ownership →
Ads.txt snippet. Do not change it: an incorrect or missing record can stop ads
from serving entirely.

Keep the file byte-for-byte identical to the snippet above: 58 bytes, one line,
no trailing newline, no comment lines in front of it. Earlier revisions carried
a block of `#` comments above the record; the bare record is what AdSense's own
"Copy" button produces, so it is the shape to match.

**Ads.txt status is "Authorized".** The cell in the AdSense Sites table read
"Not found" from 2026-11-23 until 2026-12-13, then flipped on its own. That was
the expected path: Google only runs the ads.txt crawler against a site that has
left "Getting ready", so the status stays "Not found" while the review is
pending no matter what the file contains. Nothing about the file had to change
— it has been byte-identical to the AdSense snippet since 2026-12-01.

To check this from the outside rather than from the dashboard:

```
node scripts/check-ads-txt.mjs https://mouselab.io
```

It fetches the file the way the crawlers do — `Mediapartners-Google`,
`Googlebot`, `AdsBot-Google` — checks the status, the content type and the
exact bytes, follows the `www` redirect, and then asks Cloudflare whether
Google has actually requested `/ads.txt`. It exits 0 while the file is
correct and reachable, 1 otherwise.

## AdSense status

As of 2026-12-15:

| | |
|---|---|
| Approval status | **Needs attention** |
| Status details | **Low value content** |
| Ads.txt status | Authorized |
| Site ownership | Verified |
| Payments | Profile complete |
| Ads settings | Confirmed |

**"Low value content" is the blocker, and it is a content problem.** Google's
own wording on the site detail page: a site must "provide substantial unique
value, establish a consistent presence on the web, and show a level of user
interest that supports a commercial advertising partnership", and before
re-submitting it must "provide authentic, high-quality information, tools, or
services", "exhibit ongoing curation and structural maintenance" and "generate
and sustain genuine user interest". It links to the AdSense content and user
experience guidance, Google's thin-content spam policies, and the web search
spam policies.

**The remediation is a content campaign, English first.** The site had five
tools and two articles per language — roughly 3,000 words a language — which is
thin for a site whose whole premise is depth. The campaign is thirteen new
articles: five guides, one for each tool, then eight more on the subjects
around them. The other languages are translated after the English is approved,
which is why the article registry is per language rather than per slug.

| Article | Tool it explains |
|---|---|
| `testing-every-mouse-button` | mouse test |
| `what-your-scroll-wheel-sends` | scroll test |
| `rollover-ghosting-and-key-repeat` | keyboard test |
| `clicks-per-second-explained` | clicks-per-second test |
| `polling-rate-explained` | polling rate test |
| `mouse-dpi-and-sensitivity` | mouse test |
| `pointer-acceleration-explained` | mouse test |
| `input-latency-explained` | polling rate test |
| `why-your-cursor-stutters` | polling rate test |
| `wired-wireless-and-bluetooth` | polling rate test |
| `key-repeat-delay-and-rate` | keyboard test |
| `multiple-monitors-and-scaling` | mouse test |
| `reading-a-mouse-specification` | mouse test |

Each is 1,500–1,900 words over seven sections with six FAQs, in the same voice:
British spelling, no marketing register, real browser APIs named, and an
explicit line about what a page can and cannot observe. The English blog went
from two articles to fifteen, and from 2,917 words to 30,624 — ten times the
depth it had when the verdict landed. The sitemap went from 104 URLs to 117.

Re-requesting the review is a two-step action on the site detail page: tick
**"I confirm I have fixed the issues"**, then press **"Request review"**. Only
tick it once the content work is genuinely done — the confirmation is a real
assertion to Google, and it is the step that re-enters the site for review.

Two dashboard items are already done and should not be redone:

- **Site ownership** shows a green check. The AdSense snippet is in the
  `<head>` of every page and `public/ads.txt` is published at the root of the
  domain, so both verification methods work.
- **The certified CMP** is published. For visitors in the EEA, the UK and
  Switzerland, Google requires a certified consent manager; it comes free
  through AdSense (Privacy & messaging → European regulations → Funding
  Choices) and serves the consent banner in every language the site ships.

One account-level item is still outstanding: the AdSense dashboard shows an
"Activate your account" notification. Activating the account is a separate
action from the site review and has to be done in the dashboard.

**What the copy promises.** The site claims that measurement data never leaves
the browser, which stays true: AdSense never sees your clicks. The footer, the
hero and the meta description all scope that claim to the measurements, and
the privacy policy names Google AdSense and the opt-out routes. The privacy
policy also says the advertising script is loaded as soon as a page opens and
loads asynchronously, which is exactly what the code does.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 App Router, React 19, TypeScript |
| Styling | Tailwind CSS v4 (`@theme` tokens in `src/app/globals.css`) |
| Type | Ubuntu Sans Variable, self-hosted from `/public/fonts` |
| Rendering | Every route prerendered as static HTML |
| Hosting | Cloudflare Workers via `@opennextjs/cloudflare` |

## Internationalisation

Eight languages ship with the site. English lives at the site root so the
original URLs keep their equity; every other language gets its own prefix and
its own complete page set.

| Language | URL prefix | hreflang |
|---|---|---|
| English | `/` | `en` |
| German | `/de` | `de` |
| Spanish | `/es` | `es` |
| Hindi | `/hi` | `hi-IN` |
| Japanese | `/ja` | `ja` |
| Polish | `/pl` | `pl` |
| Portuguese (Brazil) | `/pt-br` | `pt-BR` |
| Turkish | `/tr` | `tr` |

**How routing works.** Every page lives under `src/app/[locale]/`, which is
also the root layout, so `<html lang>` and `dir` are correct per language.
`src/proxy.ts` rewrites unprefixed paths to `/en` and 308-redirects `/en/...`
back to the clean URL, so every page has exactly one address.

**How search engines see it.** Each page emits `hreflang` alternates for the
languages that publish it plus `x-default`, a per-language canonical URL, and an
`inLanguage` value inside the JSON-LD. The sitemap lists every URL that exists —
88 shared pages (11 per language × 8) plus the articles, each one only in the
languages that carry it — with its own `xhtml:link` alternate cluster. The
language switcher's links stay in the DOM and are hidden with the `hidden`
attribute rather than being mounted on click, so a crawler finds a real link to
every language of the page it is on. On an article that has not been translated
yet, the switcher offers only the languages that have it, because a link to a
translation that does not exist is a link to a 404.

**Where the copy lives.**

```
src/content/
├── en/                    English source of truth
│   ├── ui.ts              chrome strings (nav, footer, buttons)
│   ├── site.ts            home, tools index, about, contact, privacy
│   ├── blog.ts            the blog index, and the two original articles
│   ├── posts/             one file per article, imported by blog.ts
│   ├── labels.ts          labels for the five interactive panels
│   └── <tool>.ts          one file per tool: long-form copy + FAQ
├── locales/<code>/        the same files, per language
├── types.ts               the content contract every bundle satisfies
└── registry.ts            locale → bundle map
```

Each locale bundle exports the identical `LocaleContent` shape, so a page
renders identically whatever the language. `src/lib/i18n.ts` holds the locale
registry and the path helpers; `src/lib/seo.ts` builds the hreflang maps.

**An article is written in English first and translated afterwards.** That is
why `POST_LOCALES` in `src/content/types.ts` maps each article slug to the
languages that publish it, rather than every slug existing in every language.
The registry is the second source of truth next to the locale bundles, and
`npm run verify:locales` checks the two against each other: a language that
claims an article it does not carry, or carries one the registry does not list,
fails the run.

Three things follow from that registry:

- The proxy checks the slug *and* the language, so `/de/blog/<english-only-slug>`
  is a real 404 rather than a page with no article on it.
- The sitemap and the hreflang cluster list only the languages that publish the
  article, because a cluster that names a translation that does not exist would
  send Google to a 404.
- `generateStaticParams` on the article route only prerenders the combinations
  that exist, so no prerendered 404 shells are produced for untranslated pairs.

Adding a language. Add an entry to `LOCALES` in `src/lib/i18n.ts`, copy
`src/content/en/` to `src/content/locales/<code>/`, translate the files,
register the bundle in `src/content/registry.ts`, and add the new code to
`POST_LOCALES` for every article it publishes. Then run
`npm run verify:locales` and `npm run sweep:locales`.

**The 404 page is localised too.** A not-found file receives no route params,
so `src/app/[locale]/not-found.tsx` is a client component that reads the locale
from the router and picks its copy out of `src/content/notFoundCopy.ts`. It is
deliberately not a server component reading a request header: reading headers
opts the boundary into dynamic rendering, the response is flushed before the
404 status is known, and a real 404 becomes a soft 404. `src/proxy.ts` decides
which URLs are missing at routing level, so the status is always a real 404.

## Layout

```
src/
├── app/
│   ├── [locale]/          every route, and the root layout
│   │   ├── page.tsx       homepage — hero, live tester, tool grid, FAQ
│   │   ├── tools/         tool index and one route for all five tools
│   │   └── about/ contact/ blog/ privacy-policy/
│   │       └── blog/[slug]/  one route for every article
│   ├── sitemap.ts robots.ts
├── components/
│   ├── Header.tsx Footer.tsx Logo.tsx Container.tsx
│   ├── LanguageSelector.tsx  globe switcher, keeps the reader on the page
│   ├── ToolPage.tsx       the shared tool-page template
│   ├── AdSlot.tsx         the ad unit, with a placeholder fallback
│   ├── RelatedTools.tsx JsonLd.tsx
│   ├── views/             one view component per page type
│   └── tools/             one client component per diagnostic
├── content/               long-form copy + FAQ, per language
│   ├── notFoundCopy.ts    the 404 strings for every language, client-safe
│   ├── en/posts/          one file per article, imported by en/blog.ts
├── lib/
│   ├── analysis.ts        pure diagnostic rules (unit tested)
│   ├── i18n.ts            locale registry and path helpers
│   ├── seo.ts             hreflang and canonical helpers
│   ├── tools.ts           tool registry
│   ├── blog.ts            blog registry, post slugs and the publish date
│   └── site.ts            site name, URL, build year, AdSense config
├── proxy.ts               locale rewrite / redirect, and the 404 routing
└── scripts/
    ├── verify-logic.ts    the test suite
    └── lib/content-ast.mjs  reads the content bundles without importing them

wrangler.jsonc            the Cloudflare Worker
open-next.config.ts       the OpenNext adapter settings
public/_headers           cache headers for the hashed build assets
public/ads.txt            the AdSense seller record for the root domain
```

## Adding a tool

1. Create `src/content/en/<slug>.ts` exporting a `ToolContent` object — intro,
   steps, sections, FAQs, related slugs.
2. Create the interactive component in `src/components/tools/`, taking its
   strings from a `labels` prop so it can be localised.
3. Register it in `src/lib/tools.ts` and add it to the `buildPanels` map in
   `src/app/[locale]/tools/[slug]/page.tsx`.
4. Copy and translate the content file for every locale under
   `src/content/locales/<code>/`.

The page template, schema, breadcrumbs, related-tools block and ad slots are
all handled by `ToolPage`.

## Design rules worth keeping

**The tool comes before the advertising.** The interactive tester is always the
first thing on the page. Ad slots sit after the result the user came for —
never above it. This is the main structural difference from the reference
site, which places its ad above the tool on every page.

**Two ad slots per page, both below the content.** A `leaderboard` unit below the
tester and a `rectangle` unit further down the page. `AdSlot.tsx` still falls
back to a neutral placeholder for any placement whose slot ID is empty, so a
missing ID never leaves a broken frame.

**Schema on every tool page.** `WebPage`, `SoftwareApplication`, `FAQPage` and
`BreadcrumbList` are emitted together by `ToolPage.tsx`.

**Real content, not filler.** Each tool page carries roughly 2,000–2,600 words
plus an eight-question FAQ, written to be genuinely useful rather than
keyword-stuffed. The articles are written the same way: 1,500–1,900 words each,
in seven sections with their own FAQ, in the same voice — British spelling, no
marketing voice, real browser APIs named, and an explicit line about what a page
can and cannot observe. The English blog now carries fifteen articles; the
other seven languages carry the two original ones until their translations
land.

**The blog is a real page set, not a placeholder list.** Each article is a
prerendered page at `/blog/<slug>` with its own title, description, canonical
URL, hreflang cluster, `Article` and `FAQPage` schema, breadcrumbs and a link
to the tool it explains. `src/content/en/blog.ts` holds the index copy and the
two original articles inline; the newer ones live one per file under
`src/content/en/posts/` and are imported into it, which keeps a parallel
writing session from having every writer touch the same file.
`src/content/types.ts` owns `POST_LOCALES`, the slug-to-languages registry that
the route, the sitemap and the proxy all read from. Adding an article means
adding its slug there, writing the body, and translating it into the other
languages in turn.

**Every language is a first-class page set.** A locale is never a machine
translation of the English page. Each one is rewritten for native readers,
with its own search terms, while keeping the same facts, the same structure
and the same measured values.

## Three implementation details that are easy to get wrong

**Wheel events need a native, non-passive listener.** React registers
`onWheel` as a passive root listener, so `preventDefault()` inside it does
nothing and the page scrolls out from under the cursor. `ScrollTester.tsx`
attaches the listener directly to the surface with `{ passive: false }`.

**`pointermove` is attached natively too.** `PollingRateTester.tsx` binds the
listener to the surface element rather than relying on React's delegated
plumbing, so the measurement never depends on the event delegation path.

**The root layout lives inside the dynamic segment.** With every route under
`[locale]`, `src/app/[locale]/layout.tsx` is the root layout and there is no
top-level `src/app/layout.tsx`. That is what allows `<html lang>` to change
per language without making the whole app dynamic.

## Tests

`npm test` runs 40 assertions over the rules that decide whether a device is
healthy — wheel direction and reverse-jump detection, notched-wheel versus
trackpad classification, switch-chatter timing, rollover evaluation and
polling-rate windowing. Those functions live in `src/lib/analysis.ts` and are
the same ones the UI components call.

`npm run verify:locales` compiles every locale bundle and compares its shape
against the English one, so a missing field or a stray key fails loudly instead
of rendering an empty block. It also fails a locale that has copied a
paragraph of the English article verbatim. Articles are compared per slug over
the ones both languages publish, and the `POST_LOCALES` registry is checked
against the bundles, so an article that is missing from a language that claims
it fails the run. Pass a locale name to check just one bundle:
`node scripts/verify-locales.mjs ja`.

`npm run audit:characters` guards the non-Latin bundles against a subtler
fault. The structural verifier cannot tell that a Japanese article has picked
up a stray Chinese character or a Korean fragment, because the text is still
valid TypeScript and the shape is unchanged. The audit compares every
non-ASCII codepoint in a locale's `blog.ts` against the codepoints already
present in that locale's other content files, and reports anything that
belongs to another writing system.

`npm run sweep:locales` requests every route against a running server and
checks each one for the right `<html lang>`, a localised title and heading,
copy that is not still English, the hreflang cluster of the languages that
publish it, a matching canonical URL, a language switcher that links to every
language of the same page that exists, the `/en/...` → 308 redirect, and a 404
for unknown paths — including an article in a language it has not been
translated into yet.

`npm run verify:notfound` checks that each locale's 404 returns a real 404
status, carries that language's copy, and stays `noindex`.

