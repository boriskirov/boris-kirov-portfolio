import { Inter, Inconsolata } from "next/font/google";

// Self-hosted at build time by next/font: the font files are served from this
// site (preloaded, font-display: swap) instead of render-blocking requests to
// rsms.me and Google Fonts. Both are variable fonts, so every weight is one file.
export const inter = Inter({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

export const inconsolata = Inconsolata({
  subsets: ["latin"],
  display: "swap",
});
