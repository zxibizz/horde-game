// node server/proto/bots.mjs <runs> [bots]: how far each player gets with each style
import { makeBattle, offer, BOTS, STYLES, ARSENAL, CARDS, rng, DT } from './sim.js';
const N = +process.argv[2] || 10, who = (process.argv[3] || 'dumb,wait,good').split(',');
for (const bot of who) for (const style of STYLES) {
  let won = 0; const left = [[], [], []], st = { shat: 0, caught: 0, burst: 0, n: 0 }, by = {}, lost = {}; let time = 0;
  for (let s = 1; s <= N; s++) {
    const R = rng(s * 31 + 7), cards = [];
    for (let stage = 0; stage < 3; stage++) {
      const ars = ARSENAL[stage].slice().sort(() => R() - 0.5), S = makeBattle({ stage, style, cards, mods: ars.slice(0, 2), seed: s }); let k = 0;
      while (!S.over && S.t < 260) { if (S.pause) { cards.push(offer(cards, style, R)[Math.floor(R() * 3)]); S.resume(); } if (k++ % 8 === 0) BOTS[bot](S); S.step(); S.ev.length = 0; }
      left[stage].push(S.over === 'won' ? S.wall : 0); st.shat += S.stat.shat; st.caught += S.stat.caught; st.burst += S.stat.burst; st.n++; time += S.t;
      for (const q in S.stat.by) by[q] = (by[q] || 0) + S.stat.by[q]; for (const q in S.stat.lost) lost[q] = (lost[q] || 0) + S.stat.lost[q];
      if (S.over !== 'won') break; if (stage === 2) won++;
      const c = offer(cards, style, R, stage === 1); cards.push(c[Math.floor(R() * c.length)]);
    }
  }
  const f = (o) => { const t = Object.values(o).reduce((a, b) => a + b, 0); return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${Math.round(v / t * 100)}`).join(' '); };
  console.log(bot.padEnd(5), style.padEnd(6), `won ${won}/${N}`, 'wall', left.map((l) => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : '-')).join('/'), `t ${Math.round(time / st.n)} shat ${(st.shat / st.n).toFixed(1)} ×${(st.caught / Math.max(1, st.shat)).toFixed(1)} burst ${(st.burst / st.n).toFixed(1)} | ${f(by)} | lost ${f(lost)}`);
}
