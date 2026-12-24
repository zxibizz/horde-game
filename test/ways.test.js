// The six elements: each strikes at once and is seen at once, none eats away with time
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeBattle, PLAYERS, EL } from '../public/battle.js';
import { GOLD } from '../public/ship.js';

// only those put there, the hero and the helpers silent
const at = (cards, foes, o = {}) => {
  const S = makeBattle({ seed: 4, cards, ...o, stop: { hop: 1, threat: 'runner', danger: 1 } }); for (let i = 0; i < 900 && S.e.filter((e) => !e.dead && !(e.come > 0)).length < foes.length; i++) { if (S.pause) S.close(); S.wall = 100; still(S); S.step(); }
  const l = S.e.filter((e) => !e.dead && !(e.come > 0)).slice(0, foes.length); for (const e of S.e) if (!l.includes(e)) e.dead = 1;
  l.forEach((e, i) => { const [x, y, hp = 1e6, k = 'goblin'] = foes[i]; Object.assign(e, { k, x, y, hp, max: hp, r: k === 'troll' ? 26 : 14, chill: 0, ice: 0, burn: 0, oil: 0, plates: 0, dig: 0 }); }); S.props.length = 0; S.grass.length = 0; S.zones.length = 0; S.shots.length = 0; S.ev.length = 0; S.charge = 1; return [S, l];
};
const still = (S) => { S.hero.cd = 1e9; for (const h of S.sides) if (h) h.cd = 1e9; };
const go = (S, t = 1) => { const l = []; for (let i = 0; i < 30 * t && !S.over; i++) { if (S.pause) S.close(); still(S); S.step(); l.push(...S.ev.splice(0)); } return l; };
const has = (l, t) => l.some((e) => e.type === t), base = (w, n = 1, end) => ['arm.rail', ...Array(n).fill(`way.${w}`), ...(end ? [`end.${end}`] : [])], lost = (e) => e.max - e.hp;
// one weak in front under the finger, others behind him
const row = (n, step = 30, hp = 1e6) => [[195, 250, 5], ...Array.from({ length: n }, (_, i) => [195, 250 + step * (i + 1), hp])];

test('fire: the killed blow up, a chain runs through the weak, and nothing burns away with time', () => {
  const [S, l] = at(base('fire'), [[195, 250, 5], [225, 250, 8], [255, 250, 8], [285, 250, 8]]); S.tap(195, 250); go(S, 1.2); assert.ok(l.every((e) => e.dead), 'the chain');
  const [Q, q] = at(base('fire'), [[195, 250, 5], [225, 250]]); Q.tap(195, 250); go(Q, 0.6); const one = q[1].hp; assert.ok(one < q[1].max); go(Q, 3); assert.equal(q[1].hp, one, 'it does not smoulder');
  const [N] = at(base('fire', 2, 'nova'), [[195, 250, 5], [240, 250]]); N.embers = 9; N.tap(195, 250); assert.ok(has(go(N, 1), 'nova2'), 'every tenth');
});

test('ice: a frozen one breaks, wider with the floe; the absolute zero kills a wounded frozen one with any hit', () => {
  const far = (cards) => { const [S, l] = at(cards, [[195, 250, 5], [285, 250]]); l[0].ice = 3; S.tap(195, 250); const ev = go(S, 0.6); assert.ok(has(ev, 'shards')); return lost(l[1]); }; assert.equal(far(base('ice')), 0); assert.ok(far(base('ice', 2, 'floe')) > 0);
  const [Z, z] = at(base('ice', 2, 'zero'), [[195, 250, 1e5]]); z[0].ice = 3; z[0].hp = 5e4; Z.tap(195, 250); go(Z, 0.6); assert.ok(z[0].dead);
});

test('volt: the net reaches more of them, the clap strikes round whoever a lightning has killed', () => {
  const n = (cards) => { const [S, l] = at(cards, Array.from({ length: 12 }, (_, i) => [60 + (i % 6) * 50, 230 + Math.floor(i / 6) * 50])); S.spark = 99; S.tap(160, 250); go(S, 0.6); return l.filter((e) => lost(e)).length; }; assert.ok(n(base('volt', 2, 'net')) > n(base('volt')));
});

test('orbit: hits call a pillar into the thickest of them; one end makes it huge, the other makes five', () => {
  const falls = (cards) => { const [S, l] = at(cards, [[195, 250], [80, 420], [100, 430], [90, 400]]); S.orb = 99; S.tap(195, 250); const ev = go(S, 1.4); return [ev.filter((e) => e.type === 'orbit'), l]; };
  const [one, l] = falls(base('orbit')); assert.equal(one.length, 1); assert.ok(Math.hypot(one[0].x - 90, one[0].y - 410) < 60); assert.ok(l.slice(1).every((e) => lost(e) > 0));
  assert.equal(falls(base('orbit', 2, 'salvo'))[0].length, 5); assert.ok(falls(base('orbit', 2, 'pillar'))[0][0].r > one[0].r * 1.5);
});

test('toss: the killed one flies back through those behind; the bomb blows up where he lands, the domino sends the next', () => {
  const [S, l] = at(base('toss'), [[195, 200, 5], [195, 290], [195, 320]]); S.tap(195, 200); const ev = go(S, 1); assert.ok(ev.some((e) => e.type === 'dead' && e.tossed)); assert.ok(lost(l[1]) > 0 && lost(l[2]) > 0); assert.equal(S.toss.length, 0);
  const [B] = at(base('toss', 2, 'bomb'), [[195, 200, 5], [60, 560]]); B.tap(195, 200); assert.ok(go(B, 1).some((e) => e.type === 'blast' && e.src === 'way'));
  const thrown = (end) => { const [D] = at(base('toss', 2, end), [[195, 200, 5], [195, 240, 5], [195, 270, 5], [195, 300, 5]]); D.tap(195, 200); return go(D, 1.2).filter((e) => e.type === 'dead' && e.tossed).length; }; assert.ok(thrown('domino') > thrown('bomb'));
});

test('anti: a small one wounded deep enough is gone; the flare strikes round, the hunger takes them sooner; a big one loses pieces', () => {
  const left = (cards, share) => { const [S, l] = at(cards, [[195, 250, 1e6], [235, 250]]); l[0].hp = 1e6 * share; S.tap(195, 250); const ev = go(S, 0.7); return [l, ev]; };
  assert.ok(!left(base('anti'), 0.5)[0][0].dead); assert.ok(!left(base('anti', 2, 'flare'), 0.5)[0][0].dead); const [l, ev] = left(base('anti'), EL.thr[1] - 0.02); assert.ok(l[0].dead); assert.ok(ev.some((e) => e.type === 'dead' && e.how === 'anti') && has(ev, 'vanish')); assert.equal(lost(l[1]), 0);
  assert.ok(left(base('anti', 2, 'hunger'), 0.5)[0][0].dead); assert.ok(lost(left(base('anti', 2, 'flare'), 0.3)[0][1]) > 0);
  const [B, b] = at(base('anti'), [[195, 250, 1e6, 'troll']]); b[0].hp = 7.4e5; B.tap(195, 250); assert.ok(has(go(B, 0.7), 'bite')); assert.ok(b[0].hp < 7.4e5 - 6e4);
});

test('whole battles with every element and both its ends stay whole numbers of sense', () => {
  for (const [w, ends] of [['fire', ['chain', 'nova']], ['ice', ['floe', 'zero']], ['volt', ['net', 'clap']], ['orbit', ['pillar', 'salvo']], ['toss', ['bomb', 'domino']], ['anti', ['flare', 'hunger']]]) for (const q of ends) for (const gold of [[], [`gold.${w}`, `side.${GOLD[w].side}`]]) {
    const S = makeBattle({ seed: 6, grade: 2, mods: q === ends[0] ? [] : ['prism'], cards: ['arm.wave', `way.${w}`, `way.${w}`, `end.${q}`, ...gold], stop: { hop: 2, threat: 'troll', danger: 2 } }); assert.equal(S.deck.top, gold[0] || null); for (let i = 0; i < 30 * 240 && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); S.ev.length = 0; assert.ok(S.toss.length <= 26); } assert.ok(S.over, `${w} ${q}`); assert.ok(Number.isFinite(S.stat.all) && Number.isFinite(S.wall)); }
});
