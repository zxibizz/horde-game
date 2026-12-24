// The battle's rules, with no pictures: node --test test/battle.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeBattle, PLAYERS, COME, KIND, KINDS, HEART, MID, GRADES, HAUL, TUNE } from '../public/battle.js';
import { SIDES, WAYS, ENDS, ARMS, TYPE, TYPES, KINDS_OF, NESTS, forkOf, BRANCH, GOLD, TRAITS, topOf, bare, mod as part, next, growing, plus, minus, makeDeck, shipOf, sound, wordsOf, nameOf, branchOf, goldOf } from '../public/ship.js';
import en from '../public/lang/en.js';

const run = (S, who, till = 30 * 600) => { const seen = []; let i = 0; for (; i < till && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS[who](S); S.step(); seen.push(...S.ev.splice(0)); } return seen; };
const until = (S, ok, who = 'plan') => { for (let i = 0; i < 30 * 400 && !S.over && !ok(S); i++) { if (S.pause) PLAYERS[who](S); S.step(); } };

test('the same seed is the same battle', () => {
  const a = makeBattle({ seed: 7 }), b = makeBattle({ seed: 7 }); run(a, 'good', 3000); run(b, 'good', 3000);
  assert.deepEqual([a.t, a.kills, a.wall, a.taken, a.e.length], [b.t, b.kills, b.wall, b.taken, b.e.length]);
});

test('a battle ends at every stop of every stage, gives its levels, and its numbers stay numbers', () => {
  for (let grade = 1; grade <= GRADES; grade++) for (const hop of [0, 3, 5]) {
    const S = makeBattle({ seed: grade, grade, stop: { hop, arena: hop % 2 ? 'lava' : 'valley', threat: 'runner', danger: 2, king: hop === 5 ? 'mute' : null } }); run(S, 'good', 30 * 400);
    assert.ok(S.over, `stage ${grade}, stop ${hop} goes on after six minutes`); assert.ok(S.up <= TUNE.cards[hop], `${S.up} levels`); if (S.over === 'won') assert.ok(S.up >= 1, 'no level at all');
    for (const v of [S.wall, S.t, S.stat.all, ...Object.values(S.stat.by)]) assert.ok(Number.isFinite(v));
  }
});

test('the blow is that of his arm, and only when it is ready', () => {
  for (const k of ARMS) { const S = makeBattle({ seed: 3, cards: [`arm.${k}`] }); for (let n = 0; n < 2; n++) {
    until(S, () => S.charge >= 1 && !S.pause); S.ev.length = 0; S.tap(195, 250); assert.equal(S.ev.find((o) => o.type === 'strike')?.k, k); assert.ok(S.charge < 1);
    S.ev.length = 0; S.tap(195, 250); assert.ok(!S.ev.some((o) => o.type === 'strike'), 'not ready: no blow');
  } }
});

test('a level gives a plus: the battle waits, the plus goes wherever the player wants, and till the ship is closed it can be taken back', () => {
  const S = makeBattle({ seed: 9, cards: ['arm.gun', 'way.fire', 'side.oil'] }); assert.equal(S.pause, null, 'nothing to choose before the first wave'); assert.equal(S.plus('arm'), false, 'no point yet');
  for (let i = 0; i < 30 * 200 && !S.pause; i++) { S.wall = 100; S.step(); } assert.equal(S.pause, 'ship'); assert.equal(S.points, 1); const t = S.t; S.step(); assert.equal(S.t, t, 'it waits');
  assert.equal(S.plus('hull'), false, 'an empty nest does not grow'); assert.ok(S.plus('arm')); assert.equal(S.points, 0); assert.equal(S.plus('way'), false); assert.ok(S.minus('arm')); assert.equal(S.minus('arm'), false, 'only what was put just now'); assert.ok(S.plus('way')); assert.equal(S.deck.lv('way.fire'), 1, 'not settled yet');
  assert.ok(S.close()); assert.equal(S.deck.lv('way.fire'), 2); assert.deepEqual(S.taken, ['fire:2']); assert.equal(S.pause, null); S.step(); assert.ok(S.t > t);
  const L = makeBattle({ seed: 9, cards: ['arm.gun'], points: 2 }); assert.equal(L.close(), false, 'what is not spent stays'); assert.equal(L.points, 2); assert.ok(L.plus('arm') && !L.plus('arm') && !L.plus('arm', 'chain') && L.plus('arm', 'burst')); L.close(); assert.equal(L.deck.lv('blow.burst'), 1);
});

test('modules grow to their end and no further, a fork is taken once, and there is one summit on a ship', () => {
  for (let seed = 1; seed <= 60; seed++) {
    let r = seed; const R = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647, one = (l) => l[Math.floor(R() * l.length)], S = bare(); for (const n of NESTS) S[n] = part(one(KINDS_OF[n.replace(/\d$/, '')])); if (S.side1.k === S.side0.k) S.side1 = null; assert.ok(sound(S)); let i = 0;
    for (; i < 60; i++) { const l = growing(S); if (!l.length) break; const n = one(l), q = next(S, n); if (q.fork) { assert.equal(q.lv, forkOf(S[n].k)); assert.equal(plus(S, n), false, 'which branch?'); assert.equal(plus(S, n, 'no.such'), false); } const was = JSON.stringify(S); assert.ok(plus(S, n, q.fork ? one(q.fork) : null)); assert.ok(minus(S, n)); assert.equal(JSON.stringify(S), was); plus(S, n, q.fork ? one(q.fork) : null); assert.ok(sound(S)); }
    assert.ok(i < 60); for (const n of NESTS) if (S[n]) { assert.equal(S[n].lv, topOf(S[n].k)); assert.equal(!!S[n].to, !!BRANCH[S[n].k]); } const gold = NESTS.filter((n) => S[n]?.gold); assert.ok(gold.length <= 1); if (gold[0]) assert.ok([S.side0, S.side1].some((m) => m?.k === GOLD[goldOf(S[gold[0]])].side && m.lv >= 2));
  }
});

test('the third level of an element is a fork: one end closes the other, a summit is dark while its helper is away', () => {
  for (const w of WAYS) for (const e of ENDS[w]) {
    const S = { ...bare(), arm: part('gun'), way: part(w, 2) }, d = makeDeck(S); assert.deepEqual(next(S, 'way').fork, ENDS[w]); plus(S, 'way', e); d.read(); assert.equal(d.end, e); assert.equal(d.lv(`way.${w}`), 3); assert.ok(d.has(`end.${e}`) && !d.has(`end.${ENDS[w].find((q) => q !== e)}`));
    assert.equal(next(S, 'way').need, GOLD[w].side); assert.equal(plus(S, 'way'), false); S.side0 = part(GOLD[w].side, 2); assert.ok(plus(S, 'way')); d.read(); assert.equal(d.top, `gold.${w}`); assert.equal(next(S, 'way'), null); S.side0 = null; d.read(); assert.equal(d.top, null);
  }
  // one summit on a ship, wherever it lies: put into the bag it does not free the place for another
  const B = { ...bare(), arm: part('gun'), gun: part('auto', 5, { to: 'boom' }), side0: part('turret', 2), bag0: part('fire', 3, { to: 'nova', gold: true }) }; assert.equal(next(B, 'gun'), null); B.bag0 = null; assert.equal(next(B, 'gun').gold, 'gun');
  for (const w of WAYS) { const S = makeBattle({ seed: 2, cards: ['arm.gun', `way.${w}`, `way.${w}`, `way.${w}`] }); assert.equal(S.deck.end, ENDS[w][0]); }
});

test('a tap on a barrel is free', () => {
  const S = makeBattle({ seed: 3 }); until(S, () => S.charge >= 1 && !S.pause && S.props.length); const p = S.props[0], n = S.props.length;
  S.tap(p.x, p.y); assert.equal(S.charge >= 1, true); for (let i = 0; i < 30; i++) S.step(); assert.ok(S.props.length < n || !S.props.includes(p));
});

test('every kind arrives in its own way, and nobody is hit before he is there', () => {
  assert.deepEqual(Object.keys(COME).sort(), Object.keys(KIND).sort()); const hows = new Set();
  for (const [hop, threat] of [[2, 'mole'], [3, 'bomber'], [5, 'boss']]) for (let i = 0, S = makeBattle({ seed: 2, stop: { hop, threat, king: hop === 5 ? 'ash' : null } }); i < 30 * 200 && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); for (const e of S.e) if (e.come > 0 && !e.dead) { hows.add(e.how); assert.equal(e.hp, e.max, `${e.k} is hurt on his way in`); } S.ev.length = 0; }
  assert.ok(hows.size >= 5, [...hows].join(' '));
});

test('every module and every level of it has its words', () => {
  const need = (k) => assert.ok(en[k], k), all = Object.keys(TYPE);
  for (const k of all) { need(nameOf(k)); const tos = BRANCH[k] || [null]; for (const nest of TYPE[k] === 'arm' ? ['arm', 'arm2'] : [null]) for (let lv = 1; lv <= topOf(k); lv++) for (const to of lv >= forkOf(k) ? tos : [null]) wordsOf(part(k, lv, to ? { to } : {}), nest).forEach(need); for (const to of BRANCH[k] || []) need(branchOf(k, to)); }
  for (const k of TRAITS) { need(`mod.${k}`); need(`mod.${k}.d`); } for (const k of Object.keys(GOLD)) { need(`c.gold.${k}`); need(`c.gold.${k}.d`); } for (const k of SIDES) need(`who.${k}`); need('c.mix.pure.1');
});

test('an old list of cards becomes a ship', () => {
  const S = shipOf(['arm.saw', 'mix.pure', 'way.ice', 'way.ice', 'end.zero', 'blow.back', 'blow.back', 'hero.quick', 'gun.twin', 'gun.crit', 'side.oil', 'side.oil', 'side.coil', 'side.void', 'wall.armor'], ['echo', 'near', 'edge', 'greed']); assert.ok(sound(S));
  assert.deepEqual(S.arm, { k: 'saw', lv: 4, to: 'back', trait: 'echo' }); assert.equal(S.arm2.k, 'saw'); assert.deepEqual(S.way, { k: 'ice', lv: 3, to: 'zero' }); assert.deepEqual(S.gun, { k: 'near', lv: 3, to: 'crit' }); assert.deepEqual([S.side0, S.side1], [{ k: 'oil', lv: 2 }, { k: 'coil', lv: 1 }]); assert.deepEqual(S.hull, { k: 'edge', lv: 2 }); assert.equal(S.hold.k, 'greed'); assert.ok(sound(shipOf([])));
});

test('an arena, a module and a habit of the king change the rules', () => {
  const at = (o) => makeBattle({ seed: 4, cards: ['way.fire', 'side.oil', 'gun.twin'], ...o }), all = (S, who = 'good') => run(S, who, 30 * 60);
  assert.ok(all(at({ stop: { hop: 1, arena: 'lava', threat: 'runner', danger: 1 } })).some((e) => e.type === 'vent')); assert.ok(!all(at({ stop: { hop: 1, threat: 'runner', danger: 1 } })).some((e) => e.type === 'vent'));
  const F = at({ mods: ['flood'], stop: { hop: 1, threat: 'runner', danger: 1 } }); all(F); assert.ok(F.bridges.every((b) => b.down > 0));
  assert.ok(all(at({ stop: { hop: 5, threat: 'boss', king: 'mute', danger: 1 } })).some((e) => e.type === 'mute')); assert.ok(all(at({ mods: ['pull'], stop: { hop: 1, threat: 'runner', danger: 1 } })).some((e) => e.type === 'hole'));
  const B = at({ hull: 41, stop: { hop: 1, threat: 'runner', danger: 1 } }); assert.equal(B.wall, 41); assert.equal(B.deck.way, 'fire'); assert.equal(B.pause, null);
});

test('the Glutton swallows most of the blow of any arm; a silent king stops the second lines too', () => {
  const boss = (king, o = {}) => { const S = makeBattle({ seed: 4, cards: ['arm.rocket', 'way.fire'], ...o, stop: { hop: 5, threat: 'boss', king, danger: 1 } }); until(S, () => S.boss && !(S.boss.come > 0) && S.boss.y < 440); return S; };
  for (const k of ARMS) {
    const pain = (king) => { const S = boss(king, { cards: [`arm.${k}`, 'way.ice'] }), b = S.boss; assert.ok(b); for (const e of S.e) if (e !== b) e.dead = 1; Object.assign(b, { plates: 0, dome: 0, hp: 1e6, max: 1e6 }); S.shots.length = 0; S.charge = 1; S.hero.cd = 1e9; S.stat.by = {}; S.tap(b.x, b.y); let ate = 0; for (let i = 0; i < 20; i++) { S.hero.cd = 1e9; S.step(); ate += S.ev.splice(0).filter((e) => e.type === 'eaten').length; } return [S.stat.by[k], ate]; };
    const [a, n] = pain('maw'), [b, m] = pain('mute'); assert.ok(n >= 1 && m === 0, `${k}: eaten ${n}, ${m}`); assert.ok(a > 0 && a < b * 0.6, `${k}: ${a} of ${b}`);
  }
  const M = boss('mute', { cards: ['way.volt', 'side.coil', 'coil.ball', 'coil.ball'] }); M.zones.length = 0; M.mute = M.t + 60; for (let i = 0; i < 30 * 12 && !M.over; i++) { if (M.pause) PLAYERS.plan(M); M.mute = M.t + 60; M.step(); assert.ok(!M.zones.some((z) => z.k === 'spark')); }
});

const OWN = ['way.fire', 'gun.twin', 'gun.twin', 'side.oil', 'gun.boom', 'side.pylon'], odd = (kind, o = {}) => makeBattle({ seed: 4, cards: OWN, ...o, stop: { hop: 1, threat: 'runner', danger: 1, kind, arena: kind === 'rush' ? 'space' : 'valley' } });
test('every kind of battle is won by a sensible player and lost by an idle one', () => {
  for (const kind of KINDS.filter((k) => k !== 'raid')) {
    const S = odd(kind); run(S, 'good'); assert.equal(S.over, 'won', kind); assert.ok(S.t > (kind === 'duel' ? 8 : 20) && S.t < 200, `${kind} ${S.t}`);
    const L = odd(kind, { cards: ['way.fire'], hull: 20 }); for (let i = 0; i < 30 * 200 && !L.over; i++) { L.hero.cd = 1e9; if (L.pause) L.close(); L.step(); } assert.equal(L.over, 'lost', `${kind}: nobody shoots`);
  }
});

test('those who shoot from afar cost hull till they are dead, and a big blow spoils their aim', () => {
  const S = odd('ring', { cards: ['arm.rocket', 'way.fire'] }), seen = []; for (let i = 0; i < 30 * 40 && !S.over; i++) { S.hero.cd = 1e9; if (S.pause) S.close(); S.step(); seen.push(...S.ev.splice(0)); }
  assert.ok(seen.some((e) => e.type === 'spit' && e.k === 'saucer')); assert.ok(seen.filter((e) => e.type === 'hurt' || e.type === 'ward').length);
  const e = S.e.find((p) => p.k === 'saucer' && !p.dead && !(p.come > 0) && S.far(p) < 330) || S.e.find((p) => p.k === 'saucer' && !p.dead); assert.ok(e); e.hp = e.max = 1e6; e.come = 0; e.load = 0.5; S.charge = 1; S.tap(e.x, e.y); for (let i = 0; i < 40 && e.load < 1; i++) { S.step(); if (e.load < 0.05) break; } assert.ok(e.load > 1, `load ${e.load}`);
});

test('the ship is not lost at one stroke: twice it throws everybody back', () => {
  const S = odd(undefined, { cards: ['way.fire'] }), seen = []; for (let i = 0; i < 30 * 300 && !S.over; i++) { S.hero.cd = 1e9; if (S.pause) S.close(); S.step(); seen.push(...S.ev.splice(0).map((e) => ({ ...e, at: S.t }))); }
  assert.equal(S.over, 'lost'); const b = seen.filter((e) => e.type === 'breach'); assert.equal(b.length, 2); assert.ok(S.t - seen.find((e) => e.type === 'hurt').at > 20, 'there is time to do something');
  const count = (o, heal) => { const B = odd(undefined, { cards: ['way.fire'], ...o }); let n = 0; for (let i = 0; i < 30 * 300 && !B.over; i++) { B.hero.cd = 1e9; if (B.pause) B.close(); B.step(); n += B.ev.splice(0).filter((e) => e.type === 'breach').length; if (heal && n === 2 && B.t < 200 && B.wall < 25) B.wall = 65; } return n; };
  assert.equal(count({}, true), 2, 'mending does not load it again'); assert.equal(count({ hull: 50 }), 1); assert.equal(count({ hull: 20 }), 0);
});

test('a wagon sheds one scrap with every plate; when it goes down it gives the rest, when it gets away it keeps only what is left', () => {
  let shed = 0, part = 0;
  for (let seed = 1; seed < 5; seed++) {
    const S = odd('raid', { seed }), seen = run(S, 'good'), loot = seen.filter((e) => e.type === 'loot'), plates = seen.filter((e) => e.type === 'plate' && KIND[e.k].loot);
    assert.deepEqual(loot.filter((e) => !e.all).map((e) => e.n), plates.map(() => 1)); shed += plates.length;
    for (const e of loot) if (e.all) assert.ok(e.n > 0 && e.n <= e.all); part += loot.filter((e) => e.all && e.n < e.all).length; assert.equal(S.loot + S.lost, HAUL);
  }
  assert.ok(shed > 3 && part > 0, `${shed} ${part}`);
});
test('a raid cannot be lost, but whoever only looks on gets nothing; every wagon is either taken or gone', () => {
  for (let seed = 1; seed <= 4; seed++) {
    const S = odd('raid', { seed }), seen = run(S, 'good'), sum = (t) => seen.filter((e) => e.type === t).reduce((n, e) => n + e.n, 0);
    assert.equal(S.over, 'won'); assert.ok(S.loot > 0); assert.equal(S.loot + S.lost, HAUL); assert.equal(sum('loot'), S.loot); assert.equal(sum('fled'), S.lost); assert.ok(!S.e.some((e) => !e.dead));
  }
  const L = odd('raid', { cards: ['way.fire'], hull: 20 }); for (let i = 0; i < 30 * 200 && !L.over; i++) { L.hero.cd = 1e9; if (L.pause) L.close(); L.step(); } assert.equal(L.over, 'won'); assert.equal(L.loot, 0); assert.equal(L.lost, HAUL);
});

test('the wagons keep to their roads, whatever pushes them and whoever comes the other way', () => {
  const S = odd('raid', { cards: ['arm.grav', ...OWN] }), was = new Map(); let both = 0;
  for (let i = 0; i < 30 * 200 && !S.over; i++) {
    if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); S.ev.length = 0; const ways = new Set();
    for (const e of S.e) if (!e.dead) { ways.add(e.way); if (KIND[e.k].loot) { assert.ok(e.y >= 50 && e.y <= 440, `${e.k} ${e.y}`); if (was.has(e)) assert.ok((e.x - was.get(e)) * e.way > -8, 'a wagon goes back'); was.set(e, e.x); } }
    if (ways.has(1) && ways.has(-1)) both++;
  }
  assert.ok(was.size && both, `${was.size} ${both}`);
});

test('the ace of a duel: a blow while he loads breaks the beam off, left alone he hits the ship', () => {
  const met = () => { const S = odd('duel', { cards: ['arm.rocket', ...OWN] }); until(S, () => S.boss?.aim > 0.9 && S.boss.aim < 1.2 && !S.pause); assert.equal(S.boss.k, 'ace'); S.ev.length = 0; return S; };
  const wait = (S) => { const seen = []; for (let i = 0; i < 30 * 3; i++) { if (S.pause) S.close(); S.charge = 0; S.step(); seen.push(...S.ev.splice(0)); } return seen; };
  const A = met(); A.charge = 1; A.tap(A.boss.x, A.boss.y); const a = wait(A); assert.ok(a.some((e) => e.type === 'foiled')); assert.ok(!a.some((e) => e.type === 'lance'));
  const B = met(), had = B.wall, b = wait(B); assert.ok(b.some((e) => e.type === 'lance')); assert.ok(B.wall < had);
});

test('the glacier cools and has no bridges, the swamp smears with oil', () => {
  const at = (arena) => { const S = makeBattle({ seed: 4, cards: ['way.volt'], stop: { hop: 1, threat: 'runner', danger: 1, arena } }), seen = { chill: 0, oil: 0 }; for (let i = 0; i < 30 * 60 && !S.over; i++) { if (S.pause) S.close(); S.step(); S.ev.length = 0; for (const e of S.e) { if (e.cold > 0 || e.chill > 0) seen.chill++; if (e.oil > 0) seen.oil++; } } return seen; };
  const [v, i, s] = ['valley', 'ice', 'swamp'].map(at); assert.ok(i.chill > v.chill, `${i.chill} ${v.chill}`); assert.ok(s.oil > v.oil, `${s.oil} ${v.oil}`);
});

test('one held far off for ever, with a gun that strikes only up close, does not keep the battle from ending', () => {
  const cards = 'arm.rocket,way.ice,way.ice,way.ice,gun.pierce,gun.pierce,gun.pierce,side.frost,side.frost,gold.ice,side.frost,mix.grav,side.oil,side.oil,side.oil,hero.quick,hero.quick,hero.quick'.split(',');
  for (const seed of [1, 2]) { const S = makeBattle({ seed, cards, mods: ['echo', 'close', 'pull', 'blood', 'near'], stop: { hop: 6, arena: 'swamp', threat: 'troll', danger: 3 } }); run(S, 'good', 30 * 240); assert.ok(S.over, `goes on after four minutes: ${S.e.map((e) => e.k)}`); }
});

test('without bridges: over the ice they come wet, as where there is no river', () => {
  const wet = (mods) => { const S = makeBattle({ seed: 4, cards: ['way.volt'], mods, stop: { hop: 1, threat: 'runner', danger: 1, arena: 'ice' } }); let n = 0; for (let i = 0; i < 300; i++) { if (S.pause) S.close(); S.step(); S.ev.length = 0; n += S.e.filter((e) => e.wet > 0).length; } return n; };
  assert.ok(wet(['flood']) > 0); assert.equal(wet([]), 0);
});

test('a rush ends with a jump, whoever is still alive, and stones break', () => {
  const S = odd('rush'), seen = run(S, 'good'); assert.ok(seen.some((e) => e.type === 'jump')); assert.ok(S.wall > 0 && !S.e.some((e) => !e.dead)); assert.ok(!seen.some((e) => e.k === 'mole' && e.type === 'came'));
  assert.ok(seen.some((e) => e.type === 'dead' && e.k === 'rock') && seen.some((e) => e.type === 'dead' && e.k === 'boulder'));
});

test('at the beacon they come from above and from below, and shots go both ways', () => {
  const S = odd('ring'); assert.equal(S.oy, HEART); let up = 0, down = 0, shots = 0; for (let i = 0; i < 30 * 90 && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); S.ev.length = 0; for (const e of S.e) if (e.y > HEART + 60) up++; else if (e.y < HEART - 60) down++; if (S.shots.some((s) => s.vy < 0)) shots++; }
  assert.ok(up && down && shots, `${up} ${down} ${shots}`); assert.equal(S.far({ x: MID, y: HEART }), 0);
});

test('nests hatch until the last one is destroyed', () => {
  const S = odd('nest'); assert.equal(S.e.filter((e) => e.k === 'nest').length, 3); const seen = run(S, 'good'), dead = seen.filter((e) => e.type === 'nestdead'); assert.equal(dead.length, 3); assert.ok(seen.some((e) => e.type === 'hatch')); assert.equal(S.over, 'won');
});

test('up close only: nests are shot from afar all the same, without the extra force; nothing falls apart after the jump', () => {
  const S = odd('nest', { mods: ['near'] }), n = S.e.filter((e) => e.k === 'nest'); for (let i = 0; i < 30 * 6; i++) { if (S.pause) S.close(); S.charge = 0; for (const h of S.sides) if (h) h.cd = 1e9; S.step(); } assert.ok(n.some((e) => e.hp < e.max));
  const J = odd('rush'); run(J, 'good'); for (let i = 0; i < 60; i++) J.step(); assert.ok(!J.e.some((e) => !e.dead));
});

test('the ray that never stops sweeps both ways at the beacon', () => {
  const S = odd('ring', { cards: ['way.ice', 'side.pylon', 'side.pylon', 'side.pylon', 'gun.pierce', 'gun.pierce', 'gun.pierce', 'gold.ray'] }), a = new Set(); for (let i = 0; i < 30 * 12 && !S.over; i++) { if (S.pause) S.close(); S.wall = 100; S.step(); for (const z of S.zones) if (z.k === 'sweep') a.add(Math.sin(z.a) > 0); } assert.equal(a.size, 2);
});

test('the dome over the beacon takes the first blows, breaks, and comes back; the ship has none', () => {
  assert.equal(odd('nest').guard, 0); const S = odd('ring', { cards: ['way.fire'] }), seen = []; let broke = 0, back = 0;
  for (let i = 0; i < 30 * 120 && !back && !S.over; i++) { if (S.pause) S.close(); S.hero.cd = 1e9; if (broke) { S.wall = 100; for (const e of S.e) if (S.far(e) < 200) e.hp = 0.001; } S.step(); for (const e of S.ev.splice(0)) { seen.push(e.type); if (e.type === 'wardoff') broke = S.t; if (e.type === 'wardon') back = S.t; } if (!broke) assert.equal(S.wall, 100); }
  assert.ok(seen.includes('ward') && broke, 'broken'); assert.ok(back - broke >= 12, `${broke} ${back}`); assert.ok(S.guard > 0);
});

test('shots that miss leave the field on every side', () => {
  const S = odd('ring'); for (let i = 0; i < 30 * 60 && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); S.ev.length = 0; for (const s of S.shots) assert.ok(s.t <= 0 || s.y > S.box.b - 60 && s.y < S.box.t + 60 && s.x > S.box.l - 60 && s.x < S.box.r + 60, `${s.x} ${s.y}`); }
});

// the modules of 0.24, each with the hero silent and only those put there
const mod = (mods, foes, cards = ['arm.rocket', 'way.ice'], stop = {}) => {
  const S = makeBattle({ seed: 4, cards: [...cards, 'side.turret'], mods, stop: { hop: 1, threat: 'runner', danger: 1, ...stop } }); for (let i = 0; i < 900 && S.e.filter((e) => !(e.come > 0)).length < foes.length; i++) { hush(S); S.wall = 100; S.step(); }
  const l = S.e.filter((e) => !(e.come > 0)).slice(0, foes.length); for (const e of S.e) if (!l.includes(e)) e.dead = 1; l.forEach((e, i) => { const [x, y, hp = 1e6, k = 'goblin'] = foes[i]; Object.assign(e, { k, x, y, hp, max: hp, r: 14, ice: 0, chill: 0, plates: 0, dig: 0 }); }); S.props.length = S.zones.length = S.shots.length = S.ev.length = 0; S.charge = 1; return [S, l];
}, hush = (S) => { S.hero.cd = 1e9; for (const h of S.sides) if (h) h.cd = 1e9; }, wait = (S, t) => { const l = []; for (let i = 0; i < 30 * t && !S.over; i++) { if (S.pause) S.close(); hush(S); S.step(); l.push(...S.ev.splice(0)); } return l; };

test('every third blow is far wider, the two before it are not', () => {
  const reach = (mods) => { const [S, l] = mod(mods, [[195, 250], [195, 380]]), out = []; for (let i = 0; i < 3; i++) { Object.assign(l[0], { x: 195, y: 250, hp: 1e6 }); Object.assign(l[1], { x: 195, y: 380, hp: 1e6 }); S.charge = 1; S.tap(195, 250); wait(S, 0.6); out.push(l[1].hp < 1e6); wait(S, 1); } return out; };
  assert.deepEqual(reach(['third']), [false, false, true]); assert.deepEqual(reach([]), [false, false, false]);
});

test('a blow that kills six is ready again at once, but not twice in a row', () => {
  const six = Array.from({ length: 7 }, (_, i) => [180 + (i % 4) * 10, 245 + Math.floor(i / 4) * 10, 1]), go = (mods, n) => { const [S] = mod(mods, six.slice(0, n)); S.tap(195, 250); return [wait(S, 0.8).some((e) => e.type === 'execute'), S]; };
  assert.equal(go(['kill'], TUNE.kill)[0], true); assert.equal(go(['kill'], TUNE.kill - 1)[0], false); assert.equal(go([], 7)[0], false); const S = go(['kill'], 7)[1]; assert.ok(S.charge >= 1); assert.equal(S.freed, 1); S.tap(195, 250); assert.equal(S.freed, 0);
});

test('the pendulum swings by itself from side to side and goes through several', () => {
  const S = makeBattle({ seed: 4, cards: ['arm.rocket', 'way.ice', 'side.turret'], mods: ['sway'], stop: { hop: 1, threat: 'runner', danger: 1 } }), a = []; let deep = 0; for (let i = 0; i < 30 * 20 && !S.over; i++) { if (S.pause) S.close(); S.step(); S.ev.length = 0; for (const s of S.shots) if (s.src === 'gun' && !s.met) { s.met = 1; a.push(s.vx); deep = Math.max(deep, s.pierce); } }
  assert.ok(a.some((v) => v > 150) && a.some((v) => v < -150), 'both edges'); assert.ok(S.stat.by.gun > 0 && deep === 2);
});

test('a flier shot down falls into the crowd and blows up there', () => {
  const pain = (mods) => { const [S, l] = mod(mods, [[60, 420, 1, 'saucer'], [250, 200], [262, 205]]); S.tap(60, 420); wait(S, 1); return 1e6 - l[1].hp; }; assert.equal(pain([]), 0); assert.ok(pain(['flak']) > 0);
});

test('hull lost sets the angry plating off; a mirror sends the first shots back', () => {
  const far = { hop: 1, threat: 'runner', danger: 1, kind: 'ring' }, all = (mods) => { const S = makeBattle({ seed: 4, cards: ['arm.rocket', 'way.ice', 'side.turret'], mods, stop: far }), seen = []; for (let i = 0; i < 30 * 150 && !S.over; i++) { S.hero.cd = 1e9; if (S.pause) S.close(); S.guard = 0; if (S.wall < 60) S.wall = 100; S.step(); seen.push(...S.ev.splice(0).map((e) => e.type)); } return (t) => seen.filter((v) => v === t).length; };
  const plain = all([]), plate = all(['plate']), mirror = all(['mirror']); assert.equal(plain('plating') + plain('back'), 0); assert.ok(plate('plating') >= 1); assert.equal(mirror('back'), TUNE.mirror);
});

test('kegs come from the sky by themselves and go off in the crowd', () => {
  const n = (mods) => { const S = makeBattle({ seed: 4, cards: ['arm.rocket', 'way.ice', 'side.turret'], mods, stop: { hop: 1, threat: 'runner', danger: 1 } }); let k = 0; for (let i = 0; i < 30 * 40 && !S.over; i++) { S.hero.cd = 1e9; if (S.pause) S.close(); S.wall = 100; S.step(); k += S.ev.splice(0).filter((e) => e.type === 'keg').length; } return k; }; assert.ok(n(['keg']) >= n([]) + 2);
});

test('a duel does not drag on: the ace weakens with time, and a short barrel is not silent before it', () => {
  const S = makeBattle({ seed: 5, cards: ['arm.rocket', 'way.ice', 'side.turret'], mods: ['near'], stop: { hop: 1, kind: 'duel', threat: 'runner', danger: 1 } }); for (let i = 0; i < 30 * 25; i++) { if (S.pause) S.close(); S.wall = 100; S.step(); S.ev.length = 0; }
  assert.ok(S.e.some((e) => e.k === 'ace') && S.stat.by.gun > 0); S.t = 200; S.wall = 100; S.step(); assert.ok(S.tired > 1.7);
});

test('a pylon has two branches: one beam runs through the crowd and lights everybody, the other holds the sturdiest and grows hotter', () => {
  const make = (to, n = 2) => { const S = makeBattle({ seed: 4, cards: ['arm.rocket', ...Array(n).fill('side.pylon'), `pylon.${to}`], stop: { hop: 1, threat: 'runner', danger: 1 } }); for (let i = 0; i < 900 && S.e.filter((e) => !e.dead && !(e.come > 0)).length < 3; i++) { if (S.pause) S.close(); S.hero.cd = S.sides[0].cd = 1e9; S.wall = 100; S.step(); }
    const l = S.e.filter((e) => !e.dead && !(e.come > 0)).slice(0, 3); for (const e of S.e) if (!l.includes(e)) e.dead = 1; l.forEach((e, i) => Object.assign(e, { k: 'goblin', x: 120 + i * 75, y: 270, hp: 1e6 * (i === 2 ? 2 : 1), max: 2e6, r: 14, burn: 0, ice: 0, oil: 0, wet: 0, chill: 0, dig: 0 })); S.props.length = S.zones.length = S.shots.length = 0; S.sides[0].cd = 0; return [S, l]; };
  const go = (S, t) => { for (let i = 0; i < 30 * t && !S.over; i++) { if (S.pause) S.close(); S.hero.cd = 1e9; S.charge = 0; S.wall = 100; S.step(); } };
  const [B, b] = make('burn'), was = b.map((e) => e.hp); const lit = new Set(); for (let i = 0; i < 14; i++) { go(B, 0.1); b.forEach((e) => e.burn > 0 && lit.add(e)); } assert.ok(b.every((e, i) => e.hp < was[i]), 'it has passed over all'); assert.equal(lit.size, 3, 'all have burnt'); assert.equal(B.zones.filter((z) => z.k === 'sweep').length, 0, 'and then it rests');
  const [F] = make('burn', 3); let flare = 0; for (let i = 0; i < 30 * 8; i++) { if (F.pause) F.close(); F.hero.cd = 1e9; F.charge = 0; F.wall = 100; F.step(); flare += F.ev.splice(0).filter((e) => e.type === 'blast').length; } assert.ok(flare >= 2, 'on III its second pass finds them burning still: they flare up');
  const [M, m] = make('melt'), top = m[2].hp, one = m[0].hp; go(M, 1); const first = top - m[2].hp; go(M, 3); const h2 = m[2].hp; go(M, 1); assert.ok(h2 - m[2].hp > first * 2, 'the longer, the hotter'); assert.equal(m[0].hp, one, 'nobody else is touched');
  m[2].hp = 0; m[2].dead = 1; go(M, 0.3); assert.ok(M.sides[0].ray.heat < 0.2, 'a new one: from the beginning'); const [K, k] = make('melt', 3); go(K, 4); k[2].dead = 1; go(K, 0.3); assert.ok(K.sides[0].ray.heat > 0.9, 'on III the heat stays');
  K.charge = 1; const next = k.find((e) => !e.dead && e !== K.sides[0].ray.e); K.tap(next.x, next.y); go(K, 0.8); assert.equal(K.sides[0].ray.e, next, 'a tap turns it');
});
