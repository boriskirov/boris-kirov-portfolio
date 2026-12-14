import fs from "fs";
import path from "path";

const DIR = path.join(process.cwd(), "public");

// Colors that count as "plain": the site inverts these icons to white with
// `.icon`. Anything else (brand colors, light-on-dark art) is shown as-is.
const PLAIN = new Set([
  "black",
  "#000",
  "#000000",
  "white",
  "#fff",
  "#ffffff",
  "currentcolor",
  "none",
]);

/**
 * Lists every .svg in /public, so new icons appear on the KosmosUI page
 * without editing anything: `[{ name: "home", src: "/home.svg", plain }]`.
 */
export function getIcons() {
  return fs
    .readdirSync(DIR)
    .filter((file) => file.endsWith(".svg"))
    .sort((a, b) => a.localeCompare(b))
    .map((file) => {
      const svg = fs.readFileSync(path.join(DIR, file), "utf8");
      const colors = [
        ...svg.matchAll(/(?:fill|stroke|stop-color)(?:="|:\s*)([^";}\s]+)/gi),
      ].map((match) => match[1].toLowerCase());
      return {
        name: file.replace(/\.svg$/, ""),
        src: `/${file}`,
        plain: colors.every((color) => PLAIN.has(color)),
      };
    });
}
