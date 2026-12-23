import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sketchesDir = path.join(root, "sketches");
const entries = await readdir(sketchesDir, { withFileTypes: true });
const sketches = entries
  .filter((entry) => entry.isDirectory() && /^\d{4}-/.test(entry.name))
  .map((entry) => entry.name)
  .sort()
  .reverse();

const cards = await Promise.all(sketches.map(async (name) => {
  let title = name;
  try {
    const html = await readFile(path.join(sketchesDir, name, "index.html"), "utf8");
    const match = html.match(/<title>([^<]*)<\/title>/i);
    if (match) title = match[1];
  } catch {}
  return `        <a class="card" href="./sketches/${name}/">${title}</a>`;
}));

const gallery = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>p5.js Sketches</title>
    <style>
      body { max-width: 960px; margin: 0 auto; padding: 2rem; font-family: sans-serif; background: #111827; color: #f8fafc; }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
      .card { display: block; padding: 1.25rem; border: 1px solid #334155; border-radius: 8px; color: inherit; text-decoration: none; background: #1e293b; }
      .card:hover { border-color: #94a3b8; }
    </style>
  </head>
  <body>
    <h1>p5.js Sketches</h1>
    <div class="grid">
${cards.join("\n")}
    </div>
  </body>
</html>
`;

await writeFile(path.join(root, "index.html"), gallery);
console.log(`Generated index.html with ${sketches.length} sketch(es)`);
