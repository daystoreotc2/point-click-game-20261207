# The Last Lantern

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/daystoreotc2/point-click-game-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/daystoreotc2/point-click-game-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Last Lantern — a point & click tale in one room, at ten to six. The festival bell rings at six and the Great Lantern is dark. Talk to Bram, wind the old clock, and light the lantern before the town gives up waiting.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080.

---

<sub>Entered on [make.fun](https://make.fun/?ref=r0r79t3g&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

---

# The Last Lantern — a point & click tale

A small, original point and click game for desktop Chrome. No install, no network: serve `game/` with any static server (`node serve.ts`, then open http://localhost:8080) and play.

## The story

Mira, the lantern-keeper's apprentice, has one hour: the festival bell rings at six, the Great Lantern is dark, and the old clock stopped at ten to six. Bram, the keeper of forty years, knows what must be done — but he will only hand over his matches once you have proved the clock can sing again.

## How to play

1. **Click the room to walk** — Mira walks to what you clicked and uses it at once. One click walks and acts.
2. **Talk to Bram** — he remembers what you did. Wind the clock and his whole manner changes; he hands you his matches.
3. **Solve it from the story, not by trying everything on everything:**
   - The bench drawer is stuck since the storm — oil from the shelf frees it, and inside is the brass clock key.
   - The key winds the old clock — six o'clock, and the town hears it.
   - Steep the wick spool in the oil can for an oiled wick, set it in the lantern, and strike one of Bram's matches.
4. **Wrong ideas get story answers**, not a flat "that doesn't work" — oil on the clock, a key in the drawer, a match near the clock each earn their own line.

Controls: click to walk and use, **right-click** to look at something without walking, **Tab** cycles the hotspots, **Enter** uses the one under the cursor, **1–9** picks an inventory item (click it, then click the room to use it; click two items to try combining them), **Esc** puts an item away, **M** mutes. The cursor always says what answers back — Talk, Take, Use, Look, or Walk.

## What is in the room

A painted workshop at dusk: a round window with rain and rooftops, shelves of jars and books, the old clock with its swinging pendulum, the workbench with its stuck drawer, the door to the square — and the Great Lantern hanging at the room's heart, dark until you light it. Dust motes drift, the candlelight flickers, and every sound (footsteps, the clock's strike, the lantern catching) is synthesised in code — no audio files.

Win by lighting the lantern. Your fastest lighting is kept in this browser only.

## Files

- `game/index.html` — page + title, dialogue, inventory, objective and win panels
- `game/style.css` — warm dusk paper-and-ink UI, one gold accent
- `game/src/config.js` — tuning, palette, hotspot geometry, items, all dialogue
- `game/src/state.js` — pure rules: flags, inventory, dialogue memory, the puzzle chain
- `game/src/world.js` — Mira walking, hotspot targeting, dust and rain
- `game/src/render.js` — the painted scene, all canvas, no images
- `game/src/audio.js` — WebAudio synth: clicks, steps, chimes, the clock's strike
- `game/src/input.js` — mouse, keyboard, and the verb cursor
- `game/src/shots.js` — the four screenshot scenes, staged from real play
- `game/src/random.js` — seeded RNG, so a seed replays a game exactly
- `game/src/main.js` — boot, fixed-step loop, DOM sync, `?shot=` staging
- `tests/` — `logic-test.mjs` (26 checks, Node), `dom-test.mjs` (20 checks, real Chromium), `shots.mjs` (regenerates the 4 screenshots)
- `main.ts` — the hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — kit library, unchanged
- `LICENSE` — MIT, `serve.ts` — kit static server, `shots.json` — 4 shots
