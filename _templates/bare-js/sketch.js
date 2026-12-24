function setup() {
  createCanvas(windowWidth, windowHeight);
  background(17);
}

function draw() {
  fill(255, 25);
  noStroke();
  circle(mouseX, mouseY, 24);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

Object.assign(globalThis, { setup, draw, windowResized });
