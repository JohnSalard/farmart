import Logo from "../../components/Logo";
import { sections } from "../tokens";

/** Sticky style-guide header: logo, section anchors and the DESIGN.md version. */
export default function DesignHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-6 py-4">
        <Logo tagline="DESIGN SYSTEM" />
        <nav className="hidden flex-1 items-center gap-5 text-xs font-medium lg:flex">
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="hover:text-amber-600">
              {label}
            </a>
          ))}
        </nav>
        <span className="ml-auto rounded-sm bg-zinc-100 px-2 py-1 font-mono text-[11px] text-zinc-600 lg:ml-0">
          DESIGN.md · v alpha
        </span>
      </div>
    </header>
  );
}
