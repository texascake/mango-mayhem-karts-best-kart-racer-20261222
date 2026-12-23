// hud.js — readable panels and labels: every important number sits on a dark chip
// so it survives being shrunk to thumbnail size. Buttons mirror the mouse controls.

import { ITEMS, TRACKS, fmtTime } from './data.js';
import { playerLap, playerPosition, slideTier, SLIDE_TIERS } from './engine.js';
import { BUTTONS, buttonAt } from './input.js';
import { drawMango } from './karts.js';

export function chip(ctx, x, y, w, h, fill = 'rgba(10,18,28,0.82)') {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; ctx.stroke();
}
export function text(ctx, str, x, y, size, color = '#ffffff', align = 'left', weight = 900) {
  ctx.font = `${weight} ${size}px "Arial Black", Arial, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
export function banner(ctx, b, now) {
  if (!b || now > b.until) return;
  const w = Math.max(400, b.text.length * 17.5 + 64);
  chip(ctx, 640 - w / 2, 116, w, 68, 'rgba(10,18,28,0.9)');
  text(ctx, b.text, 640, 141, 27, b.color, 'center');
  if (b.sub) text(ctx, b.sub, 640, 167, 15, '#ffffff', 'center', 700);
}

export function drawButtons(ctx, input, show = true) {
  if (!show) return;
  for (const b of BUTTONS) {
    const active = input[b.id] || (input.mouse.down && buttonAt(input.mouse.x, input.mouse.y) === b);
    chip(ctx, b.x, b.y, b.w, b.h, active ? 'rgba(228,87,46,0.95)' : 'rgba(10,18,28,0.9)');
    text(ctx, b.label, b.x + b.w / 2, b.y + 24, b.label.length > 3 ? 17 : 24, '#ffffff', 'center');
    text(ctx, b.sub, b.x + b.w / 2, b.y + 48, 11, 'rgba(255,255,255,0.85)', 'center', 700);
  }
}

export function drawRaceHud(ctx, state, input, opts = {}) {
  const p = state.player;
  const lap = playerLap(state);
  const pos = playerPosition(state);
  // lap + position (brief nouns, top-left, huge)
  chip(ctx, 14, 12, 252, 76);
  text(ctx, `LAP ${lap}/${state.track.laps}`, 30, 38, 30, '#ffd94d');
  text(ctx, `POS ${pos}/8`, 30, 70, 22, '#ffffff');
  text(ctx, fmtTime(state.time), 252, 70, 19, '#bfe6f7', 'right', 700);
  // track name top-centre
  const nameW = state.track.name.length * 15 + 44;
  chip(ctx, 640 - nameW / 2, 12, nameW, 40);
  text(ctx, state.track.name, 640, 33, 20, '#ffffff', 'center');
  // speed top-right
  chip(ctx, 1014, 12, 252, 76);
  text(ctx, `${Math.round(p.speed)}`, 1236, 40, 38, p.boostT > 0 ? '#57c8ff' : '#ffffff', 'right');
  text(ctx, 'km/h', 1236, 72, 15, 'rgba(255,255,255,0.85)', 'right', 700);
  if (p.boostT > 0) text(ctx, `BOOST +${p.boostBonus}`, 1030, 70, 16, '#57c8ff');
  // fruit meter bottom-left above buttons
  chip(ctx, 14, 316, 300, 72);
  drawMango(ctx, 44, 372, 62, state.time);
  text(ctx, `FRUIT ${p.fruit}/10`, 76, 340, 24, p.fruit === 10 ? '#ffd94d' : '#ffffff');
  text(ctx, p.fruit === 10 ? '= BOOST +20% TOP SPEED' : `+${p.fruit * 2}% top speed · hit = −3`, 76, 368, 14.5, '#b6ff8a', 'left', 700);
  // item box bottom-right above buttons
  chip(ctx, 966, 316, 300, 72, p.item ? 'rgba(90,52,8,0.9)' : 'rgba(10,18,28,0.82)');
  if (p.item) {
    text(ctx, `? CRATE: ${ITEMS[p.item].label}`, 1116, 340, 20, '#ffb03a', 'center');
    text(ctx, 'press K / ? ITEM to use', 1116, 368, 14.5, '#ffffff', 'center', 700);
  } else {
    text(ctx, '? CRATE: — empty —', 1116, 340, 20, 'rgba(255,255,255,0.75)', 'center');
    text(ctx, 'drive through a ? crate', 1116, 368, 14.5, 'rgba(255,255,255,0.8)', 'center', 700);
  }
  if (p.shield) text(ctx, '🫧 SHIELD ORB ACTIVE', 1116, 300, 16, '#8fdcff', 'center');
  // power-slide turbo meter, top-centre under the track name (never hides the kart)
  const tier = slideTier(p.slideCharge);
  chip(ctx, 430, 56, 420, 54);
  text(ctx, p.sliding || p.slideCharge > 0 ? `POWER SLIDE ${tier ? 'TIER ' + tier + ' · release = +' + SLIDE_TIERS[tier - 1].bonus + ' km/h' : 'CHARGING…'}` : 'POWER SLIDE — hold SHIFT + steer',
    640, 72, 15.5, tier === 3 ? '#57c8ff' : '#ffd94d', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.roundRect(448, 86, 384, 15, 8); ctx.fill();
  const fillW = 384 * Math.min(1, p.slideCharge / 100);
  if (fillW > 4) {
    ctx.fillStyle = tier === 3 ? '#57c8ff' : tier === 2 ? '#ff9a2e' : '#ffd94d';
    ctx.beginPath(); ctx.roundRect(448, 86, fillW, 15, 8); ctx.fill();
  }
  for (const t of SLIDE_TIERS) {
    const x = 448 + 384 * t.charge / 100;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1.5, 84, 3, 19);
  }
  drawButtons(ctx, input, opts.buttons !== false);
  banner(ctx, state.banner, state.time);
  if (state.countdown > 0) {
    const n = Math.ceil(state.countdown - 0.2);
    text(ctx, n > 0 ? String(n) : 'GO!', 640, 220, 92, '#ffd94d', 'center');
    text(ctx, 'hold ↑ GAS · SHIFT+steer = POWER SLIDE', 640, 282, 20, '#ffffff', 'center', 700);
  }
}

export function statBars(ctx, driver, x, y, w) {
  const rows = [['SPEED', driver.speed, '#ff7a45'], ['ACCEL', driver.accel, '#ffd94d'], ['TURN', driver.turn, '#57c8ff']];
  rows.forEach(([label, value, color], i) => {
    const ry = y + i * 30;
    text(ctx, label, x, ry + 8, 14, '#ffffff');
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.roundRect(x + 74, ry, w - 118, 16, 8); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x + 74, ry, (w - 118) * value / 10, 16, 8); ctx.fill();
    text(ctx, `${value}/10`, x + w, ry + 8, 14, '#ffffff', 'right');
  });
}

export function trackCards(ctx, x, y, w, selected = 0, mouse = null) {
  const cardW = (w - 12) / 2, cardH = 62;
  const rects = [];
  TRACKS.forEach((track, i) => {
    const cx = x + (i % 2) * (cardW + 12);
    const cy = y + Math.floor(i / 2) * (cardH + 10);
    rects.push({ x: cx, y: cy, w: cardW, h: cardH, index: i });
    const hover = mouse && mouse.x >= cx && mouse.x <= cx + cardW && mouse.y >= cy && mouse.y <= cy + cardH;
    chip(ctx, cx, cy, cardW, cardH, i === selected ? 'rgba(228,87,46,0.92)' : hover ? 'rgba(40,60,84,0.92)' : 'rgba(10,18,28,0.82)');
    // mini road swatch
    ctx.fillStyle = track.ground; ctx.beginPath(); ctx.roundRect(cx + 8, cy + 8, 44, 46, 7); ctx.fill();
    ctx.fillStyle = track.road;
    ctx.beginPath();
    ctx.moveTo(cx + 22, cy + 54); ctx.lineTo(cx + 38, cy + 54); ctx.lineTo(cx + 33, cy + 8); ctx.lineTo(cx + 27, cy + 8);
    ctx.closePath(); ctx.fill();
    text(ctx, `${i + 1}. ${track.short}`, cx + 60, cy + 20, 14, '#ffffff');
    text(ctx, `${track.laps} laps · ${(track.lapM / 1000).toFixed(2)} km`, cx + 60, cy + 42, 12, 'rgba(255,255,255,0.85)', 'left', 700);
  });
  return rects;
}
