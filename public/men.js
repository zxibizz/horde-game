// Ours: the Gunner, his drones, those at his sides, and the pictures of the cards. All of them are drawn at full size, feet at (0, 0).
import { E, B, P, flat, line, limb, tongue, wob, star, turn, both, sin, cos, max, PI } from './pen.js';
import { K, R, O, Y1, G, BL, V, C, GR } from './foes.js';
export const G2 = '#a9b6dc', SK = '#ffdcb8', PK = '#4b3fae', ICE = '#c4ecff', WH = '#f4f7ff';
export const fire = (g, w, h, ph) => { flat(g, tongue(g, w * 1.12, h * 1.06, ph), '#d9481f'); flat(g, tongue(g, w, h * 0.96, ph), O); flat(g, tongue(g, w * 0.6, h * 0.62, ph + 0.6), Y1); flat(g, tongue(g, w * 0.3, h * 0.32, ph + 1), '#fff6c8'); };
export const hole = (g, X, Y, r, t, ky, hot) => {
  flat(g, E(X, Y, r * 1.12, r * 1.12 * ky), hot ? 'rgba(255,120,60,.4)' : 'rgba(150,110,255,.4)'); flat(g, E(X, Y, r, r * ky), hot ? '#8a2b4a' : '#4a3aa8');
  for (let j = 0; j < 5; j++) { const p = new Path2D(); for (let i = 0; i <= 22; i++) { const f = i / 22, a = j * PI * 0.4 - t * 5 + f * 3.4, q = r * (1.06 - f * 0.8); p.lineTo(X + cos(a) * q, Y + sin(a) * q * ky); } line(g, p, j % 2 ? (hot ? O : '#b49cff') : (hot ? Y1 : '#e6dcff'), max(1.4, r * 0.07)); }
  flat(g, E(X, Y, r * 0.42, r * 0.42 * ky), '#120f38');
};
const nice = (g, X, Y, r) => { for (const s of [-1, 1]) { flat(g, E(X + s * r * 0.36, Y, r * 0.13, r * 0.2), K); flat(g, E(X + s * r * 0.36 - r * 0.04, Y - r * 0.08, r * 0.05), '#fff'); flat(g, E(X + s * r * 0.62, Y + r * 0.34, r * 0.17, r * 0.1), 'rgba(255,110,90,.5)'); } line(g, `M${X - r * 0.17} ${Y + r * 0.42} q${r * 0.17} ${r * 0.14} ${r * 0.34} 0`, K, r * 0.1); };
const helm = (g, X, Y, r, f) => { both(g, E(X, Y, r), '#fff', K, 2.8, 1.3); both(g, E(X + r * 0.06, Y + r * 0.06, r * 0.76, r * 0.64), f, K, 2, 0); nice(g, X + r * 0.08, Y + r * 0.06, r * 0.74); line(g, `M${X - r * 0.46} ${Y - r * 0.12} q${r * 0.08} ${-r * 0.3} ${r * 0.44} ${-r * 0.34}`, 'rgba(255,255,255,.9)', r * 0.12); };
const rocketShape = (g, tip = R) => { both(g, P('M-6 9 L-12 15 V4 L-6 -2Z M6 9 L12 15 V4 L6 -2Z'), tip, K, 2); both(g, P('M-6.5 10 V-6 Q-6 -16 0 -22 Q6 -16 6.5 -6 V10Z'), '#fff', K, 2.4); both(g, P('M-6 -9 Q-5 -16 0 -22 Q5 -16 6 -9Z'), tip, K, 2, 0); both(g, E(0, -2, 3), C, K, 1.6, 0); };
const bolt = (g, k = 1, f = Y1) => turn(g, 0, 0, 0, () => both(g, P('M4 -20 L-11 3 H-1 L-5 20 L12 -5 H2Z'), f, K, 2.4), k);
const copter = (g, f, under, mad) => turn(g, 0, -20, 0, () => {
  under(); for (const s of [-1, 1]) { line(g, `M${s * 9} -3 L${s * 18} -10 V-14`, K, 4); flat(g, E(s * 18, -15, 12, 3), 'rgba(230,248,255,.85)'); line(g, `M${s * 18 - 10} -15 h20`, K, 1.8); }
  both(g, E(0, 0, 14, 11.5), f, K, 2.6, 1.2); both(g, E(0, 0, 8, 6.8), '#fff', K, 2, 0); flat(g, E(0, 1, 3.8), '#1b8fd0'); flat(g, E(0, 1, 2), K); flat(g, E(-1.5, -1, 1.2), '#fff'); if (mad) line(g, 'M-10 -9 L-1 -5 M10 -9 L1 -5', K, 3);
});
// what each way paints: the suit, the barrels, the glow
export const TINT = { fire: ['#f0803c', '#ffb066', '#ff5a2c'], ice: ['#58b4f0', '#c9f1ff', '#4f9fe0'], volt: ['#9a80ee', '#fff08a', '#8f7bf0'] };
// the barrels turn on their own: what the cards of the gun have made of it is seen here. o: el (the way) and the levels of
// twin, spin, pierce, boom, bounce, crit; gold, hot
export function gat(g, o = {}) {
  const T = TINT[o.el], f = o.gold ? Y1 : T ? T[0] : '#7d98c9', bar = o.hot ? '#ff7a3a' : T ? T[1] : o.pierce ? '#8ff0ff' : '#d6deee', L = (o.gold ? 60 : 52) + (o.spin || 0) * 4 + (o.pierce || 0) * 3, n = o.twin ? 3 + +o.twin : o.gold ? 5 : 3, xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * (n > 4 ? 6 : 7));
  if (o.hot) for (const x of xs) line(g, `M${x} -20 V${-L}`, 'rgba(255,120,40,.4)', 13);
  for (const x of xs) { line(g, `M${x} -12 V${-L}`, K, 7.4); line(g, `M${x} -14 V${-L + 1}`, bar, 3.4); }
  const w = -xs[0] + 6; both(g, B(-w, -L + 6, w * 2, 8, 3), o.boom ? O : '#5d6f9c', K, 2.4); both(g, B(-w, -38, w * 2, 7, 3), '#5d6f9c', K, 2.3); if (o.boom) for (const x of xs) flat(g, E(x, -L - 1, 2 + +o.boom), O);
  both(g, B(-14, -21, 28, 36, 8), f, K, 2.8, 1.3); both(g, E(0, -1, 8), o.el === 'volt' ? V : o.pierce || o.el === 'ice' ? C : R, K, 2.3); flat(g, E(-2.4, -3.4, 2.4), 'rgba(255,255,255,.8)'); if (o.bounce) both(g, star(0, -1, 6, 5), '#fff', K, 1.4, 0); if (o.crit) { line(g, E(0, -46, 6.5), R, 3); line(g, 'M0 -55 V-37 M-9 -46 H9', R, 2.2); } both(g, B(12, -8, 11, 17, 3), G, K, 2.2); line(g, 'M15 -4 h5 M15 1 h5 M15 6 h5', Y1, 2);
}
// the glove of the Trooper, knuckles up; the wrench of the Mechanic
const fist = (g, f = '#ff5a4a') => { both(g, B(-9, 6, 18, 14, 4), '#5d6f9c', K, 2.5); both(g, P('M-14 8 Q-18 -8 -12 -14 Q0 -20 12 -14 Q18 -8 14 8 Q0 13 -14 8Z'), f, K, 2.8, 1.4); line(g, 'M-6 -15 V-5 M0 -16 V-5 M6 -15 V-5', K, 2.2); both(g, P('M-15 -1 Q-6 -5 3 0 Q4 6 -3 7 H-14Z'), f, K, 2.2, 0); };
const wrench = (g, c = '#d6deee') => both(g, P('M-4 26 V-6 Q-13 -10 -12 -20 Q-11 -26 -6 -28 V-18 L0 -14 L6 -18 V-28 Q11 -26 12 -20 Q13 -10 4 -6 V26 Q0 31 -4 26Z'), c, K, 2.5, 1.2);
// a turret for the field: a crate on three legs with a pair of barrels. a: where it looks (0 is away from us), o: el, big, boom, pierce, hot
export function post(g, a = 0, o = {}) {
  const T = TINT[o.el], f = o.big ? Y1 : '#ffb02e', bar = o.hot ? '#ff7a3a' : T ? T[1] : o.pierce ? '#8ff0ff' : '#d6deee', L = 40 + (o.pierce || 0) * 4, up = cos(a) > 0;
  const gun = () => turn(g, 0, -34, a, () => { for (const x of o.big ? [-9, 0, 9] : [-6, 6]) { if (o.hot) line(g, `M${x} -8 V${-L}`, 'rgba(255,120,40,.4)', 14); line(g, `M${x} -4 V${-L}`, K, 8); line(g, `M${x} -6 V${-L + 1}`, bar, 3.8); if (o.boom) flat(g, E(x, -L, 3 + +o.boom * 0.7), R); } both(g, B(-13, -25, 26, 8, 3), T ? T[0] : '#5d6f9c', K, 2.4); });
  for (const d of ['M0 -20 L-20 1', 'M0 -20 L20 1', 'M0 -20 L0 5']) limb(g, d, '#7d98c9', 5); if (up) gun();
  both(g, B(-19, -50, 38, 31, 9), f, K, 3, 1.5); g.save(); g.clip(B(-19, -50, 38, 31, 9)); for (let i = -2; i < 4; i++) line(g, `M${i * 13 - 8} -18 l9 -9`, K, 4.4); g.restore(); both(g, E(0, -38, 7.5), '#fff', K, 2.3, 0); flat(g, E(0, -38, 4.4), o.hot ? R : o.cold ? '#8f9cc8' : GR); if (!up) gun();
}
// the hand guns of the other two
export function rivet(g, o = {}) { const T = TINT[o.el]; line(g, 'M0 -12 V-44', K, 11); line(g, 'M0 -14 V-43', T ? T[1] : '#d6deee', 6); both(g, B(-9, -40, 18, 8, 3), Y1, K, 2.3); both(g, B(-12, -23, 24, 32, 8), T ? T[0] : '#ffb93c', K, 2.8, 1.3); both(g, B(-20, -18, 11, 20, 4), '#5d6f9c', K, 2.3); both(g, E(0, -6, 5.5), '#fff', K, 2, 0); }
export function scatter(g, o = {}) { const T = TINT[o.el], n = o.shot || 0, xs = n > 2 ? [-12, -4, 4, 12] : n ? [-8, 0, 8] : [-6, 6]; for (const x of xs) { line(g, `M${x} -10 V-42`, K, 11); line(g, `M${x} -12 V-41`, T ? T[1] : '#d6deee', 5.6); flat(g, E(x, -43, 3), K); } both(g, B(xs[0] - 6, -32, -xs[0] * 2 + 12, 9, 3), '#5d6f9c', K, 2.4); both(g, B(-12, -20, 24, 30, 7), '#c8463c', K, 2.8, 1.3); line(g, 'M-6 -10 H6 M-6 -3 H6', Y1, 3); }
const crownOn = (g) => both(g, P('M-10 -86 L-12 -98 L-4 -92 L1 -101 L6 -92 L14 -98 L12 -86 Q1 -90 -10 -86Z'), Y1, K, 2.2);
const aura = (g, o) => { if (o.top) for (const [x, y, r, k] of [[-31, -46, -0.5, 1], [-20, -62, -0.2, 1.25], [24, -52, 0.5, 1]]) turn(g, x, y, r, () => (o.el === 'fire' ? fire(g, 19, 36, x) : o.el === 'ice' ? both(g, P('M0 -34 L8 -10 L4 4 H-4 L-8 -10Z'), ICE, K, 2.3) : both(g, P('M4 -34 L-9 -12 H-1 L-4 4 L11 -17 H2Z'), Y1, K, 2.2)), k); };
// the foot the machines share; gold at the third level
const base = (g, big) => { both(g, B(-24, -9, 48, 11, 5), big ? Y1 : '#5d6f9c', K, 2.6); for (const x of [-15, -5, 5, 15]) flat(g, E(x, -3.4, 2.4), K); };
export const MEN = {
  // o.el: the way paints his suit, at its third level (o.top) it burns on his back; o.quick: a second tank; o.pod: so many rockets are ready; o.nuke: big ones
  gun(g, o = {}) {
    const T = TINT[o.el], f = T ? T[0] : '#7d98c9'; turn(g, 0, 0, 0, () => {
      if (o.top) for (const [x, y, r, k] of [[-31, -46, -0.5, 1], [-20, -62, -0.2, 1.25], [24, -52, 0.5, 1]]) turn(g, x, y, r, () => (o.el === 'fire' ? fire(g, 19, 36, x) : o.el === 'ice' ? both(g, P('M0 -34 L8 -10 L4 4 H-4 L-8 -10Z'), ICE, K, 2.3) : both(g, P('M4 -34 L-9 -12 H-1 L-4 4 L11 -17 H2Z'), Y1, K, 2.2)), k);
      if (o.pod) turn(g, -25, -54, -0.24, () => { for (const x of o.pod > 1 ? [-8, 8] : [0]) turn(g, x, -28, 0, () => rocketShape(g, o.nuke ? O : R), (o.nuke ? 1.1 + 0.15 * o.nuke : 1.1) * (o.pod > 1 ? 0.8 : 1)); both(g, B(-12, -20, 24, 34, 6), '#5d6f9c', K, 2.6); line(g, 'M-7 -8 h14', Y1, 3.4); });
      if (o.quick) both(g, B(12, -58, 13, 26, 6), O, K, 2.5); both(g, B(-25, -50, 18, 31, 7), f, K, 2.6, 1.2); line(g, 'M-21 -40 h9', C, 3);
      for (const s of [-1, 1]) { limb(g, `M${s * 6} -20 L${s * 10} -8`, WH, 7); both(g, P(`M${s * 10 - 10} 1 V-7 Q${s * 10} -14 ${s * 10 + 11} -6 V1Z`), f, K, 2.4); }
      both(g, P('M-15 -46 Q1 -53 17 -46 Q21 -30 16 -17 Q1 -12 -14 -17 Q-19 -30 -15 -46Z'), WH, K, 2.8, 1.4); both(g, B(-8, -39, 18, 12, 4), f, K, 2.1); flat(g, E(-3, -33, 2.4), R); flat(g, E(4, -33, 2.4), GR); line(g, 'M-14 -21 Q1 -16 16 -21', K, 4.6);
      line(g, 'M-10 -82 l-5 -10', K, 2.8); both(g, E(-16, -95, 4.4), R, K, 1.9, 0); helm(g, 1, -65, 22, SK); if (o.gold) both(g, P('M-10 -86 L-12 -98 L-4 -92 L1 -101 L6 -92 L14 -98 L12 -86 Q1 -90 -10 -86Z'), Y1, K, 2.2);
      both(g, E(-14, -43, 8.5, 8), f, K, 2.4); limb(g, 'M-15 -39 Q-14 -26 3 -25', WH, 7); both(g, E(17, -41, 8.5, 8), f, K, 2.4);
    }, 1.12);
  },
  // the Mechanic: a hard hat, overalls, a folded turret on his back when one is ready (o.pod)
  tech(g, o = {}) {
    const T = TINT[o.el], f = T ? T[0] : '#58b98a'; turn(g, 0, 0, 0, () => {
      aura(g, o); if (o.pod) turn(g, -21, -44, -0.32, () => post(g, 0, { el: o.el, big: o.big }), o.big ? 0.8 : 0.64); if (o.quick) both(g, B(13, -58, 12, 26, 5), O, K, 2.5); both(g, B(-27, -48, 18, 30, 5), '#8a5f3c', K, 2.6, 1.2); line(g, 'M-27 -36 h18', K, 2.2);
      for (const s of [-1, 1]) { limb(g, `M${s * 7} -20 L${s * 11} -8`, '#ffb93c', 9); both(g, P(`M${s * 11 - 11} 1 V-7 Q${s * 11} -14 ${s * 11 + 12} -6 V1Z`), '#7a4f35', K, 2.4); }
      both(g, P('M-18 -45 Q1 -53 20 -45 Q24 -30 19 -16 Q1 -10 -17 -16 Q-23 -30 -18 -45Z'), f, K, 2.8, 1.4); both(g, P('M-11 -37 H13 L16 -16 Q1 -11 -14 -16Z'), '#ffb93c', K, 2.4, 1); line(g, 'M-10 -37 L-13 -46 M12 -37 L15 -46', K, 6.4); line(g, 'M-10 -37 L-13 -46 M12 -37 L15 -46', '#ffb93c', 3); both(g, B(-6, -31, 14, 10, 3), '#fff3cf', K, 2, 0); line(g, 'M-2 -31 v-7', R, 3); line(g, 'M-17 -19 Q1 -13 19 -19', '#7a4f35', 5);
      both(g, E(1, -65, 21), SK, K, 2.8, 1.3); nice(g, 2, -62, 17); both(g, P('M1 -56 Q7 -60 12 -55 Q15 -52 18 -55 Q17 -47 10 -48 Q4 -48 1 -52 Q-2 -48 -8 -48 Q-15 -47 -16 -55 Q-13 -52 -10 -55 Q-5 -60 1 -56Z'), '#a8562f', K, 2, 0);
      both(g, P('M-23 -70 Q-23 -92 1 -92 Q25 -92 25 -70 Q1 -78 -23 -70Z'), '#ffcf3a', K, 2.8, 1.4); both(g, P('M-27 -68 Q1 -79 29 -68 Q28 -63 1 -72 Q-26 -63 -27 -68Z'), '#ffe07a', K, 2.4, 0); both(g, B(-6, -90, 14, 12, 4), '#fff', K, 2.2); flat(g, E(1, -84, 3.6), C); if (o.gold) turn(g, 0, 4, 0, () => crownOn(g));
      both(g, E(-17, -42, 8, 7.6), f, K, 2.4); limb(g, 'M-18 -38 Q-17 -25 3 -25', f, 7); both(g, E(20, -40, 8, 7.6), f, K, 2.4);
    }, 1.1);
  },
  // the Trooper: heavy armour, a visor and jets. o.pose: 1 flies, 2 and 3 strike with the left and the right; o.jet: they burn; o.ram, o.ward: what he has become
  leap(g, o = {}) {
    const T = TINT[o.el], f = T ? T[0] : '#e2574a', D = '#46517f', pose = o.pose || 0; turn(g, 0, 0, 0, () => {
      aura(g, o); for (const s of [-1, 1]) { if (o.jet || pose === 1) turn(g, s * 21, -26, PI + s * 0.12, () => fire(g, 13, pose === 1 ? 40 : 20, s)); both(g, B(s * 21 - 8, -58, 16, 32, 6), o.quick ? O : '#7d98c9', K, 2.6, 1.2); both(g, P(`M${s * 21 - 6} -26 h12 l3 7 h-18Z`), K, K, 1.5, 0); if (o.ram) both(g, P(`M${s * 24} -52 L${s * 43} -64 L${s * 37} -34Z`), f, K, 2.5); }
      for (const s of [-1, 1]) { const a = pose === 1 ? s * 7 - 9 : s * 13, b = pose === 1 ? -2 - (s > 0 ? 7 : 0) : -8; limb(g, `M${s * 8} -20 L${a} ${b}`, D, 11); both(g, P(`M${a - 12} ${b + 9} V${b - 1} Q${a} ${b - 9} ${a + 13} ${b} V${b + 9}Z`), f, K, 2.6, 1.2); }
      both(g, P('M-21 -47 Q1 -56 23 -47 Q25 -30 16 -15 Q1 -10 -14 -15 Q-23 -30 -21 -47Z'), D, K, 3, 1.5); both(g, P('M-14 -43 Q1 -49 16 -43 L12 -27 Q1 -23 -10 -27Z'), f, K, 2.4, 1.2); both(g, star(1, -35, 6), Y1, K, 1.6, 0); line(g, 'M-13 -18 Q1 -13 15 -18', K, 5);
      both(g, P('M-21 -62 Q-22 -88 1 -89 Q24 -88 23 -62 Q20 -47 1 -46 Q-18 -47 -21 -62Z'), f, K, 3, 1.5); both(g, P('M-15 -69 Q1 -76 18 -69 Q20 -57 12 -55 Q1 -52 -9 -55 Q-17 -57 -15 -69Z'), '#241f55', K, 2.4, 0); for (const s of [-1, 1]) flat(g, P(`M${1 + s * 4} -62 L${1 + s * 13} -67 L${1 + s * 12} -59 Z`), '#9ff6ff'); line(g, 'M-11 -78 Q-5 -84 3 -84', 'rgba(255,255,255,.85)', 3); both(g, P('M-3 -87 L1 -101 L6 -87Z'), o.gold ? Y1 : '#fff', K, 2.3); if (o.gold) crownOn(g);
      const l = pose === 2, r = pose === 3; both(g, E(-22, -43, 10.5, 9.6), f, K, 2.6, 1.2); both(g, E(24, -43, 10.5, 9.6), f, K, 2.6, 1.2);
      if (pose) { const G2F = o.ward ? Y1 : '#ff5a4a'; limb(g, l ? 'M-24 -38 L-37 -48' : 'M-24 -36 Q-32 -26 -22 -24', D, 9); turn(g, l ? -46 : -20, l ? -53 : -22, l ? -1 : 0.3, () => fist(g, G2F), l ? 0.92 : 0.66); limb(g, r ? 'M26 -38 L39 -48' : 'M26 -36 Q34 -26 24 -24', D, 9); turn(g, r ? 48 : 22, r ? -53 : -22, r ? 1 : -0.3, () => fist(g, G2F), r ? 0.92 : 0.66); } else limb(g, 'M-23 -38 Q-20 -25 3 -25', D, 9);
      if (o.ward) for (const s of [-1, 1]) both(g, P(`M${s * 24} -57 L${s * 37} -45 L${s * 32} -33 L${s * 20} -42Z`), Y1, K, 2.4, 1);
    }, 1.1);
  },
  pylon(g, big) { for (const s of [-1, 1]) limb(g, `M${s * 5} -34 L${s * 17} -3`, '#7d98c9', 5); both(g, B(-20, -7, 40, 9, 4), big ? Y1 : '#5d6f9c', K, 2.5); both(g, B(-9, -40, 18, 24, 5), '#7d98c9', K, 2.5); flat(g, E(0, -28, 3.4), C); if (big) for (const s of [-1, 1]) both(g, P(`M${s * 18} -66 L${s * 26} -56 L${s * 20} -44 L${s * 13} -56Z`), Y1, K, 2.2); both(g, P('M0 -90 L17 -62 L0 -34 L-17 -62Z'), '#3fd0e6', K, 3, 1.4); flat(g, P('M0 -84 L-12 -62 L0 -60Z'), '#c9fbff'); flat(g, P('M0 -40 L12 -61 L0 -60Z'), '#1b93b8'); },
  turret(g, big, a = 0) { both(g, B(-22, -8, 44, 10, 4), big ? Y1 : '#5d6f9c', K, 2.5); turn(g, 0, -9, 0, () => turret(g, a, big), 1.5); },
  coil(g, big) { both(g, B(-21, -10, 42, 12, 4), '#5d6f9c', K, 2.5); line(g, 'M0 -10 V-64', K, 10); for (let i = 0; i < 5; i++) both(g, E(0, -17 - i * 9.4, 19 - i * 2.2, 6.4), big ? Y1 : '#e08a4a', K, 2.3); both(g, E(0, -74, 15), '#8f7bf0', K, 2.8, 1.5); turn(g, 0, -74, 0, () => bolt(g, 0.55)); },
  drone: (g) => copter(g, '#c3d0ea', () => { limb(g, 'M0 8 V17', '#d6deee', 3.4); }), dfire: (g) => copter(g, O, () => { turn(g, 0, 10, PI, () => fire(g, 12, 19, 0)); }),
  dice: (g) => copter(g, '#6cc2f5', () => both(g, P('M-6 8 H6 L0 24Z'), ICE, K, 2)), dvolt: (g) => copter(g, '#a58cf0', () => turn(g, 0, 16, 0, () => bolt(g, 0.5))),
  // a tank of fuel with a mortar that throws canisters
  oil(g, big) { base(g, big); both(g, B(-20, -42, 40, 34, 11), '#8f63c9', K, 2.9, 1.5); both(g, B(-13, -35, 15, 20, 5), '#d8f7ff', K, 2.2, 0); flat(g, P('M-12 -25 Q-6 -29 1 -25 V-19 Q1 -16 -2 -16 H-9 Q-12 -16 -12 -19Z'), '#5a3f9c'); both(g, P('M11 -37 q8 9 3 16 q-9 2 -8 -6 q0 -4 5 -10Z'), Y1, K, 1.8, 0); line(g, 'M-17 -42 Q-28 -56 -12 -60', K, 7); line(g, 'M-17 -42 Q-28 -56 -12 -60', big ? Y1 : '#7d98c9', 3); turn(g, 3, -44, 0.36, () => { both(g, B(-11, -38, 22, 40, 5), '#7d98c9', K, 2.8, 1.4); both(g, B(-14, -43, 28, 10, 4), big ? Y1 : '#5d6f9c', K, 2.6); both(g, E(0, -46, 9, 7), '#8f63c9', K, 2.3); }); },
  // a cannon of cold: a frosted barrel, a coil and a flask of the blue
  frost(g, big) { base(g, big); turn(g, 0, -8, 0, () => { turn(g, 0, 8, 0, () => { both(g, P('M-16 -8 L-10 -32 H10 L16 -8Z'), '#7d98c9', K, 2.7, 1.3); both(g, B(-27, -44, 14, 32, 6), '#bfeaff', K, 2.5, 1.3); line(g, 'M-27 -34 h14', K, 2); turn(g, -20, -24, 0, () => flake(g, 6)); turn(g, 0, -38, 0.42, () => { both(g, B(-13, -14, 26, 28, 9), '#4da6ea', K, 2.8, 1.4); both(g, P('M-9 -14 L-7 -46 H7 L9 -14Z'), '#e4f7ff', K, 2.7, 1.3); for (const y of [-22, -31, -40]) both(g, B(-11, y - 3, 22, 6, 3), big ? Y1 : '#4da6ea', K, 2); both(g, P('M-9 -46 L-13 -58 H13 L9 -46Z'), '#4da6ea', K, 2.6); for (const x of [-7, 0, 7]) both(g, P(`M${x - 3.4} -58 L${x} ${-70 - (x ? 0 : 6)} L${x + 3.4} -58Z`), '#dff6ff', K, 1.8, 0); both(g, E(0, 0, 6), '#fff', K, 2, 0); turn(g, 0, 0, 0, () => flake(g, 5)); }); }); }, 0.85); },
  // a generator of weight: a small black hole held between two horns
  void(g, big, t = 0.4) { base(g, big); both(g, P('M-14 -8 L-9 -26 H9 L14 -8Z'), '#5d6f9c', K, 2.7, 1.3); both(g, E(0, -18, 5), '#b49cff', K, 2, 0); for (const s of [-1, 1]) { const d = `M${s * 7} -26 Q${s * 33} -32 ${s * 29} -60 Q${s * 27} -74 ${s * 15} -80`; line(g, d, K, 12.6); line(g, d, big ? Y1 : '#7d98c9', 7); both(g, E(s * 14, -80, 5.6), '#b49cff', K, 2.2); } hole(g, 0, -56, 17, t, 1, big); line(g, E(0, -56, 27, 8, -0.3), K, 5); line(g, E(0, -56, 27, 8, -0.3), '#e6dcff', 2.4); },
};
export const keg = (g) => { both(g, B(-13, -30, 26, 30, 6), R, K, 2.5); line(g, 'M-13 -23 H13 M-13 -7 H13', K, 2); flat(g, P('M0 -22 q8 8 3 13 q-7 2 -7 -4 q3 0 4 -9Z'), Y1); };
export function turret(g, a, big) { for (const d of ['M0 -16 L-13 1', 'M0 -16 L13 1']) limb(g, d, '#7d98c9', 2.6); turn(g, 0, -20, a, () => { for (const x of [-4.4, 4.4]) { line(g, `M${x} -2 V-28`, K, 6); line(g, `M${x} -5 V-27`, '#d6deee', 2.6); } both(g, B(-8, -19, 16, 4.5, 2), '#5d6f9c', K, 1.8, 0); }); both(g, E(0, -20, 11.5), big ? Y1 : '#7d98c9', K, 2.5); both(g, E(0, -20, 4.6), R, K, 1.7, 0); }
// the faces of the blows and of the cards
export const flake = (g, r, c = '#4f9fe0') => { for (let i = 0; i < 6; i++) turn(g, 0, 0, i * PI / 3, () => line(g, `M0 0 V${-r} M${-r * 0.24} ${-r * 0.85} L0 ${-r * 0.6} L${r * 0.24} ${-r * 0.85}`, c, r * 0.17)); };
const blot = (g) => { both(g, wob(0, 4, 17, 9, 0.13, 2, 0.75), '#7a5ac0', K, 2.2); flat(g, E(-5, -1, 4, 2.4), '#c9b5ff'); }, bullet = (g) => { both(g, P('M-5 11 V-4 Q-5 -14 0 -18 Q5 -14 5 -4 V11Z'), Y1, K, 2.2); line(g, 'M-5 6 H5', K, 2); };
const at = (g, x, y, f, k = 1, r = 0) => turn(g, x, y, r, () => f(g), k), ice = (g) => both(g, P('M0 -17 L8 -5 L5 14 H-5 L-8 -5Z'), '#bfeaff', K, 2.2), shield = (g) => { both(g, P('M-13 -14 Q0 -20 13 -14 V2 Q10 13 0 18 Q-10 13 -13 2Z'), BL, K, 2.4); flat(g, star(0, -1, 7), '#fff'); }, flame = (g) => at(g, 0, 15, (q) => fire(q, 24, 34, 0)), hol = (g) => hole(g, 0, 0, 17, 0.4, 1, 0);
const beam = (g, w = 9) => { line(g, 'M-14 15 L14 -15', '#0f9fb2', w + 4); line(g, 'M-14 15 L14 -15', '#9ff3ff', w); line(g, 'M-14 15 L14 -15', '#fff', w * 0.4); };
const missile = (g) => { turn(g, 0, 11, PI, () => fire(g, 10, 14, 0)); rocketShape(g); };
const sight = (g) => { line(g, E(0, 0, 13), R, 3.8); line(g, 'M0 -19 V-8 M0 8 V19 M-19 0 H-8 M8 0 H19', R, 3.8); flat(g, E(0, 0, 3.4), K); };
const mine = (g, big) => { for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) turn(g, 0, 0, a, () => line(g, 'M0 -8 V-17', K, 5)); both(g, P('M-17 6 Q-17 -12 0 -12 Q17 -12 17 6Z'), big ? '#e8402f' : '#5d6f9c', K, 2.6); both(g, E(0, -4, 4.4), big ? Y1 : R, K, 1.8, 0); };
export { mine };
export const ICON = {
  gun(g) { for (const [x, y] of [[-10, 3], [0, -2], [10, 3]]) at(g, x, y, bullet, 0.86); }, volley(g) { for (const [x, y] of [[-10, 7], [0, 1], [10, 7], [0, -13]]) at(g, x, y + 3, bullet, 0.72); }, rocket0: missile, rocket: (g) => at(g, 0, 0, missile, 1.05, 0.5),
  tech: (g) => at(g, 0, 0, wrench, 0.72, 0.6), post: (g) => at(g, 0, 20, post, 0.52), leap: (g) => at(g, 0, 0, fist, 0.98), jump(g) { const p = new Path2D(); p.arc(0, 12, 19, -PI * 0.96, -PI * 0.2); line(g, p, K, 9); line(g, p, Y1, 4.6); both(g, P('M8 -5 L23 -7 L18 10Z'), Y1, K, 2.2, 0); at(g, -2, 7, fist, 0.7); },
  frost: (g) => flake(g, 18), coil: (g) => bolt(g), oil: blot, void: hol, pylon: (g) => beam(g), turret: (g) => at(g, 0, 16, (q) => turret(q, 0.3), 0.92), fire: (g) => flame(g), ice, volt: (g) => bolt(g), drone: (g) => at(g, 0, 15, MEN.drone, 0.9), field: (g) => at(g, 0, 15, keg, 0.98), hero: (g) => sight(g), wall: shield,
};
// the picture of a card, in a box of 100 by 90 around (0, 0): what will be seen in the battle once it is taken. n is its level
const flash = (g, x, y, r) => { flat(g, star(x, y, r, 9, 0.6), O); flat(g, star(x, y, r * 0.66, 9, 0.6), Y1); flat(g, E(x, y, r * 0.24), '#fff'); };
const shotAt = (g, x, y, r = 0, k = 1, c = '#fff6c8', o = O) => at(g, x, y, (q) => { line(q, 'M0 11 V-9', o, 7); line(q, 'M0 7 V-8', c, 3.4); }, k, r);
const rays = (g, c = 'rgba(255,205,60,.62)') => { for (let i = 0; i < 12; i++) turn(g, 0, 2, i * PI / 6, () => flat(g, P('M-5 -14 L-9 -74 H9 L5 -14Z'), c)); };
const gunArt = (o, more = () => {}) => (g, n) => { more(g, n); const w = {}; for (const k in o) w[k] = typeof o[k] === 'string' ? o[k] : n || 1; at(g, 0, 32, (q) => gat(q, w), 1.02); };
const own = (k, big, x = 0) => (g) => at(g, x + (k === 'frost' ? -9 : k === 'oil' ? -3 : 0), 41, (q) => MEN[k](q, big, 0.35), k === 'turret' ? 0.94 : 0.76);
export const ART = {
  'way.fire': gunArt({ el: 'fire' }, (g, n) => { for (const [x, h] of [[-34, 54], [34, 48], [-20, 34], [21, 36]]) at(g, x, 40, (q) => fire(q, 26, h * (0.85 + 0.15 * n), x), 1); }),
  'way.ice': gunArt({ el: 'ice' }, (g, n) => { for (const [x, y, k, r] of [[-34, 14, 1.3, -0.3], [34, 10, 1.4, 0.3], [-30, -24, 0.8, 0.2], [31, -26, 0.9, -0.2]]) at(g, x, y, ice, k * (0.85 + 0.12 * n), r); }),
  'way.volt': gunArt({ el: 'volt' }, (g, n) => { for (const [x, y, k, r] of [[-33, 12, 1.2, 0.2], [34, 6, 1.3, -0.2], [-28, -27, 0.7, -0.2], [27, -30, 0.75, 0.3]]) at(g, x, y, (q) => bolt(q), k * (0.85 + 0.12 * n), r); }),
  'gun.twin': gunArt({ twin: 1 }, (g) => { for (const x of [-34, 34]) { shotAt(g, x, -20, x * 0.008); shotAt(g, x, 8, x * 0.008); } }),
  'gun.spin': gunArt({ spin: 1 }, (g) => { for (const [x, y] of [[-34, -26], [-28, -2], [34, -26], [28, -2], [-38, 22], [38, 22]]) shotAt(g, x, y, 0, 0.8); }),
  'gun.pierce': gunArt({ pierce: 1 }, (g) => { for (const x of [-33, 33]) { at(g, x, -4, shield, 0.85); line(g, `M${x} 28 V-36`, '#0f9fb2', 7); line(g, `M${x} 28 V-36`, '#c9fbff', 3); } }),
  'gun.boom': gunArt({ boom: 1 }, (g, n) => { const k = 0.8 + 0.2 * n; flash(g, -33, -16, 17 * k); flash(g, 34, -4, 14 * k); flash(g, 30, -32, 10 * k); }),
  'gun.bounce'(g) { line(g, 'M-44 38 L-20 -20 L10 16 L38 -30', K, 9); line(g, 'M-44 38 L-20 -20 L10 16 L38 -30', Y1, 5); for (const [x, y] of [[-20, -20], [10, 16]]) flash(g, x, y, 17); shotAt(g, 38, -30, 0.55, 1.2); },
  'gun.crit'(g) { flash(g, 0, 0, 40); at(g, 0, 0, sight, 1.75); },
  'rocket.split'(g) { at(g, 0, -12, missile, 1.3); for (const a of [-1, -0.5, 0.5, 1]) at(g, a * 36, 22 - (1 - Math.abs(a)) * -14, missile, 0.66, PI + a * -0.7); },
  'rocket.napalm'(g) { both(g, E(0, 30, 44, 11), '#d9481f', K, 2.6, 0); for (const [x, h] of [[-32, 36], [32, 34], [-14, 52], [16, 50], [0, 40]]) at(g, x, 32, (q) => fire(q, 24, h, x), 1); at(g, 4, -14, missile, 1.15, PI - 0.3); },
  'rocket.nuke'(g) { flash(g, 0, 2, 45); at(g, 0, 0, (q) => { turn(q, 0, 11, PI, () => fire(q, 10, 14, 0)); rocketShape(q, O); }, 1.75, 0.45); }, 'rocket.double'(g, n) { const l = n > 2 ? [[-32, 6], [-11, -8], [11, 10], [32, -4]] : n > 1 ? [[-27, 6], [0, -8], [27, 4]] : [[-20, 4], [20, -4]]; for (const [x, y] of l) at(g, x, y, missile, n > 2 ? 0.95 : n > 1 ? 1.1 : 1.35, 0.25); },
  'volley.wide'(g, n) { for (const a of n > 1 ? [-0.95, -0.5, 0, 0.5, 0.95] : [-0.6, 0, 0.6]) for (let i = 0; i < 4; i++) shotAt(g, sin(a) * (18 + i * 16), 40 - cos(a) * (18 + i * 19), a, 0.95); },
  'volley.long': (g) => { for (const x of [-36, -26, 26, 36]) for (let i = 0; i < 3; i++) shotAt(g, x, -24 + i * 25 + (Math.abs(x) > 30 ? 8 : 0), 0, 0.72); at(g, 0, 32, (q) => gat(q, { hot: 1 }), 1.02); },
  'hero.quick'(g) { both(g, E(0, 4, 31), '#fff', K, 3.6, 1.4); both(g, B(-6, -40, 12, 10, 3), G2, K, 2.4); const p = P('M0 4 L0 -24 A28 28 0 1 1 -24 18Z'); flat(g, p, 'rgba(255,170,50,.8)'); line(g, 'M0 4 V-18 M0 4 L-14 12', K, 4.4); flat(g, E(0, 4, 4), K); at(g, 28, 20, missile, 1.1, 0.4); },
  'drone.wing'(g, n) { if (n > 1) for (const [x, y] of [[-26, 0], [24, -8], [-20, 40], [28, 34]]) at(g, x, y, MEN.drone, 0.98); else { at(g, -22, 24, MEN.drone, 1.2); at(g, 22, 10, MEN.drone, 1.2); } },
  'field.keg'(g, n) { if (n > 2) flash(g, 0, -4, 46); for (const [x, y] of n > 1 ? [[-26, 36], [26, 36], [0, 22]] : [[0, 34]]) at(g, x, y, keg, n > 1 ? 1.3 : 1.9); },
  'field.mine'(g, n) { flat(g, E(0, 28, 46, 13), 'rgba(80,60,40,.3)'); for (const [x, y] of [[-27, 4], [27, 6], [0, 24]]) at(g, x, y, (q) => mine(q, n > 2), 1.15); },
  'wall.armor'(g) { at(g, 0, 0, shield, 2.2); for (const [x, y] of [[-20, -20], [20, -20], [0, 28]]) both(g, E(x, y, 3.6), G2, K, 1.8); },
  'pylon.fan'(g) { for (const a of [-0.75, 0, 0.75]) turn(g, 0, 26, a, () => { line(g, 'M0 0 V-64', '#0f9fb2', 13); line(g, 'M0 0 V-64', '#9ff3ff', 8); line(g, 'M0 0 V-64', '#fff', 3); }); own('pylon', 0)(g); },
  'turret.shell'(g) { flash(g, -30, -26, 17); flash(g, 32, -14, 14); own('turret', 0)(g); }, 'coil.ball'(g) { for (const a of [0, 1.25, 2.5, 3.8, 5]) line(g, `M${cos(a) * 24} ${sin(a) * 24} l${cos(a + 0.5) * 11} ${sin(a + 0.5) * 11} l${cos(a - 0.4) * 11} ${sin(a - 0.4) * 11}`, V, 4); both(g, E(0, 0, 25), '#fff08a', K, 3); at(g, 0, 0, (q) => bolt(q), 0.95); },
  'oil.acid'(g) { both(g, wob(0, 24, 40, 11, 0.12, 2, 0.42), GR, K, 2.6); at(g, 8, -4, shield, 1.5, 0.16); both(g, wob(-14, 4, 15, 8, 0.14, 1), GR, K, 2.4); for (const [x, y] of [[-32, -4], [-26, -22], [30, 26]]) both(g, E(x, y, 4.6), '#d8ff9a', K, 1.8, 0); },
  'frost.hail'(g, n) { for (const [x, y] of [[-32, -16], [0, -24], [32, -14], [-17, 12], [17, 14], [0, 34]].slice(0, 3 + n)) { line(g, `M${x + 9} ${y - 24} L${x + 3} ${y - 8}`, '#a9defb', 4); at(g, x, y, ice, 1, PI + 0.35); } },
  'void.star'(g, n) { for (const [x, y, r] of [[8, 8, 25], [-27, -12, 13], [32, -26, 11], [-24, 30, 10]].slice(0, n > 2 ? 4 : n + 0)) { for (const d of [-0.4, 0, 0.4]) line(g, `M${x + d * r} ${y - d * r} L${x + r * 1.5 + d * r} ${y - r * 1.7 - d * r}`, '#b49cff', r * 0.24); both(g, star(x, y, r), Y1, K, 2.6); } },
  'gold.fire'(g) { for (const [x, h] of [[-38, 60], [-20, 74], [20, 74], [38, 60], [0, 82]]) at(g, x, 42, (q) => fire(q, 30, h, x)); own('oil', 1)(g); },
  'gold.ice'(g) { for (const [x, y, k, r] of [[-36, -8, 1.5, -0.25], [36, -14, 1.6, 0.2], [-34, 28, 1, 0.2], [34, 28, 1.1, -0.2]]) at(g, x, y, ice, k, r); own('frost', 1)(g); },
  'gold.volt'(g) { for (const [x, y, k, r] of [[-34, -8, 1.7, 0.15], [34, -12, 1.8, -0.15], [-30, 30, 0.8, -0.2], [32, 30, 0.8, 0.2]]) at(g, x, y, (q) => bolt(q), k, r); own('coil', 1)(g); },
  'gold.gun'(g) { for (const a of [-0.6, 0.6]) for (let i = 0; i < 3; i++) shotAt(g, sin(a) * (34 + i * 17), 34 - cos(a) * (34 + i * 17), a, 0.95); at(g, 0, 32, (q) => gat(q, { gold: 1, spin: 2 }), 1.05); },
  'gold.ray'(g) { for (const a of [-0.9, -0.45, 0.45, 0.9]) turn(g, 0, 26, a, () => { line(g, 'M0 0 V-72', '#0f9fb2', 13); line(g, 'M0 0 V-72', '#9ff3ff', 8); line(g, 'M0 0 V-72', '#fff', 3); }); own('pylon', 1)(g); },
  'be.gun'(g) { at(g, -6, 42, (q) => { MEN.gun(q, { pod: 1 }); turn(q, 22, -31, 0.2, () => gat(q), 1.12); }, 0.72); },
  'be.tech'(g) { at(g, 27, 42, post, 0.72); at(g, -17, 42, (q) => { MEN.tech(q); turn(q, 24, -31, 0.5, () => rivet(q)); }, 0.72); },
  'be.leap'(g) { line(g, 'M-46 40 Q-34 -14 -6 -20', 'rgba(255,170,60,.75)', 9); line(g, 'M-46 40 Q-34 -14 -6 -20', '#fff6c8', 3.4); at(g, 5, 30, (q) => MEN.leap(q, { pose: 1 }), 0.74, 0.22); },
  'spec.storm'(g) { for (const [x, y] of [[-36, -26], [-28, 0], [36, -26], [28, 0], [-38, 24], [38, 24]]) shotAt(g, x, y, 0, 0.95); at(g, 0, 32, (q) => gat(q, { hot: 1, spin: 2, twin: 1 }), 1.08); },
  'spec.battery'(g) { both(g, B(-41, 12, 82, 28, 8), '#5d6f9c', K, 3, 1.4); line(g, 'M-32 28 H32', Y1, 5); for (const x of [-28, -9.5, 9.5, 28]) at(g, x, -6 - (Math.abs(x) < 10 ? 8 : 0), missile, 1.12); },
  'spec.fort'(g) { at(g, 0, 42, (q) => post(q, 0.3, { big: 1 }), 1.12); },
  'spec.belt'(g) { flash(g, 30, -22, 19); for (const [x, y] of [[-29, 26], [0, 42], [29, 28]]) at(g, x, y, (q) => post(q, x * 0.012), 0.64); },
  'spec.ram'(g) { for (const [y, l] of [[-24, 30], [-8, 44], [8, 40], [24, 28]]) line(g, `M${-46} ${y} h${l}`, y % 16 ? '#fff6c8' : O, 6); at(g, -10, 22, (q) => MEN.leap(q, { pose: 1, ram: 1 }), 0.62, 1.05); },
  'spec.ward'(g) { flat(g, E(0, 4, 43, 39), 'rgba(255,207,58,.3)'); line(g, E(0, 4, 43, 39), Y1, 4); at(g, 0, 41, (q) => MEN.leap(q, { pose: 2, ward: 1 }), 0.66); },
  'post.more'(g, n) { const l = [[-27, 24], [27, 28], [0, 42], [0, 6], [-32, -6]].slice(0, 2 + n); for (const [x, y] of l.sort((a, b) => a[1] - b[1])) at(g, x, y, (q) => post(q, x * 0.012), 0.62); },
  'post.boom'(g, n) { flash(g, -30, -28, 15 + n * 2); flash(g, 32, -16, 12 + n * 2); at(g, 0, 42, (q) => post(q, 0, { boom: n }), 0.92); },
  'post.pierce'(g, n) { for (const x of [-34, 34]) { at(g, x, -6, shield, 0.8); line(g, `M${x} 26 V-38`, '#0f9fb2', 7); line(g, `M${x} 26 V-38`, '#c9fbff', 3); } at(g, 0, 42, (q) => post(q, 0, { pierce: n }), 0.92); },
  'post.hot'(g, n) { for (const [x, h] of [[-28, 44], [28, 44], [0, 74]]) at(g, x, 40, (q) => fire(q, 28, h * (0.8 + n * 0.1), x)); at(g, 0, 42, (q) => post(q, 0, { hot: 1 }), 0.92); },
  'post.wire'(g, n) { for (const [x, y] of [[-29, 26], [29, 34]]) at(g, x, y, (q) => post(q, -x * 0.02), 0.72); const d = 'M-20 0 L-8 -11 L-3 4 L7 -7 L11 8 L21 1'; line(g, d, V, 11); line(g, d, '#fff08a', 6); if (n > 1) line(g, d, '#fff', 2.6); },
  'leap.slam'(g, n) { flash(g, 0, 16, 34 + n * 3); at(g, 0, -4, fist, 1.55, PI); for (const s of [-1, 1]) line(g, `M${s * 14} -42 v14`, '#fff', 4); },
  'leap.fist'(g, n) { for (const [x, y, r] of [[-26, 14, -0.7], [26, 14, 0.7], [0, -10, 0], [-32, -24, -0.9], [32, -24, 0.9]].slice(0, 2 + n)) at(g, x, y, fist, 1.05, r); },
  'leap.stay'(g) { both(g, E(0, 6, 32), '#fff', K, 3.6, 1.4); both(g, B(-6, -38, 12, 10, 3), G2, K, 2.4); flat(g, P('M0 6 L0 -21 A27 27 0 1 1 -19 25Z'), 'rgba(255,90,74,.75)'); at(g, 0, 6, fist, 1.1); },
  'leap.hop'(g, n) { for (let i = 0; i < Math.min(3, n + 1); i++) { const x = -40 + i * 27, d = `M${x} 34 Q${x + 13} ${-22} ${x + 27} 30`; line(g, d, K, 9); line(g, d, Y1, 4.6); } at(g, 24, -8, fist, 1.15, 2.6); },
  'leap.trail'(g, n) { for (let i = 0; i < 5; i++) at(g, -38 + i * 15, 40 - i * 5, (q) => fire(q, 20, 24 + n * 4 + i * 3, i)); at(g, 6, 14, (q) => MEN.leap(q, { pose: 1 }), 0.5, 0.7); },
  'leap.shot'(g, n) { for (const a of n > 1 ? [-0.8, -0.4, 0, 0.4, 0.8] : [-0.5, 0, 0.5]) for (let i = 0; i < 2; i++) shotAt(g, sin(a) * (34 + i * 20), 26 - cos(a) * (34 + i * 20), a, 1); at(g, 0, 32, (q) => scatter(q, { shot: n }), 1.1); },
  'gold.grid'(g) { for (const d of ['M-32 -10 L32 -10', 'M-32 -10 L0 30', 'M32 -10 L0 30']) { line(g, d, V, 9); line(g, d, '#fff08a', 4); } for (const [x, y] of [[-31, 8], [31, 8], [0, 43]]) at(g, x, y, (q) => post(q, x * 0.015, { hot: 1, big: 1 }), 0.68); },
  'gold.meteor'(g) { hole(g, 0, 28, 30, 0.4, 0.42, 1); for (const [x, l] of [[-20, 44], [0, 60], [20, 44]]) { line(g, `M${x + 14} ${-46} L${x} ${-46 + l * 0.7}`, O, 10); line(g, `M${x + 14} ${-46} L${x} ${-46 + l * 0.7}`, Y1, 4.6); } at(g, 0, 6, fist, 1.5, PI + 0.2); },
  'gold.rain'(g) { hole(g, 0, 26, 24, 0.4, 0.5, 1); for (const [x, y, k] of [[-34, -8, 0.9], [-12, 6, 1.1], [14, -16, 1.05], [36, 6, 0.9]]) at(g, x, y, (q) => { turn(q, 0, 11, PI, () => fire(q, 10, 16, 0)); rocketShape(q, Y1); }, k, PI + 0.35); },
};
export function art(g, id, n = 1) { const p = id.split('.')[1]; if (n > 2 || id.startsWith('gold.')) rays(g); return ART[id] ? ART[id](g, n) : own(p, n > 2 ? 1 : 0)(g, n); }
