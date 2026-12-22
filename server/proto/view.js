// The picture: a meadow of another planet, the river, the wall, everybody on them, and what flies between. It only reads the battle.
import { W, LEN, KIND, RIVER, MID, SIDE_X } from './battle.js';
import { E, B, P, N, flat, line, wob, star, turn, both, mk, rnd, lerp, tongue, sin, cos, min, max, abs, PI, TAU, floor, random, hypot } from './pen.js';
import { K, R, O, Y1, G, BL, V, PK, C, GR, G2, fire, hole, FOE, MEN, ICON, keg, flake } from './cast.js';
export const V0 = { w: 390, h: 780, k: 1, dpr: 1, foot: 118 };
const cv = document.getElementById('c'), x = cv.getContext('2d'), F = 0.8;
let S = null, WY = 612, TY = 132, HZ = 0, VH = 780, bg = null, fg = null, bank = {}, fx = [], shake = 0, now = 0, shown = null;
export const sc = (y) => 1 / (1 + max(-40, y) / LEN * (1 / F - 1)), sy = (y) => HZ + (WY - HZ) * sc(y), px = (X, y) => W / 2 + (X - W / 2) * lerp(1, sc(y), 0.8);
export const field = (cx, cy) => { const Y = cy / V0.k, s = max(0.05, (Y - HZ) / (WY - HZ)), y = (1 / s - 1) * LEN / (1 / F - 1); return { x: W / 2 + (cx / V0.k - W / 2) / lerp(1, sc(y), 0.8), y }; };
export function fit(box, foot, head) {
  const w = box.clientWidth, h = box.clientHeight; V0.k = w / W; VH = h / V0.k; V0.dpr = min(2.5, max(1.5, (window.devicePixelRatio || 1))) * (V0.low ? 0.7 : 1);
  cv.width = Math.round(w * V0.dpr); cv.height = Math.round(h * V0.dpr); WY = VH - foot / V0.k - 62; TY = head / V0.k + 34; HZ = (TY - F * WY) / (1 - F); bank = {}; bg = layer(place); fg = layer(wall);
}
const U = () => V0.k * V0.dpr, layer = (f) => { const [c, g] = mk(cv.width, cv.height); g.scale(U(), U()); f(g); return c; };
function place(g) {
  const top = sy(LEN) - 4; flat(g, B(0, 0, W, VH, 0), '#dff3fb'); flat(g, B(0, 0, W, top * 0.6, 0), '#d3ecfa');
  both(g, E(330, top - 42, 19), '#ffd9a8', '#e2a868', 2); line(g, `M317 ${top - 48} q12 5 27 0`, '#f0b26e', 2.4); turn(g, 330, top - 42, -0.35, () => line(g, 'M-20 -3 Q-38 6 -29 9 Q0 14 29 2 Q38 -5 20 -5', '#c98d55', 2.2)); both(g, E(66, top - 48, 11), '#c8b8f5', '#a08ad8', 2);
  for (const [X, Y, r] of [[128, top - 58, 5], [196, top - 34, 4], [250, top - 60, 5], [24, top - 30, 4]]) line(g, `M${X - r} ${Y} h${2 * r} M${X} ${Y - r} v${2 * r}`, '#fff', 2.2);
  for (const [X, r, c] of [[50, 86, '#b5dcc0'], [205, 100, '#a6d3b2'], [352, 84, '#b5dcc0']]) flat(g, E(X, top + 52, r, r * 0.8), c);
  flat(g, P(`M0 ${top + 6} Q100 ${top - 10} 200 ${top + 3} T390 ${top} V${VH} H0Z`), '#c9ebad');
  const r = rnd(8), stripe = (y0, y1, c) => { const p = new Path2D(); p.moveTo(0, sy(y0)); p.lineTo(W, sy(y0)); p.lineTo(W, sy(y1)); p.lineTo(0, sy(y1)); flat(g, p, c); }; for (let y = -30; y < 560; y += 120) stripe(y, y + 60, '#c2e6a5');
  for (let i = 0; i < 9; i++) { const y = 20 + r() * 540, X = px(20 + r() * 350, y), q = (11 + r() * 12) * sc(y); if (abs(y - RIVER.y) < 55) continue; flat(g, E(X, sy(y), q, q * 0.4), '#b2da97'); line(g, `M${X - q * 0.8} ${sy(y)} Q${X} ${sy(y) - q * 0.42} ${X + q * 0.8} ${sy(y)}`, '#9cc985', 2); }
  for (let i = 0; i < 34; i++) { const y = r() * 570, X = px(r() * W, y), Y = sy(y); if (abs(y - RIVER.y) < 40) continue; if (i % 4 === 0) for (let j = 0; j < 5; j++) flat(g, E(X + cos(j * 1.26) * 3, Y + sin(j * 1.26) * 3, 2.3), i % 8 ? '#fff' : '#ffb9cf'); else line(g, `M${X} ${Y} l-3 -6 M${X} ${Y} v-8 M${X} ${Y} l3 -6`, '#97cb7f', 2); }
  if (!S) return; const a = sy(RIVER.y + RIVER.h + 6), b = sy(RIVER.y - RIVER.h - 6), wave = (Y, d) => { let s = ''; for (let X = 0; X <= W; X += 30) s += `${X ? 'L' : 'M'}${X} ${Y + sin(X * 0.05 + d) * 3}`; return s; };
  flat(g, P(`${wave(a - 3, 0)} L${W} ${b + 5} ${wave(b + 5, 1).replace('M', 'L')} Z`), '#a5cf8c'); const p = new Path2D(); for (let X = 0; X <= W; X += 15) p.lineTo(X, a + sin(X * 0.05) * 3); for (let X = W; X >= 0; X -= 15) p.lineTo(X, b + sin(X * 0.05 + 1) * 3); flat(g, p, '#8fd3f2'); line(g, wave(a + 5, 0), '#c9edfb', 3);
}
function wall(g) { // stone below, plates of a landed ship let into it
  const Y = WY + 14; let d = `M-6 ${Y}`; for (let X = -6; X < W + 10; X += 34) d += `V${Y - 15} H${X + 20} V${Y} H${X + 34}`; both(g, P(d + `V${VH + 10} H-6Z`), '#d8d6e4', K, 2.8); const r = rnd(3);
  for (let y = 0; y < 3; y++) for (let i = 0; i < 9; i++) if (r() > 0.3) flat(g, B(i * 46 + (y % 2) * 22 + r() * 6, Y + 8 + y * 14, 28, 9, 4), r() > 0.5 ? '#c5c3d5' : '#eae8f2');
  const deck = (X, w, c) => { both(g, B(X - w, Y - 5, w * 2, 34, 8), '#b9c4ee', K, 2.4); for (const q of [-1, 1]) flat(g, E(X + q * (w - 7), Y + 2, 2), K); line(g, `M${X - w * 0.45} ${Y + 16} h${w * 0.9}`, c, 4); };
  for (const X of SIDE_X) deck(X, 32, C); deck(MID, 52, O);
  flat(g, B(0, Y + 48, W, VH, 0), '#eef0fa'); line(g, `M0 ${Y + 48} H${W}`, K, 2.6);
}
// a drawing kept as a sprite: feet at (0, 0), 20 units above the lower edge
function spr(key, draw, box = 170, tint = '') { const k = key + tint; if (bank[k]) return bank[k]; const q = U() * 1.15, [c, g] = mk(box * q, box * q); g.scale(q, q); g.translate(box / 2, box - 20); g.lineJoin = 'round'; draw(g); if (tint) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); } return (bank[k] = { c, box }); }
const lay = (s, X, Y, k = 1, ky = 1, rot = 0) => { x.save(); x.translate(X, Y); if (rot) x.rotate(rot); x.scale(k, k * ky); x.drawImage(s.c, -s.box / 2, -s.box + 20, s.box, s.box); x.restore(); };
const flameAt = (X, Y, w, h, ph) => { const f = ((floor(ph * 1.6) % 6) + 6) % 6; lay(spr('fl' + f, (g) => fire(g, 26, 46, f / 6 * TAU), 90), X, Y, w / 26, h / 46 * 26 / w); };
export function icon(k, size = 64, back) { const d = min(3, window.devicePixelRatio || 1), [c, g] = mk(size * d, size * d); g.scale(size * d / 50, size * d / 50); g.lineJoin = 'round'; if (back) flat(g, E(25, 25, 25), back); g.translate(25, 25); (ICON[k] || (() => {}))(g); return c; }
export function face(k, w, h, big) { const d = min(3, window.devicePixelRatio || 1), [c, g] = mk(w * d, h * d); g.scale(w * d / 100, w * d / 100); g.lineJoin = 'round'; g.translate(48, h / w * 100 - 8); const m = k === 'gun' ? 0.8 : /^d/.test(k) && MEN[k] ? 1.7 : MEN[k] ? 0.86 : k === 'boss' ? 0.55 : k === 'hive' ? 0.86 : 1.35; g.scale(m, m); (MEN[k] || ((q) => { FOE[k](q, 0.6, 0); }))(g, big); return c; }

// ---- effects: each lives for a while and is drawn over (or under) the figures
const add = (k, life, o = {}) => { if (fx.length < 260) fx.push({ r0: random() * 6, ...o, k, life, t: 0 }); }, quake = (n) => { shake = max(shake, n); };
export const WORDS = { list: [] };
export const EV = {
  dead: (e) => add('dead', 0.65, e), blast: (e) => { add('blast', 0.45, e); quake(e.big ? 5 : 1.5); }, bolt: (e) => add('bolt', 0.2, e), puff: (e) => add('puff', 0.28, { ...e, c: O }), chill: (e) => add('puff', 0.34, { ...e, c: '#bfeaff' }),
  steam: (e) => add('steam', 0.7, e), shards: (e) => add('shards', 0.4, e), nova: (e) => add('nova', 0.7, e), sky: (e) => { add('sky', 0.25, e); }, keg: (e) => quake(6), pop: (e) => add('puff', 0.3, { ...e, c: '#fff08a' }), lob: (e) => add('lob', 0.6, e), splash: (e) => add('puff', 0.3, { ...e, r: 40, c: '#9a7be0' }), num: (e) => fx.filter((f) => f.k === 'num').length < 4 && add('num', 0.75, { ...e, dx: (random() - 0.5) * 16 }),
  react: (e) => { if (fx.filter((f) => f.k === 'word').length < 3 && !fx.some((f) => f.k === 'word' && (f.name === e.name && f.t < 0.5 || Math.hypot(f.x - e.x, f.y - e.y) < 60))) add('word', 0.95, e); }, focus: (e) => add('ring', 0.4, { ...e, r: 40, c: R }), hit: (e) => { if (random() < 0.5) add('spark', 0.16, e); }, clang: (e) => add('clang', 0.2, e), unearth: (e) => add('dirt', 0.5, e), emerge: (e) => add('dirt', 0.5, e), roar: (e) => { add('ring', 0.6, { ...e, r: 150, c: R }); quake(4); }, dome: (e) => add('ring', 0.5, { ...e, r: 90, c: C }), crack: (e) => { add('shards', 0.4, { ...e, r: 80 }); quake(4); }, open: (e) => { add('ring', 0.6, { ...e, r: 130, c: Y1 }); quake(7); }, froze: (e) => add('puff', 0.3, { ...e, r: 24, c: '#e6f8ff' }),
  joined: (e) => add('join', 0.7, e), grown: (e) => add('join', 0.6, e), ray: (e) => add('ray', 0.32, { ...e, y: 40 }), rocket: (e) => add('rocket', 0.5, e), marked: (e) => add('ring', 0.45, { ...e, r: 54, c: R }), supply: (e) => add('chute', 0.01, e), bomb: (e) => { add('blast', 0.45, { ...e, y: 14, r: 50 }); quake(5); }, bossdead: (e) => { for (let i = 0; i < 6; i++) add('blast', 0.6 + i * 0.12, { x: e.x + (random() - 0.5) * 110, y: e.y + random() * 80, r: 70 }); quake(12); }, hurt: () => { S.hurtT = 1; }, bridge: (e) => { if (e.down) for (let i = 0; i < 9; i++) add('plank', 0.7, { ...e, a: i * 0.7 }); else add('ring', 0.4, { ...e, r: 40, c: G }); }, spawned: (e) => add('puff', 0.4, { ...e, r: 40, c: GR }), fed: (e) => add('ring', 0.4, { ...e, r: 100, c: { fire: O, volt: Y1, ice: '#7cc7f2', oil: '#7a5ac0' }[e.el] }), hole: () => {}, healed: (e) => add('ring', 0.5, { ...e, r: 100, c: GR }),
};
const label = (s, X, Y, n, c, w = 4.5) => { x.font = `900 ${n}px Nunito, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = K; x.lineWidth = w; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); };
const CLR = { goblin: '#7cc65b', runner: GR, saucer: GR, bomber: '#ff9a76', shield: G2, mole: '#8d6a5b', banner: '#7cc65b', hive: '#b8ec9b', troll: '#7fb2d9', boss: Y1 };
const ray = (X, a, w) => { const c = cos(a), n = sin(a), pt = (d, m) => { const u = X + c * d - n * w * m, q = 40 + n * d + c * w * m; return `${px(u, q)} ${sy(q) - 20 * sc(q)}`; }, L = min(620, (LEN - 40) / max(0.05, n)), b = (m) => P(`M${pt(0, m)} L${pt(L, m)} L${pt(L, -m)} L${pt(0, -m)}Z`), X0 = X, Y0 = WY - 66, base = (m) => P(`M${X0 - w * m} ${Y0} L${pt(14, m)} L${pt(14, -m)} L${X0 + w * m} ${Y0}Z`); for (const [m, k] of [[1.15, '#0f9fb2'], [0.8, '#8ff0ff'], [0.35, '#fff']]) { flat(x, base(m), k); flat(x, b(m), k); } };
function effect(f) {
  const u = f.t / f.life, s = sc(f.y || 0), X = px(f.x || 0, f.y || 0), Y = sy(f.y || 0), k = 1 - (1 - u) ** 3; x.save();
  if (f.k === 'dead') { const h = KIND[f.k2 || f.kind]?.big ? 2 : 1; x.globalAlpha = min(1, 2 - 2 * u); for (let i = 0; i < 4; i++) { const a = i * 1.57 + f.r0; flat(x, E(X + cos(a) * 22 * h * k * s, Y - 14 * h + sin(a) * 12 * h * k, 7 * h * (1 - u * 0.6) * s), f.ice ? '#d8f3ff' : '#fff'); } if (!f.ice) { if (f.v === 2 || f.kind === 'runner' || f.kind === 'saucer') { const y = Y - (22 + u * 34) * h * s, r = 15 * h * s * (1 + u * 0.4); flat(x, E(X, y, r), 'rgba(126,217,87,.35)'); line(x, E(X, y, r), '#4fae2c', 2); } turn(x, X, Y - (24 + 44 * sin(u * 2.4)) * h * s, u * 7, () => { const r = 11 * h; both(x, E(0, 0, r), CLR[f.kind] || GR, K, 2.2); for (const q of [-1, 1]) line(x, `M${q * r * 0.4 - 2.4} -2.4 l4.8 4.8 m0 -4.8 l-4.8 4.8`, K, 1.8); }, s); } }
  else if (f.k === 'blast') { const r = f.r * s; x.globalAlpha = min(1, 2 - 2 * u); for (let i = 0; i < 7; i++) flat(x, E(X + cos(i * 0.9 + f.r0) * r * 0.75 * k, Y - 10 + sin(i * 0.9 + f.r0) * r * 0.5 * k, r * 0.34), i % 2 ? O : R); flat(x, star(X, Y - 10, r * 0.85 * k + 1, 9, 0.6, f.r0), Y1); if (u < 0.35) flat(x, E(X, Y - 10, r * 0.4), '#fff'); }
  else if (f.k === 'bolt') { x.globalAlpha = 1 - u * u; const p = new Path2D(); f.pts.forEach(([a, y], i) => { const X1 = px(a, y), Y1 = sy(y) - 16 * sc(y); if (i) { const [b, z] = f.pts[i - 1], X0 = px(b, z), Y0 = sy(z) - 16 * sc(z); for (let j = 1; j < 4; j++) p.lineTo(lerp(X0, X1, j / 4) + sin(f.r0 + j * 5 + i + floor(f.t * 30)) * 7, lerp(Y0, Y1, j / 4) + cos(f.r0 * 3 + j * 7) * 7); } p.lineTo(X1, Y1); }); line(x, p, '#7a6cf0', f.thin ? 4.5 : 7.5); line(x, p, '#fffbd0', f.thin ? 1.8 : 3.2); }
  else if (f.k === 'ray') { x.globalAlpha = 1 - u * u; ray(f.x, f.a, f.w * (1 - u * 0.5)); }
  else if (f.k === 'rocket') { const q = (f.big ? 1.7 : 1.05) * lerp(1.1, s, u), X0 = f.x0 - 26, Y0 = WY - 70, at = (t) => [lerp(X0, X, t), lerp(Y0, Y - 8, t) - sin(t * PI) * 60], [a, b] = at(u), [c, d] = at(u + 0.03); for (let i = 1; i < 6; i++) if (u - i * 0.06 > 0) { const [m, n] = at(u - i * 0.06); flat(x, E(m, n, (3 + i) * q * 0.9), `rgba(255,255,255,${0.75 - i * 0.12})`); } turn(x, a, b, Math.atan2(d - b, c - a) + PI / 2, () => ICON.rocket0(x), q); }
  else if (f.k === 'puff') { x.globalAlpha = 1 - u; for (let i = 0; i < 6; i++) flat(x, E(X + cos(i * 1.05 + f.r0) * (f.r || 30) * k * s, Y - 12 * s + sin(i * 1.05 + f.r0) * (f.r || 30) * 0.7 * k * s, 7 * (1 - u) * s + 1), f.c); }
  else if (f.k === 'steam') { x.globalAlpha = 0.85 * (1 - u); for (let i = 0; i < 7; i++) flat(x, E(X + cos(i * 0.9 + f.r0) * f.r * 0.7 * k * s, Y - 14 - u * 34 + sin(i * 0.9 + f.r0) * f.r * 0.4 * k * s, (9 + 9 * k) * s), i % 2 ? '#fff' : '#e3eef8'); }
  else if (f.k === 'shards') { x.globalAlpha = 1 - u; for (let i = 0; i < 9; i++) { const a = i * 0.7 + f.r0, d = f.r * k * s; turn(x, X + cos(a) * d, Y - 14 + sin(a) * d * 0.7, a + PI / 2, () => both(x, P('M0 -9 L4 0 L0 9 L-4 0Z'), '#d8f3ff', '#4f9fe0', 1.8), s); } }
  else if (f.k === 'nova') { x.globalAlpha = 1 - u; const r = f.r * k * s; flat(x, E(X, Y, r, r * 0.72), 'rgba(191,234,255,.75)'); line(x, E(X, Y, r, r * 0.72), '#4f9fe0', 3.4); for (let i = 0; i < 7; i++) turn(x, X + cos(i * 0.9) * r * 0.66, Y + sin(i * 0.9) * r * 0.46 - u * 14, u * 2, () => flake(x, 11)); }
  else if (f.k === 'sky') { x.globalAlpha = 1 - u * u; const p = new Path2D(); p.moveTo(X + 22, 0); for (let i = 1; i < 6; i++) p.lineTo(X + 22 * (1 - i / 6) + sin(f.r0 + i * 4) * 14, (Y - 6) * i / 6); p.lineTo(X, Y - 6); line(x, p, '#7a6cf0', 9); line(x, p, '#fffbd0', 4); flat(x, star(X, Y - 6, 20 * s, 8, 0.5, f.r0), '#fff08a'); }
  else if (f.k === 'lob') { const X0 = f.x0, Y0 = WY - 34, h = sin(u * PI) * 70; turn(x, lerp(X0, X, u), lerp(Y0, Y, u) - h, u * 9, () => { both(x, P('M-4 -13 H4 V-6 Q11 0 8 10 Q0 14 -8 10 Q-11 0 -4 -6Z'), '#7a5ac0', K, 2); }, 0.95); }
  else if (f.k === 'num') { x.globalAlpha = min(1, 3 - 3 * u); label(String(f.n), X + f.dx, Y - (38 + 26 * k) * s, f.act ? min(24, 13 + f.n ** 0.42) : 13, f.act ? '#fff2a8' : '#fff', 4); }
  else if (f.k === 'word') { x.globalAlpha = min(1, 3 - 3 * u); const q = u < 0.15 ? 0.6 + u * 3.4 : 1.1 - min(0.1, u * 0.3); turn(x, min(W - 58, max(58, X)), Y - (46 + 20 * k) * s, -0.06, () => label(WORDS.react[f.name], 0, 0, 20, { blast: '#ffb347', steam: '#fff', shatter: '#bfeaff', short: '#fff08a' }[f.name], 5.5), q); }
  else if (f.k === 'ring') { x.globalAlpha = 1 - u; line(x, E(X, Y - 10 * s, f.r * k * s, f.r * 0.7 * k * s), f.c, 5 * (1 - u) + 1); }
  else if (f.k === 'spark') { x.globalAlpha = 1 - u; flat(x, star(X + sin(f.r0) * 6, Y - 18 * s, 7 * s, 4, 0.35, f.r0), Y1); } else if (f.k === 'clang') { x.globalAlpha = 1 - u; line(x, `M${X - 10} ${Y - 26} l-7 -6 M${X} ${Y - 34} v-9 M${X + 10} ${Y - 26} l7 -6`, BL, 2.8); }
  else if (f.k === 'dirt') { x.globalAlpha = 1 - u; for (let i = 0; i < 8; i++) { const a = i * 0.79; flat(x, E(X + cos(a) * 34 * k * s, Y - 10 - sin(u * PI) * 30 * (0.5 + (i % 3) * 0.3) + sin(a) * 10, 5 * s), i % 2 ? '#a9825f' : '#8d6a5b'); } }
  else if (f.k === 'plank') { x.globalAlpha = 1 - u; turn(x, X + cos(f.a) * 60 * k, Y - sin(u * PI) * 46 + sin(f.a) * 16, u * 8 + f.a, () => both(x, B(-13, -4, 26, 8, 2), '#c98d55', K, 2)); }
  else if (f.k === 'join') { x.globalAlpha = 1 - u; line(x, E(f.x, WY - 20, 46 * k, 40 * k), Y1, 6 * (1 - u) + 1); for (let i = 0; i < 6; i++) flat(x, star(f.x + cos(i * 1.05 + 0.5) * 50 * k, WY - 24 + sin(i * 1.05 + 0.5) * 44 * k, 6), Y1); }
  x.restore();
}
function foe(e) {
  const X = px(e.x, e.y), Y = sy(e.y), s = sc(e.y), T = KIND[e.k], big = T.big, f = ((floor(e.ph / TAU * N) % N) + N) % N, v = e.id % 3, wade = S.inRiver(e) ? 9 : 0, h = { goblin: 46, runner: 46, saucer: 40, bomber: 78, shield: 60, mole: 38, banner: 62, hive: 80, troll: 108, boss: 160 }[e.k] * 1.12; x.save(); x.globalAlpha = min(1, max(0, (LEN + 14 - e.y) / 36));
  if (e.dig > 0) { lay(spr('dug' + (f & 3), (g) => FOE.dug(g, (f & 3) * 1.57), 110), X, Y, s); x.restore(); return; }
  if (e.k === 'banner' && !(e.ice > 0)) { x.save(); x.globalAlpha *= 0.55 + 0.2 * sin(now * 5); const r = px(e.x + 105, e.y) - px(e.x, e.y); flat(x, E(X, Y, r, r * 0.66), 'rgba(240,80,60,.12)'); x.setLineDash([9, 8]); x.lineDashOffset = -now * 22; line(x, E(X, Y, r, r * 0.66), R, 2.6); x.restore(); }
  if (!wade) flat(x, E(X, Y + 1, (big ? 30 : 14) * s, (big ? 7 : 4) * s), T.air ? 'rgba(43,45,74,.12)' : 'rgba(43,45,74,.18)');
  if (e.oil > 0) flat(x, wob(X, Y, (big ? 32 : 17) * s, 8, 0.1, e.id, 0.45), '#7a5ac0');
  if (S.mark?.e === e) { const q = Y - h * 0.5 * s, r = (e.r + 15) * s; turn(x, X, q, now * 1.6, () => { line(x, E(0, 0, r), K, 7); line(x, E(0, 0, r), R, 4); for (let i = 0; i < 4; i++) { const a = i * PI / 2, l = `M${cos(a) * (r - 6)} ${sin(a) * (r - 6)} L${cos(a) * (r + 9)} ${sin(a) * (r + 9)}`; line(x, l, K, 7); line(x, l, R, 4); } }); }
  if (S.focus?.e === e && S.mark?.e !== e) { line(x, E(X, Y, (e.r + 12) * s, (e.r + 12) * 0.55 * s), R, 3.4); const q = Y - (h + 14 + 4 * sin(now * 9)) * s; both(x, P(`M${X - 9} ${q - 11} H${X + 9} L${X} ${q}Z`), R, K, 2); }
  if (wade) { x.beginPath(); x.rect(0, 0, W, Y + 1); x.clip(); }
  const box = e.k === 'boss' ? 240 : big ? 200 : 170, still = e.ice > 0 || e.stun > 0; lay(spr(`${e.k}|${e.k === 'goblin' || e.k === 'troll' ? v : 0}|${f}`, (g) => FOE[e.k](g, f / N * TAU, v), box, e.ice > 0 ? 'rgba(150,215,255,.62)' : e.hit > 0.55 ? 'rgba(255,255,255,.62)' : ''), X + (e.stun > 0 && !still ? sin(now * 40) : 0), Y + wade * s - (T.air ? 14 * s + sin(e.ph) * 3 : 0), s * 1.16);
  if (wade) { x.restore(); x.save(); line(x, `M${X - 13} ${Y + 2} q6 -4 13 0 t13 0`, '#fff', 2.4); }
  if (e.ice > 0) { x.globalAlpha = 0.9; const w = (big ? 34 : 19) * s; both(x, B(X - w, Y - h * 0.72 * s, w * 2, h * 0.76 * s, 8), 'rgba(191,234,255,.42)', '#6fb9e8', 2.2); line(x, `M${X - w * 0.55} ${Y - h * 0.55 * s} l${w * 0.5} ${-h * 0.1 * s}`, '#fff', 2.6); }
  if (e.burn > 0) flameAt(X + 2 * s, Y - h * 0.86 * s, (big ? 26 : 15) * s, (big ? 44 : 27) * s, e.age * 9 + e.id);
  if (e.wet > 0 && !wade && e.id % 2) flat(x, P(`M${X + 12 * s} ${Y - h * 0.7 * s} q4 6 0 8 q-4 -2 0 -8Z`), '#4fb4ec');
  if (e.stun > 0 && !(e.ice > 0)) for (let i = 0; i < 3; i++) flat(x, star(X + cos(now * 5 + i * 2.1) * 13 * s, Y - (h + 4) * s + sin(now * 5 + i * 2.1) * 4, 4.4 * s), Y1);
  if (e.dome > 0) { const r = 70 * s; x.globalAlpha = 0.9; both(x, E(X, Y - 62 * s, r, r * 1.15), 'rgba(25,195,214,.22)', C, 4); for (let i = 0; i < 5; i++) { const a = i * 1.26 + now * 0.7; line(x, `M${X + cos(a) * r * 0.55} ${Y - 62 * s + sin(a) * r * 0.6} l${cos(a) * r * 0.3} ${sin(a) * r * 0.3}`, '#fff', 2.4); } for (let i = 0; i < e.dome; i++) both(x, E(X + (i - (e.dome - 1) / 2) * 19, Y - (h - 4) * s, 7), C, K, 2.2); }
  if (e.hp < e.max * 0.96 && (big || T.xp >= 3) && !T.boss) { const w = (big ? 46 : 28) * s, y = Y - (h + 6) * s; flat(x, B(X - w / 2 - 2, y - 2, w + 4, 8, 4), K); flat(x, B(X - w / 2, y, max(2, w * e.hp / e.max), 4, 2), R); }
  x.restore();
}
function zone(z) {
  const y = z.y || 0, s = sc(y), X = px(z.x || 0, y), Y = sy(y), a = min(1, z.t * 2), t = now; x.save(); x.globalAlpha = a;
  if (z.k === 'oil') { if (z.band) { const p = new Path2D(), y0 = sy(z.y + z.h), y1 = sy(z.y - z.h); for (let q = -10; q <= W + 10; q += 20) p.lineTo(q, y0 + sin(q * 0.06) * 4); for (let q = W + 10; q >= -10; q -= 20) p.lineTo(q, y1 + sin(q * 0.05 + 2) * 4); flat(x, p, z.lit ? O : '#7a5ac0'); for (let i = 0; i < 9; i++) flat(x, E(24 + i * 43, y0 + 10 + (i * 17) % max(8, y1 - y0 - 14), 11, 3), z.lit ? Y1 : '#a892e0'); if (z.lit) for (let r = 0; r < 2; r++) for (let i = 0; i <= 10; i++) flameAt((i + r / 2) / 10 * W, (r ? y1 : y0 + 12) - 2, 30 * s, (40 + 9 * sin(t * 9 + i * 2)) * s, t * 8 + i * 1.7 + r); }
    else { flat(x, wob(X, Y, z.r * s, 11, 0.09, z.x, 0.42), z.lit ? O : '#7a5ac0'); flat(x, wob(X - 5, Y - 2, z.r * 0.4 * s, 8, 0.1, 2, 0.3), z.lit ? Y1 : '#a892e0'); if (z.lit) for (let i = 0; i < 3; i++) flameAt(X + (i - 1) * z.r * 0.55 * s, Y + (i % 2) * 5, 18 * s, 28 * s, t * 9 + i * 2); } }
  else if (z.k === 'blaze') { flat(x, wob(X, Y, z.r * s, 12, 0.07, 1, 0.42), O); flat(x, wob(X, Y, z.r * 0.6 * s, 10, 0.08, 3, 0.4), Y1); for (let i = 0; i < 6; i++) flameAt(X + cos(i * 1.05) * z.r * 0.62 * s, Y + sin(i * 1.05) * z.r * 0.26 * s, 21 * s, (30 + 6 * sin(t * 8 + i)) * s, t * 9 + i * 2); }
  else if (z.k === 'rime') { flat(x, wob(X, Y, z.r * s, 12, 0.06, 2, 0.6), 'rgba(191,234,255,.75)'); for (let i = 0; i < 6; i++) turn(x, X + cos(i * 1.05) * z.r * 0.6 * s, Y + sin(i * 1.05) * z.r * 0.34 * s, i, () => flake(x, 8)); }
  else if (z.k === 'orb') hole(x, X, Y - 18 * s, z.r * 0.62 * s, t, 0.7, 0);
  else if (z.k === 'hole') { const f = z.fed, r = z.r * 0.72 * s; hole(x, X, Y - 12, r, t, 0.62, f.fire > 0.3); if (f.fire > 0.3) for (let i = 0; i < 7; i++) { const q = i * 0.9 - t * 4; flameAt(X + cos(q) * r * 0.8, Y - 8 + sin(q) * r * 0.5, 20 * s, 32 * s, t * 9 + i); } if (f.ice > 0.3) for (let i = 0; i < 5; i++) { const q = i * 1.26 - t * 3; turn(x, X + cos(q) * r * 0.75, Y - 12 + sin(q) * r * 0.46, t, () => flake(x, 10)); } if (f.oil > 0.3) for (let i = 0; i < 5; i++) { const q = i * 1.26 - t * 3.4 + 0.5; flat(x, E(X + cos(q) * r * 0.6, Y - 12 + sin(q) * r * 0.38, 7), '#7a5ac0'); } }
  else if (z.k === 'sweep') ray(z.x, z.a, z.w * (0.85 + 0.15 * sin(t * 40)));
  else if (z.k === 'spark') { const y = Y - 22 * s; flat(x, E(X, y, 21 * s), 'rgba(122,108,240,.35)'); both(x, E(X, y, 14 * s), '#fff08a', '#7a6cf0', 3); for (let i = 0; i < 4; i++) { const q = t * 7 + i * 1.57; line(x, `M${X + cos(q) * 15 * s} ${y + sin(q) * 15 * s} l${cos(q + 0.6) * 9} ${sin(q + 0.6) * 9}`, '#7a6cf0', 2.6); } }
  x.restore();
}
function shot(o) {
  const s = sc(o.y), X = px(o.x, o.y), flat0 = o.y < 130 ? (o.src === 'gun' ? 58 : o.src === 'drone' ? 40 : 26) * (1 - o.y / 130) : 0, arc = o.over && o.aim ? sin(min(1, max(0, (o.y - 40) / max(30, o.aim.y - 40))) * PI) * 40 : 0, Y = sy(o.y) - 18 * s - flat0 - arc; x.save(); x.translate(X, Y); x.rotate(Math.atan2(-o.vy, o.vx) + PI / 2); x.scale(s, s);
  if (o.k === 'spit') { x.save(); x.rotate(PI); flameAt(0, 4, 15, 27, now * 12 + o.x); x.restore(); flat(x, E(0, -1, 4), Y1); } else if (o.k === 'chip') both(x, P('M0 -9 L4 -1 L2 7 H-2 L-4 -1Z'), '#d8f3ff', '#4f9fe0', 1.7); else if (o.k === 'ice') both(x, P('M0 -15 L6 -3 L3 12 H-3 L-6 -3Z'), '#d8f3ff', '#4f9fe0', 2); else { const big = o.act ? 5.4 : o.src === 'gun' ? 5 : 3.6; line(x, 'M0 9 V-9', '#e0962a', big); line(x, 'M0 6 V-8', '#fff6c8', big * 0.42); } x.restore();
}
function ground() {
  for (const g of S.grass) { const X = px(g.x, g.y), Y = sy(g.y), r = g.r * sc(g.y), n = 17; if (!g.dry) { x.globalAlpha = min(0.8, g.t / 6); flat(x, wob(X, Y, r * 0.9, 10, 0.08, g.x, 0.42), '#8f9a78'); x.globalAlpha = 1; continue; } flat(x, wob(X, Y, r, 11, 0.07, g.x, 0.42), '#ecd98a'); let d = ''; for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt(i / n) * r * 0.86, w = sin(now * 1.6 + i) * 1.5; d += `M${X + cos(a) * q} ${Y + sin(a) * q * 0.4} l${-4 + w} -11 m${4 - w} 11 l${1 + w} -14 m${-1 - w} 14 l${5 + w} -10 `; } line(x, d, '#cfa63f', 2.1); }
  const a = sy(RIVER.y + RIVER.h), b = sy(RIVER.y - RIVER.h); let d = ''; for (let i = 0; i < 9; i++) { const X = ((i * 53 + now * 14) % 430) - 20; d += `M${X} ${lerp(a, b, 0.25 + (i % 3) * 0.27)} q6 -4 12 0 t12 0 `; } line(x, d, '#d9f3fd', 2.2);
  for (const q of S.bridges) { const X0 = px(q.x - S.w, RIVER.y), X1 = px(q.x + S.w, RIVER.y), y0 = a - 9, y1 = b + 9; if (q.down) { for (const X of [X0, X1]) { line(x, `M${X} ${y0 + 4} v12 M${X} ${y1 - 12} v12`, K, 5); } both(x, B(X0 + 3, y1 - 9, (X1 - X0) * 0.3, 7, 2), '#c98d55', K, 2); continue; } both(x, B(X0, y0, X1 - X0, y1 - y0, 4), '#d9a066', K, 2.6); for (let i = 1; i < 6; i++) line(x, `M${X0 + 2} ${lerp(y0, y1, i / 6)} H${X1 - 2}`, '#a86f3d', 2); for (const X of [X0, X1]) { line(x, `M${X} ${y0 - 9} V${y1 + 1}`, K, 5); line(x, `M${X} ${y0 - 7} V${y1 - 1}`, '#b9804c', 2); } if (q.hp < 3) line(x, `M${X0 + 14} ${y0 + 4} l9 11 l-6 9 l11 10`, K, 2.4); }
}
const flash = (X, Y, r) => { x.save(); x.globalAlpha = 0.95; flat(x, star(X, Y, r, 7, 0.45, now * 30), Y1); flat(x, E(X, Y, r * 0.35), '#fff'); x.restore(); };
function gunner(h) {
  const Y = WY + 13, kick = h.atk > 0.5 ? sin(now * 70) * 1.3 + 1.5 : 0, k = 1 + 0.015 * sin(now * 3), o = { gold: h.cards > 2 ? 1 : 0, pod: S.blows[2] ? 1 : 0 }; flat(x, E(h.x, Y, 32, 7), 'rgba(43,45,74,.24)');
  lay(spr(`gun${o.gold}${o.pod}`, (g) => MEN.gun(g, o), 190), h.x - 4, Y + kick, 1, k); if (h.atk > 0.6) flash(h.x + 24, Y - 106 + kick, 15);
}
function mate(h, i) {
  const m = MEN[h.k], k = 1 + 0.02 * sin(now * 3 + i), big = h.cards > 1 ? 1 : 0, Y = WY + 11, pop = min(1, (S.t - h.since) * 3 + 0.4), kick = h.atk * 4, live = h.k === 'turret'; flat(x, E(h.x, Y, 22, 5), 'rgba(43,45,74,.22)');
  if (live) { const a = PI / 2 - (h.a ?? PI / 2), hot = h.hot > S.t; turn(x, h.x, Y - 2, 0, () => m(x, big, a), 0.95 * pop); if (h.atk > 0.7) flash(h.x + sin(a) * 42, Y - 32 - cos(a) * 42, hot ? 13 : 9); if (hot) flameAt(h.x, Y - 38, 22, 34, now * 10); }
  else lay(spr('m' + h.k + big, (g) => m(g, big), 190), h.x - (h.k === 'pylon' || h.k === 'coil' ? 0 : 3), Y + kick * 0.6, 0.93 * pop, h.k === 'pylon' || h.k === 'coil' ? 1 : k * (1 - h.atk * 0.04));
  if (h.k === 'coil' && h.atk > 0.4) for (const s of [-1, 1]) line(x, `M${h.x + s * 10} ${Y - 70} l${s * 9} -7 l${s * -4} -5 l${s * 10} -8`, '#7a6cf0', 3.2); if (h.k === 'pylon' && h.atk > 0.2) flat(x, E(h.x, Y - 74, 14 * h.atk), 'rgba(143,240,255,.8)');
}
const LOOK = { fire: 'dfire', ice: 'dice', kami: 'dkami' };
function copter(d) {
  if (d.gone > 0) return; const s = spr(LOOK[S.path] || 'drone', MEN[LOOK[S.path] || 'drone'], 70), pop = min(1, (S.t - d.since) * 2.2), X = d.x + sin(now * 1.7 + d.i * 2) * 4, Y = WY - (d.i > 1 ? 74 : 42) + sin(now * 3.1 + d.i) * 3 - (1 - pop) * 90;
  if (d.dive) { const u = min(1, d.dive.t / 0.5), q = u * u, A = px(d.dive.x, d.dive.y), C2 = sy(d.dive.y); turn(x, lerp(X, A, q), lerp(Y, C2, q) - sin(u * PI) * 26, (A - X) * 0.004 * u, () => { flameAt(0, 6, 13, 20, now * 12); lay(s, 0, 0, 1); }, lerp(1, sc(d.dive.y), q) * 1.1); return; }
  flat(x, E(d.x, WY + 8, 11, 3), 'rgba(43,45,74,.14)'); lay(s, X, Y + d.atk * 3, 1.05); if (S.path !== 'kami' && d.atk > 0.6 && !S.path) flash(X, Y - 34, 7);
}
export function scene(battle) { S = battle; fx = []; shake = 0; if (cv.width) { bg = layer(place); } }
export function tell(e) { const f = EV[e.type]; if (f) f(e.type === 'dead' ? { ...e, kind: e.k } : { ...e }); }
export function draw(dt, aim) {
  now += dt; shake = max(0, shake - dt * 22); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(bg, 0, 0); x.setTransform(U(), 0, 0, U(), 0, 0); if (!S) return; const q = shake > 0.3 ? shake * 0.5 : 0; if (q) x.translate(sin(now * 71) * q, cos(now * 57) * q);
  ground(); for (const z of S.zones) if (z.k === 'oil' || z.k === 'rime' || z.k === 'hole') zone(z);
  if (aim) reach(aim);
  const l = []; for (const z of S.zones) if (!['oil', 'rime', 'hole', 'hail', 'sweep'].includes(z.k)) l.push([z.y, () => zone(z)]); for (const e of S.e) if (!e.dead && e.y < LEN + 12) l.push([e.y, () => foe(e)]);
  for (const p of S.props) if (!p.gone) l.push([p.y, () => { const X = px(p.x, p.y), f = min(1, (S.t - p.born) / 1.1), Y = sy(p.y) - (1 - f) ** 1.5 * 260; flat(x, E(px(p.x, p.y), sy(p.y) + 1, 14 * f, 4 * f), 'rgba(43,45,74,.2)'); if (f < 1) { both(x, P(`M${X - 24} ${Y - 52} Q${X} ${Y - 92} ${X + 24} ${Y - 52} Q${X} ${Y - 62} ${X - 24} ${Y - 52}Z`), '#fff', K, 2.4); line(x, `M${X - 22} ${Y - 53} L${X} ${Y - 26} L${X + 22} ${Y - 53}`, K, 1.8); } lay(spr('keg', keg, 90), X, Y, sc(p.y) * 0.95); if (S.focus?.p === p) line(x, E(X, Y - 12, 24, 24), R, 3.4); }]);
  for (const f of fx) { f.t += dt; if (f.k === 'dead') l.push([f.y + 1, () => effect(f)]); } fx = fx.filter((f) => f.t < f.life); l.sort((a, b) => b[0] - a[0]); for (const [, f] of l) f();
  x.drawImage(fg, 0, 0, W, VH); S.sides.forEach((h, i) => h && mate(h, i)); for (const s of S.shots) shot(s); gunner(S.hero); S.drones.forEach(copter); for (const z of S.zones) if (z.k === 'sweep') zone(z); for (const f of fx) if (f.k !== 'dead') effect(f);
  if (S.hurtT > 0) { S.hurtT -= dt * 4; x.globalAlpha = max(0, S.hurtT) * 0.5; line(x, `M0 ${WY - 4} H${W}`, R, 9); x.globalAlpha = 1; }
}
// where the blow that is being aimed will fall
function reach({ i, x: ax, y: ay }) {
  const s = S.reach(i), c = 'rgba(240,80,60,.2)', X = px(ax, ay), Y = sy(ay), q = sc(ay), show = (p) => { flat(x, p, c); line(x, p, R, 3); }; x.save();
  if (s.shape === 'ring') show(E(X, Y, s.r * q, s.r * q * 0.75)); else if (s.shape === 'band') { const a = sy(ay + s.h), b = sy(ay - s.h); flat(x, B(0, a, W, b - a, 0), c); line(x, `M0 ${a} H${W} M0 ${b} H${W}`, R, 3); }
  else { const a = Math.atan2(max(20, ay - 40), ax - s.x), pt = (t, d, m = 0) => { const u = s.x + cos(t) * d - sin(t) * m, v = 40 + sin(t) * d + cos(t) * m; return `${px(u, v)} ${sy(v)}`; }; if (s.shape === 'lane') show(P(`M${pt(a, 0, -s.w * 0.5)} L${pt(a, 620, -s.w)} L${pt(a, 620, s.w)} L${pt(a, 0, s.w * 0.5)}Z`)); else show(P(`M${pt(a, 0)} L${[-1, -0.5, 0, 0.5, 1].map((t) => pt(a + t * s.a, 560)).join(' L')}Z`)); } x.restore();
}
