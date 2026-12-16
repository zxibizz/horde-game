// How hard a run is and how unlike the runs are: bots play it. nice -n 19 node tools/balance.mjs [runs] [bots,…] [what]
//   bots — of BOTS in sim.js, with a plan for what is picked between battles: PLANS below
//   what: ways — wins by way, kind of battle and prize; chief — by chief; trace — every battle of the first run
// SKULLS=many,tough  TRICK=1 (the first trick of the hero)  FORM=archer-a (always this way)
import { BOTS, HEROES, DT } from '../public/sim.js';
import { TRICKS } from '../public/forms.js';
import { newRun, battleOf, settle, choose, STAGES } from '../public/run.js';
const N = +(process.argv[2] || 24), bots = (process.argv[3] || 'random,good').split(','), what = process.argv[4];
const PLANS = {
  random: (run, R) => Math.floor(R() * run.offer.opts.length),
  good: (run, R) => best(run, (k) => ({ crown: 6, relic: 4, trick: 4, rest: run.life < 0.5 ? 8 : 1 })[k] ?? 3, R),
  wide: (run, R) => best(run, (k) => (HEROES.includes(k) ? 9 : k === 'rest' && run.life < 0.5 ? 10 : 2), R),
  alone: (run, R) => best(run, (k) => ({ crown: 9, relic: 7, trick: 6, rest: run.life < 0.5 ? 10 : 1 })[k] ?? 0, R),
};
PLANS.plain = PLANS.none = PLANS.good;
function best(run, f, R) { const L = run.offer.opts.map((o, i) => [f(o.prize?.k || o.k || o) + R() * 0.5, i]); return L.sort((a, b) => b[0] - a[0])[0][1]; }
const avg = (L) => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0), pc = (L) => `${Math.round(avg(L.map((r) => +r.won)) * 100)}%`.padStart(4);
const FORMS = HEROES.flatMap((k) => ['a', 'b'].map((w) => `${k}-${w}`));
for (const bot of bots) {
  const runs = [], fights = [];
  for (let s = 1; s <= N; s++) {
    const [hero, way] = (process.env.FORM || FORMS[s % 12]).split('-');
    const run = newRun({ seed: s * 17 + 3, hero, way, tricks: process.env.TRICK ? [TRICKS[hero][+process.env.TRICK - 1]] : [], skulls: process.env.SKULLS ? process.env.SKULLS.split(',') : [] });
    let q = s * 99991; const R = () => (q = (q * 16807) % 2147483647) / 2147483647;
    while (!run.over) {
      while (run.offer) choose(run, PLANS[bot](run, R));
      const S = battleOf(run), before = run.life, stage = run.stage, f = run.fight, curve = [];
      let n = 0, strikes = 0, ms = 0;
      while (!S.over && S.t < 300) { if (S.choice || n % 12 === 0) BOTS[bot](S); const a = performance.now(); S.step(DT); ms = Math.max(ms, performance.now() - a); n++; for (const e of S.ev) if (e.type === 'blow') strikes++; S.ev.length = 0; if (n % 150 === 0) curve.push(S.e.filter((o) => !o.dead).length); }
      if (!S.over) { S.over = 'lost'; S.overAt = S.t; S.stuck = 1; }
      fights.push({ stage, kind: stage === STAGES - 1 ? run.chief : f.kind, prize: f.prize?.k, won: S.over === 'won', t: S.overAt, lost: before - S.life, goals: S.goals, strikes, ms, stuck: S.stuck });
      if (what === 'trace' && s === 1) console.log(stage, f.kind, f.guest, f.prize?.k, S.over, `${S.overAt.toFixed(0)} s`, `life ${before.toFixed(2)} > ${S.life.toFixed(2)}`, `goals ${S.goals}/${strikes}`, S.squads.map((o) => S.form(o) + o.lv).join(' '), Object.keys(S.relics).join(','), '| alive', curve.join(' '));
      settle(run, S);
    }
    runs.push({ won: run.over === 'won', stage: run.stage, time: run.time, kills: run.kills, form: `${hero}-${way}`, chief: run.chief, ranks: run.squad.reduce((a, o) => a + o.lv, 0), n: run.squad.length, leg: run.squad.some((o) => o.lv > 3), relics: Object.keys(run.relics).length, tricks: run.tricks.length, goals: run.goals, got: run.got });
  }
  const F = (f) => avg(runs.map(f)).toFixed(1);
  console.log(`${bot}: won ${pc(runs)} of ${N}, battles won ${F((r) => r.stage)}, minutes ${F((r) => r.time / 60)}, kills ${F((r) => r.kills)} | heroes ${F((r) => r.n)}, ranks ${F((r) => r.ranks)}, legend ${F((r) => +r.leg)}, relics ${F((r) => r.relics)}, tricks ${F((r) => r.tricks)} | goals ${avg(fights.map((f) => f.goals)).toFixed(1)} of ${avg(fights.map((f) => f.strikes)).toFixed(1)} blows a battle, slowest step ${Math.max(...fights.map((f) => f.ms)).toFixed(0)} ms, stuck ${fights.filter((f) => f.stuck).length}`);
  for (let i = 0; i < STAGES; i++) { const L = fights.filter((f) => f.stage === i); if (L.length) console.log(`  stage ${i}: won ${pc(L)} of ${String(L.length).padStart(3)}, ${avg(L.map((f) => f.t)).toFixed(0)} s, life lost ${avg(L.map((f) => f.lost)).toFixed(2)}`); }
  const by = (L, key, name) => { for (const k of [...new Set(L.map(key))].sort()) { const A = L.filter((r) => key(r) === k); console.log(`  ${name} ${String(k).padEnd(10)} ${pc(A)} of ${String(A.length).padStart(3)}  ${A[0].lost === undefined ? `stage ${avg(A.map((r) => r.stage)).toFixed(1)}` : `${avg(A.map((r) => r.t)).toFixed(0)} s, life lost ${avg(A.map((r) => r.lost)).toFixed(2)}`}`); } };
  if (what === 'ways') { by(runs, (r) => r.form, 'way'); by(fights.filter((f) => f.stage && f.stage < 4), (f) => f.kind, 'battle'); }
  if (what === 'ways' || what === 'chief') by(fights.filter((f) => f.stage === 4), (f) => f.kind, 'chief');
}
