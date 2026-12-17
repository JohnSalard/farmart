/* Layout primitives for the /design style guide. */

/** A top-level style-guide section with an anchor, a `heading-section` title and an optional lead. */
export function DocSection({ id, title, lead, children }: { id: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-zinc-100 py-12 first:border-t-0 first:pt-0">
      <h2 className="text-xl font-bold text-zinc-900">{title}</h2>
      {lead && <p className="mt-1 max-w-2xl text-sm text-zinc-500">{lead}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** One component specimen on a `surface-tile` stage, labelled with its DESIGN.md key(s). */
export function Spec({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-28 items-center justify-center rounded-md bg-zinc-50 p-6">{children}</div>
      <code className="text-[11px] font-semibold text-zinc-800">{name}</code>
    </div>
  );
}

/** An `eyebrow` label above a group of specimens or tokens. */
export function DocLabel({ children, className = "mb-4" }: { children: React.ReactNode; className?: string }) {
  return <h3 className={`${className} text-[11px] uppercase tracking-wider text-zinc-500`}>{children}</h3>;
}

/** Inline code chip for a class name or token. */
export function Token({ children }: { children: React.ReactNode }) {
  return <code className="rounded-sm bg-zinc-100 px-1 py-0.5 font-mono text-[11px] text-zinc-800">{children}</code>;
}
