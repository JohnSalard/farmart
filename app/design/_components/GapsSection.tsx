import { knownGaps } from "../tokens";
import { DocSection } from "./Doc";

export default function GapsSection() {
  return (
    <DocSection id="gaps" title="Known Gaps" lead="What DESIGN.md does not cover yet.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {knownGaps.map(([title, body]) => (
          <div key={title} className="rounded-md border border-dashed border-zinc-200 p-5">
            <p className="text-sm font-semibold text-zinc-900">{title}</p>
            <p className="mt-1 text-xs text-zinc-500">{body}</p>
          </div>
        ))}
      </div>
    </DocSection>
  );
}
