// The rules of the prototype level: what the elements do together, what each special foe asks for, and what a run is made of.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBattle, script, rng, HEROES, PERKS, RIVER, WAVES, GRADES, PLAYERS } from '../server/proto/battle.js';

// an empty field with the given squad: heroes do not shoot by themselves, no new foes come
function stage(squad, foes) {
  const S = makeBattle({ seed: 5, first: squad[0] });
  for (let i = 0; i < 400 && !S.e.length; i++) S.step();
  const model = S.e[0]; S.e.length = 0; S.props.length = 0;
  for (const k of squad.slice(1)) S.heroes.push({ ...S.heroes[0], k, perks: [], x: 240 });
  S.since = -1e6;
  foes.forEach((f, i) => S.e.push({ ...model, id: 1000 + i, hp: 900, max: 900, due: 0, x: 195, y: 200, file: 195, kx: 0, ky: 0, ...f }));
  S.run = (sec) => { for (let i = 0; i < sec * 30; i++) { for (const h of S.heroes) h.cd = 9; S.e = S.e.filter((e) => e.id >= 1000); S.step(); } };
  S.blow = (k, x = 195, y = 200) => { S.seals = 3; for (const h of S.heroes) h.rest = 0; S.run(0.4); assert.ok(S.strike(S.heroes.findIndex((h) => h.k === k), x, y), `${k} strikes`); };
  return S;
}

test('oil and fire blow up, ice and fire make steam, wet or frozen foes short the lightning', () => {
  let S = stage(['oil', 'fire'], [{ k: 'troll' }]); S.blow('oil'); S.run(0.2); assert.ok(S.e[0].oil > 0); S.blow('fire'); S.run(1.2); assert.ok(S.stat.react.blast > 0);
  S = stage(['frost', 'fire'], [{ k: 'troll' }]); S.blow('frost'); assert.ok(S.e[0].ice > 0); S.blow('fire', 195, 190); S.run(1); assert.ok(S.stat.react.steam > 0);
  S = stage(['frost', 'tesla'], [{ k: 'troll' }]); S.blow('frost'); S.blow('tesla'); S.run(1.5); assert.ok(S.stat.react.short > 0);
});

test('a shield stops bullets from the front, not when its bearer is frozen', () => {
  const lost = (ice) => { const S = stage(['gun'], [{ k: 'shield', ice, stun: 0 }]); S.blow('gun'); S.run(1); return 900 - S.e[0].hp; };
  assert.ok(lost(9) > lost(0) * 3);
});

test('a mole is out of reach underground until a blow digs it out', () => {
  let S = stage(['gun'], [{ k: 'mole', dig: 1, y: 300 }]); S.blow('gun', 195, 280); S.run(1); assert.equal(S.e[0].hp, 900);
  S = stage(['frost'], [{ k: 'mole', dig: 1, y: 300 }]); S.blow('frost', 195, 290); assert.equal(S.e[0].dig, 0); assert.ok(S.e[0].ice > 0);
});

test('nobody freezes beside a banner', () => {
  const S = stage(['frost'], [{ k: 'goblin' }, { k: 'banner', x: 230, y: 215 }]); S.blow('frost'); assert.ok(!(S.e[0].ice > 0));
});

test('the dome of the king takes a blow at a time and opens him', () => {
  const S = stage(['fire'], [{ k: 'boss', hp: 9000, max: 9000, dome: 2, act: 9 }]);
  S.blow('fire'); S.run(1.2); assert.ok(S.e[0].dome < 2); S.e[0].act = 9; S.blow('fire'); S.run(1.2); assert.equal(S.e[0].dome, 0); assert.ok(S.e[0].soft > 0);
});

test('a barrel by the bridge brings it down, and later it stands again', () => {
  const S = stage(['gun'], []), b = S.bridges[0]; S.props.push({ k: 'keg', x: b.x, y: RIVER.y + 6, id: 1 }); S.heroes.push({ ...S.heroes[0], k: 'fire', perks: [] });
  S.blow('fire', b.x, RIVER.y); S.run(1.5); assert.ok(b.down > 0); S.run(16); assert.equal(b.down, 0);
});

test('whoever is at the wall is shot first, even when another target is pointed at', () => {
  const S = stage(['tesla'], [{ k: 'hive', x: 60, y: 330 }, { k: 'goblin', x: 330, y: 14 }]); assert.ok(S.point(60, 345)); S.heroes[0].cd = 0; S.step(); assert.ok(S.e.find((e) => e.k === 'goblin').hp < 900);
});

test('cards: four different heroes, no upgrade twice, always something to choose from', () => {
  for (const seed of [1, 2, 3]) {
    const S = makeBattle({ seed }); let i = 0;
    while (!S.over && i++ < 30 * 600) { S.wall = 100; if (S.pause) { assert.ok(S.offer.length >= 1); assert.equal(new Set(S.offer.map((c) => c.t + c.k + c.p)).size, S.offer.length); } if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); S.ev.length = 0; }
    assert.equal(S.over, 'won'); assert.equal(new Set(S.heroes.map((h) => h.k)).size, 4); assert.ok(HEROES.length > 4);
    for (const h of S.heroes) { assert.equal(new Set(h.perks).size, h.perks.length); for (const p of h.perks) assert.ok(PERKS[h.k][p]); }
  }
});

test('every run has its own order of tasks, and each comes before the king', () => {
  const orders = new Set();
  for (let s = 1; s < 9; s++) for (let g = 1; g <= GRADES; g++) { const l = script(rng(s), g); assert.equal(l.length, WAVES); assert.equal(l.at(-1).name, 'boss'); orders.add(l.map((w) => w.name).join()); for (const k of ['shield', 'mole', 'hive', 'banner']) assert.ok(l.slice(0, 8).some((w) => w.name === k)); }
  assert.ok(orders.size > 4);
});
