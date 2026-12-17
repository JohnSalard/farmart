import type { CartDto } from "../_lib/api/types";
import { PrimaryButton } from "./Button";
import DeliveryProgress from "./DeliveryProgress";

const money = (n: number) => `$${n.toFixed(2)}`;

/**
 * `CartSummary`: the order totals on a `surface-tile` (subtotal, delivery, total), the `delivery-progress`,
 * and a disabled checkout `button-primary`, since the store takes no orders yet.
 */
export default function CartSummary({ cart }: { cart: CartDto }) {
  const { delivery } = cart;
  return (
    <div className="rounded-md bg-zinc-50 p-5">
      <h2 tabIndex={-1} className="text-sm font-bold text-zinc-900">
        Order summary
      </h2>
      <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-2 text-xs">
        <dt className="text-zinc-600">
          Subtotal ({cart.itemCount} {cart.itemCount === 1 ? "item" : "items"})
        </dt>
        <dd className="text-right text-zinc-900">{money(cart.subtotal)}</dd>
        <dt className="text-zinc-600">Delivery</dt>
        <dd className="text-right text-zinc-900">{delivery.fee === 0 ? "Free" : money(delivery.fee)}</dd>
        <dt className="border-t border-zinc-200 pt-3 text-sm font-bold text-zinc-900">Total</dt>
        <dd className="border-t border-zinc-200 pt-3 text-right text-sm font-bold text-zinc-900">{money(cart.total)}</dd>
      </dl>
      <div className="mt-4">
        <DeliveryProgress delivery={delivery} />
      </div>
      <PrimaryButton block className="mt-5" disabled aria-describedby="checkout-note">
        Checkout
      </PrimaryButton>
      <p id="checkout-note" className="mt-2 text-center text-[11px] text-zinc-500">
        Checkout isn&apos;t available in this demo yet. Your cart is kept for this browser.
      </p>
    </div>
  );
}
