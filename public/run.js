// The flight: what lasts longer than one battle. Three acts of three battles, each with its own chief at the end, and three
// more for those who will not go home. A chain of short battles with a fork before each, one currency, a ship built out of
// modules (ship.js) and a king known from the start. Plain data (saved as it is) and rules only.
import { rng, KINDS, HAUL, fits } from './battle.js';
import { TYPES, TYPE, KEYS, BAG, KINDS_OF, BRANCH, forkOf, SIDES, GUNS, GONE, modern, traitsOf, topOf, bare, copy, mod, plus, minus, fitsIn, nestsOf, shipOf, sound } from './ship.js';
export const HOPS = 9, MORE = 3, SHELF = 5, KITS = 3, ARENAS = ['valley', 'lava', 'ice', 'swamp'];
// what a stop pays: in a raid all of it is on the wagons
export const paid = (s) => [s.scrap, s.kind === 'raid' ? s.scrap + HAUL : s.scrap];
// a flight knows only a part of all there is: so many of each type, drawn before it begins
const POOL = { arm: 5, gun: 3, side: 5, hull: 3, hold: 3 };
// what a module is worth: by its type, so much more for every plus already on it and for what only a find has
export const COST = { arm: 14, gun: 12, side: 12, hull: 12, hold: 10 }, STEP = 6, FIND = 8, GROW = 8, GROWS = 4;   // GROW: a plus bought in the dock, GROWS: each further one in the same dock costs so much more
// what the shelf brings by the number of the battle behind: pluses already on a ware (for certain, and one more by chance), the chance that an arm has something of its own
const MADE = [0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 2], LUCK = [0, 0.35, 0.35, 0.5, 0.5, 0.5, 0.7, 0.7, 0.7, 0.8, 0.8, 0.8];
// what the king does to one's habits: ash does not burn, maw swallows rockets, mute silences the helpers
export const KINGS = ['ash', 'maw', 'mute'];
export const armOf = (run) => run.ship?.arm?.k || null;
const THREATS = [['runner', 'shield', 'bomber'], ['mole', 'banner'], ['hive', 'troll']];
export const FIX = 20, MEND = 15, REPAIR = 10, PATCH = 0.1;   // what a stop's gift mends, what a repair in the dock does and what the first one costs (each further one two more, till the end of the flight), and what share of the harm is patched up for nothing after a battle won (not with greed)
// a flight saved before 0.19 had six stops and ends as it began
export const lenOf = (run) => run.len || 6;
export const LEADS = { 2: 'chief', 5: 'queen' };
const crowned = (run, hop = run.hop) => hop === lenOf(run) - 1 || !!run.len && hop === HOPS - 1;
export const markOf = (run, hop) => (crowned(run, hop) ? 'king' : run.len && LEADS[hop] ? 'lead' : null);
export const threats = (hop) => THREATS.slice(0, Math.min(3, hop + 1)).flat();
const mix = (R, l) => l.map((v) => [R(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
const dice = (run, n) => rng(run.seed * 131 + run.hop * 977 + n * 7);

const pool = (R) => TYPES.flatMap((t) => mix(R, KINDS_OF[t]).slice(0, POOL[t]));
// what of this flight's part can still be met: a second arm of a kind makes the first stronger, of the rest one is enough
const owned = (run, k) => KEYS.some((n) => run.ship?.[n]?.k === k), rest = (run) => run.pool.filter((k) => TYPE[k] === 'arm' || !owned(run, k));
// what a flight begins with: an arm, a gun and a helper; one of three, and one of them has the plain machine gun
function kits(R) {
  const arms = mix(R, KINDS_OF.arm), sides = mix(R, SIDES), guns = ['auto', ...mix(R, GUNS.filter((k) => k !== 'auto'))];
  return mix(R, Array.from({ length: KITS }, (_, i) => ({ arm: mod(arms[i]), gun: mod(guns[i]), side0: mod(sides[i]) })));
}
export function newRun(seed, grade = 1, hop = 0) {
  const R = rng(seed * 57 + 11), run = { v: 3, len: HOPS, seed, grade, hop, at: 'kit', hull: 100, scrap: 0, ship: null, points: 0, been: [], fix: REPAIR, king: KINGS[Math.floor(R() * 3)], pool: pool(R), kits: kits(R), stops: [], stop: null, shop: null, path: [], by: {}, kills: 0 };
  run.stops = stops(run); return run;
}
export function choose(run, i) { const k = run.at === 'kit' && run.kits[i]; if (!k) return false; run.ship = copy({ ...bare(), ...k }); run.kits = []; run.at = 'map'; return true; }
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
export const battleOf = (run) => ({ seed: run.seed + run.hop * 101, grade: run.grade, hull: run.hull, ship: run.ship, points: run.points, stop: { ...run.stop, hop: run.hop } });

// the battle is over: its ship, damage and hull go into the flight
export function finish(run, S) {
  run.kills += S.kills; for (const k in S.stat.by) run.by[k] = (run.by[k] || 0) + S.stat.by[k]; run.ship = copy(S.ship); run.points = S.points;
  const was = run.hull, end = Math.ceil(S.wall); run.path.push({ ...run.stop, won: S.over === 'won' }); run.hull = end;
  if (S.over !== 'won') { run.at = 'lost'; return run.at; } if (run.hop === lenOf(run) - 1) { run.at = 'won'; return run.at; }
  const { scrap, gift } = run.stop, k = greedy(run) ? 2 : 1; run.got = (scrap + (S.loot || 0) + (S.spared || 0)) * k; run.scrap += run.got; run.at = 'dock';
  if (end < was && !stingy(run)) run.hull += Math.round((was - end) * PATCH); if (gift === 'fix') run.hull = Math.min(100, run.hull + FIX); run.mended = run.hull - end; open(run); return run.at;
}
export const greedy = (run) => run.ship.hold?.k === 'greed'; const stingy = (run) => owned(run, 'greed');   // it pays while it stands in its nest and spoils the repair even from the bag
const open = (run) => { run.shop = { goods: [], roll: 4, n: 0, plus: 0, added: [] }; stock(run); };
// the king is dead and the flight is won; whoever wants more goes after the signal: three more stops and another king. What was won stays won
export const further = (run) => run.at === 'won' && run.len === HOPS;
export const beaten = (run) => run.at === 'won' || run.len > HOPS;
export function onward(run) {
  if (!further(run)) return false; run.len = HOPS + MORE; run.king = KINGS[(KINGS.indexOf(run.king) + 1 + (run.seed % 2)) % 3]; run.scrap += 20; run.got = 20; run.mended = 0; run.at = 'dock'; open(run); return true;
}
// a ware: plain in the first act, with a plus or two already on it in the second, with two or three in the third
function ware(run, R, k) {
  const m = mod(k, Math.min(topOf(k), 1 + MADE[run.hop] + (run.hop > 2 && R() < 0.5 ? 1 : 0))), pick = (l) => l[Math.floor(R() * l.length)];
  if (m.lv >= forkOf(k) && BRANCH[k]) m.to = pick(BRANCH[k]); if (TYPE[k] === 'arm' && R() < LUCK[run.hop]) m.trait = pick(traitsOf(k)); return m;
}
// the shelf: one of the type promised on the map, always an arm or a gun, then other types first and never three of one
function stock(run) {
  const R = dice(run, 10 + run.shop.n), l = mix(R, rest(run)), out = [], n = (t) => out.filter((q) => TYPE[q] === t).length, put = (k) => { if (k && out.length < SHELF && !out.includes(k)) out.push(k); }, want = run.path[run.path.length - 1]?.sells;
  put(l.find((k) => TYPE[k] === want)); if (!n('arm') && !n('gun')) put(l.find((k) => TYPE[k] === 'arm' || TYPE[k] === 'gun'));
  for (const most of [1, 2, 9]) for (const k of l) if (n(TYPE[k]) < most) put(k); run.shop.goods = out.map((k) => ware(run, R, k));
}
const base = (m) => (topOf(m.k) < 2 ? 10 : COST[TYPE[m.k]]) + (m.trait ? FIND : 0), grown = (m) => (m.lv - 1 + (m.gold ? 1 : 0)) * STEP;
export const price = (m) => base(m) + grown(m), worth = (m) => (m ? Math.floor(base(m) / 2) + grown(m) : 0);
// where a ware could go: into a nest of its type or into the bag. What stands there is sold in the same breath, out: what it is
export function places(run, m) {
  const l = nestsOf(TYPE[m.k]).map((nest) => ({ nest, out: run.ship[nest], pay: price(m) - worth(run.ship[nest]) })), bare = l.filter((p) => !p.out), bag = BAG.find((n) => !run.ship[n]);
  if (TYPE[m.k] === 'side' && bare.length === 2) l.pop(); if (bag) l.push({ nest: bag, out: null, pay: price(m) }); return l;
}
const forget = (run, nest) => { run.shop.added = run.shop.added.filter((n) => n !== nest); }, gone = (run, m) => { if (m && TYPE[m.k] === 'side' && !run.been.includes(m.k)) run.been.push(m.k); };
export function buy(run, i, nest) {
  const m = run.at === 'dock' && run.shop.goods[i], p = m && places(run, m).find((q) => q.nest === nest); if (!p || p.pay > run.scrap) return false;
  run.scrap -= p.pay; run.shop.goods.splice(i, 1); gone(run, p.out); forget(run, nest); run.ship[nest] = m; return true;
}
// the last arm is never sold: with nothing to strike with there is no flight
export const sellable = (run, nest) => run.at === 'dock' && !!run.ship[nest] && (nest !== 'arm' || !!run.ship.arm2);
const settle = (run) => { if (!run.ship.arm && run.ship.arm2) { run.ship.arm = run.ship.arm2; run.ship.arm2 = null; if (run.shop) run.shop.added = run.shop.added.map((n) => (n === 'arm2' ? 'arm' : n)); } };
export function sell(run, nest) { if (!sellable(run, nest)) return false; const m = run.ship[nest]; run.scrap += worth(m); gone(run, m); forget(run, nest); run.ship[nest] = null; settle(run); return true; }
// two places change what stands in them: a nest and the bag, the two arms, the two sides
const loose = (run) => run.at === 'dock' || run.at === 'map';
export function movable(run, a, b) { const s = run.ship, x = s[a], y = s[b]; return loose(run) && a !== b && !!x && fitsIn(s, x.k, b) && (!y || fitsIn(s, y.k, a)) && !(a === 'arm' && !y && !s.arm2); }
export function move(run, a, b) {
  if (!movable(run, a, b)) return false; const s = run.ship, x = s[a]; if (BAG.includes(b)) gone(run, x); [s[a], s[b]] = [s[b], x];
  if (run.shop) run.shop.added = run.shop.added.map((n) => (n === a ? b : n === b ? a : n)); settle(run); return true;
}
// a plus: for a point brought from battle, and when there are none for scrap. Till the dock is left it can be taken back, the dearest first
export const plusCost = (run) => (run.points > 0 ? 0 : GROW + GROWS * run.shop.plus), canPlus = (run) => run.at === 'dock' && plusCost(run) <= run.scrap;
export function plusAt(run, nest, to = null) {
  if (!canPlus(run)) return false; const c = plusCost(run); if (!plus(run.ship, nest, to)) return false; if (c) { run.scrap -= c; run.shop.plus++; } else run.points--; run.shop.added.push(nest); return true;
}
export function minusAt(run, nest) {
  const l = run.at === 'dock' ? run.shop.added : [], i = l.lastIndexOf(nest); if (i < 0 || !minus(run.ship, nest)) return false; l.splice(i, 1);
  if (run.shop.plus) run.scrap += GROW + GROWS * --run.shop.plus; else run.points++; return true;
}
export const mendable = (run) => run.hull < 100 && !stingy(run);
export function fix(run) { if (run.at !== 'dock' || !mendable(run) || run.scrap < run.fix) return false; run.scrap -= run.fix; run.fix += 2; run.hull = Math.min(100, run.hull + MEND); return true; }
export function restock(run) { if (run.at !== 'dock' || run.scrap < run.shop.roll) return false; run.scrap -= run.shop.roll; run.shop.roll += 2; run.shop.n++; stock(run); return true; }
export function leave(run) { if (run.at !== 'dock') return false; run.hop++; run.shop = null; run.stop = null; run.at = 'map'; run.stops = stops(run); return true; }
const WAS = { 'rocket.split': 'blow.split', 'rocket.nuke': 'blow.wide', 'rocket.double': 'blow.again', 'rocket.napalm': 'blow.trail' };
// before 0.25 there were cards in battle and modules between battles: such a flight goes on with the ship they make. What has found no place comes back as scrap
function renew(r) {
  let cards = (r.cards || []).map((c) => WAS[c] || `${c}`), mods = (r.mods || []).map((k) => (k === 'refill' ? 'keg' : k)); if (!cards.some((c) => c.startsWith('arm.'))) cards = ['arm.rocket', ...cards];
  cards = [...(r.bays || []).filter(Boolean).map((k) => `side.${k}`), ...cards]; r.ship = shipOf(cards, mods); r.scrap += 5 * mods.filter((k) => !owned(r, k) && !KEYS.some((n) => r.ship[n]?.trait === k)).length + (r.spare ? 20 : 0) + (n => (n ? 8 + 6 * n : 0))(cards.filter((c) => c.startsWith('way.')).length);
  r.v = 3; r.points = 0; r.kits = []; r.been = (r.been || []).filter((k) => SIDES.includes(k)); r.fix = Number.isFinite(r.fix) ? r.fix : REPAIR; r.pool = pool(rng(r.seed * 57 + 11)); for (const k of ['cards', 'mods', 'bays', 'spare', 'slots']) delete r[k];
  for (const s of [...r.stops, ...(r.stop ? [r.stop] : []), ...r.path]) { if (s.gift !== 'fix') s.gift = null; if (s.sells === 'blow') s.sells = 'arm'; } if (r.at === 'dock' && r.shop) open(r);
}
// a helper grown before 0.26 (a pylon before 0.25.1) went straight on and has taken no branch: on the ship its pluses come back to be placed anew, a ware takes one by itself
function unforked(r) {
  const old = (m) => m && BRANCH[m.k] && m.lv >= forkOf(m.k) && !m.to && TYPE[m.k] === 'side';
  for (const n of KEYS) { const m = r.ship?.[n]; if (old(m)) { r.points += m.lv - 1; m.lv = 1; if (r.shop?.added) r.shop.added = r.shop.added.filter((k) => k !== n); } } for (const m of r.shop?.goods || []) if (old(m)) m.to = BRANCH[m.k][0];
}
// a flight of 0.25: its element comes back as scrap, its gun is the machine gun with the branch nearest to what it was, and what lay ahead knows of no elements
function unwayed(r) {
  const old = (m) => m && modern(m) !== m; if (![...(r.pool || [])].some((k) => GONE.includes(k)) && !(r.ship && 'way' in r.ship)) return;
  if (r.ship) { for (const n of ['way', ...BAG]) { const m = r.ship[n]; if (m && GONE.includes(m.k)) { r.scrap += 14 + 6 * (m.lv - 1 + (m.gold ? 1 : 0)); r.ship[n] = null; } } delete r.ship.way; for (const n of ['gun', ...BAG]) if (old(r.ship[n])) r.ship[n] = modern(r.ship[n]); }
  const R = rng(r.seed * 57 + 11); r.pool = pool(R); if (r.at === 'kit') r.kits = kits(R); for (const s of [...(r.stops || []), ...(r.stop ? [r.stop] : []), ...(r.path || [])]) if (s.sells === 'way') s.sells = 'side';
  if (r.shop) { r.shop.goods = r.shop.goods.map(modern).filter((m, i, l) => m && l.findIndex((q) => q?.k === m.k) === i); r.shop.added = r.shop.added.filter((n) => n !== 'way'); }
}
// a saved flight that can be flown on; anything else is as good as none
export function whole(r) {
  const num = (v) => Number.isFinite(v), ware = (m) => !!m && sound({ ...bare(), arm: mod('rocket'), [TYPE[m.k] === 'arm' ? 'arm' : nestsOf(TYPE[m.k])[0]]: m }); try {
    if (r?.v === 1 || r?.v === 2) renew(r); if (r?.v === 3) { unwayed(r); unforked(r); }
    if (!r || r.v !== 3 || !['kit', 'map', 'fight', 'dock'].includes(r.at) || ![r.seed, r.grade, r.hop, r.hull, r.scrap, r.kills, r.fix, r.points].every(num) || r.hop < 0 || r.points < 0 || ![undefined, HOPS, HOPS + MORE].includes(r.len) || r.hop >= lenOf(r) || r.hull <= 0 || !KINGS.includes(r.king)) return null;
    if (r.at === 'kit' ? !(r.kits.length === KITS && r.kits.every((k) => sound({ ...bare(), ...k }))) : !sound(r.ship)) return null;
    if (!Array.isArray(r.been) || !Array.isArray(r.pool) || !r.pool.every((m) => TYPE[m]) || !Array.isArray(r.path) || !r.by || typeof r.by !== 'object' || !r.stops.length || ![...r.stops, ...(r.stop ? [r.stop] : [])].every((s) => (s.kind === 'rush' ? s.arena === 'space' : ARENAS.includes(s.arena)) && (s.sells === undefined || TYPES.includes(s.sells)) && (s.kind === undefined || KINDS.includes(s.kind)) && (s.lead === undefined || Object.values(LEADS).includes(s.lead) && !s.kind) && (s.threat === 'boss' || THREATS.flat().includes(s.threat)))) return null;
    if (r.at === 'dock' !== !!r.shop || r.shop && !(r.shop.goods.every(ware) && Array.isArray(r.shop.added) && r.shop.added.every((n) => KEYS.includes(n)) && [r.shop.roll, r.shop.n, r.shop.plus].every(num)) || r.at === 'fight' && !r.stop) return null; return r;
  } catch { return null; }
}
