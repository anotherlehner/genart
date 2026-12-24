import { readdir } from "node:fs/promises";
import path from "node:path";
import { defineConfig } from "vite";

const root = path.resolve(import.meta.dirname, "..");
const sketches = (await readdir(path.join(root, "sketches"), { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && /^\d{4}-/.test(entry.name))
  .map((entry) => entry.name);

export default defineConfig({
  root,
  build: {
    rolldownOptions: {
      input: Object.fromEntries([
        ["index", path.join(root, "index.html")],
        ...sketches.map((name) => [name, path.join(root, "sketches", name, "index.html")]),
      ]),
    },
  },
});
