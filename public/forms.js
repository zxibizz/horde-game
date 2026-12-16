// Who fights: heroes, the two ways of each, their blows and tricks, relics, the horde's kinds, battles and chiefs.
// Numbers only; what they do is in sim.js, what they look like is in view.js.
export const HEROES = ['archer', 'fire', 'frost', 'storm', 'druid', 'tinker'];
export const WAYS = ['a', 'b'];
// rate — seconds between shots, n — shots at once, bar — what one hit takes from a barrel, dmg — what it does to an
// enemy, r — how wide; ranks 1 and 2, then 3 and 4 of each way
export const ARMS = {
  archer: [{ rate: 0.42, n: 1, bar: 1, dmg: 37 }, { rate: 0.5, n: 3, bar: 1, dmg: 45 }],
  'archer-a': [{ rate: 0.5, n: 5, bar: 1, dmg: 53 }, { rate: 0.32, n: 9, bar: 1, dmg: 58 }],          // a storm of arrows
  'archer-b': [{ rate: 1.5, n: 1, bar: 17, dmg: 290, r: 1.3 }, { rate: 1.25, n: 1, bar: 34, dmg: 560, r: 1.7 }],   // one bolt through everybody
  fire: [{ rate: 1.2, n: 1, bar: 4, dmg: 98, r: 3.1 }, { rate: 1.25, n: 1, bar: 8, dmg: 122, r: 3.6 }],
  'fire-a': [{ rate: 1.7, n: 3, bar: 6, dmg: 144, r: 3.5 }, { rate: 2.1, n: 3, bar: 16, dmg: 190, r: 4 }],
  'fire-b': [{ rate: 1.7, n: 1, bar: 22, dmg: 175, r: 3.9 }, { rate: 2, n: 2, bar: 24, dmg: 150, r: 4 }],          // lava that stays
  frost: [{ rate: 1.5, n: 1, bar: 4, dmg: 66, r: 2.9 }, { rate: 1.5, n: 1, bar: 8, dmg: 98, r: 3.8 }],
  'frost-a': [{ rate: 1.6, n: 1, bar: 17, dmg: 130, r: 5 }, { rate: 1.6, n: 2, bar: 19, dmg: 162, r: 5 }],
  'frost-b': [{ rate: 1.1, n: 1, bar: 12, dmg: 120, r: 1.5 }, { rate: 1.1, n: 3, bar: 9, dmg: 150, r: 1.6 }],       // lances of ice
  storm: [{ rate: 1.45, n: 1, bar: 4, dmg: 44 }, { rate: 1.45, n: 1, bar: 8, dmg: 66 }],
  'storm-a': [{ rate: 1.6, n: 1, bar: 17, dmg: 95 }, { rate: 1.5, n: 1, bar: 36, dmg: 130 }],
  'storm-b': [{ rate: 0.32, n: 1, bar: 3.6, dmg: 40 }, { rate: 0.26, n: 2, bar: 4, dmg: 54 }],                      // a spark that never stops
  druid: [{ rate: 0.9, n: 1, bar: 2.2, dmg: 34 }, { rate: 0.85, n: 1, bar: 4, dmg: 50 }],
  'druid-a': [{ rate: 0.8, n: 1, bar: 8, dmg: 64 }, { rate: 0.7, n: 2, bar: 8, dmg: 76 }],
  'druid-b': [{ rate: 0.6, n: 1, bar: 8, dmg: 96 }, { rate: 0.6, n: 2, bar: 8, dmg: 100 }],
  tinker: [{ rate: 1.2, n: 1, bar: 4, dmg: 105, r: 2.8 }, { rate: 1.25, n: 1, bar: 9, dmg: 150, r: 2.9 }],
  'tinker-a': [{ rate: 1.7, n: 3, bar: 8, dmg: 215, r: 2.9 }, { rate: 1.6, n: 4, bar: 12, dmg: 210, r: 3 }],          // a battery
  'tinker-b': [{ rate: 1.9, n: 1, bar: 19, dmg: 170, r: 2.6 }, { rate: 1.6, n: 1, bar: 32, dmg: 220, r: 2.9 }],     // a minefield
};
// The blows: cost in diamonds of the squad's common energy; the shape a finger puts on the field — a circle (r), a lane
// from the hero through the point (r — half its width), a band across the field (w — half its length)
export const BLOWS = {
  'archer-a': { cost: 1, shape: 'ring', r: 10 }, 'archer-b': { cost: 1, shape: 'lane', r: 2.6 },
  'fire-a': { cost: 2, shape: 'lane', r: 8 }, 'fire-b': { cost: 2, shape: 'ring', r: 8.5 },
  'frost-a': { cost: 1, shape: 'ring', r: 10 }, 'frost-b': { cost: 1, shape: 'band', r: 1.5, w: 11 },
  'storm-a': { cost: 2, shape: 'ring', r: 12 }, 'storm-b': { cost: 1, shape: 'ring', r: 7.5 },
  'druid-a': { cost: 1, shape: 'lane', r: 5.5 }, 'druid-b': { cost: 1, shape: 'ring', r: 7.5 },
  'tinker-a': { cost: 2, shape: 'ring', r: 9 }, 'tinker-b': { cost: 1, shape: 'ring', r: 7 },
};
// the druid's animals: how many, how strong
export const PETS = {
  druid: [{ kind: 'wolf', n: 1, hp: 260, dps: 70 }, { kind: 'wolf', n: 2, hp: 330, dps: 90 }],
  'druid-a': [{ kind: 'wolf', n: 4, hp: 380, dps: 120 }, { kind: 'wolf', n: 6, hp: 480, dps: 170 }],
  'druid-b': [{ kind: 'bear', n: 1, hp: 3600, dps: 560 }, { kind: 'bear', n: 1, hp: 5400, dps: 850 }],
};
export const MINES = { tinker: [null, { every: 5, max: 4, dmg: 170, r: 2.8 }], 'tinker-a': [null, null], 'tinker-b': [{ every: 1.7, max: 12, dmg: 230, r: 3.1 }, { every: 1, max: 18, dmg: 320, r: 3.4 }] };

// Relics change the rules for the whole battle; need — who must be in the squad for it to be offered
export const RELICS = {
  blood: {}, glass: {}, blast: { need: (S) => S.has('fire', 'archer-a') }, shatter: { need: (S) => S.has('frost') },
  crit: {}, reaper: {}, ram: {}, well: {}, echo: { need: (S) => S.squads.some((q) => q.way) }, twin: {}, embers: { need: (S) => S.has('fire') },
  chain: { need: (S) => S.has('storm') }, pack: { need: (S) => S.has('druid') }, mines: { need: (S) => S.has('tinker-b') || (S.hero('tinker')?.lv === 2) },
  ricochet: { need: (S) => S.has('archer') }, loner: { need: (S) => S.squads.length < 4 },
};
export const RELIC_LIST = Object.keys(RELICS);
// what a barrel may hold besides a hero: all of it works at once, where it stands or for everybody; nothing of it stays
export const BOONS = ['heal', 'haste', 'powder', 'ice'];

// A blow that hits what its way is made for gives a diamond back: what it counts, and how many are needed. What the
// finger shows while aiming is what will be counted (S.goal in sim.js).
export const GOALS = {
  'archer-a': { n: 30 },              // a dense crowd in the circle
  'archer-b': { n: 10 },               // that many on one line
  'fire-a': { n: 42 },                // the widest sweep
  'fire-b': { n: 12, of: 'burning' },  // those already on fire
  'frost-a': { n: 20, of: 'far' },    // the horde while it is still far away
  'frost-b': { n: 12, of: 'near' },    // at the very last moment
  'storm-a': { n: 2, of: 'big' },     // a troll, a shaman or the chief
  'storm-b': { n: 6, of: 'iron' },    // iron draws lightning
  'druid-a': { n: 22 },               // the pack's road
  'druid-b': { n: 10, of: 'near' },    // right before the heroes
  'tinker-a': { n: 5, of: 'special' },// anybody but plain goblins
  'tinker-b': { n: 18, of: 'ahead' }, // nobody in the circle, many on their way to it
};

// What a hero brings to a run of his own, one at a time (two, when he is a master): learned with his level, in this order
export const TRICKS = {
  archer: ['mark', 'pin', 'draw'], fire: ['spread', 'phoenix', 'keg'], frost: ['crack', 'shield', 'feet'],
  storm: ['rod', 'dynamo', 'brim'], druid: ['roots', 'honey', 'horn'], tinker: ['scrap', 'fuse', 'trap'],
};
export const TRICK_LIST = HEROES.flatMap((k) => TRICKS[k]);
export const heroOf = (trick) => HEROES.find((k) => TRICKS[k].includes(trick));

export const KIND = {
  goblin: { hp: 26, v: 2.5, r: 0.6, dps: 2 },
  armor: { hp: 80, v: 1.9, r: 0.74, dps: 4, arm: 1 },
  runner: { hp: 30, v: 4.6, r: 0.72, dps: 3 },
  bat: { hp: 34, v: 3.7, r: 0.7, dps: 3, air: 1 },
  bomber: { hp: 60, v: 3.1, r: 0.72, dps: 0, bomb: 1 },
  shaman: { hp: 210, v: 1.7, r: 0.8, dps: 4, ward: 8, tap: 1 },
  troll: { hp: 900, v: 1.5, r: 1.75, dps: 25, big: 1 },
  thief: { hp: 300, v: 6.5, r: 0.8, dps: 0, thief: 1, tap: 1 },
  totem: { hp: 4600, v: 0, r: 1.4, dps: 0, big: 1, totem: 1 },
  boss: { hp: 190000, v: 1.3, r: 3.1, dps: 80, big: 1, boss: 1 },
  witch: { hp: 115000, v: 1.5, r: 2.6, dps: 70, big: 1, boss: 1 },
  ram: { hp: 150000, v: 3, r: 3.1, dps: 0, big: 1, boss: 1 },
};
// Who waits behind a door. flow — how many come as a plain stream; arm, run — the share of armor and riders in it;
// beat — the stream comes in surges that long; packs — [who, from what second, every how many seconds, how many, in what order]:
//   crowd — a heap; row — a line across the field; lane — a tight column; sides — from both edges; ring — around a shaman
export const FIGHTS = {
  goblins: { flow: 1.5, arm: 0.04, run: 0.03, beat: 11, packs: [] },
  bats: { flow: 0.4, arm: 0, run: 0.05, packs: [['bat', 3, 5.5, 8, 'sides']] },
  armored: { flow: 0.3, arm: 0.3, run: 0, packs: [['armor', 2, 8.5, 13, 'row']] },
  bombers: { flow: 0.95, arm: 0.04, run: 0, packs: [['bomber', 4, 7, 4, 'crowd']] },
  shamans: { flow: 0.3, arm: 0.06, run: 0.04, packs: [['shaman', 2, 10.5, 1, 'ring']] },
  riders: { flow: 0.25, arm: 0, run: 0.25, packs: [['runner', 3, 5.2, 11, 'lane']] },
  trolls: { flow: 0.55, arm: 0.12, run: 0, packs: [['troll', 3, 15, 2, 'row']] },
};
export const FIGHT_LIST = Object.keys(FIGHTS);
// a few of another kind come along: it makes the same door another battle
export const GUESTS = {
  bats: ['bat', 18, 17, 5, 'sides'], armored: ['armor', 20, 18, 8, 'row'], bombers: ['bomber', 16, 15, 3, 'crowd'],
  shamans: ['shaman', 20, 22, 1, 'ring'], riders: ['runner', 18, 15, 7, 'lane'], trolls: ['troll', 26, 30, 1, 'row'],
};
export const CHIEFS = ['boss', 'witch', 'ram'];
// the player makes the run harder by himself, one skull each
export const SKULLS = ['many', 'tough', 'wounds', 'blind', 'three', 'rage'];
