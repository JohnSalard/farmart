// Stop hook for Claude Code (.claude/settings.json) and Codex (.codex/hooks.json): when an agent is about to
// finish and code changed since the last clean lint, run the linters from AGENTS.md ("Lint every code change").
// A failure blocks the stop once, so the agent fixes it; on the retry it only warns, so it can't loop forever.
// Changes are detected from file contents, so edits and deletions made through any tool (or the shell) count.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stateFile = path.join(root, "node_modules/.cache/lint-on-stop.json");
const MAX_REPORT = 4000;
/** Room for the whole linter output: overflowing would look like "couldn't run" and let a failure through. */
const MAX_OUTPUT = 64 * 1024 * 1024;

const run = (command, args) => spawnSync(command, args, { cwd: root, encoding: "utf8", timeout: 100_000, maxBuffer: MAX_OUTPUT });

/** Each returns `null` when clean, `{ failed }` with the report, or `{ skipped }` when it couldn't run. */
const checks = [
  {
    name: "npm run lint",
    covers: (file) => (/\.[cm]?[jt]sx?$/.test(file) && !file.startsWith(".claude/")) || file === "package.json",
    run() {
      if (!existsSync(path.join(root, "node_modules/.bin/eslint"))) return { skipped: "ESLint isn't installed (run npm ci)" };
      const result = run("npm", ["run", "--silent", "lint"]);
      if (result.error) return { skipped: result.error.message };
      return result.status === 0 ? null : { failed: `${result.stdout}${result.stderr}`.trim() };
    },
  },
  {
    name: "npx @google/design.md lint DESIGN.md",
    covers: (file) => file === "DESIGN.md" || file.startsWith("app/components/"),
    run() {
      // `--no`: use an installed or cached copy, never download one from inside a hook.
      const result = run("npx", ["--no", "--", "@google/design.md", "lint", "DESIGN.md"]);
      let report;
      try {
        report = JSON.parse(result.stdout);
      } catch {
        return { skipped: "the DESIGN.md linter isn't available (run it once by hand to fetch it)" };
      }
      const { errors, warnings } = report.summary;
      if (errors === 0 && warnings === 0) return null;
      const found = report.findings.filter((f) => f.severity !== "info").map((f) => `${f.severity}: ${f.path ?? ""} ${f.message}`);
      return { failed: [`${errors} errors, ${warnings} warnings`, ...found].join("\n") };
    },
  },
];

/** A hash of every file a check covers. A deleted file drops out, so deletions change it too. */
function fingerprint(files, covers) {
  const hash = createHash("sha256");
  for (const file of files.filter(covers)) {
    const full = path.join(root, file);
    if (existsSync(full)) hash.update(`${file}\0`).update(readFileSync(full));
  }
  return hash.digest("hex");
}

function readJson(source, fallback) {
  try {
    return JSON.parse(source());
  } catch {
    return fallback;
  }
}

const input = readJson(() => readFileSync(0, "utf8"), {});
const listed = run("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"]);
if (listed.status !== 0) process.exit(0); // not a checkout: nothing to compare
const files = [...new Set(listed.stdout.split("\0").filter(Boolean))].sort();

const passed = readJson(() => readFileSync(stateFile, "utf8"), {});
const failures = [];
const skipped = [];
for (const check of checks) {
  const current = fingerprint(files, check.covers);
  if (passed[check.name] === current) continue;
  const result = check.run();
  if (!result) passed[check.name] = current;
  else if (result.failed) failures.push(`\`${check.name}\` failed:\n${result.failed.slice(-MAX_REPORT)}`);
  else skipped.push(`\`${check.name}\` was not run: ${result.skipped}.`);
}
mkdirSync(path.dirname(stateFile), { recursive: true });
writeFileSync(stateFile, JSON.stringify(passed));

if (failures.length && !input.stop_hook_active) {
  const reason = [...failures, "Fix these before finishing (AGENTS.md: Lint every code change). Don't silence rules.", ...skipped];
  console.log(JSON.stringify({ decision: "block", reason: reason.join("\n\n") }));
} else if (failures.length || skipped.length) {
  console.log(JSON.stringify({ systemMessage: [...failures, ...skipped].join("\n\n") }));
}
