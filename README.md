# Mothlight Market

[![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ailenxfgo/mothlight-market/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ailenxfgo/mothlight-market/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A short, original point and click tale for the make.fun
"Make the best point and click game" competition.

The moon-clock over the night market has stopped at midnight, and the dawn
ferry only answers its third chime. Play Nia, a clockmaker's apprentice:
talk to Mira, outwit Biscuit the cat, brew glowing moonpetal tea, earn the
winding crank, set the dials to Moth, Star, River, and ring the ferry bell.

## Play

Serve the `game/` folder with any static HTTP server and open it in a desktop
browser. It plays fully offline; every file it loads lives under `game/`.

    node serve.ts
    # then open http://localhost:8080

Click a labelled hotspot and Nia walks over and uses it. Click the ground to
walk there. Select an inventory item, then click where it belongs. Arrow keys
or A/D walk, Enter uses the nearest hotspot, H gives a hint, M mutes, and R
restarts after the ending.

## Layout

- `game/index.html` — the page
- `game/src/main.js` — input, walking, render loop
- `game/src/scene-painting.js` — the painted market, characters and UI
- `game/src/interactions.js` — hotspot puzzles and dialogue answers
- `game/src/story-state.js` — flags, inventory, objectives
- `game/src/audio.js` — synthesized WebAudio chimes
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`
- `screenshots/` — four real browser renders of the game

## License

MIT. See `LICENSE`.
