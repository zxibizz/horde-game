// The three who fly the ship: what the finger does in each, and how each goes further
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeBattle, PLAYERS } from '../public/battle.js';
import { CARDS, CLASSES, SPECS, HELP, makeDeck } from '../public/cards.js';
import { newRun, whole, classOf, depart, battleOf } from '../public/run.js';

const at = (cards, o = {}) => makeBattle({ seed: 4, cards, ...o, stop: { hop: 1, threat: 'runner', danger: 1, ...o.stop } });
// go on till ok, taking the cards by hand; the events of the way
const go = (S, ok, max = 30 * 60) => { const l = []; for (let i = 0; i < max && !S.over && !ok(S, l); i++) { if (S.pause) PLAYERS.plan(S); S.step(); l.push(...S.ev.splice(0)); } return l; };
const ready = (S) => go(S, () => S.charge >= 1 && !S.pause), has = (l, t) => l.some((e) => e.type === t);
const put = (S, x, y) => { ready(S); return S.tap(x, y); };

test('the finger does another thing in each class', () => {
  for (const [c, k] of [['gun', 'rocket'], ['tech', 'plant'], ['leap', 'jump']]) { const S = at([`be.${c}`]); assert.equal(put(S, 195, 250), k); assert.equal(S.hero.k, c); assert.ok(S.charge < 1); }
});

test('a deck deals to a class its own cards only, and half-way one of two ways further, for nothing', () => {
  for (const c of CLASSES) for (let seed = 1; seed < 20; seed++) {
    let r = seed; const R = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647, d = makeDeck(R, 2); assert.ok(d.due()); d.take(`be.${c}`); assert.deepEqual(d.deal().map((o) => o.id), SPECS[c].map((p) => `spec.${p}`)); assert.equal(d.take(`spec.${SPECS[CLASSES.find((q) => q !== c)][0]}`), false); d.take(`spec.${SPECS[c][seed % 2]}`); assert.equal(d.due(), false);
    for (let i = 0; i < 40 && d.left(); i++) { const o = d.deal(); if (!o.length) break; for (const q of o) { assert.ok(!q.who || q.who.includes(c), `${c}: ${q.id}`); if (q.of === 'side') assert.ok(HELP[c].includes(q.p)); } d.take(o[Math.floor(R() * o.length)].id); }
  }
  const early = makeDeck(() => 0.5, 1); early.take('be.gun'); assert.equal(early.due(), false); assert.ok(!early.deal().some((c) => c.of === 'spec'));
});

test('turrets: as many as there is room for, the old one goes; a tap on one drives it, then it is silent', () => {
  const S = at(['be.tech', 'way.fire']); for (let i = 0; i < 4; i++) { assert.equal(put(S, 70 + i * 80, 160), 'plant'); go(S, (_, l) => has(l, 'planted')); } assert.equal(S.posts.length, 3); assert.ok(!S.posts.some((p) => p.x === 70));
  const p = S.posts[0]; assert.equal(put(S, p.x, p.y), 'race'); assert.ok(S.racing(p)); S.charge = 1; assert.equal(S.tap(p.x, p.y), null, 'driven already'); go(S, () => !S.racing(p)); assert.ok(p.cool > S.t);
});

test('the big ones trample a turret, only the king tramples a fortress', () => {
  const under = (cards, k) => { const S = at(cards); put(S, 195, 200); go(S, () => S.posts.length); const p = S.posts[0]; Object.assign(S.e.find((e) => !e.dead) || {}, {}); go(S, () => S.e.some((e) => !e.dead && !(e.come > 0))); const e = S.e.find((q) => !q.dead && !(q.come > 0)); Object.assign(e, { k, x: p.x, y: p.y, r: 29, hp: 1e6, max: 1e6, dig: 0, plates: 0 }); S.step(); return !S.posts.includes(p); };
  assert.equal(under(['be.tech', 'way.ice'], 'troll'), true); assert.equal(under(['be.tech', 'way.ice'], 'goblin'), false); assert.equal(under(['be.tech', 'way.ice', 'spec.fort'], 'troll'), false); assert.equal(under(['be.tech', 'way.ice', 'spec.fort'], 'boss'), true);
});

test('the Trooper jumps out, fights there and comes home; his gun is silent meanwhile', () => {
  const S = at(['be.leap', 'way.volt']); put(S, 195, 300); assert.equal(S.hero.out.phase, 'go'); const l = go(S, (_, q) => has(q, 'home')); assert.ok(has(l, 'home')); assert.equal(S.hero.out, null); assert.ok(l.some((e) => e.type === 'blast' && e.src === 'leap'));
  S.props.length = 0; put(S, 195, 300); go(S, () => !S.pause && S.hero.out?.phase === 'stay'); S.charge = 1; S.props.length = 0; assert.equal(S.tap(90, 260), 'jump'); assert.equal(S.hero.out.phase, 'go'); assert.ok(Math.abs(S.hero.out.x0 - 195) < 2, 'from where he stands');
});

test('the Glutton spits the Trooper out', () => {
  const S = at(['be.leap', 'way.fire', 'spec.ram'], { stop: { hop: 5, threat: 'boss', king: 'maw', danger: 2 } }); go(S, () => S.boss && !(S.boss.come > 0), 30 * 120); assert.ok(S.boss); ready(S); const b = S.boss; if (b.dead || S.over) return; S.tap(b.x, b.y); const l = go(S, (_, q) => has(q, 'spat') || has(q, 'home')); assert.ok(has(l, 'spat'));
});

test('a flight saved before there were classes goes on as the Gunner', () => {
  const r = newRun(5); assert.equal(classOf(r), null); r.cards = ['way.fire', 'gun.twin']; const w = whole(JSON.parse(JSON.stringify(r))); assert.equal(classOf(w), 'gun'); depart(w, 0); assert.equal(makeBattle(battleOf(w)).hero.k, 'gun'); for (const c of w.cards) assert.ok(CARDS[c]);
});
