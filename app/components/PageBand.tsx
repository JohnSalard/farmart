/** `page-band` from DESIGN.md: the full-bleed `surface-band` strip that separates page zones. */
export default function PageBand({
  as: Tag = "div",
  className = "",
  children,
}: {
  as?: "div" | "section";
  className?: string;
  children: React.ReactNode;
}) {
  return <Tag className={`bg-zinc-100/70 ${className}`}>{children}</Tag>;
}
