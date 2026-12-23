// data.js — drivers, tracks, items and cup arithmetic for Mango Mayhem Karts.
// Everything here is original: invented animal drivers, invented tracks, invented names.

export const POINTS = [15, 12, 10, 8, 6, 4, 2, 1]; // cup points for P1..P8 (sum 58 per race)

export const DRIVERS = [
  { name: 'KIKO', species: 'monkey',  kart: '#ffcf3f', accent: '#e4572e', fur: '#8a5a33', muzzle: '#f2c894',
    speed: 7, accel: 8, turn: 9, line: 'Slide every bend, bank Tier 3, spend it on the straight.' },
  { name: 'RUNA', species: 'fox',     kart: '#ff7a45', accent: '#fff3e4', fur: '#e8722a', muzzle: '#fff3e4',
    speed: 9, accel: 7, turn: 7, line: 'Top speed first; defend the inside, rocket the leader late.' },
  { name: 'SASA', species: 'tiger',   kart: '#ffb03a', accent: '#26221f', fur: '#f59a2e', muzzle: '#ffe8c9',
    speed: 8, accel: 9, turn: 6, line: 'Launch hard, grab 10 fruit early, bully the shortcut arch.' },
  { name: 'PIKO', species: 'penguin', kart: '#4db8e8', accent: '#ffd94d', fur: '#2c3e50', muzzle: '#ffffff',
    speed: 7, accel: 9, turn: 8, line: 'Ice is home: short slides, shield up, never lift off.' },
  { name: 'BAO',  species: 'panda',   kart: '#f4f1ea', accent: '#2e8b6e', fur: '#f7f5ef', muzzle: '#2b2b2b',
    speed: 8, accel: 6, turn: 8, line: 'Heavy and calm: boom crates on apexes, patience pays.' },
  { name: 'DILO', species: 'croc',    kart: '#57b24a', accent: '#ffe066', fur: '#4e9a45', muzzle: '#b7dd9a',
    speed: 9, accel: 6, turn: 6, line: 'Drain shortcut every lap; bite back with homing rockets.' },
  { name: 'KERO', species: 'frog',    kart: '#7ed957', accent: '#ff8fab', fur: '#58b368', muzzle: '#d9f2c2',
    speed: 6, accel: 10, turn: 10, line: 'Hop the ramps: BIG AIR boosts beat raw top speed.' },
  { name: 'TOBI', species: 'turtle',  kart: '#3fa7a0', accent: '#ffcf3f', fur: '#5d8a5a', muzzle: '#cfe3b8',
    speed: 6, accel: 7, turn: 9, line: 'Never spins twice: shield, fruit, finish every race clean.' },
];

export const TRACKS = [
  { name: 'TANGLE RUINS', short: 'TANGLE RUINS', theme: 'jungle', lapM: 2400, laps: 3,
    tag: 'Vine arches · mango groves · stone shortcut',
    sky: ['#7fd4f7', '#c9f2d8'], far: '#2e7d5b', ground: '#3f9e4d', groundAlt: '#3a9648',
    road: '#8d8577', roadAlt: '#7e7668', edge: '#f2e3b3', edgeAlt: '#e4572e', line: '#ffffff' },
  { name: 'GLIMMER ICE CAVERN', short: 'ICE CAVERN', theme: 'ice', lapM: 2250, laps: 3,
    tag: 'Crystal bends · slick slides · frozen shortcut',
    sky: ['#1d3f6e', '#7fc7e8'], far: '#bfe6f7', ground: '#e6f2f9', groundAlt: '#d8eaf5',
    road: '#7fb8dd', roadAlt: '#71abd6', edge: '#ffffff', edgeAlt: '#2e7fc2', line: '#ffffff' },
  { name: 'EMBERKEEP CASTLE', short: 'EMBERKEEP', theme: 'castle', lapM: 2550, laps: 3,
    tag: 'Torchlit walls · portcullis shortcut · big-air moat',
    sky: ['#3a2a5e', '#e88a4d'], far: '#4a3566', ground: '#5b4a68', groundAlt: '#564663',
    road: '#6e6257', roadAlt: '#61564c', edge: '#f2e3b3', edgeAlt: '#c22f2f', line: '#ffe9b3' },
  { name: 'RUSTWATER DRAIN', short: 'RUSTWATER', theme: 'sewer', lapM: 2100, laps: 3,
    tag: 'Pipe jumps · boom-crate alleys · sluice shortcut',
    sky: ['#20302a', '#5e8a6a'], far: '#2f4a3a', ground: '#46685a', groundAlt: '#426254',
    road: '#5d6b66', roadAlt: '#52615b', edge: '#ffd94d', edgeAlt: '#2e8b6e', line: '#e8f7ee' },
];

export const ITEMS = {
  rocket: { label: 'HOMING ROCKET', icon: '🚀', blurb: 'spins the racer ahead once' },
  boom:   { label: 'BOOM CRATE',    icon: '💥', blurb: 'drops a spinning hazard behind' },
  shield: { label: 'SHIELD ORB',    icon: '🫧', blurb: 'blocks one hit, keeps your fruit' },
  turbo:  { label: 'TURBO',         icon: '🔥', blurb: '+40 km/h flame boost' },
};

// Comeback-weighted item roll: leaders get defence, trailers get rockets (fun + depth).
export function rollItem(position, rng) {
  const r = rng();
  if (position <= 2) return r < 0.4 ? 'shield' : r < 0.75 ? 'turbo' : r < 0.9 ? 'boom' : 'rocket';
  if (position <= 5) return r < 0.35 ? 'rocket' : r < 0.6 ? 'turbo' : r < 0.85 ? 'boom' : 'shield';
  return r < 0.55 ? 'rocket' : r < 0.85 ? 'turbo' : r < 0.95 ? 'shield' : 'boom';
}

// Deterministic cup used by the results screenshot: placements per race (driver indexes).
// Points are computed from POINTS, never typed by hand, so totals always add up.
export const CUP_PLACEMENTS = [
  [0, 1, 2, 4, 3, 5, 6, 7], // Tangle Ruins
  [1, 0, 3, 2, 5, 4, 7, 6], // Glimmer Ice Cavern
  [0, 2, 1, 5, 4, 3, 6, 7], // Emberkeep Castle
  [1, 0, 2, 3, 6, 4, 5, 7], // Rustwater Drain
];
export const CUP_EXTRAS = [ // best lap (s), top speed km/h, fruit banked — seeded showcase stats
  { bestLap: 52.41, topSpeed: 196, fruit: 38 },
  { bestLap: 52.87, topSpeed: 198, fruit: 31 },
  { bestLap: 53.62, topSpeed: 193, fruit: 35 },
  { bestLap: 54.08, topSpeed: 189, fruit: 29 },
  { bestLap: 55.15, topSpeed: 190, fruit: 27 },
  { bestLap: 55.71, topSpeed: 195, fruit: 24 },
  { bestLap: 56.34, topSpeed: 184, fruit: 33 },
  { bestLap: 57.02, topSpeed: 182, fruit: 26 },
];

export function cupStandings(placements = CUP_PLACEMENTS, extras = CUP_EXTRAS) {
  const rows = DRIVERS.map((d, i) => ({
    driver: d, index: i, points: 0, wins: 0, podiums: 0,
    bestLap: extras[i].bestLap, topSpeed: extras[i].topSpeed, fruit: extras[i].fruit,
    places: [],
  }));
  for (const race of placements) {
    race.forEach((driverIdx, place) => {
      const row = rows[driverIdx];
      row.points += POINTS[place];
      row.places.push(place + 1);
      if (place === 0) row.wins += 1;
      if (place < 3) row.podiums += 1;
    });
  }
  rows.sort((a, b) => b.points - a.points || b.wins - a.wins || a.bestLap - b.bestLap);
  rows.forEach((row, i) => { row.rank = i + 1; row.gap = i === 0 ? 0 : rows[0].points - row.points; });
  return rows;
}

export function seededRng(seed = 1) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function fmtTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
}
