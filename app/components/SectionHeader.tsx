import Link from "next/link";
import { categoryHref } from "../data/catalog";

/**
 * `section-header` from DESIGN.md: title + optional "All … ›" link + inline content (filter links, a deal note).
 * The shelves are grids, not carousels, so there are no slider arrows.
 */
export default function SectionHeader({
  title,
  linkLabel,
  linkHref = "/products",
  children,
}: {
  title: string;
  linkLabel?: string;
  linkHref?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2">
      <h2 className="text-xl font-bold text-zinc-900">{title}</h2>
      {linkLabel && (
        <Link href={linkHref} className="text-xs text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline">
          {linkLabel} ›
        </Link>
      )}
      {children}
    </div>
  );
}

/**
 * Category links shown inline in a shelf header. Each one opens the product list (preselected to that
 * category), so they are styled as links, not as tabs with a selected state.
 */
export function FilterTabs({ tabs, label = "Shop this shelf by category" }: { tabs: string[]; label?: string }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-zinc-600">
      {tabs.map((t) => (
        <Link
          key={t}
          href={t === "All" ? "/products" : categoryHref(t)}
          className="underline-offset-4 hover:text-zinc-900 hover:underline"
        >
          {t === "All" ? "All products" : t}
        </Link>
      ))}
    </nav>
  );
}
