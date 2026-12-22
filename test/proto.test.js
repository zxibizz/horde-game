// The rules of the prototype level: what the elements do together, what each special foe asks for, and what a run is made of.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBattle, script, rng, SIDES, FORK, PERKS, RIVER, WAVES, GRADES, PLAYERS } from '../server/proto/battle.js';

// an empty field with the given side places and blows: nobody shoots by himself, no new foes come
function stage(cards, foes) {
  const S = makeBattle({ seed: 5 });
  for (let i = 0; i < 400 && !S.e.length; i++) S.step();
  const model = S.e[0]; S.e.length = 0; S.props.length = 0; S.since = -1e6;
  for (const c of cards) S.take(typeof c === 'string' ? (SIDES.includes(c) ? { t: 'side', k: c } : { t: 'blow', k: c }) : c);
  foes.forEach((f, i) => S.e.push({ ...model, id: 1000 + i, hp: 900, max: 900, due: 0, x: 195, y: 200, file: 195, kx: 0, ky: 0, ...f }));
  S.quiet = true; S.run = (sec) => { for (let i = 0; i < sec * 30; i++) { if (S.quiet) for (const h of [S.hero, ...S.sides, ...S.drones]) if (h) h.cd = 9; S.e = S.e.filter((e) => e.id >= 1000); S.step(); } };
  S.blow = (k, x = 195, y = 200) => { for (const b of S.blows) if (b) b.rest = 0; S.run(0.4); assert.ok(S.strike(S.blows.findIndex((b) => b?.k === k), x, y), `${k} strikes`); };
  return S;
}
const fork = (k, p) => ({ t: 'fork', k, p }), path = (p) => [{ t: 'drone', k: 'drone', p: 'two' }, { t: 'path', k: 'drone', p }];

test('oil and a rocket blow up, ice and a rocket make steam, wet or frozen foes short the lightning, bullets shatter ice', () => {
  let S = stage(['oil', 'rocket'], [{ k: 'troll' }]); S.blow('oil'); S.run(0.2); assert.ok(S.e[0].oil > 0); S.blow('rocket'); S.run(1.2); assert.ok(S.stat.react.blast > 0);
  S = stage(['frost', 'rocket'], [{ k: 'troll' }]); S.blow('frost'); assert.ok(S.e[0].ice > 0); S.blow('rocket', 195, 190); S.run(1); assert.ok(S.stat.react.steam > 0);
  S = stage(['frost', 'coil'], [{ k: 'troll' }]); S.blow('frost'); S.blow('coil'); S.run(1.5); assert.ok(S.stat.react.short > 0);
  S = stage(['frost'], [{ k: 'troll' }]); S.blow('frost'); S.blow('volley'); S.run(0.6); assert.ok(S.stat.react.shatter > 0);
});

test('a shield stops bullets unless its bearer is frozen or the volley has become a lance', () => {
  const lost = (ice, cards = []) => { const S = stage(cards, [{ k: 'shield', ice, stun: 0 }]); S.blow('volley'); S.run(1); return 900 - S.e[0].hp; };
  assert.ok(lost(9) > lost(0) * 3); assert.ok(lost(0, [fork('volley', 'lance')]) > lost(0) * 3);
});

test('a mole is out of reach underground until a rocket or a blizzard digs it out', () => {
  let S = stage([], [{ k: 'mole', dig: 1, y: 300 }]); S.blow('volley', 195, 280); S.run(1); assert.equal(S.e[0].hp, 900);
  S = stage(['frost'], [{ k: 'mole', dig: 1, y: 300 }]); S.blow('frost', 195, 290); assert.equal(S.e[0].dig, 0); assert.ok(S.e[0].ice > 0);
  S = stage(['rocket'], [{ k: 'mole', dig: 1, y: 300 }]); S.blow('rocket', 195, 270); S.run(0.7); assert.equal(S.e[0].dig, 0);
});

test('nobody freezes beside a banner', () => {
  const S = stage(['frost'], [{ k: 'goblin' }, { k: 'banner', x: 230, y: 215 }]); S.blow('frost'); assert.ok(!(S.e[0].ice > 0));
});

test('the dome of the king takes a blow at a time and opens him', () => {
  const S = stage(['rocket'], [{ k: 'boss', hp: 9000, max: 9000, dome: 2, act: 9 }]);
  S.blow('rocket'); S.run(1.2); assert.ok(S.e[0].dome < 2); S.e[0].act = 9; S.blow('rocket'); S.run(1.2); assert.equal(S.e[0].dome, 0); assert.ok(S.e[0].soft > 0);
});

test('a rocket brings a bridge down, and later it stands again', () => {
  const S = stage(['rocket'], []), b = S.bridges[0]; S.blow('rocket', b.x, RIVER.y); S.run(1); assert.ok(b.down > 0); S.run(16); assert.equal(b.down, 0);
});

test('whoever is at the wall is shot first, even when another target is pointed at', () => {
  const S = stage([], [{ k: 'hive', x: 60, y: 330 }, { k: 'goblin', x: 330, y: 14 }]); assert.ok(S.point(60, 345)); S.hero.cd = 0; S.step(); assert.equal(S.eye.k, 'goblin');
});

test('the mark: more harm, then it jumps to a neighbour or the foe bursts, and without a fork it is gone', () => {
  const kill = (cards) => { const S = stage(['mark', ...cards], [{ k: 'goblin' }, { k: 'goblin', x: 250 }]); S.blow('mark', 195, 200); assert.equal(S.mark.e, S.e[0]); S.e[0].hp = 1; S.e[0].burn = 1; S.e[0].hot = 99; S.e[0].burnSrc = 'field'; S.run(0.2); return S; };
  assert.equal(kill([]).mark, null); const J = kill([fork('mark', 'jump')]); assert.equal(J.mark.e.id, 1001); assert.equal(J.mark.e.hp, 900); const B = kill([fork('mark', 'burst')]); assert.equal(B.mark, null); assert.ok(B.e.find((e) => e.id === 1001).hp < 900);
});

test('the pylon burns through the whole line, and those on fire far more', () => {
  const S = stage(['pylon'], [{ k: 'troll', x: 50, y: 150 }, { k: 'troll', x: 50, y: 300, burn: 2, hot: 0 }]); S.quiet = false; S.hero.cd = 99; S.sides[0].cd = 0; S.step(); const [a, b] = S.e.map((e) => 900 - e.hp); assert.ok(a > 0); assert.ok(b > a * 1.6);
});

test('drones: none at first, two, then four; they set fire, freeze, or dive, burst and come back', () => {
  const S = makeBattle({ seed: 2 }); assert.equal(S.drones.length, 0); S.take({ t: 'drone', p: 'two' }); assert.equal(S.drones.length, 2); S.take({ t: 'drone', p: 'four' }); assert.equal(S.drones.length, 4);
  const go = (p) => { const T = stage(path(p), [{ k: 'troll', hp: 9000, max: 9000, y: 150 }]); T.quiet = false; let gone = 0, burn = 0, chill = 0; for (let i = 0; i < 200; i++) { T.run(0.04); burn ||= T.e[0].burn > 0; chill ||= T.e[0].ice > 0; gone ||= T.drones.some((d) => d.gone > 0); } T.run(5); return { burn, chill, gone, back: T.drones.length }; };
  assert.ok(go('fire').burn); assert.ok(go('ice').chill); const k = go('kami'); assert.ok(k.gone); assert.equal(k.back, 2);
});

test('cards: one of the hero every time while he has any left, one branch of a fork, five buttons, thirteen cards at the most', () => {
  for (const seed of [1, 2, 3]) {
    const S = makeBattle({ seed }), mine = ['blow', 'fork', 'gun']; let i = 0; assert.equal(S.blows.filter(Boolean).length, 1);
    while (!S.over && i++ < 30 * 600) { S.wall = 100; if (S.pause) { assert.ok(S.offer.length >= 1); assert.equal(new Set(S.offer.map((c) => c.t + c.k + c.p)).size, S.offer.length); if (S.hero.cards < 6) assert.ok(S.offer.some((c) => mine.includes(c.t))); for (const c of S.offer) if (c.t === 'fork') assert.ok(!S.fork[c.k]); } if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); S.ev.length = 0; }
    assert.equal(S.over, 'won'); assert.ok(S.picks >= 11 && S.picks <= 13, `${S.picks} cards`); assert.equal(S.blows.length, 5);
    for (const k in S.fork) assert.ok(FORK[k].includes(S.fork[k])); for (const h of S.sides) if (h?.perk) assert.ok(PERKS[h.k].includes(h.perk)); if (S.sides[0] && S.sides[1]) assert.notEqual(S.sides[0].k, S.sides[1].k);
  }
  const S = makeBattle({ seed: 4 }); let n = 0; while (S.canGrow() && n++ < 99) { S.offer = S.deal(); assert.ok(S.offer.length); S.pick(n % S.offer.length); } assert.equal(n, 13); assert.equal(S.hero.cards, 6); assert.equal(S.drones.length, 4); assert.ok(S.blows.every(Boolean));
});

test('every run has its own order of tasks, and each comes before the king', () => {
  const orders = new Set();
  for (let s = 1; s < 9; s++) for (let g = 1; g <= GRADES; g++) { const l = script(rng(s), g); assert.equal(l.length, WAVES); assert.equal(l.at(-1).name, 'boss'); orders.add(l.map((w) => w.name).join()); for (const k of ['shield', 'mole', 'hive', 'banner']) assert.ok(l.slice(0, 8).some((w) => w.name === k)); }
  assert.ok(orders.size > 4);
});

test('a far target that is marked or pointed at draws the fire of the pylon and of the hero', () => {
  for (const how of ['focus', 'mark']) {
    const S = stage(['pylon', 'mark'], [{ k: 'hive', y: 450 }, { k: 'goblin', y: 200, x: 60 }]), [hive, near] = S.e;
    if (how === 'focus') assert.ok(S.point(195, 450)); else S.blow('mark', 195, 450);
    const a = hive.hp, b = near.hp; S.quiet = false; for (const h of [S.hero, ...S.sides]) if (h) h.cd = 0; S.run(3);
    assert.ok(S.stat.by.pylon > 0, `${how}: the pylon fires`); assert.ok(a - hive.hp > (b - near.hp) * 3, `${how}: the hive takes the fire`);
  }
});

test('a blow is held back by its own rest and by nothing else', () => {
  const S = makeBattle({ seed: 3 }); while (S.t < 8) { if (S.pause) S.pick(0); S.step(); }
  S.blows[2] = { k: 'rocket', x: 195, rest: 0 }; S.blows[1].rest = 0; S.ev.length = 0;
  assert.ok(S.strike(1, 195, 200)); for (let i = 0; i < 12; i++) S.step(); assert.ok(S.strike(2, 195, 200), 'another blow right after');
  assert.ok(!S.strike(1, 195, 200)); assert.ok(S.blows[2].rest > S.blows[1].rest, 'a stronger blow rests longer');
  S.since = -999; for (let i = 0; i < 30 * 14 && S.blows[1].rest > 0; i++) { S.wall = 100; S.xp = 0; S.step(); } assert.ok(S.ready(1)); assert.ok(S.ev.some((e) => e.type === 'ready' && e.i === 1));
});
