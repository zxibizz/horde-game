// The rules of a battle (public/sim.js) and of a run (public/run.js), without a screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeSim, BOTS, HEROES, DT, formOf } from '../public/sim.js';
import { ARMS, BLOWS, GOALS, WAYS, RELIC_LIST, TRICKS, TRICK_LIST, SKULLS, FIGHTS, FIGHT_LIST, GUESTS, CHIEFS } from '../public/forms.js';
import { newRun, battleOf, settle, choose, STAGES, newMeta, reap, levelOf, tricksOf, slotsOf, LEVELS, sound } from '../public/run.js';

const run = (S, secs, bot) => { const end = S.t + secs; while (S.t < end && !S.over) { if (S.choice) (bot || BOTS.none)(S); else if (bot && Math.round(S.t * 30) % 12 === 0) bot(S); S.step(DT); } return S; };
const until = (S, f, max = 60) => { const end = S.t + max; while (!f(S) && S.t < end && !S.over) { if (S.choice) BOTS.none(S); S.step(DT); } return f(S); };
const alone = (k, way = 'a', lv = 3) => [{ k, lv, way, cell: 0 }];

test('the same seed and taps give the same battle', () => {
  const a = run(makeSim({ seed: 5 }), 60, BOTS.random), b = run(makeSim({ seed: 5 }), 60, BOTS.random);
  assert.equal(a.kills, b.kills); assert.equal(a.life, b.life); assert.deepEqual(a.taken, b.taken);
});

test('a barrel nobody shoots at rolls past and gives nothing', () => {
  const S = makeSim({ seed: 3 });
  until(S, (s) => s.barrels.length === 2);
  run(S, 16);
  assert.equal(S.taken.length, 0); assert.equal(S.squads.length, 1);
});

test('a tap on the target again lets everyone go back to the horde', () => {
  const S = makeSim({ seed: 3 });
  until(S, (s) => s.barrels.length === 2);
  S.aim(S.barrels[0]); S.aim(S.barrels[0]);
  assert.equal(S.focus, null);
});

test('looking where a hero would strike does not change the battle', () => {
  const go = (look) => { const S = makeSim({ seed: 8 }); for (let i = 0; i < 900; i++) { if (look && i % 10 === 0) { const p = S.spot(S.squads[0]); S.goal(S.squads[0], p.x, p.z); } if (S.choice) S.pick(0); S.step(DT); } return [S.kills, S.life, S.e.length]; };
  assert.deepEqual(go(true), go(false));
});

test('every way has arms and a blow; a blow costs energy, works where it is aimed, and cannot be had on credit', () => {
  for (const k of HEROES) for (const w of WAYS) {
    const f = formOf(k, 3, w), S = makeSim({ seed: 9, squad: [{ k, lv: 2, way: null, cell: 0 }] }), q = S.squads[0];
    assert.equal(ARMS[f].length, 2); assert.equal(ARMS[k].length, 2); assert.ok(BLOWS[f].cost >= 1);
    run(S, 12);
    assert.equal(S.strike(q, 0, -30), false, 'no blow before the way is picked');
    S.call(q.cell, k, 3, w); q.auto = 0; run(S, 1);
    S.energy = BLOWS[f].cost; const there = Array.from({ length: 14 }, (_, i) => S.spawn('goblin', 5 + (i % 5) * 0.8 - 2, -30 - i * 0.3));
    assert.equal(S.strike(q, 5, -31), true, f); S.energy = Math.min(S.energy, 0.9); assert.equal(S.strike(q, 5, -31), false, f + ': no energy');
    assert.ok(S.energy <= 1.05);   // (one diamond may come back)
    run(S, 4);
    assert.ok(there.filter((e) => e.dead).length >= 7, `${f}: ${there.filter((e) => e.dead).length} of 14`);
  }
});

test('a battle with every relic, trick and skull at once still runs', () => {
  for (const lead of HEROES) {
    const S = makeSim({ seed: 21, stage: 2, squad: alone(lead), tricks: TRICKS[lead], skulls: SKULLS, relics: Object.fromEntries(RELIC_LIST.map((k) => [k, 1])) });
    run(S, 100, BOTS.good);
    for (const e of S.e) assert.ok(Number.isFinite(e.x + e.z + e.hp), lead);
    assert.ok(Number.isFinite(S.life + S.energy));
  }
});

test('the elements work on each other', () => {
  const S = makeSim({ seed: 3, squad: alone('fire') }); run(S, 4);
  const put = () => S.spawn('troll', 0, -30), hit = (lead, e) => { S.squads.length = 0; S.call(0, lead, 3, 'a'); S.squads[0].cd = 1e9; S.squads[0].auto = 0; S.energy = 3; const n = S.reacts; S.strike(S.squads[0], e.x, e.z); run(S, 3); return S.reacts > n; };
  const a = put(); S.step(DT); a.frozen = 9; assert.ok(hit('fire', a), 'steam');
  const b = put(); S.step(DT); b.burn = 9; b.frozen = 0; assert.ok(hit('storm', b), 'overload');
});

test('a shaman wards those around him from shots, not from blows; a tap sends everyone at him', () => {
  const S = makeSim({ seed: 3 }); run(S, 1);
  const sh = S.spawn('shaman', 0, -40), g = S.spawn('troll', 3, -40); run(S, 0.6);
  assert.ok(g.warded > 0);
  const hp = g.hp; S.hurt(g, 100, 1); assert.ok(Math.abs(hp - g.hp - 25) < 1);
  assert.ok(S.aim(sh)); assert.equal(S.focus, sh);
});

test('what flies is not caught by mines, animals or walls', () => {
  const S = makeSim({ seed: 3, squad: alone('tinker', 'b') }); run(S, 1);
  S.squads[0].cd = 1e9; S.squads[0].mineIn = 1e9; S.mines.length = 0; S.energy = 3;
  const b = S.spawn('bat', 0, -40); S.strike(S.squads[0], 0, -30); run(S, 6);
  assert.ok(b.z > -24 && !b.dead, 'flew over the mines');
});

test("the chief's rock is broken off by a blow, else it stuns a hero", () => {
  for (const stop of [true, false]) {
    const S = makeSim({ seed: 2, stage: 4, chief: 'boss', squad: alone('fire', 'b') }), q = S.squads[0]; run(S, 1);
    S.boss = S.spawn('boss', 0, -36); S.boss.windIn = 0; S.life = 1; S.boss.hp = S.boss.max = 1e7; S.step(DT); S.step(DT);
    assert.ok(S.boss.wind); S.energy = 3; if (stop) S.strike(q); run(S, 3.3);
    if (stop) assert.ok(S.boss.daze > 0 || S.boss.wind === null && !(q.stun > 0)); else assert.ok(q.stun > 0);
  }
});

test('fire and ice put each other out', () => {
  const S = run(makeSim({ seed: 4, squad: [...alone('fire'), { k: 'frost', lv: 2, way: null, cell: 1 }] }), 50, BOTS.random);
  for (const f of S.fires) for (const i of S.ices) if (Math.hypot(f.x - i.x, f.z - i.z) < (f.r + i.r) * 0.5) assert.ok(f.life - f.t <= 0.3 || i.life - i.t <= 0.3);
});

test('two cards of one new hero in the air at once: he comes once, with both ranks', () => {
  const S = makeSim({ seed: 3 }), n = S.squads.length;
  const card = (to) => ({ k: 'frost', up: 1, x: 0, z: -20, t: 1.29, life: 1.3, to, lv: 0 });
  S.cards.push(card(1), card(2)); S.step(DT); S.step(DT);
  assert.equal(S.squads.length, n + 1); assert.equal(S.hero('frost').lv, 2);
});

test('a squad comes in as it was: ranks, ways, places, relics, life', () => {
  const S = makeSim({ stage: 2, squad: [...alone('storm', 'b', 4), { k: 'frost', lv: 2, way: null, cell: 2 }], relics: { echo: 1 }, life: 0.4, energy: 2.5 });
  assert.equal(S.squads.map((q) => S.form(q) + q.lv + q.cell).join(), 'storm-b40,frost22');
  assert.ok(S.relics.echo); assert.equal(S.life, 0.4); assert.equal(S.energy, 2.5); assert.equal(S.asks.length, 0);
  run(S, 2); assert.equal(S.rains.length + S.clouds.length, 0, 'a legend who is already one does not strike by itself');
});

test('barrels come in pairs of two unlike things; one is broken, its twin is gone, what it held works', () => {
  let met = 0;
  for (let seed = 1; seed < 9; seed++) {
    const S = makeSim({ seed, squad: alone('archer', 'b') });
    assert.ok(until(S, (s) => s.barrels.length === 2));
    const [l, r] = S.barrels, hero = [l, r].find((b) => HEROES.includes(b.k));
    assert.notEqual(l.k, r.k); assert.ok(l.x < 0 && r.x > 0); assert.ok([l, r].filter((b) => HEROES.includes(b.k)).length < 2, 'for good or for now');
    if (!hero) continue;
    met++;
    assert.ok(S.aim(hero)); assert.ok(until(S, () => hero.done, 20), 'the hero breaks the barrel in time');
    assert.ok(hero.mate.gone); assert.equal(S.focus, null);
    assert.ok(until(S, () => S.hero(hero.k), 5), 'the companion comes');
  }
  assert.ok(met > 2);
});

test('powder clears the crowd around its barrel, frost stops it', () => {
  for (const k of ['powder', 'ice']) {
    const S = makeSim({ seed: 3 }); run(S, 1);
    const L = Array.from({ length: 10 }, (_, i) => S.spawn('goblin', -4 + i, -28)), b = S.barrel(k, 3, 0, -30); run(S, 0.1);
    S.aim(b); until(S, () => b.done, 9); run(S, 0.2);
    assert.ok(L.filter((e) => (k === 'ice' ? e.frozen > 0 || e.dead : e.dead)).length >= 9, k);
  }
});

test('only the main hero becomes a legend, companions stop at rank 3, places at four', () => {
  const S = makeSim({ squad: alone('fire') });
  for (const [c, k] of [[1, 'frost'], [2, 'storm'], [3, 'druid']]) S.call(c, k, 3, 'a');
  for (const q of [...S.squads]) S.call(q.cell, q.k, 2);
  assert.deepEqual(S.squads.map((q) => q.lv), [4, 3, 3, 3]);
});

test('rank 3 asks which way to go, once; the battle stands still until it is picked; ranks are not lost', () => {
  const S = makeSim({ squad: [...alone('fire'), { k: 'frost', lv: 2, way: null, cell: 1 }] }), q = S.squads[1];
  S.call(1, 'frost', 1); S.call(1, 'frost', 1); S.step(DT);
  assert.equal(S.choice.type, 'way'); assert.equal(S.asks.length, 0);
  const t = S.t; S.step(DT); assert.equal(S.t, t); assert.equal(q.lv, 2);
  assert.equal(S.pick(5), false); assert.ok(S.pick(1)); assert.equal(S.form(q), 'frost-b'); assert.equal(q.lv, 3);
});

test('a thief runs by: caught, he leaves a relic to pick; not caught, he is gone', () => {
  for (const hit of [true, false]) {
    const S = makeSim({ seed: 3, squad: alone('archer', 'b') }); run(S, 1); S.squads[0].cd = 1e9;
    const e = S.spawn('thief', -17, -46); Object.assign(e, { chest: 1, way: 1, left: 15 });
    if (hit) { run(S, 3); S.hurt(e, 1e9, 1); assert.ok(until(S, () => S.choice, 2)); assert.equal(S.choice.type, 'relic'); S.pick(0); assert.equal(Object.keys(S.relics).length, 1); } else { for (let i = 0; i < 30 * 25; i++) { S.life = 1; S.step(DT); } assert.ok(!S.e.includes(e)); assert.equal(S.choice, null); }
  }
});

test('a blow that hits what its way is made for gives a diamond back and is stronger; the same enemies pay once', () => {
  for (const f of Object.keys(GOALS)) {
    const [k, way] = f.split('-'), G = GOALS[f], S = makeSim({ seed: 9, squad: alone(k, way) }), q = S.squads[0]; run(S, 0.5); S.e.length = 0;
    const kind = { big: 'troll', iron: 'armor', special: 'runner' }[G.of] || 'goblin', z = G.of === 'near' ? -12 : G.of === 'far' ? -42 : -30, at = G.of === 'ahead' ? z + 13 : z;
    assert.equal(S.goal(q, 0, at).ok, false, f + ': nobody there');
    for (let i = 0; i < G.n + 2; i++) { const e = S.spawn(kind, f === 'archer-b' ? 0 : ((i % 7) - 3) * 0.9, z - (f === 'archer-b' ? i * 0.5 : Math.floor(i / 7) * 0.7)); if (G.of === 'burning') e.burn = 5; }
    const g = S.goal(q, 0, at); assert.ok(g.ok, `${f}: ${g.n} of ${g.need}`);
    S.energy = 2; assert.ok(S.strike(q, 0, at)); assert.equal(S.goals, 1); assert.ok(Math.abs(S.energy - 3 + BLOWS[f].cost) < 0.1);
    assert.equal(S.goal(q, 0, at).ok, false, f + ': paid already');
  }
});

test('the high shaman cannot be hurt while a totem stands, and is helpless without them', () => {
  const S = makeSim({ seed: 4, stage: 4, chief: 'witch', squad: alone('archer', 'b', 4) });
  assert.ok(until(S, (s) => { s.life = 1; return s.boss?.kept; }, 50));
  const b = S.boss, L = S.e.filter((o) => o.totem), hp = b.hp; assert.equal(L.length, 3);
  S.hurt(b, 1000, 1); assert.ok(hp - b.hp < 100);
  for (const o of L) S.hurt(o, 1e9, 1);
  S.step(DT); assert.ok(b.daze > 4); const was = b.hp; S.hurt(b, 1000, 1); assert.ok(was - b.hp > 1000);
});

test('the iron rhino runs a hero down and is soft only after it; a wall of ice stops him short', () => {
  for (const wall of [false, true]) {
    const S = makeSim({ seed: 4, stage: 4, chief: 'ram', squad: alone('frost', 'b') });
    assert.ok(until(S, (s) => { s.life = 1; return s.boss?.phase === 'wind'; }, 50));
    const b = S.boss, hp = b.hp; S.hurt(b, 1000, 1); assert.ok(hp - b.hp <= 401);
    if (wall) S.walls.push({ x: 0, z: -18, w: 15, t: 0, life: 9 });
    S.life = 1; assert.ok(until(S, () => b.tired > 0, 8));
    assert.equal(S.squads[0].stun > 0, !wall); assert.ok(wall ? b.z < -15 : b.z > -10);
    const was = b.hp; S.hurt(b, 1000, 1); assert.ok(was - b.hp > 2000);
  }
});

test('nothing done — the horde breaks through; the field cleared or the chief killed — a win, and nothing more happens', () => {
  assert.equal(run(makeSim({ seed: 2, stage: 2, squad: alone('archer') }), 200).over, 'lost');
  const A = makeSim({ seed: 2 }); for (let i = 0; i < 30 * 80 && !A.over; i++) { A.life = 1; for (const e of A.e) if (e.z > -40) A.hurt(e, 1e9, 1); if (A.choice) A.pick(0); A.step(DT); }
  assert.equal(A.over, 'won');
  const S = makeSim({ seed: 2, stage: 4, chief: 'boss' }); S.life = 1; assert.ok(until(S, (s) => { s.life = 1; return s.boss; }, 30));
  S.hurt(S.boss, 1e9, 1); S.step(DT); assert.equal(S.over, 'won');
  const life = S.life; run(S, 1); for (let i = 0; i < 60; i++) S.step(DT); assert.equal(S.life, life); assert.ok(!S.e.some((e) => !e.dead));
});

test('every kind of battle sends its own horde', () => {
  const kinds = (fight) => { const S = makeSim({ seed: 5, stage: 2, fight }), n = {}, seen = new Set(); for (let i = 0; i < 30 * 40; i++) { if (S.choice) S.pick(0); S.life = 1; S.step(DT); for (const e of S.e) if (!seen.has(e.id)) { seen.add(e.id); n[e.kind] = (n[e.kind] || 0) + 1; } } return n; };
  const N = Object.fromEntries(FIGHT_LIST.map((f) => [f, kinds(f)]));
  for (const [f, k] of [['bats', 'bat'], ['armored', 'armor'], ['bombers', 'bomber'], ['shamans', 'shaman'], ['riders', 'runner'], ['trolls', 'troll'], ['goblins', 'goblin']]) for (const g of FIGHT_LIST) if (g !== f) assert.ok((N[f][k] || 0) > (k === 'goblin' ? 1.05 : 1.2) * (N[g][k] || 0), `${k}: ${f} ${N[f][k]}, ${g} ${N[g][k]}`);
  for (const g in GUESTS) assert.ok(FIGHTS[g]);
});

test('tricks do what they say', () => {
  assert.equal(TRICK_LIST.length, 18); assert.equal(new Set(TRICK_LIST).size, 18);
  const M = makeSim({ seed: 3, squad: alone('archer'), tricks: ['mark'] }); run(M, 1); const e = M.spawn('troll', 0, -40); M.aim(e); const hp = e.hp; M.hurt(e, 100, 1); assert.ok(Math.abs(hp - e.hp - 200) < 1);
  const P = makeSim({ seed: 3, stage: 3, squad: alone('fire'), tricks: ['phoenix'], life: 0.01 }); P.spawn('troll', 0, -7); assert.ok(until(P, (s) => !s.phoenix, 60)); assert.equal(P.over, null); assert.ok(P.life > 0.3);
  const K = makeSim({ seed: 3, squad: alone('fire', 'b'), tricks: ['keg'] }); run(K, 1); const b = K.barrel('haste', 1e6, 0, -30); K.energy = 3; K.strike(K.squads[0], 0, -30); assert.ok(b.done);
  const D = makeSim({ seed: 3, squad: alone('archer', 'b'), tricks: ['draw'] }); run(D, 1); D.energy = 3; D.strike(D.squads[0], 0, -30, 0); D.strike(D.squads[0], 0, -30, 9); assert.ok(D.bolts.at(-1).dmg > 1.7 * D.bolts.at(-2).dmg);
  const H = makeSim({ seed: 3, squad: alone('frost'), tricks: ['shield'] }); run(H, 1); H.spawn('troll', 0, -7); H.step(DT); run(H, 1); assert.ok(H.shield > 0); assert.equal(H.life, 1);
});

// ---------- the run ----------
const win = (r) => { const S = battleOf(r); S.over = 'won'; S.overAt = 60; settle(r, S); };
test('a run: a companion, three pairs of doors, a camp, the chief; every offer can be taken', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const r = newRun({ seed, hero: HEROES[seed % 6], way: 'ab'[seed % 2], skulls: seed % 5 ? [] : SKULLS }), types = [], kinds = [];
    while (!r.over) {
      for (let i = 0; r.offer; i++) { assert.ok(r.offer.opts.length && i < 9); types.push(r.offer.type); if (r.offer.type === 'doors') { const [a, b] = r.offer.opts; assert.notEqual(a.kind, b.kind); assert.notEqual(a.prize.k, b.prize.k); } assert.equal(choose(r, 7), false); assert.ok(choose(r, seed % r.offer.opts.length)); }
      kinds.push(r.fight.kind); const copy = JSON.parse(JSON.stringify(r)); assert.deepEqual(copy, r, 'it can be saved'); win(r);
    }
    assert.equal(r.over, 'won'); assert.equal(r.stage, STAGES);
    assert.equal(types.filter((t) => t === 'doors').length, 3); assert.equal(types.filter((t) => t === 'camp').length, 1); assert.equal(types[0], 'mate');
    assert.equal(new Set(kinds.slice(0, 4)).size, 4, 'no battle twice');
    assert.ok(r.squad.length <= (seed % 5 ? 4 : 3)); assert.ok(r.squad.every((q, i) => q.lv <= (i ? 3 : 4) && (q.lv < 3 || q.way))); assert.equal(new Set(r.squad.map((q) => q.cell)).size, r.squad.length);
    assert.ok(CHIEFS.includes(r.chief)); assert.equal(r.places.length, STAGES);
  }
});

test('the same seed and choices give the same run; the prizes are what the door said', () => {
  const go = () => { const r = newRun({ seed: 77 }); while (!r.over) { while (r.offer) choose(r, 0); win(r); } return JSON.stringify(r); };
  assert.equal(go(), go());
  const r = newRun({ seed: 5, hero: 'storm' }); win(r); choose(r, 0); r.offer = { type: 'doors', opts: [{ kind: 'bats', guest: null, prize: { k: 'crown' } }] }; choose(r, 0); win(r); assert.equal(r.squad[0].lv, 4);
  while (r.offer.type !== 'doors') choose(r, 0);
  r.offer.opts[0].prize = { k: 'crown' }; choose(r, 0); win(r); assert.equal(r.crowns, 1);
});

test('a lost run teaches too: levels open tricks one after another, a relic rests for a run', () => {
  const m = newMeta(), r = newRun({ seed: 3, hero: 'fire', relic: 'echo' });
  assert.deepEqual(tricksOf(m, 'fire'), []); win(r); choose(r, 0); while (r.offer) choose(r, 0);
  const S = battleOf(r); S.over = 'lost'; S.overAt = 9; settle(r, S); assert.equal(r.over, 'lost');
  r.relics.blood = 1; const got = reap(m, r);
  assert.equal(got.gain, 1); assert.equal(m.xp.fire, 1); assert.equal(m.tired, 'echo'); assert.deepEqual(m.relics.sort(), ['blood', 'echo']); assert.equal(m.best['fire-a'].stage, 1); assert.equal(m.best['fire-a'].skulls, -1);
  for (let i = 0; i < LEVELS.length; i++) { m.xp.fire = LEVELS[i]; assert.equal(levelOf(m.xp.fire), i + 1); }
  assert.deepEqual(tricksOf(m, 'fire'), TRICKS.fire); assert.equal(slotsOf(m, 'fire'), 2); assert.equal(slotsOf(m, 'frost'), 1);
});

test('plans make unlike squads: going alone and calling everybody do not end the same', () => {
  const go = (bot, f) => { let n = 0, ranks = 0; for (let s = 1; s <= 4; s++) { const r = newRun({ seed: s * 7, hero: 'archer', way: 'a' }); while (!r.over && r.stage < 3) { while (r.offer) { const v = r.offer.opts.map((o) => f(o.prize?.k || o.k || o)); choose(r, v.indexOf(Math.max(...v))); } const S = run(battleOf(r), 200, (s2) => { s2.life = 1; BOTS[bot](s2); }); S.over = 'won'; settle(r, S); } n += r.squad.length; ranks += r.squad.reduce((a, q) => a + q.lv, 0); } return [n / 4, ranks / 4]; };
  const A = go('alone', (k) => (HEROES.includes(k) ? 0 : 1)), B = go('wide', (k) => (HEROES.includes(k) ? 1 : 0));
  assert.ok(B[0] > A[0] + 1, `${A} ${B}`); assert.ok(B[1] > A[1] * 1.5, `${A} ${B}`);
});

test('a saved run is gone on with from any point; a spoilt one is not', () => {
  const ok = (r) => assert.ok(sound(JSON.parse(JSON.stringify(r))), JSON.stringify(r));
  for (let seed = 1; seed <= 40; seed++) {
    const r = newRun({ seed, hero: HEROES[seed % 6], way: WAYS[seed % 2], skulls: seed % 3 ? [] : [...SKULLS] }); ok(r);
    while (!r.over) { while (r.offer) { ok(r); choose(r, seed % r.offer.opts.length); } ok(r); win(r); }
    assert.ok(!sound(r), 'it is over');
  }
  const r = newRun({ seed: 4 });
  for (const bad of [null, {}, 7, { stage: 1 }, { ...r, v: 2 }, { ...r, squad: [] }, { ...r, squad: [{ k: 'x', lv: 1, way: null, cell: 0 }] }, { ...r, places: ['moon'] }, { ...r, life: null }, { ...r, offer: { type: 'doors', opts: [] } }, { ...r, offer: { type: 'doors', opts: [{}] } }, { ...r, fight: null }]) assert.ok(!sound(bad), JSON.stringify(bad));
});

test('a run left before anything was won teaches nothing', () => {
  const m = newMeta(), r = newRun({ seed: 3, relic: 'echo' }); r.over = 'left'; reap(m, r); assert.deepEqual(m, newMeta());
  const q = newRun({ seed: 3 }); win(q); q.over = 'left'; reap(m, q); assert.equal(m.xp.archer, 1); assert.equal(m.wins, 0);
});
