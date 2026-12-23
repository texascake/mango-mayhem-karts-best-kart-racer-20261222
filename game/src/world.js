// world.js — pseudo-3D road, themed scenery and track furniture (arches, ramps, lines).
// One projection drives road, props, crates, fruit and rival karts so everything sits on the track.

export const W = 1280, H = 480, HORIZON = 172;

// Project a point dz metres ahead, lane -1..1 across the road (props use |lane| > 1).
export function project(dz, lane, cam = {}) {
  const p = 1 / (1 + Math.max(0, dz) * 0.042);
  const curve = cam.curve || 0;
  const playerX = cam.playerX || 0;
  const cx = W / 2 + curve * Math.pow(Math.max(0, dz), 1.65) * 0.06 - playerX * 430 * p;
  const half = 452 * p;
  return { x: cx + lane * half, y: HORIZON + (H - HORIZON) * p, p, half, cx };
}

function poly(ctx, pts, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}

function drawBackdrop(ctx, track, cam) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 30);
  g.addColorStop(0, track.sky[0]); g.addColorStop(1, track.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, HORIZON + 30);
  const shift = -(cam.dist || 0) * 0.6 - (cam.curve || 0) * 120;
  ctx.fillStyle = track.far;
  if (track.theme === 'jungle') {
    // ruined stepped temple + canopy humps
    for (let i = -1; i < 7; i++) {
      const x = ((i * 240 + shift * 0.4) % 1500 + 1500) % 1500 - 110;
      ctx.beginPath(); ctx.ellipse(x, HORIZON + 6, 150, 62, 0, Math.PI, 0); ctx.fill();
    }
    // stepped ruin silhouette on the horizon, right of the road
    const tx = 905 - (cam.curve || 0) * 40;
    ctx.fillStyle = '#7e7462';
    ctx.fillRect(tx, 96, 170, 80); ctx.fillRect(tx + 26, 72, 118, 28); ctx.fillRect(tx + 56, 50, 58, 26);
    ctx.fillStyle = '#2e7d5b'; ctx.fillRect(tx, 90, 170, 10); ctx.fillRect(tx + 26, 66, 118, 9); ctx.fillRect(tx + 56, 44, 58, 9);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(tx + 72, 124, 28, 52);
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(318, 46, 27, 0, Math.PI * 2); ctx.fill();
  } else if (track.theme === 'ice') {
    for (let i = -1; i < 8; i++) {
      const x = ((i * 210 + shift * 0.4) % 1500 + 1500) % 1500 - 110;
      poly(ctx, [[x, HORIZON + 8], [x + 70, 52 + (i % 3) * 22], [x + 150, HORIZON + 8]], i % 2 ? '#a8d8f0' : track.far);
      poly(ctx, [[x + 52, 84 + (i % 3) * 22], [x + 70, 52 + (i % 3) * 22], [x + 92, 84 + (i % 3) * 22]], '#ffffff');
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 46; i++) {
      const x = (i * 173 + ((cam.dist || 0) * 2) % 173) % W, y = (i * 61) % 150;
      ctx.fillRect(x, y, 3, 3);
    }
  } else if (track.theme === 'castle') {
    ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.arc(1130, 56, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = track.far;
    for (const [x, w, h] of [[60, 130, 150], [250, 90, 104], [880, 110, 128], [1060, 150, 168]]) {
      const bx = x + shift * 0.12;
      ctx.fillRect(bx, HORIZON - h, w, h + 8);
      for (let b = 0; b < w / 22; b++) ctx.fillRect(bx + b * 22, HORIZON - h - 16, 13, 18);
      poly(ctx, [[bx - 8, HORIZON - h - 14], [bx + w / 2, HORIZON - h - 62], [bx + w + 8, HORIZON - h - 14]], '#7a2e4d');
      ctx.fillStyle = '#ffd94d';
      ctx.fillRect(bx + w * 0.3, HORIZON - h + 34, 11, 17); ctx.fillRect(bx + w * 0.62, HORIZON - h + 58, 11, 17);
      ctx.fillStyle = track.far;
    }
  } else { // sewer / drain
    for (let i = -1; i < 6; i++) {
      const x = ((i * 280 + shift * 0.4) % 1500 + 1500) % 1500 - 110;
      ctx.fillRect(x, 26, 196, HORIZON - 18);
      ctx.beginPath(); ctx.ellipse(x + 98, 96, 62, 62, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#16241d'; ctx.fill();
      ctx.strokeStyle = '#7fae8f'; ctx.lineWidth = 9; ctx.stroke();
      ctx.fillStyle = track.far;
    }
    ctx.fillStyle = 'rgba(160,255,200,0.5)';
    for (let i = 0; i < 22; i++) ctx.fillRect((i * 211) % W, 20 + (i * 47) % 130, 3, 9);
  }
}

function drawProp(ctx, track, x, y, s, kind) {
  const u = s / 100;
  if (s < 7) return;
  if (track.theme === 'jungle') {
    if (kind % 3 === 0) { // stone ruin pillar with vines
      ctx.fillStyle = '#9a8f7a'; ctx.fillRect(x - 13 * u, y - 92 * u, 26 * u, 92 * u);
      ctx.fillStyle = '#7e7462'; ctx.fillRect(x - 17 * u, y - 100 * u, 34 * u, 12 * u);
      ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.moveTo(x - 12 * u, y - 96 * u); ctx.quadraticCurveTo(x + 14 * u, y - 60 * u, x - 8 * u, y - 24 * u); ctx.stroke();
    } else { // palm / canopy tree
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 9 * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8 * u, y - 52 * u, x + 16 * u, y - 84 * u); ctx.stroke();
      ctx.fillStyle = kind % 2 ? '#2e9e57' : '#37b24d';
      for (let i = 0; i < 5; i++) {
        const a = -2.6 + i * 0.65;
        ctx.beginPath();
        ctx.ellipse(x + 16 * u + Math.cos(a) * 30 * u, y - 88 * u + Math.sin(a) * 15 * u, 30 * u, 10 * u, a * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffb03a';
      ctx.beginPath(); ctx.arc(x + 8 * u, y - 76 * u, 6 * u, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 24 * u, y - 72 * u, 5 * u, 0, Math.PI * 2); ctx.fill();
    }
  } else if (track.theme === 'ice') {
    if (kind % 3 === 0) { // crystal cluster
      poly(ctx, [[x - 20 * u, y], [x - 6 * u, y - 74 * u], [x + 6 * u, y]], '#8fd8f7');
      poly(ctx, [[x, y], [x + 16 * u, y - 52 * u], [x + 28 * u, y]], '#c9f2ff');
      poly(ctx, [[x - 6 * u, y - 74 * u], [x + 2 * u, y - 40 * u], [x + 6 * u, y]], 'rgba(255,255,255,0.65)');
    } else { // snowy pine
      ctx.fillStyle = '#5b4632'; ctx.fillRect(x - 4 * u, y - 26 * u, 8 * u, 26 * u);
      for (let i = 0; i < 3; i++) {
        const w = (46 - i * 11) * u, ty = y - (24 + i * 30) * u;
        poly(ctx, [[x - w / 2, ty], [x, ty - 40 * u], [x + w / 2, ty]], '#1f6e5e');
        poly(ctx, [[x - w * 0.22, ty - 24 * u], [x, ty - 40 * u], [x + w * 0.22, ty - 24 * u]], '#ffffff');
      }
    }
  } else if (track.theme === 'castle') {
    if (kind % 3 === 0) { // torch post
      ctx.fillStyle = '#3a3230'; ctx.fillRect(x - 4 * u, y - 66 * u, 8 * u, 66 * u);
      const g = ctx.createRadialGradient(x, y - 76 * u, 2 * u, x, y - 76 * u, 30 * u);
      g.addColorStop(0, 'rgba(255,200,80,0.95)'); g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 76 * u, 30 * u, 0, Math.PI * 2); ctx.fill();
      poly(ctx, [[x - 8 * u, y - 64 * u], [x + 8 * u, y - 64 * u], [x, y - 92 * u]], '#ff9a2e');
      poly(ctx, [[x - 4 * u, y - 64 * u], [x + 4 * u, y - 64 * u], [x, y - 82 * u]], '#fff3c9');
    } else { // battlement wall block + banner
      ctx.fillStyle = '#6a5a72'; ctx.fillRect(x - 30 * u, y - 62 * u, 60 * u, 62 * u);
      ctx.fillStyle = '#57485f';
      for (let b = 0; b < 3; b++) ctx.fillRect(x - 30 * u + b * 22 * u, y - 76 * u, 14 * u, 16 * u);
      ctx.fillStyle = kind % 2 ? '#c22f2f' : '#2e5aa8';
      ctx.fillRect(x - 11 * u, y - 58 * u, 22 * u, 34 * u);
      poly(ctx, [[x - 11 * u, y - 24 * u], [x + 11 * u, y - 24 * u], [x, y - 14 * u]], kind % 2 ? '#c22f2f' : '#2e5aa8');
      ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(x, y - 44 * u, 6 * u, 0, Math.PI * 2); ctx.fill();
    }
  } else { // sewer pipes + valves
    if (kind % 3 === 0) {
      ctx.strokeStyle = '#7fae8f'; ctx.lineWidth = 15 * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 58 * u); ctx.quadraticCurveTo(x, y - 78 * u, x + 24 * u, y - 78 * u); ctx.stroke();
      ctx.strokeStyle = '#c22f2f'; ctx.lineWidth = 5 * u;
      ctx.beginPath(); ctx.arc(x + 2 * u, y - 44 * u, 12 * u, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 10 * u, y - 44 * u); ctx.lineTo(x + 14 * u, y - 44 * u); ctx.stroke();
    } else {
      ctx.fillStyle = '#5e7a6a'; ctx.fillRect(x - 26 * u, y - 44 * u, 52 * u, 44 * u);
      ctx.fillStyle = '#476355'; ctx.fillRect(x - 26 * u, y - 44 * u, 52 * u, 10 * u);
      ctx.fillStyle = '#ffd94d';
      for (let i = 0; i < 4; i++) ctx.fillRect(x - 20 * u + i * 12 * u, y - 26 * u, 7 * u, 14 * u);
    }
  }
}

// Road + ground + props. cam: {dist, curve, playerX}. opts: {finishDz, gridDz, shortcutDz, rampDz}
export function drawRoad(ctx, track, cam, opts = {}) {
  drawBackdrop(ctx, track, cam);
  // ground base
  ctx.fillStyle = track.ground; ctx.fillRect(0, HORIZON, W, H - HORIZON);
  const segLen = 14, segs = 22;
  const baseSeg = Math.floor((cam.dist || 0) / segLen);
  // far to near strips
  for (let i = segs - 1; i >= 0; i--) {
    const dz0 = i * segLen - ((cam.dist || 0) % segLen);
    const dz1 = dz0 + segLen;
    const a = project(Math.max(0, dz0), 0, cam);
    const b = project(dz1, 0, cam);
    const alt = ((baseSeg + i) % 2 + 2) % 2 === 0;
    // ground band (gives speed)
    ctx.fillStyle = alt ? track.ground : track.groundAlt;
    ctx.fillRect(0, b.y, W, a.y - b.y + 1);
    // rumble edges
    poly(ctx, [[a.cx - a.half * 1.14, a.y], [a.cx + a.half * 1.14, a.y], [b.cx + b.half * 1.14, b.y], [b.cx - b.half * 1.14, b.y]],
      alt ? track.edge : track.edgeAlt);
    // road surface
    poly(ctx, [[a.cx - a.half, a.y], [a.cx + a.half, a.y], [b.cx + b.half, b.y], [b.cx - b.half, b.y]],
      alt ? track.road : track.roadAlt);
    // centre dashes
    if (alt) {
      const dw0 = a.half * 0.035, dw1 = b.half * 0.035;
      poly(ctx, [[a.cx - dw0, a.y], [a.cx + dw0, a.y], [b.cx + dw1, b.y], [b.cx - dw1, b.y]], track.line);
    }
    // side props on this segment
    if (i % 2 === 0) {
      const laneL = -1.55 - ((baseSeg + i) % 3) * 0.28;
      const laneR = 1.55 + ((baseSeg + i + 1) % 3) * 0.28;
      const pl = project(dz0 + 6, laneL, cam);
      const pr = project(dz0 + 6, laneR, cam);
      drawProp(ctx, track, pl.x, pl.y, 300 * pl.p, baseSeg + i);
      drawProp(ctx, track, pr.x, pr.y, 300 * pr.p, baseSeg + i + 5);
    }
  }
  if (opts.rampDz != null) drawRamp(ctx, track, cam, opts.rampDz, opts.rampLane ?? 0);
  if (opts.shortcutDz != null) drawShortcutArch(ctx, track, cam, opts.shortcutDz, opts.shortcutLane ?? 0.85);
  if (opts.finishDz != null) drawCheckeredLine(ctx, cam, opts.finishDz);
  if (opts.gridDz != null) drawCheckeredLine(ctx, cam, opts.gridDz);
}

export function drawCheckeredLine(ctx, cam, dz) {
  const a = project(Math.max(0, dz), 0, cam);
  const b = project(dz + 7, 0, cam);
  const cols = 10;
  for (let r = 0; r < 2; r++) {
    const y0 = r === 0 ? a.y : (a.y + b.y) / 2;
    const y1 = r === 0 ? (a.y + b.y) / 2 : b.y;
    const cx0 = r === 0 ? a.cx : (a.cx + b.cx) / 2;
    const cx1 = r === 0 ? (a.cx + b.cx) / 2 : b.cx;
    const h0 = r === 0 ? a.half : (a.half + b.half) / 2;
    const h1 = r === 0 ? (a.half + b.half) / 2 : b.half;
    for (let c = 0; c < cols; c++) {
      const t0 = -1 + (c * 2) / cols, t1 = -1 + ((c + 1) * 2) / cols;
      poly(ctx, [
        [cx0 + t0 * h0, y0], [cx0 + t1 * h0, y0],
        [cx1 + t1 * h1, y1], [cx1 + t0 * h1, y1],
      ], (c + r) % 2 ? '#1d2126' : '#ffffff');
    }
  }
}

export function drawShortcutArch(ctx, track, cam, dz, lane) {
  const base = project(dz, lane, cam);
  const s = 280 * base.p;
  if (s < 16) return;
  const u = s / 100;
  const topY = base.y - 118 * u;
  // posts + arch beam
  ctx.fillStyle = track.theme === 'castle' ? '#57485f' : track.theme === 'ice' ? '#bfe6f7' : '#6b4a2a';
  ctx.fillRect(base.x - 52 * u, topY, 13 * u, base.y - topY);
  ctx.fillRect(base.x + 39 * u, topY, 13 * u, base.y - topY);
  ctx.fillRect(base.x - 60 * u, topY - 16 * u, 120 * u, 20 * u);
  // chevron sign
  ctx.fillStyle = '#123524'; ctx.fillRect(base.x - 58 * u, topY - 46 * u, 116 * u, 30 * u);
  ctx.strokeStyle = '#7ed957'; ctx.lineWidth = 3 * u; ctx.strokeRect(base.x - 58 * u, topY - 46 * u, 116 * u, 30 * u);
  ctx.fillStyle = '#b6ff8a';
  ctx.font = `900 ${19 * u}px "Arial Black", Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('SHORTCUT »', base.x, topY - 30 * u);
  // glowing shortcut lane strip
  const near = project(Math.max(0, dz - 26), lane, cam);
  poly(ctx, [
    [near.x - near.half * 0.34, near.y], [near.x + near.half * 0.34, near.y],
    [base.x + base.half * 0.34, base.y], [base.x - base.half * 0.34, base.y],
  ], 'rgba(126,217,87,0.4)');
}

export function drawRamp(ctx, track, cam, dz, lane) {
  const base = project(dz, lane, cam);
  const s = 300 * base.p;
  if (s < 14) return;
  const u = s / 100;
  poly(ctx, [
    [base.x - 46 * u, base.y], [base.x + 46 * u, base.y],
    [base.x + 34 * u, base.y - 34 * u], [base.x - 34 * u, base.y - 34 * u],
  ], '#e4572e');
  poly(ctx, [
    [base.x - 34 * u, base.y - 34 * u], [base.x + 34 * u, base.y - 34 * u],
    [base.x + 34 * u, base.y - 42 * u], [base.x - 34 * u, base.y - 42 * u],
  ], '#ffb03a');
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${17 * u}px "Arial Black", Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('▲ BIG AIR ▲', base.x, base.y - 17 * u);
}
