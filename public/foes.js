// The horde. FOE[k](g, a, v, p): a — the phase of the step, v — the variant, p — plates of armour left on a big one.
// Every kind has a colour and an outline of its own, so that one knows who is coming before one sees the face.
import { E, B, P, flat, line, limb, wob, star, turn, both, sin, cos, max, abs, PI } from './pen.js';
export const K = '#2b2d4a', R = '#f0503c', O = '#ff8f2b', Y1 = '#ffd23f', G = '#56b45d', BL = '#3f8fe8', V = '#9a6be0', C = '#19c3d6', GR = '#7ed957', G2 = '#a9b6dc', WD = '#a86f3d';
const step = (a, s) => [sin(a + s) * 5, -max(0, cos(a + s)) * 6];
// two short legs with shoes
const legs = (g, a, w, y, c, shoe, k = 1) => { for (const s of [PI, 0]) { const [dx, dy] = step(a, s), X = s ? -w : w; limb(g, `M${X * 0.8} ${y} L${X + dx * k} ${-5 * k + dy * k}`, c, 5.4 * k); both(g, E(X + dx * k + 1.5 * k, -3.6 * k + dy * k, 7.2 * k, 4.5 * k), shoe, K, 2.2); } };
const trunk = (y0, y1, a, b) => P(`M${-a} ${y0} Q0 ${y0 - 4} ${a} ${y0} Q${b + 3} ${(y0 + y1) / 2} ${b} ${y1} Q0 ${y1 + 4} ${-b} ${y1} Q${-b - 3} ${(y0 + y1) / 2} ${-a} ${y0}Z`);
const arm = (g, d, c, [x, y], skin, w = 5) => { limb(g, d, c, w); both(g, E(x, y, w * 0.95), skin, K, 2); };
export const ears = (g, X, Y, r, f, inn = '#f3a0a0') => { for (const s of [-1, 1]) { both(g, P(`M${X + s * r * 0.7} ${Y - r * 0.5} Q${X + s * r * 1.5} ${Y - r * 1.05} ${X + s * r * 2.05} ${Y - r * 0.75} Q${X + s * r * 1.6} ${Y + r * 0.1} ${X + s * r * 0.75} ${Y + r * 0.35}Z`), f, K, 2.2); line(g, `M${X + s * r * 0.95} ${Y - r * 0.25} L${X + s * r * 1.55} ${Y - r * 0.58}`, inn, r * 0.2); } };
// a cross face: eyes, brows, a grin with teeth
export const mug = (g, X, Y, r, eye = '#fffbe0', o = {}) => {
  for (const s of [-1, 1]) { both(g, E(X + s * r * 0.42, Y - r * 0.04, r * 0.31, r * 0.34), eye, K, 1.5, 0); flat(g, E(X + s * r * 0.34, Y + r * 0.04, r * 0.14, r * 0.18), K); line(g, `M${X + s * r * 0.86} ${Y - r * 0.58} L${X + s * r * 0.14} ${Y - r * 0.26}`, K, r * 0.2); }
  if (o.nose) both(g, E(X, Y + r * 0.24, r * 0.2, r * 0.15), o.nose, K, 1.5, 0);
  const y = Y + r * 0.52; both(g, P(`M${X - r * 0.46} ${y - r * 0.06} Q${X} ${y + r * 0.1} ${X + r * 0.46} ${y - r * 0.06} Q${X + r * 0.3} ${y + r * 0.36} ${X} ${y + r * 0.34} Q${X - r * 0.3} ${y + r * 0.36} ${X - r * 0.46} ${y - r * 0.06}Z`), '#6b2740', K, 1.6, 0);
  for (const s of [-1, 1]) flat(g, P(`M${X + s * r * 0.34} ${y} l${-s * r * 0.2} ${r * 0.03} l${s * r * 0.08} ${r * 0.22}Z`), '#fff');
};
const skull = (g, X, Y, r, f) => both(g, P(`M${X} ${Y - r} Q${X + r * 1.12} ${Y - r} ${X + r * 1.1} ${Y + r * 0.1} Q${X + r * 0.9} ${Y + r * 0.95} ${X} ${Y + r} Q${X - r * 0.9} ${Y + r * 0.95} ${X - r * 1.1} ${Y + r * 0.1} Q${X - r * 1.12} ${Y - r} ${X} ${Y - r}Z`), f, K, 2.5);
export const crown = (g, y, k = 1) => turn(g, 0, y, 0, () => { both(g, P('M-24 0 L-29 -26 L-12 -13 L0 -32 L12 -13 L29 -26 L24 0 Q0 7 -24 0Z'), Y1, K, 2.8); both(g, E(0, -7, 5), R, K, 1.8, 0); for (const s of [-1, 1]) { flat(g, E(s * 14, -5, 3), C); both(g, E(s * 29, -27, 3.6), '#fff3b0', K, 1.8, 0); } }, k);
const dome = (g, r, h) => { both(g, P(`M${-r} 0 Q${-r} ${-h} 0 ${-h} Q${r} ${-h} ${r} 0Z`), 'rgba(196,240,255,.26)', K, 2.5, 0); line(g, `M${-r * 0.62} ${-h * 0.45} Q${-r * 0.5} ${-h * 0.8} ${-r * 0.12} ${-h * 0.84}`, '#fff', 2.8); };

export const FOE = {
  goblin(g, a, v) {
    const f = ['#7fcf4e', '#a5d64a', '#5fbd58'][v], cl = ['#8a5a34', '#c8553d', '#5b6b8c'][v], y = -abs(sin(a)) * 2, s = sin(a) * 3; legs(g, a, 6, -9, f, '#5b3a26');
    turn(g, 0, y, 0, () => {
      arm(g, `M-9 -19 L-15 ${-12 + s}`, f, [-16, -11 + s], f); both(g, trunk(-22, -7, 8.5, 10.5), cl, K, 2.4); line(g, 'M-10 -10 Q0 -7 10 -10', K, 3); flat(g, B(-3, -11, 6, 4, 1), Y1);
      if (v === 0) { line(g, `M16 ${2 - s} V${-44 - s}`, K, 5.4); line(g, `M16 ${1 - s} V${-43 - s}`, '#c98d55', 2.4); both(g, P(`M10 ${-43 - s} L16 ${-59 - s} L22 ${-43 - s} Q16 ${-39 - s} 10 ${-43 - s}Z`), '#e6ebf5', K, 2.1); }
      if (v === 2) turn(g, 16, -13 - s, 0.5, () => { both(g, P('M-2.6 5 L-5 -20 Q0 -28 6 -20 L2.6 5Z'), WD, K, 2.2); for (const [x, q] of [[-5, -16], [5, -20], [4, -10]]) flat(g, E(x, q, 2.2), '#e6ebf5'); });
      arm(g, `M9 -19 L15 ${-13 - s}`, f, [16, -12 - s], f);
      ears(g, 0, -34, 13, f); skull(g, 0, -34, 13, f); mug(g, 0, -33, 13, '#fff6b8', { nose: f });
      if (v === 1) { both(g, P('M-15 -37 Q-15 -54 0 -54 Q15 -54 15 -37 Q0 -43 -15 -37Z'), '#b9c2d6', K, 2.3); for (const s2 of [-1, 1]) both(g, P(`M${s2 * 13} -46 Q${s2 * 22} -48 ${s2 * 21} -58 Q${s2 * 15} -55 ${s2 * 10} -51Z`), '#fff3d6', K, 1.9); }
    });
  },
  // a hog under a masked rider: long, low and red
  runner(g, a) {
    const f = '#e0705a', y = -abs(sin(a)) * 3; for (const [X, s] of [[-14, 0], [-7, 2.2], [8, PI], [15, PI + 2.2]]) { const dx = sin(a + s) * 7, dy = -max(0, cos(a + s)) * 6; limb(g, `M${X} ${-12 + y} L${X + dx} ${-3 + dy}`, '#b84f45', 4.6); }
    turn(g, 0, y, sin(a) * 0.05, () => {
      line(g, 'M-20 -22 q-8 -2 -6 -9', K, 3.4); both(g, wob(0, -19, 21, 10, 0.04, 1, 0.66), f, K, 2.6); line(g, 'M-12 -31 l-3 -6 M-6 -32 l-1 -7 M0 -32 l2 -6', '#7c2f35', 3.4);
      const m = '#4f3f7d'; both(g, P('M-14 -30 Q-3 -48 7 -30 Q-3 -25 -14 -30Z'), m, K, 2.3); turn(g, -3, -47, 0, () => { ears(g, 0, 0, 11, '#7fcf4e'); skull(g, 0, 0, 11, '#7fcf4e'); mug(g, 0, 0, 11, '#fff6b8'); both(g, P('M-13 -1 Q-12 -13 0 -13 Q12 -13 13 -1 Q0 -8 -13 -1Z'), m, K, 2); line(g, 'M-12 -4 q-8 2 -10 9', m, 4); });
      both(g, E(19, -17, 11, 10), f, K, 2.5); both(g, P('M12 -25 L10 -34 L19 -27Z'), f, K, 2); both(g, E(27, -14, 5, 5.6), '#ffb8a6', K, 2); flat(g, E(26, -15, 1.1, 1.8), K); flat(g, E(29, -14, 1.1, 1.8), K); flat(g, E(19, -20, 2.4), K); line(g, 'M14 -25 L22 -23', K, 2.4); both(g, P('M20 -8 Q29 -4 30 -14 Q25 -9 21 -11Z'), '#fff', K, 1.7, 0);
    });
  },
  // small saucers: violet, with a pink pilot under glass
  saucer(g, a) { turn(g, 0, -24, sin(a) * 0.14, () => { flat(g, P('M-9 8 H9 L15 24 H-15Z'), 'rgba(255,240,150,.4)'); both(g, E(0, -9, 9, 9), '#ff8fc6', K, 2); for (const s of [-1, 1]) flat(g, E(s * 3.6, -9, 2.3, 3.6, -s * 0.4), K); line(g, 'M-3 -17 l-3 -6 M3 -17 l3 -6', K, 2); dome(g, 14, 22); both(g, P('M-28 0 Q-18 -8 0 -8 Q18 -8 28 0 Q16 11 0 11 Q-16 11 -28 0Z'), V, K, 2.6); for (const X of [-17, -6, 6, 17]) both(g, E(X, 2, 2.9), X * sin(a) > 0 ? Y1 : '#fff', K, 1.3, 0); }); },
  bomber(g, a) {
    const f = '#ffab3d', y = -abs(sin(a)) * 2; legs(g, a, 6, -9, f, '#8a3b24'); turn(g, 0, y, 0, () => {
      both(g, trunk(-21, -7, 8, 10), '#8a3b24', K, 2.4); line(g, 'M-10 -10 Q0 -7 10 -10', Y1, 2.6); skull(g, 0, -31, 12, f); for (const s of [-1, 1]) both(g, P(`M${s * 8} -40 Q${s * 15} -44 ${s * 14} -51 Q${s * 5} -48 ${s * 4} -42Z`), '#fff3d6', K, 1.9); mug(g, 0, -30, 12);
      both(g, E(0, -58, 17), '#474b66', K, 2.7, 1.6); flat(g, E(-6, -65, 5, 3.6, -0.6), '#9aa0c0'); line(g, 'M-6 -53 h12 M-6 -49 l12 -8 M6 -49 l-12 -8', '#fff', 0.1); both(g, B(4, -78, 8, 7, 2), '#8d93a8', K, 2); line(g, 'M9 -79 q3 -9 10 -7', '#c98d55', 2.8); flat(g, star(21, -86, 9, 6, 0.5), Y1); flat(g, star(21, -86, 5, 6, 0.5), R);
      for (const s of [-1, 1]) { limb(g, `M${s * 9} -18 Q${s * 20} -28 ${s * 15} -46`, f, 4.6); both(g, E(s * 14, -48, 5), f, K, 2); }
    });
  },
  // a wall on legs: blue, and all shield
  shield(g, a) {
    const y = -abs(sin(a)) * 1.6; legs(g, a, 8, -9, '#52608c', '#39426a', 1.1); turn(g, 0, y, 0, () => {
      both(g, trunk(-28, -8, 13, 14), '#7284b8', K, 2.6); skull(g, 0, -45, 13, '#f0b98d'); mug(g, 0, -45, 13); both(g, P('M-16 -45 Q-17 -64 0 -64 Q17 -64 16 -45 Q0 -56 -16 -45Z'), '#c3cde3', K, 2.5); both(g, P('M-3 -62 Q-7 -78 10 -80 Q5 -71 12 -65 Q6 -65 3 -61Z'), R, K, 2.2);
      const s = sin(a * 2) * 1; both(g, P(`M-22 ${-32 + s} Q0 ${-39 + s} 22 ${-32 + s} V${-12 + s} Q18 ${4 + s} 0 ${9 + s} Q-18 ${4 + s} -22 ${-12 + s}Z`), BL, K, 3, 1.3); line(g, P(`M-16 ${-27 + s} Q0 ${-32 + s} 16 ${-27 + s} V${-12 + s} Q13 ${s} 0 ${3 + s} Q-13 ${s} -16 ${-12 + s}Z`), '#bfe0ff', 2.2); both(g, star(0, -14 + s, 9), Y1, K, 1.9); for (const X of [-18, 18]) flat(g, E(X, -29 + s, 1.8), '#fff');
    });
  },
  mole(g, a) {
    for (const s of [-1, 1]) both(g, E(s * 12 + sin(a) * 3 * s, -3 - max(0, sin(a) * s) * 4, 8, 5), '#f0b59a', K, 2.1); both(g, P('M-19 -14 Q-20 -40 0 -41 Q20 -40 19 -14 Q14 -2 0 -2 Q-14 -2 -19 -14Z'), '#8a6250', K, 2.7, 1.3); both(g, E(0, -13, 12, 9), '#d2aa8c', K, 1.6, 0);
    for (const s of [-1, 1]) { const y = -18 + sin(a + s) * 4; both(g, E(s * 21, y, 7, 8), '#f0b59a', K, 2.1); line(g, `M${s * 25} ${y + 2} l${s * 6} 5 M${s * 22} ${y + 5} l${s * 4} 7`, '#fff3d6', 3); }
    both(g, P('M-17 -36 Q0 -52 17 -36 L15 -30 Q0 -37 -15 -30Z'), Y1, K, 2.4); both(g, E(0, -42, 5.5, 5), '#fff8c8', K, 2); for (const s of [-1, 1]) { both(g, E(s * 7.4, -27, 6.4), '#b5ecff', K, 2.2, 0); flat(g, E(s * 6.4, -26, 2.6), K); } line(g, 'M-15 -34 L-3 -30 M15 -34 L3 -30', K, 3);
    both(g, P('M-9 -20 H9 L0 5Z'), '#d5dcee', K, 2.4); const q = (a % 1) * 4; line(g, `M-7 ${-17 + q} L5 -19 M-5 ${-11 + q} L3 -13`, K, 1.7);
  },
  // the drummer of the lot: a red robe and a flag seen from afar
  banner(g, a) {
    const f = '#7fcf4e', w = sin(a) * 4, y = -abs(sin(a)) * 2; legs(g, a, 6, -8, f, '#5b3a26'); turn(g, 0, y, 0, () => {
      line(g, 'M20 4 V-96', K, 7); line(g, 'M20 3 V-95', '#c98d55', 3.4); both(g, E(20, -99, 5), Y1, K, 2); both(g, P(`M21 -94 Q40 ${-102 + w} 62 ${-91 - w} L54 -77 L63 ${-62 - w} Q40 ${-71 + w} 21 -60Z`), R, K, 2.8, 1.2); both(g, star(39, -79, 9), Y1, K, 1.9);
      both(g, P('M-9 -25 Q0 -29 9 -25 L15 -3 Q0 3 -15 -3Z'), R, K, 2.5); line(g, 'M-13 -6 Q0 0 13 -6', Y1, 3); arm(g, `M-9 -21 L-16 ${-14 + w * 0.5}`, R, [-17, -13 + w * 0.5], f); arm(g, 'M9 -21 L19 -25', R, [20, -26], f);
      ears(g, 0, -38, 13, f); skull(g, 0, -38, 13, f); mug(g, 0, -37, 13, '#fff6b8', { nose: f }); both(g, P('M-15 -42 Q-13 -58 0 -58 Q13 -58 15 -42 Q0 -49 -15 -42Z'), R, K, 2.3); both(g, P('M-3 -57 L0 -71 L5 -57Z'), Y1, K, 1.9);
    });
  },
  // the mother ship: magenta, twice as wide as anybody
  hive(g, a) {
    const y = sin(a) * 3, f = '#e0559f'; turn(g, 0, -38 + y, sin(a) * 0.05, () => {
      flat(g, P('M-16 12 H16 L27 36 H-27Z'), 'rgba(150,255,140,.42)'); both(g, P('M0 -8 Q-19 -20 -13 -32 Q0 -44 13 -32 Q19 -20 0 -8Z'), '#a9e887', K, 2.3); both(g, E(0, -24, 7.5), '#fff', K, 1.8, 0); flat(g, E(0, -23, 3.6), K); for (const X of [-20, 20]) { both(g, E(X, -13, 7, 8.5), '#a9e887', K, 2); for (const s of [-1, 1]) flat(g, E(X + s * 2.8, -13, 1.6, 2.8), K); } dome(g, 32, 47);
      both(g, P('M-54 0 Q-34 -14 0 -14 Q34 -14 54 0 Q34 20 0 20 Q-34 20 -54 0Z'), f, K, 3.2, 1.5); both(g, P('M-34 9 Q0 18 34 9 Q20 22 0 22 Q-20 22 -34 9Z'), '#8f3480', K, 2.4); for (const X of [-40, -20, 0, 20, 40]) both(g, E(X, 3 - abs(X) * 0.08, 4.4), X * sin(a) > 0 ? Y1 : '#fff', K, 1.6, 0);
    });
  },
  // the troll: a blue hill in armour; the plates come off one by one
  troll(g, a, v, p = 2) {
    const s = sin(a), f = '#6fb0e6'; for (const d of [PI, 0]) { const X = d ? -15 : 15, dx = sin(a + d) * 6, dy = -max(0, cos(a + d)) * 7; limb(g, `M${X * 0.9} -26 L${X + dx} ${-9 + dy}`, f, 13); both(g, P(`M${X + dx - 12} ${dy} V${-7 + dy} Q${X + dx} ${-15 + dy} ${X + dx + 13} ${-6 + dy} V${dy}Z`), '#4a5f86', K, 2.5); }
    const sw = s * 5; limb(g, `M-24 -60 Q-42 -52 -37 ${-30 + sw}`, f, 12); both(g, E(-37, -26 + sw, 9.5, 9), f, K, 2.6);
    both(g, P('M-24 -66 Q0 -76 24 -66 Q38 -44 26 -22 Q0 -13 -26 -22 Q-38 -44 -24 -66Z'), f, K, 3, 1.5); both(g, E(0, -36, 18, 15), '#b7dcf7', K, 1.4, 0); both(g, P('M-27 -25 Q0 -16 27 -25 L22 -11 L11 -16 L0 -8 L-11 -16 L-22 -11Z'), WD, K, 2.6);
    if (p > 0) { both(g, P('M-22 -62 Q0 -70 22 -62 L20 -36 Q0 -26 -20 -36Z'), '#b9c4da', K, 2.8, 1.3); line(g, 'M0 -65 V-31', K, 2); for (const [X, Y] of [[-15, -57], [15, -57], [-14, -40], [14, -40]]) flat(g, E(X, Y, 2.2), K); }
    turn(g, 0, 0, 0, () => { limb(g, 'M24 -60 Q42 -58 41 -72', f, 12); turn(g, 42, -74, 0.2 + s * 0.06, () => { both(g, P('M-5 12 L-11 -36 Q0 -50 11 -36 L5 12Z'), WD, K, 2.8); for (const [x, y] of [[-10, -28], [10, -32], [-8, -14], [8, -16]]) both(g, P(`M${x} ${y - 4} l${x > 0 ? 9 : -9} 3 l${x > 0 ? -9 : 9} 5Z`), '#e6ebf5', K, 1.8, 0); }); both(g, E(41, -72, 9), f, K, 2.6); });
    ears(g, 0, -84, 19, f); skull(g, 0, -84, 21, f); mug(g, 0, -84, 21, '#ffe9a0', { nose: '#5a96cf' }); if (v === 1) both(g, P('M-7 -103 Q-2 -122 4 -104 Q12 -120 12 -101 Q3 -106 -7 -103Z'), R, K, 2.3);
    if (p > 1) { both(g, P('M-23 -88 Q-24 -113 0 -113 Q24 -113 23 -88 Q0 -99 -23 -88Z'), '#b9c4da', K, 2.8, 1.3); for (const q of [-1, 1]) both(g, P(`M${q * 17} -104 Q${q * 34} -108 ${q * 31} -127 Q${q * 21} -118 ${q * 9} -112Z`), '#fff3d6', K, 2.3); }
    if (p > 0) for (const q of [-1, 1]) both(g, P(`M${q * 14} -68 Q${q * 32} -78 ${q * 37} -55 Q${q * 26} -53 ${q * 15} -57Z`), '#8fa0c4', K, 2.5);
  },
  // the king: a violet troll with a cloak and a crown; three plates
  boss(g, a, v, p = 3) {
    const s = sin(a), f = '#a06ad8'; both(g, P(`M-28 -84 Q-62 -40 ${-50 + s * 4} -4 L-24 -12 L0 -3 L24 -12 L${50 + s * 4} -4 Q62 -40 28 -84Z`), '#c43350', K, 3, 1.5);
    for (const d of [PI, 0]) { const X = d ? -18 : 18, dx = sin(a + d) * 6, dy = -max(0, cos(a + d)) * 6; limb(g, `M${X * 0.9} -30 L${X + dx} ${-11 + dy}`, f, 16); both(g, P(`M${X + dx - 15} ${dy} V${-9 + dy} Q${X + dx} ${-19 + dy} ${X + dx + 16} ${-8 + dy} V${dy}Z`), '#3d3166', K, 2.8); }
    limb(g, `M-29 -72 Q-52 -62 -47 ${-36 + s * 5}`, f, 15); both(g, E(-47, -31 + s * 5, 12, 11), f, K, 2.9);
    both(g, P('M-29 -80 Q0 -92 29 -80 Q46 -52 31 -26 Q0 -15 -31 -26 Q-46 -52 -29 -80Z'), f, K, 3.3, 1.6); both(g, E(0, -43, 22, 18), '#d9bdf5', K, 1.5, 0); both(g, P('M-32 -30 Q0 -19 32 -30 L28 -14 Q0 -4 -28 -14Z'), Y1, K, 2.8); both(g, E(0, -17, 9, 8), R, K, 2.3);
    if (p > 0) { both(g, P('M-27 -76 Q0 -86 27 -76 L25 -45 Q0 -32 -25 -45Z'), '#55608f', K, 3, 1.4); both(g, star(0, -58, 12), Y1, K, 2.2); }
    limb(g, 'M29 -72 Q52 -70 50 -88', f, 15); turn(g, 51, -90, 0.16 + s * 0.05, () => { line(g, 'M0 20 V-44', K, 10); line(g, 'M0 19 V-43', '#c98d55', 5); both(g, E(0, -50, 17), '#8d97b8', K, 3); for (let i = 0; i < 8; i++) turn(g, 0, -50, i * PI / 4, () => both(g, P('M-4 -15 L0 -26 L4 -15Z'), '#e6ebf5', K, 2, 0)); }); both(g, E(50, -88, 11), f, K, 2.9);
    if (p > 1) for (const q of [-1, 1]) { both(g, P(`M${q * 17} -82 Q${q * 42} -96 ${q * 48} -64 Q${q * 32} -60 ${q * 18} -68Z`), '#55608f', K, 2.8, 1.3); both(g, P(`M${q * 32} -84 L${q * 44} -100 L${q * 42} -78Z`), '#fff3d6', K, 2.2); }
    ears(g, 0, -104, 24, f); skull(g, 0, -104, 27, f); mug(g, 0, -104, 27, '#ffdf6a', { nose: '#8a52c4' }); if (p > 2) both(g, P('M-29 -112 Q0 -124 29 -112 L27 -101 Q0 -111 -27 -101Z'), '#55608f', K, 2.6); crown(g, -124, 1);
  },
};
FOE.dug = (g, a) => { for (const [x, y, r] of [[-14, -4, 10], [13, -4, 11], [0, -10, 13]]) both(g, wob(x, y, r, 8, 0.12, x + (a > PI ? 1 : 0), 0.7), '#9a6a48', K, 2.2); both(g, P(`M-7 -15 H7 L${sin(a * 3) * 1.5} -36Z`), '#d5dcee', K, 2.3); line(g, 'M-5 -20 L4 -22 M-3 -27 L3 -29', K, 1.7); };
export const TALL = { goblin: 50, runner: 58, saucer: 46, bomber: 88, shield: 68, mole: 46, banner: 70, hive: 88, troll: 122, boss: 152 };
export const HUE = { goblin: '#7fcf4e', runner: '#e0705a', saucer: '#9a6be0', bomber: '#ffab3d', shield: '#3f8fe8', mole: '#8a6250', banner: '#f0503c', hive: '#e0559f', troll: '#6fb0e6', boss: '#a06ad8' };
