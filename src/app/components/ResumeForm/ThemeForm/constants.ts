// A curated set of professional, resume-appropriate theme colors.
// We intentionally avoid bright/saturated "rainbow" hues (red, orange, yellow,
// lime, pink, fuchsia, cyan, etc.) since they read as unprofessional on a
// resume. Users who want a different shade can still type any hex value into
// the Theme Color input above the swatches.
export const THEME_COLORS = [
  "#38bdf8", // Sky (default)
  "#0ea5e9", // Blue
  "#1e3a8a", // Navy Blue
  "#172554", // Midnight Blue
  "#334155", // Slate
  "#374151", // Charcoal
  "#1f2937", // Dark Gray
  "#000000", // Black
  "#15803d", // Green
  "#14532d", // Forest Green
  "#134e4a", // Dark Teal
  "#7f1d1d", // Maroon
  "#581c87", // Deep Purple
  // A few basic colors for those who want a bolder, brighter accent.
  "#ef4444", // Red
  "#f97316", // Orange
  "#facc15", // Light Yellow
  "#22c55e", // Green
];

export const LINE_SPACING_PRESETS = [
  { label: "Single", value: "1.0" },
  { label: "Standard", value: "1.15" },
  { label: "Relaxed", value: "1.5" },
  { label: "Double", value: "2.0" },
] as const;
