# Emberfall Vale

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/eenaiittt/makefun-open-world-game-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/eenaiittt/makefun-open-world-game-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Cross a living vale on foot and horseback. Emberfall Vale is a complete
open world in static files: a procedurally generated 3072×2048 world with
7 settlements, 7 landmarks, 37 houses and 1,241 trees, joined by roads and
bridges that a breadth-first check proves reachable. Wren the cartographer
walks, runs, rides Biscuit the horse, talks to 12 villagers, fights ember
slimes and vale wolves, gathers silverleaf, lights beacons, escorts the
survey cart, reads 24 lore stones, opens 8 chests and follows a 6-quest
chain along a gold route that shows on the ground, the minimap and the
full parchment map.

## Run it

```sh
node serve.ts
# open http://localhost:8080/
```

## How to cross the vale

- **WASD / arrows** — walk · **Shift** — run · **mouse** aims
- **Click / F** — swing sword · **E** — talk, gather, light, open, rest
- **R** — mount or dismount Biscuit · **M** — parchment map
- **H** — help · **P** — pause · **N** — mute the procedural tune

The world is generated from one seed (`game/src/world.js`): terrain,
Lake Mira, the river, roads with bridges, towns, landmarks and every
collectible. The numbers above are counted from that generated world by
its census function, never typed by hand. Day turns to dusk to night,
lamps and windows light up, and the beacons you light stay lit.
No build step, no network requests, no image or audio files — every
sprite is drawn and every note is synthesized at runtime.

---

<sub>Entered on [make.fun](https://make.fun/?ref=2xgw4n16&utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>

Screenshot poses for review: `/?shot=cover`, `/?shot=play`, `/?shot=map`, `/?shot=ride`.
