import { colorGroups, productTiles } from "../tokens";
import { DocLabel, DocSection } from "./Doc";

export default function ColorsSection() {
  return (
    <DocSection
      id="colors"
      title="Colors"
      lead="Everything neutral is zinc. Amber is the single action color; red means money or time pressure. Hex values approximate Tailwind v4 OKLCH, so the Tailwind class is the source of truth."
    >
      <div className="space-y-10">
        {colorGroups.map((g) => (
          <div key={g.title}>
            <DocLabel>{g.title}</DocLabel>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {g.swatches.map((s) => (
                <div key={s.token} className="overflow-hidden rounded-md ring-1 ring-zinc-200">
                  <div className={`flex h-20 items-end p-3 ${s.cls}`}>
                    <span className={`text-[11px] font-semibold ${s.dark ? "text-white" : "text-zinc-900"}`}>{s.hex}</span>
                  </div>
                  <div className="bg-white p-3">
                    <p className="text-xs font-semibold text-zinc-900">{s.token}</p>
                    <p className="font-mono text-[11px] text-zinc-500">{s.tw}</p>
                    <p className="mt-1 text-[11px] leading-snug text-zinc-500">{s.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div>
          <DocLabel>Product tiles (decorative only)</DocLabel>
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
            {productTiles.map(([name, cls, emoji]) => (
              <div key={name}>
                <div className={`flex aspect-square items-center justify-center rounded ${cls} text-3xl`}>
                  <span aria-hidden>{emoji}</span>
                </div>
                <p className="mt-1 text-center font-mono text-[11px] text-zinc-500">{name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DocSection>
  );
}
