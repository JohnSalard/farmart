/* Token tables for /design. Hand-copied from DESIGN.md front matter; keep in sync by hand. */

export type Swatch = { token: string; hex: string; tw: string; cls: string; note: string; dark?: boolean };

export const colorGroups: { title: string; swatches: Swatch[] }[] = [
  {
    title: "Brand & Accent",
    swatches: [
      { token: "primary", hex: "#FFB900", tw: "amber-400", cls: "bg-amber-400", note: "CTAs, logo mark, badges, current page" },
      { token: "primary-hover", hex: "#FE9A00", tw: "amber-500", cls: "bg-amber-500", note: "Hover for amber buttons" },
      { token: "primary-text-hover", hex: "#E17100", tw: "amber-600", cls: "bg-amber-600", note: "Link hover text", dark: true },
      { token: "on-primary", hex: "#18181B", tw: "zinc-900", cls: "bg-zinc-900", note: "Text on amber, never white", dark: true },
    ],
  },
  {
    title: "Surface",
    swatches: [
      { token: "canvas", hex: "#FFFFFF", tw: "white", cls: "bg-white", note: "Page & card background" },
      { token: "surface-band", hex: "#F4F4F5 / 70%", tw: "zinc-100/70", cls: "bg-zinc-100/70", note: "Full-bleed zone bands" },
      { token: "surface-input", hex: "#F4F4F5", tw: "zinc-100", cls: "bg-zinc-100", note: "Search field, pagination arrows, deal note" },
      { token: "surface-tile", hex: "#FAFAFA", tw: "zinc-50", cls: "bg-zinc-50", note: "Idle category tile, perks, footer" },
      { token: "promo-surface", hex: "#FFF7ED", tw: "orange-50", cls: "bg-orange-50", note: "Sign-up promo panel" },
      { token: "scrim", hex: "#18181B / 40%", tw: "zinc-900/40", cls: "bg-zinc-900/40", note: "Dialog backdrop", dark: true },
    ],
  },
  {
    title: "Hairlines",
    swatches: [
      { token: "hairline", hex: "#F4F4F5", tw: "zinc-100", cls: "bg-zinc-100", note: "Header dividers" },
      { token: "border", hex: "#E4E4E7", tw: "zinc-200", cls: "bg-zinc-200", note: "Inputs, stepper, progress track" },
    ],
  },
  {
    title: "Text",
    swatches: [
      { token: "ink", hex: "#18181B", tw: "zinc-900", cls: "bg-zinc-900", note: "Headings, prices", dark: true },
      { token: "body", hex: "#27272A", tw: "zinc-800", cls: "bg-zinc-800", note: "Default text", dark: true },
      { token: "secondary", hex: "#52525C", tw: "zinc-600", cls: "bg-zinc-600", note: "Utility and section links, footer, stock and delivery bars", dark: true },
      { token: "muted", hex: "#71717B", tw: "zinc-500", cls: "bg-zinc-500", note: "Inactive tabs, helper text", dark: true },
      { token: "subtle", hex: "#71717B", tw: "zinc-500", cls: "bg-zinc-500", note: "Captions, units, old price (same value as muted for AA)", dark: true },
      { token: "disabled", hex: "#D4D4D8", tw: "zinc-300", cls: "bg-zinc-300", note: "Empty stars, disabled stepper" },
      { token: "link", hex: "#0069A8", tw: "sky-700", cls: "bg-sky-700", note: "Product names only", dark: true },
    ],
  },
  {
    title: "Semantic",
    swatches: [
      { token: "sale", hex: "#E7000B", tw: "red-600", cls: "bg-red-600", note: "Sale price, pills, low stock", dark: true },
      { token: "promo", hex: "#CA3500", tw: "orange-700", cls: "bg-orange-700", note: "First-order offer headline", dark: true },
      { token: "error-surface", hex: "#FEF2F2", tw: "red-50", cls: "bg-red-50", note: "Error alert background" },
      { token: "error-text", hex: "#C10007", tw: "red-700", cls: "bg-red-700", note: "Error alert title", dark: true },
      { token: "success", hex: "#00BC7D", tw: "emerald-500", cls: "bg-emerald-500", note: "Success alert rule", dark: true },
      { token: "success-text", hex: "#007A55", tw: "emerald-700", cls: "bg-emerald-700", note: "Success alert title", dark: true },
      { token: "success-surface", hex: "#ECFDF5", tw: "emerald-50", cls: "bg-emerald-50", note: "Success alert background" },
      { token: "info-surface", hex: "#FFFBEB", tw: "amber-50", cls: "bg-amber-50", note: "Info alert, filter chip" },
      { token: "chip-ring", hex: "#FEE685", tw: "amber-200", cls: "bg-amber-200", note: "Filter chip outline" },
    ],
  },
];

export const productTiles = [
  ["emerald-50", "bg-emerald-50", "🍺"],
  ["red-50", "bg-red-50", "🥩"],
  ["amber-50", "bg-amber-50", "🍞"],
  ["orange-50", "bg-orange-50", "🍊"],
  ["lime-50", "bg-lime-50", "🍐"],
  ["rose-50", "bg-rose-50", "🍓"],
  ["yellow-50", "bg-yellow-50", "🥭"],
  ["stone-100", "bg-stone-100", "🥗"],
  ["zinc-100", "bg-zinc-100", "🍱"],
  ["sky-50", "bg-sky-50", "🧃"],
  ["green-50", "bg-green-50", "🥙"],
  ["indigo-100", "bg-indigo-100", "🍿"],
  ["emerald-100", "bg-emerald-100", "🌭"],
  ["slate-200", "bg-slate-200", "🥫"],
];

export const typeScale = [
  { token: "display", spec: "30px / 700", tw: "text-3xl font-bold", cls: "text-3xl font-bold leading-tight text-zinc-800", sample: "Active Summer With Juice Milk" },
  { token: "heading-section", spec: "20px / 700", tw: "text-xl font-bold", cls: "text-xl font-bold text-zinc-900", sample: "Browse by Category" },
  { token: "logo", spec: "20px / 800", tw: "text-xl font-extrabold", cls: "text-xl font-extrabold text-zinc-900", sample: "Farmart" },
  { token: "heading-page", spec: "24px / 700", tw: "text-2xl font-bold", cls: "text-2xl font-bold leading-tight text-zinc-900", sample: "British Beef Mince (10% Fat)" },
  { token: "price-lg", spec: "24px / 700", tw: "text-2xl font-bold", cls: "text-2xl font-bold text-red-600", sample: "$26.86" },
  { token: "stat", spec: "18px / 700", tw: "text-lg font-bold", cls: "text-lg font-bold text-zinc-900", sample: "(800) 332-6566" },
  { token: "body-md", spec: "14px / 400", tw: "text-sm", cls: "text-sm text-zinc-500", sample: "New arrivals with natural fruits, juice milks, essential for summer" },
  { token: "price", spec: "14px / 600", tw: "text-sm font-semibold", cls: "text-sm font-semibold text-zinc-900", sample: "$26.86" },
  { token: "body-sm", spec: "12px / 400", tw: "text-xs", cls: "text-xs text-sky-700", sample: "British Beef Mince (10% Fat)" },
  { token: "button", spec: "12px / 600", tw: "text-xs font-semibold", cls: "text-xs font-semibold text-zinc-900", sample: "Add To Cart" },
  { token: "button-caps", spec: "12px / 700 · uppercase", tw: "text-xs font-bold uppercase", cls: "text-xs font-bold uppercase text-zinc-900", sample: "☰ Shop by category" },
  { token: "caption", spec: "11px / 400", tw: "text-[11px]", cls: "text-[11px] text-zinc-500", sample: "500g · (2) · Sold: 15/50" },
  { token: "micro", spec: "11px / 600", tw: "text-[11px] font-semibold", cls: "text-[11px] font-semibold text-zinc-900", sample: "Save 17%" },
  { token: "eyebrow", spec: "11px / 400 · uppercase · tracked", tw: "text-[11px] uppercase tracking-wider", cls: "text-[11px] uppercase tracking-wider text-zinc-500", sample: "Foodpouch" },
];

export const radii = [
  { token: "none", px: "0px", cls: "rounded-none", use: "Product card (grid)" },
  { token: "sm", px: "2px", cls: "rounded-sm", use: "Sale pill" },
  { token: "md", px: "4px", cls: "rounded", use: "Buttons, inputs" },
  { token: "lg", px: "6px", cls: "rounded-md", use: "Tiles, cards, search" },
  { token: "xl", px: "8px", cls: "rounded-lg", use: "Hero banners, logo" },
  { token: "full", px: "9999px", cls: "rounded-full", use: "Arrows, badges, progress" },
];

export const spacing = [
  { token: "xs", px: 4 },
  { token: "sm", px: 8 },
  { token: "md", px: 16 },
  { token: "lg / gutter", px: 24 },
  { token: "xl", px: 40 },
  { token: "section", px: 48 },
];

export const breakpoints = [
  ["Mobile", "< 640px", "Categories and brands swipe in one row; 2-col product grids; cart label hidden; product detail buy bar"],
  ["Small (sm)", "≥ 640px", "Categories 4 cols; brands 2 cols; cart total label appears; buy bar hidden"],
  ["Tablet (md)", "≥ 768px", "Search bar appears; product grids 3–4 cols"],
  ["Desktop (lg)", "≥ 1024px", "Hero 2fr/1fr; categories 8 cols; product grids 6 cols; nav links visible"],
  ["Wide", "≥ 1280px", "Content capped at 1280px container, centered"],
];

export const knownGaps = [
  ["Dark mode", "Not supported. The body is always bg-white text-zinc-800."],
  ["Photography", "Emoji stand in for product images; no image ratio or crop rules."],
  ["Motion", "Only default 150ms transitions; no duration or easing scale."],
  ["States", "API errors show an alert-error with retry; loading is a caption line or dimmed results. Skeletons not defined. Focus: global 2px ink outline, 2px offset."],
  ["Persistence", "Cart, wishlist and recently viewed are kept per browser (guest session); the product form saves to the catalog. No sign-in or checkout: Checkout is disabled, /account shows its empty state, and sign-up sends no email."],
  ["Illustration size", "Hero and gallery emoji art (72–192px) has no type token; it is art, not text."],
  ["Mobile navigation", "Search gets its own row below md and nav scrolls sideways below lg; no hamburger/drawer pattern."],
  ["Accessibility", "Only text/background pairs inside one YAML component are lint-checked; contrast across components is checked by hand."],
];

export const sections = [
  ["overview", "Overview"],
  ["colors", "Colors"],
  ["typography", "Typography"],
  ["shape", "Radius & Spacing"],
  ["elevation", "Elevation"],
  ["components", "Components"],
  ["forms", "Forms"],
  ["lists", "Lists"],
  ["responsive", "Responsive"],
  ["gaps", "Known Gaps"],
];

export const elevations = [
  { name: "Flat", cls: "", note: "Default for cards, tiles, bands" },
  { name: "Soft", cls: "shadow-sm", note: "White hero buttons" },
  { name: "Lift", cls: "shadow-[0_6px_30px_rgba(0,0,0,0.12)]", note: "0 6px 30px rgba(0,0,0,.12) · cards, dialogs" },
  { name: "Art", cls: "", note: "drop-shadow-xl on hero emoji", art: true },
];
