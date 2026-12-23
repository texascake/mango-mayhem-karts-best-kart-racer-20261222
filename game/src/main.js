// main.js — boot, screen flow (grid → race → results → cup), letterboxed canvas,
// and deterministic ?shot=1..4 scenes so screenshots are real renders of this engine.

import { DRIVERS, TRACKS, POINTS, cupStandings, CUP_EXTRAS } from './data.js';
import { createRace, updateRace, standings } from './engine.js';
import { createInput } from './input.js';
import { drawRace, drawGrid, drawFinish, drawCupResults, drawRaceResults } from './screens.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = 1280; canvas.height = 480;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 480);
  canvas.style.width = `${Math.floor(1280 * scale)}px`;
  canvas.style.height = `${Math.floor(480 * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const input = createInput(canvas, (e) => {
  const rect = canvas.getBoundingClientRect();
  return { x: (e.clientX - rect.left) * 1280 / rect.width, y: (e.clientY - rect.top) * 480 / rect.height };
});

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

let screen = 'grid';           // grid | race | results | cup
let selectedTrack = 1;         // ice cavern grid is the menu backdrop
let race = null;
let cup = null;                // { placements: [], raceIdx }
let cardRects = [];
let scoredThisRace = false;

function startRace(trackIndex) {
  race = createRace(trackIndex, seed);
  scoredThisRace = false;
  screen = 'race';
  status.textContent = `Racing ${TRACKS[trackIndex].name}. Arrow keys steer, Shift slides, K uses item.`;
}
function startCup() {
  cup = { placements: [], raceIdx: 0 };
  startRace(0);
}
function recordCupResult() {
  if (!cup || scoredThisRace) return;
  scoredThisRace = true;
  cup.placements.push(standings(race).map((row) => DRIVERS.indexOf(row.driver)));
}
function realCupRows() {
  const extras = CUP_EXTRAS.map((e, i) => i === 0
    ? { bestLap: Math.min(e.bestLap, race.player.bestLap === Infinity ? e.bestLap : race.player.bestLap),
        topSpeed: Math.max(e.topSpeed, race.player.topSpeed), fruit: e.fruit }
    : e);
  return cupStandings(cup.placements, extras);
}

// ---- deterministic screenshot scenes (same draw code as play) ----
function shotScene(n) {
  if (n === 1) { // jungle race action: Tier-3 slide, fruit 10/10, ? crates, rocket ready
    const s = createRace(0, seed);
    s.countdown = 0; s.time = 78.42;
    Object.assign(s.player, {
      dist: s.track.lapM + 1080, lane: 0.18, speed: 187, fruit: 10, item: 'rocket',
      sliding: true, slideCharge: 100, boostT: 2.4, boostBonus: 45, boostTier: 3,
    });
    const dz = [25, -8, -13, -30, -36, -42, -48];
    const lanes = [-0.36, 0.94, -1.02, 1.08, -1.14, 0.72, -0.78];
    s.ai.forEach((r, i) => { r.dist = s.player.dist + dz[i]; r.lane = lanes[i]; r.speed = 150; });
    s.shotEntities = [
      { type: 'mango', dz: 12, lane: -0.78 }, { type: 'mango', dz: 18, lane: -0.58 },
      { type: 'mango', dz: 24, lane: -0.38 },
      { type: 'crate', dz: 21, lane: 0.34 }, { type: 'crate', dz: 21, lane: 0.78 },
      { type: 'crate', dz: 38, lane: -0.6 },
      { type: 'boom', dz: 46, lane: 0.66 },
      { type: 'ramp', dz: 64, lane: -0.3 },
      { type: 'shortcut', dz: 92, lane: 0.85 },
    ];
    s.banner = { text: 'POWER SLIDE TIER 3 +45 km/h', sub: 'release SHIFT = blue flames', color: '#57c8ff', until: 1e9 };
    return () => drawRace(ctx, s, { right: true, mouse: { x: -9, y: -9 } });
  }
  if (n === 2) return () => { cardRects = drawGrid(ctx, 1, { mouse: { x: -9, y: -9 } }); };
  if (n === 3) {
    const s = createRace(2, seed);
    s.countdown = 0; s.time = 161.38; s.finishTime = 161.38; s.finished = true;
    Object.assign(s.player, { dist: s.track.lapM * 3, lane: 0, speed: 191, fruit: 7, item: 'rocket' });
    return () => drawFinish(ctx, s);
  }
  return () => drawCupResults(ctx, cupStandings());
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  ctx.clearRect(0, 0, 1280, 480);

  if (shot) {
    shotScene(Number(shot))();
    requestAnimationFrame(frame);
    return;
  }

  if (screen === 'grid') {
    cardRects = drawGrid(ctx, selectedTrack, input);
    for (let i = 0; i < 4; i++) if (input.consume(`Digit${i + 1}`)) selectedTrack = i;
    if (input.consume('KeyC')) startCup();
    else if (input.consume('Enter') || input.consume('Space')) { cup = null; startRace(selectedTrack); }
    else if (input.consume('MouseDown')) {
      const card = cardRects.find((r) => input.mouse.x >= r.x && input.mouse.x <= r.x + r.w
        && input.mouse.y >= r.y && input.mouse.y <= r.y + r.h);
      if (card) { selectedTrack = card.index; cup = null; startRace(card.index); }
    }
  } else if (screen === 'race') {
    updateRace(race, input, dt);
    drawRace(ctx, race, input);
    if (input.consume('Escape')) screen = 'grid';
    if (race.finished) { recordCupResult(); screen = 'results'; }
  } else if (screen === 'results') {
    drawRace(ctx, race, input, { buttons: false });
    const cupInfo = cup
      ? (cup.raceIdx < 3 ? `ENTER: cup race ${cup.raceIdx + 2}/4 — ${TRACKS[cup.raceIdx + 1].name}` : 'ENTER: final cup standings')
      : 'ENTER: race again · ESC: grid';
    drawRaceResults(ctx, race, cupInfo);
    if (input.consume('Escape')) { cup = null; screen = 'grid'; }
    else if (input.consume('Enter') || input.consume('Space') || input.consume('MouseDown')) {
      if (cup && cup.raceIdx < 3) { cup.raceIdx += 1; startRace(cup.raceIdx); }
      else if (cup) screen = 'cup';
      else startRace(race.trackIndex);
    }
  } else if (screen === 'cup') {
    drawCupResults(ctx, realCupRows());
    if (input.consume('Escape')) { cup = null; screen = 'grid'; }
    else if (input.consume('Enter') || input.consume('Space')) startCup();
    for (let i = 0; i < 4; i++) if (input.consume(`Digit${i + 1}`)) { cup = null; startRace(i); }
  }
  input.item = false;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
