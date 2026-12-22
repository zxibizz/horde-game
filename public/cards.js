// The cards: what the player builds a battle out of. Every card changes how the battle looks, none is a bare number,
// and all of them add up. A golden card opens when enough cards of its owner have been taken.
export const SIDES = ['pylon', 'turret', 'coil', 'oil', 'frost', 'void'];
export const PERKS = {
  pylon: ['wide', 'ember', 'back'], turret: ['pierce', 'long', 'twin'], coil: ['fork', 'daze', 'ball', 'surge'],
  oil: ['flasks', 'acid', 'keg', 'tar'], frost: ['deep', 'shards', 'field', 'needles'], void: ['pair', 'heavy', 'crush', 'giant'],
};
export const GUN = ['twin', 'bounce', 'pierce', 'boom', 'spin'], ROCKET = ['split', 'napalm', 'nuke', 'double'], VOLLEY = ['wide', 'trace', 'long'], WAYS = ['fire', 'ice', 'kami'];
// id → { id, of: whose, p: which, gold, need: [how many, out of which cards] }
export const CARDS = {};
const add = (of, p, o = {}) => { const id = `${of}.${p}`; CARDS[id] = { id, of, p, ...o }; };
for (const p of GUN) add('gun', p);
for (const p of ROCKET) add('rocket', p);
for (const p of VOLLEY) add('volley', p);
add('hero', 'quick');
add('drone', 'two'); add('drone', 'four', { after: 'drone.two' });
for (const p of WAYS) add('drone', p, { after: 'drone.two', way: 1 });
for (const k of SIDES) { add('side', k); for (const p of PERKS[k]) add(k, p, { after: `side.${k}` }); add(k, 'gold', { gold: 1, need: [2, PERKS[k].map((p) => `${k}.${p}`)] }); }
add('gun', 'gold', { gold: 1, need: [3, GUN.map((p) => `gun.${p}`)] });
add('rocket', 'gold', { gold: 1, need: [2, ROCKET.map((p) => `rocket.${p}`)] });
export const isHero = (c) => ['gun', 'rocket', 'volley', 'hero'].includes(c.of);
// who makes the most of whom: a card says so when the other one is already on the wall
export const PAIRS = [['oil', 'rocket'], ['oil', 'fire'], ['oil', 'coil'], ['frost', 'gun'], ['frost', 'rocket'], ['frost', 'turret'], ['frost', 'coil'], ['ice', 'gun'], ['ice', 'coil'], ['pylon', 'oil'], ['pylon', 'fire'], ['void', 'rocket'], ['void', 'kami']];

// the deck of one battle: own — what has been taken; deal() gives three cards to choose from
export function makeDeck(R) {
  const own = {}, seen = {}, sides = [], has = (id) => !!own[id];
  const got = (c) => (c.need ? c.need[1].filter(has).length : 0);
  const open = (c) => {
    if (own[c.id] || (c.after && !own[c.after])) return false;
    if (c.need) return got(c) >= c.need[0];
    if (c.of === 'side') return sides.length < 2;
    return !(c.way && WAYS.some((w) => own[`drone.${w}`]));
  };
  // what a card goes well with among those already here
  const fits = (c) => {
    const me = c.of === 'side' || c.way ? c.p : null; if (!me) return [];
    const here = ['gun', 'rocket', ...sides, ...WAYS.filter((w) => own[`drone.${w}`])];
    return PAIRS.filter(([a, b]) => (a === me && here.includes(b)) || (b === me && here.includes(a))).map(([a, b]) => (a === me ? b : a));
  };
  function deal() {
    const all = Object.values(CARDS).filter(open), out = [];
    const put = (list) => {
      const l = list.filter((c) => !out.includes(c)); if (!l.length || out.length > 2) return;
      let sum = 0; const w = l.map((c) => { const v = 1 / (1 + (seen[c.id] || 0)); sum += v; return v; }); let r = R() * sum, i = 0;
      while (i < l.length - 1 && (r -= w[i]) > 0) i++; out.push(l[i]);
    };
    put(all.filter((c) => c.gold)); put(all.filter((c) => isHero(c) && !c.gold));
    if (sides.length < 2) put(all.filter((c) => c.of === 'side')); else put(all.filter((c) => SIDES.includes(c.of) && !c.gold));
    // a second one of the same kind as often as not, so that there is a real choice of whom to call
    if (R() < 0.5) put(all.filter((c) => c.of === (sides.length < 2 ? 'side' : 'drone'))); put(all); put(all);
    for (const c of out) seen[c.id] = (seen[c.id] || 0) + 1;
    return out.map((c) => [R(), c]).sort((a, b) => a[0] - b[0]).map(([, c]) => ({ ...c, fits: fits(c) }));
  }
  function take(id) { own[id] = 1; if (id.startsWith('side.')) sides.push(id.slice(5)); }
  // how far the golden cards are: for the hint on a card and the list of what one has
  const road = (id) => { const g = Object.values(CARDS).find((c) => c.need && c.need[1].includes(id)); return g && !own[g.id] ? { id: g.id, n: got(g), of: g.need[0] } : null; };
  return { own, sides, has, deal, take, road, left: () => Object.values(CARDS).some(open) };
}
