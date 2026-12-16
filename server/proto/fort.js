// Prototype: the mage on the wall, two towers at his sides and a beast in the field. Everyone fights by himself and in
// his own way; everyone has one blow, paid from the common energy. Cards during the battle bring the towers and change them.
// The rules only, no pictures: x 0..390 across, y up from the wall.
export const W = 390, LEN = 600, DT = 1 / 30, HERO = 195, TOWER = [41, 349];
export const KIND = {
  goblin: { hp: 25, v: 36, r: 13, dps: 3 },
  armor: { hp: 92, v: 27, r: 15, dps: 5 },
  runner: { hp: 44, v: 74, r: 15, dps: 5 },
  bat: { hp: 34, v: 50, r: 13, dps: 4, air: 1 },
  bomber: { hp: 56, v: 42, r: 14, dps: 0, bomb: 20 },
  shaman: { hp: 170, v: 24, r: 15, dps: 5, stop: 300 },
  troll: { hp: 620, v: 21, r: 30, dps: 16, big: 1 },
  boss: { hp: 11000, v: 13, r: 50, dps: 50, big: 1, boss: 1 },
};
export const TOWERS = ['cannon', 'ballista', 'fire', 'storm'], PALS = ['wolves', 'giant'];
// the blow: a ring round the point, a lane from the one who strikes through the point, a column up the field, a band across it
export const BLOW = {
  mage: { shape: 'ring', r: 92 }, cannon: { shape: 'ring', r: 98 }, ballista: { shape: 'lane', w: 34 }, fire: { shape: 'band', h: 40 },
  storm: { shape: 'ring', r: 125 }, wolves: { shape: 'column', w: 62 }, giant: { shape: 'ring', r: 88 },
};
// two ways to change each; both may be taken, and then only strength is left
export const WAYS = {
  mage: ['fan', 'shatter'], cannon: ['twin', 'napalm'], ballista: ['three', 'heavy'], fire: ['spread', 'far'],
  storm: ['jumps', 'daze'], wolves: ['pack', 'cold'], giant: ['thud', 'two'],
};
export const SEATS = ['left', 'mage', 'pal', 'right'];   // as the buttons stand
export const CAP = 3;
const LEVELS = [13, 38, 72, 115, 168, 232, 305, 390, 490], TIME = 118, BOSS = 100;
// [second, who, how many, where, how]; between these the stream of goblins grows by itself
const WAVE = [
  [0, 'goblin', 12, 'c', 'heap'], [7, 'goblin', 10, 'l', 'heap'], [13, 'runner', 3, 'r', 'lane'], [17, 'goblin', 16, 'r', 'heap'], [23, 'armor', 5, 'c', 'row'],
  [27, 'bat', 6, 'l', 'heap'], [31, 'goblin', 20, 'c', 'heap'], [36, 'bomber', 3, 'r', 'lane'], [40, 'shaman', 1, 'l', 'heap'], [40, 'goblin', 18, 'l', 'heap'],
  [46, 'runner', 6, 'r', 'lane'], [50, 'troll', 1, 'c', 'heap'], [53, 'armor', 9, 'c', 'row'], [58, 'goblin', 26, 'r', 'heap'], [63, 'bat', 10, 'c', 'heap'],
  [67, 'shaman', 2, 'c', 'row'], [68, 'goblin', 24, 'c', 'heap'], [73, 'bomber', 5, 'l', 'lane'], [77, 'troll', 2, 'c', 'row'], [81, 'runner', 9, 'l', 'lane'],
  [85, 'goblin', 30, 'l', 'heap'], [89, 'armor', 14, 'c', 'row'], [94, 'bat', 12, 'r', 'heap'], [106, 'goblin', 22, 'l', 'heap'], [111, 'bomber', 4, 'r', 'lane'], [114, 'goblin', 22, 'r', 'heap'],
];
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;

export function makeFort({ seed = 1 } = {}) {
  const R = rng(seed * 7919 + 3);
  const S = { t: 0, e: [], shots: [], fires: [], beasts: [], ev: [], wall: 100, over: null, pause: null, offer: [], boss: null, kills: 0, energy: 1, heroAtk: 0, focus: null, picks: 0,
    seat: { left: null, mage: null, pal: null, right: null }, stat: { best: 0, n: 0, lost: {}, by: {} } };
  let id = 1, li = 0, flow = 0, later = [], calm = 0;
  const seen = {}, ev = (type, o = {}) => S.ev.push({ type, ...o }), at = (t, f) => later.push({ at: S.t + t, f });
  const tough = () => 1 + (S.t / 25) ** 1.6;                    // the horde hardens, the towers with the cards
  const might = () => Math.pow(tough(), 0.72);                   // the blows grow with the horde, though not as fast
  const pw = (q) => 1 + 0.42 * (q.lv - 1), has = (q, w) => q.ways.includes(w);
  const newSeat = (k) => ({ k, lv: 1, ways: [], cd: 0.6 });
  S.seat.mage = newSeat('mage');
  const ground = (e) => !KIND[e.k].air;
  const each = (f) => { for (const e of S.e) if (!e.dead) f(e); };
  const around = (x, y, r, f) => each((e) => { const d = hyp(e.x - x, e.y - y); if (d < r + e.r * 0.6) f(e, d); });
  const count = (x, y, r) => { let n = 0; around(x, y, r, (e) => { n += KIND[e.k].big ? 5 : e.k === 'goblin' ? 1 : 1.6; }); return n; };

  function spawn(k, x, y) {
    const K = KIND[k], hp = K.hp * (K.boss ? 1 : tough()) * (0.93 + R() * 0.14);
    if (!seen[k]) { seen[k] = 1; ev('seen', { k }); }
    const e = { id: id++, k, x: clamp(x, K.r, W - K.r), y, hp, max: hp, r: K.r, slow: 0, stun: 0, burn: 0, hot: 0, hit: 0, kx: 0, ky: 0, ph: R() * 6.28, atk: 0, mv: 1, dead: 0 };
    S.e.push(e); return e;
  }
  function group(k, n, where, how) {
    const cx = { l: 88, c: 195, r: 302 }[where], top = LEN + 24;
    for (let i = 0; i < n; i++) {
      if (how === 'row') spawn(k, W * (i % 9 + 0.5) / Math.min(9, n), top + Math.floor(i / 9) * 34 + R() * 12);
      else if (how === 'lane') spawn(k, cx + (R() - 0.5) * 40, top + i * 26);
      else { const a = i * 2.4, d = 17 * Math.sqrt(i); spawn(k, cx + Math.cos(a) * d, top + 40 + Math.sin(a) * d); }
    }
  }
  function hurt(e, d, src, o = {}) {
    if (e.dead) return;
    if (e.ward && !o.raw) d *= 0.4;
    if (e.k === 'armor' && o.light) d *= 0.6;
    if (e.stun > 0) d *= 1.6;
    e.hp -= d; if (!o.soft) e.hit = 1; S.stat.by[src] = (S.stat.by[src] || 0) + Math.min(d, e.hp + d);
    if (!o.soft && (o.raw || d > 34)) ev('num', { x: e.x, y: e.y, n: Math.round(d), big: d > 80, src });
    if (e.hp > 0) return;
    e.dead = 0.001; S.kills++; S.energy = Math.min(CAP, S.energy + (KIND[e.k].big ? 0.2 : 0.0075)); ev('dead', { x: e.x, y: e.y, k: e.k, src });
    if (o.tally) o.tally.n++;
    if (e.k === 'boss') { if (S.over) return; S.over = 'won'; ev('bossdead', { x: e.x, y: e.y }); ev('won'); return; }
    const m = S.seat.mage, f = [S.seat.left, S.seat.right].find((q) => q?.k === 'fire');
    if (e.stun > 0 && has(m, 'shatter')) { const { x, y } = e; at(0.06, () => { ev('crack', { x, y, r: 50 }); around(x, y, 50, (p) => hurt(p, 13 * pw(m) * might(), 'mage')); }); }
    if (e.burn > 0 && f && has(f, 'spread')) around(e.x, e.y, 46, (p) => { if (!(p.burn > 0.5)) light(p, 2.5, e.hot); });
  }
  const push = (e, dy, dx = 0) => { const K = KIND[e.k], q = K.boss ? 0 : K.big ? 0.25 : 1; e.ky += dy * q * 6; e.kx += dx * q * 6; };
  const freeze = (e, t) => { if (KIND[e.k].boss) { e.slow = Math.max(e.slow, t); return; } const n = KIND[e.k].big ? t * 0.5 : t; if (e.stun <= 0) ev('froze', { x: e.x, y: e.y }); e.stun = Math.max(e.stun, n); };
  function light(e, t, dps) { // fire on ice is steam: it scalds those around and the ice is gone
    if (e.dead) return;
    if (e.stun > 0 && e.cold) { e.stun = 0; e.cold = 0; const { x, y } = e; ev('steam', { x, y }); around(x, y, 48, (p) => hurt(p, 16 * might(), 'steam')); }
    e.burn = Math.max(e.burn, t); e.hot = Math.max(e.hot, dps);
  }
  const ice = (e, t) => { if (e.dead) return; freeze(e, t); e.cold = 1; e.burn = 0; };
  function strike(d, k) {
    if (S.over) return; calm = 5; S.wall -= d; S.stat.lost[k] = (S.stat.lost[k] || 0) + d; ev('hurt', { d });
    if (S.wall <= 0) { S.wall = 0; S.over = 'lost'; ev('lost'); }
  }

  // ---- whom to shoot: the nearest to the wall, or near the point the player has shown
  const focused = (e) => S.focus && hyp(e.x - S.focus.x, e.y - S.focus.y) < 75;
  const aim = (far, f = () => 0) => { let b = null, bq = 1e9; each((e) => { if (e.y > far) return; const q = e.y - (focused(e) ? 600 : 0) - (e.k === 'bomber' ? 50 : 0) + f(e); if (q < bq) { bq = q; b = e; } }); return b; };
  const shoot = (x, y, to, o) => { const v = o.v, lead = to.stun > 0 || to.y < 16 ? 0 : KIND[to.k].v * hyp(to.x - x, to.y - y) / v, a = Math.atan2(to.y - lead - y, to.x - x) + (o.turn || 0); S.shots.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, t: 1.5, hit: new Set(), ...o }); };
  const boom = (x, y, r, d, src, o = {}) => { ev('blast', { x, y, r }); around(x, y, r, (e, q) => { if (o.ground && !ground(e)) return; hurt(e, d * (1 - 0.3 * q / r), src, o); if (o.push) push(e, o.push, (e.x - x) * 0.2); }); if (o.fire) S.fires.push({ x, y, r: o.fire, t: 3, dps: o.dps }); };
  const X = { left: TOWER[0], right: TOWER[1], mage: HERO };

  // ---- what each does by himself
  const ACT = {
    mage(q) {
      const b = aim(470); if (!b) return 0.1;
      S.heroAtk = 1; ev('shot');
      for (const turn of has(q, 'fan') ? [-0.16, 0, 0.16] : [0]) shoot(HERO, 8, b, { k: 'shard', v: 560, d: 16 * pw(q), turn, src: 'mage' });
      return 0.42;
    },
    cannon(q, x, i) {
      let b = null, bq = 0; each((e) => { if (!ground(e) || e.y > LEN - 50) return; const n = count(e.x, e.y, 50) + (focused(e) ? 30 : 0); if (n > bq) { bq = n; b = e; } }); if (!b) return 0.2;
      const go = (dx) => { const tx = clamp(b.x + dx, 10, W - 10), ty = Math.max(14, b.y - (b.stun > 0 ? 0 : KIND[b.k].v * 0.6)); ev('cannon', { i, x0: x, x: tx, y: ty }); at(0.6, () => boom(tx, ty, 52, 25 * pw(q), 'cannon', { ground: 1, push: 5, fire: has(q, 'napalm') ? 34 : 0, dps: 9 * pw(q) })); };
      go(0); if (has(q, 'twin')) at(0.28, () => { go((R() - 0.5) * 70); });
      return 2.3;
    },
    ballista(q, x, i) {
      const b = aim(LEN, (e) => -(KIND[e.k].big ? 140 : e.k === 'shaman' || KIND[e.k].air ? 90 : 0)); if (!b) return 0.2;
      ev('ballista', { i });
      for (const turn of has(q, 'three') ? [-0.1, 0, 0.1] : [0]) shoot(x, 20, b, { k: 'bolt', v: 760, d: 24 * pw(q), pierce: 1, turn, heavy: has(q, 'heavy'), src: 'ballista' });
      return 1.25;
    },
    fire(q, x, i) { // a short tongue of flame: few are hurt at once, many burn
      const far = has(q, 'far') ? 430 : 270, b = aim(far, (e) => (e.burn > 0.4 ? 160 : 0)); if (!b) return 0.15;
      const a = Math.atan2(b.y - 24, b.x - x); ev('flame', { i, x, a, far });
      each((e) => { const dx = e.x - x, dy = e.y - 24, d = hyp(dx, dy), s = dx * Math.cos(a) + dy * Math.sin(a); if (s > 0 && d < far && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < 14 + s * 0.13 + e.r * 0.5) { hurt(e, 2.6 * pw(q), 'fire', { soft: 1 }); light(e, 2.6, 9 * pw(q)); } });
      return 0.2;
    },
    storm(q, x, i) {
      let b = aim(520, (e) => -(e.k === 'armor' ? 120 : 0) - R() * 160); if (!b) return 0.2;
      const pts = [[x, 62]], got = new Set(), n = has(q, 'jumps') ? 9 : 4; let d = 19 * pw(q);
      while (b && got.size < n) { got.add(b); pts.push([b.x, b.y + 14]); hurt(b, d * (b.k === 'armor' ? 1.5 : 1), 'storm'); if (has(q, 'daze') && !KIND[b.k].boss) { b.stun = Math.max(b.stun, 0.7); b.cold = 0; } d *= 0.9; let c = null, cq = 92; const p = b; each((e) => { const g = hyp(e.x - p.x, e.y - p.y); if (!got.has(e) && g < cq) { cq = g; c = e; } }); b = c; }
      ev('bolt', { i, pts }); return 1.2;
    },
    wolves() { return 1; }, giant() { return 1; },
  };
  function beasts(dt) {
    const q = S.seat.pal; if (!q) return;
    const giant = q.k === 'giant', n = giant ? (has(q, 'two') ? 2 : 1) : has(q, 'pack') ? 6 : 3;
    while (S.beasts.length < n) { const i = S.beasts.length; S.beasts.push({ i, k: giant ? 'giant' : 'wolf', x: HERO + (i % 2 ? 1 : -1) * (30 + i * 22), y: 20, ph: i, t: 9, bite: i * 0.1, leap: 0 }); }
    const took = new Map();
    for (const w of S.beasts) {
      if (w.leap > 0) { w.leap -= dt; const k = clamp(1 - w.leap / 0.5, 0, 1); w.x = w.x0 + (w.x1 - w.x0) * k; w.y = w.y0 + (w.y1 - w.y0) * k; w.up = Math.sin(k * Math.PI) * 90; continue; }
      w.up = 0;
      let b = null, bq = 1e9; const lane = giant ? (n > 1 ? (w.i ? 285 : 105) : HERO) : 40 + (w.i + 0.5) / n * (W - 80);
      each((e) => { if (e.y > (giant ? 300 : 380) || !ground(e)) return; const g = hyp(e.x - w.x, e.y - w.y) + e.y * 0.5 + Math.abs(e.x - lane) * 0.4 + (took.get(e) || 0) * 70 - (focused(e) ? 300 : 0) - (e.k === 'runner' ? 60 : 0); if (g < bq) { bq = g; b = e; } });
      if (b) took.set(b, (took.get(b) || 0) + 1);
      const tx = b ? b.x + (giant ? 0 : (w.i % 2 ? 9 : -9)) : lane, ty = b ? b.y - (giant ? 30 : 5) : giant ? 150 : 90, d = hyp(tx - w.x, ty - w.y), v = Math.min(d, (giant ? 75 : 250) * dt);
      if (d > 1) { w.x += (tx - w.x) / d * v; w.y += (ty - w.y) / d * v; } if (d > 4) w.ph += dt * (giant ? 7 : 13);
      w.bite -= dt; if (!b || w.bite > 0 || d > (giant ? 34 : 20)) continue;
      if (giant) {
        w.bite = 1.25; w.slam = 1; const r = has(q, 'thud') ? 82 : 58; ev('thud', { x: w.x, y: w.y + 22, r });
        around(w.x, w.y + 22, r, (e) => { hurt(e, 38 * pw(q), 'giant'); push(e, 9); if (has(q, 'thud') && R() < 0.5) ice(e, 1.4); });
      } else { w.bite = 0.42; hurt(b, 11 * pw(q), 'wolves'); b.held = S.t + 0.5; ev('bite', { x: b.x, y: b.y }); if (has(q, 'cold') && R() < 0.3) ice(b, 1.8); }
    }
    if (giant) for (const w of S.beasts) if (!(w.leap > 0)) around(w.x, w.y + 14, 40, (e) => { if (ground(e)) e.held = S.t + 0.1; });
  }

  // ---- the blows
  S.ready = (s) => !!S.seat[s] && !S.over && !S.pause && S.energy >= 1 - 1e-6;
  const hits = (s, x, y, f) => {
    const q = S.seat[s], B = BLOW[q.k];
    if (B.shape === 'ring') around(x, y, B.r, f);
    else if (B.shape === 'band') each((e) => { if (Math.abs(e.y - y) < B.h + e.r * 0.5) f(e); });
    else if (B.shape === 'column') each((e) => { if (Math.abs(e.x - x) < B.w + e.r * 0.5) f(e); });
    else { const a = Math.atan2(Math.max(30, y - 20), x - X[s]), c = Math.cos(a), n = Math.sin(a); each((e) => { const dx = e.x - X[s], dy = e.y - 20; if (dx * c + dy * n > 0 && Math.abs(-dx * n + dy * c) < B.w + e.r * 0.5) f(e); }); }
  };
  S.value = (s, x, y) => { let v = 0; hits(s, x, y, (e) => { if (e.y < LEN) v += e.k === 'boss' ? 14 : KIND[e.k].big ? 7 : e.k === 'goblin' ? 1 : 2; }); return v; };
  S.spot = (s) => { // where the one who strikes would aim himself: the thickest of it
    let b = { x: HERO, y: 260 }, bq = -1; const B = BLOW[S.seat[s].k];
    each((e) => { if (e.y > LEN - 70 || e.y < 0) return; const y = B.shape === 'band' ? Math.max(60, e.y - 30) : e.y, v = S.value(s, e.x, y) + (1 - e.y / LEN) * 2; if (v > bq) { bq = v; b = { x: e.x, y }; } });
    return b;
  };
  S.strike = (s, x, y) => {
    if (!S.ready(s)) { ev('dry'); return false; }
    if (x === undefined) ({ x, y } = S.spot(s));
    x = clamp(x, 10, W - 10); y = clamp(y, 30, LEN - 20);
    const q = S.seat[s], m = might() * pw(q), T = { n: 0 }, o = { raw: 1, tally: T };
    S.energy -= 1; S.stat.n++; ev('blow', { k: q.k, s, x, y });
    if (q.k === 'mage') hits(s, x, y, (e) => { hurt(e, 34 * m, 'mage', o); if (!e.dead) ice(e, 3.2); });
    if (q.k === 'cannon') for (let i = 0; i < 6; i++) at(i * 0.11, () => { const a = i * 2.4, d = i ? 50 : 0, tx = clamp(x + Math.cos(a) * d, 10, W - 10), ty = y + Math.sin(a) * d; ev('cannon', { i: s === 'left' ? 0 : 1, x0: X[s], x: tx, y: ty, quick: 1 }); at(0.35, () => boom(tx, ty, 56, 21 * m, 'cannon', { ...o, push: 12, fire: has(q, 'napalm') && i % 2 ? 34 : 0, dps: 9 * pw(q) })); });
    if (q.k === 'ballista') { ev('ray', { x0: X[s], y0: 20, x, y, w: 26 }); hits(s, x, y, (e) => { hurt(e, 62 * m * (KIND[e.k].big ? 2.4 : 1), 'ballista', o); push(e, 26); }); }
    if (q.k === 'fire') S.fires.push({ band: 1, x: HERO, y, h: BLOW.fire.h, t: 5.5, dps: 17 * m, tally: T });
    if (q.k === 'storm') { const l = []; hits(s, x, y, (e) => l.push(e)); l.sort((a, b) => b.hp - a.hp); for (let i = 0; i < 11; i++) at(i * 0.06, () => { const e = l.length ? l[i % l.length] : null; const px = e ? e.x : x + (R() - 0.5) * 160, py = e ? e.y : y + (R() - 0.5) * 120; ev('sky', { x: px, y: py }); around(px, py, 30, (p) => { hurt(p, 18 * m, 'storm', o); if (has(q, 'daze') && !KIND[p.k].boss) p.stun = Math.max(p.stun, 1); }); }); }
    if (q.k === 'wolves') { const hit = new Set(); for (let i = 0; i < 16; i++) at(i * 0.05, () => { const y1 = i * 42; each((e) => { if (!hit.has(e) && e.y < y1 + 42 && Math.abs(e.x - x) < BLOW.wolves.w + e.r * 0.5) { hit.add(e); hurt(e, 36 * m, 'wolves', o); push(e, 16); if (has(q, 'cold') && !e.dead) ice(e, 2); } }); }); }
    if (q.k === 'giant') for (const w of S.beasts) { w.leap = 0.5; w.x0 = w.x; w.y0 = w.y; w.x1 = clamp(x + (S.beasts.length > 1 ? (w.i ? 34 : -34) : 0), 20, W - 20); w.y1 = y - 20; if (!w.i) at(0.5, () => { ev('slam', { x, y, r: BLOW.giant.r }); hits(s, x, y, (e) => { hurt(e, 62 * m, 'giant', o); push(e, 24, (e.x - x) * 0.3); if (has(q, 'thud') && !e.dead) ice(e, 2); }); }); }
    at(q.k === 'fire' ? 5.4 : 1.1, () => { S.stat.best = Math.max(S.stat.best, T.n); if (T.n > 7) ev('tally', { n: T.n }); });
    return true;
  };
  S.look = (x, y) => { S.focus = { x: clamp(x, 10, W - 10), y: clamp(y, 20, LEN - 30), t: 4 }; ev('focus', S.focus); };

  // ---- the cards: first a tower, then another, then a beast, then what changes them
  S.next = () => (S.picks > LEVELS.length ? Infinity : S.picks ? LEVELS[S.picks - 1] : 0);
  function makeOffer() {
    const st = S.seat, mix = (l) => l.map((v) => [R(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
    if (!st.left || !st.right) return mix(TOWERS.filter((k) => k !== st.left?.k)).slice(0, 3).map((k) => ({ k, seat: st.left ? 'right' : 'left', new: 1 }));
    if (!st.pal) return PALS.map((k) => ({ k, seat: 'pal', new: 1 }));
    const all = []; for (const s of SEATS) { const q = st[s]; for (const w of WAYS[q.k]) if (!has(q, w)) all.push({ k: q.k, seat: s, way: w }); }
    const out = []; for (const c of mix(all)) if (out.length < 3 && !out.some((o) => o.seat === c.seat)) out.push(c);
    for (const s of mix(SEATS)) if (out.length < 3 && !out.some((o) => o.seat === s)) out.push({ k: st[s].k, seat: s, more: 1 });
    return out;
  }
  S.pick = (i) => {
    const c = S.offer[i]; if (!c) return; S.offer = []; S.pause = null; S.picks++;
    if (c.new) S.seat[c.seat] = newSeat(c.k); else { const q = S.seat[c.seat]; q.lv++; if (c.way) q.ways.push(c.way); else q.lv++; }
    S.energy = Math.min(CAP, S.energy + 0.5); ev('picked', { seat: c.seat });
  };
  const ask = () => { S.offer = makeOffer(); S.pause = 'card'; ev('card'); };

  // ---- one step
  S.progress = () => Math.min(1, S.t / BOSS);
  S.step = () => {
    if (S.over || S.pause) return;
    if (S.kills >= S.next()) { ask(); return; }
    const dt = DT; S.t += dt; S.heroAtk = Math.max(0, S.heroAtk - dt * 4); S.energy = Math.min(CAP, S.energy + dt * 0.135);
    if (S.focus && (S.focus.t -= dt) <= 0) S.focus = null;
    const due = later.filter((l) => l.at <= S.t); later = later.filter((l) => l.at > S.t); for (const l of due) if (!S.over) l.f();
    while (li < WAVE.length && WAVE[li][0] <= S.t) { const [, k, n, w, h] = WAVE[li++]; group(k, n, w, h); }
    if (S.t < TIME) { flow += dt * (1.1 + S.t / 34); while (flow > 1) { flow--; spawn(S.t > 45 && R() < 0.12 ? 'armor' : 'goblin', 20 + R() * (W - 40), LEN + 30); } }
    if (!S.boss && S.t > BOSS) { S.boss = spawn('boss', HERO, LEN + 50); ev('boss'); }
    for (const e of S.e) e.ward = 0;
    for (const s of S.e) if (s.k === 'shaman' && !s.dead && s.stun <= 0) around(s.x, s.y, 90, (e) => { if (e !== s) e.ward = 1; });
    for (const f of S.fires) { f.t -= dt; f.tick = (f.tick || 0) - dt; if (f.tick > 0) continue; f.tick = 0.25; each((e) => { if (f.band ? Math.abs(e.y - f.y) < f.h : hyp(e.x - f.x, e.y - f.y) < f.r + e.r * 0.5) { if (ground(e) || f.band) { light(e, 1.6, f.dps); if (f.band) { e.slow = Math.max(e.slow, 0.5); e.mark = f.tally; } } } }); }
    S.fires = S.fires.filter((f) => f.t > 0);
    const A = S.e.filter((e) => !e.dead);
    for (const e of S.e) {
      if (e.dead) { e.dead += dt; continue; }
      const K = KIND[e.k]; e.hit = Math.max(0, e.hit - dt * 6); e.slow -= dt; e.mv = 0;
      if (e.burn > 0) { e.burn -= dt; hurt(e, e.hot * dt, 'fire', { soft: 1, tally: e.mark }); if (e.burn <= 0) { e.hot = 0; e.mark = null; } if (e.dead) continue; }
      if (e.kx || e.ky) { e.x += e.kx * dt; e.y = Math.min(LEN + 60, e.y + e.ky * dt); const q = Math.exp(-6 * dt); e.kx *= q; e.ky *= q; if (Math.abs(e.kx) + Math.abs(e.ky) < 1) e.kx = e.ky = 0; }
      if (e.stun > 0) { e.stun -= dt; if (e.stun <= 0) e.cold = 0; continue; }
      let v = K.v * (e.slow > 0 ? 0.65 : 1) * (e.held > S.t ? (K.boss ? 0.6 : 0.2) : 1);
      if (e.y > LEN) v = Math.max(v, 62);
      if (K.stop && e.y < K.stop && A.length > 5) v = 0;
      if (K.air) e.x += Math.sin(S.t * 2 + e.ph) * 26 * dt;
      if (e.y > (K.boss ? 46 : K.big ? 24 : 12)) { e.y -= v * dt; e.mv = v / K.v; e.ph += dt * 7 * e.mv * Math.sqrt(K.v / 33); e.atk = 0; continue; }
      if (K.bomb) { strike(K.bomb, e.k); e.dead = 0.001; ev('bomb', { x: e.x, y: e.y }); continue; }
      e.atk += dt; strike(K.dps * dt * 0.42, e.k);
    }
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { // they do not stand in one another
      const a = A[i], b = A[j], m = (a.r + b.r) * 0.8, dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
      if ((a.k === 'bat') !== (b.k === 'bat')) continue; const d = hyp(dx, dy) || 0.1; if (d >= m) continue;
      const q = (m - d) / d * 0.3, wa = b.r / (a.r + b.r), wb = 1 - wa; a.x -= dx * q * wa * 2; a.y -= dy * q * wa; b.x += dx * q * wb * 2; b.y += dy * q * wb;
    }
    for (const e of A) e.x = clamp(e.x, e.r, W - e.r);
    for (const s of SEATS) { const q = S.seat[s]; if (q && (q.cd -= dt) <= 0) q.cd = ACT[q.k](q, X[s], s === 'left' ? 0 : 1); }
    for (const s of S.shots) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; if (s.x < -10 || s.x > W + 10 || s.y > LEN + 20) { s.t = 0; continue; }
      const L = hyp(s.vx, s.vy) * dt, ux = Math.cos(s.a), uy = Math.sin(s.a);
      for (const e of A) {
        if (e.dead || s.hit.has(e)) continue; const dx = e.x - s.x, dy = e.y - s.y, q = dx * ux + dy * uy; if (q > e.r || q < -L - e.r || Math.abs(-dx * uy + dy * ux) > e.r + 3) continue;
        s.hit.add(e); hurt(e, s.d * (s.heavy && KIND[e.k].big ? 2 : 1), s.src, { light: s.k === 'shard' }); ev('hit', { x: e.x, y: e.y });
        if (s.k === 'shard') e.slow = Math.max(e.slow, 1.2); if (s.heavy) push(e, 11); if (!s.pierce) { s.t = 0; break; }
      }
    }
    S.shots = S.shots.filter((s) => s.t > 0);
    beasts(dt);
    calm -= dt; if (calm <= 0 && S.wall > 0) S.wall = Math.min(100, S.wall + dt * 0.25);
    S.e = S.e.filter((e) => !(e.dead > 0.5));
  };
  return S;
}

// ---- players for the check: one who only takes cards, one who presses any button at once, one who waits for a crowd
const take = (S) => { if (S.pause === 'card') { S.pick(Math.floor(S.t * 31 + S.kills) % S.offer.length); return true; } return false; };
export const PLAYERS = {
  none(S) { take(S); },
  spam(S) { if (take(S) || S.energy < 1) return; const l = SEATS.filter((s) => S.seat[s]); S.strike(l[S.stat.n % l.length]); },
  good(S) {
    if (take(S) || S.energy < 1) return; let b = null, bv = 0;
    for (const s of SEATS) if (S.seat[s]) { const p = S.spot(s), v = S.value(s, p.x, p.y) * (BLOW[S.seat[s].k].shape === 'band' ? 0.8 : 1); if (v > bv) { bv = v; b = [s, p.x, p.y]; } }
    const low = S.e.filter((e) => !e.dead && e.y < 60).length; if (b && (bv >= 13 || S.energy > CAP - 0.3 || low > 4)) S.strike(...b);
  },
};
