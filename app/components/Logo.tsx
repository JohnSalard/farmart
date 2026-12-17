import Link from "next/link";

/** The Farmart wordmark: amber logo mark, `logo` type and an `eyebrow` tagline. */
export default function Logo({ tagline = "GROCERY", href = "/" }: { tagline?: string; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400 text-lg">🛍</span>
      <span className="leading-none">
        <span className="block text-xl font-extrabold text-zinc-900">Farmart</span>
        <span className="text-[11px] tracking-[0.2em] text-zinc-500">{tagline}</span>
      </span>
    </Link>
  );
}
