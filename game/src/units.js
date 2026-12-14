// The 8 unit types of Emberfront Tactics and their 36 abilities.
// Abilities are generic parameter objects (kind + value) executed by tactics.js,
// so every listed ability really fires in play: damage, heal, push, shield, haste.

export const UNIT_TYPES = {
  knight:      { label: 'Knight',      hp: 34, atk: 11, def: 5, move: 4, range: 1, speed: 5, colour: '#e8b64c', mark: 'K' },
  shieldbearer:{ label: 'Shieldbearer',hp: 44, atk: 8,  def: 8, move: 3, range: 1, speed: 3, colour: '#b8c4cc', mark: 'S' },
  lancer:      { label: 'Lancer',      hp: 30, atk: 12, def: 4, move: 5, range: 1, speed: 7, colour: '#e07a4a', mark: 'L' },
  archer:      { label: 'Archer',      hp: 24, atk: 10, def: 3, move: 4, range: 3, speed: 6, colour: '#7ec86a', mark: 'A' },
  mage:        { label: 'Mage',        hp: 22, atk: 13, def: 2, move: 3, range: 2, speed: 4, colour: '#a678e8', mark: 'M' },
  cleric:      { label: 'Cleric',      hp: 26, atk: 7,  def: 3, move: 4, range: 2, speed: 4, colour: '#f2ead8', mark: 'C' },
  rogue:       { label: 'Rogue',       hp: 26, atk: 12, def: 3, move: 6, range: 1, speed: 9, colour: '#5ac8c0', mark: 'R' },
  skirmisher:  { label: 'Skirmisher',  hp: 28, atk: 9,  def: 4, move: 5, range: 2, speed: 8, colour: '#e88ab0', mark: 'J' },
};

export const ABILITIES = [
  { id: 'slash', type: 'knight', name: 'Ember Slash', kind: 'damage', value: 4 },
  { id: 'rally', type: 'knight', name: 'Rally Banner', kind: 'shield', value: 6 },
  { id: 'cleave', type: 'knight', name: 'Cleave', kind: 'damage', value: 2 },
  { id: 'oath', type: 'knight', name: 'Oath Guard', kind: 'shield', value: 4 },
  { id: 'bulwark', type: 'shieldbearer', name: 'Bulwark', kind: 'shield', value: 10 },
  { id: 'bash', type: 'shieldbearer', name: 'Shield Bash', kind: 'push', value: 1 },
  { id: 'wall', type: 'shieldbearer', name: 'Living Wall', kind: 'shield', value: 6 },
  { id: 'taunt', type: 'shieldbearer', name: 'Iron Taunt', kind: 'shield', value: 5 },
  { id: 'charge', type: 'lancer', name: 'Ember Charge', kind: 'damage', value: 6 },
  { id: 'pierce', type: 'lancer', name: 'Pierce Line', kind: 'damage', value: 3 },
  { id: 'gallop', type: 'lancer', name: 'Gallop', kind: 'haste', value: 2 },
  { id: 'lancewall', type: 'lancer', name: 'Lance Wall', kind: 'shield', value: 3 },
  { id: 'aimed', type: 'archer', name: 'Aimed Shot', kind: 'damage', value: 5 },
  { id: 'volley', type: 'archer', name: 'High Volley', kind: 'damage', value: 2 },
  { id: 'mark', type: 'archer', name: 'Mark Prey', kind: 'damage', value: 3 },
  { id: 'retreat', type: 'archer', name: 'Swift Retreat', kind: 'haste', value: 2 },
  { id: 'fireball', type: 'mage', name: 'Fireball', kind: 'damage', value: 7 },
  { id: 'frost', type: 'mage', name: 'Frost Bind', kind: 'damage', value: 3 },
  { id: 'spark', type: 'mage', name: 'Spark Lance', kind: 'damage', value: 4 },
  { id: 'ward', type: 'mage', name: 'Rune Ward', kind: 'shield', value: 5 },
  { id: 'mend', type: 'cleric', name: 'Mend', kind: 'heal', value: 12 },
  { id: 'bless', type: 'cleric', name: 'Blessing', kind: 'shield', value: 6 },
  { id: 'smite', type: 'cleric', name: 'Smite', kind: 'damage', value: 4 },
  { id: 'renew', type: 'cleric', name: 'Renew', kind: 'heal', value: 7 },
  { id: 'backstab', type: 'rogue', name: 'Backstab', kind: 'damage', value: 8 },
  { id: 'smoke', type: 'rogue', name: 'Smoke Veil', kind: 'shield', value: 5 },
  { id: 'dash', type: 'rogue', name: 'Shadow Dash', kind: 'haste', value: 3 },
  { id: 'venom', type: 'rogue', name: 'Venom Edge', kind: 'damage', value: 4 },
  { id: 'javelin', type: 'skirmisher', name: 'Javelin Cast', kind: 'damage', value: 4 },
  { id: 'harry', type: 'skirmisher', name: 'Harry', kind: 'push', value: 1 },
  { id: 'skirmish', type: 'skirmisher', name: 'Skirmish Step', kind: 'haste', value: 2 },
  { id: 'snare', type: 'skirmisher', name: 'Snare Trap', kind: 'damage', value: 3 },
  { id: 'highground', type: 'any', name: 'High Ground Drill', kind: 'damage', value: 2 },
  { id: 'flankdrill', type: 'any', name: 'Flank Drill', kind: 'damage', value: 3 },
  { id: 'secondwind', type: 'any', name: 'Second Wind', kind: 'heal', value: 5 },
  { id: 'ironwill', type: 'any', name: 'Iron Will', kind: 'shield', value: 4 },
];

let nextId = 1;
export function makeUnit(type, side, x, y, name) {
  const base = UNIT_TYPES[type];
  return { id: nextId++, type, side, x, y, name, hp: base.hp, maxHp: base.hp,
    shield: 0, facing: side === 'player' ? 0 : 2, acted: false, moved: false, alive: true };
}
export function abilitiesFor(unit) { return ABILITIES.filter((a) => a.type === unit.type || a.type === 'any'); }
