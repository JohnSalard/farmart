/**
 * The database document's model (`_lib/db/erd.ts`), behind `/database` and `npm run erd`: the real schema checked
 * against what SQLite reports, and the derivation rules and problem reports checked on a small made-up schema.
 */
import { DatabaseSync } from "node:sqlite";
import mermaid from "mermaid";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildErd, keysOf, LOGICAL_LINKS } from "../../app/_lib/db/erd";
import { DDL, SCHEMA_DOCS, SCHEMA_VERSION } from "../../app/_lib/db/schema";

type Erd = ReturnType<typeof buildErd>;

function tableOf(erd: Erd, name: string) {
  const table = erd.tables.find((t) => t.name === name);
  if (!table) throw new Error(`no table ${name}`);
  return table;
}

function columnOf(erd: Erd, table: string, name: string) {
  const column = tableOf(erd, table).columns.find((c) => c.name === name);
  if (!column) throw new Error(`no column ${table}.${name}`);
  return column;
}

/** The relationship lines of a Mermaid erDiagram, without their indentation. */
const links = (source: string) => source.split("\n").filter((l) => / : "/.test(l)).map((l) => l.trim());

/** The attribute lines of one Mermaid entity block, without their indentation. */
function attributes(source: string, table: string) {
  const block = new RegExp(`^  ${table} \\{\\n([\\s\\S]*?)\\n  \\}$`, "m").exec(source);
  if (!block) throw new Error(`no entity ${table}`);
  return block[1].split("\n").map((l) => l.trim());
}

describe("the app's schema", () => {
  const erd = buildErd();
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(DDL);
  const rows = <T>(sql: string) => sqlite.prepare(sql).all() as T[];
  const tableNames = rows<{ name: string }>("SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").map((t) => t.name);
  const ddlWithoutComments = DDL.replace(/--.*$/gm, "");

  it("covers every table and column the database has, with nothing to report", () => {
    expect(erd.problems).toEqual([]);
    expect(erd.version).toBe(SCHEMA_VERSION);
    expect(erd.tables.map((t) => t.name).sort()).toEqual([...tableNames].sort());
    for (const t of erd.tables) {
      const columns = rows<{ name: string }>(`PRAGMA table_info(${t.name})`).map((c) => c.name);
      expect(t.columns.map((c) => c.name), t.name).toEqual(columns);
    }
  });

  it("takes table order, groups and descriptions from SCHEMA_DOCS", () => {
    expect(erd.tables.map((t) => t.name)).toEqual(Object.keys(SCHEMA_DOCS));
    expect(erd.groups).toEqual([...new Set(Object.values(SCHEMA_DOCS).map((d) => d.group))]);
    for (const t of erd.tables) {
      expect({ group: t.group, about: t.about }, t.name).toEqual({ group: SCHEMA_DOCS[t.name].group, about: SCHEMA_DOCS[t.name].about });
      for (const c of t.columns) expect(c.doc, `${t.name}.${c.name}`).toBe(SCHEMA_DOCS[t.name].columns[c.name]);
    }
  });

  it("has one relationship per declared foreign key, optional and identifying as the child column says", () => {
    const declared = tableNames.flatMap((child) =>
      rows<{ table: string; from: string; to: string; on_delete: string }>(`PRAGMA foreign_key_list(${child})`).map((f) => {
        const column = rows<{ name: string; notnull: number; pk: number }>(`PRAGMA table_info(${child})`).find((c) => c.name === f.from)!;
        const identifying = column.pk > 0;
        return { parent: f.table, child, column: f.from, to: f.to, onDelete: f.on_delete, identifying, optional: !column.notnull && !identifying };
      }),
    );
    const key = (r: { child: string; column: string }) => `${r.child}.${r.column}`;
    const byKey = <T extends { child: string; column: string }>(list: T[]) => [...list].sort((a, b) => key(a).localeCompare(key(b)));

    expect(byKey(erd.relationships)).toEqual(byKey(declared));
    const fkColumns = erd.tables.flatMap((t) => t.columns.filter((c) => c.fk).map((c) => `${t.name}.${c.name}`));
    expect(fkColumns.sort()).toEqual(declared.map(key).sort());
  });

  it("marks the primary key columns, and the unique names and slugs that product URLs depend on", () => {
    for (const t of erd.tables) {
      const pk = rows<{ name: string; pk: number }>(`PRAGMA table_info(${t.name})`).filter((c) => c.pk > 0).map((c) => c.name);
      expect(t.columns.filter((c) => c.pk).map((c) => c.name), t.name).toEqual(pk);
    }
    expect(keysOf(columnOf(erd, "products", "slug"))).toBe("UK");
    expect(keysOf(columnOf(erd, "products", "name"))).toBe("UK");
  });

  it("keeps every CHECK and COLLATE in the DDL, each CHECK whole", () => {
    const checks = erd.tables.flatMap((t) => [...t.tableChecks, ...t.columns.flatMap((c) => c.checks)]);
    // Case-insensitive and whitespace-tolerant, as SQL is: a CHECK that erd.ts fails to read must fail here.
    const source = ddlWithoutComments.replace(/\bCHECK\s*\(/gi, "CHECK (");
    expect(checks).toHaveLength(source.match(/CHECK \(/g)!.length);
    for (const check of checks) expect(source).toContain(`CHECK (${check})`);

    const collations = erd.tables.flatMap((t) => t.columns.flatMap((c) => c.collate ?? []));
    expect(collations).toHaveLength(ddlWithoutComments.match(/\bCOLLATE\b/gi)?.length ?? 0);
  });

  it("lists every CREATE INDEX under its table", () => {
    const created = rows<{ name: string; tbl_name: string }>("SELECT name, tbl_name FROM sqlite_schema WHERE type = 'index' AND sql IS NOT NULL");
    const listed = erd.tables.flatMap((t) => t.indexes.map((ix) => `${t.name}.${ix.name}`));
    expect(listed.sort()).toEqual(created.map((ix) => `${ix.tbl_name}.${ix.name}`).sort());
    for (const t of erd.tables) {
      for (const ix of t.indexes) {
        expect(ix.columns, ix.name).toEqual(rows<{ name: string }>(`PRAGMA index_info(${ix.name})`).map((c) => c.name));
      }
    }
  });

  it("declares logical links only between real columns that have no foreign key", () => {
    for (const l of LOGICAL_LINKS) {
      expect(columnOf(erd, l.parent, l.to)).toBeDefined();
      expect(columnOf(erd, l.child, l.column).fk, `${l.child}.${l.column}`).toBeUndefined();
    }
  });

  it("produces a diagram Mermaid can parse", async () => {
    await expect(mermaid.parse(erd.mermaid)).resolves.toMatchObject({ diagramType: "er" });
  });

  it("draws an entity per table with every column's type, name and note", () => {
    for (const t of erd.tables) {
      const lines = attributes(erd.mermaid, t.name);
      expect(lines, t.name).toHaveLength(t.columns.length);
      t.columns.forEach((c, i) => {
        expect(lines[i].startsWith(`${c.type} ${c.name} `), lines[i]).toBe(true);
        expect(lines[i], `${t.name}.${c.name}`).toContain(c.doc.replace(/"/g, "'"));
      });
    }
  });

  it("draws every foreign key and logical link, solid only when identifying", () => {
    expect(links(erd.mermaid)).toHaveLength(erd.relationships.length + LOGICAL_LINKS.length);
    expect(links(erd.mermaid)).toEqual(
      expect.arrayContaining([
        'sessions ||--o{ cart_items : "session_id"',
        'products ||..o{ reviews : "product_id"',
        'categories |o..o{ brand_offers : "category"',
        'products }o..o{ brand_offers : "product_brand = brand"',
      ]),
    );
  });
});

/** Covers what the app's schema doesn't: composite and combined keys, nested CHECKs, untyped columns, SET NULL. */
const FIXTURE_DDL = `
CREATE TABLE parent (
  id    INTEGER PRIMARY KEY,
  code  TEXT NOT NULL UNIQUE COLLATE NOCASE,
  a     TEXT,
  b     TEXT,
  extra,
  qty   INTEGER NOT NULL DEFAULT 1 CHECK (qty < 5 OR (qty > 10 AND qty < 20)) CHECK (qty <> 13), -- CHECK (only a comment)
  -- CHECK (nor this)
  UNIQUE (a, b),
  CHECK ((a IS NULL) = (b IS NULL))
);
CREATE INDEX parent_b_a ON parent(b, a);

CREATE TABLE child (
  parent_id INTEGER NOT NULL REFERENCES parent(id) ON DELETE CASCADE,
  seq       INTEGER NOT NULL,
  code      TEXT NOT NULL REFERENCES parent(code),
  twin_id   INTEGER UNIQUE REFERENCES parent(id) ON DELETE SET NULL,
  PRIMARY KEY (parent_id, seq)
);
`;

const fixtureDocs = (): typeof SCHEMA_DOCS => ({
  parent: { group: "G", about: "Parents", columns: { id: "Id", code: 'The "code"', a: "A", b: "B", extra: "Anything", qty: "Quantity" } },
  child: { group: "G", about: "Children", columns: { parent_id: "Parent", seq: "Order", code: "Parent code", twin_id: "Twin" } },
});

/** `buildErd()` reads the schema module directly, so a different schema means importing it afresh with that module mocked. */
async function erdFor(docs: typeof SCHEMA_DOCS) {
  vi.resetModules();
  vi.doMock("../../app/_lib/db/schema", () => ({ DDL: FIXTURE_DDL, SCHEMA_DOCS: docs, SCHEMA_VERSION: 7 }));
  return (await import("../../app/_lib/db/erd")).buildErd();
}

describe("derivation rules", () => {
  afterEach(() => {
    vi.doUnmock("../../app/_lib/db/schema");
    vi.resetModules();
  });

  it("derives PK, FK and UK, leaving the members of a composite UNIQUE unmarked", async () => {
    const erd = await erdFor(fixtureDocs());
    const keys = (name: string) => Object.fromEntries(tableOf(erd, name).columns.map((c) => [c.name, keysOf(c)]));
    expect(keys("parent")).toEqual({ id: "PK", code: "UK", a: "", b: "", extra: "", qty: "" });
    expect(keys("child")).toEqual({ parent_id: "PK, FK", seq: "PK", code: "FK", twin_id: "FK, UK" });
  });

  it("reads nullability, type, default, collation and nested CHECKs, ignoring comments", async () => {
    const erd = await erdFor(fixtureDocs());
    expect(columnOf(erd, "parent", "id").notNull).toBe(true); // a primary key, though not declared NOT NULL
    expect(columnOf(erd, "parent", "a")).toMatchObject({ notNull: false, default: null, collate: null, checks: [] });
    expect(columnOf(erd, "parent", "code").collate).toBe("NOCASE");
    expect(columnOf(erd, "parent", "extra").type).toBe("ANY");
    expect(columnOf(erd, "parent", "qty")).toMatchObject({ default: "1", checks: ["qty < 5 OR (qty > 10 AND qty < 20)", "qty <> 13"] });
    expect(tableOf(erd, "parent").tableChecks).toEqual(["(a IS NULL) = (b IS NULL)"]);
  });

  it("lists created indexes in column order, not the ones SQLite makes for constraints", async () => {
    const erd = await erdFor(fixtureDocs());
    expect(tableOf(erd, "parent").indexes).toEqual([expect.objectContaining({ name: "parent_b_a", columns: ["b", "a"] })]);
    expect(tableOf(erd, "child").indexes).toEqual([]);
  });

  it("derives each relationship's join, delete rule and line style", async () => {
    const erd = await erdFor(fixtureDocs());
    const from = { parent: "parent", child: "child" };
    expect(erd.relationships).toEqual(
      expect.arrayContaining([
        { ...from, column: "parent_id", to: "id", optional: false, identifying: true, onDelete: "CASCADE" },
        { ...from, column: "code", to: "code", optional: false, identifying: false, onDelete: "NO ACTION" },
        { ...from, column: "twin_id", to: "id", optional: true, identifying: false, onDelete: "SET NULL" },
      ]),
    );
    expect(erd.relationships).toHaveLength(3);
    expect(links(erd.mermaid)).toEqual(
      expect.arrayContaining(['parent ||--o{ child : "parent_id"', 'parent ||..o{ child : "code"', 'parent |o..o{ child : "twin_id"']),
    );
  });

  it("writes keys and nullability into the diagram, and swaps double quotes so it still parses", async () => {
    const erd = await erdFor(fixtureDocs());
    expect(attributes(erd.mermaid, "parent")).toEqual(
      expect.arrayContaining([`TEXT code UK "The 'code'"`, 'TEXT a "nullable · A"', 'ANY extra "nullable · Anything"']),
    );
    expect(attributes(erd.mermaid, "child")).toContain('INTEGER parent_id PK, FK "Parent"');
    await expect(mermaid.parse(erd.mermaid)).resolves.toMatchObject({ diagramType: "er" });
  });

  it("reports nothing when the docs match the DDL", async () => {
    expect((await erdFor(fixtureDocs())).problems).toEqual([]);
  });

  it("reports a table with no docs and leaves it and its relationships out", async () => {
    const { parent } = fixtureDocs();
    const erd = await erdFor({ parent });
    expect(erd.problems).toEqual([expect.stringContaining("no entry for table `child`")]);
    expect(erd.tables.map((t) => t.name)).toEqual(["parent"]);
    expect(erd.relationships).toEqual([]);
  });

  it("reports docs for a table the DDL doesn't create", async () => {
    const erd = await erdFor({ ...fixtureDocs(), ghost: { group: "G", about: "Gone", columns: {} } });
    expect(erd.problems).toEqual([expect.stringContaining("documents `ghost`")]);
    expect(erd.tables.map((t) => t.name)).toEqual(["parent", "child"]);
  });

  it("reports a column with no note, and still lists it", async () => {
    const docs = fixtureDocs();
    delete docs.parent.columns.a;
    const erd = await erdFor(docs);
    expect(erd.problems).toEqual([expect.stringContaining("no note for column `a`")]);
    expect(columnOf(erd, "parent", "a").doc).toBe("");
  });

  it("reports a note for a column that doesn't exist", async () => {
    const docs = fixtureDocs();
    docs.child.columns.removed = "Old column";
    const erd = await erdFor(docs);
    expect(erd.problems).toEqual([expect.stringContaining("documents `removed`")]);
  });
});
