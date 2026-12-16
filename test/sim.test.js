// The rules of the battle (public/sim.js), without a screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeSim, BOTS, HEROES, DT, BOSS_AT, formOf } from '../public/sim.js';
import { ARMS, BLOWS, WAYS, RELIC_LIST, THEMES, themeOf } from '../public/forms.js';

const run = (S, secs, bot) => { const end = S.t + secs; while (S.t < end && !S.over) { if (S.choice) (bot || BOTS.none)(S); else if (bot && Math.round(S.t * 30) % 12 === 0) bot(S); S.step(DT); } return S; };
const until = (S, f, max = 60) => { const end = S.t + max; while (!f(S) && S.t < end && !S.over) { if (S.choice) BOTS.none(S); S.step(DT); } return f(S); };

test('the same seed and taps give the same battle', () => {
  const a = run(makeSim({ seed: 5 }), 60, BOTS.random), b = run(makeSim({ seed: 5 }), 60, BOTS.random);
  assert.equal(a.kills, b.kills); assert.equal(a.life, b.life); assert.deepEqual(a.taken, b.taken);
});

test('any hero can begin, alone, at rank 1', () => {
  for (const lead of HEROES) { const S = makeSim({ lead }); assert.equal(S.squads.length, 1); assert.equal(S.squads[0].k, lead); assert.equal(S.squads[0].lv, 1); }
});

test('barrels come in pairs with two different cards; one is broken, its twin is gone, the card works', () => {
  const S = makeSim({ seed: 3 });
  assert.ok(until(S, (s) => s.barrels.length === 2));
  const [l, r] = S.barrels;
  assert.notEqual(l.k, r.k);
  assert.ok(l.x < 0 && r.x > 0);
  const before = S.hero(l.k)?.lv || 0;
  assert.ok(S.aim(l));
  assert.ok(until(S, () => l.done, 20), 'the hero breaks the barrel in time');
  assert.equal(r.done, 1); assert.ok(r.gone, 'the twin is gone');
  assert.equal(S.focus, null);
  assert.ok(until(S, () => (S.hero(l.k)?.lv || 0) > before, 5), 'the card calls the hero or raises the rank');
});

test('a barrel nobody shoots at rolls past and gives nothing', () => {
  const S = makeSim({ seed: 3 });
  until(S, (s) => s.barrels.length === 2);
  run(S, 16);
  assert.equal(S.taken.length, 0); assert.equal(S.squads[0].lv, 1);
});

test('a tap on the target again lets everyone go back to the horde', () => {
  const S = makeSim({ seed: 3 });
  until(S, (s) => s.barrels.length === 2);
  S.aim(S.barrels[0]); S.aim(S.barrels[0]);
  assert.equal(S.focus, null);
});

test('four places, four ranks: never more, whatever the cards', () => {
  for (const seed of [1, 2, 3]) {
    const S = run(makeSim({ seed }), 400, BOTS.random);
    assert.ok(S.squads.length <= 4);
    assert.equal(new Set(S.squads.map((q) => q.cell)).size, S.squads.length); assert.equal(new Set(S.squads.map((q) => q.k)).size, S.squads.length);
    for (const q of S.squads) assert.ok(q.lv >= 1 && q.lv <= 4);
  }
});

test('rank 3 asks which way to go; the battle stands still until it is picked', () => {
  const S = makeSim({ seed: 9, lead: 'frost' }), q = S.squads[0];
  run(S, 5);
  S.call(q.cell, 'frost', 2); S.step(DT);
  assert.equal(S.choice?.type, 'way'); assert.equal(q.lv, 2);
  const t = S.t; for (let i = 0; i < 30; i++) S.step(DT);
  assert.equal(S.t, t); assert.equal(S.pick(7), false);
  assert.ok(S.pick(1)); assert.equal(q.lv, 3); assert.equal(q.way, 'b'); assert.equal(S.choice, null);
  S.step(DT); assert.ok(S.t > t);
  S.call(q.cell, 'frost', 1); S.step(DT); assert.equal(S.choice, null, 'asked once'); assert.equal(q.lv, 4); assert.equal(S.form(q), 'frost-b');
});

test('ranks that come while the way is still being asked are not lost, and it is asked once', () => {
  const S = makeSim({ seed: 9 }), q = S.squads[0];
  S.call(0, 'archer', 1); S.call(0, 'archer', 1); S.call(0, 'archer', 1);
  assert.equal(S.asks.length, 1); S.step(DT); S.pick(0); S.step(DT);
  assert.equal(q.lv, 4); assert.ok(q.leg); assert.equal(S.choice, null);
});

test('looking where a hero would strike does not change the battle', () => {
  const go = (look) => { const S = makeSim({ seed: 8 }); S.call(0, 'archer', 2, 'a'); for (let i = 0; i < 900; i++) { if (look && i % 10 === 0) S.spot(S.squads[0]); if (S.choice) S.pick(0); S.step(DT); } return [S.kills, S.life, S.e.length]; };
  assert.deepEqual(go(true), go(false));
});

test('every way has arms and a blow; a blow costs energy, works where it is aimed, and cannot be had on credit', () => {
  for (const k of HEROES) for (const w of WAYS) {
    const f = formOf(k, 3, w), S = makeSim({ seed: 9, lead: k }), q = S.squads[0];
    assert.equal(ARMS[f].length, 2); assert.equal(ARMS[k].length, 2); assert.ok(BLOWS[f].cost >= 1);
    run(S, 12);
    assert.equal(S.strike(q, 0, -30), false, 'no blow before the way is picked');
    S.call(q.cell, k, 3, w); q.auto = 0; run(S, 1);
    S.energy = BLOWS[f].cost; const there = Array.from({ length: 14 }, (_, i) => S.spawn('goblin', 5 + (i % 5) * 0.8 - 2, -30 - i * 0.3));
    assert.equal(S.strike(q, 5, -31), true, f); assert.equal(S.strike(q, 5, -31), false, f + ': no energy');
    assert.ok(S.energy < 0.5);
    run(S, 4);
    assert.ok(there.filter((e) => e.dead).length >= 7, `${f}: ${there.filter((e) => e.dead).length} of 14`);
  }
});

test('a new legend strikes once by itself, for nothing', () => {
  const S = makeSim({ seed: 9 }), blows = [];
  run(S, 12); S.call(0, 'archer', 3, 'a'); const e = S.energy;
  for (let i = 0; i < 45; i++) { S.step(DT); blows.push(...S.ev.filter((v) => v.type === 'blow')); S.ev.length = 0; }
  assert.equal(blows.length, 1); assert.ok(S.energy >= e);
});

test('a chest gives one relic of three, each once', () => {
  const S = makeSim({ seed: 12 });
  for (let i = 0; i < 12; i++) { S.askRelic(); S.step(DT); if (!S.choice) break; assert.ok(S.choice.opts.length >= 1 && S.choice.opts.length <= 3); assert.equal(new Set(S.choice.opts).size, S.choice.opts.length); for (const o of S.choice.opts) assert.ok(RELIC_LIST.includes(o) && !S.relics[o]); S.pick(0); }
  const T = makeSim({ seed: 12 }), e = T.spawn('troll', 0, -30); e.chest = 1; T.step(DT); T.hurt(e, 1e9, 1);
  assert.ok(until(T, (s) => s.asks.length || s.choice, 3), 'the troll drops it');
});

test('a battle with every relic at once still runs', () => {
  for (const lead of HEROES) {
    const S = makeSim({ seed: 21, lead }); for (const k of RELIC_LIST) S.relics[k] = 1;
    run(S, 100, BOTS.good);
    for (const e of S.e) assert.ok(Number.isFinite(e.x + e.z + e.hp), lead);
    assert.ok(Number.isFinite(S.life + S.energy));
  }
});

test('the elements work on each other', () => {
  const S = makeSim({ seed: 3, lead: 'fire' }); run(S, 4);
  const put = () => S.spawn('troll', 0, -30), hit = (lead, e) => { S.squads.length = 0; S.call(0, lead, 3, 'a'); S.squads[0].auto = 0; S.energy = 3; const n = S.reacts; S.strike(S.squads[0], e.x, e.z); run(S, 3); return S.reacts > n; };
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
  const S = makeSim({ seed: 3, lead: 'tinker' }); S.call(0, 'tinker', 3, 'b'); S.squads[0].auto = 0; run(S, 1);
  S.squads[0].cd = 1e9; S.squads[0].mineIn = 1e9; S.mines.length = 0; S.energy = 3;
  const b = S.spawn('bat', 0, -40); S.strike(S.squads[0], 0, -30); run(S, 6);
  assert.ok(b.z > -24 && !b.dead, 'flew over the mines');
});

test("the chief's rock is broken off by a blow, else it stuns a hero", () => {
  for (const stop of [true, false]) {
    const S = makeSim({ seed: 2, lead: 'fire' }); S.call(0, 'fire', 3, 'b'); const q = S.squads[0]; q.auto = 0; run(S, 1);
    S.boss = S.spawn('boss', 0, -36); S.boss.windIn = 0; S.boss.hp = S.boss.max = 1e7; S.step(DT); S.step(DT);
    assert.ok(S.boss.wind); S.energy = 3; if (stop) S.strike(q); run(S, 3.3);
    if (stop) assert.ok(S.boss.daze > 0 || S.boss.wind === null && !(q.stun > 0)); else assert.ok(q.stun > 0);
  }
});

test('levels differ by their horde', () => {
  assert.equal(themeOf(1), 'mixed'); assert.equal(themeOf(THEMES.length + 1), 'mixed');
  const kinds = (level) => { const S = makeSim({ seed: 5, level }), n = {}; S.life = 1e9; for (let i = 0; i < 30 * 90; i++) { if (S.choice) S.pick(0); S.life = 1; S.step(DT); } for (const e of S.e) n[e.kind] = (n[e.kind] || 0) + 1; return n; };
  const a = kinds(1), b = kinds(2); assert.ok((b.bat || 0) > (a.bat || 0));
});

test('nothing done — the horde breaks through; the chief killed — a win, and nothing more happens', () => {
  const lost = run(makeSim({ seed: 2 }), 200);
  assert.equal(lost.over, 'lost'); assert.equal(lost.life, 0); assert.ok(lost.t < BOSS_AT);
  const S = makeSim({ seed: 2 });
  S.boss = S.spawn('boss', 0, -30); S.step(DT); S.hurt(S.boss, 1e9, 1); S.step(DT);
  assert.equal(S.over, 'won');
  const at = S.overAt; for (let i = 0; i < 90; i++) S.step(DT);
  assert.equal(S.overAt, at); assert.equal(S.over, 'won'); assert.equal(S.aim(S.boss), false);
});

test('the first level is for a beginner: taps without a plan mostly win it', () => {
  let won = 0;
  for (let s = 1; s <= 8; s++) if (run(makeSim({ seed: s * 11, lead: HEROES[s % 6] }), 400, BOTS.random).over === 'won') won++;
  assert.ok(won >= 4, `won ${won} of 8`);
});

test('fire and ice put each other out', () => {
  const S = run(makeSim({ seed: 4, lead: 'fire' }), 90, (s) => { if (!s.hero('frost') && s.squads.length < 2) s.call(1, 'frost', 2); BOTS.random(s); });
  for (const f of S.fires) for (const i of S.ices) if (Math.hypot(f.x - i.x, f.z - i.z) < (f.r + i.r) * 0.5) assert.ok(f.life - f.t <= 0.3 || i.life - i.t <= 0.3);
});

test('two cards of one new hero in the air at once: he comes once, with both ranks', () => {
  const S = makeSim({ seed: 3 }), n = S.squads.length;
  const card = (to) => ({ k: 'frost', up: 1, x: 0, z: -20, t: 1.29, life: 1.3, to, lv: 0 });
  S.cards.push(card(1), card(2)); S.step(DT); S.step(DT);
  assert.equal(S.squads.length, n + 1); assert.equal(S.hero('frost').lv, 2);
});
