// How hard the battle is: bots play it. nice -n 19 node tools/balance.mjs [level] [battles]
import { makeSim, BOTS, HEROES, DT } from '../public/sim.js';
const level = +(process.argv[2] || 1), N = +(process.argv[3] || 12), trace = process.argv[4];
for (const bot of trace ? [trace] : Object.keys(BOTS)) {
  const res = [];
  for (let s = 1; s <= N; s++) {
    const S = makeSim({ seed: s * 7, level, lead: process.env.LEAD || HEROES[s % 4] });
    let ms = 0, next = 0;
    while (!S.over && S.t < 400) {
      if (Math.round(S.t * 30) % 12 === 0) BOTS[bot](S);
      const a = performance.now(); S.step(DT); ms = Math.max(ms, performance.now() - a); S.ev.length = 0;
      if (trace && s === 1 && S.t > next) { next += 10; const A = S.e.filter((o) => !o.dead); console.log(S.t.toFixed(0), 'alive', A.length, 'close', A.filter((o) => o.z > -9).length, 'front', Math.max(-70, ...A.map((o) => o.z)).toFixed(0), 'kills', S.kills, 'life', S.life.toFixed(2), S.squads.map((q) => q.k + q.lv).join(' '), S.boss ? `boss ${(S.boss.hp / S.boss.max).toFixed(2)} z${S.boss.z.toFixed(0)}` : ''); }
    }
    res.push({ won: S.over === 'won', t: S.t, life: S.life, kills: S.kills, leg: S.squads.filter((q) => q.lv > 3).length, taken: S.taken.length, combo: S.combo.best, ms });
  }
  const avg = (f) => (res.reduce((a, r) => a + f(r), 0) / N);
  console.log(`level ${level} ${bot}: won ${res.filter((r) => r.won).length}/${N}, time ${avg((r) => r.t).toFixed(0)} (${Math.min(...res.map((r) => r.t)).toFixed(0)}-${Math.max(...res.map((r) => r.t)).toFixed(0)}), life ${avg((r) => r.life).toFixed(2)}, kills ${avg((r) => r.kills).toFixed(0)}, legends ${avg((r) => r.leg).toFixed(1)}, cards ${avg((r) => r.taken).toFixed(1)}, combo ${avg((r) => r.combo).toFixed(0)}, slowest step ${Math.max(...res.map((r) => r.ms)).toFixed(1)} ms`);
}
