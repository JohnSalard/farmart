"use client";

import Link from "next/link";
import { useState } from "react";
import { ApiClientError, apiFetch, CART_EVENT, emit } from "../_lib/api/client";
import type { CartDto } from "../_lib/api/types";
import Alert from "./Alert";
import { PrimaryButton, primaryButtonClass, SecondaryButton } from "./Button";
import BuyBar from "./BuyBar";
import DeliveryProgress from "./DeliveryProgress";
import Dialog from "./Dialog";
import QuantityStepper from "./QuantityStepper";

type Outcome = { ok: true; cart: CartDto; added: number } | { ok: false; title: string; detail?: string };

/**
 * "Add To Cart": `POST /api/v1/cart/items`, then a `dialog` confirming what the cart now holds (or why it
 * couldn't, e.g. "Only 10 left"). The cart is kept per guest session, so the header badge and `/cart` update
 * through the `farmart:cart` event.
 *
 * - `quick`: one compact `button-primary` adding 1 item, on every `product-card`.
 * - `compact`: quantity + total + button, on `product-card-highlight`.
 * - `full`: product detail, plus a sticky `buy-bar` below `sm` so the action stays in the thumb zone.
 *
 * `confirm={false}` skips the success dialog, for a place where the cart is on screen. Failures still show one.
 */
export default function AddToCart({
  slug,
  name,
  emoji,
  bg,
  price,
  unit,
  variant = "compact",
  confirm = true,
  onAdded,
}: {
  slug: string;
  name: string;
  emoji: string;
  bg: string;
  price: number;
  unit?: string;
  variant?: "quick" | "compact" | "full";
  confirm?: boolean;
  /** Called after a successful add. */
  onAdded?: () => void;
}) {
  const [qty, setQty] = useState(1);
  const [pending, setPending] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const total = `$${(price * qty).toFixed(2)}`;

  const add = async () => {
    if (pending) return;
    setPending(true);
    try {
      const cart = await apiFetch<CartDto>("/cart/items", { method: "POST", body: { slug, quantity: qty } });
      emit(CART_EVENT, cart);
      if (confirm) setOutcome({ ok: true, cart, added: qty });
      onAdded?.();
    } catch (err) {
      const e = err instanceof ApiClientError ? err : new ApiClientError(0, {});
      setOutcome({ ok: false, title: e.title, detail: e.problem.detail });
    } finally {
      setPending(false);
    }
  };

  const close = () => setOutcome(null);
  const inCart = outcome?.ok ? outcome.cart.items.find((l) => l.product.slug === slug) : undefined;

  const dialog = (
    <Dialog
      open={outcome !== null}
      onClose={close}
      title={outcome?.ok ? "Added to your cart" : (outcome?.title ?? "")}
      description={
        outcome?.ok
          ? `Your cart now has ${outcome.cart.itemCount} ${outcome.cart.itemCount === 1 ? "item" : "items"}, $${outcome.cart.subtotal.toFixed(2)} in total.`
          : "Nothing was added to your cart."
      }
      footer={
        <>
          <SecondaryButton onClick={close}>Continue shopping</SecondaryButton>
          <Link href="/cart" className={primaryButtonClass}>
            View Cart
          </Link>
        </>
      }
    >
      {outcome?.ok ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 rounded-md bg-zinc-50 p-3">
            <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded ${bg} text-4xl`}>
              <span aria-hidden>{emoji}</span>
            </div>
            <div className="flex-1">
              <p className="line-clamp-2 text-xs text-sky-700">
                {outcome.added} × {name}
              </p>
              {unit && <p className="mt-0.5 text-[11px] text-zinc-500">{unit}</p>}
              {inCart && inCart.quantity !== outcome.added && <p className="mt-0.5 text-[11px] text-zinc-500">{inCart.quantity} in your cart</p>}
            </div>
            <p className="text-sm font-semibold text-zinc-900">${(price * outcome.added).toFixed(2)}</p>
          </div>
          <DeliveryProgress delivery={outcome.cart.delivery} />
        </div>
      ) : (
        outcome && (
          <Alert tone="error" title={outcome.title}>
            {outcome.detail}
          </Alert>
        )
      )}
    </Dialog>
  );

  const label = pending ? "Adding…" : "Add To Cart";

  if (variant === "quick") {
    return (
      <>
        <PrimaryButton block className="py-2" onClick={add} disabled={pending} aria-busy={pending}>
          {label}
          <span className="sr-only">: {name}</span>
        </PrimaryButton>
        {dialog}
      </>
    );
  }

  if (variant === "compact") {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <QuantityStepper value={qty} onChange={setQty} />
          <span className="text-[11px] text-zinc-500">
            Total: <b className="text-zinc-800">{total}</b>
          </span>
        </div>
        <PrimaryButton className="py-2" onClick={add} disabled={pending} aria-busy={pending}>
          {label}
          <span className="sr-only">: {name}</span>
        </PrimaryButton>
        {dialog}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper value={qty} onChange={setQty} size="md" />
        <PrimaryButton className="h-10 flex-1 py-0 sm:flex-none sm:px-10" onClick={add} disabled={pending} aria-busy={pending}>
          {label}
        </PrimaryButton>
      </div>
      <p className="text-xs text-zinc-500">
        Total: <b className="text-sm text-zinc-900">{total}</b>
      </p>

      {/* `buy-bar`: below sm the action follows the shopper down the page (`PageShell buyBar` reserves its space). */}
      <BuyBar summary={`${qty} × ${name}`} total={total} onAdd={add} />
      {dialog}
    </div>
  );
}
