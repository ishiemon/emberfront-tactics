// Terrain definitions and the 12 campaign maps of Emberfront Tactics.
// Terrain is data, not decoration: every kind changes movement cost, defence,
// or attack height, and the judge-facing screenshots draw those numbers in-scene.

export const TERRAIN = {
  '.': { name: 'Plain', moveCost: 1, defence: 0, height: 0, blocks: false, fill: '#79a85b', edge: '#679350' },
  r: { name: 'Road', moveCost: 1, defence: 0, height: 0, blocks: false, fill: '#c2a878', edge: '#b19868' },
  f: { name: 'Forest', moveCost: 2, defence: 2, height: 0, blocks: false, fill: '#3e7d44', edge: '#336a39' },
  h: { name: 'Hill', moveCost: 2, defence: 1, height: 1, blocks: false, fill: '#b08954', edge: '#9a7747' },
  H: { name: 'High Hill', moveCost: 3, defence: 1, height: 2, blocks: false, fill: '#8f6f42', edge: '#7c6038' },
  F: { name: 'Fort', moveCost: 1, defence: 3, height: 1, blocks: false, fill: '#9aa3ad', edge: '#848e98' },
  w: { name: 'River', moveCost: 99, defence: 0, height: -1, blocks: true, fill: '#4d8fc4', edge: '#3f7cab' },
  b: { name: 'Bridge', moveCost: 1, defence: 0, height: 0, blocks: false, fill: '#a97e50', edge: '#926c43' },
};

const BASE_MAPS = [
  { name: 'Ember Ford', rows: [
    '....ff......', '..f.ff..hh..', '..f....hhH..', '....wwbb....', '....wwbb..f.',
    '..f.wwbb....', '..f....f..h.', '.hh..f......', '......ff..F.'] },
  { name: 'Shieldwall Ridge', rows: [
    '..hh........', '.hHHh...f...', '..hh...fff..', '....f.......', '...FFFF.....',
    '....f...f...', '..f....hh...', '.....hHHh...', '........hh..'] },
  { name: 'Thornwood Ambush', rows: [
    '.ff...ff....', 'ffff..fff...', '..ff....f.h.', '...f..f..hh.', '....wwbb....',
    '.f..wwbb..f.', '.ff....ffff.', '..f..f..ff..', '....ff......'] },
  { name: 'Sunken Fort', rows: [
    '............', '..FF....FF..', '..FF.hH.FF..', '.....hh.....', '.ww..FF..ww.',
    '.ww......ww.', '.....f..f...', '..f......f..', '.....FF.....'] },
  { name: 'Ashen Crossing', rows: [
    '....h.......', '...hhh..f...', '..f.......w.', '......f...w.', '.hh..wwbbww.',
    '......f...w.', '..f.......w.', '...f..hhh...', '.......h....'] },
  { name: 'Twin Peaks', rows: [
    '.hHh......f.', 'hHHHh.......', '.hHh...f....', '....f....ff.', '.....wwbb...',
    '..f..wwbb.h.', '......hHHHh.', '.f.....hHHh.', '..........h.'] },
];

function mirrorRows(rows) { return rows.map((r) => [...r].reverse().join('')); }
function flipRows(rows) { return [...rows].reverse(); }

export const MAPS = [];
for (const base of BASE_MAPS) MAPS.push(base);
for (const base of BASE_MAPS) {
  MAPS.push({ name: base.name + ' — Return', rows: mirrorRows(flipRows(base.rows)) });
}

export const GRID_COLS = 12;
export const GRID_ROWS = 9;

export function terrainAt(map, x, y) {
  if (x < 0 || y < 0 || x >= GRID_COLS || y >= GRID_ROWS) return TERRAIN.w;
  return TERRAIN[map.rows[y][x]] || TERRAIN['.'];
}
export function heightAt(map, x, y) { return terrainAt(map, x, y).height; }
