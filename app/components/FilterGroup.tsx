/** `filter-group` from DESIGN.md: an eyebrow-style heading over a stack of controls, split by hairlines. */
export default function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-zinc-100 py-5 first:pt-0 last:border-b-0">
      <legend className="mb-3 text-xs font-bold uppercase text-zinc-900">{title}</legend>
      <div className="flex flex-col gap-2.5">{children}</div>
    </fieldset>
  );
}
