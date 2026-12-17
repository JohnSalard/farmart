---
version: alpha
name: Farmart Grocery
description: >-
  A bright, busy, deal-driven grocery storefront. A white canvas and soft zinc
  bands carry dense grids of products, each sitting on its own pastel tile with
  a large emoji standing in for photography. One warm amber yellow does every
  "do this" job: primary buttons, badges, the current page, the logo mark.
  Red is kept for money and real urgency: sale prices, discount pills and
  low-stock warnings. The type is small, compact and in Geist, so a lot of catalog
  fits above the fold, the way a supermarket flyer packs its page.

colors:
  primary: "#FFB900"            # Tailwind amber-400
  primary-hover: "#FE9A00"      # amber-500
  primary-text-hover: "#E17100" # amber-600 (text links on hover)
  on-primary: "#18181B"         # zinc-900
  ink: "#18181B"                # zinc-900, headings & prices
  body: "#27272A"               # zinc-800, default text
  secondary: "#52525C"          # zinc-600
  muted: "#71717B"              # zinc-500
  subtle: "#71717B"             # zinc-500, captions, units, struck prices (= muted; zinc-400 fails AA)
  disabled: "#D4D4D8"           # zinc-300, empty stars, idle icons
  canvas: "#FFFFFF"
  surface-band: "#F4F4F5B3"     # zinc-100 @ 70%, alternating section bands
  surface-input: "#F4F4F5"      # zinc-100, search field, idle arrows
  surface-tile: "#FAFAFA"       # zinc-50, idle category tile
  scrim: "#18181B66"            # zinc-900 @ 40%, modal backdrop
  hairline: "#F4F4F5"           # zinc-100, header dividers
  border: "#E4E4E7"             # zinc-200, inputs, steppers, progress track
  sale: "#E7000B"               # red-600, sale price, discount pill, timer
  on-sale: "#FFFFFF"
  promo: "#CA3500"              # orange-700, sign-up offer headline
  error-surface: "#FEF2F2"      # red-50, error alert
  error-text: "#C10007"         # red-700, error alert title
  success: "#00BC7D"            # emerald-500, success alert rule
  success-text: "#007A55"       # emerald-700, success alert title
  success-surface: "#ECFDF5"    # emerald-50, success alert
  info-surface: "#FFFBEB"       # amber-50, info alert, filter chip
  chip-ring: "#FEE685"          # amber-200, filter chip outline
  promo-surface: "#FFF7ED"      # orange-50, sign-up offer panel
  link: "#0069A8"               # sky-700, product titles

typography:
  display:
    fontFamily: Geist
    fontSize: 30px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: 0px
  heading-section:
    fontFamily: Geist
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0px
  heading-page:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: 0px
  price-lg:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: 0px
  logo:
    fontFamily: Geist
    fontSize: 20px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: 0px
  stat:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.55
    letterSpacing: 0px
  body-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: 0px
  price:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.43
    letterSpacing: 0px
  body-sm:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: 0px
  button:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: 0px
  button-caps:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: 0px
  caption:
    fontFamily: Geist
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0px
  micro:
    fontFamily: Geist
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0px
  eyebrow:
    fontFamily: Geist
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.1em

rounded:
  none: 0px
  sm: 2px
  md: 4px
  lg: 6px
  xl: 8px
  full: 9999px

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  base: 4px
  gutter: 24px
  section: 48px
  container: 1280px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 10px 24px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-category:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-caps}"
    rounded: "{rounded.md}"
    padding: 8px 16px
  button-hero:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 10px 20px
  pagination-arrow:
    backgroundColor: "{colors.surface-input}"
    textColor: "{colors.secondary}"
    rounded: "{rounded.full}"
    size: 32px
  count-badge:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.micro}"
    rounded: "{rounded.full}"
    size: 16px
  sale-pill:
    backgroundColor: "{colors.sale}"
    textColor: "{colors.on-sale}"
    typography: "{typography.micro}"
    rounded: "{rounded.sm}"
    padding: 2px 6px
  deal-note:
    backgroundColor: "{colors.surface-input}"
    textColor: "{colors.secondary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 4px 12px
  search-bar:
    backgroundColor: "{colors.surface-input}"
    textColor: "{colors.body}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 10px 16px
  page-band:
    backgroundColor: "{colors.surface-band}"
  page-header:
    backgroundColor: "{colors.surface-band}"
    textColor: "{colors.ink}"
    typography: "{typography.heading-page}"
    padding: 24px
  divider:
    backgroundColor: "{colors.hairline}"
    height: 1px
  input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 10px 12px
  input-focus:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
  category-tile:
    backgroundColor: "{colors.surface-tile}"
    textColor: "{colors.body}"
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
    padding: 12px
  category-tile-active:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
  product-card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    rounded: "{rounded.none}"
    padding: 16px
  product-card-name:
    textColor: "{colors.link}"
    typography: "{typography.body-sm}"
  product-card-highlight:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.lg}"
  brand-card:
    backgroundColor: pastel tile (see Colors > Product tiles)
    rounded: "{rounded.lg}"
  brand-card-hover:
    textColor: "{colors.primary-text-hover}"
    typography: "{typography.price}"
  promo-panel:
    backgroundColor: "{colors.promo-surface}"
    textColor: "{colors.body}"
    rounded: "{rounded.lg}"
    padding: 32px
  promo-panel-headline:
    backgroundColor: "{colors.promo-surface}"
    textColor: "{colors.promo}"
    typography: "{typography.display}"
  hero-banner:
    backgroundColor: slate-200 → slate-100 gradient
    textColor: "{colors.body}"
    typography: "{typography.display}"
    rounded: "{rounded.xl}"
    padding: 40px
  hero-banner-accent:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
    rounded: "{rounded.xl}"
    padding: 32px
  stock-progress:
    backgroundColor: "{colors.border}"
    rounded: "{rounded.full}"
    height: 6px
  stock-progress-fill:
    backgroundColor: "{colors.secondary}"
    rounded: "{rounded.full}"
    height: 6px
  stock-progress-fill-low:
    backgroundColor: "{colors.sale}"
    rounded: "{rounded.full}"
    height: 6px
  stock-progress-caption-low:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.sale}"
    typography: "{typography.caption}"
  delivery-progress:
    backgroundColor: "{colors.border}"
    rounded: "{rounded.full}"
    height: 6px
  delivery-progress-fill:
    backgroundColor: "{colors.secondary}"
    rounded: "{rounded.full}"
    height: 6px
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 10px 24px
  button-secondary-hover:
    backgroundColor: "{colors.surface-tile}"
    textColor: "{colors.body}"
  dialog:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    rounded: "{rounded.xl}"
    padding: 24px
    width: 448px
  dialog-scrim:
    backgroundColor: "{colors.scrim}"
  dialog-header:
    textColor: "{colors.ink}"
    typography: "{typography.heading-section}"
  dialog-close:
    backgroundColor: "{colors.surface-input}"
    textColor: "{colors.secondary}"
    rounded: "{rounded.full}"
    size: 28px
  dialog-footer:
    padding: 16px 0 0
  quantity-stepper:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: 32px
  quantity-stepper-lg:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.price}"
    rounded: "{rounded.md}"
    height: 40px
  rating-stars:
    textColor: "{colors.primary}"
    typography: "{typography.caption}"
  rating-stars-empty:
    textColor: "{colors.disabled}"
  breadcrumb:
    textColor: "{colors.muted}"
    typography: "{typography.body-sm}"
  breadcrumb-current:
    textColor: "{colors.ink}"
    typography: "{typography.button}"
  section-header:
    textColor: "{colors.ink}"
    typography: "{typography.heading-section}"
  tab:
    textColor: "{colors.muted}"
    typography: "{typography.body-md}"
  tab-active:
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
  product-gallery:
    backgroundColor: pastel tile (see Colors > Product tiles)
    rounded: "{rounded.lg}"
  product-gallery-thumb-active:
    rounded: "{rounded.md}"
  field-label:
    textColor: "{colors.ink}"
    typography: "{typography.button}"
  field-hint:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.subtle}"
    typography: "{typography.caption}"
  field-error:
    textColor: "{colors.sale}"
    typography: "{typography.caption}"
  input-error:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
  select:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 10px 12px
  textarea:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 10px 12px
  checkbox:
    textColor: "{colors.secondary}"
    typography: "{typography.body-sm}"
    size: 14px
  form-section:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.lg}"
    padding: 24px
  tile-picker:
    rounded: "{rounded.md}"
    size: 40px
  tile-picker-selected:
    rounded: "{rounded.md}"
    size: 40px
  alert-error:
    backgroundColor: "{colors.error-surface}"
    textColor: "{colors.error-text}"
    rounded: "{rounded.lg}"
    padding: 16px
  alert-error-rule:
    backgroundColor: "{colors.sale}"
    width: 4px
  alert-success:
    backgroundColor: "{colors.success-surface}"
    textColor: "{colors.success-text}"
    rounded: "{rounded.lg}"
    padding: 16px
  alert-success-rule:
    backgroundColor: "{colors.success}"
    width: 4px
  alert-info:
    backgroundColor: "{colors.info-surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 16px
  alert-info-rule:
    backgroundColor: "{colors.primary}"
    width: 4px
  empty-state:
    backgroundColor: "{colors.surface-tile}"
    textColor: "{colors.ink}"
    typography: "{typography.heading-section}"
    rounded: "{rounded.lg}"
    padding: 64px 24px
  filter-group:
    textColor: "{colors.ink}"
    typography: "{typography.button-caps}"
  filter-chip:
    backgroundColor: "{colors.info-surface}"
    textColor: "{colors.body}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  filter-chip-remove-hover:
    backgroundColor: "{colors.chip-ring}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: 16px
  segmented-control:
    backgroundColor: "{colors.surface-input}"
    textColor: "{colors.secondary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
  segmented-control-active:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
  pagination:
    textColor: "{colors.secondary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.full}"
    size: 32px
  pagination-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  product-list-item:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    padding: 16px
  product-grid:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.none}"
  perks-list:
    backgroundColor: "{colors.surface-tile}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
    padding: 24px
  buy-bar:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.price}"
    padding: 12px 16px
  site-footer:
    backgroundColor: "{colors.surface-tile}"
    textColor: "{colors.secondary}"
    typography: "{typography.body-sm}"
    padding: 48px 24px
---

## Overview

Farmart is a supermarket flyer turned into a web page. A visit should feel like
walking into a well-stocked store: lots of products, clearly priced, with deals
in your face. Density is a feature here, so the type is small (12–14px for most
UI), gutters are tight and product grids run up to six columns on desktop.

A strict color hierarchy keeps the density from turning into noise. Everything
neutral is zinc. **Amber** is the single action and brand color, and **red**
means money or time pressure. Pastel product tiles add variety without
competing with either. The page never uses photography. Large emoji on soft
tiles play that role, which keeps the look friendly and light.

**Key Characteristics:**

- White canvas, with `zinc-100/70` full-bleed bands to separate page zones.
- One accent, amber `#FFB900`, for CTAs, the logo mark, badges and the current page. Decoration never uses it, so amber always means "act here".
- Red `#E7000B` only for sale prices, discount pills and low-stock warnings. No manufactured urgency: deal timing is a quiet zinc note, not a ticking timer.
- Product titles in link blue `#0069A8`, the one exception to the neutral text palette.
- Pastel `-50` and `-100` tiles behind emoji product art.
- Compact Geist type, bold section headings, small uppercase eyebrows.
- Small radii (2–8px) everywhere except circular pagination buttons and badges.
- One soft "lift" shadow, used on hover and on the highlighted item.

## Colors

### Brand & Accent

- **primary** `#FFB900` (amber-400): the brand color. Used for primary buttons, the logo mark, the "Shop by category" button, the "This week's deals" hero card, cart and wishlist count badges, the current pagination page and rating stars. Stock bars and arrows are neutral, so amber stays the action signal.
- **primary-hover** `#FE9A00` (amber-500): hover state for amber buttons only.
- **primary-text-hover** `#E17100` (amber-600): hover color for nav links and brand-card titles. It is darker than `primary` so it stays readable as text on white.
- **on-primary** `#18181B`: text on amber is always near-black, never white, because white on amber fails contrast.

### Surface

- **canvas** `#FFFFFF`: page and card background.
- **surface-band** `zinc-100 @ 70%`: full-width bands behind the hero and the Best Sellers / New This Week block. Bands alternate with white canvas to mark page zones.
- **surface-input** `#F4F4F5`: search field, pagination arrows and the `deal-note`.
- **surface-tile** `#FAFAFA`: idle category tiles (which turn white when lifted), the perks list and the site footer.
- **scrim** `zinc-900 @ 40%`: the backdrop behind an open dialog. It dims the page without hiding it, so the shopper keeps their place.
- **promo-surface** `#FFF7ED` (orange-50): the first-order sign-up side panel.

### Product tiles

Product and brand art sits on a pastel tile picked to suit the product: `emerald-50`, `red-50`, `amber-50`, `orange-50`, `lime-50`, `rose-50`, `yellow-50`, `stone-100`, `zinc-100`, `sky-50`, `green-50`. Brand cards use the `-100` step (`indigo-100`, `emerald-100`, `slate-200`). Tiles are decorative only. Never put text on them.

### Hairlines

- **hairline** `#F4F4F5`: the header's bottom border and the divider between the header rows.
- **border** `#E4E4E7`: input borders, the quantity stepper and the progress-bar track.
- In product grids, cards are separated by a 1px `gap-px` over a white parent rather than by borders.

### Text

- **ink** `#18181B`: section headings, logo, regular prices, phone number.
- **body** `#27272A`: default body text and category labels.
- **secondary** `#52525C`: "Recently Viewed" utility link, section-header and shelf links, footer text, the stock-progress fill and the `deal-note`.
- **muted** `#71717B`: inactive tabs and helper text.
- **subtle** `#71717B` (zinc-500): captions, units, struck-through old prices, eyebrows. It has the same value as **muted** because zinc-400 (`#9F9FA9`, 2.6:1 on white) fails WCAG AA for the 10–11px text it is used for. It stays a separate role: inside a card, hierarchy now comes from size and weight, not a lighter gray. zinc-400 is only allowed for `disabled:` states.
- **disabled** `#D4D4D8`: empty rating stars and disabled stepper buttons.
- **link** `#0069A8` (sky-700): product names only, underlined on hover.

### Semantic

- **sale** `#E7000B` (red-600): discounted prices, "Save N%" pills and the low-stock state of `stock-progress` ("Only N left"). It is red-600 rather than red-500 so white text on it passes WCAG AA (4.8:1).
- **promo** `#CA3500` (orange-700): the headline number in the first-order offer ("15% OFF"). orange-500 reached only 2.7:1 on `promo-surface`; orange-700 reaches 4.9:1.
- **error-surface** `#FEF2F2` (red-50): background of an error `alert`. Errors reuse **sale** red for borders and field messages, so "red" always means "look at this".
- **error-text** `#C10007` (red-700): the title of an error `alert`. **sale** red on the red-50 tint is below AA, so the alert title steps one shade darker, the same way **success-text** does.
- **success** `#00BC7D` / **success-text** `#007A55` / **success-surface** `#ECFDF5` (emerald): success `alert` only. Green is not used anywhere else, so it never competes with amber.
- **info-surface** `#FFFBEB` (amber-50) and **chip-ring** `#FEE685` (amber-200): info `alert` and applied `filter-chip`s, the quiet form of the brand color.

## Typography

The whole UI uses **Geist** (`--font-geist-sans`, loaded with `next/font/google`). **Geist Mono** is loaded but is not used yet. Numbers that change in place, such as the quantity stepper value, use `tabular-nums` so they don't jitter.

| Token | Size / Weight | Tailwind | Used for |
| --- | --- | --- | --- |
| `display` | 30px / 700 | `text-3xl font-bold` | Hero headlines, "This week's deals", "15% OFF" |
| `heading-section` | 20px / 700 | `text-xl font-bold` | Section titles ("Browse by Category") |
| `logo` | 20px / 800 | `text-xl font-extrabold` | "Farmart" wordmark |
| `heading-page` | 24px / 700 | `text-2xl font-bold` | Page title (`h1`) on product detail |
| `price-lg` | 24px / 700 | `text-2xl font-bold` | Main price on product detail (red when on sale) |
| `stat` | 18px / 700 | `text-lg font-bold` | Support phone number |
| `body-md` | 14px / 400 | `text-sm` | Hero sub-copy, search input, promo text |
| `price` | 14px / 600 | `text-sm font-semibold` | Product price, cart total, brand-card title |
| `body-sm` | 12px / 400 | `text-xs` | Nav links, tabs, product names, inputs |
| `button` | 12px / 600 | `text-xs font-semibold` | CTA buttons, category labels |
| `button-caps` | 12px / 700, uppercase | `text-xs font-bold uppercase` | "Shop by category" |
| `caption` | 11px / 400 | `text-[11px]` | Units, reviews, "Sold: x/y", support label |
| `micro` | 11px / 600 | `text-[11px] font-semibold` | Badges, sale pills |
| `eyebrow` | 11px / 400, uppercase, 0.1–0.2em tracking | `text-[11px] uppercase tracking-wider` | Brand names above brand cards, "GROCERY" under logo |

### Principles

- **Small by default.** Most UI text is 12px, so dense grids stay scannable. Only headings and prices step up.
- **Weight does the work, not size.** Hierarchy inside a card comes from weight and color (brand in semibold ink, name in link blue, unit in subtle gray) rather than more sizes.
- **Uppercase is rare.** It is only for eyebrows, the category button and the category select. Always pair it with small sizes and letter spacing.
- **Display sizes appear only in banners.** Section headings stay at 20px so the products, not the titles, lead each section. A page title (`heading-page`, 24px) sits one step above section headings and below `display`.

### Note on Font Substitutes

Geist is open source (SIL OFL) and self-hosted by `next/font`. If it is unavailable, the fallback stack is `Arial, Helvetica, sans-serif`. Inter is the closest substitute.

## Layout

- **Container:** every section is `mx-auto max-w-7xl px-6`, that is 1280px max width with 24px side padding (`{spacing.container}`, `{spacing.gutter}`).
- **Vertical rhythm:** sections are separated by `{spacing.section}` (48px, `py-12` / `pb-12`). The hero band uses 32px (`py-8`). The last section before a band uses 64px (`pb-16`).
- **Spacing scale:** a 4px base (Tailwind). The common steps are 4, 8, 12, 16, 20, 24, 32 and 40px.
- **Grids:**
  - Home order: hero band → perks strip → Top Saver → categories → featured brands → Best Sellers / New This Week band → footer. Deals come before browsing so products start high on a phone.
  - Hero: `2fr 1fr`, the main banner beside an accent card, with a 20px gap.
  - Perks strip: 2 → 4 columns on a `surface-tile` panel, directly under the hero.
  - Categories: one swipeable row of 112px tiles below `sm` (12px gap), then 4 → 8 columns of square tiles, 16px gap.
  - Featured brands: one swipeable row of 240px cards below `sm`, then 2 → 4 columns, 20px gap, 16:10 art tiles.
  - Top Saver: product grid (2 → 4 columns, 8px gap) next to a fixed 280px promo aside.
  - Best Sellers / New This Week: 2 → 3 → 6 columns joined by 1px white gaps.
- **Section header:** the title, an optional "All … ›" link and optional inline content (category links, a `deal-note`), all left-aligned and wrapping. 20px bottom margin. Shelves are grids, not carousels, so there are no slider arrows.

### Whitespace philosophy

This is a retail page, so whitespace is spent between zones, not inside them. Each section gets generous outer space (48px) while its cards sit close together, so every section reads as one shelf.

## Elevation

The system has **one shadow tier** plus flat surfaces.

| Level | Value | Used for |
| --- | --- | --- |
| Flat | none | Default for all cards, tiles and bands |
| Soft | `shadow-sm` | White `button-hero` CTAs on hero banners |
| Lift (`elevation.lift`) | `0 6px 30px rgba(0,0,0,0.12)` (cards) / `0 8px 30px rgba(0,0,0,0.12)` (category tiles) | Hovered or highlighted product cards, hovered or focused category tiles; open dialogs. The `buy-bar` uses the same blur flipped upward (`0 -6px 30px rgba(0,0,0,0.08)`). |
| Art | `drop-shadow-xl` | Large decorative emoji in hero banners |

A lifted product card also gets `z-10` and rounded corners so it floats above its neighbors in the `gap-px` grid. Never stack shadows or add a new tier for emphasis. Lift is the emphasis.

An open dialog uses the same lift shadow. It sits above everything because of the `{colors.scrim}` backdrop and the browser top layer, not a heavier shadow.

## Components

The YAML block uses only the sub-tokens the DESIGN.md spec defines (`backgroundColor`, `textColor`, `typography`, `rounded`, `padding`, `size`, `height`, `width`). Borders, rings, shadows and margins are described in the prose below. Thin rules that carry a color of their own (`divider`, `alert-*-rule`) are modeled as fills with a `height` or `width`; in code they are `border-*` utilities.

**`button-primary`**: amber `{colors.primary}` fill, `{colors.on-primary}` text, `{typography.button}`, `{rounded.md}`, 10px × 24px padding. Hover goes to `{colors.primary-hover}`. Used for "Add To Cart" (on every product card, full-width), "Get my 15% off" and "View Cart".

**`button-primary-hover`**: the hover state of `button-primary`. Only the fill changes, to `{colors.primary-hover}`.

**`button-category`**: the "☰ Shop by category" trigger in the nav bar. Same amber fill, but `{typography.button-caps}` and 8px × 16px padding.

**`button-hero`**: a white button on colored banners with a specific label ("Start shopping", "See all deals"), `{typography.button}`, `{rounded.md}`, `shadow-sm`. Hover goes to `zinc-50`.

**`pagination-arrow`**: the ‹ › buttons of `pagination`, a 32px circle on `{colors.surface-input}` with a `{colors.secondary}` chevron (muted would be 4.4:1 on the gray, below AA). They fade to 40% opacity when disabled at the first or last page.

**`count-badge`**: a 16px amber circle with `{typography.micro}` ink count, placed at the top-right (`-right-2 -top-1`) of the wishlist and cart icons.

**`sale-pill`**: a red `{colors.sale}` pill, `{rounded.sm}`, `{typography.micro}` white text ("Save 17%"), pinned to the top-left of a product card.

**`deal-note`**: a quiet `{colors.surface-input}` pill with `{typography.body-sm}` `{colors.secondary}` text, "🏷 Deal prices refresh daily at midnight", placed inline in the Top Saver header and under a sale price on product detail. It replaced a red seconds countdown that reset every midnight: urgency the store couldn't back is not used.

**`page-band`**: the full-bleed `{colors.surface-band}` strip that separates page zones. Every page opens with one under the site header, holding the `breadcrumb`.

**`page-header`**: the `page-band` that opens every inner page (product list, add and edit product). It holds a `breadcrumb`, a `{typography.heading-page}` `{colors.ink}` title, an optional `{typography.body-md}` `{colors.muted}` note below it and an optional action (a `button-primary`) aligned to the bottom-right. 24px vertical padding inside the container. The product detail page uses a bare `page-band` with only the `breadcrumb`, because its title sits in the product info column.

**`divider`**: a 1px `{colors.hairline}` rule. It is the header's bottom border and row divider, the `dialog-footer` top border and the line between `filter-group`s.

**`search-bar`**: a `{colors.surface-input}` field with `{rounded.lg}`, a category `<select>` (uppercase, `{typography.button}`) split from the input by a `{colors.border}` divider, and the search icon at the end. It submits a GET to `/products?category=…&q=…`, which preselects the category and filters by name or brand. Hidden below `md`.

**`input`**: white field, 1px `{colors.border}` border, `{rounded.md}`, `{typography.body-sm}`, leading emoji in the placeholder. **`input-focus`**: the border turns `{colors.primary}`. There is no focus ring.

**`category-tile`**: a square `{colors.surface-tile}` tile, `{rounded.lg}`, 36px emoji above a `{typography.button}` label. **`category-tile-active`**: the hover, keyboard-focus or current-category state, white with `{elevation.lift}`. The home page marks no tile as current, because nothing has been chosen there.

**`product-card`**: white, 16px padding, square pastel art tile (60px emoji, scales to 1.03 on hover). Then the brand (`caption` semibold ink), the name (`product-card-name`), stars (amber filled / `{colors.disabled}` empty) with review count, the unit with its comparable unit price ("500g · $53.72 / kg", when the pack is a single weight or volume), and the price. A discounted price is `{colors.sale}` with the old price struck through in `{colors.subtle}`; a "Save N%" pill always has an old price behind it. An optional `stock-progress` bar follows. Every card ends with a full-width `button-primary` "Add To Cart" pinned to the bottom (`mt-auto`), so a row of cards lines up. Adding confirms with a `dialog`, except in `CartSuggestions`, where the new cart line is the confirmation. Cards have no wishlist heart, so a row of cards stays one action deep; saving lives on product detail (`WishlistButton`).

**`product-card-name`**: the product name in `{typography.body-sm}` `{colors.link}`, clamped to 2 lines and underlined on hover. Link blue is used for product names only.

**`product-card-highlight`**: the lifted state of `product-card` (`{rounded.lg}`, `{elevation.lift}`, `ring-1 zinc-100`). Its "Add To Cart" gains a quantity stepper (`{colors.border}` outline) and a "Total" line. The first card of a featured grid is highlighted by default. Every "Add To Cart" adds to the guest cart (`POST /api/v1/cart/items`) and confirms with a `dialog` titled "Added to your cart" that gives the new item count and total. If the store refuses (for example "Only 10 left"), the same dialog shows an `alert-error` with the reason instead.

**`brand-card`**: a 16:10 pastel tile with a 72px emoji that scales to 1.1 on group hover. Below it go an `eyebrow` brand name and a `price`-weight title that turns `{colors.primary-text-hover}` on hover (**`brand-card-hover`**). The whole card links to the product list for its offer: the offer's category, or a brand filter when the brand sells catalog products.

**`promo-panel`**: an `{colors.promo-surface}` aside, centered, with a `promo-panel-headline` and `body-md` copy that completes it ("15% OFF / your first order when you sign up with your email."). With a form it adds one labelled `field` (email, required) and a full-width `button-primary` "Get my 15% off"; a valid submit opens a `dialog` saying the demo sends and stores nothing. No password or phone fields: a marketing panel asks for the least it needs.

**`promo-panel-headline`**: the offer number ("15% OFF") in `{typography.display}` `{colors.promo}`. It is the only place orange appears.

**`hero-banner`**: a slate-200 → slate-100 left-to-right gradient, `{rounded.xl}`, 40px padding, min-height 256px. The text column is at most 320px wide (`display` headline, `body-md` copy in `{colors.secondary}`, because `muted` is only 3.9:1 on the slate gradient, and `button-hero`). On home it is the `h1` and states the store's promise ("Fresh groceries, delivered today"). Oversized emoji art (144px, rotated 12°) bleeds off the right edge from `sm` up. Below `sm` the art drops to 72px and sits whole in the bottom-right corner, under the button row, so it is neither clipped nor covering the copy. There are no slider controls.

**`hero-banner-accent`**: the same structure on a solid `{colors.primary}` fill with 32px padding, used for the deals card ("This week's deals / Up to N% off…", N derived from the catalog's biggest `oldPrice` discount, CTA "See all deals" → `/products?sale=1`).

**`stock-progress`**: a 6px `{colors.border}` track with a `stock-progress-fill` showing what is left, and "N left in stock" in `caption` below it. It reads units left, never "Sold: x/y", so the shopper does no arithmetic.

**`stock-progress-fill`**: the `{colors.secondary}` bar inside the track. Its width is `left / stock`. **`stock-progress-fill-low`**: at a quarter of the stock or less the bar turns `{colors.sale}`, and the caption becomes **`stock-progress-caption-low`**: "Only N left" in semibold `{colors.sale}` on the card's white. That is the one urgency signal, and it is real stock data.

**`delivery-progress`**: how far the cart is from free delivery. A `caption` line in `{colors.secondary}` ("Add **$12.60** more for free delivery (orders from $50.00).") over a 6px `{colors.border}` track. Once delivery is free the line reads "✓ You've got free delivery" in semibold ink. The figures come from the cart's own `delivery` data, so the threshold follows the store settings. It sits in `CartSummary` and in the "Added to your cart" `dialog`.

**`delivery-progress-fill`**: the `{colors.secondary}` bar, `subtotal / threshold` rounded down, full only when delivery is free. Amber stays reserved for actions and green for the success `alert`.

**`button-secondary`**: the quiet partner of `button-primary`. White `{colors.canvas}` fill, 1px `{colors.border}` outline, `{colors.body}` text in `{typography.button}`, `{rounded.md}`, 10px × 24px padding. **`button-secondary-hover`**: fill turns `{colors.surface-tile}`. Use it for "Cancel" or "Continue shopping", never on its own.

**`dialog`**: a modal panel on `{colors.canvas}`, `{rounded.xl}`, `{elevation.lift}`, 24px padding, max width 448px (`max-w-md`) and at most 100% − 32px on small screens. It is built on the native `<dialog>` element opened with `showModal()`, so focus is trapped, the page behind is inert and `Esc` closes it. Clicking the scrim also closes it, and so does leaving the page. A dialog holds one task: a confirmation, a short form or a quick product view. Never open a dialog from inside another dialog.

**`dialog-scrim`**: the `::backdrop`, filled with `{colors.scrim}`. No blur.

**`dialog-header`**: the title in `{typography.heading-section}` `{colors.ink}`, an optional `{typography.body-md}` `{colors.muted}` description below it, and `dialog-close` at the top-right.

**`dialog-close`**: a 28px `{rounded.full}` circle on `{colors.surface-input}` with a `{colors.secondary}` "✕", matching `pagination-arrow`. Hover goes to `zinc-200`. Every dialog has one, even when the footer has a cancel button.

**`dialog-footer`**: actions right-aligned, separated from the body by a `{colors.hairline}` top border and 16px top padding, with an 8px gap. The primary action (`button-primary`) goes last (rightmost), and `button-secondary` goes before it. Use at most two buttons. On mobile the buttons stack full-width with the primary on top.

**`quantity-stepper`**: "− value +" in a 1px `{colors.border}` outline, `{rounded.md}`, `tabular-nums`, with 32px square − / + buttons. The minus button disables (`{colors.disabled}`) at the minimum. **`quantity-stepper-lg`**: a 40px-tall version with `{colors.ink}` semibold value, placed next to a 40px "Add To Cart" on the product detail page.

**`rating-stars`**: five ★ glyphs, filled in `{colors.primary}` and empty in `rating-stars-empty`, followed by the review count in `{colors.subtle}`. The `md` size (14px stars, "(n reviews)") is used on product detail. The count is optional, for example inside a single review.

**`rating-stars-empty`**: the unfilled stars, in `{colors.disabled}`.

**`breadcrumb`**: `{typography.body-sm}` links in `{colors.muted}` (hover `{colors.primary-text-hover}`) and `›` separators in `{colors.disabled}`. It sits in a `page-band` directly under the site header.

**`breadcrumb-current`**: the current page, `{typography.button}` (semibold) `{colors.ink}`, with `aria-current="page"`.

**`section-header`**: a `{typography.heading-section}` title, an optional "All … ›" link in `{colors.secondary}` (underlined on hover) that goes somewhere specific ("All deals" → `/products?sale=1`), and optional inline content: shelf category links or a `deal-note`. 20px bottom margin. Every product shelf starts with one. Shelf category links are plain links (no selected state), and only categories that have products are listed.

**`tab`** / **`tab-active`**: content tabs above a 1px `{colors.border}` rule. Inactive tabs are `{typography.body-md}` `{colors.muted}`. The active tab is semibold `{colors.ink}` with a 2px `{colors.primary}` underline that overlaps the rule. They use `role="tablist"`. The small `body-sm` filter links inside a `section-header` are a different, lighter pattern with no underline.

**`product-gallery`**: a square pastel art tile (`{rounded.lg}`) with the product emoji at 160–192px and `drop-shadow-xl`, an optional `sale-pill` top-left, and a row of four square thumbnails below. **`product-gallery-thumb-active`**: a 2px `{colors.primary}` ring. Idle thumbnails show a `{colors.border}` ring on hover.

### Forms

**`field-label`** / **`field-hint`** / **`field-error`**: every control sits in a field. The label is `{typography.button}` `{colors.ink}`, with a red `*` when required. Below the control goes either a hint in `{typography.caption}` `{colors.subtle}` or, after a failed submit, an error in `{colors.sale}` that replaces the hint. The control points to it with `aria-describedby` and sets `aria-invalid`.

**`input-error`**: the `input` border turns `{colors.sale}` and stays red on focus. Fields re-validate on every change after the first submit, so errors clear as soon as they are fixed.

**`select`** / **`textarea`**: the same look as `input`. A textarea starts at 96px tall and resizes vertically only. An input can carry a fixed prefix such as `$` in `{colors.subtle}`.

**`checkbox`**: a native 14px checkbox or radio with `accent-color: {colors.primary}`, a `{typography.body-sm}` `{colors.secondary}` label (hover `{colors.ink}`) and an optional `(count)` in `{colors.subtle}`.

**`form-section`**: a white panel with a 1px `{colors.border}` ring, `{rounded.lg}` and 24px padding. A 14px bold title and an optional caption description sit above a 2-column field grid (1 column on mobile). Long forms are a vertical stack of sections with the actions at the end: `button-secondary` "Cancel" then `button-primary` (rightmost), above a hairline.

**`tile-picker`**: a radio group of 40px square tiles (emoji on a pastel tile, or a bare pastel swatch). **`tile-picker-selected`** gets the same 2px `{colors.primary}` ring as the gallery thumbnails.

**`alert-error`** / **`alert-success`** / **`alert-info`**: an inline message with a tinted surface, a 4px left rule and a semibold title with an icon (⚠ ✓ ℹ), plus optional body text in `{colors.secondary}`. Error titles use `{colors.error-text}`.

**`alert-error-rule`** / **`alert-success-rule`** / **`alert-info-rule`**: the 4px left rule of each alert, in `{colors.sale}`, `{colors.success}` and `{colors.primary}`. An error summary alert goes at the top of a form after a failed submit and lists every problem. Error alerts use `role="alert"`, the others `role="status"`.

### Lists & filtering

**`filter-group`**: a `<fieldset>` whose legend is `{typography.button-caps}`, holding a stack of `checkbox`es or inputs. Groups are separated by `{colors.hairline}` rules. The filter sidebar is 240px wide on desktop and is toggled by a "☰ Filters (n)" `button-secondary` below `lg`.

**`filter-chip`**: an applied filter shown above the results. It is a `{rounded.full}` pill on `{colors.info-surface}` with a `{colors.chip-ring}` outline, `{typography.caption}` text and a small ✕ button. A "Clear all" text link follows the chips.

**`filter-chip-remove-hover`**: the 16px ✕ button on hover, a `{colors.chip-ring}` circle with `{colors.ink}` glyph.

**`segmented-control`**: a `{colors.surface-input}` track with 2px padding. Idle segments are `{colors.secondary}`. **`segmented-control-active`**: the selected segment is white, semibold `{colors.ink}` with `shadow-sm`. It is used for the grid/list view switch.

**`pagination`**: 32px round buttons. Page numbers are plain `{colors.secondary}`, ‹ › are `pagination-arrow`s, and **`pagination-active`** is amber with ink text and `aria-current="page"`.

**`product-list-item`**: the list-view version of `product-card`. A 112–144px art tile (with the sale pill) on the left, then category `eyebrow`, brand, a 14px `{colors.link}` name, stars and unit. The price and a small amber "View" button are on the right. Rows join with 1px gaps and lift on hover like cards.

**`empty-state`**: a centered `{colors.surface-tile}` block (64px vertical padding) with a 60px emoji, a `heading-section` title, one sentence in `{colors.muted}` and one `button-primary` that fixes the situation (for example "Clear filters").

**`product-grid`**: a grid of `product-card`s in one of three layouts. `shelf` is 2 → 3 → 6 columns joined by 1px `{colors.canvas}` gaps on a `page-band` (Best Sellers, New This Week, Related Products). `saver` is 2 → 4 columns with an 8px gap (Top Saver). `browse` is 2 → 3 → 4 columns joined by 1px `{colors.hairline}` gaps on white (product list). The first card can be a `product-card-highlight`.

**`perks-list`**: store promises on a `{colors.surface-tile}` panel, `{rounded.lg}`. Each item is an icon, a `{typography.button}` `{colors.ink}` title and a `caption` `{colors.muted}` line. Two layouts: `panel` (24px padding, rows 20px apart) in the product detail aside above the `promo-panel`, and `strip` (20px padding, 2 → 4 columns) directly under the home hero, so the store's promise is visible before any product.

**`buy-bar`**: below `sm` on product detail, a fixed bottom bar on `{colors.canvas}` with a `hairline` top border and the lift blur flipped upward. It shows "qty × name" in `caption`, the total in `{typography.price}` `{colors.ink}`, and a 44px `button-primary` "Add To Cart", so the action stays in the thumb zone. `PageShell buyBar` pads the page so the bar never covers the footer.

**`site-footer`**: closes every `PageShell` page on `{colors.surface-tile}` with a `hairline` top border, 48px × 24px padding, `{typography.body-sm}` `{colors.secondary}` text. Columns: logo + delivery promise · Shop links · Your account links · Behind the demo (Design system, UI flow map, API spec; the dev tools stay out of the shopper nav) · Help (support phone in `stat`, fresh guarantee). A bottom row in `caption` says the store is a demo and saves nothing.

### Composition components

These are built only from the components above and add no new tokens, so they have no YAML entry. Pages are assembled from them instead of repeating markup.

| Component | Built from | Used on |
| --- | --- | --- |
| `PageShell` | white canvas + site header + `<main>` + `site-footer` (`buyBar` reserves room for the `buy-bar`) | every storefront page |
| `Logo` | amber logo mark + `logo` wordmark + `eyebrow` tagline | site header, site footer, `/design` header |
| `Container` | `mx-auto max-w-7xl px-6` ({spacing.container}, {spacing.gutter}) | every section |
| `ProductShelf` | `section-header` (+ filter links) over a `shelf` `product-grid` | Best Sellers, New This Week, Related Products |
| `CategoryGrid` | `category-tile` × 8, swipe row below `sm`, then 4 → 8 columns, 16px gap | home |
| `BrandGrid` | `brand-card` × 4, swipe row below `sm`, then 2 → 4 columns, 20px gap | home |
| `SignUpPromo` | `promo-panel` + one email `field` + `button-primary` + confirmation `dialog` | home |
| `ProductInfo` | the product detail info column (step 3 below) | product detail |
| `ProductDetailTabs` | `tab`s: Description · Additional information · Reviews | product detail |
| `ProductFormPage` | `page-header` + the product form | add / edit product |
| `UtilityPage` | `page-header` + one `Container` for the page's view (no `PageShell`, so stories can render it) | cart, wishlist, account, recently viewed |
| `CartLine` | 64px pastel product tile (emoji art) + `caption` brand + `link` name + `caption` unit price + `quantity-stepper` (capped at units left) + line total + a `subtle` underlined "Remove" text button. Below `sm` the stepper and total move to a second row and the name is shown in full | cart |
| `CartSummary` | `surface-tile` panel: subtotal · delivery · total on a `divider`, `delivery-progress`, and a disabled `button-primary` "Checkout" with a `caption` note saying checkout isn't available | cart |
| `CartSuggestions` | a "Get to free delivery" heading over a `saver` `product-grid` of up to four products that close the gap; no success dialog (the style guide turns it on), focus moving to its heading (or the order summary) after an add, and nothing once delivery is free | cart |
| `CartView` | `CartLine` stack + `CartSummary` in a `1fr 320px` grid with `CartSuggestions` under the lines (after the summary on small screens), or an `empty-state`; an `alert-error` + retry when the API fails | cart |
| `ProductCollectionView` | a `product-grid` of the saved / viewed products, or an `empty-state` | wishlist, recently viewed |
| `AccountView` | the shopper's email and offer, or its `empty-state` fallback (the API answers 401 until sign-in exists) | account |
| `WishlistButton` | 40px `button-secondary` "♡ Save" / "♥ Saved" with `aria-pressed`; the filled heart is `{colors.ink}`, since red is reserved for sale and errors | product detail |
| `HeaderBadges` | the site header's wishlist and cart icons with live `count-badge`s and cart subtotal | site header |
| `RecordView` | renders nothing; records the visit for recently viewed | product detail |

### Page: Product detail

Route `/products/[slug]`. It is assembled only from the components above:

1. Site header, then a `breadcrumb` in a `page-band`.
2. A three-column grid on desktop (`1fr 1fr 280px`, 40px gap): `product-gallery` · product info · an aside with a `surface-tile` perks list and a `promo-panel` (headline and copy only, no form).
3. Product info, top to bottom: an `eyebrow` brand, a `heading-page` title, `rating-stars` (md) + SKU in `caption`, a hairline, `price-lg` + `sale-pill`, the unit, the unit with its unit price, a `deal-note` (only when on sale), a checklist, `stock-progress` (when stock is known), a hairline, then `quantity-stepper-lg` + `button-primary` "Add To Cart", with the `WishlistButton` below them. "Add To Cart" confirms with a `dialog`. Below `sm` the same action is repeated in the `buy-bar`.
4. `tab`s: Description · Additional information · Reviews (n).
5. A `surface-band` with a `section-header` "Related Products" and a 6-column `product-card` grid (same category first).

On mobile, everything stacks in the order gallery → info → aside, and the `buy-bar` stays pinned to the bottom.

### Page: Product list

Route `/products` (`?category=` preselects a category filter). Site header → a `page-header` (title "Shop All Products", action "+ Add product" `button-secondary`, because adding catalog items is an admin task and amber belongs to the shopper's action) → a `240px 1fr` grid of filters and results. The results column has a toolbar on `{colors.surface-tile}` (result count, sort `select`, view `segmented-control`), then `filter-chip`s, then a `product-card` grid (2 → 3 → 4 columns) or a `product-list-item` stack, then `pagination` (8 per page). If no products match, an `empty-state` replaces the grid.

### Page: Product form

Routes `/products/new` and `/products/[slug]/edit` share one form. It opens with a `page-header` whose note reads "Fields marked * are required". Below it is a `1fr 300px` grid. The left column is the `form-section` stack: Basic information · Pricing & stock · Appearance (two `tile-picker`s) · Description (character counter in the hint). The right column is a sticky, non-interactive (`inert`) `product-card` live preview on a `surface-band` tile. Setting an original price above the price creates the `sale-pill` automatically. A failed submit shows an `alert-error` summary and field errors, using the same rules the server applies, and server-side errors (such as a name that's already taken) appear under their field. While saving, the submit button reads "Saving…". A successful create or edit opens a `dialog` linking to the product. An edit that renames the product goes straight to its new page, because the old edit URL no longer exists.

## Responsive Behavior

The Tailwind default breakpoints are used, mobile first.

| Name | Width | Key Changes |
| --- | --- | --- |
| Mobile | < 640px | Categories and brand cards become swipeable rows; 2-column product grids; cart label hidden; hero emoji reduced to one 72px glyph; product detail gets the `buy-bar`; the search scope select reads "All" |
| Small (`sm`) | ≥ 640px | Categories 4 columns; brands 2 columns; cart total label and second hero emoji appear; `buy-bar` hidden |
| Tablet (`md`) | ≥ 768px | Search bar appears in the header; product grids go to 3–4 columns |
| Desktop (`lg`) | ≥ 1024px | Hero becomes `2fr 1fr`; categories 8 columns; brands 4 columns; product grids 6 columns; nav links and the promo aside sit side by side; support phone visible |
| Wide | ≥ 1280px | Content is capped at the 1280px container and centered |

### Touch Targets

Stepper buttons are 32px (40px for `quantity-stepper-lg`) and `pagination` buttons 32px, above the 24px WCAG 2.2 AA minimum but below the 44px AAA target. The `buy-bar` button is 44px. CTA buttons are at least 36px tall. There are no icon-only controls on product cards.

### Collapsing Strategy

- Below `lg`, the horizontal nav links are hidden. The amber "Shop by category" button stays as the entry point.
- Below `md`, the search bar is hidden (a mobile search entry point is still needed, see Known Gaps).
- Section headers wrap (`flex-wrap`). Category links and the `deal-note` drop under the title.
- Product grids reduce their column count and never scroll horizontally. Below `sm`, category tiles and brand cards (navigation, not products) become one swipeable row with scroll snapping, which keeps the phone home page short.

## Known Gaps

- **Dark mode:** not supported. The body is always `bg-white text-zinc-800`, so no dark theme is defined.
- **Photography:** emoji stand in for product images. There are no rules yet for image ratios, cropping or backgrounds.
- **Motion:** only the default Tailwind `transition` (150ms) is used. Durations and easing are not specified, so dialogs open and close without animation.
- **States:** form error/success, empty results, API errors (an `alert-error` with retry) and disabled buttons are defined. Loading is only a `caption` line ("Loading…") or the previous results dimmed to 60%; skeletons are not defined. Keyboard focus is a global 2px `{colors.ink}` outline with a 2px offset (`:focus-visible` in `app/globals.css`), and text selection is amber-200.
- **Persistence:** the cart, wishlist and recently viewed list are kept per browser in a guest session, and the product form saves to the catalog. There is still no sign-in or checkout: `CartSummary`'s "Checkout" is disabled with a note, `/account` shows its empty state, and the sign-up dialog says no email is sent.
- **Illustration size:** hero and gallery emoji art (72–192px) has no type token; it is art, not text.
- **Mobile navigation:** below `md` the `search-bar` gets its own full-width row, and below `lg` the nav items become a horizontally scrolling row. A hamburger/drawer pattern is still not defined.
- **Accessibility:** the linter only checks `textColor` against `backgroundColor` inside one component. Text that sits on another component's surface (for example `subtle` captions on a `page-band`) must be checked by hand. zinc-500 is the lightest zinc that passes AA on white, `surface-tile` and `surface-band`; it is 4.39:1 on `surface-input` (zinc-100), so text on zinc-100 uses `secondary`.
- **Hex values** are the sRGB approximations of Tailwind v4's OKLCH palette. Tailwind classes are the source of truth in code.
