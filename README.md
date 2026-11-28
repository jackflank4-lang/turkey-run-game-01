[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/jackflank4-lang/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/jackflank4-lang/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble's Great Escape — Turkey Run Game

One turkey. One farmer. One Thanksgiving dinner to dodge.

Gobble the turkey runs from the farmyard, through the barn, out of the
kitchen, and to the forest gate 1000 m away — chased the whole way by the
farmer, jumping fences and hay bales, dodging ovens that burst flame and
carving knives that drop from the sky, and eating corn to keep the farmer
back. Three lives: stumble three times, or let the farmer close in, and
you are caught.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

- Arrows / WASD — run (steer the turkey's pace)
- Space — flap (jump, twice in the air)
- Shift or click — dash (short burst, 1.1 s cooldown)
- M — mute the synthesized sounds
- R — restart after a caught or escaped ending

## How it works

- `game/index.html` + `game/style.css` — the page and its frame.
- `game/src/config.js` — every tuned number: speeds, stages, hazards.
- `game/src/main.js` — the loop and state machine (title, run, caught, escaped).
- `game/src/turkey.js` — the turkey: run, flap, dash, and its canvas art.
- `game/src/farmer.js` — the farmer: walk, jog, sprint, and his pitchfork.
- `game/src/hazards.js` — fences, hay, ovens, knives, puddles, and corn.
- `game/src/world.js` — parallax sky, hills, trees, barns, and the gate.
- `game/src/hud.js` — score, distance, lives, the farmer bar, and the screens.
- `game/src/audio.js` — synthesized WebAudio sounds, no audio files.
- `game/src/input.js` — keyboard and mouse state.
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.
- `serve.ts` — a tiny static server for local play-testing.

All art and sound are drawn and synthesized in code; the game loads nothing
from the network and runs fully offline from its own files.

## Licence

MIT — see `LICENSE`.
