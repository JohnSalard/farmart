import Link from "next/link";

/** `brand-card` / `brand-card-hover` from DESIGN.md: a 16:10 pastel art tile, an eyebrow brand and a title that turns amber-600 on hover. */
export default function BrandCard({
  brand,
  title,
  emoji,
  bg,
  href = "/products",
  className = "",
}: {
  brand: string;
  title: string;
  emoji: string;
  bg: string;
  href?: string;
  className?: string;
}) {
  return (
    <Link href={href} className={`group block ${className}`}>
      <div className={`flex aspect-[16/10] items-center justify-center overflow-hidden rounded-md ${bg} text-7xl`}>
        <span aria-hidden className="transition group-hover:scale-110">
          {emoji}
        </span>
      </div>
      <p className="mt-3 text-[11px] uppercase tracking-wider text-zinc-500">{brand}</p>
      <p className="text-sm font-semibold text-zinc-900 group-hover:text-amber-600">{title}</p>
    </Link>
  );
}
