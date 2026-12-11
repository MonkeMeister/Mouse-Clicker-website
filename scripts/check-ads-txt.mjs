/**
 * Checks that ads.txt is reachable, exact, and unblocked for the crawlers that
 * matter, and reports whether Google has actually crawled it yet.
 *
 * The AdSense Sites table shows "Ads.txt status: Not found" until the AdSense
 * crawler fetches the file, so a dashboard cell on its own cannot tell you
 * whether the file is broken or the crawler simply has not run. This script
 * answers that question from the outside: it fetches the file the way the
 * crawlers do, and asks Cloudflare whether they have ever asked for it.
 *
 *   node scripts/check-ads-txt.mjs [baseUrl]
 *
 * Exits 0 when the file is correct and reachable, 1 otherwise.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = (process.argv[2] ?? "https://mouselab.io").replace(/\/+$/, "");

// The certified record AdSense hands out for this publisher. Byte for byte:
// one line, no trailing newline, nothing else in the file.
const RECORD = "google.com, pub-9908657950336504, DIRECT, f08c47fec0942fa0";

const ZONE_TAG = "1330d4be3972a9c5910180e81ff27a19";

// The user agents Google's crawlers use. Mediapartners-Google is the one that
// reads ads.txt; the others confirm nothing is blocked on the way in.
const CRAWLER_AGENTS = [
  ["Mediapartners-Google", "Mediapartners-Google"],
  ["Googlebot", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"],
  ["AdsBot-Google", "Mozilla/5.0 (compatible; AdsBot-Google; +http://www.google.com/adsbot.html)"],
];

const problems = [];
const notes = [];

const fail = (message) => problems.push(message);
const note = (message) => notes.push(message);

// --- 1. the file itself ---------------------------------------------------

const res = await fetch(`${BASE}/ads.txt`, { redirect: "manual" });
const body = await res.text();

if (res.status !== 200) fail(`ads.txt returned ${res.status}, expected 200`);

const type = res.headers.get("content-type") ?? "";
if (!type.startsWith("text/plain")) fail(`ads.txt content-type is "${type}", expected text/plain`);

if (body !== RECORD) {
  fail(`ads.txt body is ${JSON.stringify(body)}, expected ${JSON.stringify(RECORD)}`);
} else if (Buffer.byteLength(body, "utf8") !== 58) {
  fail(`ads.txt is ${Buffer.byteLength(body, "utf8")} bytes, expected 58`);
}

// --- 2. the www host redirects to the apex ---------------------------------

const www = await fetch(`${BASE.replace(/^https?:\/\/[^/]+/, "https://www." + BASE.replace(/^https?:\/\//, "").split("/")[0])}/ads.txt`, {
  redirect: "manual",
}).catch(() => null);

if (www) {
  const location = www.headers.get("location") ?? "";
  if (www.status !== 301 && www.status !== 308) {
    fail(`www ads.txt returned ${www.status}, expected a redirect to the apex`);
  } else if (!location.includes("/ads.txt")) {
    fail(`www ads.txt redirects to "${location}", expected a redirect to the apex ads.txt`);
  }
}

// --- 3. the crawlers are not blocked ---------------------------------------

for (const [label, ua] of CRAWLER_AGENTS) {
  const res = await fetch(`${BASE}/ads.txt`, {
    headers: { "User-Agent": ua, Accept: "*/*" },
    redirect: "manual",
  });
  const text = await res.text();

  if (res.status !== 200) {
    fail(`${label} got ${res.status}, expected 200`);
  } else if (text !== RECORD) {
    fail(`${label} got ${JSON.stringify(text.slice(0, 80))}, expected the certified record`);
  }
  if (res.headers.get("cf-mitigated")) {
    fail(`${label} was challenged by Cloudflare (cf-mitigated: ${res.headers.get("cf-mitigated")})`);
  }
}

// --- 4. has Google crawled it yet? -----------------------------------------
// Reads the local Wrangler OAuth token so the zone's own request logs can be
// queried. Analytics are optional: if the token is missing or stale the check
// is skipped rather than failed.

const readWranglerToken = () => {
  const candidates = [
    path.join(os.homedir(), "AppData", "Roaming", "xdg.config", ".wrangler", "config", "default.toml"),
    path.join(os.homedir(), ".config", ".wrangler", "config", "default.toml"),
    path.join(os.homedir(), ".wrangler", "config", "default.toml"),
  ];
  for (const file of candidates) {
    try {
      const raw = fs.readFileSync(file, "utf8");
      const token =
        (raw.match(/^oauth_token\s*=\s*"(.*)"/m) || raw.match(/^access_token\s*=\s*"(.*)"/m) || [])[1];
      if (token) return token;
    } catch {
      // Try the next location.
    }
  }
  return null;
};

const token = readWranglerToken();

if (!token) {
  note("Cloudflare analytics skipped: no Wrangler OAuth token found.");
} else {
  // Cloudflare allows a zone to query at most 4 weeks and 2 days of history.
  const since = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000).toISOString();

  const query = `{
    viewer {
      zones(filter: {zoneTag: "${ZONE_TAG}"}) {
        httpRequestsAdaptiveGroups(
          limit: 200
          filter: { datetime_geq: "${since}" clientRequestPath: "/ads.txt" }
          orderBy: [count_DESC]
        ) {
          count
          dimensions { date clientRequestHTTPHost edgeResponseStatus userAgent }
        }
      }
    }
  }`;

  try {
    const gql = await fetch("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    const json = await gql.json();
    const groups = json?.data?.viewer?.zones?.[0]?.httpRequestsAdaptiveGroups ?? [];

    if (json.errors) {
      note(`Cloudflare analytics unavailable: ${json.errors[0].message}`);
    } else {
      let crawlerHits = 0;
      let googlebotHits = 0;

      for (const group of groups) {
        const ua = group.dimensions.userAgent ?? "";
        const count = group.count ?? 0;
        if (/Mediapartners/i.test(ua)) crawlerHits += count;
        if (/Googlebot/i.test(ua)) googlebotHits += count;
      }

      console.log(`  /ads.txt requests over the last 29 days: ${groups.length} groups`);
      for (const group of groups) {
        const d = group.dimensions;
        console.log(
          `    ${String(group.count).padStart(4)}  ${d.date}  ${d.clientRequestHTTPHost}  ${d.edgeResponseStatus}  ${String(d.userAgent).slice(0, 70)}`,
        );
      }
      console.log(`  Mediapartners-Google (ads.txt crawler) hits: ${crawlerHits}`);
      console.log(`  Googlebot hits: ${googlebotHits}`);

      if (crawlerHits === 0) {
        note(
          "Google's ads.txt crawler has not requested /ads.txt yet. Until it does, AdSense keeps showing 'Not found' no matter what the file contains.",
        );
      }
    }
  } catch (error) {
    note(`Cloudflare analytics unavailable: ${error.message}`);
  }
}

// --- report ----------------------------------------------------------------

for (const message of notes) console.log(`note: ${message}`);

if (problems.length) {
  console.error("");
  for (const message of problems) console.error(`FAIL  ${message}`);
  console.error(`\n${problems.length} problem(s) with ads.txt.`);
  process.exit(1);
}

console.log("\nOK  ads.txt serves the certified record to every crawler.");
