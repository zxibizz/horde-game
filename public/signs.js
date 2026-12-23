// The signs of the flight, in a box of 50 by 50 around (0, 0): modules, habits of the king, scrap, danger, the planets on the way.
import { E, B, P, flat, line, wob, star, turn, both, sin, cos, PI } from './pen.js';
import { K, R, Y1, V, C, GR } from './foes.js';
import { ICON, hole, keg, fire } from './men.js';
const at = (g, x, y, f, k = 1, r = 0) => turn(g, x, y, r, () => f(g), k), rocket = ICON.rocket0;
const cross = (g, r = 19) => { for (const [c, w] of [['#fff', 8.6], [R, 5]]) line(g, `M${-r * 0.72} ${r * 0.72} L${r * 0.72} ${-r * 0.72}`, c, w); };
const plus = (g, c = GR) => { const d = P('M-3.4 -9 H3.4 V-3.4 H9 V3.4 H3.4 V9 H-3.4 V3.4 H-9 V-3.4 H-3.4Z'); both(g, d, c, K, 2.2); };
export const nut = (g) => { const p = new Path2D(); for (let i = 0; i < 6; i++) p.lineTo(cos(i * PI / 3) * 18, sin(i * PI / 3) * 18); p.closePath(); both(g, p, '#ffc94a', K, 3, 1.3); both(g, E(0, 0, 7.6), '#6b4a2a', K, 2.6, 0); };
export const skull = (g) => { both(g, P('M-15 -2 Q-16 -19 0 -19 Q16 -19 15 -2 Q15 6 9 8 V16 H-9 V8 Q-15 6 -15 -2Z'), '#fff', K, 3, 1.2); for (const s of [-1, 1]) flat(g, E(s * 6.4, -3, 4.2, 5), K); flat(g, P('M0 2 L-2.4 7 H2.4Z'), K); line(g, 'M-3.4 11 V16 M3.4 11 V16', K, 2); };
const drop = (g, c) => both(g, P('M0 -14 Q13 2 9 9 Q0 19 -9 9 Q-13 2 0 -14Z'), c, K, 2.4);
export const MOD = {
  pull(g) { hole(g, 0, 5, 19, 0.4, 0.8, 0); at(g, 3, -9, rocket, 0.72, PI + 0.3); },
  tenth(g) { at(g, 9, 0, rocket, 0.95, 0.35); g.font = '900 21px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = K; g.strokeText('10', -8, 9); g.fillStyle = Y1; g.fillText('10', -8, 9); },
  edge(g) { both(g, P('M0 19 C-26 2 -21 -17 -9 -17 C-4 -17 0 -13 0 -10 C0 -13 4 -17 9 -17 C21 -17 26 2 0 19Z'), R, K, 3, 1.3); line(g, 'M1 -11 L-5 -2 L4 4 L-2 14', '#fff', 5.4); line(g, 'M1 -11 L-5 -2 L4 4 L-2 14', K, 2.6); },
  refill(g) { at(g, 0, 13, keg, 0.86); for (const s of [0, PI]) turn(g, 0, 0, s, () => { const p = new Path2D(); p.arc(0, 0, 20, -0.9, 0.9); line(g, p, K, 6.6); line(g, p, GR, 3.4); both(g, P('M8 19 L17 9 L20 21Z'), GR, K, 1.8, 0); }); },
  flood(g) { for (const s of [-1, 1]) turn(g, s * 15, -6, s * 0.35, () => both(g, B(-8, -4, 16, 8, 2), '#a9b6dc', K, 2.2)); both(g, P('M-21 6 Q-14 -3 -7 5 T7 5 T21 5 V16 Q0 22 -21 16Z'), '#46b6ea', K, 2.6); line(g, 'M-15 12 q4 -5 8 0 t8 0 t8 0', '#fff', 2.4); },
  greed(g) { at(g, -7, -5, nut, 0.72); at(g, 8, 7, nut, 0.78); at(g, 12, -13, (q) => both(q, star(0, 0, 8, 4, 0.3), '#fff', K, 1.6, 0)); },
  tandem(g) { at(g, 0, -5, rocket, 0.86); for (const s of [-1, 1]) both(g, star(s * 14, 10, 9), s < 0 ? C : V, K, 2.2, 0); },
  blood(g) { at(g, -7, 2, (q) => drop(q, R), 1.05); at(g, 9, -1, rocket, 0.78, 0.25); },
  prism(g) { line(g, 'M-23 5 L-5 0', '#fff', 5); for (const [c, y] of [['#ff7a3a', -9], ['#7cd0ff', 1], ['#b49cff', 11]]) line(g, `M4 0 L22 ${y}`, c, 5.4); both(g, P('M-1 -18 L15 13 H-17Z'), 'rgba(225,246,255,.92)', K, 2.8, 1.2); },
  close(g) { at(g, 0, 0, ICON.wall, 1.05); at(g, 9, 9, plus); },
  near(g) { for (const [r, c] of [[20, '#fff'], [13, Y1]]) { const p = new Path2D(); p.arc(0, 15, r, -PI * 0.88, -PI * 0.12); line(g, p, K, 7); line(g, p, c, 3.4); } at(g, 0, 11, ICON.gun, 0.95); line(g, 'M-17 -17 H17', R, 4); },
  echo(g) { g.globalAlpha = 0.45; at(g, -10, 6, rocket, 0.82, 0.4); g.globalAlpha = 1; at(g, 7, -3, rocket, 0.95, 0.4); },
};
export const HABIT = {
  ash(g) { at(g, 0, 17, (q) => fire(q, 26, 36, 0)); cross(g); },
  maw(g) { at(g, 0, -13, rocket, 0.62, PI); both(g, P('M-20 -3 Q0 7 20 -3 Q19 20 0 20 Q-19 20 -20 -3Z'), '#5a2f6e', K, 2.8); for (const x of [-12, -4, 4, 12]) both(g, P(`M${x - 4} ${2 - Math.abs(x) * 0.17} L${x} ${10 - Math.abs(x) * 0.1} L${x + 4} ${2 - Math.abs(x) * 0.17}Z`), '#fff', K, 1.4, 0); },
  mute(g) { ICON.turret(g); cross(g); },
};
// a planet on the way: known ones by their kind, the rest are dark
export const planet = (g, k) => {
  const [a, b, c] = { valley: ['#5cc08a', '#3a9a8b', '#46b6ea'], lava: ['#6a4058', '#45304e', '#ff8a2b'] }[k] || ['#7d74b8', '#6a61a4', '#8f86c8']; both(g, E(0, 0, 18), a, K, 2.8, 1.5); g.save(); g.clip(E(0, 0, 16.6)); flat(g, wob(-7, -6, 8, 8, 0.15, 1), b); flat(g, wob(8, 8, 9, 8, 0.15, 3), b); line(g, 'M-20 4 Q-6 -3 3 3 T22 -3', c, k ? 4.6 : 3); g.restore();
};
