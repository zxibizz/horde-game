// Prototype: how it looks. One camera over the field, sheets of drawn frames, and everything that flies, burns and falls.
// Canvas 2D; the battle itself is battle.js, the screens, the fingers and the sounds are game.js.
import { W, LEN, DT, HERO, TOWER, KIND, LEVELS, passOf } from './battle.js';
import { BLOWS } from './ru.js';

export const $ = (id) => document.getElementById(id), A = '../art/';
export const cv = $('c'), x = cv.getContext('2d', { alpha: false }), TAU = Math.PI * 2;
export const { sin, cos, min, max, floor, random } = Math;
export const clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + random() * (b - a);
const load = (u, n = 3) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => (n > 1 ? setTimeout(() => load(u, n - 1).then(ok, no), 700) : no(new Error(u))); i.src = u; });   // a phone on the move drops a picture now and then: ask again
export const cnv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const I = {}, HEROES = [...new Set(LEVELS.flatMap((l) => [l.hero, ...l.mates]))].filter((h) => h !== 'pylon'), PART = '?v=7';
const OURS = ['wall0', 'wall1', 'wall2', 'field0', 'field1', 'field2', 'pylon', ...['plain', 'flame', 'rime', 'spark', 'heavy', 'twin', 'hero-1', 'hero-2', 'hero-a3', 'hero-a4', 'hero-b3', 'hero-b4'].map((n) => 'bow-' + n), ...['goblin', 'armor', 'runner', 'troll', 'bomber', 'shaman', 'bat', 'boss', 'ram', 'witch'].map((n) => 'die-' + n), ...['boss', 'ram', 'witch'].flatMap((n) => [n + '-walk', n + '-hit']),
  'shots', 'fire', 'boom', 'twist', 'twistfire', 'hit', 'zap', 'volt', 'orb', 'ball', 'meteor', 'ice', 'iceblock', 'poof', 'slam', 'marks', 'slash', 'beam'];
export async function pictures(tell) {
  const want = { foes: A + 'foes.webp', tricks: A + 'tricks.webp', relics: A + 'relics.webp' }; for (const n of OURS) want[n] = n + '.webp' + PART;
  for (const h of HEROES) for (const l of ['1', '2', 'a3', 'a4', 'b3', 'b4']) want[h + l] = `${A}hero/${h}-${l}.webp`;
  const all = Object.entries(want); let n = 0; await Promise.all(all.map(async ([k, u]) => { I[k] = await load(u); tell?.(++n / all.length); }));
}

// ---- sprites of the old game
const CELL = { troll: [0, 0, 256], bear: [2048, 0, 256] };
['goblin', 'spear', 'armor', 'runner', 'shaman', 'bomber', 'bat', 'wolf'].forEach((k, i) => { CELL[k] = [(i % 4) * 768, 1024 + (i >> 2) * 768, 192]; });
const SIZE = { goblin: 60, armor: 66, runner: 78, shaman: 82, bomber: 76, bat: 64, troll: 138, boss: 216, ram: 224, witch: 206 }, ice = {};
function tinted(k, f, col, a) { const [cx, cy, c] = CELL[k], [q, g] = cnv(c); g.drawImage(I.foes, cx + (f % 4) * c, cy + floor(f / 4) * c, c, c, 0, 0, c, c); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, c, c); return q; }
const glows = {};
function glowOf(col) { if (glows[col]) return glows[col]; const [c, g] = cnv(64), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${col},1)`); r.addColorStop(0.35, `rgba(${col},.45)`); r.addColorStop(1, `rgba(${col},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return glows[col] = c; }
export const ICE = '90,190,255', PALE = '200,240,255', FIRE = '255,140,40', GOLD = '255,215,110', VOLT = '150,170,255', GREEN = '120,255,110', WILD = '120,235,205', SMOKE = '70,60,60';
const HUE = { fire: FIRE, archer: GOLD, storm: VOLT };
export const hue = () => HUE[V.S?.hero.k] || GOLD;
export const BEAM = '255,95,70', FROM = { pylon: BEAM, tinker: FIRE, fire: FIRE, storm: GOLD, frost: ICE, druid: WILD, pass: GOLD }, from = (s) => (s === 'hero' ? hue() : FROM[s] || GOLD);
const spikes = [];
function makeSpikes() { // faceted crystals, drawn once
  for (let n = 0; n < 5; n++) {
    const [c, g] = cnv(96, 160), lean = (n - 2) * 5, top = 12 + (n * 37 % 40), w = 26 + (n * 13 % 12), m = 48, b = 152;
    const L = [m - w, b], LM = [m - w * 0.85 + lean * 0.4, top + 44], P0 = [m + lean, top], RM = [m + w * 0.8 + lean * 0.4, top + 52], Rr = [m + w, b], C = [m - 3 + lean * 0.4, top + 60], B = [m - 4, b];
    const face = (p, col) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fillStyle = col; g.fill(); };
    face([L, LM, P0, RM, Rr], '#5bbcf2'); face([L, LM, C, B], '#8fdcff'); face([LM, P0, C], '#d9f6ff'); face([P0, RM, C], '#7accf8'); face([C, RM, Rr, B], '#3f97dc');
    g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#173a63'; g.beginPath(); [L, LM, P0, RM, Rr].forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.stroke();
    spikes.push(c);
  }
}
// the icons the old sheets have not got: 100 by 100, thick dark outline as there
const OWN = {
  sweep(g) { // a red beam to the very edge
    const ray = (a, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(50, 92); g.lineTo(50 + cos(a) * 92, 92 + sin(a) * 92); g.stroke(); };
    for (const [a, o] of [[-2.35, 0.35], [-2.05, 0.55], [-1.78, 0.8]]) { ray(a, 15, '#1a1420'); ray(a, 8, `rgba(255,${90 + o * 60},60,${o})`); } ray(-1.35, 22, '#1a1420'); ray(-1.35, 14, '#ff4a2c'); ray(-1.35, 5, '#fff0dc');
    blob(g, 50, 90, 13, '#ff5a3c', '#1a1420'); blob(g, 46, 86, 4, '#fff4dc');
  },
  mark(g) { for (const [w, c] of [[20, '#1a1420'], [9, '#ffcf3a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(20, 34); g.lineTo(50, 68); g.lineTo(80, 34); g.stroke(); } },
  magnet(g) { const arc = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(24, 76); g.lineTo(24, 46); g.arc(50, 46, 26, Math.PI, 0); g.lineTo(76, 76); g.stroke(); }; g.lineCap = 'butt'; arc(34, '#1a1420'); arc(24, '#7a5cf0'); g.lineWidth = 24; g.strokeStyle = '#e8ecf8'; for (const X of [24, 76]) { g.beginPath(); g.moveTo(X, 62); g.lineTo(X, 76); g.stroke(); } g.lineWidth = 5; g.strokeStyle = '#1a1420'; g.strokeRect(9.5, 62, 29, 16); g.strokeRect(61.5, 62, 29, 16); g.lineCap = 'round'; for (const [w, c] of [[8, '#1a1420'], [4, '#ffe66b']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(44, 70); g.lineTo(52, 80); g.lineTo(48, 84); g.lineTo(57, 94); g.stroke(); } },
};
const blob = (g, X, Y, r, col, line) => { g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fillStyle = col; g.fill(); if (line) { g.lineWidth = 5; g.strokeStyle = line; g.stroke(); } };
const CUT = { meteor: [['meteor', 0, 0.6, 50, 50, 100]], twister: [['twistfire', 0, 0, 50, 50, 98]], pylon: [['pylon', 0, 0, 50, 50, 98]], orb: [['orb', 0, 0, 50, 50, 98]], lance: [['shots', 6, 0.78, 50, 50, 118]], rain: [['shots', 0, 2.75, 24, 44, 76], ['shots', 0, 2.75, 54, 36, 76], ['shots', 0, 2.75, 78, 58, 76]] };   // and these are cut out of the new ones: sheet, frame, turn, middle, size
function cutOf(g, [n, f, rot, X, Y, z]) {
  const [nx, ny] = grid(n), w = I[n].width / nx, h = I[n].height / ny, [c, q] = cnv(64); q.drawImage(I[n], f % nx * w, floor(f / nx) * h, w, h, 0, 0, 64, 64); const d = q.getImageData(0, 0, 64, 64).data; let l = 64, t = 64, r = 0, b = 0;
  for (let i = 0; i < 4096; i++) if (d[i * 4 + 3] > 60) { l = min(l, i % 64); r = max(r, i % 64 + 1); t = min(t, i >> 6); b = max(b, (i >> 6) + 1); }
  const sw = (r - l) / 64 * w, sh = (b - t) / 64 * h, k = z / max(sw, sh); g.save(); g.translate(X, Y); g.rotate(rot); g.drawImage(I[n], f % nx * w + l / 64 * w, floor(f / nx) * h + t / 64 * h, sw, sh, -sw * k / 2, -sh * k / 2, sw * k, sh * k); g.restore();
}
const own = {};
export function prepare() {
  for (const k of Object.keys(KIND)) if (!KIND[k].boss) ice[k] = tinted(k, 4, '#58c4ff', 0.6);
  makeSpikes(); for (const k of Object.keys(OWN)) { const [c, g] = cnv(200); g.scale(1.84, 1.84); g.translate(4, 4); g.lineCap = g.lineJoin = 'round'; OWN[k](g); own[k] = c; }
  for (const k of Object.keys(CUT)) { const [c, g] = cnv(200); g.scale(2, 2); for (const q of CUT[k]) cutOf(g, q); own[k] = c; }
}
const box = {};
function boxOf(im) { // a hero on a card fills it, however small he stands in his frame
  const [, g] = cnv(64); g.drawImage(im, 0, 0, 384, 384, 0, 0, 64, 64); const d = g.getImageData(0, 0, 64, 64).data; let l = 64, t = 64, r = 0, b = 0;
  for (let i = 0; i < 4096; i++) if (d[i * 4 + 3] > 40) { l = min(l, i % 64); r = max(r, i % 64); t = min(t, i >> 6); b = max(b, i >> 6); }
  const z = min(384, (max(r - l, b - t) + 3) * 6); return [clamp((l + r + 1) * 3 - z / 2, 0, 384 - z), clamp((b + 2) * 6 - z, 0, 384 - z), z];
}
export function icon(g, [s, n], X, Y, z) {
  if (s === 'own') g.drawImage(own[n], X, Y, z, z); else if (I[s] && s !== 'tricks' && s !== 'relics') { const [bx, by, b] = box[s] ||= boxOf(I[s]); g.drawImage(I[s], bx, by, b, b, X, Y, z, z); }
  else { const c = s === 'tricks' ? 6 : 4; g.drawImage(I[s], (n % c) * 192, floor(n / c) * 192, 192, 192, X, Y, z, z); }
}

// ---- the camera: it hangs behind the wall and looks down the field, so whatever is far is smaller and closer to the middle
const FARSCALE = 0.78, C = (1 / FARSCALE - 1) / LEN, MID = W / 2, TOP = 16, FLAT = 0.6;   // FLAT: how a circle on the ground lies for the eye
export const V = { S: null, aim: null, place: 0, K: 1, H: 844, wallY: 640, dens: min(3, devicePixelRatio || 1), calm: () => false };
let S = null, Yh = 0, deep = 0, bg = null, bgFor = '';
const far = (y) => 1 / (1 + C * max(-200, y)), px = (X, y) => MID + (X - MID) * far(y), sy = (y) => Yh + deep * far(y);
export const ground2 = (X, Y) => { const s = max(0.3, (Y - Yh) / deep); return [MID + (X - MID) / s, (1 / s - 1) / C]; };   // from the finger back to the field
export function fit() {
  const r = $('app').getBoundingClientRect(), d = min(V.dens, devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); V.K = cv.width / W; V.H = cv.height / V.K;
  const safe = parseFloat(getComputedStyle($('acts')).bottom) || 12; V.wallY = V.H - 188 - safe * W / r.width; Yh = (TOP - FARSCALE * V.wallY) / (1 - FARSCALE); deep = V.wallY - Yh; bgFor = '';
}
function ground() {
  const key = V.place + ':' + V.H + ':' + V.K; if (bgFor === key) return; bgFor = key;
  const { wallY, H, K } = V, [c, g] = cnv(cv.width, cv.height); g.scale(K, K); g.fillStyle = '#1c2133'; g.fillRect(0, 0, W, H);
  const dh = max(wallY + 50, W * 1.5), dw = dh / 1.5; g.drawImage(I['field' + V.place], (W - dw) / 2, 0, dw, dh);
  const v = g.createLinearGradient(0, 0, 0, 130); v.addColorStop(0, 'rgba(12,16,30,.62)'); v.addColorStop(1, 'rgba(12,16,30,0)'); g.fillStyle = v; g.fillRect(0, 0, W, 130);
  const u = g.createLinearGradient(0, wallY - 46, 0, wallY + 20); u.addColorStop(0, 'rgba(10,14,24,0)'); u.addColorStop(1, 'rgba(10,14,24,.5)'); g.fillStyle = u; g.fillRect(0, wallY - 46, W, 90);   // the wall throws its shadow on the field
  bg = c;
}

// ---- sheets: frames go left to right, top to bottom
const GRID = { zap: [4, 1], beam: [1, 4], iceblock: [2, 2], marks: [3, 2], pylon: [2, 2] }, grid = (n) => GRID[n] || (/^(bow|die|boss|ram|witch)-/.test(n) ? [3, 2] : [4, 2]);
function pic(n, f, X, Y, w, o = {}) { // w: the width of a frame on the screen; ax, ay: the point of the frame that stands at X, Y
  const im = I[n], [a, b] = grid(n), cw = im.width / a, ch = im.height / b, h = o.h || w * ch / cw, ax = o.ax ?? 0.5, ay = o.ay ?? 0.5; f = clamp(floor(f), 0, a * b - 1);
  if (o.a !== undefined) x.globalAlpha = max(0, min(1, o.a)); if (o.add) x.globalCompositeOperation = 'lighter';
  if (o.rot || o.flip || o.kx || o.ky) { x.save(); x.translate(X, Y); if (o.rot) x.rotate(o.rot); x.scale((o.flip ? -1 : 1) * (o.kx || 1), o.ky || 1); x.drawImage(im, (f % a) * cw, floor(f / a) * ch, cw, ch, -w * ax, -h * ay, w, h); x.restore(); }
  else x.drawImage(im, (f % a) * cw, floor(f / a) * ch, cw, ch, X - w * ax, Y - h * ay, w, h);
  if (o.add) x.globalCompositeOperation = 'source-over'; if (o.a !== undefined) x.globalAlpha = 1;
}
const flame = (X, Y, w, t, o) => pic('fire', t * 13 % 8, X, Y, w, { ay: 0.93, ...o });
const lit = (col, X, Y, r, o = 1) => { x.globalAlpha = max(0, min(1, o)); x.drawImage(glowOf(col), X - r, Y - r, r * 2, r * 2); x.globalAlpha = 1; };
const add2 = (f) => { x.globalCompositeOperation = 'lighter'; f(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; };
const shade = (X, Y, r, o = 0.3) => { x.fillStyle = `rgba(12,16,26,${o})`; x.beginPath(); x.ellipse(X, Y, r, r * 0.38, 0, 0, TAU); x.fill(); };

// ---- what happens for a moment. P sparks, N numbers, M marks on the ground, R the rest: flipbooks, rings, bolts, the fallen
let P = [], N = [], M = [], R = [], shake = 0;
export const puff = (x0, y0, col, o = {}) => { if (P.length < 360) P.push({ x: x0, y: y0, z: 14, vx: 0, vy: 0, g: 0, r: 8, t: 0, life: 0.5, col, ...o }); };
export const spray = (x0, y0, n, col, v, r, life = 0.5) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), q = rnd(0.3, 1) * v; puff(x0, y0, col, { vx: cos(a) * q, vy: sin(a) * q * 0.6, vz: rnd(0.5, 1.2) * v * 0.7, g: 420, r: r * rnd(0.5, 1), life: life * rnd(0.7, 1.3) }); } };
export const chips = (x0, y0, n, v) => { for (let i = 0; i < n && P.length < 360; i++) { const a = rnd(0, TAU), q = rnd(0.35, 1) * v; P.push({ chip: i % 5, x: x0, y: y0, z: 14, vx: cos(a) * q, vy: sin(a) * q * 0.6, vz: rnd(90, 190), g: 480, r: rnd(7, 15), t: 0, life: rnd(0.45, 0.8), a, va: rnd(-9, 9) }); } };
export const add = (o) => { if (R.length < 220) R.push({ t: 0, life: 0.4, ...o }); };
export const ring = (x0, y0, r, col, life = 0.45, w = 7) => add({ k: 'ring', x: x0, y: y0, r, col, life, w });
export const jolt = (v) => { shake = max(shake, v); };
export const mark = (f, X, y, w, life = 4, o = {}) => { if (M.length > 34) M.shift(); M.push({ f, x: X, y, w, life, t: 0, flip: random() < 0.5, ...o }); };
export const num = (e) => { if (N.length < 7 && !N.some((n) => n.t < 0.45 && Math.abs(n.x - e.x) < 44 && Math.abs(n.y - e.y) < 30)) N.push({ ...e, t: 0, dx: rnd(-8, 8) }); };
// a flipbook played once: n the sheet, w its width on the field, under: it lies on the ground beneath everybody
export const play = (n, X, y, w, o = {}) => add({ k: 'film', n, x: X, y, w, life: 0.45, from: 0, to: 8, flip: random() < 0.5, ...o });
export const boom = (X, y, r, o = {}) => { play('boom', X, y, r * 2.5, { life: 0.5 + r * 0.0025, ay: 0.72, ...o }); if (r > 34) play('slam', X, y, r * 2.7, { under: 1, life: 0.45 }); if (r > 24) mark(r > 60 ? 1 : 0, X, y, r * 1.9, 5); };
export const frost = (X, y, r) => { play('ice', X, y, r * 2.2, { ay: 0.76, life: 0.5 }); if (r > 26) mark(2, X, y, r * 2, 3); };
export const struck = (X, y, o = {}) => play('hit', X, y, 46, { add: 1, up: 20, life: 0.2, ...o });
export const clean = () => { P = []; N = []; M = []; R = []; shake = 0; Object.assign(act, { h: [0, 9], l: [0, 9], r: [0, 9], p: Array.from({ length: 6 }, () => [0, 9]) }); wallWas = 0; };
export const still = (dt) => { // the moments go on
  for (const p of P) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vz !== undefined) { p.z = max(0, p.z + p.vz * dt); p.vz -= p.g * dt; } if (p.chip !== undefined) p.a += p.va * dt; }
  P = P.filter((p) => p.t < p.life); for (const l of [N, R, M]) for (const r of l) if (r.wait > 0) r.wait -= dt; else r.t += dt; N = N.filter((n) => n.t < 0.75); R = R.filter((r) => r.t < r.life); M = M.filter((r) => r.t < r.life);
};

// ---- the fallen: each kind has his own fall; frost shatters him, fire chars him
const FALL = [0.07, 0.17, 0.28, 0.6, 0.78, 1], DIE = { goblin: 1.5, armor: 1.45, runner: 1.45, shaman: 1.4, bomber: 1.4, bat: 1.35, troll: 1.3, boss: 1.12, ram: 1.1, witch: 1.12 };
export function fallen(e, src, by) {
  const k = e.k, boss = KIND[k].boss, big = KIND[k].big; if (src === 'frost' && !big) { frost(e.x, e.y, 22); chips(e.x, e.y, 4, 130); return; }
  if (R.reduce((n, r) => n + (r.k === 'body'), 0) > 34 && !big) { play('poof', e.x, e.y, 50, { life: 0.4, ay: 0.7 }); return; }
  add({ k: 'body', b: k, x: e.x, y: e.y, life: boss ? 2.2 : big ? 1.3 : rnd(0.75, 1), z: KIND[k].air ? 26 : 0, push: big ? 10 : rnd(18, 34), lean: rnd(-12, 12), hop: big ? 4 : rnd(12, 22), flip: random() < 0.5, char: by === FIRE ? 1 : 0, volt: by === VOLT || src === 'storm' ? 1 : 0 });
  if (!big && random() < 0.5) play('poof', e.x, e.y + 14, 46, { life: 0.5, ay: 0.72, wait: 0.2, a: 0.75 });
}
function body(r, t) {
  const q = r.t / r.life, f = FALL.findIndex((v) => q <= v), fly = min(1, q / 0.28), y = r.y + r.push * (1 - (1 - fly) ** 2), X0 = r.x + r.lean * fly, s = far(y), X = px(X0, y), Y = sy(y), Z = SIZE[r.b] * DIE[r.b] * s, up = (r.z * (1 - fly) + r.hop * sin(fly * Math.PI)) * s, n = 'die-' + r.b;
  shade(X, Y, Z * 0.22, 0.26 * (1 - q)); pic(n, f < 0 ? 5 : f, X, Y - up, Z, { ay: 0.84, flip: r.flip, a: q > 0.86 ? (1 - q) / 0.14 : 1 });
  if (r.char && f < 4) flame(X, Y - up - Z * 0.02, Z * 0.34, t + r.x, { a: 0.9 * (1 - q) }); if (r.volt && q < 0.4) pic('volt', t * 22 % 8, X, Y - up - Z * 0.28, Z * 0.75, { add: 1, a: 1 - q * 2.4 });
}

// ---- the horde
function foe(e, a, t) {
  const k = e.k, big = KIND[k].big, boss = KIND[k].boss, wy = lerp(e.ly ?? e.y, e.y, a), s = far(wy), Z = SIZE[k] * s, air = KIND[k].air ? 26 * s : 0, X = px(lerp(e.lx ?? e.x, e.x, a), wy), Y = sy(wy) - air, hurtq = clamp(e.hit, 0, 1);
  if (e.hit > (e.hw || 0) + 0.3) e.hT = t; e.hw = e.hit; const fl = max(0, 1 - (t - (e.hT ?? -9)) / 0.16);   // a blow throws him back a little and squeezes him
  const step = sin(e.ph * 2), walk = e.mv > 0.1 && !air, up = fl * (big ? 2 : 5) * s + (walk && !boss ? Math.abs(step) * 2.2 * s : 0), kx = 1 + fl * (big ? 0.03 : 0.1) + (walk ? step * 0.02 : 0), ky = 1 - fl * (big ? 0.03 : 0.09) - (walk ? step * 0.025 : sin(t * 3 + e.id) * 0.012), rot = walk && !boss ? sin(e.ph) * 0.045 : 0;
  let n = null, f;
  if (boss) {
    const hit = t - (e.sT ?? (e.sT = -9)); if (e.show > 0 && !(e.shown > 0)) e.sT = t; e.shown = e.show;
    if (k === 'ram' && e.phase) { n = 'ram-hit'; f = e.phase === 'wind' ? floor(t * 6) % 2 : e.phase === 'charge' ? 2 : 4 + floor(t * 3) % 2; }
    else if (hit < 1) { n = k + '-hit'; f = [0, 1, 1, 1, 2, 3, 3, 3, 4, 4][floor(hit * 10)]; }
    else if (e.atk > 0) { n = k + '-hit'; f = [0, 1, 2, 3, 3, 4][floor(e.atk * 5) % 6]; }
    else { n = k + '-walk'; f = floor(t * 5.2 * (e.slow > 0 ? 0.6 : 1)) % 6; }
    const w = Z * 1.1, j = e.phase === 'wind' ? sin(t * 50) * 2 : 0; pic(n, f, X + j, Y, w, { ay: 0.94, kx, ky }); if (hurtq > 0.5) { x.globalCompositeOperation = 'lighter'; pic(n, f, X + j, Y, w, { ay: 0.94, kx, ky, a: (hurtq - 0.5) * 0.3 }); x.globalCompositeOperation = 'source-over'; }
  } else {
    const [cx, cy, c] = CELL[k], frozen = e.cold && e.stun > 0, lifted = e.spin > 0;
    f = frozen ? 4 : air ? floor(t * 13 + e.id) % 10 : e.atk > 0 ? 10 + floor(t * 8 + e.id) % 6 : e.mv < 0.1 ? floor(t * 2 + e.id) % 2 : 2 + floor(e.ph / TAU * 8) % 8;
    const draw = (im, sx, sy0) => { x.save(); x.translate(X + (frozen && e.stun < 0.6 ? sin(t * 60) * 1.4 : 0), lifted ? Y - Z * 0.45 - 18 * s : Y - up); x.rotate(lifted ? t * 9 + e.id : rot); x.scale(kx, ky); x.drawImage(im, sx, sy0, c, c, -Z / 2, lifted ? -Z / 2 : -Z * 0.92, Z, Z); x.restore(); };
    draw(I.foes, cx + (f % 4) * c, cy + floor(f / 4) * c);
    if (frozen) { x.globalAlpha = 0.75; draw(ice[k], 0, 0); x.globalAlpha = 1; pic('iceblock', e.id % 4, X, Y + Z * 0.06, Z * (big ? 0.95 : 1.05), { ay: 0.9 }); return; }
    if (fl > 0.35 && !lifted) { x.globalAlpha = (fl - 0.35) * 0.9; x.globalCompositeOperation = 'lighter'; draw(I.foes, cx + (f % 4) * c, cy + floor(f / 4) * c); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; } else if (e.slow > 0 && e.burn <= 0) { x.globalAlpha = 0.28; draw(ice[k], 0, 0); x.globalAlpha = 1; }
  }
  if (e.burn > 0) { const q = min(1, e.burn * 2); for (let i = 0, m = big ? 3 : 2; i < m; i++) flame(X + (i - (m - 1) / 2) * Z * 0.25, Y + Z * (i % 2 ? 0.03 : -0.02), Z * (big ? 0.3 : 0.46) * (0.9 + 0.2 * sin(e.id + i * 2)), t + e.id * 0.31 + i * 0.4, { a: 0.95 * q, flip: i % 2 }); }
  if (e.hp < e.max * 0.98 && (big || k === 'shaman') && !boss) { const w = Z * 0.5; x.fillStyle = '#10131d'; x.fillRect(X - w / 2 - 1, Y - Z * 0.98, w + 2, 6); x.fillStyle = '#ff7a5c'; x.fillRect(X - w / 2, Y - Z * 0.98 + 1, w * max(0, e.hp) / e.max, 4); }
  if (e.mark > 0) { const z = (boss ? 34 : big ? 24 : 17) * s; x.globalAlpha = min(1, e.mark * 1.5); x.drawImage(own.mark, X - z / 2, Y - Z * (big ? 1 : 0.95) - z * 0.5 + sin(t * 6 + e.id) * 2, z, z); x.globalAlpha = 1; }
  if (e.load > 0) pic('volt', (t * 15 + e.id * 3) % 8, X, Y - Z * 0.36, Z * (0.62 + e.load * 0.06), { add: 1, a: 0.34 + e.load * 0.11 });
  if (e.stun > 0 && !e.cold && !boss) { x.fillStyle = '#ffe66b'; for (let i = 0; i < 3; i++) { const q = t * 7 + i * 2.1, z = 4 * s; x.beginPath(); x.arc(X + cos(q) * Z * 0.22, Y - Z * 0.86 + sin(q) * 4, z * 0.6, 0, TAU); x.fill(); } }
}

// ---- what lies on the ground, and what stands on it
const ell = (X, Y, r, w, col, o, k = FLAT) => { x.globalAlpha = o; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.ellipse(X, Y, r, r * k, 0, 0, TAU); x.stroke(); x.globalAlpha = 1; };
function lying(z, t) {
  const q = min(1, z.t * 2), s = far(z.y || 0), X = px(z.x, z.y || 0), Y = sy(z.y || 0);
  if (z.k === 'pool') { pic('marks', 5, X, Y, z.r * 2.5 * s, { a: q }); add2(() => lit(FIRE, X, Y, z.r * 1.3 * s, 0.45 * q)); }
  if (z.k === 'fwall') pic('marks', 4, MID, Y, W * 1.15, { a: min(1, z.t) * 0.9, h: 90 });
  if (z.k === 'magnet') add2(() => { lit(VOLT, X, Y, 70 * s, 0.7); for (let i = 0; i < 4; i++) { const u = 1 - (t * 0.9 + i / 4) % 1; ell(X, Y, z.r * u * s, 5, '#a9b4ff', (1 - u) * 0.9 + 0.1); } });
  if (z.k === 'rain') { ell(X, Y, z.r * s, 3, '#ffe9a0', 0.6 * q, 0.85); x.fillStyle = `rgba(20,24,40,${0.16 * q})`; x.beginPath(); x.ellipse(X, Y, z.r * s, z.r * s * 0.85, 0, 0, TAU); x.fill(); }
}
const STAND = new Set(['fwall', 'twister', 'orb', 'lance', 'mine', 'wolf', 'bear', 'pool', 'magnet']);
function standing(z, t) {
  const wy = z.y || 0, s = far(wy), X = px(z.x || MID, wy), Y = sy(wy);
  if (z.k === 'pool') { const q = min(1, z.t * 2); for (let i = 0; i < 4; i++) flame(X + cos(i * 1.9 + 0.4) * z.r * 0.55 * s, Y + sin(i * 1.9 + 0.4) * z.r * 0.3 * s + 4, (26 + (i * 7) % 12) * s * q, t + i * 0.37, { flip: i % 2 }); }
  if (z.k === 'fwall') { // a hedge of fire from side to side
    const q = min(1, z.t, (5 - z.t) * 4 + 0.3); add2(() => { x.globalAlpha = 0.5 * q; x.drawImage(glowOf(FIRE), -60, Y - z.h * 2.2, W + 120, z.h * 3.6); x.globalAlpha = 1; });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) { const fy = wy + (r ? -0.35 : 0.45) * z.h + sin(i * 5.3 + r) * 5, u = far(fy); flame(px((i + (r ? 0.1 : 0.6)) * W / 10.4, fy), sy(fy) + 8, (r ? 58 : 48) * (0.85 + 0.3 * ((i * 7 + r * 3) % 5) / 5) * u * (0.4 + 0.6 * q), t + i * 0.23 + r * 0.4, { a: q * 1.2, flip: (i + r) % 2 }); }
  }
  if (z.k === 'twister') { // dust while it is empty, fire as it swallows the burning; the caught arrows go round in it
    const q = min(1, z.t * 2), f = min(1, z.fu * 1.6), w = z.r * 2.9 * s * (0.94 + 0.06 * sin(t * 5)), fr = t * 15 % 8, o = { ay: 0.95, rot: sin(t * 2.3) * 0.05 };
    add2(() => lit(f > 0.1 ? FIRE : '190,180,150', X, Y - w * 0.3, w * (0.5 + 0.4 * f), (0.2 + 0.5 * f) * q)); pic('poof', 2 + t * 8 % 3, X, Y + 4, w * 0.9, { a: 0.5 * q * (1 - f * 0.6), ay: 0.75 });
    if (f < 1) pic('twist', fr, X, Y + 6, w, { ...o, a: q * (1 - f * 0.85) }); if (f > 0) pic('twistfire', fr, X, Y + 6, w, { ...o, a: q * f });
    for (let i = 0, h = w * 1.33; i < min(8, z.spun || 0); i++) { const u = 0.25 + (i * 0.23) % 0.65, r = w * (0.12 + 0.36 * u), a = t * 11 + i * 2.1, b = cos(a) < 0 ? -1 : 1; if (sin(a) > -0.2) arrow(1, X + cos(a) * r, Y - u * h + sin(a) * r * 0.3, 34 * s, Math.PI / 2 * b + sin(a) * 0.5, q); }
    if (random() < 0.2 + 0.5 * f) puff(z.x + rnd(-1, 1) * z.r, z.y, f < 0.1 ? '200,188,160' : random() < 0.5 ? GOLD : FIRE, { z: rnd(5, 90), vx: rnd(-90, 90), vz: 60, r: 6, life: 0.5 });
  }
  if (z.k === 'mine') { const Z = (z.big ? 44 : 32) * s, j = sin(t * 9 + z.ph) * 1.2; shade(X, Y, Z * 0.4); icon(x, ['tricks', 20], X - Z / 2, Y - Z * 0.86 + j, Z); add2(() => lit(FIRE, X + Z * 0.3, Y - Z * 0.72 + j, 8 + sin(t * 30 + z.ph) * 3)); }
  if (z.k === 'wolf') beast('wolf', X, Y, (z.act ? 70 : 62) * s, 2 + floor(z.ph * 1.3) % 8, z.hot, t, min(1, z.t * 5));
  if (z.k === 'bear') beast('bear', X, Y, (z.big ? 174 : 142) * s, z.atk > 0 ? 10 + min(5, floor((0.45 - z.atk) / 0.45 * 6)) : z.mv ? 2 + floor(z.ph * 1.2) % 8 : floor(t * 2) % 2, z.hot, t, min(1, z.t * 2));
  if (z.k === 'orb' || z.k === 'magnet') { const g = z.k === 'orb' ? 118 : 96, h = 26 * s; shade(X, Y, 20 * s, 0.35); add2(() => lit(VOLT, X, Y, 60 * s, 0.5)); pic('orb', (t * 14 + (z.ph || 0)) % 8, X, Y - h, g * s, { a: 0.55 }); pic('orb', (t * 14 + (z.ph || 0)) % 8, X, Y - h, g * s * 1.04, { add: 1 }); }
  if (z.k === 'lance') { const [A, B] = run(z.x, z.y, z.a), c = cos(A), n = sin(A), l = 150 * s; add2(() => { for (const [w, m, o] of [[z.w * 1.5, 1.4, 0.16], [z.w * 0.7, 1.1, 0.3], [8, 0.9, 0.7]]) { const g = x.createLinearGradient(X - c * l * m, Y - n * l * m, X, Y); g.addColorStop(0, 'rgba(255,190,70,0)'); g.addColorStop(1, `rgba(255,205,90,${o})`); x.lineCap = 'round'; x.lineWidth = w * s; x.strokeStyle = g; x.beginPath(); x.moveTo(X - c * l * m, Y - n * l * m); x.lineTo(X, Y); x.stroke(); } }); arrow(6, X - c * 40 * s, Y - n * 40 * s - 8, 150 * s, A + Math.PI / 2, 1); }
}
const run = (X, y, a) => { const x1 = X + cos(a) * 12, y1 = y + sin(a) * 12, A = Math.atan2(sy(y1) - sy(y), px(x1, y1) - px(X, y)); return [A]; };   // how a way over the field looks on the screen
function arrow(f, X, Y, l, rot, o = 1) { pic('shots', f, X, Y, l * 0.75, { h: l, rot, a: o }); }
function beast(k, X, Y, Z, f, hot, t, o) { // the druid's: seen from behind, as they run from the wall
  const [cx, cy, c] = CELL[k], j = Math.abs(sin(t * 10)) * 2; shade(X, Y, Z * 0.28, 0.3 * o); add2(() => lit(hot ? hue() : WILD, X, Y - Z * 0.28, Z * (hot ? 0.6 : 0.42), (hot ? 0.6 : 0.25) * o));
  x.globalAlpha = o; x.drawImage(I.foes, cx + (f % 4) * c, cy + floor(f / 4) * c, c, c, X - Z / 2, Y - Z * 0.9 - j, Z, Z); x.globalAlpha = 1; if (hot && S.hero.k === 'fire') { flame(X, Y - Z * 0.2, Z * 0.36, t, { a: 0.9 * o }); flame(X - Z * 0.16, Y - Z * 0.06, Z * 0.24, t + 0.7, { a: 0.9 * o }); }
}

// ---- those on the wall. act: when each of them last struck; between the blows the cooldown tells how far the hand is
const act = { h: [0, 9], l: [0, 9], r: [0, 9], p: Array.from({ length: 6 }, () => [0, 9]) };
const since = (q, atk, t) => { if (atk > q[1] + 0.05) q[0] = t; q[1] = atk; return t - (q[0] || -9); };
export const look = () => V.S.hero.k + (V.S.hero.path ? V.S.hero.path + (V.S.hero.legend ? 4 : 3) : V.S.picks < 2 ? 1 : 2);
export const mateLook = (q) => q.k + (q.path ? q.path + (q.master ? 4 : 3) : q.lv > 2 ? 2 : 1);
const bowFrame = (u, cd, calm) => (u < 0.09 ? 4 : u < 0.2 ? 5 : calm ? 0 : cd > 0.72 ? 0 : cd > 0.5 ? 1 : cd > 0.26 ? 2 : 3), magFrame = (u, cd, calm) => (u < 0.2 ? 2 : u < 0.36 ? 3 : !calm && cd < 0.22 ? 1 : 0);
const tips = {};
export const tipOf = (n) => tips[n] ||= (() => { const im = I[n], bow3 = n.startsWith('bow-'), [a, b] = bow3 ? [3, 2] : [2, 2], cw = im.width / a, ch = im.height / b, f = bow3 ? 3 : 2, [, g] = cnv(64); g.drawImage(im, (f % a) * cw, floor(f / a) * ch, cw, ch, 0, 0, 64, 64); const d = g.getImageData(0, 0, 64, 64).data; for (let i = 0; i < 64; i++) { let m = 0, c = 0; for (let j = 0; j < 64; j++) if (d[(i * 64 + j) * 4 + 3] > 90) { m += j; c++; } if (c) return [(m / c + 0.5) / 64 - 0.5, (i + 1) / 64]; } return [0, 0.2]; })();
function stands(n, f, X, Y, Z, u, t, seed) { // breathes, and gives under the shot
  const k = max(0, 1 - u / 0.22), b = sin(t * 2.6 + seed) * 0.014; shade(X, Y - 2, Z * 0.23, 0.34);
  if (n.startsWith('bow-')) pic(n, f, X, Y + k * 2.5, Z * 1.24, { ay: 0.93, kx: 1 + k * 0.04, ky: 1 - k * 0.05 + b }); else { const im = I[n], w = im.width / 2; x.save(); x.translate(X, Y + k * 2.5); x.scale(1 + k * 0.04, 1 - k * 0.05 + b); x.drawImage(im, (f % 2) * w, floor(f / 2) * w, w, w, -Z / 2, -Z * 0.93, Z, Z); x.restore(); }
}
const seat = {};   // where the weapon of each ends on the screen: from there his shots fly
function tower(s, i, t, calm) {
  const q = S.tower[s]; if (!q) return; const X = TOWER[i], Y = V.wallY + 50, u = since(i ? act.r : act.l, S.towerAtk[i], t);
  if (q.k !== 'pylon') { const n = mateLook(q), Z = 94 + (q.master ? 20 : q.path ? 10 : 0), [a, b] = tipOf(n); seat[X] = [X + a * Z, Y - Z * 0.93 + b * Z]; stands(n, magFrame(u, q.cd, calm), X, Y, Z, u, t, i * 2); if (u < 0.2) add2(() => lit(from(q.k), ...seat[X], 34 * (1 - u * 4), 0.9)); return; }
  const on = S.zones.some((b) => (b.k === 'beam' || b.k === 'sweep') && b.x0 === X), f = min(3, q.ways.length), Z = [78, 88, 98, 112][f]; shade(X, Y, 26, 0.35); pic('pylon', f, X, Y + 2, Z, { ay: 0.93 }); seat[X] = [X, Y - Z * [0.5, 0.58, 0.64, 0.66][f]]; add2(() => lit(BEAM, ...seat[X], 22 + f * 4 + sin(t * 5 + i) * 4 + (on ? 18 : 0), 0.8));
}
function garrison(t) {
  const { wallY } = V, rage = S.rage > 0, X6 = passOf(S.pass.men), bow = 'bow-' + (S.pass.spec[0] || 'plain'), calm = !S.e.some((e) => !e.dead && e.y < LEN - 20);
  if (rage) add2(() => { for (const X of [...TOWER, ...X6, HERO]) lit(GOLD, X, wallY + 20, 46 + sin(t * 14 + X) * 6, 0.6); });
  tower('left', 0, t, calm); tower('right', 1, t, calm);
  const h = S.hero, n = h.k === 'archer' ? 'bow-hero-' + look().slice(6) : look(), Z = 108 + (h.legend ? 24 : h.path ? 14 : S.picks > 1 ? 6 : 0), u = since(act.h, S.heroAtk, t), Y = wallY + 52, [a, b] = tipOf(n), g = n.startsWith('bow-') ? 1.24 : 1; seat[HERO] = [HERO + a * Z * g, Y - Z * 0.93 * g + b * Z * g];
  add2(() => lit(hue(), HERO, Y - 6, 50, 0.28)); stands(n, g > 1 ? bowFrame(u, h.cd, calm) : magFrame(u, h.cd, calm), HERO, Y, Z, u, t, 0); if (u < 0.16) add2(() => lit(hue(), ...seat[HERO], 40 * (1 - u * 5), 0.8));
  X6.forEach((X, i) => { const v = since(act.p[i], S.passAtk[i], t), z = 60 + min(8, S.pass.lv), y = wallY + 67 - (X6.length > 4 && i % 3 === 1 ? 5 : 0); seat[X] = [X, y - z * 0.95]; stands(bow, bowFrame(v, S.pass.cd[i], calm), X, y, z, v, t, i); });
}

// ---- beams and bolts
function bolt(p, col, w, q, n) { // the trunk of the drawn lightning, laid from one to the next; a long way is broken in pieces
  const im = I.zap, cw = im.width / 4, top = im.height * 0.04, len = im.height * 0.5; x.lineCap = 'round';
  for (let i = 0; i + 1 < p.length; i++) {
    const [ax, ay] = p[i], [bx, by] = p[i + 1], L = Math.hypot(bx - ax, by - ay); if (L < 4) continue; const m = max(1, Math.round(L / 130)), nx = (ay - by) / L, ny = (bx - ax) / L; let X = ax, Y = ay;
    for (let k = 1; k <= m; k++) {
      const j = k < m ? sin(n + i * 5 + k * 12.9) * 9 : 0, X2 = lerp(ax, bx, k / m) + nx * j, Y2 = lerp(ay, by, k / m) + ny * j, l = Math.hypot(X2 - X, Y2 - Y), h = min(84, max(34, l * 0.62)) * w;
      x.globalAlpha = 0.3 * (1 - q); x.strokeStyle = `rgb(${col})`; x.lineWidth = 12 * w; x.beginPath(); x.moveTo(X, Y); x.lineTo(X2, Y2); x.stroke();
      x.globalAlpha = 1 - q * q; x.save(); x.translate(X, Y); x.rotate(Math.atan2(Y2 - Y, X2 - X) - Math.PI / 2); if (sin(n * 3 + i * 7.7 + k * 4.1) > 0) x.scale(-1, 1); x.drawImage(im, (q < 0.25 && w > 0.8 ? 0 : q < 0.65 ? 1 : 2) * cw, top, cw, len, -h / 2, -3, h, l + 6); x.restore(); X = X2; Y = Y2;
    }
  }
  x.globalAlpha = 1;
}
function ray(ax, ay, bx, by, w, q, t) { // the pylon's: a red body, and the light of the drawn beam in it
  const l = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax); x.save(); x.translate(ax, ay); x.rotate(a); x.lineCap = 'round'; x.globalAlpha = 0.8 * q; x.strokeStyle = '#ff3a1c'; x.lineWidth = w * 1.5; x.beginPath(); x.moveTo(0, 0); x.lineTo(l, 0); x.stroke(); x.globalAlpha = q; x.globalCompositeOperation = 'lighter';
  const im = I.beam, h = im.height / 4; x.drawImage(im, 0, floor(t * 18) % 4 * h, im.width, h, 0, -w * 2.6, l, w * 5.2); x.restore(); x.globalAlpha = q; x.strokeStyle = '#fff6e6'; x.lineWidth = w * 0.55; x.lineCap = 'round'; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.globalAlpha = 1;
}
function beam(z, t) { // thin when one burns there, as thick as an arm when a dozen do
  const q = min(1, z.t * 6, z.act ? (4 - z.t) * 8 + 0.2 : 1), [X0, Y0] = seat[z.x0] || [z.x0, V.wallY - 20], s = far(z.y), X = px(z.x, z.y), Y = sy(z.y) - 10 * s, w = (z.act ? 5 : 3.2) + min(10, z.n) * (z.act ? 1 : 0.7) + sin(t * 40) * 0.8;
  ray(X0, Y0, X, Y, w, q, t); add2(() => { lit(BEAM, X0, Y0, 24 + w * 2, q); lit(BEAM, X, Y, z.r * (z.n ? 1.2 : 0.5) * s, 0.7 * q); }); pic('hit', 1 + t * 20 % 4, X, Y, (44 + w * 5) * s, { add: 1, a: q }); if (z.n) flame(X, Y + 12, (26 + w * 2) * s, t, { a: 0.9 * q });
  if (z.rays) for (const [ax, ay, e] of z.rays) if (!e.dead) ray(px(ax, ay), sy(ay) - 30 * far(ay), px(e.x, e.y), sy(e.y) - 14, w * 0.5, q, t); if (z.n && random() < 0.6) spray(z.x, z.y, 1, random() < 0.5 ? GOLD : BEAM, 130, 8, 0.4);
}
function great(z, t) { // the grown pylon: straight to the horizon, to and fro in a narrow strip, and whoever burns makes it thicker
  const q = min(1, z.t * 8, (z.dur * (z.act ? 4 : 1) - z.t) * 10 + 0.25), c = cos(z.a), n = sin(z.a), [X0, Y0] = seat[z.x0] || [z.x0, V.wallY - 20], w = (z.act ? 8 : 4.5) + z.n * (z.act ? 0.9 : 0.5) + sin(t * 43) * 0.9, u = min((LEN + 60 - 44) / max(0.05, n), 1300), xe = z.x0 + c * u, ye = 44 + n * u;
  if (V.live() && !((z.sc = (z.sc || 0) - 1) > 0)) { z.sc = 2; add({ k: 'scar', x: z.x0, a: z.a, w, u, life: z.act ? 1.3 : 0.7 }); }
  ray(X0, Y0, px(xe, ye), sy(ye), w, q, t); add2(() => { lit(BEAM, X0, Y0, 32 + w * 2.4, q); lit('255,240,210', X0, Y0, 10 + w * 1.4, q); });
  if (z.rays) for (const [ax, ay, e] of z.rays) if (!e.dead) ray(px(ax, ay), sy(ay) - 30 * far(ay), px(e.x, e.y), sy(e.y) - 14, w * 0.45, q, t); for (let k = z.act ? 2 : 1; k--;) { const d = rnd(30, u), y = 44 + n * d; if (y < LEN) spray(z.x0 + c * d, y, 1, random() < 0.5 ? GOLD : BEAM, 110, 7, 0.4); }
}

// ---- shots: a thing that flies over the field, its shadow under it
const FLY = { plain: 0, flame: 1, rime: 2, spark: 3, heavy: 4, twin: 5 };
function shot(s, a, t) {
  const wx = s.x - s.vx * DT * (1 - a), wy = s.y - s.vy * DT * (1 - a), k = far(wy), age = 1.6 - s.t, gx = px(wx, wy), gy = sy(wy), [A] = run(wx, wy, s.a); if (s.sx === undefined) { s.sx = 0; s.sy0 = 0; const m = seat[[HERO, ...TOWER, ...passOf(S.pass.men)].find((X) => Math.abs(X - (s.x - s.vx * age)) < 5)]; if (m) { s.sx = m[0] - px(s.x - s.vx * age, s.y - s.vy * age); s.sy0 = m[1] - sy(s.y - s.vy * age) + 18; } }
  const b = max(0, 1 - age / 0.16), X = gx + s.sx * b, Y = gy - 18 * k + s.sy0 * b, rot = A + Math.PI / 2; x.save(); x.globalAlpha = 0.22; x.translate(gx, gy + 2); x.rotate(A); x.fillStyle = '#0c101a'; x.beginPath(); x.ellipse(0, 0, 12 * k, 3 * k, 0, 0, TAU); x.fill(); x.restore();
  if (s.k === 'ball' || s.k === 'bird') { add2(() => lit(FIRE, X, Y, 34 * k, 0.6)); pic('ball', (s.k === 'bird' ? 4 : 0) + (t * 14 + s.a * 9) % 4, X, Y, (s.k === 'bird' ? 60 : 40) * k, { rot, ay: 0.35 }); return; }
  const hero = s.src === 'hero', f = s.k === 'ice' ? 7 : s.lit || s.flame ? 1 : s.rime ? 2 : s.spark ? 3 : s.k === 'bolt' ? 4 : hero ? 0 : S.pass.spec[0] === 'twin' ? 5 : 0, l = (f === 7 ? 46 : s.k === 'bolt' ? 48 : hero ? 46 : 36) * k, col = ['255,255,245', FIRE, ICE, VOLT, '225,232,255', '190,255,150', GOLD, ICE][f], c = cos(A), n = sin(A), m = l * (f ? 1.7 : 1.3);
  const g = x.createLinearGradient(X - c * m, Y - n * m, X, Y); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${f ? 0.5 : 0.3})`); x.strokeStyle = g; x.lineWidth = (f ? 6 : 3.5) * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - c * m, Y - n * m); x.lineTo(X, Y); x.stroke();   // the air behind it
  if (f && f !== 4 && f !== 5) add2(() => lit(col, X + c * l * 0.35, Y + n * l * 0.35, 13 * k, 0.6)); arrow(f, X, Y, l, rot);
}

// ---- R: three layers, under everybody, among them and over them
const UNDER = {
  scar(r, q) { const c = cos(r.a), n = sin(r.a), o = (1 - q) ** 1.5, x1 = r.x + c * 50, y1 = 44 + n * 30, x2 = r.x + c * r.u, y2 = 44 + n * r.u; x.lineCap = 'butt'; for (const [w, col, al] of [[r.w * 1.8, '30,16,12', 0.13], [r.w * 0.6, '255,120,40', 0.28]]) { const g = x.createLinearGradient(px(x1, y1), sy(y1), px(x2, y2), sy(y2)); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.3, `rgba(${col},${al * o})`); g.addColorStop(1, `rgba(${col},${al * o * 0.6})`); x.strokeStyle = g; x.lineWidth = w; x.beginPath(); x.moveTo(px(x1, y1), sy(y1)); x.lineTo(px(x2, y2), sy(y2)); x.stroke(); } },   // the ground still glows where the great beam has been
  snow(r, q) { const s = far(r.y), X = px(r.x, r.y), Y = sy(r.y); pic('marks', 2, X, Y, r.r * 2.3 * s, { a: 1 - q }); },
  ring(r, q) { const k = 1 - (1 - q) ** 3, s = far(r.y), X = px(r.x, r.y), Y = sy(r.y); for (const [w, a] of [[2.2, 0.28], [1, 0.9]]) ell(X, Y, r.r * k * s, (r.w * (1 - q) + 1) * w, `rgb(${r.col})`, (1 - q) * a); },
};
const film = (r, q) => { const s = far(r.y), w = r.w * s; pic(r.n, r.from + q * (r.to - r.from), px(r.x, r.y), sy(r.y) - (r.up || 0) * s, w, { ay: r.ay ?? (r.under ? 0.5 : 0.5), flip: r.flip, rot: r.rot, add: r.add, a: r.a ?? 1 }); };
const AMID = { body(r, q, t) { body(r, t); }, film };
const ABOVE = {
  shell(r, q, t) { const [x0, y0] = seat[r.x0] || [r.x0, V.wallY - 10], s = far(r.y * q), X = lerp(x0, px(r.x, r.y), q), Y = lerp(y0, sy(r.y), q) - sin(q * Math.PI) * (r.lava ? 120 : 80); shade(px(lerp(r.x0, r.x, q), r.y * q), sy(r.y * q), 12 * s, 0.25); if (r.bomb) { const z = r.bomb * 1.15 * (1 + 0.25 * sin(q * Math.PI)); x.save(); x.translate(X, Y); x.rotate(q * 7); icon(x, ['tricks', 20], -z / 2, -z / 2, z); x.restore(); add2(() => lit(FIRE, X, Y, z * 0.5, 0.5)); if (random() < 0.5) puff(px(X, 0), 0, SMOKE, { dark: 1, z: V.wallY - Y, r: 5, life: 0.35 }); } else { add2(() => lit(FIRE, X, Y, 36)); pic('meteor', 4 + t * 12 % 4, X, Y, 46 * s); if (random() < 0.6) puff(X, 0, FIRE, { z: V.wallY - Y, r: 11, life: 0.3 }); } },
  meteor(r, q, t) { const s = far(r.y) * r.z, X1 = px(r.x, r.y), Y1 = sy(r.y), X = X1 + (1 - q) * 110, Y = Y1 - (1 - q) * 430; shade(X1, Y1, 30 * s * q, 0.45 * q); add2(() => lit(FIRE, X, Y, 50 * s, 0.6)); pic('meteor', t * 14 % 4, X, Y, 84 * s, { rot: Math.atan2(110, 430), ay: 0.8 }); },
  fall(r, q, t) { // an arrow out of the sky: it stays in the ground for a while
    const s = far(r.y), d = min(1, r.t / 0.15), u = (1 - d) * 280, X = px(r.x, r.y) + sin(r.a) * u, Y = sy(r.y) - u, l = 44 * s; if (d < 1) { arrow(r.f, X - sin(r.a) * -l * 0.5, Y - l * 0.5, l, Math.PI + r.a, 1); return; }
    if (!r.down) { r.down = 1; if (random() < 0.4) play('poof', r.x, r.y, 22, { life: 0.28, ay: 0.7, a: 0.7 }); } const j = r.t < 0.35 ? sin(r.t * 70) * (0.35 - r.t) * 0.5 : 0, im = I.shots, cw = im.width / 4, ch = im.height / 2, o = r.t > r.life - 0.35 ? (r.life - r.t) / 0.35 : 1;
    x.save(); x.globalAlpha = o; x.translate(X, Y); x.rotate(Math.PI - r.a * 0.8 + j); x.drawImage(im, (r.f % 4) * cw, floor(r.f / 4) * ch + ch * 0.26, cw, ch * 0.74, -l * 0.375, 0, l * 0.75, l * 0.74); x.restore(); },
  snow(r) { for (let i = 0; i < 2; i++) { const a = rnd(0, TAU), d = rnd(0.2, 1) * r.r; puff(r.x + cos(a) * d, r.y + sin(a) * d, PALE, { z: rnd(6, 60), vx: -sin(a) * 170, vy: cos(a) * 110, r: rnd(4, 10), life: 0.45 }); } if (random() < 0.22) { const a = rnd(0, TAU), d = rnd(0, 0.8) * r.r; play('ice', r.x + cos(a) * d, r.y + sin(a) * d * 0.7, rnd(50, 84), { ay: 0.76, life: 0.5 }); } },
};
const LIGHT = { // those that shine
  zap(r, q) { const pts = r.pts.map(([a, b], i) => (i || !seat[a] ? [px(a, b), sy(b) - 16 * far(b)] : seat[a])); bolt(pts, r.col, r.w, q, r.n + floor(r.t * 24) * 7); },
  sky(r, q) { const s = far(r.y), X = px(r.x, r.y), Y = sy(r.y); x.globalAlpha = (1 - q) ** 0.6; const im = I.zap, cw = im.width / 4, w = r.w * s; x.drawImage(im, (r.f + floor(q * 3)) % 4 * cw, 0, cw, im.height, X - w / 2, -30, w, Y + 30 + im.height * 0 + w * 0.06); x.globalAlpha = 1; lit(r.col, X, Y - 6, w * 0.7, 1 - q); },
};

// ---- the air of the place: motes over the grass, glow-worms over the bog, embers over the ash
const AIR = [['255,250,200', 0.35, 6], ['190,255,150', 0.7, -4], ['255,130,50', 0.85, 26]], motes = Array.from({ length: 16 }, (_, i) => ({ x: (i * 97) % W, y: (i * 61) % 640, p: i * 1.7, r: 3 + i % 4 }));
const air = (t) => add2(() => { const [col, o, v] = AIR[V.place] || AIR[0]; for (const m of motes) { const Y = ((m.y - t * v) % 640 + 640) % 640; lit(col, (m.x + sin(t * 0.5 + m.p) * 22 + W) % W, Y, m.r * (1 + 0.3 * sin(t * 2 + m.p)), o * (0.5 + 0.5 * sin(t * 1.3 + m.p))); } });

function area(s, X, y, t, a) { // what the blow will reach
  const B = S.blow(s); x.fillStyle = `rgba(255,240,170,${0.16 * a})`; x.strokeStyle = `rgba(255,244,190,${0.95 * a})`; x.lineWidth = 3; x.setLineDash([9, 6]); x.lineDashOffset = -t * 30; x.beginPath();
  const go = (l) => l.forEach(([u, v], i) => (i ? x.lineTo(px(u, v), sy(v)) : x.moveTo(px(u, v), sy(v)))), at = seatAt(s);
  if (B.shape === 'ring') go(Array.from({ length: 33 }, (_, i) => [X + cos(i / 32 * TAU) * B.r, y + sin(i / 32 * TAU) * B.r])); else if (B.shape === 'band') go([[-40, y + B.h], [W + 40, y + B.h], [W + 40, y - B.h], [-40, y - B.h]]); else if (B.shape === 'all') go([[4, LEN], [W - 4, LEN], [W - 4, 4], [4, 4]]);
  else { const y0 = s[0] === 'h' ? 30 : 40, an = Math.atan2(max(20, y - y0), X - at), c = cos(an), n = sin(an), p = (f, g) => [at + c * f - n * g, y0 + n * f + c * g]; go([p(0, -B.w), p(760, -B.w), p(760, B.w), p(0, B.w)]); }
  x.closePath(); x.fill(); x.stroke(); x.setLineDash([]);
}
export const seatAt = (s) => (s === 'left' ? TOWER[0] : s === 'right' ? TOWER[1] : HERO);

let wallWas = 0;
export function draw(a, t, dt) {
  S = V.S; const { K, H, wallY, aim } = V; ground(); x.setTransform(K, 0, 0, K, 0, 0); x.globalAlpha = 1; const wall = () => { const n = S ? (S.wall > 66 ? 0 : S.wall > 33 ? 1 : 2) : 0, im = I['wall' + n]; if (n !== wallWas) { if (n > wallWas) { jolt(5); for (const X of [70, 150, 250, 320]) play('slam', X, 2, 110, { life: 0.6 }); } wallWas = n; } x.drawImage(im, 0, wallY - 24, W, W * im.height / im.width); };
  if (!S) { x.drawImage(bg, 0, 0, W, H); wall(); return; }
  shake *= Math.exp(-9 * dt); if (shake > 0.2) x.setTransform(K, 0, 0, K, sin(t * 83) * shake * K * 0.5, cos(t * 71) * shake * K * 0.5); x.drawImage(bg, 0, 0, W, H);
  // the ground
  for (const m of M) pic('marks', m.f, px(m.x, m.y), sy(m.y), m.w * far(m.y), { a: min(0.85, (m.life - m.t) * 0.8), flip: m.flip });
  for (const z of S.zones) lying(z, t); for (const r of R) if (!(r.wait > 0)) { UNDER[r.k]?.(r, r.t / r.life, t); if (r.k === 'film' && r.under) film(r, r.t / r.life); }
  for (const s of S.e) if (s.k === 'shaman' && !s.dead && s.stun <= 0) ell(px(s.x, s.y), sy(s.y), 90 * far(s.y), 3, '#7dff6a', 0.35);
  if (aim) { if (aim.y !== undefined) area(aim.s, aim.x, aim.y, t, 1); else if (aim.t > 0.12 && S.ready(aim.s)) { if ((aim.spotT = (aim.spotT || 0) - dt) < 0) { aim.spot = S.spot(aim.s); aim.spotT = 0.1; } if (aim.spot) area(aim.s, aim.spot.x, aim.spot.y, t, 0.7); } }
  // those who stand on it, the far ones first
  const L = []; for (const e of S.e) if (!e.dead) L.push([lerp(e.ly ?? e.y, e.y, a), e, 0]); for (const z of S.zones) if (STAND.has(z.k)) L.push([z.y || 0, z, 1]); for (const r of R) if ((r.k === 'body' || r.k === 'film' && !r.under && !r.add) && !(r.wait > 0)) L.push([r.k === 'body' ? r.y + 8 : r.y - 6, r, 2]); L.sort((p, q) => q[0] - p[0]);
  x.fillStyle = 'rgba(12,16,26,.3)'; x.beginPath(); for (const [y, o, z] of L) if (!z) { const X = px(lerp(o.lx ?? o.x, o.x, a), y), r = o.r * 1.1 * far(y); x.moveTo(X + r, sy(y)); x.ellipse(X, sy(y), r, r * 0.4, 0, 0, TAU); } x.fill();
  for (const [, o, z] of L) if (z === 2) AMID[o.k](o, o.t / o.life, t); else if (z) standing(o, t); else foe(o, a, t);
  for (const r of R) if (r.k !== 'body' && r.k !== 'film' && !(r.wait > 0)) ABOVE[r.k]?.(r, r.t / r.life, t);
  for (const p of P) if (p.chip !== undefined || p.dark) { const X = px(p.x, p.y), Y = sy(p.y) - p.z, q = p.t / p.life; x.globalAlpha = min(1, (1 - q) * 2); if (p.dark) { x.globalAlpha = (1 - q) * 0.6; x.fillStyle = `rgb(${p.col})`; x.beginPath(); x.arc(X, Y, p.r * (0.6 + q), 0, TAU); x.fill(); } else { x.save(); x.translate(X, Y); x.rotate(p.a); x.drawImage(spikes[p.chip], -p.r * 0.36, -p.r / 2, p.r * 0.72, p.r * 1.1); x.restore(); } } x.globalAlpha = 1;
  air(t); wall(); garrison(t); for (const s of S.shots) shot(s, a, t);
  for (const r of R) if (r.k === 'film' && r.add && !(r.wait > 0)) film(r, r.t / r.life);
  add2(() => { for (const p of P) if (p.chip === undefined && !p.dark) { const q = p.t / p.life, r = p.r * (0.6 + 0.5 * q) * far(p.y); x.globalAlpha = (1 - q) * 0.9; x.drawImage(glowOf(p.col), px(p.x, p.y) - r, sy(p.y) - p.z - r, r * 2, r * 2); } x.globalAlpha = 1; for (const r of R) LIGHT[r.k]?.(r, r.t / r.life); });
  for (const z of S.zones) if (z.k === 'beam') beam(z, t); else if (z.k === 'sweep') great(z, t);
  x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = '#152238'; for (const n of N) { const q = n.t / 0.75, X = px(n.x, n.y) + n.dx, Y = sy(n.y) - 40 - q * 26; x.globalAlpha = min(1, (1 - q) * 2.2); x.font = `900 ${n.big ? 19 : 14}px system-ui`; x.strokeText(n.n, X, Y); x.fillStyle = `rgb(${from(n.src) === FIRE ? '255,207,112' : from(n.src) === GOLD ? '255,245,205' : '205,225,255'})`; x.fillText(n.n, X, Y); } x.globalAlpha = 1;
}
