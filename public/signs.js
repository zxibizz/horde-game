// The signs of the flight, in a box of 50 by 50 around (0, 0): modules, habits of the king, scrap, danger, the planets on the way.
import { E, B, P, flat, line, wob, star, turn, both, sin, cos, PI } from './pen.js';
import { K, R, Y1, V, C, GR, FOE } from './foes.js';
import { ICON, hole, keg, fire, gat, mine } from './men.js';
const at = (g, x, y, f, k = 1, r = 0) => turn(g, x, y, r, () => f(g), k), rocket = ICON.rocket0;
const cross = (g, r = 19) => { for (const [c, w] of [['#fff', 8.6], [R, 5]]) line(g, `M${-r * 0.72} ${r * 0.72} L${r * 0.72} ${-r * 0.72}`, c, w); };
const plus = (g, c = GR) => { const d = P('M-3.4 -9 H3.4 V-3.4 H9 V3.4 H3.4 V9 H-3.4 V3.4 H-9 V-3.4 H-3.4Z'); both(g, d, c, K, 2.2); };
export const nut = (g) => { const p = new Path2D(); for (let i = 0; i < 6; i++) p.lineTo(cos(i * PI / 3) * 18, sin(i * PI / 3) * 18); p.closePath(); both(g, p, '#ffc94a', K, 3, 1.3); both(g, E(0, 0, 7.6), '#6b4a2a', K, 2.6, 0); };
export const skull = (g) => { both(g, P('M-15 -2 Q-16 -19 0 -19 Q16 -19 15 -2 Q15 6 9 8 V16 H-9 V8 Q-15 6 -15 -2Z'), '#fff', K, 3, 1.2); for (const s of [-1, 1]) flat(g, E(s * 6.4, -3, 4.2, 5), K); flat(g, P('M0 2 L-2.4 7 H2.4Z'), K); line(g, 'M-3.4 11 V16 M3.4 11 V16', K, 2); };
const drop = (g, c) => both(g, P('M0 -14 Q13 2 9 9 Q0 19 -9 9 Q-13 2 0 -14Z'), c, K, 2.4);
export const MOD = {
  auto: (g) => at(g, 0, 21, (q) => gat(q, {}), 0.62), wing: (g) => at(g, 0, 0, ICON.drone, 1.05), mine: (g) => at(g, 0, 4, (q) => mine(q, 0), 1.05),
  pull(g) { hole(g, 0, 5, 19, 0.4, 0.8, 0); at(g, 3, -9, rocket, 0.72, PI + 0.3); },
  edge(g) { both(g, P('M0 19 C-26 2 -21 -17 -9 -17 C-4 -17 0 -13 0 -10 C0 -13 4 -17 9 -17 C21 -17 26 2 0 19Z'), R, K, 3, 1.3); line(g, 'M1 -11 L-5 -2 L4 4 L-2 14', '#fff', 5.4); line(g, 'M1 -11 L-5 -2 L4 4 L-2 14', K, 2.6); },
  flood(g) { for (const s of [-1, 1]) turn(g, s * 15, -6, s * 0.35, () => both(g, B(-8, -4, 16, 8, 2), '#a9b6dc', K, 2.2)); both(g, P('M-21 6 Q-14 -3 -7 5 T7 5 T21 5 V16 Q0 22 -21 16Z'), '#46b6ea', K, 2.6); line(g, 'M-15 12 q4 -5 8 0 t8 0 t8 0', '#fff', 2.4); },
  greed(g) { at(g, -7, -5, nut, 0.72); at(g, 8, 7, nut, 0.78); at(g, 12, -13, (q) => both(q, star(0, 0, 8, 4, 0.3), '#fff', K, 1.6, 0)); },
  blood(g) { at(g, -7, 2, (q) => drop(q, R), 1.05); at(g, 9, -1, rocket, 0.78, 0.25); },
  prism(g) { line(g, 'M-23 5 L-5 0', '#fff', 5); for (const [c, y] of [['#ff7a3a', -9], ['#7cd0ff', 1], ['#b49cff', 11]]) line(g, `M4 0 L22 ${y}`, c, 5.4); both(g, P('M-1 -18 L15 13 H-17Z'), 'rgba(225,246,255,.92)', K, 2.8, 1.2); },
  close(g) { at(g, 0, 0, ICON.wall, 1.05); at(g, 9, 9, plus); },
  near(g) { for (const [r, c] of [[20, '#fff'], [13, Y1]]) { const p = new Path2D(); p.arc(0, 15, r, -PI * 0.88, -PI * 0.12); line(g, p, K, 7); line(g, p, c, 3.4); } at(g, 0, 11, ICON.gun, 0.95); line(g, 'M-17 -17 H17', R, 4); },
  echo(g) { g.globalAlpha = 0.45; at(g, -10, 6, rocket, 0.82, 0.4); g.globalAlpha = 1; at(g, 7, -3, rocket, 0.95, 0.4); },
  keg(g) { both(g, P('M-18 -7 Q-17 -23 0 -23 Q17 -23 18 -7 Q12 -11 6 -7 Q0 -11 -6 -7 Q-12 -11 -18 -7Z'), '#fff', K, 2.4, 1.2); flat(g, P('M-6 -8 Q-7 -20 0 -22 Q7 -20 6 -8 Q0 -11 -6 -8Z'), R); line(g, 'M-17 -7 L-6 2 M17 -7 L6 2', K, 1.8); at(g, 0, 21, keg, 0.7); },
  third(g) { for (const [x, y, r] of [[-15, 11, 6.5], [-1, 15, 6.5]]) both(g, star(x, y, r, 7, 0.55), '#ffb36a', K, 2, 0); both(g, star(6, -6, 17, 9, 0.6), R, K, 2.6, 1.2); flat(g, star(6, -6, 10, 9, 0.6), Y1); flat(g, E(6, -6, 4), '#fff'); },
  kill(g) { at(g, -7, 4, skull, 0.8); const p = new Path2D(); p.arc(1, 1, 20, -1.35, 0.75); line(g, p, K, 7); line(g, p, GR, 3.6); both(g, P('M-3 -25 L8 -20 L-1 -12Z'), GR, K, 1.8, 0); },
  sway(g) { for (const a of [-0.95, 0.95]) { g.globalAlpha = 0.5; turn(g, 0, 14, a, () => line(g, 'M0 -14 V-30', '#fff', 4)); g.globalAlpha = 1; } const p = new Path2D(); p.arc(0, 14, 31, -PI / 2 - 0.62, -PI / 2 + 0.62); line(g, p, K, 7); line(g, p, Y1, 3.6); for (const s of [-1, 1]) turn(g, 0, 14, s * 0.72, () => both(g, P(s < 0 ? 'M-7 -31 L3 -38 V-24Z' : 'M7 -31 L-3 -38 V-24Z'), Y1, K, 1.8, 0)); at(g, 0, 11, ICON.gun, 0.8); },
  flak(g) { both(g, star(7, 8, 16, 9, 0.6), R, K, 2.4, 1.1); flat(g, star(7, 8, 10, 9, 0.6), Y1); turn(g, -5, -7, -0.35, () => { both(g, P('M-8 -2 Q-8 -12 0 -12 Q8 -12 8 -2Z'), C, K, 2.2, 1); both(g, E(0, 0, 17, 6), '#a9b6dc', K, 2.4, 1.1); }); },
  plate(g) { for (let i = 0; i < 7; i++) turn(g, 0, 1, -1.35 + i * 0.45, () => both(g, P('M-3.4 -16 L0 -25 L3.4 -16Z'), Y1, K, 1.7, 0)); both(g, P('M-15 -10 Q0 -17 15 -10 V4 Q13 16 0 21 Q-13 16 -15 4Z'), '#8fa6e6', K, 2.8, 1.3); line(g, 'M-4 -8 L3 0 L-3 5 L4 13', K, 2.6); },
  mirror(g) { turn(g, 6, 3, 0.35, () => { both(g, E(0, 0, 11, 19), '#ffcf3a', K, 2.6, 1); both(g, E(0, 0, 7, 15), '#c9f3ff', K, 1.8, 0); line(g, 'M-2 -7 L3 -11 M-3 2 L4 -4', '#fff', 2.4); }); line(g, 'M-22 -17 L-4 -3 L-22 11', K, 7); line(g, 'M-22 -17 L-4 -3 L-22 11', R, 3.4); both(g, P('M-25 15 L-22 3 L-14 12Z'), R, K, 1.8, 0); },
};
// the nests of the ship, one for each type of module
export const NEST = {
  way(g) { at(g, -9, 6, ICON.fire, 0.66); at(g, 10, 7, ICON.ice, 0.62); at(g, 1, -9, ICON.volt, 0.66); },
  arm(g) { for (const [r, c] of [[19, K], [16, '#fff'], [11, R], [5, '#fff']]) flat(g, E(0, 0, r), c); line(g, 'M0 -23 V-14 M0 14 V23 M-23 0 H-14 M14 0 H23', K, 4.6); },
  gun: (g) => at(g, 0, 0, ICON.gun, 1.1),
  side(g) { both(g, P('M-7 18 V-6 Q-7 -19 0 -21 Q7 -19 7 -6 V18Z'), '#a9b6dc', K, 2.4, 1.1); for (const s of [-1, 1]) { line(g, `M${s * 7} 9 H${s * 13}`, K, 3); both(g, B(s * 17 - 5.5, 0, 11, 17, 4), Y1, K, 2.4, 1); } },
  hull: (g) => at(g, 0, 0, ICON.wall, 1.05),
  hold(g) { both(g, B(-18, -13, 36, 30, 4), '#d99a5a', K, 2.8, 1.2); line(g, 'M-18 -4 H18 M-7 -13 V-4 M7 -13 V-4', K, 2.4); both(g, B(-5, -8, 10, 10, 2.5), Y1, K, 2, 0); },
};
export const HABIT = {
  ash(g) { at(g, 0, 17, (q) => fire(q, 26, 36, 0)); cross(g); },
  maw(g) { at(g, 0, -13, rocket, 0.62, PI); both(g, P('M-20 -3 Q0 7 20 -3 Q19 20 0 20 Q-19 20 -20 -3Z'), '#5a2f6e', K, 2.8); for (const x of [-12, -4, 4, 12]) both(g, P(`M${x - 4} ${2 - Math.abs(x) * 0.17} L${x} ${10 - Math.abs(x) * 0.1} L${x + 4} ${2 - Math.abs(x) * 0.17}Z`), '#fff', K, 1.4, 0); },
  mute(g) { ICON.turret(g); cross(g); },
};
// a planet on the way: known ones by their kind, the rest are dark
export const planet = (g, k) => {
  const [a, b, c] = { valley: ['#5cc08a', '#3a9a8b', '#46b6ea'], lava: ['#6a4058', '#45304e', '#ff8a2b'], ice: ['#b9dcf5', '#8fb6dd', '#fff'], swamp: ['#6b7d4c', '#46583f', '#8f6fd6'], space: ['#9a8fb8', '#74698f', '#59d8f0'] }[k] || ['#7d74b8', '#6a61a4', '#8f86c8']; both(g, E(0, 0, 18), a, K, 2.8, 1.5); g.save(); g.clip(E(0, 0, 16.6)); flat(g, wob(-7, -6, 8, 8, 0.15, 1), b); flat(g, wob(8, 8, 9, 8, 0.15, 3), b); line(g, 'M-20 4 Q-6 -3 3 3 T22 -3', c, k ? 4.6 : 3); g.restore();
};
// the kinds of battle: a ship between stones, a beacon beset from all sides, a nest in the sights
export const KINDART = {
  rush(g) { for (const [x, y, q] of [[-15, -9, 7.5], [16, 5, 6], [13, -16, 4]]) both(g, wob(x, y, q, 7, 0.14, x), '#9a8fb8', K, 2.2, 1.2); line(g, 'M-6 20 V24 M6 20 V24 M-16 8 V16 M22 16 V22', '#fff', 2.6); at(g, 1, 3, rocket, 1.02, 0); },
  ring(g) { for (let i = 0; i < 6; i++) turn(g, 0, 2, i * PI / 3 + PI / 6, () => both(g, P('M0 -13 L-5.4 -22 H5.4Z'), R, K, 1.8, 0)); turn(g, 0, 6, 0, () => beacon(g, 0.36)); },
  nest(g) { both(g, P('M-17 13 Q-21 -7 0 -13 Q21 -7 17 13 Q0 19 -17 13Z'), '#c2477f', K, 2.6, 1.2); both(g, E(0, 2, 7, 6), '#3a1440', K, 2, 0); for (const [x, y] of [[-11, 7], [11, 7], [-7, -6], [8, -6]]) both(g, E(x, y, 2.8), Y1, K, 1.4, 0); const p = new Path2D(); p.arc(0, 1, 20, 0, PI * 2); line(g, p, '#fff', 3.4); line(g, 'M0 -24 V-15 M0 17 V26 M-25 1 H-16 M16 1 H25', '#fff', 4); },
  raid(g) { turn(g, -1, 21, 0, () => FOE.hauler(g, 0.6, 0, 0), 0.52); line(g, 'M-24 24 H24', '#fff', 3.4); turn(g, 15, -15, 0.2, () => nut(g), 0.5); },
  duel(g) { turn(g, 0, 11, 0, () => FOE.ace(g, 0), 0.36); for (const s of [-1, 1]) line(g, `M${s * 12} -21 H${s * 23} V-10 M${s * 12} 23 H${s * 23} V12`, '#fff', 3.8); },
};
// the beacon itself, its foot at (0, 14) of k: a mast with a lamp and a dish
export function beacon(g, k = 1) { turn(g, 0, 14 * k, 0, () => {
  for (const s of [-1, 1]) { line(g, `M${s * 21} 0 L${s * 5} -52`, K, 7.4); line(g, `M${s * 21} 0 L${s * 5} -52`, '#c3cde6', 3.2); } line(g, 'M-15 -18 H15 M-10 -35 H10 M-15 -18 L10 -35 M15 -18 L-10 -35', K, 3.2);
  both(g, B(-11, -62, 22, 11, 3), R, K, 2.6, 1.2); both(g, P('M-9 -62 Q-10 -84 0 -84 Q10 -84 9 -62Z'), '#8ff0ff', K, 2.6, 1.3); flat(g, E(0, -72, 4, 7), '#fff'); both(g, B(-5, -90, 10, 6, 2), R, K, 2.2, 0);
}, k); }
