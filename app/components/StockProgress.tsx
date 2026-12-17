/**
 * `stock-progress` from DESIGN.md: how much stock is left. The fill is `secondary` zinc, and turns
 * `sale` red (`stock-progress-fill-low`) when a quarter or less remains. Amber stays reserved for actions.
 */
export default function StockProgress({ sold, stock }: { sold: number; stock: number }) {
  const left = Math.max(0, stock - sold);
  const pct = stock > 0 ? Math.round((left / stock) * 100) : 0;
  const low = pct <= 25;
  return (
    <div>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200"
        role="progressbar"
        aria-valuenow={left}
        aria-valuemin={0}
        aria-valuemax={stock}
        aria-label="Stock left"
      >
        <div className={`h-full rounded-full ${low ? "bg-red-600" : "bg-zinc-600"}`} style={{ width: `${pct}%` }} />
      </div>
      <p className={`mt-1 text-[11px] ${low ? "font-semibold text-red-600" : "text-zinc-500"}`}>
        {left === 0 ? "Sold out" : low ? `Only ${left} left` : `${left} left in stock`}
      </p>
    </div>
  );
}
