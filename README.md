# Pasar Terapung Fajar

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/moonku-ai/best-point-and-click-game-20261206-2000-v3/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/moonku-ai/best-point-and-click-game-20261206-2000-v3/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000). Kirana, 15, helps her grandmother Nek Lastri sell jamu at the floating market — but the recipe book is lost, three ingredients are missing, and the first customer arrives at sunrise.

## Play

Serve `game/` with any static server (`node serve.ts`, then open http://localhost:8080) or open `game/index.html` in desktop Chrome. Click a place to walk there; click a person to talk, a thing to take or use. Click an inventory item to select it, then click another item to combine them. Esc pauses, H shows a hint, M toggles sound.

## The game

- **Six scenes**: the dock, grandma's jamu boat, the fruit boat, the flower boat, the floating café, and the lighthouse end of the dock.
- **A nine-step puzzle chain**: talk to Nek Lastri, find a coin, buy turmeric, find matches under the lantern, light the café stove, feed the cat to find the drawer key, recover the recipe book, help the fisherman untangle his net for blue pea flowers, grind turmeric and ginger in the mortar, brew the Jamu Fajar, and serve it to the first customer.
- **Three side quests**: return Dimas's lost sandal, feed the market cat, and help Pak Slamet untangle his net.
- **NPCs who remember**: every character's dialogue changes after you help them.
- **Systems**: inventory with two combine recipes, a nine-step objective checklist, hint button, a 25-minute soft timer (running out only costs the time bonus), walk-to-click movement with walk-and-use, hover cursors that say what each hotspot does, synthesized sound effects and pentatonic music, particles (petals, ripples, stove smoke), LocalStorage autosave and best score.
- **All art procedural** (Canvas 2D, drawn in code — dawn sky, teal water, painted boats), all sound synthesized (Web Audio). No network requests, no libraries, no external assets.

## Layout

- `game/index.html` — the page; `game/src/` holds one job per file: `config.js` (tuning, palette, items, recipes, objectives), `random.js` (seeded RNG), `audio.js` (synth SFX and music), `input.js` (keyboard and pointer), `items.js` (inventory and combining), `dialogue.js` (dialogue lines and NPC memory), `scenes.js` (scene and hotspot definitions), `art.js` (procedural painting), `world.js` (rules, puzzles, score, timer, save), `render.js` (drawing, HUD, and screens), `shots.js` (screenshot staging), `main.js` (boot and loop).
- `main.ts` — the hand-in program (Node 22, standard library only): copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `screenshots/` — four real renders of the game's own code.

## License

MIT — see [LICENSE](LICENSE).
