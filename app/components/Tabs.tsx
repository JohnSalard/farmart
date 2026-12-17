"use client";

import { useId, useState } from "react";

/** `tab` / `tab-active` from DESIGN.md: content tabs with an amber underline on the active tab. */
export default function Tabs({ items }: { items: { label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const id = useId();

  return (
    <div>
      <div role="tablist" className="flex gap-8 overflow-x-auto border-b border-zinc-200">
        {items.map((t, i) => (
          <button
            key={t.label}
            role="tab"
            type="button"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel-${i}`}
            onClick={() => setActive(i)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 text-sm ${
              i === active
                ? "border-amber-400 font-semibold text-zinc-900"
                : "border-transparent text-zinc-500 hover:text-zinc-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {items.map((t, i) => (
        <div
          key={t.label}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          hidden={i !== active}
          className="pt-6"
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}
