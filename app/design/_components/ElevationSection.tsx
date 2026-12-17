import { elevations } from "../tokens";
import { DocSection } from "./Doc";

export default function ElevationSection() {
  return (
    <DocSection id="elevation" title="Elevation" lead="One shadow tier. Lift is the emphasis; never stack shadows or add a new tier.">
      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {elevations.map((e) => (
          <div key={e.name} className="rounded-md bg-zinc-100/70 p-6">
            <div className={`flex h-24 items-center justify-center rounded-md bg-white ${e.cls}`}>
              {e.art ? <span className="text-5xl drop-shadow-xl">🧃</span> : <span className="text-xs text-zinc-500">{e.name}</span>}
            </div>
            <p className="mt-3 text-xs font-semibold text-zinc-900">{e.name}</p>
            <p className="text-[11px] text-zinc-500">{e.note}</p>
          </div>
        ))}
      </div>
    </DocSection>
  );
}
