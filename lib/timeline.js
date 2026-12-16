import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { parseTitle } from "./timeline-links";

const FILE = path.join(process.cwd(), "timeline", "timeline.yaml");

// "2026-03-14" → "14/03/2026", "2026-03" → "03/2026". Split by hand: `new Date()`
// on a date-only string shifts by timezone.
function formatLabel(date) {
  const [year, month, day] = date.split("-");
  return [day, month, year].filter(Boolean).join("/");
}

/**
 * Reads timeline/timeline.yaml and returns entries oldest first, which is
 * left to right on the page:
 *   [{ number: "01", date: "2026-03-03", label: "03/03/2026", title }]
 * `number` is the entry's place in time (oldest = 01), so it stays stable
 * when newer entries are added.
 */
export function getTimeline() {
  const raw = yaml.safeLoad(fs.readFileSync(FILE, "utf8")) ?? [];

  const entries = raw
    .map(({ date, title }) => ({
      date: String(date ?? ""),
      title: String(title ?? "").trim(),
    }))
    .filter((entry) => entry.date && entry.title)
    .sort((a, b) => a.date.localeCompare(b.date));

  return entries.map((entry, i) => ({
    ...entry,
    number: String(i + 1).padStart(2, "0"),
    label: formatLabel(entry.date),
  }));
}

// --- Thumbnails -------------------------------------------------------------
// A link shows a hover thumbnail when its title names an image (see
// timeline-links.js) or, failing that, when the linked page publishes a
// social preview image (og:image / twitter:image). Looked up at build time,
// so visitors never wait on it; anything that fails just has no thumbnail.

const FETCH_TIMEOUT_MS = 5000;
const lookups = new Map(); // url → Promise<string | null>, one request each

function metaImage(html, baseUrl) {
  let twitter = null;
  for (const tag of html.match(/<meta\s[^>]*>/gi) ?? []) {
    const key = /(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
    const value = /content\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1];
    if (!key || !value) continue;
    const src = value.replace(/&amp;/g, "&");
    try {
      const absolute = new URL(src, baseUrl);
      if (!/^https?:$/.test(absolute.protocol)) continue;
      if (key === "og:image") return absolute.href;
      if (key === "twitter:image" && !twitter) twitter = absolute.href;
    } catch {
      // unparseable URL: ignore this tag
    }
  }
  return twitter;
}

function previewImage(url) {
  if (!lookups.has(url)) {
    lookups.set(
      url,
      (async () => {
        try {
          const res = await fetch(url, {
            signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
            headers: {
              accept: "text/html",
              "user-agent": "Mozilla/5.0 (compatible; timeline-thumbnails)",
            },
          });
          if (!res.ok) return null;
          // The tags live in <head>; no need to read a whole page.
          return metaImage((await res.text()).slice(0, 200000), res.url);
        } catch {
          return null;
        }
      })(),
    );
  }
  return lookups.get(url);
}

/**
 * Adds `thumbs` to each entry: { [href]: imageUrl } for the links that have
 * one. An image named in the title wins over the page's preview image.
 */
export async function withThumbnails(entries) {
  return Promise.all(
    entries.map(async (entry) => {
      const links = parseTitle(entry.title).filter((n) => n.href);
      const found = await Promise.all(
        links.map(async (link) => [
          link.href,
          link.image ||
            (link.href.startsWith("http")
              ? await previewImage(link.href)
              : null),
        ]),
      );
      return {
        ...entry,
        thumbs: Object.fromEntries(found.filter(([, image]) => image)),
      };
    }),
  );
}
