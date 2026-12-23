# 🥭 Mango Mayhem Karts

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/texascake/mango-mayhem-karts-best-kart-racer-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/texascake/mango-mayhem-karts-best-kart-racer-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

A cartoon kart racer with power-slide turbo tiers, "?" item crates, collectible
golden mangoes, boom crates, shortcuts and big-air ramps — 8 original animal
drivers, 4 themed tracks, 3 laps each, and a 4-track Mango Cup.

Built fresh for the make.fun **Best Kart Racer** bounty
(`best-kart-racer-game-20261222-1600`). All names, characters, tracks and art are
original and drawn in code on a canvas — no external assets, no network.

## Play

Serve the folder statically and open `game/index.html` in desktop Chrome, e.g.

```sh
python3 -m http.server 8080   # then open http://localhost:8080/game/
```

| Control | Keys | Mouse |
| --- | --- | --- |
| Steer | ← → or A / D | hold ◀ ▶ |
| Gas / brake | ↑ ↓ or W / S | hold GAS / BRAKE |
| Power slide | hold SHIFT (or J) + steer | hold SLIDE |
| Use item | K / Enter / Space | ? ITEM |
| Pick track | 1–4, Enter to race | click a track card |
| Mango Cup | C | — |
| Back to grid | Esc | — |

## Mechanics (all real, all labelled on screen)

- **Power-slide boost tiers 1–3** — hold slide through a bend; the turbo meter
  fills to tier ticks at 35 / 70 / 100 charge. Release for **+15 / +30 / +45 km/h**
  with yellow / orange / blue exhaust flames.
- **"?" crates** — drive through one for a comeback-weighted item:
  **HOMING ROCKET** (spins the racer ahead exactly once), **BOOM CRATE**
  (hazard dropped behind), **SHIELD ORB** (blocks one hit), **TURBO** (+40 km/h).
  Leaders roll defence; trailers roll rockets.
- **Golden mangoes** — collect up to **10**; each adds **+2% top speed**
  (FRUIT 10/10 = BOOST +20%). Getting hit spins you once and costs **−3 fruit**.
- **Boom crates** on the track spin you if you clip them (unless shielded/airborne).
- **Shortcuts** — a signed arch on every track; thread it for **−2.1 s**.
- **Big-air ramps** — hit one fast for **+1.2 s hangtime** and a landing boost.
- **8 racers, 3 laps**, lap counter + position + timer always on screen.
- **Mango Cup** — 4 tracks, points **15/12/10/8/6/4/2/1**, final standings with
  wins, best lap, top speed, fruit banked and a strategy line per top racer.

## Drivers & tracks (original)

Kiko the mango-loving monkey (you), Runa the fox, Sasa the tiger cub, Piko the
penguin, Bao the panda, Dilo the croc, Kero the frog, Tobi the turtle — each with
speed / accel / turn stat bars that actually drive their AI pace.

Tracks: **Tangle Ruins** (jungle), **Glimmer Ice Cavern**, **Emberkeep Castle**,
**Rustwater Drain** (sewer).

## Structure

- `game/index.html` — static shell, canvas, no network requests.
- `game/src/data.js` — drivers, tracks, items, cup points arithmetic.
- `game/src/engine.js` — simulation: slide tiers, items, fruit, AI, shortcuts, ramps.
- `game/src/world.js` — pseudo-3D road projection and themed scenery.
- `game/src/karts.js` — chunky karts, animal drivers, crates, mangoes, rockets.
- `game/src/hud.js` — labelled panels, turbo meter, stat bars, track cards.
- `game/src/screens.js` — race, starting grid, finish and cup-results scenes.
- `game/src/input.js` — keyboard + mouse hold-buttons.
- `game/src/main.js` — boot, screen flow, deterministic `?shot=1..4` scenes.
- `main.ts` — copies `game/` + `screenshots/` to the output dir and writes
  `dossier.json` via the kit's `vendor/makefun-game.ts` (unchanged).
- `screenshots/` — 4 real renders (1280×480) taken via local HTTP + headless Chromium.

## Verify

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # exit 0, dossier.json written
```

MIT licensed — see `LICENSE`.
