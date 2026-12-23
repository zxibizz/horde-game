// The flight: what lasts longer than one battle. Three acts of three battles, each with its own chief at the end, and three
// more for those who will not go home. A chain of short battles with a fork before each, one currency for
// everything, modules that change the rules and a king known from the start. Plain data (saved as it is) and rules only.
import { rng, KINDS, HAUL, fits } from './battle.js';
import { makeDeck, CARDS } from './cards.js';
// Cards are earned in battle and nowhere else, modules are got between battles and nowhere else.
export const HOPS = 9, MORE = 3, SLOTS = 3, SHELF = 3, ARENAS = ['valley', 'lava', 'ice', 'swamp'];
// what a stop pays: in a raid a little for sure, and the rest is on the wagons
export const paid = (s) => [s.scrap, s.kind === 'raid' ? s.scrap + HAUL : s.scrap];
// a module changes how something works (battle.js reads them by name), greed is the only one that lives here
export const MODS = { pull: 16, tenth: 18, edge: 16, refill: 16, flood: 14, greed: 12, tandem: 18, blood: 18, prism: 20, close: 14, near: 16, echo: 18 };
// what the king does to one's habits: ash does not burn, maw swallows rockets, mute silences the helpers
export const KINGS = ['ash', 'maw', 'mute'];
// the arm chosen first; the one that pulls has no use for a module that pulls
export const armOf = (run) => run.cards.find((c) => c.startsWith('arm.'))?.slice(4) || null;
const suits = (run, k) => k !== 'pull' || armOf(run) !== 'grav';
const THREATS = [['runner', 'shield', 'bomber'], ['mole', 'banner'], ['hive', 'troll']];
const WIDER = [18, 30, 42];   // a flight begins with SLOTS places for modules, each further one costs more
export const FIX = 25, MEND = 25, PATCH = 1 / 3;   // what a stop's gift mends, what a repair in the dock does, and what share of the harm is patched up for nothing after a battle won (not with greed)
// a flight saved before 0.19 had six stops and ends as it began
export const lenOf = (run) => run.len || 6;
export const LEADS = { 2: 'chief', 5: 'queen' };
const crowned = (run, hop = run.hop) => hop === lenOf(run) - 1 || !!run.len && hop === HOPS - 1;
export const markOf = (run, hop) => (crowned(run, hop) ? 'king' : run.len && LEADS[hop] ? 'lead' : null);
export const threats = (hop) => THREATS.slice(0, Math.min(3, hop + 1)).flat();
const mix = (R, l) => l.map((v) => [R(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
const dice = (run, n) => rng(run.seed * 131 + run.hop * 977 + n * 7);

export function newRun(seed, grade = 1, hop = 0) {
  const R = rng(seed * 57 + 11), run = { v: 1, len: HOPS, seed, grade, hop, at: 'map', hull: 100, scrap: 0, cards: [], mods: [], slots: SLOTS, king: KINGS[Math.floor(R() * 3)], stops: [], stop: null, shop: null, path: [], by: {}, kills: 0 };
  run.stops = stops(run); return run;
}
// the fork: calm and poor, or dangerous and rich; the prize is seen beforehand
function stops(run) {
  const R = dice(run, 1), long = !!run.len, lead = long && LEADS[run.hop]; if (crowned(run)) return [{ arena: ARENAS[Math.floor(R() * ARENAS.length)], threat: 'boss', danger: 2, king: run.king, scrap: 0, gift: null }];
  const who = mix(R, threats(run.hop)), where = mix(R, ARENAS), mods = mix(R, Object.keys(MODS).filter((k) => suits(run, k) && !run.mods.includes(k)));
  // the cards may be all taken already: then a stop promises a repair instead
  const card = !long || deckOf(run).left() ? 'card' : 'fix', pay = (danger) => (long ? Math.round((8 + danger * 5 + Math.min(run.hop, 5)) * 0.7) : 8 + danger * 5 + run.hop);
  // the chief of an act waits on every road: a calm one, or one that pays with a module
  if (lead) { const by = who.filter((k) => (lead === 'chief' ? !['banner', 'hive', 'troll'].includes(k) : k !== 'hive')); return mix(R, [1, 3]).map((danger, i) => ({ lead, arena: where[i], threat: by[i], danger, scrap: pay(danger), gift: danger > 1 ? mods[0] : 'fix' })); }
  // the first battle is an ordinary one; then a fork of three other kinds and a fork with one of them take turns
  const kinds = !run.hop ? [] : (long ? run.hop % 3 === 1 : run.hop % 2) ? mix(R, KINDS) : mix(R, [mix(R, KINDS)[0], null, null]), dry = (i) => (fits(who[i], kinds[i]) ? who[i] : who.find((k, j) => j > 2 && fits(k, kinds[i])) || 'runner');
  return mix(R, run.hop ? [1, 2, 3] : [1, 2]).map((danger, i) => ({ ...(kinds[i] ? { kind: kinds[i] } : {}), arena: kinds[i] === 'rush' ? 'space' : where[i], threat: dry(i), danger, scrap: kinds[i] === 'raid' ? Math.round(pay(danger) * 0.35) : pay(danger), gift: danger === 3 || danger === 2 && !run.hop ? mods[0] : danger === 2 ? card : run.hop && R() < 0.6 ? 'fix' : null }));
}
export function depart(run, i) { const s = run.stops[i]; if (run.at !== 'map' || !s) return false; run.stop = s; run.at = 'fight'; return true; }
export const battleOf = (run) => ({ seed: run.seed + run.hop * 101, grade: run.grade, hull: run.hull, cards: run.cards, mods: run.mods, stop: { ...run.stop, hop: run.hop } });
export function deckOf(run, R = dice(run, 2)) { const d = makeDeck(R, run.hop); for (const id of run.cards) d.take(id); return d; }

// the battle is over: its cards, damage and hull go into the flight
export function finish(run, S) {
  run.kills += S.kills; for (const k in S.stat.by) run.by[k] = (run.by[k] || 0) + S.stat.by[k]; run.cards = [...S.taken];
  const was = run.hull, end = Math.ceil(S.wall); run.path.push({ ...run.stop, won: S.over === 'won' }); run.hull = end;
  if (S.over !== 'won') { run.at = 'lost'; return run.at; } if (run.hop === lenOf(run) - 1) { run.at = 'won'; return run.at; }
  const { scrap, gift } = run.stop, k = run.mods.includes('greed') ? 2 : 1; run.got = (scrap + (S.loot || 0)) * k; run.scrap += run.got; run.at = 'dock';
  run.shop = { mods: [], gift: null, fix: 5, roll: 4, n: 0 }; if (end < was && k === 1) run.hull += Math.round((was - end) * PATCH); if (gift === 'fix') run.hull = Math.min(100, run.hull + FIX); run.mended = run.hull - end;
  if (MODS[gift]) { if (run.mods.length < run.slots) run.mods.push(gift); else run.shop.gift = gift; } stock(run); return run.at;
}
// the king is dead and the flight is won; whoever wants more goes after the signal: three more stops and another king. What was won stays won
export const further = (run) => run.at === 'won' && run.len === HOPS;
export const beaten = (run) => run.at === 'won' || run.len > HOPS;
export function onward(run) {
  if (!further(run)) return false; run.len = HOPS + MORE; run.king = KINGS[(KINGS.indexOf(run.king) + 1 + (run.seed % 2)) % 3]; run.scrap += 20; run.got = 20; run.mended = 0; run.at = 'dock'; run.shop = { mods: [], gift: null, fix: 5, roll: 4, n: 0 }; stock(run); return true;
}
function stock(run) {
  const R = dice(run, 10 + run.shop.n), gift = run.shop.gift; run.shop.mods = [...(gift ? [gift] : []), ...mix(R, Object.keys(MODS).filter((k) => suits(run, k) && !run.mods.includes(k) && k !== gift)).slice(0, gift ? SHELF - 1 : SHELF)];
}
export const price = (run, id) => (id === run.shop.gift ? 0 : MODS[id]);
export function buy(run, id) {
  if (run.at !== 'dock' || !run.shop.mods.includes(id) || price(run, id) > run.scrap || run.mods.length >= run.slots) return false;
  run.scrap -= price(run, id); run.shop.mods.splice(run.shop.mods.indexOf(id), 1); run.mods.push(id); if (id === run.shop.gift) run.shop.gift = null; return true;
}
export const wider = (run) => WIDER[run.slots - SLOTS] ?? null;
export function widen(run) { const p = wider(run); if (run.at !== 'dock' || p === null || p > run.scrap) return false; run.scrap -= p; run.slots++; return true; }
export const mendable = (run) => run.hull < 100 && !run.mods.includes('greed');
export function fix(run) { if (run.at !== 'dock' || !mendable(run) || run.scrap < run.shop.fix) return false; run.scrap -= run.shop.fix; run.shop.fix += 2; run.hull = Math.min(100, run.hull + MEND); return true; }
export function restock(run) { if (run.at !== 'dock' || run.scrap < run.shop.roll) return false; run.scrap -= run.shop.roll; run.shop.roll += 2; run.shop.n++; stock(run); return true; }
export const worth = (id) => Math.floor(MODS[id] / 2);
export function sell(run, id) { const i = run.mods.indexOf(id); if (run.at !== 'dock' || i < 0) return false; run.mods.splice(i, 1); run.scrap += worth(id); return true; }
export function leave(run) { if (run.at !== 'dock') return false; run.hop++; run.shop = null; run.stop = null; run.at = 'map'; run.stops = stops(run); return true; }
const WAS = { 'rocket.split': 'blow.split', 'rocket.nuke': 'blow.wide', 'rocket.double': 'blow.again', 'rocket.napalm': 'blow.trail' };
// a saved flight that can be flown on; anything else is as good as none
export function whole(r) {
  const num = (v) => Number.isFinite(v); try {
    if (r && r.slots === undefined) r.slots = 4;   // 0.13 had four places from the start
    if (!r || !(r.slots >= SLOTS && r.slots <= SLOTS + WIDER.length) || r.v !== 1 || !['map', 'fight', 'dock'].includes(r.at) || ![r.seed, r.grade, r.hop, r.hull, r.scrap, r.kills].every(num) || r.hop < 0 || ![undefined, HOPS, HOPS + MORE].includes(r.len) || r.hop >= lenOf(r) || r.hull <= 0 || !KINGS.includes(r.king)) return null;
    if (Array.isArray(r.cards) && r.cards.length && !r.cards.some((c) => `${c}`.startsWith('arm.'))) r.cards = ['arm.rocket', ...r.cards.map((c) => WAS[c] || c).filter((c) => CARDS[c] && (CARDS[c].who || ['rocket']).includes('rocket'))];   // before 0.17 there were classes: they go on with the rocket
    if (!r.cards.every((c) => CARDS[c]) || !r.mods.every((m) => MODS[m]) || !Array.isArray(r.path) || !r.by || typeof r.by !== 'object' || !r.stops.length || ![...r.stops, ...(r.stop ? [r.stop] : [])].every((s) => (s.kind === 'rush' ? s.arena === 'space' : ARENAS.includes(s.arena)) && (s.kind === undefined || KINDS.includes(s.kind)) && (s.lead === undefined || Object.values(LEADS).includes(s.lead) && !s.kind) && (s.threat === 'boss' || THREATS.flat().includes(s.threat))) || r.at === 'dock' !== !!r.shop || r.shop && !(r.shop.mods.every((m) => MODS[m]) && [r.shop.fix, r.shop.roll, r.shop.n].every(num)) || r.at === 'fight' && !r.stop) return null; return r;
  } catch { return null; }
}
