// One full level, rules only (no pictures): x 0..390 across, y 0..600 up from the wall. One hero, the Gunner, stands in the middle
// and shoots by himself; his three blows fork as he grows. Drones hang over the passages and shoot where he shoots. Two places at
// the sides take a machine, which does harm by itself, or a mage, who makes the foes ready for the others. What makes a run is how
// the elements meet on the same enemy (REACT), what the field offers (river, bridges, barrels, dry grass) and the enemies that ask
// for an answer of their own: a shield, a mole, a hive, a banner.
export const W = 390, LEN = 600, DT = 1 / 30, MID = 195, SIDE_X = [50, 340], NEST = [122, 268, 96, 294], RIVER = { y: 320, h: 22 }, FAR = 345, WAVES = 12, GRADES = 5;
export const KIND = {
  goblin: { hp: 60, v: 31, r: 13, dps: 2, xp: 1 },
  runner: { hp: 85, v: 56, r: 14, dps: 3, xp: 1.6 },
  saucer: { hp: 75, v: 40, r: 14, dps: 3, xp: 1.6, air: 1 },
  bomber: { hp: 95, v: 36, r: 14, dps: 0, xp: 2, bomb: 12 },
  shield: { hp: 170, v: 27, r: 16, dps: 4, xp: 3 },
  mole: { hp: 230, v: 34, r: 17, dps: 6, xp: 4 },
  banner: { hp: 260, v: 29, r: 15, dps: 3, xp: 5 },
  hive: { hp: 620, v: 24, r: 26, dps: 6, xp: 9, big: 1, air: 1 },
  troll: { hp: 1150, v: 19, r: 28, dps: 10, xp: 11, big: 1 },
  boss: { hp: 9500, v: 12, r: 44, dps: 24, xp: 0, big: 1, boss: 1 },
};
export const BLOWS = ['volley', 'rocket', 'mark'], SIDES = ['pylon', 'turret', 'coil', 'oil', 'frost', 'void'], PATHS = ['fire', 'ice', 'kami'];
// a blow of the hero forks once: one branch or the other
export const FORK = { volley: ['fan', 'lance'], rocket: ['cluster', 'single'], mark: ['jump', 'burst'] };
// a side place learns one thing out of these
export const PERKS = {
  pylon: ['wide', 'ember', 'back'], turret: ['pierce', 'long', 'twin'], coil: ['fork', 'daze', 'ball', 'surge'],
  oil: ['flasks', 'acid', 'keg', 'tar'], frost: ['deep', 'shards', 'field', 'needles'], void: ['pair', 'heavy', 'crush', 'giant'],
};
// who makes the most of whom: a card says so when the other one is already on the wall
export const PAIRS = [['oil', 'rocket'], ['oil', 'fire'], ['oil', 'coil'], ['frost', 'gun'], ['frost', 'turret'], ['frost', 'coil'], ['ice', 'turret'], ['ice', 'coil'], ['pylon', 'oil'], ['pylon', 'fire'], ['void', 'rocket'], ['void', 'kami'], ['void', 'volley']];
export const REACT = ['blast', 'steam', 'shatter', 'short'];
export const TUNE = { hp: 1, up: 0.3, up2: 0.024, many: 1, grow: 0.3, seal: 6, rest: 9, need: 9, needUp: 8, breath: 9, boss: 0.82, step: 0.11, mend: 3 };
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
// the ground differs from run to run: where the bridges stand and where the grass is dry
const GROUND = [
  { bridges: [92, 298], w: 36, grass: [[196, 240, 52], [70, 150, 42], [322, 440, 46]] },
  { bridges: [195], w: 58, grass: [[100, 215, 50], [292, 215, 50], [195, 445, 48]] },
  { bridges: [66, 250], w: 38, grass: [[262, 180, 54], [90, 430, 46], [330, 420, 40]] },
  { bridges: [140, 326], w: 38, grass: [[130, 185, 54], [300, 430, 48], [60, 440, 40]] },
];
// squads by wave: seconds after its beginning, whom, how many, where. The four tasks come one by one, in an order of the run's own
const TASK = {
  shield: ['0 shield 3 c; 2 goblin 8 c; 8 shield 3 l; 9.5 goblin 8 l; 15 goblin 8 r', 'shield 3 '],
  mole: ['0 mole 2 c; 2 goblin 8 l; 7 mole 2 r; 9 goblin 8 r; 14 mole 2 l; 15 goblin 8 c', 'mole 3 '],
  hive: ['0 goblin 8 c; 2 hive 1 c; 6 saucer 5 l; 11 goblin 8 r; 16 saucer 5 r', 'hive 1 '],
  banner: ['0 goblin 8 c; 1.5 banner 1 c; 3 goblin 8 c; 9 goblin 8 l; 10.5 banner 1 l; 12 runner 6 l', 'banner 1 '],
};
export function script(R, grade) {
  const mix = (l) => l.map((v) => [R(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]), t = mix(Object.keys(TASK)), [a, b, c, d] = t, two = (p, q, at) => `${at} ${TASK[p][1]}l; ${at + 0.4} ${TASK[q][1]}r`;
  const l = [
    ['horde', '0 goblin 4 c; 3 goblin 4 l; 6 goblin 8 r; 11 goblin 8 c'],
    [a, TASK[a][0]],
    ['runner', '0 runner 4 l; 1 runner 4 r; 5 goblin 8 c; 10 runner 6 c; 14 bomber 3 c; 15 goblin 8 l'],
    [b, TASK[b][0]],
    ['troll', '0 troll 1 c; 3 goblin 8 l; 6 goblin 8 r; 12 bomber 3 l; 13 goblin 12 c'],
    [c, TASK[c][0] + `; 18 ${TASK[a][1]}c`],
    ['bomber', '0 bomber 4 l; 2 goblin 12 c; 6 bomber 4 r; 8 goblin 12 l; 13 saucer 6 c; 16 runner 6 r'],
    [d, TASK[d][0] + `; 18 ${TASK[b][1]}c`],
    ['mix', `${two(a, d, 0)}; 2 goblin 12 c; ${two(b, c, 9)}; 11 troll 1 c; 13 goblin 12 c; 18 bomber 4 c`],
    ['swarm', `0 saucer 6 l; 1 saucer 6 r; 4 goblin 12 c; 9 runner 6 l; 10 runner 6 r; ${two(d, a, 13)}; 17 goblin 12 c`],
    ['mix', `${two(c, b, 0)}; 1 troll 1 l; 3 troll 1 r; 6 goblin 12 c; 12 bomber 4 c; ${two(a, b, 16)}; 19 goblin 12 c`],
    ['boss', `0 boss 1 c; 5 goblin 8 l; 9 goblin 8 r; 15 ${TASK[a][1]}l; 16 goblin 8 c; 23 ${TASK[c][1]}r; 24 goblin 12 r; 31 bomber 4 c; 38 ${TASK[b][1]}l; 39 goblin 12 c; 47 ${TASK[d][1]}r; 48 runner 6 l`],
  ];
  return l.map(([name, s], i) => ({ name, list: s.split('; ').map((g) => { const [at, k, n, w] = g.split(' '); return { at: +at, k, n: k === 'boss' && grade >= 5 ? 2 : grade >= 2 && i > 3 && TASK[k] && k !== 'hive' ? +n + 1 : +n, w }; }) }));
}

export function makeBattle({ seed = 1, grade = 1 } = {}) {
  const R = rng(seed * 7919 + 3), Q = TUNE, map = GROUND[Math.floor(R() * GROUND.length)];
  const S = { seed, grade, t: 0, wave: 0, wt: 0, rank: 1, xp: 0, need: Q.need, since: 0, rise: 0, e: [], shots: [], zones: [], ev: [], wall: 100, over: null, pause: null, offer: [], boss: null, done: 0, kills: 0, seals: 3, cap: 3, mana: 0,
    hero: { k: 'gun', x: MID, cd: 0.4, cards: 0, second: 0, atk: 0, n: 0, since: 0 }, sides: [null, null], blows: [null, null, null, null, null], fork: {}, drones: [], path: null, mark: null, focus: null, picks: 0, taken: [], props: [], w: map.w, bridges: map.bridges.map((x) => ({ x, hp: 3, down: 0 })), grass: map.grass.map(([x, y, r]) => ({ x, y, r, dry: 1, t: 0 })),
    stat: { by: {}, lost: {}, react: { blast: 0, steam: 0, shatter: 0, short: 0 }, blows: 0, best: 0, all: 0 } };
  const waves = script(R, grade), seen = {}; let id = 1, later = [], queue = [], gate = 0;
  const ev = (type, o = {}) => S.ev.push({ type, ...o }), at = (t, f) => later.push({ at: S.t + t, f });
  const mix = (l) => l.map((v) => [R(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  const tough = () => Q.hp * (0.62 + 0.38 * Math.min(1, S.t / 40)) * (1 + Q.up * (S.wave - 1) + Q.up2 * (S.wave - 1) ** 2) * (1 + Q.step * (grade - 1)), might = () => Math.max(1, 1 + 0.27 * (S.wave - 1));
  const side = (k) => S.sides.find((h) => h?.k === k), has = (k, p) => side(k)?.perk === p, pw = (h) => 1 + Q.grow * h.cards + 0.1 * (S.rank - 1);
  const each = (f) => { for (const e of S.e) if (!e.dead) f(e); };
  const around = (x, y, r, f) => each((e) => { const d = hyp(e.x - x, e.y - y); if (d < r + e.r * 0.6) f(e, d); });
  const up = (e) => !(e.dig > 0), weight = (e) => (KIND[e.k].boss ? 6 : KIND[e.k].big ? 4 : e.k === 'goblin' ? 1 : 1.8);
  const inRiver = (e) => !KIND[e.k].air && !KIND[e.k].big && up(e) && Math.abs(e.y - RIVER.y) < RIVER.h && !S.bridges.some((b) => !b.down && Math.abs(b.x - e.x) < S.w + 3);
  S.inRiver = inRiver;

  // ---- the horde
  function spawn(k, x, y, o = {}) {
    const K = KIND[k], hp = K.hp * (K.boss ? Q.boss * (1 + 0.2 * (grade - 1)) * (grade >= 5 ? 0.62 : 1) : tough()) * (0.94 + R() * 0.12);
    const e = { id: id++, k, x: clamp(x, K.r, W - K.r), y, hp, max: hp, r: K.r, slow: 0, stun: 0, ice: 0, chill: 0, burn: 0, hot: 0, oil: 0, wet: 0, hit: 0, kx: 0, ky: 0, ph: R() * 6.28, atk: 0, mv: 1, dead: 0, act: 7, age: 0, due: 0, wait: 0, dig: k === 'mole' ? 1 : 0, ...o };
    e.file = e.x; S.e.push(e); if (K.boss) { S.boss ||= e; e.act = 6 + (S.boss === e ? 0 : 4); } if (!seen[k]) { seen[k] = 1; ev('seen', { k }); } return e;
  }
  function group(g) {
    const cx = { l: 88, c: 195, r: 302 }[g.w] + (R() - 0.5) * 24, n = Math.round(g.n * (g.k === 'goblin' ? Q.many : 1)), cols = g.k === 'goblin' ? 4 : g.k === 'runner' ? 2 : 3, gap = KIND[g.k].r * 2 + 4;
    if (g.k === 'boss' && n > 1) { spawn('boss', 110, LEN + 30); spawn('boss', 280, LEN + 60); return; }
    for (let i = 0; i < n; i++) { const row = Math.floor(i / cols), wide = Math.min(cols, n - row * cols), half = (wide - 1) * gap / 2 + KIND[g.k].r; const e = spawn(g.k, clamp(cx, half, W - half) + (i % cols - (wide - 1) / 2) * gap, LEN + 16 + row * 30); e.ph = row; }
  }

  // ---- damage and the meeting of elements
  function hurt(e, d, src, o = {}) {
    if (e.dead || !up(e)) return;
    if (e.dome > 0) { if (o.act || o.react) crack(e); d *= 0.08; }
    if (e.soft > 0) d *= 1.6;
    if (e.ice > 0 && o.hit) { d *= 1.5; if (o.hard && ready(e, 0.5)) told('shatter', e); }
    if (e.held > S.t && has('void', 'heavy')) d *= 1.4;
    if (e.sour > 0) d *= 1.25;
    if (S.mark?.e === e) d *= 1.9; else if (S.focus?.e === e) d *= 1.35;
    const real = Math.min(d, e.hp); e.hp -= d; if (!o.soft) e.hit = 1; S.stat.by[src] = (S.stat.by[src] || 0) + real; S.stat.all += real;
    e.sum = (e.sum || 0) + d; e.sumAct ||= o.act || o.react; if (!(e.sumT > 0)) e.sumT = 0.35;
    if (e.hp > 0) return;
    e.dead = 0.001; S.kills++; if (!S.done) S.xp += KIND[e.k].xp * (e.called ? 0.3 : 1); if (o.tally) S.stat.best = Math.max(S.stat.best, ++o.tally.n);
    ev('dead', { x: e.x, y: e.y, k: e.k, v: e.id % 3, ice: e.ice > 0, src });
    const { x, y } = e;
    if (e.ice > 0) at(0.05, () => { told('shatter', e); const r = has('frost', 'shards') ? 82 : 54; ev('shards', { x, y, r }); around(x, y, r, (p) => { hurt(p, 26 * might(), 'frost', { react: 1, hit: 1 }); cool(p, 0.5); }); });
    if (o.zap && has('coil', 'surge')) at(0.08, () => { ev('pop', { x, y, r: 48 }); around(x, y, 48, (p) => hurt(p, 20 * might(), 'coil', { react: 1 })); });
    if (e.k === 'bomber') at(0.12, () => blast(x, y, 66, 62 * tough(), 'field', { push: 9, heat: 1 }));
    if (KIND[e.k].boss && !S.e.some((p) => KIND[p.k].boss && !p.dead)) { S.done = 1; queue = []; ev('bossdead', { x, y }); let i = 0; each((p) => { p.dig = 0; at(0.4 + i++ * 0.05, () => hurt(p, 1e7, 'field')); }); }
  }
  const crack = (e) => { if (S.t - (e.cracked ?? -9) < 0.45) return; e.cracked = S.t; e.dome--; ev('crack', { x: e.x, y: e.y, n: e.dome }); if (e.dome <= 0) { e.dome = 0; e.soft = 4.5; e.stagger = 3; ev('open', { x: e.x, y: e.y }); } };
  const ready = (e, t = 0.7) => { if (S.t < e.wait) return false; e.wait = S.t + t; return true; };
  const told = (name, e) => { S.stat.react[name]++; ev('react', { name, x: e.x, y: e.y }); };
  const steady = (e) => KIND[e.k].boss || S.e.some((b) => b.k === 'banner' && !b.dead && up(b) && !(b.ice > 0) && b !== e && hyp(b.x - e.x, b.y - e.y) < 105);   // under a banner nobody is slowed, held or frozen
  const push = (e, dy, dx = 0) => { if (steady(e)) return; const q = KIND[e.k].big ? 0.25 : 1; e.ky += dy * q * 6; e.kx += dx * q * 6; };
  const stun = (e, t) => { if (!steady(e)) e.stun = Math.max(e.stun, KIND[e.k].big ? t * 0.5 : t); };
  const freeze = (e, t) => { if (e.dead || !up(e)) return; if (steady(e)) { return; } if (!(e.ice > 0)) ev('froze', { x: e.x, y: e.y }); e.ice = Math.max(e.ice, KIND[e.k].big ? t * 0.55 : t); e.chill = 0; e.burn = 0; };
  function heat(e, dps, t, src, o = {}) {
    if (e.dead || !up(e)) return; const m = might();
    if (e.ice > 0 || e.chill > 1.5) { if (ready(e)) { told('steam', e); const { x, y } = e; ev('steam', { x, y, r: 56 }); e.ice = 0; e.chill = 0; e.wet = 2; around(x, y, 56, (p) => { hurt(p, 30 * m, src, { react: 1, tally: o.tally }); stun(p, 0.6); }); } return; }
    if (e.oil > 0) { e.oil = 0; if (ready(e, 0.4)) { told('blast', e); const { x, y } = e; at(0.05 + R() * 0.1, () => blast(x, y, 50, 30 * m, src, { react: 1, heat: 1, push: 3, tally: o.tally })); } }
    if (e.wet > 0) { e.wet = 0; return; }
    e.burn = Math.max(e.burn, t); if (dps >= e.hot) { e.hot = dps; e.burnSrc = src; e.tally = o.tally; }
  }
  function cool(e, n, src = 'frost') {
    if (e.dead || !up(e)) return;
    if (e.burn > 0) { e.burn = 0; if (ready(e)) { told('steam', e); ev('steam', { x: e.x, y: e.y, r: 46 }); around(e.x, e.y, 46, (p) => hurt(p, 24 * might(), src, { react: 1 })); } return; }
    e.chill += n * (e.wet > 0 ? 3 : 1); if (!steady(e)) e.slow = Math.max(e.slow, 1.8); if (e.chill >= 3) freeze(e, has('frost', 'deep') ? 3 : 2);
  }
  function zap(e, d, src, o = {}) {
    if (e.dead || !up(e)) return; const wet = e.wet > 0 || e.ice > 0, { x, y } = e;
    if (wet && !o.short && ready(e, 0.8)) { told('short', e); const l = []; around(x, y, 112, (p) => { if (p !== e && (p.wet > 0 || p.ice > 0 || p.chill > 0)) l.push(p); }); around(x, y, 80, (p) => { if (p !== e && !l.includes(p) && l.length < 5) l.push(p); }); for (const p of l.slice(0, 9)) { ev('bolt', { pts: [[x, y], [p.x, p.y]], thin: 1 }); hurt(p, 26 * might(), src, { react: 1, zap: 1, tally: o.tally }); } }
    if (e.oil > 0) heat(e, 9 * might(), 2, src, o);
    hurt(e, d * (wet ? 1.4 : 1) * (e.k === 'shield' ? 1.4 : 1), src, { ...o, zap: 1 }); if (has('coil', 'daze')) stun(e, 0.4);
  }
  // an explosion: it reaches the ground too, and whatever stands there
  function blast(x, y, r, d, src, o = {}) {
    ev('blast', { x, y, r, ice: o.ice, big: o.big });
    for (const e of S.e) if (e.dig > 0 && !e.dead && hyp(e.x - x, e.y - y) < r + 8) { e.dig = 0; e.stun = 1.6; ev('unearth', { x: e.x, y: e.y }); }
    around(x, y, r, (e, q) => { hurt(e, d * (1 - 0.35 * q / r), src, { act: o.act, react: o.react, tally: o.tally, hit: 1, hard: !o.heat }); if (o.push) push(e, o.push, (e.x - x) * 0.18); if (o.heat) heat(e, 10 * might(), 2.6, src, o); });
    if (o.heat) kindle(x, y, r, o);
    for (const p of S.props) if (!p.gone && hyp(p.x - x, p.y - y) < r + 10) at(0.1, () => burst(p));
    if (o.heavy) for (const b of S.bridges) if (!b.down && Math.abs(y - RIVER.y) < 46 && Math.abs(x - b.x) < S.w + r * 0.35) { b.hp -= o.heavy; if (b.hp <= 0) { b.down = 15; ev('bridge', { x: b.x, y: RIVER.y, down: 1 }); } }
  }
  // fire on the ground lights the spilt oil and the dry grass, and sets the barrels off
  function kindle(x, y, r, o = {}) {
    for (const g of S.grass) if (g.dry && hyp(g.x - x, g.y - y) < g.r + r * 0.6) { g.dry = 0; g.t = 20; S.zones.push({ k: 'blaze', x: g.x, y: g.y, r: g.r, t: 5.5, d: 13 * might(), src: 'field', tally: o.tally }); ev('blaze', { x: g.x, y: g.y, r: g.r }); }
    for (const z of S.zones) if (z.k === 'oil' && !z.lit && z.t > 0 && (z.band ? Math.abs(z.y - y) < z.h + r * 0.6 : hyp(z.x - x, z.y - y) < z.r + r * 0.6)) { z.lit = 1; z.t = Math.min(z.t, z.band ? 5 : 3); told('blast', { x: z.band ? x : z.x, y: z.y }); ev('blaze', { x: z.band ? x : z.x, y: z.y, r: z.band ? 90 : z.r }); }
  }
  function burst(p) { if (p.gone) return; p.gone = 1; if (S.focus?.p === p) S.focus = null; ev('keg', { x: p.x, y: p.y }); blast(p.x, p.y, 88, 95 * might(), 'field', { heat: 1, push: 14, heavy: 3, big: 1 }); }
  const drop = (x, y) => { S.props.push({ k: 'keg', x, y, born: S.t, id: id++ }); ev('supply', { x, y }); };

  // ---- choosing a target: what the player has pointed at comes first, then the nearest
  // but whoever is already at the wall is not forgotten for it
  const close = () => S.e.some((e) => !e.dead && up(e) && e.y < 70 && e.due < e.hp);
  const wish = () => (close() ? null : S.mark?.e && up(S.mark.e) && S.mark.e.y < LEN - 60 ? S.mark : S.focus);
  const aim = (x, f = () => 0) => {
    const F = wish(); if (F?.e && !F.e.dead && up(F.e)) return F.e; if (F?.p && !F.p.gone) return { ...F.p, prop: F.p, r: 12, due: 0 };
    let b = null, bq = 1e9; each((e) => { if (e.y > FAR || !up(e) || e.due >= e.hp) return; const q = e.y + Math.abs(e.x - x) * 0.4 - (e.k === 'bomber' && e.y < 130 ? 160 : 0) + f(e); if (q < bq) { bq = q; b = e; } }); return b;
  };
  const crowd = (x, y, r, f = () => 1) => { let n = 0; around(x, y, r, (e) => { if (up(e)) n += weight(e) * f(e); }); return n; };
  const thick = (r, f = () => 1, far = FAR) => { const F = wish(); if (F?.e && !F.e.dead && up(F.e)) return F.e; if (F?.p && !F.p.gone) return F.p; let b = null, bq = 0; each((e) => { if (e.y > far || !up(e)) return; const n = crowd(e.x, e.y, r, f) * (1.3 - 0.6 * e.y / LEN); if (n > bq) { bq = n; b = e; } }); return b; };
  const pace = (e) => (e.k === undefined || e.stun > 0 || e.ice > 0 || e.y < 16 ? 0 : (KIND[e.k]?.v || 0) * (e.mv || 0));
  function shoot(x, b, o) {
    const y = 40, over = b.prop || S.focus?.e === b || S.mark?.e === b, ty = b.y - pace(b) * hyp(b.x - x, b.y - y) / o.v, a = Math.atan2(ty - y, b.x - x) + (o.turn || 0);
    if (!o.turn && b.due !== undefined) { b.due += o.d; o.to = b; }
    S.shots.push({ x, y, a, vx: Math.cos(a) * o.v, vy: Math.sin(a) * o.v, t: 1.8, hit: new Set(), pierce: 0, over, aim: b, ...o });
  }
  function chain(x, y, b, n, d, src, o = {}) {
    const pts = [[x, y]], got = new Set();
    while (b && got.size < n) { got.add(b); pts.push([b.x, b.y]); if (b.prop) { burst(b.prop); break; } zap(b, d, src, o); d *= 0.9; let c = null, cq = 82; const p = b; each((e) => { const g = hyp(e.x - p.x, e.y - p.y) - (e.wet > 0 || e.ice > 0 ? 40 : 0); if (up(e) && !got.has(e) && g < cq) { cq = g; c = e; } }); b = c; }
    ev('bolt', { pts, act: o.act }); feed(b || { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] }, 'volt', 0.12);
  }
  // whatever falls into a black hole stays in it: fire, ice, lightning or oil
  const feed = (p, el, n) => { for (const z of S.zones) if (z.k === 'hole' && hyp(z.x - p.x, z.y - p.y) < z.r * 0.8) { z.fed[el] = Math.min(1, (z.fed[el] || 0) + n); if (z.fed[el] >= 0.35 && !z.told?.includes(el)) { (z.told ||= []).push(el); ev('fed', { x: z.x, y: z.y, el }); } } };

  // a beam to the horizon: whoever stands on the line is burnt through, those on fire far more
  const along = (x, a, w, f) => { const c = Math.cos(a), n = Math.sin(a); each((e) => { const dx = e.x - x, dy = e.y - 40; if (dx * c + dy * n > 0 && Math.abs(-dx * n + dy * c) < w + e.r * 0.6) f(e); }); };
  const sear = (e, d, o) => { hurt(e, d * (e.burn > 0 ? 1.9 : 1), 'pylon', { ...o, hit: 1 }); if (has('pylon', 'ember')) heat(e, 9 * might(), 2, 'pylon'); };
  const slug = (x, a, o) => S.shots.push({ x, y: 40, a, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, t: 1.2, hit: new Set(), pierce: 0, k: 'slug', src: 'gun', ...o });

  // ---- what each does by himself; returns the seconds till the next time
  const SELF = {
    gun(h) { // short bursts; a shield stops them
      const b = aim(h.x, (e) => (e.ice > 0 ? -70 : 0) + (e.k === 'shield' ? 40 : 0)); S.eye = b; if (!b) return 0.12; h.n++;
      shoot(h.x + (h.n % 2 ? 5 : -5), b, { k: 'slug', v: 720, d: 11 * pw(h), src: 'gun' });
      if (h.second) { const c = aim(h.x, (e) => (e === b ? 300 : 0) + R() * 120); if (c && !c.prop) shoot(h.x + 10, c, { k: 'slug', v: 720, d: 6.5 * pw(h), src: 'gun' }); }
      return h.n % 9 ? 0.12 : 0.55;
    },
    pylon(h) {
      const w = has('pylon', 'wide') ? 24 : 10; let b = null, bq = 0; const F = wish(), T = F?.e && !F.e.dead ? F.e : null;
      each((e) => { if (!up(e) || (T ? e !== T : e.y > FAR)) return; const a = Math.atan2(e.y - 40, e.x - h.x); let q = 0; along(h.x, a, w, (p) => { if (up(p) && p.y < LEN) q += weight(p) * (p.burn > 0 ? 1.9 : 1) * (1.2 - 0.5 * p.y / LEN); }); if (q > bq) { bq = q; b = a; } }); if (b === null) return 0.2;
      ev('ray', { x: h.x, a: b, w }); along(h.x, b, w, (e) => sear(e, 21 * pw(h))); return 1.5;
    },
    turret(h) { // long bursts; whoever is frozen gets the worst of it
      const hot = h.hot > S.t, far = (e) => (hot && hyp(e.x - h.hx, e.y - h.hy) > 95 ? 200 : 0), b = aim(h.x, (e) => far(e) - (e.ice > 0 ? 220 : 0)); if (!b) return 0.15; h.n++; h.a = Math.atan2(b.y - 40, b.x - h.x); const o = { k: 'slug', v: 700, d: (hot ? 13 : 7) * pw(h), pierce: hot || has('turret', 'pierce') ? 1 : 0, ap: has('turret', 'pierce'), cold: 1, act: hot, tally: hot ? h.tally : null, src: 'turret' };
      shoot(h.x, b, o); if (has('turret', 'twin')) { const c = aim(h.x, (e) => (e === b ? 300 : 0) + R() * 90); if (c && !c.prop) shoot(h.x + 6, c, { ...o, d: o.d * 0.7 }); }
      return hot ? 0.06 : h.n % 16 ? 0.1 : 1.3;
    },
    frost(h) { const b = thick(44, (e) => (e.ice > 0 ? 0.2 : e.wet > 0 ? 1.8 : 1)); if (!b) return 0.2; h.n++; const n = has('frost', 'needles') ? 3 : 1; for (let i = 0; i < n; i++) shoot(h.x, b.k === 'keg' ? { ...b, prop: b, r: 12, due: 0 } : b, { k: 'ice', v: 440, d: (n > 1 ? 13 : 20) * pw(h), splash: n > 1 ? 30 : 44, cold: 1.05, src: 'frost', turn: i ? (i === 1 ? -0.17 : 0.17) : 0 }); return 1.25; },
    coil(h) { const b = aim(h.x, (e) => (e.wet > 0 || e.ice > 0 ? -120 : 0) - (e.k === 'shield' ? 50 : 0)); if (!b) return 0.2; chain(h.x, 60, b, has('coil', 'fork') ? 7 : 4, 23 * pw(h), 'coil'); return 1.2; },
    oil(h) { const b = thick(46, (e) => (e.oil > 0 ? 0.4 : KIND[e.k].air ? 0.3 : 1)); if (!b) return 0.2; const n = has('oil', 'flasks') ? 2 : 1; for (let i = 0; i < n; i++) { const x = clamp(b.x + (i ? (R() < 0.5 ? -62 : 62) : 0), 16, W - 16), y = clamp(b.y - pace(b) * 0.7, 22, LEN - 20); ev('lob', { x0: h.x, x, y }); at(0.6, () => spill(x, y, h)); } h.n++; if (has('oil', 'keg') && h.n % 5 === 0 && S.props.length < 6) at(0.3, () => { const e = thick(70); if (e) drop(clamp(e.x + (R() - 0.5) * 60, 20, W - 20), clamp(e.y - 70, 60, 420)); }); return 1.9; },
    void(h) { const n = has('void', 'pair') ? 2 : 1, b = thick(60, (e) => (KIND[e.k].big ? 0.3 : 1)); if (!b) return 0.2; for (let i = 0; i < n; i++) S.zones.push({ k: 'orb', x: h.x, y: 44, tx: clamp(b.x + (i ? (b.x > 195 ? -110 : 110) : 0), 20, W - 20), v: 150, r: 46, t: 3.2, d: 9 * pw(h), src: 'void' }); return 2.7; },
  };
  function spill(x, y, h) { ev('splash', { x, y }); around(x, y, 42, (e) => { hurt(e, 13 * pw(h), 'oil'); oily(e); }); S.zones.push({ k: 'oil', x, y, r: 38, t: 5, src: 'oil' }); feed({ x, y }, 'oil', 0.2); }
  const oily = (e) => { if (KIND[e.k].air || !up(e)) return; if (e.burn > 0) { e.burn = 0.4; e.oil = 1; heat(e, 10 * might(), 2, 'oil'); return; } e.oil = 5; if (has('oil', 'acid')) e.sour = 5; if (!steady(e)) e.slow = Math.max(e.slow, 0.8); };

  // ---- the blows
  const CAST = {
    volley(x, y, m, o) { S.zones.push({ k: 'hail', x: MID, y: 40, a: Math.atan2(Math.max(20, y - 40), x - MID), t: 3, d: 15 * m, fork: S.fork.volley, tally: o.tally, tick: 0, n: 0 }); },
    rocket(x, y, m, o) {
      const f = S.fork.rocket, go = (tx, ty, r, d, heavy, wait) => { at(wait, () => ev('rocket', { x0: MID, x: tx, y: ty, big: f === 'single' })); at(wait + 0.5, () => { blast(tx, ty, r, d * m, 'rocket', { ...o, heat: 1, push: 14, heavy, big: r > 70 }); feed({ x: tx, y: ty }, 'fire', 0.5); }); };
      if (f === 'cluster') for (let i = 0; i < 7; i++) go(clamp(x + (i ? Math.cos(i * 1.05) * 78 : 0), 12, W - 12), clamp(y + (i ? Math.sin(i * 1.05) * 62 : 0), 20, LEN - 10), 54, 72, 1, i * 0.09); else if (f === 'single') go(x, y, 118, 215, 3, 0.1); else go(x, y, 84, 125, 3, 0);
    },
    mark(x, y, m, o) { let b = null, bq = 80; each((e) => { const q = hyp(e.x - x, e.y - y) - (e.k === 'goblin' ? 0 : 20); if (up(e) && q < bq) { bq = q; b = e; } }); if (b) { S.mark = { e: b, t: 7, m, tally: o.tally }; ev('marked', { x: b.x, y: b.y }); } },
    pylon(x, y, m, o, h) { const a = Math.atan2(Math.max(20, y - 40), x - h.x), n = has('pylon', 'back') ? 2 : 1; for (let i = 0; i < n; i++) at(i * 1.3, () => S.zones.push({ k: 'sweep', x: h.x, y: 40, a: a + (i ? 0.5 : -0.5), to: i ? -1 : 1, w: has('pylon', 'wide') ? 24 : 12, t: 1.2, d: 90 * m, hit: new Set(), tally: o.tally })); },
    turret(x, y, m, o, h) { h.hot = S.t + (has('turret', 'long') ? 6.5 : 4); h.hx = x; h.hy = y; h.tally = o.tally; h.cd = 0; },
    frost(x, y, m, o) { ev('nova', { x, y, r: 96 }); feed({ x, y }, 'ice', 1); around(x, y, 96, (e) => { hurt(e, 34 * m, 'frost', o); if (e.burn > 0) cool(e, 1); else freeze(e, has('frost', 'deep') ? 4.35 : 2.9); }); for (const e of S.e) if (e.dig > 0 && hyp(e.x - x, e.y - y) < 96) { e.dig = 0; freeze(e, 2.9); ev('unearth', { x: e.x, y: e.y }); } if (has('frost', 'field')) S.zones.push({ k: 'rime', x, y, r: 88, t: 6.5, src: 'frost', tally: o.tally }); },
    coil(x, y, m, o) { for (let i = 0; i < 13; i++) at(i * 0.15, () => { const l = []; around(x, y, 108, (e) => { if (up(e)) l.push(e); }); const e = l[Math.floor(R() * l.length)], px = e ? e.x : x + (R() - 0.5) * 150, py = e ? e.y : y + (R() - 0.5) * 120; ev('sky', { x: px, y: py }); feed({ x: px, y: py }, 'volt', 0.15); for (const p of S.props) if (!p.gone && hyp(p.x - px, p.y - py) < 34) burst(p); around(px, py, 32, (p) => { zap(p, 32 * m, 'coil', o); stun(p, 0.3); }); }); if (has('coil', 'ball')) S.zones.push({ k: 'spark', x, y: Math.max(40, y - 50), t: 7, d: 14 * m, src: 'coil', tick: 0, tally: o.tally }); },
    oil(x, y, m, o) { ev('wave', { y }); S.zones.push({ k: 'oil', band: 1, x: W / 2, y, h: 36, r: 60, t: 9, src: 'oil', act: 1, tally: o.tally }); each((e) => { if (Math.abs(e.y - y) < 44 && !KIND[e.k].air) { hurt(e, 22 * m, 'oil', o); oily(e); } }); feed({ x, y }, 'oil', 0.6); },
    void(x, y, m, o) { const big = has('void', 'giant'); S.zones.push({ k: 'hole', x, y, r: big ? 146 : 116, t: big ? 5.2 : 4, m, fed: {}, tick: 0, src: 'void', tally: o.tally }); ev('hole', { x, y }); },
  };
  S.ready = (i) => { const b = S.blows[i]; return !!b && !S.over && !S.pause && S.seals > 0 && gate <= 0 && !(b.rest > 0); };
  // where a blow falls: a ring, a band across the field, or a lane and a fan that start at whoever strikes
  S.reach = (i) => { const { k, x } = S.blows[i], f = S.fork[k]; return { x, ...{
    volley: f === 'fan' ? { shape: 'fan', a: 0.42 } : { shape: 'lane', w: f === 'lance' ? 22 : 42 }, rocket: { shape: 'ring', r: f === 'cluster' ? 126 : f === 'single' ? 118 : 84 }, mark: { shape: 'ring', r: 30 },
    pylon: { shape: 'fan', a: 0.5 }, turret: { shape: 'ring', r: 92 }, coil: { shape: 'ring', r: 108 }, oil: { shape: 'band', h: 36 }, frost: { shape: 'ring', r: 96 }, void: { shape: 'ring', r: has('void', 'giant') ? 146 : 116 } }[k] }; };
  const hits = (i, x, y, f) => { const B = S.reach(i); if (B.shape === 'ring') around(x, y, B.r, f); else if (B.shape === 'band') each((e) => { if (Math.abs(e.y - y) < B.h + 8) f(e); }); else { const a = Math.atan2(Math.max(20, y - 40), x - B.x); if (B.shape === 'lane') along(B.x, a, B.w - 6, f); else each((e) => { if (e.y > 40 && Math.abs(Math.atan2(e.y - 40, e.x - B.x) - a) < B.a) f(e); }); } };
  // how much a blow would do here: a crowd counts, and more so if the elements would meet
  const LIKE = {
    volley: (e) => (e.ice > 0 ? 1.6 : e.k === 'shield' && S.fork.volley !== 'lance' ? 0.4 : 0.8) * (e.held > S.t ? 1.4 : 1) * (S.fork.volley === 'fan' ? 0.62 : 1), rocket: (e) => (e.oil > 0 ? 1.8 : e.ice > 0 ? 1.4 : 1.05) * (S.fork.rocket === 'cluster' ? 0.75 : 1),
    pylon: (e) => (e.burn > 0 ? 1.5 : 0.62), turret: (e) => (e.ice > 0 ? 1.8 : e.k === 'shield' ? 0.4 : 0.85), coil: (e) => (e.wet > 0 || e.ice > 0 ? 1.8 : 0.9), oil: (e) => (KIND[e.k].air ? 0.2 : e.oil > 0 ? 0.3 : e.burn > 0 ? 1.5 : 0.85), frost: (e) => (e.ice > 0 ? 0.1 : steady(e) ? 0.3 : e.wet > 0 ? 1.4 : 1), void: (e) => (KIND[e.k].big || steady(e) ? 0.3 : 1.05),
  };
  const DIGS = ['rocket', 'frost'];
  S.value = (i, x, y) => {
    const k = S.blows[i].k; let v = 0;
    if (k === 'mark') { let b = null, bq = 40; around(x, y, 40, (e, d) => { if (up(e) && d < bq) { bq = d; b = e; } }); if (!b || b.dome > 0 || S.mark) return 0; return Math.min(9, b.hp / (90 * tough())) + (S.fork.mark ? crowd(b.x, b.y, 80) * 0.4 : 0) + (b.k === 'banner' ? 3 : 0); }
    hits(i, x, y, (e) => { if (e.y < LEN - 15) v += weight(e) * (up(e) ? LIKE[k](e) : DIGS.includes(k) ? 1.5 : 0) * (e.dome > 0 ? 2 : 1); });
    if (k !== 'void') for (const z of S.zones) if (z.k === 'hole' && z.t > 0.8 && hyp(z.x - x, z.y - y) < 80) v *= 1.5;
    if (k === 'rocket') for (const p of S.props) if (hyp(p.x - x, p.y - y) < 82) v += crowd(p.x, p.y, 80) * 0.6; return v;
  };
  S.spot = (i) => { let b = null, bq = 0; const F = S.focus, k = S.blows[i].k, put = (x, y, q = 1) => { const v = S.value(i, x, y) * q * (1.15 - 0.4 * y / LEN); if (v > bq) { bq = v; b = { x, y, v }; } }; if (F?.e && !F.e.dead && up(F.e)) put(F.e.x, F.e.y, 1.6); if (F?.p && !F.p.gone && k === 'rocket') return { x: F.p.x, y: F.p.y, v: 5 }; each((e) => { if (e.y < 440) put(e.x, Math.max(26, e.y - pace(e) * (k === 'rocket' ? 0.5 : 0))); }); return b; };
  S.strike = (i, x, y) => {
    const b = S.blows[i]; if (!S.ready(i)) { if (b && !S.over && !S.pause) ev(S.seals <= 0 ? 'dry' : 'tired', { i }); return false; }
    if (x === undefined) { const p = S.spot(i); if (!p) { ev(S.e.some((e) => !e.dead && up(e) && e.y < 440) ? 'tired' : 'nobody', { i }); return false; } ({ x, y } = p); }
    x = clamp(x, 10, W - 10); y = clamp(y, 24, LEN - 16); const h = i > 0 && i < 4 ? S.hero : side(b.k), T = { n: 0 }; S.seals--; gate = 0.3; b.rest = Q.rest; h.atk = 1; S.stat.blows++; ev('blow', { k: b.k, i, x, y });
    CAST[b.k](x, y, might() * (h === S.hero ? 1 + 0.1 * h.cards + (S.fork[b.k] ? 0.15 : 0) : 1.1 + 0.45 * (h.cards - 1)), { act: 1, tally: T }, h); at(3.5, () => { if (T.n > 7) ev('tally', { n: T.n }); }); return true;
  };
  const guard = () => [S.hero, ...S.sides.filter(Boolean)];
  // a tap on the field: everyone turns on that enemy or that barrel
  S.point = (x, y) => {
    let b = null, bq = 34; each((e) => { const q = hyp(e.x - x, e.y + e.r * 0.8 - y) - (e.k === 'goblin' ? 0 : 14); if (up(e) && e.y < LEN && q < bq) { bq = q; b = { e }; } }); for (const p of S.props) { const q = hyp(p.x - x, p.y + 8 - y) - 10; if (!p.gone && q < bq) { bq = q; b = { p }; } }
    if (!b) return false; S.focus = { ...b, t: b.p ? 3 : 6 }; for (const h of guard()) h.cd = Math.min(h.cd, 0.25); ev('focus', { x: (b.e || b.p).x, y: (b.e || b.p).y }); return true;
  };

  // ---- what lies and moves on the field
  function zones(dt) {
    for (const z of S.zones) {
      z.t -= dt; z.tick = (z.tick || 0) - dt; const o = { act: 1, soft: 1, tally: z.tally };
      if (z.k === 'oil') { const inn = (e) => (z.band ? Math.abs(e.y - z.y) < z.h : hyp(e.x - z.x, e.y - z.y) < z.r + 4); if (z.tick <= 0) { z.tick = 0.3; each((e) => { if (KIND[e.k].air || !up(e) || !inn(e)) return; if (z.lit) { hurt(e, 7 * might(), z.src, { soft: 1, act: z.act, tally: z.tally }); heat(e, 12 * might(), 2.4, z.src, { tally: z.tally }); } else { oily(e); if (has('oil', 'tar') && !steady(e)) e.held2 = S.t + 0.4; } }); if (z.lit) { if (z.band) for (let x = 40; x < W; x += 77) feed({ x, y: z.y }, 'fire', 0.06); else feed(z, 'fire', 0.12); kindle(z.x, z.y, z.band ? 40 : z.r); for (const p of S.props) if (!p.gone && inn(p)) burst(p); } } }
      else if (z.k === 'blaze') { if (z.tick <= 0) { z.tick = 0.3; around(z.x, z.y, z.r, (e) => { hurt(e, z.d * 0.3, z.src, o); heat(e, z.d * 0.8, 2.2, z.src, { tally: z.tally }); }); feed(z, 'fire', 0.1); for (const p of S.props) if (!p.gone && hyp(p.x - z.x, p.y - z.y) < z.r) burst(p); } }
      else if (z.k === 'rime') { if (z.tick <= 0) { z.tick = 0.4; around(z.x, z.y, z.r, (e) => { if (e.ice <= 0) cool(e, 0.28); e.wet = Math.max(e.wet, 0.8); }); } }
      else if (z.k === 'orb') { const dx = z.tx - z.x; z.x += clamp(dx, -70 * dt, 70 * dt); z.y += z.v * dt * (crowd(z.x, z.y, z.r) > 2 ? 0.45 : 1); if (z.y > LEN) z.t = 0; around(z.x, z.y, z.r, (e, d) => { if (steady(e) || KIND[e.k].big || !up(e) || d < 8) return; const p = Math.min(d, 62 * dt); e.x += (z.x - e.x) / d * p; e.y += (z.y - e.y) / d * p; e.held = S.t + 0.1; }); if (z.tick <= 0) { z.tick = 0.3; around(z.x, z.y, z.r * 0.75, (e) => hurt(e, z.d, 'void', { soft: 1 })); } }
      else if (z.k === 'hole') {
        around(z.x, z.y, z.r, (e, d) => { if (!up(e)) return; if (steady(e) || KIND[e.k].big) return; const p = Math.min(d, 125 * dt); if (d > 6) { e.x += (z.x - e.x) / d * p; e.y += (z.y - e.y) / d * p; } e.held = S.t + 0.12; });
        for (const p of S.props) { const d = hyp(p.x - z.x, p.y - z.y); if (!p.gone && d < z.r) { if (d > 14) { p.x += (z.x - p.x) / d * 60 * dt; p.y += (z.y - p.y) / d * 60 * dt; } else burst(p); } }
        if (z.tick <= 0) { z.tick = 0.25; const f = z.fed; around(z.x, z.y, z.r * 0.62, (e) => { hurt(e, 5 * z.m, 'void', o); if (f.fire > 0.3) { hurt(e, 9 * z.m * f.fire, z.src, o); heat(e, 12 * z.m, 2.5, z.src, o); } if (f.oil > 0.3 && !(f.fire > 0.3)) oily(e); if (f.ice > 0.3) cool(e, 0.7); if (f.volt > 0.3) zap(e, 6 * z.m * f.volt, 'coil', { ...o, short: R() < 0.6 }); }); if (f.volt > 0.3) { const l = []; around(z.x, z.y, z.r, (e) => l.push(e)); const e = l[Math.floor(R() * l.length)]; if (e) ev('bolt', { pts: [[z.x, z.y], [e.x, e.y]], thin: 1 }); } }
        if (z.t <= 0 && has('void', 'crush')) blast(z.x, z.y, 88, 80 * z.m, 'void', { act: 1, push: 12, tally: z.tally, big: 1 });
      } else if (z.k === 'hail') { if (z.tick <= 0) { z.tick = 0.05; z.n++; S.hero.atk = 1; const o2 = { act: 1, d: z.d, tally: z.tally, pierce: 1 }; if (z.fork === 'lance') slug(z.x + (z.n % 2 ? 6 : -6), z.a + (R() - 0.5) * 0.03, { ...o2, d: z.d * 1.35, pierce: 9, ap: 1 }); else if (z.fork === 'fan') for (const q of [-1, 1]) slug(z.x, z.a + q * (0.2 + Math.sin(z.n * 0.45) * 0.2) + (R() - 0.5) * 0.05, o2); else slug(z.x, z.a + Math.sin(z.n * 0.5) * 0.11 + (R() - 0.5) * 0.05, o2); } }
      else if (z.k === 'sweep') { z.a += z.to * dt / 1.2; along(z.x, z.a, z.w, (e) => { if (z.hit.has(e) || !up(e)) return; z.hit.add(e); sear(e, z.d, { act: 1, tally: z.tally }); }); }
      else if (z.k === 'spark') { z.y += 13 * dt; z.x = clamp(z.x + Math.sin(S.t * 2) * 30 * dt, 20, W - 20); if (z.tick <= 0) { z.tick = 0.4; const l = []; around(z.x, z.y, 92, (e, d) => { if (up(e)) l.push([d, e]); }); l.sort((a, b) => a[0] - b[0]); for (const [, e] of l.slice(0, 4)) { ev('bolt', { pts: [[z.x, z.y + 12], [e.x, e.y]], thin: 1 }); zap(e, z.d, 'coil', { act: 1, tally: z.tally }); } } }
    }
    S.zones = S.zones.filter((z) => z.t > 0);
  }

  // ---- the drones: they shoot where the hero shoots; the third way is to dive, burst and be replaced
  function drone(d, dt) {
    if (d.gone > 0) { if ((d.gone -= dt) <= 0) { d.cd = 0.8 + d.i * 0.25; d.since = S.t; } return; }
    d.atk = Math.max(0, d.atk - dt * 5); const m = 1.2 + 0.15 * (S.rank - 1), b = S.eye && (S.eye.prop ? !S.eye.prop.gone : !S.eye.dead && up(S.eye)) ? S.eye : null;
    if (d.dive) { d.dive.t += dt; const e = d.dive.e; if (!e.dead && e.x !== undefined) { d.dive.x = e.x; d.dive.y = e.y; } if (d.dive.t >= 0.5) { const { x, y } = d.dive; d.dive = null; d.gone = 3; blast(x, y, 62, 62 * m, 'drone', { act: 1, push: 7 }); } return; }
    if ((d.cd -= dt) > 0 || !b) return; d.atk = 1;
    if (S.path === 'kami') { d.dive = { t: 0, e: b, x: b.x, y: b.y }; ev('dive', { x: d.x }); return; }
    d.cd = S.path ? 0.8 : 0.42; shoot(d.x, b, S.path === 'fire' ? { k: 'spit', v: 520, d: 10 * m, src: 'drone' } : S.path === 'ice' ? { k: 'chip', v: 520, d: 9 * m, src: 'drone' } : { k: 'slug', v: 680, d: 7 * m, src: 'drone' });
  }

  // ---- the king: calls his own, then shuts himself under a dome that only blows and reactions crack; cracked, he is soft
  function king(e, dt) {
    e.act -= dt; if (e.soft > 0) e.soft -= dt; if (e.stagger > 0) { e.stagger -= dt; return 0; }
    if (e.act <= 0) { e.turn = (e.turn || 0) + 1; e.act = 10; e.show = 1; if (e.turn % 2) { ev('roar', { x: e.x, y: e.y }); for (let i = 0; i < 6; i++) spawn('goblin', e.x + (i - 2.5) * 32, e.y + 20 + (i % 2) * 20, { called: 1 }); } else { e.dome = 3 + (grade > 2 ? 1 : 0); ev('dome', { x: e.x, y: e.y }); } }
    if (e.dome > 0 && e.act <= 0.5) { e.hp = Math.min(e.max, e.hp + e.max * 0.04); e.dome = 0; ev('healed', { x: e.x, y: e.y }); }
    if (e.show > 0) e.show -= dt; return e.dome > 0 ? 0.35 : 1;
  }

  // ---- the cards: six for the hero, three for the drones, two for each side. No order is set, but one card is always the hero's
  const DECK = {
    hero() { const l = []; for (const k of ['rocket', 'mark']) if (!S.blows[BLOWS.indexOf(k) + 1]) l.push([{ t: 'blow', k }]); for (const b of S.blows.slice(1, 4)) if (b && !S.fork[b.k]) l.push(mix(FORK[b.k]).map((p) => ({ t: 'fork', k: b.k, p }))); if (!S.hero.second) l.push([{ t: 'gun', k: 'gun', p: 'second' }]); return l; },
    drone() { const l = []; if (!S.drones.length) return [[{ t: 'drone', k: 'drone', p: 'two' }]]; if (S.drones.length < 4) l.push([{ t: 'drone', k: 'drone', p: 'four' }]); if (!S.path) l.push(mix(PATHS).map((p) => ({ t: 'path', k: 'drone', p }))); return l; },
    side() { const l = []; if (S.sides.includes(null)) l.push(mix(SIDES.filter((k) => !side(k))).map((k) => ({ t: 'side', k }))); for (const h of S.sides) if (h && !h.perk) l.push(mix(PERKS[h.k]).map((p) => ({ t: 'perk', k: h.k, p }))); return l; },
  };
  const onWall = () => ['gun', 'volley', ...S.blows.slice(2, 4).filter(Boolean).map((b) => b.k), ...S.sides.filter(Boolean).map((h) => h.k), ...(S.path ? [S.path] : [])];
  const fits = (k) => { const w = onWall(); return PAIRS.filter(([a, b]) => a === k && w.includes(b) || b === k && w.includes(a)).map(([a, b]) => (a === k ? b : a)); };
  // a fork, a way and a side place come as two cards side by side, so that there is something to choose between
  function makeOffer() {
    const H = mix(DECK.hero()).sort((a, b) => (R() < 0.75 ? (b[0].t === 'blow') - (a[0].t === 'blow') : 0)), D = mix(DECK.drone()), B = mix(DECK.side()), out = [], put = (l, n) => { for (const c of (l || []).slice(0, n)) if (out.length < 3 && !out.some((o) => o.t === c.t && o.k === c.k && o.p === c.p)) out.push(c); };
    const rest = mix([D, B].filter((l) => l.length)), pair = R(); if (H.length && H[0].length > 1 && (pair < 0.4 || !rest.length)) put(H[0], 2); else put(H[0], 1);
    if (rest[0] && pair >= 0.4 && pair < 0.65 && rest[0][0].length > 1) put(rest[0][0], 2); for (const l of rest) put(l[0], 1);
    for (const l of [...rest, H]) for (const g of l) put(g, 3); return mix(out).map((c) => ({ ...c, fits: c.t === 'side' ? fits(c.k) : c.t === 'path' ? fits(c.p) : c.t === 'blow' ? fits(c.k) : [] }));
  }
  const nest = (n) => { for (let i = S.drones.length; i < n; i++) S.drones.push({ i, x: NEST[i], cd: 0.5 + i * 0.12, atk: 0, gone: 0, since: S.t }); };
  S.take = (c) => {
    if (c.t === 'side') { const i = S.sides.indexOf(null), h = { k: c.k, i, x: SIDE_X[i], cd: 0.4, cards: 1, perk: null, atk: 0, n: 0, since: S.t }; S.sides[i] = h; S.blows[i ? 4 : 0] = { k: c.k, x: h.x, rest: 0 }; ev('joined', { x: h.x, k: c.k }); return; }
    if (c.t === 'perk') { const h = side(c.k); h.perk = c.p; h.cards++; ev('grown', { x: h.x }); return; }
    if (c.t === 'drone') { nest(c.p === 'two' ? 2 : 4); for (const d of S.drones) if (d.since === S.t) ev('joined', { x: d.x, k: 'drone' }); return; }
    if (c.t === 'path') { S.path = c.p; for (const d of S.drones) ev('grown', { x: d.x }); return; }
    S.hero.cards++; if (c.t === 'blow') S.blows[BLOWS.indexOf(c.k) + 1] = { k: c.k, x: MID, rest: 0 }; else if (c.t === 'fork') S.fork[c.k] = c.p; else S.hero.second = 1; ev(c.t === 'blow' ? 'joined' : 'grown', { x: MID, k: c.k });
  };
  S.deal = makeOffer; S.pick = (i) => { const c = S.offer[i]; if (!c) return; S.offer = []; S.pause = null; S.picks++; S.taken.push(c); S.take(c); };
  S.blows[1] = { k: 'volley', x: MID, rest: 0 };
  const breath = () => (S.rank < 3 ? 5 : Q.breath);   // the first cards come before the first hard wave
  S.fill = () => (S.rise ? 1 : S.canGrow() ? Math.min(1, S.xp / S.need, S.since / breath()) : 1); S.progress = () => (S.wave - 1 + Math.min(1, S.wt / 22)) / WAVES;
  S.canGrow = () => Object.values(DECK).some((f) => f().length);
  function nextWave() {
    S.wave++; S.wt = 0; if (S.wave > 1) S.wall = Math.min(100, S.wall + Q.mend); const w = waves[S.wave - 1]; S.name = w.name; queue = w.list.map((g) => ({ ...g })); ev('wave!', { name: w.name, n: S.wave });
    const want = (S.wave % 2 ? 2 : 1) - (grade >= 3 ? 1 : 0), L = S.props.length; for (let i = L; i < Math.min(4, L + want); i++) { const b = S.bridges[(i + S.wave) % S.bridges.length]; at(0.5 + i * 0.5, () => drop(clamp(b.x + (R() - 0.5) * 50, 24, W - 24), RIVER.y + (R() < 0.6 ? 1 : -1) * (48 + R() * 30))); }
  }
  nextWave();

  // ---- one step
  S.step = () => {
    if (S.over || S.pause) return; const dt = DT; S.t += dt; S.wt += dt; gate -= dt; S.since += dt;
    const due = later.filter((l) => l.at <= S.t); later = later.filter((l) => l.at > S.t); for (const l of due) if (!S.over) l.f();
    if (S.seals < S.cap) { S.mana += dt / Q.seal; if (S.mana >= 1) { S.mana = 0; S.seals++; ev('seal'); } } else S.mana = 0;
    if (S.focus && ((S.focus.t -= dt) <= 0 || S.focus.e?.dead || S.focus.p?.gone)) S.focus = null;
    if (S.mark) { const M = S.mark, { e } = M; M.t -= dt; if (e.dead) { S.mark = null; const o = { act: 1, tally: M.tally }; if (S.fork.mark === 'burst') blast(e.x, e.y, 86, 105 * M.m, 'mark', { ...o, push: 10, big: 1 }); else if (S.fork.mark === 'jump') { let b = null, bq = 1e9; each((p) => { const q = hyp(p.x - e.x, p.y - e.y) - weight(p) * 14; if (up(p) && p.y < FAR + 60 && q < 170 && q < bq) { bq = q; b = p; } }); if (b) { S.mark = { ...M, e: b, t: Math.max(M.t, 2) }; ev('marked', { x: b.x, y: b.y, from: [e.x, e.y] }); } } } else if (M.t <= 0) S.mark = null; }
    for (const b of S.blows) if (b) b.rest = Math.max(0, b.rest - dt); for (const h of guard()) h.atk = Math.max(0, h.atk - dt * 4);
    if (!S.rise && !S.done && S.xp >= S.need && S.since >= breath() && S.canGrow()) { S.rise = 0.4; ev('rank', { n: S.rank + 1 }); }
    else if (S.rise > 0 && (S.rise -= dt) <= 0) { S.rise = 0; if (!S.done) { S.xp -= S.need; S.since = 0; S.rank++; S.need = Q.need + Q.needUp * (S.rank - 1); S.offer = makeOffer(); if (S.offer.length) { S.pause = 'card'; ev('card'); return; } } }
    while (queue.length && queue[0].at <= S.wt) group(queue.shift());
    let alive = 0; each(() => { alive++; }); if (queue.length && alive < 4) for (const g of queue) g.at -= dt * 3;
    if (!queue.length && !S.done && S.wave < WAVES && (S.wt > 25 || alive <= 5)) nextWave();
    if (S.done && !alive && !later.length) { S.over = 'won'; ev('won'); return; }
    for (const b of S.bridges) if (b.down && (b.down -= dt) <= 0) { b.down = 0; b.hp = 3; ev('bridge', { x: b.x, y: RIVER.y }); }
    for (const g of S.grass) if (!g.dry && (g.t -= dt) <= 0) g.dry = 1;
    S.props = S.props.filter((p) => !p.gone); zones(dt);
    const A = S.e.filter((e) => !e.dead), flags = A.filter((e) => e.k === 'banner' && up(e) && !(e.ice > 0)); if (S.boss?.dead) S.boss = A.find((e) => KIND[e.k].boss) || null;
    for (const e of S.e) {
      if (e.sumT > 0 && (e.sumT -= dt) <= 0 || e.dead && e.sum) { if (e.sum > (e.sumAct ? 55 : 130) * might()) ev('num', { x: e.x, y: e.y, n: Math.round(e.sum), act: e.sumAct }); e.sum = 0; e.sumAct = 0; e.sumT = 0; }
      if (e.dead) { e.dead += dt; continue; }
      const K = KIND[e.k]; e.hit = Math.max(0, e.hit - dt * 6); e.age += dt; for (const s of ['slow', 'oil', 'wet', 'sour']) if (e[s] > 0) e[s] -= dt; e.chill = Math.max(0, e.chill - dt * 0.35); e.mv = 0;
      if (e.burn > 0) { e.burn -= dt; hurt(e, e.hot * dt, e.burnSrc, { soft: 1, tally: e.tally }); if (e.burn <= 0) { e.hot = 0; e.tally = null; } if (e.dead) continue; }
      if (e.kx || e.ky) { e.x += e.kx * dt; e.y = clamp(e.y + e.ky * dt, 12, LEN + 60); const q = Math.exp(-6 * dt); e.kx *= q; e.ky *= q; if (Math.abs(e.kx) + Math.abs(e.ky) < 1) e.kx = e.ky = 0; }
      if (inRiver(e)) { e.wet = 3.5; e.burn = 0; e.oil = 0; }
      if (e.ice > 0) { e.ice -= dt; continue; } if (e.stun > 0) { e.stun -= dt; continue; }
      const go = K.boss ? king(e, dt) : 1; e.fast = flags.some((b) => b !== e && hyp(b.x - e.x, b.y - e.y) < 105);
      let v = K.v * go * (e.slow > 0 ? 0.58 : 1) * (e.held > S.t ? 0.15 : 1) * (e.held2 > S.t ? 0.4 : 1) * (e.fast ? 1.45 : 1) * (inRiver(e) ? 0.45 : 1) * (e.y > 430 ? 2.1 : 1.08);
      if (e.dig > 0) { e.y -= 62 * dt; e.ph += dt * 8; e.mv = 1; if (e.y < 128) { e.dig = 0; e.stun = 0.5; ev('emerge', { x: e.x, y: e.y }); } continue; }
      if (e.k === 'hive') { e.act -= dt; if (e.act <= 3.6 && e.y < 470) { e.act = 7.4; ev('spawned', { x: e.x, y: e.y }); for (let i = 0; i < 3; i++) spawn('goblin', e.x + (i - 1) * 26, e.y - 16, { called: 1, hp: 34 * tough(), max: 34 * tough() }); } if (e.y < 450 && e.age < 26) v *= 0.05; }
      if (!K.air && !(e.held > S.t)) { // to the nearest bridge that stands, then back to one's own file
        let tx = e.file; if (e.y > RIVER.y + RIVER.h - 4) { let g = 1e9; for (const b of S.bridges) if (!b.down) { const d = Math.abs(b.x - e.x); if (d < g) { g = d; tx = e.y < 470 ? clamp(e.x, b.x - S.w + 8, b.x + S.w - 8) : e.file; } } }
        else if (e.y > RIVER.y - RIVER.h) tx = e.x; e.x += clamp(tx - e.x, -46 * dt, 46 * dt) * (e.slow > 0 ? 0.6 : 1);
      } else if (K.air) e.x += Math.sin(S.t * 1.7 + e.ph) * 22 * dt;
      if (e.y > (K.boss ? 46 : K.big ? 24 : 12)) { e.y -= v * dt; e.mv = v / K.v; e.ph += dt * 7 * Math.min(2.2, e.mv + 0.1) * Math.sqrt(K.v / 33); e.atk = 0; continue; }
      if (K.bomb) { wound(K.bomb, e.k); e.dead = 0.001; ev('bomb', { x: e.x, y: e.y }); continue; }
      e.atk += dt; wound(K.dps * dt * 0.34, e.k);
    }
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j]; if (a.dig > 0 || b.dig > 0 || !!KIND[a.k].air !== !!KIND[b.k].air) continue; const m = (a.r + b.r) * (a.held > S.t && b.held > S.t ? 0.5 : 0.8), dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > m || Math.abs(dy) > m) continue; const d = hyp(dx, dy) || 0.1; if (d >= m) continue; const q = (m - d) / d * 0.3, wa = b.r / (a.r + b.r), wb = 1 - wa; a.x -= dx * q * wa * 1.6; a.y -= dy * q * wa; b.x += dx * q * wb * 1.6; b.y += dy * q * wb; }
    for (const e of A) e.x = clamp(e.x, e.r, W - e.r);
    for (const h of guard()) if ((h.cd -= dt) <= 0) { const c = SELF[h.k](h); if (c > 0.3 || c < 0.12 || h.k === 'gun' && S.eye) { h.atk = 1; ev('shot', { k: h.k, x: h.x }); } h.cd = c; }
    for (const d of S.drones) drone(d, dt); for (const s of S.shots) fly(s, A, dt);
    for (const s of S.shots) if (s.t <= 0 && s.to) { s.to.due -= s.d; s.to = null; } S.shots = S.shots.filter((s) => s.t > 0); S.e = S.e.filter((e) => !(e.dead > 0.5));
  };
  function fly(s, A, dt) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; if (s.x < -10 || s.x > W + 10 || s.y > LEN + 20) { s.t = 0; return; }
    const L = hyp(s.vx, s.vy) * dt, ux = Math.cos(s.a), uy = Math.sin(s.a), touch = (e, r) => { const dx = e.x - s.x, dy = e.y - s.y, q = dx * ux + dy * uy; return q <= r && q >= -L - r && Math.abs(-dx * uy + dy * ux) <= r + 3; };
    if (s.aim?.prop && !s.turn) { const p = s.aim.prop; if (p.gone) { s.over = 0; s.aim = null; } else if (touch(p, 12)) { s.t = 0; p.hits = (p.hits || 0) + (s.k === 'slug' ? 1 : 3); if (p.hits >= 3) burst(p); return; } }
    if (s.over && (s.aim?.dead || s.aim?.prop?.gone)) s.over = 0;
    for (const e of A) {
      if (e.dead || !up(e) || s.hit.has(e) || s.over && e !== s.aim || !touch(e, e.r)) continue;
      s.hit.add(e); land(s, e); if (s.pierce-- > 0 && !(e.k === 'shield' && !s.ap)) continue; s.t = 0; return;
    }
  }
  function land(s, e) {
    const o = { act: s.act, tally: s.tally, hit: 1 }; if (s.to === e) { e.due -= s.d; s.to = null; }
    if (s.splash) { feed(e, 'ice', 0.12); ev('chill', { x: e.x, y: e.y, r: s.splash }); around(e.x, e.y, s.splash, (p) => { hurt(p, s.d * (p === e ? 1 : 0.6) * (p.k === 'shield' && p === e ? 0.5 : 1), s.src, o); cool(p, s.cold * (p === e ? 1.4 : 1)); }); return; }
    if (s.k === 'spit') { ev('puff', { x: e.x, y: e.y, r: 18 }); hurt(e, s.d, 'drone', o); heat(e, 9 * might(), 2.4, 'drone'); kindle(e.x, e.y, 14); feed(e, 'fire', 0.08); return; }
    if (s.k === 'chip') { ev('chill', { x: e.x, y: e.y, r: 18 }); hurt(e, s.d, 'drone', o); cool(e, 1.15, 'drone'); feed(e, 'ice', 0.08); return; }
    const stop = e.k === 'shield' && !s.ap && !(e.ice > 0 || e.stun > 0); ev(stop ? 'clang' : 'hit', { x: e.x, y: e.y }); hurt(e, s.d * (stop ? 0.22 : 1) * (s.cold && e.ice > 0 ? 1.6 : 1), s.src, { ...o, hard: s.act || s.src === 'gun' && e.ice > 0 });
  }
  function wound(d, k) { if (S.over || S.done) return; S.wall -= d * (1 + 0.1 * (grade - 1)); S.stat.lost[k] = (S.stat.lost[k] || 0) + d; ev('hurt', { d }); if (S.wall <= 0) { S.wall = 0; S.over = 'lost'; ev('lost'); } }
  return S;
}

// ---- players for the check: takes cards only; presses whatever is ready; waits for a crowd and for elements to meet; the same with a finger on the field
const take = (S) => { if (S.pause !== 'card') return false; let b = Math.floor(S.t * 31 + S.kills + S.seed) % S.offer.length; if (S.want) { const i = S.offer.findIndex((c) => S.want.includes(c.k) || S.want.includes(c.p)); if (i >= 0) b = i; } S.pick(b); return true; };
const smart = (S) => { if (take(S)) return; const near = S.e.filter((e) => !e.dead && e.y < 110).length, g = S.e.find((e) => !e.dead && e.y < 560 && !(e.dig > 0) && (e.k === 'banner' || e.k === 'hive')); if (g && !S.focus && near < 4) S.point(g.x, g.y + 10); if (!S.focus && near < 4) for (const p of S.props) { let n = 0; for (const e of S.e) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 80) n++; if (n >= 5) { S.point(p.x, p.y); break; } } calm(S); };
const calm = (S) => { if (S.seals < 1) return; let b = null, bv = 0; S.blows.forEach((_, i) => { if (!S.ready(i)) return; const p = S.spot(i); if (!p) return; const v = S.value(i, p.x, p.y); if (v > bv) { bv = v; b = [i, p.x, p.y]; } }); const low = S.e.filter((e) => !e.dead && e.y < 90).length, dome = S.e.some((e) => e.dome > 0); if (b && (low > 4 || dome || bv >= (S.seals >= S.cap ? 2 : 5))) S.strike(...b); };
export const PLAYERS = {
  none(S) { take(S); }, spam(S) { if (take(S) || S.seals < 1) return; for (let i = 0; i < 5; i++) { const j = (i + S.stat.blows) % 5; if (S.ready(j)) { S.strike(j); return; } } },
  plain(S) { if (!take(S)) calm(S); }, good: smart,
};
