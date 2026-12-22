// The battle, rules only (no pictures): x 0..390 across, y 0..600 up from the wall. The Gunner stands in the middle and
// shoots by himself, so do his drones and those at his sides, who also strike hard when a crowd is worth it. The player
// builds all of them out of cards (cards.js) and has one thing for the finger: the big blow, a rocket and a volley in
// turn, that falls where the field is tapped. A tap on a barrel sets it off and costs nothing.
// What makes a battle is how the elements meet on the same enemy (REACT), what the field offers (river, bridges,
// barrels, dry grass) and the enemies that ask for an answer of their own: a shield, a mole, a hive, a banner, a troll.
import { makeDeck, isHero } from './cards.js';
export const W = 390, LEN = 600, DT = 1 / 30, MID = 195, SIDE_X = [48, 342], NEST = [122, 268, 92, 298], RIVER = { y: 320, h: 22 }, FAR = 345, WAVES = 12, GRADES = 5;
export const KIND = {
  goblin: { hp: 46, v: 31, r: 14, dps: 2.6, xp: 1.4 },
  runner: { hp: 80, v: 56, r: 15, dps: 3.6, xp: 2 },
  saucer: { hp: 70, v: 40, r: 15, dps: 3.6, xp: 2, air: 1 },
  bomber: { hp: 90, v: 36, r: 15, dps: 0, xp: 2.4, bomb: 13 },
  shield: { hp: 170, v: 27, r: 17, dps: 5, xp: 3.6 },
  mole: { hp: 220, v: 34, r: 18, dps: 7, xp: 4.5 },
  banner: { hp: 250, v: 29, r: 16, dps: 3, xp: 5.5 },
  hive: { hp: 620, v: 24, r: 27, dps: 6, xp: 10, big: 1, air: 1 },
  troll: { hp: 1150, v: 19, r: 29, dps: 11, xp: 12, big: 1, plates: 2 },
  boss: { hp: 9500, v: 12, r: 46, dps: 26, xp: 0, big: 1, boss: 1, plates: 3 },
};
// how each kind arrives, and how long the first of a squad takes: out of a gate, in a flash, down a ship's beam, from the
// sky, from under the ground, and the king simply falls. Till he has arrived nobody can hit him and he hits nobody
export const COME = { goblin: ['gate', 0.8], troll: ['gate', 1], runner: ['beam', 0.7], banner: ['beam', 0.8], shield: ['ship', 1.5], bomber: ['ship', 1.5], saucer: ['sky', 1.2], hive: ['sky', 1.8], mole: ['dig', 0.7], boss: ['fall', 1.6] };
export const BLOWS = ['rocket', 'volley'];
export const REACT = ['blast', 'steam', 'shatter', 'short'];
export const TUNE = { hp: 1.25, up: 0.75, up2: 0.04, step: 0.24, boss: 1, gun: 15, grow: 0.09, might: 0.27, side: 1, charge: 7.5, cast: 13, need: 9, needUp: 5, breath: 12, mend: 2 };
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
// the ground differs from battle to battle: where the bridges stand and where the grass is dry
const GROUND = [
  { bridges: [95, 295], w: 48, grass: [[196, 235, 50], [60, 165, 42], [330, 440, 44]] },
  { bridges: [195], w: 80, grass: [[96, 215, 48], [296, 200, 50], [195, 445, 46]] },
  { bridges: [72, 262], w: 50, grass: [[268, 175, 52], [92, 430, 44], [330, 420, 40]] },
  { bridges: [132, 318], w: 50, grass: [[122, 185, 52], [306, 430, 46], [60, 440, 40]] },
];
// squads by wave: seconds after its beginning, whom, how many, where. The four tasks come one by one, in an order of the battle's own
const TASK = {
  shield: ['0 shield 3 c; 2 goblin 7 c; 8 shield 3 l; 9.5 goblin 7 l; 15 goblin 7 r', 'shield 3 '],
  mole: ['0 mole 2 c; 2 goblin 7 l; 7 mole 2 r; 9 goblin 7 r; 14 mole 2 l; 15 goblin 7 c', 'mole 3 '],
  hive: ['0 goblin 7 c; 2 hive 1 c; 6 saucer 5 l; 11 goblin 7 r; 16 saucer 5 r', 'hive 1 '],
  banner: ['0 goblin 7 c; 1.5 banner 1 c; 4 goblin 7 c; 9 goblin 7 l; 10.5 banner 1 l; 12 runner 5 l', 'banner 1 '],
};
export function script(R, grade) {
  const mix = (l) => l.map((v) => [R(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]), [a, b, c, d] = mix(Object.keys(TASK)), two = (p, q, at) => `${at} ${TASK[p][1]}l; ${at + 0.4} ${TASK[q][1]}r`;
  const l = [
    ['horde', '0 goblin 4 c; 3 goblin 4 l; 6 goblin 6 r; 11 goblin 7 c'],
    [a, TASK[a][0]],
    ['runner', '0 runner 3 l; 1 runner 3 r; 5 goblin 7 c; 10 runner 5 c; 14 bomber 3 c; 16 goblin 7 l'],
    [b, TASK[b][0]],
    ['troll', '0 troll 1 c; 3 goblin 7 l; 6 goblin 7 r; 12 bomber 3 l; 13 goblin 10 c'],
    [c, TASK[c][0] + `; 18 ${TASK[a][1]}c`],
    ['bomber', '0 bomber 3 l; 2 goblin 10 c; 6 bomber 3 r; 8 goblin 10 l; 13 saucer 6 c; 16 runner 5 r'],
    [d, TASK[d][0] + `; 18 ${TASK[b][1]}c`],
    ['mix', `${two(a, d, 0)}; 2 goblin 10 c; ${two(b, c, 9)}; 11 troll 1 c; 13 goblin 10 c; 18 bomber 3 c`],
    ['swarm', `0 saucer 5 l; 1 saucer 5 r; 4 goblin 10 c; 9 runner 5 l; 10 runner 5 r; ${two(d, a, 13)}; 17 goblin 10 c`],
    ['mix', `${two(c, b, 0)}; 1 troll 1 l; 3 troll 1 r; 6 goblin 10 c; 12 bomber 3 c; ${two(a, b, 16)}; 19 goblin 10 c`],
    ['boss', `0 boss 1 c; 5 goblin 7 l; 9 goblin 7 r; 15 ${TASK[a][1]}l; 16 goblin 7 c; 23 ${TASK[c][1]}r; 24 goblin 10 r; 31 bomber 3 c; 38 ${TASK[b][1]}l; 39 goblin 10 c; 47 ${TASK[d][1]}r; 48 runner 5 l`],
  ];
  return l.map(([name, s], i) => ({ name, list: s.split('; ').map((g) => { const [at, k, n, w] = g.split(' '); return { at: +at, k, n: k === 'boss' && grade >= 5 ? 2 : grade >= 2 && i > 3 && TASK[k] && k !== 'hive' ? +n + 1 : +n, w }; }) }));
}

export function makeBattle({ seed = 1, grade = 1 } = {}) {
  const R = rng(seed * 7919 + 3), Q = TUNE, map = GROUND[Math.floor(R() * GROUND.length)], deck = makeDeck(R), has = deck.has;
  const S = { seed, grade, deck, t: 0, wave: 0, wt: 0, rank: 1, xp: 0, need: Q.need, since: 0, rise: 0, e: [], shots: [], zones: [], ev: [], wall: 100, over: null, pause: null, offer: [], rolls: 2, boss: null, done: 0, kills: 0, taken: [],
    hero: { k: 'gun', x: MID, cd: 0.4, atk: 0, n: 0, a: Math.PI / 2 }, sides: [null, null], drones: [], way: null, charge: 0.45, next: 'rocket', ripe: null, ripeT: 0, props: [],
    w: map.w, bridges: map.bridges.map((x) => ({ x, hp: 3, down: 0 })), grass: map.grass.map(([x, y, r]) => ({ x, y, r, dry: 1, t: 0 })),
    stat: { by: {}, lost: {}, react: { blast: 0, steam: 0, shatter: 0, short: 0 }, blows: 0, best: 0, all: 0 } };
  const waves = script(R, grade), seen = {};
  let id = 1, later = [], queue = [];
  const ev = (type, o = {}) => S.ev.push({ type, ...o }), at = (t, f) => later.push({ at: S.t + t, f });
  // how strong the horde is, how strong a reaction or a blow is, how strong one of ours is
  const tough = () => Q.hp * (0.62 + 0.38 * Math.min(1, S.t / 40)) * (1 + Q.up * (S.wave - 1) + Q.up2 * (S.wave - 1) ** 2) * (1 + Q.step * (grade - 1));
  const might = () => 1 + Q.might * Math.max(0, S.wave - 1), pw = () => 1 + Q.grow * (S.rank - 1) + 0.07 * (S.wave - 1);
  const side = (k) => S.sides.find((h) => h?.k === k), mine = (k) => pw() * Q.side * (has(`${k}.gold`) ? 1.25 : 1);
  const each = (f) => { for (const e of S.e) if (!e.dead) f(e); };
  const around = (x, y, r, f) => each((e) => { const d = hyp(e.x - x, e.y - y); if (d < r + e.r * 0.6) f(e, d); });
  const up = (e) => !(e.dig > 0) && !(e.come > 0), weight = (e) => (KIND[e.k].boss ? 6 : KIND[e.k].big ? 4 : e.k === 'goblin' ? 1 : 1.8);
  const inRiver = (e) => !KIND[e.k].air && !KIND[e.k].big && up(e) && !(e.fly > 0) && Math.abs(e.y - RIVER.y) < RIVER.h && !S.bridges.some((b) => !b.down && Math.abs(b.x - e.x) < S.w + 3);
  S.inRiver = inRiver;

  // ---- the horde
  function spawn(k, x, y, o = {}) {
    const K = KIND[k], hp = K.hp * (K.boss ? Q.boss * (1 + 0.2 * (grade - 1)) * (grade >= 5 ? 0.62 : 1) : tough()) * (0.94 + R() * 0.12);
    const e = { id: id++, k, x: clamp(x, K.r, W - K.r), y, hp, max: hp, r: K.r, slow: 0, stun: 0, ice: 0, chill: 0, burn: 0, hot: 0, oil: 0, wet: 0, hit: 0, fly: 0, kx: 0, ky: 0, ph: R() * 6.28, atk: 0, mv: 1, dead: 0, act: 7, age: 0, due: 0, wait: 0, plates: K.plates || 0, dig: k === 'mole' ? 1 : 0, come: 0, how: COME[k][0], ...o }; e.come0 = e.come;
    e.file = e.x; S.e.push(e); if (K.boss) { S.boss ||= e; e.act = 6 + (S.boss === e ? 0 : 4); } if (!seen[k]) { seen[k] = 1; ev('seen', { k }); }
    return e;
  }
  // a squad arrives together and walks in loose ranks: one sees between them, and a hole in them stays a hole
  function group(g) {
    const cx = { l: 92, c: 195, r: 298 }[g.w] + (R() - 0.5) * 24, n = g.n, cols = g.k === 'goblin' ? 4 : g.k === 'runner' ? 2 : 3, gap = KIND[g.k].r * 2 + 15, [how, t] = COME[g.k], y0 = LEN - 96;
    if (g.k === 'boss') { for (const [x, y, d] of n > 1 ? [[110, LEN - 70, 0], [280, LEN - 50, 0.7]] : [[195, LEN - 70, 0]]) { spawn('boss', x, y, { come: t + d }); ev('arrive', { how, k: g.k, x, y, t: t + d, n: 1 }); } return; }
    const rows = Math.ceil(n / cols); ev('arrive', { how, k: g.k, x: cx, y: y0 + (rows - 1) * 17, t: t + (how === 'gate' ? n * 0.09 : 0.3), n });
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols), wide = Math.min(cols, n - row * cols), half = (wide - 1) * gap / 2 + KIND[g.k].r;
      spawn(g.k, clamp(cx, half, W - half) + (i % cols - (wide - 1) / 2) * gap + (R() - 0.5) * 9, y0 + row * 36 + (R() - 0.5) * 12, { come: t + (how === 'gate' ? i * 0.09 : R() * 0.3), gx: cx, gy: y0 + (rows - 1) * 17 + 14 });
    }
  }

  // ---- damage and the meeting of elements
  function hurt(e, d, src, o = {}) {
    if (e.dead || !up(e)) return;
    if (e.dome > 0) { if (o.act || o.react) crack(e); d *= 0.08; }
    if (e.soft > 0) d *= 1.6;
    if (e.ice > 0 && o.hit) { d *= 1.5; if (o.hard && ready(e, 0.5)) told('shatter', e); }
    if (e.held > S.t && has('void.heavy')) d *= 1.4;
    if (e.sour > 0) d *= 1.25;
    const real = Math.min(d, e.hp); e.hp -= d; if (!o.soft) e.hit = 1; S.stat.by[src] = (S.stat.by[src] || 0) + real; S.stat.all += real;
    e.sum = (e.sum || 0) + d; e.sumAct ||= o.act || o.react; if (!(e.sumT > 0)) e.sumT = 0.35;
    if (e.hp > 0) {   // a big one does not fly: pieces of his armour do
      if (e.plates > 0 && e.hp < e.max * e.plates / (KIND[e.k].plates + 1)) { e.plates--; if (!KIND[e.k].boss) e.stun = Math.max(e.stun, 0.55); ev('plate', { x: e.x, y: e.y, k: e.k, n: e.plates }); }
      return;
    }
    e.dead = 0.001; S.kills++; if (!S.done) S.xp += KIND[e.k].xp * (e.called ? 0.3 : 1); if (o.tally) S.stat.best = Math.max(S.stat.best, ++o.tally.n);
    const how = e.ice > 0 ? 'ice' : o.boom ? 'boom' : o.zap ? 'zap' : o.burn || e.burn > 0 && o.soft ? 'fire' : src === 'void' ? 'void' : 'shot';
    ev('dead', { x: e.x, y: e.y, k: e.k, v: e.id % 3, how, dx: o.dx ?? 0, dy: o.dy ?? 1 });
    const { x, y } = e;
    if (e.ice > 0) at(0.05, () => { told('shatter', e); const r = has('frost.shards') ? 86 : 56; ev('shards', { x, y, r }); around(x, y, r, (p) => { hurt(p, 26 * might(), 'frost', { react: 1, hit: 1 }); cool(p, 0.5); }); });
    if (o.zap && has('coil.surge')) at(0.08, () => { ev('pop', { x, y, r: 48 }); around(x, y, 48, (p) => hurt(p, 20 * might(), 'coil', { react: 1 })); });
    if (e.k === 'bomber') at(0.12, () => blast(x, y, 66, 62 * tough(), 'field', { push: 30, heat: 1 }));
    if (KIND[e.k].boss && !S.e.some((p) => KIND[p.k].boss && !p.dead)) { S.done = 1; queue = []; ev('bossdead', { x, y }); let i = 0; each((p) => { p.dig = p.come = 0; at(0.4 + i++ * 0.05, () => hurt(p, 1e7, 'field', { boom: 1 })); }); }
  }
  const crack = (e) => { if (S.t - (e.cracked ?? -9) < 0.45) return; e.cracked = S.t; e.dome--; ev('crack', { x: e.x, y: e.y, n: e.dome }); if (e.dome <= 0) { e.dome = 0; e.soft = 4.5; e.stagger = 3; ev('open', { x: e.x, y: e.y }); } };
  const ready = (e, t = 0.7) => { if (S.t < e.wait) return false; e.wait = S.t + t; return true; };
  const told = (name, e) => { S.stat.react[name]++; ev('react', { name, x: e.x, y: e.y }); };
  const steady = (e) => KIND[e.k].boss || S.e.some((b) => b.k === 'banner' && !b.dead && up(b) && !(b.ice > 0) && b !== e && hyp(b.x - e.x, b.y - e.y) < 105);   // under a banner nobody is slowed, held or frozen
  // n units back along (dx, dy); far enough, and he leaves the ground
  function push(e, n, dx = 0, dy = 1) {
    const K = KIND[e.k]; if (K.boss || !up(e) || e.dead) return; const q = (K.big ? 0.12 : 26 / (12 + e.r)) * (steady(e) ? 0.4 : 1) * n, l = hyp(dx, dy) || 1;
    e.kx += dx / l * q * 6; e.ky += dy / l * q * 6; if (q > 20 && !K.air && !(e.ice > 0)) { e.fly = 0.5; e.spin = dx < 0 ? -1 : 1; }
  }
  const stun = (e, t) => { if (!steady(e)) e.stun = Math.max(e.stun, KIND[e.k].big ? t * 0.5 : t); };
  const freeze = (e, t) => { if (e.dead || !up(e) || steady(e)) return; if (!(e.ice > 0)) ev('froze', { x: e.x, y: e.y }); e.ice = Math.max(e.ice, KIND[e.k].big ? t * 0.55 : t); e.chill = 0; e.burn = 0; };
  function heat(e, dps, t, src, o = {}) {
    if (e.dead || !up(e)) return; const m = might();
    if (e.ice > 0 || e.chill > 1.5) { if (ready(e)) { told('steam', e); const { x, y } = e; ev('steam', { x, y, r: 56 }); e.ice = 0; e.chill = 0; e.wet = 2; around(x, y, 56, (p) => { hurt(p, 30 * m, src, { react: 1, tally: o.tally }); stun(p, 0.6); }); } return; }
    if (e.oil > 0) { e.oil = 0; if (ready(e, 0.4)) { told('blast', e); const { x, y } = e; at(0.05 + R() * 0.12, () => blast(x, y, 52, 32 * m * (o.act ? 1.7 : 1), src, { react: 1, heat: 1, push: 16, tally: o.tally })); } }
    if (e.wet > 0) { e.wet = 0; return; }
    e.burn = Math.max(e.burn, t); if (dps >= e.hot) { e.hot = dps; e.burnSrc = src; e.tally = o.tally; }
  }
  function cool(e, n, src = 'frost') {
    if (e.dead || !up(e)) return;
    if (e.burn > 0) { e.burn = 0; if (ready(e)) { told('steam', e); ev('steam', { x: e.x, y: e.y, r: 46 }); around(e.x, e.y, 46, (p) => hurt(p, 24 * might(), src, { react: 1 })); } return; }
    e.chill += n * (e.wet > 0 ? 3 : 1); if (!steady(e)) e.slow = Math.max(e.slow, 1.8); if (e.chill >= 3) freeze(e, has('frost.deep') ? 3 : 2);
  }
  function zap(e, d, src, o = {}) {
    if (e.dead || !up(e)) return; const wet = e.wet > 0 || e.ice > 0, { x, y } = e;
    if (wet && !o.short && ready(e, 0.8)) {
      told('short', e); const l = []; around(x, y, 112, (p) => { if (p !== e && (p.wet > 0 || p.ice > 0 || p.chill > 0)) l.push(p); }); around(x, y, 80, (p) => { if (p !== e && !l.includes(p) && l.length < 5) l.push(p); });
      for (const p of l.slice(0, 9)) { ev('bolt', { pts: [[x, y], [p.x, p.y]], thin: 1 }); hurt(p, 26 * might(), src, { react: 1, zap: 1, tally: o.tally }); }
    }
    if (e.oil > 0) heat(e, 9 * might(), 2, src, o);
    hurt(e, d * (wet ? 1.4 : 1) * (e.k === 'shield' ? 1.4 : 1), src, { ...o, zap: 1 }); if (has('coil.daze')) stun(e, 0.4);
  }
  // an explosion: it throws those it does not kill and reaches the ground too, and whatever stands there.
  // The Gunner's own (o.blow) breaks the frozen to pieces instead of thawing them
  function blast(x, y, r, d, src, o = {}) {
    ev('blast', { x, y, r, big: o.big, act: o.act, src });
    for (const e of S.e) if (e.dig > 0 && !(e.come > 0) && !e.dead && hyp(e.x - x, e.y - y) < r + 8) { e.dig = 0; e.stun = 1.6; ev('unearth', { x: e.x, y: e.y }); }
    around(x, y, r, (e, q) => {
      const cold = e.ice > 0, dx = e.x - x, dy = e.y - y + 14, k = o.blow && cold ? 2.2 : 1;
      hurt(e, d * (1 - 0.35 * q / r) * k, src, { act: o.act, react: o.react, tally: o.tally, hit: 1, hard: o.blow || !o.heat, boom: 1, dx, dy });
      if (o.push) push(e, o.push * (1.2 - 0.6 * q / r), dx, dy); if (o.heat && !(o.blow && cold)) heat(e, 10 * might(), 2.6, src, o);
    });
    if (o.heat) kindle(x, y, r, o);
    for (const p of S.props) if (!p.gone && hyp(p.x - x, p.y - y) < r + 10) at(0.1, () => burst(p, o.tally));
    if (o.heavy) for (const b of S.bridges) if (!b.down && Math.abs(y - RIVER.y) < 46 && Math.abs(x - b.x) < S.w + r * 0.35) { b.hp -= o.heavy; if (b.hp <= 0) { b.down = 15; ev('bridge', { x: b.x, y: RIVER.y, down: 1 }); } }
  }
  // fire on the ground lights the spilt oil and the dry grass, and sets the barrels off
  function kindle(x, y, r, o = {}) {
    for (const g of S.grass) if (g.dry && hyp(g.x - x, g.y - y) < g.r + r * 0.6) { g.dry = 0; g.t = 20; S.zones.push({ k: 'blaze', x: g.x, y: g.y, r: g.r, t: 5.5, d: 13 * might(), src: 'field', tally: o.tally }); ev('blaze', { x: g.x, y: g.y, r: g.r }); }
    for (const z of S.zones) if (z.k === 'oil' && !z.lit && z.t > 0 && (z.band ? Math.abs(z.y - y) < z.h + r * 0.6 : hyp(z.x - x, z.y - y) < z.r + r * 0.6)) { z.lit = 1; z.t = Math.min(z.t, z.band ? 5 : 3); told('blast', { x: z.band ? x : z.x, y: z.y }); ev('blaze', { x: z.band ? x : z.x, y: z.y, r: z.band ? 90 : z.r }); }
  }
  function burst(p, tally) { if (p.gone) return; p.gone = 1; ev('keg', { x: p.x, y: p.y }); blast(p.x, p.y, 90, 105 * might(), 'field', { heat: 1, push: 52, heavy: 3, big: 1, tally }); }
  const drop = (x, y) => { S.props.push({ k: 'keg', x, y, born: S.t, id: id++ }); ev('supply', { x, y }); };

  // ---- choosing a target
  const aim = (x, f = () => 0) => { let b = null, bq = 1e9; each((e) => { if (e.y > FAR || !up(e) || e.due >= e.hp) return; const q = e.y + Math.abs(e.x - x) * 0.4 - (e.k === 'bomber' && e.y < 130 ? 160 : 0) + f(e); if (q < bq) { bq = q; b = e; } }); return b; };
  const crowd = (x, y, r, f = () => 1) => { let n = 0; around(x, y, r, (e) => { if (up(e)) n += weight(e) * f(e); }); return n; };
  const thick = (r, f = () => 1, far = FAR) => { let b = null, bq = 0; each((e) => { if (e.y > far || !up(e)) return; const n = crowd(e.x, e.y, r, f) * (1.3 - 0.6 * e.y / LEN); if (n > bq) { bq = n; b = e; } }); return b; };
  const pace = (e) => (e.stun > 0 || e.ice > 0 || e.fly > 0 || e.y < 16 ? 0 : (KIND[e.k]?.v || 0) * (e.mv || 0));
  function shoot(x, b, o) {
    const y = 40, ty = b.y - pace(b) * hyp(b.x - x, b.y - y) / o.v, a = Math.atan2(ty - y, b.x - x) + (o.turn || 0);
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
  const along = (x, a, w, f) => { const c = Math.cos(a), n = Math.sin(a); each((e) => { const dx = e.x - x, dy = e.y - 40; if (dx * c + dy * n > 0 && Math.abs(-dx * n + dy * c) < w + e.r * 0.6) f(e); }); };
  const sear = (e, d, o) => { hurt(e, d * (e.burn > 0 ? 1.9 : 1), 'pylon', { ...o, hit: 1, burn: 1 }); if (has('pylon.ember')) heat(e, 9 * might(), 2, 'pylon'); };

  // ---- the gun: every card is seen in the stream of bullets
  function bullet(x, b, k = 1, turn = 0) {
    const h = S.hero, boom = has('gun.boom') && h.n % 5 === 0;
    return shoot(x, b, { k: 'slug', v: 720, d: Q.gun * pw() * k, src: 'gun', turn, pierce: has('gun.pierce') ? 1 : 0, ap: has('gun.pierce'), bounce: has('gun.bounce') ? 1 : 0, boom });
  }
  const SELF = {
    gun(h) { // short bursts; a shield stops them
      const gold = has('gun.gold'), b = aim(h.x, (e) => (e.ice > 0 ? -70 : 0) + (e.k === 'shield' && !has('gun.pierce') ? 40 : 0)); if (!b) return 0.12; h.n++;
      S.eye = b; h.a = bullet(h.x + (h.n % 2 ? 5 : -5), b);
      if (has('gun.twin')) { const c = aim(h.x, (e) => (e === b ? 300 : 0) + R() * 120); if (c) bullet(h.x + 10, c, 0.6); }
      if (gold) for (const q of [-0.13, 0.13]) bullet(h.x, b, 0.5, q);
      return gold ? 0.09 : has('gun.spin') ? (h.n % 26 ? 0.09 : 0.4) : h.n % 9 ? 0.12 : 0.55;
    },
    pylon(h) {
      const w = has('pylon.wide') ? 22 : 10; let b = null, bq = 0;
      each((e) => { if (!up(e) || e.y > FAR) return; const a = Math.atan2(e.y - 40, e.x - h.x); let q = 0; along(h.x, a, w, (p) => { if (up(p) && p.y < LEN) q += weight(p) * (p.burn > 0 ? 1.9 : 1) * (1.2 - 0.5 * p.y / LEN); }); if (q > bq) { bq = q; b = a; } }); if (b === null) return 0.2;
      ev('ray', { x: h.x, a: b, w }); along(h.x, b, w, (e) => sear(e, 23 * mine('pylon'))); return 1.5;
    },
    turret(h) { // long bursts; whoever is frozen gets the worst of it
      const hot = h.hot > S.t || has('turret.gold'), b = aim(h.x, (e) => (e.ice > 0 ? -220 : 0)); if (!b) return 0.15; h.n++;
      const o = { k: 'slug', v: 700, d: (hot ? 11 : 8) * mine('turret'), pierce: hot || has('turret.pierce') ? 1 : 0, ap: has('turret.pierce'), cold: 1, act: h.hot > S.t, src: 'turret' }; h.a = shoot(h.x, b, o);
      if (has('turret.twin')) { const c = aim(h.x, (e) => (e === b ? 300 : 0) + R() * 90); if (c) shoot(h.x + 6, c, { ...o, d: o.d * 0.7 }); }
      return hot ? 0.07 : h.n % 16 ? 0.1 : 1.3;
    },
    frost(h) { const b = thick(44, (e) => (e.ice > 0 ? 0.2 : e.wet > 0 ? 1.8 : 1)); if (!b) return 0.2; h.n++; const n = has('frost.needles') ? 3 : 1; for (let i = 0; i < n; i++) shoot(h.x, b, { k: 'ice', v: 440, d: (n > 1 ? 14 : 20) * mine('frost'), splash: n > 1 ? 32 : 46, cold: 1.05, src: 'frost', turn: i ? (i === 1 ? -0.17 : 0.17) : 0 }); return 1.2; },
    coil(h) { const b = aim(h.x, (e) => (e.wet > 0 || e.ice > 0 ? -120 : 0) - (e.k === 'shield' ? 50 : 0)); if (!b) return 0.2; chain(h.x, 60, b, has('coil.fork') ? 8 : 4, 24 * mine('coil'), 'coil'); return 1.2; },
    oil(h) {
      const b = thick(46, (e) => (e.oil > 0 ? 0.4 : KIND[e.k].air ? 0.3 : 1)); if (!b) return 0.2;
      for (let i = 0; i < (has('oil.flasks') ? 2 : 1); i++) { const x = clamp(b.x + (i ? (R() < 0.5 ? -66 : 66) : 0), 16, W - 16), y = clamp(b.y - pace(b) * 0.7, 22, LEN - 20); ev('lob', { x0: h.x, x, y, lit: has('oil.gold') }); at(0.6, () => { spill(x, y); if (has('oil.gold')) blast(x, y, 58, 34 * mine('oil'), 'oil', { heat: 1, push: 22, react: 1 }); }); }
      h.n++; if (has('oil.keg') && h.n % 4 === 0 && S.props.length < 6) at(0.3, () => { const e = thick(70); if (e) drop(clamp(e.x + (R() - 0.5) * 60, 20, W - 20), clamp(e.y - 70, 60, 420)); }); return 1.9;
    },
    void(h) { const n = has('void.pair') ? 2 : 1, b = thick(60, (e) => (KIND[e.k].big ? 0.3 : 1)); if (!b) return 0.2; for (let i = 0; i < n; i++) S.zones.push({ k: 'orb', x: h.x, y: 44, tx: clamp(b.x + (i ? (b.x > 195 ? -110 : 110) : 0), 20, W - 20), v: 150, r: 46, t: 3.2, d: 10 * mine('void'), src: 'void' }); return 2.7; },
  };
  function spill(x, y) { ev('splash', { x, y }); around(x, y, 42, (e) => { hurt(e, 13 * mine('oil'), 'oil'); oily(e); }); S.zones.push({ k: 'oil', x, y, r: 40, t: 5, src: 'oil' }); feed({ x, y }, 'oil', 0.2); }
  const oily = (e) => { if (KIND[e.k].air || !up(e)) return; if (e.burn > 0) { e.burn = 0.4; e.oil = 1; heat(e, 10 * might(), 2, 'oil'); return; } e.oil = 5; if (has('oil.acid')) e.sour = 5; if (!steady(e)) e.slow = Math.max(e.slow, 0.8); };

  // ---- the big blow of the Gunner: a rocket and a volley in turn, where the finger says
  function rocket(x, y, o, first = 1) {
    const m = might(), r = has('rocket.nuke') ? 116 : 86, d = (has('rocket.nuke') ? 210 : 140) * m;
    ev('rocket', { x0: MID, x, y, big: has('rocket.nuke') });
    at(0.42, () => {
      blast(x, y, r, d, 'rocket', { ...o, blow: 1, heat: 1, push: 58, heavy: 3, big: 1 }); feed({ x, y }, 'fire', 0.5);
      if (has('rocket.napalm')) { S.zones.push({ k: 'blaze', x, y, r: r * 0.8, t: 5, d: 20 * m, src: 'rocket', tally: o.tally }); ev('blaze', { x, y, r: r * 0.8 }); }
      if (has('rocket.split')) for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.5, X = clamp(x + Math.cos(a) * r * 1.05, 12, W - 12), Y = clamp(y + Math.sin(a) * r * 0.9, 18, LEN - 10); ev('bomblet', { x0: x, y0: y, x: X, y: Y }); at(0.36 + i * 0.05, () => blast(X, Y, 52, 62 * m, 'rocket', { ...o, blow: 1, heat: 1, push: 34 })); }
    });
    if (first && has('rocket.double')) at(0.4, () => { const b = thick(70, (e) => (hyp(e.x - x, e.y - y) < 70 ? 0.2 : 1), 480) || { x: clamp(x + 70, 20, W - 20), y }; rocket(b.x, b.y, o, 0); });
    if (first && has('rocket.gold')) for (let i = 0; i < 9; i++) at(0.5 + i * 0.14, () => { const l = []; each((e) => { if (up(e) && e.y < 520) l.push(e); }); const e = l[Math.floor(R() * l.length)] || { x: 30 + R() * 330, y: 80 + R() * 380 }, X = clamp(e.x, 12, W - 12), Y = e.y; ev('rain', { x: X, y: Y }); at(0.4, () => blast(X, Y, 56, 70 * m, 'rocket', { ...o, heat: 1, blow: 1, push: 34 })); });
  }
  function volley(x, y, o) { const a = Math.atan2(Math.max(20, y - 40), x - MID); S.zones.push({ k: 'hail', x: MID, y: 40, a, t: has('volley.long') ? 2 : 1.15, d: 24 * might(), tally: o.tally, tick: 0, n: 0 }); S.hero.a = a; S.hero.burst = S.t + 1.2; ev('volley', { x, y }); }
  // a tap on the field; near a barrel it is a shot at the barrel
  S.tap = (x, y) => {
    if (S.over || S.pause) return null; let b = null, bq = 36; for (const p of S.props) { const q = hyp(p.x - x, p.y + 8 - y); if (!p.gone && !p.shot && S.t - p.born > 0.6 && q < bq) { bq = q; b = p; } }
    if (b) { const T = { n: 0 }; b.shot = 1; S.hero.a = Math.atan2(b.y - 40, b.x - MID); ev('snipe', { x: b.x, y: b.y }); at(0.1, () => burst(b, T)); tell(T, 2); return 'keg'; }
    if (S.charge < 1) { ev('tired', { x, y }); return null; }
    x = clamp(x, 10, W - 10); y = clamp(y, 24, LEN - 16); const T = { n: 0 }, o = { act: 1, tally: T }, k = S.next; S.charge = 0; S.ripe = null; S.next = BLOWS[(BLOWS.indexOf(k) + 1) % 2]; S.stat.blows++; S.hero.atk = 1; ev('strike', { k, x, y });
    if (k === 'rocket') rocket(x, y, o); else volley(x, y, o); tell(T, 3); return k;
  };
  const tell = (T, t) => at(t, () => { if (T.n > 5) ev('tally', { n: T.n }); });

  // ---- the big blows of those at the sides: they choose the place and the moment themselves
  const CAST = {
    pylon(x, y, m, h) { const a = Math.atan2(Math.max(20, y - 40), x - h.x); for (let i = 0; i < (has('pylon.back') ? 2 : 1); i++) at(i * 1.3, () => S.zones.push({ k: 'sweep', x: h.x, y: 40, a: a + (i ? 0.5 : -0.5), to: i ? -1 : 1, w: has('pylon.wide') ? 22 : 12, t: 1.2, d: 85 * m, hit: new Set() })); },
    turret(x, y, m, h) { h.hot = S.t + (has('turret.long') ? 6.5 : 4); h.cd = 0; },
    frost(x, y, m) {
      const gold = has('frost.gold'), r = gold ? 190 : 96; ev('nova', { x, y, r }); feed({ x, y }, 'ice', 1); around(x, y, r, (e) => { hurt(e, 30 * m, 'frost', { act: 1 }); if (e.burn > 0) cool(e, 1); else freeze(e, has('frost.deep') ? 4.35 : 2.9); });
      for (const e of S.e) if (e.dig > 0 && !(e.come > 0) && hyp(e.x - x, e.y - y) < r) { e.dig = 0; freeze(e, 2.9); ev('unearth', { x: e.x, y: e.y }); } if (has('frost.field')) S.zones.push({ k: 'rime', x, y, r: Math.min(130, r * 0.92), t: 6.5, src: 'frost' });
    },
    coil(x, y, m) { for (let i = 0; i < 13; i++) at(i * 0.15, () => bolt(x, y, 108, 30 * m)); if (has('coil.ball')) S.zones.push({ k: 'spark', x, y: Math.max(40, y - 50), t: 7, d: 14 * m, src: 'coil', tick: 0 }); },
    oil(x, y, m) { ev('wave', { y }); S.zones.push({ k: 'oil', band: 1, x: W / 2, y, h: 36, r: 60, t: 9, src: 'oil', act: 1 }); each((e) => { if (Math.abs(e.y - y) < 44 && !KIND[e.k].air) { hurt(e, 20 * m, 'oil', { act: 1 }); oily(e); } }); feed({ x, y }, 'oil', 0.6); },
    void(x, y, m) { const big = has('void.giant'), gold = has('void.gold'); S.zones.push({ k: 'hole', x, y, r: big ? 146 : 116, t: (big ? 5.2 : 4) * (gold ? 1.6 : 1), m, gold, fed: gold ? { fire: 1, volt: 1 } : {}, tick: 0, src: 'void' }); ev('hole', { x, y }); },
  };
  // lightning out of the sky on somebody near (x, y)
  function bolt(x, y, r, d) {
    const l = []; around(x, y, r, (e) => { if (up(e) && e.y < LEN - 20) l.push(e); }); const e = l[Math.floor(R() * l.length)], px = e ? e.x : x + (R() - 0.5) * 150, py = e ? e.y : y + (R() - 0.5) * 120; ev('sky', { x: px, y: py }); feed({ x: px, y: py }, 'volt', 0.15);
    for (const p of S.props) if (!p.gone && hyp(p.x - px, p.y - py) < 34) burst(p); around(px, py, 32, (p) => { zap(p, d, 'coil', { act: 1 }); stun(p, 0.3); });
  }
  const WANT = { pylon: [60, (e) => (e.burn > 0 ? 1.5 : 0.8)], turret: [92, (e) => (e.ice > 0 ? 1.8 : 0.9)], coil: [108, (e) => (e.wet > 0 || e.ice > 0 ? 1.8 : 0.9)], oil: [100, (e) => (KIND[e.k].air || e.oil > 0 ? 0.3 : 1)], frost: [96, (e) => (e.ice > 0 ? 0.1 : steady(e) ? 0.3 : e.wet > 0 ? 1.4 : 1)], void: [110, (e) => (KIND[e.k].big || steady(e) ? 0.3 : 1.05)] };
  function cast(h, dt) {
    if ((h.rest -= dt) > 0 || S.t < (h.look || 0)) return; h.look = S.t + 0.25; const [r, f] = WANT[h.k], b = thick(r, f, 440); if (!b) return;
    const v = crowd(b.x, b.y, r, f), dome = S.e.some((e) => e.dome > 0); if (v < (h.rest < -5 ? 2.5 : 6) && !dome) return;
    h.rest = Q.cast * (has(`${h.k}.gold`) ? 0.55 : 1); h.atk = 1; ev('cast', { k: h.k, x: b.x, y: b.y, i: h.i }); CAST[h.k](b.x, Math.max(26, b.y - pace(b) * 0.3), might() * Q.side, h);
  }

  // ---- what lies and moves on the field
  function zones(dt) {
    for (const z of S.zones) {
      z.t -= dt; z.tick = (z.tick || 0) - dt; const o = { act: 1, soft: 1, tally: z.tally };
      if (z.k === 'oil') {
        const inn = (e) => (z.band ? Math.abs(e.y - z.y) < z.h : hyp(e.x - z.x, e.y - z.y) < z.r + 4); if (z.tick > 0) continue; z.tick = 0.3;
        each((e) => { if (KIND[e.k].air || !up(e) || !inn(e)) return; if (z.lit) { hurt(e, 7 * might(), z.src, { soft: 1, burn: 1, act: z.act, tally: z.tally }); heat(e, 12 * might(), 2.4, z.src, { tally: z.tally }); } else { oily(e); if (has('oil.tar') && !steady(e)) e.held2 = S.t + 0.4; } });
        if (z.lit) { if (z.band) for (let x = 40; x < W; x += 77) feed({ x, y: z.y }, 'fire', 0.06); else feed(z, 'fire', 0.12); kindle(z.x, z.y, z.band ? 40 : z.r); for (const p of S.props) if (!p.gone && inn(p)) burst(p); }
      } else if (z.k === 'blaze') { if (z.tick <= 0) { z.tick = 0.3; around(z.x, z.y, z.r, (e) => { hurt(e, z.d * 0.3, z.src, { ...o, burn: 1 }); heat(e, z.d * 0.8, 2.2, z.src, { tally: z.tally }); }); feed(z, 'fire', 0.1); for (const p of S.props) if (!p.gone && hyp(p.x - z.x, p.y - z.y) < z.r) burst(p); } }
      else if (z.k === 'rime') { if (z.tick <= 0) { z.tick = 0.4; around(z.x, z.y, z.r, (e) => { if (e.ice <= 0) cool(e, 0.28); e.wet = Math.max(e.wet, 0.8); }); } }
      else if (z.k === 'orb') { const dx = z.tx - z.x; z.x += clamp(dx, -70 * dt, 70 * dt); z.y += z.v * dt * (crowd(z.x, z.y, z.r) > 2 ? 0.45 : 1); if (z.y > LEN) z.t = 0; around(z.x, z.y, z.r, (e, d) => { if (steady(e) || KIND[e.k].big || !up(e) || d < 8) return; const p = Math.min(d, 62 * dt); e.x += (z.x - e.x) / d * p; e.y += (z.y - e.y) / d * p; e.held = S.t + 0.1; }); if (z.tick <= 0) { z.tick = 0.3; around(z.x, z.y, z.r * 0.75, (e) => hurt(e, z.d, 'void', { soft: 1 })); } }
      else if (z.k === 'hole') {
        around(z.x, z.y, z.r, (e, d) => { if (!up(e) || steady(e) || (KIND[e.k].big && !z.gold)) return; const p = Math.min(d, (KIND[e.k].big ? 50 : 125) * dt); if (d > 6) { e.x += (z.x - e.x) / d * p; e.y += (z.y - e.y) / d * p; } e.held = S.t + 0.12; });
        for (const p of S.props) { const d = hyp(p.x - z.x, p.y - z.y); if (!p.gone && d < z.r) { if (d > 14) { p.x += (z.x - p.x) / d * 60 * dt; p.y += (z.y - p.y) / d * 60 * dt; } else burst(p); } }
        if (z.tick <= 0) {
          z.tick = 0.25; const f = z.fed; around(z.x, z.y, z.r * 0.62, (e) => { hurt(e, 5 * z.m, 'void', o); if (f.fire > 0.3) { hurt(e, 9 * z.m * f.fire, z.src, o); heat(e, 12 * z.m, 2.5, z.src, o); } if (f.oil > 0.3 && !(f.fire > 0.3)) oily(e); if (f.ice > 0.3) cool(e, 0.7); if (f.volt > 0.3) zap(e, 6 * z.m * f.volt, 'void', { ...o, short: R() < 0.6 }); });
          if (f.volt > 0.3) { const l = []; around(z.x, z.y, z.r, (e) => l.push(e)); const e = l[Math.floor(R() * l.length)]; if (e) ev('bolt', { pts: [[z.x, z.y], [e.x, e.y]], thin: 1 }); }
        }
        if (z.t <= 0 && has('void.crush')) blast(z.x, z.y, 92, 85 * z.m, 'void', { act: 1, push: 50, big: 1 });
      } else if (z.k === 'hail') { // a storm of bullets that cuts a lane; wide: three lanes, trace: they set on fire
        while (z.tick <= 0) {
          z.tick += 0.034; z.n++; S.hero.atk = 1; const lanes = has('volley.wide') ? [-0.27, 0, 0.27] : [0];
          for (const q of lanes) { const s = (z.n % 5 - 2) * 9, a = z.a + q + (R() - 0.5) * 0.03; S.shots.push({ x: z.x + Math.sin(a) * s, y: 40 - Math.cos(a) * s * 0.4, a, vx: Math.cos(a) * 820, vy: Math.sin(a) * 820, t: 1.1, hit: new Set(), pierce: 4, k: 'slug', src: 'volley', act: 1, ap: 1, d: z.d, push: 15, tally: z.tally, trace: has('volley.trace') }); }
        }
      } else if (z.k === 'sweep') { z.a += z.to * dt / 1.2; along(z.x, z.a, z.w, (e) => { if (z.hit.has(e) || !up(e)) return; z.hit.add(e); sear(e, z.d, { act: 1 }); }); }
      else if (z.k === 'spark') { z.y += 13 * dt; z.x = clamp(z.x + Math.sin(S.t * 2) * 30 * dt, 20, W - 20); if (z.tick <= 0) { z.tick = 0.4; const l = []; around(z.x, z.y, 92, (e, d) => { if (up(e)) l.push([d, e]); }); l.sort((a, b) => a[0] - b[0]); for (const [, e] of l.slice(0, 4)) { ev('bolt', { pts: [[z.x, z.y + 12], [e.x, e.y]], thin: 1 }); zap(e, z.d, 'coil', { act: 1 }); } } }
    }
    S.zones = S.zones.filter((z) => z.t > 0);
  }

  // ---- the drones: they shoot where the hero shoots; the third way is to dive, burst and be replaced
  function drone(d, dt) {
    if (d.gone > 0) { if ((d.gone -= dt) <= 0) { d.cd = 0.8 + d.i * 0.25; d.since = S.t; } return; }
    d.atk = Math.max(0, d.atk - dt * 5); const m = pw() * 0.9, b = S.eye && !S.eye.dead && up(S.eye) ? S.eye : null;
    if (d.dive) { d.dive.t += dt; const e = d.dive.e; if (!e.dead) { d.dive.x = e.x; d.dive.y = e.y; } if (d.dive.t >= 0.5) { const { x, y } = d.dive; d.dive = null; d.gone = 3; blast(x, y, 62, 62 * m, 'drone', { act: 1, push: 34 }); } return; }
    if ((d.cd -= dt) > 0 || !b) return; d.atk = 1;
    if (S.way === 'kami') { d.dive = { t: 0, e: b, x: b.x, y: b.y }; ev('dive', { x: d.x }); return; }
    d.cd = S.way ? 0.8 : 0.42; shoot(d.x, b, S.way === 'fire' ? { k: 'spit', v: 520, d: 11 * m, src: 'drone' } : S.way === 'ice' ? { k: 'chip', v: 520, d: 10 * m, src: 'drone' } : { k: 'slug', v: 680, d: 8 * m, src: 'drone' });
  }

  // ---- the king: calls his own, then shuts himself under a dome that only big blows and reactions crack; cracked, he is soft
  function king(e, dt) {
    e.act -= dt; if (e.soft > 0) e.soft -= dt; if (e.stagger > 0) { e.stagger -= dt; return 0; }
    if (e.act <= 0) { e.turn = (e.turn || 0) + 1; e.act = 10; e.show = 1; if (e.turn % 2) { ev('roar', { x: e.x, y: e.y }); for (let i = 0; i < 5; i++) spawn('goblin', e.x + (i - 2) * 40, e.y + 20 + (i % 2) * 24, { called: 1, how: 'beam', come: 0.5 + i * 0.08 }); } else { e.dome = 3 + (grade > 2 ? 1 : 0); ev('dome', { x: e.x, y: e.y }); } }
    if (e.dome > 0 && e.act <= 0.5) { e.hp = Math.min(e.max, e.hp + e.max * 0.04); e.dome = 0; ev('healed', { x: e.x, y: e.y }); }
    if (e.show > 0) e.show -= dt; return e.dome > 0 ? 0.35 : 1;
  }

  // ---- the cards
  const nest = (n) => { for (let i = S.drones.length; i < n; i++) { S.drones.push({ i, x: NEST[i], cd: 0.5 + i * 0.12, atk: 0, gone: 0, since: S.t }); ev('joined', { x: NEST[i], k: 'drone' }); } };
  S.take = (id) => {
    deck.take(id); S.taken.push(id); const [of, p] = id.split('.');
    if (of === 'side') { const i = S.sides.indexOf(null), h = { k: p, i, x: SIDE_X[i], cd: 0.4, rest: 4, atk: 0, n: 0, since: S.t }; S.sides[i] = h; ev('joined', { x: h.x, k: p }); return; }
    if (of === 'drone') { if (p === 'two') nest(2); else if (p === 'four') nest(4); else { S.way = p; for (const d of S.drones) ev('grown', { x: d.x }); } return; }
    ev('grown', { x: side(of)?.x ?? MID, k: of, gold: p === 'gold' });
  };
  S.pick = (i) => { const c = S.offer[i]; if (!c) return; S.offer = []; S.pause = null; S.take(c.id); };
  S.reroll = () => { if (S.pause !== 'card' || S.rolls <= 0) return false; S.rolls--; S.offer = deck.deal(); return true; };
  const breath = () => (S.rank < 3 ? 9 : Q.breath);
  S.fill = () => (S.rise ? 1 : deck.left() ? Math.min(1, S.xp / S.need, S.since / breath()) : 1); S.progress = () => (S.wave - 1 + Math.min(1, S.wt / 22)) / WAVES;
  function nextWave() {
    S.wave++; S.wt = 0; if (S.wave > 1) S.wall = Math.min(100, S.wall + Q.mend); const w = waves[S.wave - 1]; S.name = w.name; queue = w.list.map((g) => ({ ...g })); ev('wave!', { name: w.name, n: S.wave });
    const want = (S.wave % 2 ? 2 : 1) - (grade >= 3 ? 1 : 0), L = S.props.length; for (let i = L; i < Math.min(4, L + want); i++) { const b = S.bridges[(i + S.wave) % S.bridges.length]; at(0.5 + i * 0.5, () => drop(clamp(b.x + (R() - 0.5) * 60, 24, W - 24), RIVER.y + (R() < 0.6 ? 1 : -1) * (52 + R() * 34))); }
  }
  nextWave();
  // is there a crowd that the blow would do most to right now: frozen, in oil, or pulled together? the picture lights it up
  function ripen() {
    S.ripe = null; if (S.charge < 1) return; let best = 3.4;
    each((e) => { if (e.y > 470 || !up(e)) return; for (const [k, f] of [['ice', (p) => p.ice > 0.5], ['oil', (p) => p.oil > 0 && S.next === 'rocket'], ['held', (p) => p.held > S.t]]) { if (!f(e)) continue; const n = crowd(e.x, e.y, 80, (p) => (f(p) ? 1 : 0)); if (n > best) { best = n; S.ripe = { k, x: e.x, y: e.y, r: 80, n }; } } });
  }

  // ---- one step
  S.step = () => {
    if (S.over || S.pause) return; const dt = DT; S.t += dt; S.wt += dt; S.since += dt;
    const due = later.filter((l) => l.at <= S.t); later = later.filter((l) => l.at > S.t); for (const l of due) if (!S.over) l.f();
    if (S.charge < 1 && (S.charge += dt / (Q.charge * (has('hero.quick') ? 0.7 : 1))) >= 1) { S.charge = 1; ev('ready', { k: S.next }); } if ((S.ripeT -= dt) <= 0) { S.ripeT = 0.2; ripen(); }
    const guard = [S.hero, ...S.sides.filter(Boolean)]; for (const h of guard) h.atk = Math.max(0, h.atk - dt * 4);
    if (!S.rise && !S.done && S.xp >= S.need && S.since >= breath() && deck.left()) { S.rise = 0.4; ev('rank', { n: S.rank + 1 }); }
    else if (S.rise > 0 && (S.rise -= dt) <= 0) { S.rise = 0; if (!S.done) { S.xp -= S.need; S.since = 0; S.rank++; S.need = Q.need + Q.needUp * (S.rank - 1); S.offer = deck.deal(); if (S.offer.length) { S.pause = 'card'; ev('card'); return; } } }
    while (queue.length && queue[0].at <= S.wt) group(queue.shift());
    let alive = 0; each(() => { alive++; }); if (queue.length && alive < 4) for (const g of queue) g.at -= dt * 3;
    if (!queue.length && !S.done && S.wave < WAVES && (S.wt > 25 || alive <= 4)) nextWave();
    if (S.done && !alive && !later.length) { S.over = 'won'; ev('won'); return; }
    for (const b of S.bridges) if (b.down && (b.down -= dt) <= 0) { b.down = 0; b.hp = 3; ev('bridge', { x: b.x, y: RIVER.y }); }
    for (const g of S.grass) if (!g.dry && (g.t -= dt) <= 0) g.dry = 1;
    S.props = S.props.filter((p) => !p.gone); zones(dt);
    const A = S.e.filter((e) => !e.dead), flags = A.filter((e) => e.k === 'banner' && up(e) && !(e.ice > 0)); if (S.boss?.dead) S.boss = A.find((e) => KIND[e.k].boss) || null;
    for (const e of S.e) walk(e, dt, flags); if (S.over) return;
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) apart(A[i], A[j]);
    for (const e of A) e.x = clamp(e.x, e.r, W - e.r);
    for (const h of guard) if ((h.cd -= dt) <= 0) { if (h === S.hero && h.burst > S.t) { h.cd = 0.1; continue; } const c = SELF[h.k](h); if (c > 0.3 || c < 0.12 || h.k === 'gun' && S.eye) { h.atk = 1; ev('shot', { k: h.k, x: h.x }); } h.cd = c; }
    for (const h of S.sides) if (h) { cast(h, dt); if (h.k === 'coil' && has('coil.gold') && (h.sky = (h.sky || 0) - dt) <= 0) { h.sky = 0.5; const b = thick(90); if (b) bolt(b.x, b.y, 120, 24 * mine('coil')); } }
    for (const d of S.drones) drone(d, dt); const born = S.shots; for (const s of born) fly(s, A, dt);
    for (const s of S.shots) if (s.t <= 0 && s.to) { s.to.due -= s.d; s.to = null; } S.shots = S.shots.filter((s) => s.t > 0); S.e = S.e.filter((e) => !(e.dead > 0.5));
  };
  function walk(e, dt, flags) {
    if (e.sumT > 0 && (e.sumT -= dt) <= 0 || e.dead && e.sum) { if (e.sum > (e.sumAct ? 60 : 150) * might()) ev('num', { x: e.x, y: e.y, n: Math.round(e.sum), act: e.sumAct }); e.sum = 0; e.sumAct = 0; e.sumT = 0; }
    if (e.dead) { e.dead += dt; return; } if (e.come > 0) { if ((e.come -= dt) <= 0) { e.come = 0; ev('came', { k: e.k, how: e.how, x: e.x, y: e.y }); } return; }
    const K = KIND[e.k]; e.hit = Math.max(0, e.hit - dt * 6); e.age += dt; for (const s of ['slow', 'oil', 'wet', 'sour']) if (e[s] > 0) e[s] -= dt; e.chill = Math.max(0, e.chill - dt * 0.35); e.mv = 0;
    if (e.burn > 0) { e.burn -= dt; hurt(e, e.hot * dt, e.burnSrc, { soft: 1, burn: 1, tally: e.tally }); if (e.burn <= 0) { e.hot = 0; e.tally = null; } if (e.dead) return; }
    if (e.kx || e.ky) { e.x += e.kx * dt; e.y = clamp(e.y + e.ky * dt, 12, LEN + 60); const q = Math.exp(-6 * dt); e.kx *= q; e.ky *= q; if (Math.abs(e.kx) + Math.abs(e.ky) < 1) e.kx = e.ky = 0; if (e.y > RIVER.y + RIVER.h) e.file = clamp(e.x, e.r, W - e.r); }
    if (e.fly > 0) { if ((e.fly -= dt) <= 0) { e.fly = 0; e.lie = 0.5; e.stun = Math.max(e.stun, 0.5); ev('land', { x: e.x, y: e.y }); } return; } if (e.lie > 0) e.lie -= dt;
    if (inRiver(e)) { e.wet = 3.5; e.burn = 0; e.oil = 0; }
    if (e.ice > 0) { e.ice -= dt; return; } if (e.stun > 0) { e.stun -= dt; return; }
    const go = K.boss ? king(e, dt) : 1; e.fast = flags.some((b) => b !== e && hyp(b.x - e.x, b.y - e.y) < 105);
    let v = K.v * go * (e.slow > 0 ? 0.58 : 1) * (e.held > S.t ? 0.15 : 1) * (e.held2 > S.t ? 0.4 : 1) * (e.fast ? 1.45 : 1) * (inRiver(e) ? 0.45 : 1) * (e.y > 450 ? 2.1 : 1.08);
    if (e.dig > 0) { e.y -= 62 * dt; e.ph += dt * 8; e.mv = 1; if (e.y < 128) { e.dig = 0; e.stun = 0.5; ev('emerge', { x: e.x, y: e.y }); } return; }
    if (e.k === 'hive') { e.act -= dt; if (e.act <= 3.6 && e.y < 470) { e.act = 7.4; ev('spawned', { x: e.x, y: e.y }); for (let i = 0; i < 3; i++) spawn('goblin', e.x + (i - 1) * 32, e.y - 16, { called: 1, how: 'ship', come: 0.5, hp: 30 * tough(), max: 30 * tough() }); } if (e.y < 450 && e.age < 26) v *= 0.05; }
    if (!K.air && !(e.held > S.t)) { // to the nearest bridge that stands, then back to one's own file
      let tx = e.file; if (e.y > RIVER.y + RIVER.h - 4) { let g = 1e9; for (const b of S.bridges) if (!b.down) { const d = Math.abs(b.x - e.x); if (d < g) { g = d; tx = e.y < 470 ? clamp(e.x, b.x - S.w + 12, b.x + S.w - 12) : e.file; } } }
      else if (e.y > RIVER.y - RIVER.h) tx = e.x; e.x += clamp(tx - e.x, -46 * dt, 46 * dt) * (e.slow > 0 ? 0.6 : 1);
    } else if (K.air) e.x += Math.sin(S.t * 1.7 + e.ph) * 22 * dt;
    if (e.y > (K.boss ? 50 : K.big ? 28 : 14)) { e.y -= v * dt; e.mv = v / K.v; e.ph += dt * 7 * Math.min(2.2, e.mv + 0.1) * Math.sqrt(K.v / 33); e.atk = 0; return; }
    if (K.bomb) { wound(K.bomb, e.k); e.dead = 0.001; ev('bomb', { x: e.x, y: e.y }); return; }
    e.atk += dt; wound(K.dps * dt * 0.34, e.k);
  }
  // nobody stands on anybody: a loose crowd, not a heap
  function apart(a, b) {
    if (a.dig > 0 || b.dig > 0 || a.come > 0 || b.come > 0 || a.fly > 0 || b.fly > 0 || !!KIND[a.k].air !== !!KIND[b.k].air) return; const m = (a.r + b.r) * (a.held > S.t && b.held > S.t ? 0.55 : 1.02), dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > m || Math.abs(dy) > m) return;
    const d = hyp(dx, dy) || 0.1; if (d >= m) return; const q = (m - d) / d * 0.3, wa = b.r / (a.r + b.r), wb = 1 - wa; a.x -= dx * q * wa * 1.6; a.y -= dy * q * wa; b.x += dx * q * wb * 1.6; b.y += dy * q * wb;
  }
  function fly(s, A, dt) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; if (s.x < -10 || s.x > W + 10 || s.y > LEN + 20) { s.t = 0; return; }
    const L = hyp(s.vx, s.vy) * dt, ux = Math.cos(s.a), uy = Math.sin(s.a), touch = (e, r) => { const dx = e.x - s.x, dy = e.y - s.y, q = dx * ux + dy * uy; return q <= r && q >= -L - r && Math.abs(-dx * uy + dy * ux) <= r + 3; };
    for (const e of A) { if (e.dead || !up(e) || s.hit.has(e) || !touch(e, e.r)) continue; s.hit.add(e); land(s, e); if (s.pierce-- > 0 && !(e.k === 'shield' && !s.ap)) continue; s.t = 0; return; }
  }
  function land(s, e) {
    const o = { act: s.act, tally: s.tally, hit: 1, dx: Math.cos(s.a), dy: Math.sin(s.a) }; if (s.to === e) { e.due -= s.d; s.to = null; }
    if (s.splash) { feed(e, 'ice', 0.12); ev('chill', { x: e.x, y: e.y, r: s.splash }); around(e.x, e.y, s.splash, (p) => { hurt(p, s.d * (p === e ? 1 : 0.6) * (p.k === 'shield' && p === e ? 0.5 : 1), s.src, o); cool(p, s.cold * (p === e ? 1.4 : 1)); }); return; }
    if (s.k === 'spit') { ev('puff', { x: e.x, y: e.y, r: 18 }); hurt(e, s.d, 'drone', o); heat(e, 9 * might(), 2.4, 'drone'); kindle(e.x, e.y, 14); feed(e, 'fire', 0.08); return; }
    if (s.k === 'chip') { ev('chill', { x: e.x, y: e.y, r: 18 }); hurt(e, s.d, 'drone', o); cool(e, 1.15, 'drone'); feed(e, 'ice', 0.08); return; }
    const stop = e.k === 'shield' && !s.ap && !(e.ice > 0 || e.stun > 0), cold = e.ice > 0; ev(stop ? 'clang' : 'hit', { x: e.x, y: e.y, k: e.k, act: s.act, dx: o.dx, dy: o.dy });
    hurt(e, s.d * (stop ? 0.22 : 1) * (s.cold && cold ? 1.6 : s.src === 'volley' && cold ? 1.8 : 1), s.src, { ...o, hard: s.act || s.src === 'gun' && cold });
    if (!stop) push(e, s.push || (s.src === 'gun' ? 6 : 2.5), o.dx, o.dy); if (s.trace) { heat(e, 11 * might(), 2.6, 'volley', { act: 1, tally: s.tally }); kindle(e.x, e.y, 14); }
    if (s.boom) blast(e.x, e.y, 38, s.d * 1.1, 'gun', { push: 14, small: 1 });
    if (s.bounce > 0) { let b = null, bq = 120; each((p) => { const q = hyp(p.x - e.x, p.y - e.y); if (p !== e && up(p) && !s.hit.has(p) && q < bq) { bq = q; b = p; } }); if (b) { const a = Math.atan2(b.y - e.y, b.x - e.x); S.shots.push({ ...s, x: e.x, y: e.y, a, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, d: s.d * 0.7, t: 0.4, hit: new Set([e]), bounce: s.bounce - 1, boom: 0, pierce: 0, to: null, hop: 1 }); } }
  }
  function wound(d, k) { if (S.over || S.done) return; S.wall -= d * (1 + 0.1 * (grade - 1)); S.stat.lost[k] = (S.stat.lost[k] || 0) + d; ev('hurt', { d }); if (S.wall <= 0) { S.wall = 0; S.over = 'lost'; ev('lost'); } }
  return S;
}

// ---- players for the checks. Cards: at hand, or with a plan (golden first, then what goes together). Taps: none, anywhere at once, into the thickest, or when the elements are there
const cardAny = (S) => S.pick(Math.floor(S.t * 31 + S.kills + S.seed) % S.offer.length);
const cardPlan = (S) => { let b = 0, bv = -1; S.offer.forEach((c, i) => { const r = S.deck.road(c.id), v = (c.gold ? 20 : 0) + (c.of === 'side' ? 6 : 0) + c.fits.length * 2 + (r ? 2 + r.n * 2 : 0) + (isHero(c) ? 1 : 0); if (v > bv) { bv = v; b = i; } }); S.pick(b); };
const spot = (S) => { let b = null, bv = 0; for (const e of S.e) { if (e.dead || e.dig > 0 || e.come > 0 || e.y > 470) continue; let v = 0; for (const p of S.e) if (!p.dead && Math.hypot(p.x - e.x, p.y - e.y) < 82) v += KIND[p.k].big ? 4 : p.k === 'goblin' ? 1 : 1.8; v *= 1.3 - 0.6 * e.y / LEN; if (v > bv) { bv = v; b = e; } } return b && { x: b.x, y: b.y - 8, v: bv }; };
const keg = (S) => { for (const p of S.props) { let n = 0; for (const e of S.e) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 80) n++; if (n >= 4 && S.tap(p.x, p.y)) return true; } return false; };
const player = (card, tap) => (S) => { if (S.pause === 'card') card(S); else if (!S.over) tap(S); };
const wild = (S) => { if (S.charge >= 1) S.tap(40 + (S.t * 97) % 310, 60 + (S.t * 53) % 330); }, thickest = (S) => { if (S.charge >= 1) { const p = spot(S); if (p) S.tap(p.x, p.y); } };
const wise = (S) => { if (keg(S) || S.charge < 1) return; if (S.ripe) { S.tap(S.ripe.x, S.ripe.y); return; } const p = spot(S); S.waits = (S.waits || 0) + 1; if (p && (p.v > 8 || p.y < 90 || S.waits > 14)) { S.waits = 0; S.tap(p.x, p.y); } };
export const PLAYERS = { idle: player(cardAny, () => {}), plan: player(cardPlan, () => {}), wild: player(cardAny, wild), thick: player(cardAny, thickest), good: player(cardPlan, wise) };
