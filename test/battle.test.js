// The battle's rules, with no pictures: node --test test/battle.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeBattle, PLAYERS, COME, KIND, GRADES } from '../public/battle.js';
import { CARDS, PERKS, SIDES } from '../public/cards.js';
import en from '../public/lang/en.js';

const run = (S, who, till = 30 * 600) => { const seen = []; let i = 0; for (; i < till && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS[who](S); S.step(); seen.push(...S.ev.splice(0)); } return seen; };
const until = (S, ok, who = 'plan') => { for (let i = 0; i < 30 * 400 && !S.over && !ok(S); i++) { if (S.pause) PLAYERS[who](S); S.step(); } };

test('the same seed is the same battle', () => {
  const a = makeBattle({ seed: 7 }), b = makeBattle({ seed: 7 }); run(a, 'good', 3000); run(b, 'good', 3000);
  assert.deepEqual([a.t, a.kills, a.wall, a.taken, a.e.length], [b.t, b.kills, b.wall, b.taken, b.e.length]);
});

test('a battle ends in every stage, builds a dozen cards, and its numbers stay numbers', () => {
  for (let grade = 1; grade <= GRADES; grade++) {
    const S = makeBattle({ seed: grade, grade }); run(S, 'good');
    assert.ok(S.over, `stage ${grade} goes on after ten minutes`); assert.ok(S.taken.length >= 8, `stage ${grade}: ${S.taken.length} cards`);
    for (const v of [S.wall, S.t, S.stat.all, ...Object.values(S.stat.by)]) assert.ok(Number.isFinite(v));
  }
});

test('the first stage forgives; playing well beats doing nothing', () => {
  let good = 0, idle = 0; for (let seed = 1; seed <= 4; seed++) { for (const who of ['good', 'idle']) { const S = makeBattle({ seed }); run(S, who); if (S.over === 'won') who === 'good' ? good++ : idle++; } }
  assert.ok(good >= 3, `good won ${good} of 4`); assert.ok(good >= idle);
});

test('the big blow: a rocket and a volley in turn, only when it is ready', () => {
  const S = makeBattle({ seed: 3 }); until(S, () => S.charge >= 1 && !S.pause); S.ev.length = 0;
  const first = S.next; S.tap(195, 250); const e = S.ev.find((o) => o.type === 'strike'); assert.equal(e?.k, first); assert.ok(S.charge < 1); assert.notEqual(S.next, first);
  S.ev.length = 0; S.tap(195, 250); assert.ok(!S.ev.some((o) => o.type === 'strike'), 'not ready: no blow');
});

test('a tap on a barrel is free', () => {
  const S = makeBattle({ seed: 3 }); until(S, () => S.charge >= 1 && !S.pause && S.props.length); const p = S.props[0], n = S.props.length;
  S.tap(p.x, p.y); assert.equal(S.charge >= 1, true); for (let i = 0; i < 30; i++) S.step(); assert.ok(S.props.length < n || !S.props.includes(p));
});

test('every kind arrives in its own way, and nobody is hit before he is there', () => {
  assert.deepEqual(Object.keys(COME).sort(), Object.keys(KIND).sort()); const S = makeBattle({ seed: 2 }), hows = new Set();
  for (let i = 0; i < 30 * 400 && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); for (const e of S.e) if (e.come > 0 && !e.dead) { hows.add(e.how); assert.equal(e.hp, e.max, `${e.k} is hurt on his way in`); } S.ev.length = 0; }
  assert.ok(hows.size >= 5, [...hows].join(' '));
});

test('cards: an offer has no twins, golden ones follow their road, every card has its words', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const S = makeBattle({ seed }); let k = 0;
    for (let i = 0; i < 30 * 300 && !S.over; i++) {
      if (S.pause === 'card') { assert.ok(S.offer.length >= 1); const ids = S.offer.map((c) => c.id); assert.equal(new Set(ids).size, ids.length); for (const id of ids) assert.ok(CARDS[id], id); k++; }
      if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); S.ev.length = 0;
    }
    assert.ok(k >= 8); assert.equal(new Set(S.taken).size, S.taken.length, 'a card is taken once'); assert.ok(S.sides.filter(Boolean).length <= 2);
  }
  for (const id of Object.keys(CARDS)) { assert.ok(en[`c.${id}`], `c.${id}`); assert.ok(en[`c.${id}.d`], `c.${id}.d`); }
  assert.ok(SIDES.every((k) => PERKS[k]));
});

test('other cards: as many times as there are rolls', () => {
  const S = makeBattle({ seed: 5 }); until(S, () => S.pause === 'card'); const n = S.rolls; assert.ok(n > 0); for (let i = 0; i < n; i++) assert.ok(S.reroll()); assert.equal(S.reroll(), false);
});
