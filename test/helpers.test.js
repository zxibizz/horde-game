// Fire, ice, current and weight belong to the helpers, each branch strikes at once and is seen at once; the guns that fire by themselves
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeBattle, PLAYERS, EL, TUNE } from '../public/battle.js';
import { ARMS, GUNS, SIDES, BRANCH, GOLD, goldOf, topOf, bare, mod } from '../public/ship.js';

const still = (S, gun) => { if (!gun) S.hero.cd = 1e9; for (const h of S.sides) if (h) { h.cd = 1e9; h.rest = 1e9; } };
// only those put there, the helpers silent; so is the gun, unless it is the one looked at
const at = (ship, foes, gun = false, stop = {}) => {
  const S = makeBattle({ seed: 4, ship: { ...bare(), arm: mod('rail'), gun: mod('auto'), ...ship }, stop: { hop: 1, threat: 'runner', danger: 1, ...stop } }); for (let i = 0; i < 900 && S.e.filter((e) => !e.dead && !(e.come > 0)).length < foes.length; i++) { if (S.pause) S.close(); S.wall = 100; still(S); S.step(); }
  const l = S.e.filter((e) => !e.dead && !(e.come > 0)).slice(0, foes.length); for (const e of S.e) if (!l.includes(e)) e.dead = 1; if (gun) S.hero.cd = 0;
  l.forEach((e, i) => { const [x, y, hp = 1e6, k = 'goblin'] = foes[i]; Object.assign(e, { k, x, y, hp, max: hp, r: k === 'troll' ? 26 : 14, chill: 0, ice: 0, burn: 0, oil: 0, plates: 0, dig: 0 }); }); S.props.length = 0; S.grass.length = 0; S.zones.length = 0; S.shots.length = 0; S.ev.length = 0; S.charge = 1; return [S, l];
};
const go = (S, t = 1, gun = false) => { const l = []; for (let i = 0; i < 30 * t && !S.over; i++) { if (S.pause) S.close(); still(S, gun); S.step(); l.push(...S.ev.splice(0)); } return l; };
const has = (l, t) => l.some((e) => e.type === t), lost = (e) => e.max - e.hp, own = (k, to, lv = 2) => ({ side0: mod(k, lv, { to }) }), tap = (S, set = {}, e) => { if (e) Object.assign(e, set); S.tap(195, 250); };

test('the blow carries no element: nobody burns, freezes or gets wet by it, whichever arm it is', () => {
  for (const k of ARMS) for (const to of BRANCH[k]) { const [S, l] = at({ arm: mod(k, 5, { to }) }, [[195, 250], [225, 262], [180, 285]]); tap(S); for (let i = 0; i < 60; i++) { S.props.length = 0; go(S, 1 / 30); for (const e of l) assert.ok(!(e.burn > 0) && !(e.ice > 0) && !(e.chill > 0) && !(e.oil > 0), `${k} ${to}`); } assert.ok(l.some((e) => lost(e) > 0), k); }
});

test('the flamer: whoever dies burning blows up and a chain runs through the weak; the other branch makes every tenth a big one; what is thrown catches fire by itself', () => {
  const foes = [[195, 250, 5], [225, 250, 8], [255, 250, 8], [285, 250, 8]], [S, l] = at(own('oil', 'chain'), foes); tap(S, { burn: 1 }, l[0]); go(S, 1.2); assert.ok(l.every((e) => e.dead), 'the chain');
  const [P, p] = at(own('oil', 'chain'), foes); tap(P); go(P, 1.2); assert.ok(p[0].dead && !p[3].dead, 'he did not burn');
  const [N, n] = at(own('oil', 'nova'), foes); N.embers = 9; tap(N, { burn: 1 }, n[0]); assert.ok(has(go(N, 1), 'nova2'));
  const [F] = at({ side0: mod('oil') }, [[195, 250]]); F.sides[0].cd = 0; F.step(); go(F, 0.8); const z = F.zones.find((q) => q.k === 'oil'); assert.ok(z && !z.lit); go(F, TUNE.fuse); assert.ok(z.lit); assert.ok(F.stat.by.oil > 0);
  const [Q] = at({ side0: mod('oil') }, [[195, 250]]); Q.sides[0].cd = 0; Q.step(); go(Q, 0.8); const y = Q.zones.find((q) => q.k === 'oil'); Q.charge = 1; Q.tap(y.x, y.y); go(Q, 0.5); assert.ok(y.lit, 'a blow lights it at once');
});

test('the freezer: a frozen one breaks, wider and colder with the floe; the current: the net reaches more, and whoever it kills claps', () => {
  const far = (side) => { const [S, l] = at(side, [[195, 250, 5], [285, 250]]); tap(S, { ice: 3 }, l[0]); assert.ok(has(go(S, 0.6), 'shards')); return lost(l[1]); }; assert.equal(far(own('frost', 'hail')), 0); assert.ok(far(own('frost', 'floe')) > 0);
  const [Z, z] = at(own('frost', 'floe', 3), [[195, 250, 5], [240, 250]]); tap(Z, { ice: 3 }, z[0]); go(Z, 0.5); assert.ok(z[1].ice > 0, 'and freezes the next');
  const n = (side) => { const [S, l] = at(side, Array.from({ length: 14 }, (_, i) => [45 + (i % 7) * 50, 230 + Math.floor(i / 7) * 50])); S.sides[0].cd = 0; S.step(); return l.filter((e) => lost(e)).length; }; assert.ok(n(own('coil', 'net')) > n(own('coil', 'ball'))); assert.ok(n(own('coil', 'net', 3)) > n(own('coil', 'net')));
  const [C] = at(own('coil', 'net', 3), [[45, 200, 5], [80, 200]]); C.sides[0].cd = 0; C.step(); assert.ok(has(go(C, 0.4), 'clap'));
});

test('the pylon calls a pillar into the thickest of them and one where the blow went; on III it is three', () => {
  const falls = (lv, blow) => { const [S, l] = at(own('pylon', 'orbit', lv), [[195, 250], [80, 330], [100, 335], [90, 320]]); if (blow) tap(S); else { S.sides[0].cd = 0; S.step(); } return [go(S, 1.4).filter((e) => e.type === 'orbit'), l]; };
  const [one, l] = falls(2); assert.equal(one.length, 1); assert.ok(Math.hypot(one[0].x - 90, one[0].y - 325) < 40); assert.ok(l.slice(1).every((e) => lost(e) > 0)); assert.equal(falls(3)[0].length, 3); const [mine] = falls(2, 1); assert.equal(mine.length, 1); assert.deepEqual([mine[0].x, mine[0].y], [195, 250]);
});

test('the turret throws whoever it kills through those behind; on III the thrown throw on', () => {
  const thrown = (lv, foes) => { const [S, l] = at(own('turret', 'toss', lv), foes); l[0].tur = S.t + 9; tap(S); const ev = go(S, 1.2); return [ev.filter((e) => e.type === 'dead' && e.tossed).length, l]; }, [n, l] = thrown(2, [[195, 200, 5], [195, 290], [195, 320]]); assert.equal(n, 0, 'not under the finger');
  const near = [[195, 250, 5], [195, 290, 5], [195, 320, 5], [195, 350, 5]]; assert.equal(thrown(2, near)[0], 1); assert.ok(thrown(3, near)[0] > 1); assert.ok(lost(thrown(2, [[195, 250, 5], [195, 300], [195, 330]])[1][1]) > 0); assert.equal(l[0].dead, 0);
});

test('the gravitator: a small one in its field wounded deep enough is gone, a big one loses pieces; out of the field nothing of it', () => {
  const left = (lv, share, field = true) => { const [S, l] = at(own('void', 'anti', lv), [[195, 250, 1e6]]); l[0].hp = 1e6 * share; if (field) S.zones.push({ k: 'mire', x: 195, y: 250, r: 80, t: 3, src: 'void' }); else S.mute = S.t + 5; go(S, 0.1); tap(S); return [l[0], go(S, 0.7)]; };
  assert.ok(!left(2, 0.5)[0].dead); const [e, ev] = left(2, EL.thr[1] - 0.02); assert.ok(e.dead); assert.ok(ev.some((q) => q.type === 'dead' && q.how === 'anti') && has(ev, 'vanish')); assert.ok(left(3, EL.thr[3] - 0.02)[0].dead); assert.ok(!left(3, 0.2, false)[0].dead);
  const [B, b] = at(own('void', 'anti'), [[195, 250, 1e6, 'troll']]); b[0].hp = 7.4e5; B.zones.push({ k: 'mire', x: 195, y: 250, r: 80, t: 3, src: 'void' }); go(B, 0.1); tap(B); assert.ok(has(go(B, 0.7), 'bite')); assert.ok(b[0].hp < 7.4e5 - 6e4);
});

test('four guns: the nearest, a charge up close, a shell into the heap, a clot into the sturdiest', () => {
  const run = (k, foes, lv = 1, to) => { const [S, l] = at({ gun: mod(k, lv, to ? { to } : {}) }, foes, true); const ev = go(S, 3, true); return [l.map(lost), ev, S, l]; };
  const a = run('auto', [[195, 200], [60, 300]])[0]; assert.ok(a[0] > a[1] * 3);
  const near = run('scatter', [[195, 120]])[0][0], far = run('scatter', [[195, 330]])[0][0]; assert.ok(near > far * 2, `${near} ${far}`); assert.ok(run('scatter', [[195, 120]], 3, 'kick')[3][0].y > run('scatter', [[195, 120]])[3][0].y + 10, 'thrown back');
  const heap = [[195, 130], [90, 300], [105, 310], [80, 312]], [m, ev] = run('mortar', heap); assert.ok(m[2] > 0 && m[3] > 0 && m[0] === 0); assert.ok(has(ev, 'shell')); assert.ok(has(run('mortar', heap, 3, 'split')[1], 'bomblet')); assert.ok(run('mortar', heap, 3, 'volley')[1].filter((e) => e.type === 'shell').length > ev.filter((e) => e.type === 'shell').length);
  const [p, pv] = run('plasma', [[100, 150, 1e5], [290, 300, 1e6]]); assert.ok(p[1] > 0 && p[0] === 0); assert.ok(has(pv, 'burst')); const [o, , O] = run('plasma', [[195, 250]], 5, 'over'); assert.ok(o[0] > run('plasma', [[195, 250]], 5, 'splinter')[0][0]); assert.ok(O.stat.by.base > 0);
  const [S, l] = at({ gun: mod('plasma') }, [[195, 250, 1e6, 'shield']], true); go(S, 2, true); const [Q, q] = at({ gun: mod('plasma') }, [[195, 250]], true); go(Q, 2, true); assert.ok(lost(l[0]) > lost(q[0]) * 0.9, 'no shield stops it');
  // his own gun leaves the barrels to him
  const [K] = at({ gun: mod('mortar', 5, { to: 'quake' }) }, [[195, 250], [200, 260]], true); K.props.push({ k: 'keg', x: 200, y: 250, born: 0, id: 1e6, x0: 200, y0: 250 }); go(K, 4, true); assert.ok(K.props.some((p) => p.id === 1e6));
});

test('the disc finds the nearest one by itself, throws him back and dazes him', () => {
  const [S, l] = at({ arm: mod('saw') }, [[195, 330]]); S.tap(120, 270); go(S, 0.4); assert.ok(lost(l[0]) > 0); assert.ok(l[0].stun > 0 && l[0].y > 330);
});

test('whole battles with every gun, every helper, each branch and the summits stay whole numbers of sense', () => {
  const fight = (ship, seed) => { const S = makeBattle({ seed, grade: 2, ship: { ...bare(), arm: mod('wave', 3, { to: 'ram' }), ...ship }, stop: { hop: 2, threat: 'troll', danger: 2, kind: [undefined, 'ring', 'raid'][seed % 3] } }); for (let i = 0; i < 30 * 240 && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS.good(S); S.step(); S.ev.length = 0; assert.ok(S.toss.length <= 26); } const n = JSON.stringify([ship.gun, ship.side0]); assert.ok(S.over, n); assert.ok(Number.isFinite(S.stat.all) && Number.isFinite(S.wall), n); }; let i = 0;
  for (const k of SIDES) for (const to of BRANCH[k]) { const m = mod(k, 3, { to, gold: true }), by = GOLD[goldOf(m)].side; fight({ gun: mod('auto'), side0: m, side1: mod(by, 2, { to: BRANCH[by][i % 2] }) }, i++); }
  for (const k of GUNS) for (const to of BRANCH[k]) { const m = mod(k, topOf(k), { to, gold: true }), by = GOLD[goldOf(m)].side; fight({ gun: m, side0: mod(by, 2, { to: BRANCH[by][0] }) }, i++); }
});
