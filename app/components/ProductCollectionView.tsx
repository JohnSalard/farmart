"use client";

import Link from "next/link";
import { useApi } from "../_lib/api/client";
import { toCardProduct, type ProductCollectionDto } from "../_lib/api/types";
import { primaryButtonClass, SecondaryButton } from "./Button";
import EmptyState from "./EmptyState";
import ProductGrid from "./ProductGrid";

/**
 * A session's saved or viewed products (`GET /api/v1/wishlist`, `GET /api/v1/recently-viewed`) as a `browse`
 * `product-grid`, with an `empty-state` when there are none. `event` keeps it in sync (e.g. `farmart:wishlist`).
 */
export default function ProductCollectionView({
  path,
  event,
  emptyEmoji,
  emptyTitle,
  emptyBody,
}: {
  path: "/wishlist" | "/recently-viewed";
  event?: string;
  emptyEmoji: string;
  emptyTitle: string;
  emptyBody: string;
}) {
  const { data, error, loading, reload } = useApi<ProductCollectionDto>(path, event);

  if (loading) return <p className="py-10 text-center text-xs text-zinc-500">Loading…</p>;

  if (!data) {
    return (
      <EmptyState emoji="⚠️" title={error?.title ?? "Couldn't load this list"} action={<SecondaryButton onClick={reload}>Try again</SecondaryButton>}>
        {error?.problem.detail ?? "The store didn't answer. Try again in a moment."}
      </EmptyState>
    );
  }

  if (data.count === 0) {
    return (
      <EmptyState
        emoji={emptyEmoji}
        title={emptyTitle}
        action={
          <Link href="/products" className={primaryButtonClass}>
            Browse products
          </Link>
        }
      >
        {emptyBody}
      </EmptyState>
    );
  }

  return (
    <>
      <p className="mb-4 text-xs text-zinc-500" aria-live="polite">
        <b className="text-zinc-900">{data.count}</b> {data.count === 1 ? "product" : "products"}
      </p>
      <ProductGrid products={data.items.map(toCardProduct)} layout="browse" />
    </>
  );
}
