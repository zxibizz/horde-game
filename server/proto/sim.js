// Prototype: one ice mage on the wall. The rules of the battle, no pictures: x 0..390 across, y up from the wall.
export const W = 390, LEN = 600, DT = 1 / 30, HERO = 195, TOWER = [41, 349];
export const KIND = {
  goblin: { hp: 25, v: 37, r: 13, dps: 3, w: 1, small: 1 },
  armor: { hp: 92, v: 28, r: 15, dps: 5, w: 2 },
  runner: { hp: 44, v: 74, r: 15, dps: 5, w: 1.5, small: 1, sly: 1 },
  bat: { hp: 36, v: 50, r: 13, dps: 4, w: 0, air: 1 },
  bomber: { hp: 56, v: 44, r: 14, dps: 0, w: 1, bomb: 34, small: 1 },
  shaman: { hp: 190, v: 24, r: 15, dps: 5, w: 2, stop: 300, ward: 95 },
  troll: { hp: 660, v: 22, r: 30, dps: 18, w: 6, big: 1 },
  boss: { hp: 5200, v: 11, r: 50, dps: 60, w: 99, big: 1, boss: 1 },
};
export const STYLES = ['frost', 'bow', 'herd', 'pylon'];
// card: who may get it — '' any, a style's own, or a legend
export const CARDS = {
  hook: '', bounce: '', ball: '', pull: '', fence: '', fall: '', guard: '', carry: '', melt: '', echo: '', trap: '', fork: '', spring: '', rampart: '',
  roll: 'frost', hail: 'frost', through: 'bow', twin: 'bow', whistle: 'herd', pack: 'herd', third: 'pylon', arc: 'pylon',
  chain: '*', giant: '*', two: '*',
};
export const MODS = ['cannon', 'ballista', 'shield', 'bell', 'beam', 'mirror'];
// what each wall has to offer: the arsenal of four
export const ARSENAL = [['cannon', 'beam', 'shield', 'ballista'], ['mirror', 'bell', 'cannon', 'beam'], ['ballista', 'mirror', 'shield', 'bell']];
// [second, who, how many, where (l c r, x — away from the ice), how (heap row lane rnd)]
export const WAVES = [
  { time: 66, flow: 1.7, tough: 1, list: [[0, 'goblin', 11, 'c', 'heap'], [9, 'goblin', 13, 'l', 'heap'], [15, 'runner', 2, 'r', 'lane'], [20, 'goblin', 12, 'r', 'heap'], [24, 'runner', 3, 'x', 'lane'], [29, 'armor', 4, 'c', 'row'], [30, 'goblin', 8, 'l', 'heap'], [36, 'bomber', 2, 'x', 'lane'], [40, 'goblin', 16, 'c', 'heap'], [45, 'runner', 4, 'x', 'lane'], [50, 'shaman', 1, 'c', 'heap'], [50, 'armor', 4, 'c', 'row'], [56, 'goblin', 16, 'l', 'heap'], [58, 'bomber', 3, 'r', 'lane'], [62, 'troll', 1, 'c', 'heap']] },
  { time: 70, flow: 1.9, tough: 1.6, list: [[2, 'goblin', 12, 'l', 'heap'], [6, 'bat', 5, 'r', 'heap'], [12, 'armor', 5, 'r', 'row'], [15, 'runner', 4, 'x', 'lane'], [21, 'troll', 1, 'l', 'heap'], [23, 'goblin', 13, 'r', 'heap'], [29, 'bat', 7, 'l', 'heap'], [33, 'shaman', 1, 'r', 'heap'], [34, 'goblin', 16, 'r', 'heap'], [40, 'bomber', 4, 'x', 'lane'], [45, 'armor', 7, 'c', 'row'], [49, 'runner', 6, 'x', 'lane'], [54, 'troll', 1, 'r', 'heap'], [55, 'troll', 1, 'l', 'heap'], [60, 'bat', 9, 'c', 'heap'], [63, 'goblin', 21, 'c', 'heap'], [66, 'shaman', 2, 'c', 'row']] },
  { time: 70, flow: 2.1, tough: 2.3, boss: 46, list: [[2, 'runner', 5, 'l', 'lane'], [4, 'goblin', 13, 'r', 'heap'], [10, 'bat', 7, 'c', 'heap'], [14, 'bomber', 4, 'x', 'lane'], [18, 'troll', 2, 'c', 'row'], [22, 'goblin', 16, 'l', 'heap'], [27, 'shaman', 2, 'c', 'row'], [28, 'armor', 8, 'c', 'row'], [34, 'runner', 6, 'x', 'lane'], [39, 'bat', 10, 'r', 'heap'], [43, 'goblin', 18, 'c', 'heap'], [56, 'bomber', 4, 'x', 'lane'], [62, 'armor', 6, 'l', 'heap'], [68, 'goblin', 18, 'r', 'heap']] },
];
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
export const radiusOf = (S, ice) => 54 + 8.2 * Math.pow(ice.load, 0.85) + ice.bombs * 22;

export function makeBattle({ stage = 0, style = 'frost', cards = [], mods = [null, null], seed = 1 } = {}) {
  const R = rng(seed * 7919 + stage * 101 + 3), wave = WAVES[stage], has = (c) => cards.includes(c);
  const S = { t: 0, stage, style, cards, mods, R, has, e: [], shots: [], ices: [], zones: [], pylons: [], beasts: [], balls: [], guards: [], traps: [], ev: [], later: [], wall: 100, shield: 0, shieldMax: 0, cold: 0, over: null, fire: 0, n: 0, kills: 0, pause: null, mt: [0, 0], fallN: 0,
    stat: { shat: 0, caught: 0, moved: 0, best: 0, burst: 0, melted: 0, lost: {}, by: {} }, boss: null, seen: {} };
  let id = 1, li = 0, flow = 0, picks = [0.3, 0.66];
  if (mods.includes('shield')) S.shield = S.shieldMax = 30;
  const P = () => (1 + 0.1 * cards.length) * 1;           // every card also makes him a little stronger
  const ev = (type, o = {}) => S.ev.push({ type, ...o });
  const free = (e) => !e.dead && !e.held, ground = (e) => !KIND[e.k].air;
  S.later = []; const later = (t, f) => S.later.push({ at: S.t + t, f });

  function spawn(k, x, y, o = {}) {
    const K = KIND[k], hp = K.hp * (K.boss ? 1 : wave.tough) * (0.92 + R() * 0.16);
    const e = { id: id++, k, x: clamp(x, K.r, W - K.r), y, hp, max: hp, r: K.r, slow: 0, stun: 0, cold: 0, safe: 0, hit: 0, kx: 0, ky: 0, ph: R() * 6.28, atk: 0, mv: 1, held: null, dead: 0, ...o };
    if (!S.seen[k]) { S.seen[k] = 1; ev('seen', { k }); }
    S.e.push(e); return e;
  }
  function pack(k, n, where, how) {
    const ice = S.ices[0];
    if (where === 'x') where = ice ? (ice.x > W / 2 ? 'l' : 'r') : R() < 0.5 ? 'l' : 'r';
    const cx = { l: 75, c: 195, r: 315 }[where], top = LEN + 24;
    for (let i = 0; i < n; i++) {
      if (how === 'row') spawn(k, W * (i + 0.5) / n, top + (R() - 0.5) * 14);
      else if (how === 'lane') spawn(k, cx + (R() - 0.5) * 26, top + i * 34);
      else { const a = i * 2.4, d = 15 * Math.sqrt(i) * (KIND[k].big ? 3 : 1.25); spawn(k, cx + Math.cos(a) * d, top + 30 + Math.sin(a) * d); }
    }
  }
  function hurt(e, d, src, o = {}) {
    if (e.dead) return;
    if (!o.raw && e.ward) d *= 0.35;
    if (e.k === 'armor' && src === 'shot' && !e.held) d *= 0.6;
    e.hp -= d; e.hit = 1; S.stat.by[src] = (S.stat.by[src] || 0) + Math.min(d, e.hp + d);
    if (o.num || d > 40) ev('num', { x: e.x, y: e.y, n: Math.round(d), big: d > 90, src });
    if (e.hp <= 0) {
      e.dead = 0.001; S.kills++; if (e.held) { e.held.load -= KIND[e.k].w; e.held.n--; if (e.k === 'bomber') e.held.bombs--; e.held = null; }
      ev('dead', { x: e.x, y: e.y, k: e.k, src });
      if (e.k === 'boss') { S.over = 'won'; ev('bossdead', { x: e.x, y: e.y }); }
    }
  }
  const push = (e, dy, dx = 0) => { const K = KIND[e.k]; if (K.boss) return; const q = K.big ? 0.25 : 1; e.ky += dy * q * 6; e.kx += dx * q * 6; };
  const around = (x, y, r, f) => { for (const e of S.e) if (!e.dead && hyp(e.x - x, e.y - y) < r + e.r * 0.6) f(e, hyp(e.x - x, e.y - y)); };

  // ---- the ice
  S.canIce = () => S.cold <= 0;
  S.place = (x, y) => {
    if (S.over || S.pause) return false;
    x = clamp(x, 30, W - 30); y = clamp(y, 26, LEN - 40);
    const lim = has('two') ? 2 : 1;
    const bounce = has('spring') && S.lastX !== undefined && (S.lastX < W / 2) !== (x < W / 2);
    if (S.ices.length < lim && S.cold > 0 && !bounce) { ev('dry'); return false; }
    const w = has('fence') ? 188 : 132, cap = (has('fence') ? 19 : 13);
    if (S.ices.length >= lim) { // move the oldest: the caught go free, or come along
      const old = S.ices.shift(), kept = S.e.filter((e) => e.held === old);
      S.stat.moved++;
      const nw = newIce(x, y, w, cap); nw.life = old.life; if (has('trap')) S.traps.push({ x: old.x, y: old.y, t: 12, n: 2 });
      kept.sort((a, b) => KIND[b.k].w - KIND[a.k].w).forEach((e, i) => {
        if (has('carry') && i < 5) { const a = (i - 2) * 22; e.x = clamp(x + a, e.r, W - e.r); e.y = y + 16 + (i % 2) * 14; e.held = null; e.safe = 0; } else { e.held = null; e.safe = 1.4; }
      });
      if (has('roll')) for (const z of S.zones) if (z.k === 'storm') { z.tx = x; z.ty = y; }
      ev('move', { x0: old.x, y0: old.y, x, y }); return nw;
    }
    if (has('roll')) for (const z of S.zones) if (z.k === 'storm') { z.tx = x; z.ty = y; }
    const ice = newIce(x, y, w, cap); ev('ice', { x, y, w }); return ice;
  };
  function newIce(x, y, w, cap) { const i = { id: id++, x, y, w, cap, load: 0, bombs: 0, n: 0, age: 0, life: 9, first: false }; S.ices.push(i); return i; }
  function freeAll(ice, safe) { for (const e of S.e) if (e.held === ice) { e.held = null; e.safe = safe; } }
  function wave2(x, y, w) { for (const e of S.e) if (!e.dead && Math.abs(e.x - x) < w * 0.8 && e.y > y - 20) { push(e, 95 * clamp(1.3 - (e.y - y) / 500, 0.3, 1)); e.slow = Math.max(e.slow, 2); } ev('wave', { x, y, w }); }
  S.shatter = (ice = null) => {
    if (S.over || S.pause) return false;
    const list = ice ? [ice] : S.ices.slice();
    if (!list.length) return false;
    for (const i of list) boom(i);
    S.cold = 2; S.lastX = list[0].x; return true;
  };
  function burstAt(x, y, r, d, src, o = {}) {
    const died = [];
    around(x, y, r, (e, q) => {
      const was = e.held, k = was ? 1.6 : 1 - 0.35 * q / r;
      if (was) { e.held = null; e.safe = 1; }
      hurt(e, d * k, src, { raw: 1, num: 1 });
      if (e.dead) died.push(e); else { e.slow = Math.max(e.slow, 2.2); const a = Math.atan2(e.y - y, e.x - x); push(e, 26 + Math.sin(a) * 14, Math.cos(a) * 16); }
    });
    if (has('chain') && !o.chain) { let gen = died.slice(0, 9); gen.forEach((e, i) => later(0.12 + i * 0.05, () => { ev('crack', { x: e.x, y: e.y, r: 46 }); burstAt(e.x, e.y, 46, d * 0.45, 'chain', { chain: 1 }); })); }
    return died;
  }
  function boom(ice) {
    S.ices.splice(S.ices.indexOf(ice), 1);
    const L = ice.load, n = ice.n, r = radiusOf(S, ice), d = (26 + 12.5 * L + ice.bombs * 30) * P(), { x, y } = ice;
    const held = S.e.filter((e) => e.held === ice);
    const before = S.kills; S.stat.shat++; S.stat.caught += held.length; S.stat.best = Math.max(S.stat.best, held.length);
    ev('shatter', { x, y, r, n: held.length, w: ice.w });
    const cy = y + Math.min(40, held.length * 2.5);
    burstAt(x, cy, r, d, 'shatter');
    for (const e of held) if (!e.dead && e.held === ice) { e.held = null; e.safe = 1; hurt(e, d * 1.2, 'shatter', { raw: 1, num: 1 }); }
    later(0.05, () => ev('tally', { x, y: cy, n: S.kills - before }));
    if (!held.length) return;
    if (S.shieldMax) S.shield = Math.min(S.shieldMax, S.shield + 1.6 * L);
    if (mods.includes('mirror')) later(0.35, () => { const c = mods.filter((m) => m === 'mirror').length; ev('shatter', { x: W - x, y, r, n: 0, w: ice.w, mirror: 1 }); burstAt(W - x, cy, r, d * 0.6 * c, 'mirror'); });
    if (has('echo')) later(1.6, () => { ev('shatter', { x, y, r, n: 0, w: ice.w, echo: 1 }); burstAt(x, cy, r, d * 0.6, 'echo'); });
    if (style === 'frost') S.zones.push({ k: 'storm', x, y: cy, tx: x, ty: cy, r: 62 + L * 2.6, t: 6, life: 6, tick: 0, hail: 0 });
    if (style === 'bow') ray(x, y, 13 + L * 1.7, d * 0.9);
    if (style === 'bow' && has('twin')) later(0.3, () => ray(x, y, 13 + L * 1.7, d * 0.6));
    if (style === 'herd') { const m = Math.min(has('pack') ? 10 : 6, held.length); for (let i = 0; i < m; i++) S.beasts.push({ k: 'wolf', x: x + (i - m / 2) * 17, y: y + 6, t: has('pack') ? 11 : 8, bite: 0, ph: R() * 6, to: null }); }
    if (style === 'pylon') { S.pylons = S.pylons.filter((p) => hyp(p.x - x, p.y - y) > 60); S.pylons.push({ x, y, t: 13, life: 13, cd: 0.4 }); const lim = has('third') ? 3 : 2; while (S.pylons.length > lim) S.pylons.shift(); ev('pylon', { x, y }); }
    if (has('giant') && held.length >= 4) { S.beasts.push({ k: 'giant', x, y: y + 10, t: 14, ph: 0, seen: new Map() }); ev('giant', { x, y }); }
  }
  function ray(x, y, w, d) { // from the mage through the ice to the far end
    const a = Math.atan2(y + 20, x - HERO), ux = Math.cos(a), uy = Math.sin(a);
    ev('ray', { x0: HERO, y0: -20, x1: HERO + ux * 800, y1: -20 + uy * 800, w });
    for (const e of S.e) if (!e.dead) { const t = (e.x - HERO) * ux + (e.y + 20) * uy, s = Math.abs(-(e.x - HERO) * uy + (e.y + 20) * ux); if (t > 0 && s < w + e.r * 0.7) hurt(e, d, 'ray', { raw: 1, num: 1 }); }
  }

  // ---- the shots
  function shoot(x, y, to, o = {}) {
    const a = Math.atan2(to.y - y, to.x - x) + (o.turn || 0), v = o.v || (style === 'bow' ? 720 : 520);
    S.shots.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, d: o.d, pierce: o.pierce || 0, bounce: o.bounce || 0, hit: new Set(), t: 1.6, split: o.split || 0, k: o.k || (style === 'bow' ? 'arrow' : 'shard'), only: to.held ? to : null, main: o.main });
  }
  const aim = (x, y, far = 900) => { let b = null, bq = 1e9; for (const e of S.e) { if (e.dead || e.y > LEN) continue; const q = (e.held ? 5000 : 0) + e.y + hyp(e.x - x, e.y - y) * 0.15 - (e.k === 'bomber' ? 60 : 0); if (q < bq && hyp(e.x - x, e.y - y) < far) { bq = q; b = e; } } return b; };
  const lead = (e, x, y, v) => ({ x: e.x, y: e.y - (e.held || e.stun > 0 || e.y < 14 ? 0 : KIND[e.k].v * (e.slow > 0 ? 0.5 : 1) * hyp(e.x - x, e.y - y) / v), held: e.held });
  function hero(dt) {
    S.fire -= dt; if (S.fire > 0) return;
    const b = aim(HERO, 0); if (!b) return;
    S.fire = style === 'bow' ? 0.62 : 0.46; S.n++;
    const d = (style === 'bow' ? 20 : 15) * P(), to = lead(b, HERO, 0, style === 'bow' ? 720 : 520); to.held = b.held ? b : null;
    const o = { d, pierce: style === 'bow' ? (has('through') ? 99 : 2) : 0, bounce: has('bounce') ? 2 : 0, main: 1 };
    const c0 = S.ices[0], fork = has('fork') && c0 ? (c0.y > 210 ? 1 : 2) : 0; if (fork === 2) { o.pierce += 3; o.d *= 1.35; }
    const sh = { x: to.x, y: to.y, held: b.held }; shoot(HERO, 8, sh, o); if (b.held) S.shots.at(-1).only = b;
    if (fork === 1) for (const t of [-0.17, 0.17]) shoot(HERO, 8, { x: to.x, y: to.y }, { ...o, d: d * 0.6, turn: t, main: 0 });
    if (has('ball') && S.n % 6 === 0) { S.balls.push({ x: HERO, y: 10, vx: (to.x - HERO) / Math.max(60, hyp(to.x - HERO, to.y)) * 150, r: 15, seen: new Set() }); ev('ball'); }
    S.heroAtk = 1; S.heroAim = Math.atan2(to.y, to.x - HERO); ev('shot', { x: HERO });
  }
  function shots(dt) {
    for (const s of S.shots) {
      s.px = s.x; s.py = s.y; s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt;
      if (s.x < -10 || s.x > W + 10 || s.y > LEN + 30 || s.y < -10) { s.t = 0; continue; }
      if (style === 'pylon' && !s.split) for (const p of [...S.pylons, ...S.ices]) if (s.from !== p && p.age !== 0 && Math.abs(s.x - p.x) < (p.w ? p.w / 2 : 22) && s.py <= p.y + 6 && s.y >= p.y - 6) {
        s.split = 1; for (const t of [-0.24, 0.24]) S.shots.push({ ...s, vx: Math.cos(s.a + t) * 520, vy: Math.sin(s.a + t) * 520, a: s.a + t, hit: new Set(), only: null, t: 1.2 }); ev('split', { x: s.x, y: s.y }); break;
      }
      for (const e of S.e) {
        if (e.dead || s.hit.has(e.id) || (e.held && s.only !== e)) continue;
        const dx = e.x - s.x, dy = e.y - s.y, l = hyp(s.vx, s.vy), t = clamp(-(dx * s.vx + dy * s.vy) / l, 0, l * dt), qx = dx + s.vx / l * t, qy = dy + s.vy / l * t;
        if (qx * qx + qy * qy > (e.r + 5) ** 2) continue;
        s.hit.add(e.id); hurt(e, s.d, 'shot'); ev('hit', { x: e.x, y: e.y });
        if (!e.dead) { if (has('hook') && s.main) push(e, 17);  }
        if (s.pierce-- > 0) continue;
        if (s.bounce-- > 0) { let b = null, q = 170; for (const o of S.e) if (free(o) && !s.hit.has(o.id)) { const g = hyp(o.x - e.x, o.y - e.y) - (KIND[o.k].air ? 60 : 0); if (g < q) { q = g; b = o; } } if (b) { const a = Math.atan2(b.y - s.y, b.x - s.x); s.vx = Math.cos(a) * 520; s.vy = Math.sin(a) * 520; s.a = a; s.t = 0.6; s.pierce = 0; s.only = null; break; } }
        s.t = 0; break;
      }
    }
    S.shots = S.shots.filter((s) => s.t > 0);
  }

  // ---- the side towers: this wall only
  function towers(dt) {
    mods.forEach((m, i) => {
      const x = TOWER[i]; S.mt[i] -= dt;
      if (m === 'cannon' && S.mt[i] <= 0) {
        let b = null, bq = 0.5; for (const e of S.e) if (!e.dead && !e.held && ground(e) && e.y < LEN - 40) { let q = 0; for (const o of S.e) if (!o.dead && !o.held && hyp(o.x - e.x, o.y - e.y) < 50) q += KIND[o.k].big ? 3 : 1; if (q > bq) { bq = q; b = e; } }
        if (b) { S.mt[i] = 3; const tx = b.x, ty = b.y - KIND[b.k].v * 0.7; ev('cannon', { i, x0: x, x: tx, y: ty }); later(0.7, () => { ev('blast', { x: tx, y: ty, r: 52 }); around(tx, ty, 52, (e) => { if (e.held) return; hurt(e, 42 * P(), 'cannon', { num: 1 }); push(e, 8); }); /* the catch is the player's */ }); }
      }
      if (m === 'ballista' && S.mt[i] <= 0) {
        let b = null, bq = -1; for (const e of S.e) if (!e.dead && e.y < LEN - 10) { const q = (KIND[e.k].big ? 900 : e.k === 'shaman' ? 1200 : e.k === 'armor' ? 500 : e.k === 'bomber' ? 400 : 100) - e.y * 0.2; if (q > bq) { bq = q; b = e; } }
        if (b) { S.mt[i] = 2.4; const t = lead(b, x, 0, 900); const a = Math.atan2(t.y, t.x - x); S.shots.push({ x, y: 10, px: x, py: 10, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, a, d: 80 * P(), pierce: 99, bounce: 0, hit: new Set(), t: 1, split: 1, k: 'bolt', only: b }); ev('ballista', { i }); }
      }
      if (m === 'beam') for (const c of S.ices) { // everyone who crosses the line to the ice
        const dx = c.x - x, dy = c.y + 10, L = hyp(dx, dy);
        for (const e of S.e) if (free(e)) { const t = clamp(((e.x - x) * dx + (e.y + 10) * dy) / (L * L), 0, 1); if (hyp(x + dx * t - e.x, -10 + dy * t - e.y) < e.r + 5) { hurt(e, 46 * P() * dt, 'beam'); e.slow = Math.max(e.slow, 0.5); } }
      }
    });
  }

  // ---- one step
  S.step = () => {
    if (S.over || S.pause) return;
    const dt = DT; S.t += dt; S.cold -= dt; S.heroAtk = Math.max(0, (S.heroAtk || 0) - dt * 4);
    for (const l of S.later.slice()) if (l.at <= S.t) { S.later.splice(S.later.indexOf(l), 1); l.f(); }
    if (picks.length && S.t > wave.time * picks[0]) { picks.shift(); S.pause = 'card'; ev('card'); return; }
    while (li < wave.list.length && wave.list[li][0] <= S.t) { const [, k, n, w, h] = wave.list[li++]; pack(k, n, w, h); }
    if (S.t < wave.time) { flow += dt * wave.flow * (0.7 + 0.6 * S.t / wave.time); while (flow > 1) { flow--; spawn(R() < 0.12 * stage ? 'armor' : 'goblin', 25 + R() * (W - 50), LEN + 30); } }
    if (wave.boss && !S.boss && S.t > wave.boss) { S.boss = spawn('boss', W / 2, LEN + 60); S.boss.call = [0.66, 0.33]; ev('boss'); }
    if (S.boss && !S.boss.dead && S.boss.call.length && S.boss.hp / S.boss.max < S.boss.call[0]) { S.boss.call.shift(); ev('call'); pack('goblin', 16, 'l', 'heap'); pack('goblin', 16, 'r', 'heap'); pack('runner', 4, 'x', 'lane'); }

    // wards
    for (const e of S.e) e.ward = 0;
    for (const s of S.e) if (s.k === 'shaman' && free(s) && s.stun <= 0) for (const e of S.e) if (e !== s && !e.dead && e.k !== 'boss' && hyp(e.x - s.x, e.y - s.y) < 95) e.ward = 1;

    const tower = (m) => mods.indexOf(m), bell = tower('bell');
    for (const e of S.e) {
      if (e.dead) { e.dead += dt; continue; }
      const K = KIND[e.k]; e.hit = Math.max(0, e.hit - dt * 6); e.slow -= dt; e.safe -= dt; e.stun -= dt;
      if (Math.abs(e.ky) + Math.abs(e.kx) > 1) { e.y = Math.min(LEN + 60, e.y + e.ky * dt); e.x = clamp(e.x + e.kx * dt, e.r, W - e.r); const f = Math.exp(-6 * dt); e.ky *= f; e.kx *= f; if (e.held) { e.kx = e.ky = 0; } }
      e.mv = 0;
      if (e.held || e.stun > 0) continue;
      let v = K.v * (e.slow > 0 ? 0.5 : 1), vx = 0;
      if (e.bitten > S.t) v *= 0.25;
      if (e.y > LEN) v = Math.max(v, 60);
      if (K.stop && e.y < K.stop && S.e.length > 4) v = 0;
      if (K.sly) for (const c of S.ices) if (e.y > c.y && e.y < c.y + 260 && Math.abs(e.x - c.x) < c.w / 2 + 34) vx += (e.x === c.x ? 1 : Math.sign(e.x - c.x)) * (c.x < 110 ? Math.sign(1) : c.x > 280 ? -1 : 1) * 46 * (c.x < 110 || c.x > 280 ? Math.sign(e.x - c.x) : 1);
      if (bell >= 0 && K.small) vx += clamp(TOWER[bell] + (bell ? -20 : 20) - e.x, -1, 1) * 19;
      if (has('pull') && ground(e) && !K.boss) for (const c of S.ices) { const d = hyp(c.x - e.x, c.y - e.y); if (d < 175 && e.y > c.y - 10) vx += clamp((c.x - e.x) / 20, -1, 1) * (K.big ? 18 : 52); }
      if (K.air) vx += Math.sin(S.t * 2 + e.ph) * 26;
      e.x = clamp(e.x + vx * dt, e.r, W - e.r);
      const edge = K.big ? 22 : 12;
      if (e.y > edge) { e.y -= v * dt; e.mv = v / K.v; e.ph += dt * 7 * e.mv * Math.sqrt(K.v / 33); e.atk = 0; } else {
        const g = S.guards.find((q) => Math.abs(q.x - e.x) < 60 && !q.used && !K.boss);
        if (g) { g.used = 1; ev('guard', { x: g.x }); hurt(e, 160 * P(), 'guard', { num: 1 }); if (!e.dead) { e.stun = 3; push(e, 40); } continue; }
        if (K.bomb) { strike(K.bomb, e.k); e.dead = 0.001; ev('bomb', { x: e.x, y: e.y }); around(e.x, e.y, 40, (o) => hurt(o, 60, 'bomb')); continue; }
        e.atk += dt; strike(K.dps * dt * 0.42, e.k);
      }
    }
    // they do not stand in one another
    const A = S.e.filter((e) => !e.dead);
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j]; if (KIND[a.k].air !== KIND[b.k].air) continue; const m = (a.r + b.r) * 0.8, dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > m || Math.abs(dy) > m) continue; const d = hyp(dx, dy) || 0.1; if (d >= m) continue; const q = (m - d) / d * 0.25, wa = a.held ? 0 : b.held ? 1 : b.r / (a.r + b.r); a.x -= dx * q * wa * 2; a.y -= dy * q * wa * 1.2; const wb = b.held ? 0 : a.held ? 1 : 1 - wa; b.x += dx * q * wb * 2; b.y += dy * q * wb * 1.2; }

    // the ice catches
    for (const c of S.ices.slice()) {
      c.age += dt; if (c.first) c.life -= dt; // an empty block waits for its first guest
      if (c.age > 0.18) for (const e of A) {
        if (e.dead || e.held || e.safe > 0 || KIND[e.k].air) continue;
        const dx = Math.abs(e.x - c.x), touch = dx < c.w / 2 + e.r * 0.4 && e.y > c.y - 14 && e.y < c.y + 12 + e.r;
        if (KIND[e.k].boss) { if (touch) { ev('smash', { x: c.x, y: c.y }); e.stun = 1.6; hurt(e, 60 * P(), 'shatter', { num: 1 }); freeAll(c, 1.2); S.ices.splice(S.ices.indexOf(c), 1); S.cold = 1.5; break; } continue; }
        if (touch || (dx < c.w / 2 + 22 && e.y > c.y && A.some((o) => o.held === c && hyp(o.x - e.x, o.y - e.y) < (o.r + e.r) * 0.92))) {
          e.held = c; e.atk = 0; c.load += KIND[e.k].w; c.n++; if (e.k === 'bomber') c.bombs++; ev('catch', { x: e.x, y: e.y, k: e.k });
          if (!c.first) { c.first = true; if (has('guard') && S.guards.filter((g) => !g.used).length < 4) S.guards.push({ x: clamp(c.x + (R() - 0.5) * 40, 30, W - 30), used: 0 }); }
          if (has('fall') && ++S.fallN % 5 === 0) { const b = A.filter((o) => !o.dead && o.y < LEN).sort((p, q) => q.hp - p.hp)[0]; if (b) { const { x, y } = b; ev('fall', { x, y }); later(0.55, () => { ev('blast', { x, y, r: 48, ice: 1 }); around(x, y, 48, (o) => { hurt(o, 95 * P(), 'fall', { num: 1 }); if (!KIND[o.k].boss) o.stun = 1; }); }); } }
        }
      }
      if (!S.ices.includes(c)) continue; // the chief has just broken it
      if (c.load > c.cap) { S.stat.burst++; ev('burst', { x: c.x, y: c.y, w: c.w }); if (has('melt')) wave2(c.x, c.y, c.w); freeAll(c, 1.6); S.ices.splice(S.ices.indexOf(c), 1); S.cold = 2; } else if (c.life <= 0) { S.stat.melted++; ev('melt', { x: c.x, y: c.y, w: c.w }); if (has('melt')) wave2(c.x, c.y, c.w); freeAll(c, 0.8); S.ices.splice(S.ices.indexOf(c), 1); S.cold = 1.6; S.lastX = c.x; }
    }
    for (const q of S.traps) { q.t -= dt; for (const e of A) if (q.n > 0 && free(e) && !KIND[e.k].air && !KIND[e.k].boss && e.stun <= 0 && hyp(e.x - q.x, e.y - q.y) < e.r + 26) { q.n--; e.stun = 3; hurt(e, 45 * P(), 'trap', { num: 1 }); ev('froze', { x: e.x, y: e.y }); } }
    S.traps = S.traps.filter((q) => q.t > 0 && q.n > 0);
    // the storms
    for (const z of S.zones) {
      z.t -= dt; const m = hyp(z.tx - z.x, z.ty - z.y); if (m > 2) { const v = Math.min(m, 150 * dt); z.x += (z.tx - z.x) / m * v; z.y += (z.ty - z.y) / m * v; }
      around(z.x, z.y, z.r, (e) => { e.slow = Math.max(e.slow, 0.4); hurt(e, 26 * P() * dt, 'storm'); });
      if (has('hail') && (z.hail -= dt) < 0) { z.hail = 0.45; const list = S.e.filter((e) => !e.dead && hyp(e.x - z.x, e.y - z.y) < z.r), b = list[Math.floor(R() * list.length)]; if (b) { hurt(b, 48 * P(), 'hail', { num: 1 }); ev('hail', { x: b.x, y: b.y }); } }
    }
    S.zones = S.zones.filter((z) => z.t > 0);
    // the pylons
    for (const p of S.pylons) { p.t -= dt; p.cd -= dt; if (p.cd <= 0) { const b = aim(p.x, p.y, 260); if (b && !b.held) { p.cd = 0.8; const a = Math.atan2(b.y - p.y, b.x - p.x); S.shots.push({ x: p.x, y: p.y + 14, px: p.x, py: p.y, vx: Math.cos(a) * 480, vy: Math.sin(a) * 480, a, d: 14 * P(), pierce: 0, bounce: 0, hit: new Set(), t: 1, split: 1, k: 'shard', only: null }); } else p.cd = 0.2; } }
    if (has('arc')) { const N = [...S.pylons, ...S.ices]; for (let i = 0; i + 1 < N.length; i++) { const a = N[i], b = N[i + 1], dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1; for (const e of A) if (free(e)) { const t = clamp(((e.x - a.x) * dx + (e.y - a.y) * dy) / L, 0, 1); if (hyp(a.x + dx * t - e.x, a.y + dy * t - e.y) < e.r + 6) { hurt(e, 55 * P() * dt, 'arc'); e.slow = Math.max(e.slow, 0.4); } } } }
    S.pylons = S.pylons.filter((p) => p.t > 0);
    // the beasts
    for (const b of S.beasts) {
      b.t -= dt; b.ph += dt * 11;
      if (b.k === 'giant') { b.y += 46 * dt; if (b.y > LEN) b.t = 0; around(b.x, b.y, 44, (e) => { if ((b.seen.get(e.id) || -9) < S.t - 0.8) { b.seen.set(e.id, S.t); if (!e.held) { push(e, 60, (e.x - b.x) * 0.5); hurt(e, 75 * P(), 'giant', { num: 1 }); ev('thud', { x: e.x, y: e.y }); } } }); continue; }
      if (!b.to || b.to.dead || b.to.held) { let q = 1e9; b.to = null; for (const e of S.e) if (free(e) && e.y < LEN) { const g = has('whistle') ? -e.hp + (KIND[e.k].boss ? -1e4 : 0) : hyp(e.x - b.x, e.y - b.y) + (e.bitten > S.t ? 60 : 0); if (g < q) { q = g; b.to = e; } } }
      if (b.to) { const dx = b.to.x - b.x, dy = b.to.y - b.y, d = hyp(dx, dy); if (d > b.to.r + 10) { b.x += dx / d * 165 * dt; b.y += dy / d * 165 * dt; } else { b.to.bitten = S.t + 0.3; b.bite -= dt; if (b.bite <= 0) { b.bite = 0.45; hurt(b.to, 13 * P() * (has('whistle') ? 1.7 : 1), 'wolf'); ev('bite', { x: b.to.x, y: b.to.y }); } } } else b.y += 40 * dt;
    }
    S.beasts = S.beasts.filter((b) => b.t > 0);
    for (const b of S.balls) { b.x += b.vx * dt; b.y += 190 * dt; b.r = Math.min(34, b.r + 9 * dt); around(b.x, b.y, b.r, (e) => { if (b.seen.has(e.id) || e.held || KIND[e.k].air) return; b.seen.add(e.id); hurt(e, 34 * P(), 'ball', { num: 1 }); if (KIND[e.k].small) push(e, 70); else if (KIND[e.k].big) b.y = 1e4; }); }
    S.balls = S.balls.filter((b) => b.y < LEN + 20 && b.x > 0 && b.x < W);
    S.guards = S.guards.filter((g) => !g.used);
    // the first wall opens with a lesson: the mage and the towers wait until the first block has gathered a few
    const calm = stage === 0 && S.t < 13 && !S.stat.shat && !S.ices.some((c) => c.n > 3);
    if (!calm) towers(dt); if (!calm) hero(dt); shots(dt);
    S.e = S.e.filter((e) => e.dead < 0.5);
    if (S.over) return;
    if (S.wall <= 0) { S.wall = 0; S.over = 'lost'; ev('lost'); } else if (!wave.boss && S.t > wave.time && li >= wave.list.length && !S.e.some((e) => !e.dead)) { S.over = 'won'; ev('won'); }
  };
  let ramp = 0;
  function strike(d, k) {
    if (S.shield > 0) { const q = Math.min(S.shield, d); S.shield -= q; d -= q; ev('shield'); if (S.shield <= 0) ev('shieldoff'); }
    if (d <= 0) return; S.wall -= d; S.stat.lost[k] = (S.stat.lost[k] || 0) + d; ev('hurt', { d });
    if (has('rampart') && S.t > ramp) { ramp = S.t + 13; ev('rampart'); for (const e of S.e) if (!e.dead && e.y < 130 && !KIND[e.k].boss) { e.stun = 2.5; push(e, 45); } }
  }
  S.resume = () => { S.pause = null; };
  S.progress = () => Math.min(1, S.t / wave.time);
  return S;
}

// three cards to choose from
export function offer(cards, style, R, legend = false) {
  const pool = Object.keys(CARDS).filter((c) => !cards.includes(c) && (legend ? CARDS[c] === '*' : CARDS[c] === '' || CARDS[c] === style)), out = [];
  const own = pool.filter((c) => CARDS[c] === style); if (!legend && own.length && R() < 0.6) out.push(own[Math.floor(R() * own.length)]);
  while (out.length < 3 && out.length < pool.length) { const c = pool[Math.floor(R() * pool.length)]; if (!out.includes(c)) out.push(c); }
  return out;
}

// players made of rules: to see whether thinking pays
export const BOTS = {
  none: () => {},
  dumb: (S) => { if (!S.ices.length) S.place(195, 170); else if (S.ices[0].load >= 5) S.shatter(); },
  wait: (S) => { if (!S.ices.length) S.place(195, 170); else if (S.ices[0].load >= S.ices[0].cap - 2 || S.ices[0].life < 0.4) S.shatter(); },
  good: (S) => {
    const c = S.ices[0], live = S.e.filter((e) => !e.dead && !e.held && e.y < 520);
    const worth = (x, y, up) => live.reduce((q, e) => { const K = KIND[e.k], t = (e.y - y) / K.v; return Math.abs(e.x - x) < 72 && t > 0.2 && t < up && !K.air ? q + K.w * (e.y < 220 ? 1.6 : 1) * (K.bomb ? 2 : 1) : q; }, 0);
    const best = () => { let b = null, q = 0; for (let x = 60; x < 350; x += 30) for (let y = 70; y < 400; y += 40) { const w = worth(x, y, 3) - y * 0.002; if (w > q) { q = w; b = { x, y, w }; } } return b; };
    if (!c) { if (S.cold <= 0) { const b = best(); if (b && b.w > 2) S.place(b.x, b.y); } return; }
    const soon = live.filter((e) => Math.abs(e.x - c.x) < c.w / 2 && e.y - c.y < KIND[e.k].v * 1.2 + 40 && e.y > c.y && !KIND[e.k].air).reduce((q, e) => q + KIND[e.k].w, 0);
    const danger = live.some((e) => e.y < 120 && Math.abs(e.x - c.x) > 70);
    if (c.load + soon > c.cap || c.life < 0.5 || (c.load >= 4 && soon < 1) || (danger && c.load >= 3)) S.shatter(); else if (!c.load && c.age > 2 && soon < 1) { const b = best(); if (b && b.w > 4) S.place(b.x, b.y); }
  },
};
