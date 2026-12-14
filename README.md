# Emberfront Tactics

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ishiemon/emberfront-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ishiemon/emberfront-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](./LICENSE)

> **Flank downhill to break the shield line — 12 maps, 8 unit types, 36 abilities, 3 height tiers**

**Emberfront Tactics** is an original turn-based tactics game in pure Canvas 2D and ES modules: no libraries, no build step, no network requests. High ground and facing decide every duel — strike from above for bonus damage, strike from behind for a flank that ignores shields, and never charge a Shieldbearer head-on.

## What is in the game

- **12 campaign maps** — fords, shieldwall ridges, thornwood ambushes, sunken forts, each with rivers, bridges, forests (DEF+2), forts (DEF+3) and two hill tiers drawn with height pips in-scene
- **8 unit types** — Knight, Shieldbearer, Lancer, Archer, Mage, Cleric, Rogue, Skirmisher, each with its own HP / ATK / DEF / MOVE / RANGE / SPD line
- **36 abilities** — damage, heal, shield, push and haste abilities executed by the tactics engine (game/src/units.js)
- **Turn order rail** sorted by speed, exact damage previews with every modifier named (HIGH GROUND, FLANK!, SHIELD WALL, TERRAIN DEF) before you commit
- **Enemy commander AI** that seeks high ground, cover and flanks, and a map that ends: victory and defeat screens with turns used, flanks landed and high-ground strikes counted

## Controls

| Action | Input |
|---|---|
| Select a unit | Click a blue unit, or Tab to cycle |
| Move | Click a blue highlighted tile (forest and hills cost extra movement) |
| Attack | Click a red foe inside the red range ring — the damage preview is exact |
| End turn | Enter (the enemy phase runs, then Turn N+1 begins) |
| Next map / retry | N after victory, R to retry |

## Run it

```
node serve.ts        # serves game/ at http://localhost:8080
node tests/tactics.test.mjs   # 132 headless rule checks
```

Hand-in (make.fun): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies game/ and screenshots/ and writes dossier.json via vendor/makefun-game.ts. Two runs produce identical bytes.

## Screenshots

1. `1-cover.jpg` — Bram the Knight holds the Sunken Fort gate, damage preview open
2. `2-flank.jpg` — Pip the Rogue flanks Vex the Shieldbearer: shield ignored
3. `3-order.jpg` — Yuna the Archer on the hill: move range and attack ring, turn order rail
4. `4-victory.jpg` — the map ends: victory screen with the campaign tally
