// The cards: what the player builds a battle out of. A card is a line of three levels: taken again it grows, and the
// third level turns it into something else. The way (one element out of three drawn from WAYS) is chosen before the first wave and closes
// the others; at its third level it forks: one of its two ends (end.*) is taken instead of a plain third card. Besides it there is room for six lines, two of them those who stand at the sides, so a battle is a choice of
// what to leave out. Before all of them comes his arm (arm.*): the finger does another
// thing with each; in the third battle a second one joins it (mix.*). Both are free and take no room. A summit (gold) opens for one line at III together with its own helper at II, once in a battle.
export const TOP = 3, ROOM = 6;
// Whose blow it is, chosen before anything else: the first arm decides whom the finger reaches. SECOND: with which battle comes
// the choice of another one, which lives off those the first has struck, or of the same one made stronger (mix.pure).
export const ARMS = ['gun', 'rocket', 'grav', 'laser', 'wave', 'saw', 'rail', 'swarm'], SECOND = 2;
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
// the second line of everybody at the sides: it opens once he is here
export const OWN = { pylon: 'fan', turret: 'shell', coil: 'ball', oil: 'acid', frost: 'hail', void: 'star' };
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
for (const p of SIDES) { add('side', p); add(p, OWN[p], { after: `side.${p}` }); }
const gold = (p, line, side, who) => add('gold', p, { gold: 1, line, side, who });
gold('fire', ['way.fire'], 'oil'); gold('ice', ['way.ice'], 'frost'); gold('volt', ['way.volt'], 'coil'); gold('orbit', ['way.orbit'], 'pylon'); gold('toss', ['way.toss'], 'turret'); gold('anti', ['way.anti'], 'void');
gold('gun', ['gun.spin', 'gun.twin', 'gun.bounce', 'gun.boom'], 'turret'); gold('ray', ['gun.pierce', 'gun.crit'], 'pylon'); gold('rain', [...BLOW, 'split'].map((p) => `blow.${p}`), 'void', ['rocket']);
// which helpers answer an arm well: a card says so beforehand
export const SUITS = { gun: ['turret', 'frost', 'void'], rocket: ['oil', 'frost', 'turret'], grav: ['pylon', 'coil', 'turret'], laser: ['coil', 'frost', 'void'], wave: ['frost', 'coil', 'pylon'], saw: ['frost', 'void', 'coil'], rail: ['coil', 'frost', 'void'], swarm: ['oil', 'frost', 'void'] };
export const LINES = Object.keys(CARDS).filter((id) => !CARDS[id].gold && CARDS[id].of !== 'end');
// who makes the most of whom; both here: everything hits harder, and a card says so beforehand
export const PAIRS = [['fire', 'oil'], ['fire', 'pylon'], ['fire', 'void'], ['ice', 'frost'], ['ice', 'turret'], ['ice', 'coil'], ['volt', 'coil'], ['volt', 'frost'], ['volt', 'void'], ['orbit', 'pylon'], ['orbit', 'frost'], ['orbit', 'void'], ['toss', 'turret'], ['toss', 'oil'], ['toss', 'coil'], ['anti', 'void'], ['anti', 'turret'], ['anti', 'pylon'], ['oil', 'coil'], ['oil', 'pylon'], ['frost', 'turret'], ['frost', 'coil'], ['void', 'oil']];

// the deck of one battle: own — the level of every line taken; deal() gives three cards to choose from
const FREE = ['arm', 'mix', 'way', 'end'], free = (id) => FREE.includes(CARDS[id].of);
export function makeDeck(R, hop = 0) {
  const own = {}, seen = {}, sides = [], lv = (id) => own[id] || 0, has = (id) => lv(id) > 0; let way = null, top = null, end = null, arm = null, mix = null;
  const count = () => Object.keys(own).filter((id) => !free(id) && !CARDS[id].gold).length;
  const total = () => Object.keys(own).reduce((a, id) => a + (['arm', 'mix', 'end'].includes(CARDS[id].of) ? 0 : own[id]), 0);   // a summit is for the second half of a battle
  const best = (c) => c.line.reduce((a, b) => (lv(b) > lv(a) ? b : a));   // the line of a summit that has gone the furthest
  const mine = (c) => !c.who || c.who.includes(arm), due = () => !arm || !mix && hop >= SECOND;
  const open = (c) => {
    if (c.of === 'arm') return !arm; if (!mine(c)) return false; if (c.of === 'mix') return !mix && hop >= SECOND && c.p !== arm && !EMPTY[arm]?.includes(c.p);
    if (c.gold) return !top && total() >= 8 && lv(best(c)) >= TOP && lv(`side.${c.side}`) >= 2;
    if (c.of === 'way') return way === c.p && lv(c.id) < TOP - 1; if (c.of === 'end') return way === c.way && !end && lv(`way.${way}`) === TOP - 1;
    if (has(c.id)) return lv(c.id) < TOP;
    return count() < ROOM && (!c.after || has(c.after)) && !(c.of === 'side' && sides.length > 1);
  };
  const here = () => [way, ...sides];
  const pairs = () => { const h = here(); return PAIRS.filter(([a, b]) => h.includes(a) && h.includes(b)); };
  // what a new one goes well with among those already here
  const fits = (c) => { if (c.of !== 'side' || has(c.id)) return []; const h = here(), own = arm && SUITS[arm].includes(c.p) ? [arm] : []; return own.concat(PAIRS.filter(([a, b]) => (a === c.p && h.includes(b)) || (b === c.p && h.includes(a))).map(([a, b]) => (a === c.p ? b : a))); };
  // the summit a card leads to: { id, line, side, n steps done, of }. Of several, the nearest one still within reach
  function road(id) {
    if (CARDS[id].of === 'end') id = `way.${CARDS[id].way}`;
    if (top || CARDS[id].gold) return null; let out = null; const p = id.startsWith('side.') ? id.slice(5) : null;
    for (const c of Object.values(CARDS)) {
      if (!c.gold || !mine(c) || !(c.line.includes(id) || c.side === p) || (c.line[0].startsWith('way.') && c.line[0] !== `way.${way}` && !(id === c.line[0] && !way))) continue;
      if (!has(`side.${c.side}`) && c.side !== p && (sides.length > 1 || count() >= ROOM)) continue;
      const line = c.line.includes(id) ? id : best(c), r = { id: c.id, line, side: c.side, n: lv(line) + Math.min(2, lv(`side.${c.side}`)), of: TOP + 2 }; if (!out || r.n > out.n) out = r;
    }
    return out;
  }
  function deal() {
    const show = (l) => l.map((id) => ({ ...CARDS[id], lv: 1, fits: [], free: 1 }));
    if (!arm) return show(ARMS.map((p) => `arm.${p}`)); if (due()) {   // three of those that go with the first, and the same one again
      const l = ARMS.filter((p) => p !== arm && !EMPTY[arm]?.includes(p)).map((p) => [R(), p]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((q) => q[1]); return show([...ARMS.filter((p) => l.includes(p)), 'pure'].map((p) => `mix.${p}`));
    }
    if (!way) { const l = WAYS.map((p) => [R(), p]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((q) => q[1]); return WAYS.filter((p) => l.includes(p)).map((p) => ({ ...CARDS[`way.${p}`], lv: 1, fits: [] })); }
    const all = Object.values(CARDS).filter(open), out = [], grows = (c) => has(c.id) || c.of === 'end';
    const put = (list) => {
      const l = list.filter((c) => !out.includes(c)); if (!l.length || out.length > 2) return;
      let sum = 0; const w = l.map((c) => { const r = road(c.id), v = (1 + (grows(c) ? 0.5 : 0) + (r && r.n > 2 ? 1.2 : 0) + (c.after ? 0.4 : 0)) / (1 + (seen[c.id] || 0) * 0.5); sum += v; return v; }); let r = R() * sum, i = 0;
      while (i < l.length - 1 && (r -= w[i]) > 0) i++; out.push(l[i]);
    };
    // the summit when it is open; something to grow; somebody for the sides or something new; the rest as it falls
    put(all.filter((c) => c.gold)); put(all.filter(grows)); if (sides.length < 2 && R() < 0.65) put(all.filter((c) => c.of === 'side' && !has(c.id))); put(all.filter((c) => !grows(c) && !c.gold)); put(all); put(all);
    const fork = out.find((c) => c.of === 'end'); if (fork) { const b = all.find((c) => c.of === 'end' && c !== fork); if (!out.includes(b)) { const i = out.findLastIndex((c) => c !== fork && !c.gold); if (i >= 0) out[i] = b; else out.push(b); } }   // a fork is always seen whole
    for (const c of out) seen[c.id] = (seen[c.id] || 0) + 1;
    return out.map((c) => [R(), c]).sort((a, b) => a[0] - b[0]).map(([, c]) => ({ ...c, lv: c.gold ? 0 : c.of === 'end' ? TOP : lv(c.id) + 1, fits: fits(c) }));
  }
  function take(id) {
    const c = CARDS[id]; if (c.of === 'arm') { if (arm) return false; arm = c.p; own[id] = 1; return true; } if (!arm) { arm = 'rocket'; own['arm.rocket'] = 1; }
    if (!mine(c)) return false; if (c.of === 'mix') { if (mix || c.p === arm) return false; mix = c.p; own[id] = 1; return true; } if (c.of === 'way') { if (way && way !== c.p) return false; way = c.p; if (lv(id) === TOP - 1) id = `end.${ENDS[way][0]}`; }
    if (CARDS[id].of === 'end') { if (way !== CARDS[id].way || end || lv(`way.${way}`) !== TOP - 1) return false; end = CARDS[id].p; own[id] = 1; own[`way.${way}`] = TOP; return true; }   // a third card of the way itself (an older flight) is its first end
    if (c.gold) { top = id; own[id] = 1; return true; } if (lv(id) >= TOP) return false; if (c.of === 'side' && !has(id)) sides.push(c.p); own[id] = lv(id) + 1; return true;
  }
  // the line that has gone the furthest, for the name of what has been built: a helper only if he has gone further than the rest
  const chief = () => { const l = Object.keys(own).filter((id) => !CARDS[id].gold && !free(id)), q = (id) => lv(id) + (CARDS[id].of === 'side' ? 0 : 0.5); return l.length ? l.reduce((a, b) => (q(b) > q(a) ? b : a)) : null; };
  return { own, sides, lv, has, deal, take, can: (id) => open(CARDS[id]), road, pairs, chief, due, get arm() { return arm; }, get mix() { return mix; }, get way() { return way; }, get end() { return end; }, get top() { return top; }, left: () => !way || Object.values(CARDS).some(open) };
}
