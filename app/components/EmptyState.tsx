/** `empty-state` from DESIGN.md: a big emoji on a `surface-tile`, a short title, a hint and one action. */
export default function EmptyState({
  emoji = "🧺",
  title,
  children,
  action,
}: {
  emoji?: string;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-md bg-zinc-50 px-6 py-16 text-center">
      <span aria-hidden className="text-6xl drop-shadow-xl">
        {emoji}
      </span>
      <p className="mt-4 text-xl font-bold text-zinc-900">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-zinc-500">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
