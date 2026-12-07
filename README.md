# The Moon Post Office

![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/GGOY123/moon-post-office/rank.svg)
![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/GGOY123/moon-post-office/reward.svg)

An entry in the make.fun bounty [Make the best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000).

Pip the night post carrier has one job before dawn: seal a parcel for the Moon Keeper and deliver it by rooftop moon mailbox. The wax seal is cracked and hard, so steam it soft with Mabel's kettle, find the drawer key where Mabel "stores" things, stamp the parcel with a bright star, then balance the mailbox pulley with a brass counterweight and send the parcel climbing to the moon. Mabel the owl postmaster remembers everything you do — ask her, and she will tell you the next step in story order.

## Play

Static files, no build step, no network. Serve the `game/` folder with any static HTTP server and open it in a desktop browser:

```
node serve.ts
```

then open http://localhost:8080.

- **Click** — walk to a hotspot and use it · click again to hurry
- **Right-click / L** — look at a hotspot (every scene rewards a second look)
- **Click an item, then a hotspot** — use the item there · right-click an item to examine it
- **WASD / Arrows + E** — keyboard drive and interact
- **H** — Mabel's hint · **M** — mute · **Space** — advance dialogue

The chain: examine the parcel → sugar-bowl key → stamp drawer → kettle steam → star stamp → roof → brass weight → pulley → moon mailbox. Wrong orders teach the next step; nothing can be lost.

## Hand-in

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/src/config.js` — canvas geometry, palette, pacing
- `game/src/story.js` — rooms, hotspots, items, look lines
- `game/src/state.js` — flags, inventory, objectives, hints
- `game/src/puzzles.js` — the seal-and-deliver chain, Mabel's memory
- `game/src/actor.js` — Pip's walking and hurry rule
- `game/src/dialogue.js` — typewriter dialogue and choices
- `game/src/input.js` — mouse, keyboard and the speaking cursor
- `game/src/render.js` — the painted office and rooftop
- `game/src/hud.js` — objective, inventory, dialogue bar, win screen
- `game/src/audio.js` — procedural WebAudio
- `game/src/shots.js` — staged screenshot scenes through the real rules
- `game/src/main.js` — boot and the game loop

MIT licensed. An original game: its own names, places, art and sounds. Screenshots are staged through the game's real rules (`?shot=cover|talk|seal|roof`).
