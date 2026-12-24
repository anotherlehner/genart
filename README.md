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

Create a TypeScript sketch:

```sh
npm run new -- my-sketch
```

Create a plain JavaScript sketch:

```sh
npm run new -- my-sketch 2026 bare-js
```

Sketch folders use `YYYY-<sketchname>/` names and are available at
`sketches/YYYY-<sketchname>/`. The default template compiles TypeScript into
`dist/sketch.js` and loads p5.js 1.11.2 in global mode.
