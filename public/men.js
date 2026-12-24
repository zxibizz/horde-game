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
// the gun he holds, its muzzle up; it turns on its own. o.k: which of the four; its second step (o.twin, o.spin) and what its branch has made of it are seen here; gold, hot
export const PLASMA = ['#0f7a63', '#3fe6b0', '#d9fff0'];
const grip = (g, f) => { both(g, B(-14, -21, 28, 36, 8), f, K, 2.8, 1.3); both(g, B(12, -8, 11, 17, 3), G, K, 2.2); line(g, 'M15 -4 h5 M15 1 h5 M15 6 h5', Y1, 2); }, eye = (g, c) => { both(g, E(0, -1, 8), c, K, 2.3); flat(g, E(-2.4, -3.4, 2.4), 'rgba(255,255,255,.8)'); }, tube = (g, x, w, l, c = '#d6deee') => { both(g, B(x - w / 2, -l, w, l - 12, 3), c, K, 2.6, 1.2); };
const GUN = {
  auto(g, o, f) {
    const bar = o.hot ? '#ff7a3a' : o.sway ? '#8ff0ff' : '#d6deee', L = (o.gold ? 60 : 52) + (o.sway || 0) * 5 - (o.near ? 6 : 0), n = o.gold ? 5 : 3 + (o.twin ? 1 : 0) + (o.near > 1 ? 1 : 0), xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * (n > 4 ? 6 : 7)), w = -xs[0] + 6;
    if (o.hot) for (const x of xs) line(g, `M${x} -20 V${-L}`, 'rgba(255,120,40,.4)', 13); for (const x of xs) { line(g, `M${x} -12 V${-L}`, K, 7.4); line(g, `M${x} -14 V${-L + 1}`, bar, 3.4); }
    both(g, B(-w, -L + 6, w * 2, 8, 3), o.boom ? O : '#5d6f9c', K, 2.4); both(g, B(-w, -38, w * 2, 7, 3), '#5d6f9c', K, 2.3); if (o.boom) for (const x of xs) flat(g, E(x, -L - 1, 2 + o.boom), O); grip(g, f); eye(g, o.sway ? C : R);
  },
  // two wide barrels side by side, three on the wall; heavy rings at the muzzle for the one that throws back
  scatter(g, o, f) {
    const n = o.wall ? 3 : 2, w = o.wall ? 11 : 13; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w + 1); tube(g, x, w, 48); flat(g, E(x, -47, w * 0.32, 2.6), K); } const s = (n * (w + 1)) / 2 + 3; both(g, B(-s, -33, s * 2, 9, 3), '#b8733a', K, 2.4); if (o.kick) both(g, B(-s - 2, -53, s * 2 + 4, 8 + o.kick, 3), O, K, 2.4);
    if (o.spin) for (const q of [-1, 1]) both(g, B(q * (s + 3) - 3, -30, 6, 15, 2), R, K, 1.8, 0); grip(g, f); eye(g, Y1); if (o.bounce) both(g, star(0, -1, 6, 5), '#fff', K, 1.4, 0);
  },
  // a short fat tube; three of them for the quick fire
  mortar(g, o, f) {
    const q = o.quake ? 3 + o.quake * 2 : 0, one = (x, w, l) => { tube(g, x, w, l, '#8d9bc4'); both(g, B(x - w / 2 - 3, -l - 4, w + 6, 9, 3), o.quake ? R : '#5d6f9c', K, 2.4); flat(g, E(x, -l - 1, w * 0.34, 2.8), K); if (o.split) line(g, `M${x - w / 2 + 3} ${-l + 14} h${w - 6}`, Y1, 4); };
    if (o.volley) { one(-13, 13, 36); one(13, 13, 36); } one(0, (o.volley ? 16 : 24) + q, 44 + q / 2); if (o.spin) line(g, 'M-18 -8 V-28 M18 -8 V-28', Y1, 4); grip(g, f); eye(g, O);
  },
  // two prongs and a glowing clot held between them
  plasma(g, o, f) {
    const r = 9 + (o.huge || 0) * 1.8, w = r + 5; for (const s of [-1, 1]) { const d = `M${s * 9} -16 L${s * w} -34 L${s * (w - 1)} -52 L${s * (w - 7)} -60`; line(g, d, K, 9.4); line(g, d, '#d6deee', 4.8); } both(g, B(-12, -28, 24, 9, 3), '#5d6f9c', K, 2.3); if (o.spin) both(g, B(-9, -36, 18, 7, 3), '#5d6f9c', K, 2);
    flat(g, E(0, -46, r * 1.5), 'rgba(63,230,176,.4)'); clot(g, 0, -46, r, o.over); if (o.splinter) for (const [x, y] of [[-6, -64], [7, -66]]) clot(g, x, y, 3.4); grip(g, f); eye(g, PLASMA[1]);
  },
};
export function clot(g, x, y, r, hot = 0) { flat(g, E(x, y, r + 2), PLASMA[0]); flat(g, E(x, y, r), hot ? '#ffb347' : PLASMA[1]); flat(g, E(x, y, r * 0.62), PLASMA[2]); flat(g, E(x - r * 0.2, y - r * 0.2, r * 0.3), '#fff'); }
export function gat(g, o = {}) { GUN[o.k || 'auto'](g, o, o.gold ? Y1 : '#7d98c9'); }
// the foot the machines share; gold at the third level
const base = (g, big) => { both(g, B(-24, -9, 48, 11, 5), big ? Y1 : '#5d6f9c', K, 2.6); for (const x of [-15, -5, 5, 15]) flat(g, E(x, -3.4, 2.4), K); };
export const MEN = {
  // o.quick: a second tank; o.pod: so many rockets are ready; o.nuke: big ones; o.gold: a crown
  // o.arm: what he carries when the blow is ready
  gun(g, o = {}) {
    const f = '#7d98c9'; turn(g, 0, 0, 0, () => {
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
  // on III they dive: such a one is red, angry and has a rocket under it
  drone: (g, big) => copter(g, big ? '#ff7a5a' : '#c3d0ea', () => { if (big) turn(g, 0, 12, PI, () => rocketShape(g), 0.55); else limb(g, 'M0 8 V17', '#d6deee', 3.4); }, big),
  // the flamer: a tank of fuel with a mortar that throws canisters
  oil(g, big) { base(g, big); both(g, B(-20, -42, 40, 34, 11), '#e2562f', K, 2.9, 1.5); both(g, E(0, -25, 12.5), '#fff3c8', K, 2.2, 0); turn(g, 0, -15, 0, () => fire(g, 14, 20, 0)); line(g, 'M-17 -42 Q-28 -56 -12 -60', K, 7); line(g, 'M-17 -42 Q-28 -56 -12 -60', big ? Y1 : '#7d98c9', 3); turn(g, 3, -44, 0.36, () => { both(g, B(-11, -38, 22, 40, 5), '#7d98c9', K, 2.8, 1.4); both(g, B(-14, -43, 28, 10, 4), big ? Y1 : '#5d6f9c', K, 2.6); both(g, E(0, -46, 9, 7), '#e2562f', K, 2.3); }); },
  // a cannon of cold: a frosted barrel, a coil and a flask of the blue
  frost(g, big) { base(g, big); turn(g, 0, -8, 0, () => { turn(g, 0, 8, 0, () => { both(g, P('M-16 -8 L-10 -32 H10 L16 -8Z'), '#7d98c9', K, 2.7, 1.3); both(g, B(-27, -44, 14, 32, 6), '#bfeaff', K, 2.5, 1.3); line(g, 'M-27 -34 h14', K, 2); turn(g, -20, -24, 0, () => flake(g, 6)); turn(g, 0, -38, 0.42, () => { both(g, B(-13, -14, 26, 28, 9), '#4da6ea', K, 2.8, 1.4); both(g, P('M-9 -14 L-7 -46 H7 L9 -14Z'), '#e4f7ff', K, 2.7, 1.3); for (const y of [-22, -31, -40]) both(g, B(-11, y - 3, 22, 6, 3), big ? Y1 : '#4da6ea', K, 2); both(g, P('M-9 -46 L-13 -58 H13 L9 -46Z'), '#4da6ea', K, 2.6); for (const x of [-7, 0, 7]) both(g, P(`M${x - 3.4} -58 L${x} ${-70 - (x ? 0 : 6)} L${x + 3.4} -58Z`), '#dff6ff', K, 1.8, 0); both(g, E(0, 0, 6), '#fff', K, 2, 0); turn(g, 0, 0, 0, () => flake(g, 5)); }); }); }, 0.85); },
  // a generator of weight: a small black hole held between two horns
  void(g, big, t = 0.4) { base(g, big); both(g, P('M-14 -8 L-9 -26 H9 L14 -8Z'), '#5d6f9c', K, 2.7, 1.3); both(g, E(0, -18, 5), '#b49cff', K, 2, 0); for (const s of [-1, 1]) { const d = `M${s * 7} -26 Q${s * 33} -32 ${s * 29} -60 Q${s * 27} -74 ${s * 15} -80`; line(g, d, K, 12.6); line(g, d, big ? Y1 : '#7d98c9', 7); both(g, E(s * 14, -80, 5.6), '#b49cff', K, 2.2); } hole(g, 0, -56, 17, t, 1, big); line(g, E(0, -56, 27, 8, -0.3), K, 5); line(g, E(0, -56, 27, 8, -0.3), '#e6dcff', 2.4); },
};
export const keg = (g) => { both(g, B(-13, -30, 26, 30, 6), R, K, 2.5); line(g, 'M-13 -23 H13 M-13 -7 H13', K, 2); flat(g, P('M0 -22 q8 8 3 13 q-7 2 -7 -4 q3 0 4 -9Z'), Y1); };
export function turret(g, a, big) { for (const d of ['M0 -16 L-13 1', 'M0 -16 L13 1']) limb(g, d, '#7d98c9', 2.6); turn(g, 0, -20, a, () => { for (const x of [-4.4, 4.4]) { line(g, `M${x} -2 V-28`, K, 6); line(g, `M${x} -5 V-27`, '#d6deee', 2.6); } both(g, B(-8, -19, 16, 4.5, 2), '#5d6f9c', K, 1.8, 0); }); both(g, E(0, -20, 11.5), big ? Y1 : '#7d98c9', K, 2.5); both(g, E(0, -20, 4.6), R, K, 1.7, 0); }
// the faces of the blows and of the cards
export const flake = (g, r, c = '#4f9fe0') => { for (let i = 0; i < 6; i++) turn(g, 0, 0, i * PI / 3, () => line(g, `M0 0 V${-r} M${-r * 0.24} ${-r * 0.85} L0 ${-r * 0.6} L${r * 0.24} ${-r * 0.85}`, c, r * 0.17)); };
const bullet = (g) => { both(g, P('M-5 11 V-4 Q-5 -14 0 -18 Q5 -14 5 -4 V11Z'), Y1, K, 2.2); line(g, 'M-5 6 H5', K, 2); };
const at = (g, x, y, f, k = 1, r = 0) => turn(g, x, y, r, () => f(g), k), shield = (g) => { both(g, P('M-13 -14 Q0 -20 13 -14 V2 Q10 13 0 18 Q-10 13 -13 2Z'), BL, K, 2.4); flat(g, star(0, -1, 7), '#fff'); }, flame = (g) => at(g, 0, 15, (q) => fire(q, 24, 34, 0)), hol = (g) => hole(g, 0, 0, 17, 0.4, 1, 0);
const beam = (g, w = 9) => { line(g, 'M-14 15 L14 -15', '#0f9fb2', w + 4); line(g, 'M-14 15 L14 -15', '#9ff3ff', w); line(g, 'M-14 15 L14 -15', '#fff', w * 0.4); };
const missile = (g) => { turn(g, 0, 11, PI, () => fire(g, 10, 14, 0)); rocketShape(g); };
export const mine = (g, big) => { for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) turn(g, 0, 0, a, () => line(g, 'M0 -8 V-17', K, 5)); both(g, P('M-17 6 Q-17 -12 0 -12 Q17 -12 17 6Z'), big ? '#e8402f' : '#5d6f9c', K, 2.6); both(g, E(0, -4, 4.4), big ? Y1 : R, K, 1.8, 0); };
// the marks of the arms: a beam of the laser, the place everything is drawn into, and those the blow falls upon
const ray = (g, d, w = 9) => { line(g, d, K, w + 7); line(g, d, '#ff4f8a', w + 2); line(g, d, '#fff', w * 0.45); };
const well = (g, r) => { for (let i = 0; i < 3; i++) turn(g, 0, 0, i * PI * 2 / 3, () => both(g, P(`M${-r * 0.3} ${-r} H${r * 0.3} L0 ${-r * 0.48}Z`), '#c9b5ff', K, 1.8, 0)); both(g, E(0, 0, r * 0.44), '#2a1650', K, 2.4, 0); line(g, E(0, 0, r * 0.44), '#d9a8ff', 3); };
// a toothed disc, a front of air, a long bolt out of the rails
const disc = (g, r = 19) => { const l = []; for (let i = 0; i < 10; i++) { const a = i * PI / 5; l.push(`${cos(a) * r} ${sin(a) * r}`, `${cos(a + 0.42) * r * 0.74} ${sin(a + 0.42) * r * 0.74}`); } both(g, P(`M${l.join(' L')}Z`), '#d6deee', K, 2.6, 0); both(g, E(0, 0, r * 0.42), O, K, 2.2, 0); flat(g, E(0, 0, r * 0.14), K); };
const gust = (g, k = 1) => turn(g, 0, 0, 0, () => { both(g, P('M-24 17 Q-23 -16 4 -20 Q24 -22 24 -2 Q17 -11 9 -7 Q0 -2 7 7 Q13 14 25 17Z'), '#5fd3f2', K, 2.8, 1.4); line(g, 'M-15 11 Q-13 -9 5 -13 Q12 -14 17 -11', '#fff', 4); line(g, 'M-6 12 Q-6 1 0 -3', '#d9f8ff', 3); }, k);
const slug = (g, d, w = 9) => { line(g, d, K, w + 6); line(g, d, '#4f8cff', w); line(g, d, '#fff', w * 0.45); };
export const ICON = {
  disc, saw: (g) => disc(g, 20), wave: (g) => gust(g, 0.88), rail(g) { slug(g, 'M-15 17 L13 -13', 7); flat(g, star(13, -13, 12, 8, 0.4), '#fff'); }, swarm(g) { for (const [x, y] of [[-12, 6], [1, -6], [13, 7]]) at(g, x, y, missile, 0.62, 0.4); },
  gun(g) { for (const [x, y] of [[-10, 3], [0, -2], [10, 3]]) at(g, x, y, bullet, 0.86); }, rocket0: missile, rocket: (g) => at(g, 0, 0, missile, 1.05, 0.5),
  grav: (g) => well(g, 19), laser(g) { ray(g, 'M-20 0 H20', 7); flat(g, star(0, 0, 11, 8, 0.4), '#fff'); }, mix: (g) => { both(g, star(0, 1, 20), Y1, K, 2.6, 1.2); },
  frost: (g) => flake(g, 18), coil: (g) => bolt(g), oil: (g) => flame(g), void: hol, pylon: (g) => beam(g), turret: (g) => at(g, 0, 16, (q) => turret(q, 0.3), 0.92), fire: (g) => flame(g), drone: (g) => at(g, 0, 15, MEN.drone, 0.9), field: (g) => at(g, 0, 15, keg, 0.98), wall: shield,
};
