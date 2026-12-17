/**
 * `deal-note` from DESIGN.md: a quiet zinc pill saying when deal prices change. It replaced a red
 * seconds countdown that reset every midnight, which manufactured urgency the store can't back.
 */
export default function DealNote({ children = "Deal prices refresh daily at midnight" }: { children?: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded bg-zinc-100 px-3 py-1 text-xs text-zinc-600">
      <span aria-hidden>🏷</span>
      {children}
    </span>
  );
}
