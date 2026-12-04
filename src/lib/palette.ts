export const colorNames = [
  "bg",
  "surface",
  "surface-2",
  "border-subtle",
  "border",
  "muted",
  "text-tertiary",
  "text-secondary",
  "text",
  "text-strong",
  "red",
  "amber",
  "teal",
  "green",
  "brown",
  "slate",
  "blue",
] as const;

export type ColorName = (typeof colorNames)[number];

export const palettes = {
  light: [
    "#F6F6F2", "#FBFBF8", "#FFFFFF", "#ECEDE8", "#D9DBD5", "#B9BCB5",
    "#6B6E68", "#5A5D57", "#111210", "#080908",
    "#8E2633", "#B96B05", "#34788F", "#527148", "#80634E", "#626A7A", "#315FCF",
  ],
  dark: [
    "#0B0B0C", "#111112", "#181819", "#1F1F21", "#2C2C2E", "#434345",
    "#878789", "#B4B4B6", "#F3F3F4", "#FFFFFF",
    "#B64A58", "#D08A2E", "#5C9CB0", "#76936C", "#A17F65", "#858D9C", "#6E8FFF",
  ],
} as const;
