// The horde, all of it from other worlds. FOE[k](g, a, v, p): a — the phase of the step, v — the variant, p — plates of armour left on a big one.
// Every kind has a colour and an outline of its own, so that one knows who is coming before one sees the face.
import { E, B, P, flat, line, limb, wob, turn, both, sin, cos, max, abs, PI } from './pen.js';
export const K = '#2b2d4a', R = '#f0503c', O = '#ff8f2b', Y1 = '#ffd23f', G = '#56b45d', BL = '#3f8fe8', V = '#9a6be0', C = '#19c3d6', GR = '#7ed957', G2 = '#a9b6dc';
const eye = (g, X, Y, r, c = '#fffbe0', p = K, dx = 0, dy = 0.12) => { both(g, E(X, Y, r), c, K, max(1.6, r * 0.22), 0); flat(g, E(X + dx * r, Y + dy * r, r * 0.34, r * 0.56), p); flat(g, E(X + dx * r - r * 0.24, Y - r * 0.32, r * 0.18), '#fff'); };
const teeth = (g, X, Y, w, h, n, c = '#fff', up = 1) => { for (let i = 0; i < n; i++) { const x = X - w / 2 + (i + 0.5) * w / n; flat(g, P(`M${x - w / n * 0.46} ${Y} h${w / n * 0.92} L${x} ${Y + h * up}Z`), c); } };
const maw = (g, X, Y, w, h) => { const p = P(`M${X - w} ${Y} Q${X} ${Y - h * 0.35} ${X + w} ${Y} Q${X + w * 0.8} ${Y + h} ${X} ${Y + h} Q${X - w * 0.8} ${Y + h} ${X - w} ${Y}Z`); both(g, p, '#5b1f45', K, 2, 0); g.save(); g.clip(p); flat(g, E(X, Y + h * 0.95, w * 0.5, h * 0.34), '#ff7d8f'); teeth(g, X, Y - h * 0.2, w * 1.7, h * 0.52, 5); teeth(g, X, Y + h * 1.02, w * 1.3, h * 0.36, 4, '#fff', -1); g.restore(); line(g, p, K, 2); };
const spots = (g, l, c) => { for (const [x, y, r] of l) flat(g, E(x, y, r, r * 0.8), c); };
const foot = (g, X, dx, dy, y, c, w = 5.4) => { limb(g, `M${X * 0.8} ${y} L${X + dx} ${-4 + dy}`, c, w); both(g, P(`M${X + dx - w * 1.2} ${dy} Q${X + dx - w} ${-w * 1.6 + dy} ${X + dx + 1} ${-w * 1.6 + dy} Q${X + dx + w * 1.8} ${-w * 1.4 + dy} ${X + dx + w * 1.8} ${dy}Z`), c, K, 2.1); };

const crown = (g, k) => { g.save(); g.scale(k, k); both(g, P('M-20 8 L-25 -14 L-11 -4 L0 -22 L11 -4 L25 -14 L20 8 Q0 14 -20 8Z'), Y1, K, 2.8, 1.3); for (const [X, Y, c] of [[-24, -15, R], [0, -23, '#19c3d6'], [24, -15, R]]) both(g, E(X, Y, 3.8), c, K, 1.8, 0); g.restore(); };

const wheel = (g, X, Y, r, a) => { both(g, E(X, Y, r), '#3b3a5c', K, 2.4, 1); flat(g, E(X, Y, r * 0.5), '#a9b6dc'); line(g, `M${X - cos(a) * r * 0.75} ${Y - sin(a) * r * 0.75} L${X + cos(a) * r * 0.75} ${Y + sin(a) * r * 0.75}`, '#a9b6dc', 2); };
// a heap of scrap: nuts, plates and pipes
const heap = (g, X, Y, w, n) => { both(g, wob(X, Y, w, 9, 0.12, n, 0.62), '#7a86a8', K, 2.4, 1.2); for (const [x, y, q] of [[-0.55, -0.2, 0.3], [0.5, -0.24, 0.34], [-0.02, -0.52, 0.38]]) { const p = new Path2D(); for (let i = 0; i < 6; i++) p.lineTo(X + (x + cos(i * PI / 3 + n) * q) * w, Y + (y + sin(i * PI / 3 + n) * q) * w); p.closePath(); both(g, p, '#ffc94a', K, 2, 1); flat(g, E(X + x * w, Y + y * w, q * w * 0.4), '#6b4a2a'); } };

export const FOE = {
  // the many: a mouth on two legs; one, three or stalked eyes
  goblin(g, a, v = 0) {
    const f = ['#7fd650', '#b7dc3f', '#3fc79a'][v], d = ['#4fae3a', '#8aae24', '#22967a'][v], y = -abs(sin(a)) * 2.4; for (const s of [PI, 0]) foot(g, s ? -8 : 8, sin(a + s) * 5, -max(0, cos(a + s)) * 6, -12, f);
    turn(g, 0, y, sin(a) * 0.05, () => {
      for (const s of [-1, 1]) { limb(g, `M${s * 14} -20 Q${s * 23} -20 ${s * 21} ${-11 + sin(a + s) * 3}`, f, 4); }
      if (v === 2) for (const s of [-1, 1]) { line(g, `M${s * 6} -36 Q${s * 9} -46 ${s * 11} -50`, K, 7); line(g, `M${s * 6} -34 Q${s * 9} -46 ${s * 11} -50`, f, 3); }
      if (v === 1) for (const [x, r] of [[-10, -0.5], [0, 0], [10, 0.5]]) turn(g, x, -38, r, () => both(g, P('M-4 3 L0 -11 L4 3Z'), '#ff8f5a', K, 2));
      both(g, P('M0 -42 Q18 -42 18 -23 Q18 -7 0 -7 Q-18 -7 -18 -23 Q-18 -42 0 -42Z'), f, K, 2.6, 1.3); spots(g, [[-12, -34, 2.6], [12, -15, 2.4], [13, -32, 1.8]], d);
      if (v === 0) { eye(g, 0, -30, 8); line(g, 'M-9.5 -37.5 Q0 -32.5 9.5 -37.5', K, 3.2); } else if (v === 1) { eye(g, -8, -31, 4.8); eye(g, 8, -31, 4.8); eye(g, 0, -34, 5.4); } else for (const s of [-1, 1]) eye(g, s * 11, -52, 6.6);
      maw(g, 0, v === 2 ? -27 : -21, v === 2 ? 13 : 11.5, v === 2 ? 15 : 10.5);
    });
  },
  // the fast one: low, four long legs, a pointed head
  runner(g, a) {
    const f = '#f2703f', d = '#b8402e', y = -abs(sin(a)) * 3;
    for (const [X, s, q] of [[-15, 0, -1], [13, PI, 1], [-7, 2.2, -1], [6, PI + 2.2, 1]]) { const dx = sin(a + s) * 8, dy = -max(0, cos(a + s)) * 6; line(g, `M${X * 0.7} ${-23 + y} L${X + q * 13 + dx * 0.4} ${-34 + y + dy * 0.4} L${X + q * 10 + dx} ${dy}`, K, 7.4); line(g, `M${X * 0.7} ${-23 + y} L${X + q * 13 + dx * 0.4} ${-34 + y + dy * 0.4} L${X + q * 10 + dx} ${dy}`, d, 3); }
    turn(g, 0, y, 0, () => { both(g, P('M-20 -36 Q-34 -46 -30 -56 Q-20 -48 -10 -38Z'), Y1, K, 2.2); both(g, E(-6, -29, 18, 12, -0.12), f, K, 2.6, 1.3); for (const x of [-16, -8, 0]) line(g, `M${x} -39 Q${x + 4} -30 ${x} -20`, d, 2.6);
      both(g, P('M2 -40 Q16 -52 30 -38 Q36 -30 33 -22 Q18 -14 6 -22Z'), f, K, 2.6, 1.2); eye(g, 13, -37, 5.2, Y1, K, 0.2); eye(g, 25, -36, 5.2, Y1, K, 0.2); line(g, 'M7 -44 L17 -40 M31 -43 L23 -40', K, 2.6); for (const s of [-1, 1]) both(g, P(`M${20 + s * 8} -25 Q${20 + s * 17} -15 ${20 + s * 5} -8 Q${20 + s * 8} -17 ${20 + s * 2} -21Z`), '#fff3d6', K, 2); });
  },
  // the flyer: a jellyfish that swims through the air
  saucer(g, a) {
    const f = '#b07bf2'; turn(g, 0, -28, sin(a) * 0.12, () => {
      for (const [x, k] of [[-13, 0], [-5, 1.4], [5, 2.6], [13, 4]]) { const s = sin(a * 2 + k) * 4, d = `M${x} 3 Q${x + s} 12 ${x - s * 0.6} 19 T${x + s} 30`; line(g, d, K, 6); line(g, d, x % 2 ? '#e6a8ff' : '#ff9ce0', 2.6); }
      both(g, P('M-23 4 Q-25 -26 0 -26 Q25 -26 23 4 Q17 -1 12 4 Q6 -1 0 4 Q-6 -1 -12 4 Q-17 -1 -23 4Z'), f, K, 2.6, 1.4); flat(g, E(-9, -17, 6, 4, -0.5), 'rgba(255,255,255,.6)'); spots(g, [[12, -18, 3], [17, -9, 2.2], [3, -22, 2]], '#ffb8f0'); for (const s of [-1, 1]) eye(g, s * 8.5, -7, 5.6, '#fff6b8'); line(g, 'M-15 -14 L-4 -11 M15 -14 L4 -11', K, 2.8);
    });
  },
  // the walking bomb: a glowing sac over small legs
  bomber(g, a) {
    const f = '#ffa53a', y = -abs(sin(a)) * 2, u = 1 + sin(a * 2) * 0.03; for (const s of [PI, 0]) foot(g, s ? -8 : 8, sin(a + s) * 5, -max(0, cos(a + s)) * 6, -12, '#c9592b');
    turn(g, 0, y, 0, () => { turn(g, 0, -52, 0, () => { flat(g, E(0, 0, 33), 'rgba(255,220,80,.3)'); both(g, wob(0, 0, 27, 9, 0.035, 1), '#ffd23f', K, 2.8, 1.6); flat(g, wob(2, 3, 16, 8, 0.08, 2), '#ff8f2b'); flat(g, wob(3, 4, 8, 7, 0.1, 1), '#fff6c8'); flat(g, E(-12, -13, 6, 4, -0.7), '#fff'); line(g, 'M-24 9 Q-14 4 -12 14 M24 6 Q15 2 14 12 M-4 -26 Q-2 -18 -8 -15', '#c9592b', 2.4); }, u);
      both(g, P('M0 -34 Q18 -33 17 -19 Q16 -6 0 -6 Q-16 -6 -17 -19 Q-18 -33 0 -34Z'), '#e87434', K, 2.6, 1.2); for (const s of [-1, 1]) { eye(g, s * 7, -23, 5); line(g, `M${s * 14} -31 L${s * 3} -27`, K, 2.8); } both(g, E(0, -12, 4.4, 3.6), '#5b1f45', K, 1.8, 0); });
  },
  // the wall: a blue beetle behind its own shell
  shield(g, a) {
    const f = '#4d7ddb', y = -abs(sin(a)) * 1.6; for (const s of [-1, 1]) for (const q of [0, 1]) { const dy = -max(0, cos(a + q * PI + (s > 0 ? PI : 0))) * 4, X = s * (14 + q * 8); line(g, `M${s * 10} -14 L${X} ${-9 + dy} L${X + s * 2} ${dy}`, K, 8); line(g, `M${s * 10} -14 L${X} ${-9 + dy} L${X + s * 2} ${dy}`, '#34508f', 3.6); }
    turn(g, 0, y, 0, () => { for (const s of [-1, 1]) { line(g, `M${s * 5} -58 Q${s * 10} -72 ${s * 19} -70`, K, 5); both(g, E(s * 20, -70, 3.6), Y1, K, 1.8, 0); } both(g, E(0, -47, 15, 14), '#6fb4f2', K, 2.6, 1.2); for (const s of [-1, 1]) { eye(g, s * 6.4, -49, 5.2, Y1); line(g, `M${s * 14} -57 L${s * 2} -53`, K, 3); }
      const s = sin(a * 2); both(g, P(`M0 ${-42 + s} Q25 ${-43 + s} 27 ${-20 + s} Q26 ${3 + s} 0 ${7 + s} Q-26 ${3 + s} -27 ${-20 + s} Q-25 ${-43 + s} 0 ${-42 + s}Z`), f, K, 3, 1.6); line(g, `M0 ${-41 + s} V${5 + s} M-25 ${-26 + s} Q0 ${-34 + s} 25 ${-26 + s} M-25 ${-10 + s} Q0 ${-18 + s} 25 ${-10 + s}`, '#2f559f', 2.6); line(g, `M-19 ${-31 + s} Q-14 ${-37 + s} -6 ${-38 + s}`, '#bfe0ff', 3.4); for (const q of [-1, 1]) for (const [x, Y] of [[25, -30], [27, -12]]) both(g, P(`M${q * x} ${Y - 5 + s} L${q * (x + 11)} ${Y - 3 + s} L${q * x} ${Y + 5 + s}Z`), '#fff3d6', K, 2); });
  },
  // the digger: a worm with a round mouth
  mole(g, a) {
    const f = '#c9785a', l = '#f0b08a', w = sin(a) * 2; both(g, E(0, -2, 21, 6), '#6e4a34', K, 2.2, 0); for (const [x, y, r, q] of [[-3 - w, -9, 17, 11], [-1, -19, 17.5, 11], [2 + w, -30, 17, 11]]) both(g, E(x, y, r, q), f, K, 2.5, 1.2); for (const s of [-1, 1]) for (const y of [-12, -24]) both(g, P(`M${s * 15} ${y - 4} L${s * 26} ${y + 2} L${s * 15} ${y + 4}Z`), '#fff3d6', K, 2);
    turn(g, 3 + w, -42, 0, () => { for (let i = 0; i < 5; i++) turn(g, 0, 0, i * PI * 0.4, () => both(g, P('M-9 -10 Q0 -27 9 -10Z'), l, K, 2.2)); both(g, E(0, 0, 16), f, K, 2.6, 1.1); both(g, E(0, 0, 11.5), '#5b1f45', K, 2, 0); for (let i = 0; i < 9; i++) turn(g, 0, 0, i * PI / 4.5 + a / 3, () => flat(g, P('M-3 -11 L0 -4.6 L3 -11Z'), '#fff')); flat(g, E(0, 0, 3), '#ff7d8f'); });
  },
  // the mind that drives them on: a floating brain with a glow seen from afar
  banner(g, a) {
    const f = '#ff6f8f', q = sin(a) * 3; for (const [x, k] of [[-11, 0], [-4, 2], [4, 1], [11, 3]]) { const s = sin(a + k) * 4, d = `M${x} -28 Q${x * 1.5 + s} -14 ${x * 1.2 - s} -2`; line(g, d, K, 7); line(g, d, '#d8486a', 3); }
    turn(g, 0, -52 + q, 0, () => { for (const [r, o] of [[45, 0.16], [36, 0.24]]) flat(g, E(0, -4, r), `rgba(255,90,120,${o})`); for (const s of [-1, 1]) for (const [r, w] of [[33, 3.4], [41, 2.6]]) { const p = new Path2D(); p.arc(0, -6, r, s > 0 ? -0.7 : PI - 0.35, s > 0 ? 0.35 : PI + 0.7); line(g, p, '#fff', w); }
      both(g, P('M0 24 Q-15 24 -15 8 H15 Q15 24 0 24Z'), '#d8486a', K, 2.5); both(g, P('M-24 6 Q-32 -4 -24 -14 Q-24 -28 -10 -28 Q0 -36 10 -28 Q24 -28 24 -14 Q32 -4 24 6 Q14 14 0 11 Q-14 14 -24 6Z'), f, K, 2.8, 1.5); line(g, 'M0 -31 V-8 M-6 -25 Q-16 -24 -13 -15 Q-23 -14 -19 -5 M6 -25 Q16 -24 13 -15 Q23 -14 19 -5 M-6 -12 Q-10 -6 -14 -7 M6 -12 Q10 -6 14 -7', '#c23a5e', 2.8); eye(g, 0, 6, 8.6, '#fff6b8', '#c0205a'); line(g, 'M-10 -4 L-1 0 M10 -4 L1 0', K, 3); });
  },
  // the mother: a flying sac full of young ones
  hive(g, a) {
    const f = '#e0559f', w = sin(a * 3) * 0.3; turn(g, 0, -46 + sin(a) * 3, sin(a) * 0.04, () => {
      for (const s of [-1, 1]) for (const [r, l] of [[-0.5, 48], [0.12, 38]]) turn(g, s * 20, -16, s * (r + w), () => both(g, P(`M0 0 Q${s * l * 0.5} -22 ${s * l} -9 Q${s * l * 0.8} 10 0 7Z`), 'rgba(205,245,255,.8)', K, 2.3, 0));
      for (const x of [-18, -6, 6, 18]) { const s = sin(a + x) * 3, d = `M${x} 24 Q${x + s} 32 ${x * 1.1 - s} 40`; line(g, d, K, 6.4); line(g, d, f, 2.8); }
      both(g, P('M0 -22 Q34 -20 34 8 Q30 32 0 32 Q-30 32 -34 8 Q-34 -20 0 -22Z'), f, K, 3.2, 1.6); both(g, E(0, 11, 25, 15), '#ffc4e6', K, 2.2, 0); for (const [x, y, r] of [[-13, 10, 8], [1, 15, 8], [14, 9, 7.5], [0, 3, 6]]) { both(g, E(x, y, r), 'rgba(150,235,110,.95)', K, 1.8, 0); flat(g, E(x + sin(a + x) * 1.5, y, r * 0.34), K); flat(g, E(x - r * 0.3, y - r * 0.4, r * 0.24), '#fff'); }
      both(g, E(0, -27, 18, 14), f, K, 2.8, 1.2); for (const [x, y, r] of [[-9, -28, 5.4], [9, -28, 5.4], [0, -33, 5]]) eye(g, x, y, r, '#fff6b8'); for (const s of [-1, 1]) { both(g, P(`M${s * 4} -18 Q${s * 13} -14 ${s * 5} -5 Q${s * 6} -12 ${s * 1} -15Z`), '#fff3d6', K, 1.9); line(g, `M${s * 8} -39 Q${s * 11} -52 ${s * 21} -51`, K, 4.4); both(g, E(s * 22, -51, 3.8), GR, K, 1.8, 0); }
    });
  },
  // the two chiefs, a head taller than their kin. The overmind: two brains' worth of brain in a crown, two standards of light by its sides
  chief(g, a) {
    for (const s of [-1, 1]) turn(g, s * 50, -8 + sin(a + s) * 3, s * 0.1, () => { line(g, 'M0 0 V-92', K, 8); line(g, 'M0 0 V-92', '#b9a4ea', 3.6); const w = sin(a * 2 + s) * 4; both(g, P(`M${s * 3} -90 Q${s * 18} ${-96 + w} ${s * 33} ${-86 + w} L${s * 25} ${-70 + w} L${s * 33} ${-54 + w} Q${s * 17} ${-60 - w} ${s * 3} -54Z`), '#7a3fe0', K, 2.8, 1.3); both(g, E(s * 14, -72, 5), Y1, K, 1.8, 0); both(g, E(0, -95, 5), Y1, K, 2.2, 0); });
    g.save(); g.scale(1.42, 1.42); FOE.banner(g, a); g.restore(); turn(g, 0, -118 + sin(a) * 4.2, sin(a) * 0.03, () => crown(g, 1.25));
  },
  // the foremother: the sac has grown heavy, and what hangs under it is about to hatch
  queen(g, a) {
    for (const [x, y, r] of [[-30, -24, 11], [30, -24, 11], [-11, -13, 13], [12, -14, 12]]) { const s = sin(a + x) * 3; line(g, `M${x * 0.8} -50 L${x + s} ${y}`, K, 6); both(g, E(x + s, y, r, r * 1.15), '#c8f08a', K, 2.4, 0); flat(g, E(x + s, y + 1, r * 0.45, r * 0.55), '#5b9a2e'); flat(g, E(x + s - r * 0.35, y - r * 0.5, r * 0.22), '#fff'); }
    g.save(); g.translate(0, -26); g.scale(1.38, 1.38); FOE.hive(g, a); g.restore(); turn(g, 0, -150 + sin(a) * 4, sin(a) * 0.05, () => crown(g, 1.05));
  },
  // the convoy of a raid, v — the other way round: a cart of scrap, a hauler with a driver, a safe on wheels. p — the plates left on it
  cart(g, a, v = 0) {
    if (v) g.scale(-1, 1); const y = -abs(sin(a * 2)) * 1.6; turn(g, 0, y, 0, () => { heap(g, -2, -25, 15, 1); both(g, P('M-23 -27 H21 L16 -9 H-18Z'), '#a88be8', K, 2.6, 1.3); line(g, 'M-20 -21 H18', '#6d52b8', 2.6); line(g, 'M21 -22 L29 -18', K, 4.4); both(g, E(26, -24, 5), '#fff6b8', K, 2, 0); }); for (const x of [-12, 11]) wheel(g, x, -8, 8, a);
  },
  hauler(g, a, v = 0, p = 1) {
    if (v) g.scale(-1, 1); const y = -abs(sin(a * 2)) * 1.4; turn(g, 0, y, 0, () => { heap(g, -14, -45, 27, 2); both(g, P('M-46 -48 H16 V-14 H-42Z'), '#4aa3a8', K, 3, 1.5); line(g, 'M-30 -46 V-16 M-14 -46 V-16 M2 -46 V-16', '#2b7a82', 3); both(g, P('M16 -62 Q34 -64 41 -46 L46 -30 V-14 H16Z'), '#f08a4b', K, 3, 1.5); both(g, P('M21 -55 Q32 -56 36 -45 L38 -36 H21Z'), '#c9f6ff', K, 2.2, 0); eye(g, 29, -43, 5.6, Y1, K, 0.25); both(g, E(46, -23, 4.6), '#fff6b8', K, 2, 0); if (p > 0) { both(g, B(-44, -37, 58, 22, 4), '#8f9cc8', K, 2.8, 1.4); for (const x of [-38, 8]) for (const q of [-32, -20]) flat(g, E(x, q, 2.2), K); line(g, 'M-28 -19 L-18 -33 M-12 -19 L-2 -33', Y1, 4.4); } }); for (const x of [-34, -11, 30]) wheel(g, x, -10, 10, a);
  },
  vault(g, a, v = 0, p = 3) {
    if (v) g.scale(-1, 1); const y = -abs(sin(a * 2)) * 1.2; both(g, B(-58, -22, 116, 21, 10), '#4a4668', K, 3, 1); for (let i = 0; i < 5; i++) wheel(g, -44 + i * 22, -11, 8, a);
    turn(g, 0, y, 0, () => { both(g, B(-52, -88, 100, 68, 9), '#ffc94a', K, 3.4, 1.7); line(g, 'M-44 -80 H40 M-44 -28 H40', '#c98a1e', 3); both(g, E(-6, -54, 25), '#ffe08a', K, 3, 1.4); both(g, E(-6, -54, 16), '#d99a2b', K, 2.4, 1); for (let i = 0; i < 4; i++) turn(g, -6, -54, i * PI / 4 + a * 0.12, () => line(g, 'M-13 0 H13', K, 3.4)); flat(g, E(-6, -54, 4.4), Y1);
      both(g, E(48, -36, 6), '#fff6b8', K, 2.2, 0); both(g, P('M-14 -88 V-96 H6 V-88Z'), '#8f9cc8', K, 2.6); eye(g, -4, -101, 7, '#fff6b8', '#c0205a', 0.25);
      for (const [n, d] of [[1, B(-58, -92, 24, 76, 5)], [2, B(28, -92, 25, 76, 5)], [3, B(-36, -44, 66, 28, 5)]]) if (p >= n) { both(g, d, '#8391bb', K, 3, 1.5); const [X, Y] = [[-46, -54], [40, -54], [-3, -30]][n - 1]; line(g, n < 3 ? `M${X - 6} ${Y - 20} L${X + 6} ${Y - 8} M${X - 6} ${Y + 2} L${X + 6} ${Y + 14}` : `M${X - 20} ${Y + 7} L${X - 8} ${Y - 7} M${X + 4} ${Y + 7} L${X + 16} ${Y - 7}`, R, 5); } });
  },
  // the one of a duel: a fighter with a lone rider under glass and a gun at its belly
  ace(g, a) {
    turn(g, 0, -40, sin(a) * 0.07, () => {
      for (const s of [-1, 1]) { both(g, P(`M${s * 26} -6 L${s * 58} -26 L${s * 63} 4 L${s * 34} 14Z`), R, K, 3, 1.5); line(g, `M${s * 38} -7 L${s * 55} -14`, '#ffb09a', 3.4); both(g, B(s * 58 - 5, -14, 10, 34, 4), '#5d6f9c', K, 2.6, 1.2); flat(g, E(s * 58, 21, 4 + sin(a * 2) * 1, 6), '#8ff0ff'); }
      both(g, P('M-22 -14 Q-24 -52 0 -52 Q24 -52 22 -14Z'), 'rgba(170,240,255,.75)', K, 3, 1); both(g, E(0, -22, 14, 13), '#7fd650', K, 2.6, 1.2); eye(g, 0, -26, 8, '#fff6b8', '#c0205a'); line(g, 'M-11 -35 Q0 -28 11 -35', K, 3.6); both(g, P('M-15 -34 Q0 -46 15 -34 Q8 -40 0 -40 Q-8 -40 -15 -34Z'), R, K, 2); line(g, 'M-15 -40 Q-12 -48 -5 -49', '#fff', 3.2);
      both(g, P('M-42 -4 Q-38 -18 0 -18 Q38 -18 42 -4 Q36 16 0 18 Q-36 16 -42 -4Z'), '#4d4a78', K, 3.2, 1.7); for (const x of [-30, -15, 15, 30]) flat(g, E(x, -4 + abs(x) * 0.08, 3.4), Y1); both(g, P('M-9 10 H9 L6 27 H-6Z'), '#5d6f9c', K, 2.8, 1.2); both(g, E(0, 27, 7, 4.4), '#ff4f8a', K, 2.2, 0);
    });
  },
  // the brute: four arms and a hide of plates, which come off one by one
  troll(g, a, v = 0, p = 2) {
    const s = sin(a), f = ['#35b6b4', '#5a9be0'][v], d = ['#1f8488', '#3a6fb4'][v]; for (const q of [PI, 0]) { const X = q ? -16 : 16; foot(g, X, sin(a + q) * 6, -max(0, cos(a + q)) * 7, -28, f, 12); }
    for (const q of [-1, 1]) { limb(g, `M${q * 24} -44 Q${q * 42} -42 ${q * 36} ${-24 - q * s * 4}`, f, 9); for (const z of [-0.5, 0, 0.5]) turn(g, q * 36, -20 - q * s * 4, z, () => both(g, P('M-3 0 L0 11 L3 0Z'), '#fff3d6', K, 1.8, 0)); both(g, E(q * 36, -23 - q * s * 4, 7.4), f, K, 2.4); }
    both(g, P('M-26 -76 Q0 -88 26 -76 Q40 -50 27 -24 Q0 -13 -27 -24 Q-40 -50 -26 -76Z'), f, K, 3, 1.5); both(g, E(0, -38, 18, 17), '#bdf0e4', K, 1.5, 0); line(g, 'M-15 -44 Q0 -39 15 -44 M-16 -35 Q0 -30 16 -35 M-13 -27 Q0 -23 13 -27', d, 2.4);
    if (p > 0) { both(g, P('M-24 -72 Q0 -81 24 -72 L21 -45 L0 -34 L-21 -45Z'), '#6b5a8f', K, 2.8, 1.4); line(g, 'M0 -76 V-38 M-22 -60 Q0 -68 22 -60', K, 2); }
    for (const q of [-1, 1]) { const Y = -92 - q * s * 4; limb(g, `M${q * 25} -70 Q${q * 49} -70 ${q * 45} ${Y}`, f, 12); both(g, P(`M${q * 36} ${Y - 2} Q${q * 32} ${Y - 26} ${q * 46} ${Y - 30} Q${q * 42} ${Y - 14} ${q * 47} ${Y - 10} Q${q * 52} ${Y - 22} ${q * 60} ${Y - 22} Q${q * 62} ${Y - 2} ${q * 47} ${Y + 6}Z`), d, K, 2.8, 1.2); }
    if (p > 0) for (const q of [-1, 1]) both(g, P(`M${q * 14} -76 Q${q * 32} -88 ${q * 39} -64 Q${q * 27} -60 ${q * 15} -65Z`), '#8f7bbd', K, 2.6, 1.2);
    both(g, P('M0 -116 Q25 -116 25 -95 Q24 -73 0 -72 Q-24 -73 -25 -95 Q-25 -116 0 -116Z'), f, K, 2.9, 1.4); for (const q of [-1, 1]) { eye(g, q * 10, -98, 7, Y1); line(g, `M${q * 20} -109 L${q * 3} -103`, K, 4); } maw(g, 0, -87, 15, 12); for (const q of [-1, 1]) both(g, P(`M${q * 15} -82 L${q * 19} -96 L${q * 9} -84Z`), '#fff3d6', K, 1.8, 0);
    if (p > 1) { both(g, P('M-26 -102 Q-24 -124 0 -124 Q24 -124 26 -102 Q0 -112 -26 -102Z'), '#6b5a8f', K, 2.8, 1.3); for (const [x, h] of [[-15, 12], [0, 17], [15, 12]]) both(g, P(`M${x - 6} -119 L${x} ${-121 - h} L${x + 6} -119Z`), '#fff3d6', K, 2.2, 0); }
  },
  // the overlord: horns for a crown, a beard of feelers, claws; three plates
  boss(g, a, v = 0, p = 3) {
    const s = sin(a), f = '#8f56d6', d = '#5f349c';
    for (const q of [-1, 1]) for (const [k, l] of [[0, 1], [1.4, 0.8]]) { const w = sin(a + k) * 5, D = `M${q * 24} -50 Q${q * 62 * l} ${-62 + w} ${q * 60 * l} ${-26 + w} T${q * (50 + k * 8)} -3`; line(g, D, K, 17 * l); line(g, D, d, 11 * l); }
    for (const q of [PI, 0]) { const X = q ? -19 : 19; foot(g, X, sin(a + q) * 6, -max(0, cos(a + q)) * 6, -30, f, 14); }
    both(g, P('M-32 -90 Q0 -104 32 -90 Q50 -58 33 -26 Q0 -13 -33 -26 Q-50 -58 -32 -90Z'), f, K, 3.3, 1.7); both(g, E(0, -46, 22, 22), '#e3c4ff', K, 1.6, 0); flat(g, E(0, -46, 13), '#ff7ad0'); flat(g, E(0, -46, 7 + s), '#fff');
    if (p > 0) { both(g, P('M-30 -86 Q0 -97 30 -86 L27 -52 L0 -36 L-27 -52Z'), '#3f3a63', K, 3, 1.5); both(g, E(0, -62, 8.5), '#ff5fc0', K, 2.4); flat(g, E(-2.6, -65, 2.6), '#fff'); }
    for (const q of [-1, 1]) { const Y = -84 - q * s * 5; limb(g, `M${q * 31} -80 Q${q * 60} -76 ${q * 57} ${Y - 6}`, f, 15); for (const [x, r] of [[-9, -0.35], [0, 0], [9, 0.35]]) turn(g, q * 57 + x, Y - 16, r, () => both(g, P('M-5 4 Q-4 -14 2 -24 Q7 -10 5 4Z'), '#fff3d6', K, 2.3, 0)); both(g, E(q * 57, Y - 10, 12.5, 11), f, K, 2.9); }
    if (p > 1) for (const q of [-1, 1]) { both(g, P(`M${q * 17} -90 Q${q * 44} -108 ${q * 51} -72 Q${q * 34} -68 ${q * 18} -77Z`), '#55508a', K, 2.8, 1.3); both(g, P(`M${q * 32} -94 L${q * 47} -113 L${q * 44} -87Z`), '#fff3d6', K, 2.2); }
    for (const q of [-1, 1]) { both(g, P(`M${q * 14} -134 Q${q * 40} -142 ${q * 36} -174 Q${q * 22} -154 ${q * 4} -146Z`), '#fff3d6', K, 2.7, 1.3); } both(g, P('M-7 -142 L0 -172 L7 -142Z'), '#fff3d6', K, 2.5, 1.2);
    both(g, P('M0 -148 Q34 -148 33 -116 Q28 -92 0 -90 Q-28 -92 -33 -116 Q-34 -148 0 -148Z'), f, K, 3.2, 1.6); for (const [x, k] of [[-16, 0], [-8, 1], [8, 3], [16, 4], [0, 2]]) { const w = sin(a + k) * 3, D = `M${x} -100 Q${x + w} -86 ${x * 1.1 - w} ${-74 - abs(x) * 0.5}`; line(g, D, K, 11); line(g, D, '#b98af0', 6); }
    for (const q of [-1, 1]) { eye(g, q * 14, -117, 9, Y1, '#c0205a'); eye(g, q * 23, -131, 4.4, Y1, '#c0205a'); line(g, `M${q * 27} -128 L${q * 5} -121`, K, 5); } eye(g, 0, -133, 7, Y1, '#c0205a'); if (p > 2) { both(g, P('M-32 -124 Q-32 -150 0 -151 Q32 -150 32 -124 Q22 -141 9 -139 L0 -128 L-9 -139 Q-22 -141 -32 -124Z'), '#3f3a63', K, 2.8, 1.3); }
  },
  // where they are born: a sac grown into the ground, with a mouth that opens for each brood. v — how wide it is
  nest(g, a, v = 0) {
    const f = '#c2477f', d = '#8a2a63', b = sin(a) * 1.6; for (const [x, y, q] of [[-46, 2, -1], [46, 0, 1], [-30, 10, -1], [30, 10, 1]]) { const D = `M${x * 0.4} -12 Q${x * 0.9} ${-16 + b} ${x} ${y}`; line(g, D, K, 12); line(g, D, d, 6.6); }
    both(g, P(`M-38 0 Q-46 ${-34 - b} -22 ${-50 - b} Q0 ${-66 - b} 22 ${-50 - b} Q46 ${-34 - b} 38 0 Q0 13 -38 0Z`), f, K, 3.2, 1.7);
    for (const [x, y, q] of [[-27, -15, 8], [28, -17, 7.4], [-20, -38, 5.6], [22, -38, 6], [-10, 0, 5], [12, 1, 5.6]]) { both(g, E(x, y - b * 0.4, q), '#ffd23f', K, 2.2, 1); flat(g, E(x + 1, y + 1 - b * 0.4, q * 0.4), '#e8602f'); flat(g, E(x - q * 0.35, y - q * 0.4 - b * 0.4, q * 0.24), '#fff'); }
    const w = 13 + v * 5, h = 10 + v * 8; both(g, E(0, -27 - b, w + 5, h + 5), '#f08ab4', K, 2.6, 1.2); both(g, E(0, -27 - b, w, h), '#3a1440', K, 2.2, 0); flat(g, E(0, -24 - b, w * 0.6, h * 0.55), '#ff7ad0'); for (let i = 0; i < 8; i++) turn(g, 0, -27 - b, i * PI / 4, () => flat(g, P(`M-3 ${-h} L0 ${-h * 0.5} L3 ${-h}Z`), '#fff3d6'));
  },
  // what flies in the way of the ship: stones, small and large
  rock(g, a) { turn(g, 0, -19, a * 0.5, () => { both(g, wob(0, 0, 18, 8, 0.12, 2), '#9a8fb8', K, 2.8, 1.7); for (const [x, y, q] of [[-6, -5, 4.6], [6, 4, 5.4], [5, -9, 2.6], [-7, 8, 2.8]]) { flat(g, E(x, y, q), '#74698f'); flat(g, E(x + 0.8, y + 1, q * 0.72), '#867ba4'); } }); },
  boulder(g, a) { turn(g, 0, -36, a * 0.5, () => { both(g, wob(0, 0, 35, 10, 0.1, 5), '#8a7aa6', K, 3.2, 1.8); for (const [x, y, q] of [[-13, -9, 9], [12, 9, 10.5], [11, -17, 5.4], [-14, 15, 6], [-1, 2, 3.4]]) { flat(g, E(x, y, q), '#655782'); flat(g, E(x + 1.4, y + 1.8, q * 0.74), '#786a96'); } for (const [x, y, t] of [[-24, 6, 0.5], [2, -27, 0], [23, -6, 1]]) turn(g, x, y, t, () => both(g, P('M-4 5 L-3 -4 L1 -9 L4 -3 L4 5Z'), '#59d8f0', K, 1.8)); }); },
};
// a disc of their own for those who walk: with it they ride the emptiness
export const disc = (g, i) => { flat(g, P('M-9 4 L0 21 L9 4Z'), i ? '#8ff0ff' : '#5ad0f0'); flat(g, P('M-4 4 L0 13 L4 4Z'), '#fff'); both(g, E(0, 2, 22, 7), '#6d5aa8', K, 2.6, 1.2); both(g, E(0, -1, 17, 4.4), '#a99be0', K, 1.8, 0); for (const x of [-15, 0, 15]) flat(g, E(x, 5.6 - Math.abs(x) * 0.12, 2), Y1); };
// under the ground: a heap of earth and the spines of the worm's back going through it
FOE.dug = (g, a) => { const w = sin(a * 2) * 2; both(g, P(`M-15 -4 Q${-13 + w} -27 ${w} -27 Q${13 + w} -27 15 -4Z`), '#c9785a', K, 2.4); for (const [x, y, r] of [[-9, -20, -0.6], [0, -27, 0], [9, -20, 0.6]]) turn(g, x + w, y, r, () => both(g, P('M-4.5 3 L0 -11 L4.5 3Z'), '#fff3d6', K, 2)); for (const [x, y, r] of [[-15, -3, 9], [14, -3, 10], [0, -4, 11]]) both(g, wob(x, y, r, 8, 0.12, x + (a > PI ? 1 : 0), 0.62), '#8a5f45', K, 2.2); };
// the ship that brings a squad: a hull of dark metal with a green hatch below, i — which lamps are lit
export const carrier = (g, i) => {
  for (const s of [-1, 1]) both(g, P(`M${s * 30} -36 Q${s * 66} -58 ${s * 74} -34 Q${s * 60} -36 ${s * 44} -22Z`), '#5b4a93', K, 2.8, 1.2);
  both(g, P('M-26 -40 Q-24 -72 0 -72 Q24 -72 26 -40Z'), '#8ef0b0', K, 2.8, 1.3); flat(g, E(-9, -60, 6, 4, -0.6), '#e4fff0'); line(g, 'M-9 -71 L-12 -42 M9 -71 L12 -42', K, 2.4);
  both(g, P('M-58 -26 Q-40 -46 0 -46 Q40 -46 58 -26 Q38 -6 0 -6 Q-38 -6 -58 -26Z'), '#7a68b8', K, 3.2, 1.6); line(g, 'M-50 -25 Q0 -12 50 -25', K, 2.4); both(g, E(0, -9, 24, 6.5), '#a9ffd0', K, 2.6, 0); for (const [j, x] of [-40, -22, 0, 22, 40].entries()) both(g, E(x, -31 + abs(x) * 0.08, 4.4), (j + i) % 2 ? Y1 : '#ff7ad0', K, 1.7, 0);
};
export const TALL = { goblin: 50, runner: 54, saucer: 54, bomber: 84, shield: 72, mole: 58, banner: 84, hive: 98, troll: 134, nest: 66, rock: 38, boulder: 72, cart: 48, hauler: 72, vault: 106, ace: 92, chief: 146, queen: 164, boss: 172 };
export const HUE = { goblin: '#7fd650', runner: '#f2703f', saucer: '#b07bf2', bomber: '#ffd23f', shield: '#4d7ddb', mole: '#c9785a', banner: '#ff6f8f', hive: '#e0559f', troll: '#35b6b4', nest: '#c2477f', rock: '#9a8fb8', boulder: '#8a7aa6', cart: '#a88be8', hauler: '#4aa3a8', vault: '#ffc94a', ace: '#f0503c', chief: '#ff6f8f', queen: '#e0559f', boss: '#8f56d6' };
