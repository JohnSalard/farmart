"use client";

import Link from "next/link";
import { CART_EVENT, useApi, WISHLIST_EVENT } from "../_lib/api/client";
import type { CartDto, ProductCollectionDto } from "../_lib/api/types";
import CountBadge from "./CountBadge";

/**
 * The header's wishlist and cart `count-badge`s, read from `GET /api/v1/wishlist` and `GET /api/v1/cart` in the
 * browser (the header itself stays in each page's static shell). They update live on `farmart:cart` /
 * `farmart:wishlist` events, and read 0 / $0.00 until the first answer arrives or if the API can't be reached.
 */
export default function HeaderBadges() {
  const cart = useApi<CartDto>("/cart", CART_EVENT).data;
  const wishlist = useApi<ProductCollectionDto>("/wishlist", WISHLIST_EVENT).data;
  const items = cart?.itemCount ?? 0;
  const saved = wishlist?.count ?? 0;
  const subtotal = `$${(cart?.subtotal ?? 0).toFixed(2)}`;
  return (
    <>
      <Link href="/wishlist" aria-label={`Wishlist, ${saved} ${saved === 1 ? "item" : "items"}`}>
        <CountBadge icon="♡" count={saved} />
      </Link>
      <Link href="/cart" className="flex items-center gap-4" aria-label={`Cart, ${items} ${items === 1 ? "item" : "items"}, ${subtotal}`}>
        <CountBadge icon="🛒" count={items} />
        <span className="hidden leading-tight sm:block" aria-hidden>
          <span className="block text-[11px] text-zinc-500">Your Cart</span>
          <span className="text-sm font-bold">{subtotal}</span>
        </span>
      </Link>
    </>
  );
}
