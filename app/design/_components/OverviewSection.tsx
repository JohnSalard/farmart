import { DocSection } from "./Doc";

export default function OverviewSection() {
  return (
    <DocSection id="overview" title="Overview">
      <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <div className="relative flex min-h-64 items-center overflow-hidden rounded-lg bg-gradient-to-r from-slate-200 to-slate-100 p-10">
          <div className="relative z-10 max-w-md">
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">Farmart Grocery</p>
            <h1 className="mt-2 text-3xl font-bold leading-tight text-zinc-800">
              A supermarket flyer, turned into a web page
            </h1>
            <p className="mt-3 text-sm text-zinc-500">
              Bright, busy and deal-driven. Dense product grids on a white canvas, one amber accent for every action,
              red reserved for money and urgency, and emoji on pastel tiles in place of photography.
            </p>
          </div>
          <span aria-hidden className="absolute -right-4 top-1/2 -translate-y-1/2 rotate-12 text-[9rem] leading-none drop-shadow-xl">
            🛒
          </span>
        </div>
        <div className="rounded-lg bg-amber-400 p-8">
          <p className="text-xs font-bold uppercase text-zinc-900">Key characteristics</p>
          <ul className="mt-4 space-y-2 text-sm text-zinc-800">
            <li>• White canvas + zinc-100/70 bands</li>
            <li>• One accent: amber #FFB900</li>
            <li>• Red #E7000B only for price & urgency</li>
            <li>• Product names in link blue</li>
            <li>• Pastel tiles + emoji art</li>
            <li>• Compact Geist type</li>
            <li>• Small radii, one lift shadow</li>
          </ul>
        </div>
      </div>
    </DocSection>
  );
}
