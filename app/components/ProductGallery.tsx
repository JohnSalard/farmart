"use client";

import { useState } from "react";

const views = [
  { label: "Front", cls: "" },
  { label: "Angle", cls: "-rotate-12" },
  { label: "Close-up", cls: "scale-125" },
  { label: "Side", cls: "rotate-12 -scale-x-100" },
];

/**
 * `product-gallery` from DESIGN.md: a large pastel art tile plus thumbnails.
 * Emoji stand in for photography, so "views" are rotations/zooms of the same art.
 */
export default function ProductGallery({ emoji, bg, name, badge }: { emoji: string; bg: string; name: string; badge?: React.ReactNode }) {
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col gap-3">
      <div className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-md ${bg}`}>
        {badge && <div className="absolute left-4 top-4">{badge}</div>}
        <span role="img" aria-label={name} className={`text-[10rem] leading-none drop-shadow-xl transition sm:text-[12rem] ${views[active].cls}`}>
          {emoji}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {views.map((v, i) => (
          <button
            key={v.label}
            type="button"
            aria-label={`${v.label} view`}
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`flex aspect-square items-center justify-center overflow-hidden rounded ${bg} text-4xl ring-2 transition ${
              i === active ? "ring-amber-400" : "ring-transparent hover:ring-zinc-200"
            }`}
          >
            <span aria-hidden className={v.cls}>
              {emoji}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
