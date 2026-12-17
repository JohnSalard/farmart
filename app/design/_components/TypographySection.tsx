import { typeScale } from "../tokens";
import { DocSection } from "./Doc";

export default function TypographySection() {
  return (
    <DocSection
      id="typography"
      title="Typography"
      lead="Geist throughout. Small by default: most UI is 12px, and hierarchy inside a card comes from weight and color rather than more sizes."
    >
      <div className="divide-y divide-zinc-100 rounded-md ring-1 ring-zinc-200">
        {typeScale.map((t) => (
          <div key={t.token} className="grid items-center gap-2 px-5 py-4 md:grid-cols-[180px_1fr_220px]">
            <div>
              <p className="text-xs font-semibold text-zinc-900">{t.token}</p>
              <p className="text-[11px] text-zinc-500">{t.spec}</p>
            </div>
            <p className={t.cls}>{t.sample}</p>
            <code className="font-mono text-[11px] text-zinc-500 md:text-right">{t.tw}</code>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
        <div className="rounded-md bg-zinc-50 p-5">
          <p className="font-sans text-3xl font-bold text-zinc-900">Aa</p>
          <p className="mt-2 text-xs font-semibold">Geist Sans</p>
          <p className="text-[11px] text-zinc-500">Primary · fallback Arial, Helvetica · substitute Inter</p>
        </div>
        <div className="rounded-md bg-zinc-50 p-5">
          <p className="font-mono text-3xl font-bold text-zinc-900 tabular-nums">00:59</p>
          <p className="mt-2 text-xs font-semibold">Geist Mono · tabular-nums</p>
          <p className="text-[11px] text-zinc-500">Loaded, unused in product UI · ticking numbers use tabular-nums</p>
        </div>
      </div>
    </DocSection>
  );
}
