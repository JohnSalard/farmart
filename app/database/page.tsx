import type { Metadata } from "next";
import Link from "next/link";
import { buildErd } from "../_lib/db/erd";
import Container from "../components/Container";
import PageHeader from "../components/PageHeader";
import SectionHeader from "../components/SectionHeader";
import ErDiagram from "./_components/ErDiagram";
import TableReference from "./_components/TableReference";

export const metadata: Metadata = {
  title: "Database Schema · Farmart Grocery",
  description: "Entity relationship diagram and table reference for the Farmart Grocery SQLite database",
};

/** Dev tool: the ER diagram and table reference, read from the real DDL (`_lib/db/erd.ts`, same source as DATABASE.md). */
export default function DatabasePage() {
  const { tables, groups, mermaid, version } = buildErd();
  return (
    <div className="flex-1 bg-white text-zinc-800">
      <PageHeader crumbs={[{ label: "Home", href: "/" }, { label: "Database schema" }]} title="Database Schema">
        {tables.length} tables in one SQLite database (<code className="font-mono text-xs">data/farmart.db</code>), schema version {version}. Money is
        integer cents and timestamps are ISO-8601 UTC text. Generated from the DDL; <code className="font-mono text-xs">npm run erd</code> also writes DATABASE.md.
        See also the <Link href="/docs" className="text-sky-700 underline-offset-4 hover:underline">API spec</Link>.
      </PageHeader>
      <Container as="main" className="flex flex-col gap-12 py-10">
        <section aria-labelledby="erd-title">
          <SectionHeader title="Entity relationship diagram" />
          <p id="erd-title" className="mb-3 text-xs text-zinc-600">
            PK primary key · FK foreign key · UK unique. Solid line: identifying (the FK is part of the child&apos;s key). Dashed line: non-identifying or matched by value.
          </p>
          <ErDiagram source={mermaid} />
          <details className="mt-3">
            <summary className="cursor-pointer text-xs font-semibold text-zinc-900">Mermaid source</summary>
            <pre className="mt-2 max-h-96 overflow-auto rounded-lg border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs">{mermaid}</pre>
          </details>
        </section>
        <section>
          <SectionHeader title="Tables" />
          <nav aria-label="Tables" className="mb-6 flex flex-wrap gap-2">
            {tables.map((t) => (
              <a key={t.name} href={`#t-${t.name}`} className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-xs text-zinc-600 hover:text-zinc-900">
                {t.name}
              </a>
            ))}
          </nav>
          {groups.map((g) => (
            <div key={g} className="mb-8">
              <h2 className="mb-3 text-base font-bold text-zinc-900">{g}</h2>
              <div className="grid gap-4 lg:grid-cols-2">
                {tables.filter((t) => t.group === g).map((t) => (
                  <TableReference key={t.name} table={t} />
                ))}
              </div>
            </div>
          ))}
        </section>
      </Container>
    </div>
  );
}
