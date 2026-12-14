// Token names shown on the KosmosUI page. Swatches and bars read the live CSS
// custom property, so what you see always matches styles/tokens.css. The px
// labels are descriptive only; update them if a token changes.

// One row per family, like a color scale chart: a label, then its tokens.
export const COLORS = [
  {
    group: "Backgrounds",
    tokens: ["color-bg", "card-surface", "card-color-hover", "tag-color-bg"],
  },
  { group: "Contrast", tokens: ["color-bg-contrast", "color-text-contrast"] },
  { group: "Text", tokens: ["color-text", "text-color-subtle"] },
  {
    group: "Lines",
    tokens: ["overlay-border-color", "border-color-subtle", "overlay-color"],
  },
  {
    group: "Links & selection",
    tokens: [
      "link-color-text",
      "link-color-bg",
      "selection-color-bg",
      "selection-color-text",
    ],
  },
  {
    group: "Accent muted",
    tokens: [
      "accent-color-primary-muted",
      "accent-color-warning-muted",
      "accent-color-success-muted",
      "accent-color-neutral-muted",
    ],
  },
  { group: "Green", tokens: ["green-1", "green-2", "green-3"] },
  { group: "Warm", tokens: ["yellow", "orange"] },
  { group: "Red & pink", tokens: ["red-1", "red-2", "pink"] },
  { group: "Blue & purple", tokens: ["aqua", "blue-1", "blue-2", "purple"] },
  { group: "Dark & light", tokens: ["dark-1", "dark-2", "white-1", "white-2"] },
];

export const SPACING = [
  ["xxsmall", "2px"],
  ["xsmall", "4px"],
  ["small", "8px"],
  ["medium", "12px"],
  ["large", "16px"],
  ["xlarge", "24px"],
  ["xxlarge", "32px"],
  ["xxxlarge", "48px"],
];
