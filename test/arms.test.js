// The arms: whom the finger reaches with each, what a second one adds, how the blow grows, what the helpers answer
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeBattle, PLAYERS } from '../public/battle.js';
import { ARMS, EMPTY, BRANCH, bare, mod } from '../public/ship.js';
import { newRun, whole, armOf, depart, battleOf } from '../public/run.js';
const ONLY = { gun: 'burst', rocket: 'split', grav: 'hole', laser: 'cross', wave: 'ram', saw: 'back', rail: 'shrap', swarm: 'flock' };   // the branch no other arm has

// a field with nobody on it but those put there, all of them hard to kill; the machine gun and the helpers are silent
const at = (cards, foes, o = {}) => {
  const S = makeBattle({ seed: 4, cards, ...o, stop: { hop: 1, threat: 'runner', danger: 1, ...o.stop } }); for (let i = 0; i < 900 && !(S.e.filter((e) => !e.dead && !(e.come > 0)).length >= foes.length); i++) { if (S.pause) S.close(); S.wall = 100; still(S); S.step(); }
  const l = S.e.filter((e) => !e.dead && !(e.come > 0)).slice(0, foes.length); for (const e of S.e) if (!l.includes(e)) e.dead = 1; l.forEach((e, i) => { const [x, y, k = 'goblin'] = foes[i]; Object.assign(e, { k, x, y, hp: 1e6, max: 1e6, r: 14, chill: 0, ice: 0, burn: 0, oil: 0, plates: 0, dig: 0 }); }); S.props.length = 0; S.zones.length = 0; S.shots.length = 0; S.ev.length = 0; S.charge = 1; return [S, l];
};
const still = (S) => { S.hero.cd = 1e9; for (const h of S.sides) if (h) h.cd = 1e9; };
const go = (S, t = 1) => { const l = []; for (let i = 0; i < 30 * t && !S.over; i++) { if (S.pause) S.close(); still(S); S.step(); l.push(...S.ev.splice(0)); } return l; };
const hit = (l) => l.map((e) => e.hp < e.max), has = (l, t) => l.some((e) => e.type === t);

test('each arm reaches other enemies with the same tap', () => {
  // one under the finger, one behind it in the same line from the ship (the wave throws the first onto him), one beside it at the same height, one far from all
  const foes = [[195, 250], [195, 420], [330, 250], [60, 480]], want = { gun: [true, true, false, false], laser: [true, false, true, false], rocket: [true, false, false, false], rail: [true, false, false, false], wave: [true, true, false, false], swarm: [true, false, true, false] };
  for (const k of Object.keys(want)) { const [S, l] = at([`arm.${k}`, 'way.ice'], foes); S.tap(195, 250); go(S, 0.7); assert.deepEqual(hit(l), want[k], k); assert.ok(S.charge < 1); }
  const [S, l] = at(['arm.grav', 'way.ice'], [[140, 250], [250, 250], [195, 300]]); S.tap(195, 250); const ev = go(S, 0.6); assert.ok(has(ev, 'pull') && has(ev, 'clash')); assert.ok(hit(l).every(Boolean)); assert.ok(l.every((e) => Math.hypot(e.x - 195, e.y - 250) < 45), 'in one heap');
});

test('a clash hurts more, the more are pulled together', () => {
  const pain = (n) => { const [S, l] = at(['arm.grav', 'way.ice'], Array.from({ length: n }, (_, i) => [170 + i * 12, 250])); S.tap(195, 250); go(S, 0.6); return l[0].max - l[0].hp; }; assert.ok(pain(5) > pain(2) * 1.15); assert.ok(pain(2) > pain(1) * 1.5);
});

test('a second arm lives off those the first has struck; none of it without a hit', () => {
  const sign = { gun: 'trace', rocket: 'blast', grav: 'pull', laser: 'cut', wave: 'gust', saw: 'disc', rail: 'rail', swarm: 'flock' }, both = ['laser', 'wave', 'saw', 'rail', 'swarm'];
  for (const k of ARMS) for (const m of ARMS) if (k !== m && !EMPTY[k]?.includes(m)) {
    const [S] = at([`arm.${k}`, 'way.ice', `mix.${m}`], [[195, 250], [215, 262], m === 'saw' ? [285, 325] : [180, 240], [360, 390]]); assert.equal(S.mix, m); S.tap(195, 250); assert.ok(go(S, 1).some((e) => e.type === sign[m] && (!both.includes(m) || e.thin)), `${k} + ${m}`);
    const [Q] = at([`arm.${k}`, 'way.ice', `mix.${m}`], [[30, 560]]); Q.tap(340, 120); assert.ok(!go(Q, 1).some((e) => e.type === sign[m] && (!both.includes(m) || e.thin) && m !== 'rocket'), `${k} + ${m}: nobody was hit`);
  }
});

test('the same arm alone hits harder than with a second one', () => {
  const pain = (m) => { const [S, l] = at(['arm.gun', 'way.ice', `mix.${m}`], [[195, 250]]); S.tap(195, 250); go(S, 0.15); return l[0].max - l[0].hp; }; assert.ok(pain('pure') > pain('rocket') * 1.4);
});

test('every arm has three branches, one of them its own; a branch taken on the second arm changes the second blow only', () => {
  for (const k of ARMS) { assert.equal(new Set(BRANCH[k]).size, 3); assert.ok(BRANCH[k].includes(ONLY[k])); for (const j of ARMS) if (j !== k) assert.ok(!BRANCH[j].includes(ONLY[k])); }
  const count = (lv, to) => { const [S] = at([], [[195, 250], [215, 262], [180, 240]], { ship: { ...bare(), arm: mod('laser'), arm2: mod('rocket', lv, to ? { to } : {}) } }); S.tap(195, 250); const l = go(S, 1.5); return [l.filter((e) => e.type === 'cut').length, l.filter((e) => e.type === 'bomblet').length, S.stat.by.rocket || 0]; };
  const [a, b, c] = count(1), [d, e, f] = count(5, 'split'); assert.equal(a, d); assert.equal(b, 0); assert.ok(e > 0); assert.ok(f > c);
});

test('the blow grows: wider, once more, with a trail, and by the line of its own arm', () => {
  const far = (n) => { const [S, l] = at(['arm.rocket', 'way.ice', ...Array(n).fill('blow.wide')], [[195, 250], [320, 250]]); S.tap(195, 250); go(S, 0.8); return hit(l)[1]; }; assert.equal(far(0), false); assert.equal(far(3), true);
  const [A] = at(['arm.rocket', 'way.ice', 'blow.again'], [[195, 250], [60, 420]]); A.tap(195, 250); assert.equal(go(A, 1.4).filter((e) => e.type === 'rocket').length, 2);
  for (const k of ARMS.filter((v) => BRANCH[v].includes('trail'))) { const [T] = at([`arm.${k}`, 'way.fire', 'blow.trail'], [[195, 250]]); T.tap(195, 250); go(T, 0.8); assert.ok(T.zones.length > 0, `${k} leaves nothing`); }
  const own = { gun: (l) => l.filter((e) => e.type === 'lane').length === 2, rocket: (l) => has(l, 'bomblet'), grav: (l) => has(l, 'hole'), saw: (l) => l.filter((e) => e.type === 'cutby').length > 1 }; for (const k of Object.keys(own)) { const [S] = at([`arm.${k}`, 'way.ice', `blow.${ONLY[k]}`], [[195, 250]]); S.tap(195, 250); assert.ok(own[k](go(S, 1.2)), k); }
  const [C, l] = at(['arm.laser', 'way.ice', 'blow.cross', 'blow.cross'], [[195, 250], [195, 480]]); C.tap(195, 250); go(C, 0.3); assert.deepEqual(hit(l), [true, true]);
});

test('those at the sides answer the tap, each on a condition of his own', () => {
  const tap = (cards, foes, set = null) => { const [S, l] = at(cards, foes); if (set) for (const e of l) Object.assign(e, set); S.stat.re = {}; S.tap(195, 250); return [go(S, 1.2), S]; };
  assert.ok(has(tap(['arm.rocket', 'way.ice', 'side.pylon'], [[195, 250]])[0], 'ray')); assert.ok(has(tap(['arm.gun', 'way.ice', 'side.void'], [[195, 250]])[0], 'mire'));
  assert.ok(has(tap(['arm.gun', 'way.ice', 'side.turret'], [[195, 250, 'troll']])[0], 'locked')); assert.ok(!has(tap(['arm.gun', 'way.ice', 'side.turret'], [[195, 250]])[0], 'locked'), 'nobody big');
  const coil = (foes) => tap(['arm.gun', 'way.ice', 'side.coil'], foes)[1].stat.re.coil || 0; assert.ok(coil([[195, 250], [250, 250]]) > 0); assert.equal(coil([[195, 250]]), 0, 'nobody beside');
  const frost = (set) => tap(['arm.gun', 'way.fire', 'side.frost'], [[195, 250]], set)[1].stat.re.frost || 0; assert.ok(frost({ ice: 3 }) > 0); assert.equal(frost(null), 0, 'nobody frozen');
  const oil = (k, set) => tap([`arm.${k}`, 'way.ice', 'side.oil'], [[195, 250], [205, 255]], set)[1].stat.re.oil || 0; for (const k of ['rocket', 'laser', 'grav', 'swarm']) { assert.ok(oil(k, { oil: 5 }) > 0, k); assert.equal(oil(k, null), 0, `${k}: no oil`); }
});

test('the Silent King silences the answers too, and gravity shatters the ice', () => {
  const re = (arm, k, set, mute) => { const [S, l] = at([`arm.${arm}`, 'way.fire', `side.${k}`], [[195, 250], [205, 255]]); for (const e of l) Object.assign(e, set); S.stat.re = {}; if (mute) S.mute = S.t + 5; S.tap(195, 250); go(S, 1.2); return S.stat.re[k] || 0; };
  for (const arm of ARMS) { assert.ok(re(arm, 'frost', { ice: 3 }) > 0, arm); assert.equal(re(arm, 'frost', { ice: 3 }, 1), 0, `${arm} hushed`); }
  for (const arm of ['rocket', 'laser']) { assert.ok(re(arm, 'oil', { oil: 5 }) > 0, arm); assert.ok(re(arm, 'oil', { oil: 5 }, 1) < re(arm, 'oil', { oil: 5 }) / 2, `${arm} hushed: only what burns by itself`); }
});

test('a flight saved in the times of the classes goes on with the rocket', () => {
  const r = { ...newRun(5), v: 1, at: 'map' }; for (const k of ['ship', 'kits', 'pool', 'points']) delete r[k]; assert.equal(armOf(r), null); r.cards = ['be.tech', 'way.fire', 'gun.twin', 'post.more', 'rocket.split']; const w = whole(JSON.parse(JSON.stringify(r))); assert.equal(armOf(w), 'rocket'); assert.deepEqual(w.ship.arm, { k: 'rocket', lv: 3, to: 'split' }); assert.equal(w.ship.way.k, 'fire'); assert.equal(w.ship.gun.k, 'auto'); depart(w, 0); assert.equal(makeBattle(battleOf(w)).arm, 'rocket');
});

test('a wave by the ship strikes both sides hard, a far one is a narrow lane, and those thrown strike the ones behind', () => {
  const foes = [[60, 90], [195, 170], [330, 90], [195, 520]], near = at(['arm.wave', 'way.ice'], foes), far = at(['arm.wave', 'way.ice'], foes); near[0].tap(195, 120); go(near[0], 0.5); assert.deepEqual(hit(near[1]), [true, true, true, false]);
  far[0].tap(195, 540); go(far[0], 0.5); assert.deepEqual(hit(far[1]), [false, true, false, true]); const cut = (l) => l[1].max - l[1].hp; assert.ok(cut(near[1]) > cut(far[1]) * 2.5);
  const back = (y) => { const [S, l] = at(['arm.wave', 'way.ice'], [[195, 150]]); S.tap(195, y); assert.ok(has(go(S, 0.5), 'gust')); return l[0].y - 150; }; assert.ok(back(160) > back(480) * 1.3);
  const [S, l] = at(['arm.wave', 'way.ice'], [[195, 150], [195, 325]]); S.tap(195, 160); assert.ok(has(go(S, 0.6), 'bump')); assert.ok(l[1].hp < l[1].max, 'the one behind was out of its reach');
});

test('the saw goes from one to the next and stops where nobody is near; the ram, the shards and the swarm grow by their own lines', () => {
  const [S, l] = at(['arm.saw', 'way.ice'], [[195, 250], [240, 270], [290, 290], [60, 520]]); S.tap(195, 250); go(S, 0.8); assert.deepEqual(hit(l), [true, true, true, false]);
  const pain = (arm, own, foes, tap = [195, 250], set = {}) => { const [Q, q] = at([`arm.${arm}`, 'way.ice', ...own], foes); Object.assign(q[0], set); Q.tap(...tap); go(Q, 1.2); return q.slice(1).reduce((a, e) => a + e.max - e.hp, 0); };
  const line = [[195, 250], [195, 300], [180, 335], [212, 340]], full = (k) => Array(3).fill(`blow.${ONLY[k]}`);
  assert.ok(pain('rail', full('rail'), line, [195, 250], { hp: 60 }) > pain('rail', [], line, [195, 250], { hp: 60 }), 'shards'); assert.ok(pain('rail', [], line, [195, 250], { hp: 60 }) > 0, 'what is left over flies on'); assert.equal(pain('rail', [], line, [195, 250]), 0, 'nothing left over');
  assert.ok(pain('wave', full('wave'), line, [195, 260]) > pain('wave', [], line, [195, 260]), 'ram'); assert.ok(pain('saw', full('saw'), line) > pain('saw', [], line), 'back');
  const [A, a] = at(['arm.saw', 'way.ice', 'blow.back'], [[195, 250]]); A.tap(195, 250); const discs = go(A, 1).filter((e) => e.type === 'disc'); assert.equal(discs.length, 2); assert.ok(discs.every((e) => e.pts.length > 1), 'a way back even with one left'); assert.ok(a[0].hp < a[0].max);
  const [B, b] = at(['arm.rail', 'way.ice'], [[195, 250]], { mods: ['echo'] }); B.tap(195, 250); go(B, 0.6); const one = b[0].hp; Object.assign(b[0], { x: 90, y: 330 }); go(B, 1); assert.ok(b[0].hp < one, 'the echo finds the one it was aimed at');
  const all = (own) => { const [Q, q] = at(['arm.swarm', 'way.ice', ...own], line); Q.tap(195, 300); go(Q, 1.2); return q.reduce((a, e) => a + e.max - e.hp, 0); }; assert.ok(all(full('swarm')) > all([]), 'flock');
  // the rockets nobody else needs are never lost: under the finger, and with nobody there into the strongest of those reached
  const each = (x, y) => { const [Q, q] = at(['arm.swarm', 'way.ice'], [[150, 250], [240, 250]]); q[1].hp = 2e6; q[1].max = 2e6; Q.tap(x, y); go(Q, 1.2); return q.map((e) => e.max - e.hp); };
  const [on, by] = each(150, 250), [l1, l2] = each(195, 250); assert.ok(on > by * 5, 'under the finger'); assert.ok(l2 > l1 * 5, 'nobody under it');
});

test('the gun strikes not once but with a squall: the hero holds the lane, and whoever steps into it is hit too', () => {
  const [S, l] = at(['arm.gun', 'way.ice'], [[195, 250], [300, 250]]); S.tap(195, 250); go(S, 0.2); const [a, b] = l, one = a.max - a.hp; assert.ok(one > 0); assert.equal(b.hp, b.max); assert.ok(S.hold.t > S.t);
  b.x = a.x; b.y = a.y + 60; const seen = go(S, 1); assert.ok(a.max - a.hp > one * 2, 'it goes on'); assert.ok(b.hp < b.max); assert.ok(seen.filter((e) => e.type === 'mow').length >= 8); assert.ok(S.hold.t < S.t);
  // the lane is empty: the gun turns to those left, follows one who walks, and stays where it is when there is nobody
  const [D, w] = at(['arm.gun', 'way.ice'], [[195, 250], [90, 300]]); D.tap(195, 250); go(D, 0.2); w[0].dead = 1; const a0 = D.hold.a; go(D, 0.7); assert.ok(w[1].hp < w[1].max, 'finds the next'); assert.ok(D.hold.a > a0);
  const [E, v] = at(['arm.gun', 'way.ice'], [[195, 250]]); E.tap(195, 250); let last = 0; for (let i = 0; i < 9; i++) { v[0].x += 9; go(E, 0.1); if (i === 5) last = v[0].hp; } assert.ok(v[0].hp < last, 'follows');
  const [F, u] = at(['arm.gun', 'way.ice'], [[195, 250]]); F.tap(195, 250); go(F, 0.2); u[0].dead = 1; go(F, 0.1); assert.ok(F.hold.t <= F.t, 'nobody left: silent');
  // no shot of his own while it lasts, and his own again after it
  const [A, q] = at(['arm.gun', 'way.ice', 'blow.burst'], [[195, 250], [100, 300]]); const run = (t) => { let n = 0; for (let i = 0; i < 30 * t; i++) { still(A); A.hero.cd = 0; A.step(); n += A.shots.filter((s) => s.src === 'gun').length; for (const e of q) e.hp = e.max; } return n; };
  A.tap(195, 250); assert.equal(run(1.1), 0, 'holds the lane'); assert.ok(run(0.8) > 0, 'shoots again');
  // a shield loses one plate to one squall; a second blow is not cut short by the tail of the first
  const [B, d] = at(['arm.gun', 'way.ice'], [[195, 250]]); d[0].dome = 3; B.tap(195, 250); go(B, 1.4); assert.equal(d[0].dome, 2);
  const [C] = at(['arm.gun', 'way.ice', 'blow.burst'], [[195, 250]]); C.tap(195, 250); go(C, 0.7); C.charge = 1; C.tap(195, 250); const t = C.hold.t; go(C, 0.5); assert.ok(C.hold.t >= t);
});
