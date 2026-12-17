"use client";

/**
 * `tile-picker` from DESIGN.md: a radio group of square tiles (emoji or pastel swatch).
 * Selected tile gets the same 2px amber ring as `product-gallery-thumb-active`.
 */
export default function TilePicker({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string; content?: React.ReactNode; className?: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div role="radiogroup" aria-labelledby={id} className="flex flex-wrap gap-2">
      <span id={id} className="sr-only">
        {label}
      </span>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          aria-label={o.label}
          title={o.label}
          onClick={() => onChange(o.value)}
          className={`flex h-10 w-10 items-center justify-center rounded text-xl ring-2 transition ${o.className ?? "bg-zinc-50"} ${
            o.value === value ? "ring-amber-400" : "ring-transparent hover:ring-zinc-200"
          }`}
        >
          {o.content}
        </button>
      ))}
    </div>
  );
}
