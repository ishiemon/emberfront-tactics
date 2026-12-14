# CHANGES — Emberfront Tactics

Built for make.fun best-turn-based-tactics-game-20261213-1600 from the kit starter layout.

- Replaced the starter dodge game with a complete turn-based tactics game: 12x9 grid, terrain costs and defence (forest DEF+2, fort DEF+3, two hill tiers), rivers and bridges.
- Core hook implemented in game/src/tactics.js: height and facing decide damage — high-ground bonus per height step, flank attacks from behind (+4, ignore shields), Shieldbearer frontal blunting (-4), exact damage preview naming every modifier.
- 8 unit types and 36 parameterised abilities (damage / heal / shield / push / haste) in game/src/units.js; 12 campaign maps (6 authored layouts + mirrored returns) in game/src/terrain.js.
- Turn order by speed, enemy commander AI scoring approach pressure, height and preview damage; victory/defeat end screens with campaign tallies.
- Design debate with agy (Neon) ran one round before finalisation; adopted: cover shot shows move range + attack ring + damage preview + turn order together, shot 4 is the victory screen, flat vector palette for thumbnail legibility. Split points (2.5D cliffs, 8-map scope, ledge-shove) recorded in the case record, not adopted under deadline.
- Verification: tests/tactics.test.mjs — 132 checks pass in the VM sandbox runner; main.ts output is deterministic (identical dossier.json sha256 across two runs).
