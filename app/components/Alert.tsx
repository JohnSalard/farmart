/** `alert` from DESIGN.md: an inline message with a tinted surface and a colored left rule. */
const tones = {
  error: { box: "border-red-600 bg-red-50", title: "text-red-700", icon: "⚠" },
  success: { box: "border-emerald-500 bg-emerald-50", title: "text-emerald-700", icon: "✓" },
  info: { box: "border-amber-400 bg-amber-50", title: "text-zinc-900", icon: "ℹ" },
};

export default function Alert({
  tone = "info",
  title,
  children,
}: {
  tone?: keyof typeof tones;
  title: string;
  children?: React.ReactNode;
}) {
  const t = tones[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex gap-3 rounded-md border-l-4 p-4 ${t.box}`}>
      <span aria-hidden className={`text-sm ${t.title}`}>
        {t.icon}
      </span>
      <div className="flex-1">
        <p className={`text-xs font-semibold ${t.title}`}>{title}</p>
        {children && <div className="mt-1 text-xs text-zinc-600">{children}</div>}
      </div>
    </div>
  );
}
