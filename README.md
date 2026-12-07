# The Clockmaker's Moth

[![Make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zzn3011q-gif/makefun-clockmakers-moth/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zzn3011q-gif/makefun-clockmakers-moth/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A small original point and click adventure, made for the [make.fun "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The game

You are Wren, a young apprentice, in old Tobin's clock workshop at dusk. The great clock stopped at the exact moment a moon-moth flew in. Get it ticking again before night falls — and mind the moth. In Tobin's workshop, everything runs on time, light, and kindness.

One painted room, one clockmaker who remembers what you did, four hotspots, two inventory objects, one small mystery, and a kept promise at the end.

## How to play

Open `game/index.html` in a desktop browser (Chrome works best). No network, no build step, no tracking — every file the game loads sits under `game/`.

- **Click a gold ring** to walk there and use it.
- **Right-click** anything to look at it: the great clock, the bench, the window, the little clock, Tobin himself.
- **Click Tobin** to talk. He is the hint book: his lines change with what you have done.
- **Click an inventory item** (or press `1` / `2`) to select it, then click a hotspot to use it there.
- **M** mutes the sound, **R** starts over, **Esc** puts an item away.

The puzzle chain: take the brass key and the candle from the workbench, light the dark works of the great clock, free the moon-moth caught in the gears, then wind the clock. There are no dead ends and no way to lose — a wrong use just earns a gentle hint from Tobin.

On the side, the little wall clock stopped at three years ago. The brass key winds it too — a small, optional kindness that never gates the win.

## Sound

All sound is synthesised in code with WebAudio (`game/src/audio.js`): clicks, pickup chimes, clock ticks, the win chime, and the moth's flutter. No audio files.

## Layout

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `game/index.html` — the page; loads the game from `game/src/`.
- `game/src/config.js` — every number, name, colour and line in one place.
- `game/src/paint.js` — the whole room is drawn here in code: the great clock, the workbench, the round window, Tobin, Wren, the moth.
- `game/src/world.js` — game state, the puzzle chain, Tobin's memory, dialogue, inventory.
- `game/src/walk.js` — Wren walks to the clicked spot, then the action runs.
- `game/src/input.js` — mouse, touch and keyboard; the hover label says what answers back.
- `game/src/audio.js` — synthesised sound.
- `game/src/shots.js` — the four staged screenshot states (`?shot=1..4`).
- `game/src/main.js` — boot and game loop.
- `screenshots/` — four real renders of the game's own code in a desktop browser.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

## License

MIT. See [LICENSE](LICENSE).
