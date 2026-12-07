# The Last Lantern — SUMMARY

**Competition:** best-point-and-click-game-20261206-2000 — "Make the best point and click game" ($100, closes 2026-12-08 03:00 WIB, free entry)
**Entry dir:** `~/workspace/makefun/point-click-game-20261207/`
**Status:** game complete; logic 26/26, DOM 20/20 (real Chromium, 0 page errors); 4 screenshots regenerated from the real render (seed 7); dossier builds exit 0 and is deterministic across two runs; bundled and checked (13 passed, 1 failed on `thinking_priced` — 0 usage rows, coordinator re-bundles at top level). Ready for the coordinator to push + submit.

## The game — THE LAST LANTERN, a point & click tale in one room

Mira, the lantern-keeper's apprentice, has one hour: the festival bell rings at six, the Great Lantern is dark, and the old clock stopped at ten to six.

**The puzzle chain, solved from the story (never combine-everything-with-everything):**
1. Talk to Bram — he asks you to wind the clock; the key is in the stuck bench drawer.
2. Take the oil can from the shelf; oil frees the drawer; inside is the brass clock key.
3. Wind the clock — six o'clock, the town hears it. **Bram remembers**: he heard it from the stairs, and only now hands you his matches.
4. Steep the wick spool in the oil can → oiled wick → set it in the lantern.
5. Strike a match → the Great Lantern burns, gold over the whole square. Win screen with time, steps, and your fastest lighting.

**What makes it a point & click game, not a hidden-object hunt:** one click walks Mira there *and* uses it; the cursor always names the verb (Talk / Take / Use / Look / Walk) with a gold hover ring and pulsing glints on everything usable; right-click looks without walking; Tab cycles hotspots, Enter uses one, 1–9 picks inventory. Wrong ideas get story answers ("Oil on the clock? She needs winding, not greasing."), not a flat refusal. Bram's dialogue is keyed to flags — he greets you differently before the clock, after it, and after the lighting.

**Look:** one painted workshop at dusk, all procedural canvas (no images, no fonts from the network): rain on the round window, rooftops against amber dusk, the clock with a swinging pendulum (10:50 stopped, 6:00 wound — verified by pixel sampling), the Great Lantern as the focal point (dark glass, then flame and a halo of light), Mira readable by her red scarf, Bram by his grey beard and blue coat. Dust motes, flicker, vignette. All sound is WebAudio synth (steps, take, chime, clock strike, win melody); M mutes.

## Files

- `game/index.html` — page + title / dialogue / inventory / objective / win panels (DOM, crisp at any size)
- `game/style.css` — warm dusk UI, one gold accent
- `game/src/config.js` — tuning, palette, hotspot geometry, items, every dialogue line
- `game/src/state.js` — pure rules (no DOM): flags, inventory, dialogue memory, puzzle chain
- `game/src/world.js` — Mira walking, hotspot targeting, dust and rain
- `game/src/render.js` — the painted scene, all canvas
- `game/src/audio.js` — WebAudio synth, no audio files
- `game/src/input.js` — mouse + keyboard + verb cursor
- `game/src/shots.js` — 4 screenshot scenes staged from real play (same arriveAt/combine the player uses, teleport instead of walk)
- `game/src/random.js` — seeded RNG (mulberry32)
- `game/src/main.js` — boot, fixed-step loop, DOM sync, `?shot=start|play|talk|end` staging, `window.__shotReady`
- `tests/` — `logic-test.mjs`, `dom-test.mjs`, `shots.mjs`
- `main.ts` — my own hand-in program (copies `game/` + `screenshots/`, writes `dossier.json` via vendored `buildDossier`)
- `vendor/makefun-game.ts` — kit library, unchanged
- `LICENSE` — MIT (from kit starter), `serve.ts` — kit static server, `shots.json` — 4 shots
- `README.md`, `SUMMARY.md` (this file), `BUILD_LOG.md`
- `.makefun/owner.json` — wallet 72A3tDGUkFxab64cHsQfrEo1MEG1uRb9Up7kmXDrisTY

## Verification (see BUILD_LOG.md for full output)

- **Logic tests** (`tests/logic-test.mjs`, Node, no browser): **26/26 pass** — start inventory, wrong-order guards (clock without key, lantern without wick, drawer without oil, notebook+locket don't combine), Bram's memory (no matches before the clock, matches after, never a second matchbox), the full win chain step by step, examine lines, dialogue advance, step counting. One real bug caught and fixed: `arriveAt` used a selected item the player didn't own (the state now falls back to the plain hotspot action).
- **DOM tests** (`tests/dom-test.mjs`, real Chromium via Playwright headless shell): **20/20 pass, 0 page errors** — title, objective, 2-item start inventory, click to begin, intro advances in 3 lines, walk-to-shelf takes the oil can, keyboard 3 selects it, oil on drawer yields the key, cursor tag names the clock, all 4 `?shot=` scenes stage, end shot has the lantern lit with a win line and ≥2 inventory objects.
- **Screenshots** (seed 7, 1280×800 JPEG q80, all ≤256 KiB): 1-start 76,740 B (intro line, 3 inventory objects, lantern hover ring, clock at 10:50), 2-play 75,914 B (clock-winding line, 5 objects), 3-talk 76,282 B (Bram's matches line, 6 objects), 4-end 73,903 B (lit lantern with flame and halo, win line, 4 objects). Every shot shows the painted scene with both characters, hotspot glints, a dialogue line, and the inventory strip. Visually inspected twice; fixes applied: floor raised 648→600 so both characters read above the dialogue box, clock hands corrected to 6:00 when wound (verified by pixel sampling), Mira staged right of the dialogue box, title banner kept out of staged shots.
- **No-network check:** `grep` over `game/` finds no `http://`/`https://`, no `fetch`/`XMLHttpRequest`/`WebSocket`/dynamic `import()`; `localStorage` only for the best time (as the kit starter does).
- **Dossier:** `MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0, `dossier.json` 480,282 bytes (11 source files, 72,714 bytes — under the 160 KiB text cap). **Two runs byte-identical** (diff -r clean), as the grader requires.
- **No local grade:** this competition has no local grader ("the server grades every entry") — the dossier build + `makefun check` are the local gates.

## Skills used

- **canvas-design** (`~/workspace/custom-skills/canvas-design/SKILL.md`) — visual philosophy: one warm dusk palette, amber as the single "playable" signal, information carried by colour and space (glints, hover ring, lantern glow) rather than paragraphs; characters that read by silhouette (red scarf, grey beard).
- **accessibility-engineering** (`~/workspace/custom-skills/accessibility-engineering/SKILL.md`) — `role="status"` live region announcing dialogue, keyboard-only play (Tab/Enter/1–9/Esc/M), labelled controls, readable contrast.
- Prior-entry patterns (word-game-20261203, space-game-20261204 SUMMARYs + the kit starter's `shots.js`): `?shot=` staging from real play with `window.__shotReady`, seeded RNG, Playwright headless-shell screenshots at 1280×800 JPEG, dossier determinism check, README badges on top. Rank 1 code was not copied — only the approach (staging, testing, dossier) was imitated.

## Bundle + check

- Bundle: `~/workspace/makefun/point-click-game-20261207-bundle.tar.gz` (409,613 bytes, sha256 `5661bd13e3e9eb0796612f7a7a4abd76d4682db10417feb29a33374f44d0d1ac`) — built with the kit CLI; prompt origin handed-off, via "coordinator brief to build agent"; run record prompt is the user's own words ("cek bounty make fun baru lalu buat kerjakan dengan skill terbaik versi mu"); 3 Muse app sessions (parent 090fcf9f, family 85e3abe3, this build e8432520); system prompt uploaded, instructions collected (1 file), MCP none.
- `makefun check` (2026-12-07 15:14 UTC, repo @ `98de333`): **13 passed, 1 failed, 7 skipped, 5 checked at submission.** The single failure is `thinking_priced` — 0 usage rows across the 3 Muse app sessions, exactly as expected: a subagent's usage rows are written only once its run completes, so the coordinator must re-bundle at top level with `--muse-usage` from the SELECT over agent_ids `090fcf9f-c31b-441a-beca-a8df60805b09`, `85e3abe3-4831-44f1-8746-612244f8f47d`, `e8432520-66ae-4d29-ad50-a989cf37ef4b`. All other transcript gates pass: `thinking_reproduces` **96.1%** (1,796/1,867 lines; entrypoint main.ts 22 authored lines), `thinking_revised`, `thinking_turns` (83), `thinking_in_window`, `transcripts_run_record`, `thinking_own_work` (0 lines from another entry's files, 0 from downloads). The 5 submission-time checks (repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot) need the GitHub push + submit. `dossier_size` skipped in check (no `out/` in the repo) — dossier separately verified at 480,282 bytes, under the 1,572,864 cap.

## Files the parent must push (repo root)

```
LICENSE  README.md  SUMMARY.md  BUILD_LOG.md  main.ts  serve.ts  shots.json
vendor/makefun-game.ts
game/index.html  game/style.css
game/src/audio.js  game/src/config.js  game/src/input.js  game/src/main.js
game/src/random.js  game/src/render.js  game/src/shots.js  game/src/state.js  game/src/world.js
screenshots/1-start.jpg  screenshots/2-play.jpg  screenshots/3-talk.jpg  screenshots/4-end.jpg
.makefun/owner.json
tests/logic-test.mjs  tests/dom-test.mjs  tests/shots.mjs
```

Repo must be created after the competition opened (2026-12-06T20:00:00Z) and carry the MIT LICENSE. Repo About (for the parent to set on GitHub): "The Last Lantern — a point & click tale: wind the old clock, earn Bram's matches, and light the Great Lantern before six."
