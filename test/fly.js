// Whole flights without a screen, for the tests and the balance: who = { fight: one of PLAYERS, wise: chooses with sense in the dock and on the map }
import { makeBattle, PLAYERS } from '../public/battle.js';
import { newRun, depart, battleOf, deckOf, finish, buy, fix, leave, price, mendable, rivals, widen, MODS, TYPE, SPARE, HOPS, MORE } from '../public/run.js';
export function fight(run, who, till = 30 * 400) { const S = makeBattle(battleOf(run)); S.want = run.want; let i = 0; for (; i < till && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS[who](S); S.step(); S.ev.length = 0; } return S; }
// what is of use to anyone, the best first; the others ask for a build of their own
const LIKES = ['pull', 'echo', 'prism', 'near', 'close', 'plate', 'keg', 'blood', 'third', 'mirror', 'kill', 'flak', 'sway'];
// both mend alike; who is not wise buys whatever he can pay for, into whatever place
export function shop(run, wise, R) {
  const cost = (k, out) => price(run, k) - (out ? Math.floor(MODS[out] / 3) : 0); while (run.hull < 60 && mendable(run) && fix(run));
  if (!wise) { for (let i = 0; i < 3; i++) { const l = run.shop.mods.filter((k) => price(run, k) <= run.scrap); if (!l.length || R() < 0.3) break; const k = l[Math.floor(R() * l.length)], q = rivals(run, k); buy(run, k, q.length ? q[Math.floor(R() * q.length)] : null); } }
  else for (let i = 0; i < 6; i++) {
    const D = deckOf(run), rank = (k) => { const n = LIKES.indexOf(k); return n < 0 ? 99 : n; }, l = [];
    for (const k of run.shop.mods) { const q = rivals(run, k); if (TYPE[k] === 'side') { const out = q.length ? q.reduce((a, b) => (D.suits(a, b).length <= D.suits(b, a).length ? a : b)) : null; if (D.suits(k, out).length > (out ? D.suits(out).length + 1 : 0)) l.push([20, k, out]); } else if (rank(k) < 99) { const out = q.length ? q.reduce((a, b) => (rank(a) > rank(b) ? a : b)) : null; if (!out || rank(k) < rank(out) - 2) l.push([rank(k) + (out ? 10 : 0), k, out]); } }
    const can = l.filter(([, k, out]) => cost(k, out) <= run.scrap).sort((a, b) => a[0] - b[0]); if (!can.length || !buy(run, can[0][1], can[0][2])) break;
  }
  if (wise && run.scrap > SPARE + 25) widen(run); while (run.hull < 95 && mendable(run) && fix(run));
}
export function fly(seed, grade, { fight: who = 'good', wise = true, mods = null, want: to = undefined } = {}) {
  const run = newRun(seed, grade), times = [], hulls = [], lost = [], got = []; let r = seed * 77 + 5; const R = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647;
  if (mods) run.mods = [...mods];
  for (let i = 0; i < HOPS + MORE && !['won', 'lost'].includes(run.at); i++) {
    if (run.at === 'map') { const want = to || (run.hull < 45 ? 1 : run.hull > 90 && run.mods.length > 2 ? 3 : 2); let b = 0; if (to || wise && to !== null) run.stops.forEach((s, j) => { if (Math.abs(s.danger - want) < Math.abs(run.stops[b].danger - want)) b = j; }); else b = Math.floor(R() * run.stops.length); depart(run, b); }
    const had = run.scrap, S = fight(run, who); times.push(Math.round(S.t)); lost.push([run.stop.kind || run.stop.lead || (run.stop.threat === 'boss' ? 'king' : 'plain'), Math.round(S.stat.lost), Math.round(run.hull - S.wall)]); if (!S.over) throw new Error(`battle ${run.hop} of flight ${seed} does not end`); finish(run, S); hulls.push(run.hull); got.push([lost.at(-1)[0], run.stop.danger, run.scrap - had]); if (run.at === 'dock') { shop(run, wise, R); leave(run); }
  }
  return { run, times, hulls, lost, got };
}
