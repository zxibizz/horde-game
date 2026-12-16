// The rules of the battle (public/sim.js), without a screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeSim, BOTS, HEROES, DT, BOSS_AT } from '../public/sim.js';

const run = (S, secs, bot) => { const end = S.t + secs; while (S.t < end && !S.over) { if (bot && Math.round(S.t * 30) % 12 === 0) bot(S); S.step(DT); } return S; };
const until = (S, f, max = 60) => { const end = S.t + max; while (!f(S) && S.t < end && !S.over) S.step(DT); return f(S); };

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

test('a legend strikes once by itself, then only when charged and tapped', () => {
  for (const k of HEROES) {
    const S = makeSim({ seed: 9, lead: k }), q = S.squads[0], blows = [];
    run(S, 12);
    assert.equal(S.strike(q), false, 'not a legend yet');
    S.call(q.cell, k, 3);
    for (let i = 0; i < 45; i++) { S.step(DT); blows.push(...S.ev.filter((e) => e.type === 'blow')); S.ev.length = 0; }
    assert.equal(blows.length, 1, k);
    assert.equal(S.strike(q), false, 'charging');
    run(S, 12);
    assert.equal(q.ult, 1); assert.equal(S.strike(q), true); assert.equal(S.strike(q), false);
    const kills = S.kills; run(S, 4); assert.ok(S.kills > kills);
  }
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
  for (let s = 1; s <= 8; s++) if (run(makeSim({ seed: s * 11, lead: HEROES[s % 4] }), 400, BOTS.random).over === 'won') won++;
  assert.ok(won >= 4, `won ${won} of 8`);
});

test('fire and ice put each other out', () => {
  const S = run(makeSim({ seed: 4, lead: 'fire' }), 90, (s) => { if (!s.hero('frost')) s.call(1, 'frost', 2); BOTS.random(s); });
  for (const f of S.fires) for (const i of S.ices) if (Math.hypot(f.x - i.x, f.z - i.z) < (f.r + i.r) * 0.5) assert.ok(f.life - f.t <= 0.3 || i.life - i.t <= 0.3);
});

test('two cards of one new hero in the air at once: he comes once, with both ranks', () => {
  const S = makeSim({ seed: 3 }), n = S.squads.length;
  const card = (to) => ({ k: 'frost', up: 1, x: 0, z: -20, t: 1.29, life: 1.3, to, lv: 0 });
  S.cards.push(card(1), card(2)); S.step(DT); S.step(DT);
  assert.equal(S.squads.length, n + 1); assert.equal(S.hero('frost').lv, 2);
});
