import Link from "next/link";
import { categoryHref } from "../data/catalog";
import { categoryButtonClass } from "./Button";
import HeaderBadges from "./HeaderBadges";
import Logo from "./Logo";
import SearchBar from "./SearchBar";

/**
 * Every nav item goes somewhere real. The store has no blog, so the template's "Blog" item and its
 * duplicate "Shop" were dropped. The dev tools (design system, UI flow map) live in `SiteFooter`, not here.
 */
const navLinks = [
  { label: "Deals Today", icon: "🏷", href: "/products?sale=1" },
  { label: "Special Prices", icon: "⭐", href: "/products?sort=price-asc" },
  { label: "Fresh", href: categoryHref("Fruits & Vegetables") },
  { label: "Frozen", href: categoryHref("Frozen Seafoods") },
  { label: "Shop", href: "/products" },
];

/**
 * Site header: logo, search bar, support, wishlist & cart badges, and the category nav bar.
 * `categories` and `store` (phone, support hours) come from the database via `PageShell`; the defaults keep
 * `/design` and Storybook working without it. The badges load from the API in the browser (`HeaderBadges`).
 */
export default function SiteHeader({
  categories,
  store = { phone: "(800) 332-6566", supportHours: "24/7" },
}: {
  categories?: { name: string }[];
  store?: { phone: string; supportHours: string };
}) {
  return (
    <header className="border-b border-zinc-100">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-6 py-4">
        <Logo />

        <SearchBar className="hidden flex-1 md:flex" categories={categories} />

        <div className="ml-auto flex items-center gap-6 md:ml-0">
          <div className="hidden text-right lg:block">
            <p className="text-lg font-bold text-zinc-900">{store.phone}</p>
            <p className="text-[11px] text-zinc-500">Support {store.supportHours}</p>
          </div>
          <Link href="/account" aria-label="Account" className="text-xl">👤</Link>
          {/* Live counts from the cart and wishlist APIs (client-side, so the header stays static). */}
          <HeaderBadges />
        </div>
      </div>

      {/* Below md the search bar gets its own row instead of disappearing. */}
      <div className="mx-auto max-w-7xl px-6 pb-4 md:hidden">
        <SearchBar categories={categories} />
      </div>

      {/* ===== Nav bar ===== */}
      <div className="border-t border-zinc-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-2.5 lg:flex-nowrap">
          <Link href="/products" className={categoryButtonClass}>
            ☰ Shop by category
          </Link>
          <nav
            aria-label="Main"
            className="order-last -mx-6 flex w-[calc(100%+3rem)] items-center gap-6 overflow-x-auto whitespace-nowrap px-6 py-1 text-xs font-medium lg:order-none lg:mx-0 lg:w-auto lg:flex-1 lg:overflow-visible lg:px-0"
          >
            {navLinks.map((l) => (
              <Link key={l.label} href={l.href} className="flex items-center gap-1 hover:text-amber-600">
                {l.icon && <span aria-hidden>{l.icon}</span>}
                {l.label}
              </Link>
            ))}
          </nav>
          <Link href="/recently-viewed" className="ml-auto text-xs font-medium text-zinc-600 hover:text-zinc-900">
            ↺ Recently Viewed
          </Link>
        </div>
      </div>
    </header>
  );
}
