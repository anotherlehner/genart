import { readdir, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tsc = path.join(root, "node_modules", "typescript", "bin", "tsc");
const noEmit = process.argv.includes("--noEmit");

async function findTsconfigs(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const configs = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.name === "node_modules" || entry.name === "dist") continue;

    const candidate = path.join(fullPath, "tsconfig.json");
    try {
      await stat(candidate);
      configs.push(candidate);
    } catch {
      configs.push(...await findTsconfigs(fullPath));
    }
  }

  return configs;
}

const configFiles = await findTsconfigs(path.join(root, "sketches"));

for (const config of configFiles) {
  const args = ["-p", config];
  if (noEmit) args.push("--noEmit");
  execFileSync(process.execPath, [tsc, ...args], { cwd: root, stdio: "inherit" });
  console.log(`Built ${path.relative(root, path.dirname(config))}`);
}
