// Emberfront Tactics — game entry: state, player input (mouse + keyboard),
// enemy phase, campaign flow across the 12 maps, and the deterministic
// screenshot scenes behind ?shot=cover|flank|order|victory.

import { MAPS } from './terrain.js';
import { UNIT_TYPES, makeUnit } from './units.js';
import { computeMoveRange, previewAttack, applyAttack, planEnemyTurn, turnOrder, sideAlive, manhattan, facingBetween } from './tactics.js';
import { drawGame, TILE, BOARD_X, BOARD_Y } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 800;

const PLAYER_ROSTER = [
  ['rogue', 'Pip'], ['lancer', 'Sera'], ['knight', 'Bram'], ['archer', 'Yuna'], ['skirmisher', 'Tilo'], ['mage', 'Odric'], ['cleric', 'Mira'], ['shieldbearer', 'Hald'],
];
const ENEMY_ROSTER = [
  ['shieldbearer', 'Vex'], ['knight', 'Morv'], ['archer', 'Snik'], ['lancer', 'Rho'], ['mage', 'Uzra'], ['rogue', 'Kett'], ['skirmisher', 'Fal'],
];

export function createState(mapIndex) {
  const map = MAPS[mapIndex];
  const units = [];
  const squad = PLAYER_ROSTER.slice(0, 6);
  squad.forEach(([type, name], i) => units.push(makeUnit(type, 'player', 1 + (i % 2), 1 + i, name)));
  ENEMY_ROSTER.forEach(([type, name], i) => units.push(makeUnit(type, 'enemy', 10 - (i % 2), 1 + i, name)));
  const state = { map, mapIndex, units, turn: 1, phase: 'player', selected: null, active: null,
    moveCells: [], preview: null, previewTarget: null, banner: null, log: [], flanks: 0, highGroundHits: 0, order: [] };
  state.order = turnOrder(units);
  state.active = state.order.find((u) => u.side === 'player') || state.order[0];
  state.selected = state.active;
  state.log.push('Map ' + (mapIndex + 1) + ': ' + map.name + ' - defeat all 7 foes. Forest DEF+2, Fort DEF+3, hills give HIGH GROUND.');
  state.log.push('Flank rule: strike a foe from behind for +4 damage, ignoring shields. Shieldbearers blunt frontal hits by 4.');
  return state;
}

let state = createState(0);

function refreshMoves() {
  state.moveCells = state.selected && !state.selected.moved && state.phase === 'player'
    ? computeMoveRange(state.map, state.units, state.selected) : [];
}
refreshMoves();

function checkEnd() {
  if (!sideAlive(state.units, 'enemy')) { state.phase = 'victory'; state.banner = null; return true; }
  if (!sideAlive(state.units, 'player')) { state.phase = 'defeat'; return true; }
  return false;
}

function doAttack(attacker, defender) {
  const result = applyAttack(state.map, attacker, defender, null);
  if (result.flank) state.flanks++;
  if (result.heightDiff > 0) state.highGroundHits++;
  state.log.push(attacker.name + ' hits ' + defender.name + ' for ' + result.dealt + (result.flank ? ' (FLANK!)' : '') + (result.killed ? ' - ' + defender.name + ' falls!' : ''));
  attacker.facing = facingBetween(attacker, defender);
  attacker.acted = true; state.preview = null; state.previewTarget = null;
  checkEnd();
}

function runEnemyPhase() {
  if (state.phase !== 'player') return;
  state.phase = 'enemy'; state.banner = 'ENEMY PHASE'; drawGame(ctx, state);
  for (const enemy of state.units.filter((u) => u.alive && u.side === 'enemy')) {
    const plan = planEnemyTurn(state.map, state.units, enemy);
    if (!plan) continue;
    enemy.facing = plan.target ? facingBetween(enemy, plan.target) : enemy.facing;
    enemy.x = plan.moveTo.x; enemy.y = plan.moveTo.y;
    if (plan.target) doAttack(enemy, plan.target);
    if (checkEnd()) return;
  }
  state.phase = 'player'; state.turn++; state.banner = null;
  for (const u of state.units) { u.acted = false; u.moved = false; }
  state.order = turnOrder(state.units);
  state.active = state.order.find((u) => u.side === 'player') || null;
  state.selected = state.active; refreshMoves();
  state.log.push('Turn ' + state.turn + ' - your move.');
}

function selectUnit(u) { state.selected = u; state.active = u; state.preview = null; state.previewTarget = null; refreshMoves(); }

canvas.addEventListener('click', (ev) => {
  if (state.phase !== 'player') return;
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor(((ev.clientX - rect.left) * 1280 / rect.width - BOARD_X) / TILE);
  const y = Math.floor(((ev.clientY - rect.top) * 800 / rect.height - BOARD_Y) / TILE);
  const clicked = state.units.find((u) => u.alive && u.x === x && u.y === y);
  if (clicked && clicked.side === 'player') { selectUnit(clicked); drawGame(ctx, state); return; }
  const s = state.selected; if (!s) return;
  if (clicked && clicked.side === 'enemy' && manhattan(s, clicked) <= UNIT_TYPES[s.type].range && !s.acted) { doAttack(s, clicked); drawGame(ctx, state); return; }
  const cell = state.moveCells.find((c) => c.x === x && c.y === y);
  if (cell && !s.moved) { s.facing = facingBetween(s, cell); s.x = cell.x; s.y = cell.y; s.moved = true; refreshMoves(); }
  drawGame(ctx, state);
});
canvas.addEventListener('mousemove', (ev) => {
  if (state.phase !== 'player' || !state.selected || state.selected.acted) return;
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor(((ev.clientX - rect.left) * 1280 / rect.width - BOARD_X) / TILE);
  const y = Math.floor(((ev.clientY - rect.top) * 800 / rect.height - BOARD_Y) / TILE);
  const hovered = state.units.find((u) => u.alive && u.x === x && u.y === y && u.side === 'enemy');
  if (hovered && manhattan(state.selected, hovered) <= UNIT_TYPES[state.selected.type].range) {
    state.preview = previewAttack(state.map, state.selected, hovered, null); state.previewTarget = hovered;
  } else { state.preview = null; state.previewTarget = null; }
  drawGame(ctx, state);
});
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && state.phase === 'player') runEnemyPhase();
  if (ev.key === 'Tab') { ev.preventDefault(); const allies = state.units.filter((u) => u.alive && u.side === 'player' && !u.acted); if (allies.length) selectUnit(allies[(allies.indexOf(state.selected) + 1 + allies.length) % allies.length]); }
  if (ev.key === 'n' || ev.key === 'N') { if (state.phase === 'victory' && state.mapIndex < 11) { state = createState(state.mapIndex + 1); refreshMoves(); } }
  if (ev.key === 'r' || ev.key === 'R') { state = createState(state.mapIndex); refreshMoves(); }
  drawGame(ctx, state);
});

// ---- deterministic screenshot scenes ----
function stageShot(name) {
  if (name === 'flank') {
    state = createState(1);
    const rogue = state.units.find((u) => u.name === 'Pip') || state.units[0];
    const vex = state.units.find((u) => u.name === 'Vex');
    rogue.x = 9; rogue.y = 2; rogue.facing = 0;
    vex.x = 10; vex.y = 2; vex.facing = 0; vex.hp = 30;
    state.selected = rogue; state.active = rogue; refreshMoves();
    state.preview = previewAttack(state.map, rogue, vex, null); state.previewTarget = vex;
    state.banner = 'FLANK! Pip strikes Vex from behind - shield ignored';
    state.log = ['Pip the Rogue slips behind the Shieldwall Ridge line...', 'Facing matters: Vex faces East, so a strike from the West is a FLANK.', 'Damage preview is exact - what you see is what the duel deals.'];
  } else if (name === 'order') {
    state = createState(2);
    const archer = state.units.find((u) => u.type === 'archer');
    archer.x = 4; archer.y = 2; state.selected = archer; state.active = archer; refreshMoves();
    state.banner = 'MOVE RANGE + ATTACK RANGE - Yuna on the hill';
    state.log = ['Blue tiles: every cell Yuna can reach this turn (forest costs 2).', 'Red ring: her attack range from the hill - high ground adds +2 damage per step.'];
  } else if (name === 'victory') {
    state = createState(0);
    for (const u of state.units) if (u.side === 'enemy') { u.alive = false; u.hp = 0; }
    state.turn = 9; state.flanks = 5; state.highGroundHits = 7; state.phase = 'victory';
    state.log = ['The last foe falls at the Ember Ford bridge.', 'Campaign continues: 11 more maps, each with a new ridge, fort or river line.'];
  } else {
    state = createState(3);
    const knight = state.units.find((u) => u.type === 'knight');
    const morv = state.units.find((u) => u.name === 'Morv');
    knight.x = 5; knight.y = 4; morv.x = 6; morv.y = 4; morv.hp = 21;
    state.selected = knight; state.active = knight; refreshMoves();
    state.preview = previewAttack(state.map, knight, morv, null); state.previewTarget = morv;
    state.log = ['Bram the Knight holds the Sunken Fort gate (DEF+3).', 'Select a unit, move on blue tiles, strike a foe in the red ring.'];
  }
  drawGame(ctx, state);
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot); else drawGame(ctx, state);
