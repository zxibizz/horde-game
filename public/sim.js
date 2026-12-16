// The battle: rules only, no drawing, no clock of its own (step(DT) 30 times a second), the same seed and taps give the
// same battle. Four places at the bottom of the field; the horde comes from above as one stream. Barrels roll with the
// horde in pairs, each with a card; a tap aims every hero at a barrel, and while they break it nobody holds the horde
// back — that is the price. A broken barrel gives its card and its twin is gone: one of the two, never both.
// A card calls a hero to a free place or raises the rank of the one already here, 1 to 4; rank 4 is a legend with a
// blow of its own (blow()), charged by time and struck by a tap on the hero.
// Units: the field is 2W wide, z grows towards the player, the heroes stand just below FRONT.
export const W = 15, TOP = -70, FRONT = -4.4, CELLS = [-3.3, 3.3, -9.5, 9.5], CZ = 2.2, DT = 1 / 30;
export const HEROES = ['archer', 'fire', 'frost', 'storm'];
export const BOSS_AT = 180, FIRST_PAIR = 2.5, PAIR_EVERY = 15.5;
export const seatZ = (c) => CZ + (c > 1 ? 0.9 : 0);
export function rng(s) {
  s = (s * 2654435761) >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const KIND = {
  goblin: { hp: 26, v: 2.5, r: 0.6, dps: 2 },
  armor: { hp: 80, v: 1.9, r: 0.74, dps: 4, arm: 1 },
  runner: { hp: 30, v: 4.4, r: 0.72, dps: 3 },
  troll: { hp: 900, v: 1.5, r: 1.75, dps: 25, big: 1 },
  boss: { hp: 10500, v: 1.3, r: 3.1, dps: 80, big: 1, boss: 1 },
};
// by rank 1..4: seconds between shots; shots at once; damage to a barrel by one hit
const RATE = { archer: [0.42, 0.5, 0.5, 0.3], fire: [1.5, 1.5, 1.7, 2.2], frost: [1.6, 1.6, 1.6, 1.6], storm: [1.6, 1.6, 1.6, 1.5] };
const SHOTS = { archer: [1, 3, 5, 9], fire: [1, 1, 3, 3], frost: [1, 1, 1, 2], storm: [1, 1, 1, 1] };
const BAR = { archer: [1, 1, 1, 1], fire: [4, 8, 6, 16], frost: [4, 8, 17, 19], storm: [4, 8, 17, 36] };
const SPEED = { archer: 40, fire: 26, frost: 28 };
const CHARGE = { archer: 10, fire: 11, frost: 10, storm: 9 };   // seconds a legend gathers its blow
const LIFE_K = 0.0008;   // how much of the squad's life a point of an enemy's dps takes in a second
const CELL = 2.2;

export function makeSim({ seed = 1, level = 1, lead = 'archer' } = {}) {
  const R = rng(seed);
  const S = {
    t: 0, level, over: null, overAt: 0, life: 1, kills: 0, id: 0, R,
    e: [], shots: [], fx: [], fires: [], ices: [], barrels: [], cards: [], beams: [], vort: [], rains: [], nums: [],
    squads: [], combo: { n: 0, last: -9, best: 0 }, banner: null, focus: null, boss: null, pairs: 0, taken: [], hurtAt: -9, ev: [],
  };
  const say = (type, o = {}) => { S.ev.push({ type, ...o }); };
  let src = null, numIn = 0, feedIn = 0, nextPair = FIRST_PAIR, nextTroll = 40, grid = new Map();
  // the horde gets tougher with time and with the level
  const tough = () => Math.pow(1 + S.t / 95, 1.1) * (1 + Math.max(0, S.t - 95) / 50) * 0.84 * Math.pow(1.14, level - 1);
  const crowd = () => {
    const t = S.t, wave = 1 + 0.22 * Math.sin(t * 0.21 - 1.2);
    return Math.min(270, (27 + t * 1.3) * wave * (1 + 0.06 * (level - 1)));
  };

  // ---------- who is near ----------
  const key = (x, z) => Math.floor((z - TOP) / CELL) * 64 + Math.floor((x + W + 2) / CELL);
  function near(x, z, r, f) {
    const n = Math.ceil(r / CELL), a = Math.floor((x + W + 2) / CELL), b = Math.floor((z - TOP) / CELL), rr = r * r;
    for (let j = b - n; j <= b + n; j++) for (let i = a - n; i <= a + n; i++) {
      const c = grid.get(j * 64 + i);
      if (c) for (const o of c) if ((o.x - x) ** 2 + (o.z - z) ** 2 < rr) f(o);
    }
  }
  const count = (x, z, r) => { let n = 0; near(x, z, r, (o) => { if (!o.dead) n++; }); return n; };

  // ---------- the horde ----------
  S.spawn = (kind, x, z = TOP - R() * 3) => {
    const k = KIND[kind], hp = k.hp * tough() * (k.boss ? 1 / Math.pow(tough() / (0.84 * Math.pow(1.14, level - 1)), 0.55) : 1);
    const e = { ...k, hp, max: hp, kind, id: S.id++, x, z, ox: x, oz: z, vx: 0, vz: k.v, ph: R() * 9, sz: k.big ? 1 : 0.9 + R() * 0.22, burn: 0, frozen: 0, hit: 0, dead: 0, wob: R() * 6.28, atk: 0, mv: 1, aim: 0, acc: 0, src: null };
    S.e.push(e);
    return e;
  };
  S.hurt = (e, d, pierce, soft) => {
    if (e.dead) return;
    if (e.arm && !pierce) d *= 0.5;
    if (e.frozen > 0) d *= 1.6;
    if (src) { e.acc += d; e.src = src; }
    e.hp -= d;
    if (!soft) e.hit = 1;
    if (e.hp > 0) return;
    e.dead = 1e-6; S.kills++;
    if (S.focus === e) S.focus = null;
    if (src) { const c = S.combo; c.n = S.t - c.last > 1 ? 1 : c.n + 1; c.last = S.t; c.best = Math.max(c.best, c.n); }
    if (e.big) { S.fx.push({ k: 'dust', t: 0, life: 1.1, x: e.x, z: e.z, r: e.r * 1.6 }); say('bigdead', { x: e.x }); }
  };
  const blast = (x, z, r, d, pierce) => near(x, z, r, (o) => S.hurt(o, d, pierce));

  // ---------- whom to shoot at: every hero has a mind of its own ----------
  function best(f, ok) {
    let b = null, bs = -1e9;
    for (const o of S.e) {
      if (o.dead || o.z < TOP + 4 || (ok && !ok(o))) continue;
      const s = f(o);
      if (s > bs) { bs = s; b = o; }
    }
    return b;
  }
  const LOGIC = {
    archer: (q) => best((o) => o.z - Math.abs(o.x - q.x) * 0.5 - o.aim * 6, (o) => o.z > -52),                                     // the nearest
    fire: () => best((o) => count(o.x, o.z, 3.2) * 4 + (o.burn > 0 ? -18 : 0) + (o.big ? 14 : 0) + R() * 5, (o) => o.z > -46 && o.z < -9), // the thickest crowd
    frost: () => best((o) => o.v * 4 + o.z * 0.4 + count(o.x, o.z, 3) * 1.5 + R() * 5 - (o.frozen > 0 ? 50 : 0) - (o.big ? 20 : 0), (o) => o.z > -34),         // the fastest in front
    storm: () => best((o) => (o.frozen > 0 ? 12 : 0) + (o.big ? 8 : 0) + count(o.x, o.z, 3) + R() * 4, (o) => o.z > -42),           // the frozen, then a crowd
  };
  const dense = (r, z0, z1, not = []) => best((o) => count(o.x, o.z, r) + (o.big ? 6 : 0) + R() * 2, (o) => o.z > z0 && o.z < z1 && !not.some((n) => Math.hypot(n.x - o.x, n.z - o.z) < r * 1.7));

  // ---------- heroes ----------
  // where the weapon's tip is; the view puts in its own, measured on the sprites
  S.tip = (q) => [q.x, 3 + q.lv, q.z - 3 - q.lv];
  S.hero = (k) => S.squads.find((q) => q.k === k);
  S.call = (c, k, lv = 1) => {
    let q = S.squads.find((s) => s.cell === c);
    if (q) q.lv = Math.min(4, q.lv + lv);
    else { q = { k, cell: c, x: CELLS[c], z: seatZ(c), lv: Math.min(4, lv), cd: 0.5, kick: 0, pop: 1, ult: 0, first: 1 }; S.squads.push(q); }
    q.pop = 1;
    if (q.lv === 4 && !q.leg) { q.leg = 1; q.auto = 0.9; S.banner = { k, t: S.t }; say('legend', { x: q.x }); }   // a new legend strikes at once by itself
    return q;
  };
  const free = () => [0, 1, 2, 3].find((c) => !S.squads.some((q) => q.cell === c) && !S.cards.some((d) => d.to === c));
  // what the squad can do to barrels in a second: the barrels' numbers grow with it, so a barrel always costs seconds
  S.power = () => S.squads.reduce((s, q) => s + SHOTS[q.k][q.lv - 1] * BAR[q.k][q.lv - 1] / RATE[q.k][q.lv - 1], 0);

  // ---------- barrels and cards ----------
  S.barrel = (k, hp, x, z, up = 1) => {
    hp = Math.max(3, Math.round(hp));
    const b = { bar: 1, k, up, hp, max: hp, x, z, ox: x, oz: z, vx: 0, vz: 2.35, id: S.id++, hit: 0, tap: -9 };
    S.barrels.push(b);
    return b;
  };
  function pair() {
    const n = S.pairs++, rank = (k) => S.hero(k)?.lv || 0, open = HEROES.filter((k) => rank(k) < 4);
    const pick = (list) => list.splice(Math.floor(R() * list.length), 1)[0];
    const here = open.filter((k) => rank(k) > 0), away = open.filter((k) => !rank(k));
    // one side raises a hero who is here, the other mostly calls a new one: one strong hero or many
    let a = here.length ? pick(here) : pick(away), b = null;
    if (away.length && (R() < 0.6 || !here.length)) b = pick(away);
    else if (here.length) b = pick(here);
    else if (away.length) b = pick(away);
    const boon = () => (S.life < 0.65 || R() < 0.5 ? 'heal' : 'haste');
    if (!a) { a = 'heal'; b = 'haste'; }
    else if (!b) b = boon();
    else if (n > 2 && S.life < 0.6 && R() < 0.55) b = 'heal';
    else if (n > 3 && R() < 0.16) b = boon();
    const sec = Math.min(7.5, 3 + n * 0.4), pw = S.power(), z = n ? -52 : -32;
    const gold = n > 2 && R() < 0.3 && rank(a) && rank(a) < 3;   // a golden barrel: two ranks at once, twice as long to break
    const late = n > 4 && HEROES.includes(b) && !rank(b) ? 2 : 1;   // who comes late comes trained
    const L = [[a, gold ? 2 : 1], [b, late]];
    if (R() < 0.5) L.reverse();
    const [l, r] = L.map(([k, up], i) => S.barrel(k, pw * sec * (up > 1 && rank(k) ? 1.7 : k === 'heal' || k === 'haste' ? 0.75 : 1) * (0.92 + R() * 0.16), i ? 6.2 : -6.2, z + i, up));
    l.mate = r; r.mate = l;
    say('barrels');
  }
  function hitBar(b, d) {
    if (b.done) return;
    b.hp = Math.max(0, b.hp - d); b.hit = 1;
    if (b.hp > 0) { if (R() < 0.4) say('knock', { x: b.x }); return; }
    b.done = 1;
    if (S.focus === b) S.focus = null;
    S.fx.push({ k: 'burst', t: 0, life: 0.7, x: b.x, z: b.z });
    near(b.x, b.z, 5, (o) => { if (!o.big) { const l = Math.hypot(o.x - b.x, o.z - b.z) + 0.2; o.vx += (o.x - b.x) / l * 12; o.vz += (o.z - b.z) / l * 12; } S.hurt(o, 45 * tough(), 1); });
    if (b.mate && !b.mate.done) { b.mate.gone = 1e-3; b.mate.done = 1; if (S.focus === b.mate) S.focus = null; }
    const to = HEROES.includes(b.k) ? S.hero(b.k)?.cell ?? S.cards.find((c) => c.k === b.k)?.to ?? free() ?? null : null;
    S.cards.push({ k: b.k, up: b.up, x: b.x, z: b.z, t: 0, life: 1.3, to, lv: Math.min(3, (S.hero(b.k)?.lv || 0) + b.up - 1) });
    S.taken.push(b.k);
    say('burst', { x: b.x });
  }
  function take(c) {
    if (c.k === 'heal') { S.life = Math.min(1, S.life + 0.35); for (const q of S.squads) { q.pop = Math.max(q.pop, 0.6); S.fx.push({ k: 'heal', t: 0, life: 1.2, x: q.x, z: q.z }); } say('heal'); return; }
    if (c.k === 'haste') { for (const q of S.squads) { q.rapid = 10; q.pop = Math.max(q.pop, 0.6); if (q.leg) q.ult = 1; } say('haste'); return; }
    // (the hero may have come, or the place been taken, while the card flew)
    const at = S.hero(c.k)?.cell ?? (S.squads.some((o) => o.cell === c.to) || c.to === null ? free() : c.to);
    if (at === undefined) return;
    const q = S.call(at, c.k, c.up);
    S.fx.push({ k: 'rank', t: 0, life: 1.1, x: q.x, z: q.z, c: c.k, lv: q.lv });
    for (const o of S.e) if (!o.big && Math.hypot(o.x - q.x, o.z - q.z) < 9 + q.lv * 2) o.vz -= 8 + q.lv * 5;
    say('rank', { lv: q.lv, x: q.x });
  }
  // the player's tap: a barrel or a big enemy — everyone shoots at it; the same again — they go back to their own minds
  S.aim = (o) => { if (S.over || !o || o.done || o.dead) return false; S.focus = S.focus === o ? null : o; o.tap = S.t; say('aim'); return true; };
  S.strike = (q) => { if (S.over || !q.leg || q.ult < 1) return false; q.ult = 0; q.first = 0; blow(q); return true; };

  // ---------- the legends' blows ----------
  function blow(q) {
    q.kick = 1; say('blow', { k: q.k, x: q.x });
    if (q.k === 'fire') { q.dir = -(q.dir || 1); S.beams.push({ q, t: 0, life: 2.7, dir: q.dir, n: 0, x0: 0, y0: 0, z0: 0, x1: null, z1: 0 }); }
    if (q.k === 'frost') { const o = dense(6, -54, -12), x = o ? o.x * 0.8 : 0, z = o ? Math.min(-16, o.z) : -28; S.vort.push({ x, z, r: 10, t: 0, life: 3.4 }); }
    if (q.k === 'storm') q.fists = { n: 4, in: 0 };
    if (q.k === 'archer') S.rains.push({ t: 0, life: 2.2, n: 0, z: dense(6, -56, -10)?.z ?? -26 });
  }
  function blows(dt) {
    for (const q of S.squads) {
      if (!q.leg) continue;
      if (q.auto > 0) { if ((q.auto -= dt) <= 0) blow(q); } else if (q.ult < 1) { q.ult = Math.min(1, q.ult + dt / CHARGE[q.k]); if (q.ult >= 1) say('ready', { x: q.x }); }
      const f = q.fists;
      if (f && (f.in -= dt) <= 0) {
        const T = [];
        for (let i = 0; i < 5; i++) { const o = dense(3.4, -60, -8, T); if (o) T.push({ x: o.x, z: o.z }); }
        src = 'storm'; q.kick = 1;
        const [x0, y0, z0] = S.tip(q);
        for (const o of T) { blast(o.x, o.z, 3.8, 190 * Math.sqrt(tough()), 1); S.fx.push({ k: 'strike', t: 0, life: 0.55, x: o.x, z: o.z, x0, y0, z0 }); }
        src = null;
        if (T.length) say('thunder');
        f.in = 0.45; if (--f.n <= 0) q.fists = null;
      }
    }
    for (const b of S.beams) {
      b.t += dt; b.q.kick = 0.9;
      const p = b.t / b.life, e = p * p * (3 - 2 * p);
      [b.x0, b.y0, b.z0] = S.tip(b.q);
      b.x1 = b.dir * (-17 + 34 * e); b.z1 = -62;
      const dx = b.x1 - b.x0, dz = b.z1 - b.z0, L = dx * dx + dz * dz, dmg = 700 * Math.sqrt(tough()) * dt;
      src = 'fire';
      for (const o of S.e) if (!o.dead) {
        const u = Math.max(0, Math.min(1, ((o.x - b.x0) * dx + (o.z - b.z0) * dz) / L));
        if (Math.hypot(o.x - b.x0 - dx * u, o.z - b.z0 - dz * u) < 1.9 + o.r * 0.5) { S.hurt(o, dmg, 1, 1); o.burn = 2; }
      }
      src = null;
      if (b.t > b.n * 0.25) { b.n++; const u = 0.2 + R() * 0.75; fireAt(b.x0 + dx * u, b.z0 + dz * u, 2.2, 1.6); }
    }
    S.beams = S.beams.filter((b) => b.t < b.life);
    for (const v of S.vort) {
      v.t += dt; src = 'frost';
      const k = Math.min(1, v.t * 2), d16 = 26 * Math.sqrt(tough()) * dt;
      near(v.x, v.z, v.r, (o) => {
        const ex = v.x - o.x, ez = v.z - o.z, d = Math.hypot(ex, ez) + 0.1, m = (o.boss ? 0 : o.big ? 0.25 : 1) * k;
        o.x += (ex / d * 4.2 - ez / d * 9) * dt * m; o.z += (ez / d * 4.2 + ex / d * 9) * dt * m;
        S.hurt(o, d16, 1, 1);
      });
      if (v.t >= v.life) { near(v.x, v.z, 7, (o) => { if (!o.big) o.frozen = 2.6; S.hurt(o, 45 * Math.sqrt(tough()), 1); }); iceAt(v.x, v.z, 4.6, 2.6); S.fx.push({ k: 'nova', t: 0, life: 0.7, x: v.x, z: v.z }); say('nova', { x: v.x }); }
      src = null;
    }
    S.vort = S.vort.filter((v) => v.t < v.life);
    for (const r of S.rains) {
      r.t += dt;
      while (r.n < r.t * 26) { r.n++; const x = (R() * 2 - 1) * (W - 1), z = Math.min(-8, Math.max(-58, r.z + (R() - 0.5) * 26)); S.shots.push({ k: 'archer', lv: 4, rain: 1, col: 2, t: 0, T: 0.42, x0: x + 5, y0: 34, z0: z + 6, e: null, b: null, x1: x, y1: 0.9, z1: z, arc: 0 }); }
    }
    S.rains = S.rains.filter((r) => r.t < r.life);
    if ((numIn -= dt) < 0) {   // the damage numbers: neighbours in one, four at a time at most
      numIn = 0.26;
      const A = S.e.filter((o) => o.acc > 60).sort((a, b) => b.acc - a.acc), U = [];
      for (const o of A) { const u = U.find((n) => Math.hypot(n.x - o.x, n.z - o.z) < 8); if (u) u.v += o.acc; else if (U.length < 4) U.push({ x: o.x, z: o.z, v: o.acc, k: o.src, t: 0, life: 0.85 }); o.acc = 0; }
      S.nums.push(...U);
    }
    for (const n of S.nums) n.t += dt;
    S.nums = S.nums.filter((n) => n.t < n.life);
  }
  // fire and ice put each other out: what came last stays
  function fireAt(x, z, r, life) { for (const i of S.ices) if (Math.hypot(i.x - x, i.z - z) < (i.r + r) * 0.75) i.life = Math.min(i.life, i.t + 0.25); S.fires.push({ x, z, r, t: 0, life }); }
  function iceAt(x, z, r, life) { for (const f of S.fires) if (Math.hypot(f.x - x, f.z - z) < (f.r + r) * 0.75) f.life = Math.min(f.life, f.t + 0.25); S.ices.push({ x, z, r, t: 0, life }); }

  // ---------- ordinary shots ----------
  function volley(q, t) {
    const L = q.lv - 1, tip = S.tip(q);
    t.aim = (t.aim || 0) + 1; q.kick = 1; q.tx = t.x; q.tz = t.z;
    say('shot', { k: q.k, lv: q.lv, x: q.x });
    if (q.k === 'storm') {
      const heads = [t];
      if (!t.bar) for (let i = 1; i < [1, 1, 2, 3][L]; i++) { heads[i - 1].aim += 3; const o = LOGIC.storm(q); if (o && !heads.includes(o)) heads.push(o); else break; }
      if (L > 1) src = 'storm';
      for (const h of heads) {
        const ch = [h];
        let c = h;
        if (h.bar) hitBar(h, BAR.storm[L]);
        while (ch.length < [3, 6, 9, 12][L]) {
          let nx = null, nd = 5.5;
          near(c.x, c.z, 5.5, (o) => { if (!o.dead && !ch.includes(o)) { const d = Math.hypot(o.x - c.x, o.z - c.z); if (d < nd) { nd = d; nx = o; } } });
          if (!nx) break;
          ch.push(nx); c = nx;
        }
        for (const o of ch) if (!o.bar) S.hurt(o, [40, 64, 95, 130][L], 1);
        S.fx.push({ k: 'bolt', t: 0, life: 0.34 + L * 0.04, w: 1 + L * 0.7, pts: [tip, ...ch.map((o) => [o.x, 1.4, o.z])] });
      }
      src = null;
      return;
    }
    const n = SHOTS[q.k][L], T0 = [t];
    if (!t.bar) for (let i = 1; i < n; i++) { const o = (S.focus === t ? null : LOGIC[q.k](q)) || t; o.aim += 1; T0.push(o); }
    for (let i = 0; i < n; i++) {
      const o = T0[i] || t, d = Math.hypot(o.x - tip[0], o.z - tip[2]), T = d / SPEED[q.k], j = q.k === 'archer' ? 0.5 : 1.5;
      S.shots.push({
        k: q.k, lv: q.lv, col: q.k !== 'archer' ? 0 : L > 2 ? 2 : q.rapid > 0 ? 1 : 0, t: -((i * 5) % n) * 0.012, T, bow: (i - (n - 1) / 2) * (q.k === 'archer' ? 0.55 : 1.2), e: o.bar ? null : o, b: o.bar ? o : null,
        x0: tip[0] + (i - (n - 1) / 2) * 0.25, y0: tip[1], z0: tip[2],
        x1: o.x + (R() - 0.5) * (o.bar ? 1.2 : j), y1: o.bar ? 1.6 : 0.9, z1: o.z + Math.min(o.vz * T, Math.max(0, FRONT - o.z)) * 0.9 + (o.bar ? 0.6 : (R() - 0.5) * j),
        arc: { archer: 0.1, fire: 0.14, frost: 0.1 }[q.k] * d,
      });
    }
  }
  function land(s) {
    const { x1: x, z1: z, lv } = s;
    if (s.b) { hitBar(s.b, BAR[s.k][lv - 1]); if (s.k === 'archer') return; }
    if (s.k === 'archer') {
      if (s.rain) { src = 'archer'; blast(x, z, 2.3, 120 * Math.sqrt(tough()), 1); src = null; near(x, z, 2.3, (o) => { o.burn = 2.5; }); if (R() < 0.3) fireAt(x, z, 1.5, 1.1); else S.fx.push({ k: 'boom', t: 0, life: 0.4, x, z, r: 1.6 }); return; }
      if (s.col === 2) near(x, z, 1.8, (o) => { o.burn = 2.5; });
      let v = s.e && !s.e.dead && Math.hypot(s.e.x - x, s.e.z - z) < 2.4 + (s.e.big ? 1.5 : 0) ? s.e : null;
      if (!v) near(x, z, 1.1, (o) => { if (!o.dead) v = o; });
      if (!v) { S.fx.push({ k: 'stuck', t: 0, life: 2.2, x, z, a: Math.atan2(x - s.x0, z - s.z0) }); return; }
      src = lv > 2 ? 'archer' : null;
      if (lv > 2) near(x, z, 1.5, (o) => S.hurt(o, lv * 9, 1));
      S.hurt(v, 29 + lv * 8, lv > 1);
      src = null;
    }
    if (s.k === 'fire') {
      const r = [2.5, 3.6, 3.5, 4][lv - 1];
      src = lv > 1 ? 'fire' : null; blast(x, z, r, 66 + lv * 26); src = null;
      near(x, z, r, (o) => { o.burn = 3; });
      fireAt(x, z, r * 0.8, 2 + lv * 0.5);
      S.fx.push({ k: 'boom', t: 0, life: 0.5, x, z, r });
      say('boom', { x, lv });
    }
    if (s.k === 'frost') {
      const r = [2.9, 3.8, 5, 5][lv - 1];
      near(x, z, r, (o) => { if (!o.big) { o.frozen = 1.8 + lv * 0.5; o.burn = 0; } else if (!o.boss) o.slow = 2; });
      blast(x, z, r, 34 + 32 * lv);
      iceAt(x, z, r, 2.6 + lv * 0.3);
      say('ice', { x, lv });
    }
  }

  // ---------- one step ----------
  function feed(dt) {
    if ((feedIn -= dt) > 0) return;
    feedIn = 0.2;
    if (S.over) return;
    const t = S.t;
    if (!S.boss && t >= BOSS_AT) { S.boss = S.spawn('boss', 0, TOP - 2); say('boss'); }
    if (t > nextTroll && t < BOSS_AT - 8) {
      const n = 1 + (t > 95) + (t > 140) + Math.floor((level - 1) / 3);
      for (let i = 0; i < n; i++) S.spawn('troll', (i - (n - 1) / 2) * 7 + (R() - 0.5) * 5);
      nextTroll = t + 24;
      say('troll');
    }
    if (t > nextPair && t < BOSS_AT + 60) { pair(); nextPair += PAIR_EVERY; }
    let alive = 0;
    for (const o of S.e) if (!o.dead) alive++;
    const room = Math.min(Math.round(3 + t / 30), crowd() * (S.boss ? 0.6 : 1) - alive), arm = Math.min(0.34, Math.max(0, (t - 22) * 0.004)), run = t > 35 ? Math.min(0.14, 0.04 + (t - 35) * 0.001) : 0;
    const c = Math.sin(t * 0.23) * 5;
    for (let i = 0; i < room; i++) {
      const r = R(), k = r < arm ? 'armor' : r < arm + run ? 'runner' : 'goblin';
      S.spawn(k, Math.max(-W + 1, Math.min(W - 1, c + (R() + R() + R() - 1.5) * 13)), TOP - R() * 6);
    }
  }
  function end(how) {
    S.over = how; S.overAt = S.t; S.focus = null;
    if (how === 'won') for (const o of S.e) if (!o.dead) { o.dead = 1e-6; S.kills++; }
    for (const b of S.barrels) if (!b.done) { b.done = 1; b.gone = 1e-3; }
    say(how);
  }
  S.step = (dt = DT) => {
    S.t += dt;
    grid = new Map();
    for (const o of S.e) if (!o.dead) { const k = key(o.x, o.z), c = grid.get(k); if (c) c.push(o); else grid.set(k, [o]); }
    let bite = 0;
    for (const o of S.e) {
      o.ox = o.x; o.oz = o.z;
      o.hit = Math.max(0, o.hit - dt * 6); o.aim *= 0.96;
      if (o.dead) { o.dead += dt; continue; }
      if (o.burn > 0) { o.burn -= dt; S.hurt(o, 5 * dt * tough(), 1, 1); }
      if (o.frozen > 0) { o.frozen -= dt; o.vx = o.vz = 0; o.mv = 0; o.atk = 0; continue; }
      if (o.slow > 0) o.slow -= dt;
      let dx = Math.sin(S.t * 0.35 + o.wob + o.z * 0.09) * 0.5, dz = 1, px = 0, pz = 0, block = 0;
      if (o.boss) dx = -o.x * 0.1;
      near(o.x, o.z, o.r + 1.8, (p) => {
        if (p === o) return;
        const ex = o.x - p.x, ez = o.z - p.z, d = Math.hypot(ex, ez) + 1e-3, m = (o.r + p.r) * 1.02;
        if (d < m) { const w = (m - d) / m * (p.big && !o.big ? 2.4 : o.big && !p.big ? (o.boss ? 0.02 : 0.12) : 1) * (p.frozen > 0 ? 1.5 : 1); px += ex / d * w; pz += ez / d * w; }
        else if (ez < 0 && Math.abs(ex) < m * 0.8 && p.mv < 0.4 && d < m + 0.5 && !o.boss) { block = 1; dx += Math.sign(ex || 0.1) * 0.5; }
      });
      if (!o.boss) for (const b of S.barrels) if (!b.done) { const ex = o.x - b.x, ez = o.z - b.z, d = Math.hypot(ex, ez), m = o.r + 1.7; if (d < m) { px += ex / d * (m - d) * 1.5; pz += ez / d * (m - d) * 0.8; } }
      const lim = FRONT - o.r * (o.big ? 1.1 : 0.9), at = o.z > lim - 0.25;
      if (at) { dz = 0; if (!S.over) bite += o.dps * dt; }
      o.atk = at ? 1 : Math.max(0, o.atk - dt * 3);
      if (Math.abs(o.x) > W - 1.2) dx -= Math.sign(o.x) * 1.4;
      const v = o.v * (block ? 0.35 : 1) * (o.slow > 0 ? 0.4 : 1), k = Math.min(1, dt * 5);
      o.vx += (dx * v * 0.6 - o.vx) * k; o.vz += (dz * v - o.vz) * k;
      const x = o.x, z = o.z;
      o.x += o.vx * dt + px * 0.55; o.z += o.vz * dt + pz * 0.5;
      o.z = Math.min(o.z, lim); o.x = Math.max(-W - 0.3, Math.min(W + 0.3, o.x));
      const sp = Math.hypot(o.x - x, o.z - z) / dt / o.v;
      o.mv += (Math.min(1.3, sp) - o.mv) * 0.15;
      o.ph += dt * (2.2 + 5.5 * o.mv) * (o.boss ? 0.4 : o.big ? 0.55 : 1);
    }
    if (bite) { S.life -= bite * LIFE_K * Math.pow(1.12, level - 1); if (S.t - S.hurtAt > 0.5) { S.hurtAt = S.t; say('hurt'); } if (S.life <= 0) { S.life = 0; end('lost'); } }
    S.e = S.e.filter((o) => o.dead < 1.5);
    feed(dt);
    blows(dt);
    for (const b of S.barrels) {
      b.ox = b.x; b.oz = b.z; b.hit = Math.max(0, b.hit - dt * 7); b.z += b.vz * dt;
      if (b.gone) { b.gone += dt; b.z -= b.vz * dt; }
      else if (!b.done && b.z > FRONT - 1.5) { b.done = b.lost = 1; if (S.focus === b) S.focus = null; S.fx.push({ k: 'dust', t: 0, life: 1.1, x: b.x, z: b.z, r: 2.6 }); say('lostbar', { x: b.x }); }
    }
    S.barrels = S.barrels.filter((b) => (b.gone ? b.gone < 0.6 : !b.done && !b.lost));
    for (const c of S.cards) { c.t += dt; if (c.t >= c.life) take(c); }
    S.cards = S.cards.filter((c) => c.t < c.life);
    for (const q of S.squads) {
      q.rapid = Math.max(0, (q.rapid || 0) - dt); q.pop = Math.max(0, q.pop - dt * 2); q.kick = Math.max(0, q.kick - dt * 2.6);
      if (S.over === 'lost' || (q.cd -= dt) > 0) continue;
      const t = (S.focus && S.focus.z > -58 ? S.focus : null) || LOGIC[q.k](q);
      if (t) { volley(q, t); q.cd = RATE[q.k][q.lv - 1] * (0.9 + R() * 0.2) / (q.rapid > 0 ? 2.2 : 1); } else q.cd = 0.3;
    }
    for (const s of S.shots) { const was = s.t; s.t += dt; if (s.t >= s.T && was < s.T) land(s); }
    S.shots = S.shots.filter((s) => s.t < s.T);
    for (const f of S.fires) { f.t += dt; near(f.x, f.z, f.r, (o) => { o.burn = Math.max(o.burn, 1); }); }
    S.fires = S.fires.filter((f) => f.t < f.life);
    for (const f of S.ices) f.t += dt;
    S.ices = S.ices.filter((f) => f.t < f.life);
    for (const f of S.fx) f.t += dt;
    S.fx = S.fx.filter((f) => f.t < f.life);
    if (S.boss?.dead && !S.over) end('won');
  };
  S.call(0, lead, 1);
  return S;
}

// Players for the checks and the demo behind the title. Each looks at the battle once in a while and taps.
export const BOTS = {
  none: () => {},
  random: (S) => { const b = S.barrels.filter((o) => !o.done && o.z > -50); if (!S.focus && b.length) S.aim(b[Math.floor(S.R() * b.length)]); for (const q of S.squads) if (q.ult >= 1) S.strike(q); },
  // one hero to the top, then the next; the barrel only when the line is calm enough; the blow when it is crowded
  good: (S) => {
    const close = S.e.filter((o) => !o.dead && o.z > -14).length, b = S.barrels.filter((o) => !o.done && o.z > -50);
    const val = (o) => (o.k === 'heal' ? (S.life < 0.6 ? 9 : 0) : o.k === 'haste' ? 1.5 : 2 + o.up * 2 + (S.hero(o.k)?.lv || 0));
    if (!S.focus && b.length) S.aim(b.sort((x, y) => val(y) - val(x))[0]);
    if (!S.focus && S.boss && !S.boss.dead && S.boss.z > -20 && close < 25) S.aim(S.boss);
    for (const q of S.squads) if (q.ult >= 1 && (close > 12 || S.boss)) S.strike(q);
  },
};
