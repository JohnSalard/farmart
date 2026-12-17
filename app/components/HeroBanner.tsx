import Link from "next/link";
import { heroButtonClass } from "./Button";

type BannerProps = {
  title: string;
  /** Heading level; the first banner on a page is usually the `h1`. */
  as?: "h1" | "h2" | "h3";
  children?: React.ReactNode;
  cta?: string;
  href?: string;
  /** Oversized decorative emoji art (`drop-shadow-xl`). */
  art: React.ReactNode;
};

/**
 * `hero-banner` from DESIGN.md: slate gradient, `display` headline, muted `body-md` copy, `button-hero`.
 * From `sm` the emoji art bleeds off the right edge; below it, it sits whole in the bottom-right corner.
 */
export function HeroBanner({ title, as: H = "h2", children, cta = "Shop Now", href = "/products", art }: BannerProps) {
  return (
    <div className="relative flex min-h-64 items-center overflow-hidden rounded-lg bg-gradient-to-r from-slate-200 to-slate-100 p-10 pb-24 sm:pb-10">
      <div className="relative z-10 max-w-xs">
        <H className="text-3xl font-bold leading-tight text-zinc-800">{title}</H>
        {children && <p className="mt-3 text-sm text-zinc-600">{children}</p>}
        <Link href={href} className={`mt-6 ${heroButtonClass}`}>
          {cta}
        </Link>
      </div>
      <div
        aria-hidden
        className="absolute bottom-5 right-5 flex rotate-12 gap-2 text-[4.5rem] leading-none drop-shadow-xl sm:bottom-auto sm:-right-4 sm:top-1/2 sm:-translate-y-1/2 sm:text-[9rem]"
      >
        {art}
      </div>
    </div>
  );
}

/** `hero-banner-accent` from DESIGN.md: the same structure on a solid amber fill, 32px padding. */
export function HeroBannerAccent({ title, as: H = "h2", children, cta = "Shop Now", href = "/products", art }: BannerProps) {
  return (
    <div className="relative flex min-h-64 overflow-hidden rounded-lg bg-amber-400 p-8 pb-24 sm:pb-8">
      <div className="relative z-10">
        <H className="text-3xl font-bold leading-tight text-zinc-900">{title}</H>
        {children && <p className="mt-3 text-sm text-zinc-800">{children}</p>}
        <Link href={href} className={`mt-6 ${heroButtonClass}`}>
          {cta}
        </Link>
      </div>
      <span aria-hidden className="absolute bottom-3 right-3 -rotate-12 text-[4.5rem] leading-none drop-shadow-xl sm:-bottom-4 sm:-right-2 sm:text-[8rem]">
        {art}
      </span>
    </div>
  );
}
