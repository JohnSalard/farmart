"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  API_BASE,
  PAGE_SIZE_DEFAULT,
  productQueryString,
  SORT_KEYS,
  toCardProduct,
  type ProblemDto,
  type ProductPageDto,
  type SortKey,
} from "../_lib/api/types";
import { SecondaryButton, primaryButtonClass } from "./Button";
import EmptyState from "./EmptyState";
import FilterChip from "./FilterChip";
import FilterGroup from "./FilterGroup";
import { Checkbox, Select, TextInput } from "./Form";
import Pagination from "./Pagination";
import ProductGrid from "./ProductGrid";
import ProductListItem from "./ProductListItem";
import SegmentedControl from "./SegmentedControl";

/** Labels for every `GET /products?sort=` key; `satisfies` fails the build if the API adds or drops one. */
const sortLabels = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  rating: "Top rated",
  name: "Name A–Z",
} satisfies Record<SortKey, string>;

/** Typing in the search or price boxes waits this long before calling the API. */
const DEBOUNCE_MS = 250;

function toggle(list: string[], v: string) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

const toNumber = (s: string) => (s.trim() === "" || Number.isNaN(Number(s)) ? null : Number(s));

/** `value` must be a primitive: an object literal would be new on every render and never settle. */
function useDebounced<T extends string | number>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

type Result = { key: string; data?: ProductPageDto; problem?: Pick<ProblemDto, "title" | "detail"> };

/**
 * Calls `GET /api/v1/products` for the current filters. Keeps showing the previous page while the next one
 * loads, ignores stale responses (each request is aborted when the filters change), and surfaces the API's
 * `Problem` body when a request fails.
 */
function useProductSearch(apiQuery: string) {
  const [result, setResult] = useState<Result>();
  const [lastData, setLastData] = useState<ProductPageDto>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`${API_BASE}/products${apiQuery ? `?${apiQuery}` : ""}`, { signal: ctrl.signal, headers: { Accept: "application/json" } })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (ctrl.signal.aborted) return;
        if (res.ok && body) {
          setLastData(body as ProductPageDto);
          setResult({ key: apiQuery, data: body as ProductPageDto });
        } else {
          const problem = (body ?? {}) as Partial<ProblemDto>;
          setResult({ key: apiQuery, problem: { title: problem.title ?? `Request failed (${res.status})`, detail: problem.detail } });
        }
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setResult({ key: apiQuery, problem: { title: "Can't reach the store", detail: "Check your connection and try again." } });
      });
    return () => ctrl.abort();
  }, [apiQuery, attempt]);

  const current = result?.key === apiQuery ? result : undefined;
  return {
    data: current?.data ?? lastData,
    problem: current?.problem,
    loading: !current,
    retry: () => setAttempt((n) => n + 1),
  };
}

/**
 * Reads the URL presets (`?q=`, `?category=`, `?brand=`, `?sale=1`, `?sort=`) and keys the browser on them, so a link
 * that changes only the query (header nav, shelf tabs) resets the filters instead of being ignored.
 */
export default function ProductBrowser() {
  const params = useSearchParams();
  const sortParam = params.get("sort");
  const preset = {
    query: params.get("q")?.trim() ?? "",
    category: params.get("category"),
    brand: params.get("brand"),
    sale: params.get("sale") === "1",
    sort: sortParam && (SORT_KEYS as readonly string[]).includes(sortParam) ? (sortParam as SortKey) : "featured",
  } as const;
  return <Browser key={params.toString()} {...preset} />;
}

function Browser({
  query: initialQuery,
  category: initialCategory,
  brand,
  sale,
  sort: initialSort,
}: {
  query: string;
  category: string | null;
  brand: string | null;
  sale: boolean;
  sort: SortKey;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [cats, setCats] = useState<string[]>(initialCategory ? [initialCategory] : []);
  const [brandSel, setBrandSel] = useState<string[]>(brand ? [brand] : []);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [onSale, setOnSale] = useState(sale);
  const [sort, setSort] = useState<SortKey>(initialSort);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Text inputs are debounced; clicks (checkboxes, sort, pages) query the API straight away.
  const typedQuery = useDebounced(query.trim(), DEBOUNCE_MS);
  const typedMin = useDebounced(min, DEBOUNCE_MS);
  const typedMax = useDebounced(max, DEBOUNCE_MS);
  const apiQuery = productQueryString({
    q: typedQuery,
    categories: cats,
    brands: brandSel,
    sale: onSale,
    minPrice: toNumber(typedMin),
    maxPrice: toNumber(typedMax),
    minRating,
    sort,
    page,
    pageSize: PAGE_SIZE_DEFAULT,
  });
  const { data, problem, loading, retry } = useProductSearch(apiQuery);

  const total = data?.total ?? 0;
  const pages = Math.max(1, data?.pages ?? 1);
  const shown = (data?.items ?? []).map(toCardProduct);
  const categoryFacets = data?.facets.categories ?? [];
  // A preset brand with no products still gets a box, so the user can untick it.
  const brandFacets = [
    ...(data?.facets.brands ?? []),
    ...brandSel.filter((b) => data && !data.facets.brands.some((f) => f.value === b)).map((b) => ({ value: b, count: 0 })),
  ];

  // Any filter change returns to page 1.
  const f =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setPage(1);
    };

  const chips = [
    ...(query ? [{ label: `“${query}”`, remove: () => f(setQuery)("") }] : []),
    ...cats.map((c) => ({ label: c, remove: () => f(setCats)(cats.filter((x) => x !== c)) })),
    ...brandSel.map((b) => ({ label: b, remove: () => f(setBrandSel)(brandSel.filter((x) => x !== b)) })),
    ...(min || max ? [{ label: `$${min || "0"} – ${max ? `$${max}` : "any"}`, remove: () => { f(setMin)(""); setMax(""); } }] : []),
    ...(minRating ? [{ label: `${minRating}★ & up`, remove: () => f(setMinRating)(0) }] : []),
    ...(onSale ? [{ label: "On sale", remove: () => f(setOnSale)(false) }] : []),
  ];

  const reset = () => {
    setQuery("");
    setCats([]);
    setBrandSel([]);
    setMin("");
    setMax("");
    setMinRating(0);
    setOnSale(false);
    setPage(1);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      {/* Filters */}
      <aside className={`${showFilters ? "block" : "hidden"} lg:block`} aria-label="Filters">
        <FilterGroup title="Categories">
          {!data && <p className="text-xs text-zinc-500">Loading…</p>}
          {categoryFacets.map((c) => (
            <Checkbox key={c.value} label={c.value} count={c.count} checked={cats.includes(c.value)} onChange={() => f(setCats)(toggle(cats, c.value))} />
          ))}
        </FilterGroup>
        <FilterGroup title="Price">
          <div className="flex items-center gap-2">
            <TextInput type="number" min={0} inputMode="decimal" placeholder="Min" aria-label="Minimum price" value={min} onChange={(e) => f(setMin)(e.target.value)} />
            <span className="text-zinc-300">–</span>
            <TextInput type="number" min={0} inputMode="decimal" placeholder="Max" aria-label="Maximum price" value={max} onChange={(e) => f(setMax)(e.target.value)} />
          </div>
        </FilterGroup>
        <FilterGroup title="Brands">
          {!data && <p className="text-xs text-zinc-500">Loading…</p>}
          {brandFacets.map((b) => (
            <Checkbox key={b.value} label={b.value} count={b.count} checked={brandSel.includes(b.value)} onChange={() => f(setBrandSel)(toggle(brandSel, b.value))} />
          ))}
        </FilterGroup>
        <FilterGroup title="Rating">
          {[5, 4].map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2 text-xs text-zinc-600 hover:text-zinc-900">
              <input type="radio" name="rating" className="accent-amber-400" checked={minRating === r} onChange={() => f(setMinRating)(r)} />
              <span className="text-amber-400">
                {"★".repeat(r)}
                <span className="text-zinc-300">{"★".repeat(5 - r)}</span>
              </span>
              {r < 5 && "& up"}
            </label>
          ))}
          <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-600 hover:text-zinc-900">
            <input type="radio" name="rating" className="accent-amber-400" checked={minRating === 0} onChange={() => f(setMinRating)(0)} />
            Any rating
          </label>
        </FilterGroup>
        <FilterGroup title="Offers">
          <Checkbox label="On sale" count={data?.facets.onSale} checked={onSale} onChange={() => f(setOnSale)(!onSale)} />
        </FilterGroup>
      </aside>

      {/* Results */}
      <div className="min-w-0">
        {/* Keeps the outline h1 → h2 → product-card h3 instead of skipping a level. */}
        <h2 className="sr-only">Results</h2>
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md bg-zinc-50 px-4 py-3">
          <SecondaryButton className="px-4 py-2 lg:hidden" aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>
            ☰ Filters{chips.length > 0 && ` (${chips.length})`}
          </SecondaryButton>
          <p className="text-xs text-zinc-500" aria-live="polite">
            {data ? (
              <>
                <b className="text-zinc-900">{total}</b> {total === 1 ? "product" : "products"} found
              </>
            ) : (
              "Loading products…"
            )}
          </p>
          <div className="ml-auto flex items-center gap-3">
            <label htmlFor="sort" className="hidden text-xs text-zinc-500 sm:block">
              Sort by
            </label>
            <Select id="sort" className="w-auto py-2" value={sort} onChange={(e) => f(setSort)(e.target.value as SortKey)}>
              {SORT_KEYS.map((k) => (
                <option key={k} value={k}>
                  {sortLabels[k]}
                </option>
              ))}
            </Select>
            <SegmentedControl
              label="View"
              value={view}
              onChange={setView}
              options={[
                { value: "grid", label: "▦", title: "Grid view" },
                { value: "list", label: "☰", title: "List view" },
              ]}
            />
          </div>
        </div>

        {chips.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <FilterChip key={c.label} label={c.label} onRemove={c.remove} />
            ))}
            <button type="button" onClick={reset} className="text-[11px] text-zinc-500 underline hover:text-zinc-900">
              Clear all
            </button>
          </div>
        )}

        {problem ? (
          <EmptyState
            emoji="⚠️"
            title={problem.title}
            action={
              <button type="button" onClick={retry} className={primaryButtonClass}>
                Try again
              </button>
            }
          >
            {problem.detail ?? "The product search didn't answer. Try again in a moment."}
          </EmptyState>
        ) : !data ? (
          <p className="py-10 text-center text-xs text-zinc-500">Loading products…</p>
        ) : total === 0 ? (
          <EmptyState
            title="No products match"
            action={
              <button type="button" onClick={reset} className={primaryButtonClass}>
                Clear filters
              </button>
            }
          >
            Try removing a filter or widening the price range.
          </EmptyState>
        ) : (
          // Dims the previous results while the next request is in flight.
          <div aria-busy={loading} className={loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
            {view === "grid" ? (
              <ProductGrid products={shown} layout="browse" />
            ) : (
              <div className="flex flex-col gap-px bg-zinc-100 ring-1 ring-zinc-100">
                {shown.map((p) => (
                  <ProductListItem key={p.name} product={p} />
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-col items-center gap-4">
          <Pagination page={Math.min(page, pages)} pages={pages} onChange={setPage} />
          <Link href="/products/new" className="text-xs text-zinc-500 hover:text-amber-600">
            Can&apos;t find it? Add a product ›
          </Link>
        </div>
      </div>
    </div>
  );
}
