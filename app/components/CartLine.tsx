"use client";

import Link from "next/link";
import type { CartLineDto } from "../_lib/api/types";
import QuantityStepper from "./QuantityStepper";

/**
 * `CartLine`: one cart row. A 64px pastel emoji tile, brand + name link, pack size and unit price, a
 * `quantity-stepper` (capped by the units left), the line total and a quiet "Remove" text button.
 * Below `sm` the stepper and total drop to a second row, so the name has the full width beside the tile and is
 * never cut off.
 * Presentational: `CartView` wires it to `PATCH` / `DELETE /api/v1/cart/items/{slug}`.
 */
export default function CartLine({
  line,
  busy = false,
  onQuantity,
  onRemove,
}: {
  line: CartLineDto;
  busy?: boolean;
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
}) {
  const p = line.product;
  const max = Math.max(1, Math.min(99, p.stock ? p.stock.left : 99));
  return (
    <li className={`flex flex-wrap items-center gap-4 py-4 sm:flex-nowrap ${busy ? "opacity-60" : ""}`} aria-busy={busy}>
      <Link href={`/products/${p.slug}`} tabIndex={-1} aria-hidden className={`flex h-16 w-16 shrink-0 items-center justify-center rounded ${p.tile} text-4xl`}>
        <span>{p.emoji}</span>
      </Link>
      {/* The basis is the row less the tile and gap (5rem), which pushes the controls onto the next row. */}
      <div className="min-w-0 grow basis-[calc(100%-5rem)] sm:basis-0">
        <p className="text-[11px] font-semibold text-zinc-900">{p.brand}</p>
        <Link href={`/products/${p.slug}`} className="block break-words text-xs text-sky-700 hover:underline sm:line-clamp-2">
          {p.name}
        </Link>
        <p className="mt-0.5 text-[11px] text-zinc-500">
          ${p.price.toFixed(2)} each{p.unit && ` · ${p.unit}`}
          {p.stock?.low && <span className="text-red-600"> · Only {p.stock.left} left</span>}
        </p>
      </div>
      <div className="ml-20 sm:ml-0">
        <QuantityStepper value={line.quantity} max={max} onChange={onQuantity} />
      </div>
      <div className="ml-auto flex flex-col items-end gap-1 sm:ml-0 sm:w-20">
        <p className="text-sm font-semibold text-zinc-900">${line.lineTotal.toFixed(2)}</p>
        <button type="button" onClick={onRemove} disabled={busy} className="text-[11px] text-zinc-500 underline hover:text-zinc-900">
          Remove<span className="sr-only"> {p.name}</span>
        </button>
      </div>
    </li>
  );
}
