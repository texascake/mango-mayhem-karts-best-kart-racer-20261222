// karts.js — canvas-drawn chunky karts, animal drivers, crates and mangoes.
// Rear three-quarter view: huge rear wheels, fat bodywork, exhaust flames, readable at thumbnail size.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function circle(ctx, x, y, r, color) { ellipse(ctx, x, y, r, r, color); }
function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}

function drawFlame(ctx, x, y, len, tier, phase) {
  if (len <= 0) return;
  const flick = 1 + Math.sin(phase * 31 + x) * 0.16;
  const colors = ['#ffd94d', '#ff9a2e', '#57c8ff'];
  const outer = colors[Math.min(2, Math.max(0, tier - 1))];
  tri(ctx, x - len * 0.16, y, x + len * 0.16, y, x, y + len * flick, outer);
  tri(ctx, x - len * 0.09, y, x + len * 0.09, y, x, y + len * 0.62 * flick, '#fff6d8');
}

function drawWheel(ctx, x, y, w, h, hub) {
  rr(ctx, x - w / 2, y - h / 2, w, h, w * 0.32);
  ctx.fillStyle = '#22252b'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = Math.max(1, w * 0.05); ctx.stroke();
  // tread blocks
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = -1; i <= 1; i++) ctx.fillRect(x - w * 0.34, y + i * h * 0.28 - h * 0.05, w * 0.68, h * 0.1);
  circle(ctx, x, y, w * 0.3, hub);
  circle(ctx, x, y, w * 0.14, '#2b2f36');
}

function drawAnimal(ctx, d, cx, headY, s) {
  const u = s / 100; // unit: kart width 100
  const fur = d.fur, muz = d.muzzle;
  // tail behind body, per species
  if (d.species === 'monkey') {
    ctx.strokeStyle = fur; ctx.lineWidth = 7 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + 26 * u, headY + 34 * u);
    ctx.quadraticCurveTo(cx + 52 * u, headY + 30 * u, cx + 48 * u, headY + 2 * u); ctx.stroke();
    circle(ctx, cx + 48 * u, headY + 2 * u, 6 * u, muz);
  } else if (d.species === 'fox') {
    ellipse(ctx, cx + 34 * u, headY + 30 * u, 13 * u, 20 * u, fur);
    ellipse(ctx, cx + 38 * u, headY + 44 * u, 9 * u, 11 * u, '#fff3e4');
  } else if (d.species === 'croc') {
    tri(ctx, cx + 18 * u, headY + 30 * u, cx + 58 * u, headY + 48 * u, cx + 16 * u, headY + 50 * u, fur);
    for (let i = 0; i < 3; i++) tri(ctx, cx + (26 + i * 10) * u, headY + (34 + i * 4) * u, cx + (31 + i * 10) * u, headY + (26 + i * 4) * u, cx + (36 + i * 10) * u, headY + (36 + i * 4) * u, '#2e6b2e');
  } else if (d.species === 'tiger') {
    ctx.strokeStyle = fur; ctx.lineWidth = 6 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 24 * u, headY + 36 * u);
    ctx.quadraticCurveTo(cx - 50 * u, headY + 34 * u, cx - 46 * u, headY + 10 * u); ctx.stroke();
    ctx.strokeStyle = '#26221f'; ctx.lineWidth = 3 * u;
    ctx.beginPath(); ctx.moveTo(cx - 49 * u, headY + 20 * u); ctx.lineTo(cx - 43 * u, headY + 18 * u); ctx.stroke();
  }
  // ears / headgear behind head
  if (d.species === 'monkey' || d.species === 'panda' || d.species === 'tiger') {
    const ear = d.species === 'panda' ? '#2b2b2b' : fur;
    circle(ctx, cx - 20 * u, headY - 14 * u, 10 * u, ear);
    circle(ctx, cx + 20 * u, headY - 14 * u, 10 * u, ear);
    if (d.species === 'monkey') { circle(ctx, cx - 20 * u, headY - 14 * u, 5 * u, muz); circle(ctx, cx + 20 * u, headY - 14 * u, 5 * u, muz); }
  }
  if (d.species === 'fox') {
    tri(ctx, cx - 22 * u, headY - 6 * u, cx - 14 * u, headY - 34 * u, cx - 2 * u, headY - 12 * u, fur);
    tri(ctx, cx + 22 * u, headY - 6 * u, cx + 14 * u, headY - 34 * u, cx + 2 * u, headY - 12 * u, fur);
    tri(ctx, cx - 17 * u, headY - 12 * u, cx - 13 * u, headY - 27 * u, cx - 6 * u, headY - 13 * u, '#5b3423');
    tri(ctx, cx + 17 * u, headY - 12 * u, cx + 13 * u, headY - 27 * u, cx + 6 * u, headY - 13 * u, '#5b3423');
  }
  if (d.species === 'frog') {
    circle(ctx, cx - 13 * u, headY - 22 * u, 8 * u, fur);
    circle(ctx, cx + 13 * u, headY - 22 * u, 8 * u, fur);
    circle(ctx, cx - 13 * u, headY - 23 * u, 4.5 * u, '#ffffff');
    circle(ctx, cx + 13 * u, headY - 23 * u, 4.5 * u, '#ffffff');
    circle(ctx, cx - 13 * u, headY - 23 * u, 2.2 * u, '#1c2b1c');
    circle(ctx, cx + 13 * u, headY - 23 * u, 2.2 * u, '#1c2b1c');
  }
  // head
  ellipse(ctx, cx, headY, 21 * u, 19 * u, fur);
  if (d.species === 'penguin') ellipse(ctx, cx, headY + 6 * u, 13 * u, 12 * u, '#ffffff');
  if (d.species === 'monkey') ellipse(ctx, cx, headY + 3 * u, 14 * u, 12 * u, muz);
  if (d.species === 'panda') {
    ellipse(ctx, cx - 8 * u, headY - 2 * u, 5 * u, 7 * u, '#2b2b2b');
    ellipse(ctx, cx + 8 * u, headY - 2 * u, 5 * u, 7 * u, '#2b2b2b');
  }
  if (d.species === 'tiger') {
    ctx.strokeStyle = '#26221f'; ctx.lineWidth = 3.4 * u; ctx.lineCap = 'round';
    for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(cx + dx * u, headY - 17 * u); ctx.lineTo(cx + dx * u, headY - 8 * u); ctx.stroke(); }
  }
  if (d.species === 'croc') {
    ellipse(ctx, cx, headY + 8 * u, 17 * u, 9 * u, muz);
    circle(ctx, cx - 8 * u, headY - 14 * u, 5 * u, fur);
    circle(ctx, cx + 8 * u, headY - 14 * u, 5 * u, fur);
    circle(ctx, cx - 8 * u, headY - 15 * u, 2.4 * u, '#fff6d8');
    circle(ctx, cx + 8 * u, headY - 15 * u, 2.4 * u, '#fff6d8');
    ctx.fillStyle = '#ffffff';
    for (let i = -2; i <= 2; i++) tri(ctx, cx + i * 7 * u - 2.4 * u, headY + 13 * u, cx + i * 7 * u + 2.4 * u, headY + 13 * u, cx + i * 7 * u, headY + 18 * u, '#ffffff');
  }
  if (d.species === 'turtle') {
    ellipse(ctx, cx, headY + 26 * u, 24 * u, 17 * u, '#3f7d4e'); // shell dome over seat
    ellipse(ctx, cx, headY + 24 * u, 15 * u, 11 * u, '#57a05e');
    ctx.strokeStyle = '#2e5c38'; ctx.lineWidth = 2.4 * u;
    ctx.beginPath(); ctx.ellipse(cx, headY + 24 * u, 15 * u, 11 * u, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // scarf / collar in accent colour — identity at a glance
  rr(ctx, cx - 16 * u, headY + 15 * u, 32 * u, 8 * u, 4 * u);
  ctx.fillStyle = d.accent; ctx.fill();
}

// drawKart: (x, y) is the ground contact centre; s is kart width in px.
export function drawKart(ctx, x, y, s, driver, opts = {}) {
  const u = s / 100;
  const lean = opts.lean || 0;
  const air = opts.air || 0;
  ctx.save();
  ctx.translate(x, y - air);
  if (opts.spin) ctx.rotate(Math.sin(opts.spin * 18) * 0.5);
  else if (lean) ctx.rotate(lean * 0.06);
  // shadow (stays on ground: drawn before air lift would be ideal; approximate with fade)
  ellipse(ctx, 0, air * 0.92, 52 * u, 9 * u, 'rgba(0,0,0,0.30)');
  // exhaust flames behind body
  const flame = opts.flame || 0;
  if (flame > 0) {
    drawFlame(ctx, -17 * u, -12 * u, (16 + flame * 13) * u, flame, opts.phase || 0);
    drawFlame(ctx, 17 * u, -12 * u, (16 + flame * 13) * u, flame, (opts.phase || 0) + 0.4);
  }
  // front wheels peeking out
  drawWheel(ctx, -40 * u, -16 * u, 15 * u, 24 * u, driver.accent);
  drawWheel(ctx, 40 * u, -16 * u, 15 * u, 24 * u, driver.accent);
  // chunky body
  rr(ctx, -38 * u, -46 * u, 76 * u, 34 * u, 12 * u);
  ctx.fillStyle = driver.kart; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.4 * u; ctx.stroke();
  rr(ctx, -38 * u, -46 * u, 76 * u, 11 * u, 6 * u);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  // side pods + stripe
  rr(ctx, -46 * u, -34 * u, 18 * u, 16 * u, 6 * u); ctx.fillStyle = driver.accent; ctx.fill();
  rr(ctx, 28 * u, -34 * u, 18 * u, 16 * u, 6 * u); ctx.fillStyle = driver.accent; ctx.fill();
  rr(ctx, -7 * u, -46 * u, 14 * u, 34 * u, 5 * u); ctx.fillStyle = driver.accent; ctx.fill();
  // seat back
  rr(ctx, -19 * u, -62 * u, 38 * u, 24 * u, 9 * u);
  ctx.fillStyle = '#33383f'; ctx.fill();
  rr(ctx, -19 * u, -62 * u, 38 * u, 8 * u, 5 * u); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
  // spoiler behind the driver (never across the face)
  rr(ctx, -34 * u, -50 * u, 8 * u, 14 * u, 3 * u); ctx.fillStyle = '#2b2f36'; ctx.fill();
  rr(ctx, 26 * u, -50 * u, 8 * u, 14 * u, 3 * u); ctx.fillStyle = '#2b2f36'; ctx.fill();
  rr(ctx, -43 * u, -57 * u, 86 * u, 10 * u, 5 * u); ctx.fillStyle = driver.accent; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2 * u; ctx.stroke();
  // driver
  drawAnimal(ctx, driver, 0, -66 * u, s);
  // arms to wheel
  ctx.strokeStyle = driver.fur; ctx.lineWidth = 8 * u; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14 * u, -52 * u); ctx.lineTo(-27 * u, -40 * u); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14 * u, -52 * u); ctx.lineTo(27 * u, -40 * u); ctx.stroke();
  // big rear wheels
  drawWheel(ctx, -42 * u, -20 * u, 24 * u, 42 * u, driver.accent);
  drawWheel(ctx, 42 * u, -20 * u, 24 * u, 42 * u, driver.accent);
  // exhaust pipes
  rr(ctx, -22 * u, -20 * u, 10 * u, 12 * u, 3 * u); ctx.fillStyle = '#9aa3ad'; ctx.fill();
  rr(ctx, 12 * u, -20 * u, 10 * u, 12 * u, 3 * u); ctx.fillStyle = '#9aa3ad'; ctx.fill();
  circle(ctx, -17 * u, -10 * u, 4.4 * u, '#22252b');
  circle(ctx, 17 * u, -10 * u, 4.4 * u, '#22252b');
  // number plate
  rr(ctx, -11 * u, -34 * u, 22 * u, 17 * u, 4 * u);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.8 * u; ctx.stroke();
  ctx.fillStyle = '#1d2126';
  ctx.font = `900 ${13 * u}px Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(opts.number ?? 1), 0, -25 * u);
  // shield orb
  if (opts.shield) {
    ctx.strokeStyle = 'rgba(120,220,255,0.9)'; ctx.lineWidth = 3.4 * u;
    ctx.fillStyle = 'rgba(120,220,255,0.16)';
    ctx.beginPath(); ctx.ellipse(0, -44 * u, 56 * u, 48 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  if (opts.label) {
    ctx.font = `900 ${Math.max(11, s * 0.13)}px Arial, sans-serif`;
    const w = ctx.measureText(opts.label).width + 14;
    const ly = y - air - s * 0.98 + (opts.labelDy || 0);
    const lx = x + (opts.labelDx || 0);
    rr(ctx, lx - w / 2, ly - 11, w, 22, 7);
    ctx.fillStyle = 'rgba(10,18,28,0.78)'; ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(opts.label, lx, ly + 1);
  }
}

export function drawCrate(ctx, x, y, s, type, phase = 0) {
  const u = s / 100;
  const bob = Math.sin(phase * 3 + x * 0.05) * 3 * u;
  ctx.save(); ctx.translate(x, y + bob);
  ellipse(ctx, 0, -bob + 2 * u, 34 * u, 7 * u, 'rgba(0,0,0,0.28)');
  if (type === 'boom') {
    rr(ctx, -30 * u, -58 * u, 60 * u, 58 * u, 7 * u);
    ctx.fillStyle = '#c22f2f'; ctx.fill();
    ctx.strokeStyle = '#5e1414'; ctx.lineWidth = 4 * u; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5 * u;
    ctx.beginPath(); ctx.moveTo(-30 * u, -58 * u); ctx.lineTo(30 * u, 0); ctx.moveTo(30 * u, -58 * u); ctx.lineTo(-30 * u, 0); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = `900 ${30 * u}px Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('💣', 0, -28 * u);
  } else {
    // glowing "?" crate — the pickup every kart racer must show
    const glow = ctx.createRadialGradient(0, -30 * u, 4 * u, 0, -30 * u, 52 * u);
    glow.addColorStop(0, 'rgba(255,217,77,0.75)'); glow.addColorStop(1, 'rgba(255,217,77,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -30 * u, 52 * u, 0, Math.PI * 2); ctx.fill();
    rr(ctx, -30 * u, -60 * u, 60 * u, 60 * u, 9 * u);
    ctx.fillStyle = '#ffb03a'; ctx.fill();
    ctx.strokeStyle = '#8a4d12'; ctx.lineWidth = 4.5 * u; ctx.stroke();
    rr(ctx, -30 * u, -60 * u, 60 * u, 14 * u, 7 * u); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
    ctx.strokeStyle = 'rgba(138,77,18,0.7)'; ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.moveTo(-30 * u, -30 * u); ctx.lineTo(30 * u, -30 * u); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#8a4d12'; ctx.lineWidth = 6 * u;
    ctx.font = `900 ${44 * u}px "Arial Black", Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeText('?', 0, -29 * u); ctx.fillText('?', 0, -29 * u);
  }
  ctx.restore();
}

export function drawMango(ctx, x, y, s, phase = 0) {
  const u = s / 100;
  const bob = Math.sin(phase * 4 + x * 0.08) * 3 * u;
  ctx.save(); ctx.translate(x, y + bob);
  ellipse(ctx, 0, -bob + 2 * u, 20 * u, 5 * u, 'rgba(0,0,0,0.25)');
  const g = ctx.createRadialGradient(-7 * u, -34 * u, 3 * u, 0, -24 * u, 30 * u);
  g.addColorStop(0, '#ffe066'); g.addColorStop(0.6, '#ffb03a'); g.addColorStop(1, '#e4572e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, -24 * u, 19 * u, 23 * u, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(138,77,18,0.55)'; ctx.lineWidth = 2.4 * u; ctx.stroke();
  ellipse(ctx, -7 * u, -36 * u, 6 * u, 9 * u, 'rgba(255,255,255,0.55)');
  // leaf + stem
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3.4 * u; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2 * u, -45 * u); ctx.quadraticCurveTo(6 * u, -52 * u, 11 * u, -53 * u); ctx.stroke();
  ellipse(ctx, 15 * u, -50 * u, 10 * u, 4.6 * u, '#3f9e4d');
  ctx.restore();
}

export function drawRocket(ctx, x, y, s, phase = 0) {
  const u = s / 100;
  ctx.save(); ctx.translate(x, y);
  drawFlame(ctx, 0, 6 * u, 34 * u, 2, phase);
  rr(ctx, -11 * u, -34 * u, 22 * u, 42 * u, 10 * u);
  ctx.fillStyle = '#e8edf2'; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.4 * u; ctx.stroke();
  tri(ctx, -11 * u, -28 * u, 11 * u, -28 * u, 0, -52 * u, '#c22f2f');
  tri(ctx, -11 * u, 2 * u, -24 * u, 16 * u, -11 * u, 12 * u, '#c22f2f');
  tri(ctx, 11 * u, 2 * u, 24 * u, 16 * u, 11 * u, 12 * u, '#c22f2f');
  circle(ctx, 0, -16 * u, 6 * u, '#57c8ff');
  ctx.restore();
}
