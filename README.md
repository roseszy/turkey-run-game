# Tom's Great Escape — a turkey escape game

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/roseszy/turkey-run-game/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/roseszy/turkey-run-game/reward.svg)](https://make.fun/c/turkey-run-game-01)

Built for the [Make the best turkey escape game](https://make.fun/c/turkey-run-game-01) bounty on make.fun.

Tom the turkey is running for his life: it is Thanksgiving, and the farmer is
coming for him. Escape the farmyard, slip through the barn, survive the kitchen,
and reach the forest 1800 m away — before the farmer catches you or the oven
does.

## The game

A 2D canvas runner (960×540), keyboard + mouse, static files under `game/` —
no build step, no network request. Three stages, each harder than the last:

- **1 · The Farmyard** — fences and hay bales to jump, mud that slows you down
- **2 · The Barn** — low branches to slide under, rolling pots
- **3 · The Kitchen** — the hot oven and falling carving knives

The farmer chases from behind — the gap between you and him is a real health
bar. He **searches** when you hide in a bush, **lunges** when he gets close
(jump to dodge), and **corners** you at every stage door with his pitchfork.
Pick up corn (+25), golden feathers (+100) and pumpkin pie (+50 and +1 heart).
Score is distance plus bonuses; the best escape is saved.

Everything is original and drawn in code: the turkey, the farmer, the farm,
the barn and the kitchen, in one autumn palette. All sound is synthesized
WebAudio (gobble, jump, pickup, alarm, win fanfare, plucked-pentatonic music) —
no audio files, no external assets.

## Controls

- **Space / ↑ / click** — jump
- **↓** — slide under low branches
- **H** — hide in a bush
- **M** — sound on/off
- **R** — restart

## Run it locally

```sh
node serve.ts        # game/ on http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`,
unchanged from the kit).

## Structure

- `game/index.html` — page shell, canvas, HUD
- `game/main.js` — game loop, state machine, `?shot=` screenshot mode
- `game/turkey.js` — player physics (run, jump, slide, hide)
- `game/farmer.js` — farmer AI: chase, search, lunge, corner
- `game/obstacles.js` — obstacle spawning and collisions
- `game/stages.js` — the three stages and the difficulty curve
- `game/art.js` — all drawing: turkey, farmer, farm, barn, kitchen
- `game/audio.js` — synthesized sound effects and music
- `game/screens.js` — title, HUD and end screens
- `game/rng.js` — seeded RNG for deterministic screenshots
- `main.ts` — the entry program: copies the game and writes the dossier
- `serve.ts` — tiny static server for local testing
- `screenshots/` — 3 screenshots of the game running (title, play, escaped)

## License

MIT — see [LICENSE](LICENSE).
