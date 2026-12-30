import { parseSpecs } from "@/lib/specs";

/** Parses the "Color Options" spec into a deduplicated, trimmed list of color names. */
export function parseColorOptions(specs: string | null | undefined): string[] {
  const colorSpec = parseSpecs(specs ?? null).find((s) => s.key === "Color Options");
  if (!colorSpec) return [];
  const names = colorSpec.value
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
  return Array.from(new Set(names));
}

const COLOR_HEX: Record<string, string> = {
  black: "#1a1a1a",
  white: "#f5f5f5",
  cream: "#f0e6d2",
  ivory: "#f5f0e6",
  beige: "#e8dcc4",
  tan: "#c8a46a",
  khaki: "#b5a36a",
  taupe: "#b2a394",
  brown: "#6b4a2f",
  "dark brown": "#4a3220",
  chocolate: "#4a2f1f",
  grey: "#8a8a8a",
  gray: "#8a8a8a",
  "light grey": "#c2c2c2",
  "light gray": "#c2c2c2",
  "dark grey": "#4a4a4a",
  "dark gray": "#4a4a4a",
  charcoal: "#3a3a3a",
  silver: "#c6c6c6",
  navy: "#1f2a44",
  blue: "#3366cc",
  "light blue": "#8ab6e0",
  teal: "#2f8f8f",
  mint: "#a9ddc9",
  sage: "#9caf8a",
  green: "#3f7a3f",
  "dark green": "#2a4a2a",
  olive: "#6b6b2a",
  lime: "#9fcc3f",
  yellow: "#e0b93f",
  mustard: "#c99a2e",
  orange: "#d9772f",
  rust: "#a8502a",
  red: "#b33030",
  maroon: "#6b2030",
  burgundy: "#5a1f2f",
  wine: "#5a1f2f",
  pink: "#e0a0b8",
  "rose pink": "#d98aa3",
  rose: "#c97a90",
  magenta: "#c23f8f",
  fuchsia: "#c23f8f",
  purple: "#7a5aa8",
  lavender: "#c3b2dd",
  mauve: "#a8899a",
  violet: "#8a5ab0",
  gold: "#c9a227",
  bronze: "#8a6a3a",
};

export function colorToHex(name: string): string | null {
  const key = name.trim().toLowerCase();
  return COLOR_HEX[key] ?? null;
}

/** Splits a compound colorway like "Grey/Navy" or "Black/White" into its parts. */
export function splitColorway(name: string): string[] {
  return name
    .split("/")
    .map((c) => c.trim())
    .filter(Boolean);
}
