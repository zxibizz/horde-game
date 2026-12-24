// The ship: everything it fights with is a module standing in a nest. A module is plain data, { k: which, lv: how far it has gone, to: the branch
// taken at its fork, trait: what only a find has, gold: its summit }, and it grows by pluses: for a level gained in battle or for scrap in the dock,
// always where the player wants. battle.js knows nothing of modules, it asks makeDeck() how far a line has gone: lv('blow.wide'), has('end.nova').
// Whose blow it is: the first arm decides whom the finger reaches, the second lives off those the first has struck; two of a kind make one stronger
export const ARMS = ['gun', 'rocket', 'grav', 'laser', 'wave', 'saw', 'rail', 'swarm'];
// what gives nothing together: the first undoes the second, or both do the same
export const EMPTY = { rocket: ['wave', 'swarm'], wave: ['grav'] };
// An element strikes at once and is seen at once, it never eats away with time: fire — the killed blow up, ice — the frozen break, volt — a
// lightning leaps, orbit — hits call a pillar from the sky, toss — the killed fly back through the rest, anti — the wounded vanish
export const WAYS = ['fire', 'ice', 'volt', 'orbit', 'toss', 'anti'];
export const ENDS = { fire: ['chain', 'nova'], ice: ['floe', 'zero'], volt: ['net', 'clap'], orbit: ['pillar', 'salvo'], toss: ['bomb', 'domino'], anti: ['flare', 'hunger'] };
export const SIDES = ['pylon', 'turret', 'coil', 'oil', 'frost', 'void'];
export const GUNS = ['auto', 'prism', 'near', 'sway', 'flak'], HULLS = ['edge', 'close', 'plate', 'mirror'], HOLDS = ['greed', 'keg', 'flood', 'wing', 'mine'];
// what an arm can be found with and never grows by itself; the one that pulls has no use for another pull
export const TRAITS = ['echo', 'pull', 'blood', 'third', 'kill'], traitsOf = (k) => TRAITS.filter((q) => q !== 'pull' || k !== 'grav');
// The nests: one module each. Two more lie in the bag, waiting: they do nothing and do not grow
export const TYPES = ['arm', 'way', 'gun', 'side', 'hull', 'hold'], NESTS = ['arm', 'arm2', 'way', 'gun', 'side0', 'side1', 'hull', 'hold'], BAG = ['bag0', 'bag1'], KEYS = [...NESTS, ...BAG];
export const typeOf = (nest) => nest.replace(/\d$/, ''), nestsOf = (type) => NESTS.filter((n) => typeOf(n) === type);
const ALL = { arm: ARMS, way: WAYS, gun: GUNS, side: SIDES, hull: HULLS, hold: HOLDS };
export const KINDS_OF = ALL, TYPE = Object.fromEntries(TYPES.flatMap((t) => ALL[t].map((k) => [k, t])));
export const bare = () => Object.fromEntries(KEYS.map((n) => [n, null])), mod = (k, lv = 1, o = {}) => ({ k, lv, ...o });
export const copy = (ship) => Object.fromEntries(KEYS.map((n) => [n, ship[n] ? { ...ship[n] } : null]));
// How far each goes. An arm and a gun have five steps with a fork at the third, an element forks at its last, the rest go straight on; greed and flood are what they are
const TOPS = { arm: 5, way: 3, gun: 5, side: 3, hull: 3, hold: 3 };
export const FORK = 3, topOf = (k) => (k === 'greed' || k === 'flood' ? 1 : TOPS[TYPE[k]]), forkOf = (k) => (TYPE[k] === 'side' ? 2 : FORK);   // a helper has but three steps, so he forks at the second
// three branches for each arm and each gun; the second step of a gun is one more barrel or a quicker spin
export const BRANCH = {
  gun: ['burst', 'wide', 'trail'], rocket: ['wide', 'split', 'again'], grav: ['hole', 'wide', 'again'], laser: ['cross', 'again', 'trail'], wave: ['ram', 'wide', 'trail'], saw: ['back', 'wide', 'again'], rail: ['shrap', 'again', 'trail'], swarm: ['flock', 'again', 'trail'],
  auto: ['bounce', 'pierce', 'boom'], prism: ['bounce', 'spin', 'crit'], near: ['crit', 'pierce', 'spin'], sway: ['boom', 'twin', 'bounce'], flak: ['boom', 'twin', 'crit'], pylon: ['burn', 'melt'], ...ENDS,
};
const second = (k) => (k === 'sway' || k === 'flak' ? 'spin' : 'twin');
// what everybody at the sides can do besides: it comes with his level, KNACK says how much of it
export const OWN = { turret: 'shell', coil: 'ball', oil: 'acid', frost: 'hail', void: 'star' }, KNACK = [0, 0, 1, 3];
// a summit: one more plus on a module that has gone all its way, with its own helper at II beside it; one on a ship, the bag counts too, and dark while that helper is away
export const GOLD = { fire: { side: 'oil' }, ice: { side: 'frost' }, volt: { side: 'coil' }, orbit: { side: 'pylon' }, toss: { side: 'turret' }, anti: { side: 'void' }, gun: { side: 'turret' }, ray: { side: 'pylon' }, rain: { side: 'void' } };
export const goldOf = (m) => (!m ? null : TYPE[m.k] === 'way' ? m.k : m.k === 'rocket' ? 'rain' : TYPE[m.k] === 'gun' && m.to ? (['pierce', 'crit'].includes(m.to) ? 'ray' : 'gun') : null);
// which helpers answer an arm well: a ware says so beforehand
export const SUITS = { gun: ['turret', 'frost', 'void'], rocket: ['oil', 'frost', 'turret'], grav: ['pylon', 'coil', 'turret'], laser: ['coil', 'frost', 'void'], wave: ['frost', 'coil', 'pylon'], saw: ['frost', 'void', 'coil'], rail: ['coil', 'frost', 'void'], swarm: ['oil', 'frost', 'void'] };
// who makes the most of whom; both here: everything hits harder, and a ware says so beforehand
export const PAIRS = [['fire', 'oil'], ['fire', 'pylon'], ['fire', 'void'], ['ice', 'frost'], ['ice', 'turret'], ['ice', 'coil'], ['volt', 'coil'], ['volt', 'frost'], ['volt', 'void'], ['orbit', 'pylon'], ['orbit', 'frost'], ['orbit', 'void'], ['toss', 'turret'], ['toss', 'oil'], ['toss', 'coil'], ['anti', 'void'], ['anti', 'turret'], ['anti', 'pylon'], ['oil', 'coil'], ['oil', 'pylon'], ['frost', 'turret'], ['frost', 'coil'], ['void', 'oil']];

const kinds = (ship, type) => nestsOf(type).map((n) => ship[n]?.k).filter(Boolean), stage = (ship, p) => Math.max(0, ...nestsOf('side').map((n) => (ship[n]?.k === p ? ship[n].lv : 0)));
// what the next plus on a module would be: { lv, fork: the branches to choose from } or { gold }; need: a summit within sight waits for its helper; null: nothing more to give
export function next(ship, nest) {
  const m = ship[nest]; if (!m || BAG.includes(nest)) return null; if (m.lv < topOf(m.k)) return { lv: m.lv + 1, fork: m.lv + 1 === forkOf(m.k) && BRANCH[m.k] || null };
  const id = goldOf(m); if (!id || m.gold || nest === 'arm2' || KEYS.some((n) => ship[n]?.gold)) return null; return { gold: id, need: stage(ship, GOLD[id].side) < 2 ? GOLD[id].side : null };
}
export const growing = (ship) => NESTS.filter((n) => { const q = next(ship, n); return q && !q.need; });
export function plus(ship, nest, to = null) {
  const q = next(ship, nest), m = ship[nest]; if (!q || q.need || q.fork && !q.fork.includes(to)) return false;
  if (q.gold) m.gold = true; else { m.lv++; if (q.fork) m.to = to; } return true;
}
export function minus(ship, nest) { const m = ship[nest]; if (!m || !m.gold && m.lv < 2) return false; if (m.gold) delete m.gold; else if (--m.lv < forkOf(m.k)) delete m.to; return true; }
export const fitsIn = (ship, k, nest) => BAG.includes(nest) || typeOf(nest) === TYPE[k];
// what somebody would go well with among those on the ship; out: whose place he takes
export function suits(ship, k, out = null) {
  const t = TYPE[k], arm = ship.arm?.k, here = [...kinds(ship, 'way'), ...kinds(ship, 'side')].filter((p) => p !== k && p !== out), l = PAIRS.filter(([a, b]) => (a === k && here.includes(b)) || (b === k && here.includes(a))).map(([a, b]) => (a === k ? b : a));
  if (t === 'side' && arm && SUITS[arm].includes(k)) l.unshift(arm); if (t === 'arm') l.push(...kinds(ship, 'side').filter((p) => SUITS[k].includes(p))); return l;
}
export const pairsOf = (ship) => { const h = [...kinds(ship, 'way'), ...kinds(ship, 'side')]; return PAIRS.filter(([a, b]) => h.includes(a) && h.includes(b)); };

// what the rules of a battle ask: how far every line has gone on this ship. read() after any change
export function makeDeck(ship) {
  let T = {}, mods = new Set(), pairs = [], O = null; const put = (id, n) => { if (n > 0) T[id] = Math.min(FORK, (T[id] || 0) + n); };
  function read() {
    T = {}; mods = new Set(); pairs = pairsOf(ship); const { arm, arm2, way, gun, side0, side1, hull, hold } = ship; O = { arm: arm?.k || 'rocket', mix: arm2 ? (arm2.k === arm?.k ? 'pure' : arm2.k) : null, way: way?.k || null, end: way?.to || null, top: null, bays: [side0?.k || null, side1?.k || null] };
    if (arm) { put('hero.quick', arm.lv > 1 ? 1 : 0); put(`blow.${arm.to}`, arm.lv - 2); }
    if (arm2) { T.second = arm2.lv; put(`${O.mix === 'pure' ? 'blow' : 'also'}.${arm2.to}`, arm2.lv - 2); if (O.mix === 'pure') T['hero.quick'] = 1; }
    if (way) { put(`way.${way.k}`, way.lv); if (way.to) T[`end.${way.to}`] = 1; }
    if (gun) { if (gun.lv > 1) put(`gun.${second(gun.k)}`, 1); put(`gun.${gun.to}`, gun.lv - 2); mods.add(gun.k); }
    for (const m of [side0, side1]) if (m) { put(`side.${m.k}`, m.lv); if (m.to) put(`${m.k}.${m.to}`, m.lv - 1); else if (OWN[m.k]) put(`${m.k}.${OWN[m.k]}`, KNACK[m.lv]); }
    if (hull) { put('wall.armor', hull.lv - 1); mods.add(hull.k); }
    if (hold) { if (hold.k === 'wing') put('drone.wing', hold.lv); else if (hold.k === 'mine') put('field.mine', hold.lv); else { mods.add(hold.k); if (hold.k === 'keg') put('field.keg', hold.lv - 1); } }
    for (const m of [arm, arm2]) if (m?.trait) mods.add(m.trait);
    for (const m of [way, gun, arm]) if (m?.gold && stage(ship, GOLD[goldOf(m)].side)) { O.top = `gold.${goldOf(m)}`; T[O.top] = 1; }
  }
  read(); return { read, ship, lv: (id) => T[id] || 0, has: (id) => T[id] > 0, mod: (k) => mods.has(k), pairs: () => pairs, get mods() { return [...mods]; }, get bays() { return O.bays; }, get arm() { return O.arm; }, get mix() { return O.mix; }, get way() { return O.way; }, get end() { return O.end; }, get top() { return O.top; } };
}
// what a step of a module gives, as the names of its words (lang/): one line, or two for a helper who has learnt something besides
export function wordsOf(m, nest = null, lv = m.lv, to = m.to) {
  const { k } = m, t = TYPE[k]; if (t === 'side') return lv < 2 ? [`c.side.${k}.1`] : BRANCH[k] ? [`c.${k}.${to}.${lv - 1}`] : [`c.side.${k}.${lv}`, `c.${k}.${OWN[k]}.${lv < 3 ? 1 : 3}`];
  if (t === 'way') return [lv > 2 ? `c.end.${to}.d` : `c.way.${k}.${lv}`]; if (t === 'arm') return [lv < 2 ? `c.${nest === 'arm2' ? 'mix' : 'arm'}.${k}.1` : lv < 3 ? (nest === 'arm2' ? 'ship.power' : 'c.hero.quick.1') : `c.blow.${to}.${lv - 2}`];
  if (t === 'gun') return [lv < 2 ? `mod.${k}.d` : lv < 3 ? `c.gun.${second(k)}.1` : `c.gun.${to}.${lv - 2}`]; if (t === 'hull') return [lv < 2 ? `mod.${k}.d` : `c.wall.armor.${lv - 1}`];
  return [k === 'wing' ? `c.drone.wing.${lv}` : k === 'mine' ? `c.field.mine.${lv}` : lv < 2 ? `mod.${k}.d` : `c.field.keg.${lv - 1}`];
}
export const nameOf = (k) => (['arm', 'way', 'side'].includes(TYPE[k]) ? `c.${TYPE[k]}.${k}` : k === 'wing' ? 'c.drone.wing' : k === 'mine' ? 'c.field.mine' : `mod.${k}`), branchOf = (k, to) => (TYPE[k] === 'side' ? `c.${k}.${to}` : TYPE[k] === 'way' ? `c.end.${to}` : `c.${TYPE[k] === 'arm' ? 'blow' : 'gun'}.${to}`);
// a ship out of a list of cards: flights saved before 0.25, the checks and the picture behind the title
export function shipOf(cards, mods = []) {
  const n = (id) => cards.filter((c) => c === id).length, one = (of) => cards.find((c) => c.startsWith(`${of}.`))?.slice(of.length + 1) || null, S = bare();
  const best = (k, of) => BRANCH[k].map((p) => [p, n(`${of}.${p}`)]).sort((a, b) => b[1] - a[1])[0], grown = (k, of, extra) => { const [to, q] = best(k, of), lv = Math.min(5, q ? 2 + q : 1 + (extra ? 1 : 0)); return mod(k, lv, lv > 2 ? { to } : {}); };
  const arm = ARMS.includes(one('arm')) ? one('arm') : 'rocket', mix = one('mix'), way = one('way'); S.arm = grown(arm, 'blow', n('hero.quick')); const trait = mods.filter((k) => TRAITS.includes(k)); if (trait[0]) S.arm.trait = trait[0];
  if (mix && (mix === 'pure' || ARMS.includes(mix))) { S.arm2 = mod(mix === 'pure' ? arm : mix); if (trait[1]) S.arm2.trait = trait[1]; }
  if (WAYS.includes(way)) { const lv = Math.min(3, n(`way.${way}`) + (one('end') ? 1 : 0)), e = one('end'); S.way = mod(way, e ? 3 : lv, e || lv > 2 ? { to: ENDS[way].includes(e) ? e : ENDS[way][0] } : {}); }
  S.gun = grown(mods.find((k) => GUNS.includes(k)) || 'auto', 'gun', cards.some((c) => c.startsWith('gun.')));
  [...new Set(cards.filter((c) => c.startsWith('side.')).map((c) => c.slice(5)).filter((k) => SIDES.includes(k)))].slice(0, 2).forEach((k, i) => { const lv = Math.min(3, n(`side.${k}`) + n(`bay.${i}`)); S[`side${i}`] = mod(k, lv, BRANCH[k] && lv >= forkOf(k) ? { to: BRANCH[k].find((p) => n(`${k}.${p}`)) || BRANCH[k][0] } : {}); });
  const hull = mods.find((k) => HULLS.includes(k)); if (hull) S.hull = mod(hull, 1 + Math.min(2, n('wall.armor'))); const hold = mods.find((k) => HOLDS.includes(k)); if (hold) S.hold = mod(hold, hold === 'keg' ? 1 + Math.min(2, n('field.keg')) : 1); else if (n('drone.wing')) S.hold = mod('wing', Math.min(3, n('drone.wing'))); else if (n('field.mine')) S.hold = mod('mine', Math.min(3, n('field.mine')));
  const gold = one('gold'); if (gold) for (const q of ['way', 'gun', 'arm']) if (goldOf(S[q]) === gold && S[q].lv === topOf(S[q].k)) S[q].gold = true; return S;
}
// a ship read from a save: is it one?
export const sound = (ship) => !!ship && !!ship.arm && KEYS.every((n) => { const m = ship[n]; return m === null || !!m && TYPE[m.k] && fitsIn(ship, m.k, n) && Number.isInteger(m.lv) && m.lv > 0 && m.lv <= topOf(m.k) && (m.lv >= forkOf(m.k) && BRANCH[m.k] ? BRANCH[m.k].includes(m.to) : !m.to) && (!m.trait || TRAITS.includes(m.trait) && TYPE[m.k] === 'arm') && (!m.gold || !!goldOf(m) && m.lv === topOf(m.k)); });
