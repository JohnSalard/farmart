/** The page container from DESIGN.md Layout: `mx-auto max-w-7xl px-6` (1280px max, 24px gutters). */
export default function Container({
  as: Tag = "div",
  className = "",
  children,
  "aria-label": ariaLabel,
}: {
  as?: "div" | "section" | "main";
  className?: string;
  children: React.ReactNode;
  /** Names a `section` landmark that has no visible heading. */
  "aria-label"?: string;
}) {
  return (
    <Tag aria-label={ariaLabel} className={`mx-auto max-w-7xl px-6 ${className}`}>
      {children}
    </Tag>
  );
}
