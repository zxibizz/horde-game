// The battle, rules only (no pictures): x 0..390 across, y 0..600 up from the wall. The hero stands in the middle of the ship and
// shoots by himself out of one of four guns, so do his drones and those at his sides, who also strike hard when a crowd is worth it. The player
// builds the ship out of modules (ship.js) and has one thing for the finger: the blow. The first arm (arm.*) decides whom it
// reaches: a lane, a round, a strip across, a heap pulled together, a front thrown back, a chain from one to the next, a single one
// hit so hard that the rest flies on behind him, or everybody around by a small rocket each; the second (mix.*) lives off those just struck, and those at
// the sides answer it, each on a condition of his own. A tap on a barrel sets it off and costs nothing.
// Fire, ice, current and weight belong to the helpers: the blow and the gun carry none of them, they only make use of what a helper has done.
// What makes a battle is how those meet on the same enemy (REACT), what the field offers (river, bridges,
// barrels, dry grass) and the enemies that ask for an answer of their own: a shell, a worm, a mother, a brain, a brute.
// One battle is one stop of a flight (run.js): some four waves, about a minute and a half. It is given the hull, the cards
// and the modules brought along; the place (a river of water or of lava), the threat and the danger make it differ.
// And so does its kind (KINDS): the ordinary one goes on at the wall; in a rush the ship flies through rocks and a swarm till the
// end of the road; in a ring the hero stands at a beacon in the middle of the field and they come from everywhere; nests stand
// on the field and breed till they are broken; in a raid a convoy drives by, harms nobody and carries scrap, and what is not stopped
// is gone; in a duel there is one flying enemy who dodges, hides and loads a beam: a blow at that moment breaks it off. What is far and what is near is always reckoned from him: far(e), OY.
import { ARMS, GOLD, NESTS, shipOf, copy, makeDeck, plus, minus, next, growing, topOf } from './ship.js';
export const W = 390, LEN = 600, DT = 1 / 30, MID = 195, SIDE_X = [48, 342], NEST = [122, 268, 92, 298], RIVER = { y: 320, h: 22 }, FAR = 345, GRADES = 5, KINDS = ['rush', 'ring', 'nest', 'raid', 'duel'], ROADS = [125, 215, 305], POSTS = [[195, 320], [96, 275], [294, 275], [150, 335], [240, 335], [195, 240]], HEART = 285, DOME = 104;
export const KIND = {
  goblin: { hp: 46, v: 31, r: 14, dps: 2.6, xp: 1.4 },
  runner: { hp: 80, v: 56, r: 15, dps: 3.6, xp: 2 },
  saucer: { hp: 70, v: 40, r: 15, dps: 3.6, xp: 2, air: 1 },
  bomber: { hp: 90, v: 36, r: 15, dps: 0, xp: 2.4, bomb: 13 },
  shield: { hp: 170, v: 27, r: 17, dps: 5, xp: 3.6 },
  mole: { hp: 220, v: 34, r: 18, dps: 7, xp: 4.5 },
  banner: { hp: 250, v: 29, r: 16, dps: 3, xp: 5.5, aura: 105 },
  hive: { hp: 620, v: 24, r: 27, dps: 6, xp: 10, big: 1, air: 1 },
  troll: { hp: 1150, v: 19, r: 29, dps: 11, xp: 12, big: 1, plates: 2 },
  nest: { hp: 2030, v: 0, r: 34, dps: 0, xp: 7, big: 1, still: 1 },
  rock: { hp: 52, v: 62, r: 18, dps: 0, xp: 0.5, bomb: 3, air: 1, rock: 1 },
  boulder: { hp: 230, v: 40, r: 34, dps: 0, xp: 2, bomb: 7, air: 1, big: 1, rock: 1 },
  // the convoy of a raid: loot is the scrap got for each, one of it with every plate knocked off, the rest with the wagon. They only drive
  cart: { hp: 150, v: 47, r: 17, dps: 0, xp: 3, loot: 1 },
  hauler: { hp: 420, v: 31, r: 30, dps: 0, xp: 8, big: 1, loot: 2, plates: 1 },
  vault: { hp: 1400, v: 23, r: 40, dps: 0, xp: 12, big: 1, loot: 5, plates: 3 },
  ace: { hp: 3600, v: 0, r: 34, dps: 0, xp: 0, big: 1, lead: 1, air: 1 },
  // the two who end the first acts of a flight: with either of them dead the battle is won
  chief: { hp: 2900, v: 15, r: 30, dps: 14, xp: 0, big: 1, lead: 1, aura: 130 },
  queen: { hp: 3300, v: 14, r: 38, dps: 14, xp: 0, big: 1, lead: 1, air: 1 },
  boss: { hp: 9500, v: 12, r: 46, dps: 26, xp: 0, big: 1, boss: 1, plates: 3 },
};
// how each kind arrives, and how long the first of a squad takes: out of a gate, in a flash, down a ship's beam, from the
// sky, from under the ground, and the king simply falls. Till he has arrived nobody can hit him and he hits nobody
export const COME = { goblin: ['gate', 0.8], troll: ['gate', 1], runner: ['beam', 0.7], banner: ['beam', 0.8], shield: ['ship', 1.5], bomber: ['ship', 1.5], saucer: ['sky', 1.2], hive: ['sky', 1.8], mole: ['dig', 0.7], nest: ['root', 0.9], rock: ['drift', 0.01], boulder: ['drift', 0.01], cart: ['drift', 0.01], hauler: ['drift', 0.01], vault: ['drift', 0.01], ace: ['sky', 1.6], chief: ['beam', 1.4], queen: ['sky', 2], boss: ['fall', 1.6] };
export const REACT = ['blast', 'steam', 'shatter', 'short'];
// spit: who hits the ship from afar — how hard, how often, from how far. So a battle costs hull by how long they are let live,
// and not only when the whole crowd breaks through. fliers: how many saucers come with a wave, by the stop. breach: at what hull the
// ship throws everybody back, and what part of their strength that takes (burst)
// force: how strong ours are in every battle of a flight, whatever cards were taken: a card gives what is written on it and no more. brace: the more
// hull a battle has cost, the tighter the bulkheads hold (at so much lost next to nothing goes through; with a chief of an act later, with the king never)
export const TUNE = { hp: 2.2, cards: [3, 2, 2, 2, 1, 1, 1, 1, 1], force: [1.05, 2.9, 5.3, 7, 8.5, 9.2, 9.1, 9, 9.2, 9.7], brace: [45, 50], least: 0.15, late: 2.4, wild: 1.3, reign: 2, chief: 0.75, queen: 0.7, lead: 0.7, lead2: [0.82, 0.9, 0.83, 0.7, 0.72], up: 0, up2: 0.93, step: 0.2, boss: 26, gun: 60, grow: 0.03, might: 0.09, pair: 0.24, third: 2.4, kill: 6, sway: 2.4, flak: 110, plate: 15, plateD: 400, mirror: 6, mirrorD: 400, drop: 8, keg: 2, drone: 1.7, danger: [0, 0.85, 1, 1.25], bite: 0.4, edge: 2, brink: 20, near: [1, 1.7, 2.2, 2.8], side: 0.5, charge: 7.5, cast: 13, rush: [0.85, 0.9, 0.9, 1, 1.1], ring: 0.9, nest: [1, 1.4, 1.2, 0.95, 0.92], raid: 1.35, duel: 1.25, carts: [0.62, 0.5, 0.42, 0.4, 0.38], ace: [1, 0.9, 0.76, 0.68, 0.6], lance: 7, foil: 3.5, guard: 24, regrow: 13, leg: 19, rocks: [2.5, 2.4, 2.2, 1.8, 1.6], brood: 6.5, crop: 150, need: 9, needUp: 5, breath: 12,
  spit: { saucer: [2.6, 4.5, 360], chief: [2.8, 6, 520], queen: [2.8, 6, 560], boss: [4, 6, 560], nest: [1.1, 10, 600] }, fliers: [2, 4, 4, 5, 5, 6, 6, 7, 7], breach: [60, 30], burst: 0.45,
  arm: { gun: 410, rocket: 200, grav: 80, laser: 300, wave: 100, saw: 290, rail: 1850, swarm: 105 }, mix: { gun: 90, rocket: 112, grav: 77, laser: 192, wave: 128, saw: 176, rail: 672, swarm: 112 }, pure: 2, sole: 2.56, mixed: 1.28, reply: 3, haste: 0.8, steadyfire: 1.4, lone: 0.3, crown: 0.7, swarm: [1.75, 1.75, 1.75, 1.7, 1.5], own: { pylon: 1.1, turret: 0.24, coil: 0.6, oil: 1.1, frost: 0.34, void: 0.9 }, chill: 1, lock: 0.9, ray: 110, after: 48, jolt: 450, chip: 320, soak: 520, slick: 4.5, thick: 0.28, stuck: 1.42, bulk: 0.48, auto: 0.53, fuse: 2.2, flame: 8,
  // the other guns: how many bullets of the first one a pellet, a shell and a clot are worth, and how often they come, before and after the second step; what a helper's branch does besides, against ours
  base: { scatter: 1.75, mortar: 8.5, plasma: 10 }, load: { scatter: [1.1, 0.85], mortar: [2.6, 2], plasma: [1.9, 1.45] }, knack: { oil: 1, frost: 1, coil: 1, pylon: 1, turret: 1, void: 1 },
  // a wave: [near, far] — how wide on either side, how hard it hits, how hard it throws; near ends at this far from the ship, far begins at that.
  // a pylon that sweeps: how hard, how often; one that melts: a second of it cold, how many times hotter it gets by level, in how long
  gale: { at: [170, 430], half: [1.5, 0.2], hard: [2.7, 1], push: [2, 0.9] }, burn: [0, 54, 62], every: [0, 5, 4.5], sun: 36, melt: 165, hot: [0, 5, 8], heatup: 4 };
// what the branches of the helpers do to the killed and the wounded, by how far they have gone (1 and 3; a pylon 1 and 2): how far and how hard those who burnt blow up; how wide and how
// hard a pillar falls; how far and how hard a thrown one flies; below what share of his strength one vanishes, what is torn off a big one with every quarter
export const EL = { ember: [0, 48, 58, 66], emberD: [0, 28, 54, 100], nova: [0, 10, 8, 6], orbR: [0, 62, 74], orbD: [0, 80, 115], far: [0, 150, 200, 240], tossD: [0, 42, 80, 170], thr: [0, 0.25, 0.35, 0.45], bite: [0, 0.07, 0.1, 0.12], biteD: [0, 40, 60, 80] };
const TAU = Math.PI * 2;
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
// the ground differs from battle to battle: where the bridges stand and where the grass is dry
const GROUND = [
  { bridges: [95, 295], w: 48, grass: [[196, 235, 50], [60, 165, 42], [330, 440, 44]] },
  { bridges: [195], w: 80, grass: [[96, 215, 48], [296, 200, 50], [195, 445, 46]] },
  { bridges: [72, 262], w: 50, grass: [[268, 175, 52], [92, 430, 44], [330, 420, 40]] },
  { bridges: [132, 318], w: 50, grass: [[122, 185, 52], [306, 430, 46], [60, 440, 40]] },
];
// squads by wave: seconds after its beginning, whom, how many, where. Every threat has a wave of its own and a squad for the mixed ones
const TASK = {
  shield: ['0 shield 3 c; 2 goblin 7 c; 8 shield 3 l; 9.5 goblin 7 l; 15 goblin 7 r', 'shield 3 '],
  mole: ['0 mole 2 c; 2 goblin 7 l; 7 mole 2 r; 9 goblin 7 r; 14 mole 2 l; 15 goblin 7 c', 'mole 3 '],
  hive: ['0 goblin 7 c; 2 hive 1 c; 6 saucer 5 l; 11 goblin 7 r; 16 saucer 5 r', 'hive 1 '],
  banner: ['0 goblin 7 c; 1.5 banner 1 c; 4 goblin 7 c; 9 goblin 7 l; 10.5 banner 1 l; 12 runner 5 l', 'banner 1 '],
  runner: ['0 runner 3 l; 1 runner 3 r; 5 goblin 7 c; 10 runner 5 c; 14 goblin 7 l; 16 runner 4 r', 'runner 4 '],
  bomber: ['0 bomber 3 l; 2 goblin 8 c; 6 bomber 3 r; 8 goblin 8 l; 13 saucer 5 c; 16 bomber 3 c', 'bomber 3 '],
  troll: ['0 troll 1 c; 3 goblin 7 l; 6 goblin 7 r; 12 troll 1 l; 13 goblin 8 c', 'troll 1 '],
};
const near = (hop, kind) => [['runner', 'shield', 'bomber'], ['mole', 'banner'], ['hive', 'troll']].slice(0, Math.min(3, hop + 1)).flat().filter((k) => fits(k, kind));
// no worms in space, and neither they nor the mothers ride with a convoy
export const fits = (k, kind) => !(k === 'mole' && kind === 'rush' || ['mole', 'hive'].includes(k) && kind === 'raid');
// all the scrap a convoy carries
const CONVOY = [['cart 2', 'hauler 1'], ['hauler 1', 'cart 2'], ['cart 1', 'hauler 2'], ['vault 1', 'hauler 1']];
export const HAUL = CONVOY.flat().reduce((a, g) => a + KIND[g.split(' ')[0]].loot * g.split(' ')[1], 0);
export function script(R, { hop = 0, threat = 'shield', king = null, kind = null, lead = null } = {}) {
  const [a, b, c] = near(lead === 'chief' ? 1 : hop, kind).filter((k) => k !== threat).map((v) => [R(), v]).sort((p, q) => p[0] - q[0]).map((v) => v[1]), T = (k) => TASK[k][1];
  const l = king ? [
    ['horde', `0 goblin 7 c; 3 goblin 7 l; 6 ${T(a)}r; 8 goblin 8 r; 12 ${T(b)}c`],
    ['boss', `0 boss 1 c; 5 goblin 7 l; 9 goblin 7 r; 15 ${T(a)}l; 16 goblin 7 c; 23 ${T(c)}r; 24 goblin 10 r; 31 bomber 3 c; 38 ${T(b)}l; 39 goblin 10 c; 47 ${T(c)}r; 48 runner 5 l`],
  ] : kind === 'duel' ? [
    ['duel', `0 ace 1 c; 8 goblin 5 l; 17 goblin 5 r`],
    ['mix', `0 goblin 6 c; 9 ${T(threat)}l; 20 goblin 6 r`],
    ['mix', `0 goblin 6 l; 9 ${T(threat)}r; 20 goblin 7 c; 30 ${T(a)}l; 40 goblin 7 r`],
  ] : kind === 'raid' ? CONVOY.map(([p, q], i) => ['raid', `0 ${p} ${i % 2}1; 0.8 goblin 6 ${i % 2}1; 6 ${T(i % 2 ? a : threat)}${1 - i % 2}2; 7 goblin 5 ${1 - i % 2}2; 9 ${q} ${1 - i % 2}0; 10 goblin 6 ${1 - i % 2}0; 17 ${T(threat)}${i % 2}2`]) : lead ? [
    ['horde', `0 goblin 5 c; 3 goblin 5 l; 5 ${T(threat)}c; 8 goblin 7 r; 13 goblin 7 c`],
    ['mix', `0 ${T(a)}l; 2 goblin 8 c; 8 ${T(threat)}r; 12 goblin 8 l`],
    ['lead', `0 ${lead} 1 c; 4 goblin 7 l; 8 goblin 7 r; 13 ${T(threat)}l; 19 goblin 8 c; 26 ${T(b)}r; 33 goblin 8 l; 40 ${T(threat)}c; 47 goblin 9 r; 54 ${T(a)}l`],
  ] : [
    ['horde', `0 goblin 4 c; 3 goblin 4 l; ${hop ? `5 ${T(threat)}c; ` : ''}7 goblin 6 r; 12 goblin 6 c`],
    [threat, TASK[threat][0]],
    ['mix', `0 ${T(a)}l; 2 goblin 8 c; 7 saucer 4 r; 9 ${T(threat)}r; 12 goblin 8 l; 15 ${T(a)}c`],
    ['swarm', `0 ${T(threat)}l; 0.4 ${T(threat)}r; 2 goblin 10 c; 8 ${T(b)}c; 10 goblin 10 l; ${hop > 2 ? '11 troll 1 c; ' : ''}14 ${T(threat)}c; 16 goblin 8 r`],
  ];
  const fly = !kind || kind === 'ring' ? TUNE.fliers[hop] ?? 6 : 0;   // those who shoot from afar come with every wave
  return l.map(([name, s], i) => ({ name, list: (fly && !king ? `${s}; ${i ? 5 : 14} saucer ${fly} ${'lrc'[i % 3]}` : s).split('; ').map((g) => { const [at, k, n, w] = g.split(' '); return { at: +at, k, n: hop > 2 && i && ['shield', 'mole', 'runner'].includes(k) ? +n + 1 : +n, w }; }) }));
}

const POWER = [1, 1, 1.25, 1.5, 1.8, 2.15];   // the second arm by its level
const QUICK = [1, 0.8, 0.62, 0.55];   // the load of a rocket by the level of Quick hands
export function makeBattle({ seed = 1, grade = 1, hull = 100, ship = null, points = 0, cards = [], mods = [], stop = {} } = {}) {
  ship = ship ? copy(ship) : shipOf(cards, mods);
  const { hop = 0, arena = 'valley', danger = 1, king: habit = null, kind = null, lead = null } = stop, raid = kind === 'raid', duel = kind === 'duel', last = habit || lead || duel, rush = kind === 'rush', round = kind === 'ring', brood = kind === 'nest', river = !rush && !round && !raid, icy = arena === 'ice', tar = arena === 'swamp', OY = round ? HEART : 40, lava = arena === 'lava', [LX, RX, BT, TP] = round ? [-52, W + 52, -100, LEN + 85] : raid ? [-130, W + 130, 0, LEN] : [0, W, 0, LEN];
  const R = rng(seed * 7919 + 3), Q = TUNE, map = GROUND[Math.floor(R() * GROUND.length)], deck = makeDeck(ship), mod = deck.mod, has = deck.has, lv = deck.lv, sl = (k) => lv(`side.${k}`);
  const S = { seed, grade, deck, ship, points, added: [], harm: 0, plate: 0, huge: 0, mirror: mod('mirror') ? TUNE.mirror : 0, arena, hop, mods: deck.mods, habit, kind, lead, river, loot: 0, lost: 0, tired: 1, oy: OY, guard: round ? TUNE.guard : 0, guardAt: 0, breaches: TUNE.breach.filter((v) => hull <= v).length, waves: 0, mute: 0, t: 0, wave: 0, wt: 0, rank: 1, up: 0, xp: 0, need: 1, since: 0, rise: 0, e: [], shots: [], zones: [], ev: [], wall: hull, over: null, pause: null, boss: null, done: 0, kills: 0, taken: [],
    hero: { k: 'gun', x: MID, cd: 0.4, atk: 0, n: 0, a: Math.PI / 2 }, sides: [null, null], drones: [], dives: false, force: 1, embers: 0, toss: [], charge: 0.45, arm: null, mix: null, ripe: null, ripeT: 0, props: [],
    w: map.w, bridges: (river && !icy ? map.bridges : []).map((x) => ({ x, hp: 3, down: 0 })), grass: (rush || raid || icy ? [] : map.grass).map(([x, y, r]) => ({ x, y, r, dry: 1, t: 0 })),
    stat: { by: {}, lost: {}, react: { blast: 0, steam: 0, shatter: 0, short: 0 }, blows: 0, best: 0, all: 0, re: {} } };
  const nests = hop > 2 ? [[195, 250], [82, 400], [308, 412], [195, 470]] : [[195, 250], [82, 412], [308, 424]], waves = brood ? nests.map(() => ({ name: 'nest', list: [] })) : script(R, { hop, threat: stop.threat, king: habit, kind, lead }), seen = {}; S.waves = waves.length;
  // how far the flight has gone, in the waves of one long battle: what both sides' strength is reckoned from
  const far = () => Math.min(hop, 5) * 2.1 + Math.max(0, hop - 5) * Q.late + Math.max(0, hop - 8) * Q.wild + Math.max(0, S.wave - 1) * 0.5, desperate = () => (mod('edge') && S.wall < Q.brink ? Q.edge : 1);
  let id = 1, later = [], queue = [];
  const ev = (type, o = {}) => S.ev.push({ type, ...o }), at = (t, f) => later.push({ at: S.t + t, f });
  // how strong the horde is, how strong a reaction or a blow is, how strong one of ours is
  const tough = () => Q.hp * (hop ? 1 : 0.62 + 0.38 * Math.min(1, S.t / 40)) * (1 + Q.up * far() + Q.up2 * far() ** 2) * Q.danger[danger] * (lead ? Q[lead] : 1) * (Q[kind]?.[Math.min(hop, 4)] ?? Q[kind] ?? 1) * (1 + Q.step * (grade - 1) * (hop ? 1 : 0.7));
  // strength (S.force) comes with the battles flown and a little from what goes together; the cards change what is done with it
  const might = () => (1 + Q.might * far()) * S.force * desperate(), pw = () => (1 + Q.grow * far()) * S.force * desperate();
  const weigh = () => { const i = Math.min(hop, Q.force.length - 2), a = Q.force[i]; S.force = (a + (Q.force[i + 1] - a) * Math.min(1, S.wave / Math.max(1, S.waves))) * (1 + Q.pair * deck.pairs().length); };
  const side = (k) => S.sides.find((h) => h?.k === k), mine = (k) => pw() * Q.side * Q.own[k] * [1, 1, 1.25, 1.6][sl(k)], lone = (k) => mine(k) * Q.lone, answer = (k) => Q.reply * [1, 1, 1.15, 1.3][sl(k)], called = (k) => mine(k) * answer(k) / Q.side, cold = () => (side('frost') ? 'frost' : 'field'), knack = (k) => might() * Q.knack[k];
  const each = (f) => { for (const e of S.e) if (!e.dead) f(e); };
  const around = (x, y, r, f) => each((e) => { const d = hyp(e.x - x, e.y - y); if (d < r + e.r * 0.6) f(e, d); });
  // how far he is from what he goes for, and which way it lies
  const dist = (e) => (round ? hyp(e.x - MID, e.y - OY) : e.y), reach = (e) => e.k === 'nest' || raid || dist(e) <= FAR, to = (e) => { if (!round) return [0, -1]; const d = dist(e) || 1; return [(MID - e.x) / d, (OY - e.y) / d]; }; S.far = dist; S.box = { l: LX, r: RX, b: BT, t: TP };
  const point = (x0, x, y) => Math.atan2(round ? y - OY : Math.max(20, y - OY), x - x0);
  const left = (e) => KIND[e.k].loot - (e.spilt || 0), drops = (e, n, all = 0) => { e.spilt = (e.spilt || 0) + n; S.loot += n; ev('loot', { x: e.x, y: e.y, n, all }); };   // the scrap still on a wagon; all: it is down, and so much was on it
  const up = (e) => !(e.dig > 0) && !(e.come > 0) && !(raid && (e.x < 4 || e.x > W - 4)), weight = (e) => (KIND[e.k].boss || KIND[e.k].lead || e.k === 'nest' ? 6 : KIND[e.k].rock ? 1.5 : e.k === 'cart' ? 5 : KIND[e.k].loot ? 7 : KIND[e.k].big ? 4 : e.k === 'goblin' ? 1 : 1.8);
  const inRiver = (e) => river && !KIND[e.k].air && !KIND[e.k].big && up(e) && !(e.fly > 0) && Math.abs(e.y - RIVER.y) < RIVER.h && !S.bridges.some((b) => !b.down && Math.abs(b.x - e.x) < S.w + 3);
  S.inRiver = inRiver;

  // how long the blow of his takes to load, against the usual
  const slow = () => QUICK[lv('hero.quick')] * Q.haste;

  // ---- the horde
  function spawn(k, x, y, o = {}) {
    const K = KIND[k], hp = K.hp * (K.boss ? Q.boss * (1 + 0.2 * (grade - 1)) * (grade >= 5 ? 0.62 : 1) * Q.crown * (hop > 8 ? Q.reign * 1.5 : hop > 5 ? Q.reign : 1) : K.lead ? tough() * Q.lead * Q.lead2[grade - 1] * (k === 'ace' ? Q.ace[grade - 1] * (hop < 3 ? 1.6 : 1) : 1) : K.loot ? tough() * Q.carts[grade - 1] : tough() * (1 + (Q.swarm[grade - 1] - 1) * Math.min(1, hop / 2)) * (K.big && !K.still ? Q.bulk : 1)) * (0.94 + R() * 0.12);
    const e = { id: id++, k, x: clamp(x, LX + K.r, RX - K.r), y, hp, max: hp, r: K.r, slow: 0, stun: 0, ice: 0, chill: 0, burn: 0, oil: 0, wet: 0, hit: 0, fly: 0, kx: 0, ky: 0, ph: R() * 6.28, atk: 0, mv: 1, dead: 0, act: 7, age: 0, due: 0, wait: 0, plates: K.plates || 0, dig: k === 'mole' ? 1 : 0, come: 0, how: COME[k][0], ...o }; e.come0 = e.come;
    e.file = e.x; e.lane = e.y; S.e.push(e); if (K.boss || K.lead) { S.boss ||= e; e.act = K.lead ? 2 : 6 + (S.boss === e ? 0 : 4); } if (!seen[k]) { seen[k] = 1; ev('seen', { k }); }
    return e;
  }
  // a squad arrives together and walks in loose ranks: one sees between them, and a hole in them stays a hole
  function group(g) {
    // a convoy: one after another along its road, out of one side and away into the other
    if (raid) { const way = g.w[0] === '1' ? -1 : 1, y = ROADS[g.w[1]], K = KIND[g.k], row = K.loot ? 1 : 2; for (let i = 0; i < g.n; i++) spawn(g.k, (way > 0 ? -K.r - 8 : W + K.r + 8) - way * Math.floor(i / row) * (K.r * 2 + 16), y + (row > 1 ? (i % 2 ? 30 : -30) : 0) + (R() - 0.5) * 8, { come: 0.01, way }); return; }
    // round the beacon there are six ways in, and never the same one twice running
    if (round) { let i; do i = Math.floor(R() * 6); while (i === S.gate); S.gate = i; }
    const door = round && [[195, 610], [22, 545], [368, 545], [12, 40], [378, 40], [195, -36]][S.gate], cx = (door ? door[0] : { l: 92, c: 195, r: 298 }[g.w]) + (R() - 0.5) * 24, n = g.n, cols = stop.form && ['goblin', 'runner', 'shield'].includes(g.k) ? { file: 2, row: 8 }[stop.form] : g.k === 'goblin' ? 4 : g.k === 'runner' ? 2 : 3, gap = KIND[g.k].r * 2 + 15, [how, t] = COME[g.k], y0 = door ? door[1] : LEN - 96;
    if (g.k === 'boss') { for (const [x, y, d] of n > 1 ? [[110, LEN - 70, 0], [280, LEN - 50, 0.7]] : [[195, LEN - 70, 0]]) { spawn('boss', x, y, { come: t + d }); ev('arrive', { how, k: g.k, x, y, t: t + d, n: 1 }); } return; }
    const rows = Math.ceil(n / cols); ev('arrive', { how, k: g.k, x: cx, y: y0 + (rows - 1) * 17, t: t + (how === 'gate' ? n * 0.09 : 0.3), n });
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols), wide = Math.min(cols, n - row * cols), half = (wide - 1) * gap / 2 + KIND[g.k].r;
      spawn(g.k, clamp(cx, LX + half, RX - half) + (i % cols - (wide - 1) / 2) * gap + (R() - 0.5) * 9, Math.max(BT + 10, y0 + row * (door && door[1] < 200 ? -18 : 36) + (R() - 0.5) * 12), { come: t + (how === 'gate' ? i * 0.09 : R() * 0.3), gx: cx, gy: y0 + (rows - 1) * 17 + 14 });
    }
  }

  // ---- damage and the meeting of elements
  function hurt(e, d, src, o = {}) {
    if (e.dead || !up(e)) return;
    if (KIND[e.k].boss) { if (habit === 'maw' && (src === 'rocket' || src === 'swarm' || o.act && src === S.arm)) { d *= 0.45; if (o.hit && !(S.t < e.ate)) { e.ate = S.t + 0.5; ev('eaten', { x: e.x, y: e.y }); } } if (habit === 'ash' && o.burn) d *= 0.08; }
    d *= S.tired;
    if (e.dome > 0) { if (o.act && !o.tick || o.react) crack(e); d *= 0.08; }
    if (e.soft > 0) d *= 1.6; if (e.mired > S.t && o.act && src !== 'grav' && ARMS.includes(src)) { const n = 1 + (Q.stuck - 1) * answer('void'); d *= n; o = { ...o, re: 'void', part: 1 - 1 / n }; }
    if (e.ice > 0 && o.hit) { d *= 1.5; if (o.hard && ready(e, 0.5)) told('shatter', e); }
    if (e.held > S.t && sl('void') > 2) d *= 1.4;
    if (e.load < 1.1 && o.act && ARMS.includes(src)) { e.load = Q.spit[e.k][1]; ev('no', { x: e.x, y: e.y }); }   // a big blow makes him lose his aim
    const real = Math.min(d, e.hp); e.hp -= d; if (!o.soft) e.hit = 1; S.stat.by[src] = (S.stat.by[src] || 0) + real; S.stat.all += real; if (e.k === 'ace') { if (!S.done) S.xp += real / e.max * Q.crop; if (e.aim > 0 && o.act && ARMS.includes(src)) { e.aim = 0; e.act = 1; e.soft = Q.foil; e.stagger = 2.2; ev('open', { x: e.x, y: e.y }); ev('foiled', { x: e.x, y: e.y }); } } if (o.re) S.stat.re[o.re] = (S.stat.re[o.re] || 0) + real * (o.part || 1);
    e.sum = (e.sum || 0) + d; e.sumAct ||= o.act || o.react; if (!(e.sumT > 0)) e.sumT = 0.35;
    if (e.hp > 0) {   // a big one does not fly: pieces of his armour do
      if (e.plates > 0 && e.hp < e.max * e.plates / (KIND[e.k].plates + 1)) { e.plates--; if (!KIND[e.k].boss) e.stun = Math.max(e.stun, 0.55); ev('plate', { x: e.x, y: e.y, k: e.k, n: e.plates }); if (KIND[e.k].loot) drops(e, 1); }
      if (lv('void.anti') && (src === 'void' || e.mired > S.t && src !== 'field')) unmake(e, o); return;
    }
    e.dead = 0.001; S.kills++; if (!S.done) S.xp += e.called ? 0 : KIND[e.k].xp; if (KIND[e.k].loot) drops(e, left(e), KIND[e.k].loot);
    if (mod('close') && dist(e) < 125) { S.wall = Math.min(100, S.wall + 1); ev('mended', { x: e.x }); } if (mod('blood')) charge(1 / 13 / slow());
    if (lv('gun.boom') && KIND[e.k].air && !S.done) { const b = thick(70, undefined, 480), X = b ? b.x : e.x, Y = b ? b.y : e.y; ev('bomblet', { x0: e.x, y0: e.y, x: X, y: Y }); at(0.36, () => { if (!S.done) blast(X, Y, 74, Q.flak * [0, 0.6, 0.8, 1][lv('gun.boom')] * might(), 'base', { push: 30, big: 1, react: 1 }); }); }
    if (o.tally) { const T = o.tally; S.stat.best = Math.max(S.stat.best, ++T.n); if (mod('kill') && T.tap && !T.paid && T.n >= Q.kill) { T.paid = 1; if (!T.again) { S.freed = 1; ev('execute', { x: MID }); charge(1); } } }
    const how = e.ice > 0 ? 'ice' : o.boom ? 'boom' : o.zap ? 'zap' : o.burn || e.burn > 0 && o.soft ? 'fire' : o.anti ? 'anti' : src === 'void' ? 'void' : 'shot', fling = !S.done && lv('turret.toss') > 0 && (src === 'turret' || e.tur > S.t) && (!o.toss || lv('turret.toss') > 2) && S.toss.length < 26, flames = !S.done && (lv('oil.chain') || lv('oil.nova')) > 0 && (src === 'oil' || o.burn || e.burn > 0 || e.oil > 0) && !(e.ice > 0), el = fling ? 'toss' : flames ? 'fire' : o.anti ? 'anti' : null;
    ev('dead', { x: e.x, y: e.y, k: e.k, way: e.way, v: e.id % 3, v2: e.id % 2, how, dx: o.dx ?? 0, dy: o.dy ?? 1, el, tossed: fling });
    const { x, y } = e; if (flames) ember(x, y); if (fling) launch(e); if (o.anti) vanish(x, y, e);
    if (e.ice > 0) at(0.05, () => { told('shatter', e); const top = has('gold.ice'), floe = lv('frost.floe'), r = Math.max(top ? 124 : sl('frost') > 2 ? 84 : 60, [0, 92, 104, 112][floe]); ev('shards', { x, y, r, big: floe > 0 || top }); around(x, y, r, (p) => { hurt(p, Math.max(top ? 52 : sl('frost') > 2 ? 34 : 26, [0, 40, 44, 50][floe]) * knack('frost'), cold(), { react: 1, hit: 1 }); if (top || floe > 2) freeze(p, 1.6); else cool(p, floe ? 1.5 : 0.5); }); });
    if (o.zap && sl('coil') > 2) at(0.08, () => { const clap = lv('coil.net') > 2, r = clap ? 88 : 48; ev(clap ? 'clap' : 'pop', { x, y, r }); around(x, y, r, (p) => hurt(p, (clap ? 95 : 20) * knack('coil'), src, { react: 1 })); });
    if (e.k === 'bomber') at(0.12, () => blast(x, y, 66, 62 * tough(), 'field', { push: 30, heat: 1 }));
    if (e.k === 'boulder') at(0.05, () => { if (!S.done) for (const q of [-1, 0, 1]) spawn('rock', x + q * 26, y + (q ? 0 : 16), { vx: q * 34 + (R() - 0.5) * 12 }); });
    if (e.k === 'nest') { ev('nestdead', { x, y }); if (S.e.some((p) => p.k === 'nest' && !p.dead)) nextWave(); else finale(); }
    if (KIND[e.k].lead || KIND[e.k].boss && !S.e.some((p) => KIND[p.k].boss && !p.dead)) { ev('bossdead', { x, y }); finale(); }
  }
  // ---- what the branches of the helpers do to the killed and the wounded: always at once
  // the flamer: whoever dies burning or soaked blows up, and those it kills do too; on the other branch every tenth is a big one
  function ember(x, y) {
    const l = lv('oil.chain'), n = EL.nova[lv('oil.nova')], nova = n && ++S.embers % n === 0, top = has('gold.fire'); if (!l && !nova) return; const r = nova ? 150 : EL.ember[l] * (top ? 1.15 : 1), d = (nova ? 260 : EL.emberD[l]) * (top ? 1.8 : 1);
    at(0.06 + R() * 0.07, () => { if (S.done) return; if (nova) ev('nova2', { x, y, r }); blast(x, y, r, d * knack('oil'), 'oil', { heat: 1, react: 1, push: nova ? 60 : 12, big: nova }); });
  }
  // the pylon: a pillar of light from the ship above, into the thickest of them or where the blow went; on III one more falls on either side
  function pillar(k = 1, p = null, o = {}) {
    let x = p?.x, y = p?.y; if (!p) { const b = thick(70, undefined, 500); if (!b) return false; const [ux, uy] = to(b), v = pace(b) * 0.4; x = b.x + ux * v; y = b.y + uy * v; } const l = Math.max(1, lv('pylon.orbit')), n = l > 1 ? 3 : 1; side('pylon').atk = 1;
    for (let i = 0; i < n; i++) { const q = i ? (i % 2 ? 62 : -62) : 0, X = clamp(x + q, LX + 16, RX - 16), Y = clamp(y + Math.abs(q) * 0.35, BT + 24, TP - 16), r = EL.orbR[l] * (i ? 0.8 : 1); at(i * 0.07, () => { ev('orbit', { x: X, y: Y, r, t: 0.4 }); at(0.4, () => blast(X, Y, r, EL.orbD[l] * (i ? 0.6 : 1) * k, 'pylon', { react: 1, push: 34, beam: 1, hard: 1, ...o })); }); }
  }
  // the turret: he flies away from the ship and knocks over whoever is behind him
  function launch(e) {
    const l = lv('turret.toss'), a = Math.atan2(e.y - OY, e.x - MID) + (R() - 0.5) * 0.4, v = 620; S.toss.push({ x: e.x, y: e.y, k: e.k, id: e.id, way: e.way, r: e.r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: EL.far[l] / v, t0: EL.far[l] / v, d: EL.tossD[l] * (KIND[e.k].big ? 2.5 : 1) * knack('turret'), hit: new Set([e]), n: KIND[e.k].big ? 14 : l > 2 ? 8 : 5 });
  }
  function flying(dt) {
    for (const g of S.toss) {
      g.t -= dt; g.x += g.vx * dt; g.y += g.vy * dt; if (g.x < LX + g.r || g.x > RX - g.r) g.vx = -g.vx; if (g.y > TP + 10 || g.y < BT) g.t = 0;
      each((e) => { if (g.n <= 0 || g.hit.has(e) || !up(e) || hyp(e.x - g.x, e.y - g.y) > g.r + e.r + 4) return; g.hit.add(e); g.n--; ev('bump', { x: e.x, y: e.y }); hurt(e, g.d, 'turret', { react: 1, hit: 1, boom: 1, toss: 1, dx: g.vx, dy: g.vy }); if (!e.dead) push(e, 26, g.vx, g.vy); });
      if (g.n <= 0) g.t = 0; if (g.t <= 0) { ev('land', { x: g.x, y: g.y }); }
    }
    S.toss = S.toss.filter((g) => g.t > 0);
  }
  // the gravitator: a small one in its field wounded deep enough is gone; a big one loses a piece with every quarter
  function unmake(e, o) {
    const l = lv('void.anti'), K = KIND[e.k], m = knack('void');
    if (!K.big) { if (e.hp < e.max * EL.thr[l]) hurt(e, e.hp + 1, 'void', { react: 1, anti: 1, tally: o.tally }); return; }
    e.bit ??= 3; if (e.hp >= e.max * e.bit / 4) return; e.bit--; const { x, y } = e; at(0.05, () => { ev('bite', { x, y: y + e.r * 0.6, r: 84 }); hurt(e, e.max * EL.bite[l] * (K.boss || K.lead ? 0.5 : 1), 'void', { react: 1 }); around(x, y, 84, (p) => { if (p !== e) hurt(p, EL.biteD[l] * m, 'void', { react: 1 }); }); });
  }
  function vanish(x, y, e) {
    const top = has('gold.anti'), flare = lv('void.anti') > 2; ev('vanish', { x, y, r: e.r, big: flare || top }); if (!flare && !top) return;
    at(0.06, () => { if (S.done) return; const r = top ? 92 : 66; ev('rip', { x, y, r }); around(x, y, r, (p) => { if (top) push(p, 40, x - p.x, y - p.y); hurt(p, (top ? 44 : 34) * knack('void'), 'void', { react: 1 }); }); });
  }
  // the last of what kept them here is gone: so are they, one after another
  function finale() { S.done = 1; queue = []; let i = 0; each((p) => { p.dig = p.come = 0; at(0.4 + i++ * 0.05, () => { if (up(p)) hurt(p, 1e7, 'field', { boom: 1 }); else p.dead ||= 0.001; }); }); }
  const crack = (e) => { if (S.t - (e.cracked ?? -9) < 0.45) return; e.cracked = S.t; e.dome--; ev('crack', { x: e.x, y: e.y, n: e.dome }); if (e.dome <= 0) { e.dome = 0; e.soft = 4.5; e.stagger = 3; ev('open', { x: e.x, y: e.y }); } };
  const ready = (e, t = 0.7) => { if (S.t < e.wait) return false; e.wait = S.t + t; return true; };
  const told = (name, e) => { S.stat.react[name]++; ev('react', { name, x: e.x, y: e.y }); };
  const steady = (e) => KIND[e.k].boss || KIND[e.k].lead || KIND[e.k].still || S.e.some((b) => KIND[b.k].aura && !b.dead && up(b) && !(b.ice > 0) && b !== e && hyp(b.x - e.x, b.y - e.y) < KIND[b.k].aura);   // under a banner nobody is slowed, held or frozen
  // n units back along (dx, dy); far enough, and he leaves the ground
  function push(e, n, dx = 0, dy = 1, firm = false) {
    const K = KIND[e.k]; if (K.boss || K.lead || K.still || K.loot || !up(e) || e.dead) return; const q = (K.big ? 0.12 : 26 / (12 + e.r)) * (!firm && steady(e) ? 0.4 : 1) * (e.oil > 0 ? 1.6 : 1) * (icy && !K.air ? 1.4 : 1) * n, l = hyp(dx, dy) || 1;
    e.kx += dx / l * q * 6; e.ky += dy / l * q * 6; if (q > 20 && !K.air && !(e.ice > 0)) { e.fly = 0.5; e.spin = dx < 0 ? -1 : 1; }
  }
  const stun = (e, t) => { if (!steady(e)) e.stun = Math.max(e.stun, KIND[e.k].big ? t * 0.5 : t); };
  const freeze = (e, t) => { if (e.dead || !up(e) || steady(e)) return; if (!(e.ice > 0)) ev('froze', { x: e.x, y: e.y }); e.ice = Math.max(e.ice, KIND[e.k].big ? t * 0.55 : t); e.chill = 0; e.burn = 0; };
  function heat(e, dps, t, src, o = {}) {
    if (e.dead || !up(e) || habit === 'ash' && KIND[e.k].boss) return; const m = might();
    if (e.ice > 0 || e.chill > 1.5) { if (ready(e)) { told('steam', e); const { x, y } = e; ev('steam', { x, y, r: 56 }); e.ice = 0; e.chill = 0; e.wet = 2; around(x, y, 56, (p) => { hurt(p, 30 * m, src, { react: 1, tally: o.tally }); stun(p, 0.6); }); } return; }
    if (e.oil > 0) { e.oil = 0; if (ready(e, 0.4)) { told('blast', e); const { x, y } = e; at(0.05 + R() * 0.12, () => blast(x, y, 52, 32 * (src === 'oil' ? mine('oil') : m) * (o.act ? 1.7 : 1), src, { react: 1, heat: 1, push: 16, tally: o.tally, re: o.re })); } }
    if (e.wet > 0) { e.wet = 0; return; }
    if (habit === 'maw' && (src === 'rocket' || src === 'swarm') && KIND[e.k].boss) return;   // what he swallowed does not burn on him
    // it flares up once and glows for a moment: nothing burns away with time
    const fresh = !(e.burn > 0); e.burn = Math.max(e.burn, o.long || Math.min(t, 1.5)); if (fresh) hurt(e, dps * t * (icy ? 0.55 : 0.8), src, { soft: 1, burn: 1, tally: o.tally });
  }
  function cool(e, n, src = cold()) {
    if (e.dead || !up(e)) return;
    if (e.burn > 0) { e.burn = 0; if (ready(e)) { told('steam', e); ev('steam', { x: e.x, y: e.y, r: 46 }); around(e.x, e.y, 46, (p) => hurt(p, 24 * might(), src, { react: 1 })); } return; }
    e.chill += n * (e.wet > 0 ? 3 : 1) * (lava ? 0.65 : icy ? 1.3 : 1); if (!steady(e)) e.slow = Math.max(e.slow, 1.8); if (e.chill >= 3) freeze(e, sl('frost') > 2 ? 3 : 2);
  }
  function zap(e, d, src, o = {}) {
    if (e.dead || !up(e)) return; const wet = e.wet > 0 || e.ice > 0, { x, y } = e;
    if (wet && !o.short && ready(e, 0.8)) {
      told('short', e); const l = []; around(x, y, 112, (p) => { if (p !== e && (p.wet > 0 || p.ice > 0 || p.chill > 0)) l.push(p); }); around(x, y, 80, (p) => { if (p !== e && !l.includes(p) && l.length < 5) l.push(p); });
      for (const p of l.slice(0, 9)) { ev('bolt', { pts: [[x, y], [p.x, p.y]], thin: 1 }); hurt(p, 26 * might(), src, { react: 1, zap: 1, tally: o.tally }); }
    }
    if (e.oil > 0) heat(e, 9 * might(), 2, src, o);
    hurt(e, d * (wet ? 1.4 : 1) * (tar ? 0.8 : 1) * (e.k === 'shield' ? 1.4 : 1), src, { ...o, zap: 1 }); if (sl('coil') > 1 && src === 'coil') stun(e, 0.4);
  }
  // what an explosion of his brings: no fire on them, but it lights what is spilt and what is dry
  const LIT = { lit: 1 };
  // an explosion: it throws those it does not kill and reaches the ground too, and whatever stands there.
  // The Gunner's own (o.blow) breaks the frozen to pieces instead of thawing them
  function blast(x, y, r, d, src, o = {}) {
    ev('blast', { x, y, r, big: o.big, act: o.act, src, beam: o.beam });
    for (const e of S.e) if (e.dig > 0 && !(e.come > 0) && !e.dead && hyp(e.x - x, e.y - y) < r + 8) { e.dig = 0; e.stun = 1.6; ev('unearth', { x: e.x, y: e.y }); }
    around(x, y, r, (e, q) => {
      const cold = e.ice > 0, dx = e.x - x, dy = e.y - y + 14, k = o.blow && cold ? 2.2 : 1;
      hurt(e, d * (1 - 0.35 * q / r) * k, src, { act: o.act, react: o.react, tally: o.tally, re: o.re, hit: 1, hard: o.blow || !o.heat, boom: 1, dx, dy });
      if (o.push) push(e, o.push * (1.2 - 0.6 * q / r), dx, dy); if (o.heat && !(o.blow && cold)) heat(e, 10 * might(), 2.6, src, o);
    });
    if (o.heat || o.lit) kindle(x, y, r, o);
    if (src !== 'base') for (const p of S.props) if (!p.gone && hyp(p.x - x, p.y - y) < r + 10) at(0.1, () => burst(p, o.tally));   // his own gun leaves the barrels to him
    if (o.heavy) for (const b of S.bridges) if (!b.down && Math.abs(y - RIVER.y) < 46 && Math.abs(x - b.x) < S.w + r * 0.35) { b.hp -= o.heavy; if (b.hp <= 0) { b.down = 15; ev('bridge', { x: b.x, y: RIVER.y, down: 1 }); } }
  }
  // fire on the ground lights the spilt oil and the dry grass, and sets the barrels off
  function kindle(x, y, r, o = {}) {
    for (const g of S.grass) if (g.dry && hyp(g.x - x, g.y - y) < g.r + r * 0.6) { g.dry = 0; g.t = 20; S.zones.push({ k: 'blaze', x: g.x, y: g.y, r: g.r, t: 5.5, d: 13 * might(), src: 'field', tally: o.tally }); ev('blaze', { x: g.x, y: g.y, r: g.r }); }
    for (const z of S.zones) if (z.k === 'oil' && !z.lit && z.t > 0 && (z.band ? Math.abs(z.y - y) < z.h + r * 0.6 : hyp(z.x - x, z.y - y) < z.r + r * 0.6)) light(z, x);
  }
  function light(z, x = z.x) { z.lit = 1; z.t = Math.min(z.t, z.band ? 5 : 3); told('blast', { x: z.band ? x : z.x, y: z.y }); ev('blaze', { x: z.band ? x : z.x, y: z.y, r: z.band ? 90 : z.r }); }
  function burst(p, tally) { if (p.gone) return; const n = lv('field.keg'); p.gone = 1; ev('keg', { x: p.x, y: p.y }); if (n > 2) for (let i = 0; i < 5; i++) { const a = i * TAU / 5, x = clamp(p.x + Math.cos(a) * 92, LX + 12, RX - 12), y = clamp(p.y + Math.sin(a) * 80, BT + 20, TP - 10); ev('bomblet', { x0: p.x, y0: p.y, x, y }); at(0.36, () => blast(x, y, 54, 60 * might(), 'field', { heat: 1, push: 26, tally })); }
    blast(p.x, p.y, [90, 100, 116, 124][n], [105, 130, 180, 230][n] * might() * (p.own ? Q.keg : 1), 'field', { heat: 1, push: 52, heavy: 3, big: 1, tally }); }
  const drop = (x, y) => { S.props.push({ k: 'keg', x, y, born: S.t, id: id++, x0: x, y0: y }); ev('supply', { x, y }); };

  // ---- choosing a target
  const aim = (x, f = () => 0) => { let b = null, bq = 1e9; each((e) => { if (!reach(e) || !up(e) || e.due >= e.hp) return; const q = dist(e) + (round ? 0 : Math.abs(e.x - x) * 0.4) + (e.k === 'nest' ? (dist(e) > FAR ? 260 : 90) : 0) - (e.k === 'bomber' && dist(e) < 130 ? 160 : 0) + f(e); if (q < bq) { bq = q; b = e; } }); return b; };
  const crowd = (x, y, r, f = () => 1) => { let n = 0; around(x, y, r, (e) => { if (up(e)) n += weight(e) * f(e); }); return n; };
  const thick = (r, f = () => 1, far = FAR) => { let b = null, bq = 0; each((e) => { if (dist(e) > far && e.k !== 'nest' || !up(e)) return; const n = crowd(e.x, e.y, r, f) * (1.3 - 0.6 * dist(e) / LEN); if (n > bq) { bq = n; b = e; } }); return b; };
  const pace = (e) => (e.stun > 0 || e.ice > 0 || e.fly > 0 || dist(e) < (round ? (S.guard > 0 ? DOME + 4 : 32) : 16) ? 0 : (KIND[e.k]?.v || 0) * (e.mv || 0));
  function shoot(x, b, o) {
    if (o.fade) o.d0 = o.d;   // far off less is left of it (land)
    const y = o.y ?? OY, w = pace(b) * hyp(b.x - x, b.y - y) / o.v, [ux, uy] = to(b), a = Math.atan2(b.y + uy * w - y, b.x + ux * w - x) + (o.turn || 0);
    if (!o.turn) { b.due += o.d; o.to = b; }
    S.shots.push({ x, y, a, vx: Math.cos(a) * o.v, vy: Math.sin(a) * o.v, t: 1.8, hit: new Set(), pierce: 0, ...o }); return a;
  }
  function chain(x, y, b, n, d, src, o = {}) {
    const pts = [[x, y]], got = new Set();
    while (b && got.size < n) { got.add(b); pts.push([b.x, b.y]); zap(b, d, src, o); d *= 0.9; let c = null, cq = 88; const p = b; each((e) => { const g = hyp(e.x - p.x, e.y - p.y) - (e.wet > 0 || e.ice > 0 ? 40 : 0); if (up(e) && !got.has(e) && g < cq) { cq = g; c = e; } }); b = c; }
    ev('bolt', { pts, act: o.act }); const z = pts[pts.length - 1]; feed({ x: z[0], y: z[1] }, 'volt', 0.12);
  }
  // whatever falls into a black hole stays in it: fire, ice, lightning or oil
  const feed = (p, el, n) => { for (const z of S.zones) if (z.k === 'hole' && hyp(z.x - p.x, z.y - p.y) < z.r * 0.8) { z.fed[el] = Math.min(1, (z.fed[el] || 0) + n); if (z.fed[el] >= 0.35 && !z.told?.includes(el)) { (z.told ||= []).push(el); ev('fed', { x: z.x, y: z.y, el }); } } };
  // a beam to the horizon: whoever stands on the line is burnt through, those on fire far more
  const along = (x, a, w, f) => { const c = Math.cos(a), n = Math.sin(a); each((e) => { const dx = e.x - x, dy = e.y - OY; if (dx * c + dy * n > 0 && Math.abs(-dx * n + dy * c) < w + e.r * 0.6) f(e); }); };
  const sear = (e, d, o) => { hurt(e, d * (e.burn > 0 ? 1.9 : 1), 'pylon', { ...o, hit: 1, burn: 1 }); if (lv('pylon.burn')) heat(e, 9 * might() * Q.side, 3, 'pylon', { long: 6 }); };   // his fire lasts till the next pass
  // one beam runs across from one side of that direction to the other and sets on fire all it passes; those on fire already flare up on III
  const sweep = (h, a, w, t, d, o = {}) => { const q = h.x < MID ? 1 : -1; S.zones.push({ k: 'sweep', x: h.x, y: OY, a: a - w * q, to: 2 * w * q / t, w: lv('pylon.burn') ? 15 : 11, t, d, o, hit: new Set(), left: lv('pylon.burn') > 1 ? 7 : 0 }); };

  // ---- the guns: they fire by themselves. The machine gun picks the nearest, the shotgun is for those who have come close, the mortar for a heap, plasma for the sturdiest
  function bullet(x, b, k = 1, turn = 0) {
    const n = lv('gun.boom'), sway = lv('gun.sway');
    return shoot(x, b, { k: 'slug', v: 720, d: unit() * k * (b.far ? Q.sway : 1) * (dist(b.far ? S.eye : b) <= 190 ? Q.near[lv('gun.near')] : 1) * (n && KIND[b.k].air ? 1.8 : 1), src: 'base', turn, pierce: [0, 1, 2, 9][sway], ap: sway > 0, lance: sway > 2, boom: n && S.hero.n % [0, 5, 3, 2][n] === 0 ? n : 0 });
  }
  const unit = () => Q.gun * Q.auto * Q.steadyfire * pw(), load = (k) => Q.load[k][lv('gun.spin') ? 1 : 0] * (has('gold.gun') ? 0.6 : 1);
  const FIRE = {
    auto(h) { // short bursts; a shield stops them
      const gold = has('gold.gun'), twin = lv('gun.twin'), sway = lv('gun.sway'), b = aim(h.x, (e) => (e.ice > 0 ? -70 : 0) + (e.k === 'shield' && !sway ? 40 : 0) - (S.core?.t > S.t && hyp(e.x - S.core.x, e.y - S.core.y) < 60 ? 220 : 0) - (lv('gun.boom') && KIND[e.k].air ? 160 : 0)); if (!b) return 0.12; h.n++; S.eye = b; const rest = gold ? 0.066 : h.n % 9 ? 0.12 : 0.55;
      if (sway) {   // it takes no aim: from edge to edge and back, or round and round, through everybody on the way
        const a = round ? S.t * 1.6 : Math.PI / 2 + Math.sin(S.t * 1.7) * 0.95, far = (q) => ({ far: 1, k: 'cart', x: h.x + Math.cos(q) * 300, y: OY + Math.sin(q) * 300, due: 0, mv: 0 }); h.a = bullet(h.x, far(a));
        if (twin) bullet(h.x, far(a + 0.12), 0.7); if (gold) for (const q of [-0.3, 0.3]) bullet(h.x, far(a + q), 0.8); return rest;
      }
      h.a = bullet(h.x + (h.n % 2 ? 5 : -5), b); if (twin) { const c = aim(h.x, (e) => (e === b ? 300 : 0) + R() * 120); if (c) bullet(h.x + 10, c, 0.6); }
      if (gold) for (const q of [-0.13, 0.13]) bullet(h.x, b, 0.8, q); return rest;
    },
    scatter(h) { // a whole charge at once, and it throws them back; far off little is left of it
      const b = aim(h.x, (e) => (e.k === 'shield' ? 30 : 0)); if (!b) return 0.12; h.n++; S.eye = b; const w = lv('gun.wall'), kick = lv('gun.kick'), hop = lv('gun.bounce'), n = [9, 13, 15, 19][w], half = [0.3, 0.42, 0.5, 0.6][w];
      for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) / ((n - 1) / 2) * half, a = shoot(h.x, b, { k: 'pellet', v: 620 + R() * 90, d: unit() * Q.base.scatter, src: 'base', turn: q, pierce: w > 2 ? 1 : 0, fade: 1, push: [9, 17, 23, 30][kick], daze: [0, 0.3, 0.5, 0.8][kick], bounce: [0, 1, 2, 3][hop], keep: [0, 0.7, 0.8, 0.9][hop] }); if (!q) h.a = a; } return load('scatter');
    },
    mortar(h) { // over their heads into the thickest of them; a mark shows where it comes down
      const n = [1, 2, 3, 4][lv('gun.volley')], cut = [0, 3, 5, 7][lv('gun.split')], q = lv('gun.quake'), r = [58, 78, 88, 100][q], d = unit() * Q.base.mortar * [1, 1.5, 1.8, 2.3][q] * (n > 1 ? 0.75 : 1), been = [];
      for (let i = 0; i < n; i++) {
        const b = thick(r, (e) => (been.some(([u, v]) => hyp(e.x - u, e.y - v) < r) ? 0.2 : 1)); if (!b) break; if (!i) { h.n++; S.eye = b; h.a = point(h.x, b.x, b.y); } been.push([b.x, b.y]);
        at(i * 0.16, () => { const [ux, uy] = to(b), v = pace(b) * 0.75, x = clamp(b.x + ux * v, LX + 12, RX - 12), y = clamp(b.y + uy * v, BT + 20, TP - 10); ev('shell', { x0: h.x, x, y, r, t: 0.75, big: q > 0 }); at(0.75, () => {
          blast(x, y, r, d, 'base', { push: q ? 14 : 4, small: !q, shell: 1 }); around(x, y, r, (e) => stun(e, [0.3, 0.6, 0.9, 1.3][q]));
          for (let j = 0; j < cut; j++) { const a = j * TAU / cut + 0.4, X = clamp(x + Math.cos(a) * 56, LX + 12, RX - 12), Y = clamp(y + Math.sin(a) * 48, BT + 18, TP - 10); ev('bomblet', { x0: x, y0: y, x: X, y: Y }); at(0.36, () => blast(X, Y, 36, d * 0.4, 'base', { push: 4, small: 1 })); }
        }); });
      }
      return been.length ? load('mortar') * (q ? 1.2 : 1) : 0.2;
    },
    plasma(h) { // a slow clot for the sturdiest one: no shield stops it, and it splashes over
      let b = null; each((e) => { if (up(e) && reach(e) && e.due < e.hp && (!b || fat(e) > fat(b))) b = e; }); if (!b) return 0.15; h.n++; S.eye = b; const huge = lv('gun.huge');
      h.a = shoot(h.x, b, { k: 'plasma', v: huge ? 330 : 400, t: 2.4, home: 1, d: unit() * Q.base.plasma * [1, 2.1, 2.5, 3][huge], src: 'base', ap: true, cold: 1, wide: [40, 70, 85, 100][huge], huge, over: lv('gun.over'), cut: [0, 3, 5, 8][lv('gun.splinter')], push: huge ? 14 : 5 }); return load('plasma') * (huge ? 1.6 : 1);
    },
  };
  // the beam that melts: it holds the sturdiest one and grows hotter all the while; on III the heat goes over to the next, else it begins anew
  const TICK = 0.2, fat = (e) => e.hp * (KIND[e.k].boss || KIND[e.k].lead || KIND[e.k].big ? 1.6 : KIND[e.k].still ? 0.5 : 1) * (1.3 - 0.6 * dist(e) / LEN);
  function melt(h) {
    const n = lv('pylon.melt'), R = (h.ray ||= { e: null, heat: 0, till: 0 }), ok = (e) => e && !e.dead && up(e) && (reach(e) || R.till > S.t);
    if (!ok(R.e)) { let b = null; each((e) => { if (up(e) && reach(e) && (!b || fat(e) > fat(b))) b = e; }); R.e = b; R.till = 0; if (n < 2) R.heat = 0; }
    if (!R.e) { R.heat = Math.max(0, R.heat - TICK / 3); return TICK; }
    R.heat = Math.min(1, R.heat + TICK / Q.heatup); h.atk = Math.max(h.atk, 0.35 + 0.5 * R.heat); hurt(R.e, Q.melt * TICK * (1 + (Q.hot[n] - 1) * R.heat) * mine('pylon') * (R.e.burn > 0 ? 1.4 : 1) * (has('gold.orbit') ? 1.4 : 1), 'pylon', { soft: 1, burn: 1 }); return TICK;
  }
  const SELF = {
    gun(h) { return S.hold?.t > S.t ? 0.034 : FIRE[deck.gun || 'auto'](h); },
    pylon(h) {
      if (lv('pylon.melt')) return melt(h); if (lv('pylon.orbit')) return pillar(mine('pylon') * Q.knack.pylon) === false ? 0.2 : 3;
      const w = 14; let b = null, bq = 0;
      each((e) => { if (!up(e) || !reach(e)) return; const a = Math.atan2(e.y - OY, e.x - h.x); let q = 0; along(h.x, a, w, (p) => { if (up(p) && p.y < TP) q += weight(p) * (p.burn > 0 ? 1.9 : 1) * (1.2 - 0.5 * dist(p) / LEN); }); if (q > bq) { bq = q; b = a; } }); if (b === null) return 0.2;
      const n = lv('pylon.burn'); if (n) { sweep(h, b, 0.6, 1.1, Q.burn[n] * mine('pylon') * (has('gold.orbit') ? 1.4 : 1)); return Q.every[n]; }
      ev('ray', { x: h.x, a: b, w: 9 }); along(h.x, b, 10, (e) => sear(e, 23 * lone('pylon'))); return 1.5;
    },
    turret(h) { // long bursts; whoever is frozen gets the worst of it
      const hot = h.hot > S.t || has('gold.gun'), lock = h.lockT > S.t && h.lock && !h.lock.dead ? h.lock : null, b = lock || aim(h.x, (e) => (e.ice > 0 ? -220 : 0)); if (!b) return 0.15; h.n++;
      const o = { k: 'slug', v: 700, d: (hot ? 11 : 8) * (lock && KIND[b.k].big ? 1.25 : 1) * (lock ? 1 + (Q.lock / Q.lone - 1) * answer('turret') / Q.side * (KIND[b.k].big ? 1 : 0.4) : 1) * lone('turret'), pierce: hot || sl('turret') > 2 ? 1 : 0, ap: sl('turret') > 2 || !!lock, re: lock && 'turret', cold: 1, act: h.hot > S.t, src: 'turret', boom: lv('turret.shell') && h.n % [0, 5, 3, 2][lv('turret.shell')] === 0 ? lv('turret.shell') : 0 }; h.a = shoot(h.x, b, o);
      if (sl('turret') > 1) { const c = aim(h.x, (e) => (e === b ? 300 : 0) + R() * 90); if (c) shoot(h.x + 6, c, { ...o, d: o.d * 0.7 }); }
      return hot || lock ? 0.07 : h.n % 16 ? 0.1 : 1.3;
    },
    frost(h) { const b = thick(44, (e) => (e.ice > 0 ? 0.2 : e.wet > 0 ? 1.8 : 1)); if (!b) return 0.2; h.n++; const n = sl('frost') > 1 ? 3 : 1; for (let i = 0; i < n; i++) shoot(h.x, b, { k: 'ice', v: 440, d: (n > 1 ? 14 : 20) * lone('frost'), splash: n > 1 ? 32 : 46, cold: 1.05 * Q.chill, src: 'frost', turn: i ? (i === 1 ? -0.17 : 0.17) : 0 }); return 1.2; },
    coil(h) { const b = aim(h.x, (e) => (e.wet > 0 || e.ice > 0 ? -120 : 0) - (e.k === 'shield' ? 50 : 0)); if (!b) return 0.2; chain(h.x, OY + 20, b, ([0, 12, 14, 16][lv('coil.net')] || (sl('coil') > 1 ? 8 : 4)) + (has('gold.volt') ? 5 : 0), 24 * lone('coil'), 'coil'); return 1.2; },
    oil(h) {
      const b = thick(46, (e) => (e.oil > 0 ? 0.4 : KIND[e.k].air ? 0.3 : 1)); if (!b) return 0.2;
      for (let i = 0; i < (sl('oil') > 1 ? 2 : 1); i++) { const x = clamp(b.x + (i ? (R() < 0.5 ? -66 : 66) : 0), LX + 16, RX - 16), y = clamp(b.y + to(b)[1] * pace(b) * 0.7, BT + 22, TP - 20); ev('lob', { x0: h.x, x, y, lit: 1 }); at(0.6, () => { spill(x, y); if (has('gold.fire')) blast(x, y, 58, 34 * lone('oil'), 'oil', { heat: 1, push: 22, react: 1 }); }); }
      h.n++; if (sl('oil') > 2 && h.n % 4 === 0 && S.props.length < 6) at(0.3, () => { const e = thick(70); if (e) drop(clamp(e.x + (R() - 0.5) * 60, LX + 20, RX - 20), clamp(e.y - 70, BT + 60, round ? TP - 60 : 420)); }); return 1.9;
    },
    void(h) { const n = sl('void') > 1 ? 2 : 1, b = thick(60, (e) => (KIND[e.k].big ? 0.3 : 1)); if (!b) return 0.2; mire(b.x, b.y - 14, n > 1 ? 66 : 54, 3); around(b.x, b.y, 54, (e) => hurt(e, 16 * lone('void'), 'void')); return 2.7; },
  };
  function spill(x, y) { ev('splash', { x, y }); around(x, y, 42, (e) => { hurt(e, 13 * lone('oil'), 'oil'); oily(e); }); S.zones.push({ k: 'oil', x, y, r: 40, t: 8, fuse: Q.fuse, src: 'oil' }); feed({ x, y }, 'oil', 0.2); }
  const oily = (e) => { if (KIND[e.k].air || !up(e)) return; if (e.burn > 0) { e.burn = 0.4; e.oil = 1; heat(e, 10 * might(), 2, 'oil'); return; } e.oil = 7; if (!steady(e)) e.slow = Math.max(e.slow, 0.8); };

  const pit = (x, y, r, t, o = {}) => { S.zones.push({ k: 'hole', x, y, r, t, m: might() * 0.5, soft: 1, fed: {}, tick: 0, src: 'grav', ...o }); ev('hole', { x, y }); };
  const beside = (e, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, q = clamp(((e.x - a.x) * dx + (e.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return hyp(e.x - a.x - dx * q, e.y - a.y - dy * q); };

  // ---- the arms. Whom a blow at (x, y) reaches; the players for the checks look through the same eyes
  const small = (e) => !KIND[e.k].big && !KIND[e.k].still && !KIND[e.k].rock;
  const wide = () => [1, 1.3, 1.6, 2][lv('blow.wide')] * (S.t < S.huge ? Q.third : 1), reach2 = () => 86 * (1 + (wide() - 1) * 0.6);
  // the lane goes on past the finger to the edge of the field
  const lane = (x, y) => { const a = point(MID, x, y); return { x: MID + Math.cos(a) * 900, y: OY + Math.sin(a) * 900 }; };
  function struck(k, x, y, cross = S.arm === 'laser' ? lv('blow.cross') : 0) {
    const l = [], put = (e) => { if (up(e)) l.push(e); }, w = wide();
    if (k === 'gun') { const far = lane(x, y); each((e) => { if (beside(e, { x: MID, y: OY }, far) < 16 * w + e.r * 0.6) put(e); }); }
    else if (k === 'rocket') around(x, y, reach2(), put);
    else if (k === 'laser') { const n = cross, q = 13 * w; each((e) => { const dx = Math.abs(e.x - x), dy = Math.abs(e.y - y), r = q + e.r * 0.6; if (dy < r || n && dx < r && (n > 1 || dy < 150) || n > 2 && Math.abs(dx - dy) < r * 1.4) put(e); }); }
    else if (k === 'wave') { const f = front(x, y); each((e) => { const d = hyp(e.x - MID, e.y - OY), a = Math.abs(((Math.atan2(e.y - OY, e.x - MID) - f.a) % TAU + TAU * 1.5) % TAU - TAU / 2); if (d < f.r + e.r * 0.6 && (a < f.half || d < 60)) put(e); }); }
    else if (k === 'saw') { const e = grab(x, y); if (e) l.push(e, ...hops(e, 6 + Math.round((w - 1) * 4) + (S.arm === 'saw' && lv('blow.back') > 1 ? 3 : 0), 88 * (1 + (w - 1) * 0.5), new Set([e]))); }
    else if (k === 'rail') { const e = under(x, y); if (e) l.push(e); }
    else if (k === 'swarm') { around(x, y, 135 * (1 + (w - 1) * 0.5), put); const q = (e) => hyp(e.x - x, e.y - y) - e.r; l.sort((a, b) => q(a) - q(b)); l.splice(flock()); }
    else { around(x, y, 100 * (1 + (w - 1) * 0.6), put); const near = []; each((e) => { if (up(e) && small(e) && dist(e) < 180 && !l.includes(e)) near.push(e); }); near.sort((a, b) => dist(a) - dist(b)); l.push(...near.slice(0, 6)); }
    return l;
  }
  // the front of a wave: at the ship it goes to both sides at once and hits and throws hardest; the farther the finger, the narrower a lane it is
  const front = (x, y) => { const F = Q.gale, far = hyp(x - MID, y - OY) + 24, u = clamp((far - F.at[0]) / (F.at[1] - F.at[0]), 0, 1) ** 0.6, by = ([n, f]) => n + (f - n) * u; return { a: point(MID, x, y), r: Math.max(F.at[0] + 20, far), half: Math.min(Math.PI, (round && !u ? Math.PI : by(F.half)) * (1 + (wide() - 1) * 0.5)), hard: by(F.hard), push: by(F.push), near: !u }; };
  const grab = (x, y) => under(x, y, S.e, 110);   // a disc finds the nearest one by itself
  const under = (x, y, l = S.e, most = 34) => { let b = null, bq = most; for (const e of l) { if (e.dead || !up(e)) continue; const q = hyp(e.x - x, e.y - y) - e.r; if (q < bq) { bq = q; b = e; } } return b; };
  // from one to the nearest who has not been yet; a gap wider than that stops it
  function hops(e, n, gap, got) { const l = []; for (; l.length < n;) { let b = null, bq = gap; each((p) => { const q = hyp(p.x - e.x, p.y - e.y) - (p.r + (e.r || 0)) * 0.5; if (up(p) && !got.has(p) && q < bq) { bq = q; b = p; } }); if (!b) break; got.add(b); l.push(b); e = b; } return l; }
  const flock = () => 12 + Math.round((wide() - 1) * 5) + [0, 4, 6, 8][lv('blow.flock')];
  // how much of the blow each of them gets: a far wave is a weak one, and the rockets nobody else needs go for the one under the finger, or for the strongest there
  function dose(k, l, x, y) { if (k === 'wave') { const q = front(x, y).hard; return () => q; } if (k === 'swarm' && l.length) { const b = l.best && !l.best.dead ? l.best : spare(l, x, y), more = 1 + flock() - l.length; return (e) => (e === b ? more : 1); } return () => 1; }
  const spare = (l, x, y) => (under(x, y) === l[0] ? l[0] : l.reduce((b, e) => (!e.dead && (b.dead || e.hp > b.hp) ? e : b)));   // settled when they leave (best), anew only if he falls before they land
  S.dose = dose; S.struck = struck; S.might = might; S.spawn = spawn;
  // carried to (x, y) in a third of a second, and held there for a moment
  function tow(e, x, y, i) { if (e.dead || !small(e) || KIND[e.k].loot || e.ice > 0) return; const a = i * 2.4, q = 5 * Math.sqrt(i); e.tow = { x0: e.x, y0: e.y, x: clamp(x + Math.cos(a) * q, LX + e.r, RX - e.r), y: clamp(y + Math.sin(a) * q, BT + 24, TP - 16), t: 0 }; }
  const slick = () => 1 + (Q.slick - 1) * answer('oil');
  function clash(l, x, y, d, o) { const n = l.filter(small).length; if (n < 2) d *= 0.4; ev('clash', { x, y, n }); for (const e of l) { hurt(e, d * Math.min(2.4, 1 + 0.12 * n) * (e.oil > 0 ? slick() : 1), 'grav', { ...o, hit: 1, hard: 1, boom: 1, ...(e.oil > 0 ? { re: 'oil', part: 1 - 1 / slick() } : {}) }); if (!steady(e)) e.held = S.t + 0.6; } }
  // the blow itself. k: how strong (a repeated one is weaker), first: the one the finger made, which the second arm and the helpers follow
  function strike(x, y, o, k = 1, first = 1) {
    if (mod('pull') && S.arm !== 'grav' && first) { pit(x, y, 150, 0.75); at(0.6, () => blow(x, y, o, k, first)); } else blow(x, y, o, k, first);
    const more = lv('blow.again'), been = [[x, y]]; if (first) for (let i = 0; i < more; i++) at(0.55 + i * 0.3, () => { const b = thick(70, (e) => (been.some(([u, v]) => hyp(e.x - u, e.y - v) < 80) ? 0.15 : 1), 480); if (b) { been.push([b.x, b.y]); strike(b.x, b.y, o, 0.6, 0); } });
  }
  function blow(x, y, o, q, first) {
    const k = S.arm, m = might() * (S.mix === 'pure' ? Q.sole * POWER[lv('second')] : S.mix ? Q.mixed : Q.pure) * q * (S.t < S.huge ? (k === 'rail' ? 2 : 1.25) : 1), d = Q.arm[k] * m, go = { ...o, hit: 1, hard: 1 }, r = reach2(), oil = !(S.t < S.mute) && side('oil') && called('oil'); let hits = [], gale = null;
    const fast = ['saw', 'rail', 'swarm'].includes(k), last = (l) => (k === 'saw' ? l.length * 0.045 : k === 'swarm' ? l.length * 0.025 : k === 'wave' ? 0.24 : k === 'gun' ? 0.4 : 0);   // whom these go for is settled at once
    if (fast || k === 'wave') { hits = struck(k, x, y); fling(k, x, y, hits); }
    else if (k === 'grav') { hits = struck(k, x, y); ev('pull', { x, y, from: hits.map((e) => [e.x, e.y]) }); hits.forEach((e, i) => tow(e, x, y, i)); S.core = { x, y, t: S.t + 2.2 }; }
    else if (k === 'gun') hail(gale = { x, y, a: point(MID, x, y), t: 0 }, SQUALL);
    else ev(k === 'rocket' ? 'rocket' : 'cut', { x0: MID, x, y, w: wide(), big: k === 'rocket' ? lv('blow.wide') : 0, cross: k === 'laser' ? lv('blow.cross') : 0 });
    at(k === 'rocket' || k === 'swarm' ? 0.42 : k === 'grav' ? 0.34 : 0.14, () => {
      if (fast) hits = hits.filter((e) => !e.dead); else if (k !== 'grav') hits = struck(k, x, y); const spots = hits.map((e) => [e.x, e.y]), direct = hits.some((e) => hyp(e.x - x, e.y - y) < e.r + 20); trail(x, y, m, o, hits);
      const crack = (e) => { if (e.ice > 0 || e.chill > 1) chip(e); };
      if (k === 'rocket') {
        if (oil) for (const z of S.zones) if (z.k === 'oil' && hyp(z.x - x, z.y - y) < r + z.r) { ev('blast', { x: z.x, y: z.y, r: 58 }); around(z.x, z.y, 58, (e) => hurt(e, Q.soak * oil, 'oil', { react: 1, hit: 1, re: 'oil' })); }
        let wet = 0; for (const e of hits) { crack(e); if (!(e.oil > 0)) continue; if (oil && wet++ < 5) { const { x: u, y: v } = e; ev('blast', { x: u, y: v, r: 44 }); around(u, v, 44, (p) => hurt(p, Q.soak * 0.4 * oil, 'oil', { react: 1, hit: 1, re: 'oil' })); } heat(e, 10 * m, 2, 'rocket', { ...o, re: 'oil' }); }
        blast(x, y, r, d, 'rocket', { ...o, ...LIT, blow: 1, push: mod('pull') ? 0 : 58, heavy: 3, big: 1 }); split(x, y, r, m, o); if (first && has('gold.rain')) rain(x, y, m, o);
      } else if (k === 'grav') { hits.forEach(crack); clash(hits.filter((e) => !(e.ice > 0)), x, y, d, go); const n = lv('blow.hole'); if (n) { pit(x, y, 100 + n * 14, [0, 1.2, 2, 2.6][n]); if (n > 2) at(2.6, () => blast(x, y, 120, 150 * m, 'grav', { ...o, ...LIT, blow: 1, push: 50, big: 1 })); } }
      else if (fast || k === 'wave') SENT[k](x, y, hits, d, m, o, go, oil, crack);
      else if (k === 'gun') {   // not one stroke but a squall of bullets: it mows for the better part of a second, and whoever steps into it is hit as well
        // the first stroke goes where the finger was, the rest is led by the gun itself: it stays on one till he falls and then turns to the next, and nobody it passes over is missed
        const met = new Set(), mow = (part, anew = 0) => {
          if (gale.t <= S.t) return;
          const l = new Set(), was = gale.was ?? gale.a, n = Math.ceil(Math.abs(bend(was, gale.a)) / 0.1); for (let i = 0; i <= n; i++) { const a = n ? was + bend(was, gale.a) * i / n : gale.a; for (const e of struck(k, MID + Math.cos(a) * 400, OY + Math.sin(a) * 400)) l.add(e); } gale.was = gale.a;
          ev('mow', { to: [...l].map((e) => [e.x, e.y]) }); for (const e of l) { const had = met.has(e); if (!had) { met.add(e); crack(e); } hurt(e, d * (had ? part : Math.max(part, FRESH)), k, { ...go, tick: !anew && had, dx: e.x - MID, dy: 20 }); if (e.dead) continue; push(e, 3, e.x - MID, e.y - OY); }   // a shield loses one plate to it, not one a bullet
        };
        mow(0.28); gale.led = 1; for (let i = 1; i < 10; i++) at(i * 0.08, () => mow(0.08)); const more = [0, 1, 2, 4][lv('blow.burst')];
        for (let j = 0; j < more; j++) at(SQUALL - 0.2 + j * 0.28, () => { if (!mark(gale, soon)) return; hail(gale, 0.32); for (let i = 0; i < 3; i++) at(i * 0.09, () => mow(0.4 / 3, !i && !j)); });
      } else {
        for (const e of hits) {
          const slippery = k === 'laser' && oil && e.oil > 0; crack(e); hurt(e, d, k, { ...go, dx: e.x - MID, dy: 20 });
          if (slippery) { ev('blast', { x: e.x, y: e.y, r: 34 }); hurt(e, Q.soak * 0.45 * oil, 'oil', { react: 1, hit: 1, re: 'oil' }); heat(e, 12 * m, 2.4, 'laser', { ...o, re: 'oil' }); kindle(e.x, e.y, 20, o); }
        }
      }
      if (!first || !hits.length) return; const two = S.mix && S.mix !== 'pure'; const t = last(hits); if (two) at(0.16 + t, () => second(x, y, hits, spots, direct, o)); at((two ? 0.36 : 0.2) + t, () => reply(x, y, hits, spots, o));
    });
  }
  // the squall: the hero holds the gun on it till it is over; the tail of an earlier one does not take him away from a later one
  const SQUALL = 0.95, FRESH = 0.14, TURN = 4.2, gales = [], bend = (a, b) => ((b - a) % TAU + TAU * 1.5) % TAU - TAU / 2;
  function hail(g, t) { g.t = S.t + t; if (!gales.includes(g)) gales.push(g); if (g === S.hold || !(S.hold?.t > g.t)) { S.hold = g; S.hero.a = g.a; } ev('lane', { x0: MID, x: g.x, y: g.y, w: wide(), t, g }); }
  // whom it turns to: the next one close to where it points now, rather a crowd than one, rather near the ship than far; with nobody left, where the next ones are coming out; with none of those either it falls silent
  function mark(g, ok = up) {
    const l = []; each((e) => { if (ok(e) && e.y < TP + 10) l.push([e, point(MID, e.x, e.y), hyp(e.x - MID, e.y - OY)]); }); let b = null, bq = 0;
    for (const [e, a, far] of l) { let n = 0; for (const [p, u, v] of l) if (v * Math.abs(bend(a, u)) < 26) n += weight(p); const q = Math.sqrt(n) * (1.3 - 0.6 * dist(e) / LEN) / (0.2 + Math.abs(bend(g.a, a)) + 20 / (far + 60)); if (q > bq) { bq = q; b = e; } } return b;
  }
  const soon = (e) => !(e.dig > 0);   // still coming out, or about to ride in from the side
  function steer(dt) {
    for (let i = gales.length; i--;) { const g = gales[i]; if (g.t <= S.t) { gales.splice(i, 1); continue; } if (g.led) { if (!g.e || g.e.dead || !up(g.e)) g.e = mark(g); const e = g.e || mark(g, soon); if (!e) { g.t = S.t; continue; } { const q = bend(g.a, point(MID, e.x, e.y)); g.a += clamp(q, -TURN * dt, TURN * dt); g.a = bend(0, g.a); } } if (g === S.hold) S.hero.a = g.a; }
  }
  // what is seen the moment one of these leaves the ship
  function fling(k, x, y, l, thin = 0) {
    if (k === 'wave') { const f = front(x, y); ev('gust', { x, y, r: f.r, a: f.a, half: f.half, hard: f.hard, thin }); }
    else if (k === 'saw') ev('disc', { pts: [thin ? [x, y] : [MID, OY], ...(l.length ? l.map((e) => [e.x, e.y]) : [[x, y]])], thin });
    else if (k === 'rail') ev('rail', { x: l[0]?.x ?? x, y: l[0]?.y ?? y, thin });
    else { const b = l.length && !thin ? (l.best = spare(l, x, y)) : null, more = b ? dose(k, l, x, y)(b) - 1 : 0; ev('flock', { to: l.length ? [...l, ...Array(Math.min(12, more)).fill(b)].map((e) => [e.x, e.y]) : [[x, y], [x - 40, y + 20], [x + 40, y + 20]], thin }); }
  }
  // those thrown back run into whoever stands behind them, and both are hurt
  function ram(l, d, o, daze = 0) {
    const got = new Set(); let n = 0; for (const e of l) {
      if (e.dead || n > 14) continue; let b = null, bq = 22; each((p) => { const q = hyp(p.x - e.x, p.y - e.y) - e.r - p.r; if (p !== e && up(p) && !got.has(p) && q < bq) { bq = q; b = p; } }); if (!b) continue; got.add(b); n++; ev('bump', { x: (e.x + b.x) / 2, y: (e.y + b.y) / 2 });
      for (const p of [e, b]) { const k = p.oil > 0 && side('oil') && !(S.t < S.mute) ? slick() : 1; hurt(p, d * k, 'wave', { ...o, hit: 1, hard: 1, boom: 1, dx: p.x - MID, dy: 30, ...(k > 1 ? { re: 'oil', part: 1 - 1 / k } : {}) }); if (daze) stun(p, daze); }
    }
  }
  const shove = (l, n, firm = false) => { for (const e of l) if (!e.dead) push(e, n, e.x - MID, Math.max(round ? -1e9 : 12, e.y - OY), firm); };
  const SENT = {
    wave(x, y, hits, d, m, o, go, oil, crack) {
      const f = front(x, y), n = lv('blow.ram'), sweep = (q) => { const l = q < 1 ? struck('wave', x, y) : hits; for (const e of l) { if (q === 1) crack(e); hurt(e, d * f.hard * q, 'wave', { ...go, dx: e.x - MID, dy: e.y - OY }); } shove(l, 105 * f.push * q, f.near); at(0.2, () => ram(l, d * 0.5 * [1, 1.6, 2, 2.5][n] * q, o, n > 1 ? 1 : 0)); };
      sweep(1); if (n > 2) at(0.7, () => { fling('wave', x, y, []); sweep(0.7); });
    },
    saw(x, y, hits, d, m, o, go, oil, crack) {
      const n = lv('blow.back'), cut = (e, q, first) => { if (e.dead) return; if (first) crack(e); ev('cutby', { x: e.x, y: e.y }); hurt(e, d * q, 'saw', { ...go, dx: e.x - MID, dy: 14 }); if (!e.dead) { push(e, 18, e.x - MID, Math.max(round ? -1e9 : 12, e.y - OY)); stun(e, 0.25); } }, run = (l, t, q, first) => l.forEach((e, i) => at(t + i * 0.045, () => cut(e, q, first)));
      run(hits, 0, 1, 1); if (n && hits.length) { const t = hits.length * 0.045 + 0.1; at(t, () => { const l = hits.filter((e) => !e.dead).reverse(); if (l.length) ev('disc', { pts: [hits[hits.length - 1], ...l].map((e) => [e.x, e.y]), thin: 1 }); run(l, 0, 0.5); }); }
      if (n > 2 && hits.length) { const l = hops(hits[0], 7, 120, new Set(hits)); if (l.length) { ev('disc', { pts: [hits[0], ...l].map((e) => [e.x, e.y]), thin: 1 }); run(l, 0.06, 0.8, 1); } }
    },
    rail(x, y, hits, d, m, o, go, oil, crack) {
      const e = hits[0]; if (!e) return; const n = lv('blow.shrap'), a = Math.atan2(e.y - OY, e.x - MID), hp = e.hp, half = 0.55 * wide(); crack(e); hurt(e, d, 'rail', { ...go, boom: 1, dx: e.x - MID, dy: 30 }); push(e, 60, e.x - MID, e.y - OY);
      const behind = (w) => { const l = []; each((p) => { const q = hyp(p.x - e.x, p.y - e.y), c = Math.abs(((Math.atan2(p.y - e.y, p.x - e.x) - a) % TAU + TAU * 1.5) % TAU - TAU / 2); if (p !== e && up(p) && q < 240 && (c < w || q < 30)) l.push([q, p]); }); return l.sort((p, q) => p[0] - q[0]).map((q) => q[1]); };
      if (n > 1) { const p = behind(0.16)[0]; if (p) { ev('rail', { x0: e.x, y0: e.y, x: p.x, y: p.y, thin: 1 }); hurt(p, d * 0.6, 'rail', { ...go, boom: 1 }); } }
      if (!e.dead || d <= hp) return; const l = behind(half).slice(0, 9), rest = (d - hp) * [1, 1.4, 1.6, 1.8][n] / Math.max(3, l.length); ev('fan', { x: e.x, y: e.y, a, half, to: l.map((p) => [p.x, p.y]) });
      at(0.08, () => { for (const p of l) { if (p.dead) continue; hurt(p, rest, 'rail', { ...go, boom: 1, dx: p.x - e.x, dy: p.y - e.y }); if (p.dead && n > 2) { const { x: u, y: v } = p; at(0.08, () => blast(u, v, 54, d * 0.07, 'rail', { ...o, push: 16 })); } } });
    },
    swarm(x, y, hits, d, m, o, go, oil, crack) {
      const n = lv('blow.flock'), q = dose('swarm', hits, x, y), land1 = (e, k, first) => {
        if (e.dead) return; if (first) crack(e); const wet = oil && e.oil > 0; ev('pop1', { x: e.x, y: e.y, n: k }); hurt(e, d * k, 'swarm', { ...go, boom: 1, dx: e.x - x, dy: 24 }); if (n > 1) around(e.x, e.y, 40, (p) => { if (p !== e) hurt(p, d * 0.4, 'swarm', { ...o, hit: 1 }); });
        if (wet) { ev('blast', { x: e.x, y: e.y, r: 34 }); hurt(e, Q.soak * 0.45 * oil, 'oil', { react: 1, hit: 1, re: 'oil' }); heat(e, 12 * m, 2.4, 'swarm', { ...o, re: 'oil' }); kindle(e.x, e.y, 20, o); }
      };
      hits.forEach((e, i) => { const k = q(e); at(i * 0.025, () => land1(e, k, 1)); }); if (n > 2) at(0.6, () => { const l = struck('swarm', x, y); fling('swarm', x, y, l, 1); at(0.36, () => l.forEach((e) => land1(e, 0.7))); });
    },
  };
  // where the blow went it goes off again a moment later: once, twice, three times
  function trail(x, y, m, o, hits = [], k = S.arm, n = lv('blow.trail')) {
    if (!n) return; const d = Q.after * m, r = [0, 46, 54, 62][n], put = (u, v, w = 1) => { u = clamp(u, LX + 16, RX - 16); v = clamp(v, BT + 16, TP - 10); for (let i = 1; i <= n; i++) at(i * 0.65 + R() * 0.12, () => { if (!S.done) blast(u, v, r * (w > 1 ? 1.4 : 1), d * w, k, { ...o, ...LIT, blow: 1, push: 14, after: 1 }); }); };
    if (k === 'gun') { const a = point(MID, x, y); for (let i = 0; i < 4; i++) put(MID + Math.cos(a) * (110 + i * 95), OY + Math.sin(a) * (110 + i * 95)); }
    else if (k === 'laser') for (let i = 0; i < 4; i++) put(LX + (RX - LX) * (i + 0.5) / 4, y);
    else if (k === 'wave') { const f = front(x, y); for (const q of [-0.6, 0, 0.6]) put(MID + Math.cos(f.a + q * f.half) * f.r * 0.86, OY + Math.sin(f.a + q * f.half) * f.r * 0.86); }
    else if ((k === 'saw' || k === 'swarm') && hits.length) { const got = []; for (const e of hits) if (got.length < 4 && !got.some((p) => hyp(p.x - e.x, p.y - e.y) < 60)) { got.push(e); put(e.x, e.y); } }
    else put(x, y, 1.6);
  }
  // the rocket comes apart; under the summit a dozen more fall into the heap
  function split(x, y, r, m, o, cut = lv('blow.split')) {
    const k = [0, 5, 8, 8][cut]; for (let i = 0; i < k; i++) {
      const a = i * TAU / k + 0.5, X = clamp(x + Math.cos(a) * r * 1.05, LX + 12, RX - 12), Y = clamp(y + Math.sin(a) * r * 0.9, BT + 18, TP - 10); ev('bomblet', { x0: x, y0: y, x: X, y: Y });
      at(0.36 + i * 0.05, () => { blast(X, Y, 52, 62 * m, 'rocket', { ...o, ...LIT, blow: 1, push: 34 }); if (cut > 2) for (let j = 0; j < 3; j++) { const c = a + (j - 1) * 0.9, U = clamp(X + Math.cos(c) * 62, LX + 12, RX - 12), V = clamp(Y + Math.sin(c) * 54, BT + 18, TP - 10); ev('bomblet', { x0: X, y0: Y, x: U, y: V }); at(0.36, () => blast(U, V, 40, 40 * m, 'rocket', { ...o, ...LIT, blow: 1, push: 20 })); } });
    }
  }
  function rain(x, y, m, o) {
    at(0.45, () => pit(x, y, 146, 3, { m, gold: 1, soft: 0, src: 'void' })); for (let i = 0; i < 12; i++) at(0.9 + i * 0.16, () => { const X = clamp(x + (R() - 0.5) * 150, LX + 12, RX - 12), Y = clamp(y + (R() - 0.5) * 130, BT + 18, TP - 10); ev('rain', { x: X, y: Y }); at(0.4, () => blast(X, Y, 60, 80 * m, 'rocket', { ...o, ...LIT, blow: 1 })); });
  }
  const sturdy = (l) => l.reduce((a, b) => (!a || b.hp > a.hp ? b : a), null);   // the sturdiest of those struck
  // the second one lives off those the first has struck
  function second(x, y, hits, spots, direct, o, again = 0) {
    const k = S.mix, d = Q.mix[k] * might() * POWER[lv('second')] * (again ? 0.6 : 1), left = hits.filter((e) => !e.dead), go = { ...o, hit: 1, hard: 1 }, br = (p) => lv(`also.${p}`), wd = [1, 1.3, 1.6, 2][br('wide')], q = Q.mixed * POWER[lv('second')] * might() * 0.7;
    if (!again) { for (let i = 1; i <= br('again'); i++) at(i * 0.3, () => second(x, y, hits, spots, direct, o, 1)); trail(x, y, q, o, hits, k, br('trail')); }
    if (k === 'gun') { const as = [], got = new Map(), most = 6 + [0, 2, 4, 8][br('burst')], thrice = 2 + (br('burst') > 1 ? 1 : 0); for (const [u, v] of spots) { const a = point(MID, u, v); if (as.length < most && !as.some((b) => Math.abs(b - a) < 0.08)) as.push(a); } for (const a of as) { ev('trace', { a }); along(MID, a, 9 * wd, (e) => { const n = got.get(e) || 0; if (n > thrice || !up(e)) return; got.set(e, n + 1); hurt(e, d, 'gun', go); }); } }
    else if (k === 'rocket') { const n = Math.min(6, hits.length), r = (44 + n * 9) * wd; blast(x, y, r, d * (1 + n * 0.28), 'rocket', { ...o, ...LIT, blow: 1, push: 30, big: n > 3 || wd > 1.5 }); if (!again) split(x, y, r, q, o, br('split')); }
    else if (k === 'grav') { const more = wd > 1 ? S.e.filter((e) => up(e) && !e.dead && !left.includes(e) && hyp(e.x - x, e.y - y) < 86 * wd) : [], all = [...left, ...more], n = br('hole'); ev('pull', { x, y, from: all.map((e) => [e.x, e.y]) }); all.forEach((e, i) => tow(e, x, y, i)); at(0.34, () => { clash(all.filter((e) => !e.dead), x, y, d, go); if (n && !again) pit(x, y, 100 + n * 14, [0, 1.2, 2, 2.6][n]); }); }
    else if (k === 'wave') { const l = left.filter((e) => !e.dead); if (!l.length) return; const n = br('ram'); ev('gust', { x, y, r: hyp(x - MID, y - OY) + 40, a: point(MID, x, y), half: 0.5 * wd, hard: 1, thin: 1 }); shove(l, 62 * wd); at(0.2, () => ram(l, d * [1, 1.6, 2, 2.5][n], o, n > 1 ? 1 : 0)); }
    else if (k === 'rail') { const n = 1 + br('shrap'), l = left.filter((e) => !e.dead).sort((a, b) => b.hp - a.hp).slice(0, n); if (l.length) { fling(k, x, y, l, 1); l.forEach((e, i) => hurt(e, d * (i ? 0.6 : 1), 'rail', { ...go, boom: 1 })); } }
    else if (k === 'saw') { if (!direct) return; const got = new Set(hits), n = 4 + [0, 3, 6, 9][br('back')], near = hops({ x, y, r: 0 }, n, 125 * wd, got), l = near.length ? near : hops(hits[hits.length - 1], n, 125 * wd, got); if (l.length) { fling(k, x, y, l, 1); l.forEach((e, i) => at(0.06 + i * 0.05, () => { ev('cutby', { x: e.x, y: e.y }); hurt(e, d, 'saw', go); stun(e, 0.25); })); } }
    else if (k === 'swarm') { const n = br('flock'), few = left.filter((e) => !e.dead).slice(0, 12), l = n ? [...few, ...few.slice(0, 4 * n)] : few; if (few.length) { fling(k, x, y, few, 1); at(0.36, () => { for (const e of l) if (!e.dead) { ev('pop1', { x: e.x, y: e.y }); hurt(e, d, 'swarm', { ...go, boom: 1 }); } }); } }
    else if (direct) { ev('cut', { x, y, thin: 1, w: 1, cross: br('cross') }); for (const e of struck('laser', x, y, br('cross'))) hurt(e, d, 'laser', go); }
  }
  // those at the sides answer the blow, each in one way and each on a condition of his own
  function reply(x, y, hits, spots, o) {
    if (S.t < S.mute) return;
    for (const h of S.sides) if (h) {
      const m = called(h.k); if (h.k === 'pylon') {
        const a = point(h.x, x, y); h.atk = 1; if (lv('pylon.burn')) sweep(h, a, 0.22, 0.4, Q.ray * m, { re: 'pylon' });
        else if (lv('pylon.melt')) { let b = null; const q = (e) => e.max - hyp(e.x - x, e.y - y) * 0.01; around(x, y, 46, (e) => { if (up(e) && (!b || q(e) > q(b))) b = e; }); if (b) { const R = (h.ray ||= { e: null, heat: 0, till: 0 }); if (b !== R.e && lv('pylon.melt') < 2) R.heat = 0; R.e = b; R.till = S.t + 5; R.heat = Math.min(1, R.heat + 0.4); if (b.dome > 0) crack(b); ev('locked', { x: b.x, y: b.y }); } }
        else if (lv('pylon.orbit')) pillar(Q.ray / EL.orbD[1] * m * Q.knack.pylon, { x, y }, { act: 1, re: 'pylon' });
        else { ev('ray', { x: h.x, a, w: 12 }); along(h.x, a, 13, (e) => sear(e, Q.ray * m, { act: 1, re: 'pylon' })); }
      }
      else if (h.k === 'turret') { let b = null; around(x, y, 46, (e) => { if (up(e) && KIND[e.k].hp > 150 && (!b || e.max > b.max)) b = e; }); if (b) { h.lock = b; h.lockT = S.t + 4.5; h.cd = 0; ev('locked', { x: b.x, y: b.y }); } }
      else if (h.k === 'coil') {   // the current leaps from those struck to those beside them who were not: a heap has nobody beside it
        const got = new Set(hits), l = []; for (const e of hits) { let b = null, bq = 78; each((p) => { const d = hyp(p.x - e.x, p.y - e.y) - e.r; if (up(p) && !got.has(p) && d < bq) { bq = d; b = p; } }); if (b && l.length < 9) { got.add(b); l.push([e, b]); } }
        if (l.length) h.atk = 1; for (const [e, b] of l) { ev('bolt', { pts: [[e.x, e.y], [b.x, b.y]] }); zap(b, Q.jolt * m, 'coil', { act: 1, re: 'coil' }); }
      }
      else if (h.k === 'oil') { let n = 0; if (['gun', 'saw', 'rail'].includes(S.arm)) for (const e of hits) { if (!(e.oil > 0) || n++ > 5) continue; const { x: u, y: v } = e; e.oil = 0; ev('blast', { x: u, y: v, r: 44 }); around(u, v, 44, (p) => hurt(p, Q.soak * 0.4 * m, 'oil', { react: 1, hit: 1, burn: 1, re: 'oil' })); }
        kindle(x, y, 26, o); for (const [u, v] of spots.slice(0, 14)) kindle(u, v, 14, o); }   // and what is spilt where the blow went burns at once
      else if (h.k === 'void') { h.atk = 1; mire(x, y, [0, 58, 76, 96][sl('void')], [0, 3.6, 3.6, 5][sl('void')], S.arm); }
    }
  }
  // the field lies where the blow went: a lane, a strip across, or a spot
  const mire = (x, y, r, t, shape) => { S.zones.push({ k: 'mire', x, y, r, t, shape, src: 'void' }); ev('mire', { x, y, r, shape }); };
  const mired = (z, e) => (z.shape === 'laser' ? Math.abs(e.y - z.y) < z.r * 0.6 : z.shape === 'gun' ? beside(e, { x: MID, y: OY }, lane(z.x, z.y)) < z.r * 0.52 + e.r * 0.4 : hyp(e.x - z.x, e.y - z.y) < z.r + e.r * 0.4);
  // a blow breaks the frozen: the splinters go for those beside
  function chip(e) { if (!sl('frost') || S.t < S.mute || S.t < (e.chipped || 0)) return; e.chipped = S.t + 1; at(0.05, () => { const { x, y } = e; ev('shards', { x, y, r: 58 }); around(x, y, 58, (p) => { hurt(p, Q.chip * (p === e ? 1 : 0.5) * called('frost'), 'frost', { react: 1, hit: 1, re: 'frost' }); }); }); }

  // a tap on the field; near a barrel it is a shot at the barrel
  S.tap = (x, y) => {
    if (S.over || S.pause) return null; let b = null, bq = 36; for (const p of S.props) { const q = hyp(p.x - x, p.y + 8 - y); if (!p.gone && !p.shot && S.t - p.born > 0.6 && q < bq) { bq = q; b = p; } }
    if (b) { const T = { n: 0 }; b.shot = 1; S.hero.a = Math.atan2(b.y - OY, b.x - MID); ev('snipe', { x: b.x, y: b.y }); at(0.1, () => burst(b, T)); tell(T, 2); return 'keg'; }
    if (S.charge < 1) { ev('tired', { x, y }); return null; }
    x = clamp(x, LX + 10, RX - 10); y = clamp(y, BT + 24, TP - 16); const T = { n: 0, tap: 1, again: S.freed }, o = { act: 1, tally: T }, k = S.arm; S.freed = 0; S.charge -= 1; S.ripe = null; S.stat.blows++; if (mod('third') && S.stat.blows % 3 === 0) S.huge = S.t + 1.4; S.hero.atk = 1; ev('strike', { k, x, y });
    const aim = k === 'saw' ? grab(x, y) : k === 'rail' ? under(x, y) : null;   // these two go for one, so the echo goes after the same one
    strike(x, y, o); if (mod('echo')) at(1.2, () => (aim && !aim.dead ? strike(aim.x, aim.y, o, 1, 0) : strike(x, y, o, 1, 0))); tell(T, 3); return k;
  };
  // what comes by itself on a clock of its own: the second lines of the helpers and the mines
  const clock = {}, every = (k, t, dt, f) => { clock[k] = (clock[k] ?? t * 0.4) - dt; if (clock[k] <= 0 && f() !== false) clock[k] = t; };
  function extras(dt) {
    if (icy && !S.done) every('squall', 8, dt, () => { const b = thick(90, undefined, 480); if (!b) return false; ev('squall', { x: b.x, y: b.y }); for (let i = 0; i < 6; i++) at(0.7 + i * 0.1, () => { const x = clamp(b.x + (R() - 0.5) * 170, 14, W - 14), y = Math.max(BT + 24, b.y + (R() - 0.5) * 130); ev('rain', { x, y, how: 'ice' }); at(0.4, () => { ev('chill', { x, y, r: 40 }); around(x, y, 40, (e) => cool(e, 1, 'field')); }); }); });
    if (tar && !S.done) every('gas', 7, dt, () => { const x = [84, 195, 306][Math.floor(R() * 3)] + (R() - 0.5) * 40, y = R() < 0.5 ? 385 + R() * 60 : 130 + R() * 130; S.zones.push({ k: 'vent', x, y, r: 52, t: 1.4, gas: 1 }); ev('vent', { x, y, gas: 1 }); at(1.4, () => { ev('pop', { x, y, r: 60 }); around(x, y, 60, (e) => { hurt(e, 24 * tough(), 'field'); push(e, 30, e.x - x, e.y - y); oily(e); }); S.zones.push({ k: 'oil', x, y, r: 48, t: 9, src: 'field' }); }); });
    if (lava && !S.done) every('vent', 7, dt, () => { const x = [84, 195, 306][Math.floor(R() * 3)] + (R() - 0.5) * 40, y = R() < 0.6 ? 390 + R() * 70 : 130 + R() * 130; S.zones.push({ k: 'vent', x, y, r: 56, t: 1.4 }); ev('vent', { x, y }); at(1.4, () => { blast(x, y, 62, 44 * tough(), 'field', { heat: 1, push: 34, big: 1 }); S.zones.push({ k: 'blaze', x, y, r: 52, t: 5, d: 9 * tough(), src: 'field' }); }); });
    if (mod('keg') && !S.done) every('drop', Q.drop, dt, () => { const b = thick(80, undefined, 480); if (!b) return false; const x = clamp(b.x, LX + 20, RX - 20), y = clamp(b.y + to(b)[1] * pace(b) * 0.7, BT + 30, TP - 20); drop(x, y); const p = S.props[S.props.length - 1]; p.own = 1; at(0.75, () => burst(p)); });
    const n = lv('field.mine'), ball = lv('coil.ball'), ice = lv('frost.hail'), star = lv('void.star');
    if (n) every('mine', [0, 4, 3, 2.2][n], dt, () => { if (S.zones.filter((z) => z.k === 'mine').length >= [0, 4, 6, 10][n]) return false; let x = 30 + R() * (W - 60), y = 80 + R() * 200; if (round) { const a = R() * TAU, d = DOME + 30 + R() * 75; x = MID + Math.cos(a) * d; y = OY + Math.sin(a) * d; } ev('lob', { x0: MID, x, y, mine: 1 }); at(0.6, () => S.zones.push({ k: 'mine', x, y, r: 20, t: 40, src: 'field', big: n > 2 })); });
    if (S.t < S.mute) return;   // the rest belongs to the helpers
    if (ball) every('ball', [0, 7, 6, 5][ball], dt, () => { const b = thick(90); if (!b) return false; for (let i = 0; i < ball; i++) S.zones.push({ k: 'spark', x: clamp(b.x + (i ? (i === 1 ? -80 : 80) : 0), LX + 24, RX - 24), y: Math.max(BT + 50, b.y - 70), t: 5, d: [0, 13, 15, 22][ball] * mine('coil'), src: 'coil', tick: 0, wide: ball > 2 }); });
    if (ice) every('hail', [0, 6, 5, 4.5][ice], dt, () => { const b = thick(80); if (!b) return false; for (let i = 0; i < [0, 5, 8, 13][ice]; i++) at(i * 0.09, () => { const x = clamp(b.x + (R() - 0.5) * 150, LX + 14, RX - 14), y = clamp(b.y - 10 + (R() - 0.5) * 120, BT + 24, TP - 14); ev('rain', { x, y, how: 'ice' }); at(0.4, () => { ev('chill', { x, y, r: 34 }); around(x, y, 34, (e) => { hurt(e, 26 * mine('frost'), 'frost', { hit: 1 }); if (ice > 2 && !(e.burn > 0)) freeze(e, 1.6); else cool(e, 1.3); }); }); }); });
    if (has('gold.orbit') && !S.done) every('fleet', 1.5, dt, () => pillar(0.75 * mine('pylon') * Q.knack.pylon));
    if (has('gold.toss') && !S.done) every('kick', 4, dt, () => {   // the ship itself hits: whoever is near flies, the weak for good
      const l = []; each((e) => { if (up(e) && dist(e) < 300) l.push(e); }); if (l.length < 3) return false; ev('gust', { x: MID, y: OY + 250, r: 300, a: Math.PI / 2, half: round ? 3.1 : 1.3, hard: 1, thin: 1 });
      for (const e of l) { hurt(e, small(e) && e.hp < e.max * 0.5 ? e.hp + 1 : 60 * knack('turret'), 'turret', { react: 1, hit: 1, dx: e.x - MID, dy: e.y - OY }); if (!e.dead) push(e, 70, -to(e)[0], -to(e)[1]); }
    });
    if (star) every('star', [0, 7, 6, 6][star], dt, () => { const l = []; each((e) => { if (up(e) && (round || e.y < 460)) l.push(e); }); if (!l.length) return false; l.sort((a, b) => b.hp - a.hp); for (let i = 0; i < [0, 1, 2, 4][star]; i++) at(i * 0.3, () => { const e = l[i % l.length], x = e.x, y = Math.max(BT + 20, e.y + to(e)[1] * pace(e) * 0.4); ev('rain', { x, y, how: 'star' }); at(0.4, () => { blast(x, y, 58, 120 * mine('void'), 'void', { push: star > 2 ? 0 : 26, big: star > 2 }); if (star > 2) S.zones.push({ k: 'hole', x, y, r: 80, t: 1.6, m: might() * 0.6, fed: {}, tick: 0, src: 'void' }); }); }); });
  }
  const tell = (T, t) => at(t, () => { if (T.n > 5) ev('tally', { n: T.n }); });

  // ---- the big blows of those at the sides: they choose the place and the moment themselves
  const CAST = {
    pylon(x, y, m, h) { sweep(h, point(h.x, x, y), 0.5, 1.2, 85 * m); },
    turret(x, y, m, h) { h.hot = S.t + (sl('turret') > 2 ? 6.5 : 4); h.cd = 0; },
    frost(x, y, m) {
      const gold = has('gold.ice'), r = gold ? 190 : 80; ev('nova', { x, y, r }); feed({ x, y }, 'ice', 1); around(x, y, r, (e) => { hurt(e, 30 * m, 'frost', { act: 1 }); if (e.burn > 0) cool(e, 1); else freeze(e, sl('frost') > 2 ? 4.35 : 2.9); });
      for (const e of S.e) if (e.dig > 0 && !(e.come > 0) && hyp(e.x - x, e.y - y) < r) { e.dig = 0; freeze(e, 2.9); ev('unearth', { x: e.x, y: e.y }); } if (sl('frost') > 2) S.zones.push({ k: 'rime', x, y, r: Math.min(130, r * 0.92), t: 6.5, src: 'frost' });
    },
    coil(x, y, m) { for (let i = 0; i < (sl('coil') > 2 ? 20 : 13); i++) at(i * 0.15, () => bolt(x, y, 108, 30 * m)); },
    oil(x, y, m) { ev('wave', { y }); S.zones.push({ k: 'oil', band: 1, x: W / 2, y, h: 36, r: 60, t: 9, fuse: Q.fuse, src: 'oil', act: 1 }); each((e) => { if (Math.abs(e.y - y) < 44 && !KIND[e.k].air) { hurt(e, 20 * m, 'oil', { act: 1 }); oily(e); } }); feed({ x, y }, 'oil', 0.6); },
    void(x, y, m) { mire(x, y, 120, 5); around(x, y, 120, (e) => hurt(e, 40 * m, 'void', { act: 1 })); },
  };
  // lightning out of the sky on somebody near (x, y)
  function bolt(x, y, r, d) {
    const l = []; around(x, y, r, (e) => { if (up(e) && e.y < TP - 20) l.push(e); }); const e = l[Math.floor(R() * l.length)], px = e ? e.x : x + (R() - 0.5) * 150, py = e ? e.y : y + (R() - 0.5) * 120; ev('sky', { x: px, y: py }); feed({ x: px, y: py }, 'volt', 0.15);
    for (const p of S.props) if (!p.gone && hyp(p.x - px, p.y - py) < 34) burst(p); around(px, py, 32, (p) => { zap(p, d, 'coil', { act: 1 }); stun(p, 0.3); });
  }
  const WANT = { pylon: [60, (e) => (e.burn > 0 ? 1.5 : 0.8)], turret: [92, (e) => (e.ice > 0 ? 1.8 : 0.9)], coil: [108, (e) => (e.wet > 0 || e.ice > 0 ? 1.8 : 0.9)], oil: [100, (e) => (KIND[e.k].air || e.oil > 0 ? 0.3 : 1)], frost: [96, (e) => (e.ice > 0 ? 0.1 : steady(e) ? 0.3 : e.wet > 0 ? 1.4 : 1)], void: [110, (e) => (KIND[e.k].big || steady(e) ? 0.3 : 1.05)] };
  function cast(h, dt) {
    if (h.k === 'pylon' && deck.lv('side.pylon') > 1) return;   // a branch of his own is his big blow
    if ((h.rest -= dt) > 0 || S.t < (h.look || 0)) return; h.look = S.t + 0.25; const [r, f] = WANT[h.k], b = thick(r, f, 440); if (!b) return;
    const v = crowd(b.x, b.y, r, f), dome = S.e.some((e) => e.dome > 0); if (v < (h.rest < -5 ? 2.5 : 6) && !dome) return;
    h.rest = Q.cast * (GOLD[deck.top?.slice(5)]?.side === h.k ? 0.6 : 1); h.atk = 1; ev('cast', { k: h.k, x: b.x, y: b.y, i: h.i }); CAST[h.k](b.x, Math.max(26, b.y + to(b)[1] * pace(b) * 0.3), might() * Q.side, h);
  }

  // ---- what lies and moves on the field
  function zones(dt) {
    if (rush) for (const z of S.zones) if (['oil', 'blaze', 'rime', 'mine'].includes(z.k)) { z.y -= 26 * dt; if (z.y < 6) z.t = 0; }   // all that lies here is left behind
    for (const z of S.zones) {
      z.t -= dt; z.tick = (z.tick || 0) - dt; const o = { act: 1, soft: 1, tally: z.tally };
      if (z.k === 'oil') {
        if (z.fuse > 0 && (z.fuse -= dt) <= 0 && !z.lit) light(z);   // what the flamer has thrown catches fire by itself
        const inn = (e) => (z.band ? Math.abs(e.y - z.y) < z.h : hyp(e.x - z.x, e.y - z.y) < z.r + 4); if (z.tick > 0) continue; z.tick = 0.3;
        each((e) => { if (KIND[e.k].air || !up(e) || !inn(e)) return; if (z.lit) { const m = z.src === 'oil' ? mine('oil') * Q.flame / 11 : might(); hurt(e, 11 * m, z.src, { soft: 1, burn: 1, act: z.act, tally: z.tally }); heat(e, 12 * m, 2.4, z.src, { tally: z.tally }); } else { oily(e); if (sl('oil') > 2 && !steady(e)) e.held2 = S.t + 0.4; } });
        if (z.lit) { if (z.band) for (let x = LX + 40; x < RX; x += 77) feed({ x, y: z.y }, 'fire', 0.06); else feed(z, 'fire', 0.12); kindle(z.x, z.y, z.band ? 40 : z.r); for (const p of S.props) if (!p.gone && inn(p)) burst(p); }
      } else if (z.k === 'mine') { if (S.e.some((e) => !e.dead && up(e) && !KIND[e.k].air && hyp(e.x - z.x, e.y - z.y) < z.r)) { z.t = 0; blast(z.x, z.y, z.big ? 74 : 56, (z.big ? 140 : 95) * might(), 'field', { push: 30, ...(z.big ? LIT : {}) }); } }
      else if (z.k === 'blaze') { if (z.tick <= 0) { z.tick = 0.3; around(z.x, z.y, z.r, (e) => { hurt(e, z.d * 0.45, z.src, { ...o, burn: 1 }); heat(e, z.d * 0.5, 1.5, z.src, { tally: z.tally }); }); feed(z, 'fire', 0.1); for (const p of S.props) if (!p.gone && hyp(p.x - z.x, p.y - z.y) < z.r) burst(p); } }
      else if (z.k === 'mire') each((e) => { if (up(e) && mired(z, e)) e.mired = S.t + 0.1; });
      else if (z.k === 'rime') { if (z.tick <= 0) { z.tick = 0.4; around(z.x, z.y, z.r, (e) => { if (e.ice <= 0) cool(e, 0.28); e.wet = Math.max(e.wet, 0.8); }); } }
      else if (z.k === 'hole') {
        around(z.x, z.y, z.r, (e, d) => { if (!up(e) || steady(e) || KIND[e.k].loot || (KIND[e.k].big && !z.gold)) return; const p = Math.min(d, (KIND[e.k].big ? 50 : 125) * dt); if (d > 6) { e.x += (z.x - e.x) / d * p; e.y += (z.y - e.y) / d * p; } e.held = S.t + 0.12; });
        for (const p of S.props) { const d = hyp(p.x - z.x, p.y - z.y); if (!p.gone && d < z.r) { if (d > 14) { p.x += (z.x - p.x) / d * 60 * dt; p.y += (z.y - p.y) / d * 60 * dt; } else burst(p); } }
        if (z.tick <= 0) {
          z.tick = 0.25; const f = z.fed; around(z.x, z.y, z.r * 0.62, (e) => { hurt(e, 5 * z.m, 'void', o); if (f.fire > 0.3) { hurt(e, 9 * z.m * f.fire, z.src, o); heat(e, 12 * z.m, 2.5, z.src, o); } if (f.oil > 0.3 && !(f.fire > 0.3)) oily(e); if (f.ice > 0.3) cool(e, 0.7); if (f.volt > 0.3) zap(e, 6 * z.m * f.volt, 'void', { ...o, short: R() < 0.6 }); });
          if (f.volt > 0.3) { const l = []; around(z.x, z.y, z.r, (e) => l.push(e)); const e = l[Math.floor(R() * l.length)]; if (e) ev('bolt', { pts: [[z.x, z.y], [e.x, e.y]], thin: 1 }); }
        }
        if (z.t <= 0 && sl('void') > 2 && !z.soft) blast(z.x, z.y, 92, 85 * z.m, 'void', { act: 1, push: 50, big: 1 });
      } else if (z.k === 'sweep') { z.a += z.to * dt; along(z.x, z.a, z.w, (e) => { if (z.hit.has(e) || !up(e)) return; z.hit.add(e); const lit = z.left > 0 && e.burn > 0; sear(e, z.d, { act: 1, ...z.o }); if (lit) { z.left--; const { x, y } = e; at(0.12, () => blast(x, y, 50, 24 * might() * Q.side, 'pylon', { push: 14, heat: 1 })); } }); }
      else if (z.k === 'spark') { z.y += 13 * dt; z.x = clamp(z.x + Math.sin(S.t * 2) * 30 * dt, LX + 20, RX - 20); if (z.tick <= 0) { z.tick = 0.4; const l = []; around(z.x, z.y, z.wide ? 130 : 92, (e, d) => { if (up(e)) l.push([d, e]); }); l.sort((a, b) => a[0] - b[0]); for (const [, e] of l.slice(0, z.wide ? 7 : 4)) { ev('bolt', { pts: [[z.x, z.y + 12], [e.x, e.y]], thin: 1 }); zap(e, z.d, z.src, { act: 1 }); } } }
    }
    S.zones = S.zones.filter((z) => z.t > 0);
  }

  // ---- the drones: they shoot where the hero shoots; at the third level now and then one dives, bursts and is replaced
  function drone(d, dt) {
    if (d.gone > 0) { if ((d.gone -= dt) <= 0) { d.cd = 0.8 + d.i * 0.25; d.since = S.t; } return; }
    d.atk = Math.max(0, d.atk - dt * 5); const m = pw() * 0.9, b = S.eye && !S.eye.dead && up(S.eye) ? S.eye : null;
    if (d.dive) { d.dive.t += dt; const e = d.dive.e; if (!e.dead) { d.dive.x = e.x; d.dive.y = e.y; } if (d.dive.t >= 0.5) { const { x, y } = d.dive; d.dive = null; d.gone = 3; blast(x, y, 62, 62 * m, 'drone', { act: 1, push: 34, ...LIT }); } return; }
    if ((d.cd -= dt) > 0 || !b) return; d.atk = 1;
    if (S.dives && (d.n = (d.n || 0) + 1) % 8 === 0) { d.dive = { t: 0, e: b, x: b.x, y: b.y }; ev('dive', { x: d.x }); return; }
    d.cd = 0.42; shoot(d.x, b, { k: 'slug', v: 680, d: (S.dives ? 11 : 8) * m * Q.drone, src: 'drone' });
  }

  // ---- the king: calls his own, then shuts himself under a dome that only big blows and reactions crack; cracked, he is soft
  function king(e, dt) {
    if (habit === 'mute' && (e.hush = (e.hush ?? 7) - dt) <= 0) { e.hush = 12; S.mute = S.t + 5; ev('mute', { x: e.x, y: e.y }); }
    e.act -= dt; if (e.soft > 0) e.soft -= dt; if (e.stagger > 0) { e.stagger -= dt; return 0; }
    if (e.act <= 0) { e.turn = (e.turn || 0) + 1; e.act = 10; e.show = 1; if (e.turn % 2) { ev('roar', { x: e.x, y: e.y }); for (let i = 0; i < 5; i++) spawn('goblin', e.x + (i - 2) * 40, e.y + 20 + (i % 2) * 24, { called: 1, how: 'beam', come: 0.5 + i * 0.08 }); } else { e.dome = 3 + (grade > 2 ? 1 : 0); ev('dome', { x: e.x, y: e.y }); } }
    if (e.dome > 0 && e.act <= 0.5) { e.hp = Math.min(e.max, e.hp + e.max * 0.04); e.dome = 0; ev('healed', { x: e.x, y: e.y }); }
    if (e.show > 0) e.show -= dt; return e.dome > 0 ? 0.35 : 1;
  }

  // ---- the one of a duel: from place to place at a dash; loads a beam, and a blow at that moment breaks it off; shuts himself under a dome; calls his wing
  function ace(e, dt) {
    if (e.soft > 0) e.soft -= dt; if (e.show > 0) e.show -= dt; if (e.stagger > 0) { e.stagger -= dt; return; } e.mv = 1; e.ph += dt * 5;
    if (e.dash) { const w = e.dash, q = Math.min(1, (w.t += dt) / 0.5), k = q * q * (3 - 2 * q); e.x = w.x0 + (w.x - w.x0) * k; e.y = w.y0 + (w.y - w.y0) * k; if (q >= 1) e.dash = null; return; }
    if (e.aim > 0) { if ((e.aim -= dt) <= 0) { e.aim = 0; e.act = 1; ev('lance', { x: e.x, y: e.y }); spat(Q.lance, e); } return; }
    e.x += Math.cos(e.age * 1.1) * 14 * dt; if ((e.act -= dt) > 0) return; if (e.dome > 0) e.dome = 0;
    const hot = e.hp < e.max / 2, go = () => { let p; do p = POSTS[Math.floor(R() * POSTS.length)]; while (hyp(p[0] - e.x, p[1] - e.y) < 60); e.dash = { x0: e.x, y0: e.y, x: p[0], y: p[1], t: 0 }; ev('dash', { x: e.x, y: e.y }); }, step = e.turn = (e.turn || 0) + 1;
    if (step % 5 === 1 || step % 5 === 3) { go(); e.act = hot ? 0.7 : 1.4; }
    else if (step % 5 === 2 || step % 5 === 4) { e.aim = hot ? 1.5 : 1.8; ev('aim', { x: e.x, y: e.y }); }
    else if (step % 2) { e.act = 2; e.show = 1; ev('spawned', { x: e.x, y: e.y }); for (let i = 0; i < 3; i++) spawn('saucer', clamp(e.x + (i - 1) * 46, 20, W - 20), e.y - 34, { called: 1, how: 'ship', come: 0.5 + i * 0.1 }); }
    else { e.act = 5; e.dome = grade > 2 ? 3 : 2; ev('dome', { x: e.x, y: e.y }); }
  }

  // ---- the two who end an act. The one with the standard goes from flank to flank, and whoever is by him can be neither held
  // nor slowed: strike where he is not. The mother stays far off and bears by turns those with shields and those that fly
  function leader(e, dt) {
    e.act -= dt; e.side ||= R() < 0.5 ? 1 : -1; if (e.show > 0) e.show -= dt;
    if (e.k === 'chief') {
      if (e.act <= 0) { e.act = 9; e.side = -e.side; e.show = 1; ev('roar', { x: e.x, y: e.y }); for (let i = 0; i < 4; i++) spawn(i % 2 ? 'runner' : 'goblin', MID + e.side * 105 + (i - 1.5) * 34, e.y + 34 + (i % 2) * 22, { called: 1, how: 'beam', come: 0.9 + i * 0.1 }); }
      e.x += clamp(MID + e.side * 105 - e.x, -58 * dt, 58 * dt);
    } else {
      if (e.act <= 0) { e.act = 7.5; e.show = 1; e.turn = (e.turn || 0) + 1; const k = e.turn % 2 ? 'shield' : 'saucer', n = e.turn % 2 ? 2 : 4; ev('spawned', { x: e.x, y: e.y }); for (let i = 0; i < n; i++) spawn(k, e.x + (i - (n - 1) / 2) * 42, Math.max(30, e.y - 30), { called: 1, how: 'ship', come: 0.5 + i * 0.1 }); }
      e.x += Math.cos(e.age * 0.55) * 62 * dt;
    }
    return e.y < (e.k === 'chief' ? 340 : 400) && e.age < 55 ? 0.12 : 1;
  }

  // ---- the pluses: a level gives one, the player puts it on any module there is; nothing is settled till the ship is closed
  const nest = (n) => { for (let i = S.drones.length; i < n; i++) { S.drones.push({ i, x: NEST[i], cd: 0.5 + i * 0.12, atk: 0, gone: 0, since: S.t }); ev('joined', { x: NEST[i], k: 'drone' }); } };
  const post = (p, i) => { const h = { k: p, i, x: round ? MID + (i ? 60 : -60) : SIDE_X[i], cd: 0.4, rest: 4, atk: 0, n: 0, since: S.t }; S.sides[i] = h; ev('joined', { x: h.x, k: p }); };
  const flock4 = () => { const n = lv('drone.wing'); if (n) nest(n > 1 ? 4 : 2); S.dives = n > 2; };
  const grown = (n) => {
    const m = ship[n], top = !!m.gold || m.lv >= topOf(m.k), i = n === 'side0' ? 0 : n === 'side1' ? 1 : -1; S.taken.push(`${m.k}:${m.gold ? 'gold' : m.to || m.lv}`); if (m.k === 'wing') { flock4(); if (top) for (const d of S.drones) ev('grown', { x: d.x }); return; }
    ev('grown', { x: S.sides[i]?.x ?? MID, k: m.k, gold: !!m.gold, top }); if (m.gold) { const h = side(GOLD[deck.top?.slice(5)]?.side); if (h) ev('grown', { x: h.x, k: m.k, gold: true }); }
  };
  S.plus = (n, to = null) => { if (S.points < 1 || !plus(ship, n, to)) return false; S.points--; S.added.push(n); return true; };
  S.minus = (n) => { const i = S.added.lastIndexOf(n); if (i < 0 || !minus(ship, n)) return false; S.added.splice(i, 1); S.points++; return true; };
  S.close = () => { const l = [...new Set(S.added)]; S.added = []; if (S.pause === 'ship') S.pause = null; if (!l.length) return false; deck.read(); weigh(); l.forEach(grown); return true; };
  S.full = () => 1;   // how many blows can wait
  const breath = () => (S.up < 2 ? 8 : Q.breath);
  // so many cards in this battle, spread over what there is to kill
  const plenty = brood || duel ? Q.crop : waves.reduce((a, w) => a + w.list.reduce((b, g) => b + g.n * KIND[g.k].xp, 0), 0), CARDN = TUNE.cards[hop] || 1; S.need = plenty * 0.7 / (CARDN + 0.4);
  const more = () => S.up < CARDN && growing(ship).length > 0;
  S.fill = () => (S.rise ? 1 : more() ? Math.min(1, S.xp / S.need, S.since / breath()) : 1); S.more = more; S.progress = () => (S.wave - 1 + Math.min(1, S.wt / (rush ? Q.leg : 22))) / S.waves;
  function nextWave() {
    S.wave++; S.wt = 0; weigh(); if (S.wave > 1) S.wall = Math.min(100, S.wall + [0, 1, 3, 5][lv('wall.armor')]); const w = waves[S.wave - 1]; S.name = w.name; queue = w.list.map((g) => ({ ...g })); ev('wave!', { name: w.name, n: S.wave });
    const want = (S.wave % 2 ? 2 : 1) - (grade >= 3 ? 1 : 0) + lv('field.keg'), L = S.props.length; for (let i = L; i < Math.min(4 + lv('field.keg'), L + want); i++) { const b = { x: map.bridges[(i + S.wave) % map.bridges.length] }, a = round ? R() * TAU : 0; at(0.5 + i * 0.5, () => (round ? drop(MID + Math.cos(a) * 160, OY + Math.sin(a) * 178) : rush ? drop(50 + R() * 290, 330 + R() * 120) : raid ? drop(50 + R() * 290, ROADS[i % 3] + (R() - 0.5) * 50) : drop(clamp(b.x + (R() - 0.5) * 60, LX + 24, RX - 24), RIVER.y + (R() < 0.6 ? 1 : -1) * (52 + R() * 34)))); }
  }
  // what was brought along is here already
  S.arm = deck.arm; S.mix = deck.mix; deck.bays.forEach((p, i) => { if (p) post(p, i); }); flock4(); S.ev.length = 0; if (mod('flood')) for (const b of S.bridges) b.down = 1e9;
  if (brood) nests.forEach(([x, y], i) => { spawn('nest', x, y, { come: 0.9 + i * 0.25, act: 1.6 + i * 2.2 }); ev('arrive', { how: 'root', k: 'nest', x, y, t: 0.9 + i * 0.25, n: 1 }); });
  nextWave();
  // is there a crowd that the blow would do most to right now: frozen, in oil, or pulled together? the picture lights it up
  function ripen() {
    S.ripe = null; if (S.charge < 1) return; let best = 3.4;
    each((e) => { if (dist(e) > 470 || !up(e)) return; for (const [k, f] of [['ice', (p) => p.ice > 0.5], ['oil', (p) => p.oil > 0], ['held', (p) => p.held > S.t]]) { if (!f(e)) continue; const n = crowd(e.x, e.y, 80, (p) => (f(p) ? 1 : 0)); if (n > best) { best = n; S.ripe = { k, x: e.x, y: e.y, r: 80, n }; } } });
  }

  function charge(n) { const full = S.full(), was = S.charge; if (was >= full) return; S.charge = Math.min(full, was + n); if (Math.abs(S.charge - Math.round(S.charge)) < 1e-9) S.charge = Math.round(S.charge); if (Math.floor(S.charge) > Math.floor(was)) ev('ready', { k: S.arm }); }

  // what the nests breed: the threat of this stop and its like; the fewer are left, the harder they try
  function hatch(dt, alive) {
    const l = S.e.filter((e) => e.k === 'nest' && !e.dead && !(e.come > 0)), T = [stop.threat, ...near(hop)].filter((k, i, a) => TASK[k] && a.indexOf(k) === i);
    for (const e of l) {
      if (e.ice > 0 || (e.act -= dt) > 0 || alive > 46) continue; e.act = Q.brood * (0.45 + 0.55 * l.length / nests.length) / (1 + Math.max(0, S.t - 70) / 60); e.n = (e.n || 0) + 1; ev('hatch', { x: e.x, y: e.y });
      const [k, n] = e.n % 3 === 2 ? TASK[(S.bred = (S.bred || 0) + 1) % 2 ? stop.threat : T[S.bred / 2 % T.length | 0]][1].split(' ') : ['goblin', S.wave > 1 ? 6 : 5];
      for (let i = 0; i < +n; i++) spawn(k, e.x + (i % 3 - 1) * 30 + (R() - 0.5) * 8, e.y - 30 - Math.floor(i / 3) * 26, { come: 0.3 + i * 0.09, how: k === 'mole' ? 'dig' : 'gate', gx: e.x, gy: e.y - 4 });
    }
  }

  // ---- one step
  S.step = () => {
    if (S.over || S.pause) return; const dt = DT; S.t += dt; S.wt += dt; S.since += dt;
    const due = later.filter((l) => l.at <= S.t); later = later.filter((l) => l.at > S.t); for (const l of due) if (!S.over) l.f(); steer(dt);
    if (!mod('blood')) charge(dt / (Q.charge * slow())); extras(dt); if ((S.ripeT -= dt) <= 0) { S.ripeT = 0.2; ripen(); }
    const guard = [S.hero, ...S.sides.filter(Boolean)]; for (const h of guard) h.atk = Math.max(0, h.atk - dt * 4);
    if (!S.rise && !S.done && S.xp >= S.need && S.since >= breath() && more()) { S.rise = 0.4; ev('rank', { n: S.rank + 1 }); }
    else if (S.rise > 0 && (S.rise -= dt) <= 0) { S.rise = 0; if (!S.done) { S.xp -= S.need; S.since = 0; S.rank++; if (!S.up++) S.need = plenty / (CARDN + 0.4); S.points++; S.pause = 'ship'; ev('ship'); return; } }
    while (queue.length && queue[0].at <= S.wt) group(queue.shift());
    // the dome over the beacon takes the first blows, mends when left alone, and once broken comes back whole
    if (round && S.guard < Q.guard) { if (S.guard > 0) { if (S.t - S.guardAt > 4) S.guard = Math.min(Q.guard, S.guard + 4 * dt); } else if (S.t - S.guardAt > Q.regrow) { S.guard = Q.guard; ev('wardon'); each((e) => { if (dist(e) < DOME && up(e)) push(e, 90, -to(e)[0], -to(e)[1]); }); } }
    // whoever is held far off and cannot be finished either weakens with time: a battle always comes to its end
    S.tired = brood || last ? 1 + Math.max(0, S.t - (brood ? 150 : 180)) / 25 : !last && !rush && S.wave === S.waves && !queue.length ? 1 + Math.max(0, S.wt - 50) / 10 : 1;
    let alive = 0; each(() => { alive++; }); if (queue.length && alive < 4 && !rush) for (const g of queue) g.at -= dt * 3;
    if (rush && !S.done) {   // the road has its length: nothing is waited for, and at its end the ship is gone
      every('rock', Q.rocks[Math.min(hop, 4)], dt, () => { const n = S.rocks = (S.rocks || 0) + 1; spawn(n % (hop > 1 ? 5 : 7) === 3 ? 'boulder' : 'rock', 26 + R() * (W - 52), LEN + 10, { vx: (R() - 0.5) * 30 }); });
      if (S.wt > Q.leg) { if (S.wave < S.waves) nextWave(); else { S.done = 1; queue = []; ev('jump'); each((e) => { e.dead = 0.001; }); } }
    } else if (brood || rush) { if (brood && !S.done) hatch(dt, alive); }
    else if (raid && !queue.length && !S.done && S.wave === S.waves && !S.e.some((e) => KIND[e.k].loot && !e.dead)) finale();   // the last wagon is down or gone: there is nothing left to stay for
    else if (!queue.length && !S.done && S.wave < S.waves && (S.wt > 25 || alive <= 4)) nextWave();
    else if (!queue.length && !S.done && !last && !alive && !S.rise) S.done = 1;
    if (S.done && !alive && !S.toss.length && ((S.calm = (S.calm || 0) + dt) > 3 || !last && S.calm > 0.9 || !later.length)) { S.over = 'won'; ev('won'); return; }
    for (const b of S.bridges) if (b.down && (b.down -= dt) <= 0) { b.down = 0; b.hp = 3; ev('bridge', { x: b.x, y: RIVER.y }); }
    for (const g of S.grass) if (!g.dry && (g.t -= dt) <= 0) g.dry = 1;
    if (rush) for (const p of S.props) if ((p.y -= 26 * dt) < 8) p.gone = 1;
    S.props = S.props.filter((p) => !p.gone); zones(dt); flying(dt);
    const A = S.e.filter((e) => !e.dead), flags = A.filter((e) => KIND[e.k].aura && up(e) && !(e.ice > 0)); if (S.boss?.dead) S.boss = A.find((e) => KIND[e.k].boss || KIND[e.k].lead) || null;
    for (const e of S.e) walk(e, dt, flags); if (S.over) return;
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) apart(A[i], A[j]);
    for (const e of A) e.x = clamp(e.x, LX + e.r, RX - e.r);
    for (const h of guard) if (!(h !== S.hero && S.t < S.mute) && (h.cd -= dt) <= 0) { const c = SELF[h.k](h); if (c > 0.3 || c < 0.12 || h === S.hero && S.eye) { h.atk = 1; ev('shot', { k: h.k, x: h.x, g: h === S.hero ? deck.gun : null }); } h.cd = c; }
    const quiet = S.t < S.mute; if (!quiet) for (const h of S.sides) if (h) { cast(h, dt); if (h.k === 'coil' && has('gold.volt') && (h.sky = (h.sky || 0) - dt) <= 0) { h.sky = 0.35; const b = thick(90); if (b) bolt(b.x, b.y, 130, 30 * mine('coil')); } if (h.k === 'pylon' && has('gold.ray') && (h.sky = (h.sky || 0) - dt) <= 0) { h.sky = 1.2; h.back = !h.back; const m = (round && (h.turns = (h.turns || 0) + 1) % 4 > 1 ? -1 : 1) * (Math.PI / 2 + (h.x < MID ? -0.3 : 0.3)); S.zones.push({ k: 'sweep', x: h.x, y: OY, a: m + (h.back ? 0.65 : -0.65), to: h.back ? -1.08 : 1.08, w: 15, t: 1.2, d: Q.sun * might() * Q.side, hit: new Set() }); } }
    if (!quiet) for (const d of S.drones) drone(d, dt); const born = S.shots; for (const s of born) fly(s, A, dt);
    for (const s of S.shots) if (s.t <= 0 && s.to) { s.to.due -= s.d; s.to = null; } S.shots = S.shots.filter((s) => s.t > 0); S.e = S.e.filter((e) => !(e.dead > 0.5));
  };
  function walk(e, dt, flags) {
    if (e.sumT > 0 && (e.sumT -= dt) <= 0 || e.dead && e.sum) { if (e.sum > (e.sumAct ? 60 : 150) * might()) ev('num', { x: e.x, y: e.y, n: Math.round(e.sum), act: e.sumAct }); e.sum = 0; e.sumAct = 0; e.sumT = 0; }
    if (e.dead) { e.dead += dt; return; } if (e.come > 0) { if ((e.come -= dt) <= 0) { e.come = 0; ev('came', { k: e.k, how: e.how, x: e.x, y: e.y }); } return; }
    const K = KIND[e.k]; e.hit = Math.max(0, e.hit - dt * 6); e.age += dt; for (const s of ['slow', 'oil', 'wet']) if (e[s] > 0) e[s] -= dt; e.chill = Math.max(0, e.chill - dt * 0.35); e.mv = 0;
    if (e.burn > 0) e.burn -= dt;
    if (e.kx || e.ky) { e.x += e.kx * dt; e.y = clamp(e.y + e.ky * dt, BT + 12, TP + 60); const q = Math.exp(-6 * dt); e.kx *= q; e.ky *= q; if (Math.abs(e.kx) + Math.abs(e.ky) < 1) e.kx = e.ky = 0; if (e.y > RIVER.y + RIVER.h) e.file = clamp(e.x, LX + e.r, RX - e.r); }
    if (e.fly > 0) { if ((e.fly -= dt) <= 0) { e.fly = 0; e.lie = 0.5; e.stun = Math.max(e.stun, 0.5); ev('land', { x: e.x, y: e.y }); } return; } if (e.lie > 0) e.lie -= dt;
    if (inRiver(e)) { if (lava) { heat(e, 9 * tough(), 1.5, 'field'); hurt(e, 14 * tough() * dt, 'field', { soft: 1, burn: 1 }); if (e.dead) return; } else if (icy) cool(e, dt * 1.5, 'field'); else if (tar) { if (!e.tarred) { e.tarred = 1; oily(e); } } else { e.wet = 3.5; e.burn = 0; e.oil = 0; } }
    if (mod('flood') && (!river || icy) && !e.soaked) { e.soaked = 1; e.wet = 6; }   // no river to wade through: they come wet as they are
    if (e.tow) { const w = e.tow, q = Math.min(1, (w.t += dt) / 0.32); e.x = w.x0 + (w.x - w.x0) * q * q; e.y = w.y0 + (w.y - w.y0) * q * q; e.file = e.x; if (q >= 1) e.tow = null; return; }
    if (e.ice > 0) { e.ice -= dt; return; } if (e.stun > 0) { e.stun -= dt; return; }
    const go = K.boss ? king(e, dt) : 1; e.fast = !K.lead && flags.some((b) => b !== e && hyp(b.x - e.x, b.y - e.y) < KIND[b.k].aura);
    let v = K.v * go * (e.slow > 0 ? 0.58 : 1) * (e.held > S.t ? 0.15 : 1) * (e.held2 > S.t ? 0.4 : 1) * (e.mired > S.t && !K.boss ? (steady(e) ? 0.6 : Q.thick) : 1) * (e.fast ? 1.45 : 1) * (inRiver(e) && !icy ? 0.45 : 1) * (raid ? 1 : round ? 0.92 : e.y > 450 && !K.rock ? 2.1 : rush && !K.rock ? 1.3 : 1.08);
    if (Q.spit[e.k] && !raid && !S.done) { const [d, every, from] = Q.spit[e.k]; if (dist(e) < from && !(e.dome > 0)) { if (e.load === undefined) e.load = every * (0.35 + R() * 0.5); if ((e.load -= dt) <= 0) { e.load = every * (0.9 + R() * 0.2); ev('spit', { x: e.x, y: e.y, k: e.k, t: 0.8 }); at(0.8, () => spat(d, e)); } if (e.k === 'saucer' && e.age < 30 && dist(e) < 250 + e.id % 4 * 18) v = 0; } else if (e.load < 1) e.load = 1; }
    if (K.still) return; if (e.k === 'ace') { ace(e, dt); return; } if (K.lead) v *= leader(e, dt);
    if (raid) {   // by and away; those who walk along keep the pace of the wagons
      if (!K.loot) v *= 34 / K.v; e.x += e.way * v * dt; e.y = clamp(e.y + clamp(e.lane - e.y, -34 * dt, 34 * dt), 50, 440); e.mv = v / K.v; e.ph += dt * 7 * Math.min(2.2, e.mv + 0.1) * Math.sqrt(K.v / 33);
      if ((e.x - MID) * e.way > MID + K.r + 6) { e.dead = 0.001; if (!S.done) S.xp += K.xp * 0.6; if (K.loot) { S.lost += left(e); ev('fled', { x: MID + e.way * (MID - 30), y: e.y, n: left(e) }); } } return;
    }
    if (e.dig > 0) { const [ux, uy] = to(e); e.x += ux * 62 * dt; e.y += uy * 62 * dt; e.ph += dt * 8; e.mv = 1; if (dist(e) < (round ? 125 : 128)) { e.dig = 0; e.stun = 0.5; ev('emerge', { x: e.x, y: e.y }); } return; }
    if (e.k === 'hive') { e.act -= dt; if (e.act <= 3.6 && (round ? dist(e) < 300 : e.y < 470)) { e.act = 7.4; ev('spawned', { x: e.x, y: e.y }); for (let i = 0; i < 3; i++) spawn('goblin', e.x + (i - 1) * 32, e.y - 16, { called: 1, how: 'ship', come: 0.5, hp: 30 * tough(), max: 30 * tough() }); } if ((round ? dist(e) < 230 : e.y < 450) && e.age < 26) v *= 0.05; }
    if (K.rock) { e.x += (e.vx || 0) * dt; if (e.x < e.r + 2 || e.x > W - e.r - 2) e.vx = -e.vx; }
    else if (river && !icy && !K.air && !K.lead && !(e.held > S.t)) { // to the nearest bridge that stands, then back to one's own file
      let tx = e.file; if (e.y > RIVER.y + RIVER.h - 4) { let g = 1e9; for (const b of S.bridges) if (!b.down) { const d = Math.abs(b.x - e.x); if (d < g) { g = d; tx = e.y < 470 ? clamp(e.x, b.x - S.w + 12, b.x + S.w - 12) : e.file; } } }
      else if (e.y > RIVER.y - RIVER.h) tx = e.x; e.x += clamp(tx - e.x, -46 * dt, 46 * dt) * (e.slow > 0 ? 0.6 : 1);
    } else if (K.lead) {} else if (K.air) e.x += Math.sin(S.t * 1.7 + e.ph) * 22 * dt;
    if (dist(e) > (round ? (S.guard > 0 ? DOME + (K.big ? 16 : 6) : K.big ? 48 : 34) : K.boss ? 50 : K.big ? 28 : 14)) { const [ux, uy] = to(e); e.x += ux * v * dt; e.y += uy * v * dt; e.mv = v / K.v; e.ph += dt * 7 * Math.min(2.2, e.mv + 0.1) * Math.sqrt(K.v / 33); e.atk = 0; return; }
    if (K.bomb) { if (K.rock) ev('crash', { x: e.x, y: e.y, k: e.k }); wound(K.bomb, e.k); e.dead = 0.001; ev('bomb', { x: e.x, y: e.y }); return; }
    // whoever gets through does his harm and is done with: a hole in the line costs hull, it does not end the flight at once
    e.atk += dt; wound(K.dps * dt * Q.bite, e.k); if (!K.big && e.atk > 2.6) { e.dead = 0.001; ev('leak', { x: e.x, y: e.y, k: e.k }); }
  }
  // nobody stands on anybody: a loose crowd, not a heap
  function apart(a, b) {
    if (raid && a.way !== b.way) return;   // two columns pass through each other
    if (a.dig > 0 || b.dig > 0 || a.come > 0 || b.come > 0 || a.fly > 0 || b.fly > 0 || a.tow || b.tow || !!KIND[a.k].air !== !!KIND[b.k].air || KIND[a.k].still || KIND[b.k].still || !!KIND[a.k].rock !== !!KIND[b.k].rock) return; const m = (a.r + b.r) * (a.held > S.t && b.held > S.t ? 0.55 : 1.02), dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > m || Math.abs(dy) > m) return;
    const d = hyp(dx, dy) || 0.1; if (d >= m) return; const q = (m - d) / d * 0.3, wa = b.r / (a.r + b.r), wb = 1 - wa; a.x -= dx * q * wa * 1.6; a.y -= dy * q * wa; b.x += dx * q * wb * 1.6; b.y += dy * q * wb;
  }
  function fly(s, A, dt) {
    if (s.home && s.to && !s.to.dead && up(s.to)) { const v = hyp(s.vx, s.vy); s.a += clamp(bend(s.a, Math.atan2(s.to.y - s.y, s.to.x - s.x)), -3 * dt, 3 * dt); s.vx = Math.cos(s.a) * v; s.vy = Math.sin(s.a) * v; }
    s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; if (s.x < LX - 10 || s.x > RX + 10 || s.y > TP + 20 || s.y < (round ? BT - 20 : 0)) { s.t = 0; return; }
    const L = hyp(s.vx, s.vy) * dt, ux = Math.cos(s.a), uy = Math.sin(s.a), touch = (e, r) => { const dx = e.x - s.x, dy = e.y - s.y, q = dx * ux + dy * uy; return q <= r && q >= -L - r && Math.abs(-dx * uy + dy * ux) <= r + 3; };
    for (const e of A) { if (e.dead || !up(e) || s.hit.has(e) || !touch(e, e.r)) continue; s.hit.add(e); land(s, e); if (s.pierce-- > 0 && !(e.k === 'shield' && !s.ap)) continue; s.t = 0; return; }
  }
  function land(s, e) {
    const o = { act: s.act, tally: s.tally, re: s.re, part: 0.75, hit: 1, dx: Math.cos(s.a), dy: Math.sin(s.a) }; if (s.to === e) { e.due -= s.d; s.to = null; }
    if (s.splash) { feed(e, 'ice', 0.12); ev('chill', { x: e.x, y: e.y, r: s.splash }); around(e.x, e.y, s.splash, (p) => { hurt(p, s.d * (p === e ? 1 : 0.6) * (p.k === 'shield' && p === e ? 0.5 : 1), s.src, o); cool(p, s.cold * (p === e ? 1.4 : 1)); }); return; }
    const stop = e.k === 'shield' && !s.ap && !(e.ice > 0 || e.stun > 0), cold = e.ice > 0; ev(stop ? 'clang' : 'hit', { x: e.x, y: e.y, k: e.k, act: s.act, dx: o.dx, dy: o.dy });
    if (s.fade) s.d = s.d0 * clamp(1.3 - dist(e) / 290, 0.35, 1); if (s.src === 'turret' && lv('turret.toss')) e.tur = S.t + 1.5;
    let q = 1; if (s.over) { e.warm = e.warmT > S.t ? (e.warm || 0) + 1 : 1; e.warmT = S.t + 6; q = 1 + (e.warm - 1) * [0, 0.35, 0.5, 0.7][s.over]; }   // the same one again and again: hotter each time, and the fourth tears him open
    hurt(e, s.d * q * (stop ? 0.22 : 1) * (s.cold && cold ? 1.6 : 1), s.src, { ...o, hard: s.act || s.src === 'base' && cold });
    if (!stop) push(e, s.push || (s.src === 'base' ? 6 : 2.5), o.dx, o.dy);
    if (s.daze && !stop) stun(e, s.daze); if (s.wide) { ev('burst', { x: e.x, y: e.y, r: s.wide, big: s.huge > 0 }); around(e.x, e.y, s.wide, (p) => { if (p !== e) { hurt(p, s.d * 0.4, s.src, { ...o, hit: 1 }); if (s.huge) push(p, 16, p.x - e.x, p.y - e.y + 8); } }); }
    if (s.over && e.warm > 3) { e.warm = 0; blast(e.x, e.y, [0, 70, 82, 96][s.over], s.d * [0, 1.2, 1.7, 2.4][s.over], s.src, { push: 26, big: s.over > 2 }); }
    for (let i = 0; i < (s.cut || 0); i++) { const a = s.a + (i - (s.cut - 1) / 2) * TAU / s.cut; S.shots.push({ k: 'plasma', x: e.x, y: e.y, a, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360, d: s.d * 0.4, src: s.src, t: 0.4, hit: new Set([e]), pierce: 0, ap: true, cold: 1, bit: 1 }); }
    if (s.boom) blast(e.x, e.y, [0, 38, 46, 60][s.boom], s.d * [0, 1.1, 1.4, 2][s.boom], s.src, { push: 14, small: 1 });
    if (s.bounce > 0) { let b = null, bq = 120; each((p) => { const q = hyp(p.x - e.x, p.y - e.y); if (p !== e && up(p) && !s.hit.has(p) && q < bq) { bq = q; b = p; } }); if (b) { const a = Math.atan2(b.y - e.y, b.x - e.x); S.shots.push({ ...s, x: e.x, y: e.y, a, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, d: s.d * s.keep, t: 0.4, hit: new Set([e]), bounce: s.bounce - 1, fade: 0, boom: 0, pierce: 0, to: null, hop: 1 }); } }
  }
  // the ship is not lost at one stroke: with a third of the hull gone, and again with two, all that is loaded goes off and throws them back
  function breach() {
    S.safe = S.t + 1.5; S.breaches++; ev('breach', { n: S.breaches });
    each((e) => { if (dist(e) > 215 || !up(e)) return; if (weight(e) > 5) { const [ux, uy] = to(e); e.tow = { x0: e.x, y0: e.y, x: e.x - ux * 110, y: e.y - uy * 110, t: 0 }; } else { hurt(e, e.max * Q.burst, 'field', { react: 1, boom: 1 }); push(e, 200, -to(e)[0], -to(e)[1]); } stun(e, 1.4); });
  }
  // a shot from afar has come: the first of them a mirror sends back to where they came from
  function spat(d, e) {
    if (S.mirror > 0 && !S.over && !S.done && !(S.t < S.safe)) { S.mirror--; ev('back', { x: e.x, y: e.y, k: e.k }); at(0.35, () => { if (!S.done) blast(e.x, e.y, 60, Q.mirrorD * might(), 'field', { push: 20, react: 1 }); }); return; } wound(d, e.k);
  }
  function wound(d, k) { if (S.over || S.done || S.t < S.safe) return; d *= [1, 0.75, 0.6, 0.45][lv('wall.armor')]; if (lv('wall.armor') > 2 && !(S.t < S.shock)) { S.shock = S.t + 3; ev('shock'); each((e) => { if (dist(e) < (S.guard > 0 ? DOME + 50 : 90) && up(e)) { hurt(e, 40 * might(), 'field', { react: 1, boom: 1 }); push(e, 70, -to(e)[0], -to(e)[1]); stun(e, 0.8); } }); } d *= 1 + 0.1 * (grade - 1);
    if (S.guard > 0) { S.guard -= d; S.guardAt = S.t; ev('ward'); if (S.guard <= 0) { S.guard = 0; ev('wardoff'); each((e) => { if (dist(e) < DOME + 70 && up(e)) { push(e, 90, -to(e)[0], -to(e)[1]); stun(e, 1); } }); } return; }
    if (!habit) d *= Math.max(Q.least, 1 - S.harm / Q.brace[lead ? 1 : 0]); S.harm += d; S.plate += d; if (mod('plate') && S.plate >= Q.plate && S.wall > d) { S.plate = 0; ev('plating'); each((e) => { if (dist(e) < 300 && up(e)) { hurt(e, Q.plateD * might(), 'field', { react: 1, boom: 1 }); push(e, 90, -to(e)[0], -to(e)[1]); stun(e, 0.6); } }); }
    S.wall -= d; S.stat.lost[k] = (S.stat.lost[k] || 0) + d; ev('hurt', { d }); if (S.wall > 0 && S.wall <= Q.breach[S.breaches]) breach(); if (S.wall <= 0) { S.wall = 0; S.over = 'lost'; S.toss = []; ev('lost'); } }
  return S;
}

// ---- players for the checks. Pluses: anywhere, or with a plan. Taps: none, anywhere at once, into the thickest, or when the elements are there
const fork = (S, n, q) => (q.fork ? q.fork[(S.seed * 7 + n.length + S.kills) % q.fork.length] : null);
const anyPlus = (S) => { for (let i = 0; S.points > 0; i++) { const l = growing(S.ship); if (!l.length) break; const n = l[Math.floor(S.t * 31 + S.kills + S.seed + i * 7) % l.length]; S.plus(n, fork(S, n, next(S.ship, n))); } S.close(); };
// the arm first, then who answers it; a summit as soon as it opens
const WORTH = { arm: 8, side0: 6, side1: 5, gun: 5.5, arm2: 4.5, hull: 3, hold: 3 };
export const bestPlus = (ship) => { let b = null, bv = 0; for (const n of growing(ship)) { const q = next(ship, n), v = q.gold ? 20 : WORTH[n] + ship[n].lv * 0.4 + (q.fork ? 1.5 : 0); if (v > bv) { bv = v; b = n; } } return b; };
const planPlus = (S) => { while (S.points > 0) { const n = bestPlus(S.ship); if (!n) break; S.plus(n, fork(S, n, next(S.ship, n))); } S.close(); };
const spot = (S) => { let b = null, bv = 0; for (const e of S.e) { if (e.dead || e.dig > 0 || e.come > 0 || S.far(e) > 470) continue; let v = 0; for (const p of S.e) if (!p.dead && Math.hypot(p.x - e.x, p.y - e.y) < 82) v += p.k === 'nest' ? 7 : KIND[p.k].big ? 4 : p.k === 'goblin' ? 1 : 1.8; v *= 1.3 - 0.6 * S.far(e) / LEN; if (v > bv) { bv = v; b = e; } } return b && { x: b.x, y: b.y - 8, v: bv, far: S.far(b) }; };
const foil = (S) => { const e = S.kind === 'duel' && S.boss; return e && !e.dead && !(e.come > 0) && e.aim > 0 && e.aim < 1.3 ? e : null; };
const keg = (S) => { for (const p of S.props) { let n = 0; for (const e of S.e) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 80) n++; if (n >= 4 && S.tap(p.x, p.y)) return true; } return false; };
const player = (card, tap) => (S) => { if (S.pause === 'ship') card(S); else if (!S.over) tap(S); };
const wild = (S) => { if (S.charge >= 1) S.tap(40 + (S.t * 97) % 310, 60 + (S.t * 53) % 330); }, thickest = (S) => { if (S.charge >= 1) { const p = spot(S); if (p) S.tap(p.x, p.y); } };
// a player with sense for the arms: looks at what a tap would do in every place worth it
const reckon = (S, x, y) => {
  const m = S.might(), l = S.struck(S.arm, x, y), k = S.mix === 'pure' ? TUNE.sole : S.mix ? TUNE.mixed : TUNE.pure, worth = (e, d) => Math.min(e.hp, d) * (e.hp <= d ? 1.35 : 1) * (1.4 - 0.9 * S.far(e) / LEN), n = l.length, got = new Map(), add = (e, d) => got.set(e, (got.get(e) || 0) + d);
  const part = S.dose(S.arm, l, x, y), base = TUNE.arm[S.arm] * k * m; for (const e of l) add(e, base * part(e) * (S.arm === 'grav' ? Math.min(2.4, 1 + 0.12 * n) : S.arm === 'wave' ? 1.3 : 1)); if (!n) return 0;
  if (S.arm === 'rail' && l[0].hp < base) { const e = l[0], a = Math.atan2(e.y - S.oy, e.x - 195), q = S.e.filter((p) => p !== e && !p.dead && !(p.come > 0) && !(p.dig > 0) && Math.hypot(p.x - e.x, p.y - e.y) < 240 && Math.abs(Math.atan2(p.y - e.y, p.x - e.x) - a) < 0.55).slice(0, 9); for (const p of q) add(p, (base - e.hp) / Math.max(3, q.length)); }
  const heap = S.arm === 'grav', d = (TUNE.mix[S.mix] || 0) * m;
  if (S.mix === 'gun') for (const e of l) add(e, d * (heap ? 2 : 1.3)); else if (S.mix === 'grav') { const q = l.filter((e) => e.hp > got.get(e)); for (const e of q) add(e, d * (1 + 0.12 * q.length)); }
  else if (S.mix === 'rocket') { const q = Math.min(6, n); for (const e of heap ? l : S.e) if (heap || !e.dead && Math.hypot(e.x - x, e.y - y) < 44 + q * 9) add(e, d * (1 + q * 0.28)); }
  else if (S.mix === 'laser' && (heap || l.some((e) => Math.hypot(e.x - x, e.y - y) < e.r + 16))) for (const e of heap ? l : S.struck('laser', x, y)) add(e, d);
  else if (S.mix === 'swarm') { for (const e of l) if (e.hp > got.get(e)) add(e, d); } else if (S.mix === 'wave') { for (const e of l) if (e.hp > got.get(e)) add(e, d * 0.8); }
  else if (S.mix === 'rail') { const e = l.reduce((a, p) => (p.hp > got.get(p) && (!a || p.hp - got.get(p) > a.hp - got.get(a)) ? p : a), null); if (e) add(e, d); } else if (S.mix === 'saw' && (heap || l.some((e) => Math.hypot(e.x - x, e.y - y) < e.r + 16))) { let c = 4; for (const e of S.e) if (c && !e.dead && !got.has(e) && Math.hypot(e.x - x, e.y - y) < 150) { add(e, d); c--; } }
  const by = (h) => S.sides.some((q) => q?.k === h);
  if (by('frost') && !heap) for (const e of l) if (e.ice > 0 || e.chill > 1) add(e, TUNE.chip * 0.5 * m); if (by('oil') && heap) for (const e of l) if (e.oil > 0) add(e, TUNE.arm.grav * 2 * m);
  if (by('oil') && S.arm === 'rocket') for (const z of S.zones) if (z.k === 'oil' && Math.hypot(z.x - x, z.y - y) < 86 + z.r) for (const e of S.e) if (Math.hypot(z.x - e.x, z.y - e.y) < 58) add(e, TUNE.soak * 0.7 * m);
  if (by('oil') && ['laser', 'swarm', 'gun', 'saw', 'rail'].includes(S.arm)) for (const e of l) if (e.oil > 0) add(e, TUNE.soak * 0.5 * m);
  let v = 0; for (const [e, q] of got) if (!e.dead) v += worth(e, q * (e.mired > S.t && !heap ? TUNE.stuck : 1)); if (heap) for (const e of l) if (!KIND[e.k].big && S.far(e) < 180) v += Math.min(e.hp, 60 * m); return v / m;
};
export const bestTap = (S) => { const l = S.e.filter((e) => !e.dead && !(e.dig > 0) && !(e.come > 0) && S.far(e) < 480), c = l.map((e) => [e.x, e.y]); for (let i = 0; i < l.length; i++) { const p = l[(i * 7 + 3) % l.length]; c.push([(l[i].x + p.x) / 2, (l[i].y + p.y) / 2]); } let b = null, bv = 0; for (const [x, y] of c) { const v = reckon(S, x, y); if (v > bv) { bv = v; b = [x, y]; } } return b && { x: b[0], y: b[1], v: bv }; };
const sense = (S) => { if (keg(S) || S.charge < 1) return; const f = foil(S); if (f) { S.tap(f.x, f.y); return; } if (S.kind === 'duel' && S.boss && !S.boss.dead && !(S.boss.soft > 0) && (S.held = (S.held || 0) + 1) % 24) return; const p = bestTap(S); S.waits = (S.waits || 0) + 1; if (p && (p.v > 700 || S.waits > 8)) { S.waits = 0; S.tap(p.x, p.y); } };
export const PLAYERS = { idle: player(anyPlus, () => {}), plan: player(planPlus, () => {}), wild: player(anyPlus, wild), thick: player(anyPlus, thickest), mess: player(anyPlus, sense), good: player(planPlus, sense) };
