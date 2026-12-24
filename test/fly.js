// Whole flights without a screen, for the tests and the balance: who = { fight: one of PLAYERS, wise: chooses with sense in the dock and on the map,
// grow: where the pluses go — null: as that player does, 'arm': all into the first arm while it can grow, 'even': to whoever has the least }
import { makeBattle, PLAYERS, bestPlus } from '../public/battle.js';
import { newRun, choose, depart, battleOf, finish, buy, places, plusAt, plusCost, canPlus, fix, leave, mendable, HOPS, MORE } from '../public/run.js';
import { NESTS, TYPE, topOf, next, growing, suits, copy, EMPTY } from '../public/ship.js';
const LEAN = { arm: (s) => (growing(s).includes('arm') ? 'arm' : bestPlus(s)), even: (s) => growing(s).sort((a, b) => s[a].lv - s[b].lv)[0] };
const branch = (s, n, r) => { const q = next(s, n); return q?.fork ? q.fork[r % q.fork.length] : null; };
export function fight(run, who, grow = null, till = 30 * 400) {
  const S = makeBattle(battleOf(run)); let i = 0;
  for (; i < till && !S.over; i++) { if (S.pause && grow) { while (S.points > 0) { const n = LEAN[grow](S.ship); if (!n || !S.plus(n, branch(S.ship, n, run.seed + S.kills))) break; } S.close(); } else if (i % 8 === 0 || S.pause) PLAYERS[who](S); S.step(); S.ev.length = 0; } return S;
}
// how much a ship is worth to one who thinks: what stands where, how far it has gone, who goes well with whom
const W = { arm: 10, arm2: 6, way: 9, gun: 6, side0: 6, side1: 6, hull: 4, hold: 3 };
export const worthOf = (ship) => NESTS.reduce((a, n) => { const m = ship[n]; if (!m) return a; const dull = n === 'arm2' && EMPTY[ship.arm.k]?.includes(m.k); return a + (dull ? 1 : W[n] * (1 + (topOf(m.k) > 3 ? 0.3 : 0.45) * (m.lv - 1)) + (m.trait ? 3 : 0) + (m.gold ? 6 : 0) + (['side', 'way'].includes(TYPE[m.k]) ? suits(ship, m.k).length : 0)); }, 0);
// both mend alike; who is not wise buys whatever he can pay for, into whatever place, if only it has gone no less far than what stands there
export function shop(run, wise, R, grow = null) {
  while (run.hull < 60 && mendable(run) && fix(run));
  if (!wise) {
    for (let i = 0; i < 4; i++) { const l = []; run.shop.goods.forEach((m, j) => places(run, m).forEach((p) => { if (p.pay <= run.scrap && !p.nest.startsWith('bag') && (!p.out || p.out.lv <= m.lv)) l.push([j, p.nest]); })); if (canPlus(run)) for (const n of growing(run.ship)) l.push(['plus', n]); if (!l.length || R() < 0.25) break; const [j, n] = l[Math.floor(R() * l.length)]; if (j === 'plus') plusAt(run, n, branch(run.ship, n, Math.floor(R() * 9))); else { if (run.ship[n]) run.swaps = (run.swaps || 0) + 1; buy(run, j, n); run.bought = (run.bought || 0) + 1; } }
  } else for (let i = 0; i < 12; i++) {
    const now = worthOf(run.ship); let best = null, bv = 0.12; const put = (v, pay, f) => { const q = v / Math.max(4, pay + 3); if (v > 1 && q > bv) { bv = q; best = f; } };
    run.shop.goods.forEach((m, j) => places(run, m).forEach((p) => { if (p.pay > run.scrap || p.nest.startsWith('bag')) return; const s = copy(run.ship); s[p.nest] = m; put(worthOf(s) - now, p.pay, () => { if (p.out) run.swaps = (run.swaps || 0) + 1; run.bought = (run.bought || 0) + 1; return buy(run, j, p.nest); }); }));
    if (canPlus(run)) { const n = grow ? LEAN[grow](run.ship) : bestPlus(run.ship); if (n) { const s = copy(run.ship); if (s[n].lv < topOf(s[n].k)) s[n].lv++; put(grow ? 9 : Math.max(1.1, worthOf(s) - now), plusCost(run), () => plusAt(run, n, branch(run.ship, n, run.seed + run.hop))); } }
    if (!best || !best()) break;
  }
  while (run.hull < 95 && mendable(run) && fix(run));
}
export function fly(seed, grade, { fight: who = 'good', wise = true, grow = null, kit = null, set = null, want: to = undefined } = {}) {
  const run = newRun(seed, grade), times = [], hulls = [], lost = [], got = [], ups = []; let r = seed * 77 + 5; const R = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647;
  choose(run, kit ?? Math.floor(R() * 3)); if (set) set(run);
  for (let i = 0; i < HOPS + MORE && !['won', 'lost'].includes(run.at); i++) {
    if (run.at === 'map') { const want = to || (run.hull < 45 ? 1 : run.hull > 90 && run.hop > 2 ? 3 : 2); let b = 0; if (to || wise && to !== null) run.stops.forEach((s, j) => { if (Math.abs(s.danger - want) < Math.abs(run.stops[b].danger - want)) b = j; }); else b = Math.floor(R() * run.stops.length); depart(run, b); }
    const had = run.scrap, S = fight(run, who, grow); times.push(Math.round(S.t)); ups.push(S.up); lost.push([run.stop.kind || run.stop.lead || (run.stop.threat === 'boss' ? 'king' : 'plain'), Math.round(S.stat.lost ? Object.values(S.stat.lost).reduce((a, b) => a + b, 0) : 0), Math.round(run.hull - S.wall)]); if (!S.over) throw new Error(`battle ${run.hop} of flight ${seed} does not end`); finish(run, S); hulls.push(run.hull); got.push([lost.at(-1)[0], run.stop.danger, run.scrap - had]); if (run.at === 'dock') { shop(run, wise, R, grow); leave(run); }
  }
  return { run, times, hulls, lost, got, ups };
}
