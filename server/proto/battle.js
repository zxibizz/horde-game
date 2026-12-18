// Prototype: three levels, each with its own defender. He begins alone; archers come to the passages, heroes to the side towers.
// The horde comes without a break and the chief walks at its end. Kills give experience; at every level a card. Everyone
// shoots by himself; up to six blows, paid with seals that come back with time. The rules only, no pictures: x 0..390
// across, y up from the wall.
export const W = 390, LEN = 600, DT = 1 / 30, HERO = 194, TOWER = [37, 348], STAGES = 12;
export const passOf = (n) => (n < 1 ? [] : n < 3 ? [115, 273] : n < 5 ? [97, 139, 250, 292] : [86, 113, 140, 247, 274, 301]);
export const KIND = {
  goblin: { hp: 60, v: 40, r: 13, dps: 2 },
  armor: { hp: 190, v: 36, r: 15, dps: 4 },
  runner: { hp: 105, v: 72, r: 15, dps: 4 },
  bat: { hp: 75, v: 52, r: 13, dps: 3, air: 1 },
  bomber: { hp: 120, v: 44, r: 14, dps: 0, bomb: 14 },
  shaman: { hp: 330, v: 27, r: 15, dps: 3 },
  troll: { hp: 1500, v: 23, r: 30, dps: 10, big: 1 },
  boss: { hp: 15000, v: 13, r: 46, dps: 24, big: 1, boss: 1 },
  ram: { hp: 14500, v: 9, r: 50, dps: 24, big: 1, boss: 1 },
  witch: { hp: 12000, v: 13, r: 42, dps: 24, big: 1, boss: 1 },
};
// what a blow covers: a ring round the point, a band across the field, a lane through the point, or everybody
export const BLOW = {
  fwall: { shape: 'band', h: 34 }, meteor: { shape: 'ring', r: 94 }, twister: { shape: 'ring', r: 62 },
  rain: { shape: 'ring', r: 90 }, rage: { shape: 'all' }, lance: { shape: 'lane', w: 34 },
  orb: { shape: 'ring', r: 84 }, magnet: { shape: 'ring', r: 122 }, burst: { shape: 'all' },
  volley: { shape: 'all' }, fire: { shape: 'band', h: 34 }, storm: { shape: 'ring', r: 120 }, frost: { shape: 'ring', r: 94 },
  pylon: { shape: 'ring', r: 64 }, tinker: { shape: 'ring', r: 92 }, druid: { shape: 'all' },
};
export const SLOTS = ['left', 'h1', 'h2', 'h3', 'wall', 'right'];   // as the buttons stand
// the two ways of each hero are a and b, as in the drawings; a blow grows by its forms; mates are those who may stand on a side tower
export const LEVELS = [
  { id: 'fire', hero: 'fire', place: 0, chief: 'boss', skills: ['fwall', 'meteor', 'twister'], forms: { fwall: ['twowalls'], meteor: ['embers', 'rock'], twister: ['pair', 'eater'] }, mates: ['pylon', 'tinker', 'druid', 'storm'], wall: ['flame', 'heavy', 'twin'] },
  { id: 'archer', hero: 'archer', place: 1, chief: 'ram', skills: ['rain', 'rage', 'lance'], forms: { rain: ['downpour'], rage: ['through', 'breath'], lance: ['fan', 'plough'] }, mates: ['druid', 'frost', 'fire', 'tinker'], wall: ['flame', 'rime', 'heavy'] },
  { id: 'storm', hero: 'storm', place: 2, chief: 'witch', skills: ['orb', 'magnet', 'burst'], forms: { orb: ['twoorbs'], magnet: ['clap', 'cage'], burst: ['pass', 'echo'] }, mates: ['pylon', 'frost', 'fire', 'tinker'], wall: ['spark', 'rime', 'heavy'] },
];
export const WAYS = { pylon: ['sweep', 'prism', 'melt'] };
// experience: what each is worth, and how much the next level asks for. The first ones come within seconds
export const XP = { goblin: 1, bat: 1.3, runner: 2, bomber: 2, armor: 3, shaman: 4, troll: 14, boss: 0, ram: 0, witch: 0 }, NEED = (n) => Math.round(14 + 5 * (n - 1) + 0.5 * (n - 1) ** 2), BREATH = 7;   // no sooner than this after the last card: time to see what it has changed
// the horde in twelve stages, each harder, one right after another: second, how many of whom, where (left, centre, right). g goblin, f bat, v rider, b bomber, a armour, s shaman, t troll, K chief
const WHO = { g: 'goblin', f: 'bat', v: 'runner', b: 'bomber', a: 'armor', s: 'shaman', t: 'troll' };
const SCORE = {
  fire: [
    '0 14g c; 8 12g l; 15 16g r', '0 18g l; 8 5v r; 14 22g c', '0 8a c; 7 18g r; 15 6v l; 17 14g c', '0 24g c; 1 1s c; 10 12a c; 17 18g l',
    '0 12f l; 5 24g r; 12 5b c; 18 24g l', '0 1t l; 2 18g r; 12 1t r; 16 26g c', '0 14a c; 1 1s c; 9 30g l; 17 6b r; 20 18g c', '0 26g r; 6 14f c; 13 10v l; 19 30g c',
    '0 2t c; 4 2s c; 11 30g l; 19 16a c', '0 34g c; 8 8b l; 9 8b r; 17 34g c', '0 18a c; 2 2s c; 10 3t c; 18 36g r; 23 14v l', '0 1K c; 6 24g l; 15 24g r; 24 16a c; 33 30g c; 42 10b l',
  ],
  archer: [
    '0 12g c; 7 8f l; 14 16g r', '0 5v r; 6 18g l; 14 9f c', '0 20g c; 8 4b l; 12 4b r; 17 16g c', '0 8a c; 1 1s c; 9 10f r; 17 7v l',
    '0 1t c; 3 16g l; 11 14f r; 17 16g c', '0 12v l; 6 24g c; 13 7b r; 19 16f l', '0 12a c; 1 2s c; 10 26g r; 18 12v l', '0 22f c; 7 1t l; 8 1t r; 17 26g c',
    '0 14v r; 6 14v l; 13 10b c; 19 28g c', '0 16a c; 2 2s c; 9 24f c; 17 30g l', '0 2t c; 4 16v r; 11 2s c; 12 34g c; 20 14b l', '0 1K c; 7 20f l; 15 16v r; 24 12a c; 25 2s c; 35 28g c; 43 18f r',
  ],
  storm: [
    '0 10g l; 1 10g r; 12 16g c', '0 12f c; 7 14g l; 8 14g r', '0 8a c; 9 18g l; 15 12f r', '0 1s l; 1 16g l; 2 1s r; 3 16g r; 14 10a c',
    '0 8v l; 1 8v r; 10 26g c; 18 14f c', '0 1t c; 2 2s c; 11 20g l; 12 20g r', '0 16a c; 8 22f l; 16 7b c; 19 20g r', '0 14v c; 6 12a c; 7 2s c; 16 32g c',
    '0 1t l; 1 1t r; 9 26f c; 17 30g c', '0 20a c; 2 3s c; 12 16v l; 18 10b r', '0 34g l; 5 2t r; 13 18a c; 15 2s c; 22 28f c', '0 1K c; 8 22g l; 10 8a r; 21 20f c; 32 10v l; 33 10v r; 44 30g c',
  ],
};
// how hard: the horde's health at the start by level, how it grows from wave to wave, how many more of them; how far the wall shoots; a blow that has struck rests so many seconds
export const HARD = { hp: [1.22, 1.17, 1.1], up: [0.55, 1.5, 1.2], up2: 0.08, many: 1, grow: 3 }, FAR = 360, SEAL = 7.5, REST = 15;   // a seal comes back in so many seconds
// the pace: a squad to every beat, whatever has become of those before it, and all at an even slow step; the very first trot in, and so does whoever comes to an empty field
export const RAY = { own: 15, act: 44 };   // the grown pylon: a stroke of its own and a stroke of the blow
export const PACE = { beat: 2.15, quick: 0.04, step: 0.8, run: 160, lead: [1.9, 1.5, 1.1], left: 4, gap: 0.9 };
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
const parse = (s, chief) => s.split('; ').map((g) => { const [t, n, w] = g.split(' '), c = n.slice(-1); return { t: +t, k: c === 'K' ? chief : WHO[c], n: parseInt(n, 10), w }; });
// a wave is a file of small squads: four abreast, in one rank at first, in two from the fifth wave, in three from the ninth
export const ranks = (n) => (n < 5 ? 1 : n < 9 ? 2 : 3);
const SQUAD = { goblin: (n) => 4 * ranks(n), armor: (n) => (n < 7 ? 4 : 8), bat: (n) => (n < 5 ? 5 : 7), runner: () => 4, bomber: () => 3 };
const SQUADS = (n) => 10 + Math.floor(n * HARD.many / 2);
export const waveOf = (level, n) => {
  const all = []; let t = 0, i = n;
  for (const g of parse(SCORE[LEVELS[level].id][n - 1], LEVELS[level].chief)) {
    const size = SQUAD[g.k]?.(n) || 1, m = size > 1 ? Math.max(1, Math.round(g.n / size)) : g.n;
    for (let j = 0; j < m; j++) all.push({ at: g.t + j * 2.5, k: g.k, n: size, w: g.w });
  }
  const end = all[all.length - 1].at; for (let j = 0, m = SQUADS(n) - all.length; j < m; j++) all.push({ at: end * (j + 1) / m + 1, k: 'goblin', n: SQUAD.goblin(n), w: 'c' });   // goblins fill it up to its measure
  all.sort((a, b) => a.at - b.at);
  let trot = 0, last = null;
  return all.map((g, j) => { // left, right, middle in turn; every third beat brings two at once, side by side
    const chief = KIND[g.k].boss, twin = n > 2 && j > 3 && j % 4 === 3, lead = chief || n > 1 ? 0 : PACE.lead[trot++] || 0, near = all.slice(0, j).some((q) => KIND[q.k].boss) && j < 7;   // at first the chief has the middle to himself
    if (j && !twin) t += lead ? PACE.gap : PACE.beat * (1 - PACE.quick * (n - 1) / 2);
    const w = chief ? 'c' : near ? 'lr'[i++ % 2] : 'lrcrlc'[i++ % 6], q = { ...g, t, w, lead, dx: 0 };
    if (twin && (w === 'c') !== (last.w === 'c')) for (const [a, b] of [[q, last], [last, q]]) a.dx = (a.w === 'l' || b.w === 'r' ? -1 : 1) * 12;   // next to one another they move apart
    return last = q;
  });
};

export function makeBattle({ level = 0, seed = 1 } = {}) {
  const R = rng(seed * 7919 + 3), Lv = LEVELS[level], EL = Lv.hero;
  const S = { level, t: 0, stage: 0, wt: 0, rank: 1, xp: 0, need: NEED(1), since: 0, rise: 0, e: [], shots: [], zones: [], ev: [], wall: 100, over: null, pause: null, offer: [], boss: null, done: 0, kills: 0, seals: 3, mana: 0, rage: 0, heroAtk: 0, rest: {}, towerAtk: [0, 0], passAtk: [0, 0, 0, 0, 0, 0], picks: 0, taken: [],
    hero: { k: Lv.hero, lv: 1, path: null, legend: null, cd: 0.5, n: 0 }, skill: { h1: { k: Lv.skills[0], form: [] }, h2: null, h3: null },
    tower: { left: null, right: null }, pass: { men: 0, lv: 1, spec: [], cd: [0, 0, 0, 0, 0, 0], n: [0, 1, 2, 3, 4, 5] },
    stat: { best: 0, n: 0, lost: {}, by: {}, blow: 0, used: {}, all: 0 } };
  let id = 1, later = [], queue = [], gate = 0, came = 0, waits = null;
  const seen = {}, ev = (type, o = {}) => S.ev.push({ type, ...o }), at = (t, f) => later.push({ at: S.t + t, f });
  const tough = () => HARD.hp[level] * Math.min(1, 0.4 + 0.1 * (S.stage - 1)) * (1 + HARD.up[level] * (S.stage - 1) + HARD.up2 * (S.stage - 1) ** 2), might = () => 0.86 * Math.max(1, tough() / HARD.hp[level]) ** 0.78;    // the horde hardens; the blows follow it, not all the way
  const pw = (q) => 1.1 + 0.48 * (q.lv - 1), pm = (q) => 1.3 * pw(q), has = (q, w) => q.ways.includes(w), spec = (w) => S.pass.spec.includes(w), form = (f) => ['h1', 'h2', 'h3'].some((s) => S.skill[s]?.form.includes(f));
  S.cap = () => (S.rank < 5 ? 3 : S.rank < 10 ? 4 : 5) + (S.hero.legend === 'zeal' ? 1 : 0);
  const mates = (k) => [S.tower.left, S.tower.right].filter((q) => q?.k === k);
  const each = (f) => { for (const e of S.e) if (!e.dead) f(e); };
  const around = (x, y, r, f) => each((e) => { const d = hyp(e.x - x, e.y - y); if (d < r + e.r * 0.6) f(e, d); });
  const weight = (e) => (KIND[e.k].boss ? 6 : KIND[e.k].big ? 4 : e.k === 'goblin' ? 1 : 1.6);
  const count = (x, y, r) => { let n = 0; around(x, y, r, (e) => { n += weight(e); }); return n; };
  const ground = (e) => !KIND[e.k].air;

  function spawn(k, x, y) {
    const K = KIND[k], hp = K.hp * (K.boss ? 1 : tough()) * (0.93 + R() * 0.14);
    if (!seen[k]) { seen[k] = 1; ev('seen', { k }); }
    const e = { id: id++, k, x: clamp(x, K.r, W - K.r), y, hp, max: hp, r: K.r, slow: 0, stun: 0, burn: 0, hot: 0, mark: 0, load: 0, due: 0, hit: 0, kx: 0, ky: 0, ph: R() * 6.28, atk: 0, mv: 1, dead: 0, act: 6, age: 0 };
    S.e.push(e); if (K.boss) { S.boss = e; ev('boss'); } return e;
  }
  // files and ranks: everyone knows his file and comes back to it; a rank walks in step
  function block(k, n, cx, cols, gap, deep, y0) {
    const half = (cols - 1) * gap / 2 + KIND[k].r + 3, mid = clamp(cx, half, W - half), rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols), wide = row < rows - 1 ? cols : n - cols * row, x = mid + (i % cols - (wide - 1) / 2) * gap;
      const e = spawn(k, x, y0 + row * deep); e.file = e.x; e.ph = row * 0.9;
    }
  }
  function group(g) {
    const cx = { l: 88, c: 195, r: 302 }[g.w] + g.dx, top = LEN + 16, from = S.e.length;
    if (g.k === 'goblin' || g.k === 'armor') block(g.k, g.n, cx, 4, g.k === 'armor' ? 33 : 29, 31, top);
    else if (g.k === 'runner') block(g.k, g.n, cx, 2, 36, 34, top); else if (g.k === 'bomber') block(g.k, g.n, cx, 3, 36, 30, top);
    else for (let i = 0; i < g.n; i++) { const a = i * 2.4, d = 17 * Math.sqrt(i); spawn(g.k, cx + Math.cos(a) * d, top + 10 + Math.sin(a) * d); }
    const run = g.lead || (S.e.length - S.e.filter((e) => e.dead).length - g.n <= PACE.left ? 1.1 : 0); if (run) for (const e of S.e.slice(from)) e.run = run;
  }

  // ---- damage. src is who did it, act — by a blow
  function hurt(e, d, src, o = {}) {
    if (e.dead) return;
    if (e.ward && !o.act) d *= 0.6;
    if (e.k === 'armor' && o.light) d *= 0.65;
    if (e.cold && e.stun > 0) d *= 1.35;
    if (e.soft) d *= 1.6;
    if (e.mark > 0 && (src !== 'hero' || o.act)) d *= src === 'hero' ? 1.25 : 1.75;   // what all the others make of the archer's mark
    e.hp -= d; const real = Math.min(d, e.hp + d); if (!o.soft) e.hit = 1;
    S.stat.by[src] = (S.stat.by[src] || 0) + real; S.stat.all += real; if (o.act) S.stat.blow += real;
    e.sum = (e.sum || 0) + d; e.sumAct ||= o.act; if (!(e.sumT > 0)) e.sumT = 0.35; e.sumSrc = src;
    if (e.hp > 0) return;
    e.dead = 0.001; S.kills++; if (!S.done) S.xp += XP[e.k] * (e.called ? 0.3 : 1); ev('dead', { x: e.x, y: e.y, k: e.k, src, act: o.act });
    if (o.tally) S.stat.best = Math.max(S.stat.best, ++o.tally.n);
    if (KIND[e.k].boss) { ev('bossdead', { x: e.x, y: e.y }); S.done = 1; queue = []; let i = 0; each((p) => at(0.5 + i++ * 0.05, () => hurt(p, 1e6, 'hero'))); }   // the horde falls with its chief
    const { x, y } = e;
    if (e.cold && e.stun > 0 && mates('frost').some((q) => q.path === 'a')) at(0.06, () => { ev('crack', { x, y, r: 52 }); around(x, y, 52, (p) => hurt(p, 26 * might(), 'frost')); });
    if (e.burn > 0 && e.spread) around(x, y, 48, (p) => { if (!(p.burn > 0.5)) light(p, 2.4, e.hot, e.burnSrc, { spread: 0 }); });
    if (e.load > 0 && o.pass) { let n = e.load; around(x, y, 80, (p) => { if (n > 0 && p.load < 6) { p.load++; n--; } }); }
  }
  const push = (e, dy, dx = 0) => { const K = KIND[e.k], q = K.boss ? 0 : K.big ? 0.25 : 1; e.ky += dy * q * 6; e.kx += dx * q * 6; };
  const stun = (e, t) => { const K = KIND[e.k]; if (K.boss) return; e.stun = Math.max(e.stun, K.big ? t * 0.5 : t); };
  const freeze = (e, t) => { if (e.dead) return; e.burn = 0; if (KIND[e.k].boss) { e.slow = Math.max(e.slow, t); return; } if (!(e.stun > 0)) ev('froze', { x: e.x, y: e.y }); stun(e, t); e.cold = 1; };
  function light(e, t, dps, src, o = {}) {
    if (e.dead) return; if (e.cold) { e.cold = 0; e.stun = 0; }
    e.burn = Math.max(e.burn, t); if (dps >= e.hot) { e.hot = dps; e.burnSrc = src; e.burnAct = o.act; e.tally = o.tally; } if (o.spread) e.spread = 1;
  }
  const charge = (e, n = 1) => { if (S.hero.k === 'storm' && !e.dead) e.load = Math.min(6, e.load + n); };
  // what the hero leaves on them — fire, a mark or a charge — and what everybody else makes use of
  const ripe = (e) => (EL === 'fire' ? e.burn > 0 : EL === 'storm' ? e.load > 0 : e.mark > 0);
  const brand = (e, src, o = {}) => { if (EL === 'fire') light(e, 2.4, 10 * pw(S.hero), src, o); else if (EL === 'storm') charge(e); else if (!e.dead) e.mark = 5; };
  function strikeWall(d, k) { if (S.over || S.done) return; S.wall -= d; S.stat.lost[k] = (S.stat.lost[k] || 0) + d; ev('hurt', { d }); if (S.wall <= 0) { S.wall = 0; S.over = 'lost'; ev('lost'); } }

  // ---- whom to shoot: the nearest, bombers first; nobody who is already as good as dead from the arrows in the air
  const aim = (x, far, f = () => 0) => { let b = null, bq = 1e9; each((e) => { if (e.y > far || e.due >= e.hp) return; const q = e.y + Math.abs(e.x - x) * 0.35 - (e.k === 'bomber' ? 130 : 0) + f(e); if (q < bq) { bq = q; b = e; } }); return b; };
  const thick = (far, r, f = () => true) => { let b = null, bq = 0; each((e) => { if (e.y > far || !f(e)) return; const n = count(e.x, e.y, r) * (1.25 - 0.5 * e.y / LEN); if (n > bq) { bq = n; b = e; } }); return b; };
  const flaming = (x, y, r) => { let n = 0; around(x, y, r, (e) => { if (ripe(e)) n += weight(e); }); return n; };
  const blaze = (far, r, f = () => true) => { let b = null, bq = 0; each((e) => { if (e.y > far || !ripe(e) || !f(e)) return; const n = flaming(e.x, e.y, r); if (n > bq) { bq = n; b = e; } }); return b; };
  const speed = (e) => (e.stun > 0 || e.y < 16 ? 0 : KIND[e.k].v * (e.mv || 0));
  const shoot = (x, y, to, o) => {
    const v = o.v, lead = speed(to) * hyp(to.x - x, to.y - y) / v, a = Math.atan2(to.y - lead - y, to.x - x) + (o.turn || 0);
    if (!o.turn) { to.due += o.d; o.to = to; }
    S.shots.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, t: 1.6, hit: new Set(), pierce: 0, ...o });
  };
  const boom = (x, y, r, d, src, o = {}) => { ev('blast', { x, y, r, src, big: o.big, hot: o.hot }); around(x, y, r, (e, q) => { if (o.ground && !ground(e)) return; hurt(e, d * (1 - 0.3 * q / r) * (o.hotter && e.burn > 0 ? 1.7 : 1), src, o); if (o.light) light(e, o.light, o.dps, src, o); if (o.push) push(e, o.push, (e.x - x) * 0.2); }); if (o.pool) S.zones.push({ k: 'pool', x, y, r: o.pool, t: o.poolT || 3, dps: o.dps, src, act: o.act, tally: o.tally }); };
  function chain(x, y, b, n, d, src, o = {}) { // lightning: from one to the next, each once
    const pts = [[x, y]], got = new Set(); let gap = o.gap || 84;
    while (b && got.size < n) {
      got.add(b); pts.push([b.x, b.y + 14]); if (b.cold && b.stun > 0) n++;                       // ice leads it on
      hurt(b, d * (b.k === 'armor' ? 1.35 : 1), src, o); if (o.over) over(b, o.over, { act: o.act, tally: o.tally }); if (o.charge) charge(b, o.charge); if (o.daze) stun(b, o.daze); d *= o.fade || 0.9;
      let c = null, cq = gap; const p = b; each((e) => { const g = hyp(e.x - p.x, e.y - p.y); if (!got.has(e) && g < cq) { cq = g; c = e; } }); b = c;
    }
    if (pts.length > 1) ev('bolt', { pts, src, act: o.act }); return pts;
  }

  // ---- what the heroes do by themselves
  const PASSIVE = {
    fire(q, x0 = HERO, src = 'hero') {
      const mine = src === 'hero', d = mine ? pw(q) : pm(q), L = q.legend === 'might' || q.master ? 1 : 0;
      if (q.path === 'b') { // lava that stays
        const b = thick(FAR, 46, ground); if (!b) return 0.2;
        for (let i = 0; i <= L; i++) at(i * 0.25, () => { const tx = clamp(b.x + (i ? (R() - 0.5) * 130 : 0), 10, W - 10), ty = Math.max(16, b.y - speed(b) * 0.75); ev('lava', { x0, x: tx, y: ty }); at(0.75, () => boom(tx, ty, 50, 44 * d, src, { push: 5, light: 2.5, dps: 15 * d, pool: 42 + L * 10, poolT: 3.6 })); });
        if (mine) S.heroAtk = 1; return 1.45;
      }
      const n = q.path === 'a' ? (L ? 5 : 3) : 1, used = new Set(); let any = 0;
      for (let i = 0; i < n; i++) { const b = aim(x0, FAR, (e) => (used.has(e) ? 500 : 0) + (e.burn > 0.6 ? 70 : 0) + (i ? R() * 180 : 0) - count(e.x, e.y, 40) * 9); if (!b) break; used.add(b); any = 1; shoot(x0, 40, b, { k: n > 1 ? 'bird' : 'ball', v: n > 1 ? 330 : 420, d: (n > 1 ? 24 : 30) * d, home: n > 1, splash: n > 1 ? 34 : 40, hot: 11 * d, spread: q.path === 'a', src, turn: 0 }); }
      if (!any) return 0.15; if (mine) S.heroAtk = 1; ev('cast'); return n > 1 ? 1 : 0.82;
    },
    archer(q) {
      const L = q.legend === 'might', d = 0.6 * pw(q), th = S.rage > 0 && form('through');
      const b = aim(HERO, FAR, (e) => (e.k === 'shaman' ? -220 : KIND[e.k].air ? -60 : 0) - (q.path === 'b' && KIND[e.k].big ? 260 : 0)); if (!b) return 0.1;
      S.heroAtk = 1; ev('shot');
      if (q.path === 'a') { for (let i = 0; i < (L ? 3 : 2); i++) { const t = i ? aim(HERO, FAR, (e) => (e === b ? 400 : 0) + R() * 220) || b : b; shoot(HERO, 40, t, { k: 'arrow', v: 640, d: 23 * d, leap: L ? 4 : 2, pierce: th ? 2 : 0, light: 1, src: 'hero' }); } return 0.36; }
      if (q.path === 'b') { shoot(HERO, 40, b, { k: 'bolt', v: 820, d: 74 * d, pierce: 99, fat: 1.5, heavy: 1, src: 'hero' }); if (L) { const c = aim(HERO, FAR, (e) => (e === b ? 500 : 0) + R() * 260); if (c) at(0.16, () => { ev('shot'); if (!c.dead) shoot(HERO, 40, c, { k: 'bolt', v: 820, d: 74 * d, pierce: 99, fat: 1.5, heavy: 1, src: 'hero' }); }); } return 0.95; }
      shoot(HERO, 40, b, { k: 'arrow', v: 640, d: 26 * d, pierce: th ? 3 : 0, light: 1, src: 'hero' }); return 0.36;
    },
    storm(q) {
      const L = q.legend === 'might', d = 0.88 * pw(q);
      if (q.path === 'a') { // a hammer from the sky
        const b = thick(FAR, 44); if (!b) return 0.15; S.heroAtk = 1;
        const hit = (x, y) => { ev('sky', { x, y, big: 1 }); around(x, y, 46, (e) => { hurt(e, 66 * d * (e.k === 'armor' ? 1.3 : 1), 'hero'); charge(e, 2); stun(e, 0.45); }); orbs(x, y); };
        hit(b.x, b.y); if (L) at(0.22, () => { const c = thick(FAR, 44, (e) => hyp(e.x - b.x, e.y - b.y) > 70); if (c) hit(c.x, c.y); }); return 1.25;
      }
      const cloud = q.path === 'b', b = aim(HERO, FAR, (e) => -(e.k === 'armor' ? 80 : 0) - R() * 120 - count(e.x, e.y, 70) * 7); if (!b) return 0.12;
      S.heroAtk = 1; const p = chain(HERO, 92, b, cloud ? (L ? 8 : 5) : 4, (cloud ? 22 : 27) * d, 'hero', { charge: 1 }), z = p[p.length - 1]; orbs(z[0], z[1]);
      if (cloud && L) { const c = aim(HERO, FAR, () => -R() * 400); if (c) chain(c.x + 20, c.y + 190, c, 4, 18 * d, 'hero', { charge: 1 }); }
      return cloud ? 0.5 : 0.85;
    },
  };
  const orbs = (x, y) => { for (const z of S.zones) if (z.k === 'orb' && z.echo <= 0 && hyp(z.x - x, z.y - y) < 170) { z.echo = 0.4; let n = 0; const l = []; around(z.x, z.y, 120, (e, d) => l.push([d, e])); l.sort((a, b) => a[0] - b[0]); for (const [, e] of l) if (n++ < 5) { ev('bolt', { pts: [[z.x, z.y + 20], [e.x, e.y + 14]], src: 'hero', act: 1 }); hurt(e, 19 * might(), 'hero', { act: 1, tally: z.tally }); charge(e); } } };

  // ---- those on the side towers: i is 0 on the left, 1 on the right. Each has two ways of his own, a and b, and may become a master
  const bow = (x, y, b, d, o = {}) => shoot(x, y, b, { k: 'arrow', v: 600, d, light: 1, src: 'pass', ...o });
  const lob = (x0, x, y, o, i) => { x = clamp(x, 14, W - 14); y = clamp(y, 22, LEN - 20); ev('lob', { i, x0, x, y, big: o.big }); at(0.55, () => S.zones.push({ k: 'mine', x, y, t: 8, ph: R() * 6, src: 'tinker', ...o })); };
  const wolf = (x, o) => S.zones.push({ k: 'wolf', x, y: 22, t: 4.5, v: 190 + R() * 30, ph: R() * 6, hit: new Set(), left: 7, src: 'druid', ...o });
  const sweep = (i, p, half, o) => { // through the point p, from a little on the one side of it to a little on the other
    const c = Math.atan2(Math.max(20, p.y - 44), p.x - TOWER[i]), h = clamp(half / Math.max(60, hyp(p.x - TOWER[i], p.y - 44)), 0.1, 0.4), s = p.x > TOWER[i] ? 1 : -1;
    S.zones.push({ k: 'sweep', i, x0: TOWER[i], y0: 74, a: c + h * s, from: c + h * s, to: c - h * s, n: 0, src: 'pylon', hit: new Set(), ...o });
  };
  const other = (b) => blaze(FAR + 20, 50, (e) => hyp(e.x - b.x, e.y - b.y) > 95);   // a second crowd, away from the first
  const MATE = {
    // the pylon: its beam goes where the most of them burn; the more burn there, the thicker it is. Grown up, it burns through to the horizon and draws a narrow strip across that crowd
    pylon(q, x, i) {
      if (has(q, 'sweep')) {
        const b = blaze(FAR + 20, 50) || aim(x, FAR); if (!b) return 0.2; const o = { t: 1.1, dur: 1.1, d: RAY.own * pw(q), w: 9, melt: has(q, 'melt') };
        S.towerAtk[i] = 1; ev('beam', { i }); sweep(i, b, 42, o); if (has(q, 'prism')) { const c = other(b); if (c) sweep(i, c, 42, o); } return 2.4;
      }
      const b = blaze(FAR + 20, 50) || aim(x, FAR); if (!b) return 0.2; S.towerAtk[i] = 1;
      const go = (e) => S.zones.push({ k: 'beam', x0: x, y0: 74, x: e.x, y: e.y, to: e, r: 48, t: ripe(e) ? 0.85 : 0.3, d: 15 * pw(q), n: 0, melt: has(q, 'melt'), src: 'pylon' });
      go(b); ev('beam', { i }); if (has(q, 'prism')) { const c = other(b); if (c) go(c); } return 1.5;
    },
    // the tinker: bombs on the way of the crowd. Among the branded they go off much harder
    tinker(q, x, i) {
      const b = thick(FAR, 50, ground); if (!b) return 0.2; S.towerAtk[i] = 1; const n = q.path === 'a' ? (q.master ? 5 : 3) : 1, big = q.path === 'b', ty = b.y - speed(b) * 0.9 - 14;
      for (let j = 0; j < n; j++) at(j * 0.12, () => lob(x, b.x + (j - (n - 1) / 2) * 46, ty + (j % 2) * 16, { d: (big ? (q.master ? 78 : 58) : n > 1 ? 30 : 42) * pm(q), r: big ? (q.master ? 80 : 66) : 48, big }, i)); return big ? 2.1 : 1.8;
    },
    // the druid: wolves run up through the ranks, or a bear holds the way. Whoever bites the branded carries it on
    druid(q, x, i) {
      if (q.path === 'b') { if (!S.e.some((e) => !e.dead && e.y < 300)) return 0.3; S.towerAtk[i] = 1; ev('howl', { x, bear: 1 }); S.zones.push({ k: 'bear', x, y: 24, hx: i ? 268 : 122, t: 11, ph: 0, atk: 0, cd: 0, r: q.master ? 72 : 58, big: q.master, d: (q.master ? 88 : 62) * pm(q), src: 'druid' }); return 12.5; }
      const b = aim(x, FAR); if (!b) return 0.2; S.towerAtk[i] = 1; ev('howl', { x }); const n = q.path === 'a' ? (q.master ? 4 : 2) : 1; for (let j = 0; j < n; j++) at(j * 0.12, () => wolf(clamp(x + (i ? -1 : 1) * (14 + j * 30), 16, W - 16), { d: 34 * pm(q) })); return n > 1 ? 1.8 : 1.6;
    },
    // the storm mage: his lightning seeks out the branded, and every one of them bursts
    storm(q, x, i) {
      if (q.path === 'a') { const go = (f) => { const b = thick(FAR, 46, f); if (!b) return null; S.towerAtk[i] = 1; ev('sky', { x: b.x, y: b.y, big: 1, gold: 1 }); around(b.x, b.y, 46, (e) => { hurt(e, 52 * pm(q) * (e.k === 'armor' ? 1.3 : 1), 'storm'); stun(e, 0.5); over(e, 14 * pm(q)); }); return b; }, b = go(); if (!b) return 0.2; if (q.master) at(0.25, () => go((e) => hyp(e.x - b.x, e.y - b.y) > 70)); return 1.5; }
      const b = aim(x, FAR, (e) => -(ripe(e) ? 150 : 0) - R() * 130); if (!b) return 0.2; S.towerAtk[i] = 1; chain(x, 84, b, q.path === 'b' ? (q.master ? 10 : 7) : 4, 27 * pm(q), 'storm', { over: 13 * pm(q) }); return q.path === 'b' ? 0.95 : 1.15;
    },
    // the frost mage: a splinter of ice, cold to all round it, every third freezes; a marked one freezes at once
    frost(q, x, i) {
      const deep = q.path === 'b', go = (f) => { const b = thick(FAR, 46, f); if (!b) return null; S.towerAtk[i] = 1; q.n++; shoot(x, 70, b, { k: 'ice', v: 460, d: 30 * pm(q), splash: deep && q.master ? 60 : 46, chill: 2, freeze: EL === 'archer' && b.mark > 0 || q.n % (deep ? 2 : 3) === 0 ? (deep ? 1.9 : 1.3) : 0, src: 'frost' }); return b; };
      const b = go(); if (!b) return 0.2; if (!deep && q.master) at(0.2, () => go((e) => hyp(e.x - b.x, e.y - b.y) > 60)); return 1.15;
    },
    fire(q, x, i) { const c = PASSIVE.fire(q, x, 'fire'); if (c > 0.5) S.towerAtk[i] = 1; return c * 1.25; },
  };
  const over = (e, d, o = {}) => { if (EL !== 'fire' || e.dead && !(e.burn > 0) || !(e.burn > 0)) return; ev('over', { x: e.x, y: e.y }); around(e.x, e.y, 36, (p) => { if (p !== e) hurt(p, d, 'storm', { soft: 1, ...o }); }); };   // lightning into fire: a small blast
  function passage(i) {
    const p = S.pass, x = passOf(p.men)[i], b = aim(x, FAR, (e) => (KIND[e.k].air ? -70 : 0) + (spec('flame') && e.burn > 0.5 ? 40 : 0)); if (!b) return 0.12;
    S.passAtk[i] = 1; ev('shot'); p.n[i]++;
    bow(x, 34, b, 19 * pw(p), tip(p.n[i])); if (spec('twin')) { const c = aim(x, FAR, (e) => (e === b ? 300 : 0)); if (c) at(0.1, () => { if (!c.dead) bow(x, 34, c, 15 * pw(p), tip(1)); }); } return 0.95;
  }
  const tip = (n) => ({ flame: spec('flame'), rime: spec('rime') ? (n % 4 === 0 ? 2 : 1) : 0, spark: spec('spark'), ...(spec('heavy') ? { heavy: 1, light: 0, shove: 5, ram: 1.5, k: 'bolt' } : {}) });

  // ---- the blows: each is a thing that happens on the field for some seconds, not a flash
  S.kindOf = (s) => (s === 'wall' ? (S.pass.men ? 'volley' : null) : s[0] === 'h' ? S.skill[s]?.k : S.tower[s]?.k) || null;
  S.blow = (s) => BLOW[S.kindOf(s)];
  S.ready = (s) => !!S.kindOf(s) && !S.over && !S.pause && S.seals > 0 && gate <= 0 && !(S.rest[s] > 0);
  const from = (s) => (s === 'left' ? [TOWER[0], 40] : s === 'right' ? [TOWER[1], 40] : [HERO, 30]);
  const hits = (s, x, y, f) => {
    const B = S.blow(s);
    if (B.shape === 'all') each((e) => { if (e.y < LEN) f(e); });
    else if (B.shape === 'ring') around(x, y, B.r, f);
    else if (B.shape === 'band') each((e) => { if (e.y > y - B.h && e.y < y + B.h + 60) f(e); });
    else { const [x0, y0] = from(s), a = Math.atan2(Math.max(20, y - y0), x - x0), c = Math.cos(a), n = Math.sin(a); each((e) => { const dx = e.x - x0, dy = e.y - y0; if (dx * c + dy * n > 0 && Math.abs(-dx * n + dy * c) < B.w + e.r * 0.5) f(e); }); }
  };
  // how well a blow goes with what is on the field already: a tap looks for it too
  const suits = (k, x, y) => {
    if (EL !== 'fire') return 1; const T = S.zones.filter((z) => z.k === 'twister' && z.t > 1.5);
    if (k === 'twister') { let f = spec('flame') ? 0.25 : 0; for (const z of S.zones) if (z.t > 1 && (z.k === 'fwall' && Math.abs(z.y - y) < 90 || (z.k === 'pool' && z.act || z.k === 'mine') && hyp(z.x - x, z.y - y) < 90)) f += z.k === 'mine' ? 0.15 : 0.6; return (T.length ? 0.4 : 0.55) + Math.min(0.9, f); }
    const near = T.some((z) => hyp(z.x - x, z.y - y) < 120);
    if (k === 'fwall') return T.some((z) => Math.abs(z.y - y) < 60 && z.fu < 0.7) ? 1.5 : 1; if (k === 'pylon') return T.some((z) => z.fu > 0.3) && (near || x === HERO) ? 1.6 : 1; if (k === 'tinker') return near ? 1.3 : 1; return 1;
  };
  const LIKES = { pylon: [1.35, 0.5], meteor: [1.35, 0.8], tinker: [1.35, 0.8], storm: [1.3, 0.8], rain: [1.25, 0.9], lance: [1.25, 0.9], druid: [1.2, 0.8] };   // how much better among the branded, how much worse without
  S.value = (s, x, y) => { let v = 0; const k = S.kindOf(s), burst = k === 'burst', l = LIKES[k]; hits(s, x, y, (e) => { if (e.y < LEN - 10) v += burst ? e.load ** 2 * 0.075 : weight(e) * (k === 'tinker' ? +ground(e) : 1) * (l ? (ripe(e) ? l[0] : l[1]) : 1); }); return v * suits(k, x, y) * (S.blow(s).shape === 'all' && !burst ? 0.45 : 1); };
  S.prime = () => { const s = moment(); return s && !(S.rest[s] > 0) ? s : null; };
  const moment = () => { // whose moment has come: one button at the most, and it says so
    if (S.over || S.pause || S.seals <= 0) return null; const slot = (k) => SLOTS.find((s) => S.kindOf(s) === k), group = (k) => { const s = slot(k); if (!s) return null; const r = BLOW[k].r || 70, b = blaze(FAR + 40, r); return b && flaming(b.x, b.y, r) >= 9 ? s : null; };
    const near = S.e.filter((e) => !e.dead && e.y < FAR + 40), busy = (k) => S.zones.some((z) => z.act && z.k === k);
    if (EL === 'storm') { if (slot('burst') && near.reduce((a, e) => a + e.load ** 2, 0) > 150) return slot('burst'); return busy('sweep') || busy('beam') ? null : group('pylon'); }
    if (EL === 'archer') { const n = near.filter(ripe).length; if (slot('rage') && n > 12 && !(S.rage > 0)) return slot('rage'); return group('rain') || group('tinker'); }
    const T = S.zones.find((z) => z.k === 'twister' && z.t > 2), tw = slot('twister'), py = slot('pylon');
    if (T && T.fu < 0.5) return 'h1'; if (T && py && !busy('beam') && !busy('sweep')) return py;
    if (tw && !T && S.zones.some((z) => z.t > 2.5 && (z.k === 'fwall' || z.k === 'pool' && z.act)) && near.length > 7) return tw;
    return group('meteor') || group('tinker') || group('storm') || group('pylon');
  };
  S.spot = (s) => { // where the one who strikes would aim himself: the thickest of it, the nearer the better
    let b = null, bq = 0; const B = S.blow(s); if (B.shape === 'all') return { x: HERO, y: 260 };
    each((e) => { if (e.y > FAR + 40) return; const y = B.shape === 'band' ? Math.max(44, e.y - 44) : Math.max(30, e.y), v = S.value(s, e.x, y) * (1.15 - 0.4 * e.y / LEN); if (v > bq) { bq = v; b = { x: e.x, y }; } });
    return b;
  };
  const CAST = {
    fwall(x, y, m, o) { const two = form('twowalls'); for (let i = 0; i <= (two ? 1 : 0); i++) S.zones.push({ k: 'fwall', y: Math.min(LEN - 40, y + i * 105), h: 24, t: 5, dps: (two ? 9 : 15) * m, src: 'hero', tally: o.tally }); ev('fwall', { y }); },
    meteor(x, y, m, o) {
      const rock = form('rock'), em = form('embers'), n = 8;
      for (let i = 0; i < n; i++) { const last = rock && i === n - 1, a = i * 2.4 + 1, d = last ? 0 : 22 + 12 * Math.sqrt(i) * 1.6, t = i * 0.27 + (last ? 0.25 : 0); let tx = clamp(x + Math.cos(a) * d, 8, W - 8), ty = Math.max(12, y + Math.sin(a) * d * 0.85); at(t, () => { const l = []; around(x, y, 130, (e) => { if (e.burn > 0 && e.y < LEN) l.push(e); }); if (l.length && (last || i % 4)) { const e = last ? l.reduce((p, c) => (c.max > p.max ? c : p)) : l[Math.floor(R() * l.length)]; tx = e.x; ty = Math.max(12, e.y - speed(e) * 0.5); } ev('meteor', { x: tx, y: ty, big: last }); }); at(t + 0.55, () => boom(tx, ty, last ? 84 : 46, (last ? 95 : 38) * m, 'hero', { ...o, big: last, hotter: 1, push: last ? 22 : 7, light: 2.5, dps: 15 * m, pool: em ? 30 : 0, poolT: 3.5 })); }
    },
    // born empty: it only whirls and holds. What it does comes from what it has swallowed. One at a time: called again, it comes over with half of its fire
    twister(x, y, m, o) { const old = S.zones.filter((z) => z.k === 'twister'), fu = old.length ? old[0].fu * 0.5 : 0, two = form('pair'); S.zones = S.zones.filter((z) => z.k !== 'twister'); for (let i = 0; i <= (two ? 1 : 0); i++) S.zones.push({ k: 'twister', x: clamp(x + (two ? (i ? 60 : -60) : 0), 30, W - 30), y: Math.max(40, y - 60), r0: two ? 42 : 52, r: two ? 42 : 52, t: 6.5, age: 0, fu, m, two, eat: form('eater'), ph: i * 3, src: 'hero', tally: o.tally }); ev('twister', { x, y }); },
    rain(x, y, m, o) { const big = form('downpour'); S.zones.push({ k: 'rain', x, y, r: BLOW.rain.r * (big ? 1.25 : 1), t: big ? 5 : 3.6, d: 20 * m, src: 'hero', tally: o.tally }); ev('rain', { x, y }); },
    rage() { S.rage = form('breath') ? 9 : 6.5; ev('rage'); },
    lance(x, y, m, o) { const a0 = Math.atan2(Math.max(20, y - 30), x - HERO); for (const t of form('fan') ? [-0.3, 0, 0.3] : [0]) S.zones.push({ k: 'lance', x: HERO, y: 30, a: a0 + t, v: 330, w: BLOW.lance.w, d: (form('fan') ? 62 : 84) * m, plough: form('plough'), hit: new Set(), held: [], t: 2.4, src: 'hero', tally: o.tally }); ev('lance', {}); },
    orb(x, y, m, o) { const two = form('twoorbs'); for (let i = 0; i <= (two ? 1 : 0); i++) S.zones.push({ k: 'orb', x: clamp(x + (two ? (i ? 75 : -75) : 0), 20, W - 20), y: Math.max(30, y - 45), v: 17, t: 6, d: 15 * m, echo: 0, ph: i * 2, src: 'hero', tally: o.tally }); ev('orb', { x, y }); },
    magnet(x, y, m, o) { S.zones.push({ k: 'magnet', x, y, r: BLOW.magnet.r, t: 2.8, d: 8 * m, clap: form('clap'), cage: form('cage'), m, src: 'hero', tally: o.tally }); ev('magnet', { x, y }); },
    burst(x, y, m, o) {
      const go = (k) => { const l = S.e.filter((e) => !e.dead && e.load > 0 && e.y < LEN).sort((a, b) => a.y - b.y); ev('burst', { n: l.length }); l.forEach((e, i) => at(0.1 + i * Math.min(0.05, 1.5 / l.length), () => {
        if (e.dead) return; const n = e.load; e.load = k < 1 ? 0 : form('echo') ? n : 0; ev('pop', { x: e.x, y: e.y, n });
        const q = { ...o, pass: form('pass') }, { x: ex, y: ey } = e; e.load = e.load || (q.pass ? n : 0); hurt(e, 3.7 * n * n * m * k, 'hero', q); if (!e.dead && k === 1 && !form('echo')) e.load = 0;
        let j = 0; around(ex, ey, 70, (p) => { if (p !== e && j < 2) { j++; ev('bolt', { pts: [[ex, ey + 14], [p.x, p.y + 14]], src: 'hero', act: 1 }); hurt(p, 1.6 * n * n * m * k, 'hero', o); } });
      })); }; go(1); if (form('echo')) at(2.2, () => go(0.6));
    },
    volley(x, y, m, o) { const X = passOf(S.pass.men), c = X.length; for (let i = 0; i < c * 8; i++) at(Math.floor(i / c) * 0.22, () => { const a = i % c, b = aim(X[a], LEN - 10, (e) => R() * 260); S.passAtk[a] = 1; if (!b) return; if (!a) ev('volley'); bow(X[a], 34, b, 36 * m, { ...tip(i + 1), shove: 8, act: 1, tally: o.tally, big: 1 }); }); },
    tinker(x, y, m, o, s) { const i = s === 'left' ? 0 : 1; for (let n = 0; n < 9; n++) at(n * 0.1, () => { const a = n * 2.4, d = 26 * Math.sqrt(n); S.towerAtk[i] = 1; lob(TOWER[i], x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, { d: 40 * m, r: 54, act: 1, tally: o.tally }, i); }); },
    druid(x, y, m, o, s) { ev('howl', { x: from(s)[0], act: 1 }); for (let n = 0; n < 9; n++) at((n * 5 % 9) * 0.05, () => wolf(30 + n * 41, { d: 40 * m, left: 7, act: 1, tally: o.tally })); },
    fire(x, y, m, o) { S.zones.push({ k: 'fwall', y, h: 24, t: 5, dps: 30 * m, src: 'fire', act: 1, tally: o.tally }); ev('fwall', { y }); },
    storm(x, y, m, o) { for (let i = 0; i < 14; i++) at(i * 0.14, () => { const l = []; around(x, y, BLOW.storm.r, (e) => l.push(e)); const e = l[Math.floor(R() * l.length)], px = e ? e.x : x + (R() - 0.5) * 160, py = e ? e.y : y + (R() - 0.5) * 120; ev('sky', { x: px, y: py }); around(px, py, 36, (p) => { hurt(p, 34 * m * (ripe(p) ? 1.4 : 1), 'storm', o); over(p, 12 * m, o); stun(p, 0.3); }); }); },
    pylon(x, y, m, o, s) {
      const q = S.tower[s], i = s === 'left' ? 0 : 1; ev('beam', { i, act: 1 });
      if (has(q, 'sweep')) { const l = { t: 4, dur: 1, d: RAY.act * m, w: 15, melt: has(q, 'melt'), act: 1, tally: o.tally }, c = has(q, 'prism') && other({ x, y }); sweep(i, { x, y }, 62, l); if (c) sweep(i, c, 62, { ...l, d: l.d * 0.7 }); return; }
      S.zones.push({ k: 'beam', x0: TOWER[i], y0: 74, x, y, r: 58, t: 4, d: 10 * m, n: 0, melt: has(q, 'melt'), act: 1, src: 'pylon', tally: o.tally });
    },
    frost(x, y, m, o) { ev('blizzard', { x, y, r: 94 }); for (let i = 0; i < 5; i++) at(i * 0.4, () => around(x, y, 94, (e) => { hurt(e, 17 * m, 'frost', o); if (i === 1) freeze(e, 2.6); else e.slow = Math.max(e.slow, 1.5); })); },
  };
  S.strike = (s, x, y) => {
    if (gate > 0 && S.kindOf(s) && S.seals > 0 && !(S.rest[s] > 0) && !S.over && !S.pause) { const n = S.rank; waits = [s, x, y, n]; return true; }   // right after another: the last one asked for waits its turn, but not past the card
    if (!S.ready(s)) { if (S.kindOf(s) && !S.over && !S.pause) { if (S.seals <= 0) ev('dry'); else if (S.rest[s] > 0) ev('tired', { s }); } return false; }
    if (x === undefined) { const p = S.spot(s); if (!p || !S.e.some((e) => !e.dead && e.y < LEN - 10)) { ev('nobody'); return false; } ({ x, y } = p); }
    x = clamp(x, 10, W - 10); y = clamp(y, 24, LEN - 20);
    const k = S.kindOf(s), q = s === 'wall' ? S.pass : s[0] === 'h' ? S.hero : S.tower[s], m = might() * (1 + 0.22 * (q.lv - 1)) * (s[0] === 'h' && S.hero.legend === 'zeal' ? 1.3 : 1), T = { n: 0 };
    S.seals--; gate = 0.4; S.rest[s] = REST; S.stat.n++; S.stat.used[k] = (S.stat.used[k] || 0) + 1; S.lastBlow = s; S.lastT = S.t; ev('blow', { k, s, x, y });
    CAST[k](x, y, m, { act: 1, tally: T }, s);
    let told = 0; for (const t of [1.6, 3, 4.5, 6.4]) at(t, () => { if (T.n > 9 && T.n > told * 1.4) { told = T.n; ev('tally', { n: T.n }); } });
    return true;
  };

  // ---- what lies and walks on the field
  function zones(dt) {
    for (const z of S.zones) {
      z.t -= dt; z.tick = (z.tick || 0) - dt; const o = { act: 1, tally: z.tally, soft: 1 };
      if (z.k === 'fwall') {
        for (const s of S.shots) if (!s.lit && s.k !== 'ball' && s.k !== 'bird' && s.k !== 'ice' && s.y > z.y) { s.lit = 1; s.d0 ??= s.d; s.d *= 1.3; ev('lit', { x: s.x, y: s.y }); }   // the arrows catch fire on the way
        if (z.tick <= 0) { z.tick = 0.25; each((e) => { if (Math.abs(e.y - z.y) < z.h + e.r * 0.4) { hurt(e, z.dps * 0.25, z.src, o); light(e, 2.6, z.dps * 0.6, z.src, { act: 1, tally: z.tally }); e.slow = Math.max(e.slow, 0.6); } }); }
      } else if (z.k === 'pool') { if (z.tick <= 0) { z.tick = 0.3; around(z.x, z.y, z.r, (e) => { if (ground(e)) light(e, 1.4, z.dps, z.src, { act: z.act, tally: z.tally }); }); }
      } else if (z.k === 'mine') { // goes off under a foot, in a fire, or beside another
        z.age = (z.age || 0) + dt; let on = z.t <= 0.05 || z.fuse; around(z.x, z.y, 9, (e) => { if (ground(e)) on = 1; });
        if (!on && EL === 'fire') on = S.zones.some((f) => f.k === 'fwall' && Math.abs(f.y - z.y) < f.h); if (on && z.age > 0.08) bang(z);
      } else if (z.k === 'wolf') {
        z.ph += dt * 9; let b = null, bq = 150; each((e) => { if (z.hit.has(e) || e.y < z.y - 12) return; const g = hyp(e.x - z.x, e.y - z.y); if (g < bq) { bq = g; b = e; } }); if (b) z.x += clamp(b.x - z.x, -150 * dt, 150 * dt); z.y += z.v * dt; if (z.y > LEN + 20) z.t = 0;
        if (!z.hot && EL === 'fire' && S.zones.some((f) => f.k === 'fwall' && Math.abs(f.y - z.y) < f.h || (f.k === 'pool' || f.k === 'twister' && f.fu > 0.2) && hyp(f.x - z.x, f.y - z.y) < f.r)) z.hot = 1;
        around(z.x, z.y, 12, (e) => { if (z.hit.has(e) || z.left <= 0) return; z.hit.add(e); z.left--; if (ripe(e)) z.hot = 1; hurt(e, z.d * (z.hot ? 1.5 : 1), 'druid', { act: z.act, tally: z.tally }); e.slow = Math.max(e.slow, 1); ev('bite', { x: e.x, y: e.y, hot: z.hot }); if (z.hot) brand(e, 'druid', { act: z.act, tally: z.tally }); }); if (z.left <= 0) z.t = Math.min(z.t, 0.25);
      } else if (z.k === 'bear') {
        const b = ((l) => l.sort((a, c) => a[0] - c[0])[0]?.[1])(S.e.filter((e) => !e.dead && ground(e) && e.y < 330 && Math.abs(e.x - z.hx) < 130).map((e) => [e.y + Math.abs(e.x - z.x) * 0.6, e])), tx = b ? b.x : z.hx, ty = clamp(b ? b.y - 22 : 150, 40, 250), dx = tx - z.x, dy = ty - z.y, g = hyp(dx, dy) || 1, v = Math.min(g, 105 * dt); z.x += dx / g * v; z.y += dy / g * v; z.mv = g > 4; z.ph += dt * 6; z.atk = Math.max(0, z.atk - dt); z.cd -= dt;
        around(z.x, z.y, z.r * 0.8, (e) => { if (ground(e)) e.held = S.t + 0.1; });
        if (z.cd <= 0) { let n = 0; around(z.x, z.y, z.r, (e) => { if (!ground(e)) return; n++; if (ripe(e)) z.hot = 1; }); if (n) { z.cd = 0.85; z.atk = 0.45; ev('claw', { x: z.x, y: z.y + 16, r: z.r, hot: z.hot }); around(z.x, z.y, z.r, (e) => { if (!ground(e)) return; hurt(e, z.d * (z.hot ? 1.35 : 1), 'druid'); push(e, 9, (e.x - z.x) * 0.2); if (z.hot) brand(e, 'druid'); }); } }
      } else if (z.k === 'sweep') { comb(z, dt);
      } else if (z.k === 'rain') {
        z.n = (z.n || 0) + dt * 17; while (z.n > 1) { z.n--; const a = R() * 6.28, d = Math.sqrt(R()) * z.r; let x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d; const l = []; if (R() < 0.5) { around(z.x, z.y, z.r, (e) => l.push(e)); if (l.length) ({ x, y } = l[Math.floor(R() * l.length)]); } ev('drop', { x, y }); at(0.16, () => around(x, y, 24, (e) => { hurt(e, z.d, 'hero', { act: 1, tally: z.tally, light: 1 }); e.mark = 5; e.slow = Math.max(e.slow, 0.9); })); }
      } else if (z.k === 'twister') {
        z.ph += dt; if (!(z.seek > 0)) { z.seek = 0.6; const b = thick(LEN - 60, 60, (e) => hyp(e.x - z.x, e.y - z.y) < 260); if (b) { z.tx = b.x; z.ty = b.y; } } z.seek -= dt;
        const dx = (z.tx ?? z.x) - z.x, dy = (z.ty ?? z.y) - z.y, d = hyp(dx, dy) || 1, v = Math.min(d, 85 * dt); z.x += dx / d * v + Math.sin(z.ph * 5) * 22 * dt; z.y += dy / d * v;
        around(z.x, z.y, z.r * 1.5, (e, g) => { if (KIND[e.k].big) return; const a = Math.atan2(e.y - z.y, e.x - z.x) + 1.9, p = 95 * dt; e.x += Math.cos(a) * p; e.y = Math.max(14, e.y + Math.sin(a) * p * 0.8); e.held = S.t + 0.15; e.grip = z.fu > 0.3 ? 0.15 : 0.4; e.spin = g < z.r ? 0.3 : 0; });
        swallow(z, dt);
        if (z.tick <= 0) { z.tick = 0.2; const p = z.fu, d = (1.5 + 10.5 * p) * z.m * (z.two ? 0.75 : 1); around(z.x, z.y, z.r, (e) => { hurt(e, d * (KIND[e.k].big ? 1.3 : 1), 'hero', o); if (p > 0.15) light(e, 2.2, 18 * p * z.m, 'hero', { act: 1, tally: z.tally, spread: 0 }); }); }
      } else if (z.k === 'beam') {
        ray(z, dt, { act: z.act, tally: z.tally, soft: 1 });
      } else if (z.k === 'lance') {
        const c = Math.cos(z.a), n = Math.sin(z.a); z.x += c * z.v * dt; z.y += n * z.v * dt; if (z.y > LEN + 30 || z.x < -30 || z.x > W + 30) z.t = 0;
        around(z.x, z.y, z.w, (e) => { if (z.hit.has(e)) return; z.hit.add(e); hurt(e, z.d * (KIND[e.k].big ? 2.2 : 1), 'hero', { act: 1, tally: z.tally }); ev('hit', { x: e.x, y: e.y }); if (z.plough && !KIND[e.k].big && z.held.length < 14) z.held.push(e); else push(e, 26, (e.x - z.x) * 0.4); });
        for (const e of z.held) if (!e.dead) { e.x = clamp(e.x + c * z.v * dt * 0.72, e.r, W - e.r); e.y = Math.min(LEN - 30, e.y + n * z.v * dt * 0.72); e.held = S.t + 0.1; }
        if (z.t <= 0) for (const e of z.held) if (!e.dead) { hurt(e, z.d * 0.5, 'hero', { act: 1, tally: z.tally }); stun(e, 1.2); }
      } else if (z.k === 'orb') {
        z.y += z.v * dt; z.echo -= dt; if (z.tick <= 0) { z.tick = 0.26; const l = []; around(z.x, z.y, 88, (e, d) => l.push([d, e])); l.sort((a, b) => a[0] - b[0]); for (const [, e] of l.slice(0, 4)) { ev('bolt', { pts: [[z.x, z.y + 20], [e.x, e.y + 14]], src: 'hero', act: 1, thin: 1 }); hurt(e, z.d, 'hero', { act: 1, tally: z.tally }); if (R() < 0.5) charge(e); e.slow = Math.max(e.slow, 0.5); } }
      } else if (z.k === 'magnet') {
        around(z.x, z.y, z.r, (e, d) => { if (KIND[e.k].big) { e.slow = Math.max(e.slow, 0.2); return; } const p = Math.min(d, 78 * dt * (e.k === 'armor' ? 1.4 : 1)); if (d > 14) { e.x += (z.x - e.x) / d * p; e.y += (z.y - e.y) / d * p; } e.held = S.t + 0.15; });
        if (z.tick <= 0) { z.tick = 0.35; around(z.x, z.y, z.r, (e) => { hurt(e, z.d * (e.k === 'armor' ? 2 : 1), 'hero', { act: 1, tally: z.tally, soft: 1 }); charge(e); }); }
        if (z.t <= 0) { if (z.clap) { ev('clap', { x: z.x, y: z.y, r: 78 }); around(z.x, z.y, 78, (e) => { hurt(e, 62 * z.m, 'hero', { act: 1, tally: z.tally }); push(e, 12, (e.x - z.x) * 0.4); }); } if (z.cage) { ev('clap', { x: z.x, y: z.y, r: 78, cage: 1 }); around(z.x, z.y, 90, (e) => { stun(e, 2.4); charge(e, 2); }); } }
      }
    }
    S.zones = S.zones.filter((z) => z.t > 0);
  }
  function bang(z) { // a bomb: among the branded it is another thing
    if (z.gone) return; z.gone = 1; z.t = 0; const n = flaming(z.x, z.y, z.r) + (z.lit ? 3 : 0), hot = n > 0, r = z.r * (hot ? 1.2 : 1), o = { act: z.act, tally: z.tally };
    boom(z.x, z.y, r, z.d * (hot ? 1.75 : 1), 'tinker', { ...o, ground: 1, push: 9, big: hot && z.big, hot, pool: hot && EL === 'fire' ? r * 0.55 : 0, poolT: 2.6, dps: 11 * pw(S.hero) });
    if (hot && EL !== 'fire') { around(z.x, z.y, r, (e) => brand(e, 'tinker')); if (EL === 'storm') { const l = []; around(z.x, z.y, r * 1.5, (e) => l.push(e)); for (const e of l.slice(0, 5)) ev('bolt', { pts: [[z.x, z.y + 8], [e.x, e.y + 14]], src: 'hero', thin: 1 }); } }
    for (const f of S.zones) if (f.k === 'mine' && f !== z && !f.gone && hyp(f.x - z.x, f.y - z.y) < r) at(0.09, () => { f.fuse = 1; });
  }
  function comb(z, dt) { // the great beam: through everybody to the horizon, to and fro in a narrow strip; a twister on its way throws it about
    const u = (z.dur - z.t % z.dur) / z.dur, pass = Math.floor((z.t - 1e-6) / z.dur); if (pass !== z.pass) { if (z.pass !== undefined) [z.from, z.to] = [z.to, z.from]; z.pass = pass; z.hit.clear(); }
    z.a = z.from + (z.to - z.from) * (z.t <= 0 ? 1 : u); const c = Math.cos(z.a), n = Math.sin(z.a), o = { act: z.act, tally: z.tally }, off = (p) => { const dx = p.x - z.x0, dy = p.y - z.y0 + 30; return dx * c + dy * n < 0 ? 1e9 : Math.abs(-dx * n + dy * c); };
    z.n = Math.max(0, z.n - dt * 12); each((e) => { if (z.hit.has(e) || e.y > LEN + 10 || off(e) > z.w + e.r * 0.5) return; z.hit.add(e); const hot = ripe(e) && e.burnSrc !== 'pylon'; z.n = Math.min(8, z.n + (hot ? 2 : 1)); hurt(e, z.d * (!hot ? 0.7 : EL === 'storm' ? 0.8 + 0.2 * Math.min(6, e.load) : z.act ? 2.3 : 1.6) * (z.melt && (KIND[e.k].big || e.k === 'armor') ? 2 : 1), 'pylon', o); ev('sear', { x: e.x, y: e.y, hot }); if (!z.act) brand(e, 'pylon', o); });
    z.rays = null; const w = S.zones.find((q) => q.k === 'twister' && off(q) < q.r); if (w) { if (z.act) w.fu += 0.7 * dt; else w.warm?.(0.3 * dt); z.rt = (z.rt || 0) - dt; const s = S.e.filter((e) => !e.dead && e.y < LEN && hyp(e.x - w.x, e.y - w.y) < 210).sort((a, b) => hyp(b.x - w.x, b.y - w.y) - hyp(a.x - w.x, a.y - w.y)).slice(0, 6); z.rays = s.map((e) => [w.x, w.y, e]); if (z.rt <= 0) { z.rt = 0.12; for (const e of s) { hurt(e, z.d * 0.45, 'pylon', { ...o, soft: 1 }); brand(e, 'pylon', o); } } }
  }

  // fire on the ground, bombs and burning arrows go into the twister; the arrows come out again on all sides
  const GAIN = { fwall: 0.5, pool: 0.3, own: 0.1, arrow: 0.03 }, ALONE = 0.28;   // what comes by itself, without a blow, kindles it to this and no further
  function swallow(z, dt) {
    const full = z.eat ? 1.5 : 1, k = (z.eat ? 1.7 : 1) * (z.two ? 0.7 : 1), was = z.fu, warm = (d) => { if (z.fu < ALONE) z.fu = Math.min(ALONE, z.fu + d); }; z.warm = warm; z.age += dt; let g = 0;
    for (const f of S.zones) {
      if (f.k === 'fwall' && Math.abs(f.y - z.y) < z.r + f.h) g += GAIN.fwall; else if (f.k === 'pool' && hyp(f.x - z.x, f.y - z.y) < z.r + f.r * 0.5) { if (f.act) g += GAIN.pool; else warm(GAIN.own * k * dt); }
      else if (f.k === 'mine' && !f.gone && hyp(f.x - z.x, f.y - z.y) < z.r) { if (f.act) z.fu += 0.1 * k; else warm(0.07 * k); f.lit = 1; f.fuse = 1; }
    }
    z.fu += Math.min(g, 0.7) * k * dt;
    for (const s of S.shots) {
      if (s.fed || s.src !== 'pass' || hyp(s.x - z.x, s.y - z.y) > z.r) continue; s.fed = 1; const hot = s.lit || s.flame; if (!hot && z.fu < 0.3) continue;
      if (s.lit || s.act) z.fu += GAIN.arrow * k; else if (hot) warm(GAIN.arrow * k); s.t = 0; z.spun = (z.spun || 0) + 1; const d = s.d * 1.4, bolt = s.k === 'bolt';
      at(0.25 + R() * 0.35, () => { z.spun--; if (z.t <= 0 || !S.zones.includes(z)) return; const l = []; around(z.x, z.y, 190, (e, q) => { if (q > z.r * 0.6) l.push(e); }); for (let i = 0; i < 2; i++) { const e = l[Math.floor(R() * l.length)], a = R() * 6.28, b = e || { x: z.x + Math.cos(a) * 100, y: z.y + Math.sin(a) * 100, k: 'goblin', stun: 1, due: 0 }; shoot(z.x, z.y, b, { k: bolt ? 'bolt' : 'arrow', v: 520, d, pierce: 1, lit: 1, fed: 1, flung: 1, light: bolt ? 0 : 1, heavy: bolt, src: 'pass' }); } });
    }
    z.fu = Math.min(full, z.fu); if (z.fu > was && z.eat && z.age < 9) z.t = Math.min(6.5, z.t + (z.fu - was) * 2.5);
    if (was < 0.5 && z.fu >= 0.5 && !z.hot) { z.hot = 1; ev('kindled', { x: z.x, y: z.y, r: z.r }); }
    z.r = z.r0 + (z.eat ? 24 : 14) * z.fu;
  }
  function ray(z, dt, o) { // the beam: follows those who burn; a twister in its way breaks it into six
    const whirl = S.zones.filter((w) => w.k === 'twister'), L = hyp(z.x - z.x0, z.y - z.y0) || 1, c = (z.x - z.x0) / L, n = (z.y - z.y0) / L;
    const off = (p) => { const dx = p.x - z.x0, dy = p.y - z.y0, f = dx * c + dy * n; return f < 0 || f > L + 30 ? 1e9 : Math.abs(-dx * n + dy * c); };
    if (z.act) { const w = whirl.find((q) => hyp(q.x - z.x, q.y - z.y) < 170); if (w) z.to = w; else if (!z.to || z.to.k === 'twister' || z.to.dead || !((z.look = (z.look || 0) - dt) > 0)) { z.look = 0.5; z.to = blaze(LEN, 50, (e) => hyp(e.x - z.x, e.y - z.y) < 150) || null; } }
    if (z.to && !z.to.dead) { const dx = z.to.x - z.x, dy = z.to.y - z.y, d = hyp(dx, dy) || 1, v = Math.min(d, 190 * dt); z.x += dx / d * v; z.y += dy / d * v; }
    if (z.tick > 0) return; z.tick = 0.2; const l = []; z.n = 0; around(z.x, z.y, z.r, (e) => { l.push(e); if (ripe(e)) z.n += weight(e); }); const k = z.d * (1 + 0.12 * Math.min(8, z.n)), hit = (e, q) => { hurt(e, k * q * (ripe(e) ? 1 : 0.45) * (z.melt && (KIND[e.k].big || e.k === 'armor') ? 2 : 1), 'pylon', o); if (e.burn > 0) e.burn = Math.max(e.burn, 1.2); };
    if (!z.act && !z.n) { const e = z.to; if (e && !e.dead) hurt(e, z.d * 1.6, 'pylon', o); z.tick = 9; return; }
    for (const e of l) hit(e, 1); each((e) => { if (ripe(e) && !l.includes(e) && off(e) < 8 + e.r * 0.5) hit(e, 0.5); });
    z.rays = null; const w = whirl.find((q) => off(q) < q.r); if (w) { if (z.act) w.fu += 0.04; else w.warm?.(0.02); const s = S.e.filter((e) => !e.dead && e.y < LEN && hyp(e.x - w.x, e.y - w.y) < 200 && hyp(e.x - w.x, e.y - w.y) > w.r * 0.6).sort((a, b) => (b.burn > 0) - (a.burn > 0) || hyp(a.x - w.x, a.y - w.y) - hyp(b.x - w.x, b.y - w.y)).slice(0, 6); z.rays = s.map((e) => { light(e, 1.6, 8 * pw(S.hero), 'pylon', { act: z.act }); hit(e, 0.8); return [w.x, w.y, e]; }); }
  }

  // ---- the chiefs: one habit each
  function chief(e, dt) {
    e.act -= dt; e.soft = 0;
    if (e.k === 'boss' && e.act <= 0) { e.act = 9; e.show = 1; ev('roar', { x: e.x, y: e.y }); for (let i = 0; i < 8; i++) { const g = spawn('goblin', e.x + (i - 3.5) * 34, e.y + 24 + (i % 2) * 18); g.called = 1; } }
    if (e.k === 'ram') { // winds up, dashes, then sits down and is soft
      if (e.phase === 'wind') { if (e.act <= 0) { e.phase = 'charge'; e.act = 0.9; } return 0; }
      if (e.phase === 'charge') { if (e.act <= 0 || e.y < 60) { e.phase = 'tired'; e.act = 3.2; ev('thud', { x: e.x, y: e.y }); } return 14; }
      if (e.phase === 'tired') { e.soft = 1; if (e.act <= 0) { e.phase = null; e.act = 6.5; } return 0; }
      if (e.act <= 0) { e.phase = 'wind'; e.act = 1.3; ev('roar', { x: e.x, y: e.y }); }
    }
    if (e.k === 'witch' && e.act <= 0) { e.act = 8; e.show = 1; ev('roar', { x: e.x, y: e.y, green: 1 }); let n = 0; around(e.x, e.y, 230, (p) => { if (p !== e && n < 14) { n++; p.hp = Math.min(p.max, p.hp + p.max * 0.5); p.hit = 0; ev('heal', { x: p.x, y: p.y }); } }); for (let i = 0; i < 5; i++) { const g = spawn('bat', e.x + (i - 2) * 38, e.y + 30); g.called = 1; } }
    if (e.show > 0) e.show -= dt; return 1;
  }

  // ---- the cards: at some levels everyone is asked the same, so that the great choices come to all; between them, three cards, for different seats while those have something new
  const ASK = { 1: 'skill', 2: 'left', 4: 'path', 5: 'lway', 6: 'right', 8: 'skill', 9: 'rway', 11: 'legend' };
  const mix = (l) => l.map((v) => [R(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  const skills = (f) => { const s = S.skill.h2 ? 'h3' : 'h2', l = Lv.skills.filter((k) => !['h1', 'h2', 'h3'].some((q) => S.skill[q]?.k === k)); return S.skill.h3 ? [] : l.length > 1 || !f ? l.map((k) => ({ seat: 'hero', skill: s, k, new: 1 })) : Lv.forms[l[0]].map((form) => ({ seat: 'hero', skill: s, k: l[0], form, new: 1 })); };
  const ways = (s) => { const q = S.tower[s]; return !q ? [] : WAYS[q.k] ? WAYS[q.k].filter((w) => !has(q, w)).map((way) => ({ seat: s, k: q.k, way })) : !q.path ? ['a', 'b'].map((path) => ({ seat: s, k: q.k, path })) : q.master ? [] : [{ seat: s, k: q.k, master: 1 }]; };
  const guests = (s) => { const other = S.tower[s === 'left' ? 'right' : 'left']?.k, l = mix(Lv.mates.filter((k) => k !== other)); if (l.length > 3 && l.indexOf('pylon') > 2) l.unshift(l.splice(l.indexOf('pylon'), 1)[0]); return l.slice(0, 3).sort((a, b) => Lv.mates.indexOf(a) - Lv.mates.indexOf(b)).map((k) => ({ seat: s, k, new: 1 })); };
  function open(seat) { // what may be asked for a seat now
    if (seat === 'hero') return ['h1', 'h2', 'h3'].flatMap((s) => (Lv.forms[S.skill[s]?.k] || []).filter((f) => !form(f)).map((f) => ({ seat, skill: s, k: S.skill[s].k, form: f })));
    if (seat === 'wall') return S.pass.men ? Lv.wall.filter((w) => !spec(w)).map((w) => ({ seat, spec: w })) : [];
    const q = S.tower[seat]; return q && (q.path || WAYS[q.k]) ? ways(seat) : [];   // which of the two ways — that is asked apart, both side by side
  }
  function makeOffer() {
    const ask = ASK[S.picks + 1], l = ask === 'skill' ? skills(1) : ask === 'left' || ask === 'right' ? guests(ask) : ask === 'path' ? ['a', 'b'].map((p) => ({ seat: 'hero', path: p })) : ask === 'legend' ? ['might', 'zeal'].map((g) => ({ seat: 'hero', legend: g })) : ask === 'lway' ? ways('left') : ask === 'rway' ? ways('right') : [];
    if (l.length > 1) return l.slice(0, 3);
    const out = [], men = S.pass.men < 6 && { seat: 'wall', men: S.pass.men + 2 }, seats = mix(['hero', 'left', 'right', 'wall'].filter((s) => s === 'hero' || s === 'wall' || S.tower[s]));
    if (men && (S.picks < 10 || R() < 0.7)) { out.push(men); if (!S.pass.men || R() < 0.6) seats.splice(seats.indexOf('wall'), 1); }   // archers are for hire till there are six
    const news = seats.map((s) => mix(open(s)));   // something new from each seat first, then a second thing from the same; plain strength only when nothing new is left
    for (let i = 0; i < 4; i++) for (const l of news) if (out.length < 3 && l[i]) out.push(l[i]);
    if (men && out.length < 3 && !out.includes(men)) out.push(men);
    for (const s of seats) if (out.length < 3 && (s !== 'wall' || S.pass.men)) out.push({ seat: s, more: 1, k: s === 'hero' ? S.hero.k : s === 'wall' ? 'volley' : S.tower[s].k });
    return mix(out);
  }
  S.pick = (i) => {
    const c = S.offer[i]; if (!c) return; S.offer = []; S.pause = null; S.picks++; S.taken.push(c);
    if (c.seat === 'hero') { const h = S.hero; if (c.path) { h.path = c.path; h.lv += HARD.grow; } else if (c.legend) { h.legend = c.legend; if (c.legend === 'might') h.lv += HARD.grow; } else if (c.skill) { S.skill[c.skill] ||= { k: c.k, form: [] }; if (c.form) S.skill[c.skill].form.push(c.form); h.lv += 0.5 * HARD.grow; } else h.lv += HARD.grow * (c.more ? 1 : 0.6); }
    else if (c.seat === 'wall') { const p = S.pass; if (c.men) { p.men = c.men; p.lv += 0.3 * HARD.grow; p.cd = p.cd.map((_, j) => 0.2 + j * 0.15); } else if (c.spec) { p.spec.push(c.spec); p.lv += 0.6 * HARD.grow; } else p.lv += 1.2 * HARD.grow; }
    else if (c.new) S.tower[c.seat] = { k: c.k, lv: 1.3, path: null, master: 0, ways: [], cd: 0.5, n: 0 }; else { const q = S.tower[c.seat]; q.lv += HARD.grow * (c.more || c.master ? 1 : 0.7); if (c.way) q.ways.push(c.way); if (c.path) q.path = c.path; if (c.master) q.master = 1; }
    ev('picked', { seat: c.seat });
  };
  const ROAD = Array.from({ length: STAGES }, (_, i) => waveOf(level, i + 1)), ALL = ROAD.reduce((a, l) => a + l.length, 0); let gone = 0;
  function nextStage() { S.stage++; S.wt = 0; came = 0; queue = ROAD[S.stage - 1].map((g) => ({ ...g })); if (S.stage === STAGES) ev('last'); }
  S.fill = () => (S.rise ? 1 : Math.min(1, S.xp / S.need, S.since / BREATH));   // the bar of experience: full only when the card comes
  S.progress = () => gone / ALL;   // how far the horde has come, the chief at its end
  nextStage();

  // ---- one step
  S.step = () => {
    if (S.over || S.pause) return; const dt = DT; S.t += dt; S.wt += dt; gate -= dt; if (waits && gate <= 0) { const [s, x, y, n] = waits; waits = null; if (S.rank === n) S.strike(s, x, y); }
    S.heroAtk = Math.max(0, S.heroAtk - dt * 4); for (const l of [S.towerAtk, S.passAtk]) for (let i = 0; i < l.length; i++) l[i] = Math.max(0, l[i] - dt * 4); if (S.rage > 0) S.rage -= dt; for (const s of SLOTS) if (S.rest[s] > 0) S.rest[s] -= dt;
    const due = later.filter((l) => l.at <= S.t); later = later.filter((l) => l.at > S.t); for (const l of due) if (!S.over) l.f();
    if (S.seals < S.cap()) { S.mana += dt / SEAL; if (S.mana >= 1) { S.mana = 0; S.seals++; ev('seal'); } } else S.mana = 0;
    S.since += dt; if (!S.rise && !S.done && S.xp >= S.need && S.since >= BREATH) { S.rise = 0.4; ev('rank', { n: S.rank + 1 }); }   // a moment to see the blow that brought it
    else if (S.rise > 0 && (S.rise -= dt) <= 0) { S.rise = 0; if (!S.done) { S.xp -= S.need; S.since = 0; S.rank++; S.need = NEED(S.rank); S.seals = Math.min(S.cap(), S.seals + 1); S.wall = Math.min(100, S.wall + 6); S.offer = makeOffer(); S.pause = 'card'; ev('card'); return; } }
    let alive = S.e.reduce((a, e) => a + (e.dead ? 0 : 1), 0);
    while (queue.length && (queue[0].t <= S.wt || alive <= PACE.left && S.wt > came + PACE.gap)) { const g = queue.shift(); gone++; const d = g.t - S.wt; if (d > 0) for (const q of queue) q.t -= d; group(g); alive += g.n; came = S.wt; }   // few left: the next come at once
    if (!queue.length && !S.done && S.stage < STAGES && (S.wt > came + PACE.beat || alive <= PACE.left && S.wt > came + PACE.gap)) nextStage();
    if (S.done && !alive && !later.length) { S.over = 'won'; ev('won'); return; }
    for (const e of S.e) { e.ward = 0; e.due = Math.max(0, e.due); }
    for (const s of S.e) if (s.k === 'shaman' && !s.dead && !(s.stun > 0)) around(s.x, s.y, 90, (e) => { if (e !== s && e.k !== 'shaman') e.ward = 1; });
    zones(dt);
    const A = S.e.filter((e) => !e.dead), last = !queue.length && S.stage === STAGES && A.length <= 4;
    for (const e of S.e) {
      if (e.sumT > 0 && (e.sumT -= dt) <= 0 || e.dead && e.sum) { if (e.sumAct || e.sum > 60) ev('num', { x: e.x, y: e.y, n: Math.round(e.sum), big: e.sum > 130, src: e.sumSrc, act: e.sumAct }); e.sum = 0; e.sumAct = 0; e.sumT = 0; }
      if (e.dead) { e.dead += dt; continue; }
      const K = KIND[e.k]; e.hit = Math.max(0, e.hit - dt * 6); e.slow -= dt; e.mark -= dt; e.spin -= dt; e.mv = 0; e.age += dt;
      if (e.burn > 0) { e.burn -= dt; hurt(e, e.hot * dt, e.burnSrc, { soft: 1, tally: e.tally, act: e.burnAct }); if (e.burn <= 0) { e.hot = 0; e.tally = null; e.burnAct = 0; e.spread = 0; } if (e.dead) continue; }
      if (e.kx || e.ky) { e.x += e.kx * dt; e.y = clamp(e.y + e.ky * dt, 12, LEN + 60); const q = Math.exp(-6 * dt); e.kx *= q; e.ky *= q; if (Math.abs(e.kx) + Math.abs(e.ky) < 1) e.kx = e.ky = 0; }
      if (e.stun > 0) { e.stun -= dt; if (e.stun <= 0) e.cold = 0; continue; }
      const go = K.boss ? chief(e, dt) : 1;
      const drag = (e.slow > 0 ? 0.6 : 1) * (e.held > S.t ? (K.big ? 0.6 : e.spin > 0 && e.grip || 0.15) : 1);
      let v = K.v * (K.boss ? 1 : PACE.step) * go * drag * (last && !K.big ? 1.7 : 1);
      if (e.run > 0 && !K.boss) { e.run -= dt; v = PACE.run * drag; }
      if (e.file !== undefined && !e.kx && !e.ky && !(e.held > S.t)) e.x += clamp(e.file - e.x, -22 * dt, 22 * dt);
      if (K.air) e.x += Math.sin(S.t * 2 + e.ph) * 26 * dt;
      if (e.y > (K.boss ? 46 : K.big ? 24 : 12)) { e.y -= v * dt; e.mv = v / K.v; e.ph += dt * 7 * Math.min(3, e.mv) * Math.sqrt(K.v / 33); e.atk = 0; continue; }
      if (K.bomb) { strikeWall(K.bomb, e.k); e.dead = 0.001; ev('bomb', { x: e.x, y: e.y }); continue; }
      e.atk += dt; strikeWall(K.dps * dt * 0.32, e.k);
    }
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { // they do not stand in one another
      const a = A[i], b = A[j], m = (a.r + b.r) * 0.8, dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
      if ((a.k === 'bat') !== (b.k === 'bat')) continue; const d = hyp(dx, dy) || 0.1; if (d >= m) continue;
      const q = (m - d) / d * 0.3, wa = b.r / (a.r + b.r), wb = 1 - wa; a.x -= dx * q * wa * 2; a.y -= dy * q * wa; b.x += dx * q * wb * 2; b.y += dy * q * wb;
    }
    for (const e of A) e.x = clamp(e.x, e.r, W - e.r);
    const quick = (k) => dt * (S.rage > 0 ? (k === 'archer' ? 2.2 : 1.8) : 1);
    const h = S.hero; if ((h.cd -= quick(h.k)) <= 0) h.cd = PASSIVE[h.k](h);
    for (const [s, i] of [['left', 0], ['right', 1]]) { const q = S.tower[s]; if (q && (q.cd -= quick(q.k)) <= 0) q.cd = MATE[q.k](q, TOWER[i], i); }
    for (let i = 0; i < S.pass.men; i++) if ((S.pass.cd[i] -= quick('archer')) <= 0) S.pass.cd[i] = passage(i);
    for (const s of S.shots) {
      if (s.t <= 0) continue;   // the twister has it
      if (s.home && s.to && !s.to.dead) { const a = Math.atan2(s.to.y - s.y, s.to.x - s.x); let d = a - s.a; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; s.a += clamp(d, -5 * dt, 5 * dt); const v = hyp(s.vx, s.vy); s.vx = Math.cos(s.a) * v; s.vy = Math.sin(s.a) * v; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; if (s.x < -10 || s.x > W + 10 || s.y > LEN + 20 || s.y < -10) { s.t = 0; continue; }
      const L = hyp(s.vx, s.vy) * dt, ux = Math.cos(s.a), uy = Math.sin(s.a);
      for (const e of A) {
        if (e.dead || s.hit.has(e)) continue; const dx = e.x - s.x, dy = e.y - s.y, q = dx * ux + dy * uy; if (q > e.r || q < -L - e.r || Math.abs(-dx * uy + dy * ux) > e.r * (s.fat || 1) + 3) continue;
        s.hit.add(e); land(s, e); if (s.pierce-- > 0) continue;
        if (s.leap > 0) { let c = null, cq = 110; each((p) => { const g = hyp(p.x - e.x, p.y - e.y); if (!s.hit.has(p) && g < cq) { cq = g; c = p; } }); if (c) { s.leap--; s.d *= 0.85; s.x = e.x; s.y = e.y; s.a = Math.atan2(c.y - e.y, c.x - e.x); const v = hyp(s.vx, s.vy); s.vx = Math.cos(s.a) * v; s.vy = Math.sin(s.a) * v; break; } }
        s.t = 0; break;
      }
    }
    for (const s of S.shots) if (s.t <= 0 && s.to) s.to.due -= s.d0 ?? s.d; S.shots = S.shots.filter((s) => s.t > 0);
    S.e = S.e.filter((e) => !(e.dead > 0.5));
  };
  function land(s, e) {
    const o = { light: s.light, act: s.act, tally: s.tally }, d = s.d * (KIND[e.k].big && s.ram ? s.ram : 1);
    if (s.to === e) { e.due -= s.d0 ?? s.d; s.to = null; }
    if (s.splash) { const ice = s.k === 'ice'; ev(ice ? 'chill' : 'puff', { x: e.x, y: e.y, r: s.splash }); around(e.x, e.y, s.splash, (p, g) => { hurt(p, d * (p === e ? 1 : 0.6), s.src, o); if (ice) { p.slow = Math.max(p.slow, s.chill); if (s.freeze) freeze(p, s.freeze); } else { const x = s.src === 'fire' && ripe(p); light(p, 2.6, s.hot * (x ? 1.6 : 1), s.src, { spread: s.spread }); if (x && EL === 'storm' && p === e) { ev('over', { x: p.x, y: p.y }); around(p.x, p.y, 40, (z) => hurt(z, d * 0.6, 'fire', { soft: 1 })); } } }); return; }
    hurt(e, d, s.src, o); if (EL === 'archer' && s.src === 'hero') e.mark = 5; ev('hit', { x: e.x, y: e.y, heavy: s.heavy });
    if (s.lit) light(e, 2.6, 15 * might(), 'hero', { act: 1 }); if (s.flame) light(e, 2.2, 10 * pw(S.pass), s.src);
    if (s.rime) { e.slow = Math.max(e.slow, 1.4); if (s.rime > 1) freeze(e, 0.9); } if (s.shove) push(e, s.shove * (e.burn > 0 && s.src === 'pass' && S.hero.k === 'fire' ? 2.2 : 1));
    if (s.spark) { charge(e); let c = null, cq = 80; each((p) => { const g = hyp(p.x - e.x, p.y - e.y); if (p !== e && g < cq) { cq = g; c = p; } }); if (c) { ev('bolt', { pts: [[e.x, e.y + 14], [c.x, c.y + 14]], src: 'pass', thin: 1 }); hurt(c, s.d * 0.55, s.src, o); charge(c); } }
  }
  return S;
}

// ---- players for the check: one who only takes cards, one who presses whatever there is, one who waits for a crowd
const take = (S) => { if (S.pause === 'card') { S.pick(Math.floor(S.t * 31 + S.kills) % S.offer.length); return true; } return false; };
export const PLAYERS = {
  none(S) { take(S); },
  spam(S) { if (take(S) || S.seals < 1) return; const l = SLOTS.filter((s) => S.ready(s)); if (l.length) S.strike(l[S.stat.n % l.length]); },
  good(S) {
    if (take(S) || S.seals < 1) return; let b = null, bv = 0; const lit = S.prime();
    for (const s of SLOTS) if (S.ready(s)) { const p = S.spot(s); if (!p) continue; const v = S.value(s, p.x, p.y) * (S.lastBlow === s ? 0.6 : 1) * (lit === s ? 1.8 : 1) * (S.kindOf(s) === 'twister' ? 1.5 : 1); if (v > bv) { bv = v; b = [s, p.x, p.y]; } }
    const low = S.e.filter((e) => !e.dead && e.y < 90).length, want = (6 + S.stage * 0.9) * (S.seals >= S.cap() ? 0.6 : 1); if (b && (low > 5 || bv >= want && !(S.t - S.lastT < 2.2))) S.strike(...b);
  },
};
