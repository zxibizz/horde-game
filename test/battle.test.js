// The battle's rules, with no pictures: node --test test/battle.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeBattle, PLAYERS, COME, KIND, KINDS, HEART, MID, GRADES, HAUL, TUNE } from '../public/battle.js';
import { CARDS, LINES, SIDES, WAYS, ENDS, TOP, ROOM, ARMS, OWN as TRICKS, makeDeck } from '../public/cards.js';
import en from '../public/lang/en.js';

const run = (S, who, till = 30 * 600) => { const seen = []; let i = 0; for (; i < till && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS[who](S); S.step(); seen.push(...S.ev.splice(0)); } return seen; };
const until = (S, ok, who = 'plan') => { for (let i = 0; i < 30 * 400 && !S.over && !ok(S); i++) { if (S.pause) PLAYERS[who](S); S.step(); } };

test('the same seed is the same battle', () => {
  const a = makeBattle({ seed: 7 }), b = makeBattle({ seed: 7 }); run(a, 'good', 3000); run(b, 'good', 3000);
  assert.deepEqual([a.t, a.kills, a.wall, a.taken, a.e.length], [b.t, b.kills, b.wall, b.taken, b.e.length]);
});

test('a battle ends at every stop of every stage, gives its cards, and its numbers stay numbers', () => {
  for (let grade = 1; grade <= GRADES; grade++) for (const hop of [0, 3, 5]) {
    const S = makeBattle({ seed: grade, grade, stop: { hop, arena: hop % 2 ? 'lava' : 'valley', threat: 'runner', danger: 2, king: hop === 5 ? 'mute' : null } }); run(S, 'good', 30 * 400);
    assert.ok(S.over, `stage ${grade}, stop ${hop} goes on after six minutes`); assert.ok(S.up <= TUNE.cards[hop], `${S.up} cards`); if (S.over === 'won') assert.ok(S.up >= 1, 'no card at all');
    for (const v of [S.wall, S.t, S.stat.all, ...Object.values(S.stat.by)]) assert.ok(Number.isFinite(v));
  }
});

test('the blow is that of his arm, and only when it is ready', () => {
  for (const k of ARMS) { const S = makeBattle({ seed: 3, cards: [`arm.${k}`] }); for (let n = 0; n < 2; n++) {
    until(S, () => S.charge >= 1 && !S.pause); S.ev.length = 0; S.tap(195, 250); assert.equal(S.ev.find((o) => o.type === 'strike')?.k, k); assert.ok(S.charge < 1);
    S.ev.length = 0; S.tap(195, 250); assert.ok(!S.ev.some((o) => o.type === 'strike'), 'not ready: no blow');
  } }
});

test('the arm comes first, then the way out of three, which closes the others, then who stands beside: all before the first wave', () => {
  const S = makeBattle({ seed: 9, stop: { hop: 0 } }); assert.equal(S.pause, 'card'); assert.deepEqual(S.offer.map((c) => c.id), ARMS.map((p) => `arm.${p}`)); assert.equal(S.reroll(), false); S.pick(0); assert.equal(S.arm, 'gun');
  assert.equal(S.pause, 'card'); assert.equal(S.offer.length, 3); assert.equal(new Set(S.offer.map((c) => c.id)).size, 3); assert.ok(S.offer.every((c) => c.of === 'way')); assert.equal(S.reroll(), false);
  S.pick(0); const way = S.deck.way; assert.ok(way); assert.equal(S.offer.length, 3); assert.ok(S.offer.every((c) => c.of === 'side')); assert.equal(S.skip(), false, 'what is free is not passed over'); S.pick(1); assert.ok(S.sides.some(Boolean)); assert.equal(S.pause, null); assert.equal(S.taken.length, 3); assert.equal(S.up, 0);
  for (let i = 0; i < 40; i++) { const o = S.deck.deal(); for (const c of o) assert.ok(c.of !== 'way' || c.p === way); }
});

test('a deck: levels go to three, room for three lines and two helpers, one summit, and only by its road', () => {
  for (let seed = 1; seed <= 60; seed++) {
    let r = seed; const R = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647, d = makeDeck(R); let tops = 0;
    for (let i = 0; i < 80 && d.left(); i++) {
      const o = d.deal(); if (!o.length) break; assert.equal(new Set(o.map((c) => c.id)).size, o.length); const c = o[Math.floor(R() * o.length)], n = d.lv(c.id);
      if (c.gold) { tops++; assert.ok(c.line.some((id) => d.lv(id) === TOP) && d.lv(`side.${c.side}`) >= 2, c.id); } else if (c.of === 'bay') { assert.ok(d.bays[c.i] === c.mate); assert.equal(c.lv, d.lv(`side.${c.mate}`) + 1); } else assert.equal(c.lv, c.of === 'end' ? TOP : n + 1); d.take(c.id); if (!c.gold) assert.equal(d.lv(c.id), n + 1);
    }
    for (const id of Object.keys(d.own)) assert.ok(d.lv(id) <= TOP); assert.ok(Object.keys(d.own).filter((id) => !CARDS[id].gold && !['way', 'end', 'arm', 'mix', 'bay'].includes(CARDS[id].of)).length <= ROOM); assert.ok(d.bays.length === 2 && d.bays.every((p) => d.lv(`side.${p}`) <= TOP)); assert.ok(tops <= 1);
  }
});

test('the third level of a way is a fork: both ends together, one closes the other, an older flight gets the first', () => {
  for (const w of WAYS) for (let seed = 1; seed <= 12; seed++) {
    let r = seed; const R = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647, d = makeDeck(R), ids = ENDS[w].map((q) => `end.${q}`); d.take('arm.gun'); d.take(`way.${w}`); assert.ok(ids.every((id) => !d.can(id))); d.take(`way.${w}`); assert.ok(!d.can(`way.${w}`)); assert.ok(ids.every((id) => d.can(id)));
    for (let i = 0; i < 12; i++) { const o = d.deal().map((c) => c.id).filter((id) => id.startsWith('end.')); assert.ok(o.length === 0 || ids.every((id) => o.includes(id)), o.join(' ')); }
    assert.ok(d.take(ids[1])); assert.equal(d.lv(`way.${w}`), TOP); assert.equal(d.end, ENDS[w][1]); assert.ok(!d.take(ids[0]) && !d.can(ids[0]));
  }
  for (const w of WAYS) { const S = makeBattle({ seed: 2, cards: ['arm.gun', `way.${w}`, `way.${w}`, `way.${w}`] }); assert.equal(S.deck.end, ENDS[w][0]); assert.equal(S.deck.lv(`way.${w}`), TOP); }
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

test('cards: an offer has no twins in a battle, every card and every level has its words', () => {
  for (let seed = 1; seed <= 4; seed++) {
    const S = makeBattle({ seed }); let k = 0;
    for (let i = 0; i < 30 * 300 && !S.over; i++) {
      if (S.pause === 'card') { assert.ok(S.offer.length >= 1); const ids = S.offer.map((c) => c.id); assert.equal(new Set(ids).size, ids.length); for (const id of ids) assert.ok(CARDS[id], id); k++; }
      if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); S.ev.length = 0;
    }
    assert.ok(k >= 1); assert.ok(S.sides.filter(Boolean).length <= 2);
  }
  for (const id of LINES) { assert.ok(en[`c.${id}`], id); for (let n = 1; n <= (['arm', 'mix'].includes(CARDS[id].of) ? 1 : CARDS[id].of === 'way' ? TOP - 1 : TOP); n++) assert.ok(en[`c.${id}.${n}`], `${id} ${n}`); }
  for (const id of Object.keys(CARDS)) if (CARDS[id].gold || CARDS[id].of === 'end') assert.ok(en[`c.${id}`] && en[`c.${id}.d`], id);
  for (const k of SIDES) assert.ok(en[`who.${k}`], k); for (const k of Object.keys(en)) if (k.startsWith('c.')) assert.ok(CARDS[k.split('.').slice(1, 3).join('.')] || TRICKS[k.split('.')[1]] === k.split('.')[2], `${k}: no such card`); for (const k of SIDES) for (const n of [1, 3]) assert.ok(en[`c.${k}.${TRICKS[k]}.${n}`], `${k} ${n}`);
});

test('an offer nobody needs is passed over for scrap: no card, and the battle goes on', () => {
  const S = makeBattle({ seed: 5 }); assert.equal(S.skip(), false); until(S, () => S.pause === 'card' && !S.offer[0].free); const had = S.taken.length; assert.ok(S.skip()); assert.equal(S.spared, TUNE.skip); assert.equal(S.taken.length, had); assert.equal(S.pause, null); assert.equal(S.skip(), false); assert.equal(S.spared, TUNE.skip); assert.equal(S.loot, 0, 'the loot of a raid is counted apart');
});

test('who stands at a side is brought along, his side keeps its level when another one comes', () => {
  const cards = ['arm.gun', 'way.ice', 'bay.0', 'bay.0'], at = (bays) => makeBattle({ seed: 5, cards, bays, stop: { hop: 1, threat: 'runner', danger: 1 } }), a = at(['frost', null]), b = at(['coil', null]);
  assert.equal(a.deck.lv('side.frost'), TOP); assert.equal(b.deck.lv('side.coil'), TOP); assert.equal(b.deck.lv('side.frost'), 0); assert.equal(b.deck.lv('coil.ball'), 3); assert.equal(b.deck.lv('frost.hail'), 0); assert.ok(a.sides[0] && !a.sides[1]); assert.equal(a.pause, null);
  const late = makeBattle({ seed: 5, cards: [...cards, 'mix.pure'], bays: ['frost', null], stop: { hop: 3, threat: 'runner', danger: 1 } }); assert.equal(late.offer.length, 3); assert.ok(late.offer.every((c) => c.of === 'side' && c.p !== 'frost')); late.pick(0); assert.ok(late.sides[1]); assert.equal(late.pause, null);
});

test('other cards: as many times as there are rolls', () => {
  const S = makeBattle({ seed: 5 }); until(S, () => S.pause === 'card' && !S.offer[0].free); const n = S.rolls; assert.ok(n > 0); for (let i = 0; i < n; i++) assert.ok(S.reroll()); assert.equal(S.reroll(), false);
});

test('an arena, a module and a habit of the king change the rules', () => {
  const at = (o) => makeBattle({ seed: 4, cards: ['way.fire', 'side.oil', 'gun.twin'], ...o }), all = (S, who = 'good') => run(S, who, 30 * 60);
  assert.ok(all(at({ stop: { hop: 1, arena: 'lava', threat: 'runner', danger: 1 } })).some((e) => e.type === 'vent')); assert.ok(!all(at({ stop: { hop: 1, threat: 'runner', danger: 1 } })).some((e) => e.type === 'vent'));
  const F = at({ mods: ['flood'], stop: { hop: 1, threat: 'runner', danger: 1 } }); all(F); assert.ok(F.bridges.every((b) => b.down > 0));
  assert.ok(all(at({ stop: { hop: 5, threat: 'boss', king: 'mute', danger: 1 } })).some((e) => e.type === 'mute')); assert.ok(all(at({ mods: ['pull'], stop: { hop: 1, threat: 'runner', danger: 1 } })).some((e) => e.type === 'hole'));
  const B = at({ hull: 41, stop: { hop: 1, threat: 'runner', danger: 1 } }); assert.equal(B.wall, 41); assert.equal(B.brought, 3); assert.equal(B.deck.way, 'fire'); assert.equal(B.pause, null);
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
    const L = odd(kind, { cards: ['way.fire'], hull: 20 }); for (let i = 0; i < 30 * 200 && !L.over; i++) { L.hero.cd = 1e9; if (L.pause) L.pick(0); L.step(); } assert.equal(L.over, 'lost', `${kind}: nobody shoots`);
  }
});

test('those who shoot from afar cost hull till they are dead, and a big blow spoils their aim', () => {
  const S = odd('ring', { cards: ['arm.rocket', 'way.fire'] }), seen = []; for (let i = 0; i < 30 * 40 && !S.over; i++) { S.hero.cd = 1e9; if (S.pause) S.pick(0); S.step(); seen.push(...S.ev.splice(0)); }
  assert.ok(seen.some((e) => e.type === 'spit' && e.k === 'saucer')); assert.ok(seen.filter((e) => e.type === 'hurt' || e.type === 'ward').length);
  const e = S.e.find((p) => p.k === 'saucer' && !p.dead && !(p.come > 0) && S.far(p) < 330) || S.e.find((p) => p.k === 'saucer' && !p.dead); assert.ok(e); e.hp = e.max = 1e6; e.come = 0; e.load = 0.5; S.charge = 1; S.tap(e.x, e.y); for (let i = 0; i < 40 && e.load < 1; i++) { S.step(); if (e.load < 0.05) break; } assert.ok(e.load > 1, `load ${e.load}`);
});

test('the ship is not lost at one stroke: twice it throws everybody back', () => {
  const S = odd(undefined, { cards: ['way.fire'] }), seen = []; for (let i = 0; i < 30 * 300 && !S.over; i++) { S.hero.cd = 1e9; if (S.pause) S.pick(0); S.step(); seen.push(...S.ev.splice(0).map((e) => ({ ...e, at: S.t }))); }
  assert.equal(S.over, 'lost'); const b = seen.filter((e) => e.type === 'breach'); assert.equal(b.length, 2); assert.ok(S.t - seen.find((e) => e.type === 'hurt').at > 20, 'there is time to do something');
  const count = (o, heal) => { const B = odd(undefined, { cards: ['way.fire'], ...o }); let n = 0; for (let i = 0; i < 30 * 300 && !B.over; i++) { B.hero.cd = 1e9; if (B.pause) B.pick(0); B.step(); n += B.ev.splice(0).filter((e) => e.type === 'breach').length; if (heal && n === 2 && B.t < 200 && B.wall < 25) B.wall = 65; } return n; };
  assert.equal(count({}, true), 2, 'mending does not load it again'); assert.equal(count({ hull: 50 }), 1); assert.equal(count({ hull: 20 }), 0);
});

test('a raid cannot be lost, but whoever only looks on gets nothing; every wagon is either taken or gone', () => {
  for (let seed = 1; seed <= 4; seed++) {
    const S = odd('raid', { seed }), seen = run(S, 'good'), sum = (t) => seen.filter((e) => e.type === t).reduce((n, e) => n + e.n, 0);
    assert.equal(S.over, 'won'); assert.ok(S.loot > 0); assert.equal(S.loot + S.lost, HAUL); assert.equal(sum('loot'), S.loot); assert.equal(sum('fled'), S.lost); assert.ok(!S.e.some((e) => !e.dead));
  }
  const L = odd('raid', { cards: ['way.fire'], hull: 20 }); for (let i = 0; i < 30 * 200 && !L.over; i++) { L.hero.cd = 1e9; if (L.pause) L.pick(0); L.step(); } assert.equal(L.over, 'won'); assert.equal(L.loot, 0); assert.equal(L.lost, HAUL);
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
  const wait = (S) => { const seen = []; for (let i = 0; i < 30 * 3; i++) { if (S.pause) S.pick(0); S.charge = 0; S.step(); seen.push(...S.ev.splice(0)); } return seen; };
  const A = met(); A.charge = 1; A.tap(A.boss.x, A.boss.y); const a = wait(A); assert.ok(a.some((e) => e.type === 'foiled')); assert.ok(!a.some((e) => e.type === 'lance'));
  const B = met(), had = B.wall, b = wait(B); assert.ok(b.some((e) => e.type === 'lance')); assert.ok(B.wall < had);
});

test('the glacier cools and has no bridges, the swamp smears with oil', () => {
  const at = (arena) => { const S = makeBattle({ seed: 4, cards: ['way.volt'], stop: { hop: 1, threat: 'runner', danger: 1, arena } }), seen = { chill: 0, oil: 0 }; for (let i = 0; i < 30 * 60 && !S.over; i++) { if (S.pause) S.pick(0); S.step(); S.ev.length = 0; for (const e of S.e) { if (e.cold > 0 || e.chill > 0) seen.chill++; if (e.oil > 0) seen.oil++; } } return seen; };
  const [v, i, s] = ['valley', 'ice', 'swamp'].map(at); assert.ok(i.chill > v.chill, `${i.chill} ${v.chill}`); assert.ok(s.oil > v.oil, `${s.oil} ${v.oil}`);
});

test('one held far off for ever, with a gun that strikes only up close, does not keep the battle from ending', () => {
  const cards = 'arm.rocket,way.ice,way.ice,way.ice,gun.pierce,gun.pierce,gun.pierce,side.frost,side.frost,gold.ice,side.frost,mix.grav,side.oil,side.oil,side.oil,hero.quick,hero.quick,hero.quick'.split(',');
  for (const seed of [1, 2]) { const S = makeBattle({ seed, cards, mods: ['echo', 'close', 'pull', 'blood', 'near'], stop: { hop: 6, arena: 'swamp', threat: 'troll', danger: 3 } }); run(S, 'good', 30 * 240); assert.ok(S.over, `goes on after four minutes: ${S.e.map((e) => e.k)}`); }
});

test('without bridges: over the ice they come wet, as where there is no river', () => {
  const wet = (mods) => { const S = makeBattle({ seed: 4, cards: ['way.volt'], mods, stop: { hop: 1, threat: 'runner', danger: 1, arena: 'ice' } }); let n = 0; for (let i = 0; i < 300; i++) { if (S.pause) S.pick(0); S.step(); S.ev.length = 0; n += S.e.filter((e) => e.wet > 0).length; } return n; };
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
  const S = odd('nest', { mods: ['near'] }), n = S.e.filter((e) => e.k === 'nest'); for (let i = 0; i < 30 * 6; i++) { if (S.pause) S.pick(0); S.charge = 0; for (const h of S.sides) if (h) h.cd = 1e9; S.step(); } assert.ok(n.some((e) => e.hp < e.max));
  const J = odd('rush'); run(J, 'good'); for (let i = 0; i < 60; i++) J.step(); assert.ok(!J.e.some((e) => !e.dead));
});

test('the ray that never stops sweeps both ways at the beacon', () => {
  const S = odd('ring', { cards: ['way.ice', 'side.pylon', 'side.pylon', 'side.pylon', 'gold.ray'] }), a = new Set(); for (let i = 0; i < 30 * 12 && !S.over; i++) { if (S.pause) S.pick(0); S.wall = 100; S.step(); for (const z of S.zones) if (z.k === 'sweep') a.add(Math.sin(z.a) > 0); } assert.equal(a.size, 2);
});

test('the dome over the beacon takes the first blows, breaks, and comes back; the ship has none', () => {
  assert.equal(odd('nest').guard, 0); const S = odd('ring', { cards: ['way.fire'] }), seen = []; let broke = 0, back = 0;
  for (let i = 0; i < 30 * 120 && !back && !S.over; i++) { if (S.pause) S.pick(0); S.hero.cd = 1e9; if (broke) { S.wall = 100; for (const e of S.e) if (S.far(e) < 200) e.hp = 0.001; } S.step(); for (const e of S.ev.splice(0)) { seen.push(e.type); if (e.type === 'wardoff') broke = S.t; if (e.type === 'wardon') back = S.t; } if (!broke) assert.equal(S.wall, 100); }
  assert.ok(seen.includes('ward') && broke, 'broken'); assert.ok(back - broke >= 12, `${broke} ${back}`); assert.ok(S.guard > 0);
});

test('shots that miss leave the field on every side', () => {
  const S = odd('ring'); for (let i = 0; i < 30 * 60 && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); S.ev.length = 0; for (const s of S.shots) assert.ok(s.t <= 0 || s.y > S.box.b - 60 && s.y < S.box.t + 60 && s.x > S.box.l - 60 && s.x < S.box.r + 60, `${s.x} ${s.y}`); }
});

// the modules of 0.24, each with the hero silent and only those put there
const mod = (mods, foes, cards = ['arm.rocket', 'way.ice'], stop = {}) => {
  const S = makeBattle({ seed: 4, cards, mods, bays: ['turret', null], stop: { hop: 1, threat: 'runner', danger: 1, ...stop } }); for (let i = 0; i < 900 && S.e.filter((e) => !(e.come > 0)).length < foes.length; i++) { hush(S); S.wall = 100; S.step(); }
  const l = S.e.filter((e) => !(e.come > 0)).slice(0, foes.length); for (const e of S.e) if (!l.includes(e)) e.dead = 1; l.forEach((e, i) => { const [x, y, hp = 1e6, k = 'goblin'] = foes[i]; Object.assign(e, { k, x, y, hp, max: hp, r: 14, ice: 0, chill: 0, plates: 0, dig: 0 }); }); S.props.length = S.zones.length = S.shots.length = S.ev.length = 0; S.charge = 1; return [S, l];
}, hush = (S) => { S.hero.cd = 1e9; for (const h of S.sides) if (h) h.cd = 1e9; }, wait = (S, t) => { const l = []; for (let i = 0; i < 30 * t && !S.over; i++) { if (S.pause) S.pick(0); hush(S); S.step(); l.push(...S.ev.splice(0)); } return l; };

test('every third blow is far wider, the two before it are not', () => {
  const reach = (mods) => { const [S, l] = mod(mods, [[195, 250], [195, 380]]), out = []; for (let i = 0; i < 3; i++) { Object.assign(l[0], { x: 195, y: 250, hp: 1e6 }); Object.assign(l[1], { x: 195, y: 380, hp: 1e6 }); S.charge = 1; S.tap(195, 250); wait(S, 0.6); out.push(l[1].hp < 1e6); wait(S, 1); } return out; };
  assert.deepEqual(reach(['third']), [false, false, true]); assert.deepEqual(reach([]), [false, false, false]);
});

test('a blow that kills six is ready again at once, but not twice in a row', () => {
  const six = Array.from({ length: 7 }, (_, i) => [180 + (i % 4) * 10, 245 + Math.floor(i / 4) * 10, 1]), go = (mods, n) => { const [S] = mod(mods, six.slice(0, n)); S.tap(195, 250); return [wait(S, 0.8).some((e) => e.type === 'execute'), S]; };
  assert.equal(go(['kill'], TUNE.kill)[0], true); assert.equal(go(['kill'], TUNE.kill - 1)[0], false); assert.equal(go([], 7)[0], false); const S = go(['kill'], 7)[1]; assert.ok(S.charge >= 1); assert.equal(S.freed, 1); S.tap(195, 250); assert.equal(S.freed, 0);
});

test('the pendulum swings by itself from side to side and goes through several', () => {
  const S = makeBattle({ seed: 4, cards: ['arm.rocket', 'way.ice'], mods: ['sway'], bays: ['turret', null], stop: { hop: 1, threat: 'runner', danger: 1 } }), a = []; let deep = 0; for (let i = 0; i < 30 * 20 && !S.over; i++) { if (S.pause) S.pick(0); S.step(); S.ev.length = 0; for (const s of S.shots) if (s.src === 'gun' && !s.met) { s.met = 1; a.push(s.vx); deep = Math.max(deep, s.pierce); } }
  assert.ok(a.some((v) => v > 150) && a.some((v) => v < -150), 'both edges'); assert.ok(S.stat.by.gun > 0 && deep === 2);
  const hit = (mods) => { const [S] = mod(mods, [[190, 120]]); S.hero.cd = 0; let d = 0; for (let i = 0; i < 90; i++) { S.step(); S.ev.length = 0; for (const s of S.shots) if (s.src === 'gun') d = Math.max(d, s.d); } return d; }; assert.ok(hit(['sway', 'near']) > hit(['sway']) * 2, 'with the short barrel it is stronger near by');
});

test('a flier shot down falls into the crowd and blows up there', () => {
  const pain = (mods) => { const [S, l] = mod(mods, [[60, 420, 1, 'saucer'], [250, 200], [262, 205]]); S.tap(60, 420); wait(S, 1); return 1e6 - l[1].hp; }; assert.equal(pain([]), 0); assert.ok(pain(['flak']) > 0);
});

test('hull lost sets the angry plating off; a mirror sends the first shots back', () => {
  const far = { hop: 1, threat: 'runner', danger: 1, kind: 'ring' }, all = (mods) => { const S = makeBattle({ seed: 4, cards: ['arm.rocket', 'way.ice'], mods, bays: ['turret', null], stop: far }), seen = []; for (let i = 0; i < 30 * 60 && !S.over; i++) { S.hero.cd = 1e9; if (S.pause) S.pick(0); S.guard = 0; if (S.wall < 60) S.wall = 100; S.step(); seen.push(...S.ev.splice(0).map((e) => e.type)); } return (t) => seen.filter((v) => v === t).length; };
  const plain = all([]), plate = all(['plate']), mirror = all(['mirror']); assert.equal(plain('plating') + plain('back'), 0); assert.ok(plate('plating') >= 1); assert.equal(mirror('back'), TUNE.mirror);
});

test('kegs come from the sky by themselves and go off in the crowd', () => {
  const n = (mods) => { const S = makeBattle({ seed: 4, cards: ['arm.rocket', 'way.ice'], mods, bays: ['turret', null], stop: { hop: 1, threat: 'runner', danger: 1 } }); let k = 0; for (let i = 0; i < 30 * 40 && !S.over; i++) { S.hero.cd = 1e9; if (S.pause) S.pick(0); S.wall = 100; S.step(); k += S.ev.splice(0).filter((e) => e.type === 'keg').length; } return k; }; assert.ok(n(['keg']) >= n([]) + 2);
});

test('a duel does not drag on: the ace weakens with time, and a short barrel is not silent before it', () => {
  const S = makeBattle({ seed: 5, cards: ['arm.rocket', 'way.ice'], mods: ['near'], bays: ['turret', null], stop: { hop: 1, kind: 'duel', threat: 'runner', danger: 1 } }); for (let i = 0; i < 30 * 25; i++) { if (S.pause) S.pick(0); S.wall = 100; S.step(); S.ev.length = 0; }
  assert.ok(S.e.some((e) => e.k === 'ace') && S.stat.by.gun > 0); S.t = 200; S.wall = 100; S.step(); assert.ok(S.tired > 1.7);
});
