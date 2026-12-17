import Link from "next/link";
import { linkKinds, links, screens, selfLinks } from "../flow";

const titleOf = (id: string) => screens.find((s) => s.id === id)?.title ?? id;

/** Headline numbers for the map. */
export function FlowStats() {
  const pages = screens.filter((s) => s.kind !== "shared");
  const routes = pages.filter((s) => s.route.startsWith("/")).length;
  const urls = pages.reduce((n, s) => n + (s.instances ?? (s.route.startsWith("/") ? 1 : 0)), 0);
  const stats = [
    { value: pages.length, label: "Screens (incl. 404)" },
    { value: routes, label: "Routes" },
    { value: urls, label: "Prerendered URLs" },
    { value: links.length + selfLinks.length, label: "Links between screens" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-md border border-zinc-200 p-4">
          <dt className="text-xs text-zinc-500">{s.label}</dt>
          <dd className="mt-1 text-2xl font-bold text-zinc-900">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Every screen with its route and source file. */
export function ScreenTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-zinc-200 text-zinc-500">
          <tr>
            <th className="py-2 pr-4 font-medium">Screen</th>
            <th className="py-2 pr-4 font-medium">Route</th>
            <th className="py-2 pr-4 font-medium">File</th>
            <th className="py-2 pr-4 font-medium">In / out</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200">
          {screens.map((s) => {
            const href = s.sample ?? (s.route.startsWith("/") ? s.route : undefined);
            return (
              <tr key={s.id}>
                <td className="py-2 pr-4 font-semibold text-zinc-900">{s.title}</td>
                <td className="py-2 pr-4 font-mono">
                  {href ? (
                    <Link href={href} className="text-sky-700 hover:text-amber-600">
                      {s.route}
                    </Link>
                  ) : (
                    s.route
                  )}
                </td>
                <td className="py-2 pr-4 font-mono text-zinc-500">{s.file}</td>
                <td className="py-2 pr-4">
                  {links.filter((l) => l.to === s.id).length} / {links.filter((l) => l.from === s.id).length}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Every link, grouped by kind, plus the in-page self-links the graph omits. */
export function LinkTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-zinc-200 text-zinc-500">
          <tr>
            <th className="py-2 pr-4 font-medium">Kind</th>
            <th className="py-2 pr-4 font-medium">From</th>
            <th className="py-2 pr-4 font-medium">To</th>
            <th className="py-2 pr-4 font-medium">Link</th>
            <th className="py-2 pr-4 font-medium">Rendered by</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200">
          {linkKinds.flatMap((k) =>
            links
              .filter((l) => l.kind === k.kind)
              .map((l) => (
                <tr key={l.id}>
                  <td className="py-2 pr-4 text-zinc-500">{k.label}</td>
                  <td className="py-2 pr-4 text-zinc-900">{titleOf(l.from)}</td>
                  <td className="py-2 pr-4 text-zinc-900">{titleOf(l.to)}</td>
                  <td className="py-2 pr-4">{l.label}</td>
                  <td className="py-2 pr-4 font-mono text-zinc-500">{l.via}</td>
                </tr>
              )),
          )}
          {selfLinks.map((l) => (
            <tr key={l.label}>
              <td className="py-2 pr-4 text-zinc-500">Same screen</td>
              <td className="py-2 pr-4 text-zinc-900">{titleOf(l.screen)}</td>
              <td className="py-2 pr-4 text-zinc-900">{titleOf(l.screen)}</td>
              <td className="py-2 pr-4">{l.label}</td>
              <td className="py-2 pr-4 font-mono text-zinc-500">{l.via}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
