// The timeline lives on its own subdomain. next.config.js handles real page
// loads; this covers client-side navigation (next/link, router.push), which
// never asks the server for the page and so would slip past those redirects.

const MAIN_URL = "https://www.boriskirov.me";
const TIMELINE_HOST = "timeline.boriskirov.me";
const TIMELINE_URL = `https://${TIMELINE_HOST}`;

/**
 * Where a client-side navigation should really go, or null to let it happen.
 * Returns an absolute URL (or "/") to hard-navigate to.
 */
export function timelineRedirect(hostname, url) {
  const path = url.split(/[?#]/)[0];
  const isTimelinePath = path === "/timeline";

  if (hostname === TIMELINE_HOST) {
    // Only the timeline exists here; everything else is on the main site.
    return isTimelinePath ? "/" : MAIN_URL + url;
  }
  // Main site (localhost is left alone so development keeps working).
  if (isTimelinePath && hostname.endsWith("boriskirov.me")) {
    return TIMELINE_URL;
  }
  return null;
}

/** Where the "home" button should go: the main site from the subdomain. */
export function homeUrl(hostname) {
  return hostname === TIMELINE_HOST ? MAIN_URL : "/";
}
