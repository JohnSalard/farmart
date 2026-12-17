"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ApiClientError, apiFetch, CART_EVENT, emit, useApi } from "../_lib/api/client";
import type { CartDto, ProductCollectionDto, ProductDto } from "../_lib/api/types";
import Alert from "./Alert";
import { primaryButtonClass, SecondaryButton } from "./Button";
import CartLine from "./CartLine";
import CartSuggestions from "./CartSuggestions";
import CartSummary from "./CartSummary";
import EmptyState from "./EmptyState";

/**
 * `/cart`: the session's cart from `GET /api/v1/cart`, with quantity changes (`PATCH`) and removals (`DELETE`)
 * applied from each response. Failed writes (e.g. "Only 3 left") show the API's `Problem` in an `alert`.
 * `CartSuggestions` below the lines reloads whenever their contents change. Adding from it removes the card that
 * had focus, so focus moves to the suggestions heading, or to the order summary once there are none.
 */
export default function CartView() {
  const { data: cart, error, loading, setData, reload } = useApi<CartDto>("/cart", CART_EVENT);
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<{ title: string; detail?: string } | null>(null);

  const [suggestions, setSuggestions] = useState<ProductDto[]>([]);
  const contents = cart?.items.map((l) => `${l.product.slug}:${l.quantity}`).join(",") ?? "";

  useEffect(() => {
    if (!contents) return;
    const ctrl = new AbortController();
    apiFetch<ProductCollectionDto>("/cart/suggestions", { signal: ctrl.signal })
      .then((list) => setSuggestions(list.items))
      .catch(() => {
        // Suggestions are optional: without them the cart still works, so there is nothing to report.
        if (!ctrl.signal.aborted) setSuggestions([]);
      });
    return () => ctrl.abort();
  }, [contents]);

  const rootRef = useRef<HTMLDivElement>(null);
  const addedRef = useRef(false);
  useEffect(() => {
    if (!addedRef.current) return;
    addedRef.current = false;
    // Only when focus was lost with the card: someone who has moved on keeps their place.
    if (document.activeElement !== document.body) return;
    const root = rootRef.current;
    const heading = root?.querySelector<HTMLElement>("#cart-suggestions") ?? root?.querySelector<HTMLElement>("aside h2");
    heading?.focus({ preventScroll: true });
  }, [suggestions]);

  const write = async (slug: string, init: { method: "PATCH" | "DELETE"; body?: unknown }) => {
    setBusy(slug);
    setProblem(null);
    try {
      const next = await apiFetch<CartDto>(`/cart/items/${encodeURIComponent(slug)}`, init);
      setData(next);
      emit(CART_EVENT, next);
    } catch (err) {
      const e = err instanceof ApiClientError ? err : new ApiClientError(0, {});
      setProblem({ title: e.title, detail: e.problem.detail });
      reload();
    } finally {
      setBusy(null);
    }
  };

  if (loading) return <p className="py-10 text-center text-xs text-zinc-500">Loading your cart…</p>;

  if (!cart) {
    return (
      <EmptyState emoji="⚠️" title={error?.title ?? "Couldn't load your cart"} action={<SecondaryButton onClick={reload}>Try again</SecondaryButton>}>
        {error?.problem.detail ?? "The cart service didn't answer. Try again in a moment."}
      </EmptyState>
    );
  }

  if (cart.items.length === 0) {
    return (
      <EmptyState
        emoji="🛒"
        title="Your cart is empty"
        action={
          <Link href="/products" className={primaryButtonClass}>
            Browse products
          </Link>
        }
      >
        Add something from the shop and it will wait here, even if you close the tab.
      </EmptyState>
    );
  }

  return (
    <div ref={rootRef} className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
      <div className="min-w-0">
        <h2 className="sr-only">Items</h2>
        {problem && (
          <div className="mb-4">
            <Alert tone="error" title={problem.title}>
              {problem.detail}
            </Alert>
          </div>
        )}
        <ul className="divide-y divide-zinc-100 border-y border-zinc-100">
          {cart.items.map((line) => (
            <CartLine
              key={line.product.slug}
              line={line}
              busy={busy === line.product.slug}
              onQuantity={(quantity) => write(line.product.slug, { method: "PATCH", body: { quantity } })}
              onRemove={() => write(line.product.slug, { method: "DELETE" })}
            />
          ))}
        </ul>
        <Link href="/products" className="mt-4 inline-block text-xs text-zinc-500 hover:text-amber-600">
          ‹ Continue shopping
        </Link>
      </div>
      {/* After the summary in the source, so on a phone the total comes before the suggestions. */}
      <aside className="lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <CartSummary cart={cart} />
      </aside>
      {suggestions.length > 0 && (
        <div className="min-w-0 lg:col-start-1">
          <CartSuggestions products={suggestions} onAdded={() => (addedRef.current = true)} />
        </div>
      )}
    </div>
  );
}
