// Controls / Notes:
// - This static canvas displays a centered "Hello, world!" message.

function setup(): void {
  const canvas = createCanvas(640, 360);
  canvas.elt.setAttribute("aria-label", "Hello, world!");
  noLoop();
}

function draw(): void {
  background("#172033");
  fill("#f7fafc");
  textAlign(CENTER, CENTER);
  textSize(40);
  text("Hello, world!", width / 2, height / 2);
}

Object.assign(globalThis, { setup, draw });
