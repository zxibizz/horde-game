// How hard the battle is: bots play it. nice -n 19 node tools/balance.mjs [level] [battles] [bot] [way|trace]
//   way   — what each hero's way and each relic are worth: wins with it against all; trace — one battle, every 10 s
import { makeSim, BOTS, HEROES, DT } from '../public/sim.js';
const level = +(process.argv[2] || 1), N = +(process.argv[3] || 12), only = process.argv[4], what = process.argv[5];
for (const bot of only ? [only] : Object.keys(BOTS)) {
  const res = [];
  for (let s = 1; s <= N; s++) {
    const S = makeSim({ seed: s * 7 + 1, level, lead: process.env.LEAD || HEROES[s % 6] });
    let ms = 0, next = 0, n = 0, blows = 0, first = null;
    while (!S.over && S.t < 400) {
      if (S.choice || n % 12 === 0) BOTS[bot](S);
      const a = performance.now(); S.step(DT); n++; ms = Math.max(ms, performance.now() - a); for (const e of S.ev) if (e.type === 'blow') blows++; S.ev.length = 0;
      if (what === 'trace' && s === 1 && S.t > next) { next += 10; const A = S.e.filter((o) => !o.dead); console.log(S.t.toFixed(0), 'alive', A.length, 'close', A.filter((o) => o.z > -9).length, 'kills', S.kills, 'life', S.life.toFixed(2), 'en', S.energy.toFixed(1), S.squads.map((q) => S.form(q) + q.lv).join(' '), Object.keys(S.relics).join(','), S.boss ? `boss ${(S.boss.hp / S.boss.max).toFixed(2)} z${S.boss.z.toFixed(0)}` : ''); }
    }
    res.push({ won: S.over === 'won' ? 1 : 0, t: S.t, life: S.life, kills: S.kills, leg: S.squads.filter((q) => q.lv > 3).length, taken: S.taken.length, combo: S.combo.best, ms, blows, reacts: S.reacts, tags: [...S.squads.map((q) => S.form(q)), ...Object.keys(S.relics), 'lead ' + (process.env.LEAD || HEROES[s % 6])], nr: Object.keys(S.relics).length });
  }
  const avg = (f, L = res) => (L.reduce((a, r) => a + f(r), 0) / (L.length || 1));
  console.log(`level ${level} ${bot}: won ${res.filter((r) => r.won).length}/${N}, time ${avg((r) => r.t).toFixed(0)} (${Math.min(...res.map((r) => r.t)).toFixed(0)}-${Math.max(...res.map((r) => r.t)).toFixed(0)}), life ${avg((r) => r.life).toFixed(2)}, kills ${avg((r) => r.kills).toFixed(0)}, legends ${avg((r) => r.leg).toFixed(1)}, cards ${avg((r) => r.taken).toFixed(1)}, relics ${avg((r) => r.nr).toFixed(1)}, blows ${avg((r) => r.blows).toFixed(1)}, reactions ${avg((r) => r.reacts).toFixed(0)}, slowest step ${Math.max(...res.map((r) => r.ms)).toFixed(1)} ms`);
  if (what === 'way') for (const k of [...new Set(res.flatMap((r) => r.tags))].sort()) { const L = res.filter((r) => r.tags.includes(k)); console.log(`  ${k.padEnd(14)} in ${String(L.length).padStart(3)}: won ${(avg((r) => r.won, L) * 100).toFixed(0)}%, lived ${avg((r) => r.t, L).toFixed(0)} s`); }
}
