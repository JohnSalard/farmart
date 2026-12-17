/** `filter-chip` from DESIGN.md: an applied filter, removable with ✕. */
export default function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 py-1 pl-3 pr-1 text-[11px] text-zinc-800 ring-1 ring-amber-200">
      {label}
      <button
        type="button"
        aria-label={`Remove filter ${label}`}
        onClick={onRemove}
        className="flex h-4 w-4 items-center justify-center rounded-full text-[11px] text-zinc-500 hover:bg-amber-200 hover:text-zinc-900"
      >
        ✕
      </button>
    </span>
  );
}
