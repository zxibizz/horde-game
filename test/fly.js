// Whole flights without a screen, for the tests and the balance: who = { fight: one of PLAYERS, wise: chooses with sense in the dock and on the map }
import { makeBattle, PLAYERS } from '../public/battle.js';
import { newRun, depart, battleOf, finish, buy, fix, leave, price, sell, mendable, wider, widen, MODS, HOPS, MORE } from '../public/run.js';
export function fight(run, who, till = 30 * 400) { const S = makeBattle(battleOf(run)); S.want = run.want; let i = 0; for (; i < till && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS[who](S); S.step(); S.ev.length = 0; } return S; }
// what is of use to anyone, the best first; the others ask for a build of their own
const LIKES = ['pull', 'tenth', 'refill', 'echo', 'near', 'prism', 'close', 'blood'];
export function shop(run, wise, R) {
  if (!wise) { if (R() < 0.5) widen(run); for (let i = 0; i < 6; i++) { const l = run.shop.mods.filter((k) => price(run, k) <= run.scrap); if (!l.length) break; if (!buy(run, l[Math.floor(R() * l.length)]) && R() < 0.5) break; } return; }
  while (run.hull < 60 && mendable(run) && fix(run));
  for (let i = 0; i < 6; i++) { const l = run.shop.mods.filter((k) => price(run, k) <= run.scrap && LIKES.includes(k)).sort((a, b) => LIKES.indexOf(a) - LIKES.indexOf(b)); if (run.mods.length >= run.slots && l.length && wider(run) !== null && wider(run) + price(run, l[0]) <= run.scrap) widen(run); if (!l.length || !buy(run, l[0])) break; }
  while (run.hull < 95 && mendable(run) && fix(run));
}
export function fly(seed, grade, { fight: who = 'good', wise = true, mods = null, want: to = undefined } = {}) {
  const run = newRun(seed, grade), times = [], hulls = []; let r = seed * 77 + 5; const R = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647;
  if (mods) { run.mods = [...mods]; run.stops = run.stops.map((s) => ({ ...s, gift: MODS[s.gift] ? 'card' : s.gift })); }
  for (let i = 0; i < HOPS + MORE && !['won', 'lost'].includes(run.at); i++) {
    if (run.at === 'map') { const want = to || (run.hull < 45 ? 1 : run.hull > 90 && run.mods.length > 2 ? 3 : 2); let b = 0; if (to || wise && to !== null) run.stops.forEach((s, j) => { if (Math.abs(s.danger - want) < Math.abs(run.stops[b].danger - want)) b = j; }); else b = Math.floor(R() * run.stops.length); depart(run, b); }
    const S = fight(run, who); times.push(Math.round(S.t)); if (!S.over) throw new Error(`battle ${run.hop} of flight ${seed} does not end`); finish(run, S); hulls.push(run.hull); if (run.at === 'dock') { shop(run, wise, R); leave(run); }
  }
  return { run, times, hulls };
}
