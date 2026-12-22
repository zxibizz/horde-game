// Who is who: the horde, the Gunner, his drones and those who stand at his sides, mages and machines in one world. FOE[k](g, a, v): a is the phase of the step, v the variant.
import { E, B, P, flat, line, wob, star, turn, man, both, sin, cos, max, PI } from './pen.js';
import { K, R, O, Y1, G, BL, V, PK, SK, FOE as F, head, ears, nice, fire } from './fantasy.js';
import { FOE as T, MEN as T2, C, GR, G2, alien, ant, helm, hole } from './machine.js';
export { K, R, O, Y1, G, BL, V, PK, SK, C, GR, G2, fire, hole, nice, alien };
const crown = (g, y, k = 1) => turn(g, 0, y, 0, () => { both(g, P('M-24 0 L-29 -26 L-12 -13 L0 -32 L12 -13 L29 -26 L24 0Z'), Y1, K, 2.8); flat(g, E(0, -8, 4), R); for (const s of [-1, 1]) flat(g, E(s * 14, -5, 2.6), C); }, k);
export const FOE = {
  goblin: (g, a, v) => (v === 2 ? turn(g, 0, 0, 0, () => { const m = man(g, a, 36, { K, w: 2.8, head: 6 }), c = [m.c[0], m.c[1] - 7]; ant(g, c, 9, 2); alien(g, c, 12.5, GR); line(g, `M${m.T} l3 -14`, C, 3.4); }) : F.goblin(g, a, v)),
  runner: (g, a) => { T.runner(g, a); }, saucer: (g, a) => T.bat(g, a), bomber: (g, a) => F.bomber(g, a),
  shield(g, a) { T.armor(g, a); const y = -20 + sin(a * 2); both(g, P(`M-19 ${y - 15} Q0 ${y - 22} 19 ${y - 15} V${y + 4} Q14 ${y + 17} 0 ${y + 22} Q-14 ${y + 17} -19 ${y + 4}Z`), BL, K, 2.8); line(g, `M-13 ${y - 11} Q0 ${y - 16} 13 ${y - 11}`, '#a9d2ff', 3); flat(g, star(0, y + 1, 8.5), '#fff'); },
  mole(g, a) { for (const s of [-1, 1]) both(g, E(s * 13, -3 - max(0, sin(a) * s) * 4, 7, 4.5), '#f0b59a', K, 2); both(g, wob(0, -19, 18, 11, 0.04, 1, 1), '#8d6a5b', K, 2.6); both(g, E(0, -13, 11, 9), '#c9a48e', K, 0.1); for (const s of [-1, 1]) line(g, `M${s * 15} -20 l${s * 8} ${6 + sin(a) * 3} m${s * -4} 3 l${s * 6} 3`, K, 3); both(g, B(-15, -33, 30, 10, 5), Y1, K, 2.2); for (const s of [-1, 1]) both(g, E(s * 7, -28, 6), '#d8f7ff', K, 2); for (const s of [-1, 1]) flat(g, E(s * 6, -27, 2.4), K); both(g, P('M-7 -18 H7 L0 1Z'), G2, K, 2.2); line(g, `M-5 ${-14 + (a % 1) * 3} L4 -16 M-3 ${-9 + (a % 1) * 3} L3 -11`, K, 1.6); },
  banner(g, a) { const m = man(g, a, 40, { K, w: 2.8, head: 13, right: [16, -36] }); line(g, 'M17 2 V-92', '#8a5a34', 3.8); const w = sin(a) * 4; both(g, P(`M17 -92 Q34 ${-100 + w} 52 ${-90 - w} L45 -76 L54 ${-62 - w} Q34 ${-70 + w} 17 -60Z`), R, K, 2.6); both(g, star(33, -78, 8), Y1, K, 1.6); ears(g, m.c, m.hr, '#7cc65b'); head(g, m, '#7cc65b'); both(g, P(`M${m.c[0] - 13} ${m.c[1] - 5} Q${m.c[0]} ${m.c[1] - 24} ${m.c[0] + 13} ${m.c[1] - 5}Z`), R, K, 2.2); },
  hive(g, a) { const y = sin(a) * 3; turn(g, 0, -36 + y, sin(a) * 0.05, () => { both(g, P('M-26 -8 Q-24 -40 0 -40 Q24 -40 26 -8Z'), '#d8f7ff', K, 2.8); alien(g, [0, -20], 12, '#b8ec9b', 1); for (const X of [-17, 17]) both(g, E(X, -14, 5.5, 7), '#b8ec9b', K, 1.8); both(g, E(0, 0, 48, 14), '#c9b5ff', K, 3); for (const X of [-34, -17, 0, 17, 34]) flat(g, E(X, 4 - Math.abs(X) * 0.08, 3.4), X * sin(a) > 0 ? Y1 : R); both(g, P('M-15 12 H15 L21 28 H-21Z'), 'rgba(126,217,87,.5)', '#4fae2c', 2); }); },
  troll: (g, a, v) => (v === 1 ? T.troll(g, a) : F.troll(g, a)),
  boss(g, a) { turn(g, 0, 0, 0, () => T.troll(g, a), 1.24); crown(g, -127, 0.86); },
};
FOE.dug = (g, a) => { for (const [x, y, r] of [[-13, -3, 9], [12, -4, 10], [0, -9, 12]]) both(g, wob(x, y, r, 8, 0.12, x + (a > PI ? 1 : 0), 0.7), '#a9825f', K, 2); both(g, P(`M-6 -14 H6 L${sin(a * 3) * 1.5} -31Z`), G2, K, 2.2); line(g, 'M-4 -18 L4 -20 M-2 -24 L3 -26', K, 1.6); };
const hat = (g, [X, Y], f, tip = 0) => both(g, P(`M${X - 25} ${Y - 8} Q${X} ${Y - 18} ${X + 25} ${Y - 8} L${X + 12} ${Y - 19} L${X + 10 + tip} ${Y - 47} L${X - 13} ${Y - 19}Z`), f, K, 2.6);
const zig2 = (g) => turn(g, 0, -70, 0, () => flat(g, P('M2 -8 L-5 1 H0 L-2 8 L5 -2 H1Z'), K), 0.85);
const copter = (g, f, under, mad) => turn(g, 0, -20, 0, () => {
  under(); line(g, 'M-9 -3 L-18 -10 M9 -3 L18 -10', K, 3.4); for (const s of [-1, 1]) { line(g, `M${s * 18} -10 V-14`, K, 2.6); both(g, E(s * 18, -15, 11, 2.6), 'rgba(216,247,255,.9)', K, 1.7); }
  both(g, E(0, 0, 13, 10.5), f, K, 2.4); both(g, E(0, -1, 7.5, 6), '#fff', K, 1.9); flat(g, E(0, 0, 3), K); if (mad) line(g, 'M-9 -9 L-1 -5 M9 -9 L1 -5', K, 2.8);
});
export const MEN = {
  // the Gunner is drawn at his full size; o.gold: he has grown, o.pod: the rocket pod on his back
  gun(g, o = {}) {
    const f = o.gold ? Y1 : '#9fb7d8'; turn(g, 0, 0, 0, () => {
      if (o.pod) turn(g, -23, -50, -0.24, () => { both(g, B(-9, -24, 18, 34, 5), G2, K, 2.4); for (const x of [-4, 4]) both(g, P(`M${x - 3.4} -22 V-30 L${x} -37 L${x + 3.4} -30 V-22Z`), R, K, 1.7); });
      both(g, B(-22, -46, 15, 27, 6), '#7f97bb', K, 2.4); line(g, 'M-21 -36 h12', C, 2.6);
      for (const s of [-1, 1]) { line(g, `M${s * 5} -18 L${s * 10} -4`, K, 9.5); line(g, `M${s * 5} -18 L${s * 10} -5`, '#dfe6f5', 4.6); both(g, B(s * 10 - 8, -7, 17, 8, 4), f, K, 2.2); }
      both(g, B(-14, -46, 30, 31, 9), '#f4f7ff', K, 2.6); both(g, B(-7, -38, 16, 11, 3), f, K, 2); flat(g, E(-2, -32.5, 2.1), R); flat(g, E(4, -32.5, 2.1), GR); line(g, 'M-13 -20 H15', K, 4);
      helm(g, [1, -62], 20, '#ffe7a8'); line(g, 'M-10 -79 l-5 -9', K, 2.4); flat(g, E(-16, -90, 3.6), R); both(g, E(-14, -42, 7.5, 7), f, K, 2.3);
      line(g, 'M-15 -39 Q-14 -25 6 -24', K, 8); line(g, 'M-15 -39 Q-14 -25 6 -24', '#f4f7ff', 3.6);
      turn(g, 20, -28, 0.16, () => { for (const x of [-7, 0, 7]) { line(g, `M${x} -12 V-55`, K, 6.6); line(g, `M${x} -14 V-53`, '#dfe4ec', 2.6); } both(g, B(-12, -45, 24, 7, 3), G2, K, 2.2); both(g, B(-12, -58, 24, 7, 3), G2, K, 2.2); both(g, B(-13, -19, 26, 33, 7), f, K, 2.6); both(g, E(0, 0, 7.5), R, K, 2.2); flat(g, E(-2, -2, 2.2), '#fff'); });
      both(g, E(17, -39, 7.5, 7), f, K, 2.3); both(g, E(9, -23, 5), '#f4f7ff', K, 2.2);
    }, 1.12);
  },
  pylon(g, big) { turn(g, 0, 0, 0, () => { T2.pylon(g); if (big) { line(g, 'M-15 -88 L-9 -83 M15 -88 L9 -83 M0 -97 V-89', Y1, 3.4); } }, 1); },
  turret(g, big, a = 0) { both(g, B(-20, -8, 40, 10, 4), big ? Y1 : '#9fb7d8', K, 2.4); turn(g, 0, -9, 0, () => turret(g, a), 1.5); },
  coil(g, big) { both(g, B(-19, -10, 38, 12, 4), '#9fb7d8', K, 2.4); line(g, 'M0 -10 V-64', K, 8); for (let i = 0; i < 5; i++) both(g, E(0, -17 - i * 9, 17 - i * 2, 5.4), big ? Y1 : '#d98b52', K, 2.1); both(g, E(0, -70, 13), '#fff08a', K, 2.6); zig2(g); },
  drone: (g) => copter(g, '#dfe6f5', () => { line(g, 'M0 8 V17', K, 5); line(g, 'M0 9 V16', '#dfe4ec', 2); }),
  dfire: (g) => copter(g, O, () => { turn(g, 0, 11, PI, () => fire(g, 11, 17, 0)); }),
  dice: (g) => copter(g, '#7cc7f2', () => both(g, P('M-5 8 H5 L0 22Z'), '#d8f3ff', K, 1.9)),
  dkami: (g) => copter(g, R, () => { both(g, E(0, 14, 7.5), '#4a4d6e', K, 2.1); line(g, 'M-4 14 h8', Y1, 2.6); }, 1),
  frost(g, big) { const m = man(g, 0, 56, { K, w: 3.4, still: 1, right: [23, -34], head: 18 }); both(g, P(big ? 'M-1 -42 Q-28 -20 -27 0 Q2 -8 24 0 L9 -42Z' : 'M-1 -42 Q-18 -20 -17 -3 Q2 -8 19 -3 L9 -42Z'), '#7cc7f2', K, 2.5); const [X, Y] = m.c; both(g, P(`M${X - 18} ${Y - 4} Q${X - 27} ${Y + 16} ${X - 17} ${Y + 26} Q${X - 9} ${Y + 14} ${X - 11} ${Y + 2}Z M${X + 18} ${Y - 4} Q${X + 27} ${Y + 16} ${X + 17} ${Y + 26} Q${X + 9} ${Y + 14} ${X + 11} ${Y + 2}Z`), '#eef8ff', K, 2.2); both(g, E(X, Y, 18), SK, K, 2.5); nice(g, m.c, 18); hat(g, m.c, '#4f9fe0', -8); both(g, B(X - 16, Y - 21, 32, 7, 4), '#fff', K, 2); line(g, 'M24 0 V-50', '#8fa9c9', 4); both(g, star(24, -58, 13, 6, 0.42), '#d8f3ff', K, 2.2); },
  oil(g, big) { const m = man(g, 0, 52, { K, w: 3.4, still: 1, right: [22, -36], left: [-18, -30], head: 17 }); both(g, P('M-9 -40 H13 L18 -5 H-15Z'), '#8b6bb5', K, 2.4); both(g, B(-7, -29, 19, 9, 3), '#6a4d94', K, 1.8); for (const x of [-3, 3, 9]) line(g, `M${x} -29 v6`, GR, 3); const [X, Y] = m.c; both(g, E(X, Y, 17), '#a6d977', K, 2.4); ears(g, [X, Y], 17 * 0.8, '#a6d977'); both(g, E(X, Y, 17), '#a6d977', K, 2.4); for (const s of [-1, 1]) { both(g, E(X + s * 7, Y - 3, 6.5), '#fff', K, 2.4); flat(g, E(X + s * 6.4, Y - 2, 2.4), K); } line(g, `M${X - 6} ${Y + 9} q6 5 12 0`, K, 2.2); both(g, P(`M${X - 15} ${Y - 12} L${X - 10} ${Y - 32} H${X + 11} L${X + 15} ${Y - 12}Z`), big ? Y1 : '#5a4a7a', K, 2.4); both(g, B(X - 21, Y - 16, 42, 6, 3), big ? Y1 : '#5a4a7a', K, 2.2); both(g, P('M18 -50 H27 V-43 Q37 -36 33 -25 Q22 -18 12 -25 Q8 -36 18 -43Z'), '#d8f7ff', K, 2.3); flat(g, P('M12 -34 Q22 -38 33 -34 Q34 -26 31 -25 Q22 -20 14 -25Z'), '#7a5ac0'); },
  void(g, big) { const m = man(g, 0, 56, { K, w: 3.4, still: 1, right: [24, -40], head: 18 }); both(g, P(big ? 'M-1 -42 Q-32 -24 -30 0 L-18 -6 L-6 1 L6 -6 L18 1 L9 -42Z' : 'M-1 -42 Q-20 -22 -18 -2 H18 L9 -42Z'), '#5a4fc4', K, 2.5); for (const [x, y] of [[-8, -14], [3, -24], [8, -9]]) flat(g, star(x, y, 3.4), Y1); helm(g, [m.c[0], m.c[1]], 18, SK); hat(g, m.c, '#5a4fc4', 10); flat(g, star(m.c[0], m.c[1] - 23, 6), Y1); hole(g, 27, -56, 13, 0.4, 1, big); },
};
export const keg = (g) => { both(g, B(-13, -30, 26, 30, 6), R, K, 2.5); line(g, 'M-13 -23 H13 M-13 -7 H13', K, 2); flat(g, P('M0 -22 q8 8 3 13 q-7 2 -7 -4 q3 0 4 -9Z'), Y1); };
export const turret = (g, a) => { line(g, 'M0 -16 L-14 2 M0 -16 L14 2 M0 -16 V4', K, 3.4); both(g, E(0, -20, 11), G2, K, 2.5); turn(g, 0, -20, a, () => { for (const x of [-4, 4]) { line(g, `M${x} -2 V-27`, K, 5.4); line(g, `M${x} -5 V-25`, '#dfe4ec', 1.8); } }); flat(g, E(0, -20, 4), R); };
// the faces of the blows and of the cards
export const flake = (g, r, c = '#4f9fe0') => { for (let i = 0; i < 6; i++) turn(g, 0, 0, i * PI / 3, () => line(g, `M0 0 V${-r} M${-r * 0.24} ${-r * 0.85} L0 ${-r * 0.6} L${r * 0.24} ${-r * 0.85}`, c, r * 0.17)); };
const zig = (g, k = 1, f = Y1) => turn(g, 0, 0, 0, () => both(g, P('M4 -20 L-11 3 H-1 L-5 20 L12 -5 H2Z'), f, K, 2.2), k);
const blot = (g) => { both(g, wob(0, 4, 17, 9, 0.13, 2, 0.75), '#7a5ac0', K, 2.2); flat(g, E(-5, -1, 4, 2.4), '#c9b5ff'); }, bullet = (g) => { both(g, P('M-5 11 V-4 Q-5 -14 0 -18 Q5 -14 5 -4 V11Z'), Y1, K, 2.2); line(g, 'M-5 6 H5', K, 2); };
const at = (g, x, y, f, k = 1, r = 0) => turn(g, x, y, r, () => f(g), k), ice = (g) => both(g, P('M0 -17 L8 -5 L5 14 H-5 L-8 -5Z'), '#bfeaff', K, 2.2), shield = (g) => { both(g, P('M-13 -14 Q0 -20 13 -14 V2 Q10 13 0 18 Q-10 13 -13 2Z'), BL, K, 2.4); flat(g, star(0, -1, 7), '#fff'); }, flame = (g) => at(g, 0, 15, (q) => fire(q, 24, 34, 0)), hol = (g) => hole(g, 0, 0, 16, 0.4, 1, 0);
const beam = (g, w = 9) => { line(g, 'M-14 15 L14 -15', '#0f9fb2', w + 4); line(g, 'M-14 15 L14 -15', '#9ff3ff', w); line(g, 'M-14 15 L14 -15', '#fff', w * 0.4); };
const missile = (g) => { turn(g, 0, 11, PI, () => fire(g, 9, 13, 0)); both(g, P('M-6 9 L-12 14 V4 L-6 -1Z M6 9 L12 14 V4 L6 -1Z'), R, K, 1.9); both(g, P('M-6 10 V-6 Q-6 -15 0 -20 Q6 -15 6 -6 V10Z'), '#fff', K, 2.3); flat(g, P('M-5 -9 Q-4 -15 0 -18.5 Q4 -15 5 -9Z'), R); both(g, E(0, -2, 3), C, K, 1.5); };
const sight = (g) => { line(g, E(0, 0, 13), R, 3.8); line(g, 'M0 -19 V-8 M0 8 V19 M-19 0 H-8 M8 0 H19', R, 3.8); flat(g, E(0, 0, 3.4), K); };
export const ICON = {
  gun(g) { for (const [x, y] of [[-10, 3], [0, -2], [10, 3]]) at(g, x, y, bullet, 0.86); }, frost: (g) => flake(g, 18), coil: (g) => zig(g), oil: blot, void: hol,
  volley(g) { for (const [x, y] of [[-10, 7], [0, 1], [10, 7], [0, -13]]) at(g, x, y + 3, bullet, 0.72); }, rocket0: missile, rocket: (g) => at(g, 0, 0, missile, 1.05, 0.5), mark: sight, pylon: (g) => beam(g), turret: (g) => at(g, 0, 16, (q) => turret(q, 0.3), 0.92),
  fan(g) { for (const a of [-0.62, -0.2, 0.2, 0.62]) at(g, sin(a) * 20, 12 - cos(a) * 20, bullet, 0.66, a); }, lance(g) { at(g, 6, 5, shield, 0.72); line(g, 'M-15 14 L9 -10', K, 9); line(g, 'M-15 14 L9 -10', Y1, 4.6); both(g, P('M17 -18 L14 -4 L3 -15Z'), Y1, K, 2); },
  cluster(g) { for (const [x, y, r] of [[-10, 2, -0.3], [1, -5, 0.1], [11, 4, 0.5]]) at(g, x, y, missile, 0.62, r); }, single(g) { flat(g, star(0, 0, 21, 10, 0.68), O); at(g, 0, 0, missile, 1, 0.4); },
  jump(g) { at(g, -6, 6, sight, 0.62); at(g, 10, 9, sight, 0.45); line(g, 'M-6 -9 Q4 -19 12 -6 M13 -14 V-5 H4', K, 2.6); }, burst(g) { flat(g, star(0, 0, 21, 9, 0.62), O); flat(g, star(0, 0, 13, 9, 0.62), Y1); at(g, 0, 0, sight, 0.62); },
  wide: (g) => beam(g, 16), ember(g) { beam(g, 6); at(g, 9, 17, (q) => fire(q, 15, 22, 0)); at(g, -9, 3, (q) => fire(q, 11, 16, 2)); }, back(g) { at(g, 0, 5, (q) => { line(q, 'M0 13 L-12 -8 M0 13 L12 -8', '#0f9fb2', 6); line(q, 'M0 13 L-12 -8 M0 13 L12 -8', '#9ff3ff', 2.6); }); line(g, 'M-9 -14 Q0 -20 9 -14 M4 -19 L10 -13 L3 -11 M-4 -19 L-10 -13 L-3 -11', K, 2.3); },
  long(g) { at(g, -5, 15, (q) => turret(q, 0), 0.78); at(g, 11, 15, (q) => fire(q, 14, 25, 0)); }, twin(g) { at(g, -9, 14, (q) => turret(q, -0.2), 0.62); at(g, 9, 14, (q) => turret(q, 0.2), 0.62); },
  drone: (g) => at(g, 0, 15, MEN.drone, 0.9), fire: (g) => flame(g), ice, kami: (g) => at(g, 0, 15, MEN.dkami, 0.9),
  pierce(g) { at(g, 4, 3, shield, 0.8); at(g, -4, -2, bullet, 0.95, 1); }, second(g) { at(g, -7, 0, bullet, 1.05); at(g, 8, 0, bullet, 1.05); },
  deep(g) { both(g, B(-15, -14, 30, 28, 6), '#bfeaff', K, 2.4); flake(g, 10); }, shards(g) { for (let i = 0; i < 5; i++) at(g, sin(i * 1.26) * 11, -cos(i * 1.26) * 11, ice, 0.5, i * 1.26); }, field(g) { both(g, E(0, 5, 19, 10), '#bfeaff', K, 2.2); at(g, 0, -3, (q) => flake(q, 11)); }, needles(g) { for (const d of [-0.45, 0, 0.45]) at(g, d * 24, 0, ice, 0.72, d); },
  fork(g) { at(g, -8, 0, zig, 0.7); at(g, 8, 0, zig, 0.7); }, daze(g) { at(g, 0, 3, zig, 0.7); for (const x of [-13, 0, 13]) flat(g, star(x, x ? -11 : -15, 5), O); }, ball(g) { both(g, E(0, 0, 14), '#fff08a', K, 2.3); at(g, 0, 0, zig, 0.55, 0); for (const a of [0.6, 2.2, 4]) line(g, `M${cos(a) * 15} ${sin(a) * 15} l${cos(a) * 5} ${sin(a) * 5}`, C, 2.6); }, surge(g) { flat(g, star(0, 0, 19, 9, 0.6), O); zig(g, 0.72); },
  flasks(g) { for (const x of [-9, 9]) at(g, x, 0, (q) => { both(q, P('M-4 -15 H4 V-6 Q12 0 9 11 Q0 16 -9 11 Q-12 0 -4 -6Z'), '#d8f7ff', K, 2.2); flat(q, P('M-9 3 Q0 0 9 3 Q10 9 8 10 Q0 14 -8 10Z'), '#7a5ac0'); }, 0.86); }, acid(g) { at(g, 3, -1, shield, 0.8); both(g, wob(-6, 8, 9, 8, 0.12, 1), GR, K, 2.2); }, keg: (g) => at(g, 0, 15, keg, 0.98), tar(g) { blot(g); line(g, 'M-9 -9 V-17 M0 -9 V-19 M9 -9 V-17', K, 2.6); },
  pair(g) { at(g, -8, -5, hol, 0.62); at(g, 9, 7, hol, 0.62); }, heavy(g) { hole(g, 0, -7, 11, 0.4, 1, 0); both(g, P('M-12 3 H12 L16 17 H-16Z'), G2, K, 2.4); }, crush(g) { flat(g, star(0, 0, 20, 10, 0.6), PK); hole(g, 0, 0, 10, 0.4, 1, 1); }, giant: (g) => hole(g, 0, 0, 19, 0.4, 1, 1),
};
