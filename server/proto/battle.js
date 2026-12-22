// One full level, rules only (no pictures): x 0..390 across, y 0..600 up from the wall. The player gathers a squad of four out
// of six heroes, mages and machines alike; every hero shoots by himself and has one blow, paid with charges. What makes a run is
// how the elements meet on the same enemy (REACT), what the field offers (river, bridges, barrels, dry grass) and the enemies
// that ask for an answer of their own: a shield, a mole, a hive, a banner.
export const W = 390, LEN = 600, DT = 1 / 30, SEATS = [150, 240, 60, 330], RIVER = { y: 320, h: 22 }, FAR = 345, WAVES = 12, GRADES = 5;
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
export const HEROES = ['fire', 'gun', 'frost', 'tesla', 'oil', 'void'];
export const BLOW = {
  fire: { shape: 'ring', r: 82 }, gun: { shape: 'lane', w: 42 }, frost: { shape: 'ring', r: 96 },
  tesla: { shape: 'ring', r: 108 }, oil: { shape: 'band', h: 36 }, void: { shape: 'ring', r: 116 },
};
// what each hero may learn; `with` names those who make the most of it: the card says so when one of them is in the squad
export const PERKS = {
  fire: { trio: { with: ['oil'] }, wild: { with: ['oil', 'void'] }, shower: { with: ['frost'] }, white: { with: ['gun'] } },
  gun: { pierce: { with: ['void'] }, tracer: { with: ['oil'] }, second: { with: ['frost'] }, turret: { with: ['void', 'oil'] } },
  frost: { deep: { with: ['gun', 'tesla'] }, shards: { with: ['gun'] }, field: { with: ['tesla'] }, needles: { with: ['fire'] } },
  tesla: { fork: { with: ['frost'] }, daze: { with: ['oil'] }, ball: { with: ['void'] }, surge: { with: ['frost'] } },
  oil: { flasks: { with: ['fire'] }, acid: { with: ['gun'] }, keg: { with: ['fire', 'tesla'] }, tar: { with: ['fire', 'gun'] } },
  void: { pair: { with: ['fire'] }, heavy: { with: ['gun'] }, crush: { with: ['tesla'] }, giant: { with: ['fire', 'oil'] } },
};
export const TEAM = ['charge', 'mend', 'order', 'react'];
export const REACT = ['blast', 'steam', 'shatter', 'short'];
export const TUNE = { hp: 1, up: 0.3, up2: 0.024, many: 1, grow: 0.3, seal: 6.5, rest: 11, need: 9, needUp: 8, breath: 9, boss: 0.82, step: 0.09, mend: 3 };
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

export function makeBattle({ seed = 1, grade = 1, first = null } = {}) {
  const R = rng(seed * 7919 + 3), Q = TUNE, map = GROUND[Math.floor(R() * GROUND.length)];
  const S = { seed, grade, t: 0, wave: 0, wt: 0, rank: 1, xp: 0, need: Q.need, since: 0, rise: 0, e: [], shots: [], zones: [], ev: [], wall: 100, over: null, pause: null, offer: [], boss: null, done: 0, kills: 0, seals: 3, cap: 3, mana: 0,
    heroes: [], team: {}, focus: null, picks: 0, taken: [], props: [], w: map.w, bridges: map.bridges.map((x) => ({ x, hp: 3, down: 0 })), grass: map.grass.map(([x, y, r]) => ({ x, y, r, dry: 1, t: 0 })),
    stat: { by: {}, lost: {}, react: { blast: 0, steam: 0, shatter: 0, short: 0 }, blows: 0, best: 0, all: 0 } };
  const waves = script(R, grade), seen = {}; let id = 1, later = [], queue = [], gate = 0;
  const ev = (type, o = {}) => S.ev.push({ type, ...o }), at = (t, f) => later.push({ at: S.t + t, f });
  const mix = (l) => l.map((v) => [R(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  const tough = () => Q.hp * (0.62 + 0.38 * Math.min(1, S.t / 40)) * (1 + Q.up * (S.wave - 1) + Q.up2 * (S.wave - 1) ** 2) * (1 + Q.step * (grade - 1)), might = () => Math.max(1, 1 + 0.27 * (S.wave - 1));
  const hero = (k) => S.heroes.find((h) => h.k === k), has = (k, p) => !!hero(k)?.perks.includes(p), pw = (h) => 1 + Q.grow * h.perks.length + 0.1 * (S.rank - 1);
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
    if (S.focus?.e === e) d *= S.team.order ? 2.1 : 1.6;
    if (o.react && S.team.react) d *= 1.5;
    const real = Math.min(d, e.hp); e.hp -= d; if (!o.soft) e.hit = 1; S.stat.by[src] = (S.stat.by[src] || 0) + real; S.stat.all += real;
    e.sum = (e.sum || 0) + d; e.sumAct ||= o.act || o.react; if (!(e.sumT > 0)) e.sumT = 0.35;
    if (e.hp > 0) return;
    e.dead = 0.001; S.kills++; if (!S.done) S.xp += KIND[e.k].xp * (e.called ? 0.3 : 1); if (o.tally) S.stat.best = Math.max(S.stat.best, ++o.tally.n);
    ev('dead', { x: e.x, y: e.y, k: e.k, v: e.id % 3, ice: e.ice > 0, src });
    const { x, y } = e;
    if (e.ice > 0) at(0.05, () => { told('shatter', e); const r = has('frost', 'shards') ? 82 : 54; ev('shards', { x, y, r }); around(x, y, r, (p) => { hurt(p, 26 * might(), 'frost', { react: 1, hit: 1 }); cool(p, 0.5); }); });
    if (e.burn > 0 && has('fire', 'wild')) around(x, y, 54, (p) => { if (!(p.burn > 0.5)) heat(p, e.hot, 2.6, 'fire'); });
    if (o.zap && has('tesla', 'surge')) at(0.08, () => { ev('pop', { x, y, r: 48 }); around(x, y, 48, (p) => hurt(p, 20 * might(), 'tesla', { react: 1 })); });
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
    hurt(e, d * (wet ? 1.4 : 1) * (e.k === 'shield' ? 1.4 : 1), src, { ...o, zap: 1 }); if (has('tesla', 'daze')) stun(e, 0.4);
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
  const aim = (x, f = () => 0) => {
    const F = close() ? null : S.focus; if (F?.e && !F.e.dead && up(F.e)) return F.e; if (F?.p && !F.p.gone) return { ...F.p, prop: F.p, r: 12, due: 0 };
    let b = null, bq = 1e9; each((e) => { if (e.y > FAR || !up(e) || e.due >= e.hp) return; const q = e.y + Math.abs(e.x - x) * 0.4 - (e.k === 'bomber' && e.y < 130 ? 160 : 0) + f(e); if (q < bq) { bq = q; b = e; } }); return b;
  };
  const crowd = (x, y, r, f = () => 1) => { let n = 0; around(x, y, r, (e) => { if (up(e)) n += weight(e) * f(e); }); return n; };
  const thick = (r, f = () => 1, far = FAR) => { const F = close() ? null : S.focus; if (F?.e && !F.e.dead && up(F.e)) return F.e; if (F?.p && !F.p.gone) return F.p; let b = null, bq = 0; each((e) => { if (e.y > far || !up(e)) return; const n = crowd(e.x, e.y, r, f) * (1.3 - 0.6 * e.y / LEN); if (n > bq) { bq = n; b = e; } }); return b; };
  const pace = (e) => (e.k === undefined || e.stun > 0 || e.ice > 0 || e.y < 16 ? 0 : (KIND[e.k]?.v || 0) * (e.mv || 0));
  function shoot(x, b, o) {
    const y = 40, over = S.focus && (S.focus.e === b || b.prop), ty = b.y - pace(b) * hyp(b.x - x, b.y - y) / o.v, a = Math.atan2(ty - y, b.x - x) + (o.turn || 0);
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

  // ---- the six: what each does by himself; returns the seconds till the next time
  const SELF = {
    fire(h) {
      const b = aim(h.x, (e) => (e.burn > 0.8 ? 90 : 0) - (e.oil > 0 ? 80 : 0)); if (!b) return 0.15; const n = has('fire', 'trio') ? 3 : 1;
      for (let i = 0; i < n; i++) shoot(h.x, b, { k: 'ball', v: 390, d: (n > 1 ? 19 : 27) * pw(h), splash: 38, src: 'fire', turn: i ? (i === 1 ? -0.2 : 0.2) : 0 }); return 1.05;
    },
    gun(h) { // short bursts; a shield stops them
      const b = aim(h.x, (e) => (e.ice > 0 ? -70 : 0) + (e.k === 'shield' && !has('gun', 'pierce') ? 60 : 0)); if (!b) return 0.12; h.n++;
      shoot(h.x + (h.n % 2 ? 4 : -4), b, { k: 'slug', v: 720, d: 9.5 * pw(h), pierce: has('gun', 'pierce') ? 1 : 0, ap: has('gun', 'pierce'), tracer: has('gun', 'tracer') && h.n % 3 === 0, src: 'gun' });
      if (has('gun', 'second')) { const c = aim(h.x, (e) => (e === b ? 300 : 0) + R() * 120); if (c && !c.prop) shoot(h.x + 8, c, { k: 'slug', v: 720, d: 6.5 * pw(h), pierce: has('gun', 'pierce') ? 1 : 0, ap: has('gun', 'pierce'), src: 'gun' }); }
      return h.n % 8 ? 0.13 : 0.62;
    },
    frost(h) { const b = thick(44, (e) => (e.ice > 0 ? 0.2 : e.wet > 0 ? 1.8 : 1)); if (!b) return 0.2; h.n++; const n = has('frost', 'needles') ? 3 : 1; for (let i = 0; i < n; i++) shoot(h.x, b.k === 'keg' ? { ...b, prop: b, r: 12, due: 0 } : b, { k: 'ice', v: 440, d: (n > 1 ? 13 : 20) * pw(h), splash: n > 1 ? 30 : 44, cold: 1.05, src: 'frost', turn: i ? (i === 1 ? -0.17 : 0.17) : 0 }); return 1.25; },
    tesla(h) { const b = aim(h.x, (e) => (e.wet > 0 || e.ice > 0 ? -120 : 0) - (e.k === 'shield' ? 50 : 0)); if (!b) return 0.2; chain(h.x, 60, b, has('tesla', 'fork') ? 7 : 4, 21 * pw(h), 'tesla'); return 1.2; },
    oil(h) { const b = thick(46, (e) => (e.oil > 0 ? 0.4 : KIND[e.k].air ? 0.3 : 1)); if (!b) return 0.2; const n = has('oil', 'flasks') ? 2 : 1; for (let i = 0; i < n; i++) { const x = clamp(b.x + (i ? (R() < 0.5 ? -62 : 62) : 0), 16, W - 16), y = clamp(b.y - pace(b) * 0.7, 22, LEN - 20); ev('lob', { x0: h.x, x, y }); at(0.6, () => spill(x, y, h)); } h.n++; if (has('oil', 'keg') && h.n % 5 === 0 && S.props.length < 6) at(0.3, () => { const e = thick(70); if (e) drop(clamp(e.x + (R() - 0.5) * 60, 20, W - 20), clamp(e.y - 70, 60, 420)); }); return 1.9; },
    void(h) { const n = has('void', 'pair') ? 2 : 1, b = thick(60, (e) => (KIND[e.k].big ? 0.3 : 1)); if (!b) return 0.2; for (let i = 0; i < n; i++) S.zones.push({ k: 'orb', x: h.x, y: 44, tx: clamp(b.x + (i ? (b.x > 195 ? -110 : 110) : 0), 20, W - 20), v: 150, r: 46, t: 3.2, d: 9 * pw(h), src: 'void' }); return 2.7; },
  };
  function spill(x, y, h) { ev('splash', { x, y }); around(x, y, 42, (e) => { hurt(e, 13 * pw(h), 'oil'); oily(e); }); S.zones.push({ k: 'oil', x, y, r: 38, t: 5, src: 'oil' }); feed({ x, y }, 'oil', 0.2); }
  const oily = (e) => { if (KIND[e.k].air || !up(e)) return; if (e.burn > 0) { e.burn = 0.4; e.oil = 1; heat(e, 10 * might(), 2, 'oil'); return; } e.oil = 5; if (has('oil', 'acid')) e.sour = 5; if (!steady(e)) e.slow = Math.max(e.slow, 0.8); };

  // ---- the blows
  const CAST = {
    fire(x, y, m, o) { const n = has('fire', 'shower') ? 4 : 1; for (let i = 0; i < n; i++) { const tx = clamp(x + (i ? Math.cos(i * 2.1) * 80 : 0), 12, W - 12), ty = clamp(y + (i ? Math.sin(i * 2.1) * 66 : 0), 20, LEN - 10), r = i ? 56 : 82; at(i * 0.25, () => ev('meteor', { x: tx, y: ty, big: !i })); at(0.65 + i * 0.25, () => { blast(tx, ty, r, (i ? 60 : 125) * m, 'fire', { ...o, heat: 1, push: 14, heavy: i ? 1 : 2, big: !i }); S.zones.push({ k: 'blaze', x: tx, y: ty, r: r * 0.6, t: 3.5, d: 12 * m, src: 'fire', act: 1, tally: o.tally }); feed({ x: tx, y: ty }, 'fire', 0.7); }); } },
    gun(x, y, m, o, h) { const c = Math.atan2(Math.max(20, y - 40), x - h.x); S.zones.push({ k: 'hail', x: h.x, y: 40, a: c, t: 3.2, d: 15 * m, src: 'gun', tally: o.tally, tick: 0, n: 0 }); if (has('gun', 'turret')) S.zones.push({ k: 'turret', x: clamp(x, 24, W - 24), y: clamp(y - 60, 60, 260), t: 13, d: 11 * m, src: 'gun', tick: 0.6, tally: o.tally }); },
    frost(x, y, m, o) { ev('nova', { x, y, r: 96 }); feed({ x, y }, 'ice', 1); around(x, y, 96, (e) => { hurt(e, 34 * m, 'frost', o); if (e.burn > 0) cool(e, 1); else freeze(e, has('frost', 'deep') ? 4.35 : 2.9); }); for (const e of S.e) if (e.dig > 0 && hyp(e.x - x, e.y - y) < 96) { e.dig = 0; freeze(e, 2.9); ev('unearth', { x: e.x, y: e.y }); } if (has('frost', 'field')) S.zones.push({ k: 'rime', x, y, r: 88, t: 6.5, src: 'frost', tally: o.tally }); },
    tesla(x, y, m, o) { for (let i = 0; i < 13; i++) at(i * 0.15, () => { const l = []; around(x, y, 108, (e) => { if (up(e)) l.push(e); }); const e = l[Math.floor(R() * l.length)], px = e ? e.x : x + (R() - 0.5) * 150, py = e ? e.y : y + (R() - 0.5) * 120; ev('sky', { x: px, y: py }); feed({ x: px, y: py }, 'volt', 0.15); for (const p of S.props) if (!p.gone && hyp(p.x - px, p.y - py) < 34) burst(p); around(px, py, 32, (p) => { zap(p, 32 * m, 'tesla', o); stun(p, 0.3); }); }); if (has('tesla', 'ball')) S.zones.push({ k: 'spark', x, y: Math.max(40, y - 50), t: 7, d: 14 * m, src: 'tesla', tick: 0, tally: o.tally }); },
    oil(x, y, m, o) { ev('wave', { y }); S.zones.push({ k: 'oil', band: 1, x: W / 2, y, h: 36, r: 60, t: 9, src: 'oil', act: 1, tally: o.tally }); each((e) => { if (Math.abs(e.y - y) < 44 && !KIND[e.k].air) { hurt(e, 22 * m, 'oil', o); oily(e); } }); feed({ x, y }, 'oil', 0.6); },
    void(x, y, m, o) { const big = has('void', 'giant'); S.zones.push({ k: 'hole', x, y, r: big ? 146 : 116, t: big ? 5.2 : 4, m, fed: {}, tick: 0, src: 'void', tally: o.tally }); ev('hole', { x, y }); },
  };
  S.ready = (i) => { const h = S.heroes[i]; return !!h && !S.over && !S.pause && S.seals > 0 && gate <= 0 && !(h.rest > 0); };
  const hits = (h, x, y, f) => { const B = BLOW[h.k]; if (B.shape === 'ring') around(x, y, B.r, f); else if (B.shape === 'band') each((e) => { if (Math.abs(e.y - y) < B.h + 8) f(e); }); else { const a = Math.atan2(Math.max(20, y - 40), x - h.x), c = Math.cos(a), n = Math.sin(a); each((e) => { const dx = e.x - h.x, dy = e.y - 40; if (dx * c + dy * n > 0 && Math.abs(-dx * n + dy * c) < B.w) f(e); }); } };
  // how much a blow would do here: a crowd counts, and more so if the elements would meet
  const LIKE = { fire: (e) => (e.oil > 0 ? 1.8 : e.ice > 0 ? 1.4 : e.burn > 0 ? 0.8 : 1), gun: (e) => (e.ice > 0 ? 1.7 : e.k === 'shield' ? 0.6 : 0.8) * (e.held > S.t ? 1.5 : 1), frost: (e) => (e.ice > 0 ? 0.1 : steady(e) ? 0.3 : e.wet > 0 ? 1.4 : 1), tesla: (e) => (e.wet > 0 || e.ice > 0 ? 1.8 : 0.9), oil: (e) => (KIND[e.k].air ? 0.2 : e.oil > 0 ? 0.3 : e.burn > 0 ? 1.5 : 0.85), void: (e) => (KIND[e.k].big || steady(e) ? 0.3 : 1.05) };
  S.value = (i, x, y) => { const h = S.heroes[i]; let v = 0; hits(h, x, y, (e) => { if (e.y < LEN - 15) v += weight(e) * (up(e) ? LIKE[h.k](e) : h.k === 'frost' || h.k === 'fire' ? 1.5 : 0) * (e.dome > 0 ? 2 : 1); }); if (h.k !== 'void') for (const z of S.zones) if (z.k === 'hole' && z.t > 0.8 && hyp(z.x - x, z.y - y) < 80) v *= 1.5; if (h.k === 'fire') for (const p of S.props) if (hyp(p.x - x, p.y - y) < 82) v += crowd(p.x, p.y, 80) * 0.6; return v; };
  S.spot = (i) => { let b = null, bq = 0; const F = S.focus, put = (x, y, q = 1) => { const v = S.value(i, x, y) * q * (1.15 - 0.4 * y / LEN); if (v > bq) { bq = v; b = { x, y, v }; } }; if (F?.e && !F.e.dead && up(F.e)) put(F.e.x, F.e.y, 1.6); if (F?.p && !F.p.gone && S.heroes[i].k === 'fire') return { x: F.p.x, y: F.p.y, v: 5 }; each((e) => { if (e.y < 440) put(e.x, Math.max(26, e.y - pace(e) * (S.heroes[i].k === 'fire' ? 0.65 : 0))); }); return b; };
  S.strike = (i, x, y) => {
    if (!S.ready(i)) { const h = S.heroes[i]; if (h && !S.over && !S.pause) ev(S.seals <= 0 ? 'dry' : 'tired', { i }); return false; }
    if (x === undefined) { const p = S.spot(i); if (!p) { ev('nobody'); return false; } ({ x, y } = p); }
    x = clamp(x, 10, W - 10); y = clamp(y, 24, LEN - 16); const h = S.heroes[i], T = { n: 0 }; S.seals--; gate = 0.3; h.rest = Q.rest; h.atk = 1; S.stat.blows++; S.lastT = S.t; ev('blow', { k: h.k, i, x, y });
    CAST[h.k](x, y, might() * (1 + 0.16 * h.perks.length), { act: 1, tally: T }, h); at(3.5, () => { if (T.n > 7) ev('tally', { n: T.n }); }); return true;
  };
  // a tap on the field: everyone turns on that enemy or that barrel
  S.point = (x, y) => {
    let b = null, bq = 34; each((e) => { const q = hyp(e.x - x, e.y + e.r * 0.8 - y) - (e.k === 'goblin' ? 0 : 14); if (up(e) && e.y < LEN && q < bq) { bq = q; b = { e }; } }); for (const p of S.props) { const q = hyp(p.x - x, p.y + 8 - y) - 10; if (!p.gone && q < bq) { bq = q; b = { p }; } }
    if (!b) return false; S.focus = { ...b, t: b.p ? 3 : 6 }; for (const h of S.heroes) h.cd = Math.min(h.cd, 0.25); ev('focus', { x: (b.e || b.p).x, y: (b.e || b.p).y }); return true;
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
        if (z.tick <= 0) { z.tick = 0.25; const f = z.fed; around(z.x, z.y, z.r * 0.62, (e) => { hurt(e, 5 * z.m, 'void', o); if (f.fire > 0.3) { hurt(e, 9 * z.m * f.fire, 'fire', o); heat(e, 12 * z.m, 2.5, 'fire', o); } if (f.oil > 0.3 && !(f.fire > 0.3)) oily(e); if (f.ice > 0.3) cool(e, 0.7); if (f.volt > 0.3) zap(e, 6 * z.m * f.volt, 'tesla', { ...o, short: R() < 0.6 }); }); if (f.volt > 0.3) { const l = []; around(z.x, z.y, z.r, (e) => l.push(e)); const e = l[Math.floor(R() * l.length)]; if (e) ev('bolt', { pts: [[z.x, z.y], [e.x, e.y]], thin: 1 }); } }
        if (z.t <= 0 && has('void', 'crush')) blast(z.x, z.y, 88, 80 * z.m, 'void', { act: 1, push: 12, tally: z.tally, big: 1 });
      } else if (z.k === 'hail') { if (z.tick <= 0) { z.tick = 0.055; z.n++; const a = z.a + Math.sin(z.n * 0.5) * 0.11 + (R() - 0.5) * 0.05; S.shots.push({ x: z.x, y: z.y, a, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, t: 1.2, hit: new Set(), pierce: has('gun', 'pierce') ? 3 : 1, ap: has('gun', 'pierce'), k: 'slug', act: 1, d: z.d, src: 'gun', tally: z.tally, tracer: has('gun', 'tracer') && z.n % 3 === 0 }); const h = hero('gun'); if (h) h.atk = 1; } }
      else if (z.k === 'turret') { if (z.tick <= 0) { z.tick = 0.17; let b = null, bq = 230; each((e) => { const g = hyp(e.x - z.x, e.y - z.y); if (up(e) && g < bq) { bq = g; b = e; } }); if (b) { const a = Math.atan2(b.y - z.y, b.x - z.x); z.a = a; z.shot = S.t; S.shots.push({ x: z.x, y: z.y + 6, a, vx: Math.cos(a) * 680, vy: Math.sin(a) * 680, t: 0.5, hit: new Set(), pierce: 0, k: 'slug', ap: has('gun', 'pierce'), tracer: has('gun', 'tracer') && R() < 0.3, d: z.d, src: 'gun', tally: z.tally }); } } }
      else if (z.k === 'spark') { z.y += 13 * dt; z.x = clamp(z.x + Math.sin(S.t * 2) * 30 * dt, 20, W - 20); if (z.tick <= 0) { z.tick = 0.4; const l = []; around(z.x, z.y, 92, (e, d) => { if (up(e)) l.push([d, e]); }); l.sort((a, b) => a[0] - b[0]); for (const [, e] of l.slice(0, 4)) { ev('bolt', { pts: [[z.x, z.y + 12], [e.x, e.y]], thin: 1 }); zap(e, z.d, 'tesla', { act: 1, tally: z.tally }); } } }
    }
    S.zones = S.zones.filter((z) => z.t > 0);
  }

  // ---- the king: calls his own, then shuts himself under a dome that only blows and reactions crack; cracked, he is soft
  function king(e, dt) {
    e.act -= dt; if (e.soft > 0) e.soft -= dt; if (e.stagger > 0) { e.stagger -= dt; return 0; }
    if (e.act <= 0) { e.turn = (e.turn || 0) + 1; e.act = 10; e.show = 1; if (e.turn % 2) { ev('roar', { x: e.x, y: e.y }); for (let i = 0; i < 6; i++) spawn('goblin', e.x + (i - 2.5) * 32, e.y + 20 + (i % 2) * 20, { called: 1 }); } else { e.dome = 3 + (grade > 2 ? 1 : 0); ev('dome', { x: e.x, y: e.y }); } }
    if (e.dome > 0 && e.act <= 0.5) { e.hp = Math.min(e.max, e.hp + e.max * 0.04); e.dome = 0; ev('healed', { x: e.x, y: e.y }); }
    if (e.show > 0) e.show -= dt; return e.dome > 0 ? 0.35 : 1;
  }

  // ---- the cards. The first asks who begins; then newcomers at 2, 4 and 7, always out of those not yet on the wall
  const JOIN = [1, 2, 4, 7];
  const fits = (k, p) => PERKS[k][p].with.filter((w) => hero(w));
  function makeOffer() {
    const n = S.picks + 1, left = HEROES.filter((k) => !hero(k)); if (JOIN.includes(n) && S.heroes.length < 4) return mix(left).slice(0, 3).map((k) => ({ t: 'hero', k }));
    const all = S.heroes.map((h) => mix(Object.keys(PERKS[h.k]).filter((p) => !h.perks.includes(p))).sort((a, b) => fits(h.k, b).length - fits(h.k, a).length || R() - 0.5).map((p) => ({ t: 'perk', k: h.k, p, fits: fits(h.k, p) }))).filter((l) => l.length), out = [];
    const team = mix(TEAM.filter((p) => !S.team[p] && (p !== 'mend' || S.wall < 75))); const seats = mix(all); for (let i = 0; i < 4; i++) for (const l of seats) if (l[i] && out.length < 3) out.push(l[i]);
    if (team.length && (n % 3 === 0 || out.length < 3)) out.splice(Math.min(2, out.length), 1, { t: 'team', p: S.wall < 45 && team.includes('mend') ? 'mend' : team[0] });
    return mix(out);
  }
  function recruit(k) { const h = { k, x: SEATS[S.heroes.length], cd: 0.4, rest: 0, perks: [], atk: 0, n: 0, since: S.t }; S.heroes.push(h); ev('joined', { x: h.x, k }); }
  S.pick = (i) => {
    const c = S.offer[i]; if (!c) return; S.offer = []; S.pause = null; S.picks++; S.taken.push(c);
    if (c.t === 'hero') recruit(c.k); else if (c.t === 'perk') { const h = hero(c.k); h.perks.push(c.p); ev('grown', { x: h.x, k: h.k }); } else { S.team[c.p] = 1; if (c.p === 'charge') S.cap = 4; if (c.p === 'mend') S.wall = Math.min(100, S.wall + 45); ev('team', { p: c.p }); }
  };
  if (first) { recruit(first); S.picks = 1; } else { S.offer = makeOffer(); S.pause = 'card'; }
  const breath = () => (S.rank < 2 ? 4 : Q.breath);   // the second hero comes before the first hard wave
  S.fill = () => (S.rise ? 1 : Math.min(1, S.xp / S.need, S.since / breath())); S.progress = () => (S.wave - 1 + Math.min(1, S.wt / 22)) / WAVES;
  S.canGrow = () => S.heroes.some((h) => h.perks.length < 4) || TEAM.some((p) => !S.team[p]);
  function nextWave() {
    S.wave++; S.wt = 0; if (S.wave > 1) S.wall = Math.min(100, S.wall + Q.mend); const w = waves[S.wave - 1]; S.name = w.name; queue = w.list.map((g) => ({ ...g })); ev('wave!', { name: w.name, n: S.wave });
    const want = (S.wave % 2 ? 2 : 1) - (grade >= 3 ? 1 : 0), L = S.props.length; for (let i = L; i < Math.min(4, L + want); i++) { const b = S.bridges[(i + S.wave) % S.bridges.length]; at(0.5 + i * 0.5, () => drop(clamp(b.x + (R() - 0.5) * 50, 24, W - 24), RIVER.y + (R() < 0.6 ? 1 : -1) * (48 + R() * 30))); }
  }
  nextWave();

  // ---- one step
  S.step = () => {
    if (S.over || S.pause) return; const dt = DT; S.t += dt; S.wt += dt; gate -= dt; S.since += dt;
    const due = later.filter((l) => l.at <= S.t); later = later.filter((l) => l.at > S.t); for (const l of due) if (!S.over) l.f();
    if (S.seals < S.cap) { S.mana += dt / (S.team.charge ? Q.seal * 0.7 : Q.seal); if (S.mana >= 1) { S.mana = 0; S.seals++; ev('seal'); } } else S.mana = 0;
    if (S.focus && ((S.focus.t -= dt) <= 0 || S.focus.e?.dead || S.focus.p?.gone)) S.focus = null;
    for (const h of S.heroes) { h.rest = Math.max(0, h.rest - dt); h.atk = Math.max(0, h.atk - dt * 4); }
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
      if (e.burn > 0) { e.burn -= dt; hurt(e, e.hot * dt * (has('fire', 'white') ? (K.big ? 2.6 : 1.5) : 1), e.burnSrc, { soft: 1, tally: e.tally }); if (e.burn <= 0) { e.hot = 0; e.tally = null; } if (e.dead) continue; }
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
    for (const h of S.heroes) if ((h.cd -= dt) <= 0) { const c = SELF[h.k](h); if (c > 0.3 || c === 0.13) { h.atk = 1; ev('shot', { k: h.k, x: h.x }); } h.cd = c; }
    for (const s of S.shots) fly(s, A, dt);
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
    if (s.splash) { feed(e, s.k === 'ice' ? 'ice' : 'fire', 0.12); ev(s.k === 'ice' ? 'chill' : 'puff', { x: e.x, y: e.y, r: s.splash }); around(e.x, e.y, s.splash, (p) => { hurt(p, s.d * (p === e ? 1 : 0.6) * (p.k === 'shield' && p === e ? 0.5 : 1), s.src, o); if (s.k === 'ice') cool(p, s.cold * (p === e ? 1.4 : 1)); else heat(p, 9 * pw(hero('fire') || { perks: [] }), 2.6, 'fire'); }); if (s.k === 'ball') kindle(e.x, e.y, s.splash * 0.6); return; }
    const stop = e.k === 'shield' && !s.ap && !(e.ice > 0 || e.stun > 0); ev(stop ? 'clang' : 'hit', { x: e.x, y: e.y }); hurt(e, s.d * (stop ? 0.22 : 1), s.src, { ...o, hard: s.act }); if (s.tracer) { heat(e, 8 * might(), 2, 'gun'); kindle(e.x, e.y, 10); }
  }
  function wound(d, k) { if (S.over || S.done) return; S.wall -= d * (1 + 0.1 * (grade - 1)); S.stat.lost[k] = (S.stat.lost[k] || 0) + d; ev('hurt', { d }); if (S.wall <= 0) { S.wall = 0; S.over = 'lost'; ev('lost'); } }
  return S;
}

// ---- players for the check: takes cards only; presses whatever is ready; waits for a crowd and for elements to meet; the same without aimed taps
const take = (S) => { if (S.pause !== 'card') return false; let b = Math.floor(S.t * 31 + S.kills + S.seed) % S.offer.length; if (S.want) { const i = S.offer.findIndex((c) => c.t === 'hero' && S.want.includes(c.k)); if (i >= 0) b = i; } S.pick(b); return true; };
const smart = (S) => { if (take(S)) return; const g = S.e.find((e) => !e.dead && e.y < 560 && !(e.dig > 0) && (e.k === 'banner' || e.k === 'hive')); const near = S.e.filter((e) => !e.dead && e.y < 110).length; if (g && !S.focus && near < 4) S.point(g.x, g.y + 10); if (!S.focus && near < 4) for (const p of S.props) { let n = 0; for (const e of S.e) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 80) n++; if (n >= 5) { S.point(p.x, p.y); break; } } calm(S); };
const calm = (S) => { if (S.seals < 1) return; let b = null, bv = 0; S.heroes.forEach((h, i) => { if (!S.ready(i)) return; const p = S.spot(i); if (!p) return; const v = S.value(i, p.x, p.y); if (v > bv) { bv = v; b = [i, p.x, p.y]; } }); const low = S.e.filter((e) => !e.dead && e.y < 90).length, dome = S.e.some((e) => e.dome > 0); if (b && (low > 4 || dome || bv >= (S.seals >= S.cap ? 2 : 5))) S.strike(...b); };
export const PLAYERS = {
  none(S) { take(S); }, spam(S) { if (take(S) || S.seals < 1) return; for (let i = 0; i < S.heroes.length; i++) { const j = (i + S.stat.blows) % S.heroes.length; if (S.ready(j)) { S.strike(j); return; } } },
  plain(S) { if (!take(S)) calm(S); }, good: smart,
};
