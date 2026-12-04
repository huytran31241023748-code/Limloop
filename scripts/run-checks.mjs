import ts from "typescript";
import fs from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
// Compile the small Node-only test graph without relying on OS account lookup.
const root = path.resolve(".data/checks");
for (const file of [
  "src/lib/catalog.ts",
  "src/lib/db.ts",
  "src/lib/commerce.ts",
  "tests/commerce.test.ts",
]) {
  let source = await fs.readFile(file, "utf8");
  source = source.replace(
    /(['"])@\/data\/products.json\1/,
    '"../data/products.json"',
  );
  if (file.startsWith("tests/")) {
    const imports = source.match(/^import .*;$/gm) || [];
    source = source.replace(/^import .*;\r?\n/gm, "");
    source =
      imports.join("\n") +
      "\nasync function run(){\n" +
      source +
      "\n}\nrun().catch(e=>{console.error(e);process.exitCode=1});";
  }
  const result = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
      resolveJsonModule: true,
    },
  }).outputText;
  const dest = path.join(root, file.replace(/\.ts$/, ".js"));
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, result);
}
await fs.mkdir(path.join(root, "src/data"), { recursive: true });
await fs.copyFile(
  "src/data/products.json",
  path.join(root, "src/data/products.json"),
);
const result = spawnSync(
  process.execPath,
  ["--test", path.join(root, "tests/commerce.test.js")],
  { stdio: "inherit" },
);
process.exit(result.status ?? 1);
