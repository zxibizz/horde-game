// The flight's rules: node --test test/run.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newRun, depart, battleOf, finish, buy, price, fix, restock, sell, worth, widen, leave, whole, threats, deckOf, MODS, KINGS, ARENAS, HOPS, MORE, SLOTS, MEND, FIX, LEADS, lenOf, markOf, further, beaten, onward, paid } from '../public/run.js';
import { makeBattle, KINDS, HAUL, fits } from '../public/battle.js';
import { fly } from './fly.js';
import en from '../public/lang/en.js';

// a battle won without fighting it
const won = (run, over = 'won', hull = run.hull) => { const S = makeBattle(battleOf(run)); if (S.pause) S.pick(0); S.over = over; S.wall = hull; return S; };
const docked = (seed, o = {}) => { const run = Object.assign(newRun(seed), o); depart(run, 0); finish(run, won(run)); return run; };

test('a flight goes through nine stops to the king; the same seed is the same flight', () => {
  const a = newRun(5), b = newRun(5); assert.deepEqual(a, b); assert.ok(KINGS.includes(a.king));
  for (let hop = 0; hop < HOPS; hop++) {
    assert.equal(a.hop, hop); assert.equal(a.at, 'map'); assert.equal(a.stops.length, hop === HOPS - 1 ? 1 : !hop || LEADS[hop] ? 2 : 3); assert.equal(new Set(a.stops.map((s) => s.danger)).size, a.stops.length);
    if (hop === HOPS - 1) assert.equal(a.stops[0].king, a.king); assert.equal(leave(a), false); assert.ok(depart(a, 0)); assert.equal(depart(a, 0), false); finish(a, won(a)); if (hop < HOPS - 1) { assert.equal(a.at, 'dock'); leave(a); }
  }
  assert.equal(a.at, 'won'); assert.equal(a.path.length, HOPS);
});

test('the fork offers other kinds of battle: one of each, or one beside two ordinary', () => {
  for (let seed = 1; seed < 30; seed++) {
    const a = newRun(seed); for (let hop = 0; hop < HOPS; hop++) {
      const k = a.stops.map((s) => s.kind).filter(Boolean); assert.equal(k.length, [0, 3, 0, 1, 3, 0, 1, 3, 0][hop]); assert.equal(new Set(k).size, k.length); assert.ok(k.every((v) => KINDS.includes(v)));
      for (const s of a.stops) { assert.equal(s.arena === 'space', s.kind === 'rush'); assert.ok(!(s.kind === 'rush' && s.threat === 'mole')); } assert.deepEqual(whole(JSON.parse(JSON.stringify(a))), a);
      depart(a, hop % a.stops.length); assert.equal(battleOf(a).stop.kind, a.stop.kind); finish(a, won(a)); if (a.at === 'dock') leave(a);
    }
  }
  const b = newRun(3, 1, 1); for (const o of [{ kind: 'no.such' }, { kind: 'rush', arena: 'lava' }, { kind: 'ring', arena: 'space' }, { kind: undefined, arena: 'space' }]) assert.equal(whole({ ...b, stops: [{ ...b.stops[0], ...o }] }), null);
});

test('an act ends with a chief: he comes on either road, and with him dead the battle is won', () => {
  for (let seed = 1; seed < 12; seed++) for (const hop of [2, 5]) {
    const run = newRun(seed, 1, hop); assert.equal(markOf(run, hop), 'lead'); assert.deepEqual(run.stops.map((s) => s.lead), [LEADS[hop], LEADS[hop]]); assert.notEqual(run.stops[0].arena, run.stops[1].arena); assert.notEqual(run.stops[0].threat, run.stops[1].threat); assert.deepEqual(run.stops.map((s) => s.danger).sort(), [1, 3]);
    assert.ok(MODS[run.stops.find((s) => s.danger === 3).gift]); assert.deepEqual(whole(JSON.parse(JSON.stringify(run))), run);
  }
  for (const hop of [2, 5]) {
    const run = newRun(4, 1, hop); depart(run, 0); const S = makeBattle({ ...battleOf(run), cards: ['arm.gun', 'way.fire', 'mix.pure'] }); let e = null, xs = new Set();
    for (let i = 0; i < 30 * 200 && !S.over; i++) { if (S.pause) S.pick(0); S.wall = 100; S.step(); e ||= S.boss; if (e && !e.dead) { xs.add(Math.sign(Math.round((e.x - 195) / 60))); if (S.wt > 28) e.hp = 1; if (S.wt > 28 && S.charge >= 1) S.tap(e.x, e.y); } }
    assert.equal(e.k, LEADS[hop]); assert.equal(S.over, 'won'); assert.ok(e.dead); assert.ok(xs.has(1) && xs.has(-1), 'he does not stand still');
  }
});

test('the king beaten, one may go home or after the signal: three more stops, another king, and the victory stays', () => {
  const run = newRun(7, 1, HOPS - 1), was = run.king; assert.equal(onward(run), false); depart(run, 0); finish(run, won(run)); assert.equal(run.at, 'won'); assert.ok(further(run) && beaten(run)); assert.ok(onward(run)); assert.equal(onward(run), false);
  assert.equal(run.at, 'dock'); assert.equal(lenOf(run), HOPS + MORE); assert.notEqual(run.king, was); assert.deepEqual(whole(JSON.parse(JSON.stringify(run))), run); leave(run); assert.equal(run.stops.length, 3);
  const lost = JSON.parse(JSON.stringify(run)); depart(lost, 0); finish(lost, won(lost, 'lost', 0)); assert.equal(lost.at, 'lost'); assert.ok(beaten(lost));
  for (let i = 0; i < MORE; i++) { assert.equal(!!run.stops[0].king, i === MORE - 1); depart(run, 0); finish(run, won(run)); if (run.at === 'dock') leave(run); } assert.equal(run.at, 'won'); assert.equal(further(run), false); assert.ok(beaten(run));
});

test('a flight saved before 0.19 ends with its sixth stop, as it began', () => {
  const run = newRun(5, 1, 0); delete run.len; for (let i = 0; i < 6; i++) { if (i) assert.ok(run.stops.every((s) => !s.lead)); assert.equal(!!run.stops[0].king, i === 5); assert.ok(whole(JSON.parse(JSON.stringify(run)))); depart(run, 0); finish(run, won(run)); if (run.at === 'dock') leave(run); }
  assert.equal(run.at, 'won'); assert.equal(further(run), false); assert.equal(whole({ ...newRun(2), len: 7 }), null);
});

test('the scrap of a raid is what was taken from the wagons; those who dig or bear do not ride there', () => {
  const run = newRun(3, 1, 1); Object.assign(run.stops[0], { kind: 'raid', arena: 'ice', threat: 'runner' }); assert.ok(whole(JSON.parse(JSON.stringify(run)))); const [low, high] = paid(run.stops[0]); assert.equal(high - low, HAUL);
  depart(run, 0); const S = won(run); S.loot = 7; finish(run, S); assert.equal(run.got, low + 7);
  assert.ok(!fits('mole', 'raid') && !fits('hive', 'raid') && !fits('mole', 'rush') && fits('mole', 'nest'));
  const met = new Set(); for (let seed = 1; seed < 80; seed++) for (const s of newRun(seed, 1, 3).stops) { met.add(s.arena); if (s.kind) { met.add(s.kind); assert.ok(fits(s.threat, s.kind)); } } for (const v of [...ARENAS, ...KINDS]) assert.ok(met.has(v), v);
});

test('damage and cards go on with the flight, a lost battle ends it', () => {
  const run = newRun(3); depart(run, 0); const S = won(run, 'won', 61.4); finish(run, S); assert.equal(run.hull, 62 + 13, 'a third is patched up'); assert.equal(run.mended, 13); assert.deepEqual(run.cards, S.taken); leave(run); depart(run, 0); assert.equal(battleOf(run).hull, 75); finish(run, won(run, 'lost', 0)); assert.equal(run.at, 'lost'); assert.equal(whole(run), null);
});

test('the dock: nothing is bought without scrap, modules have their places, more of them cost scrap, a sale gives half', () => {
  const run = docked(8); run.scrap = 0; assert.equal(run.shop.cards, undefined); for (const id of run.shop.mods.filter((k) => k !== run.shop.gift)) assert.equal(buy(run, id), false); assert.equal(restock(run), false); run.hull = 50; assert.equal(fix(run), false);
  run.scrap = 500; assert.ok(fix(run)); assert.equal(run.hull, 50 + MEND); const c = run.shop.mods[0], p = price(run, c), had = run.scrap, cards = [...run.cards]; assert.ok(buy(run, c)); assert.equal(run.scrap, had - p); assert.ok(run.mods.includes(c)); assert.equal(buy(run, 'gun.twin'), false, 'cards are not for sale'); assert.deepEqual(run.cards, cards);
  for (let i = 0; i < 30 && run.mods.length < run.slots; i++) { if (run.shop.mods.length) buy(run, run.shop.mods[0]); else restock(run); run.scrap = 500; } assert.equal(run.mods.length, SLOTS); while (!run.shop.mods.length) { run.scrap = 500; restock(run); } assert.equal(buy(run, run.shop.mods[0]), false, 'no place left'); for (const n of [1, 2, 3]) { run.scrap = 0; assert.equal(widen(run), false); run.scrap = 500; assert.ok(widen(run)); assert.equal(run.slots, SLOTS + n); } assert.equal(widen(run), false); assert.ok(buy(run, run.shop.mods[0]));
  const m = run.mods[0], s = run.scrap; assert.ok(sell(run, m)); assert.equal(run.scrap, s + worth(m)); assert.ok(!run.mods.includes(m));
});

test('greed doubles the scrap and takes the repair away', () => {
  const a = docked(6), b = docked(6, { mods: ['greed'] }); assert.equal(b.got, a.got * 2); b.hull = 30; assert.equal(fix(b), false); b.at = 'map'; b.hull = 100; b.stops = newRun(6).stops; depart(b, 0); finish(b, won(b, 'won', 40)); assert.equal(b.hull, 40 + (b.stop.gift === 'fix' ? FIX : 0), 'nothing is patched');
});

test('a saved flight comes back as it was, a spoiled one is dropped', () => {
  for (const run of [newRun(2), docked(2)]) assert.deepEqual(whole(JSON.parse(JSON.stringify(run))), run);
  const old = docked(2); delete old.slots; old.shop.cards = ['gun.twin']; old.shop.free = 1; assert.equal(whole(old).slots, 4);
  const f = newRun(2); depart(f, 0); assert.ok(whole(JSON.parse(JSON.stringify(f))));
  for (const bad of [null, 1, {}, { ...newRun(2), hop: 9 }, { ...newRun(2), hull: 0 }, { ...newRun(2), cards: ['arm.gun', 'no.such'] }, { ...newRun(2), mods: 'x' }, { ...newRun(2), at: 'dock' }, { ...newRun(2), stops: null }]) assert.equal(whole(bad), null);
});

test('whole flights with bots come to an end, and sense goes further than chance', () => {
  let wise = 0, blind = 0; for (let seed = 1; seed <= 5; seed++) { wise += fly(seed, 1).run.path.length; blind += fly(seed, 1, { fight: 'wild', wise: false }).run.path.length; } assert.ok(wise > blind, `${wise} stops against ${blind}`);
});

test('everything on the way has its words', () => {
  for (const id of Object.keys(MODS)) assert.ok(en[`mod.${id}`] && en[`mod.${id}.d`], id); for (const k of KINGS) assert.ok(en[`king.${k}`] && en[`king.${k}.d`], k); for (const k of ARENAS) assert.ok(en[`arena.${k}`] && en[`arena.${k}.d`], k); assert.ok(en['arena.space']); for (const k of KINDS) assert.ok(en[`kind.${k}`] && en[`kind.${k}.d`] && en[`hint.${k}`], k); for (const k of Object.values(LEADS)) assert.ok(en[`foe.${k}`] && en[`foe.${k}.d`] && en[`hint.${k}`], k); for (const k of [...threats(9), 'boss']) assert.ok(en[`foe.${k}`], k);
});
