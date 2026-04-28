// Shared visual tokens for the public marketing surface.
// Single source of truth for tint colors, type rhythm, and shadow recipes.

export const TINT = "#5a3825"; // leather coffee — primary accent
export const TINT_SOFT = "#c89a6a"; // caramel — soft accent
export const ESPRESSO = "#2a1a10"; // base text
export const CREAM = "#f5ecdc"; // base bg
export const PAPER = "#fbf6ea"; // surfaces

// Heading utility — Playfair Display via globals.css (font-serif).
export const HEAD = "font-serif tracking-tight";

// Boxshadow recipes (style-prop friendly).
export const SHADOW_CTA = `0 25px 50px -15px ${TINT}80`;
export const SHADOW_CARD = `0 30px 60px -25px rgba(90,56,37,0.25)`;
export const SHADOW_FLOAT = `0 50px 100px -30px rgba(90,56,37,0.4)`;
