"use client";

import { useState } from "react";
import { ApiClientError, apiFetch, emit, useApi, WISHLIST_EVENT } from "../_lib/api/client";
import type { ProductCollectionDto } from "../_lib/api/types";
import { secondaryButtonClass } from "./Button";

/**
 * `WishlistButton`: a `button-secondary` that saves a product to the session's wishlist
 * (`PUT /api/v1/wishlist/{slug}`) or removes it (`DELETE`). `aria-pressed` carries the state; the heart fills
 * when saved. It reads the current list on mount and stays in sync with the header badge through `farmart:wishlist`.
 */
export default function WishlistButton({ slug, name }: { slug: string; name: string }) {
  const { data, setData } = useApi<ProductCollectionDto>("/wishlist", WISHLIST_EVENT);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const saved = data?.items.some((p) => p.slug === slug) ?? false;

  const toggle = async () => {
    setPending(true);
    setError(null);
    try {
      const list = await apiFetch<ProductCollectionDto>(`/wishlist/${encodeURIComponent(slug)}`, { method: saved ? "DELETE" : "PUT" });
      setData(list);
      emit(WISHLIST_EVENT, list);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Couldn't update your wishlist.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? `Remove ${name} from your wishlist` : `Save ${name} to your wishlist`}
        disabled={pending || !data}
        onClick={toggle}
        className={`${secondaryButtonClass} h-10 gap-2 py-0 disabled:opacity-60`}
      >
        <span aria-hidden className={saved ? "text-zinc-900" : ""}>
          {saved ? "♥" : "♡"}
        </span>
        {saved ? "Saved" : "Save"}
      </button>
      {error && (
        <p role="alert" className="text-[11px] text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
