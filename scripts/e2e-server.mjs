// The server for `npm run test:e2e` (playwright.config.ts): a freshly seeded database at data/e2e.db, a production
// build, then `next start` with form writes on. It never opens data/farmart.db. The build replaces .next/.
import { spawn, spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const db = path.join(root, "data", "e2e.db");
for (const file of [db, `${db}-wal`, `${db}-shm`]) rmSync(file, { force: true });

const env = { ...process.env, FARMART_DB: db, FARMART_PUBLIC_FORM: "1" };
const options = { cwd: root, env, stdio: "inherit" };

for (const script of ["db:seed", "build"]) {
  const { status } = spawnSync("npm", ["run", script], options);
  if (status !== 0) process.exit(status ?? 1);
}

spawn("npm", ["run", "start", "--", "-p", process.env.E2E_PORT ?? "3100"], options).on("exit", (code) => process.exit(code ?? 0));
