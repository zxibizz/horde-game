// Prototype: two ways to play the ice mage on one and the same minute of the horde. No pictures here.
// 'chain' — his shots freeze them into statues, a tap breaks one and the break runs to its neighbours.
// 'pack' — four wolves guard the wall; send them behind the horde, call them back through it.
import { W, LEN, DT, HERO, TOWER, KIND, rng } from './sim.js';
export const MODES = ['chain', 'pack'];
export const LINK = 66, HOPS = 2, STAND = 5, GUARD = 100, REACH = 430, HOMES = [58, 146, 244, 332];
const TIME = 58;                                            // REACH: the mage fires no farther, so the play stays under the thumb
export const WAVE = [
  [0, 'goblin', 11, 'c', 'heap'], [7, 'runner', 2, 'r', 'lane'], [10, 'goblin', 9, 'l', 'heap'],
  [15, 'shaman', 1, 'c', 'heap'], [15, 'armor', 4, 'c', 'row'], [19, 'runner', 3, 'l', 'lane'], [21, 'goblin', 12, 'r', 'heap'],
  [25, 'bomber', 2, 'l', 'lane'], [28, 'bat', 5, 'r', 'heap'], [31, 'goblin', 15, 'c', 'heap'], [35, 'runner', 4, 'r', 'lane'],
  [38, 'shaman', 1, 'l', 'heap'], [38, 'goblin', 12, 'l', 'heap'], [42, 'bomber', 3, 'r', 'lane'], [45, 'troll', 1, 'c', 'heap'], [46, 'armor', 5, 'c', 'row'],
  [50, 'runner', 5, 'l', 'lane'], [52, 'goblin', 18, 'r', 'heap'], [56, 'bat', 6, 'c', 'heap'],
];
const CHILL = { goblin: 2, armor: 2, runner: 2, bomber: 2, shaman: 3, troll: 4 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
const near = (a, b) => hyp(a.x - b.x, a.y - b.y);
export const powerOf = (n) => (n < 3 ? 3 * n : 6 + 8 * n);   // three together and the goblins die; one or two only wake up
export const rageOf = (t) => 3 + 5.5 * clamp(t, 0, 3.2) ** 2; // the longer the hunt, the harder the way back

export function makeDuel({ mode = 'chain', seed = 1 } = {}) {
  const R = rng(seed * 7919 + 3), mods = ['cannon', 'shield'];
  const S = { duel: mode, t: 0, stage: 0, style: 'frost', cards: [], mods, has: () => false, e: [], shots: [], ices: [], zones: [], pylons: [], beasts: [], balls: [], guards: [], traps: [], ev: [], wall: 100, shield: 30, shieldMax: 30,
    over: null, pause: null, boss: null, kills: 0, heroAtk: 0, order: null, pack: null, stat: { best: 0, n: 0, lost: {}, by: {}, small: 0 } };
  let id = 1, li = 0, flow = 0, fire = 0.4, gun = 2.5, calm = 0, later = [];
  const seen = {}, ev = (type, o = {}) => S.ev.push({ type, ...o }), at = (t, f) => later.push({ at: S.t + t, f });
  const alive = () => S.e.filter((e) => !e.dead);

  function spawn(k, x, y) {
    const K = KIND[k], hp = K.hp * (k === 'armor' ? 0.8 : k === 'troll' ? 0.42 : 1) * (0.94 + R() * 0.12);
    if (!seen[k]) { seen[k] = 1; ev('seen', { k }); }
    S.e.push({ id: id++, k, x: clamp(x, K.r, W - K.r), y, hp, max: hp, r: K.r, slow: 0, stun: 0, cold: 0, hit: 0, ph: R() * 6.28, atk: 0, mv: 1, dead: 0, dir: R() < 0.5 ? -1 : 1 });
  }
  function group(k, n, where, how) {
    const cx = { l: 85, c: 195, r: 305 }[where], top = LEN + 24;
    for (let i = 0; i < n; i++) {
      if (how === 'row') spawn(k, W * (i + 0.5) / n, top + (R() - 0.5) * 14);
      else if (how === 'lane') spawn(k, cx + (R() - 0.5) * 30, top + i * 30);
      else { const a = i * 2.4, d = 18 * Math.sqrt(i); spawn(k, cx + Math.cos(a) * d, top + 30 + Math.sin(a) * d); }
    }
  }
  function hurt(e, d, src, num) {
    if (e.dead) return;
    if (e.ward) d *= 0.4;
    e.hp -= d; e.hit = 1; S.stat.by[src] = (S.stat.by[src] || 0) + Math.min(d, e.hp + d);
    if (num) ev('num', { x: e.x, y: e.y, n: Math.round(d), big: d > 60, src });
    if (e.hp <= 0) { e.dead = 0.001; S.kills++; ev('dead', { x: e.x, y: e.y, k: e.k, src }); }
  }
  function strike(d, k) {
    if (S.over) return; calm = 4;
    const q = Math.min(S.shield, d); S.shield -= q; d -= q; if (q) ev(S.shield > 0 ? 'shield' : 'shieldoff');
    if (d > 0) { S.wall -= d; S.stat.lost[k] = (S.stat.lost[k] || 0) + d; ev('hurt', { d }); if (S.wall <= 0) { S.wall = 0; S.over = 'lost'; ev('lost'); } }
  }

  // ---- the mage
  function chill(e, n, most = 99) {
    const need = CHILL[e.k]; if (!need || e.dead || e.stun > 0) return;
    e.cold = Math.max(e.cold, Math.min(e.cold + n, most)); e.slow = Math.max(e.slow, 1.6);
    if (e.cold >= need) { e.cold = 0; e.stun = e.k === 'troll' ? 3 : STAND; e.atk = 0; ev('froze', { x: e.x, y: e.y, k: e.k }); }
  }
  function mage(dt) {
    fire -= dt; if (fire > 0) return;
    const o = S.order; if (o && (o.e.dead || o.e.stun > 0 || o.n <= 0)) S.order = null;
    let b = S.order?.e, q = 1e9;
    if (b) S.order.n--; else for (const e of S.e) if (!e.dead && e.stun <= 0 && e.y < REACH) { const v = e.y - (e.k === 'runner' ? 70 : e.k === 'bomber' ? 60 : 0); if (v < q) { q = v; b = e; } }
    if (!b) return;
    fire = mode === 'chain' ? 0.42 : 0.46; S.heroAtk = 1; ev('shot');
    S.shots.push({ x: HERO, y: 8, vx: 0, vy: 1, a: 1.57, to: b, t: 1.6, k: 'shard' });
  }
  function shots(dt) {
    for (const s of S.shots) {
      const e = s.to, dx = e.x - s.x, dy = e.y - s.y, d = hyp(dx, dy) || 1, v = 640; s.t -= dt; s.a = Math.atan2(dy, dx); s.vx = dx / d * v; s.vy = dy / d * v; s.x += s.vx * dt; s.y += s.vy * dt;
      if (e.dead) { s.t = 0; continue; }
      if (d > v * dt + e.r * 0.5) continue;
      s.t = 0; ev('hit', { x: e.x, y: e.y });
      if (mode === 'chain') { hurt(e, KIND[e.k].air ? 24 : 5, 'shot'); for (const o of S.e) if (!o.dead && near(o, e) < 46) chill(o, 1); } else { hurt(e, 8, 'shot'); e.slow = Math.max(e.slow, 0.5); }
    }
    S.shots = S.shots.filter((s) => s.t > 0);
  }

  // ---- the chain
  const frozen = () => S.e.filter((e) => !e.dead && e.stun > 0);
  S.links = (s) => { // who breaks with it, ring by ring; the shaman's cover stops the run
    const st = frozen(), got = new Map([[s, 0]]); let cur = [s];
    for (let h = 1; h <= HOPS; h++) { const next = []; for (const a of cur) if (!a.ward) for (const b of st) if (!got.has(b) && near(a, b) < LINK + (a.r + b.r) * 0.3) { got.set(b, h); next.push(b); } cur = next; }
    return got;
  };
  S.tap = (x, y) => {
    if (S.over) return null;
    if (mode === 'pack') return S.send(x, y);
    let b = null, q = 50; for (const e of frozen()) { if (e.taken) continue; const d = hyp(e.x - x, e.y + 14 - y); if (d < q) { q = d; b = e; } }
    if (b) return S.crack(b);
    q = 50; for (const e of S.e) if (!e.dead && e.stun <= 0) { const d = hyp(e.x - x, e.y + 14 - y); if (d < q) { q = d; b = e; } }
    if (!b) return null;
    S.order = { e: b, n: 2 }; fire = Math.min(fire, 0.08); ev('order', { x: b.x, y: b.y }); return 'order';
  };
  S.crack = (s) => {
    const got = S.links(s), n = got.size, d = powerOf(n), done = new Set(got.keys());
    S.stat.n++; S.stat.best = Math.max(S.stat.best, n); if (n < 3) S.stat.small++;
    for (const [e, h] of got) {
      e.taken = 1; e.stun = Math.max(e.stun, 0.5);
      at(h * 0.13, () => {
        e.taken = 0; if (e.dead) return;
        const { x, y } = e; e.stun = 0; e.cold = 0; ev('crack', { x, y, r: LINK, n, h });
        hurt(e, d * (KIND[e.k].big ? 3 : 1), 'chain', n > 2);
        if (e.k === 'bomber') { ev('blast', { x, y, r: 92 }); for (const o of S.e) if (!o.dead && near(o, e) < 92) hurt(o, 60, 'bomb', 1); }
        for (const o of S.e) if (!o.dead && !done.has(o) && near(o, e) < LINK + o.r * 0.4) { done.add(o); hurt(o, d, 'chain', n > 2); chill(o, 1, 1); }
      });
    }
    ev('chain', { x: s.x, y: s.y, n }); if (n > 2) at(HOPS * 0.13, () => ev('tally', { n }));
    return 'crack';
  };

  // ---- the pack: at home, out or on the way
  const P = S.pack = mode === 'pack' ? { at: 'home', x: HERO, y: 20, t: 0, hunt: 0 } : null;
  if (P) S.beasts = HOMES.map((x, i) => ({ i, k: 'wolf', x, y: 16, ph: i, t: 9, bite: i * 0.12, hx: x }));
  S.prey = () => { // where the button alone would send them
    let b = null, bq = 0;
    for (const e of S.e) if (!e.dead && e.y > GUARD && e.y < REACH + 50) { let q = e.k === 'shaman' ? 60 : e.k === 'bomber' ? 30 : 0; for (const o of S.e) if (!o.dead && near(o, e) < 60) q++; if (q > bq) { bq = q; b = e; } }
    return b;
  };
  S.send = (x, y) => {
    if (S.over || P.at === 'fly' || P.at === 'back') return null;
    if (x === undefined) { const b = S.prey(); if (!b) return null; x = b.x; y = b.y; }
    P.x = clamp(x, 40, W - 40); P.y = clamp(y, 60, REACH + 60); if (P.at === 'home') P.hunt = 0;
    P.at = 'fly'; P.t = 0.45; S.beasts.forEach((w, i) => { w.x0 = w.x; w.y0 = w.y; w.x1 = P.x + (i - 1.5) * 24; w.y1 = P.y + (i % 2 ? 14 : -10); w.prey = null; }); ev('send', { x: P.x, y: P.y }); return 'send';
  };
  S.home = () => {
    if (S.over || !P || P.at !== 'out') return null;
    P.at = 'back'; P.t = 0.55; P.hit = new Set(); P.rage = rageOf(P.hunt); P.n = 0; S.stat.n++;
    for (const w of S.beasts) { w.x0 = w.x; w.y0 = w.y; w.x1 = w.hx; w.y1 = 16; w.prey = null; } ev('back', { x: P.x, y: P.y }); return 'back';
  };
  function wolves(dt) {
    P.t -= dt; if (P.at === 'out') P.hunt += dt;
    const move = P.at === 'fly' || P.at === 'back', T = P.at === 'fly' ? 0.45 : 0.55;
    for (const w of S.beasts) {
      if (move) {
        const q = clamp(1 - P.t / T, 0, 1), ox = w.x, oy = w.y; w.x = w.x0 + (w.x1 - w.x0) * q; w.y = w.y0 + (w.y1 - w.y0) * q; w.ph += dt * 22; w.run = 1;
        if (P.at === 'back') for (const e of S.e) if (!e.dead && !P.hit.has(e) && e.y > w.y - 12 && e.y < oy + 14 && Math.abs(e.x - (w.x + ox) / 2) < 34 + e.r * 0.4) { P.hit.add(e); P.n++; hurt(e, P.rage * (KIND[e.k].big ? 1.6 : 1), 'sweep', 1); ev('slash', { x: e.x, y: e.y }); if (!e.dead) e.slow = Math.max(e.slow, 1.2); }
        continue;
      }
      const home = P.at === 'home', cx = home ? w.hx : P.x, cy = home ? 16 : P.y;
      if (!w.prey || w.prey.dead || (home ? w.prey.y > GUARD + 20 : near(w.prey, P) > 130)) {
        w.prey = null; let q = 1e9; for (const e of S.e) if (!e.dead && (home ? e.y < GUARD : near(e, P) < 105)) { let d = hyp(e.x - w.x, e.y - w.y) - (home ? 0 : e.k === 'shaman' ? 300 : e.k === 'bomber' ? 120 : 0); if (home) for (const o of S.beasts) if (o !== w && o.prey === e) d += 60; if (d < q) { q = d; w.prey = e; } }
      }
      const b = w.prey, side = (w.i - 1.5) * 9, tx = b ? b.x + side : cx + (home ? 0 : (w.i - 1.5) * 24), ty = b ? b.y - 6 + (w.i % 2) * 10 : cy, d = hyp(tx - w.x, ty - w.y), v = Math.min(d, 330 * dt);
      w.run = d > 3; if (d > 0.5) { w.x += (tx - w.x) / d * v; w.y += (ty - w.y) / d * v; } if (w.run) w.ph += dt * 14;
      w.bite -= dt; if (b && d < 22 && w.bite <= 0) { w.bite = 0.5; hurt(b, home ? 7 : 12, 'wolf'); b.bitten = S.t + 0.6; ev('bite', { x: b.x, y: b.y }); }
    }
    if (move && P.t <= 0) { if (P.at === 'back') { S.stat.best = Math.max(S.stat.best, P.n); if (P.n < 3) S.stat.small++; ev('tally', { n: P.n }); } P.at = P.at === 'fly' ? 'out' : 'home'; }
  }

  // ---- one step
  S.progress = () => Math.min(1, S.t / TIME);
  S.step = () => {
    if (S.over) return; const dt = DT; S.t += dt; S.heroAtk = Math.max(0, S.heroAtk - dt * 4);
    const due = later.filter((l) => l.at <= S.t); later = later.filter((l) => l.at > S.t); for (const l of due) l.f();
    while (li < WAVE.length && WAVE[li][0] <= S.t) { const [, k, n, w, h] = WAVE[li++]; group(k, n, w, h); }
    if (S.t < TIME) { flow += dt * (1 + S.t / TIME); while (flow > 1) { flow--; spawn('goblin', 25 + R() * (W - 50), LEN + 30); } }
    for (const e of S.e) e.ward = 0;
    for (const s of S.e) if (s.k === 'shaman' && !s.dead && s.stun <= 0) for (const e of S.e) if (e !== s && !e.dead && near(e, s) < 95) e.ward = 1;
    const A = alive();
    for (const e of S.e) {
      if (e.dead) { e.dead += dt; continue; }
      const K = KIND[e.k]; e.hit = Math.max(0, e.hit - dt * 6); e.slow -= dt; e.mv = 0;
      if (e.stun > 0) { e.stun -= dt; if (e.stun <= 0) { e.cold = 0; ev('thaw', { x: e.x, y: e.y }); } continue; }
      let v = K.v * (e.slow > 0 ? 0.7 : 1) * (e.bitten > S.t ? 0.3 : 1), vx = 0;
      if (e.y > LEN) v = Math.max(v, 60);
      if (K.stop && e.y < K.stop && A.length > 4) v = 0;
      if (K.air) vx += Math.sin(S.t * 2 + e.ph) * 26;
      else for (const o of A) if (o.stun > 0 && o.y < e.y && e.y - o.y < 34 + o.r && Math.abs(o.x - e.x) < o.r + e.r) { // a statue on the way: go round, the horse faster
        if (K.big) { e.crush = (e.crush || 0) + dt; if (e.crush > 1.2) { e.crush = 0; o.stun = 0; o.cold = 0; ev('thaw', { x: o.x, y: o.y }); } v *= 0.3; break; }
        vx += (Math.abs(e.x - o.x) < 2 ? e.dir : Math.sign(e.x - o.x)) * (K.sly ? 120 : 34); v *= K.sly ? 0.7 : 0.45; break;
      }
      e.x = clamp(e.x + vx * dt, e.r, W - e.r);
      if (e.y > (K.big ? 22 : 12)) { e.y -= v * dt; e.mv = v / K.v; e.ph += dt * 7 * e.mv * Math.sqrt(K.v / 33); e.atk = 0; continue; }
      if (K.bomb) { strike(26, e.k); e.dead = 0.001; ev('bomb', { x: e.x, y: e.y }); continue; }
      e.atk += dt; strike(K.dps * dt * 0.5, e.k);
    }
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { // they do not stand in one another
      const a = A[i], b = A[j]; if (KIND[a.k].air !== KIND[b.k].air) continue; const m = (a.r + b.r) * 0.85, dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > m || Math.abs(dy) > m) continue; const d = hyp(dx, dy) || 0.1; if (d >= m) continue;
      const fa = a.stun > 0, fb = b.stun > 0; if (fa && fb) continue; const q = (m - d) / d * 0.3, wa = fa ? 0 : fb ? 1 : b.r / (a.r + b.r), wb = fb ? 0 : fa ? 1 : 1 - wa; a.x -= dx * q * wa * 2; a.y -= dy * q * wa; b.x += dx * q * wb * 2; b.y += dy * q * wb;
    }
    for (const e of A) e.x = clamp(e.x, e.r, W - e.r);
    mage(dt); shots(dt); if (P) wolves(dt);
    gun -= dt; if (gun <= 0) { // the cannon leaves the statues to the player
      let b = null, bq = 1.5; for (const e of A) if (!e.dead && e.stun <= 0 && !KIND[e.k].air && e.y < LEN - 40) { let q = 0; for (const o of A) if (!o.dead && o.stun <= 0 && near(o, e) < 50) q++; if (q > bq) { bq = q; b = e; } }
      if (b) { gun = 4.2; const x = b.x, y = b.y - KIND[b.k].v * 0.6; ev('cannon', { i: 0, x0: TOWER[0], x, y }); at(0.7, () => { ev('blast', { x, y, r: 46 }); for (const e of S.e) if (!e.dead && !(e.stun > 0) && hyp(e.x - x, e.y - y) < 46 + e.r * 0.5) hurt(e, 32, 'cannon', 1); }); }
    }
    calm -= dt; if (calm <= 0) S.shield = Math.min(S.shieldMax, S.shield + dt * 2.5);
    S.e = S.e.filter((e) => !(e.dead > 0.5));
    if (!S.over && S.t > TIME && li >= WAVE.length && !S.e.some((e) => !e.dead)) { S.over = 'won'; ev('won'); }
  };
  return S;
}

// ---- players for the check: one who does nothing, one who taps anything, one who looks
const worth = (S, s) => { const g = S.links(s); let n = g.size; const pow = powerOf(n); let v = 0; const all = new Set(g.keys()); for (const a of g.keys()) for (const o of S.e) if (!o.dead && near(o, a) < LINK) all.add(o); for (const o of all) v += Math.min(1, pow / o.hp) * (o.k === 'goblin' ? 1 : 2); return { s, n, v, low: Math.min(...[...g.keys()].map((e) => e.y)), thaw: Math.min(...[...g.keys()].map((e) => e.stun)) }; };
export const PLAYERS = {
  chain: {
    none() {},
    spam(S) { const st = S.e.filter((e) => !e.dead && e.stun > 0 && !e.taken); if (st.length) S.crack(st[Math.floor(S.t * 977) % st.length]); },
    good(S) {
      const o = S.e.filter((e) => !e.dead && e.stun > 0 && !e.taken).map((s) => worth(S, s)).sort((a, b) => b.v - a.v)[0];
      if (o && (o.v >= 7 || (o.n > 2 && (o.thaw < 0.6 || o.low < 70)))) { S.crack(o.s); return; }
      const d = S.e.filter((e) => !e.dead && e.stun <= 0 && e.y < 420 && (e.k === 'bomber' || e.k === 'runner' || e.k === 'shaman')).sort((a, b) => a.y - b.y)[0]; if (d && !S.order) { S.order = { e: d, n: 2 }; }
    },
  },
  pack: {
    none() {},
    spam(S) { if (S.pack.at === 'home') S.send(); else S.home(); },
    good(S) {
      const P = S.pack, low = S.e.filter((e) => !e.dead && e.y < GUARD + 30).length;
      if (P.at === 'home') { if (low < 2 && S.e.some((e) => !e.dead && e.y > 180 && e.y < LEN - 20)) S.send(); return; }
      if (P.at !== 'out') return; const path = S.e.filter((e) => !e.dead && e.y < P.y + 10), v = path.length, sh = S.e.some((e) => e.k === 'shaman' && !e.dead && near(e, P) < 110);
      if (low > 3 || (!sh && P.hunt > 2 && v >= 6) || (!sh && P.hunt > 3.4 && v > 2) || path.some((e) => e.k === 'bomber' && e.y < 120)) S.home();
    },
  },
};
