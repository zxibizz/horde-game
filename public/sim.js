// One battle of a run (run.js): rules only, no drawing, no clock of its own (step(DT) 30 times a second), the same seed
// and taps give the same battle. The squad, its life and energy, relics and tricks come in and are carried on.
// - The horde is finite: a battle's kind (forms.js, FIGHTS) says who comes, in what order and how many; when the field is
//   clear, it is won. The last battle has a chief: each of the three is beaten in his own way.
// - The first of the squad is the main hero: he has his way from the start and only he becomes a legend (rank 4).
// - Barrels roll with the horde in pairs; a tap aims every hero at a barrel, and while they break it nobody holds the
//   horde back. A companion's rank, for good — or powder, frost, healing, haste, which work at once. One of the two.
// - Blows are paid from the squad's common energy and struck at a point of the field. One that hits what its way is made
//   for is stronger and gives a diamond back (GOALS). Elements work on each other: fire on ice is steam, lightning on fire an overload.
// - A thief or a troll with a chest gives one relic of three: a rule of its own for the rest of the run.
// While S.choice is set (a way or a relic to pick) the battle stands still; S.pick(i) goes on.
// Units: the field is 2W wide, z grows towards the player, the heroes stand just below FRONT.
import { HEROES, WAYS, ARMS, BLOWS, PETS, MINES, RELICS, RELIC_LIST, BOONS, KIND, GOALS, FIGHTS, GUESTS } from './forms.js';
export { HEROES, KIND } from './forms.js';
export const W = 15, TOP = -70, FRONT = -4.4, CELLS = [-3.5, 3.5, -10, 10], CZ = 2.2, DT = 1 / 30;
export const HOST_TIME = [52, 58, 62, 66, 40], PAIRS = [7, 31];   // how long the horde keeps coming, by stage; when the barrels roll out
export const seatZ = (c) => CZ + (c > 1 ? 0.9 : 0);
export const formOf = (k, lv, way) => (lv > 2 ? `${k}-${way || 'a'}` : k);
export function rng(s) {
  s = (s * 2654435761) >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const SPEED = { archer: 40, fire: 26, frost: 28, druid: 30, tinker: 24 };
const LIFE_K = 0.0009;   // how much of the squad's life a point of an enemy's dps takes in a second
// how tough the horde is, how thick its stream (a second), what an enemy's bite is worth and how hard a barrel is, by stage
const TOUGH = [0.94, 4.8, 12, 24, 28.5], FLOW = [7.5, 11, 13.5, 15, 10], BITE = [0.8, 1, 1.15, 1.3, 1.4], CASK = [14, 22, 32, 44, 56];
const CELL = 2.2, HOLD = 34;   // (the animals do not go farther than that from the heroes)
const PULL = 0.038;      // energy a second, before the ways add theirs

// fight — a key of FIGHTS, guest — of GUESTS, chief — 'boss', 'witch', 'ram' or none; squad — [{k, lv, way, cell}], the main
// hero first; relics — {name: 1}; tricks — [names]; skulls — [names]; what is left out is as at the start of a run
export function makeSim({ seed = 1, stage = 0, fight = 'goblins', guest = null, chief = null, squad = [{ k: 'archer', lv: 3, way: 'a', cell: 0 }], relics = {}, tricks = [], skulls = [], life = 1, energy = 1, phoenix = 1, crowns = 0 } = {}) {
  const R = rng(seed), F = FIGHTS[fight], T = {}, K = {};
  for (const k of tricks) T[k] = 1;
  for (const k of skulls) K[k] = 1;
  const S = {
    t: 0, stage, fight, guest, chief, tricks: T, skulls: K, phoenix, crowns, over: null, overAt: 0, life, kills: 0, goals: 0, shield: 0, shieldIn: 0, id: 0, R,
    e: [], shots: [], fx: [], fires: [], ices: [], barrels: [], cards: [], nums: [],
    beams: [], vort: [], rains: [], bolts: [], walls: [], clouds: [], rocks: [], runs: [], pets: [], mines: [], loot: [],
    squads: [], relics: { ...relics }, energy: 1, cap: relics.well ? 4 : 3, choice: null, asks: [], reacts: 0,
    combo: { n: 0, last: -9, best: 0 }, banner: null, focus: null, boss: null, pairs: 0, taken: [], hurtAt: -9, ev: [],
  };
  const say = (type, o = {}) => { S.ev.push({ type, ...o }); };
  // src — whose hits these are (for the numbers and the elements), raw — a blow: it goes through a shaman's ward
  let src = null, raw = 0, numIn = 0, feedIn = 0, wardIn = 0, flowIn = 0, rodIn = 0, grid = new Map(), bled = 0, reactLeft = 0;
  const until = HOST_TIME[stage], pairsAt = [...PAIRS], slots = K.three ? [0, 1, 2] : [0, 1, 2, 3];
  const packs = [...F.packs, ...(guest ? [GUESTS[guest]] : [])].map(([kind, at, every, n, shape]) => ({ kind, at, every, n, shape }));
  const pops = [], echoes = [];
  // the horde is tougher with every stage, and a little with every second of the battle
  const tough = () => TOUGH[stage] * (1 + S.t / 260) * (K.tough ? 1.3 : 1);
  const might = () => Math.pow(tough(), 0.62);   // the blows grow with the horde, though not as fast
  // what the relics add to every hit
  const power = () => (S.relics.glass ? 1.4 : 1) * (S.relics.loner ? 1 + 0.35 * (slots.length - S.squads.length) : 1);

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
    const k = KIND[kind], hp = k.hp * (k.boss || k.totem ? (K.tough ? 1.3 : 1) * (K.rage ? 1.2 : 1) : tough());
    const e = { ...k, hp, max: hp, kind, id: S.id++, x, z, ox: x, oz: z, vx: 0, vz: k.v, ph: R() * 9, sz: k.big ? 1 : 0.9 + R() * 0.22, burn: 0, frozen: 0, hit: 0, dead: 0, wob: R() * 6.28, atk: 0, mv: 1, aim: 0, acc: 0, src: null, warded: 0 };
    S.e.push(e);
    return e;
  };
  S.hurt = (e, d, pierce, soft) => {
    if (e.dead) return;
    d *= S.mul;
    if (e.arm && !pierce) d *= 0.5;
    if (e.warded > 0 && !raw && !e.ward) d *= 0.25;
    if (e.ram) d *= e.tired > 0 ? 2.2 : 0.4;   // the iron beast is soft only when it is worn out
    if (e.witch && e.kept) d *= 0.08;           // the totems keep their master
    if (T.mark && S.focus === e) d *= 2;
    if (!soft) {
      // the elements on each other
      if (src === 'fire' && e.frozen > 0) react('steam', e);
      else if (src === 'storm' && e.burn > 0) react('over', e);
      if (S.relics.crit && R() < 0.12) { d *= 3.5; e.acc += 60; }
    }
    if (e.frozen > 0) d *= 1.6;
    if (e.daze > 0) d *= 1.5;
    if (raw && e.wind && e.kind === 'boss') calm(e);
    if (src) { e.acc += d; e.src = src; }
    e.hp -= d;
    if (S.relics.reaper && !e.boss && e.hp < e.max * 0.2) e.hp = 0;
    if (!soft) e.hit = 1;
    if (e.hp > 0) return;
    e.dead = 1e-6; S.kills++;
    if (S.focus === e) S.focus = null;
    if (src) { const c = S.combo; c.n = S.t - c.last > 1 ? 1 : c.n + 1; c.last = S.t; c.best = Math.max(c.best, c.n); }
    if (S.relics.blood && !K.wounds && ++bled >= 12) { bled = 0; S.life = Math.min(1, S.life + 0.01); }
    S.energy = Math.min(S.cap, S.energy + (S.relics.well ? 0.0032 : 0.0022) * (e.big ? 12 : 1));
    if (e.bomb && !e.late) pops.push({ k: 'bomb', x: e.x, z: e.z });
    if (e.burn > 0 && S.relics.blast) pops.push({ k: 'blast', x: e.x, z: e.z });
    if (e.burn > 0 && T.spread) near(e.x, e.z, 3, (o) => { if (!o.air) o.burn = Math.max(o.burn, 2.5); });
    if (e.frozen > 0 && T.crack) pops.push({ k: 'crack', x: e.x, z: e.z });
    if (e.frozen > 0 && S.relics.shatter) pops.push({ k: 'shatter', x: e.x, z: e.z });
    if (e.big) { S.fx.push({ k: 'dust', t: 0, life: 1.1, x: e.x, z: e.z, r: e.r * 1.6 }); say('bigdead', { x: e.x }); }
    if (e.chest) S.loot.push({ x: e.x, z: e.z, t: 0, life: 1.1 });
  };
  S.mul = 1;
  function react(k, e) {
    if (reactLeft <= 0) return;
    reactLeft--; S.reacts++;
    if (k === 'steam') e.frozen = 0; else e.burn = 0;
    pops.push({ k, x: e.x, z: e.z });
  }
  // explosions that enemies leave: a few a step, so a chain runs through the crowd and is seen
  function popAll() {
    for (const p of pops.splice(0, 7)) {
      const m = might(), was = [src, raw];
      raw = 0;
      if (p.k === 'bomb') { src = null; blast(p.x, p.z, 3.8, 120 * tough(), 1); shove(p.x, p.z, 4.5, 9); S.fx.push({ k: 'boom', t: 0, life: 0.5, x: p.x, z: p.z, r: 3.4 }); say('boom', { x: p.x, lv: 2 }); }
      if (p.k === 'blast') { src = null; blast(p.x, p.z, 2.5, 46 * m, 1); near(p.x, p.z, 2.5, (o) => { o.burn = Math.max(o.burn, 2); }); S.fx.push({ k: 'boom', t: 0, life: 0.4, x: p.x, z: p.z, r: 2 }); }
      if (p.k === 'shatter') { src = 'frost'; near(p.x, p.z, 2.9, (o) => { S.hurt(o, 48 * m, 1); if (!o.big) o.slow = 2; }); S.fx.push({ k: 'nova', t: 0, life: 0.35, x: p.x, z: p.z, s: 0.3 }); say('ice', { x: p.x, lv: 1 }); }
      if (p.k === 'crack') { near(p.x, p.z, 3.2, (o) => { if (!(o.frozen > 0)) chill(o, 1.5); }); S.fx.push({ k: 'nova', t: 0, life: 0.35, x: p.x, z: p.z, s: 0.3 }); }
      if (p.k === 'steam') { src = null; blast(p.x, p.z, 3, 75 * m, 1); S.fx.push({ k: 'steam', t: 0, life: 0.9, x: p.x, z: p.z }); say('steam', { x: p.x }); }
      if (p.k === 'over') { src = null; blast(p.x, p.z, 2.8, 70 * m, 1); S.fx.push({ k: 'over', t: 0, life: 0.45, x: p.x, z: p.z }); say('over', { x: p.x }); }
      [src, raw] = was;
    }
    if (pops.length > 60) pops.length = 60;
  }
  const blast = (x, z, r, d, pierce) => near(x, z, r, (o) => S.hurt(o, o.air ? d * 0.4 : d, pierce));
  const shove = (x, z, r, v) => near(x, z, r, (o) => { if (!o.big) { const l = Math.hypot(o.x - x, o.z - z) + 0.2; o.vx += (o.x - x) / l * v; o.vz += (o.z - z) / l * v; } });
  const chill = (o, s) => { if (o.boss) return; if (o.big) { o.slow = 2; return; } o.frozen = Math.max(o.frozen, o.air ? s * 0.5 : s); o.burn = 0; };

  // ---------- whom to shoot at: every hero has a mind of its own ----------
  function best(f, ok) {
    let b = null, bs = -1e9;
    for (const o of S.e) {
      if (o.dead || o.thief || o.z < TOP + 4 || (ok && !ok(o))) continue;
      const s = f(o);
      if (s > bs) { bs = s; b = o; }
    }
    return b;
  }
  const LOGIC = {
    archer: (q) => best((o) => o.z - Math.abs(o.x - q.x) * 0.5 - o.aim * 6 + (o.air ? 8 : 0), (o) => o.z > -52),                  // the nearest, first what flies
    'archer-b': () => best((o) => (o.big ? 40 : o.ward ? 46 : 0) + o.z * 0.3 + count(o.x, o.z, 2.4) * 2 - o.aim * 3, (o) => o.z > -56),  // shamans and trolls
    fire: () => best((o) => count(o.x, o.z, 3.2) * 4 + (o.burn > 0 ? -18 : 0) + (o.big ? 14 : 0) + R() * 5, (o) => !o.air && o.z > -46 && o.z < -9), // the thickest crowd
    'fire-b': () => best((o) => count(o.x, o.z, 3.4) * 3 + o.z * 0.5 + (S.fires.some((f) => f.lava && Math.hypot(f.x - o.x, f.z - o.z) < 4) ? -40 : 0) + R() * 4, (o) => !o.air && o.z > -38 && o.z < -9),   // where there is no lava yet
    frost: () => best((o) => o.v * 4 + o.z * 0.4 + count(o.x, o.z, 3) * 1.5 + R() * 5 - (o.frozen > 0 ? 50 : 0) - (o.big ? 20 : 0), (o) => o.z > -34),         // the fastest in front
    storm: () => best((o) => (o.frozen > 0 ? 12 : 0) + (o.burn > 0 ? 6 : 0) + (o.big ? 8 : 0) + (o.air ? 8 : 0) + count(o.x, o.z, 3) + R() * 4, (o) => o.z > -42),           // the frozen and the burning, then a crowd
    'storm-b': (q) => best((o) => o.z - Math.abs(o.x - q.x) * 0.3 + (o.air ? 10 : 0) + (o.burn > 0 ? 5 : 0) - o.aim * 3, (o) => o.z > -30),
    druid: (q) => best((o) => o.z - Math.abs(o.x - q.x) * 0.3 - o.aim * 5, (o) => o.z > -42),
    tinker: () => best((o) => (o.big ? 20 : 0) + (o.arm ? 5 : 0) + count(o.x, o.z, 2.6) * 2.5 + R() * 5, (o) => !o.air && o.z > -48 && o.z < -8),
  };
  // everyone has a liking; when there is nobody to it — whoever is nearest, so that nobody stands idle while the line is bitten
  const aimOf = (q) => (LOGIC[S.form(q)] || LOGIC[q.k])(q) || best((o) => o.z, (o) => o.z > -48);
  const dense = (r, z0, z1, not = []) => best((o) => count(o.x, o.z, r) + (o.big ? 6 : 0) + R() * 2, (o) => o.z > z0 && o.z < z1 && !not.some((n) => Math.hypot(n.x - o.x, n.z - o.z) < r * 1.7));

  // ---------- heroes ----------
  // where the weapon's tip is; the view puts in its own, measured on the sprites
  S.tip = (q) => [q.x, 3 + q.lv, q.z - 3 - q.lv];
  S.form = (q) => formOf(q.k, q.lv, q.way);
  S.arms = (q) => ARMS[S.form(q)][q.lv > 2 ? q.lv - 3 : q.lv - 1];
  S.blowOf = (q) => (q.way ? BLOWS[S.form(q)] : null);
  S.hero = (k) => S.squads.find((q) => q.k === k);
  S.has = (...names) => S.squads.some((q) => names.includes(q.k) || names.includes(S.form(q)));
  const topOf = (q) => (q.main ? 4 : 3);
  S.topOf = topOf;
  // a card of k puts him at place c, lv ranks up; at rank 3 without a way the player is asked first
  S.call = (c, k, lv = 1, way) => {
    let q = S.squads.find((s) => s.cell === c);
    const to = Math.min(q ? topOf(q) : S.squads.length ? 3 : 4, (q ? q.lv : 0) + lv);
    if (!q) { q = { k, cell: c, x: CELLS[c], z: seatZ(c), lv: Math.min(2, to), way: null, main: S.squads.length ? 0 : 1, cd: 0.5, kick: 0, pop: 1, stun: 0, volley: 0, mineIn: 1 }; S.squads.push(q); }
    if (way && to > 2) q.way = q.way || way;
    if (to > 2 && !q.way) { const asked = q.due > 2; q.lv = 2; q.pop = 1; q.due = Math.min(topOf(q), asked ? q.due + lv : to); if (!asked) S.asks.push({ type: 'way', q, opts: WAYS }); } else grow(q, to);
    return q;
  };
  function grow(q, lv) {
    q.lv = lv; q.pop = 1;
    if (q.lv === 4 && !q.leg) { q.leg = 1; if (!S.setup) { q.auto = 0.9; S.banner = { k: q.k, form: S.form(q), t: S.t }; say('legend', { x: q.x }); } }   // a new legend strikes at once by itself
    if (q.k === 'druid') S.pets = S.pets.filter((p) => p.kind === PETS[S.form(q)][0].kind);
  }
  const free = () => slots.find((c) => !S.squads.some((q) => q.cell === c) && !S.cards.some((d) => d.to === c));
  // what the squad can do to barrels in a second: the barrels' numbers grow with it, so a barrel always costs seconds
  S.power = () => S.squads.reduce((s, q) => { const a = S.arms(q); return s + a.n * a.bar / a.rate; }, 0);

  // ---------- choices ----------
  function askRelic() {
    const L = RELIC_LIST.filter((k) => !S.relics[k] && !(k === 'blood' && K.wounds) && (!RELICS[k].need || RELICS[k].need(S))), opts = [];
    // what works only with somebody of this squad comes first: that is what a build is made of
    const own = L.filter((k) => RELICS[k].need && k !== 'loner');
    if (own.length && R() < 0.75) opts.push(...L.splice(L.indexOf(own[Math.floor(R() * own.length)]), 1));
    while (opts.length < 3 && L.length) opts.push(...L.splice(Math.floor(R() * L.length), 1));
    if (opts.length) S.asks.push({ type: 'relic', opts }); else S.energy = S.cap;
  }
  S.askRelic = askRelic;
  S.pick = (i) => {
    const c = S.choice;
    if (!c || !c.opts[i]) return false;
    S.choice = null;
    if (c.type === 'way') { c.q.way = c.opts[i]; grow(c.q, c.q.due); S.fx.push({ k: 'rank', t: 0, life: 1.1, x: c.q.x, z: c.q.z, c: c.q.k, lv: c.q.lv }); say('rank', { lv: c.q.lv, x: c.q.x }); } else {
      S.relics[c.opts[i]] = 1;
      if (c.opts[i] === 'well') { S.cap = 4; S.energy = Math.min(S.cap, S.energy + 1); }
      for (const q of S.squads) q.pop = Math.max(q.pop, 0.6);
      say('relic', { k: c.opts[i] });
    }
    return true;
  };

  // ---------- barrels and cards ----------
  S.barrel = (k, hp, x, z, up = 1) => {
    hp = Math.max(3, Math.round(hp));
    const b = { bar: 1, k, up, hp, max: hp, x, z, ox: x, oz: z, vx: 0, vz: 2.35, id: S.id++, hit: 0, tap: -9 };
    S.barrels.push(b);
    return b;
  };
  function pair() {
    const n = S.pairs++, rank = (k) => S.hero(k)?.lv || 0, room = free() !== undefined;
    const pick = (list) => list.splice(Math.floor(R() * list.length), 1)[0];
    // a companion who can still grow, somebody new for a free place — or what works at once
    const here = S.squads.filter((q) => !q.main && q.lv < 3).map((q) => q.k), away = room ? HEROES.filter((k) => !rank(k)) : [];
    const boons = BOONS.filter((k) => (k === 'heal' ? !K.wounds && S.life < 0.8 : 1)), boon = () => (S.life < 0.5 && !K.wounds && R() < 0.6 ? 'heal' : boons[Math.floor(R() * boons.length)]);
    const grow = () => (here.length && (!away.length || R() < 0.6) ? pick(here) : away.length ? pick(away) : null);
    // for good or for now: at most one side is a hero, and before the chief nobody joins any more
    const a = (!chief && (!n || R() < 0.5) && grow()) || boon();
    let b;
    do b = boon(); while (b === a);
    const pw = Math.sqrt(S.power() * CASK[stage]), L = [a, b];   // (a strong squad opens them faster, though not in no time)
    if (R() < 0.5) L.reverse();
    const [l, r] = L.map((k, i) => S.barrel(k, pw * 4.2 * (HEROES.includes(k) ? 1 : 0.7) * (0.92 + R() * 0.16), i ? 6.2 : -6.2, (stage || n ? -50 : -36) + i));
    l.mate = r; r.mate = l;
    say('barrels');
  }
  function hitBar(b, d) {
    if (b.done) return;
    b.hp = Math.max(0, b.hp - d * (S.relics.ram ? 1.6 : 1)); b.hit = 1;
    if (b.hp > 0) { if (R() < 0.4) say('knock', { x: b.x }); return; }
    b.done = 1;
    if (S.focus === b) S.focus = null;
    S.fx.push({ k: 'burst', t: 0, life: 0.7, x: b.x, z: b.z });
    const wide = S.relics.ram ? 10 : 5;
    shove(b.x, b.z, wide, 12); near(b.x, b.z, wide, (o) => S.hurt(o, (S.relics.ram ? 90 : 45) * tough(), 1));
    if (T.honey && !K.wounds) S.life = Math.min(1, S.life + 0.07);
    if (T.scrap) S.energy = Math.min(S.cap, S.energy + 0.7);
    if (T.trap && b.mate && !b.mate.done) keg(b.mate.x, b.mate.z, 1.3);
    if (b.mate && !b.mate.done) { b.mate.gone = 1e-3; b.mate.done = 1; if (S.focus === b.mate) S.focus = null; }
    const to = HEROES.includes(b.k) ? S.hero(b.k)?.cell ?? S.cards.find((c) => c.k === b.k)?.to ?? free() ?? null : null;
    S.taken.push(b.k);
    if (b.k === 'powder') { keg(b.x, b.z, 1); say('burst', { x: b.x }); return; }
    if (b.k === 'ice') { const at = [src, raw]; near(b.x, b.z, 15, (o) => chill(o, 4.5)); [src, raw] = at; iceAt(b.x, b.z, 8, 4); S.fx.push({ k: 'nova', t: 0, life: 0.7, x: b.x, z: b.z }); say('nova', { x: b.x }); say('burst', { x: b.x }); return; }
    S.cards.push({ k: b.k, up: b.up, x: b.x, z: b.z, t: 0, life: 1.3, to, lv: Math.min(3, (S.hero(b.k)?.lv || 0) + b.up - 1) });
    say('burst', { x: b.x });
  }
  // a barrel of powder: clears everything around
  function keg(x, z, k) {
    const was = [src, raw]; src = null; raw = 0;
    blast(x, z, 10 * Math.sqrt(k), 190 * tough() * k, 1); shove(x, z, 12, 12); near(x, z, 8, (o) => { o.burn = Math.max(o.burn, 2.5); });
    S.fx.push({ k: 'boom', t: 0, life: 0.8, x, z, r: 9 }, { k: 'dust', t: 0, life: 1.2, x, z, r: 8 }); say('boom', { x, lv: 4 });
    [src, raw] = was;
  }
  function take(c) {
    if (c.k === 'heal') { S.life = Math.min(1, S.life + 0.25); for (const q of S.squads) { q.pop = Math.max(q.pop, 0.6); S.fx.push({ k: 'heal', t: 0, life: 1.2, x: q.x, z: q.z }); } say('heal'); return; }
    if (c.k === 'haste') { for (const q of S.squads) { q.rapid = 10; q.pop = Math.max(q.pop, 0.6); } S.energy = S.cap; say('haste'); return; }
    // (the hero may have come, or the place been taken, while the card flew)
    const at = S.hero(c.k)?.cell ?? (S.squads.some((o) => o.cell === c.to) || c.to === null ? free() : c.to);
    if (at === undefined) return;
    const q = S.call(at, c.k, c.up);
    S.fx.push({ k: 'rank', t: 0, life: 1.1, x: q.x, z: q.z, c: c.k, lv: q.lv });
    for (const o of S.e) if (!o.big && Math.hypot(o.x - q.x, o.z - q.z) < 9 + q.lv * 2) o.vz -= 8 + q.lv * 5;
    say('rank', { lv: q.lv, x: q.x });
  }
  // the player's tap: a barrel, a shaman or a big enemy — everyone shoots at it; the same again — back to their own minds
  S.aim = (o) => { if (S.over || !o || o.done || o.dead) return false; S.focus = S.focus === o ? null : o; o.tap = S.t; say('aim'); return true; };

  // ---------- the blows ----------
  S.ready = (q) => !!q.way && !(q.stun > 0) && !S.over && S.energy >= S.blowOf(q).cost - 1e-6;
  // where he would strike himself
  S.spot = (q) => {
    const B = S.blowOf(q), f = S.form(q);
    if (S.boss && !S.boss.dead && S.boss.kind === 'boss' && S.boss.wind) return { x: S.boss.x, z: S.boss.z };
    if (f === 'frost-b') { const o = best((e) => count(e.x, e.z, 5) + e.z * 0.3, (e) => !e.air && e.z > -44 && e.z < -12); return { x: 0, z: o ? Math.min(-11, o.z + 2) : -20 }; }
    if (f === 'archer-b') { const o = best((e) => (e.boss ? 60 : e.big ? 30 : 0) + (e.ward ? 12 : 0) + count(e.x, e.z, 2.5), (e) => e.z > -58); return o ? { x: o.x, z: o.z } : { x: 0, z: -30 }; }
    // (no dice here: looking at where he would strike must not change the battle)
    const r = Math.min(6, B.r), o = best((e) => count(e.x, e.z, r) + (e.big ? 6 : 0), (e) => e.z > -50 && e.z < -7 && !e.kept);
    return o ? { x: o.x * (o.big ? 1 : 0.9), z: o.z } : { x: 0, z: -26 };
  };
  // what a blow there would hit of what its way is made for: {n, need, ok} — the same count gives the diamond back
  S.goal = (q, x, z, pay = 0) => {
    const f = S.form(q), G = GOALS[f], B = BLOWS[f];
    [x, z] = inside(x, z);
    const [x0, , z0] = S.tip(q);
    let n = 0, within = 0;
    const lane = (o, ax, az, w) => { const ex = x - ax, ez = z - az, l = Math.hypot(ex, ez) || 1; return Math.abs((o.x - ax) * ez / l - (o.z - az) * ex / l) < w + o.r * 0.5 && o.z > TOP + 2; };
    for (const o of S.e) {
      if (o.dead || o.paid) continue;   // (who has paid for one blow does not pay for another)
      let hit;
      if (f === 'fire-a') { const u = (o.z - z0) / (-62 - z0); hit = u > 0.05 && Math.abs(o.x - (x0 + (x - x0) * (o.z - z0) / Math.min(-4, z - z0))) < 11 * u + 1.5; } else if (f === 'archer-b') hit = lane(o, x0, z0, B.r); else if (f === 'druid-a') hit = !o.air && lane(o, q.x * 0.35, 3, B.r); else if (f === 'frost-b') hit = !o.air && Math.abs(o.z - z) < 3.2; else if (f === 'tinker-b') { if (!o.air && Math.hypot(o.x - x, o.z - z) < B.r) within++; hit = !o.air && Math.abs(o.x - x) < B.r + 1 && o.z < z - B.r && o.z > z - B.r - 17; } else hit = Math.hypot(o.x - x, o.z - z) < B.r;
      if (hit && (G.of === 'burning' ? o.burn > 0 : G.of === 'far' ? o.z < -33 : G.of === 'near' ? o.z > -17 : G.of === 'big' ? o.big || o.ward : G.of === 'iron' ? o.arm || o.kind === 'ram' : G.of === 'special' ? o.kind !== 'goblin' : 1)) { n++; if (pay) o.paid = 1; }
    }
    if (within > 2) n = 0;
    return { n, need: G.n, ok: n >= G.n };
  };
  const inside = (x, z) => [Math.max(-W + 2, Math.min(W - 2, x)), Math.max(-60, Math.min(-8, z))];
  // hold — how long he was aiming
  S.strike = (q, x, z, hold = 0) => {
    if (!S.ready(q)) return false;
    const full = S.energy >= S.cap - 1e-6, p = x === undefined ? S.spot(q) : { x, z }, G = S.goal(q, p.x, p.z);
    S.energy -= S.blowOf(q).cost;
    if (G.ok) { S.goal(q, p.x, p.z, 1); S.energy = Math.min(S.cap, S.energy + 1); S.goals++; S.fx.push({ k: 'gain', t: 0, life: 1.1, x: q.x, z: q.z }); say('goal', { x: q.x }); }
    blow(q, p.x, p.z, (G.ok ? 3 : 1) * (q.main && T.draw ? 1 + 0.8 * Math.min(1, hold / 2) : 1) * (q.main && T.brim && full ? 1.7 : 1));
    if (q.main && T.keg) for (const b of S.barrels) if (!b.done && b.z > -58 && hitsBarrel(q, p, b)) hitBar(b, 1e9);
    if (S.relics.echo) echoes.push({ t: 1.3, q, x: p.x, z: p.z });
    return true;
  };
  const hitsBarrel = (q, p, b) => (S.form(q) === 'fire-a' ? Math.abs(b.x - p.x) < 10 : Math.hypot(b.x - p.x, b.z - p.z) < S.blowOf(q).r + 1.5);
  function blow(q, x, z, k) {
    const f = S.form(q), pw = might() * (q.lv > 3 ? 1.7 : 1) * (q.main ? 1 + 0.3 * crowns : 1) * k;
    [x, z] = inside(x, z);
    q.kick = 1; q.tx = x; q.tz = z;
    say('blow', { k: f, x });
    S.fx.push({ k: 'cast', t: 0, life: 0.6, x: q.x, z: q.z, c: q.k });
    const [x0, y0, z0] = S.tip(q);
    if (f === 'archer-a') S.rains.push({ t: 0, life: 2.4, n: 0, x, z, r: 10, pw, rate: 34 });
    if (f === 'archer-b') line(q, x, z, { k: 'spear', w: 2.6, v: 90, dmg: 1500 * pw, raw: 1 });
    if (f === 'fire-a') S.beams.push({ q, t: 0, life: 2.4, dir: x > q.x ? 1 : -1, n: 0, x0, y0, z0, x1: null, z1: 0, cx: x0 + (x - x0) * (-62 - z0) / Math.min(-4, z - z0), pw });
    if (f === 'fire-b') S.rocks.push({ t: 0, life: 1.15, x, z, r: 8.5, pw });
    if (f === 'frost-a') S.vort.push({ x, z, r: 10, t: 0, life: 3.4, pw });
    if (f === 'frost-b') { S.walls.push({ x, z, w: 11, t: 0, life: q.lv > 3 ? 8 : 6 }); raw = 1; src = 'frost'; for (const o of S.e) if (!o.dead && Math.abs(o.x - x) < 11 && Math.abs(o.z - z) < 3) { S.hurt(o, 160 * pw, 1); chill(o, 2.5); } raw = 0; src = null; }
    if (f === 'storm-a') S.clouds.push({ k: 'fists', x, z, r: 12, t: 0, life: 2, in: 0, q, pw });
    if (f === 'storm-b') S.clouds.push({ k: 'cloud', x, z, r: 7.5, t: 0, life: q.lv > 3 ? 9 : 7, in: 0.4, q, pw });
    if (f === 'druid-a') for (let i = 0, n = q.lv > 3 ? 13 : 9; i < n; i++) { const s = (i / (n - 1) * 2 - 1) * 5.5, d = Math.hypot(x - q.x, z - 4) || 1; S.runs.push({ x: q.x * 0.35 + s, z: 3 + (i * 7 % 5) * 1.6, vx: (x - q.x * 0.35) / d * 21, vz: -21, t: 0, pw, hit: new Set(), ph: i }); }
    if (f === 'druid-b') S.rocks.push({ k: 'bear', t: 0, life: 0.8, x, z, r: 7.5, pw, x0: S.pets[0]?.x ?? q.x, z0: S.pets[0]?.z ?? q.z - 3 });
    if (f === 'tinker-a') S.rains.push({ k: 'shells', t: 0, life: 2.2, n: 0, x, z, r: 8, pw, rate: 9 });
    if (f === 'tinker-b') for (let i = 0, n = q.lv > 3 ? 13 : 9; i < n; i++) { const a = i * 2.4, d = 7 * Math.sqrt((i + 0.5) / n); mine(q, x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8, 420 * pw, 3.4, 1); }
  }
  // a bolt, a lance: flies straight through everybody on its way
  function line(q, x, z, o) {
    const [x0, y0, z0] = S.tip(q), d = Math.hypot(x - x0, z - z0) || 1, dx = (x - x0) / d, dz = Math.min(-0.2, (z - z0) / d);
    S.bolts.push({ src: q.k, x: x0, z: z0, x0, y0, z0, dx, dz, at: 0, len: Math.min(64, (TOP + 6 - z0) / dz), hit: new Set(), raw: 0, ...o });
  }
  function mine(q, x, z, dmg, r, hot = 0) {
    x = Math.max(-W + 1.5, Math.min(W - 1.5, x)); z = Math.min(-7, z);
    const k = S.relics.mines ? 1.45 : 1;
    S.mines.push({ x, z, x0: q.x, z0: q.z - 3, t: 0, arm: 0.55, dmg: dmg * k, r: r * k, raw: hot, id: S.id++ });
    if (S.mines.length > 46) S.mines.shift();
  }
  function blows(dt) {
    const way = S.squads.filter((q) => q.way).length;
    if (way && !S.over) { const was = S.energy; S.energy = Math.min(S.cap, was + dt * (PULL + way * 0.008) * (S.relics.well ? 1.45 : 1)); if (Math.floor(S.energy + 1e-6) > Math.floor(was + 1e-6)) say('ready'); }
    for (const q of S.squads) if (q.auto > 0 && (q.auto -= dt) <= 0) { const p = S.spot(q); blow(q, p.x, p.z, 1); }
    for (const e of echoes) if ((e.t -= dt) <= 0) blow(e.q, e.x, e.z, 0.65);
    for (let i = echoes.length; i--;) if (echoes[i].t <= 0) echoes.splice(i, 1);
    raw = 1;
    for (const b of S.beams) {
      b.t += dt; b.q.kick = 0.9;
      const p = b.t / b.life, e = p * p * (3 - 2 * p);
      [b.x0, b.y0, b.z0] = S.tip(b.q);
      b.x1 = b.cx + b.dir * (-11 + 22 * e); b.z1 = -62;
      const dx = b.x1 - b.x0, dz = b.z1 - b.z0, L = dx * dx + dz * dz, dmg = 1250 * b.pw * dt;
      src = 'fire';
      for (const o of S.e) if (!o.dead) {
        const u = Math.max(0, Math.min(1, ((o.x - b.x0) * dx + (o.z - b.z0) * dz) / L));
        if (Math.hypot(o.x - b.x0 - dx * u, o.z - b.z0 - dz * u) < 1.9 + o.r * 0.5) { if (o.frozen > 0) react('steam', o); S.hurt(o, dmg, 1, 1); o.burn = 2; }
      }
      if (b.t > b.n * 0.25) { b.n++; const u = 0.2 + R() * 0.75; fireAt(b.x0 + dx * u, b.z0 + dz * u, 2.2, 1.6); }
    }
    S.beams = S.beams.filter((b) => b.t < b.life);
    for (const v of S.vort) {
      v.t += dt; src = 'frost';
      const k = Math.min(1, v.t * 2), d16 = 42 * v.pw * dt;
      near(v.x, v.z, v.r, (o) => {
        const ex = v.x - o.x, ez = v.z - o.z, d = Math.hypot(ex, ez) + 0.1, m = (o.boss ? 0 : o.big ? 0.25 : 1) * k;
        o.x += (ex / d * 4.2 - ez / d * 9) * dt * m; o.z += (ez / d * 4.2 + ex / d * 9) * dt * m;
        S.hurt(o, d16, 1, 1);
      });
      if (v.t >= v.life) { near(v.x, v.z, 7, (o) => { S.hurt(o, 90 * v.pw, 1); chill(o, 3); }); iceAt(v.x, v.z, 4.6, 2.6); S.fx.push({ k: 'nova', t: 0, life: 0.7, x: v.x, z: v.z }); say('nova', { x: v.x }); }
    }
    S.vort = S.vort.filter((v) => v.t < v.life);
    for (const r of S.rains) {
      r.t += dt;
      const sh = r.k === 'shells';
      while (r.n < r.t * r.rate) { r.n++; const a = R() * 6.283, d = r.r * Math.sqrt(R()), x = r.x + Math.cos(a) * d, z = Math.min(-7, r.z + Math.sin(a) * d); S.shots.push({ k: sh ? 'tinker' : 'archer', lv: 4, rain: 1, pw: r.pw, col: sh ? 0 : 2, t: 0, T: sh ? 0.6 : 0.42, x0: sh ? x * 0.6 : x + 5, y0: 34, z0: z + 6, e: null, b: null, x1: x, y1: 0.9, z1: z, arc: 0 }); }
    }
    S.rains = S.rains.filter((r) => r.t < r.life);
    for (const c of S.clouds) {
      c.t += dt;
      if (c.k === 'cloud') { const o = dense(5, c.z - 12, c.z + 12); if (o) { const ex = o.x - c.x, ez = o.z - c.z, d = Math.hypot(ex, ez); if (d > 0.5) { c.x += ex / d * 2.6 * dt; c.z += ez / d * 2.6 * dt; } } }
      if ((c.in -= dt) > 0) continue;
      const T = []; src = 'storm';
      for (let i = 0, n = c.k === 'fists' ? 4 : 1; i < n; i++) { const o = best((e) => count(e.x, e.z, 3) + (e.big ? 9 : 0) + (e.burn > 0 || e.frozen > 0 ? 3 : 0) + R() * 5, (e) => Math.hypot(e.x - c.x, e.z - c.z) < c.r && !T.some((n) => Math.hypot(n.x - e.x, n.z - e.z) < 5)); T.push(o ? { x: o.x, z: o.z } : { x: c.x + (R() - 0.5) * c.r, z: c.z + (R() - 0.5) * c.r }); }
      const [x0, y0, z0] = S.tip(c.q);
      for (const o of T) { blast(o.x, o.z, c.k === 'fists' ? 3.9 : 3, (c.k === 'fists' ? 330 : 210) * c.pw, 1); S.fx.push({ k: 'strike', t: 0, life: 0.55, x: o.x, z: o.z, ...(c.k === 'fists' ? { x0, y0, z0 } : { x0: c.x, y0: 9, z0: c.z - 6 }) }); }
      if (c.k === 'fists') { c.q.kick = 1; c.in = 0.45; } else c.in = 0.42;
      say('thunder', { x: c.x, soft: c.k === 'cloud' });
    }
    S.clouds = S.clouds.filter((c) => c.t < c.life);
    for (const r of S.rocks) {
      r.t += dt;
      if (r.t < r.life) continue;
      if (r.k === 'bear') {
        src = 'druid'; blast(r.x, r.z, r.r, 330 * r.pw, 1); near(r.x, r.z, r.r, (o) => { o.slow = 3; if (!o.big) o.daze = 2.2; }); shove(r.x, r.z, r.r, 10);
        for (const p of S.pets) if (p.kind === 'bear') { p.x = p.ox = r.x; p.z = p.oz = Math.max(-40, r.z); p.hp = p.max; p.rage = 6; p.dead = 0; }
        S.fx.push({ k: 'dust', t: 0, life: 1.1, x: r.x, z: r.z, r: 7 });
      } else {
        src = 'fire'; blast(r.x, r.z, r.r, 620 * r.pw, 1); near(r.x, r.z, r.r, (o) => { o.burn = 4; }); shove(r.x, r.z, r.r, 14);
        fireAt(r.x, r.z, 5.5, 7, r.pw);
        S.fx.push({ k: 'boom', t: 0, life: 0.8, x: r.x, z: r.z, r: 9 }, { k: 'dust', t: 0, life: 1.2, x: r.x, z: r.z, r: 7 });
      }
      say('crash', { x: r.x });
    }
    S.rocks = S.rocks.filter((r) => r.t < r.life);
    for (const w of S.runs) {
      w.t += dt; w.ox = w.x; w.oz = w.z; w.x += w.vx * dt; w.z += w.vz * dt; src = 'druid';
      near(w.x, w.z, 2, (o) => { if (!o.air && !w.hit.has(o)) { w.hit.add(o); S.hurt(o, 250 * w.pw, 1); if (!o.big) { o.vz -= 9; o.slow = 2; } } });
    }
    S.runs = S.runs.filter((w) => w.z > TOP);
    raw = 0; src = null;
    for (const w of S.walls) w.t += dt;
    S.walls = S.walls.filter((w) => w.t < w.life);
    if ((numIn -= dt) < 0) {   // the damage numbers: neighbours in one, four at a time at most
      numIn = 0.26;
      const A = S.e.filter((o) => o.acc > 60).sort((a, b) => b.acc - a.acc), U = [];
      for (const o of A) { const u = U.find((n) => Math.hypot(n.x - o.x, n.z - o.z) < 8); if (u) u.v += o.acc; else if (U.length < 4) U.push({ x: o.x, z: o.z, v: o.acc, k: o.src, t: 0, life: 0.85 }); o.acc = 0; }
      S.nums.push(...U);
    }
    for (const n of S.nums) n.t += dt;
    S.nums = S.nums.filter((n) => n.t < n.life);
  }
  // fire and ice put each other out: what came last stays; lava: it burns by itself, pw — how hot
  function fireAt(x, z, r, life, lava = 0) {
    if (S.relics.embers) life *= 1.9;
    for (const i of S.ices) if (Math.hypot(i.x - x, i.z - z) < (i.r + r) * 0.75) i.life = Math.min(i.life, i.t + 0.25);
    S.fires.push({ x, z, r, t: 0, life, lava });
  }
  function iceAt(x, z, r, life) { for (const f of S.fires) if (Math.hypot(f.x - x, f.z - z) < (f.r + r) * 0.75) f.life = Math.min(f.life, f.t + 0.25); S.ices.push({ x, z, r, t: 0, life }); }

  // ---------- ordinary shots ----------
  function volley(q, t) {
    const L = q.lv - 1, tip = S.tip(q), A = S.arms(q), f = S.form(q);
    if (q.main) {
      q.shots = (q.shots || 0) + 1;
      if (T.pin && q.shots % 6 === 0 && !t.bar && !t.boss && !t.totem) { t.daze = Math.max(t.daze || 0, t.big ? 1 : 1.6); S.hurt(t, 60 * tough(), 1); }
      q.huge = T.fuse && q.shots % 4 === 0 ? 1 : 0;
    }
    t.aim = (t.aim || 0) + 1; q.kick = 1; q.tx = t.x; q.tz = t.z;
    say('shot', { k: q.k, f, lv: q.lv, x: q.x });
    if (q.k === 'storm') {
      const heads = [t], spark = f === 'storm-b';
      if (!t.bar) for (let i = 1; i < (spark ? A.n : [1, 1, 2, 3][L]); i++) { heads[i - 1].aim += 3; const o = aimOf(q); if (o && !heads.includes(o)) heads.push(o); else break; }
      for (const h of heads) {
        const ch = [h], far = S.relics.chain ? 7.5 : 5.5;
        let c = h, max = (spark ? [0, 0, 3, 4][L] : [4, 7, 9, 12][L]) + (S.relics.chain ? (spark ? 3 : 7) : 0);
        if (h.bar) hitBar(h, A.bar);
        while (ch.length < max) {
          let nx = null, nd = far;
          near(c.x, c.z, far, (o) => { if (!o.dead && !ch.includes(o)) { const d = Math.hypot(o.x - c.x, o.z - c.z); if (d < nd) { nd = d; nx = o; } } });
          if (!nx) break;
          ch.push(nx); c = nx;
          if (nx.frozen > 0 && max < 20) max++;   // ice leads the lightning on
        }
        if (q.main && T.dynamo) S.energy = Math.min(S.cap, S.energy + 0.0045 * ch.length);
        src = 'storm';
        for (const o of ch) if (!o.bar) S.hurt(o, A.dmg * (S.relics.chain ? 1.3 : 1), 1);
        src = null;
        S.fx.push({ k: 'bolt', t: 0, life: spark ? 0.22 : 0.34 + L * 0.04, w: spark ? 1.1 + (L > 2) * 0.5 : 1 + L * 0.7, pts: [tip, ...ch.map((o) => [o.x, o.air ? 5 : 1.4, o.z])] });
      }
      return;
    }
    if (f === 'archer-b') { line(q, t.x, t.z, { k: 'bolt', w: A.r, v: 75, dmg: A.dmg, bar: A.bar, b: t.bar ? t : null }); return; }
    if (f === 'frost-b') { for (let i = 0; i < A.n; i++) line(q, t.x + (t.bar ? 0 : (i - (A.n - 1) / 2) * 5), t.z, { k: 'lance', w: A.r, v: 42, dmg: A.dmg, bar: A.bar, b: t.bar ? t : null, cold: 0.45 }); return; }
    const n = A.n, T0 = [t];
    if (!t.bar) for (let i = 1; i < n; i++) { const o = (S.focus === t ? null : aimOf(q)) || t; o.aim += 1; T0.push(o); }
    for (let i = 0; i < n; i++) {
      const o = T0[i] || t, d = Math.hypot(o.x - tip[0], o.z - tip[2]), T = d / SPEED[q.k], j = q.k === 'archer' || q.k === 'druid' ? 0.5 : 1.5;
      S.shots.push({
        k: q.k, f, lv: q.lv, huge: q.huge, col: q.k !== 'archer' ? 0 : L > 2 ? 2 : q.rapid > 0 ? 1 : 0, t: -((i * 5) % n) * (q.k === 'tinker' ? 0.05 : 0.012), T, bow: (i - (n - 1) / 2) * (q.k === 'archer' ? 0.55 : 1.2), e: o.bar ? null : o, b: o.bar ? o : null,
        x0: tip[0] + (i - (n - 1) / 2) * 0.25, y0: tip[1], z0: tip[2],
        x1: o.x + (R() - 0.5) * (o.bar ? 1.2 : j), y1: o.bar ? 1.6 : o.air ? 4.5 : 0.9, z1: o.z + Math.min(o.vz * T, Math.max(0, FRONT - o.z)) * 0.9 + (o.bar ? 0.6 : (R() - 0.5) * j),
        arc: { archer: 0.1, fire: 0.14, frost: 0.1, druid: 0.06, tinker: 0.2 }[q.k] * d,
      });
    }
  }
  function land(s) {
    const { x1: x, z1: z, lv } = s, A = ARMS[s.f || 'archer-a'][lv > 2 ? lv - 3 : lv - 1] || {};
    if (s.b) { hitBar(s.b, A.bar); if (s.k === 'archer' || s.k === 'druid') return; }
    if (s.k === 'archer' || s.k === 'druid') {
      if (s.rain) { src = 'archer'; raw = 1; blast(x, z, 2.4, 150 * s.pw, 1); raw = 0; src = null; near(x, z, 2.4, (o) => { o.burn = 2.5; }); if (R() < 0.3) fireAt(x, z, 1.5, 1.1); else S.fx.push({ k: 'boom', t: 0, life: 0.4, x, z, r: 1.6 }); return; }
      if (s.col === 2) near(x, z, 1.8, (o) => { o.burn = 2.5; });
      let v = s.e && !s.e.dead && Math.hypot(s.e.x - x, s.e.z - z) < 2.4 + (s.e.big ? 1.5 : 0) ? s.e : null;
      if (!v) near(x, z, 1.1, (o) => { if (!o.dead) v = o; });
      if (!v) { if (s.k === 'archer') S.fx.push({ k: 'stuck', t: 0, life: 2.2, x, z, a: Math.atan2(x - s.x0, z - s.z0) }); return; }
      src = lv > 2 ? s.k : null;
      if (lv > 2) near(x, z, 1.5, (o) => S.hurt(o, lv * 9, 1));
      S.hurt(v, A.dmg, lv > 1);
      src = null;
      if (s.k === 'archer' && S.relics.ricochet && !s.again) {
        let nx = null, nd = 8;
        near(x, z, 8, (o) => { if (!o.dead && o !== v) { const d = Math.hypot(o.x - x, o.z - z); if (d > 1.5 && d < nd) { nd = d; nx = o; } } });
        if (nx) S.shots.push({ ...s, again: 1, t: 0, T: nd / 34, bow: 0, e: nx, b: null, x0: x, y0: 1, z0: z, x1: nx.x, y1: nx.air ? 4.5 : 0.9, z1: nx.z + nx.vz * nd / 34, arc: 1.2 });
      }
    }
    if (s.k === 'fire') {
      src = 'fire'; blast(x, z, A.r, A.dmg); src = null;
      near(x, z, A.r, (o) => { o.burn = 3; });
      fireAt(x, z, A.r * 0.8, s.f === 'fire-b' ? 5.5 : 2 + lv * 0.5, s.f === 'fire-b' ? (lv > 3 ? 0.75 : 0.5) : 0);
      S.fx.push({ k: 'boom', t: 0, life: 0.5, x, z, r: A.r });
      say('boom', { x, lv });
    }
    if (s.k === 'tinker') {
      const r = s.rain ? 3.6 : A.r * (s.huge ? 1.5 : 1);
      src = lv > 2 ? 'tinker' : null; raw = s.rain || 0; blast(x, z, r, s.rain ? 400 * s.pw : A.dmg * (s.huge ? 2.2 : 1), 1); raw = 0; src = null;
      shove(x, z, r, 6);
      S.fx.push({ k: 'boom', t: 0, life: 0.45, x, z, r });
      say('boom', { x, lv });
    }
    if (s.k === 'frost') {
      src = 'frost';
      blast(x, z, A.r, A.dmg); near(x, z, A.r, (o) => chill(o, 1.8 + lv * 0.5));
      src = null;
      iceAt(x, z, A.r, 2.6 + lv * 0.3);
      say('ice', { x, lv });
    }
  }
  function fly(dt) {
    for (const b of S.bolts) {
      const from = b.at;
      b.at = Math.min(b.len, b.at + b.v * dt); b.x = b.x0 + b.dx * b.at; b.z = b.z0 + b.dz * b.at;
      src = b.src; raw = b.raw;
      for (const o of S.e) {
        if (o.dead || b.hit.has(o)) continue;
        const u = (o.x - b.x0) * b.dx + (o.z - b.z0) * b.dz;
        if (u < from - 1 || u > b.at + 0.5) continue;
        if (Math.abs((o.x - b.x0) * b.dz - (o.z - b.z0) * b.dx) > b.w + o.r * 0.6) continue;
        b.hit.add(o); S.hurt(o, b.dmg * (o.big ? 1.5 : 1) * Math.max(0.35, 1 - b.hit.size * 0.03), 1);
        if (b.cold && !o.dead && R() < b.cold) chill(o, 2);
      }
      src = null; raw = 0;
      if (b.b && !b.b.done && (b.b.x - b.x0) * b.dx + (b.b.z - b.z0) * b.dz < b.at) { hitBar(b.b, b.bar); b.b = null; b.at = b.len; }
    }
    S.bolts = S.bolts.filter((b) => b.at < b.len);
  }

  // ---------- animals and mines ----------
  function pets(dt) {
    const q = S.hero('druid');
    if (!q) return;
    const P = PETS[S.form(q)][q.lv > 2 ? q.lv - 3 : q.lv - 1], k = S.relics.pack ? 1.8 : 1, g = Math.pow(tough(), 0.8);
    while (S.pets.length < P.n) S.pets.push({ kind: P.kind, x: q.x, z: q.z - 3, ox: q.x, oz: q.z - 3, hp: 1, max: 1, dead: 0.01, wait: 0.2 + S.pets.length * 0.5, ph: R() * 9, atk: 0, mv: 0, i: S.pets.length, hit: 0 });
    for (const p of S.pets) {
      p.ox = p.x; p.oz = p.z; p.hit = Math.max(0, p.hit - dt * 6);
      p.r = p.kind === 'bear' ? 1.9 : 0.95; p.rage = Math.max(0, (p.rage || 0) - dt);
      if (p.dead) { if (S.over) continue; p.wait -= dt; if (p.wait <= 0) { p.dead = 0; p.max = p.hp = P.hp * k * g; p.x = p.ox = q.x; p.z = p.oz = q.z - 4; S.fx.push({ k: 'puff', t: 0, life: 0.6, x: p.x, z: p.z }); } else continue; }
      p.hp = Math.min(p.max, p.hp + p.max * 0.02 * dt);
      // the nearest to the line, not the one another already bites
      let t = null, bs = -1e9;
      for (const o of S.e) if (!o.dead && !o.air && o.z > -HOLD) { const s = o.z * 0.8 - Math.hypot(o.x - p.x, o.z - p.z) * 1.3 - (o.bit === S.t ? 9 : 0) + (o.ward ? 7 : 0) - (o.bomb ? 12 : 0); if (s > bs) { bs = s; t = o; } }
      if (q.main && T.horn && S.focus && !S.focus.bar && !S.focus.air && !S.focus.dead) t = S.focus;
      const hx = q.x + (p.i - (P.n - 1) / 2) * 2.6, hz = FRONT - 5;
      const tx = t ? t.x : hx, tz = t ? t.z : hz, ex = tx - p.x, ez = tz - p.z, d = Math.hypot(ex, ez), reach = t ? t.r + p.r + 0.4 : 0.4;
      if (t) t.bit = S.t;
      if (d > reach) { const v = (p.kind === 'bear' ? 6 : 10) * (t ? 1 : 0.6) * dt, m = Math.min(1, v / d); p.x += ex * m; p.z += ez * m; p.mv = 1; p.atk = Math.max(0, p.atk - dt * 4); } else p.mv = 0;
      p.ph += dt * (3 + 11 * p.mv) * (p.kind === 'bear' ? 0.55 : 1);
      if (t && d <= reach + 0.3) {
        p.atk = 1; src = q.lv > 2 ? 'druid' : null;
        const hit = P.dps * g * k * (p.rage > 0 ? 2 : 1) * (q.main && T.horn && t === S.focus ? 1.7 : 1) * dt;
        if (p.kind === 'bear') near(p.x, p.z - 1, 3.2, (o) => S.hurt(o, hit * (o.big ? 1.3 : 0.5), 1, 1)); else S.hurt(t, hit, 1, 1);
        src = null;
        if (Math.floor(p.ph / 3) !== Math.floor((p.ph - dt * 3) / 3)) t.hit = 1;
      }
      for (const w of S.pets) if (w !== p && !w.dead) { const a = p.x - w.x, b = p.z - w.z, l = Math.hypot(a, b) + 0.01; if (l < 2) { p.x += a / l * dt * 3; p.z += b / l * dt * 3; } }
      p.x = Math.max(-W + 1, Math.min(W - 1, p.x)); p.z = Math.min(FRONT - 1.5, p.z);
      if (p.hp <= 0 && q.main && T.roots) { near(p.x, p.z, 5.5, (o) => { S.hurt(o, 70 * tough(), 1); if (o.big) o.slow = 3; else o.daze = 2.8; }); S.fx.push({ k: 'roots', t: 0, life: 2.8, x: p.x, z: p.z }); }
      if (p.hp <= 0) { p.dead = 0.01; p.wait = (p.kind === 'bear' ? 9 : 6) / (S.relics.pack ? 2 : 1); S.fx.push({ k: 'puff', t: 0, life: 0.6, x: p.x, z: p.z }); }
    }
    if (S.pets.length > P.n) S.pets.length = P.n;
  }
  function mines(dt) {
    for (const m of S.mines) {
      m.t += dt;
      if (m.t < m.arm) continue;
      let on = null;
      near(m.x, m.z, 1.5, (o) => { if (!o.air && !o.dead) on = o; });
      if (!on) continue;
      m.gone = 1; src = 'tinker'; raw = m.raw;
      blast(m.x, m.z, m.r, m.dmg, 1); shove(m.x, m.z, m.r, 8);
      raw = 0; src = null;
      S.fx.push({ k: 'boom', t: 0, life: 0.5, x: m.x, z: m.z, r: m.r }); say('boom', { x: m.x, lv: 2 });
    }
    S.mines = S.mines.filter((m) => !m.gone);
    const q = S.hero('tinker'), M = q && MINES[S.form(q)][q.lv > 2 ? q.lv - 3 : q.lv - 1];
    if (!M || S.over || (q.mineIn -= dt) > 0) return;
    q.mineIn = M.every / (S.relics.mines ? 1.5 : 1);
    if (S.mines.filter((m) => !m.raw).length >= M.max * (S.relics.mines ? 1.5 : 1)) return;
    mine(q, (R() * 2 - 1) * (W - 2.5), -12 - R() * 20, M.dmg * Math.pow(tough(), 0.6), M.r);
  }

  // ---------- one step ----------
  const thiefAt = stage && !chief && R() < 0.5 ? 12 + R() * 22 : 0;
  let thiefs = thiefAt ? 1 : 0, lane = 0;
  function feed(dt) {
    if (S.over) return;
    const t = S.t, boss = S.boss && !S.boss.dead;
    if (chief && !S.boss && t >= 24) { S.boss = S.spawn(chief, 0, TOP - 2); Object.assign(S.boss, { windIn: 4, calls: 2, [chief]: 1, phase: 'come' }); say('boss', { k: chief }); }
    if (thiefs && t > thiefAt) { thiefs = 0; const s = R() < 0.5 ? -1 : 1, e = S.spawn('thief', s * (W + 2), -46); e.chest = 1; e.way = -s; e.left = 15; say('thief'); }
    while (S.pairs < pairsAt.length && t > pairsAt[S.pairs] - (stage ? 0 : 3)) pair();
    const on = t < until || boss, thin = chief ? (S.boss ? 0.5 : 0.8) : 1, many = K.many ? 1.3 : 1;
    for (const p of packs) if (on && t > p.at && (t < until - 3 || boss)) { p.at = t + p.every * (0.85 + R() * 0.3) / Math.sqrt(many) * (chief ? 1.6 : 1); pack(p.kind, p.n * (p.n > 3 ? 1 + stage * 0.16 : 1) + (p.n < 3 && stage > 2 ? 1 : 0), p.shape); }
    if (!on) return;
    let alive = 0;
    for (const o of S.e) if (!o.dead) alive++;
    if (alive > 230) return;
    // surges: the stream swells and dies down; a still field calls the next ones sooner
    const beat = F.beat ? (t % F.beat < F.beat * 0.62 ? 1.45 : 0.25) : 1 + 0.35 * Math.sin(t * 0.5), calm = alive < 14 ? 1.8 : 1;
    flowIn += dt * FLOW[stage] * F.flow * thin * many * beat * calm * (1 + t / 130);
    const c = Math.sin(t * 0.23 + S.pairs) * 5;
    for (; flowIn >= 1; flowIn--) {
      const q = R(), k = q < F.arm ? 'armor' : q < F.arm + F.run ? 'runner' : 'goblin';
      S.spawn(k, side(c + (R() + R() + R() - 1.5) * 13), TOP - R() * 6);
    }
  }
  const side = (x) => Math.max(-W + 1, Math.min(W - 1, x));
  function pack(kind, n, shape) {
    n = Math.round(n);
    const c = (R() - 0.5) * 18;
    if (shape === 'row') for (let i = 0; i < n; i++) S.spawn(kind, kind === 'troll' ? side((i - (n - 1) / 2) * 8 + c * 0.4) : side((i % 7 - 3) * 3.9 + (i > 6 ? 1.9 : 0)), TOP - Math.floor(i / 7) * 3);
    if (shape === 'crowd') for (let i = 0; i < n; i++) S.spawn(kind, side(c + (R() - 0.5) * 9), TOP - R() * 5);
    if (shape === 'lane') { lane = c * 0.7; for (let i = 0; i < n; i++) S.spawn(kind, side(lane + (i % 2 ? 1 : -1) * 1.1), TOP - i * 1.3); }
    if (shape === 'sides') { const s = R() < 0.5 ? -1 : 1; for (let i = 0; i < n; i++) S.spawn(kind, side(s * (W - 1 - (i % 3) * 1.6) * (i % 2 ? 1 : 0.75)), TOP + 8 - i * 0.9); }
    if (shape === 'ring') for (let j = 0; j < n; j++) { const x = side(c * 0.7 + (j ? (c > 0 ? -11 : 11) : 0)); S.spawn(kind, x, TOP - 3); for (let i = 0; i < 13 + stage * 2; i++) S.spawn(i % 5 ? 'goblin' : 'armor', side(x + Math.cos(i * 2.4) * Math.sqrt(i + 1) * 1.6), TOP - 2 + Math.sin(i * 2.4) * Math.sqrt(i + 1) * 1.4); }
    say('flock', { k: kind });
  }
  // ---------- the chiefs ----------
  const aimHero = () => { const up = S.squads.filter((q) => !(q.stun > 0)), L = up.length ? up : S.squads; return L[Math.floor(R() * L.length)]; };
  const hurtSquad = (d) => { if (S.shield > 0) return; S.life -= d; S.hurtAt = S.t; };
  // the chief lifts a rock over his head; a blow in time breaks it off and dazes him, else it lands on a hero
  function calm(e) { e.wind = null; e.daze = 2.6; e.windIn = K.rage ? 7 : 10; S.fx.push({ k: 'over', t: 0, life: 0.6, x: e.x, z: e.z }); say('broke'); }
  const CHIEF = {
    boss(b, dt) {
      if (b.calls && b.hp < b.max * (b.calls > 1 ? 0.67 : 0.34)) { b.calls--; pack('shaman', 2, 'ring'); pack(b.calls ? 'bat' : 'bomber', 8, 'crowd'); say('call'); }
      if (b.daze > 0 || b.z < -50) return;
      if (b.wind) {
        b.wind.t += dt;
        if (b.wind.t < b.wind.life) return;
        const q = b.wind.q; b.wind = null; b.windIn = K.rage ? 6 : 9;
        q.stun = 4.5; hurtSquad(0.08);
        S.fx.push({ k: 'dust', t: 0, life: 1.1, x: q.x, z: q.z, r: 5 }); say('crash', { x: q.x });
      } else if ((b.windIn -= dt) <= 0) { b.wind = { t: 0, life: 3.2, q: aimHero() }; say('wind', { k: 'boss' }); }
    },
    // the high shaman hides behind three totems: while one stands he cannot be hurt, and they burn the heroes; with all
    // three down he is helpless for a while, then comes nearer and raises them again
    witch(b, dt) {
      b.hold ??= -34;
      if (b.phase === 'come') { if (b.z < b.hold - 0.5) return; b.phase = 'raise'; b.windIn = 1.2; b.cast = 1; say('wind', { k: 'witch' }); }
      if (b.phase === 'raise' && (b.windIn -= dt) <= 0) {
        b.phase = 'kept'; b.kept = 1; b.cast = 0; b.windIn = 3;
        for (const x of [-9.5, 0, 9.5]) { const e = S.spawn('totem', x, Math.min(-13, b.z + (x ? 5 + R() * 4 : 10))); e.beat = 3 + R() * 3; S.fx.push({ k: 'dust', t: 0, life: 1, x, z: e.z, r: 4 }); }
        say('crash', { x: 0 });
      }
      if (b.phase === 'kept') {
        const L = S.e.filter((o) => o.totem && !o.dead);
        for (const o of L) if ((o.beat -= dt) <= 0) { o.beat = K.rage ? 4 : 5.5; const q = aimHero(); hurtSquad(0.016); S.fx.push({ k: 'curse', t: 0, life: 0.5, x: o.x, z: o.z, x1: q.x, z1: q.z }); say('ice', { x: q.x, lv: 1 }); }
        if ((b.windIn -= dt) <= 0) { b.windIn = 10; pack(['bat', 'bomber', 'armor'][Math.floor(R() * 3)], 6 + stage, 'crowd'); }
        if (!L.length) { b.kept = 0; b.phase = 'bare'; b.windIn = b.daze = K.rage ? 5.5 : 7; say('broke', { k: 'witch' }); }
      } else if (b.phase === 'bare' && (b.windIn -= dt) <= 0) { b.hold = Math.min(-16, b.hold + 7); b.phase = 'come'; }
    },
    // the iron beast: paws the ground before a hero, runs him down, and is worn out after it — that is when to strike.
    // A wall of ice or a bear in his way stops him short
    ram(b, dt) {
      b.tired = Math.max(0, (b.tired || 0) - dt); b.windIn -= dt;
      const far = -36;
      if (b.phase === 'come' || b.phase === 'back') { b.go = [(0 - b.x) * 0.06, b.z > far ? -1 : 1]; b.sp = b.phase === 'back' ? 13 : 12; if (Math.abs(b.z - far) < 1) { b.phase = 'wind'; const q = aimHero(); b.wind = { t: 0, life: K.rage ? 1.9 : 2.6, q }; b.go = [0, 0]; say('wind', { k: 'ram' }); } } else if (b.phase === 'wind') {
        b.wind.t += dt; b.go = [0, 0];
        if (b.wind.t >= b.wind.life) { const q = b.wind.q, d = Math.hypot(q.x - b.x, q.z - b.z) || 1; b.phase = 'charge'; b.q = q; b.wind = null; b.sp = 36; b.go = [(q.x - b.x) / d, (q.z - b.z) / d]; b.stop = 0; say('crash', { x: b.x }); }
      } else if (b.phase === 'charge') {
        near(b.x, b.z + 1, 3.4, (o) => { if (o !== b && !o.totem) S.hurt(o, 1e5, 1); });
        const hit = b.z > -8.2;
        if (!hit && !b.stop) return;
        b.phase = 'tired'; b.go = [0, 0]; b.vx = b.vz = 0; b.windIn = b.tired = (K.rage ? 4.6 : 6) + (b.stop ? 1.5 : 0);
        if (hit) { b.q.stun = 3.5; hurtSquad(0.1); }
        S.fx.push({ k: 'dust', t: 0, life: 1.2, x: b.x, z: b.z, r: 8 }); say('crash', { x: b.x }); say('broke', { k: 'ram' });
      } else if (b.phase === 'tired') { b.go = [0, 0]; if (b.tired <= 0) { b.phase = 'back'; pack(['runner', 'armor', 'bomber'][Math.floor(R() * 3)], 7, 'crowd'); } }
    },
  };
  function end(how) {
    S.over = how; S.overAt = S.t; S.focus = null; S.asks.length = 0;
    if (how === 'won') for (const o of S.e) if (!o.dead) { o.dead = 1e-6; S.kills++; }
    for (const b of S.barrels) if (!b.done) { b.done = 1; b.gone = 1e-3; }
    say(how);
  }
  // the whole battle as a share, for the bar on the screen
  S.progress = () => Math.min(1, chief ? S.t / 24 : S.t / until);
  S.step = (dt = DT) => {
    if (!S.choice && S.asks.length && !S.over) { S.choice = S.asks.shift(); say('choice'); }
    if (S.choice) return;
    S.t += dt; S.mul = power(); reactLeft = 4;
    grid = new Map();
    for (const o of S.e) if (!o.dead) { const k = key(o.x, o.z), c = grid.get(k); if (c) c.push(o); else grid.set(k, [o]); }
    popAll();
    if ((wardIn -= dt) <= 0) { wardIn = 0.2; for (const o of S.e) if (o.ward && !o.dead && !(o.frozen > 0)) near(o.x, o.z, o.ward, (p) => { if (p !== o && !p.boss && !p.totem) p.warded = 0.35; }); }
    if (T.rod && S.focus && !S.focus.bar && (rodIn -= dt) <= 0) { const o = S.focus; rodIn = 1.1; src = 'storm'; blast(o.x, o.z, 3, 120 * might(), 1); src = null; S.fx.push({ k: 'strike', t: 0, life: 0.5, x: o.x, z: o.z, x0: o.x + 2, y0: 14, z0: o.z - 8 }); say('thunder', { x: o.x, soft: 1 }); }
    let bite = 0;
    const t2 = !chief && S.t > until;   // the last ones hurry (and the first ones run in)
    for (const o of S.e) {
      o.ox = o.x; o.oz = o.z;
      o.hit = Math.max(0, o.hit - dt * 6); o.aim *= 0.96;
      if (o.dead) { o.dead += dt; continue; }
      if (o.warded > 0) o.warded -= dt;
      if (o.burn > 0) { o.burn -= dt; S.hurt(o, (S.relics.embers ? 14 : 5) * dt * tough(), 1, 1); if (o.dead) continue; }
      if (o.frozen > 0) { o.frozen -= dt; o.vx = o.vz = 0; o.mv = 0; o.atk = 0; continue; }
      if (o.totem) { o.vx = o.vz = 0; o.mv = 0; continue; }
      if (o.daze > 0) { o.daze -= dt; o.vx *= 0.9; o.vz *= 0.9; o.x += o.vx * dt; o.z += o.vz * dt; o.x = Math.max(-W, Math.min(W, o.x)); o.z = Math.min(FRONT - o.r, o.z); o.mv = 0; o.atk = 0; continue; }
      if (T.feet && o.z > -15 && !o.boss) o.slow = Math.max(o.slow || 0, 0.2);
      if (o.slow > 0) o.slow -= dt;
      let dx = Math.sin(S.t * 0.35 + o.wob + o.z * 0.09) * 0.5, dz = 1, px = 0, pz = 0, block = 0, held = 0;
      if (o.boss) dx = -o.x * 0.1;
      if (o.thief) { o.left -= dt; dx = o.way * 1.2; dz = o.left > 9 ? 0.55 : o.left > 5 ? 0 : -0.8; if (Math.abs(o.x) > W - 2 && o.x * o.way > 0) o.way = -o.way; }
      if (o.air) dx = Math.sin(S.t * 2.1 + o.wob) * 1.5;
      near(o.x, o.z, o.r + 1.8, (p) => {
        if (p === o || !p.air !== !o.air) return;
        const ex = o.x - p.x, ez = o.z - p.z, d = Math.hypot(ex, ez) + 1e-3, m = (o.r + p.r) * 1.02;
        if (d < m) { const w = (m - d) / m * (p.big && !o.big ? 2.4 : o.big && !p.big ? (o.boss ? 0.02 : 0.12) : 1) * (p.frozen > 0 ? 1.5 : 1); px += ex / d * w; pz += ez / d * w; }
        else if (ez < 0 && Math.abs(ex) < m * 0.8 && p.mv < 0.4 && d < m + 0.5 && !o.boss && !o.air) { block = 1; dx += Math.sign(ex || 0.1) * 0.5; }
      });
      if (!o.boss && !o.air && !o.thief) for (const b of S.barrels) if (!b.done) { const ex = o.x - b.x, ez = o.z - b.z, d = Math.hypot(ex, ez), m = o.r + 1.7; if (d < m) { px += ex / d * (m - d) * 1.5; pz += ez / d * (m - d) * 0.8; } }
      // an animal or a wall of ice in the way: they stop and bite it
      if (!o.air) {
        for (const p of S.pets) if (!p.dead && Math.hypot(p.x - o.x, p.z - o.z) < p.r + o.r + 0.5) { held = 1; p.hp -= o.dps * 6 * dt * (p.rage > 0 ? 0.3 : 1); p.hit = Math.max(p.hit, 0.5); if (o.bomb) { o.late = 0; o.hp = 0; S.hurt(o, 1); p.hp -= 90 * tough(); } }
        for (const w of S.walls) if (Math.abs(o.x - w.x) < w.w + o.r && o.z < w.z && o.z > w.z - o.r - 1.4) { held = 1; if (o.big) w.life -= dt * (o.boss ? 1.2 : 0.5); if (o.phase === 'charge') w.life = 0; if (o.bomb) S.hurt(o, 1e9); }
      }
      if (o.dead) continue;
      const lim = FRONT - o.r * (o.big ? 1.1 : 0.9), at = o.z > lim - 0.25;
      if (at && o.bomb) { o.late = 1; S.hurt(o, 1e9, 1); if (!S.over) { const q = S.squads.reduce((a, b) => (Math.abs(a.x - o.x) < Math.abs(b.x - o.x) ? a : b)); q.stun = Math.max(q.stun, 2.5); bite += 50 / dt; S.fx.push({ k: 'boom', t: 0, life: 0.5, x: o.x, z: o.z, r: 3.5 }); say('boom', { x: o.x, lv: 4 }); } continue; }
      if (held && o.phase === 'charge') o.stop = 1;
      if (at || held) dz = 0;
      if (at && !S.over) bite += o.dps;
      o.atk = at || held ? 1 : Math.max(0, o.atk - dt * 3);
      if (Math.abs(o.x) > W - 1.2) dx -= Math.sign(o.x) * 1.4;
      if (o.ward && o.z > -27) { dz = 0; dx *= 1.5; }   // a shaman stays behind the others
      if (o.wind || (o.hold !== undefined && o.z > o.hold)) dz = 0;
      if (o.boss && o.z < -48) dz *= 4;   // he comes out fast, then walks
      if (o.go) [dx, dz] = [o.go[0] / 0.6, o.go[1]];
      const v = (o.go ? o.sp : o.v) * (t2 && !o.big && !o.thief ? 1.5 : S.t < 9 && o.z < -32 ? 2.8 : 1) * (block && !o.thief ? 0.35 : 1) * (held && !o.big ? 0.1 : 1) * (o.slow > 0 ? 0.4 : 1), k = Math.min(1, dt * 5);
      o.vx += (dx * v * 0.6 - o.vx) * k; o.vz += (dz * v - o.vz) * k;
      const x = o.x, z = o.z;
      o.x += o.vx * dt + px * 0.55; o.z += o.vz * dt + pz * 0.5;
      o.z = Math.min(o.z, lim); o.x = Math.max(-W - 0.3, Math.min(W + 0.3, o.x));
      const sp = Math.hypot(o.x - x, o.z - z) / dt / o.v;
      o.mv += (Math.min(1.3, sp) - o.mv) * 0.15;
      o.ph += dt * (2.2 + 5.5 * o.mv) * (o.boss ? 0.4 : o.big ? 0.55 : 1);
    }
    if (T.shield && bite && S.shield <= 0 && S.t > S.shieldIn) { S.shield = 4; S.shieldIn = S.t + 20; say('nova', { x: 0 }); }
    if (S.shield > 0) { S.shield -= dt; bite = 0; }
    if (bite) { S.life -= bite * dt * LIFE_K * BITE[stage] * (S.relics.glass ? 1.25 : 1); if (S.t - S.hurtAt > 0.5) { S.hurtAt = S.t; say('hurt'); } }
    if (S.life <= 0 && !S.over) {
      if (T.phoenix && S.phoenix) { S.phoenix = 0; S.life = 0.4; src = 'fire'; for (const o of S.e) if (!o.dead && o.z > -34) { S.hurt(o, 420 * tough(), 1); o.burn = 3; if (!o.big) o.vz -= 16; } src = null; S.fx.push({ k: 'boom', t: 0, life: 0.9, x: 0, z: -8, r: 16 }); say('phoenix'); } else { S.life = 0; end('lost'); }
    }
    S.e = S.e.filter((o) => o.dead < 1.5 && !(o.thief && o.left < 0 && (o.z < -50 || o.left < -6)));
    if (S.focus && !S.focus.bar && !S.e.includes(S.focus)) S.focus = null;
    feed(dt);
    if (S.boss && !S.boss.dead && !S.over) CHIEF[chief](S.boss, dt);
    blows(dt); pets(dt); mines(dt); fly(dt);
    for (const b of S.barrels) {
      b.ox = b.x; b.oz = b.z; b.hit = Math.max(0, b.hit - dt * 7); b.z += b.vz * dt;
      if (b.gone) { b.gone += dt; b.z -= b.vz * dt; }
      else if (!b.done && b.z > FRONT - 1.5) { b.done = b.lost = 1; if (S.focus === b) S.focus = null; S.fx.push({ k: 'dust', t: 0, life: 1.1, x: b.x, z: b.z, r: 2.6 }); say('lostbar', { x: b.x }); }
    }
    S.barrels = S.barrels.filter((b) => (b.gone ? b.gone < 0.6 : !b.done && !b.lost));
    for (const c of S.cards) { c.t += dt; if (c.t >= c.life) take(c); }
    S.cards = S.cards.filter((c) => c.t < c.life);
    for (const l of S.loot) { l.t += dt; if (l.t >= l.life && !S.over) askRelic(); }
    S.loot = S.loot.filter((l) => l.t < l.life);
    for (const q of S.squads) {
      q.rapid = Math.max(0, (q.rapid || 0) - dt); q.pop = Math.max(0, q.pop - dt * 2); q.kick = Math.max(0, q.kick - dt * 2.6);
      if (q.stun > 0) { q.stun -= dt; continue; }
      if (S.over === 'lost' || (q.cd -= dt) > 0) continue;
      const t = (S.focus && S.focus.z > -58 ? S.focus : null) || aimOf(q);
      if (t) { volley(q, t); q.cd = S.arms(q).rate * (0.9 + R() * 0.2) / (q.rapid > 0 ? 2.2 : 1) / (q.main ? 1 + 0.35 * crowns : 1); if (S.relics.twin && ++q.volley % 3 === 0) q.cd = Math.min(q.cd, 0.1); } else q.cd = 0.3;
    }
    for (const s of S.shots) { const was = s.t; s.t += dt; if (s.t >= s.T && was < s.T) land(s); }
    S.shots = S.shots.filter((s) => s.t < s.T);
    const g = might();
    for (const f of S.fires) { f.t += dt; near(f.x, f.z, f.r, (o) => { if (o.air) return; o.burn = Math.max(o.burn, 1); if (f.lava) { src = 'fire'; S.hurt(o, 105 * f.lava * g * dt, 1, 1); src = null; if (!o.big) o.slow = Math.max(o.slow || 0, 0.2); } }); }
    S.fires = S.fires.filter((f) => f.t < f.life);
    for (const f of S.ices) f.t += dt;
    S.ices = S.ices.filter((f) => f.t < f.life);
    for (const f of S.fx) f.t += dt;
    S.fx = S.fx.filter((f) => f.t < f.life);
    if (!S.over && (chief ? S.boss?.dead : S.t > until && !S.e.some((o) => !o.dead && !o.thief) && !S.cards.length && !S.loot.length && !S.choice && !S.asks.length)) end('won');
  };
  S.setup = 1;
  for (const q of squad) S.call(q.cell, q.k, q.lv, q.way);
  S.setup = 0; S.energy = Math.min(S.cap, Math.max(1, energy));
  return S;
}

// Players for the checks and the demo behind the title. Each looks at the battle once in a while and taps.
const any = (S) => S.pick(Math.floor(S.R() * S.choice.opts.length));
// good, with a liking: want(S, barrel) — how much he wants it; goals — he waits until a blow hits what it is made for
const player = (want, goals = 1) => (S) => {
  if (S.choice) { any(S); return; }
  const close = S.e.filter((o) => !o.dead && o.z > -16).length, b = S.barrels.filter((o) => !o.done && o.z > -50), boss = S.boss && !S.boss.dead ? S.boss : null;
  if (!S.focus && b.length) S.aim(b.sort((x, y) => want(S, y) - want(S, x))[0]);
  if (!S.focus) { const o = S.e.find((e) => e.totem && !e.dead) || S.e.find((e) => (e.thief || e.ward) && !e.dead && e.z > -48) || (boss && !boss.kept && boss.z > -44 ? boss : null); if (o && (close < 25 || o.thief)) S.aim(o); }
  const L = S.squads.filter((q) => S.ready(q) && !(q.auto > 0));
  if (!L.length) return;
  if (boss?.kind === 'boss' && boss.wind) { if (boss.wind.t > 0.6) S.strike(L.sort((x, y) => S.blowOf(x).cost - S.blowOf(y).cost)[0]); return; }
  if (boss?.tired > 1 || (boss?.witch && boss.daze > 1)) { S.strike(L[0], boss.x, boss.z); return; }
  if (goals) for (const q of L) { const p = S.spot(q), tries = [p, { x: 0, z: -14 }, { x: p.x, z: p.z + 12 }, { x: p.x, z: -40 }]; for (const a of tries) if (S.goal(q, a.x, a.z).ok) { S.strike(q, a.x, a.z, 2); return; } }
  if (close > 16 || S.energy >= S.cap - 0.05) S.strike(L[Math.floor(S.R() * L.length)]);
};
const grows = (S, o) => (HEROES.includes(o.k) ? 1 : 0), rank = (S, o) => S.hero(o.k)?.lv || 0;
const worth = (S, o) => (o.k === 'heal' ? (S.life < 0.55 ? 9 : 0) : o.k === 'haste' ? 2 : grows(S, o) ? 4 + rank(S, o) : 1);
export const BOTS = {
  none: (S) => { if (S.choice) any(S); },
  random: (S) => {
    if (S.choice) { any(S); return; }
    const b = S.barrels.filter((o) => !o.done && o.z > -50);
    if (!S.focus && b.length) S.aim(b[Math.floor(S.R() * b.length)]);
    const L = S.squads.filter((q) => S.ready(q));
    if (L.length && S.R() < 0.2) S.strike(L[Math.floor(S.R() * L.length)]);
  },
  good: player(worth), plain: player(worth, 0),
  wide: player((S, o) => (grows(S, o) ? 9 - rank(S, o) : 1)),
  alone: player((S, o) => (grows(S, o) ? 0 : 5 + worth(S, o))),
};
