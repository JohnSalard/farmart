import { DatabaseSync } from "node:sqlite";
import { DDL, SCHEMA_DOCS, SCHEMA_VERSION } from "./schema";

/**
 * Reads the real DDL back out of an in-memory SQLite database (PRAGMAs), so the database page (`/database`)
 * and `npm run erd` (DATABASE.md) can't drift from the tables the app creates. Descriptions come from SCHEMA_DOCS.
 * Imported by `scripts/export-erd.mjs` too, so keep it to syntax Node's type stripping accepts.
 */

/** Relationships the app relies on that are matched by value, not declared as foreign keys. */
export const LOGICAL_LINKS = [
  { parent: "products", child: "brand_offers", column: "product_brand", to: "brand", note: "brand filter, matched by value" },
];

export type Fk = { table: string; from: string; to: string; on_delete: string };
export type ErdColumn = {
  name: string; type: string; notNull: boolean; default: unknown; pk: boolean; fk: Fk | undefined;
  unique: boolean; collate: string | null; checks: string[]; doc: string;
};
export type ErdTable = {
  name: string; group: string; about: string; columns: ErdColumn[]; fks: Fk[]; tableChecks: string[];
  indexes: { name: string; columns: string[] }[];
};
export type Relationship = { parent: string; child: string; column: string; to: string; optional: boolean; identifying: boolean; onDelete: string };

export function keysOf(c: ErdColumn): string {
  const keys: string[] = [];
  if (c.pk) keys.push("PK");
  if (c.fk) keys.push("FK");
  if (c.unique) keys.push("UK");
  return keys.join(", ");
}

export function buildErd() {
  const db = new DatabaseSync(":memory:");
  db.exec(DDL);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const all = (sql: string): any[] => db.prepare(sql).all().map((r) => ({ ...r }));

  const declared: { name: string; sql: string }[] = all("SELECT name, sql FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'");
  const order = Object.keys(SCHEMA_DOCS);
  const problems: string[] = [];
  for (const t of declared) if (!SCHEMA_DOCS[t.name]) problems.push(`SCHEMA_DOCS has no entry for table \`${t.name}\``);
  for (const name of order) if (!declared.some((t) => t.name === name)) problems.push(`SCHEMA_DOCS documents \`${name}\`, which the DDL doesn't create`);

  /** The text of each `CHECK (…)` in a column definition or as a table constraint (balanced parentheses). */
  function checks(fragment: string): string[] {
    const out: string[] = [];
    let i = fragment.indexOf("CHECK");
    while (i !== -1) {
      const start = fragment.indexOf("(", i);
      let depth = 0;
      let j = start;
      for (; j < fragment.length; j++) {
        if (fragment[j] === "(") depth++;
        else if (fragment[j] === ")" && --depth === 0) break;
      }
      out.push(fragment.slice(start + 1, j).trim());
      i = fragment.indexOf("CHECK", j);
    }
    return out;
  }

  const tables = order
    .filter((name) => declared.some((t) => t.name === name))
    .map((name): ErdTable => {
      const sql = declared.find((t) => t.name === name)!.sql;
      const body = sql.slice(sql.indexOf("(") + 1, sql.lastIndexOf(")"));
      const lines = body.split("\n").map((l) => l.replace(/--.*$/, "").trim()).filter(Boolean);
      const fks = all(`PRAGMA foreign_key_list(${name})`);
      const indexes = all(`PRAGMA index_list(${name})`).map((ix) => ({
        ...ix,
        columns: all(`PRAGMA index_info(${JSON.stringify(ix.name)})`).map((c) => c.name),
      }));
      const uniqueCols = new Set(indexes.filter((ix) => ix.unique && ix.origin === "u" && ix.columns.length === 1).map((ix) => ix.columns[0]));
      const columns: ErdColumn[] = all(`PRAGMA table_info(${name})`).map((c) => {
        const line = lines.find((l) => l.split(/\s+/)[0] === c.name) ?? "";
        const fk = fks.find((f) => f.from === c.name);
        const doc = SCHEMA_DOCS[name].columns[c.name];
        if (!doc) problems.push(`SCHEMA_DOCS.${name} has no note for column \`${c.name}\``);
        return {
          name: c.name,
          type: c.type || "ANY",
          notNull: Boolean(c.notnull || c.pk),
          default: c.dflt_value,
          pk: c.pk > 0,
          fk,
          unique: uniqueCols.has(c.name),
          collate: /COLLATE\s+(\w+)/i.exec(line)?.[1] ?? null,
          checks: checks(line),
          doc: doc ?? "",
        };
      });
      for (const c of Object.keys(SCHEMA_DOCS[name].columns)) {
        if (!columns.some((col) => col.name === c)) problems.push(`SCHEMA_DOCS.${name} documents \`${c}\`, which isn't a column`);
      }
      const tableChecks = lines.filter((l) => l.startsWith("CHECK")).flatMap(checks);
      const ownIndexes = indexes.filter((ix) => ix.origin === "c");
      return { name, ...SCHEMA_DOCS[name], columns, fks, tableChecks, indexes: ownIndexes };
    });

  // ---------------------------------------------------------------------------------------------- mermaid
  const quote = (s: unknown) => `"${String(s).replace(/"/g, "'")}"`;

  const relationships: Relationship[] = tables.flatMap((t) =>
    t.fks.map((f) => {
      const col = t.columns.find((c) => c.name === f.from)!;
      return {
        parent: f.table,
        child: t.name,
        column: f.from,
        to: f.to,
        optional: !col.notNull,
        identifying: col.pk, // the FK is part of the child's key (junction / session rows)
        onDelete: f.on_delete,
      };
    }),
  );

  function mermaidSource() {
    const out: string[] = ["erDiagram"];
    for (const t of tables) {
      out.push(`  ${t.name} {`);
      for (const c of t.columns) {
        const note = `${c.notNull ? "" : "nullable · "}${c.doc}`;
        out.push(`    ${c.type} ${c.name}${keysOf(c) ? ` ${keysOf(c)}` : ""} ${quote(note)}`);
      }
      out.push("  }");
    }
    out.push("");
    for (const r of relationships) {
      const parentSide = r.optional ? "|o" : "||";
      const line = r.identifying ? "--" : "..";
      out.push(`  ${r.parent} ${parentSide}${line}o{ ${r.child} : ${quote(r.column)}`);
    }
    for (const l of LOGICAL_LINKS) out.push(`  ${l.parent} }o..o{ ${l.child} : ${quote(`${l.column} = ${l.to}`)}`);
    return `${out.join("\n")}\n`;
  }



  const groups = [...new Set(tables.map((t) => t.group))];
  return { tables, relationships, groups, problems, mermaid: mermaidSource(), version: SCHEMA_VERSION };
}
