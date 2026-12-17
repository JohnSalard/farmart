import type { CartDto } from "../_lib/api/types";

const money = (n: number) => `$${n.toFixed(2)}`;

/**
 * `delivery-progress` from DESIGN.md: how far the cart is from free delivery, from the cart's own `delivery`
 * figures. The fill is `secondary` zinc (amber stays reserved for actions).
 */
export default function DeliveryProgress({ delivery }: { delivery: CartDto["delivery"] }) {
  const { freeThreshold, remainingForFree } = delivery;
  const reached = remainingForFree <= 0;
  const spent = Math.max(0, freeThreshold - remainingForFree);
  // Rounded down, so the bar is never full while something is still missing.
  const pct = reached ? 100 : Math.floor((spent / freeThreshold) * 100);
  return (
    <div>
      <p className="text-[11px] text-zinc-600" aria-live="polite">
        {reached ? (
          <b className="text-zinc-900">✓ You&apos;ve got free delivery</b>
        ) : (
          <>
            Add <b className="text-zinc-900">{money(remainingForFree)}</b> more for free delivery (orders from {money(freeThreshold)}).
          </>
        )}
      </p>
      <div
        className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progress to free delivery"
      >
        <div className="h-full rounded-full bg-zinc-600" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
