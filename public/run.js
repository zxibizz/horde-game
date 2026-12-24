// The flight: what lasts longer than one battle. Three acts of three battles, each with its own chief at the end, and three
// more for those who will not go home. A chain of short battles with a fork before each, one currency for
// everything, modules that change the rules and a king known from the start. Plain data (saved as it is) and rules only.
import { rng, KINDS, HAUL, fits } from './battle.js';
import { makeDeck, CARDS, SIDES, MATE } from './cards.js';
// Cards are earned in battle and nowhere else, modules are got between battles and nowhere else.
export const HOPS = 9, MORE = 3, SHELF = 3, ARENAS = ['valley', 'lava', 'ice', 'swamp'];
// what a stop pays: in a raid all of it is on the wagons
export const paid = (s) => [s.scrap, s.kind === 'raid' ? s.scrap + HAUL : s.scrap];
// a module changes how something works (battle.js reads them by name), greed is the only one that lives here. Every module is of a type, and
// the ship has one nest for each: blow — what the finger does, gun — what shoots by itself, side — who stands at a side (two nests), hull, hold.
export const TYPES = ['blow', 'gun', 'side', 'hull', 'hold'];
const LIST = {
  blow: { echo: 18, pull: 16, blood: 16, third: 16, kill: 20 }, gun: { prism: 20, near: 16, sway: 14, flak: 14 }, side: Object.fromEntries(SIDES.map((k) => [k, 14])),
  hull: { edge: 16, close: 14, plate: 16, mirror: 14 }, hold: { greed: 10, keg: 14, flood: 12 },
};
export const MODS = Object.assign({}, ...TYPES.map((t) => LIST[t])), TYPE = Object.fromEntries(TYPES.flatMap((t) => Object.keys(LIST[t]).map((k) => [k, t])));
// a flight knows only a part of all there is: so many of each type, drawn before it begins
const POOL = { blow: 3, gun: 2, side: 3, hull: 2, hold: 2 };
// what the king does to one's habits: ash does not burn, maw swallows rockets, mute silences the helpers
export const KINGS = ['ash', 'maw', 'mute'];
// the arm chosen first; the one that pulls has no use for a module that pulls
export const armOf = (run) => run.cards.find((c) => c.startsWith('arm.'))?.slice(4) || null;
const suits = (run, k) => k !== 'pull' || armOf(run) !== 'grav';
const THREATS = [['runner', 'shield', 'bomber'], ['mole', 'banner'], ['hive', 'troll']];
export const SPARE = 40;   // one more nest, for any type but those at the sides, once in a flight
export const FIX = 20, MEND = 15, COST = 10, PATCH = 0.1;   // what a stop's gift mends, what a repair in the dock does and what the first one costs (each further one two more, till the end of the flight), and what share of the harm is patched up for nothing after a battle won (not with greed)
// a flight saved before 0.19 had six stops and ends as it began
export const lenOf = (run) => run.len || 6;
export const LEADS = { 2: 'chief', 5: 'queen' };
const crowned = (run, hop = run.hop) => hop === lenOf(run) - 1 || !!run.len && hop === HOPS - 1;
export const markOf = (run, hop) => (crowned(run, hop) ? 'king' : run.len && LEADS[hop] ? 'lead' : null);
export const threats = (hop) => THREATS.slice(0, Math.min(3, hop + 1)).flat();
const mix = (R, l) => l.map((v) => [R(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
const dice = (run, n) => rng(run.seed * 131 + run.hop * 977 + n * 7);

const pool = (R) => TYPES.flatMap((t) => mix(R, Object.keys(LIST[t])).slice(0, POOL[t]));
// what of this flight's part can still be met: helpers only once the second one has come
const owned = (run, k) => run.mods.includes(k) || run.bays.includes(k), rest = (run) => run.pool.filter((k) => suits(run, k) && !owned(run, k) && (TYPE[k] !== 'side' || run.hop >= MATE));
export function newRun(seed, grade = 1, hop = 0) {
  const R = rng(seed * 57 + 11), run = { v: 2, len: HOPS, seed, grade, hop, at: 'map', hull: 100, scrap: 0, cards: [], mods: [], bays: [null, null], spare: false, fix: COST, king: KINGS[Math.floor(R() * 3)], pool: pool(R), stops: [], stop: null, shop: null, path: [], by: {}, kills: 0 };
  run.stops = stops(run); return run;
}
// the fork: calm and poor, or dangerous and rich; what the dock behind it is sure to sell (sells: a type) is seen beforehand
function stops(run) {
  const R = dice(run, 1), long = !!run.len, lead = long && LEADS[run.hop]; if (crowned(run)) return [{ arena: ARENAS[Math.floor(R() * ARENAS.length)], threat: 'boss', danger: 2, king: run.king, scrap: 0, gift: null }];
  const who = mix(R, threats(run.hop)), where = mix(R, ARENAS), left = [...new Set(rest(run).map((k) => TYPE[k]))], sells = mix(R, left), pay = (danger) => Math.round((8 + danger * 5 + Math.min(run.hop, 5)) * 0.7), sell = (i) => (sells.length ? { sells: sells[i % sells.length] } : {});
  // the chief of an act waits on every road: a calm one, or one that pays more
  if (lead) { const by = who.filter((k) => (lead === 'chief' ? !['banner', 'hive', 'troll'].includes(k) : k !== 'hive')); return mix(R, [1, 3]).map((danger, i) => ({ lead, arena: where[i], threat: by[i], danger, scrap: pay(danger), ...sell(i), gift: danger > 1 ? null : 'fix' })); }
  // the first battle is an ordinary one; then a fork of three other kinds and a fork with one of them take turns
  const kinds = !run.hop ? [] : (long ? run.hop % 3 === 1 : run.hop % 2) ? mix(R, KINDS) : mix(R, [mix(R, KINDS)[0], null, null]), dry = (i) => (fits(who[i], kinds[i]) ? who[i] : who.find((k, j) => j > 2 && fits(k, kinds[i])) || 'runner');
  return mix(R, run.hop ? [1, 2, 3] : [1, 2]).map((danger, i) => ({ ...(kinds[i] ? { kind: kinds[i] } : {}), arena: kinds[i] === 'rush' ? 'space' : where[i], threat: dry(i), danger, scrap: kinds[i] === 'raid' ? 0 : pay(danger), ...sell(i), gift: danger === 1 && run.hop && R() < 0.6 ? 'fix' : null }));
}
export function depart(run, i) { const s = run.stops[i]; if (run.at !== 'map' || !s) return false; run.stop = s; run.at = 'fight'; return true; }
export const battleOf = (run) => ({ seed: run.seed + run.hop * 101, grade: run.grade, hull: run.hull, cards: run.cards, mods: run.mods, bays: run.bays, stop: { ...run.stop, hop: run.hop } });
export function deckOf(run, R = dice(run, 2)) { const d = makeDeck(R, run.hop, run.bays); for (const id of run.cards) d.take(id); return d; }

// the battle is over: its cards, damage and hull go into the flight
export function finish(run, S) {
  run.kills += S.kills; for (const k in S.stat.by) run.by[k] = (run.by[k] || 0) + S.stat.by[k]; run.cards = S.taken.filter((c) => CARDS[c].of !== 'side'); run.bays = [...S.deck.bays];
  const was = run.hull, end = Math.ceil(S.wall); run.path.push({ ...run.stop, won: S.over === 'won' }); run.hull = end;
  if (S.over !== 'won') { run.at = 'lost'; return run.at; } if (run.hop === lenOf(run) - 1) { run.at = 'won'; return run.at; }
  const { scrap, gift } = run.stop, k = run.mods.includes('greed') ? 2 : 1; run.got = (scrap + (S.loot || 0) + (S.spared || 0)) * k; run.scrap += run.got; run.at = 'dock';
  if (end < was && k === 1) run.hull += Math.round((was - end) * PATCH); if (gift === 'fix') run.hull = Math.min(100, run.hull + FIX); run.mended = run.hull - end; open(run); return run.at;
}
const open = (run) => { run.shop = { mods: [], roll: 4, n: 0 }; stock(run); };
// the king is dead and the flight is won; whoever wants more goes after the signal: three more stops and another king. What was won stays won
export const further = (run) => run.at === 'won' && run.len === HOPS;
export const beaten = (run) => run.at === 'won' || run.len > HOPS;
export function onward(run) {
  if (!further(run)) return false; run.len = HOPS + MORE; run.king = KINGS[(KINGS.indexOf(run.king) + 1 + (run.seed % 2)) % 3]; run.scrap += 20; run.got = 20; run.mended = 0; run.at = 'dock'; open(run); return true;
}
// the shelf: one of the type promised on the map, then other types first
function stock(run) {
  const l = mix(dice(run, 10 + run.shop.n), rest(run)), out = [], put = (k) => { if (k && out.length < SHELF && !out.includes(k)) out.push(k); }, want = run.path[run.path.length - 1]?.sells;
  put(l.find((k) => TYPE[k] === want)); for (const k of l) if (!out.some((q) => TYPE[q] === TYPE[k])) put(k); l.forEach(put); run.shop.mods = out;
}
export const price = (run, id) => MODS[id], worth = (id) => Math.floor(MODS[id] / 3);
// whose place a module would take: nobody's when its nest is empty or the spare one is; else one of these has to go, for a third of its price
export function rivals(run, id) {
  const t = TYPE[id]; if (t === 'side') return run.bays.includes(null) ? [] : [...run.bays];
  const same = run.mods.filter((k) => TYPE[k] === t), over = TYPES.reduce((a, q) => a + Math.max(0, run.mods.filter((k) => TYPE[k] === q).length - 1), 0); return !same.length || run.spare && !over ? [] : same;
}
export function buy(run, id, out = null) {
  if (run.at !== 'dock' || !run.shop.mods.includes(id)) return false; const l = rivals(run, id); if (l.length === 1) out = l[0]; if (l.length ? !l.includes(out) : out) return false; const gain = out ? worth(out) : 0; if (MODS[id] > run.scrap + gain) return false;
  run.scrap += gain - MODS[id]; run.shop.mods.splice(run.shop.mods.indexOf(id), 1);
  if (TYPE[id] === 'side') { run.bays[run.bays.indexOf(out)] = id; (run.been ||= []).push(out); } else if (out) run.mods[run.mods.indexOf(out)] = id; else run.mods.push(id); return true;
}
export function widen(run) { if (run.at !== 'dock' || run.spare || run.scrap < SPARE) return false; run.scrap -= SPARE; run.spare = true; return true; }
export const mendable = (run) => run.hull < 100 && !run.mods.includes('greed');
export function fix(run) { if (run.at !== 'dock' || !mendable(run) || run.scrap < run.fix) return false; run.scrap -= run.fix; run.fix += 2; run.hull = Math.min(100, run.hull + MEND); return true; }
export function restock(run) { if (run.at !== 'dock' || run.scrap < run.shop.roll) return false; run.scrap -= run.shop.roll; run.shop.roll += 2; run.shop.n++; stock(run); return true; }
export function sell(run, id) { const i = run.mods.indexOf(id); if (run.at !== 'dock' || i < 0) return false; run.mods.splice(i, 1); run.scrap += worth(id); return true; }
export function leave(run) { if (run.at !== 'dock') return false; run.hop++; run.shop = null; run.stop = null; run.at = 'map'; run.stops = stops(run); return true; }
const WAS = { 'rocket.split': 'blow.split', 'rocket.nuke': 'blow.wide', 'rocket.double': 'blow.again', 'rocket.napalm': 'blow.trail' };
// before 0.24 helpers were cards and any module went into any place: such a flight goes on by the rules of today, one module of a type is kept
function renew(r) {
  if (Array.isArray(r.cards) && r.cards.length && !r.cards.some((c) => `${c}`.startsWith('arm.'))) r.cards = ['arm.rocket', ...r.cards.map((c) => WAS[c] || c).filter((c) => CARDS[c] && (CARDS[c].who || ['rocket']).includes('rocket'))];   // before 0.17 there were classes: they go on with the rocket
  const d = makeDeck(() => 0.5, r.hop); r.cards = r.cards.filter((c) => CARDS[c]).map((c) => d.take(c)).filter((c) => c && CARDS[c].of !== 'side' && !(CARDS[c].gold && !d.bays.includes(CARDS[c].side))); r.bays = [...d.bays]; const had = r.mods.length; r.mods = r.mods.map((k) => (k === 'refill' ? 'keg' : k)).filter((k) => MODS[k] && TYPE[k] !== 'side').filter((k, i, l) => l.findIndex((q) => TYPE[q] === TYPE[k]) === i);
  r.scrap += 5 * (had - r.mods.length + (r.shop?.gift ? 1 : 0));   // for what has found no place
  r.v = 2; r.spare = false; r.fix = COST; r.pool = pool(rng(r.seed * 57 + 11)); delete r.slots; for (const s of [...r.stops, ...(r.stop ? [r.stop] : [])]) if (s.gift !== 'fix') s.gift = null; if (r.at === 'dock' && r.shop) open(r);
}
// a saved flight that can be flown on; anything else is as good as none
export function whole(r) {
  const num = (v) => Number.isFinite(v); try {
    if (r?.v === 1) renew(r);
    if (!r || r.v !== 2 || !['map', 'fight', 'dock'].includes(r.at) || ![r.seed, r.grade, r.hop, r.hull, r.scrap, r.kills, r.fix].every(num) || r.hop < 0 || ![undefined, HOPS, HOPS + MORE].includes(r.len) || r.hop >= lenOf(r) || r.hull <= 0 || !KINGS.includes(r.king)) return null;
    if (!r.cards.every((c) => CARDS[c]) || !r.mods.every((m) => MODS[m] && TYPE[m] !== 'side') || !Array.isArray(r.bays) || r.bays.length !== 2 || !r.bays.every((k) => k === null || SIDES.includes(k)) || !Array.isArray(r.pool) || !r.pool.every((m) => MODS[m]) || !Array.isArray(r.path) || !r.by || typeof r.by !== 'object' || !r.stops.length || ![...r.stops, ...(r.stop ? [r.stop] : [])].every((s) => (s.kind === 'rush' ? s.arena === 'space' : ARENAS.includes(s.arena)) && (s.sells === undefined || TYPES.includes(s.sells)) && (s.kind === undefined || KINDS.includes(s.kind)) && (s.lead === undefined || Object.values(LEADS).includes(s.lead) && !s.kind) && (s.threat === 'boss' || THREATS.flat().includes(s.threat))) || r.at === 'dock' !== !!r.shop || r.shop && !(r.shop.mods.every((m) => MODS[m]) && [r.shop.roll, r.shop.n].every(num)) || r.at === 'fight' && !r.stop) return null; return r;
  } catch { return null; }
}
