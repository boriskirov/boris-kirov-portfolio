/* next.config.js  */
module.exports = {
  i18n: {
    locales: ["en"],
    defaultLocale: "en",
  },
  // The timeline lives only at timeline.boriskirov.me.
  // - On the main domain, /timeline redirects to the subdomain.
  // - On the subdomain, /timeline redirects to its root (which is rewritten
  //   to the page below), so there is one canonical URL, and every other page
  //   (/about, /dashboard, ...) redirects to the main site.
  // localhost is untouched, so /timeline still works in development.
  async redirects() {
    return [
      {
        source: "/timeline",
        has: [{ type: "host", value: "(www\\.)?boriskirov\\.me" }],
        destination: "https://timeline.boriskirov.me",
        permanent: true,
      },
      {
        source: "/timeline",
        has: [{ type: "host", value: "timeline.boriskirov.me" }],
        destination: "/",
        permanent: true,
      },
      // Every other page belongs to the main site. Build assets (/_next), the
      // API and static files (anything with a file extension) are left alone.
      {
        source: "/:path((?!_next/|api/|.*\\.\\w+$).+)",
        has: [{ type: "host", value: "timeline.boriskirov.me" }],
        destination: "https://www.boriskirov.me/:path",
        permanent: false,
      },
    ];
  },
  // timeline.boriskirov.me serves the /timeline page at its root.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host", value: "timeline.boriskirov.me" }],
          destination: "/timeline",
        },
      ],
    };
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.scdn.co",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "pbs.twimg.com",
        pathname: "**",
      },
    ],
  },
};
