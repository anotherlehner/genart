import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const npm = process.env.npm_execpath;
const vite = path.join(root, "node_modules", "vite", "bin", "vite.js");

function npmRun(directory, ...args) {
  const result = npm
    ? spawnSync(process.execPath, [npm, ...args], { cwd: directory, encoding: "utf8" })
    : spawnSync("npm", args, { cwd: directory, encoding: "utf8" });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  return result.stdout;
}

async function freePort() {
  const socket = net.createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const { port } = socket.address();
  await new Promise((resolve) => socket.close(resolve));
  return port;
}

async function waitFor(check) {
  let lastError;
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      return await check();
    } catch (error) {
      lastError = error;
      await delay(100);
    }
  }
  throw lastError;
}

async function response(url) {
  const result = await fetch(url);
  assert.equal(result.status, 200);
  return result.text();
}

async function stop(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = once(child, "exit");
  child.kill("SIGTERM");
  await exited;
}

for (const language of ["ts", "bare-js"]) {
  test(`${language} sketches scaffold and run independently`, async (t) => {
    const fixture = await mkdtemp(path.join(os.tmpdir(), "genart-sketch-"));
    const name = "standalone";
    const sketch = path.join(fixture, "sketches", `2099-${name}`);
    let child;
    t.after(async () => {
      if (child) await stop(child);
      await rm(fixture, { recursive: true, force: true });
    });

    await mkdir(path.join(fixture, "sketches"));
    await symlink(path.join(root, "scripts"), path.join(fixture, "scripts"), "dir");
    await symlink(path.join(root, "_templates"), path.join(fixture, "_templates"), "dir");
    await symlink(path.join(root, "node_modules"), path.join(fixture, "node_modules"), "dir");
    await symlink(path.join(root, "tsconfig.base.json"), path.join(fixture, "tsconfig.base.json"));
    await writeFile(path.join(fixture, "package.json"), JSON.stringify({ scripts: { new: "bash scripts/new-sketch.sh" } }));
    npmRun(fixture, "run", "new", "--", name, "2099", language);
    const config = JSON.parse(await readFile(path.join(sketch, "package.json"), "utf8"));
    assert.equal(config.name, `p5-sketch-2099-${name}`);
    assert.deepEqual(Object.keys(config.scripts), ["dev", "watch", "build", "typecheck", "preview"]);
    npmRun(sketch, "run", "typecheck");
    npmRun(sketch, "run", "build");

    const html = await readFile(path.join(sketch, "dist", "index.html"), "utf8");
    const moduleScript = html.match(/<script type="module"[^>]*src="([^"]+)"/)?.[1];
    assert.ok(moduleScript, "built HTML contains a module script");
    assert.match(html, /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/p5@2\.4\.0\/lib\/p5\.min\.js"><\/script>/);
    assert.match(await readFile(path.join(sketch, "dist", moduleScript.replace(/^\.\//, "")), "utf8"), /Object\.assign\(globalThis/);

    const previewPort = await freePort();
    child = spawn(process.execPath, [vite, "preview", "--host", "127.0.0.1", "--port", String(previewPort), "--strictPort"], {
      cwd: sketch,
      stdio: "ignore",
    });
    const previewUrl = `http://127.0.0.1:${previewPort}`;
    await waitFor(async () => {
      assert.match(await response(previewUrl), /<title>Sketch<\/title>/);
      assert.match(await response(new URL(moduleScript, previewUrl)), /Object\.assign\(globalThis/);
    });
    await stop(child);
    await rm(path.join(sketch, "dist"), { recursive: true });

    const port = await freePort();
    child = spawn(process.execPath, [vite, "--host", "127.0.0.1", "--port", String(port), "--strictPort"], {
      cwd: sketch,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    child.stdout.on("data", (chunk) => { output += chunk; });
    child.stderr.on("data", (chunk) => { output += chunk; });
    const url = `http://127.0.0.1:${port}`;
    await waitFor(async () => {
      assert.equal(child.exitCode, null, output);
      assert.match(await response(url), /<title>Sketch<\/title>/);
    });
    const scriptUrl = language === "ts" ? `${url}/src/sketch.ts` : `${url}/sketch.js`;
    assert.match(await response(scriptUrl), /function setup\(/);

    const source = path.join(sketch, language === "ts" ? "src/sketch.ts" : "sketch.js");
    const original = await readFile(source, "utf8");
    await writeFile(source, `${original}\n// standalone-watch-marker\n`);
    await waitFor(async () => {
      assert.match(await response(scriptUrl), /standalone-watch-marker/);
    });
  });
}
