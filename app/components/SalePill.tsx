/** `sale-pill` from DESIGN.md */
export default function SalePill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`rounded-sm bg-red-600 px-1.5 py-0.5 text-[11px] font-semibold text-white ${className}`}>
      {children}
    </span>
  );
}
