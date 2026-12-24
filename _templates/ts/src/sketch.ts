// Controls / Notes:
// - Move the pointer to change the trail
// - Resize the window to resize the canvas

function setup(): void {
  createCanvas(windowWidth, windowHeight);
  background(17);
}

function draw(): void {
  fill(255, 25);
  noStroke();
  circle(mouseX, mouseY, 24);
}

function windowResized(): void {
  resizeCanvas(windowWidth, windowHeight);
}

Object.assign(globalThis, { setup, draw, windowResized });
