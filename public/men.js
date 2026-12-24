// Ours: the Gunner, his drones, those at his sides, and the pictures of the cards. All of them are drawn at full size, feet at (0, 0).
import { E, B, P, flat, line, limb, tongue, wob, star, turn, both, sin, cos, max, PI } from './pen.js';
import { K, R, O, Y1, G, BL, V, C, GR, FOE } from './foes.js';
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
export const TINT = { fire: ['#f0803c', '#ffb066', '#ff5a2c'], ice: ['#58b4f0', '#c9f1ff', '#4f9fe0'], volt: ['#9a80ee', '#fff08a', '#8f7bf0'], orbit: ['#f0b429', '#fff3b0', '#ffd34d'], toss: ['#2fb6a8', '#c8fff2', '#5fe0d0'], anti: ['#4b2a78', '#ff8cf0', '#ff3fd2'] };
// the barrels turn on their own: what the cards of the gun have made of it is seen here. o: el (the way) and the levels of
// twin, spin, pierce, boom, bounce, crit; gold, hot
export function gat(g, o = {}) {
  const T = TINT[o.el], f = o.gold ? Y1 : T ? T[0] : '#7d98c9', bar = o.hot ? '#ff7a3a' : T ? T[1] : o.pierce ? '#8ff0ff' : '#d6deee', L = (o.gold ? 60 : 52) + (o.spin || 0) * 4 + (o.pierce || 0) * 3, n = o.twin ? 3 + +o.twin : o.gold ? 5 : 3, xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * (n > 4 ? 6 : 7));
  if (o.hot) for (const x of xs) line(g, `M${x} -20 V${-L}`, 'rgba(255,120,40,.4)', 13);
  for (const x of xs) { line(g, `M${x} -12 V${-L}`, K, 7.4); line(g, `M${x} -14 V${-L + 1}`, bar, 3.4); }
  const w = -xs[0] + 6; both(g, B(-w, -L + 6, w * 2, 8, 3), o.boom ? O : '#5d6f9c', K, 2.4); both(g, B(-w, -38, w * 2, 7, 3), '#5d6f9c', K, 2.3); if (o.boom) for (const x of xs) flat(g, E(x, -L - 1, 2 + +o.boom), O);
  both(g, B(-14, -21, 28, 36, 8), f, K, 2.8, 1.3); both(g, E(0, -1, 8), o.el === 'volt' ? V : o.el === 'orbit' ? Y1 : o.el === 'toss' ? '#5fe0d0' : o.el === 'anti' ? '#ff3fd2' : o.pierce || o.el === 'ice' ? C : R, K, 2.3); flat(g, E(-2.4, -3.4, 2.4), 'rgba(255,255,255,.8)'); if (o.bounce) both(g, star(0, -1, 6, 5), '#fff', K, 1.4, 0); if (o.crit) { line(g, E(0, -46, 6.5), R, 3); line(g, 'M0 -55 V-37 M-9 -46 H9', R, 2.2); } both(g, B(12, -8, 11, 17, 3), G, K, 2.2); line(g, 'M15 -4 h5 M15 1 h5 M15 6 h5', Y1, 2);
}
// the foot the machines share; gold at the third level
const base = (g, big) => { both(g, B(-24, -9, 48, 11, 5), big ? Y1 : '#5d6f9c', K, 2.6); for (const x of [-15, -5, 5, 15]) flat(g, E(x, -3.4, 2.4), K); };
// a drop of antimatter: black, in a bright rim; a pillar of light; one thrown head over heels
const drop = (g, x, y, r) => { flat(g, star(x, y, r * 1.75, 9, 0.68), K); flat(g, star(x, y, r * 1.5, 9, 0.68), '#ff3fd2'); flat(g, E(x, y, r * 1.06), '#fff'); flat(g, E(x, y, r * 0.84), '#1c0a33'); flat(g, E(x - r * 0.3, y - r * 0.32, r * 0.2), '#ff9df2'); };
export const MEN = {
  // o.el: the way paints his suit, at its third level (o.top) it burns on his back; o.quick: a second tank; o.pod: so many rockets are ready; o.nuke: big ones
  // o.arm: what he carries when the blow is ready
  gun(g, o = {}) {
    const T = TINT[o.el], f = T ? T[0] : '#7d98c9'; turn(g, 0, 0, 0, () => {
      if (o.top) for (const [x, y, r, k] of [[-31, -46, -0.5, 1], [-20, -62, -0.2, 1.25], [24, -52, 0.5, 1]]) turn(g, x, y, r, () => (o.el === 'fire' ? fire(g, 19, 36, x) : o.el === 'ice' ? both(g, P('M0 -34 L8 -10 L4 4 H-4 L-8 -10Z'), ICE, K, 2.3) : o.el === 'orbit' ? both(g, star(0, -14, 13, 5, 0.46), Y1, K, 2.3) : o.el === 'toss' ? both(g, P('M0 -34 L12 -18 H5 V2 H-5 V-18 H-12Z'), '#5fe0d0', K, 2.3) : o.el === 'anti' ? drop(g, 0, -14, 9) : both(g, P('M4 -34 L-9 -12 H-1 L-4 4 L11 -17 H2Z'), Y1, K, 2.2)), k);
      if (o.pod && o.arm && o.arm !== 'rocket') { turn(g, -26, -74, -0.16, () => ICON[o.arm](g), o.pod > 1 ? 1.15 : 0.95); both(g, B(-37, -58, 22, 16, 5), '#5d6f9c', K, 2.6); } else if (o.pod) turn(g, -25, -54, -0.24, () => { for (const x of o.pod > 1 ? [-8, 8] : [0]) turn(g, x, -28, 0, () => rocketShape(g, o.nuke ? O : R), (o.nuke ? 1.1 + 0.15 * o.nuke : 1.1) * (o.pod > 1 ? 0.8 : 1)); both(g, B(-12, -20, 24, 34, 6), '#5d6f9c', K, 2.6); line(g, 'M-7 -8 h14', Y1, 3.4); });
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
  dice: (g) => copter(g, '#6cc2f5', () => both(g, P('M-6 8 H6 L0 24Z'), ICE, K, 2)), dvolt: (g) => copter(g, '#a58cf0', () => turn(g, 0, 16, 0, () => bolt(g, 0.5))),
  dorbit: (g) => copter(g, '#f0b429', () => both(g, star(0, 16, 9, 5, 0.46), '#fff3b0', K, 2)), dtoss: (g) => copter(g, '#2fb6a8', () => both(g, P('M0 26 L8 15 H3 V8 H-3 V15 H-8Z'), '#c8fff2', K, 2)), danti: (g) => copter(g, '#6a45a0', () => drop(g, 0, 16, 7)),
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
// the marks of the arms: a beam of the laser, the place everything is drawn into, and those the blow falls upon
const ray = (g, d, w = 9) => { line(g, d, K, w + 7); line(g, d, '#ff4f8a', w + 2); line(g, d, '#fff', w * 0.45); };
const well = (g, r) => { for (let i = 0; i < 3; i++) turn(g, 0, 0, i * PI * 2 / 3, () => both(g, P(`M${-r * 0.3} ${-r} H${r * 0.3} L0 ${-r * 0.48}Z`), '#c9b5ff', K, 1.8, 0)); both(g, E(0, 0, r * 0.44), '#2a1650', K, 2.4, 0); line(g, E(0, 0, r * 0.44), '#d9a8ff', 3); };
const gob = (g, x, y, k = 0.62, r = 0, i = 0) => at(g, x, y, (q) => FOE.goblin(q, 0, i % 3, 0), k, r);
const more = (g) => { both(g, E(37, -30, 11), Y1, K, 2.6); line(g, 'M31 -30 H43 M37 -36 V-24', K, 4); };
// a toothed disc, a front of air, a long bolt out of the rails
const disc = (g, r = 19) => { const l = []; for (let i = 0; i < 10; i++) { const a = i * PI / 5; l.push(`${cos(a) * r} ${sin(a) * r}`, `${cos(a + 0.42) * r * 0.74} ${sin(a + 0.42) * r * 0.74}`); } both(g, P(`M${l.join(' L')}Z`), '#d6deee', K, 2.6, 0); both(g, E(0, 0, r * 0.42), O, K, 2.2, 0); flat(g, E(0, 0, r * 0.14), K); };
const gust = (g, k = 1) => turn(g, 0, 0, 0, () => { both(g, P('M-24 17 Q-23 -16 4 -20 Q24 -22 24 -2 Q17 -11 9 -7 Q0 -2 7 7 Q13 14 25 17Z'), '#5fd3f2', K, 2.8, 1.4); line(g, 'M-15 11 Q-13 -9 5 -13 Q12 -14 17 -11', '#fff', 4); line(g, 'M-6 12 Q-6 1 0 -3', '#d9f8ff', 3); }, k);
const slug = (g, d, w = 9) => { line(g, d, K, w + 6); line(g, d, '#4f8cff', w); line(g, d, '#fff', w * 0.45); };
export const ICON = {
  disc, saw: (g) => disc(g, 20), wave: (g) => gust(g, 0.88), rail(g) { slug(g, 'M-15 17 L13 -13', 7); flat(g, star(13, -13, 12, 8, 0.4), '#fff'); }, swarm(g) { for (const [x, y] of [[-12, 6], [1, -6], [13, 7]]) at(g, x, y, missile, 0.62, 0.4); },
  gun(g) { for (const [x, y] of [[-10, 3], [0, -2], [10, 3]]) at(g, x, y, bullet, 0.86); }, rocket0: missile, rocket: (g) => at(g, 0, 0, missile, 1.05, 0.5),
  grav: (g) => well(g, 19), laser(g) { ray(g, 'M-20 0 H20', 7); flat(g, star(0, 0, 11, 8, 0.4), '#fff'); }, mix: (g) => { both(g, star(0, 1, 20), Y1, K, 2.6, 1.2); },
  frost: (g) => flake(g, 18), coil: (g) => bolt(g), oil: blot, void: hol, pylon: (g) => beam(g), turret: (g) => at(g, 0, 16, (q) => turret(q, 0.3), 0.92), fire: (g) => flame(g), ice, volt: (g) => bolt(g), orbit: (g) => { light(g, 0, 15, -20, 9); }, toss: (g) => { for (const x of [-9, 0, 9]) line(g, `M${x} 19 V${x ? 6 : 10}`, '#5fe0d0', 3.6); both(g, P('M0 -20 L16 -3 H7 V8 H-7 V-3 H-16Z'), '#5fe0d0', K, 2.6); }, anti: (g) => drop(g, 0, 0, 11), drone: (g) => at(g, 0, 15, MEN.drone, 0.9), field: (g) => at(g, 0, 15, keg, 0.98), hero: (g) => sight(g), wall: shield,
};
// a pillar of light that stands on the ground
const light = (g, x, y, top, w) => { flat(g, E(x, y, w * 1.9, w * 0.8), K); flat(g, E(x, y, w * 1.65, w * 0.62), '#ffc23a'); for (const [m, c] of [[1.3, K], [1, '#ffd34d'], [0.62, '#fff3a6'], [0.3, '#fff']]) flat(g, P(`M${x - w * m} ${top} H${x + w * m} V${y} A${w * m} ${w * m * 0.45} 0 0 1 ${x - w * m} ${y}Z`), c); };
const fly = (g, x, y, k, r, i, dx = 0, dy = 26) => { for (const q of [-8, 0, 8]) line(g, `M${x + q + dx * 0.4} ${y + 12} L${x + q + dx} ${y + 12 + dy}`, '#8ff0e2', 4); gob(g, x, y, k, r, i); };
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
  'way.orbit': gunArt({ el: 'orbit' }, (g, n) => { light(g, -33, 38, -48, 8 + n); light(g, 34, 30, -48, 7 + n); }),
  'way.toss': gunArt({ el: 'toss' }, (g, n) => { fly(g, -33, -14, 0.5 + 0.05 * n, 2.6, 0, 6); fly(g, 34, -22, 0.5 + 0.05 * n, -2.4, 1, -6); }),
  'way.anti': gunArt({ el: 'anti' }, (g, n) => { drop(g, -33, 4, 9 + n); drop(g, 34, -10, 10 + n); drop(g, -27, -30, 5 + n); }),
  'end.chain'(g) { const l = [[-34, 24, 15], [-12, 4, 18], [14, 16, 20], [34, -12, 23]]; line(g, 'M-34 24 L-12 4 L14 16 L34 -12', K, 9); line(g, 'M-34 24 L-12 4 L14 16 L34 -12', O, 4.6); for (const [x, y, r] of l) flash(g, x, y, r); },
  'end.nova'(g) { flat(g, star(0, 0, 47, 14, 0.7), K); flat(g, star(0, 0, 43, 14, 0.7), '#e8402f'); flat(g, star(0, 0, 34, 12, 0.66, 0.2), O); flat(g, star(0, 0, 24, 10, 0.64), Y1); flat(g, E(0, 0, 12), '#fff'); for (const [x, y, r, i] of [[-36, 28, -0.8, 0], [37, 24, 0.9, 1], [-34, -28, -2, 2]]) gob(g, x, y, 0.46, r, i); },
  'end.floe'(g) { flat(g, star(0, 4, 42, 12, 0.6), 'rgba(196,236,255,.9)'); for (let i = 0; i < 9; i++) { const a = i * PI * 2 / 9; at(g, cos(a) * 33, 4 + sin(a) * 30, ice, 0.9, a + PI / 2); } at(g, 0, 4, ice, 1.5); },
  'end.zero'(g) { gob(g, 0, 32, 1.05, 0, 0); both(g, P('M-27 36 L-29 -14 L-10 -30 L14 -26 L29 -10 L27 36Z'), 'rgba(170,226,255,.5)', '#e9f9ff', 3, 0); line(g, 'M-6 -30 L4 -8 L-6 4 L6 20 L0 36', K, 6); line(g, 'M-6 -30 L4 -8 L-6 4 L6 20 L0 36', '#fff', 3); at(g, 31, -27, (q) => flake(q, 13, '#fff')); at(g, -33, -30, (q) => flake(q, 9, '#fff')); },
  'end.net'(g) { const l = [[-36, -20], [-12, -32], [16, -22], [36, -2], [22, 24], [-8, 14], [-34, 26], [0, 38]], d = `M${l.map((p) => p.join(' ')).join(' L')}`; line(g, d, K, 9); line(g, d, '#fff08a', 5); line(g, 'M-36 -20 L-8 14 L16 -22', '#8f7bf0', 4); for (const [x, y] of l) both(g, E(x, y, 5.4), '#fff', K, 2, 0); },
  'end.clap'(g) { flat(g, E(0, 4, 42, 36), 'rgba(255,240,138,.75)'); line(g, E(0, 4, 42, 36), '#8f7bf0', 5); for (const a of [0.2, 1.3, 2.4, 3.6, 4.8]) line(g, `M${cos(a) * 14} ${4 + sin(a) * 12} l${cos(a + 0.6) * 13} ${sin(a + 0.6) * 12} l${cos(a - 0.4) * 15} ${sin(a - 0.4) * 13}`, V, 4.4); at(g, 0, 2, (q) => bolt(q), 1.7); },
  'end.pillar'(g) { light(g, 0, 34, -48, 24); for (const [x, y, r, i] of [[-39, 26, -0.6, 0], [39, 28, 0.7, 1]]) gob(g, x, y, 0.5, r, i); },
  'end.salvo'(g) { for (const [x, y] of [[-36, 14], [36, 14], [-18, 26], [18, 26], [0, 38]]) light(g, x, y, -48, 7); },
  'end.bomb'(g) { flash(g, 16, -16, 32); fly(g, 12, -10, 0.72, 2.5, 0, -22, 30); },
  'end.domino'(g) { fly(g, -28, 14, 0.56, 1, 0, -6, 20); fly(g, 2, -6, 0.56, 2, 1, -6, 24); fly(g, 30, -24, 0.56, 2.8, 2, -6, 28); for (const [x, y] of [[-14, 6], [17, -13]]) both(g, star(x, y, 8, 7, 0.45), '#fff', K, 2, 0); },
  'end.flare'(g) { line(g, E(0, 2, 40, 35), K, 9); line(g, E(0, 2, 40, 35), '#ff3fd2', 5); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.2; line(g, `M${cos(a) * 21} ${2 + sin(a) * 19} L${cos(a) * 33} ${2 + sin(a) * 29}`, '#fff', 4.4); } drop(g, 0, 2, 13); },
  'end.hunger'(g) { drop(g, 0, -4, 25); for (const [x, y, r, i] of [[-35, 28, 0.7, 0], [35, 28, -0.7, 1], [0, 42, 0, 2]]) gob(g, x, y, 0.5, r, i); },
  'gun.twin': gunArt({ twin: 1 }, (g) => { for (const x of [-34, 34]) { shotAt(g, x, -20, x * 0.008); shotAt(g, x, 8, x * 0.008); } }),
  'gun.spin': gunArt({ spin: 1 }, (g) => { for (const [x, y] of [[-34, -26], [-28, -2], [34, -26], [28, -2], [-38, 22], [38, 22]]) shotAt(g, x, y, 0, 0.8); }),
  'gun.pierce': gunArt({ pierce: 1 }, (g) => { for (const x of [-33, 33]) { at(g, x, -4, shield, 0.85); line(g, `M${x} 28 V-36`, '#0f9fb2', 7); line(g, `M${x} 28 V-36`, '#c9fbff', 3); } }),
  'gun.boom': gunArt({ boom: 1 }, (g, n) => { const k = 0.8 + 0.2 * n; flash(g, -33, -16, 17 * k); flash(g, 34, -4, 14 * k); flash(g, 30, -32, 10 * k); }),
  'gun.bounce'(g) { line(g, 'M-44 38 L-20 -20 L10 16 L38 -30', K, 9); line(g, 'M-44 38 L-20 -20 L10 16 L38 -30', Y1, 5); for (const [x, y] of [[-20, -20], [10, 16]]) flash(g, x, y, 17); shotAt(g, 38, -30, 0.55, 1.2); },
  'gun.crit'(g) { flash(g, 0, 0, 40); at(g, 0, 0, sight, 1.75); },
  'arm.gun'(g) { line(g, 'M0 44 V-44', 'rgba(255,150,50,.5)', 34); for (const [x, y, i] of [[-1, -14, 0], [2, 10, 1], [-2, 34, 2]]) gob(g, x, y, 0.62, 0, i); for (const [x, y] of [[0, -34], [-9, -4], [9, -12], [-9, 24], [9, 18], [0, 42]]) shotAt(g, x, y, 0, 0.95); gob(g, -37, 20, 0.5, 0, 1); gob(g, 38, 6, 0.5, 0, 2); },
  'arm.rocket'(g) { flash(g, 0, 16, 34); for (const [x, y, r, i] of [[-34, 8, -0.7, 0], [35, 6, 0.7, 1], [-22, 42, -0.4, 2], [25, 42, 0.5, 0]]) gob(g, x, y, 0.58, r, i); at(g, 2, -8, missile, 1.55, PI + 0.25); },
  'arm.grav'(g) { for (const [x, y] of [[-34, -22], [34, -20], [-36, 26], [36, 28]]) line(g, `M${x} ${y} L0 4`, 'rgba(143,91,240,.55)', 9); at(g, 0, 4, (q) => well(q, 30)); for (const [x, y, i] of [[-34, -8, 0], [34, -6, 1], [-32, 40, 2], [33, 41, 0]]) gob(g, x, y, 0.55, x > 0 ? -0.3 : 0.3, i); },
  'arm.laser'(g) { for (const [x, i] of [[-34, 0], [-11, 1], [12, 2], [35, 0]]) gob(g, x, 26, 0.68, 0, i); ray(g, 'M-47 17 H47', 5); for (const x of [-22, 24]) flat(g, star(x, 17, 11, 8, 0.4), '#fff'); },
  'arm.wave'(g) { for (const y of [-8, 10, 28]) line(g, `M-46 ${y} h${14 + (y & 4)}`, '#8fe6fb', 5); at(g, -5, 14, (q) => gust(q, 1.45)); for (const [x, y, r, i] of [[33, -22, 0.9, 0], [36, 14, 0.5, 1], [2, -34, 1.3, 2]]) gob(g, x, y, 0.56, r, i); },
  'arm.saw'(g) { const d = 'M-46 34 L-24 0 L2 22 L22 -8'; line(g, d, 'rgba(255,140,40,.6)', 13); line(g, d, '#ffd34d', 6); for (const [x, y, r, i] of [[-26, 14, -0.3, 0], [2, 38, 0.2, 1], [37, 32, 0, 2]]) gob(g, x, y, 0.6, r, i); at(g, 24, -14, disc, 1.15, 0.2); },
  'arm.rail'(g) { slug(g, 'M-40 40 L8 -10', 11); for (const a of [-1.25, -0.85, -0.45, -0.05]) line(g, `M${10 + cos(a) * 20} ${-12 + sin(a) * 20} l${cos(a) * 20} ${sin(a) * 20}`, '#4f8cff', 5); at(g, 14, 16, (q) => FOE.troll(q, 0, 0, 0), 0.52); flat(g, star(8, -10, 17, 9, 0.4), '#fff'); gob(g, -32, 2, 0.42, 0, 1); },
  'arm.swarm'(g) { for (const [x, y, i] of [[-34, 40, 0], [-11, 42, 1], [12, 40, 2], [35, 42, 0]]) gob(g, x, y, 0.52, 0, i); for (const [x, y, r] of [[-36, -8, 0.2], [-16, -24, 0.1], [4, -6, 0], [22, -26, -0.1], [38, -8, -0.2]]) at(g, x, y, missile, 0.78, PI + r); },
  'mix.wave'(g) { flash(g, -30, 24, 17); at(g, 0, 12, (q) => gust(q, 1.1)); gob(g, 33, 24, 0.56, 0.6, 0); gob(g, 14, -26, 0.5, 1.1, 1); more(g); },
  'mix.saw'(g) { flash(g, -30, 20, 17); const d = 'M-30 20 L-6 -8 L18 22'; line(g, d, 'rgba(255,140,40,.6)', 12); line(g, d, '#ffd34d', 5); gob(g, -6, 8, 0.56, 0, 1); gob(g, 34, 40, 0.5, 0, 2); at(g, 19, 14, disc, 0.95); more(g); },
  'mix.rail'(g) { at(g, 0, 40, (q) => FOE.troll(q, 0, 0, 0), 0.62); slug(g, 'M-44 38 L4 0', 8); flat(g, star(4, 0, 16, 9, 0.4), '#fff'); more(g); },
  'mix.swarm'(g) { for (const [x, y, i] of [[-30, 38, 0], [0, 42, 1], [30, 38, 2]]) { gob(g, x, y, 0.56, 0, i); } flash(g, 0, 24, 11); for (const [x, r] of [[-28, 0.15], [0, 0], [27, -0.15]]) at(g, x, -4, missile, 0.8, PI + r); more(g); },
  'blow.ram'(g, n) { flash(g, 0, 0, 22 + n * 5); gob(g, -21, 16, 0.78, -0.35, 0); gob(g, 21, 16, 0.78, 0.35, 1); if (n > 1) for (const x of [-26, 26]) both(g, star(x, -26, 8), Y1, K, 2); },
  'blow.back'(g, n) { const d = 'M-40 14 Q0 -34 36 2'; line(g, d, 'rgba(255,140,40,.6)', 12); line(g, d, '#ffd34d', 5); const b = 'M34 20 Q0 48 -32 28'; line(g, b, K, 8); line(g, b, '#fff', 3.6); line(g, 'M-20 21 L-33 28 L-22 38', K, 8); line(g, 'M-20 21 L-33 28 L-22 38', '#fff', 3.6); at(g, 26, -8, disc, 0.95 + n * 0.12); if (n > 2) at(g, -26, -16, disc, 0.8); },
  'blow.shrap'(g, n) { flash(g, 0, 30, 20); for (let i = 0; i < 3 + n * 2; i++) { const a = -PI / 2 + (i / (2 + n * 2) - 0.5) * 2; slug(g, `M${cos(a) * 24} ${30 + sin(a) * 24} L${cos(a) * 62} ${30 + sin(a) * 62}`, 5); } },
  'blow.flock'(g, n) { for (const [x, y, r] of [[0, -20, 0], [-25, -4, -0.25], [25, -4, 0.25], [-12, 22, -0.1], [13, 22, 0.1], [-37, 24, -0.35], [37, 24, 0.35]].slice(0, 3 + n * 2 - (n > 2 ? 2 : 0))) at(g, x, y, missile, 0.8, r); },
  'mix.gun'(g) { for (const a of [-0.7, 0, 0.7]) { turn(g, 0, 44, a, () => { line(g, 'M0 -8 V-84', O, 8); line(g, 'M0 -8 V-84', '#fff', 3); }); } for (const [x, y, i] of [[-24, 14, 0], [0, 4, 1], [24, 14, 2]]) gob(g, x, y, 0.55, 0, i); more(g); },
  'mix.rocket'(g) { flash(g, 0, 8, 40); for (const [x, y, i] of [[-15, 24, 0], [15, 24, 1], [0, 38, 2]]) gob(g, x, y, 0.58, x * 0.02, i); at(g, 0, -20, missile, 1.15, PI + 0.2); more(g); },
  'mix.grav'(g) { for (const [x, y] of [[-34, -14], [34, 10], [-30, 34]]) line(g, `M${x} ${y} L4 6`, 'rgba(143,91,240,.55)', 9); for (const [x, y, i] of [[-10, 18, 0], [14, 20, 1], [2, 34, 2]]) gob(g, x, y, 0.55, 0, i); at(g, 2, -14, (q) => well(q, 21)); more(g); },
  'mix.laser'(g) { for (const [x, y, i] of [[-32, 26, 0], [0, 26, 1], [32, 26, 2]]) gob(g, x, y, 0.62, 0, i); flash(g, 0, 18, 15); ray(g, 'M-47 18 H47', 4); more(g); },
  'mix.pure'(g) { rays(g, 'rgba(255,170,50,.7)'); both(g, star(0, 2, 34), Y1, K, 3.4, 1.4); line(g, 'M-9 10 L0 -2 L9 10 M-9 -2 L0 -14 L9 -2', K, 5.4); },
  'blow.wide'(g, n) { const r = 20 + n * 4; flat(g, E(0, 2, r + 14, r + 10), 'rgba(255,170,50,.35)'); line(g, E(0, 2, r, r), K, 7); line(g, E(0, 2, r, r), Y1, 3.4); for (let i = 0; i < 4; i++) turn(g, 0, 2, i * PI / 2, () => both(g, P(`M-8 ${-r + 3} H8 L0 ${-r - 13}Z`), O, K, 2.4)); },
  'blow.again'(g, n) { const l = [[-24, 20], [22, -14], [28, 28], [-22, -26]].slice(0, 1 + n); l.forEach(([x, y], i) => { flash(g, x, y, i ? 17 : 23); }); line(g, 'M-10 8 Q-2 -14 8 -12', K, 8); line(g, 'M-10 8 Q-2 -14 8 -12', '#fff', 3.6); },
  'blow.trail'(g, n) { both(g, E(0, 34, 46, 10), '#d9481f', K, 2.6, 0); for (const [x, h] of [[-34, 38], [-12, 50], [12, 46], [34, 40]]) at(g, x, 36, (q) => fire(q, 24, h * (0.8 + n * 0.1), x)); at(g, -22, -26, ice, 0.8, -0.2); at(g, 24, -26, (q) => bolt(q), 0.75, 0.2); },
  'blow.burst'(g, n) { for (const x of [-36, -26, 26, 36]) for (let i = 0; i < 3; i++) shotAt(g, x, -24 + i * 25 + (Math.abs(x) > 30 ? 8 : 0), 0, 0.72 + n * 0.05); at(g, 0, 32, (q) => gat(q, { hot: 1 }), 1.02); },
  'blow.split'(g) { at(g, 0, -12, missile, 1.3); for (const a of [-1, -0.5, 0.5, 1]) at(g, a * 36, 22 - (1 - Math.abs(a)) * -14, missile, 0.66, PI + a * -0.7); },
  'blow.hole'(g, n) { hole(g, 0, 8, 30 + n * 4, 0.4, 0.62, n > 2 ? 1 : 0); gob(g, -34, -10, 0.5, 0.5, 0); gob(g, 34, -12, 0.5, -0.5, 1); },
  'blow.cross'(g, n) { if (n > 2) ray(g, 'M-34 -34 L34 34 M34 -34 L-34 34', 5); ray(g, n > 1 ? 'M0 -44 V44' : 'M0 -26 V30', 9); ray(g, 'M-46 2 H46', 9); flat(g, star(0, 2, 19, 8, 0.4), '#fff'); },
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
  'gold.orbit'(g) { for (const [x, y] of [[-38, 24], [-22, 36], [22, 36], [38, 24]]) light(g, x, y, -48, 7); own('pylon', 1)(g); },
  'gold.toss'(g) { fly(g, -34, 0, 0.5, 2.4, 0, 8, 30); fly(g, 35, -6, 0.5, -2.4, 1, -8, 30); fly(g, -20, -32, 0.42, 2, 2, 5, 24); own('turret', 1)(g); },
  'gold.anti'(g) { drop(g, -35, 2, 10); drop(g, 35, -4, 12); drop(g, -29, -32, 6); drop(g, 30, 32, 6); own('void', 1)(g); },
  'gold.gun'(g) { for (const a of [-0.6, 0.6]) for (let i = 0; i < 3; i++) shotAt(g, sin(a) * (34 + i * 17), 34 - cos(a) * (34 + i * 17), a, 0.95); at(g, 0, 32, (q) => gat(q, { gold: 1, spin: 2 }), 1.05); },
  'gold.ray'(g) { for (const a of [-0.9, -0.45, 0.45, 0.9]) turn(g, 0, 26, a, () => { line(g, 'M0 0 V-72', '#0f9fb2', 13); line(g, 'M0 0 V-72', '#9ff3ff', 8); line(g, 'M0 0 V-72', '#fff', 3); }); own('pylon', 1)(g); },
  'gold.rain'(g) { hole(g, 0, 26, 24, 0.4, 0.5, 1); for (const [x, y, k] of [[-34, -8, 0.9], [-12, 6, 1.1], [14, -16, 1.05], [36, 6, 0.9]]) at(g, x, y, (q) => { turn(q, 0, 11, PI, () => fire(q, 10, 16, 0)); rocketShape(q, Y1); }, k, PI + 0.35); },
};
export function art(g, id, n = 1) { const p = id.split('.')[1]; if (n > 2 || /^(gold|end)/.test(id)) rays(g); return ART[id] ? ART[id](g, n) : own(p, n > 2 ? 1 : 0)(g, n); }
