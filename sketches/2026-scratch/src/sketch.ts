const WIDTH=600
const HEIGHT=400

function setup(): void {
  createCanvas(WIDTH, HEIGHT);
  background(55);
}

function draw(): void {
  fill(255, 25);
  noStroke();
  circle(mouseX, mouseY, 24);
}

function keyPressed(): void {
  if(key === 's') {
    saveCanvas("scratch.png");
  }
}

Object.assign(globalThis, { setup, draw, keyPressed });
