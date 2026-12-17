import { loadCategories, loadStoreBasics } from "../_lib/data";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/**
 * Every storefront page: white canvas, `SiteHeader`, the page's `<main>`, then `SiteFooter`.
 * `buyBar` reserves room below `sm` for the fixed `buy-bar` on product detail. The header's search categories and
 * the store's contact details and promises come from the database through cached loaders (`loadCategories`,
 * `loadStoreBasics`), so header and footer still prerender with the static shell. Server-only: stories render
 * `SiteHeader` / `SiteFooter` directly with their catalog defaults.
 */
export default async function PageShell({ children, buyBar = false }: { children: React.ReactNode; buyBar?: boolean }) {
  const [categories, store] = await Promise.all([loadCategories(), loadStoreBasics()]);
  return (
    <div className={`flex flex-1 flex-col bg-white text-zinc-800 ${buyBar ? "pb-20 sm:pb-0" : ""}`}>
      <SiteHeader categories={categories} store={store} />
      <main className="flex-1">{children}</main>
      <SiteFooter store={store} />
    </div>
  );
}
