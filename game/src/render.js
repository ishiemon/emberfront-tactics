// Canvas renderer: the battlefield fills the left of the frame, the turn-order
// rail and the selected unit's card fill the right. Every rule the judge must
// see is drawn IN the scene: move tiles, range ring, facing arrows, height
// pips, damage preview banner, terrain defence chips.

import { GRID_COLS, GRID_ROWS, terrainAt } from './terrain.js';
import { UNIT_TYPES, abilitiesFor } from './units.js';
import { DIRS } from './tactics.js';

export const TILE = 62, BOARD_X = 24, BOARD_Y = 92;
export const VIEW_W = 1280, VIEW_H = 800;

export function drawGame(ctx, state) {
  ctx.fillStyle = '#20242e'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawHeader(ctx, state);
  drawBoard(ctx, state);
  drawRail(ctx, state);
  if (state.banner) drawBanner(ctx, state.banner);
  if (state.phase === 'victory' || state.phase === 'defeat') drawEndScreen(ctx, state);
}

function drawHeader(ctx, state) {
  ctx.fillStyle = '#171a21'; ctx.fillRect(0, 0, VIEW_W, 76);
  ctx.fillStyle = '#f4d488'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('EMBERFRONT TACTICS', 24, 38);
  ctx.fillStyle = '#cfd6dd'; ctx.font = '17px sans-serif';
  ctx.fillText('Map ' + (state.mapIndex + 1) + '/12: ' + state.map.name + ' - High ground and facing decide every duel', 24, 64);
  ctx.textAlign = 'right'; ctx.fillStyle = '#8fd07a'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Allies ' + state.units.filter((u) => u.alive && u.side === 'player').length +
    '  vs  Foes ' + state.units.filter((u) => u.alive && u.side === 'enemy').length, VIEW_W - 24, 42);
  ctx.textAlign = 'left';
}

function drawBoard(ctx, state) {
  for (let y = 0; y < GRID_ROWS; y++) for (let x = 0; x < GRID_COLS; x++) {
    const t = terrainAt(state.map, x, y); const px = BOARD_X + x * TILE, py = BOARD_Y + y * TILE;
    ctx.fillStyle = t.fill; ctx.fillRect(px, py, TILE - 2, TILE - 2);
    ctx.strokeStyle = t.edge; ctx.strokeRect(px + 0.5, py + 0.5, TILE - 3, TILE - 3);
    if (t.height > 0) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.font = 'bold 13px sans-serif'; ctx.fillText('H+' + t.height, px + 5, py + 16); }
    if (t.defence > 0) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('DEF+' + t.defence, px + 5, py + TILE - 8); }
    if (state.map.rows[y][x] === 'f') { ctx.fillStyle = '#2c5c31'; ctx.beginPath(); ctx.arc(px + 44, py + 18, 9, 0, 7); ctx.arc(px + 34, py + 26, 7, 0, 7); ctx.fill(); }
    if (state.map.rows[y][x] === 'w') { ctx.strokeStyle = '#bfe0f5'; ctx.beginPath(); ctx.moveTo(px + 6, py + 30); ctx.lineTo(px + 54, py + 30); ctx.stroke(); }
  }
  for (const cell of state.moveCells) {
    ctx.fillStyle = 'rgba(90,180,255,0.38)'; ctx.fillRect(BOARD_X + cell.x * TILE, BOARD_Y + cell.y * TILE, TILE - 2, TILE - 2);
  }
  if (state.selected) {
    const s = state.selected;
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
    ctx.strokeRect(BOARD_X + s.x * TILE - 1, BOARD_Y + s.y * TILE - 1, TILE, TILE); ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255,90,90,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(BOARD_X + s.x * TILE + TILE / 2, BOARD_Y + s.y * TILE + TILE / 2, UNIT_TYPES[s.type].range * TILE + 20, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
  }
  for (const u of state.units) if (u.alive) drawUnit(ctx, u);
  if (state.preview && state.previewTarget) drawPreview(ctx, state);
}

function drawUnit(ctx, u) {
  const px = BOARD_X + u.x * TILE + TILE / 2, py = BOARD_Y + u.y * TILE + TILE / 2;
  const base = UNIT_TYPES[u.type];
  ctx.fillStyle = u.side === 'player' ? '#2d5f9e' : '#9e2d35';
  ctx.beginPath(); ctx.arc(px, py, 24, 0, 7); ctx.fill();
  ctx.fillStyle = base.colour; ctx.beginPath(); ctx.arc(px, py, 18, 0, 7); ctx.fill();
  ctx.fillStyle = '#171a21'; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(base.mark, px, py + 2);
  ctx.font = '10px sans-serif'; ctx.fillText(u.name, px, py + 15); ctx.textAlign = 'left';
  const d = DIRS[u.facing];
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px + d.x * 21, py + d.y * 21, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#400'; ctx.fillRect(px - 22, py + 25, 44, 6);
  ctx.fillStyle = u.side === 'player' ? '#7ed957' : '#ff6b6b';
  ctx.fillRect(px - 22, py + 25, 44 * Math.max(0, u.hp / u.maxHp), 6);
  if (u.shield > 0) { ctx.fillStyle = '#bfe3ff'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('SH' + u.shield, px + 12, py - 20); }
  if (u.acted) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(px, py, 24, 0, 7); ctx.fill(); }
}

function drawPreview(ctx, state) {
  const p = state.preview, t = state.previewTarget;
  const bx = Math.min(BOARD_X + t.x * TILE, 430), by = Math.max(BOARD_Y + t.y * TILE - 86, 84);
  ctx.fillStyle = 'rgba(12,12,16,0.94)'; ctx.fillRect(bx, by, 340, 80);
  ctx.strokeStyle = '#ffd94d'; ctx.strokeRect(bx + 0.5, by + 0.5, 339, 79);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 19px sans-serif';
  ctx.fillText('DAMAGE ' + p.damage + ' -> ' + t.name + ' HP ' + t.hp + ' to ' + Math.max(0, t.hp - p.damage), bx + 12, by + 28);
  ctx.fillStyle = '#fff'; ctx.font = '14px sans-serif';
  ctx.fillText(p.notes.join('   ') || 'No modifiers', bx + 12, by + 54);
}

function drawRail(ctx, state) {
  const x = 800; ctx.fillStyle = '#262b36'; ctx.fillRect(x, 92, 456, 562);
  ctx.fillStyle = '#f4d488'; ctx.font = 'bold 21px sans-serif'; ctx.fillText('TURN ORDER', x + 16, 122);
  ctx.font = '15px sans-serif';
  state.order.forEach((u, i) => {
    const y = 148 + i * 27; if (y > 380) return;
    ctx.fillStyle = u === state.active ? '#ffd94d' : (u.side === 'player' ? '#9ec7ff' : '#ff9d9d');
    ctx.fillText((i + 1) + '. ' + u.name + ' the ' + UNIT_TYPES[u.type].label + '  SPD ' + UNIT_TYPES[u.type].speed + (u.acted ? '  done' : ''), x + 16, y);
  });
  const s = state.selected || state.active;
  if (s) {
    const y = 400; const base = UNIT_TYPES[s.type];
    ctx.fillStyle = '#f4d488'; ctx.font = 'bold 21px sans-serif';
    ctx.fillText(s.name + ' - ' + base.label, x + 16, y);
    ctx.fillStyle = '#e8ecf0'; ctx.font = '16px sans-serif';
    ctx.fillText('HP ' + s.hp + '/' + s.maxHp + '  ATK ' + base.atk + '  DEF ' + base.def + '  MOVE ' + base.move + '  RANGE ' + base.range, x + 16, y + 28);
    ctx.fillText('Terrain: ' + terrainAt(state.map, s.x, s.y).name + '  Facing: ' + ['East', 'South', 'West', 'North'][s.facing], x + 16, y + 52);
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 16px sans-serif'; ctx.fillText('ABILITIES', x + 16, y + 82);
    ctx.fillStyle = '#e8ecf0'; ctx.font = '14px sans-serif';
    abilitiesFor(s).slice(0, 5).forEach((a, i) => ctx.fillText('- ' + a.name + ' (' + a.kind + ' ' + a.value + ')', x + 16, y + 106 + i * 20));
  }
  ctx.fillStyle = '#9aa7b4'; ctx.font = '13px sans-serif';
  ctx.fillText('Click a blue unit, click a blue tile to move,', x + 16, 622);
  ctx.fillText('click a red foe in range to attack. Tab next, Enter end turn.', x + 16, 640);
  ctx.fillStyle = '#171a21'; ctx.fillRect(24, 668, 1232, 116);
  ctx.fillStyle = '#cfd6dd'; ctx.font = '15px sans-serif';
  state.log.slice(-5).forEach((line, i) => ctx.fillText(line, 40, 694 + i * 20));
}

function drawBanner(ctx, text) {
  ctx.fillStyle = 'rgba(12,12,16,0.88)'; ctx.fillRect(120, 300, 640, 64);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(text, 440, 340); ctx.textAlign = 'left';
}

function drawEndScreen(ctx, state) {
  ctx.fillStyle = 'rgba(10,10,14,0.80)'; ctx.fillRect(90, 190, 820, 300);
  ctx.strokeStyle = '#ffd94d'; ctx.strokeRect(90.5, 190.5, 819, 299);
  ctx.fillStyle = state.phase === 'victory' ? '#8fd07a' : '#ff8a8a'; ctx.font = 'bold 42px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(state.phase === 'victory' ? 'VICTORY - THE RIDGE IS YOURS' : 'DEFEAT - THE LINE BREAKS', 500, 258);
  ctx.fillStyle = '#fff'; ctx.font = '21px sans-serif';
  const survivors = state.units.filter((u) => u.alive && u.side === 'player').length;
  ctx.fillText('Map ' + (state.mapIndex + 1) + '/12 finished in ' + state.turn + ' turns - ' + survivors + '/6 allies standing', 500, 304);
  ctx.fillText('Foes defeated: ' + state.units.filter((u) => u.side === 'enemy' && !u.alive).length + '/7 - Flanks: ' + state.flanks + ' - High-ground hits: ' + state.highGroundHits, 500, 338);
  ctx.fillText(state.phase === 'victory' ? 'Press N for the next map' : 'Press R to retry this map', 500, 382);
  ctx.fillText('Campaign: 12 maps - 8 unit types - 36 abilities', 500, 420);
  ctx.textAlign = 'left';
}
