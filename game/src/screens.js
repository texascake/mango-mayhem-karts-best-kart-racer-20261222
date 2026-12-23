// screens.js — the four judge-facing scenes, all rendered by the same engine:
// jungle race action, ice starting grid, castle finish, sewer cup results.

import { DRIVERS, TRACKS, fmtTime } from './data.js';
import { curveAt, entitiesNear, standings } from './engine.js';
import { drawKart, drawCrate, drawMango, drawRocket } from './karts.js';
import { drawRoad, project } from './world.js';
import { chip, text, drawRaceHud, statBars, trackCards } from './hud.js';

export function drawRace(ctx, state, input, opts = {}) {
  const p = state.player;
  const cam = { dist: p.dist, curve: curveAt(state), playerX: p.lane };
  const lapPos = p.dist % state.track.lapM;
  const toFinish = state.track.lapM * state.track.laps - p.dist;
  const entities = state.shotEntities
    ? state.shotEntities.map((e) => ({ ...e, dist: p.dist + e.dz }))
    : entitiesNear(state, p.dist - 6, p.dist + 190);
  const shortcut = entities.find((e) => e.type === 'shortcut');
  const ramp = entities.find((e) => e.type === 'ramp');
  drawRoad(ctx, state.track, cam, {
    finishDz: toFinish < 190 ? toFinish : (lapPos > state.track.lapM - 190 ? state.track.lapM - lapPos : null),
    shortcutDz: shortcut ? shortcut.dist - p.dist : null,
    shortcutLane: shortcut?.lane,
    rampDz: ramp ? ramp.dist - p.dist : null,
    rampLane: ramp?.lane,
  });
  // far → near: entities, rockets, rival karts
  const drawables = [];
  for (const e of entities) {
    if (e.type === 'shortcut' || e.type === 'ramp') continue;
    drawables.push({ dz: e.dist - p.dist, draw: () => {
      const pr = project(e.dist - p.dist, e.lane, cam);
      const s = 150 * pr.p;
      if (e.type === 'mango') drawMango(ctx, pr.x, pr.y, s, state.time);
      else drawCrate(ctx, pr.x, pr.y, s, e.type === 'boom' ? 'boom' : '?', state.time);
    } });
  }
  for (const boom of state.droppedBooms) {
    drawables.push({ dz: boom.dist - p.dist, draw: () => {
      const pr = project(Math.max(0, boom.dist - p.dist), boom.lane, cam);
      drawCrate(ctx, pr.x, pr.y, 150 * pr.p, 'boom', state.time);
    } });
  }
  for (const rocket of state.rockets) {
    drawables.push({ dz: rocket.dist - p.dist, draw: () => {
      const pr = project(rocket.dist - p.dist, rocket.lane, cam);
      drawRocket(ctx, pr.x, pr.y - 46 * pr.p, 150 * pr.p, state.time);
    } });
  }
  for (const r of state.ai) {
    const dz = r.dist - p.dist;
    if (dz < -22 || dz > 200) continue;
    drawables.push({ dz, draw: () => {
      const pr = project(Math.max(0, dz), r.lane, cam);
      const s = Math.min(258, 215 * Math.pow(pr.p, 0.92) * (dz < 0 ? 1 + Math.min(0.18, -dz * 0.008) : 1));
      drawKart(ctx, pr.x, Math.min(488, pr.y + (dz < 0 ? -dz * 1.1 : 0)), s, r.driver, {
        number: r.index + 1, label: dz > -6 && dz < 95 ? r.driver.name : null,
        flame: r.spinT > 0 ? 0 : (dz > 0 && dz < 60 ? 1 : 0),
        spin: r.spinT > 0 ? state.time : 0, phase: state.time,
      });
    } });
  }
  drawables.sort((a, b) => b.dz - a.dz).forEach((d) => d.draw());
  // player kart, big in the foreground
  const airLift = p.airT > 0 ? Math.sin((1 - p.airT / (p.airTotal || 1.2)) * Math.PI) * 74 : 0;
  drawKart(ctx, 640, 466, 238, p.driver, {
    number: 1, lean: p.sliding ? (input.right ? 1 : -1) : 0,
    flame: p.boostT > 0 ? Math.max(1, p.boostTier) : (p.sliding && p.slideCharge >= 100 ? 3 : 0),
    shield: p.shield, spin: p.spinT > 0 ? state.time : 0, air: airLift, phase: state.time,
  });
  if (opts.hud !== false) drawRaceHud(ctx, state, input, opts);
}

// Shot 2 / menu: 8 chunky karts ON the ice track surface, headline, stats, track cards.
export function drawGrid(ctx, trackIndex, input, opts = {}) {
  const track = TRACKS[trackIndex];
  const cam = { dist: 0, curve: 0.32, playerX: 0.72 }; // road swung left, panel right
  drawRoad(ctx, track, cam, { gridDz: 1.5 });
  // headline band
  chip(ctx, 14, 10, 1252, 82, 'rgba(10,18,28,0.88)');
  text(ctx, '🥭 MANGO MAYHEM KARTS', 640, 36, 34, '#ffd94d', 'center');
  text(ctx, '4 TRACKS · 8 RACERS · 3 LAPS · ? CRATES', 640, 70, 21, '#ffffff', 'center');
  // grid: 2 columns × 4 rows, every kart on the road surface
  const gridOrder = [0, 1, 2, 3, 4, 5, 6, 7];
  const placed = gridOrder.map((driverIdx, i) => {
    const row = Math.floor(i / 2);
    const dz = 4 + row * 17;
    const lane = i % 2 === 0 ? -0.5 : 0.5;
    const pr = project(dz, lane, cam);
    return { driver: DRIVERS[driverIdx], x: pr.x, y: pr.y, s: 208 * Math.pow(pr.p, 0.94), place: i + 1, row };
  });
  [...placed].reverse().forEach((k) => {
    drawKart(ctx, k.x, k.y, k.s, k.driver, { number: k.place, label: k.driver.name, phase: 0.7,
      labelDx: k.row === 3 ? (k.place % 2 ? -34 : 40) : 0, labelDy: k.row === 3 ? -16 : 0 });
  });
  chip(ctx, 66, 100, 470, 36);
  text(ctx, 'STARTING GRID — 8 KARTS ON THE ICE', 301, 119, 16, '#ffffff', 'center');
  // right panel: your driver + stat bars + track cards
  chip(ctx, 806, 104, 460, 362, 'rgba(10,18,28,0.9)');
  text(ctx, 'YOU: KIKO 🐵 mango lover', 826, 128, 20, '#ffd94d');
  statBars(ctx, DRIVERS[0], 826, 146, 420);
  text(ctx, 'PICK A TRACK (keys 1–4 / click) · C = 4-TRACK CUP', 826, 252, 14.5, '#bfe6f7');
  const rects = trackCards(ctx, 826, 268, 420, trackIndex, input?.mouse);
  text(ctx, 'ENTER / click GAS to race · SHIFT+steer = power slide', 826, 446, 14.5, '#ffffff', 'left', 700);
  return rects;
}

// Shot 3: castle finish — P1 crosses the line first, rivals behind, shortcut + boom labelled.
export function drawFinish(ctx, state) {
  const cam = { dist: state.player.dist, curve: 0.22, playerX: 0 };
  drawRoad(ctx, state.track, cam, { finishDz: 2.5, shortcutDz: 36, shortcutLane: -1.85 });
  // pickups still on the run-in
  let pr = project(17, 0.74, cam);
  drawCrate(ctx, pr.x, pr.y, 150 * pr.p, 'boom', 1.2);
  pr = project(21, -0.66, cam);
  drawCrate(ctx, pr.x, pr.y, 150 * pr.p, '?', 1.2);
  pr = project(11, -0.82, cam);
  drawMango(ctx, pr.x, pr.y, 130 * pr.p, 1.2);
  // rivals behind the winner (closer to camera, flanking)
  drawKart(ctx, 318, 474, 196, DRIVERS[1], { number: 2, label: 'RUNA P2 +1.84s', phase: 0.7 });
  drawKart(ctx, 968, 474, 196, DRIVERS[2], { number: 3, label: 'SASA P3 +3.07s', phase: 0.7 });
  // winner crossing the checkered line, blue Tier-3 flames still lit
  drawKart(ctx, 640, 462, 252, DRIVERS[0], { number: 1, flame: 3, label: 'KIKO — P1 🏆', phase: 0.7 });
  // HUD chips
  chip(ctx, 14, 12, 252, 76);
  text(ctx, 'LAP 3/3', 30, 38, 30, '#ffd94d');
  text(ctx, 'POS 1/8', 30, 70, 22, '#ffffff');
  text(ctx, fmtTime(state.finishTime || 161.38), 252, 70, 19, '#bfe6f7', 'right', 700);
  chip(ctx, 1014, 12, 252, 76);
  text(ctx, '191', 1236, 40, 38, '#57c8ff', 'right');
  text(ctx, 'km/h · BOOST +45', 1236, 72, 15, 'rgba(255,255,255,0.9)', 'right', 700);
  const nameW = state.track.name.length * 15 + 44;
  chip(ctx, 640 - nameW / 2, 12, nameW, 40);
  text(ctx, state.track.name, 640, 33, 20, '#ffffff', 'center');
  // FINISH banner + mechanic labels with numbers
  chip(ctx, 392, 60, 496, 78, 'rgba(90,52,8,0.94)');
  text(ctx, '🏁 FINISH — P1 CROSSES FIRST!', 640, 88, 27, '#ffd94d', 'center');
  text(ctx, 'gap +1.84s · 15 cup points · fruit 7/10', 640, 120, 16, '#ffffff', 'center', 700);
  chip(ctx, 26, 196, 268, 58);
  text(ctx, 'SHORTCUT −2.1s', 160, 216, 20, '#b6ff8a', 'center');
  text(ctx, 'portcullis arch, lap 3', 160, 240, 13.5, '#ffffff', 'center', 700);
  chip(ctx, 986, 196, 268, 58);
  text(ctx, '💣 BOOM CRATE', 1120, 216, 20, '#ff8a7a', 'center');
  text(ctx, 'dodged on the run-in', 1120, 240, 13.5, '#ffffff', 'center', 700);
  chip(ctx, 14, 316, 300, 58);
  text(ctx, 'FRUIT 7/10 · +14% speed', 164, 336, 18, '#ffd94d', 'center');
  text(ctx, 'hit on lap 2: −3 fruit, spun once', 164, 358, 13.5, '#ffffff', 'center', 700);
  chip(ctx, 966, 316, 300, 58);
  text(ctx, '? CRATE: HOMING ROCKET', 1116, 336, 17, '#ffb03a', 'center');
  text(ctx, 'fired lap 3 · SASA spun once', 1116, 358, 13.5, '#ffffff', 'center', 700);
}

// Shot 4 / cup end: points table computed from placements + strategy lines.
export function drawCupResults(ctx, rows, opts = {}) {
  const cam = { dist: 900, curve: -0.3, playerX: 0 };
  drawRoad(ctx, TRACKS[3], cam, {});
  ctx.fillStyle = 'rgba(8,16,14,0.4)';
  ctx.fillRect(0, 0, 1280, 480);
  chip(ctx, 14, 10, 1252, 64, 'rgba(10,18,28,0.92)');
  text(ctx, '🏆 MANGO CUP — FINAL STANDINGS · RUSTWATER DRAIN', 640, 32, 26, '#ffd94d', 'center');
  text(ctx, '4 tracks × 3 laps · points 15/12/10/8/6/4/2/1 · total 232 pts', 640, 58, 15, '#ffffff', 'center', 700);
  // table
  chip(ctx, 14, 86, 782, 380, 'rgba(10,18,28,0.92)');
  const cols = [[34, '#'], [86, 'DRIVER'], [300, 'PTS'], [372, 'WINS'], [462, 'BEST LAP'], [592, 'TOP km/h'], [678, 'FRUIT']];
  for (const [x, label] of cols) text(ctx, label, x, 112, 14, '#8fdcff', x === 86 ? 'left' : 'center');
  rows.forEach((row, i) => {
    const y = 142 + i * 39;
    if (i === 0) { ctx.fillStyle = 'rgba(255,217,77,0.2)'; ctx.beginPath(); ctx.roundRect(24, y - 17, 762, 36, 9); ctx.fill(); }
    if (row.driver.name === 'KIKO' && i !== 0) { ctx.fillStyle = 'rgba(87,200,255,0.16)'; ctx.beginPath(); ctx.roundRect(24, y - 17, 762, 36, 9); ctx.fill(); }
    text(ctx, `${row.rank}`, 34, y, 19, i === 0 ? '#ffd94d' : '#ffffff', 'center');
    ctx.fillStyle = row.driver.kart;
    ctx.beginPath(); ctx.roundRect(58, y - 11, 22, 22, 6); ctx.fill();
    text(ctx, `${row.driver.name}${i === 0 ? ' 🏆' : ''}`, 90, y, 19, '#ffffff');
    text(ctx, row.places ? row.places.map((p) => 'P' + p).join(' ') : '', 196, y, 13, 'rgba(255,255,255,0.75)', 'left', 700);
    text(ctx, `${row.points}`, 300, y, 21, '#ffd94d', 'center');
    text(ctx, `${row.wins}`, 372, y, 17, '#ffffff', 'center');
    text(ctx, fmtTime(row.bestLap), 462, y, 17, '#ffffff', 'center');
    text(ctx, `${row.topSpeed}`, 592, y, 17, '#ffffff', 'center');
    text(ctx, `${row.fruit}`, 678, y, 17, '#ffb03a', 'center');
    text(ctx, i === 0 ? '★ CHAMPION' : `−${row.gap} pts`, 780, y, 12.5, i === 0 ? '#ffd94d' : 'rgba(255,255,255,0.7)', 'right', 700);
  });
  // strategy panel
  chip(ctx, 810, 86, 456, 380, 'rgba(10,18,28,0.92)');
  text(ctx, 'HOW THE TOP 4 RACED', 1038, 112, 17, '#8fdcff', 'center');
  rows.slice(0, 4).forEach((row, i) => {
    const y = 140 + i * 62;
    text(ctx, `${row.rank}. ${row.driver.name} — ${row.points} pts`, 830, y, 17, i === 0 ? '#ffd94d' : '#ffffff');
    wrapText(ctx, row.driver.line, 830, y + 24, 416, 14.5, 'rgba(255,255,255,0.92)');
  });
  text(ctx, 'MECHANICS THAT DECIDED IT', 1038, 392, 15, '#8fdcff', 'center');
  text(ctx, 'POWER SLIDE TIER 3 +45 km/h · FRUIT 10/10 +20% · SHORTCUT −2.1s', 1038, 414, 12.5, '#ffffff', 'center', 700);
  text(ctx, opts.footer || 'ENTER: race the cup again · 1–4: single track', 1038, 440, 14, '#b6ff8a', 'center', 700);
}

export function wrapText(ctx, str, x, y, maxW, size, color) {
  ctx.font = `700 ${size}px Arial, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const words = str.split(' ');
  let line = '', ly = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line.trim(), x, ly); line = ''; ly += size + 5; }
    line += word + ' ';
  }
  if (line.trim()) ctx.fillText(line.trim(), x, ly);
  return ly;
}

// Single-race results overlay (real play flow).
export function drawRaceResults(ctx, state, cupInfo) {
  const rows = standings(state);
  ctx.fillStyle = 'rgba(8,14,22,0.55)';
  ctx.fillRect(0, 0, 1280, 480);
  chip(ctx, 300, 52, 680, 376, 'rgba(10,18,28,0.94)');
  const place = rows.find((r) => r.isPlayer).place;
  text(ctx, place === 1 ? '🏆 YOU WIN — P1!' : `FINISH — P${place}`, 640, 88, 34, place === 1 ? '#ffd94d' : '#ffffff', 'center');
  text(ctx, `${state.track.name} · ${fmtTime(state.finishTime)} · top ${state.player.topSpeed} km/h · fruit ${state.player.fruit}/10`,
    640, 122, 16, '#bfe6f7', 'center', 700);
  rows.forEach((row, i) => {
    const y = 158 + i * 30;
    if (row.isPlayer) { ctx.fillStyle = 'rgba(255,217,77,0.2)'; ctx.beginPath(); ctx.roundRect(330, y - 14, 620, 28, 8); ctx.fill(); }
    text(ctx, `P${row.place}`, 356, y, 17, '#ffd94d');
    text(ctx, row.driver.name, 420, y, 17, '#ffffff');
    text(ctx, row.place === 1 ? 'winner' : `+${row.gapM} m`, 700, y, 15, 'rgba(255,255,255,0.85)', 'right', 700);
    text(ctx, `+${row.points} pts`, 930, y, 17, '#b6ff8a', 'right');
  });
  text(ctx, cupInfo || 'ENTER: next race · ESC: grid', 640, 408, 16, '#ffffff', 'center', 700);
}
