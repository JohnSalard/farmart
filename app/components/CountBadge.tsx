/** `count-badge` from DESIGN.md: a 16px amber circle pinned to the top-right of an icon. */
export default function CountBadge({ icon, count }: { icon: string; count: number }) {
  return (
    <span className="relative text-xl">
      {icon}
      <span className="absolute -right-2 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[11px] font-bold">
        {count}
      </span>
    </span>
  );
}
