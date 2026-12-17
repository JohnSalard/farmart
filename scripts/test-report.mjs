// Runs the Vitest suite with coverage and writes a self-contained HTML test report.
//   npm run test:report   → reports/index.html (open it straight from disk; no server needed)
//                           reports/coverage/index.html (line-by-line coverage, linked from the report)
//                           reports/test-results.json (raw Vitest JSON)
// Exits with Vitest's exit code, so a failing suite still writes the report but fails the command.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "reports");
const resultsFile = path.join(outDir, "test-results.json");
const coverageDir = path.join(outDir, "coverage");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const run = spawnSync(
  path.join(root, "node_modules", ".bin", "vitest"),
  [
    "run",
    "--reporter=default",
    "--reporter=json",
    `--outputFile.json=${resultsFile}`,
    "--coverage",
    "--coverage.reportOnFailure", // keep coverage in the report even when a test fails
    "--coverage.reporter=text-summary",
    "--coverage.reporter=json-summary",
    "--coverage.reporter=html",
    `--coverage.reportsDirectory=${coverageDir}`,
  ],
  { cwd: root, stdio: "inherit", env: { ...process.env, FORCE_COLOR: "1" } },
);

if (!existsSync(resultsFile)) {
  console.error("Vitest wrote no results; no report generated.");
  process.exit(run.status ?? 1);
}

const results = JSON.parse(readFileSync(resultsFile, "utf8"));
const summaryFile = path.join(coverageDir, "coverage-summary.json");
const coverage = existsSync(summaryFile) ? JSON.parse(readFileSync(summaryFile, "utf8")) : null;

// ------------------------------------------------------------------------------------------------ helpers
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const stripAnsi = (s) => String(s).replace(/\u001b\[[0-9;]*m/g, "");
const rel = (p) => path.relative(root, p).split(path.sep).join("/");
const ms = (n) => (n >= 1000 ? `${(n / 1000).toFixed(2)} s` : `${n < 10 ? n.toFixed(1) : Math.round(n)} ms`);
const git = (...args) => {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
};
const pkgVersion = (name) => {
  try {
    return JSON.parse(readFileSync(path.join(root, "node_modules", name, "package.json"), "utf8")).version;
  } catch {
    return "?";
  }
};

/** The first JSDoc block of a test file, shown as the file's description. */
function fileDoc(file) {
  const m = /\/\*\*([\s\S]*?)\*\//.exec(readFileSync(file, "utf8"));
  return m ? m[1].replace(/^\s*\* ?/gm, "").replace(/\s+/g, " ").trim() : "";
}

const STATUS = {
  passed: { label: "Passed", icon: "✓" },
  failed: { label: "Failed", icon: "✕" },
  skipped: { label: "Skipped", icon: "○" },
  pending: { label: "Skipped", icon: "○" },
  todo: { label: "To do", icon: "○" },
};
const status = (s) => STATUS[s] ?? { label: s, icon: "?" };

// ------------------------------------------------------------------------------------------------ model
const files = results.testResults
  .map((f) => {
    const tests = f.assertionResults.map((t) => ({ ...t, group: t.ancestorTitles.join(" › ") || "(top level)" }));
    return {
      path: rel(f.name),
      kind: rel(f.name).split("/")[1] ?? "",
      doc: fileDoc(f.name),
      status: f.status,
      message: f.message,
      duration: f.endTime - f.startTime,
      tests,
      failed: tests.filter((t) => t.status === "failed").length,
      passed: tests.filter((t) => t.status === "passed").length,
    };
  })
  .sort((a, b) => a.path.localeCompare(b.path));

const totals = {
  tests: results.numTotalTests,
  passed: results.numPassedTests,
  failed: results.numFailedTests,
  skipped: results.numPendingTests + results.numTodoTests,
  files: files.length,
  failedFiles: files.filter((f) => f.status === "failed").length,
  duration: Math.max(...results.testResults.map((f) => f.endTime)) - results.startTime,
};
const ok = results.success && totals.failed === 0;
const generated = new Date();
const commit = git("rev-parse", "--short", "HEAD");
const dirty = git("status", "--porcelain") !== "";
const slowest = files.flatMap((f) => f.tests.map((t) => ({ ...t, file: f.path }))).sort((a, b) => (b.duration ?? 0) - (a.duration ?? 0)).slice(0, 5);

// ------------------------------------------------------------------------------------------------ html parts
const METRICS = ["lines", "statements", "functions", "branches"];
const level = (pct) => (pct >= 90 ? "good" : pct >= 75 ? "fair" : "poor");

function bar(pct) {
  return `<span class="bar" aria-hidden="true"><span class="fill ${level(pct)}" style="width:${Math.max(0, Math.min(100, pct))}%"></span></span>`;
}

function coverageSection() {
  if (!coverage) return `<p class="muted">No coverage data was written.</p>`;
  const cards = METRICS.map((m) => {
    const t = coverage.total[m];
    return `<div class="metric"><p class="metric-label">${m[0].toUpperCase() + m.slice(1)}</p><p class="metric-value">${t.pct.toFixed(1)}%</p>${bar(t.pct)}<p class="metric-sub">${t.covered} / ${t.total}</p></div>`;
  }).join("");
  const rows = Object.entries(coverage)
    .filter(([k]) => k !== "total")
    .map(([file, c]) => ({ file: rel(file), c }))
    .sort((a, b) => a.c.lines.pct - b.c.lines.pct || a.file.localeCompare(b.file))
    .map(({ file, c }) => {
      const cells = METRICS.map((m) => `<td class="num ${level(c[m].pct)}-text">${c[m].pct.toFixed(1)}%</td>`).join("");
      return `<tr><th scope="row"><a href="coverage/${esc(file)}.html"><code>${esc(file)}</code></a></th><td>${bar(c.lines.pct)}</td>${cells}</tr>`;
    })
    .join("\n");
  return `<div class="metrics">${cards}</div>
<details class="panel">
  <summary>Coverage by file <span class="muted">(lowest first) · <a href="coverage/index.html">line-by-line report</a></span></summary>
  <div class="table-wrap">
    <table class="cov">
      <thead><tr><th scope="col">File</th><th scope="col">Lines</th>${METRICS.map((m) => `<th scope="col" class="num">${m[0].toUpperCase() + m.slice(1)}</th>`).join("")}</tr></thead>
      <tbody>
${rows}
      </tbody>
    </table>
  </div>
</details>`;
}

function testRow(t) {
  const s = status(t.status);
  const failure = t.failureMessages?.length
    ? `<pre class="failure">${esc(stripAnsi(t.failureMessages.join("\n\n")))}</pre>`
    : "";
  return `<li class="test ${esc(t.status)}" data-status="${esc(t.status)}" data-text="${esc(`${t.fullName}`.toLowerCase())}">
  <span class="icon ${esc(t.status)}" aria-label="${s.label}" title="${s.label}">${s.icon}</span>
  <span class="title">${esc(t.title)}</span>
  <span class="dur">${t.duration === undefined || t.duration === null ? "" : ms(t.duration)}</span>
  ${failure}
</li>`;
}

function fileSection(f) {
  const groups = [...new Set(f.tests.map((t) => t.group))];
  const body = groups
    .map((g) => `<div class="group"><h4>${esc(g)}</h4><ul class="tests">${f.tests.filter((t) => t.group === g).map(testRow).join("\n")}</ul></div>`)
    .join("\n");
  const fileError = f.message ? `<pre class="failure">${esc(stripAnsi(f.message))}</pre>` : "";
  const counts = `${f.passed}/${f.tests.length} passed${f.failed ? ` · <span class="failed-text">${f.failed} failed</span>` : ""}`;
  return `<details class="file ${f.status}" data-file ${f.status === "failed" ? "open" : ""}>
  <summary>
    <span class="icon ${esc(f.status)}" aria-label="${status(f.status).label}">${status(f.status).icon}</span>
    <code class="path">${esc(f.path)}</code>
    <span class="counts">${counts}</span>
    <span class="dur">${ms(f.duration)}</span>
  </summary>
  ${f.doc ? `<p class="doc">${esc(f.doc)}</p>` : ""}
  ${fileError}
  ${body}
</details>`;
}

const kinds = [...new Set(files.map((f) => f.kind))];
const kindTitle = (k) => (k === "unit" ? "Unit tests" : k === "integration" ? "Integration tests" : k || "Tests");
const suites = kinds
  .map((k) => {
    const fs = files.filter((f) => f.kind === k);
    const n = fs.reduce((sum, f) => sum + f.tests.length, 0);
    return `<section class="suite" aria-labelledby="k-${esc(k)}"><h3 id="k-${esc(k)}">${kindTitle(k)} <span class="muted">${fs.length} files · ${n} tests</span></h3>\n${fs.map(fileSection).join("\n")}</section>`;
  })
  .join("\n");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${ok ? "✓" : "✕"} Test report · Farmart Grocery</title>
<!-- Generated by \`npm run test:report\` (scripts/test-report.mjs). Don't edit by hand. -->
<style>
  /* DESIGN.md tokens as plain CSS: canvas white, body zinc-800, ink zinc-900, primary amber-400, link sky-700,
     sale/error red-600/700. Green is used only for "passed", since a test report needs a success color. */
  :root { --body:#27272a; --ink:#18181b; --muted:#71717b; --secondary:#52525c; --border:#e4e4e7; --hair:#f4f4f5; --band:#f4f4f5b3; --tile:#fafafa; --primary:#ffb900; --link:#0069a8; --pass:#008236; --fail:#c10007; --warn:#a65f00; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #fff; color: var(--body); font: 14px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", Arial, sans-serif; }
  ::selection { background: #fee685; }
  :focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
  a { color: var(--link); text-decoration: none; }
  a:hover { text-decoration: underline; }
  code { font: 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; }
  .wrap { max-width: 80rem; margin: 0 auto; padding: 0 24px; }
  header.site { border-bottom: 1px solid var(--border); }
  header.site .wrap { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-block: 16px; flex-wrap: wrap; }
  .logo { display: flex; align-items: center; gap: 10px; color: var(--ink); font-weight: 700; font-size: 18px; }
  .logo span[aria-hidden] { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 8px; background: var(--primary); font-size: 20px; }
  .meta { font-size: 11px; color: var(--muted); text-align: right; }
  .band { background: var(--band); }
  .band .wrap { padding-block: 24px; display: flex; gap: 24px; align-items: center; flex-wrap: wrap; justify-content: space-between; }
  h1 { margin: 0 0 4px; color: var(--ink); font-size: 24px; }
  .verdict { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; font-size: 13px; border-radius: 999px; padding: 4px 12px; }
  .verdict.ok { background: #dcfce7; color: var(--pass); }
  .verdict.bad { background: #ffe2e2; color: var(--fail); }
  .lede { margin: 6px 0 0; color: var(--secondary); font-size: 13px; }
  .stats { display: flex; gap: 12px; flex-wrap: wrap; }
  .stat { background: #fff; border: 1px solid var(--border); border-radius: 8px; padding: 10px 16px; min-width: 104px; }
  .stat p { margin: 0; }
  .stat .v { color: var(--ink); font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .stat .l { font-size: 11px; color: var(--muted); }
  .stat.pass .v { color: var(--pass); }
  .stat.fail .v { color: var(--fail); }
  main .wrap { padding-block: 24px 64px; }
  h2 { color: var(--ink); font-size: 18px; margin: 32px 0 12px; }
  h3 { color: var(--ink); font-size: 15px; margin: 24px 0 10px; }
  .muted { color: var(--muted); font-weight: 400; font-size: 12px; }
  .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
  .metric { border: 1px solid var(--border); border-radius: 8px; padding: 14px 16px; }
  .metric p { margin: 0; }
  .metric-label { font-size: 11px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; }
  .metric-value { font-size: 22px; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }
  .metric-sub { font-size: 11px; color: var(--muted); margin-top: 6px !important; }
  .bar { display: block; height: 6px; border-radius: 999px; background: var(--hair); overflow: hidden; min-width: 80px; }
  .fill { display: block; height: 100%; }
  .fill.good { background: var(--pass); } .fill.fair { background: var(--primary); } .fill.poor { background: var(--fail); }
  .good-text { color: var(--pass); } .fair-text { color: var(--warn); } .poor-text { color: var(--fail); }
  .panel { margin-top: 12px; border: 1px solid var(--border); border-radius: 8px; padding: 12px 16px; }
  summary { cursor: pointer; }
  .panel > summary { font-size: 13px; font-weight: 600; color: var(--ink); }
  .table-wrap { overflow-x: auto; margin-top: 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th, td { text-align: left; padding: 6px 10px 6px 0; border-bottom: 1px solid var(--hair); vertical-align: middle; }
  thead th { font-size: 11px; font-weight: 600; color: var(--muted); border-bottom-color: var(--border); }
  tbody th { font-weight: 400; }
  .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .cov td:nth-child(2) { width: 140px; }
  .toolbar { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin: 8px 0 4px; }
  .seg { display: inline-flex; background: #f4f4f5; border-radius: 6px; padding: 2px; }
  .seg button { font: inherit; font-size: 12px; font-weight: 600; color: var(--secondary); background: none; border: 0; border-radius: 4px; padding: 5px 12px; cursor: pointer; }
  .seg button[aria-pressed="true"] { background: #fff; color: var(--ink); box-shadow: 0 1px 2px rgba(0,0,0,.08); }
  input[type="search"] { font: inherit; font-size: 13px; border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px; min-width: 260px; }
  .toolbar .muted { margin-left: auto; }
  .file { border: 1px solid var(--border); border-radius: 8px; margin-bottom: 10px; }
  .file > summary { display: flex; align-items: center; gap: 10px; padding: 10px 14px; list-style: none; }
  .file > summary::-webkit-details-marker { display: none; }
  .file > summary::after { content: "▸"; color: var(--muted); margin-left: 4px; }
  .file[open] > summary::after { content: "▾"; }
  .file[open] > summary { border-bottom: 1px solid var(--hair); }
  .file.failed { border-color: #ffc9c9; }
  .path { color: var(--ink); font-size: 13px; }
  .counts { margin-left: auto; font-size: 12px; color: var(--secondary); }
  .dur { font-size: 11px; color: var(--muted); font-variant-numeric: tabular-nums; min-width: 56px; text-align: right; }
  .doc { margin: 10px 14px 0; font-size: 12px; color: var(--secondary); max-width: 90ch; }
  .group { padding: 4px 14px 10px; }
  .group h4 { margin: 10px 0 4px; font-size: 12px; color: var(--ink); }
  .tests { list-style: none; margin: 0; padding: 0; }
  .test { display: grid; grid-template-columns: 20px 1fr auto; gap: 8px; align-items: baseline; padding: 4px 0; border-bottom: 1px solid var(--hair); font-size: 13px; }
  .test:last-child { border-bottom: 0; }
  .test .failure { grid-column: 2 / -1; }
  .icon { font-weight: 700; text-align: center; }
  .icon.passed { color: var(--pass); } .icon.failed { color: var(--fail); } .icon.skipped, .icon.pending, .icon.todo { color: var(--muted); }
  .failed-text { color: var(--fail); font-weight: 600; }
  .failure { margin: 6px 0 4px; background: #fef2f2; color: #82181a; border: 1px solid #ffc9c9; border-radius: 6px; padding: 10px 12px; font: 12px/1.45 ui-monospace, Menlo, monospace; white-space: pre-wrap; overflow-x: auto; max-height: 360px; }
  .file > .failure { margin: 10px 14px; }
  .hidden { display: none !important; }
  .empty { color: var(--muted); font-size: 13px; padding: 16px 0; }
  footer { border-top: 1px solid var(--border); font-size: 11px; color: var(--muted); }
  footer .wrap { padding-block: 20px; }
</style>
</head>
<body>
<header class="site">
  <div class="wrap">
    <span class="logo"><span aria-hidden="true">🛍️</span>Farmart Grocery</span>
    <p class="meta">Generated ${esc(generated.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }))}<br>${commit ? `Commit <code>${esc(commit)}</code>${dirty ? " + uncommitted changes" : ""} · ` : ""}Node ${esc(process.versions.node)} · Vitest ${esc(pkgVersion("vitest"))}</p>
  </div>
</header>
<div class="band">
  <div class="wrap">
    <div>
      <span class="verdict ${ok ? "ok" : "bad"}">${ok ? "✓ All tests passed" : `✕ ${totals.failed} failing ${totals.failed === 1 ? "test" : "tests"}`}</span>
      <h1>Backend test report</h1>
      <p class="lede">Unit and integration tests for the SQLite API, the <code>saveProduct</code> Server Action and <code>proxy.ts</code>, each test on a freshly seeded in-memory database.</p>
    </div>
    <div class="stats">
      <div class="stat"><p class="v">${totals.tests}</p><p class="l">Tests</p></div>
      <div class="stat pass"><p class="v">${totals.passed}</p><p class="l">Passed</p></div>
      <div class="stat ${totals.failed ? "fail" : ""}"><p class="v">${totals.failed}</p><p class="l">Failed</p></div>
      ${totals.skipped ? `<div class="stat"><p class="v">${totals.skipped}</p><p class="l">Skipped</p></div>` : ""}
      <div class="stat"><p class="v">${totals.files}</p><p class="l">Files</p></div>
      <div class="stat"><p class="v">${ms(totals.duration)}</p><p class="l">Duration</p></div>
    </div>
  </div>
</div>
<main>
  <div class="wrap">
    <h2>Coverage</h2>
    ${coverageSection()}

    <h2>Tests</h2>
    <div class="toolbar">
      <div class="seg" role="group" aria-label="Show">
        <button type="button" data-filter="all" aria-pressed="true">All ${totals.tests}</button>
        <button type="button" data-filter="failed" aria-pressed="false">Failed ${totals.failed}</button>
        <button type="button" data-filter="passed" aria-pressed="false">Passed ${totals.passed}</button>
      </div>
      <input type="search" id="q" placeholder="Filter tests by name…" aria-label="Filter tests by name">
      <span class="muted"><a href="#" id="expand">Expand all</a> · <a href="#" id="collapse">Collapse all</a></span>
    </div>
    <p class="empty hidden" id="empty">No tests match.</p>
${suites}

    <details class="panel">
      <summary>Slowest tests</summary>
      <div class="table-wrap"><table>
        <thead><tr><th scope="col">Test</th><th scope="col">File</th><th scope="col" class="num">Duration</th></tr></thead>
        <tbody>${slowest.map((t) => `<tr><td>${esc(t.fullName)}</td><td><code>${esc(t.file)}</code></td><td class="num">${ms(t.duration ?? 0)}</td></tr>`).join("")}</tbody>
      </table></div>
    </details>
  </div>
</main>
<footer><div class="wrap">Raw results: <a href="test-results.json">test-results.json</a> · Line-by-line coverage: <a href="coverage/index.html">coverage/index.html</a> · Regenerate with <code>npm run test:report</code>.</div></footer>
<script>
  const tests = [...document.querySelectorAll(".test")];
  const files = [...document.querySelectorAll("[data-file]")];
  const buttons = [...document.querySelectorAll("[data-filter]")];
  const q = document.getElementById("q");
  let filter = "all";
  function apply() {
    const text = q.value.trim().toLowerCase();
    let shown = 0;
    for (const t of tests) {
      const hit = (filter === "all" || t.dataset.status === filter) && (!text || t.dataset.text.includes(text));
      t.classList.toggle("hidden", !hit);
      if (hit) shown++;
    }
    for (const f of files) {
      for (const g of f.querySelectorAll(".group")) g.classList.toggle("hidden", !g.querySelector(".test:not(.hidden)"));
      const any = !!f.querySelector(".test:not(.hidden)");
      f.classList.toggle("hidden", !any);
      if (any && (text || filter !== "all")) f.open = true;
    }
    for (const s of document.querySelectorAll(".suite")) s.classList.toggle("hidden", !s.querySelector("[data-file]:not(.hidden)"));
    document.getElementById("empty").classList.toggle("hidden", shown > 0);
  }
  for (const b of buttons) b.addEventListener("click", () => {
    filter = b.dataset.filter;
    for (const x of buttons) x.setAttribute("aria-pressed", String(x === b));
    apply();
  });
  q.addEventListener("input", apply);
  document.getElementById("expand").addEventListener("click", (e) => { e.preventDefault(); files.forEach((f) => (f.open = true)); });
  document.getElementById("collapse").addEventListener("click", (e) => { e.preventDefault(); files.forEach((f) => (f.open = false)); });
</script>
</body>
</html>
`;

writeFileSync(path.join(outDir, "index.html"), html);
console.log(`\nTest report: ${rel(path.join(outDir, "index.html"))} (${totals.passed}/${totals.tests} passed${coverage ? `, ${coverage.total.lines.pct}% lines covered` : ""})`);
process.exit(run.status ?? 1);
