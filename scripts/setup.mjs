// One-command project setup for a fresh clone or a machine coming back to the project (used by the `onboard` skill):
//   npm run setup              Node check → npm ci (only if node_modules is missing or older than the lockfile)
//                              → route types (next typegen) → seed the SQLite database (npm run db:seed)
//   npm run setup -- --verify  the same, then tsc, lint and the backend tests
// It never deletes data: the database step keeps an existing up-to-date file (see scripts/seed-db.mjs).
// FARMART_DB is passed through, so `FARMART_DB=<file> npm run setup` prepares a throwaway database instead.
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";

const args = new Set(process.argv.slice(2));
const unknown = [...args].filter((a) => a !== "--verify");
if (unknown.length) {
  console.error(`Usage: npm run setup [-- --verify]\nUnknown option: ${unknown.join(" ")}`);
  process.exit(2);
}

const MIN_NODE = [22, 18]; // node:sqlite (22.5) + unflagged TypeScript type stripping and module.registerHooks for the seed script
const steps = [];
const bold = (s) => (process.stdout.isTTY ? `\x1b[1m${s}\x1b[0m` : s);

function run(title, cmd, cmdArgs) {
  console.log(`\n${bold(`▸ ${title}`)}  (${[cmd, ...cmdArgs].join(" ")})`);
  const started = Date.now();
  const { status } = spawnSync(cmd, cmdArgs, { stdio: "inherit", env: process.env });
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  steps.push({ title, ok: status === 0, note: `${seconds}s` });
  if (status !== 0) finish(`"${title}" failed (exit ${status}). Fix the error above and run \`npm run setup\` again.`);
}

function finish(error) {
  console.log(`\n${bold("Setup summary")}`);
  for (const s of steps) console.log(`  ${s.ok ? "✓" : "✗"} ${s.title.padEnd(34)} ${s.note}`);
  if (error) {
    console.error(`\n✗ ${error}`);
    process.exit(1);
  }
  console.log(`
✓ Ready for development.

  npm run dev                        http://localhost:3000  (/, /products, /cart, /docs, /database, /design, /overview)
  npm test                           backend tests on an in-memory database
  npm run db:seed -- --check         compare data/farmart.db with the seed; \`-- --reset\` starts over (destructive)

  API product writes need FARMART_ADMIN_TOKEN (e.g. FARMART_ADMIN_TOKEN=dev-token in .env.local); the product form doesn't.`);
}

// 1. Node.
const [major, minor] = process.versions.node.split(".").map(Number);
const nodeOk = major > MIN_NODE[0] || (major === MIN_NODE[0] && minor >= MIN_NODE[1]);
steps.push({ title: "Node.js ≥ 22.18", ok: nodeOk, note: `v${process.versions.node}` });
if (!nodeOk) finish(`Node ${process.versions.node} is too old: the database uses node:sqlite and the seed script imports TypeScript directly (Node ≥ 22.18; the project is developed on Node 24).`);

// 2. Dependencies, from the lockfile.
const stamp = "node_modules/.package-lock.json";
const stale = !existsSync(stamp) || statSync("package-lock.json").mtimeMs > statSync(stamp).mtimeMs;
if (stale) run("Install dependencies", "npm", ["ci", "--no-audit", "--no-fund"]);
else steps.push({ title: "Install dependencies", ok: true, note: "up to date, skipped" });

// 3. Route types: PageProps/LayoutProps come from generated files (gitignored), so tsc fails without them.
run("Generate route types", "npx", ["next", "typegen"]);

// 4. Database: create and seed data/farmart.db (or FARMART_DB) with the starter catalog in seed/.
run("Seed the database", "npm", ["run", "-s", "db:seed"]);

// 5. Optional checks.
if (args.has("--verify")) {
  run("Type-check", "npx", ["tsc", "--noEmit"]);
  run("Lint", "npm", ["run", "-s", "lint"]);
  run("Backend tests", "npm", ["test", "--silent"]);
}

finish();
