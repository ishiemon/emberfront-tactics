// Core tactics rules: movement ranges by BFS over terrain costs, attack
// resolution where HEIGHT and FACING decide the duel, and the enemy commander AI.
// High ground: +2 damage and +1 range feel per height step. Facing: striking a
// unit from behind is a flank (+4 damage, ignores shield); striking a
// Shieldbearer from the front is blunted (-4 damage). That is the hook.

import { GRID_COLS, GRID_ROWS, terrainAt, heightAt } from './terrain.js';
import { UNIT_TYPES } from './units.js';

export const DIRS = [ { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 } ];

export function unitAt(units, x, y) { return units.find((u) => u.alive && u.x === x && u.y === y) || null; }
export function manhattan(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }

/** All cells a unit can reach this turn: BFS paying terrain move costs. */
export function computeMoveRange(map, units, unit) {
  const budget = UNIT_TYPES[unit.type].move;
  const best = new Map(); const key = (x, y) => x + ',' + y;
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }]; best.set(key(unit.x, unit.y), 0);
  while (queue.length) {
    const cur = queue.shift();
    for (const d of DIRS) {
      const nx = cur.x + d.x, ny = cur.y + d.y;
      if (nx < 0 || ny < 0 || nx >= GRID_COLS || ny >= GRID_ROWS) continue;
      const t = terrainAt(map, nx, ny); if (t.blocks) continue;
      const occupant = unitAt(units, nx, ny);
      if (occupant && occupant.side !== unit.side) continue;
      const cost = cur.cost + t.moveCost;
      if (cost > budget) continue;
      if (best.has(key(nx, ny)) && best.get(key(nx, ny)) <= cost) continue;
      best.set(key(nx, ny), cost); queue.push({ x: nx, y: ny, cost });
    }
  }
  const cells = [];
  for (const [k, cost] of best) { const [x, y] = k.split(',').map(Number); if (!unitAt(units, x, y)) cells.push({ x, y, cost }); }
  return cells;
}

export function facingBetween(from, to) {
  const dx = to.x - from.x, dy = to.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 0 : 2;
  return dy >= 0 ? 1 : 3;
}
export function isFlank(attacker, defender) {
  const behind = (defender.facing + 2) % 4;
  return facingBetween(defender, attacker) === behind;
}
export function isFront(attacker, defender) { return facingBetween(defender, attacker) === defender.facing; }

/** Full damage preview: the exact numbers the UI shows before confirming. */
export function previewAttack(map, attacker, defender, ability) {
  const a = UNIT_TYPES[attacker.type], d = UNIT_TYPES[defender.type];
  const heightDiff = heightAt(map, attacker.x, attacker.y) - heightAt(map, defender.x, defender.y);
  let damage = a.atk + (ability ? ability.value : 0);
  const notes = [];
  if (heightDiff > 0) { damage += 2 * heightDiff; notes.push('HIGH GROUND +' + 2 * heightDiff); }
  if (heightDiff < 0) { damage -= 2 * -heightDiff; notes.push('UPHILL ' + 2 * heightDiff); }
  let flank = false;
  if (isFlank(attacker, defender)) { damage += 4; flank = true; notes.push('FLANK! +4, ignores shield'); }
  if (defender.type === 'shieldbearer' && isFront(attacker, defender)) { damage -= 4; notes.push('SHIELD WALL -4'); }
  damage -= d.def + terrainAt(map, defender.x, defender.y).defence;
  if (terrainAt(map, defender.x, defender.y).defence > 0) notes.push('TERRAIN DEF +' + terrainAt(map, defender.x, defender.y).defence);
  return { damage: Math.max(1, damage), notes, flank, heightDiff };
}

export function applyAttack(map, attacker, defender, ability) {
  const preview = previewAttack(map, attacker, defender, ability);
  let remaining = preview.damage;
  if (!preview.flank && defender.shield > 0) {
    const absorbed = Math.min(defender.shield, remaining); defender.shield -= absorbed; remaining -= absorbed;
  }
  defender.hp -= remaining;
  defender.facing = facingBetween(defender, attacker);
  if (defender.hp <= 0) { defender.hp = 0; defender.alive = false; }
  return { ...preview, dealt: remaining, killed: !defender.alive };
}

export function applyAbility(map, user, target, ability) {
  if (ability.kind === 'heal') { const healed = Math.min(ability.value, target.maxHp - target.hp); target.hp += healed; return { healed }; }
  if (ability.kind === 'shield') { target.shield += ability.value; return { shielded: ability.value }; }
  if (ability.kind === 'haste') { return { hasted: ability.value }; }
  if (ability.kind === 'push') {
    const dir = DIRS[facingBetween(user, target)]; const nx = target.x + dir.x, ny = target.y + dir.y;
    if (!terrainAt(map, nx, ny).blocks && !unitAt([target], nx, ny)) { target.x = nx; target.y = ny; }
    return applyAttack(map, user, target, null);
  }
  return applyAttack(map, user, target, ability);
}

/** Enemy commander: advance on the weakest reachable foe, prefer high ground and flanks. */
export function planEnemyTurn(map, units, enemy) {
  const foes = units.filter((u) => u.alive && u.side !== enemy.side);
  if (!foes.length) return null;
  const range = UNIT_TYPES[enemy.type].range;
  const inRange = foes.filter((f) => manhattan(enemy, f) <= range);
  if (inRange.length) {
    inRange.sort((a, b) => previewAttack(map, enemy, b, null).damage - previewAttack(map, enemy, a, null).damage);
    return { moveTo: { x: enemy.x, y: enemy.y }, target: inRange[0] };
  }
  const cells = computeMoveRange(map, units, enemy);
  let bestCell = { x: enemy.x, y: enemy.y }, bestScore = -Infinity;
  for (const cell of cells) {
    const ghost = { ...enemy, x: cell.x, y: cell.y };
    let score = -Math.min(...foes.map((f) => manhattan(ghost, f))) * 3 + heightAt(map, cell.x, cell.y) * 2;
    for (const f of foes) if (manhattan(ghost, f) <= range) score += previewAttack(map, ghost, f, null).damage;
    if (score > bestScore) { bestScore = score; bestCell = cell; }
  }
  const moved = { ...enemy, x: bestCell.x, y: bestCell.y };
  const targets = foes.filter((f) => manhattan(moved, f) <= range);
  targets.sort((a, b) => a.hp - b.hp);
  return { moveTo: bestCell, target: targets[0] || null };
}

export function turnOrder(units) {
  return units.filter((u) => u.alive).sort((a, b) => UNIT_TYPES[b.type].speed - UNIT_TYPES[a.type].speed || a.id - b.id);
}
export function sideAlive(units, side) { return units.some((u) => u.alive && u.side === side); }
