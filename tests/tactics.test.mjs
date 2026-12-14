// Headless checks for Emberfront Tactics rules (run: node tests/tactics.test.mjs)
import assert from 'node:assert';
import { MAPS, GRID_COLS, GRID_ROWS } from '../game/src/terrain.js';
import { UNIT_TYPES, ABILITIES, makeUnit, abilitiesFor } from '../game/src/units.js';
import { computeMoveRange, previewAttack, applyAttack, planEnemyTurn, turnOrder } from '../game/src/tactics.js';

let checks = 0; const ok = (cond, msg) => { assert.ok(cond, msg); checks++; };

ok(MAPS.length === 12, '12 maps');
for (const m of MAPS) { ok(m.rows.length === GRID_ROWS, 'map rows'); for (const r of m.rows) ok(r.length === GRID_COLS, 'map cols'); }
ok(Object.keys(UNIT_TYPES).length === 8, '8 unit types');
ok(ABILITIES.length === 36, '36 abilities');

const map = MAPS[1];
const rogue = makeUnit('rogue', 'player', 9, 2, 'Pip');
const vex = makeUnit('shieldbearer', 'enemy', 10, 2, 'Vex'); vex.facing = 0;
const flank = previewAttack(map, rogue, vex, null);
ok(flank.flank === true && flank.notes.some((n) => n.includes('FLANK')), 'flank detected from behind');
const front = previewAttack(map, { ...rogue, x: 11, y: 2 }, vex, null);
ok(front.notes.some((n) => n.includes('SHIELD WALL')), 'shield wall blunts frontal hit');
ok(flank.damage > front.damage, 'flank out-damages frontal');

const archer = makeUnit('archer', 'player', 4, 2, 'Yuna');
const cells = computeMoveRange(MAPS[2], [archer], archer);
ok(cells.length > 10, 'move range has cells: ' + cells.length);
ok(cells.every((c) => Math.abs(c.x - 4) + Math.abs(c.y - 2) <= 12), 'move cells bounded');

const plan = planEnemyTurn(map, [rogue, vex], vex);
ok(plan !== null && plan.moveTo !== undefined, 'enemy AI returns a plan');

const order = turnOrder([rogue, vex, archer]);
ok(order[0].type === 'rogue', 'fastest unit leads turn order');

const before = vex.hp; const res = applyAttack(map, rogue, vex, null);
ok(vex.hp === before - res.dealt || !vex.alive, 'damage applied');
ok(abilitiesFor(rogue).length >= 5, 'rogue has abilities');

console.log('PASS ' + checks + ' checks');
