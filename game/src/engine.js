// engine.js — race simulation: power-slide tiers, ? crates, fruit, boom crates,
// shortcuts, big-air ramps, AI racers and cup points. Rendering lives elsewhere.

import { DRIVERS, TRACKS, ITEMS, POINTS, rollItem, seededRng } from './data.js';

export const SLIDE_TIERS = [
  { charge: 35, bonus: 15, label: 'TIER 1' },
  { charge: 70, bonus: 30, label: 'TIER 2' },
  { charge: 100, bonus: 45, label: 'TIER 3' },
];
export function slideTier(charge) {
  if (charge >= 100) return 3;
  if (charge >= 70) return 2;
  if (charge >= 35) return 1;
  return 0;
}

export function createRace(trackIndex, seed = 7) {
  const track = TRACKS[trackIndex];
  const rng = seededRng(seed * 1000 + trackIndex * 77 + 13);
  const ai = DRIVERS.slice(1).map((driver, i) => ({
    driver, index: i + 1,
    dist: -6 - Math.floor(i / 2) * 9,          // grid rows behind the player
    lane: i % 2 === 0 ? -0.48 : 0.48,
    speed: 0, spinT: 0, phase: rng() * 9,
    skill: 0.93 + driver.speed * 0.008 + rng() * 0.03,
  }));
  return {
    track, trackIndex, rng, time: 0, countdown: 3.2, finished: false, finishTime: 0,
    player: {
      driver: DRIVERS[0], dist: 0, lane: -0.48, speed: 0, // km/h
      fruit: 0, item: null, shield: false,
      slideCharge: 0, sliding: false, boostT: 0, boostBonus: 0, boostTier: 0,
      spinT: 0, airT: 0, airTotal: 0, topSpeed: 0, bestLap: Infinity, lapStart: 0,
    },
    ai, rockets: [], droppedBooms: [], banner: null, events: [],
    taken: new Set(), shortcutUsedLap: -1, curvePhase: rng() * 9,
  };
}

export function playerLap(state) {
  return Math.min(state.track.laps, Math.floor(state.player.dist / state.track.lapM) + 1);
}
export function playerPosition(state) {
  let pos = 1;
  for (const r of state.ai) if (r.dist > state.player.dist) pos += 1;
  return pos;
}
export function standings(state) {
  const rows = [{ driver: state.player.driver, dist: state.player.dist, isPlayer: true },
    ...state.ai.map((r) => ({ driver: r.driver, dist: r.dist, isPlayer: false }))];
  rows.sort((a, b) => b.dist - a.dist);
  rows.forEach((row, i) => {
    row.place = i + 1;
    row.gapM = Math.round(rows[0].dist - row.dist);
    row.points = POINTS[i];
  });
  return rows;
}
export function curveAt(state) {
  const d = state.player.dist;
  return Math.sin(d / 420 + state.curvePhase) * 0.75 + Math.sin(d / 173) * 0.3;
}

// Track furniture is a pure function of distance, so play and screenshots agree.
export function entitiesNear(state, fromM, toM) {
  const out = [];
  const lapM = state.track.lapM;
  const push = (type, dist, lane) => { if (dist >= fromM && dist <= toM) out.push({ type, dist, lane, id: `${type}@${Math.round(dist)}:${lane}` }); };
  for (let base = Math.floor(fromM / lapM) * lapM; base < toM; base += lapM) {
    for (let d = 300; d < lapM; d += 430) {           // ? crate rows of three
      push('crate', base + d, -0.55); push('crate', base + d, 0); push('crate', base + d, 0.55);
    }
    for (let d = 170; d < lapM; d += 360) {           // mango arcs
      for (let i = 0; i < 5; i++) push('mango', base + d + i * 16, Math.sin(i / 4 * Math.PI) * 0.7 - 0.35);
    }
    for (let d = 520; d < lapM; d += 610) push('boom', base + d, (Math.floor(d / 610) % 2 ? -0.4 : 0.42));
    push('ramp', base + lapM * 0.38, -0.25);
    push('ramp', base + lapM * 0.82, 0.3);
    push('shortcut', base + lapM * 0.62, 0.85);
  }
  return out.filter((e) => !state.taken.has(e.id));
}

function banner(state, text, sub, color = '#ffd94d') {
  state.banner = { text, sub, color, until: state.time + 2.1 };
  state.events.push(text);
}

function hitPlayer(state, cause) {
  const p = state.player;
  if (p.airT > 0) return;
  if (p.shield) {
    p.shield = false;
    banner(state, 'SHIELD ORB BLOCKED IT!', 'fruit kept · no spin', '#8fdcff');
    return;
  }
  if (p.spinT > 0) return;
  const lost = Math.min(3, p.fruit);
  p.fruit -= lost;
  p.spinT = 1.1;
  p.speed *= 0.35;
  p.slideCharge = 0;
  banner(state, cause, lost ? `spun once · −${lost} FRUIT` : 'spun once · collect mangoes!', '#ff8a7a');
}

function useItem(state) {
  const p = state.player;
  if (!p.item || p.spinT > 0) return;
  const item = p.item;
  p.item = null;
  if (item === 'rocket') {
    const ahead = state.ai.filter((r) => r.dist > p.dist).sort((a, b) => a.dist - b.dist)[0];
    state.rockets.push({ dist: p.dist + 4, lane: p.lane, target: ahead || null });
    banner(state, '? CRATE: HOMING ROCKET', ahead ? `locked on ${ahead.driver.name}` : 'fired down the straight', '#ffb03a');
  } else if (item === 'boom') {
    state.droppedBooms.push({ dist: p.dist - 8, lane: p.lane, id: `drop@${Math.round(p.dist)}` });
    banner(state, '? CRATE: BOOM CRATE', 'dropped behind you', '#ff8a7a');
  } else if (item === 'shield') {
    p.shield = true;
    banner(state, '? CRATE: SHIELD ORB', 'blocks one hit · fruit safe', '#8fdcff');
  } else if (item === 'turbo') {
    p.boostT = 2.2; p.boostBonus = 40; p.boostTier = 2;
    banner(state, '? CRATE: TURBO', '+40 km/h flame boost', '#ffd94d');
  }
}

export function updateRace(state, input, dt) {
  const p = state.player;
  const track = state.track;
  if (state.countdown > 0) { state.countdown -= dt; return; }
  if (state.finished) return;
  state.time += dt;
  const prevDist = p.dist;
  const curve = curveAt(state);

  // --- player speed: stats + fruit (+2% each, 10 = +20%) + slide/turbo boost ---
  const fruitBonus = 1 + p.fruit * 0.02;
  let top = (132 + p.driver.speed * 3.4) * fruitBonus;
  if (Math.abs(p.lane) > 1.02 && p.airT <= 0) top *= 0.55;           // off-road drag
  if (p.boostT > 0) { top += p.boostBonus; p.boostT -= dt; }
  if (p.spinT > 0) { p.spinT -= dt; p.speed = Math.max(18, p.speed - 190 * dt); }
  else if (input.gas) p.speed += (34 + p.driver.accel * 4.6) * dt * (p.speed < top ? 1 : 0.15);
  else p.speed -= 26 * dt;
  if (input.brake) p.speed -= 95 * dt;
  p.speed = Math.max(0, Math.min(top + 12, p.speed));
  p.topSpeed = Math.max(p.topSpeed, Math.round(p.speed));

  // --- steering + power slide ---
  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const wantSlide = input.slide && steer !== 0 && p.speed > 68 && p.spinT <= 0 && p.airT <= 0;
  if (wantSlide) {
    if (!p.sliding) { p.sliding = true; p.slideCharge = Math.max(p.slideCharge, 4); }
    p.slideCharge = Math.min(100, p.slideCharge + dt * 55);
    p.lane += steer * dt * (1.25 + p.driver.turn * 0.06);
    p.speed -= 7 * dt; // scrub a little, gain it back with interest
  } else {
    if (p.sliding) {
      const tier = slideTier(p.slideCharge);
      if (tier > 0) {
        const bonus = SLIDE_TIERS[tier - 1].bonus;
        p.boostT = 1.1 + tier * 0.55; p.boostBonus = bonus; p.boostTier = tier;
        banner(state, `POWER SLIDE TIER ${tier}`, `+${bonus} km/h · flames ${tier === 3 ? 'BLUE' : tier === 2 ? 'ORANGE' : 'YELLOW'}`,
          tier === 3 ? '#57c8ff' : '#ffd94d');
      }
      p.sliding = false; p.slideCharge = 0;
    }
    p.lane += steer * dt * (0.95 + p.driver.turn * 0.09) * Math.min(1, p.speed / 90 + 0.25);
  }
  p.lane -= curve * dt * (p.speed / 150) * 0.42;   // the bend pushes you wide: learn the line
  p.lane = Math.max(-1.45, Math.min(1.45, p.lane));

  // --- air from ramps ---
  if (p.airT > 0) {
    p.airT -= dt;
    if (p.airT <= 0) {
      p.boostT = Math.max(p.boostT, 1.2); p.boostBonus = Math.max(p.boostBonus, 18); p.boostTier = Math.max(p.boostTier, 1);
      banner(state, 'BIG AIR LANDING', '+18 km/h boost', '#b6ff8a');
    }
  }

  p.dist += (p.speed / 3.6) * dt;
  if (input.item) useItem(state);

  // lap timing
  const lap = Math.floor(p.dist / track.lapM);
  if (Math.floor(prevDist / track.lapM) !== lap && lap > 0 && lap <= track.laps) {
    const lapTime = state.time - p.lapStart;
    p.bestLap = Math.min(p.bestLap, lapTime);
    p.lapStart = state.time;
    if (lap < track.laps) banner(state, `LAP ${lap + 1}/${track.laps}`, `last lap ${lapTime.toFixed(2)}s`, '#ffffff');
  }

  // --- pickups & hazards crossed this frame ---
  for (const e of entitiesNear(state, prevDist, p.dist)) {
    if (Math.abs(e.lane - p.lane) > 0.38) continue;
    if (e.type === 'mango') {
      state.taken.add(e.id);
      if (p.fruit < 10) {
        p.fruit += 1;
        if (p.fruit === 10) banner(state, 'FRUIT 10/10 = BOOST +20%', 'top speed maxed · protect it!', '#ffd94d');
      }
    } else if (e.type === 'crate') {
      state.taken.add(e.id);
      if (!p.item) {
        p.item = rollItem(playerPosition(state), state.rng);
        banner(state, `? CRATE: ${ITEMS[p.item].label}`, ITEMS[p.item].blurb, '#ffb03a');
      }
    } else if (e.type === 'boom') {
      state.taken.add(e.id);
      hitPlayer(state, 'BOOM CRATE!');
    } else if (e.type === 'ramp' && p.speed > 80 && p.airT <= 0) {
      p.airT = 1.2; p.airTotal = 1.2;
      banner(state, 'BIG AIR +1.2s', 'hangtime · landing boost armed', '#b6ff8a');
    } else if (e.type === 'shortcut') {
      const lapIdx = Math.floor(p.dist / track.lapM);
      if (state.shortcutUsedLap !== lapIdx) {
        state.shortcutUsedLap = lapIdx;
        p.dist += 118; // the cut itself: about 2.1 s at racing speed
        banner(state, 'SHORTCUT −2.1s', 'through the arch · line learned', '#b6ff8a');
      }
    }
  }

  // --- AI racers: stats, wander, mild rubber-banding, one spin per hit ---
  for (const r of state.ai) {
    if (r.spinT > 0) { r.spinT -= dt; r.speed = Math.max(15, r.speed - 170 * dt); }
    else {
      const gap = p.dist - r.dist;
      const rubber = Math.max(-0.045, Math.min(0.055, gap / 2600));
      const target = (117 + r.driver.speed * 3.2) * r.skill * (1 + rubber);
      r.speed += Math.sign(target - r.speed) * Math.min(Math.abs(target - r.speed), 42 * dt);
    }
    r.dist += (r.speed / 3.6) * dt;
    r.lane = Math.sin(state.time * 0.35 + r.phase) * 0.62;
    for (const boom of state.droppedBooms) {
      if (Math.abs(r.dist - boom.dist) < 3 && Math.abs(r.lane - boom.lane) < 0.4 && r.spinT <= 0) {
        r.spinT = 1.1;
        banner(state, `${r.driver.name} HIT YOUR BOOM CRATE`, 'spun once · position gained', '#ff8a7a');
        boom.dist = -9999;
      }
    }
  }
  state.droppedBooms = state.droppedBooms.filter((b) => b.dist > p.dist - 400);

  // --- rockets home in ---
  for (const rocket of state.rockets) {
    rocket.dist += 68 * dt;
    if (rocket.target) {
      rocket.lane += (rocket.target.lane - rocket.lane) * Math.min(1, dt * 3.2);
      if (rocket.dist >= rocket.target.dist - 2) {
        rocket.target.spinT = 1.1;
        rocket.target.speed *= 0.35;
        banner(state, `ROCKET HIT ${rocket.target.driver.name}!`, 'spun exactly once · comeback made', '#ffb03a');
        rocket.dist = Infinity;
      }
    }
  }
  state.rockets = state.rockets.filter((r) => r.dist < p.dist + 420);

  // --- finish ---
  if (p.dist >= track.lapM * track.laps) {
    state.finished = true;
    state.finishTime = state.time;
    const place = playerPosition(state);
    banner(state, place === 1 ? 'FINISH — P1! 🏆' : `FINISH — P${place}`,
      `${track.name} · ${POINTS[place - 1]} cup points`, place === 1 ? '#ffd94d' : '#ffffff');
  }
}
