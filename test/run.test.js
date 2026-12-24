// The flight's rules: node --test test/run.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newRun, choose, depart, battleOf, finish, buy, price, places, fix, restock, sell, sellable, worth, move, movable, plusAt, minusAt, plusCost, leave, whole, threats, STEP, FIND, GROW, GROWS, KITS, SHELF, KINGS, ARENAS, HOPS, MORE, MEND, FIX, REPAIR, LEADS, lenOf, markOf, further, beaten, onward, paid } from '../public/run.js';
import { makeBattle, KINDS, HAUL, fits } from '../public/battle.js';
import { TYPE, TYPES, KINDS_OF, BAG, topOf, mod, sound } from '../public/ship.js';
import { fly } from './fly.js';
import en from '../public/lang/en.js';

// a battle won without fighting it
const won = (run, over = 'won', hull = run.hull) => { const S = makeBattle(battleOf(run)); S.over = over; S.wall = hull; return S; };
// a flight that has already chosen what to begin with
const flight = (seed, grade = 1, hop = 0) => { const run = newRun(seed, grade, hop); choose(run, 0); return run; };
const docked = (seed, o = {}) => { const run = Object.assign(flight(seed), o); depart(run, 0); finish(run, won(run)); return run; };

test('a flight goes through nine stops to the king; the same seed is the same flight', () => {
  const z = newRun(5); assert.equal(z.at, 'kit'); assert.equal(depart(z, 0), false); assert.ok(choose(z, 0)); assert.equal(choose(z, 0), false); const a = flight(5), b = flight(5); assert.deepEqual(a, b); assert.ok(KINGS.includes(a.king));
  for (let hop = 0; hop < HOPS; hop++) {
    assert.equal(a.hop, hop); assert.equal(a.at, 'map'); assert.equal(a.stops.length, hop === HOPS - 1 ? 1 : !hop || LEADS[hop] ? 2 : 3); assert.equal(new Set(a.stops.map((s) => s.danger)).size, a.stops.length);
    if (hop === HOPS - 1) assert.equal(a.stops[0].king, a.king); assert.equal(leave(a), false); assert.ok(depart(a, 0)); assert.equal(depart(a, 0), false); finish(a, won(a)); if (hop < HOPS - 1) { assert.equal(a.at, 'dock'); leave(a); }
  }
  assert.equal(a.at, 'won'); assert.equal(a.path.length, HOPS);
});

test('the fork offers other kinds of battle: one of each, or one beside two ordinary', () => {
  for (let seed = 1; seed < 30; seed++) {
    const a = flight(seed); for (let hop = 0; hop < HOPS; hop++) {
      const k = a.stops.map((s) => s.kind).filter(Boolean); assert.equal(k.length, [0, 3, 0, 1, 3, 0, 1, 3, 0][hop]); assert.equal(new Set(k).size, k.length); assert.ok(k.every((v) => KINDS.includes(v)));
      for (const s of a.stops) { assert.equal(s.arena === 'space', s.kind === 'rush'); assert.ok(!(s.kind === 'rush' && s.threat === 'mole')); } assert.deepEqual(whole(JSON.parse(JSON.stringify(a))), a);
      depart(a, hop % a.stops.length); assert.equal(battleOf(a).stop.kind, a.stop.kind); finish(a, won(a)); if (a.at === 'dock') leave(a);
    }
  }
  const b = flight(3, 1, 1); for (const o of [{ kind: 'no.such' }, { kind: 'rush', arena: 'lava' }, { kind: 'ring', arena: 'space' }, { kind: undefined, arena: 'space' }]) assert.equal(whole({ ...b, stops: [{ ...b.stops[0], ...o }] }), null);
});

test('an act ends with a chief: he comes on either road, and with him dead the battle is won', () => {
  for (let seed = 1; seed < 12; seed++) for (const hop of [2, 5]) {
    const run = flight(seed, 1, hop); assert.equal(markOf(run, hop), 'lead'); assert.deepEqual(run.stops.map((s) => s.lead), [LEADS[hop], LEADS[hop]]); assert.notEqual(run.stops[0].arena, run.stops[1].arena); assert.notEqual(run.stops[0].threat, run.stops[1].threat); assert.deepEqual(run.stops.map((s) => s.danger).sort(), [1, 3]);
    assert.deepEqual(run.stops.map((s) => [s.danger, s.gift]).sort(), [[1, 'fix'], [3, null]]); assert.deepEqual(whole(JSON.parse(JSON.stringify(run))), run);
  }
  for (const hop of [2, 5]) {
    const run = flight(4, 1, hop); depart(run, 0); const S = makeBattle({ ...battleOf(run), ship: null, cards: ['arm.gun', 'way.fire', 'mix.pure'] }); let e = null, xs = new Set();
    for (let i = 0; i < 30 * 200 && !S.over; i++) { if (S.pause) S.close(); S.wall = 100; S.step(); e ||= S.boss; if (e && !e.dead) { xs.add(Math.sign(Math.round((e.x - 195) / 60))); if (S.wt > 28) e.hp = 1; if (S.wt > 28 && S.charge >= 1) S.tap(e.x, e.y); } }
    assert.equal(e.k, LEADS[hop]); assert.equal(S.over, 'won'); assert.ok(e.dead); assert.ok(xs.has(1) && xs.has(-1), 'he does not stand still');
  }
});

test('the king beaten, one may go home or after the signal: three more stops, another king, and the victory stays', () => {
  const run = flight(7, 1, HOPS - 1), was = run.king; assert.equal(onward(run), false); depart(run, 0); finish(run, won(run)); assert.equal(run.at, 'won'); assert.ok(further(run) && beaten(run)); assert.ok(onward(run)); assert.equal(onward(run), false);
  assert.equal(run.at, 'dock'); assert.equal(lenOf(run), HOPS + MORE); assert.notEqual(run.king, was); assert.deepEqual(whole(JSON.parse(JSON.stringify(run))), run); leave(run); assert.equal(run.stops.length, 3);
  const lost = JSON.parse(JSON.stringify(run)); depart(lost, 0); finish(lost, won(lost, 'lost', 0)); assert.equal(lost.at, 'lost'); assert.ok(beaten(lost));
  for (let i = 0; i < MORE; i++) { assert.equal(!!run.stops[0].king, i === MORE - 1); depart(run, 0); finish(run, won(run)); if (run.at === 'dock') leave(run); } assert.equal(run.at, 'won'); assert.equal(further(run), false); assert.ok(beaten(run));
});

test('a flight saved before 0.19 ends with its sixth stop, as it began', () => {
  const run = flight(5, 1, 0); delete run.len; for (let i = 0; i < 6; i++) { if (i) assert.ok(run.stops.every((s) => !s.lead)); assert.equal(!!run.stops[0].king, i === 5); assert.ok(whole(JSON.parse(JSON.stringify(run)))); depart(run, 0); finish(run, won(run)); if (run.at === 'dock') leave(run); }
  assert.equal(run.at, 'won'); assert.equal(further(run), false); assert.equal(whole({ ...flight(2), len: 7 }), null);
});

test('the scrap of a raid is what was taken from the wagons; those who dig or bear do not ride there', () => {
  const run = flight(3, 1, 1); Object.assign(run.stops[0], { kind: 'raid', arena: 'ice', threat: 'runner' }); assert.ok(whole(JSON.parse(JSON.stringify(run)))); run.stops[0].scrap = 0; const [low, high] = paid(run.stops[0]); assert.equal(high - low, HAUL);
  depart(run, 0); const S = won(run); S.loot = 7; finish(run, S); assert.equal(run.got, low + 7);
  assert.ok(!fits('mole', 'raid') && !fits('hive', 'raid') && !fits('mole', 'rush') && fits('mole', 'nest'));
  const met = new Set(); for (let seed = 1; seed < 80; seed++) for (const s of flight(seed, 1, 3).stops) { met.add(s.arena); if (s.kind) { met.add(s.kind); assert.ok(fits(s.threat, s.kind)); } } for (const v of [...ARENAS, ...KINDS]) assert.ok(met.has(v), v);
});

test('damage, the ship and the pluses not spent go on with the flight, a lost battle ends it', () => {
  const run = flight(3); depart(run, 0); const S = won(run, 'won', 61.4); S.points = 2; S.plus('arm'); S.close(); finish(run, S); assert.equal(run.hull, 62 + 4, 'a tenth is patched up'); assert.equal(run.mended, 4); assert.equal(run.ship.arm.lv, 2); assert.equal(run.points, 1); leave(run); depart(run, 0); assert.equal(battleOf(run).hull, 66); assert.equal(battleOf(run).points, 1); finish(run, won(run, 'lost', 0)); assert.equal(run.at, 'lost'); assert.equal(whole(run), null);
});

test('one of three to begin with: an arm, a plain gun and an element or a helper', () => {
  for (let seed = 1; seed < 40; seed++) { const run = newRun(seed); assert.equal(run.kits.length, KITS); assert.equal(new Set(run.kits.map((k) => k.arm.k)).size, KITS); assert.deepEqual(whole(JSON.parse(JSON.stringify(run))), run); for (const k of run.kits) { assert.equal(k.gun.k, 'auto'); assert.equal(!!k.way + !!k.side0, 1); assert.ok(Object.values(k).every((m) => m.lv === 1)); } assert.ok(run.kits.some((k) => k.way) && run.kits.some((k) => k.side0)); choose(run, 2); assert.ok(sound(run.ship)); }
});

// a flight in the dock with these wares on the shelf and those modules on board
const shelf = (goods, on = {}, o = {}) => { const run = docked(8); Object.assign(run, { scrap: 500, ...o }); Object.assign(run.ship, { arm: mod('gun'), arm2: null, way: null, gun: mod('auto'), side0: null, side1: null, ...on }); run.shop.goods = [...goods]; return run; };
test('the dock: nothing is bought without scrap, a repair costs more every time and does not get cheaper later', () => {
  const run = docked(8); Object.assign(run, { scrap: 0, points: 0 }); for (let i = 0; i < run.shop.goods.length; i++) for (const p of places(run, run.shop.goods[i])) if (p.pay > 0) assert.equal(buy(run, i, p.nest), false); assert.equal(plusAt(run, 'arm'), false); assert.equal(restock(run), false); run.hull = 50; assert.equal(fix(run), false);
  run.scrap = 500; assert.ok(fix(run)); assert.equal(run.hull, 50 + MEND); assert.equal(run.scrap, 500 - REPAIR); assert.ok(fix(run)); assert.equal(run.scrap, 500 - REPAIR * 2 - 2); leave(run); depart(run, 0); finish(run, won(run)); assert.equal(run.fix, REPAIR + 4);
  const was = JSON.stringify(run.shop.goods), had = run.scrap; assert.ok(restock(run)); assert.equal(run.scrap, had - 4); assert.equal(run.shop.roll, 6); assert.notEqual(JSON.stringify(run.shop.goods), was);
});

test('a ware goes into a nest of its type or into the bag; what stood there is taken in part exchange with its pluses', () => {
  const run = shelf([mod('laser'), mod('ice', 2), mod('coil')], { way: mod('fire', 3, { to: 'nova' }) }); assert.deepEqual(places(run, run.shop.goods[0]).map((p) => p.nest), ['arm', 'arm2', 'bag0']); assert.deepEqual(places(run, run.shop.goods[1]).map((p) => p.nest), ['way', 'bag0']); assert.deepEqual(places(run, run.shop.goods[2]).map((p) => p.nest), ['side0', 'bag0']); assert.equal(buy(run, 0, 'way'), false);
  const had = run.scrap, old = run.ship.way; assert.ok(buy(run, 1, 'way')); assert.equal(run.scrap, had - price(mod('ice', 2)) + worth(old)); assert.deepEqual(run.ship.way, mod('ice', 2)); assert.equal(run.shop.goods.length, 2); assert.ok(buy(run, 0, 'arm2')); assert.ok(buy(run, 0, 'bag0')); assert.equal(run.ship.bag0.k, 'coil'); assert.ok(sound(run.ship));
  assert.equal(price(mod('ice', 3)) - price(mod('ice')), STEP * 2); assert.equal(price(mod('gun', 1, { trait: 'echo' })) - price(mod('gun')), FIND); for (const k of Object.keys(TYPE)) assert.ok(worth(mod(k)) < price(mod(k)), 'never sold for what it cost'); const full = shelf([mod('ice')], { bag0: mod('oil'), bag1: mod('void') }); assert.deepEqual(places(full, full.shop.goods[0]).map((p) => p.nest), ['way']);
});

test('the last arm is not sold; with the first gone the second takes its place; two places change what stands in them', () => {
  const run = shelf([], { arm2: mod('saw', 2), side0: mod('oil') }); assert.ok(sell(run, 'arm')); assert.deepEqual([run.ship.arm, run.ship.arm2], [mod('saw', 2), null]); assert.equal(sellable(run, 'arm'), false); assert.equal(sell(run, 'arm'), false); assert.equal(movable(run, 'arm', 'bag0'), false, 'nothing to strike with');
  assert.equal(move(run, 'side0', 'way'), false); assert.ok(move(run, 'side0', 'bag1')); assert.equal(run.ship.side0, null); assert.ok(run.been.includes('oil')); assert.ok(move(run, 'bag1', 'side1')); assert.equal(run.ship.side1.k, 'oil'); const two = shelf([], { arm2: mod('rail') }); assert.ok(move(two, 'arm', 'arm2')); assert.equal(two.ship.arm.k, 'rail'); assert.ok(move(two, 'arm', 'bag0')); assert.equal(two.ship.arm.k, 'gun'); assert.equal(two.ship.arm2, null);
  leave(two); assert.ok(movable(two, 'bag0', 'arm2')); assert.equal(sell(two, 'bag0'), false, 'only in the dock'); depart(two, 0); assert.equal(move(two, 'bag0', 'arm2'), false, 'not in battle');
});

test('a plus in the dock: for the points brought first, then for scrap and dearer each time; till the dock is left it is given back at the same price', () => {
  const run = shelf([], { way: mod('fire') }, { points: 1, scrap: 100 }); assert.equal(plusCost(run), 0); assert.ok(plusAt(run, 'way')); assert.equal(run.points, 0); assert.equal(plusCost(run), GROW); assert.equal(plusAt(run, 'way'), false, 'which end?'); assert.ok(plusAt(run, 'way', 'nova')); assert.equal(run.scrap, 100 - GROW); assert.equal(plusCost(run), GROW + GROWS); assert.ok(plusAt(run, 'arm')); assert.equal(run.scrap, 100 - GROW * 2 - GROWS);
  assert.ok(minusAt(run, 'arm') && minusAt(run, 'way') && minusAt(run, 'way')); assert.equal(minusAt(run, 'way'), false); assert.deepEqual([run.scrap, run.points, run.ship.way], [100, 1, mod('fire')]); plusAt(run, 'arm'); leave(run); assert.equal(plusAt(run, 'arm'), false); assert.equal(minusAt(run, 'arm'), false);
  // a grown module put away into the bag: the plus goes with it, and the saved flight is still a flight
  const c = shelf([], {}, { points: 1 }); assert.ok(plusAt(c, 'gun')); assert.ok(move(c, 'gun', 'bag0')); assert.deepEqual(c.shop.added, ['bag0']); assert.deepEqual(whole(JSON.parse(JSON.stringify(c))), c); assert.ok(minusAt(c, 'bag0')); assert.equal(c.points, 1);
  // no scrap is made out of nothing: a plus put on, the module sold and bought anew
  const b = shelf([], { hull: mod('edge') }, { points: 0, scrap: 100 }); assert.ok(plusAt(b, 'hull')); assert.ok(sell(b, 'hull')); assert.ok(b.scrap <= 100 - GROW + worth(mod('edge', 2))); assert.ok(GROW > STEP); assert.equal(minusAt(b, 'hull'), false);
});

test('a flight knows a part of all modules; the dock sells five, the type the map has promised among them, and later they come grown', () => {
  const met = new Set(), grown = [[], [], []]; let odd = 0; for (let seed = 1; seed < 40; seed++) {
    const run = flight(seed), own = run.pool; own.forEach((k) => met.add(k)); assert.equal(new Set(own).size, own.length);
    for (let hop = 0; hop < HOPS - 1; hop++) {
      const s = run.stops[hop % run.stops.length]; assert.ok(TYPES.includes(s.sells)); depart(run, hop % run.stops.length); finish(run, won(run)); const l = run.shop.goods; assert.equal(l.length, SHELF); assert.equal(new Set(l.map((m) => m.k)).size, SHELF); assert.ok(l.every((m) => own.includes(m.k))); assert.ok(l.some((m) => TYPE[m.k] === s.sells), `promised ${s.sells}`); assert.ok(l.some((m) => ['arm', 'way'].includes(TYPE[m.k])));
      for (const m of l) { grown[Math.floor(hop / 3)].push(m.lv); if (m.trait) odd++; assert.ok(m.lv <= topOf(m.k)); } assert.deepEqual(whole(JSON.parse(JSON.stringify(run))), run); leave(run);
    }
  }
  assert.equal(met.size, Object.keys(TYPE).length); assert.ok(odd > 20); const mean = grown.map((l) => l.reduce((a, b) => a + b, 0) / l.length); assert.equal(mean[0], 1); assert.ok(mean[1] > 1.8 && mean[2] > mean[1] + 0.4, mean.join(' '));
});

test('a flight saved before 0.25 goes on: its cards and modules make a ship, what finds no place comes back as scrap', () => {
  const old = { ...docked(2), v: 2, bays: ['frost', 'coil'], mods: ['echo', 'keg', 'near', 'edge'], spare: true, cards: ['arm.gun', 'way.ice', 'bay.0', 'gun.twin', 'frost.hail', 'blow.wide', 'mix.saw', 'wall.armor'] }; for (const k of ['ship', 'points', 'kits', 'pool', 'been']) delete old[k]; old.shop = { mods: ['pull'], roll: 4, n: 0 };
  const run = whole(JSON.parse(JSON.stringify(old))); assert.equal(run.v, 3); assert.deepEqual(run.ship.arm, { k: 'gun', lv: 3, to: 'wide', trait: 'echo' }); assert.equal(run.ship.arm2.k, 'saw'); assert.equal(run.ship.side0.lv, 2); assert.deepEqual([run.ship.side1.k, run.ship.gun.k, run.ship.hull.k, run.ship.hold.k], ['coil', 'near', 'edge', 'keg']); assert.equal(run.scrap, old.scrap + 20); assert.equal(run.shop.goods.length, SHELF); assert.equal(run.cards, undefined);
  assert.deepEqual(whole(JSON.parse(JSON.stringify(run))), run); assert.ok(leave(run)); depart(run, 0); assert.ok(makeBattle(battleOf(run)).sides.every(Boolean));
  const first = whole(JSON.parse(JSON.stringify({ ...old, v: 1, bays: undefined, mods: ['refill', 'tandem', 'pull'], cards: ['way.fire', 'side.oil', 'side.oil', 'rocket.nuke'] }))); assert.deepEqual(first.ship.arm, { k: 'rocket', lv: 3, to: 'wide', trait: 'pull' }); assert.equal(first.ship.hold.k, 'keg'); assert.equal(first.ship.side0.lv, 2);
});

test('greed doubles the scrap and takes the repair away, from the bag it only spoils the repair', () => {
  const go = (ship, wall) => { const run = flight(6); Object.assign(run.ship, ship); depart(run, 0); finish(run, won(run, 'won', wall)); return run; }, a = go({}, 100), b = go({ hold: mod('greed') }, 40), c = go({ bag0: mod('greed') }, 40); assert.equal(b.got, a.got * 2); assert.equal(c.got, a.got); for (const r of [b, c]) { assert.equal(r.hull, 40 + (r.stop.gift === 'fix' ? FIX : 0), 'nothing is patched'); r.scrap = 100; assert.equal(fix(r), false); }
});

test('a saved flight comes back as it was, a spoiled one is dropped', () => {
  for (const run of [newRun(2), flight(2), docked(2)]) assert.deepEqual(whole(JSON.parse(JSON.stringify(run))), run);
  const f = flight(2); depart(f, 0); assert.ok(whole(JSON.parse(JSON.stringify(f)))); const on = (o) => ({ ...flight(2), ship: { ...flight(2).ship, ...o } });
  for (const bad of [null, 1, {}, { ...flight(2), hop: 9 }, { ...flight(2), hull: 0 }, { ...flight(2), ship: null }, on({ arm: null }), on({ arm: { k: 'no.such', lv: 1 } }), on({ way: mod('gun') }), on({ way: mod('fire', 3) }), on({ way: mod('fire', 4, { to: 'nova' }) }), on({ gun: mod('auto', 2, { to: 'boom' }) }), on({ hull: mod('edge', 1, { trait: 'echo' }) }), { ...flight(2), pool: null }, { ...flight(2), v: 4 }, { ...flight(2), points: -1 }, { ...flight(2), at: 'dock' }, { ...flight(2), stops: null }, { ...newRun(2), kits: [] }]) assert.equal(whole(bad), null, JSON.stringify(bad)?.slice(0, 300));
});

test('whole flights with bots come to an end, and sense goes further than chance', () => {
  let wise = 0, blind = 0; for (let seed = 1; seed <= 5; seed++) { wise += fly(seed, 1).run.path.length; blind += fly(seed, 1, { fight: 'mess', wise: false }).run.path.length; } assert.ok(wise > blind, `${wise} stops against ${blind}`);
});

test('everything on the way has its words', () => {
  for (const k of TYPES) assert.ok(en[`type.${k}`] && en[`type.${k}.d`], k); for (const k of KINGS) assert.ok(en[`king.${k}`] && en[`king.${k}.d`], k); for (const k of ARENAS) assert.ok(en[`arena.${k}`] && en[`arena.${k}.d`], k); assert.ok(en['arena.space']); for (const k of KINDS) assert.ok(en[`kind.${k}`] && en[`kind.${k}.d`] && en[`hint.${k}`], k); for (const k of Object.values(LEADS)) assert.ok(en[`foe.${k}`] && en[`foe.${k}.d`] && en[`hint.${k}`], k); for (const k of [...threats(9), 'boss']) assert.ok(en[`foe.${k}`], k);
});

test('a pylon saved before it had branches gives its pluses back', () => {
  const r = newRun(5); choose(r, 0); r.ship.side0 = mod('pylon', 3); r.ship.bag0 = mod('pylon', 2); const n = r.points, w = whole(JSON.parse(JSON.stringify(r))); assert.ok(w); assert.deepEqual([w.ship.side0, w.ship.bag0, w.points], [mod('pylon'), mod('pylon'), n + 3]); assert.deepEqual(whole(JSON.parse(JSON.stringify(w))), w);
  r.at = 'dock'; r.shop = { ...w.shop, goods: [], roll: 2, n: 0, plus: 0, added: ['side0'] }; const d = whole(JSON.parse(JSON.stringify(r))); assert.ok(d); assert.deepEqual(d.shop.added, [], 'nothing left there to take back');
});
