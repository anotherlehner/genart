# p5.js Sketch Monorepo

A collection of self-contained p5.js sketches. Each sketch is served from its
own folder and uses p5.js global mode.

## AI Disclosure

The only AI used for this project is around tooling, little handy scripts, and general setup and finding documentation. **NONE** of the actual sketch code is AI generated. I produce all of my own artwork by hand.

## Sketches

- [2026-hello-world](./sketches/2026-hello-world/) - A centered TypeScript “Hello, world!” canvas.

## Development

```sh
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```

To work on a single sketch without starting the top-level Vite server:

```sh
cd sketches/2026-hello-world
npm run dev
npm run build
npm run typecheck
npm run preview
```

`dev` (also available as `watch`) starts Vite in that sketch's directory. Vite
transpiles TypeScript, hot-reloads the browser, and requires no custom process
manager. `build` produces a standalone site in the sketch's `dist/` directory;
`preview` serves that build. Run `npm install` at the repository root first to
install the shared tooling.

Create a TypeScript sketch:

```sh
npm run new -- my-sketch
```

Create a plain JavaScript sketch:

```sh
npm run new -- my-sketch 2026 bare-js
```

Sketch folders use `YYYY-<sketchname>/` names and are available at
`sketches/YYYY-<sketchname>/`. The default templates load p5.js 2.4.0 and use
module scripts so Vite can build them normally. The final `Object.assign`
registers the sketch's lifecycle functions with p5's global mode. Both templates
include standalone package scripts. From the repository root, a sketch can also
be targeted by workspace, for example
`npm run dev --workspace=p5-sketch-2026-hello-world`.
