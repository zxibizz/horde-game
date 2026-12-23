// Whole flights without a screen, for the tests and the balance: who = { fight: one of PLAYERS, wise: chooses with sense in the dock and on the map }
import { makeBattle, PLAYERS } from '../public/battle.js';
import { newRun, depart, battleOf, finish, buy, fix, leave, price, sell, mendable, deckOf, MODS, HOPS } from '../public/run.js';
import { CARDS } from '../public/cards.js';
export function fight(run, who, till = 30 * 400) { const S = makeBattle(battleOf(run)); let i = 0; for (; i < till && !S.over; i++) { if (i % 8 === 0 || S.pause) PLAYERS[who](S); S.step(); S.ev.length = 0; } return S; }
export function shop(run, wise, R) {
  if (!wise) { for (let i = 0; i < 6; i++) { const l = [...run.shop.cards, ...run.shop.mods].filter((k) => price(run, k) <= run.scrap); if (!l.length) break; if (!buy(run, l[Math.floor(R() * l.length)]) && R() < 0.5) break; } return; }
  while (run.hull < 60 && mendable(run) && fix(run));
  for (let i = 0; i < 12; i++) { const d = deckOf(run), v = (k) => (MODS[k] ? 5 : (CARDS[k].gold ? 50 : 0) + (d.road(k)?.n || 0) * 3 + d.lv(k) * 3), l = [...run.shop.cards, ...run.shop.mods].filter((k) => price(run, k) <= run.scrap && !(MODS[k] && run.mods.length > 3)).sort((a, b) => v(b) - v(a)); if (!l.length || !buy(run, l[0])) break; }
  while (run.hull < 95 && mendable(run) && fix(run));
}
export function fly(seed, grade, { fight: who = 'good', wise = true, mods = null } = {}) {
  const run = newRun(seed, grade), times = [], hulls = []; let r = seed * 77 + 5; const R = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647;
  if (mods) { run.mods = [...mods]; run.stops = run.stops.map((s) => ({ ...s, gift: MODS[s.gift] ? 'card' : s.gift })); }
  for (let i = 0; i < HOPS * 2 && !['won', 'lost'].includes(run.at); i++) {
    if (run.at === 'map') { const want = run.hull < 45 ? 1 : 3; let b = 0; if (wise) run.stops.forEach((s, j) => { if (Math.abs(s.danger - want) < Math.abs(run.stops[b].danger - want)) b = j; }); else b = Math.floor(R() * run.stops.length); depart(run, b); }
    const S = fight(run, who); times.push(Math.round(S.t)); if (!S.over) throw new Error(`battle ${run.hop} of flight ${seed} does not end`); finish(run, S); hulls.push(run.hull); if (run.at === 'dock') { shop(run, wise, R); leave(run); }
  }
  return { run, times, hulls };
}
