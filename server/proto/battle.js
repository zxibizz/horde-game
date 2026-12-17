// Prototype: three levels, each with its own defender. Three towers on the wall, two archers in each passage between them.
// Twelve waves; after each a card. Everyone shoots by himself; up to six blows, paid with seals: so many to a wave, none
// comes back before the next one. The rules only, no pictures: x 0..390 across, y up from the wall.
export const W = 390, LEN = 600, DT = 1 / 30, HERO = 194, TOWER = [37, 348], PASS = [97, 139, 250, 292], WAVES = 12;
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
  volley: { shape: 'all' }, cannon: { shape: 'ring', r: 98 }, ballista: { shape: 'lane', w: 34 }, fire: { shape: 'band', h: 34 },
  storm: { shape: 'ring', r: 120 }, tar: { shape: 'ring', r: 92 }, frost: { shape: 'ring', r: 94 },
};
export const SLOTS = ['left', 'h1', 'h2', 'h3', 'wall', 'right'];   // as the buttons stand
// the two ways of each hero are a and b, as in the drawings; each later blow comes in one of two forms
export const LEVELS = [
  { id: 'fire', hero: 'fire', place: 0, chief: 'boss', skills: ['fwall', 'meteor', 'twister'], forms: { fwall: ['twowalls'], meteor: ['embers', 'rock'], twister: ['pair', 'eater'] }, towers: ['tar', 'cannon', 'ballista'], wall: ['flame', 'heavy', 'twin'] },
  { id: 'archer', hero: 'archer', place: 1, chief: 'ram', skills: ['rain', 'rage', 'lance'], forms: { rain: ['downpour'], rage: ['through', 'breath'], lance: ['fan', 'plough'] }, towers: ['fire', 'frost', 'ballista'], wall: ['flame', 'rime', 'heavy'] },
  { id: 'storm', hero: 'storm', place: 2, chief: 'witch', skills: ['orb', 'magnet', 'burst'], forms: { orb: ['twoorbs'], magnet: ['clap', 'cage'], burst: ['pass', 'echo'] }, towers: ['storm', 'frost', 'cannon'], wall: ['spark', 'rime', 'heavy'] },
];
export const WAYS = { cannon: ['twin2', 'napalm'], ballista: ['three', 'ramrod'], fire: ['spread', 'far'], storm: ['jumps', 'daze'], tar: ['pool', 'boil'], frost: ['shatter', 'deep'] };
// the waves: second, how many of whom, where (left, centre, right). g goblin, f bat, v rider, b bomber, a armour, s shaman, t troll, K chief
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
// how hard: the horde's health at the start by level, how it grows from wave to wave, how many more of them; how far the wall shoots
export const HARD = { hp: [1.33, 1.17, 1.1], up: [0.35, 0.312, 0.25], up2: 0.02, many: 1 }, FAR = 360;
// the pace: a squad to every beat, whatever has become of those before it, and all at an even slow step; the first three of a wave trot in
export const PACE = { beat: 2.15, quick: 0.04, step: 0.8, run: 160, lead: [1.75, 1.3, 0.85], left: 4, gap: 0.9, tail: 4 };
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
    const chief = KIND[g.k].boss, twin = n > 2 && j > 3 && j % 4 === 3, lead = chief ? 0 : PACE.lead[trot++] || 0, near = all.slice(0, j).some((q) => KIND[q.k].boss) && j < 7;   // at first the chief has the middle to himself
    if (j && !twin) t += lead ? PACE.gap : PACE.beat * (1 - PACE.quick * (n - 1) / 2);
    const w = chief ? 'c' : near ? 'lr'[i++ % 2] : 'lrcrlc'[i++ % 6], q = { ...g, t, w, lead, dx: 0 };
    if (twin && (w === 'c') !== (last.w === 'c')) for (const [a, b] of [[q, last], [last, q]]) a.dx = (a.w === 'l' || b.w === 'r' ? -1 : 1) * 12;   // next to one another they move apart
    return last = q;
  });
};

export function makeBattle({ level = 0, seed = 1 } = {}) {
  const R = rng(seed * 7919 + 3), Lv = LEVELS[level];
  const S = { level, t: 0, wave: 0, wt: 0, e: [], shots: [], zones: [], ev: [], wall: 100, over: null, pause: null, offer: [], boss: null, kills: 0, seals: 0, rage: 0, heroAtk: 0, towerAtk: [0, 0], passAtk: [0, 0, 0, 0], picks: 0, taken: [],
    hero: { k: Lv.hero, lv: 1, path: null, legend: null, cd: 0.5, n: 0 }, skill: { h1: { k: Lv.skills[0], form: [] }, h2: null, h3: null },
    tower: { left: { k: 'archer', lv: 1, ways: [], cd: 0.7, n: 0 }, right: { k: 'archer', lv: 1, ways: [], cd: 1.1, n: 0 } }, pass: { lv: 1, spec: [], open: false, cd: [0.3, 0.6, 0.9, 1.2], n: [0, 1, 2, 3] },
    stat: { best: 0, n: 0, lost: {}, by: {}, blow: 0, used: {}, all: 0 } };
  let id = 1, later = [], queue = [], gate = 0, calm = 0;
  const seen = {}, ev = (type, o = {}) => S.ev.push({ type, ...o }), at = (t, f) => later.push({ at: S.t + t, f });
  const tough = () => HARD.hp[level] * Math.min(1, 0.65 + 0.07 * (S.wave - 1)) * (1 + HARD.up[level] * (S.wave - 1) + HARD.up2 * (S.wave - 1) ** 2), might = () => 0.86 * Math.max(1, tough() / HARD.hp[level]) ** 0.78;    // the horde hardens; the blows follow it, not all the way
  const pw = (q) => 1.1 + 0.48 * (q.lv - 1), has = (q, w) => q.ways.includes(w), spec = (w) => S.pass.spec.includes(w), form = (s, f) => !!S.skill[s]?.form.includes(f);
  S.cap = () => (S.wave < 4 ? 3 : S.wave < 8 ? 4 : 5) + (S.hero.legend === 'zeal' ? 1 : 0);
  const each = (f) => { for (const e of S.e) if (!e.dead) f(e); };
  const around = (x, y, r, f) => each((e) => { const d = hyp(e.x - x, e.y - y); if (d < r + e.r * 0.6) f(e, d); });
  const weight = (e) => (KIND[e.k].boss ? 6 : KIND[e.k].big ? 4 : e.k === 'goblin' ? 1 : 1.6);
  const count = (x, y, r) => { let n = 0; around(x, y, r, (e) => { n += weight(e); }); return n; };
  const ground = (e) => !KIND[e.k].air;

  function spawn(k, x, y) {
    const K = KIND[k], hp = K.hp * (K.boss ? 1 : tough()) * (0.93 + R() * 0.14);
    if (!seen[k]) { seen[k] = 1; ev('seen', { k }); }
    const e = { id: id++, k, x: clamp(x, K.r, W - K.r), y, hp, max: hp, r: K.r, slow: 0, stun: 0, burn: 0, hot: 0, tar: 0, load: 0, due: 0, hit: 0, kx: 0, ky: 0, ph: R() * 6.28, atk: 0, mv: 1, dead: 0, act: 6, age: 0 };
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
    if (g.lead) for (const e of S.e.slice(from)) e.run = g.lead;
  }

  // ---- damage. src is who did it, act — by a blow
  function hurt(e, d, src, o = {}) {
    if (e.dead) return;
    if (e.ward && !o.act) d *= 0.6;
    if (e.k === 'armor' && o.light) d *= 0.65;
    if (e.cold && e.stun > 0) d *= 1.35;
    if (e.soft) d *= 1.6;
    e.hp -= d; const real = Math.min(d, e.hp + d); if (!o.soft) e.hit = 1;
    S.stat.by[src] = (S.stat.by[src] || 0) + real; S.stat.all += real; if (o.act) S.stat.blow += real;
    e.sum = (e.sum || 0) + d; e.sumAct ||= o.act; if (!(e.sumT > 0)) e.sumT = 0.35; e.sumSrc = src;
    if (e.hp > 0) return;
    e.dead = 0.001; S.kills++; ev('dead', { x: e.x, y: e.y, k: e.k, src, act: o.act });
    if (o.tally) S.stat.best = Math.max(S.stat.best, ++o.tally.n);
    if (KIND[e.k].boss) ev('bossdead', { x: e.x, y: e.y });
    const { x, y } = e, f = S.hero;
    if (e.cold && e.stun > 0 && (S.tower.left.k === 'frost' && has(S.tower.left, 'shatter') || S.tower.right.k === 'frost' && has(S.tower.right, 'shatter'))) at(0.06, () => { ev('crack', { x, y, r: 52 }); around(x, y, 52, (p) => hurt(p, 26 * might(), 'frost')); });
    if (e.burn > 0 && e.spread) around(x, y, 48, (p) => { if (!(p.burn > 0.5)) light(p, 2.4, e.hot, e.burnSrc, { spread: 0 }); });
    if (e.load > 0 && o.pass) { let n = e.load; around(x, y, 80, (p) => { if (n > 0 && p.load < 6) { p.load++; n--; } }); }
    if (f.k === 'storm') return;
  }
  const push = (e, dy, dx = 0) => { const K = KIND[e.k], q = K.boss ? 0 : K.big ? 0.25 : 1; e.ky += dy * q * 6; e.kx += dx * q * 6; };
  const stun = (e, t) => { const K = KIND[e.k]; if (K.boss) return; e.stun = Math.max(e.stun, K.big ? t * 0.5 : t); };
  const freeze = (e, t) => { if (e.dead) return; e.burn = 0; if (KIND[e.k].boss) { e.slow = Math.max(e.slow, t); return; } if (!(e.stun > 0)) ev('froze', { x: e.x, y: e.y }); stun(e, t); e.cold = 1; };
  function light(e, t, dps, src, o = {}) {
    if (e.dead) return; if (e.cold) { e.cold = 0; e.stun = 0; }
    if (e.tar > 0) { dps *= 2; t += 1; if (!(e.burn > 0)) ev('flare', { x: e.x, y: e.y }); }
    e.burn = Math.max(e.burn, t); if (dps >= e.hot) { e.hot = dps; e.burnSrc = src; e.burnAct = o.act; e.tally = o.tally; } if (o.spread) e.spread = 1;
  }
  const charge = (e, n = 1) => { if (S.hero.k === 'storm' && !e.dead) e.load = Math.min(6, e.load + n); };
  function strikeWall(d, k) { if (S.over) return; calm = 4; S.wall -= d; S.stat.lost[k] = (S.stat.lost[k] || 0) + d; ev('hurt', { d }); if (S.wall <= 0) { S.wall = 0; S.over = 'lost'; ev('lost'); } }

  // ---- whom to shoot: the nearest, bombers first; nobody who is already as good as dead from the arrows in the air
  const aim = (x, far, f = () => 0) => { let b = null, bq = 1e9; each((e) => { if (e.y > far || e.due >= e.hp) return; const q = e.y + Math.abs(e.x - x) * 0.35 - (e.k === 'bomber' ? 130 : 0) + f(e); if (q < bq) { bq = q; b = e; } }); return b; };
  const thick = (far, r, f = () => true) => { let b = null, bq = 0; each((e) => { if (e.y > far || !f(e)) return; const n = count(e.x, e.y, r) * (1.25 - 0.5 * e.y / LEN); if (n > bq) { bq = n; b = e; } }); return b; };
  const speed = (e) => (e.stun > 0 || e.y < 16 ? 0 : KIND[e.k].v * (e.mv || 0));
  const shoot = (x, y, to, o) => {
    const v = o.v, lead = speed(to) * hyp(to.x - x, to.y - y) / v, a = Math.atan2(to.y - lead - y, to.x - x) + (o.turn || 0);
    if (!o.turn) { to.due += o.d; o.to = to; }
    S.shots.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, t: 1.6, hit: new Set(), pierce: 0, ...o });
  };
  const boom = (x, y, r, d, src, o = {}) => { ev('blast', { x, y, r, src, big: o.big }); around(x, y, r, (e, q) => { if (o.ground && !ground(e)) return; hurt(e, d * (1 - 0.3 * q / r) * (o.hotter && e.burn > 0 ? 1.5 : 1), src, o); if (o.light) light(e, o.light, o.dps, src, o); if (o.push) push(e, o.push, (e.x - x) * 0.2); }); if (o.pool) S.zones.push({ k: 'pool', x, y, r: o.pool, t: o.poolT || 3, dps: o.dps, src, act: o.act, tally: o.tally }); };
  function chain(x, y, b, n, d, src, o = {}) { // lightning: from one to the next, each once
    const pts = [[x, y]], got = new Set(); let gap = o.gap || 84;
    while (b && got.size < n) {
      got.add(b); pts.push([b.x, b.y + 14]); if (b.cold && b.stun > 0) n++;                       // ice leads it on
      hurt(b, d * (b.k === 'armor' ? 1.35 : 1), src, o); if (o.charge) charge(b, o.charge); if (o.daze) stun(b, o.daze); d *= o.fade || 0.9;
      let c = null, cq = gap; const p = b; each((e) => { const g = hyp(e.x - p.x, e.y - p.y); if (!got.has(e) && g < cq) { cq = g; c = e; } }); b = c;
    }
    if (pts.length > 1) ev('bolt', { pts, src, act: o.act }); return pts;
  }

  // ---- what the heroes do by themselves
  const PASSIVE = {
    fire(q) {
      const d = pw(q), L = q.legend === 'might' ? 1 : 0;
      if (q.path === 'b') { // lava that stays
        const b = thick(FAR, 46, ground); if (!b) return 0.2;
        for (let i = 0; i <= L; i++) at(i * 0.25, () => { const tx = clamp(b.x + (i ? (R() - 0.5) * 130 : 0), 10, W - 10), ty = Math.max(16, b.y - speed(b) * 0.75); ev('lava', { x: tx, y: ty }); at(0.75, () => boom(tx, ty, 50, 44 * d, 'hero', { push: 5, light: 2.5, dps: 15 * d, pool: 42 + L * 10, poolT: 3.6 })); });
        S.heroAtk = 1; return 1.45;
      }
      const n = q.path === 'a' ? (L ? 5 : 3) : 1, used = new Set(); let any = 0;
      for (let i = 0; i < n; i++) { const b = aim(HERO, FAR, (e) => (used.has(e) ? 500 : 0) + (e.burn > 0.6 ? 70 : 0) + (i ? R() * 180 : 0) - count(e.x, e.y, 40) * 9); if (!b) break; used.add(b); any = 1; shoot(HERO, 40, b, { k: n > 1 ? 'bird' : 'ball', v: n > 1 ? 330 : 420, d: (n > 1 ? 24 : 30) * d, home: n > 1, splash: n > 1 ? 34 : 40, src: 'hero', turn: 0 }); }
      if (!any) return 0.15; S.heroAtk = 1; ev('cast'); return n > 1 ? 1 : 0.82;
    },
    archer(q) {
      const L = q.legend === 'might', d = pw(q), th = S.rage > 0 && form('h2', 'through');
      const b = aim(HERO, FAR, (e) => (e.k === 'shaman' ? -220 : KIND[e.k].air ? -60 : 0) - (q.path === 'b' && KIND[e.k].big ? 260 : 0)); if (!b) return 0.1;
      S.heroAtk = 1; ev('shot');
      if (q.path === 'a') { for (let i = 0; i < (L ? 3 : 2); i++) { const t = i ? aim(HERO, FAR, (e) => (e === b ? 400 : 0) + R() * 220) || b : b; shoot(HERO, 40, t, { k: 'arrow', v: 640, d: 23 * d, leap: L ? 4 : 2, pierce: th ? 2 : 0, light: 1, src: 'hero' }); } return 0.36; }
      if (q.path === 'b') { shoot(HERO, 40, b, { k: 'bolt', v: 820, d: 74 * d, pierce: 99, fat: 1.5, heavy: 1, src: 'hero' }); if (L) { const c = aim(HERO, FAR, (e) => (e === b ? 500 : 0) + R() * 260); if (c) at(0.16, () => { ev('shot'); if (!c.dead) shoot(HERO, 40, c, { k: 'bolt', v: 820, d: 74 * d, pierce: 99, fat: 1.5, heavy: 1, src: 'hero' }); }); } return 0.95; }
      shoot(HERO, 40, b, { k: 'arrow', v: 640, d: 26 * d, pierce: th ? 3 : 0, light: 1, src: 'hero' }); return 0.36;
    },
    storm(q) {
      const L = q.legend === 'might', d = pw(q);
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

  // ---- and the machines. i is 0 on the left, 1 on the right
  const bow = (x, y, b, d, o = {}) => shoot(x, y, b, { k: 'arrow', v: 600, d, light: 1, src: 'pass', ...o });
  const MACHINE = {
    archer(q, x, i) { const b = aim(x, FAR); if (!b) return 0.15; S.towerAtk[i] = 1; ev('shot'); bow(x, 46, b, 20, { src: 'guard' }); return 0.8; },
    cannon(q, x, i) {
      const b = thick(FAR, 50, ground); if (!b) return 0.2; S.towerAtk[i] = 1;
      const go = (dx) => { const tx = clamp(b.x + dx, 10, W - 10), ty = Math.max(14, b.y - speed(b) * 0.6); ev('cannon', { i, x0: x, x: tx, y: ty }); at(0.6, () => boom(tx, ty, 54, 50 * pw(q), 'cannon', { ground: 1, push: 7, dps: 18 * pw(q), pool: has(q, 'napalm') ? 36 : 0 })); };
      go(0); if (has(q, 'twin2')) at(0.28, () => { S.towerAtk[i] = 1; go((R() - 0.5) * 80); }); return 2.1;
    },
    ballista(q, x, i) {
      const b = aim(x, FAR, (e) => -(KIND[e.k].big ? 170 : e.k === 'shaman' || KIND[e.k].air ? 90 : 0)); if (!b) return 0.2; S.towerAtk[i] = 1; ev('ballista', { i });
      for (const turn of has(q, 'three') ? [-0.1, 0, 0.1] : [0]) shoot(x, 46, b, { k: 'bolt', v: 760, d: 52 * pw(q), pierce: 99, turn, heavy: 1, shove: has(q, 'ramrod') ? 13 : 0, ram: has(q, 'ramrod') ? 2 : 1.4, src: 'ballista' }); return 1.3;
    },
    fire(q, x, i) {
      const far = has(q, 'far') ? 430 : 285, b = aim(x, far, (e) => (e.burn > 0.4 ? 160 : 0)); if (!b) return 0.15; S.towerAtk[i] = 1;
      const a = Math.atan2(b.y - 40, b.x - x); ev('flame', { x, a, far });
      each((e) => { const dx = e.x - x, dy = e.y - 40, d = hyp(dx, dy), s = dx * Math.cos(a) + dy * Math.sin(a); if (s > 0 && d < far && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < 14 + s * 0.13 + e.r * 0.5) { hurt(e, 5 * pw(q), 'fire', { soft: 1 }); light(e, 2.6, 16 * pw(q), 'fire', { spread: has(q, 'spread') }); } }); return 0.2;
    },
    storm(q, x, i) { const b = aim(x, FAR, (e) => -(e.k === 'armor' ? 120 : 0) - R() * 160); if (!b) return 0.2; S.towerAtk[i] = 1; chain(x, 70, b, has(q, 'jumps') ? 9 : 4, 36 * pw(q), 'storm', { charge: 1, daze: has(q, 'daze') ? 0.6 : 0 }); return 1.15; },
    tar(q, x, i) { // a pot over the crowd: it sticks, and burns twice as hot
      const b = thick(FAR, 52, (e) => ground(e) && !(e.tar > 1)) || thick(FAR, 52, ground); if (!b) return 0.2; S.towerAtk[i] = 1;
      const tx = b.x, ty = Math.max(16, b.y - speed(b) * 0.65), r = 56; ev('pot', { x0: x, x: tx, y: ty }); at(0.65, () => { ev('splat', { x: tx, y: ty, r }); around(tx, ty, r, (e) => { if (!ground(e)) return; hurt(e, (has(q, 'boil') ? 52 : 24) * pw(q), 'tar'); e.tar = Math.max(e.tar, 4.5); }); if (has(q, 'pool')) S.zones.push({ k: 'tar', x: tx, y: ty, r: 46, t: 4, src: 'tar' }); }); return 1.9;
    },
    frost(q, x, i) { // a splinter of ice: cold to all round it, every third freezes
      const b = thick(FAR, 46); if (!b) return 0.2; S.towerAtk[i] = 1; q.n++; shoot(x, 70, b, { k: 'ice', v: 460, d: 30 * pw(q), splash: 46, chill: 2, freeze: q.n % (has(q, 'deep') ? 2 : 3) === 0 ? (has(q, 'deep') ? 1.9 : 1.3) : 0, src: 'frost' }); return 1.15;
    },
  };
  function passage(i) {
    const p = S.pass, x = PASS[i], b = aim(x, FAR, (e) => (KIND[e.k].air ? -70 : 0) + (spec('flame') && e.burn > 0.5 ? 40 : 0)); if (!b) return 0.12;
    S.passAtk[i] = 1; ev('shot'); p.n[i]++;
    bow(x, 34, b, 17 * pw(p), tip(p.n[i])); if (spec('twin')) { const c = aim(x, FAR, (e) => (e === b ? 300 : 0)); if (c) at(0.1, () => { if (!c.dead) bow(x, 34, c, 14 * pw(p), tip(1)); }); } return 0.95;
  }
  const tip = (n) => ({ flame: spec('flame'), rime: spec('rime') ? (n % 4 === 0 ? 2 : 1) : 0, spark: spec('spark'), ...(spec('heavy') ? { heavy: 1, light: 0, shove: 5, ram: 1.5, k: 'bolt' } : {}) });

  // ---- the blows: each is a thing that happens on the field for some seconds, not a flash
  S.kindOf = (s) => (s === 'wall' ? (S.pass.open ? 'volley' : null) : s[0] === 'h' ? S.skill[s]?.k : S.tower[s].k === 'archer' ? null : S.tower[s].k) || null;
  S.ready = (s) => !!S.kindOf(s) && !S.over && !S.pause && S.seals > 0 && gate <= 0;
  const from = (s) => (s === 'left' ? [TOWER[0], 40] : s === 'right' ? [TOWER[1], 40] : [HERO, 30]);
  const hits = (s, x, y, f) => {
    const B = BLOW[S.kindOf(s)];
    if (B.shape === 'all') each((e) => { if (e.y < LEN) f(e); });
    else if (B.shape === 'ring') around(x, y, B.r, f);
    else if (B.shape === 'band') each((e) => { if (e.y > y - B.h && e.y < y + B.h + 60) f(e); });
    else { const [x0, y0] = from(s), a = Math.atan2(Math.max(20, y - y0), x - x0), c = Math.cos(a), n = Math.sin(a); each((e) => { const dx = e.x - x0, dy = e.y - y0; if (dx * c + dy * n > 0 && Math.abs(-dx * n + dy * c) < B.w + e.r * 0.5) f(e); }); }
  };
  S.value = (s, x, y) => { let v = 0; const k = S.kindOf(s), burst = k === 'burst'; hits(s, x, y, (e) => { if (e.y < LEN - 10) v += burst ? e.load * 0.35 : weight(e) * (k === 'cannon' || k === 'tar' ? +ground(e) : 1); }); return v * (BLOW[k].shape === 'all' && !burst ? 0.45 : 1); };
  S.spot = (s) => { // where the one who strikes would aim himself: the thickest of it, the nearer the better
    let b = null, bq = 0; const k = S.kindOf(s), B = BLOW[k]; if (B.shape === 'all') return { x: HERO, y: 260 };
    each((e) => { if (e.y > FAR + 40) return; const y = B.shape === 'band' ? Math.max(44, e.y - 44) : Math.max(30, e.y), v = S.value(s, e.x, y) * (1.15 - 0.4 * e.y / LEN); if (v > bq) { bq = v; b = { x: e.x, y }; } });
    return b;
  };
  const CAST = {
    fwall(x, y, m, o) { const two = form('h1', 'twowalls'); for (let i = 0; i <= (two ? 1 : 0); i++) S.zones.push({ k: 'fwall', y: Math.min(LEN - 40, y + i * 105), h: 24, t: 6, dps: 29 * m, src: 'hero', tally: o.tally }); ev('fwall', { y }); },
    meteor(x, y, m, o) {
      const rock = form('h2', 'rock'), em = form('h2', 'embers'), n = 8;
      for (let i = 0; i < n; i++) { const last = rock && i === n - 1, a = i * 2.4 + 1, d = last ? 0 : 22 + 12 * Math.sqrt(i) * 1.6, tx = clamp(x + Math.cos(a) * d, 8, W - 8), ty = Math.max(12, y + Math.sin(a) * d * 0.85), t = i * 0.27 + (last ? 0.25 : 0); at(t, () => ev('meteor', { x: tx, y: ty, big: last })); at(t + 0.55, () => boom(tx, ty, last ? 84 : 46, (last ? 95 : 42) * m, 'hero', { ...o, big: last, hotter: 1, push: last ? 22 : 7, light: 2.5, dps: 15 * m, pool: em ? 30 : 0, poolT: 3.5 })); }
    },
    twister(x, y, m, o) { const two = form('h3', 'pair'); for (let i = 0; i <= (two ? 1 : 0); i++) S.zones.push({ k: 'twister', x: clamp(x + (two ? (i ? 60 : -60) : 0), 30, W - 30), y: Math.max(40, y - 60), r: two ? 44 : 52, t: 6.5, d: 11 * m, dps: 16 * m, eat: form('h3', 'eater'), ph: i * 3, src: 'hero', tally: o.tally }); ev('twister', { x, y }); },
    rain(x, y, m, o) { const big = form('h1', 'downpour'); S.zones.push({ k: 'rain', x, y, r: BLOW.rain.r * (big ? 1.25 : 1), t: big ? 5 : 3.6, d: 23 * m, src: 'hero', tally: o.tally }); ev('rain', { x, y }); },
    rage() { S.rage = form('h2', 'breath') ? 9 : 6.5; ev('rage'); },
    lance(x, y, m, o) { const a0 = Math.atan2(Math.max(20, y - 30), x - HERO); for (const t of form('h3', 'fan') ? [-0.3, 0, 0.3] : [0]) S.zones.push({ k: 'lance', x: HERO, y: 30, a: a0 + t, v: 330, w: BLOW.lance.w, d: (form('h3', 'fan') ? 62 : 84) * m, plough: form('h3', 'plough'), hit: new Set(), held: [], t: 2.4, src: 'hero', tally: o.tally }); ev('lance', {}); },
    orb(x, y, m, o) { const two = form('h1', 'twoorbs'); for (let i = 0; i <= (two ? 1 : 0); i++) S.zones.push({ k: 'orb', x: clamp(x + (two ? (i ? 75 : -75) : 0), 20, W - 20), y: Math.max(30, y - 45), v: 17, t: 6, d: 15 * m, echo: 0, ph: i * 2, src: 'hero', tally: o.tally }); ev('orb', { x, y }); },
    magnet(x, y, m, o) { S.zones.push({ k: 'magnet', x, y, r: BLOW.magnet.r, t: 2.8, d: 8 * m, clap: form('h2', 'clap'), cage: form('h2', 'cage'), m, src: 'hero', tally: o.tally }); ev('magnet', { x, y }); },
    burst(x, y, m, o) {
      const go = (k) => { const l = S.e.filter((e) => !e.dead && e.load > 0 && e.y < LEN).sort((a, b) => a.y - b.y); ev('burst', { n: l.length }); l.forEach((e, i) => at(0.1 + i * Math.min(0.05, 1.5 / l.length), () => {
        if (e.dead) return; const n = e.load; e.load = k < 1 ? 0 : form('h3', 'echo') ? n : 0; ev('pop', { x: e.x, y: e.y, n });
        const q = { ...o, pass: form('h3', 'pass') }, { x: ex, y: ey } = e; e.load = e.load || (q.pass ? n : 0); hurt(e, 21 * n * m * k, 'hero', q); if (!e.dead && k === 1 && !form('h3', 'echo')) e.load = 0;
        let j = 0; around(ex, ey, 70, (p) => { if (p !== e && j < 2) { j++; ev('bolt', { pts: [[ex, ey + 14], [p.x, p.y + 14]], src: 'hero', act: 1 }); hurt(p, 9 * n * m * k, 'hero', o); } });
      })); }; go(1); if (form('h3', 'echo')) at(2.2, () => go(0.6));
    },
    volley(x, y, m, o) { for (let i = 0; i < 36; i++) at(Math.floor(i / 4) * 0.2, () => { const a = i % 4, b = aim(PASS[a], LEN - 10, (e) => R() * 260); S.passAtk[a] = 1; if (!b) return; if (!a) ev('volley'); bow(PASS[a], 34, b, 36 * m, { ...tip(i + 1), shove: 8, act: 1, tally: o.tally, big: 1 }); }); },
    cannon(x, y, m, o, s) { const q = S.tower[s], i = s === 'left' ? 0 : 1; for (let n = 0; n < 7; n++) at(n * 0.22, () => { const a = n * 2.4, d = n ? 52 : 0, tx = clamp(x + Math.cos(a) * d, 10, W - 10), ty = Math.max(12, y + Math.sin(a) * d); S.towerAtk[i] = 1; ev('cannon', { i, x0: TOWER[i], x: tx, y: ty, quick: 1 }); at(0.4, () => boom(tx, ty, 58, 40 * m, 'cannon', { ...o, ground: 1, push: 11, dps: 18 * m, pool: has(q, 'napalm') && n % 2 ? 36 : 0 })); }); },
    ballista(x, y, m, o, s) { const i = s === 'left' ? 0 : 1; for (let n = 0; n < 3; n++) at(n * 0.32, () => { const x0 = TOWER[i], a = Math.atan2(Math.max(20, y - 40), x - x0), c = Math.cos(a), q = Math.sin(a); S.towerAtk[i] = 1; ev('ray', { x0, y0: 40, a }); each((e) => { const dx = e.x - x0, dy = e.y - 40, f = dx * c + dy * q; if (f > 0 && Math.abs(-dx * q + dy * c) < BLOW.ballista.w + e.r * 0.5) at(f / 1500, () => { hurt(e, 46 * m * (KIND[e.k].big ? 3 : 1), 'ballista', o); push(e, 15); }); }); }); },
    fire(x, y, m, o) { S.zones.push({ k: 'fwall', y, h: 24, t: 5, dps: 34 * m, src: 'fire', tally: o.tally }); ev('fwall', { y }); },
    storm(x, y, m, o, s) { const q = S.tower[s]; for (let i = 0; i < 14; i++) at(i * 0.14, () => { const l = []; around(x, y, BLOW.storm.r, (e) => l.push(e)); const e = l[Math.floor(R() * l.length)], px = e ? e.x : x + (R() - 0.5) * 160, py = e ? e.y : y + (R() - 0.5) * 120; ev('sky', { x: px, y: py }); around(px, py, 36, (p) => { hurt(p, 38 * m, 'storm', o); charge(p); if (has(q, 'daze')) stun(p, 0.8); }); }); },
    tar(x, y, m, o, s) { ev('pot', { x0: from(s)[0], x, y, big: 1 }); at(0.65, () => { ev('splat', { x, y, r: 92 }); S.zones.push({ k: 'tar', x, y, r: 92, t: 6, d: 13 * m, src: 'tar', act: 1, tally: o.tally }); }); },
    frost(x, y, m, o) { ev('blizzard', { x, y, r: 94 }); for (let i = 0; i < 5; i++) at(i * 0.4, () => around(x, y, 94, (e) => { hurt(e, 17 * m, 'frost', o); if (i === 1) freeze(e, 2.6); else e.slow = Math.max(e.slow, 1.5); })); },
  };
  S.strike = (s, x, y) => {
    if (gate > 0 && x !== undefined && S.seals > 0) { const n = S.wave; at(gate + 0.01, () => { if (S.wave === n) S.strike(s, x, y); }); return true; }   // aimed right after another: it waits its turn, but not past the card
    if (!S.ready(s)) { if (S.kindOf(s) && !S.over && !S.pause && S.seals <= 0) ev('dry'); return false; }
    if (x === undefined) { const p = S.spot(s); if (!p || !S.e.some((e) => !e.dead && e.y < LEN - 10)) { ev('nobody'); return false; } ({ x, y } = p); }
    x = clamp(x, 10, W - 10); y = clamp(y, 24, LEN - 20);
    const k = S.kindOf(s), q = s === 'wall' ? S.pass : s[0] === 'h' ? S.hero : S.tower[s], m = might() * (1 + 0.22 * (q.lv - 1)) * (s[0] === 'h' && S.hero.legend === 'zeal' ? 1.3 : 1), T = { n: 0 };
    S.seals--; gate = 0.4; S.stat.n++; S.stat.used[k] = (S.stat.used[k] || 0) + 1; S.lastBlow = s; S.lastT = S.t; ev('blow', { k, s, x, y });
    CAST[k](x, y, m, { act: 1, tally: T }, s);
    let told = 0; for (const t of [1.6, 3, 4.5, 6.4]) at(t, () => { if (T.n > 9 && T.n > told * 1.4) { told = T.n; ev('tally', { n: T.n }); } });
    return true;
  };

  // ---- what lies and walks on the field
  function zones(dt) {
    for (const z of S.zones) {
      z.t -= dt; z.tick = (z.tick || 0) - dt; const o = { act: 1, tally: z.tally, soft: 1 };
      if (z.k === 'fwall') {
        for (const s of S.shots) if (!s.lit && s.k !== 'ball' && s.k !== 'bird' && s.k !== 'ice' && s.y > z.y) { s.lit = 1; s.d *= 1.3; ev('lit', { x: s.x, y: s.y }); }   // the arrows catch fire on the way
        if (z.tick <= 0) { z.tick = 0.25; each((e) => { if (Math.abs(e.y - z.y) < z.h + e.r * 0.4) { hurt(e, z.dps * 0.25, z.src, o); light(e, 2.6, z.dps * 0.6, z.src, { act: 1, tally: z.tally }); e.slow = Math.max(e.slow, 0.6); } }); }
      } else if (z.k === 'pool') { if (z.tick <= 0) { z.tick = 0.3; around(z.x, z.y, z.r, (e) => { if (ground(e)) light(e, 1.4, z.dps, z.src, { act: z.act, tally: z.tally }); }); }
      } else if (z.k === 'tar') {
        if (z.tick <= 0) { z.tick = 0.4; let hot = 0; around(z.x, z.y, z.r, (e) => { if (!ground(e)) return; e.tar = Math.max(e.tar, 1.5); e.held = S.t + 0.45; if (z.d) hurt(e, z.d, 'tar', o); if (e.burn > 0) hot++; }); if (hot > 1 && z.d && !z.lit) { z.lit = 1; ev('flare', { x: z.x, y: z.y, r: z.r }); S.zones.push({ k: 'pool', x: z.x, y: z.y, r: z.r, t: 3.5, dps: 20 * might(), src: 'tar', act: 1, tally: z.tally }); } }
      } else if (z.k === 'rain') {
        z.n = (z.n || 0) + dt * 17; while (z.n > 1) { z.n--; const a = R() * 6.28, d = Math.sqrt(R()) * z.r; let x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d; const l = []; if (R() < 0.5) { around(z.x, z.y, z.r, (e) => l.push(e)); if (l.length) ({ x, y } = l[Math.floor(R() * l.length)]); } ev('drop', { x, y }); at(0.16, () => around(x, y, 24, (e) => { hurt(e, z.d, 'hero', { act: 1, tally: z.tally, light: 1 }); e.slow = Math.max(e.slow, 0.9); })); }
      } else if (z.k === 'twister') {
        z.ph += dt; if (!(z.seek > 0)) { z.seek = 0.6; const b = thick(LEN - 60, 60, (e) => hyp(e.x - z.x, e.y - z.y) < 260); if (b) { z.tx = b.x; z.ty = b.y; } } z.seek -= dt;
        const dx = (z.tx ?? z.x) - z.x, dy = (z.ty ?? z.y) - z.y, d = hyp(dx, dy) || 1, v = Math.min(d, 85 * dt); z.x += dx / d * v + Math.sin(z.ph * 5) * 22 * dt; z.y += dy / d * v;
        around(z.x, z.y, z.r * 1.5, (e, g) => { if (KIND[e.k].big) return; const a = Math.atan2(e.y - z.y, e.x - z.x) + 1.9, p = 95 * dt; e.x += Math.cos(a) * p; e.y = Math.max(14, e.y + Math.sin(a) * p * 0.8); e.held = S.t + 0.15; e.spin = g < z.r ? 0.3 : 0; });
        if (z.tick <= 0) { z.tick = 0.2; const was = z.tally.n; around(z.x, z.y, z.r, (e) => { hurt(e, z.d * (KIND[e.k].big ? 1.8 : 1), 'hero', o); light(e, 2.2, z.dps, 'hero', { act: 1, tally: z.tally, spread: 0 }); }); if (z.eat) { const n = z.tally.n - was; z.r = Math.min(88, z.r + n * 2.2); z.d *= 1 + n * 0.02; z.t = Math.min(6.5, z.t + n * 0.06); } }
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

  // ---- the chiefs: one habit each
  function chief(e, dt) {
    e.act -= dt; e.soft = 0;
    if (e.k === 'boss' && e.act <= 0) { e.act = 9; e.show = 1; ev('roar', { x: e.x, y: e.y }); for (let i = 0; i < 8; i++) { const g = spawn('goblin', e.x + (i - 3.5) * 34, e.y + 24 + (i % 2) * 18); g.age = 9; } }
    if (e.k === 'ram') { // winds up, dashes, then sits down and is soft
      if (e.phase === 'wind') { if (e.act <= 0) { e.phase = 'charge'; e.act = 0.9; } return 0; }
      if (e.phase === 'charge') { if (e.act <= 0 || e.y < 60) { e.phase = 'tired'; e.act = 3.2; ev('thud', { x: e.x, y: e.y }); } return 14; }
      if (e.phase === 'tired') { e.soft = 1; if (e.act <= 0) { e.phase = null; e.act = 6.5; } return 0; }
      if (e.act <= 0) { e.phase = 'wind'; e.act = 1.3; ev('roar', { x: e.x, y: e.y }); }
    }
    if (e.k === 'witch' && e.act <= 0) { e.act = 8; e.show = 1; ev('roar', { x: e.x, y: e.y, green: 1 }); let n = 0; around(e.x, e.y, 230, (p) => { if (p !== e && n < 14) { n++; p.hp = Math.min(p.max, p.hp + p.max * 0.5); p.hit = 0; ev('heal', { x: p.x, y: p.y }); } }); for (let i = 0; i < 5; i++) { const g = spawn('bat', e.x + (i - 2) * 38, e.y + 30); g.age = 9; } }
    if (e.show > 0) e.show -= dt; return 1;
  }

  // ---- the cards: whose turn it is is fixed, so that everyone grows; what he becomes is the player's
  const mix = (l) => l.map((v) => [R(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  function rest() { // what is still to be had, by seats
    const o = { hero: [], left: [], right: [], wall: [] };
    for (const s of ['left', 'right']) { const q = S.tower[s]; if (q.k !== 'archer') for (const w of WAYS[q.k]) if (!has(q, w)) o[s].push({ seat: s, k: q.k, way: w }); }
    for (const w of Lv.wall) if (!spec(w)) o.wall.push({ seat: 'wall', spec: w });
    for (const s of ['h1', 'h2', 'h3']) for (const f of Lv.forms[S.skill[s]?.k] || []) if (!form(s, f)) o.hero.push({ seat: 'hero', skill: s, k: S.skill[s].k, form: f });
    return o;
  }
  function makeOffer() {
    const n = S.picks + 1, tw = (seat) => Lv.towers.map((k) => ({ seat, k, new: 1 })), sk = (s, i) => Lv.forms[Lv.skills[i]].map((f) => ({ seat: 'hero', skill: s, k: Lv.skills[i], form: f, new: 1 }));
    if (n === 1) return tw('left'); if (n === 2) return sk('h2', 1); if (n === 3) return Lv.wall.map((w) => ({ seat: 'wall', spec: w, new: 1 }));
    if (n === 4) return ['a', 'b'].map((p) => ({ seat: 'hero', path: p })); if (n === 5) return tw('right').filter((c) => c.k !== S.tower.left.k); if (n === 6) return sk('h3', 2);
    if (n === 8) return ['might', 'zeal'].map((l) => ({ seat: 'hero', legend: l }));
    const o = rest(), out = []; for (const s of mix(Object.keys(o))) { const c = mix(o[s])[0] || { seat: s, more: 1, k: s === 'hero' ? S.hero.k : s === 'wall' ? 'volley' : S.tower[s].k }; if (out.length < 3) out.push(c); } return out;
  }
  S.pick = (i) => {
    const c = S.offer[i]; if (!c) return; S.offer = []; S.pause = null; S.picks++; S.taken.push(c);
    if (c.seat === 'hero') { const h = S.hero; if (c.path) { h.path = c.path; h.lv++; } else if (c.legend) { h.legend = c.legend; if (c.legend === 'might') h.lv++; } else if (c.skill) { S.skill[c.skill] ||= { k: c.k, form: [] }; S.skill[c.skill].form.push(c.form); h.lv += c.new ? 0.5 : 1; } else h.lv += 1.5; }
    else if (c.seat === 'wall') { const p = S.pass; p.open = true; if (c.spec) p.spec.push(c.spec); p.lv += c.more ? 2 : 1; }
    else { const q = S.tower[c.seat]; if (c.new) S.tower[c.seat] = { k: c.k, lv: 1.3, ways: [], cd: 0.5, n: 0 }; else { q.lv += c.more ? 1.5 : 0.7; if (c.way) q.ways.push(c.way); } }
    ev('picked', { seat: c.seat }); nextWave();
  };
  function nextWave() { S.wave++; S.wt = 0; S.seals = S.cap(); queue = waveOf(level, S.wave); S.total = queue.reduce((a, g) => a + g.n, 0); each(() => S.total++); S.cameT = 0; ev('wave', { n: S.wave }); }
  S.progress = () => { let left = queue.reduce((a, g) => a + g.n, 0); each((e) => { if (e.age < 9 || e.y < LEN) left += 1; }); return 1 - Math.min(1, left / Math.max(1, S.total)); };
  nextWave();

  // ---- one step
  S.step = () => {
    if (S.over || S.pause) return; const dt = DT; S.t += dt; S.wt += dt; gate -= dt;
    S.heroAtk = Math.max(0, S.heroAtk - dt * 4); for (const l of [S.towerAtk, S.passAtk]) for (let i = 0; i < l.length; i++) l[i] = Math.max(0, l[i] - dt * 4); if (S.rage > 0) S.rage -= dt;
    const due = later.filter((l) => l.at <= S.t); later = later.filter((l) => l.at > S.t); for (const l of due) if (!S.over) l.f();
    let alive = S.e.reduce((a, e) => a + (e.dead ? 0 : 1), 0);
    while (queue.length && (queue[0].t <= S.wt || alive <= PACE.left && S.wt > S.cameT + PACE.gap)) { const g = queue.shift(), d = g.t - S.wt; if (d > 0) for (const q of queue) q.t -= d; group(g); alive += g.n; S.cameT = S.wt; }   // few left: the next come at once
    // the last few of a wave do not hold up the card: they are still on the field when the next ones come
    if (!queue.length && S.wt > S.cameT + 1 && (S.wave >= WAVES ? !S.e.length : alive <= PACE.tail && !S.e.some((e) => !e.dead && KIND[e.k].big))) { S.seals = 0; if (S.wave >= WAVES) { S.over = 'won'; ev('won'); return; } S.wall = Math.min(100, S.wall + 8); S.offer = makeOffer(); S.pause = 'card'; ev('card'); return; }
    for (const e of S.e) { e.ward = 0; e.due = Math.max(0, e.due); }
    for (const s of S.e) if (s.k === 'shaman' && !s.dead && !(s.stun > 0)) around(s.x, s.y, 90, (e) => { if (e !== s && e.k !== 'shaman') e.ward = 1; });
    zones(dt);
    const A = S.e.filter((e) => !e.dead), last = !queue.length && A.length <= 4;
    for (const e of S.e) {
      if (e.sumT > 0 && (e.sumT -= dt) <= 0 || e.dead && e.sum) { if (e.sumAct || e.sum > 60) ev('num', { x: e.x, y: e.y, n: Math.round(e.sum), big: e.sum > 130, src: e.sumSrc, act: e.sumAct }); e.sum = 0; e.sumAct = 0; e.sumT = 0; }
      if (e.dead) { e.dead += dt; continue; }
      const K = KIND[e.k]; e.hit = Math.max(0, e.hit - dt * 6); e.slow -= dt; e.tar -= dt; e.spin -= dt; e.mv = 0; e.age += dt;
      if (e.burn > 0) { e.burn -= dt; hurt(e, e.hot * dt, e.burnSrc, { soft: 1, tally: e.tally, act: e.burnAct }); if (e.burn <= 0) { e.hot = 0; e.tally = null; e.burnAct = 0; e.spread = 0; } if (e.dead) continue; }
      if (e.kx || e.ky) { e.x += e.kx * dt; e.y = clamp(e.y + e.ky * dt, 12, LEN + 60); const q = Math.exp(-6 * dt); e.kx *= q; e.ky *= q; if (Math.abs(e.kx) + Math.abs(e.ky) < 1) e.kx = e.ky = 0; }
      if (e.stun > 0) { e.stun -= dt; if (e.stun <= 0) e.cold = 0; continue; }
      const go = K.boss ? chief(e, dt) : 1;
      const drag = (e.slow > 0 ? 0.6 : 1) * (e.tar > 0 ? 0.65 : 1) * (e.held > S.t ? (K.big ? 0.6 : 0.15) : 1);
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
    const quick = (k) => dt * (S.rage > 0 ? (k === 'archer' ? 2.6 : k === 'ballista' ? 2 : 1.5) : 1);
    const h = S.hero; if ((h.cd -= quick(h.k)) <= 0) h.cd = PASSIVE[h.k](h);
    for (const [s, i] of [['left', 0], ['right', 1]]) { const q = S.tower[s]; if ((q.cd -= quick(q.k)) <= 0) q.cd = MACHINE[q.k](q, TOWER[i], i); }
    for (let i = 0; i < 4; i++) if ((S.pass.cd[i] -= quick('archer')) <= 0) S.pass.cd[i] = passage(i);
    for (const s of S.shots) {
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
    calm -= dt; S.e = S.e.filter((e) => !(e.dead > 0.5));
  };
  function land(s, e) {
    const o = { light: s.light, act: s.act, tally: s.tally }, d = s.d * (KIND[e.k].big && s.ram ? s.ram : 1);
    if (s.to === e) { e.due -= s.d; s.to = null; }
    if (s.splash) { const ice = s.k === 'ice'; ev(ice ? 'chill' : 'puff', { x: e.x, y: e.y, r: s.splash }); around(e.x, e.y, s.splash, (p, g) => { hurt(p, d * (p === e ? 1 : 0.6), s.src, o); if (ice) { p.slow = Math.max(p.slow, s.chill); if (s.freeze) freeze(p, s.freeze); } else light(p, 2.6, 11 * pw(S.hero), 'hero', { spread: S.hero.path === 'a' }); }); return; }
    hurt(e, d, s.src, o); ev('hit', { x: e.x, y: e.y, heavy: s.heavy });
    if (s.lit) light(e, 2.6, 15 * might(), 'hero', { act: 1 }); if (s.flame) light(e, 2.2, 10 * pw(S.pass), s.src);
    if (s.rime) { e.slow = Math.max(e.slow, 1.4); if (s.rime > 1) freeze(e, 0.9); } if (s.shove) push(e, s.shove);
    if (s.spark) { charge(e); let c = null, cq = 80; each((p) => { const g = hyp(p.x - e.x, p.y - e.y); if (p !== e && g < cq) { cq = g; c = p; } }); if (c) { ev('bolt', { pts: [[e.x, e.y + 14], [c.x, c.y + 14]], src: 'pass', thin: 1 }); hurt(c, s.d * 0.55, s.src, o); charge(c); } }
  }
  return S;
}

// ---- players for the check: one who only takes cards, one who presses whatever there is, one who waits for a crowd
const take = (S) => { if (S.pause === 'card') { S.pick(Math.floor(S.t * 31 + S.kills) % S.offer.length); return true; } return false; };
export const PLAYERS = {
  none(S) { take(S); },
  spam(S) { if (take(S) || S.seals < 1) return; const l = SLOTS.filter((s) => S.kindOf(s)); S.strike(l[S.stat.n % l.length]); },
  good(S) {
    if (take(S) || S.seals < 1) return; let b = null, bv = 0;
    for (const s of SLOTS) if (S.ready(s)) { const p = S.spot(s); if (!p) continue; const v = S.value(s, p.x, p.y) * (S.lastBlow === s ? 0.6 : 1); if (v > bv) { bv = v; b = [s, p.x, p.y]; } }
    const left = S.progress() > 0.7 ? 0.5 : 1, low = S.e.filter((e) => !e.dead && e.y < 90).length, want = (8 + S.wave * 0.9) * left; if (b && (low > 5 || bv >= want && !(S.t - S.lastT < 2.2))) S.strike(...b);
  },
};
