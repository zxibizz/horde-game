// The cards: what the player builds a battle out of. A card is a line of three levels: taken again it grows, and the
// third level turns it into something else. Before the first wave of a flight come three choices that take no room: his arm (arm.*: the finger
// does another thing with each), the way (one element out of three drawn from WAYS, it closes the others and forks at its third level into one of
// two ends, end.*) and the first helper (side.*). In the third battle a second arm joins the first (mix.*), in the fourth a second helper comes.
// Who stands at a side is a module (run.js) and can be changed for another; how far that side has gone (bay.0, bay.1) is a card and stays with the side.
// Besides these there is room for three lines only, so a flight is a choice of what to leave out. A summit (gold) opens for one line
// at III together with its own helper at II, once in a flight, and is dark while that helper is away.
export const TOP = 3, ROOM = 3;
// Whose blow it is, chosen before anything else: the first arm decides whom the finger reaches. SECOND: with which battle comes
// (MATE: the second helper) the choice of another one, which lives off those the first has struck, or of the same one made stronger (mix.pure).
export const ARMS = ['gun', 'rocket', 'grav', 'laser', 'wave', 'saw', 'rail', 'swarm'], SECOND = 2, MATE = 3;
// what gives nothing together: the first undoes the second, or both do the same
export const EMPTY = { rocket: ['wave', 'swarm'], wave: ['grav'] };
// An element strikes at once and is seen at once, it never eats away with time: fire — the killed blow up, ice — the frozen break, volt — a
// lightning leaps, orbit — hits call a pillar from the sky, toss — the killed fly back through the rest, anti — the wounded vanish
export const WAYS = ['fire', 'ice', 'volt', 'orbit', 'toss', 'anti'];
export const ENDS = { fire: ['chain', 'nova'], ice: ['floe', 'zero'], volt: ['net', 'clap'], orbit: ['pillar', 'salvo'], toss: ['bomb', 'domino'], anti: ['flare', 'hunger'] };
export const SIDES = ['pylon', 'turret', 'coil', 'oil', 'frost', 'void'];
export const GUN = ['twin', 'bounce', 'pierce', 'boom', 'spin', 'crit'];
// what the blow grows by: three lines for any arm, and one that only this arm has
export const BLOW = ['wide', 'again', 'trail'], ONLY = { gun: 'burst', rocket: 'split', grav: 'hole', laser: 'cross', wave: 'ram', saw: 'back', rail: 'shrap', swarm: 'flock' };
// what everybody at the sides can do besides: it comes with the levels of his side, KNACK says how much of it
export const OWN = { pylon: 'fan', turret: 'shell', coil: 'ball', oil: 'acid', frost: 'hail', void: 'star' }, KNACK = [0, 0, 1, 3];
// id → { id, of: whose, p: which, who: the arms it is for (none: for all), gold, line: [any of these at III], side: with whom }
export const CARDS = {};
const add = (of, p, o = {}) => { const id = `${of}.${p}`; CARDS[id] = { id, of, p, ...o }; };
for (const p of ARMS) add('arm', p);
for (const p of [...ARMS, 'pure']) add('mix', p);
for (const p of WAYS) { add('way', p); for (const q of ENDS[p]) add('end', q, { way: p }); }
for (const p of GUN) add('gun', p);
for (const p of BLOW) add('blow', p);
for (const p of ARMS) add('blow', ONLY[p], { who: [p] });
add('field', 'keg'); add('field', 'mine'); add('wall', 'armor'); add('hero', 'quick'); add('drone', 'wing');
for (const p of SIDES) add('side', p); add('bay', '0', { i: 0 }); add('bay', '1', { i: 1 });
const gold = (p, line, side, who) => add('gold', p, { gold: 1, line, side, who });
gold('fire', ['way.fire'], 'oil'); gold('ice', ['way.ice'], 'frost'); gold('volt', ['way.volt'], 'coil'); gold('orbit', ['way.orbit'], 'pylon'); gold('toss', ['way.toss'], 'turret'); gold('anti', ['way.anti'], 'void');
gold('gun', ['gun.spin', 'gun.twin', 'gun.bounce', 'gun.boom'], 'turret'); gold('ray', ['gun.pierce', 'gun.crit'], 'pylon'); gold('rain', [...BLOW, 'split'].map((p) => `blow.${p}`), 'void', ['rocket']);
// which helpers answer an arm well: a card says so beforehand
export const SUITS = { gun: ['turret', 'frost', 'void'], rocket: ['oil', 'frost', 'turret'], grav: ['pylon', 'coil', 'turret'], laser: ['coil', 'frost', 'void'], wave: ['frost', 'coil', 'pylon'], saw: ['frost', 'void', 'coil'], rail: ['coil', 'frost', 'void'], swarm: ['oil', 'frost', 'void'] };
export const LINES = Object.keys(CARDS).filter((id) => !CARDS[id].gold && !['end', 'bay'].includes(CARDS[id].of));
// who makes the most of whom; both here: everything hits harder, and a card says so beforehand
export const PAIRS = [['fire', 'oil'], ['fire', 'pylon'], ['fire', 'void'], ['ice', 'frost'], ['ice', 'turret'], ['ice', 'coil'], ['volt', 'coil'], ['volt', 'frost'], ['volt', 'void'], ['orbit', 'pylon'], ['orbit', 'frost'], ['orbit', 'void'], ['toss', 'turret'], ['toss', 'oil'], ['toss', 'coil'], ['anti', 'void'], ['anti', 'turret'], ['anti', 'pylon'], ['oil', 'coil'], ['oil', 'pylon'], ['frost', 'turret'], ['frost', 'coil'], ['void', 'oil']];

// the deck of one battle: own — the level of every line taken, bays — who stands at the sides; deal() gives three cards to choose from
const FREE = ['arm', 'mix', 'way', 'end', 'side'], free = (id) => FREE.includes(CARDS[id].of), TRICK = Object.fromEntries(SIDES.map((p) => [`${p}.${OWN[p]}`, p]));
export function makeDeck(R, hop = 0, brought = []) {
  const own = {}, seen = {}, bays = [brought[0] || null, brought[1] || null]; let way = null, top = null, end = null, arm = null, mix = null;
  const stage = (p) => { const i = bays.indexOf(p); return p && i >= 0 ? 1 + (own[`bay.${i}`] || 0) : 0; };   // how far the side has gone where he stands
  const lv = (id) => (id.startsWith('side.') ? stage(id.slice(5)) : TRICK[id] ? KNACK[stage(TRICK[id])] : own[id] || 0), has = (id) => lv(id) > 0 && (!CARDS[id]?.gold || stage(CARDS[id].side) > 0);
  const count = () => Object.keys(own).filter((id) => !free(id) && !CARDS[id].gold && CARDS[id].of !== 'bay').length;
  const total = () => Object.keys(own).reduce((a, id) => a + (['arm', 'mix', 'end'].includes(CARDS[id].of) ? 0 : own[id]), 0) + bays.filter(Boolean).length;   // a summit is for the second half of a flight
  const best = (c) => c.line.reduce((a, b) => (lv(b) > lv(a) ? b : a));   // the line of a summit that has gone the furthest
  // what has to be chosen before a battle begins, if anything
  const due = () => (!arm ? 'arm' : !way ? 'way' : !mix && hop >= SECOND ? 'mix' : bays.filter(Boolean).length < (hop >= MATE ? 2 : 1) ? 'side' : null);
  const mine = (c) => !c.who || c.who.includes(arm);
  const open = (c) => {
    if (c.of === 'arm') return !arm; if (!mine(c)) return false; if (c.of === 'mix') return !mix && hop >= SECOND && c.p !== arm && !EMPTY[arm]?.includes(c.p);
    if (c.of === 'side') return due() === 'side' && !bays.includes(c.p); if (c.of === 'bay') return !!bays[c.i] && lv(c.id) < TOP - 1;
    if (c.gold) return !top && total() >= 8 && lv(best(c)) >= TOP && stage(c.side) >= 2;
    if (c.of === 'way') return way === c.p && lv(c.id) < TOP - 1; if (c.of === 'end') return way === c.way && !end && lv(`way.${way}`) === TOP - 1;
    return has(c.id) ? lv(c.id) < TOP : count() < ROOM;
  };
  const here = () => [way, ...bays];
  const pairs = () => { const h = here(); return PAIRS.filter(([a, b]) => h.includes(a) && h.includes(b)); };
  // what somebody new at a side goes well with among those already here; out: whose place he takes
  const suits = (p, out = null) => { const h = here().filter((k) => k && k !== p && k !== out); return (arm && SUITS[arm].includes(p) ? [arm] : []).concat(PAIRS.filter(([a, b]) => (a === p && h.includes(b)) || (b === p && h.includes(a))).map(([a, b]) => (a === p ? b : a))); };
  const fits = (c) => (c.of === 'side' && !bays.includes(c.p) ? suits(c.p) : []);
  // the summit a card leads to: { id, line, side, n steps done, of }. Of several, the nearest one still within reach
  function road(id) {
    if (CARDS[id].of === 'end') id = `way.${CARDS[id].way}`;
    if (top || CARDS[id].gold) return null; let out = null; const p = id.startsWith('side.') ? id.slice(5) : CARDS[id].of === 'bay' ? bays[CARDS[id].i] : null;
    for (const c of Object.values(CARDS)) {
      if (!c.gold || !mine(c) || !(c.line.includes(id) || p && c.side === p) || (c.line[0].startsWith('way.') && c.line[0] !== `way.${way}` && !(id === c.line[0] && !way))) continue;
      if (!stage(c.side) && c.side !== p && bays.every(Boolean)) continue;
      const line = c.line.includes(id) ? id : best(c); if (!has(line) && line !== id && count() >= ROOM) continue; const r = { id: c.id, line, side: c.side, n: lv(line) + Math.min(2, stage(c.side)), of: TOP + 2 }; if (!out || r.n > out.n) out = r;
    }
    return out;
  }
  const some = (l, n) => { const got = l.map((p) => [R(), p]).sort((a, b) => a[0] - b[0]).slice(0, n).map((q) => q[1]); return l.filter((p) => got.includes(p)); };
  function deal() {
    const show = (l) => l.map((id) => ({ ...CARDS[id], lv: 1, fits: fits(CARDS[id]), free: 1 })), what = due();
    if (what === 'arm') return show(ARMS.map((p) => `arm.${p}`)); if (what === 'way') return show(some(WAYS, 3).map((p) => `way.${p}`));
    if (what === 'mix') return show([...some(ARMS.filter((p) => p !== arm && !EMPTY[arm]?.includes(p)), 3), 'pure'].map((p) => `mix.${p}`));   // three of those that go with the first, and the same one again
    if (what === 'side') { const l = SIDES.filter((p) => !bays.includes(p)), kin = some(l.filter((p) => suits(p).includes(way)), 1); kin.push(...some(l.filter((p) => !kin.includes(p)), 3 - kin.length)); return show(SIDES.filter((p) => kin.includes(p)).map((p) => `side.${p}`)); }   // one of them always goes with the way
    const all = Object.values(CARDS).filter((c) => open(c)), out = [], grows = (c) => has(c.id) || c.of === 'end' || c.of === 'bay';
    const put = (list) => {
      const l = list.filter((c) => !out.includes(c)); if (!l.length || out.length > 2) return;
      let sum = 0; const w = l.map((c) => { const r = road(c.id), v = (1 + (r && r.n > 2 ? 0.8 : 0)) / (1 + (seen[c.id] || 0) * 0.5); sum += v; return v; }); let r = R() * sum, i = 0;
      while (i < l.length - 1 && (r -= w[i]) > 0) i++; out.push(l[i]);
    };
    // the summit when it is open; something to grow; something new; the rest as it falls
    put(all.filter((c) => c.gold)); put(all.filter(grows)); put(all.filter((c) => !grows(c) && !c.gold)); put(all); put(all);
    const fork = out.find((c) => c.of === 'end'); if (fork) { const b = all.find((c) => c.of === 'end' && c !== fork); if (!out.includes(b)) { const i = out.findLastIndex((c) => c !== fork && !c.gold); if (i >= 0) out[i] = b; else out.push(b); } }   // a fork is always seen whole
    for (const c of out) seen[c.id] = (seen[c.id] || 0) + 1;
    return out.map((c) => [R(), c]).sort((a, b) => a[0] - b[0]).map(([, c]) => ({ ...c, lv: c.gold ? 0 : c.of === 'end' ? TOP : c.of === 'bay' ? lv(c.id) + 2 : lv(c.id) + 1, fits: [], ...(c.of === 'bay' ? { mate: bays[c.i] } : {}) }));
  }
  // what was taken indeed, or false: a helper who is here already grows his side
  function take(id) {
    const c = CARDS[id]; if (!c) return false; if (c.of === 'arm') { if (arm) return false; arm = c.p; own[id] = 1; return id; } if (!arm) { arm = 'rocket'; own['arm.rocket'] = 1; }
    if (!mine(c)) return false; if (c.of === 'mix') { if (mix || c.p === arm) return false; mix = c.p; own[id] = 1; return id; } if (c.of === 'way') { if (way && way !== c.p) return false; way = c.p; if (lv(id) === TOP - 1) id = `end.${ENDS[way][0]}`; }
    if (CARDS[id].of === 'end') { if (way !== CARDS[id].way || end || lv(`way.${way}`) !== TOP - 1) return false; end = CARDS[id].p; own[id] = 1; own[`way.${way}`] = TOP; return id; }   // a third card of the way itself (an older flight) is its first end
    if (c.of === 'side') { const i = bays.indexOf(c.p); if (i >= 0) return take(`bay.${i}`); const k = bays.indexOf(null); if (k < 0) return false; bays[k] = c.p; return id; }
    if (c.of === 'bay') { if ((own[id] || 0) >= TOP - 1) return false; own[id] = (own[id] || 0) + 1; return id; }
    if (c.gold) { top = id; own[id] = 1; return id; } if (lv(id) >= TOP) return false; own[id] = lv(id) + 1; return id;
  }
  // the line that has gone the furthest, for the name of what has been built: a helper only if he has gone further than the rest
  const chief = () => { const l = [...Object.keys(own).filter((id) => !CARDS[id].gold && !free(id) && CARDS[id].of !== 'bay'), ...bays.filter(Boolean).map((p) => `side.${p}`)], q = (id) => lv(id) + (CARDS[id].of === 'side' ? 0 : 0.5); return l.length ? l.reduce((a, b) => (q(b) > q(a) ? b : a)) : null; };
  return { own, bays, lv, has, deal, take, can: (id) => open(CARDS[id]), road, pairs, suits, chief, due, get arm() { return arm; }, get mix() { return mix; }, get way() { return way; }, get end() { return end; }, get top() { return top; }, left: () => !!due() || Object.values(CARDS).some((c) => open(c)) };
}
