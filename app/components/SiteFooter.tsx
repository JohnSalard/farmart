import Link from "next/link";
import { categoryHref } from "../data/catalog";

type FooterStore = { phone: string; supportHours: string; perks: { title: string; body: string }[] };
const defaultStore: FooterStore = { phone: "(800) 332-6566", supportHours: "24/7", perks: [] };
import Logo from "./Logo";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "All products", href: "/products" },
      { label: "Deals today", href: "/products?sale=1" },
      { label: "Fresh fruit & veg", href: categoryHref("Fruits & Vegetables") },
      { label: "Frozen seafood", href: categoryHref("Frozen Seafoods") },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "Account", href: "/account" },
      { label: "Cart", href: "/cart" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Recently viewed", href: "/recently-viewed" },
    ],
  },
  {
    title: "Behind the demo",
    links: [
      { label: "Design system", href: "/design" },
      { label: "UI flow map", href: "/overview" },
      { label: "API spec", href: "/docs" },
      { label: "Database schema", href: "/database" },
    ],
  },
];

/**
 * `site-footer` from DESIGN.md: closes every storefront page with the store's promises, shop and
 * account links, the demo's dev tools (design system, UI flow map, API spec, database schema), support contact, and the honest
 * note about what the demo does and doesn't do. `store` comes from the database via `PageShell`; the default
 * (no perks) keeps `/design` and Storybook working without it.
 */
export default function SiteFooter({ store = defaultStore }: { store?: FooterStore }) {
  const [delivery, fresh] = store.perks;
  return (
    <footer className="mt-auto border-t border-zinc-100 bg-zinc-50 text-zinc-600">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-xs leading-relaxed">
            Groceries picked and packed the day they ship.{delivery && ` ${delivery.title}: ${delivery.body.toLowerCase()}`}
          </p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-xs font-semibold text-zinc-900">{c.title}</h2>
            <ul className="mt-3 space-y-2 text-xs">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="underline-offset-4 hover:text-zinc-900 hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="text-xs font-semibold text-zinc-900">Help</h2>
          <p className="mt-3 text-lg font-bold text-zinc-900">{store.phone}</p>
          <p className="text-[11px] text-zinc-500">Support {store.supportHours}</p>
          {fresh && (
            <p className="mt-3 text-xs leading-relaxed">
              {fresh.title}: {fresh.body.toLowerCase()}
            </p>
          )}
        </div>
      </div>
      <div className="border-t border-zinc-100">
        <p className="mx-auto max-w-7xl px-6 py-4 text-[11px] text-zinc-500">
          Farmart Grocery is a demo storefront: your cart, wishlist and history are kept for this browser, but there is no checkout and no email is sent.
        </p>
      </div>
    </footer>
  );
}
