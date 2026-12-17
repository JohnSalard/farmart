"use client";

/** `quantity-stepper` from DESIGN.md: − value + in a `border` outline. */
export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = "sm",
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
}) {
  const md = size === "md";
  const btn = `text-zinc-500 hover:text-zinc-900 disabled:text-zinc-300 ${md ? "h-10 w-10 text-base" : "h-8 w-8"}`;
  return (
    <div className={`flex items-center rounded border border-zinc-200 bg-white ${md ? "text-sm" : "text-xs"}`}>
      <button type="button" className={btn} aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        −
      </button>
      <span className={`text-center tabular-nums ${md ? "w-8 font-semibold" : "w-6"}`} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
        +
      </button>
    </div>
  );
}
