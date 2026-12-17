// Writes the OpenAPI spec from app/docs/openapi.ts to swagger.json at the repo root.
//   npm run openapi            regenerate swagger.json
//   npm run openapi -- --check exit 1 if swagger.json is out of date
// Uses Node's built-in TypeScript type stripping (Node >= 22.18); the hook below only
// adds the ".ts" extension to the repo's extensionless relative imports.
import { readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (err) {
      if (specifier.startsWith(".") && !/\.[cm]?[jt]sx?$/.test(specifier)) return next(`${specifier}.ts`, context);
      throw err;
    }
  },
});

const { openApiSpec } = await import("../app/docs/openapi.ts");
const out = new URL("../swagger.json", import.meta.url);
const json = `${JSON.stringify(openApiSpec, null, 2)}\n`;

if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = readFileSync(out, "utf8");
  } catch {}
  if (current !== json) {
    console.error("swagger.json is out of date. Run `npm run openapi`.");
    process.exit(1);
  }
  console.log("swagger.json is up to date.");
} else {
  writeFileSync(out, json);
  const ops = Object.values(openApiSpec.paths).flatMap((p) => Object.keys(p).filter((k) => k !== "parameters"));
  console.log(
    `Wrote swagger.json: ${Object.keys(openApiSpec.paths).length} paths, ${ops.length} operations, ` +
      `${Object.keys(openApiSpec.components.schemas).length} schemas, ${Object.keys(openApiSpec.components.responses).length} shared responses.`,
  );
}
