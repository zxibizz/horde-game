// A run: five battles in a row with one squad. No drawing and no browser here; the run is a plain object, so it is saved
// as it is, and the same seed and choices give the same run.
//   stage 0 — the first battle, then one of three companions;
//   before stages 1, 2, 3 — two doors: who waits behind each and what is given for beating them;
//   before the last, stage 4 — a camp: one thing of three; then the chief, who is known from the very beginning.
// And what stays between runs: what the heroes learn, relics found, skulls (meta below).
import { HEROES, TRICKS, RELICS, RELIC_LIST, FIGHTS, FIGHT_LIST, GUESTS, CHIEFS, SKULLS, WAYS } from './forms.js';
import { makeSim, rng } from './sim.js';

export const STAGES = 5, PLACES = ['meadow', 'snow', 'swamp', 'ember'];

export function newRun({ seed = 1, hero = 'archer', way = 'a', tricks = [], relic = null, skulls = [] } = {}) {
  const run = { v: 1, seed, hero, way, skulls: [...skulls], heir: relic, stage: 0, n: 0, over: null, life: 1, energy: 1, phoenix: 1, crowns: 0, squad: [{ k: hero, lv: 3, way, cell: 0 }], relics: relic ? { [relic]: 1 } : {}, tricks: [...tricks], kills: 0, goals: 0, time: 0, best: 0, seen: [], got: [], offer: null };
  const R = dice(run);
  run.chief = CHIEFS[Math.floor(R() * CHIEFS.length)];
  const L = [...PLACES], first = L.splice(Math.floor(R() * L.length), 1)[0];
  run.places = [first, ...shuffle(L, R)]; run.places.push(run.places[Math.floor(R() * 3)]);
  // (the first battle is against somebody one hero can hold)
  run.fight = { kind: pick(['goblins', 'bats', 'bombers', 'riders'], R), guest: null, prize: { k: 'mate' } };
  return run;
}
const pick = (L, R) => L[Math.floor(R() * L.length)];
function shuffle(L, R) { const A = [...L]; for (let i = A.length; i-- > 1;) { const j = Math.floor(R() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; }
const dice = (run) => rng((run.seed * 31 + 977 * ++run.n) % 1000003);
const at = (run, k) => run.squad.find((q) => q.k === k);
const seats = (run) => (run.skulls.includes('three') ? 3 : 4);

export function battleOf(run) {
  return makeSim({ seed: run.seed * 13 + run.stage * 101 + 7, stage: run.stage, fight: run.fight.kind, guest: run.fight.guest, chief: run.stage === STAGES - 1 ? run.chief : null, squad: run.squad.map((q) => ({ ...q })), relics: run.relics, tricks: run.tricks, skulls: run.skulls, life: run.life, energy: run.energy, phoenix: run.phoenix, crowns: run.crowns });
}
// the battle is over: the squad goes on as it is
export function settle(run, S) {
  run.squad = S.squads.map((q) => ({ k: q.k, lv: q.lv, way: q.way, cell: q.cell }));
  run.relics = { ...S.relics }; run.life = S.life; run.energy = S.energy; run.phoenix = S.phoenix;
  run.kills += S.kills; run.goals += S.goals; run.time += S.overAt; run.best = Math.max(run.best, S.combo.best);
  run.seen.push(run.fight.kind);
  if (S.over !== 'won') { run.over = 'lost'; run.offer = null; return; }
  run.stage++;
  if (run.stage === STAGES) { run.over = 'won'; run.offer = null; return; }
  if (!run.skulls.includes('wounds')) run.life = Math.min(1, run.life + 0.1);
  reward(run, run.fight.prize);
}

// ---------- what is given ----------
// run.offer — what the player has to pick now: {type: 'mate' | 'relic' | 'way' | 'trick' | 'doors' | 'camp', opts}
function reward(run, prize) {
  const R = dice(run);
  if (prize.k === 'mate') { run.offer = { type: 'mate', opts: shuffle(HEROES.filter((k) => !at(run, k)), R).slice(0, 3) }; return; }
  const opts = prize.k === 'relic' ? relicsFor(run, R) : prize.k === 'trick' ? TRICKS[run.hero].filter((k) => !run.tricks.includes(k)) : [];
  if (opts.length) { run.offer = { type: prize.k, opts }; return; }
  // the first crown makes a legend of the main hero, every other one makes the legend quicker and stronger
  if (prize.k === 'crown') { const q = at(run, run.hero); if (q.lv < 4) q.lv = 4; else run.crowns++; }
  if (prize.k === 'rest') run.life = Math.min(1, run.life + 0.5);
  if (HEROES.includes(prize.k) && raise(run, prize.k)) return;
  onward(run);
}
// a companion comes trained or goes a rank up; true — he has come to rank 3 and his way has to be picked
function raise(run, k) {
  const q = at(run, k);
  if (!q) { const cell = [0, 1, 2, 3].slice(0, seats(run)).find((c) => !run.squad.some((o) => o.cell === c)); if (cell !== undefined) run.squad.push({ k, lv: run.stage > 2 ? 2 : 1, way: null, cell }); return false; }
  if (q.lv < 3) q.lv++;
  if (q.lv < 3 || q.way) return false;
  run.offer = { type: 'way', k, opts: [...WAYS] };
  return true;
}
const asS = (run) => ({ relics: run.relics, squads: run.squad, hero: (k) => at(run, k), has: (...names) => run.squad.some((q) => names.includes(q.k) || names.includes(`${q.k}-${q.way}`)) });
function relicsFor(run, R) {
  const S = asS(run), L = RELIC_LIST.filter((k) => !run.relics[k] && !(k === 'blood' && run.skulls.includes('wounds')) && (!RELICS[k].need || RELICS[k].need(S))), own = L.filter((k) => RELICS[k].need && k !== 'loner'), opts = [];
  if (own.length) opts.push(...L.splice(L.indexOf(pick(own, R)), 1));
  return [...opts, ...shuffle(L, R)].slice(0, 3);
}
function prizes(run, R) {
  const main = at(run, run.hero), L = ['relic', 'relic'];
  L.push('crown', ...(main.lv < 4 && run.stage > 1 ? ['crown'] : []));
  if (run.tricks.length < 3) L.push('trick');
  if (run.life < 0.55 && !run.skulls.includes('wounds')) L.push('rest', 'rest');
  const room = run.squad.length < seats(run), grow = run.squad.filter((q) => q.k !== run.hero && q.lv < 3).map((q) => q.k);
  if (grow.length) L.push(pick(grow, R));
  if (room) L.push(pick(HEROES.filter((k) => !at(run, k)), R));
  const a = pick(L, R);
  return [a, pick(L.filter((k) => k !== a), R)].map((k) => ({ k }));
}
function onward(run) {
  if (run.last) return;   // (the camp's gift is taken: the chief is next)
  const R = dice(run);
  if (run.stage === STAGES - 1) {
    const L = shuffle(prizes(run, R).map((p) => p.k).filter((k) => k !== 'rest'), R);
    const opts = [...new Set([run.skulls.includes('wounds') ? null : 'rest', 'crown', 'relic', ...L].filter(Boolean))].slice(0, 3);
    run.offer = { type: 'camp', opts: opts.map((k) => ({ k })) };
    return;
  }
  // two unlike battles not seen in this run; trolls are for those who have grown
  const L = shuffle(FIGHT_LIST.filter((k) => !run.seen.includes(k) && (k !== 'trolls' || run.stage > 1)), R), P = prizes(run, R);
  run.offer = { type: 'doors', opts: [0, 1].map((i) => ({ kind: L[i], guest: pick(Object.keys(GUESTS).filter((g) => g !== L[i] && (g !== 'trolls' || run.stage > 1)), R), prize: P[i] })) };
}
// the player's pick; after it run.offer is the next thing to pick, or null: the battle is next
export function choose(run, i) {
  const O = run.offer, o = O?.opts[i];
  if (!o) return false;
  run.offer = null;
  run.got.push(O.type === 'doors' ? `${o.kind}>${o.prize.k}` : O.type === 'camp' ? o.k : `${O.k || ''}${o}`);
  if (O.type === 'doors') { run.fight = o; return true; }
  if (O.type === 'camp') { run.fight = { kind: pick(['goblins', 'armored', 'riders', 'bombers'], dice(run)), guest: null, prize: null }; run.last = 1; reward(run, o); return true; }
  if (O.type === 'mate') raise(run, o);
  if (O.type === 'relic') run.relics[o] = 1;
  if (O.type === 'trick') run.tricks.push(o);
  if (O.type === 'way') at(run, O.k).way = o;   // (his rank is already the third)
  onward(run);
  return true;
}

// ---------- what stays ----------
// Experience goes to those who fought, after a defeat too: a point for every battle won, three more for the chief, one
// at least. Levels open the hero's tricks one after another; a master takes two of them to a run.
export const LEVELS = [2, 8, 18, 32];
export const levelOf = (xp) => LEVELS.filter((n) => xp >= n).length;
export const tricksOf = (meta, k) => TRICKS[k].slice(0, levelOf(meta.xp[k] || 0));
export const slotsOf = (meta, k) => (levelOf(meta.xp[k] || 0) > 3 ? 2 : 1);
export const newMeta = () => ({ xp: {}, relics: [], tired: null, best: {}, wins: 0, runs: 0 });
// what the run gave, for the last screen: {gain, heroes: [{k, from, to, learned}], relics: new ones, record}
export function reap(meta, run) {
  const gain = run.over === 'left' ? run.stage : Math.max(1, run.stage + (run.over === 'won' ? 3 : 0)), heroes = [];
  if (!gain) return { gain, heroes, relics: [], record: false };   // (left before anything was won: as if it had not begun)
  for (const q of run.squad) {
    const from = meta.xp[q.k] || 0, to = from + (q.k === run.hero ? gain : Math.ceil(gain / 3));
    meta.xp[q.k] = to;
    heroes.push({ k: q.k, from, to, main: q.k === run.hero, learned: TRICKS[q.k].slice(levelOf(from), levelOf(to)), master: levelOf(from) < 4 && levelOf(to) > 3 });
  }
  const fresh = Object.keys(run.relics).filter((k) => !meta.relics.includes(k));
  meta.relics.push(...fresh); meta.tired = run.heir; meta.runs++;
  if (run.over === 'won') meta.wins++;
  // the farthest every way has come: battles won, and the most skulls it has beaten a chief with
  const f = `${run.hero}-${run.way}`, b = meta.best[f] || { stage: 0, skulls: -1 }, sk = run.over === 'won' ? run.skulls.length : -1, record = run.stage > b.stage || sk > b.skulls;
  meta.best[f] = { stage: Math.max(b.stage, run.stage), skulls: Math.max(b.skulls, sk) };
  return { gain, heroes, relics: fresh, record };
}
// a saved run that can be gone on with: another version's or a spoilt one is dropped, the rest of the save stays
export function sound(run) {
  const hero = (q) => q && HEROES.includes(q.k) && q.lv >= 1 && q.lv <= 4 && (q.way === null || WAYS.includes(q.way)) && q.cell >= 0 && q.cell < 4, num = (v) => Number.isFinite(v);
  const O = run?.offer, door = (d) => d && FIGHT_LIST.includes(d.kind) && (d.guest === null || !!GUESTS[d.guest]) && (d.prize === null || !!d.prize?.k);
  return !!run && run.v === 1 && !run.over && HEROES.includes(run.hero) && WAYS.includes(run.way) && Array.isArray(run.squad) && run.squad.length > 0 && run.squad.length < 5 && run.squad.every(hero)
    && CHIEFS.includes(run.chief) && Array.isArray(run.places) && run.places.length === STAGES && run.places.every((p) => PLACES.includes(p)) && Number.isInteger(run.stage) && run.stage >= 0 && run.stage < STAGES
    && [run.seed, run.n, run.life, run.energy, run.kills, run.goals, run.time, run.crowns].every(num) && run.life > 0 && [run.skulls, run.tricks, run.seen, run.got].every(Array.isArray)
    && !!run.relics && typeof run.relics === 'object' && Object.keys(run.relics).every((k) => RELICS[k])
    && (O ? Array.isArray(O.opts) && O.opts.length > 0 && (O.type !== 'doors' || O.opts.every(door)) : door(run.fight));
}
export { SKULLS, FIGHTS };
