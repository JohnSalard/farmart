import { radii, spacing } from "../tokens";
import { DocLabel, DocSection, Token } from "./Doc";

export default function ShapeSection() {
  return (
    <DocSection id="shape" title="Radius & Spacing" lead="Small radii everywhere except circular controls. A 4px base scale; whitespace is spent between zones, not inside them.">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <DocLabel>Rounded</DocLabel>
          <div className="grid grid-cols-3 gap-4">
            {radii.map((r) => (
              <div key={r.token} className="text-center">
                <div className={`mx-auto h-16 w-16 border-2 border-amber-400 bg-amber-50 ${r.cls}`} />
                <p className="mt-2 text-xs font-semibold text-zinc-900">{r.token}</p>
                <p className="text-[11px] text-zinc-500">{r.px}</p>
                <p className="text-[11px] text-zinc-500">{r.use}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <DocLabel>Spacing</DocLabel>
          <div className="space-y-3">
            {spacing.map((s) => (
              <div key={s.token} className="flex items-center gap-4">
                <span className="w-24 text-xs font-semibold text-zinc-900">{s.token}</span>
                <span className="h-4 rounded-sm bg-amber-400" style={{ width: s.px * 3 }} />
                <span className="text-[11px] text-zinc-500">{s.px}px</span>
              </div>
            ))}
            <div className="flex items-center gap-4 pt-2">
              <span className="w-24 text-xs font-semibold text-zinc-900">container</span>
              <span className="text-[11px] text-zinc-500">
                1280px · <Token>mx-auto max-w-7xl px-6</Token>
              </span>
            </div>
          </div>
        </div>
      </div>
    </DocSection>
  );
}
