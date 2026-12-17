---
name: design-system
description: Rules for changing the Farmart Grocery UI: DESIGN.md (tokens, components, the linter's rules), the /design style guide and Storybook. Use when adding or changing a component, a color, a type style or a spacing token, when editing DESIGN.md, app/design/ or stories/, or when asked to keep the design system, /design and Storybook in sync.
user-invocable: true
---

# design-system: DESIGN.md → components → pages, kept in sync

Everything visual flows one way: `DESIGN.md` defines tokens and components, `app/components/` implements them, pages compose them. A UI change is finished only when `DESIGN.md`, the component, the `/design` specimen and (for a new component) a Storybook story agree. Validate with `npx @google/design.md lint DESIGN.md` (keep it at 0 errors and 0 warnings), `npx tsc --noEmit`, `npm run lint` and `npm run build`; after UI edits run the impeccable detector by hand (see AGENTS.md, Commands).

## DESIGN.md → components → pages

UI flows in one direction. `DESIGN.md` defines tokens and components, `app/components/` implements them, and pages only compose components.

- **`DESIGN.md` is the source of truth for UI.** It follows the getdesign.md format: YAML tokens (`colors`, `typography`, `rounded`, `spacing`, `components`) followed by prose sections. Every component key in the YAML has a matching prose entry (`**\`key\`**`). New UI must use these tokens and components. When you add or change a component, update **both** `DESIGN.md` (YAML + prose) and the `/design` showcase.
- **Rules the DESIGN.md linter enforces:**
  - Component sub-tokens are limited to `backgroundColor`, `textColor`, `typography`, `rounded`, `padding`, `size`, `height` and `width`. Borders, rings, shadows and margins go in the prose. A thin rule that has its own color is modeled as a separate fill component, like `divider` and `alert-*-rule`.
  - Every color token must be referenced by some component.
  - `textColor` on `backgroundColor` must reach WCAG AA (4.5:1). This is why `sale` is red-600, the error alert title is red-700, `promo` is orange-700, and gray-on-zinc-100 controls use zinc-600. The linter only compares colors inside one component, so give a component a `backgroundColor` whenever its text sits on a known surface (as `field-hint` and `promo-panel-headline` do).
  - Composites that add no tokens (`PageShell`, `Container`, `ProductShelf`, …) are listed in the "Composition components" prose table instead of the YAML.
- **Tokens are expressed as Tailwind utility classes**, not CSS variables. For example, `primary` = `amber-400`, `sale` = `red-600`, `link` = `sky-700`, `body` = `zinc-800`, `ink` = `zinc-900`, and the lift shadow = `shadow-[0_6px_30px_rgba(0,0,0,0.12)]`. The hex values in DESIGN.md are sRGB approximations of Tailwind's OKLCH palette. The Tailwind class is authoritative.

## `/design` style guide (`app/design/`)

- It renders the real components from `app/components/`. Never re-implement a component's markup there.
- `page.tsx` only stacks one section component per DESIGN.md section from `app/design/_components/`. The Components section is split into `ControlSpecs`, `ContentSpecs` and `FeatureSpecs`.
- Specimens use the `Spec` / `DocLabel` primitives from `_components/Doc.tsx`. Each label must name the DESIGN.md component keys it shows, so every YAML component key appears somewhere under `app/design/`.
- The token tables (colors, type scale, radii, spacing, elevation, breakpoints, known gaps) live in `app/design/tokens.ts`. They are hand-copied from DESIGN.md and must be kept in sync by hand.

## Storybook (`.storybook/`, `stories/`)

- Storybook 11 with `@storybook/nextjs-vite`, plus the `addon-docs` and `addon-a11y` addons. Telemetry is disabled in `main.ts`.
- Storybook builds with Vite, not Turbopack. `main.ts` therefore adds `@tailwindcss/vite` in `viteFinal`, and `preview.tsx` imports `app/globals.css`. Without both, components render unstyled. `vite` and `@tailwindcss/vite` are pinned to exact versions.
- Geist is loaded by `next/font` in `app/layout.tsx`, which Storybook does not render, so stories fall back to Arial.
- Stories live in `stories/` as one file per DESIGN.md group (`Actions/Button`, `Commerce/Price`, `Product/ProductCard`, …). They use the CSF factory API (`preview.meta()` / `meta.story()`) and the fixtures from `app/data/samples.ts`. Stateful components get a `render` function with `useState`.
- `/design` stays the source-of-truth showcase. Storybook adds isolated, prop-driven views and a11y checks. A new component needs a `/design` specimen and should get a story.
