type Perk = { icon: string; title: string; body: string };

/**
 * `perks-list` from DESIGN.md: store promises on a `surface-tile` panel, icon + bold title + muted caption.
 * `panel` stacks them (product detail aside); `strip` lays them out 2 → 4 across (home, under the hero).
 */
export default function PerksList({ perks, layout = "panel" }: { perks: Perk[]; layout?: "panel" | "strip" }) {
  const strip = layout === "strip";
  return (
    <div className={`rounded-md bg-zinc-50 ${strip ? "p-5" : "p-6"}`}>
      <ul className={strip ? "grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4" : "space-y-5"}>
        {perks.map((k) => (
          <li key={k.title} className="flex gap-3">
            <span aria-hidden className="text-xl">
              {k.icon}
            </span>
            <span>
              <span className="block text-xs font-semibold text-zinc-900">{k.title}</span>
              <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500">{k.body}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
