import { breakpoints } from "../tokens";
import { DocSection } from "./Doc";

export default function ResponsiveSection() {
  return (
    <DocSection id="responsive" title="Responsive Behavior" lead="Tailwind default breakpoints, mobile first. Grids reduce columns; cards never scroll horizontally.">
      <div className="overflow-x-auto rounded-md ring-1 ring-zinc-200">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-5 py-3 font-normal">Name</th>
              <th className="px-5 py-3 font-normal">Width</th>
              <th className="px-5 py-3 font-normal">Key changes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {breakpoints.map(([name, width, changes]) => (
              <tr key={name}>
                <td className="px-5 py-3 font-semibold text-zinc-900">{name}</td>
                <td className="px-5 py-3 font-mono text-zinc-500">{width}</td>
                <td className="px-5 py-3 text-zinc-600">{changes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DocSection>
  );
}
