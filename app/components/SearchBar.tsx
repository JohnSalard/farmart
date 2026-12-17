/**
 * `search-bar` from DESIGN.md: a category select and a search input on `surface-input`. Submits a GET to `/products?category=&q=`.
 * `PageShell` passes `categories` from the database (via `SiteHeader`); without categories the select offers only "All".
 */
export default function SearchBar({ className = "", categories = [] }: { className?: string; categories?: { name: string }[] }) {
  return (
    <form action="/products" role="search" className={`items-center rounded-md bg-zinc-100 ${className || "flex"}`}>
      <select
        name="category"
        aria-label="Category"
        className="w-28 shrink-0 border-r border-zinc-200 bg-transparent px-3 py-2.5 text-xs font-semibold uppercase sm:w-auto sm:px-4"
      >
        <option value="">All</option>
        {categories.map((c) => (
          <option key={c.name}>{c.name}</option>
        ))}
      </select>
      <input
        type="search"
        name="q"
        aria-label="Search products"
        placeholder="I'm searching for..."
        className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm placeholder:text-zinc-600"
      />
      <button type="submit" aria-label="Search" className="px-4 text-zinc-600">
        🔍
      </button>
    </form>
  );
}
