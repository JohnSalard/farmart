import { ApiError } from "./http";
import { PAGE_SIZE_DEFAULT, PAGE_SIZE_MAX, QUERY_MAX, SORT_KEYS, type ProductQuery, type SortKey } from "./types";

const bad = (detail: string) => new ApiError("bad-request", detail);

function integer(params: URLSearchParams, name: string, fallback: number, min: number, max = Number.MAX_SAFE_INTEGER) {
  const raw = params.get(name);
  if (raw === null || raw === "") return fallback;
  if (!/^\d+$/.test(raw) || Number(raw) < min || Number(raw) > max) {
    throw bad(`\`${name}\` must be a whole number from ${min}${max < Number.MAX_SAFE_INTEGER ? ` to ${max}` : " up"}.`);
  }
  return Number(raw);
}

function decimal(params: URLSearchParams, name: string, min: number, max = Infinity) {
  const raw = params.get(name);
  if (raw === null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < min || n > max) throw bad(`\`${name}\` must be a number from ${min}${max < Infinity ? ` to ${max}` : " up"}.`);
  return n;
}

/**
 * Parses and validates `GET /products` query parameters against the OpenAPI contract.
 * Throws `ApiError("bad-request")` with a `detail` naming the offending parameter.
 */
export function parseProductQuery(params: URLSearchParams, knownCategories: string[]): ProductQuery {
  const q = (params.get("q") ?? "").trim();
  if (q.length > QUERY_MAX) throw bad(`\`q\` must be at most ${QUERY_MAX} characters.`);

  const categories = params.getAll("category").filter(Boolean);
  const unknown = categories.find((c) => !knownCategories.includes(c));
  if (unknown !== undefined) throw bad(`Unknown category "${unknown}". Expected one of: ${knownCategories.join(", ")}.`);

  const sale = params.get("sale") ?? "0";
  if (sale !== "0" && sale !== "1") throw bad("`sale` must be 0 or 1.");

  const sort = params.get("sort") || "featured";
  if (!(SORT_KEYS as readonly string[]).includes(sort)) throw bad(`\`sort\` must be one of: ${SORT_KEYS.join(", ")}.`);

  const minPrice = decimal(params, "minPrice", 0);
  const maxPrice = decimal(params, "maxPrice", 0);
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) throw bad("`minPrice` must not be above `maxPrice`.");

  return {
    q,
    categories,
    brands: params.getAll("brand").filter(Boolean),
    sale: sale === "1",
    minPrice,
    maxPrice,
    minRating: decimal(params, "minRating", 0, 5) ?? 0,
    sort: sort as SortKey,
    page: integer(params, "page", 1, 1),
    pageSize: integer(params, "pageSize", PAGE_SIZE_DEFAULT, 1, PAGE_SIZE_MAX),
  };
}
