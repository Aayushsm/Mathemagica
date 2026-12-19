let t = 0;
let shapeType = 0;
let colorHue = 200;
let isTouching = false;
let particles = [];
const numParticles = 300;
let trail = [];
const maxTrail = 50;
let scaleFactor = 1;
let cursorType = 0; // 0: Pulsar with Rings, 1: Binary Star System, 2: Supernova Burst
let prevMouseX = 0;
let prevMouseY = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(HSL, 360, 100, 100, 1);
  noFill();
  strokeWeight(1.2);
  for (let i = 0; i < numParticles; i++) {
    let x = random(width);
    let y = random(height);
    particles.push({
      x,
      y,
      baseX: x,
      baseY: y,
      z: random(0.5, 2),
      offset: random(1000),
      depth: random(0.2, 1),
      size: random(1, 3)
    });
  }
  prevMouseX = mouseX;
  prevMouseY = mouseY;
}

function draw() {
  drawGalacticBackground();
  
  drawBackgroundParticles();
  drawConstellations();
  drawTrail();
  drawCelestialCursor();

  push();
  translate(width / 2, height / 2);
  scale(scaleFactor);
  strokeWeight(3);
  stroke((colorHue + t) % 360, 80, 60, 0.3);
  drawCentralShape();
  strokeWeight(1.2);
  stroke((colorHue + t) % 360, 80, 40);
  drawCentralShape();
  pop();

  t += 0.01;
  colorHue += 0.05;
  prevMouseX = mouseX;
  prevMouseY = mouseY;
}

function drawGalacticBackground() {
  noStroke();
  // Deep space base
  fill(0, 0, 5, 1);
  rect(0, 0, width, height);
  // Faint star clusters
  for (let i = 0; i < 200; i++) {
    let x = random(width);
    let y = random(height);
    let n = noise(x * 0.002, y * 0.002, t * 0.005); // Slower twinkling
    let size = map(n, 0, 1, 1, 4);
    fill(0, 0, 80 + n * 20, 0.6);
    ellipse(x, y, size);
  }
  // Subtle nebula patches (non-lingering, no purple)
  for (let i = 0; i < 10; i++) {
    let x = random(width);
    let y = random(height);
    let n = noise(x * 0.001, y * 0.001, t * 0.005); // Slower animation
    let size = map(n, 0, 1, 50, 150);
    fill(0, 0, 10 + n * 10, 0.05); // White/grey, very faint
    ellipse(x, y, size);
  }
}

function drawCentralShape() {
  noFill();
  beginShape();
  for (let a = 0; a < TWO_PI * 4; a += 0.01) {
    let r1 = 150 * sin(5 * a + t * 0.5);
    let r2 = 150 * cos(3 * a + t * 0.3);
    let r3 = 150 + 50 * sin(7 * a + t + noise(a * 0.1, t * 0.05) * 2);
    let eased = (1 + sin(t * 0.3)) / 2;
    let r;

    if (shapeType % 3 === 0) r = lerp(r1, r2, eased);
    if (shapeType % 3 === 1) r = lerp(r2, r3, eased);
    if (shapeType % 3 === 2) r = lerp(r3, r1, eased);

    let x = r * cos(a);
    let y = r * sin(a);
    vertex(x, y);
  }
  endShape();
}

function drawBackgroundParticles() {
  noStroke();
  for (let p of particles) {
    p.offset += 0.005;
    p.x = p.baseX + (mouseX - width / 2) * 0.02 * p.depth;
    p.y = p.baseY + (mouseY - height / 2) * 0.02 * p.depth;

    const distToCenter = dist(p.x, p.y, width / 2, height / 2);
    if (distToCenter < 200) continue;

    const twinkle = sin(t * 3 + p.offset * 10) * 0.5 + 0.5;
    const brightness = map(twinkle, 0, 1, 70, 100);
    fill(0, 0, brightness, 0.8);
    ellipse(p.x, p.y, p.size + p.z * 0.8);
  }
}

function drawConstellations() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      let d = dist(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
      if (d < 100) {
        let twinkle = sin(t + (i + j) * 0.1) * 0.5 + 0.5;
        stroke(0, 0, 80, 0.8);
        strokeWeight(0.4 + 0.3 * twinkle);
        line(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
      }
    }
  }
}

function drawTrail() {
  noStroke();
  let dx = mouseX - prevMouseX;
  let dy = mouseY - prevMouseY;
  let angle = atan2(dy, dx);
  for (let i = 0; i < trail.length; i++) {
    const t = trail[i];
    const alpha = t.life * 0.6;
    // Comet-like core with tail effect
    fill(0, 0, 90, alpha);
    let tx = t.x - cos(angle) * (1 - t.life) * 10;
    let ty = t.y - sin(angle) * (1 - t.life) * 10;
    ellipse(tx, ty, 5 + 7 * (1 - t.life));
    // Subtle sparkles
    for (let j = 0; j < 3; j++) {
      let sAngle = TWO_PI * (j / 3) + t.life * 4;
      let dx = cos(sAngle) * 7 * (1 - t.life);
      let dy = sin(sAngle) * 7 * (1 - t.life);
      fill(0, 0, 95, alpha * 0.4);
      ellipse(t.x + dx, t.y + dy, 2);
    }
    t.life -= 0.015;
  }
  trail = trail.filter(p => p.life > 0);
}

function drawCelestialCursor() {
  noStroke();
  let pulse = sin(t * 2) * 0.5 + 0.5;

  if (cursorType % 3 === 0) { // Pulsar with Rings
    fill(0, 0, 100, 0.9);
    ellipse(mouseX, mouseY, 7.5 + pulse * 3);
    for (let i = 1; i <= 3; i++) {
      let radius = 15 + i * 10 + pulse * 7.5;
      fill(0, 0, 90, 0.3 / i);
      ellipse(mouseX, mouseY, radius);
    }
  } else if (cursorType % 3 === 1) { // Binary Star System
    for (let i = 0; i < 2; i++) {
      let angle = t * 2 + i * PI;
      let dist = 15 + pulse * 5;
      let sx = mouseX + cos(angle) * dist;
      let sy = mouseY + sin(angle) * dist;
      fill(0, 0, 100, 0.9);
      ellipse(sx, sy, 7.5 + pulse * 3);
      fill(0, 0, 90, 0.3);
      ellipse(sx, sy, 15 + pulse * 5);
    }
    stroke(0, 0, 90, 0.2);
    strokeWeight(3);
    line(
      mouseX + cos(t * 2) * (15 + pulse * 5),
      mouseY + sin(t * 2) * (15 + pulse * 5),
      mouseX + cos(t * 2 + PI) * (15 + pulse * 5),
      mouseY + sin(t * 2 + PI) * (15 + pulse * 5)
    );
    noStroke();
  } else if (cursorType % 3 === 2) { // Supernova Burst
    fill(0, 0, 100, 0.9);
    ellipse(mouseX, mouseY, 7.5 + pulse * 3);
    for (let i = 0; i < 8; i++) {
      let angle = TWO_PI * i / 8;
      let length = 20 + pulse * 10;
      let ex = mouseX + cos(angle) * length;
      let ey = mouseY + sin(angle) * length;
      stroke(0, 0, 95, 0.5);
      strokeWeight(2);
      line(mouseX, mouseY, ex, ey);
      fill(0, 0, 100, 0.7);
      ellipse(ex, ey, 3);
    }
    noStroke();
  }
}

function mouseMoved() {
  trail.push({ x: mouseX, y: mouseY, life: 1.0 });
  if (trail.length > maxTrail) trail.shift();
}

function touchMoved() {
  trail.push({ x: mouseX, y: mouseY, life: 1.0 });
  if (trail.length > maxTrail) trail.shift();
  return false;
}

function touchStarted() {
  isTouching = true;
  shapeType++;
  colorHue += 50;
}

function touchEnded() {
  isTouching = false;
}

function keyPressed() {
  if (key === ' ') shapeType++;
  if (key === '+') scaleFactor += 0.1;
  if (key === '-') scaleFactor = max(0.5, scaleFactor - 0.1);
  if (key === 'c' || key === 'C') cursorType++;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  scaleFactor = min(windowWidth, windowHeight) / 800;
}