import type { ErdTable } from "../../_lib/db/erd";

const KEY_CLASS = {
  PK: "bg-amber-100 text-amber-900",
  FK: "bg-sky-100 text-sky-900",
  UK: "bg-zinc-100 text-zinc-600",
} as const;

function Key({ kind, children }: { kind: keyof typeof KEY_CLASS; children: React.ReactNode }) {
  return <span className={`mr-1 inline-block rounded px-1.5 text-[11px] font-semibold ${KEY_CLASS[kind]}`}>{children}</span>;
}

const Code = ({ children }: { children: React.ReactNode }) => <code className="font-mono text-xs">{children}</code>;

/** Renders `` `x` `` spans of a SCHEMA_DOCS sentence as <code>. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <Code key={i}>{part}</Code> : part))}
    </>
  );
}

/** One card per table: columns, types, keys, notes, table checks and indexes. */
export default function TableReference({ table: t }: { table: ErdTable }) {
  return (
    <article id={`t-${t.name}`} className="scroll-mt-4 rounded-lg border border-zinc-200 p-4">
      <h3 className="text-sm font-bold text-zinc-900">
        <Code>{t.name}</Code>
      </h3>
      <p className="mt-1 mb-3 text-xs text-zinc-600">
        <Rich text={t.about} />
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-zinc-200 text-left text-[11px] font-semibold text-zinc-500">
              <th scope="col" className="py-1 pr-2">Column</th>
              <th scope="col" className="py-1 pr-2">Type</th>
              <th scope="col" className="py-1 pr-2">Key</th>
              <th scope="col" className="py-1">Notes</th>
            </tr>
          </thead>
          <tbody>
            {t.columns.map((c) => (
              <tr key={c.name} className="border-b border-zinc-100 align-top">
                <th scope="row" className="py-1.5 pr-2 text-left font-normal whitespace-nowrap text-zinc-900">
                  <Code>{c.name}</Code>
                </th>
                <td className="py-1.5 pr-2 whitespace-nowrap text-zinc-600">
                  {c.type}
                  {!c.notNull && <span className="ml-1 text-[11px] text-zinc-500">null</span>}
                </td>
                <td className="py-1.5 pr-2">
                  {c.pk && <Key kind="PK">PK</Key>}
                  {c.fk && <Key kind="FK">FK → {c.fk.table}.{c.fk.to}</Key>}
                  {c.unique && <Key kind="UK">UK</Key>}
                </td>
                <td className="py-1.5 text-zinc-800">
                  {c.doc}
                  {c.checks.map((x) => (
                    <span key={x}> · <Code>CHECK {x}</Code></span>
                  ))}
                  {c.collate && <span> · <Code>COLLATE {c.collate}</Code></span>}
                  {c.default !== null && c.default !== undefined && (
                    <span className="text-zinc-500"> · default <Code>{String(c.default)}</Code></span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {t.tableChecks.map((x) => (
        <p key={x} className="mt-2 text-[11px] text-zinc-500">Table check: <Code>{x}</Code></p>
      ))}
      {t.indexes.length > 0 && (
        <p className="mt-2 text-[11px] text-zinc-500">
          Indexes: {t.indexes.map((ix, i) => (
            <span key={ix.name}>{i > 0 && ", "}<Code>{ix.name}</Code> ({ix.columns.join(", ")})</span>
          ))}
        </p>
      )}
    </article>
  );
}
