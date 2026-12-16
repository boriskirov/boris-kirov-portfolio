// Shared by the server (lib/timeline.js) and the Lifeline component, so both
// read a title's links the same way. Pure: no fs, safe in the browser bundle.
//
// A link is `[text](url)`, optionally with a thumbnail in the standard
// markdown title slot: `[text](url "/timeline/cover.png")`. The thumbnail is a
// site-relative path (a file in /public) or an https URL.

const LINK = /\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/;
const SAFE_URL = /^(https?:\/\/|\/)/;

/**
 * Splits a title into plain strings and links:
 *   ["Built ", { label, href, image }, " for EUI"]
 * Links with an unsafe href come back as plain text, so nothing is ever
 * injected as HTML or a javascript: URL.
 */
export function parseTitle(text) {
  // split() with capture groups → [text, label, href, image, text, label, …]
  const parts = text.split(new RegExp(LINK.source, "g"));
  const nodes = [];
  for (let i = 0; i < parts.length; i += 4) {
    if (parts[i]) nodes.push(parts[i]);
    const [label, href, image] = [parts[i + 1], parts[i + 2], parts[i + 3]];
    if (!label) continue;
    if (SAFE_URL.test(href)) {
      nodes.push({
        label,
        href,
        image: image && SAFE_URL.test(image) ? image : null,
      });
    } else {
      nodes.push(label);
    }
  }
  return nodes;
}
