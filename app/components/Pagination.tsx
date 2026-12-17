"use client";

/** `pagination` from DESIGN.md: circular page buttons; the current page is amber like `slider-arrow-active`. */
export default function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  const btn = "flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-xs";
  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1.5">
      <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)} className={`${btn} bg-zinc-100 text-zinc-600 hover:bg-zinc-200 disabled:opacity-40`}>
        ‹
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          aria-current={n === page ? "page" : undefined}
          onClick={() => onChange(n)}
          className={`${btn} ${n === page ? "bg-amber-400 font-semibold text-zinc-900" : "text-zinc-600 hover:bg-zinc-100"}`}
        >
          {n}
        </button>
      ))}
      <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => onChange(page + 1)} className={`${btn} bg-zinc-100 text-zinc-600 hover:bg-zinc-200 disabled:opacity-40`}>
        ›
      </button>
    </nav>
  );
}
