import Link from "next/link";

/** `category-tile` / `category-tile-active` from DESIGN.md: a square tile, white with the lift shadow on hover, keyboard focus, or when it is the current category. */
export default function CategoryTile({
  name,
  icon,
  href,
  active = false,
  className = "",
}: {
  name: string;
  icon: string;
  href: string;
  active?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-current={active || undefined}
      className={`flex aspect-square flex-col items-center justify-center gap-3 rounded-md p-3 text-center transition ${
        active
          ? "bg-white shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
          : "bg-zinc-50 hover:bg-white hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)] focus-visible:bg-white focus-visible:shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
      } ${className}`}
    >
      <span className="text-4xl" aria-hidden>
        {icon}
      </span>
      <span className="text-xs font-semibold leading-tight text-zinc-800">{name}</span>
    </Link>
  );
}
