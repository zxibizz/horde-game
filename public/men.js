// Ours: the Gunner, his drones, those at his sides, and the pictures of the cards. All of them are drawn at full size, feet at (0, 0).
import { E, B, P, flat, line, limb, tongue, wob, star, turn, both, sin, cos, max, PI } from './pen.js';
import { K, R, O, Y1, G, BL, V, C, GR, ears } from './foes.js';
export const G2 = '#a9b6dc', SK = '#ffdcb8', PK = '#4b3fae', ICE = '#c4ecff', WH = '#f4f7ff';
export const fire = (g, w, h, ph) => { flat(g, tongue(g, w * 1.12, h * 1.06, ph), '#d9481f'); flat(g, tongue(g, w, h * 0.96, ph), O); flat(g, tongue(g, w * 0.6, h * 0.62, ph + 0.6), Y1); flat(g, tongue(g, w * 0.3, h * 0.32, ph + 1), '#fff6c8'); };
export const hole = (g, X, Y, r, t, ky, hot) => {
  flat(g, E(X, Y, r * 1.12, r * 1.12 * ky), hot ? 'rgba(255,120,60,.4)' : 'rgba(150,110,255,.4)'); flat(g, E(X, Y, r, r * ky), hot ? '#8a2b4a' : '#4a3aa8');
  for (let j = 0; j < 5; j++) { const p = new Path2D(); for (let i = 0; i <= 22; i++) { const f = i / 22, a = j * PI * 0.4 - t * 5 + f * 3.4, q = r * (1.06 - f * 0.8); p.lineTo(X + cos(a) * q, Y + sin(a) * q * ky); } line(g, p, j % 2 ? (hot ? O : '#b49cff') : (hot ? Y1 : '#e6dcff'), max(1.4, r * 0.07)); }
  flat(g, E(X, Y, r * 0.42, r * 0.42 * ky), '#120f38');
};
const nice = (g, X, Y, r) => { for (const s of [-1, 1]) { flat(g, E(X + s * r * 0.36, Y, r * 0.13, r * 0.2), K); flat(g, E(X + s * r * 0.36 - r * 0.04, Y - r * 0.08, r * 0.05), '#fff'); flat(g, E(X + s * r * 0.62, Y + r * 0.34, r * 0.17, r * 0.1), 'rgba(255,110,90,.5)'); } line(g, `M${X - r * 0.17} ${Y + r * 0.42} q${r * 0.17} ${r * 0.14} ${r * 0.34} 0`, K, r * 0.1); };
const helm = (g, X, Y, r, f) => { both(g, E(X, Y, r), '#fff', K, 2.8, 1.3); both(g, E(X + r * 0.06, Y + r * 0.06, r * 0.76, r * 0.64), f, K, 2, 0); nice(g, X + r * 0.08, Y + r * 0.06, r * 0.74); line(g, `M${X - r * 0.46} ${Y - r * 0.12} q${r * 0.08} ${-r * 0.3} ${r * 0.44} ${-r * 0.34}`, 'rgba(255,255,255,.9)', r * 0.12); };
const shoes = (g, w, c) => { for (const s of [-1, 1]) both(g, E(s * w + 1.5, -4, 8.5, 5), c, K, 2.3); };
const robe = (g, y, a, b, c) => both(g, P(`M${-a} ${y} Q0 ${y - 5} ${a} ${y} Q${b * 0.8} ${y * 0.5} ${b} -4 Q0 5 ${-b} -4 Q${-b * 0.8} ${y * 0.5} ${-a} ${y}Z`), c, K, 2.8, 1.2);
const sleeve = (g, d, c, [x, y], skin) => { limb(g, d, c, 8); both(g, E(x, y, 5), skin, K, 2.1); };
const hat = (g, X, Y, f, tip = 0, band = Y1) => { both(g, P(`M${X - 13} ${Y - 14} Q${X - 6} ${Y - 38} ${X + tip} ${Y - 54} Q${X + 9} ${Y - 36} ${X + 14} ${Y - 14}Z`), f, K, 2.7, 1.3); both(g, P(`M${X - 27} ${Y - 7} Q${X} ${Y - 23} ${X + 27} ${Y - 7} Q${X} ${Y - 9} ${X - 27} ${Y - 7}Z`), f, K, 2.6); line(g, `M${X - 12} ${Y - 17} Q${X} ${Y - 21} ${X + 13} ${Y - 17}`, band, 3.6); };
const rocketShape = (g, tip = R) => { both(g, P('M-6 9 L-12 15 V4 L-6 -2Z M6 9 L12 15 V4 L6 -2Z'), tip, K, 2); both(g, P('M-6.5 10 V-6 Q-6 -16 0 -22 Q6 -16 6.5 -6 V10Z'), '#fff', K, 2.4); both(g, P('M-6 -9 Q-5 -16 0 -22 Q5 -16 6 -9Z'), tip, K, 2, 0); both(g, E(0, -2, 3), C, K, 1.6, 0); };
const bolt = (g, k = 1, f = Y1) => turn(g, 0, 0, 0, () => both(g, P('M4 -20 L-11 3 H-1 L-5 20 L12 -5 H2Z'), f, K, 2.4), k);
const copter = (g, f, under, mad) => turn(g, 0, -20, 0, () => {
  under(); for (const s of [-1, 1]) { line(g, `M${s * 9} -3 L${s * 18} -10 V-14`, K, 4); flat(g, E(s * 18, -15, 12, 3), 'rgba(230,248,255,.85)'); line(g, `M${s * 18 - 10} -15 h20`, K, 1.8); }
  both(g, E(0, 0, 14, 11.5), f, K, 2.6, 1.2); both(g, E(0, 0, 8, 6.8), '#fff', K, 2, 0); flat(g, E(0, 1, 3.8), '#1b8fd0'); flat(g, E(0, 1, 2), K); flat(g, E(-1.5, -1, 1.2), '#fff'); if (mad) line(g, 'M-10 -9 L-1 -5 M10 -9 L1 -5', K, 3);
});
// the barrels turn on their own: what the cards of the gun have made of it is seen here. o: twin, spin, pierce, boom, bounce, gold, hot
export function gat(g, o = {}) {
  const f = o.gold ? Y1 : '#7d98c9', bar = o.hot ? '#ff7a3a' : o.pierce ? '#8ff0ff' : '#d6deee', L = o.spin || o.gold ? 60 : 52, xs = o.twin ? [-12, -5, 5, 12] : o.spin ? [-9, -3, 3, 9] : [-7, 0, 7];
  if (o.hot) for (const x of xs) line(g, `M${x} -20 V${-L}`, 'rgba(255,120,40,.4)', 13);
  for (const x of xs) { line(g, `M${x} -12 V${-L}`, K, 7.4); line(g, `M${x} -14 V${-L + 1}`, bar, 3.4); }
  const w = Math.abs(xs[0]) + 6; both(g, B(-w, -L + 6, w * 2, 8, 3), o.boom ? O : '#5d6f9c', K, 2.4); both(g, B(-w, -38, w * 2, 7, 3), '#5d6f9c', K, 2.3); if (o.boom) for (const x of xs) flat(g, E(x, -L - 1, 3), O);
  both(g, B(-14, -21, 28, 36, 8), f, K, 2.8, 1.3); both(g, E(0, -1, 8), o.pierce ? C : R, K, 2.3); flat(g, E(-2.4, -3.4, 2.4), 'rgba(255,255,255,.8)'); if (o.bounce) both(g, star(0, -1, 6, 5), '#fff', K, 1.4, 0); both(g, B(12, -8, 11, 17, 3), G, K, 2.2); line(g, 'M15 -4 h5 M15 1 h5 M15 6 h5', Y1, 2);
}
export const MEN = {
  // o.gold, o.quick: a second tank; o.pod: a rocket is ready on his back; o.nuke, o.split: which one
  gun(g, o = {}) {
    const f = o.gold ? Y1 : '#7d98c9'; turn(g, 0, 0, 0, () => {
      if (o.pod) turn(g, -25, -54, -0.24, () => { for (const x of o.split ? [-7, 7] : [0]) turn(g, x, -28, 0, () => rocketShape(g, o.nuke ? O : R), o.nuke ? 1.45 : o.split ? 0.86 : 1.1); both(g, B(-12, -20, 24, 34, 6), '#5d6f9c', K, 2.6); line(g, 'M-7 -8 h14', Y1, 3.4); });
      if (o.quick) both(g, B(12, -58, 13, 26, 6), O, K, 2.5); both(g, B(-25, -50, 18, 31, 7), f, K, 2.6, 1.2); line(g, 'M-21 -40 h9', C, 3);
      for (const s of [-1, 1]) { limb(g, `M${s * 6} -20 L${s * 10} -8`, WH, 7); both(g, P(`M${s * 10 - 10} 1 V-7 Q${s * 10} -14 ${s * 10 + 11} -6 V1Z`), f, K, 2.4); }
      both(g, P('M-15 -46 Q1 -53 17 -46 Q21 -30 16 -17 Q1 -12 -14 -17 Q-19 -30 -15 -46Z'), WH, K, 2.8, 1.4); both(g, B(-8, -39, 18, 12, 4), f, K, 2.1); flat(g, E(-3, -33, 2.4), R); flat(g, E(4, -33, 2.4), GR); line(g, 'M-14 -21 Q1 -16 16 -21', K, 4.6);
      line(g, 'M-10 -82 l-5 -10', K, 2.8); both(g, E(-16, -95, 4.4), R, K, 1.9, 0); helm(g, 1, -65, 22, SK); if (o.gold) both(g, P('M-10 -86 L-12 -98 L-4 -92 L1 -101 L6 -92 L14 -98 L12 -86 Q1 -90 -10 -86Z'), Y1, K, 2.2);
      both(g, E(-14, -43, 8.5, 8), f, K, 2.4); limb(g, 'M-15 -39 Q-14 -26 3 -25', WH, 7); both(g, E(17, -41, 8.5, 8), f, K, 2.4);
    }, 1.12);
  },
  pylon(g, big) { for (const s of [-1, 1]) limb(g, `M${s * 5} -34 L${s * 17} -3`, '#7d98c9', 5); both(g, B(-20, -7, 40, 9, 4), big ? Y1 : '#5d6f9c', K, 2.5); both(g, B(-9, -40, 18, 24, 5), '#7d98c9', K, 2.5); flat(g, E(0, -28, 3.4), C); if (big) for (const s of [-1, 1]) both(g, P(`M${s * 18} -66 L${s * 26} -56 L${s * 20} -44 L${s * 13} -56Z`), Y1, K, 2.2); both(g, P('M0 -90 L17 -62 L0 -34 L-17 -62Z'), '#3fd0e6', K, 3, 1.4); flat(g, P('M0 -84 L-12 -62 L0 -60Z'), '#c9fbff'); flat(g, P('M0 -40 L12 -61 L0 -60Z'), '#1b93b8'); },
  turret(g, big, a = 0) { both(g, B(-22, -8, 44, 10, 4), big ? Y1 : '#5d6f9c', K, 2.5); turn(g, 0, -9, 0, () => turret(g, a, big), 1.5); },
  coil(g, big) { both(g, B(-21, -10, 42, 12, 4), '#5d6f9c', K, 2.5); line(g, 'M0 -10 V-64', K, 10); for (let i = 0; i < 5; i++) both(g, E(0, -17 - i * 9.4, 19 - i * 2.2, 6.4), big ? Y1 : '#e08a4a', K, 2.3); both(g, E(0, -74, 15), '#8f7bf0', K, 2.8, 1.5); turn(g, 0, -74, 0, () => bolt(g, 0.55)); },
  drone: (g) => copter(g, '#c3d0ea', () => { limb(g, 'M0 8 V17', '#d6deee', 3.4); }), dfire: (g) => copter(g, O, () => { turn(g, 0, 10, PI, () => fire(g, 12, 19, 0)); }),
  dice: (g) => copter(g, '#6cc2f5', () => both(g, P('M-6 8 H6 L0 24Z'), ICE, K, 2)), dkami: (g) => copter(g, R, () => { both(g, E(0, 15, 8.5), '#474b66', K, 2.3); line(g, 'M-4 15 h8', Y1, 3); }, 1),
  frost(g, big) {
    const f = '#58aef0'; shoes(g, 8, '#3a5fa8'); if (big) both(g, P('M-8 -42 Q-32 -20 -30 1 Q0 -8 30 1 Q32 -20 8 -42Z'), '#2f6fc4', K, 2.6); line(g, 'M25 2 V-54', K, 7.4); line(g, 'M25 1 V-53', '#cfe0f5', 3.4); both(g, star(25, -62, 15, 6, 0.44), ICE, K, 2.4);
    robe(g, -42, 11, 19, f); line(g, 'M-16 -8 Q0 -1 16 -8', '#fff', 5); sleeve(g, 'M-10 -36 L-18 -24', f, [-19, -21], SK); sleeve(g, 'M10 -36 L23 -32', f, [25, -32], SK);
    both(g, P('M-19 -58 Q-28 -36 -18 -26 Q-6 -34 -8 -52Z M19 -58 Q28 -36 18 -26 Q6 -34 8 -52Z'), '#eef8ff', K, 2.4); both(g, E(0, -58, 18), SK, K, 2.7, 1.2); nice(g, 0, -55, 18); hat(g, 0, -58, f, -9, '#fff');
  },
  oil(g, big) {
    const f = '#7a5aa8', s = '#9fd45f'; shoes(g, 8, '#3f3358'); robe(g, -40, 11, 17, f); both(g, P('M-9 -30 H9 L11 -7 Q0 -3 -11 -7Z'), '#c98d55', K, 2.2); for (const x of [-5, 1, 7]) both(g, B(x - 2, -26, 5, 9, 2), GR, K, 1.7, 0); sleeve(g, 'M-10 -35 L-18 -24', f, [-19, -21], s);
    ears(g, 0, -55, 16, s); both(g, E(0, -55, 17), s, K, 2.7, 1.2); for (const q of [-1, 1]) { both(g, E(q * 7.4, -57, 7), '#d8f7ff', K, 2.6, 0); flat(g, E(q * 7, -56, 3), K); } line(g, 'M-6 -45 q6 5 12 0', K, 2.4); const h = big ? Y1 : '#4b3a70'; both(g, P('M-14 -67 L-11 -88 Q0 -92 12 -88 L14 -67Z'), h, K, 2.6, 1.2); both(g, B(-22, -71, 44, 7, 3.5), h, K, 2.4);
    sleeve(g, 'M10 -35 L19 -38', f, [21, -38], s); both(g, P('M17 -58 H27 V-51 Q39 -43 34 -30 Q22 -22 10 -30 Q6 -43 17 -51Z'), '#d8f7ff', K, 2.5, 0); flat(g, P('M11 -41 Q22 -45 34 -41 Q35 -33 32 -31 Q22 -25 12 -31 Q9 -35 11 -41Z'), '#5a3f9c'); flat(g, E(18, -37, 2.6), '#a98be6');
  },
  void(g, big) {
    const f = '#5146b8'; shoes(g, 8, '#2f2870'); if (big) both(g, P('M-8 -42 Q-34 -22 -32 0 L-20 -6 L-8 1 L8 -6 L20 1 L30 -3 Q30 -22 8 -42Z'), '#7a3fb8', K, 2.6); robe(g, -42, 11, 19, f); for (const [x, y] of [[-8, -12], [3, -22], [9, -10]]) flat(g, star(x, y, 4), Y1);
    sleeve(g, 'M-10 -36 L-18 -24', f, [-19, -21], '#fff'); sleeve(g, 'M10 -36 L23 -40', f, [24, -41], '#fff'); helm(g, 0, -58, 18, SK); hat(g, 0, -58, f, 10); flat(g, star(3, -83, 6), Y1); hole(g, 29, -58, 14, 0.4, 1, big);
  },
};
export const keg = (g) => { both(g, B(-13, -30, 26, 30, 6), R, K, 2.5); line(g, 'M-13 -23 H13 M-13 -7 H13', K, 2); flat(g, P('M0 -22 q8 8 3 13 q-7 2 -7 -4 q3 0 4 -9Z'), Y1); };
export function turret(g, a, big) { for (const d of ['M0 -16 L-13 1', 'M0 -16 L13 1']) limb(g, d, '#7d98c9', 2.6); turn(g, 0, -20, a, () => { for (const x of [-4.4, 4.4]) { line(g, `M${x} -2 V-28`, K, 6); line(g, `M${x} -5 V-27`, '#d6deee', 2.6); } both(g, B(-8, -19, 16, 4.5, 2), '#5d6f9c', K, 1.8, 0); }); both(g, E(0, -20, 11.5), big ? Y1 : '#7d98c9', K, 2.5); both(g, E(0, -20, 4.6), R, K, 1.7, 0); }
// the faces of the blows and of the cards
export const flake = (g, r, c = '#4f9fe0') => { for (let i = 0; i < 6; i++) turn(g, 0, 0, i * PI / 3, () => line(g, `M0 0 V${-r} M${-r * 0.24} ${-r * 0.85} L0 ${-r * 0.6} L${r * 0.24} ${-r * 0.85}`, c, r * 0.17)); };
const zig = bolt;
const blot = (g) => { both(g, wob(0, 4, 17, 9, 0.13, 2, 0.75), '#7a5ac0', K, 2.2); flat(g, E(-5, -1, 4, 2.4), '#c9b5ff'); }, bullet = (g) => { both(g, P('M-5 11 V-4 Q-5 -14 0 -18 Q5 -14 5 -4 V11Z'), Y1, K, 2.2); line(g, 'M-5 6 H5', K, 2); };
const at = (g, x, y, f, k = 1, r = 0) => turn(g, x, y, r, () => f(g), k), ice = (g) => both(g, P('M0 -17 L8 -5 L5 14 H-5 L-8 -5Z'), '#bfeaff', K, 2.2), shield = (g) => { both(g, P('M-13 -14 Q0 -20 13 -14 V2 Q10 13 0 18 Q-10 13 -13 2Z'), BL, K, 2.4); flat(g, star(0, -1, 7), '#fff'); }, flame = (g) => at(g, 0, 15, (q) => fire(q, 24, 34, 0)), hol = (g) => hole(g, 0, 0, 17, 0.4, 1, 0);
const beam = (g, w = 9) => { line(g, 'M-14 15 L14 -15', '#0f9fb2', w + 4); line(g, 'M-14 15 L14 -15', '#9ff3ff', w); line(g, 'M-14 15 L14 -15', '#fff', w * 0.4); };
const missile = (g) => { turn(g, 0, 11, PI, () => fire(g, 10, 14, 0)); rocketShape(g); };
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
// the picture of a card, in a box of 100 by 90 around (0, 0): what will be seen in the battle once it is taken
const flash = (g, x, y, r) => { flat(g, star(x, y, r, 9, 0.6), O); flat(g, star(x, y, r * 0.66, 9, 0.6), Y1); flat(g, E(x, y, r * 0.24), '#fff'); };
const shotAt = (g, x, y, r = 0, k = 1, c = '#fff6c8') => at(g, x, y, (q) => { line(q, 'M0 11 V-9', O, 7); line(q, 'M0 7 V-8', c, 3.4); }, k, r);
const gunArt = (o, more = () => {}) => (g) => { more(g); at(g, 0, 32, (q) => gat(q, o), 1.02); };
export const ART = {
  'gun.twin': gunArt({ twin: 1 }, (g) => { for (const x of [-33, 33]) { shotAt(g, x, -20, x * 0.008); shotAt(g, x, 8, x * 0.008); } }),
  'gun.spin': gunArt({ spin: 1 }, (g) => { for (const [x, y] of [[-34, -26], [-28, -2], [34, -26], [28, -2], [-38, 22], [38, 22]]) shotAt(g, x, y, 0, 0.8); }),
  'gun.pierce': gunArt({ pierce: 1 }, (g) => { for (const x of [-33, 33]) { at(g, x, -4, shield, 0.85); line(g, `M${x} 28 V-36`, '#0f9fb2', 7); line(g, `M${x} 28 V-36`, '#c9fbff', 3); } }),
  'gun.boom': gunArt({ boom: 1 }, (g) => { flash(g, -33, -16, 17); flash(g, 34, -4, 14); flash(g, 30, -32, 10); }),
  'gun.bounce'(g) { line(g, 'M-44 38 L-20 -20 L10 16 L38 -30', K, 9); line(g, 'M-44 38 L-20 -20 L10 16 L38 -30', Y1, 5); for (const [x, y] of [[-20, -20], [10, 16]]) flash(g, x, y, 17); shotAt(g, 38, -30, 0.55, 1.2); },
  'gun.gold': gunArt({ gold: 1, spin: 1 }, (g) => { for (let i = 0; i < 10; i++) turn(g, 0, 4, i * PI / 5, () => flat(g, P('M-6 -20 L0 -58 L6 -20Z'), 'rgba(255,215,80,.75)')); }),
  'rocket.split'(g) { at(g, 0, -12, missile, 1.3); for (const a of [-1, -0.5, 0.5, 1]) at(g, a * 36, 22 - (1 - Math.abs(a)) * -14, missile, 0.66, PI + a * -0.7); },
  'rocket.napalm'(g) { both(g, E(0, 30, 44, 11), '#d9481f', K, 2.6, 0); for (const [x, h] of [[-32, 36], [32, 34], [-14, 52], [16, 50], [0, 40]]) at(g, x, 32, (q) => fire(q, 24, h, x), 1); at(g, 4, -14, missile, 1.15, PI - 0.3); },
  'rocket.nuke'(g) { flash(g, 0, 2, 45); at(g, 0, 0, (q) => { turn(q, 0, 11, PI, () => fire(q, 10, 14, 0)); rocketShape(q, O); }, 1.75, 0.45); }, 'rocket.double'(g) { at(g, -20, 4, missile, 1.35, 0.25); at(g, 20, -4, missile, 1.35, 0.25); },
  'rocket.gold'(g) { for (const [x, y, k] of [[-34, -8, 0.8], [-12, 10, 1.05], [12, -14, 1], [35, 6, 0.85]]) at(g, x, y, (q) => { turn(q, 0, 11, PI, () => fire(q, 10, 16, 0)); rocketShape(q, Y1); }, k, PI + 0.35); flash(g, -34, 34, 13); flash(g, 4, 38, 15); flash(g, 36, 36, 11); },
  'volley.wide'(g) { for (const a of [-0.6, 0, 0.6]) for (let i = 0; i < 4; i++) shotAt(g, sin(a) * (18 + i * 19), 40 - cos(a) * (18 + i * 19), a, 0.95); }, 'volley.trace'(g) { for (const [x, y] of [[-26, 10], [0, -8], [26, 10]]) { turn(g, x, y + 4, PI, () => fire(g, 18, 34, x)); shotAt(g, x, y - 6, 0, 1.25); } },
  'volley.long': gunArt({ hot: 1 }, (g) => { for (const x of [-36, -26, 26, 36]) for (let i = 0; i < 3; i++) shotAt(g, x, -24 + i * 25 + (Math.abs(x) > 30 ? 8 : 0), 0, 0.72); }),
  'hero.quick'(g) { both(g, E(0, 4, 31), '#fff', K, 3.6, 1.4); both(g, B(-6, -40, 12, 10, 3), G2, K, 2.4); const p = P('M0 4 L0 -24 A28 28 0 1 1 -24 18Z'); flat(g, p, 'rgba(255,170,50,.8)'); line(g, 'M0 4 V-18 M0 4 L-14 12', K, 4.4); flat(g, E(0, 4, 4), K); at(g, 28, 24, (q) => bolt(q, 0.95)); },
  'drone.two'(g) { at(g, -22, 24, MEN.drone, 1.2); at(g, 22, 10, MEN.drone, 1.2); }, 'drone.four'(g) { for (const [x, y] of [[-26, 0], [24, -8], [-20, 40], [28, 34]]) at(g, x, y, MEN.drone, 0.98); },
  'drone.fire': (g) => at(g, 0, 32, MEN.dfire, 1.6), 'drone.ice': (g) => at(g, 0, 32, MEN.dice, 1.6), 'drone.kami': (g) => at(g, 0, 32, MEN.dkami, 1.6),
};
export function art(g, id) {
  const [of, p] = id.split('.'); if (ART[id]) return ART[id](g);
  if (of === 'side') return at(g, p === 'frost' || p === 'void' ? -6 : 0, 41, (q) => MEN[p](q, 0, 0.35), p === 'turret' ? 0.94 : 0.76);
  if (p === 'gold') { for (let i = 0; i < 10; i++) turn(g, 0, 2, i * PI / 5, () => flat(g, P('M-6 -18 L0 -58 L6 -18Z'), 'rgba(255,215,80,.75)')); return at(g, of === 'frost' || of === 'void' ? -6 : 0, 41, (q) => MEN[of](q, 1, 0.35), of === 'turret' ? 0.94 : 0.76); }
  return at(g, 0, 0, ICON[p] || (() => {}), 1.85);
}
