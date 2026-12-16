// Who fights: heroes, the two ways of each, their blows, relics, the horde's kinds and how its levels differ.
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
  'fire-b': [{ rate: 2.1, n: 1, bar: 22, dmg: 120, r: 3.6 }, { rate: 2, n: 2, bar: 24, dmg: 150, r: 4 }],          // lava that stays
  frost: [{ rate: 1.5, n: 1, bar: 4, dmg: 66, r: 2.9 }, { rate: 1.5, n: 1, bar: 8, dmg: 98, r: 3.8 }],
  'frost-a': [{ rate: 1.6, n: 1, bar: 17, dmg: 130, r: 5 }, { rate: 1.6, n: 2, bar: 19, dmg: 162, r: 5 }],
  'frost-b': [{ rate: 1.1, n: 1, bar: 12, dmg: 120, r: 1.5 }, { rate: 1.1, n: 3, bar: 9, dmg: 150, r: 1.6 }],       // lances of ice
  storm: [{ rate: 1.45, n: 1, bar: 4, dmg: 44 }, { rate: 1.45, n: 1, bar: 8, dmg: 66 }],
  'storm-a': [{ rate: 1.6, n: 1, bar: 17, dmg: 95 }, { rate: 1.5, n: 1, bar: 36, dmg: 130 }],
  'storm-b': [{ rate: 0.32, n: 1, bar: 3.6, dmg: 40 }, { rate: 0.26, n: 2, bar: 4, dmg: 54 }],                      // a spark that never stops
  druid: [{ rate: 0.9, n: 1, bar: 2.2, dmg: 34 }, { rate: 0.85, n: 1, bar: 4, dmg: 50 }],
  'druid-a': [{ rate: 0.8, n: 1, bar: 8, dmg: 64 }, { rate: 0.7, n: 2, bar: 8, dmg: 76 }],
  'druid-b': [{ rate: 0.8, n: 1, bar: 8, dmg: 64 }, { rate: 0.7, n: 2, bar: 8, dmg: 76 }],
  tinker: [{ rate: 1.2, n: 1, bar: 4, dmg: 105, r: 2.8 }, { rate: 1.25, n: 1, bar: 9, dmg: 150, r: 2.9 }],
  'tinker-a': [{ rate: 2, n: 3, bar: 8, dmg: 170, r: 2.7 }, { rate: 1.6, n: 4, bar: 12, dmg: 210, r: 3 }],          // a battery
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
  'druid-b': [{ kind: 'bear', n: 1, hp: 2300, dps: 330 }, { kind: 'bear', n: 1, hp: 4200, dps: 620 }],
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
export const BOONS = ['heal', 'haste', 'chest'];

export const KIND = {
  goblin: { hp: 26, v: 2.5, r: 0.6, dps: 2 },
  armor: { hp: 80, v: 1.9, r: 0.74, dps: 4, arm: 1 },
  runner: { hp: 30, v: 4.4, r: 0.72, dps: 3 },
  bat: { hp: 34, v: 3.7, r: 0.7, dps: 3, air: 1 },
  bomber: { hp: 60, v: 3.1, r: 0.72, dps: 0, bomb: 1 },
  shaman: { hp: 210, v: 1.7, r: 0.8, dps: 4, ward: 8, tap: 1 },
  troll: { hp: 900, v: 1.5, r: 1.75, dps: 25, big: 1 },
  boss: { hp: 34000, v: 1.3, r: 3.1, dps: 80, big: 1, boss: 1 },
};
// What a level's horde is made of besides goblins and trolls: the share of armor and of riders, and how often packs of
// bats, bombers and shamans come — [from what second, every how many seconds, how many]
const MIX = {
  mixed: { arm: 1, run: 1, bomber: [52, 21, 3], shaman: [78, 27, 1], bat: [104, 23, 5] },
  bats: { arm: 0.6, run: 1, bomber: [80, 30, 3], shaman: [110, 34, 1], bat: [24, 12, 7] },
  bombers: { arm: 0.8, run: 0.8, bomber: [20, 10, 4], shaman: [95, 34, 1], bat: [110, 26, 5] },
  shamans: { arm: 1, run: 0.8, bomber: [75, 28, 3], shaman: [26, 14, 2], bat: [100, 26, 5] },
  riders: { arm: 0.4, run: 3.2, bomber: [60, 24, 3], shaman: [90, 30, 1], bat: [80, 22, 6] },
  armored: { arm: 2.3, run: 0.5, bomber: [60, 22, 3], shaman: [60, 24, 1], bat: [110, 26, 5] },
};
export const THEMES = ['mixed', 'bats', 'armored', 'bombers', 'shamans', 'riders'];
export const themeOf = (level) => THEMES[(level - 1) % THEMES.length];
export const mixOf = (level) => MIX[themeOf(level)];
