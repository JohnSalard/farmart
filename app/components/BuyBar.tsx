"use client";

import { PrimaryButton } from "./Button";

/**
 * `buy-bar` from DESIGN.md: the product detail purchase row pinned to the bottom of the screen below `sm`,
 * so "Add To Cart" stays in the thumb zone. `fixed={false}` renders it in place (the /design specimen).
 */
export default function BuyBar({
  summary,
  total,
  onAdd,
  fixed = true,
}: {
  summary: string;
  total: string;
  onAdd?: () => void;
  fixed?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 border-t border-zinc-100 bg-white px-4 py-3 shadow-[0_-6px_30px_rgba(0,0,0,0.08)] ${
        fixed ? "fixed inset-x-0 bottom-0 z-30 sm:hidden" : ""
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] text-zinc-500">{summary}</p>
        <p className="text-sm font-bold text-zinc-900">{total}</p>
      </div>
      <PrimaryButton className="h-11 px-6 py-0" onClick={onAdd}>
        Add To Cart
      </PrimaryButton>
    </div>
  );
}
