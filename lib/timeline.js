import fs from "fs";
import path from "path";
import yaml from "js-yaml";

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
