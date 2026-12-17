import Link from "next/link";

/** `breadcrumb` from DESIGN.md: muted links, ink current page, `›` separators. */
export default function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden className="text-zinc-300">›</span>}
            {item.href ? (
              <Link href={item.href} className="hover:text-amber-600">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold text-zinc-900">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
