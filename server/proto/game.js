// Prototype: the picture, the fingers and the screens over battle.js. Canvas 2D, the old game's drawings.
import { W, LEN, DT, HERO, TOWER, PASS, WAVES, KIND, SLOTS, BLOW, LEVELS, makeBattle, PLAYERS } from './battle.js';
import { LEVEL, BLOWS, FORM, WAY, SPEC, PATH, LEGEND, LINK, FOE, T } from './ru.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), A = '../art/';
const cv = $('c'), x = cv.getContext('2d', { alpha: false }), TAU = Math.PI * 2, { sin, cos, min, max, floor, random } = Math;
const clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + random() * (b - a);
const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });
const cnv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const I = {}, HEROES = LEVELS.map((l) => l.hero);
async function pictures() {
  const want = { foes: A + 'foes.webp', tricks: A + 'tricks.webp', relics: A + 'relics.webp', m: 'machines.webp', wall: 'wall.webp', g0: A + 'field.webp', d0: A + 'decor.webp' };
  ['swamp', 'ember'].forEach((p, i) => { want['g' + (i + 1)] = `${A}place/${p}-field.webp`; want['d' + (i + 1)] = `${A}place/${p}-decor.webp`; });
  for (const c of ['boss', 'ram', 'witch']) want[c] = `${A}chief/${c}.webp`;
  for (const h of HEROES) for (const l of ['1', '2', 'a3', 'a4', 'b3', 'b4']) want[h + l] = `${A}hero/${h}-${l}.webp`;
  await Promise.all(Object.entries(want).map(async ([k, u]) => { I[k] = await load(u); }));
}

// ---- sprites
const CELL = { troll: [0, 0, 256], boss: [0, 0, 512], ram: [0, 0, 512], witch: [0, 0, 512] };
['goblin', 'spear', 'armor', 'runner', 'shaman', 'bomber', 'bat', 'wolf'].forEach((k, i) => { CELL[k] = [(i % 4) * 768, 1024 + (i >> 2) * 768, 192]; });
const SIZE = { goblin: 55, armor: 60, runner: 72, shaman: 76, bomber: 70, bat: 60, troll: 126, boss: 206, ram: 214, witch: 196 };
const sheet = (k) => (KIND[k].boss ? I[k] : I.foes), cols = (k) => (KIND[k].boss ? 2 : 4), ice = {}, white = {};
function tinted(k, f, col, a) { const [cx, cy, c] = CELL[k], n = cols(k), [q, g] = cnv(c); g.drawImage(sheet(k), cx + (f % n) * c, cy + floor(f / n) * c, c, c, 0, 0, c, c); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, c, c); return q; }
const glows = {};
function glowOf(col) { if (glows[col]) return glows[col]; const [c, g] = cnv(64), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${col},1)`); r.addColorStop(0.35, `rgba(${col},.45)`); r.addColorStop(1, `rgba(${col},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return glows[col] = c; }
const ICE = '90,190,255', PALE = '200,240,255', FIRE = '255,140,40', GOLD = '255,215,110', VOLT = '150,170,255', GREEN = '120,255,110', TAR = '60,36,20', SMOKE = '70,60,60';
const HUE = { fire: FIRE, archer: GOLD, storm: VOLT }, hue = () => HUE[S?.hero.k] || GOLD;
const BEAM = '255,95,70', FROM = { pylon: BEAM, cannon: FIRE, fire: FIRE, tar: FIRE, storm: GOLD, frost: ICE, ballista: GOLD, pass: GOLD, guard: GOLD }, from = (s) => (s === 'hero' ? hue() : FROM[s] || GOLD);
const spikes = [], sparks = [];
function makeSpikes() { // faceted crystals, drawn once; and the charge on an enemy, one to six
  for (let n = 0; n < 5; n++) {
    const [c, g] = cnv(96, 160), lean = (n - 2) * 5, top = 12 + (n * 37 % 40), w = 26 + (n * 13 % 12), m = 48, b = 152;
    const L = [m - w, b], LM = [m - w * 0.85 + lean * 0.4, top + 44], P0 = [m + lean, top], RM = [m + w * 0.8 + lean * 0.4, top + 52], Rr = [m + w, b], C = [m - 3 + lean * 0.4, top + 60], B = [m - 4, b];
    const face = (p, col) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fillStyle = col; g.fill(); };
    face([L, LM, P0, RM, Rr], '#5bbcf2'); face([L, LM, C, B], '#8fdcff'); face([LM, P0, C], '#d9f6ff'); face([P0, RM, C], '#7accf8'); face([C, RM, Rr, B], '#3f97dc');
    g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#173a63'; g.beginPath(); [L, LM, P0, RM, Rr].forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.stroke();
    spikes.push(c);
  }
  for (let n = 0; n <= 6; n++) for (let v = 0; v < 3; v++) {
    const [c, g] = cnv(96); g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < n; i++) { const a = i / n * TAU + v * 0.7 + n, r = 30 + (i * 7 + v * 5) % 9, p = [[48 + cos(a) * r, 48 + sin(a) * r]]; for (let j = 1; j < 4; j++) p.push([48 + cos(a + j * 0.2) * (r + (j % 2 ? 9 : -5)), 48 + sin(a + j * 0.2) * (r + (j % 2 ? 9 : -5))]); for (const [w, col] of [[9, 'rgba(80,90,255,.45)'], [3.5, '#f4f2ff']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); p.forEach((q, k) => (k ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); } }
    (sparks[n] ||= []).push(c);
  }
}
// the icons the old sheets have not got: 100 by 100, thick dark outline as there
const OWN = {
  meteor(g) { for (const [w, col] of [[14, '#1a1420'], [0, '#ff6a1a']]) { g.beginPath(); g.moveTo(16, 48); g.quadraticCurveTo(36, 30, 50, 4); g.quadraticCurveTo(54, 20, 62, 22); g.quadraticCurveTo(78, 12, 95, 5); g.quadraticCurveTo(86, 26, 80, 38); g.quadraticCurveTo(88, 46, 96, 50); g.quadraticCurveTo(70, 66, 54, 86); g.closePath(); if (w) { g.lineWidth = w; g.strokeStyle = col; g.stroke(); } g.fillStyle = col; g.fill(); } g.fillStyle = '#ffc53d'; g.beginPath(); g.moveTo(26, 46); g.quadraticCurveTo(50, 36, 72, 22); g.quadraticCurveTo(64, 50, 54, 74); g.closePath(); g.fill(); blob(g, 35, 66, 26, '#8a4b35', '#1a1420'); blob(g, 27, 58, 7, '#5f2f22'); blob(g, 45, 71, 6, '#5f2f22'); blob(g, 29, 78, 4.5, '#5f2f22'); blob(g, 42, 54, 4, '#ffb13d'); },
  twister(g) { for (const [grow, col] of [[5, '#1a1420'], [0, '']]) for (let i = 0; i < 5; i++) { g.fillStyle = col || ['#ff6a1a', '#ff8c26', '#ffa935', '#ffc650', '#ffe68a'][i]; g.beginPath(); g.ellipse(50 + sin(i * 1.5) * 6, 18 + i * 16, 40 - i * 7.4 + grow, 11 - i * 1.1 + grow, -0.1, 0, TAU); g.fill(); } g.lineWidth = 3; g.strokeStyle = 'rgba(120,30,0,.55)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(50 + sin(i * 1.5) * 6, 18 + i * 16, 30 - i * 6, 6, -0.1, 0.2, 2.7); g.stroke(); } },
  pylon(g) { // a red crystal in a stone claw
    const poly = (p, col, w) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); if (w) { g.lineWidth = w; g.strokeStyle = '#1a1420'; g.stroke(); } g.fillStyle = col; g.fill(); };
    poly([[20, 96], [30, 66], [70, 66], [80, 96]], '#6d7690', 9); poly([[20, 96], [30, 66], [46, 66], [40, 96]], '#939db8'); poly([[26, 70], [18, 42], [30, 48], [38, 68]], '#808aa6', 7); poly([[74, 70], [82, 42], [70, 48], [62, 68]], '#5a627a', 7);
    poly([[50, 3], [70, 28], [62, 62], [38, 62], [30, 28]], '#ff5a3c', 9); poly([[50, 3], [52, 32], [38, 62], [30, 28]], '#ff8f5c'); poly([[50, 3], [52, 32], [70, 28]], '#ffd0a0'); poly([[52, 32], [62, 62], [38, 62]], '#e03a2c'); blob(g, 45, 24, 5, '#fff4dc');
  },
  rain(g) { for (const [X, Y] of [[24, 12], [52, 2], [78, 18]]) dart(g, X, Y, X - 6, Y + 70, 1); },
  lance(g) { dart(g, 14, 90, 88, 12, 1.9); },
  orb(g) { g.drawImage(glowOf(VOLT), 0, 0, 100, 100); blob(g, 50, 50, 24, '#8fa0ff', '#1a1a3c'); blob(g, 46, 45, 12, '#f2f4ff'); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, p = [25, 33, 36, 46].map((r, j) => [50 + cos(a + (j % 2 ? 0.22 : -0.1)) * r, 50 + sin(a + (j % 2 ? 0.22 : -0.1)) * r]); for (const [w, c] of [[9, '#1a1a3c'], [4, '#ffe66b']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); p.forEach((q, j) => (j ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); } } },
  magnet(g) { const arc = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(24, 76); g.lineTo(24, 46); g.arc(50, 46, 26, Math.PI, 0); g.lineTo(76, 76); g.stroke(); }; g.lineCap = 'butt'; arc(34, '#1a1420'); arc(24, '#7a5cf0'); g.lineWidth = 24; g.strokeStyle = '#e8ecf8'; for (const X of [24, 76]) { g.beginPath(); g.moveTo(X, 62); g.lineTo(X, 76); g.stroke(); } g.lineWidth = 5; g.strokeStyle = '#1a1420'; g.strokeRect(9.5, 62, 29, 16); g.strokeRect(61.5, 62, 29, 16); g.lineCap = 'round'; for (const [w, c] of [[8, '#1a1420'], [4, '#ffe66b']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(44, 70); g.lineTo(52, 80); g.lineTo(48, 84); g.lineTo(57, 94); g.stroke(); } },
};
const blob = (g, X, Y, r, col, line) => { g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fillStyle = col; g.fill(); if (line) { g.lineWidth = 5; g.strokeStyle = line; g.stroke(); } };
function dart(g, x0, y0, x1, y1, z) { // an arrow with feathers
  const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); g.save(); g.translate(x0, y0); g.rotate(a); g.lineJoin = 'round';
  const body = () => { g.beginPath(); g.moveTo(l, 0); g.lineTo(l - 16 * z, -9 * z); g.lineTo(l - 13 * z, 0); g.lineTo(l - 16 * z, 9 * z); g.closePath(); }, shaft = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(4, 0); g.lineTo(l - 13 * z, 0); g.stroke(); }, tail = () => { g.beginPath(); for (const s of [-1, 1]) { g.moveTo(16 * z, 0); g.lineTo(8 * z, 7 * z * s); g.lineTo(-2, 7 * z * s); g.lineTo(4 * z, 0); } };
  shaft(6 * z + 4, '#1a1420'); g.strokeStyle = '#1a1420'; g.lineWidth = 6; body(); g.stroke(); tail(); g.stroke(); shaft(4 * z, '#c98a3c'); g.fillStyle = '#ffcf52'; body(); g.fill(); g.fillStyle = '#ff7a3c'; tail(); g.fill(); g.restore();
}
const own = {}, bow = {};
const DYE = { flame: '#ff4a1c', rime: '#2f9dff', spark: '#8a5cff', heavy: '#8d95a8', twin: '#4fd12e' };
function archerOf(spec) { // the men in the passages wear what they shoot
  const k = spec[0] || ''; if (bow[k]) return bow[k]; const [c, g] = cnv(768, 384), im = I.archer1; g.drawImage(im, 0, 0, 768, 384, 0, 0, 768, 384);
  if (k) { g.globalCompositeOperation = 'color'; g.globalAlpha = 0.75; g.fillStyle = DYE[k]; g.fillRect(0, 0, 768, 384); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.35; g.fillRect(0, 0, 768, 384); g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1; g.drawImage(im, 0, 0, 768, 384, 0, 0, 768, 384); }
  return bow[k] = c;
}
function prepare() {
  for (const k of Object.keys(KIND)) { ice[k] = tinted(k, KIND[k].boss ? 0 : 4, '#58c4ff', 0.6); white[k] = tinted(k, KIND[k].boss ? 0 : 2, '#ffffff', 0.8); }
  makeSpikes(); for (const k of Object.keys(OWN)) { const [c, g] = cnv(200); g.scale(1.84, 1.84); g.translate(4, 4); g.lineCap = g.lineJoin = 'round'; OWN[k](g); own[k] = c; }
}

// ---- the screen: 390 across; the field is squeezed on short phones. Sharp while the phone keeps up with it
let K = 1, H = 844, wallY = 640, ky = 1, bg = null, bgFor = '', dens = min(3, devicePixelRatio || 1);
const sy = (y) => wallY - y * ky;
function fit() { const r = $('app').getBoundingClientRect(), d = min(dens, devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); K = cv.width / W; H = cv.height / K; const safe = parseFloat(getComputedStyle($('acts')).bottom) || 12; wallY = H - 188 - safe * W / r.width; ky = min(1.05, (wallY - 20) / (LEN - 10)); bgFor = ''; }
addEventListener('resize', fit);
let place = 0, slowN = 0, slowT = 0;
function pace(dt) { slowT += dt; if (++slowN < 90) return; const f = slowT / slowN; slowN = slowT = 0; if (f > 0.023 && dens > 1.25 && !bot) { dens = max(1.25, dens - 0.5); fit(); } }
function ground() {
  const key = place + ':' + H + ':' + K; if (bgFor === key) return; bgFor = key;
  const [c, g] = cnv(cv.width, cv.height); g.scale(K, K); g.fillStyle = '#171b28'; g.fillRect(0, 0, W, H);
  const gi = I['g' + place], dh = max(wallY + 130, W * 1.5); g.drawImage(gi, 0, 0, dh / 1.5 < W ? W : dh / 1.5, dh);
  const d = I['d' + place]; for (let i = 0; i < 15; i++) { const s = i % 2, f = (i * 7) % 6, z = 60 + (i * 31) % 34, y = (i / 15) * (wallY - 10); g.drawImage(d, (f % 3) * 512, floor(f / 3) * 512, 512, 512, s ? W - z * 0.42 - (i % 3) * 3 : -z * 0.58 + (i % 3) * 3, y - z * 0.6, z, z); }
  const v = g.createLinearGradient(0, 0, 0, 110); v.addColorStop(0, 'rgba(15,20,35,.6)'); v.addColorStop(1, 'rgba(15,20,35,0)'); g.fillStyle = v; g.fillRect(0, 0, W, 110);
  g.fillStyle = 'rgba(10,14,24,.35)'; g.beginPath(); g.ellipse(W / 2, wallY + 8, W * 0.6, 22, 0, 0, TAU); g.fill();
  g.drawImage(I.wall, 0, wallY - 2, W, W * I.wall.height / I.wall.width); g.fillStyle = '#1c2133'; g.fillRect(0, wallY + 112, W, H);
  bg = c;
}

// ---- effects: P puffs, N numbers, R things that live a moment
let P = [], N = [], R = [], shake = 0, red = 0, modAt = [9, 9];
const puff = (x0, y0, col, o = {}) => { if (P.length < 460) P.push({ x: x0, y: y0, vx: 0, vy: 0, g: 0, r: 8, t: 0, life: 0.5, col, ...o }); };
const spray = (x0, y0, n, col, v, r, life = 0.5) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), q = rnd(0.3, 1) * v; puff(x0, y0, col, { vx: cos(a) * q, vy: sin(a) * q + 30, g: 190, r: r * rnd(0.6, 1.3), life: life * rnd(0.6, 1.2) }); } };
const chips = (x0, y0, n, v) => { for (let i = 0; i < n && P.length < 460; i++) { const a = rnd(0, TAU), q = rnd(0.35, 1) * v; P.push({ chip: i % 5, x: x0, y: y0, vx: cos(a) * q, vy: sin(a) * q * 0.8 + 60, g: 330, r: rnd(7, 17), t: 0, life: rnd(0.45, 0.9), a, va: rnd(-9, 9) }); } };
const add = (o) => { if (R.length < 200) R.push({ t: 0, life: 0.4, ...o }); }, ring = (x0, y0, r, col, life = 0.45, w = 7) => add({ k: 'ring', x: x0, y: y0, r, col, life, w }), jolt = (v) => { shake = max(shake, v); };
let wordT = 0; const word = (s, c = '') => { const w = $('word'); if (performance.now() - wordT < 500 && !c.includes('!')) return; wordT = performance.now(); w.textContent = s; w.className = ''; void w.offsetWidth; w.className = 'go ' + c.replace('!', ''); };
const seatAt = (s) => (s === 'left' ? TOWER[0] : s === 'right' ? TOWER[1] : HERO);
const EV = {
  shot() { sound('whoosh', 0.06, 1.8, 0.16); }, cast() { sound('whoosh', 0.12, 1.1, 0.2); }, hit(e) { puff(e.x, e.y + 14, e.heavy ? GOLD : PALE, { r: e.heavy ? 18 : 11, life: 0.14 }); if (e.heavy) sound('thud', 0.1, 1.6, 0.12); },
  num(e) { if (N.length < 12 && (e.act ? e.n > 30 : e.n > 110)) N.push({ ...e, t: 0, dx: rnd(-8, 8) }); },
  dead(e) { const c = from(e.src); if (c === ICE) chips(e.x, e.y + 14, 2, 150); else spray(e.x, e.y + 14, 3, c, 90, 8); if (e.k === 'troll') { sound('boom', 0.5, 0.6); ring(e.x, e.y, 60, c); } },
  cannon(e) { modAt[e.i] = 0; sound('boom', 0.24, 1.4, 0.08); add({ k: 'shell', x0: e.x0, x: e.x, y: e.y, life: e.quick ? 0.4 : 0.6 }); },
  pot(e) { modAt[e.x0 < HERO ? 0 : 1] = 0; sound('whoosh', 0.2, 0.7, 0.1); add({ k: 'shell', pot: e.big ? 46 : 26, x0: e.x0, x: e.x, y: e.y, life: 0.65 }); }, splat(e) { add({ k: 'blot', x: e.x, y: e.y, r: e.r, life: 0.9 }); for (let i = 0; i < 8; i++) puff(e.x + rnd(-0.6, 0.6) * e.r, e.y + rnd(-0.5, 0.5) * e.r, TAR, { dark: 1, vy: 60, g: 260, r: rnd(6, 13), life: 0.5 }); sound('thud', 0.25, 0.6, 0.1); },
  ballista(e) { modAt[e.i] = 0; sound('twang', 0.3, 0.7); },
  beam(e) { modAt[e.i] = 0; sound('stonehit', e.act ? 0.4 : 0.1, 2.3, 0.1); if (e.act) sound('bong', 0.4, 1.9); puff(TOWER[e.i], 18, BEAM, { r: e.act ? 70 : 34, life: 0.25 }); },
  kindled(e) { ring(e.x, e.y, e.r * 2, FIRE, 0.5, 12); puff(e.x, e.y + 40, FIRE, { r: e.r * 2.2, life: 0.4 }); spray(e.x, e.y + 20, 16, GOLD, 240, 12); sound('boom', 0.5, 0.8); sound('whoosh', 0.6, 0.6); },
  flame(e) { modAt[e.x < HERO ? 0 : 1] = 0; const n = e.far > 300 ? 5 : 4; for (let i = 0; i < n; i++) { const a = e.a + rnd(-0.13, 0.13), v = e.far * rnd(1.5, 2.2); puff(e.x, 34, random() < 0.3 ? GOLD : FIRE, { vx: cos(a) * v, vy: sin(a) * v, r: rnd(13, 24), life: rnd(0.3, 0.46) }); } sound('whoosh', 0.1, 0.6, 0.3); },
  bolt(e) { if (e.src === 'storm') modAt[e.pts[0][0] < HERO ? 0 : 1] = 0; const c = from(e.src); add({ k: 'zap', pts: e.pts, life: e.thin ? 0.13 : 0.2, col: c, n: random() * 99, w: e.thin ? 0.6 : 1 }); if (!e.thin) { for (const p of e.pts.slice(1)) puff(p[0], p[1], c, { r: 18, life: 0.18 }); sound('stonehit', 0.13, 2.1, 0.1); } },
  sky(e) { const c = e.big ? VOLT : GOLD; add({ k: 'zap', pts: [[e.x + rnd(-30, 30), LEN + 60], [e.x, e.y]], life: 0.24, col: c, n: random() * 99, w: e.big ? 2 : 1.5 }); ring(e.x, e.y, e.big ? 46 : 34, c, 0.3, 6); puff(e.x, e.y + 8, c, { r: e.big ? 56 : 40, life: 0.2 }); sound('boom', 0.24, 1.7, 0.07); sound('stonehit', 0.2, 1.6, 0.07); },
  lava(e) { add({ k: 'shell', lava: 1, x0: HERO, x: e.x, y: e.y, life: 0.75 }); sound('whoosh', 0.2, 0.6, 0.2); },
  meteor(e) { add({ k: 'meteor', x: e.x, y: e.y, z: e.big ? 1.9 : 1, life: 0.55 }); sound('whoosh', 0.22, e.big ? 0.5 : 0.8, 0.1); },
  blast(e) { const c = from(e.src); ring(e.x, e.y, e.r, c, 0.35, 8); puff(e.x, e.y + 10, c, { r: e.r * 1.4, life: 0.25 }); spray(e.x, e.y, e.big ? 16 : 7, c, e.big ? 260 : 150, 13); sound('thud', 0.4, 0.9, 0.06); if (e.big) { jolt(4); sound('boom', 0.6, 0.7); } },
  puff(e) { puff(e.x, e.y + 10, FIRE, { r: e.r * 1.1, life: 0.22 }); spray(e.x, e.y + 8, 2, FIRE, 80, 8, 0.35); sound('thud', 0.08, 1.8, 0.15); }, chill(e) { puff(e.x, e.y + 10, ICE, { r: e.r, life: 0.25 }); chips(e.x, e.y + 10, 2, 120); sound('glasshit2', 0.08, 1.7, 0.12); },
  flare(e) { puff(e.x, e.y + 10, FIRE, { r: e.r ? e.r * 1.6 : 30, life: 0.35 }); if (e.r) { ring(e.x, e.y, e.r, FIRE, 0.4, 10); sound('boom', 0.4, 1); } }, lit(e) { puff(e.x, e.y, GOLD, { r: 15, life: 0.16 }); },
  crack(e) { ring(e.x, e.y, e.r, PALE, 0.3, 5); chips(e.x, e.y + 8, 5, 170); sound('glasshit1', 0.2, 1.2, 0.07); }, froze(e) { if (random() < 0.4) puff(e.x, e.y + 10, ICE, { r: 24, life: 0.25 }); sound('glasshit2', 0.1, 1.5, 0.08); },
  ray(e) { modAt[e.x0 < HERO ? 0 : 1] = 0; add({ k: 'ray', x0: e.x0, a: e.a, w: BLOW.ballista.w, life: 0.4 }); sound('twang', 0.6, 0.4); sound('boom', 0.3, 0.9); },
  drop(e) { add({ k: 'fall', x: e.x, y: e.y, a: rnd(-0.16, 0.05), life: 1 }); sound('whoosh', 0.05, 2, 0.09); },
  blizzard(e) { add({ k: 'snow', x: e.x, y: e.y, r: e.r, life: 1.9 }); sound('glass1', 0.5, 0.9); sound('whoosh', 0.5, 0.7); },
  rage() { word(T.rage, '!'); sound('star', 0.5, 0.8); sound('bong', 0.4, 1.4); for (const X of [...TOWER, ...PASS, HERO]) ring(X, -16, 40, GOLD, 0.6, 6); }, volley() { sound('twang', 0.3, 1.2, 0.1); }, lance() { sound('twang', 0.7, 0.45); sound('whoosh', 0.6, 0.6); }, fwall() { sound('whoosh', 0.7, 0.5); sound('boom', 0.3, 0.8); }, twister() { sound('whoosh', 0.8, 0.4); }, orb() { sound('bong', 0.3, 2); sound('stonehit', 0.3, 1.4); }, magnet() { sound('rumble', 0.5, 1.5); },
  burst(e) { sound('rumble', 0.5, 1.3); if (e.n > 12) jolt(2); }, pop(e) { puff(e.x, e.y + 12, VOLT, { r: 20 + e.n * 7, life: 0.26 }); if (e.n > 2) ring(e.x, e.y + 6, 18 + e.n * 6, e.n > 4 ? PALE : VOLT, 0.3, 5); sound('boom', 0.16 + e.n * 0.03, 2 - e.n * 0.12, 0.06); sound('stonehit', 0.2, 1.5, 0.06); },
  clap(e) { ring(e.x, e.y, e.r * 1.1, VOLT, 0.45, 13); ring(e.x, e.y, e.r * 0.7, PALE, 0.3, 8); spray(e.x, e.y, 12, VOLT, 220, 13); sound('boom', 0.6, e.cage ? 1.4 : 0.9); if (!e.cage) jolt(3); },
  blow(e) { const b = BTN[e.s]; b.classList.remove('hitd'); void b.offsetWidth; b.classList.add('hitd'); navigator.vibrate?.(15); const X = seatAt(e.s), c = e.s[0] === 'h' ? hue() : from(e.k); for (const q of e.s === 'wall' ? PASS : [X]) { ring(q, -18, 46, c, 0.4, 7); puff(q, -14, c, { r: 60, life: 0.3 }); } if (BLOW[e.k].shape === 'ring') ring(e.x, e.y, BLOW[e.k].r, c, 0.5, 5); },
  tally(e) { word(T.tally(e.n)); if (e.n >= 20) { sound('star', 0.3, 1.3); navigator.vibrate?.(25); } },
  roar(e) { ring(e.x, e.y, 120, e.green ? GREEN : FIRE, 0.6, 10); sound('bong', 0.5, 0.6); }, heal(e) { puff(e.x, e.y + 14, GREEN, { r: 26, life: 0.45 }); }, thud(e) { ring(e.x, e.y, 110, SMOKE, 0.4, 10); spray(e.x, e.y, 14, GOLD, 180, 12); jolt(4); sound('boom', 0.7, 0.5); },
  dry() { sound('stonehit', 0.15, 0.6); const p = $('pow'); p.classList.remove('no'); void p.offsetWidth; p.classList.add('no'); if (!told.has('dry')) { told.add('dry'); tip(T.dry, 3); } }, nobody() { sound('stonehit', 0.1, 0.8); },
  bomb(e) { puff(e.x, 10, FIRE, { r: 80, life: 0.35 }); spray(e.x, 12, 18, FIRE, 220, 18); ring(e.x, 10, 70, FIRE); jolt(5); sound('boom', 0.8, 0.7); word(T.bomb, 'bad'); },
  hurt(e) { red = min(1, red + e.d * 0.06 + 0.02); sound('thud', 0.25, 0.9, 0.4); },
  boss() { word(`${LEVEL[LEVELS[S.level].id].chief}!`, 'bad!'); sound('bong', 0.9, 0.4); jolt(4); }, bossdead(e) { for (let i = 0; i < 5; i++) ring(e.x, e.y, 60 + i * 50, i % 2 ? GOLD : hue(), 0.5 + i * 0.12, 12); spray(e.x, e.y, 40, GOLD, 380, 18, 0.9); jolt(6); sound('boom', 0.9, 0.5); },
  rain() { sound('whoosh', 0.35, 0.7); },
  seen(e) { if (FOE[e.k] && !told.has(e.k)) { told.add(e.k); tip(FOE[e.k], 3); } },
  wave(e) { if (e.n > 1 && e.n < WAVES) word(T.waveWord(e.n), '!'); },
  card() { drop(); if (!bot) { sound('star', 0.5, 1); cardScreen(); } }, picked(e) { for (const X of e.seat === 'wall' ? PASS : [seatAt(e.seat)]) { ring(X, -18, 60, GOLD, 0.5, 8); spray(X, -14, 10, GOLD, 170, 10); } },
  won() { sound('won', 0.8, 1); }, lost() { sound('fail', 0.7, 0.7); jolt(6); },
};
const told = new Set(); let tipT = 0; const tip = (s, t) => { $('hint').textContent = s; tipT = t; };

// ---- drawing
const flames = Array.from({ length: 6 }, (_, f) => { const [c, g] = cnv(72, 96); g.scale(1.5, 1.5); for (const [w, h, col] of [[20, 58, '#ff6a14'], [13, 40, '#ffb52e'], [7, 22, '#fff3b0']]) { const s = sin(f / 6 * TAU) * w * 0.35; g.fillStyle = col; g.beginPath(); g.moveTo(24 + s, 62 - h); g.bezierCurveTo(24 + w * 0.5, 62 - h * 0.62, 24 + w * 1.25, 62 - h * 0.3, 24 + w * 0.5, 61); g.lineTo(24 - w * 0.5, 61); g.bezierCurveTo(24 - w * 1.25, 62 - h * 0.3, 24 - w * 0.2, 62 - h * 0.6, 24 + s, 62 - h); g.fill(); } return c; });
const flame = (X, Y, w, h, t) => x.drawImage(flames[floor(t * 11) % 6], X - w / 2, Y - h, w, h);
const lit = (col, X, Y, r, o = 1) => { x.globalAlpha = o; x.drawImage(glowOf(col), X - r, Y - r, r * 2, r * 2); x.globalAlpha = 1; };
const add2 = (f) => { x.globalCompositeOperation = 'lighter'; f(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; };
function foe(e, a, t) {
  const k = e.k, big = KIND[k].big, boss = KIND[k].boss, Z = SIZE[k], air = KIND[k].air ? 26 : 0, X = lerp(e.lx ?? e.x, e.x, a), Y = sy(lerp(e.ly ?? e.y, e.y, a)) - air, [cx, cy, c] = CELL[k], n = cols(k), put = (im, o) => { x.globalAlpha = o; x.drawImage(im, X - Z / 2, Y - Z * 0.92, Z, Z); x.globalAlpha = 1; };
  if (e.dead) { x.globalAlpha = max(0, 1 - e.dead * 2.4); x.save(); x.translate(X, Y); x.rotate((e.id % 2 ? 1 : -1) * e.dead * (boss ? 0.6 : 3)); x.drawImage(white[k], -Z / 2, -Z * 0.9, Z, Z); x.restore(); x.globalAlpha = 1; return; }
  if (e.cold && e.stun > 0 && !boss) { // frozen: it stands on its own ice and trembles before it thaws
    const j = e.stun < 0.6 ? sin(t * 60) * 1.4 : 0, z = Z * 0.42;
    x.drawImage(spikes[e.id % 5], X - Z * 0.36 + j, Y - z * 0.72, z * 0.6, z); x.drawImage(ice[k], X - Z / 2 + j, Y - Z * 0.92, Z, Z); x.drawImage(spikes[(e.id + 2) % 5], X + Z * 0.08 + j, Y - z * 0.6, z * 0.5, z * 0.85); return;
  }
  let f; if (k === 'ram') f = e.phase === 'wind' || e.phase === 'charge' ? 2 : e.phase === 'tired' ? 3 : floor(t * 2.4) % 2; else if (boss) f = e.show > 0 ? 2 : e.atk > 0 ? 2 + floor(t * 2) % 2 : floor(t * 2.4) % 2; else if (air) f = floor(t * 13 + e.id) % 10; else f = e.atk > 0 ? 10 + floor(t * 8 + e.id) % 6 : e.mv < 0.1 ? floor(t * 2 + e.id) % 2 : 2 + floor(e.ph / TAU * 8) % 8;
  if (e.spin > 0) { x.save(); x.translate(X, Y - Z * 0.45 - 14); x.rotate(t * 9 + e.id); x.drawImage(sheet(k), cx + (f % n) * c, cy + floor(f / n) * c, c, c, -Z / 2, -Z / 2, Z, Z); x.restore(); } else {
    const j = e.phase === 'wind' ? sin(t * 50) * 3 : 0; x.drawImage(sheet(k), cx + (f % n) * c, cy + floor(f / n) * c, c, c, X - Z / 2 + j, Y - Z * 0.92, Z, Z);
    if (e.hit > 0.2 && !boss) put(white[k], e.hit * (big ? 0.25 : 0.5)); else if (e.slow > 0 && !boss && e.burn <= 0) put(ice[k], 0.32);
  }
  if (e.tar > 0) { x.globalAlpha = 0.75; x.fillStyle = '#2a1a10'; x.beginPath(); x.ellipse(X, Y, e.r * 1.1, e.r * 0.45, 0, 0, TAU); x.fill(); x.globalAlpha = 1; }
  if (e.hp < e.max * 0.98 && (big || k === 'shaman') && !boss) { const w = Z * 0.5; x.fillStyle = '#10131d'; x.fillRect(X - w / 2 - 1, Y - Z * 0.95, w + 2, 6); x.fillStyle = '#ff7a5c'; x.fillRect(X - w / 2, Y - Z * 0.95 + 1, w * max(0, e.hp) / e.max, 4); }
  if (e.burn > 0) { const z = Z * (boss ? 0.34 : 0.55 + 0.1 * sin(t * 17 + e.id)); x.globalAlpha = 0.85; flame(X + sin(t * 9 + e.id) * 2, Y - Z * 0.08, z * 0.6, z * 0.8, t + e.id); x.globalAlpha = 1; }
  if (e.load > 0) { const z = (big ? Z * 0.7 : 46) * (1 + e.load * 0.05); x.drawImage(sparks[e.load][floor(t * 12 + e.id) % 3], X - z / 2, Y - (big ? Z * 0.45 : 22) - z / 2, z, z); }
  if (e.stun > 0 && !e.cold || e.phase === 'tired') { x.fillStyle = '#ffe66b'; for (let i = 0; i < 3; i++) { const q = t * 7 + i * 2.1, s = boss ? 8 : 4; x.fillRect(X + cos(q) * Z * 0.22 - s / 2, Y - Z * 0.84 + sin(q) * 4, s, s); } }
}
function ell(X, Y, r, w, col, o) { x.globalAlpha = o; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.ellipse(X, Y, r, r * ky, 0, 0, TAU); x.stroke(); x.globalAlpha = 1; }
function icon(g, [s, n], X, Y, z) {
  if (s === 'own') g.drawImage(own[n], X, Y, z, z); else if (s === 'm') g.drawImage(I.m, n * 512, 0, 256, 256, X, Y, z, z); else if (I[s] && s !== 'tricks' && s !== 'relics') g.drawImage(I[s], 0, 0, 384, 384, X, Y, z, z);
  else { const c = s === 'tricks' ? 6 : 4; g.drawImage(I[s], (n % c) * 192, floor(n / c) * 192, 192, 192, X, Y, z, z); }
}
// what lies on the ground, and what stands on it
function lying(z, t) {
  const q = min(1, z.t * 2), X = z.x, Y = sy(z.y);
  if (z.k === 'pool') { lit(FIRE, X, Y, z.r * 1.4, 0.8 * q); for (let i = 0; i < 5; i++) flame(X + cos(i * 2.4) * z.r * 0.6, Y + sin(i * 2.4) * z.r * 0.4 + 6, 22, (24 + (i * 7) % 12) * q, t + i * 0.4); }
  if (z.k === 'tar') { x.globalAlpha = 0.82 * q; x.fillStyle = '#2b1a10'; x.beginPath(); x.ellipse(X, Y, z.r, z.r * 0.72 * ky, 0, 0, TAU); x.fill(); x.fillStyle = '#5a3a22'; for (let i = 0; i < 5; i++) { const a = i * 2.4, s = (t * 0.8 + i * 0.37) % 1; x.globalAlpha = (1 - s) * q; x.beginPath(); x.arc(X + cos(a) * z.r * 0.6, Y + sin(a) * z.r * 0.4, 3 + s * 7, 0, TAU); x.fill(); } x.globalAlpha = 1; }
  if (z.k === 'magnet') add2(() => { lit(VOLT, X, Y, 60, 0.8); for (let i = 0; i < 4; i++) { const s = 1 - (t * 0.9 + i / 4) % 1; ell(X, Y, z.r * s, 4, '#a9b4ff', (1 - s) * 0.9 + 0.1); } for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; bolt([[X + cos(a) * z.r * 0.8, Y + sin(a) * z.r * 0.8 * ky], [X, Y]], VOLT, 0.8, 0.8, t * 9 + i); } });
  if (z.k === 'rain') ell(X, Y, z.r, 3, '#ffe9a0', 0.6 * q);
}
function standing(z, t) {
  const X = z.x, Y = sy(z.y || 0);
  if (z.k === 'fwall') { const q = min(1, z.t, (5 - z.t) * 4 + 0.3); x.globalAlpha = 0.8 * q; x.drawImage(glowOf(FIRE), -60, Y - z.h * 2, W + 120, z.h * 4); x.globalAlpha = 0.95; for (let i = 0; i < 26; i++) flame((i + 0.5) * W / 26 + sin(i * 7) * 5, sy(z.y + sin(i * 5.3) * z.h * 0.7) + 6, 34, (40 + (i * 13) % 22) * q, t + i * 0.37); x.globalAlpha = 1; }
  if (z.k === 'twister') { // dust while it is empty, flame by flame as it swallows; the caught arrows go round in it
    const q = min(1, z.t * 2), f = min(1, z.fu), w = min(1, f * 1.6), mixed = (a, c) => `rgb(${a.map((v, i) => floor(lerp(v, c[i], w)))})`;
    if (z.goo > 0) { x.globalAlpha = 0.6 * q; x.fillStyle = '#2b1a10'; x.beginPath(); x.ellipse(X, Y, z.r * 1.15, z.r * 0.6, 0, 0, TAU); x.fill(); x.globalAlpha = 1; }
    lit(f > 0.08 ? FIRE : '215,200,165', X, Y, z.r * (1.1 + 0.6 * f), (0.25 + 0.6 * f) * q);
    for (let i = 0; i < 10; i++) {
      const u = i / 9, r = z.r * (0.2 + 0.85 * u), Xi = X + sin(t * 7 + i * 0.6) * 7 * u, Yi = Y - u * z.r * 2.3, c = min(3, floor(u * 4)), a = t * 11 + i * 1.3;
      x.globalAlpha = q * (0.3 + 0.2 * w); x.fillStyle = mixed([70, 62, 50], [90, 29, 8]); x.beginPath(); x.ellipse(Xi, Yi, r + 3, r * 0.32 + 3, 0, 0, TAU); x.fill();
      x.globalAlpha = (0.5 + 0.35 * w - u * 0.25) * q; x.fillStyle = mixed([[238, 230, 208], [214, 202, 172], [184, 170, 140], [150, 138, 114]][c], [[255, 240, 168], [255, 208, 74], [255, 154, 42], [255, 106, 26]][c]); x.beginPath(); x.ellipse(Xi, Yi, r, r * 0.32, 0, 0, TAU); x.fill();
      x.globalAlpha = 0.9 * q; x.strokeStyle = z.goo > 0 && i % 3 === 1 ? '#3a2416' : mixed(i % 2 ? [250, 245, 228] : [160, 146, 118], i % 2 ? [255, 224, 138] : [255, 122, 31]); x.lineWidth = 4; x.beginPath(); x.ellipse(Xi, Yi, r, r * 0.32, 0, a, a + 2.2); x.stroke();
    }
    x.globalAlpha = q; for (let i = 0; i < min(8, z.spun || 0); i++) { const u = 0.3 + (i * 0.23) % 0.65, r = z.r * (0.3 + 0.85 * u), a = t * 13 + i * 2.1, Xi = X + cos(a) * r, Yi = Y - u * z.r * 2.3 + sin(a) * r * 0.32, tx = -sin(a), ty = cos(a) * 0.32; x.lineCap = 'round'; for (const [w1, c1] of [[7, '#1a1420'], [4, '#ffe08a']]) { x.lineWidth = w1; x.strokeStyle = c1; x.beginPath(); x.moveTo(Xi - tx * 12, Yi - ty * 12); x.lineTo(Xi + tx * 12, Yi + ty * 12); x.stroke(); } lit(FIRE, Xi + tx * 12, Yi + ty * 12, 13, q); }
    x.globalAlpha = 1; if (random() < 0.2 + 0.5 * f) puff(z.x + rnd(-1, 1) * z.r, z.y + rnd(0, z.r * 2), f < 0.1 ? '200,188,160' : random() < 0.5 ? GOLD : FIRE, { vx: rnd(-90, 90), vy: 70, r: 7, life: 0.5 });
  }
  if (z.k === 'orb') { const y = Y - 20; add2(() => { lit(VOLT, X, y, 74 + sin(t * 20) * 5, 0.9); lit(PALE, X, y, 30); for (let i = 0; i < 4; i++) { const a = t * 3 + i * 1.57 + z.ph; bolt([[X, y], [X + cos(a) * 46, y + sin(a) * 40]], VOLT, 0.7, 0.9, t * 12 + i); } }); blob(x, X, y, 11, '#f4f2ff'); }
  if (z.k === 'lance') { const c = cos(z.a), n = -sin(z.a); add2(() => { for (const [w, l, o] of [[z.w * 1.7, 190, 0.22], [z.w * 0.8, 150, 0.4], [9, 110, 0.9]]) { x.lineCap = 'round'; x.lineWidth = w; x.strokeStyle = `rgba(255,205,90,${o})`; x.beginPath(); x.moveTo(X - c * l, Y - n * l); x.lineTo(X, Y); x.stroke(); } }); dart(x, X - c * 96, Y - n * 96, X + c * 34, Y + n * 34, 2); }
}
function tower(s, i, t) {
  const q = S.tower[s], X = TOWER[i], Y = wallY + 46, at = modAt[i]; x.fillStyle = 'rgba(40,20,5,.35)'; x.beginPath(); x.ellipse(X, Y, 27, 8, 0, 0, TAU); x.fill();
  if (q.k === 'archer') { man(bow[''], X, Y + 5, 74, S.towerAtk[i] > 0.45); return; }
  const Z = 88 + min(6, q.lv) * 3.5, recoil = at < 0.15 ? 5 : 0;
  if (q.lv > 2.4) add2(() => lit(from(q.k), X, Y - 22, 40 + q.lv * 4, 0.45));
  if (q.k === 'cannon' || q.k === 'ballista') { const f = q.k === 'cannon' ? (at < 0.16 ? 2 : at < 0.5 ? 3 : 0) : at < 0.12 ? 2 : at < 0.8 ? 3 : 1, o = q.k === 'cannon' ? 0 : 512; x.drawImage(I.m, o + (f & 1) * 256, (f >> 1) * 256, 256, 256, X - Z / 2, Y - Z * 0.83 + recoil, Z, Z); return; }
  const z = Z * 0.74; icon(x, BLOWS[q.k].ico, X - z / 2, Y - z * 0.9 + recoil * 0.5, z);
  if (q.k === 'fire') { const h = at < 0.2; flame(X - 9, Y - z * 0.5, 24, h ? 44 : 30, t); flame(X + 8, Y - z * 0.5, 26, h ? 50 : 34, t + 1.3); } else if (at < 0.2) add2(() => lit(from(q.k), X, Y - z * 0.5, 44)); if (q.k === 'pylon') add2(() => lit(BEAM, X, Y - z * 0.62, 24 + sin(t * 5 + i) * 4 + (at < 0.9 ? 16 : 0), 0.8));
}
const man = (im, X, Y, Z, hit) => x.drawImage(im, hit ? 384 : 0, 0, 384, 384, X - Z / 2, Y - Z * 0.93 + (hit ? 2 : 0), Z, Z);
function bolt(p, col, w, o, n) { // a jagged line on the screen, new at every look
  x.lineJoin = 'round'; x.lineCap = 'round';
  for (const [l, c] of [[8 * w, `rgba(${col},${o * 0.4})`], [2.8 * w, `rgba(250,248,255,${o})`]]) {
    x.lineWidth = l; x.strokeStyle = c; x.beginPath();
    for (let i = 0; i + 1 < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[i + 1], m = max(2, Math.round(Math.hypot(bx - ax, by - ay) / 24)); if (!i) x.moveTo(ax, ay); for (let k = 1; k <= m; k++) { const q = k / m, j = k < m ? sin(n + i * 5 + k * 12.9) * 9 : 0; x.lineTo(lerp(ax, bx, q) + j, lerp(ay, by, q) + j * 0.5); } }
    x.stroke();
  }
}
function area(s, X, Y, t, a) { // what the blow will reach
  const B = BLOW[S.kindOf(s)]; x.fillStyle = `rgba(255,240,170,${0.16 * a})`; x.strokeStyle = `rgba(255,244,190,${0.95 * a})`; x.lineWidth = 3; x.setLineDash([9, 6]); x.lineDashOffset = -t * 30; x.beginPath();
  if (B.shape === 'ring') x.ellipse(X, sy(Y), B.r, B.r * ky, 0, 0, TAU); else if (B.shape === 'band') x.rect(-5, sy(Y + B.h), W + 10, B.h * 2 * ky); else if (B.shape === 'all') x.rect(4, sy(LEN), W - 8, LEN * ky - 4);
  else { const x0 = seatAt(s), y0 = s[0] === 'h' ? 30 : 40, an = Math.atan2(max(20, Y - y0), X - x0), c = cos(an), n = sin(an), p = (f, g) => [x0 + c * f - n * g, sy(y0 + n * f + c * g)]; x.moveTo(...p(0, -B.w)); x.lineTo(...p(900, -B.w)); x.lineTo(...p(900, B.w)); x.lineTo(...p(0, B.w)); x.closePath(); }
  x.fill(); x.stroke(); x.setLineDash([]);
}
const look = () => S.hero.k + (S.hero.path ? S.hero.path + (S.hero.legend ? 4 : 3) : S.picks < 2 ? 1 : 2);
const MOMENT = { // R, the solid ones
  shell(r, q, t) { const X = lerp(r.x0, r.x, q), Y = lerp(wallY - 10, sy(r.y), q) - sin(q * Math.PI) * (r.lava ? 130 : 70); if (r.pot) { x.save(); x.translate(X, Y); x.rotate(q * 7); icon(x, ['tricks', 13], -r.pot / 2, -r.pot / 2, r.pot); x.restore(); } else if (r.lava) { add2(() => lit(FIRE, X, Y, 34)); blob(x, X, Y, 12, '#5a2418', '#ff9a2a'); if (random() < 0.6) puff(X, (wallY - Y) / ky, FIRE, { r: 13, life: 0.3 }); } else blob(x, X, Y, 8, '#23242c'); },
  meteor(r, q, t) { const X = r.x + (1 - q) * 120, Y = sy(r.y) - (1 - q) * 420; x.globalAlpha = q * 0.5; x.fillStyle = '#1a0a05'; x.beginPath(); x.ellipse(r.x, sy(r.y), 26 * r.z * q, 12 * r.z * q, 0, 0, TAU); x.fill(); x.globalAlpha = 1; add2(() => { for (const [w, o] of [[34, 0.35], [18, 0.7]]) { x.lineCap = 'round'; x.lineWidth = w * r.z; x.strokeStyle = `rgba(255,130,30,${o})`; x.beginPath(); x.moveTo(X + 34 * r.z, Y - 118 * r.z); x.lineTo(X, Y); x.stroke(); } }); blob(x, X, Y, 13 * r.z, '#7a3a26', '#ffbe4a'); },
  blot(r, q) { x.globalAlpha = (1 - q) * 0.8; x.fillStyle = '#2b1a10'; x.beginPath(); x.ellipse(r.x, sy(r.y), r.r * min(1, q * 8), r.r * 0.7 * ky * min(1, q * 8), 0, 0, TAU); x.fill(); x.globalAlpha = 1; },
  fall(r) { const q = min(1, r.t / 0.16), u = (1 - q) * 260, X = r.x + sin(r.a) * u, Y = sy(r.y) - u, dx = sin(r.a) * 26, dy = -26 * cos(r.a); x.globalAlpha = r.t > 0.6 ? (1 - r.t) * 2.5 : 1; x.lineCap = 'round'; x.lineWidth = 5; x.strokeStyle = '#1a1420'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + dx, Y + dy); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#ffd98a'; x.stroke(); x.fillStyle = '#ff7a3c'; x.fillRect(X + dx - 3, Y + dy - 2, 6, 7); x.globalAlpha = 1; },
  snow(r, q) { x.globalAlpha = 0.3 * (1 - q); x.fillStyle = '#dff5ff'; x.beginPath(); x.ellipse(r.x, sy(r.y), r.r, r.r * ky, 0, 0, TAU); x.fill(); x.globalAlpha = 1; for (let i = 0; i < 3; i++) { const a = rnd(0, TAU), d = rnd(0.2, 1) * r.r; puff(r.x + cos(a) * d, r.y + sin(a) * d, PALE, { vx: -sin(a) * 170, vy: cos(a) * 170, r: rnd(5, 13), life: 0.45 }); } if (random() < 0.3) { const a = rnd(0, TAU); chips(r.x + cos(a) * r.r * 0.6, r.y + sin(a) * r.r * 0.6, 1, 130); } },
};
const LIGHT = { // R, those that shine
  zap(r, q) { bolt(r.pts.map(([a, b]) => [a, sy(b)]), r.col, r.w, 1 - q, r.n + floor(r.t * 30) * 7); },
  ray(r, q) { const c = cos(r.a), n = sin(r.a), f = q * 1500, o = 1 - q; for (const [w, al, l] of [[r.w * 2, 0.25, 420], [r.w, 0.5, 340], [8, 1, 220]]) { x.strokeStyle = `rgba(255,${w < 10 ? '250,220' : '190,80'},${al * o})`; x.lineWidth = w; x.beginPath(); x.moveTo(r.x0 + c * max(0, f - l), sy(40 + n * max(0, f - l))); x.lineTo(r.x0 + c * f, sy(40 + n * f)); x.stroke(); } },
  ring(r, q) { const k = 1 - (1 - q) ** 3; x.globalAlpha = 1 - q; x.strokeStyle = `rgb(${r.col})`; x.lineWidth = r.w * (1 - q) + 1; x.beginPath(); x.ellipse(r.x, sy(r.y), r.r * k, r.r * k * ky, 0, 0, TAU); x.stroke(); x.globalAlpha = 1; },
};
function beam(z, t) { // thin when one burns there, as thick as an arm when a dozen do
  const q = min(1, z.t * 6, z.act ? (4 - z.t) * 8 + 0.2 : 1), X0 = z.x0, Y0 = wallY - 20, X = z.x, Y = sy(z.y) - 12, w = (z.act ? 5 : 3) + min(10, z.n) * (z.act ? 1.1 : 0.75) + sin(t * 40) * 0.8;
  const line = (ax, ay, bx, by, k) => { x.lineCap = 'round'; for (const [m, col, o] of [[4, '255,60,30', 0.28], [2.1, '255,66,36', 0.85], [0.9, '255,238,214', 1]]) { x.lineWidth = w * m * k; x.strokeStyle = `rgba(${col},${o * q})`; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); } };
  line(X0, Y0, X, Y, 1); lit(BEAM, X0, Y0, 26 + w * 2, q); lit(BEAM, X, Y, z.r * (z.n ? 1.25 : 0.5), 0.75 * q); lit('255,240,210', X, Y, 10 + w * 1.6, q); if (z.n) ell(X, Y + 12, z.r * (0.8 + 0.08 * sin(t * 18)), 3, '#ffb08a', 0.7 * q);
  if (z.rays) for (const [ax, ay, e] of z.rays) if (!e.dead) line(ax, sy(ay) - 34, e.x, sy(e.y) - 14, 0.55); if (z.n && random() < 0.6) puff(z.x + rnd(-0.5, 0.5) * z.r, z.y + 6, random() < 0.5 ? GOLD : BEAM, { vx: rnd(-70, 70), vy: rnd(60, 170), g: 200, r: 7, life: 0.4 });
}
const TINT = { ball: FIRE, bird: FIRE, ice: ICE };
function shot(s, a, t) {
  const X = s.x - s.vx * DT * (1 - a), Y = sy(s.y - s.vy * DT * (1 - a)) - 14, ux = cos(s.a), uy = -sin(s.a), hot = s.lit || s.flame, col = TINT[s.k] || (hot ? FIRE : s.rime ? ICE : s.spark ? VOLT : GOLD);
  if (s.k === 'ball' || s.k === 'bird') {
    lit(FIRE, X, Y, s.k === 'bird' ? 24 : 27); lit(GOLD, X, Y, 12); x.lineWidth = 9; x.strokeStyle = 'rgba(255,120,30,.6)'; x.beginPath(); x.moveTo(X - ux * 26, Y - uy * 26); x.lineTo(X, Y); x.stroke();
    if (s.k === 'bird') { const f = sin(t * 22 + s.x) * 7; x.lineWidth = 5; x.strokeStyle = 'rgba(255,200,90,.95)'; x.beginPath(); for (const w of [-1, 1]) { x.moveTo(X, Y); x.quadraticCurveTo(X - uy * 12 * w - ux * 2, Y + ux * 12 * w - uy * 2 - f, X - uy * 22 * w - ux * 13, Y + ux * 22 * w - uy * 13 + f); } x.stroke(); } return;
  }
  const heavy = s.k === 'bolt', l = heavy ? 32 : s.k === 'ice' ? 22 : 16; x.strokeStyle = `rgba(${col},.55)`; x.lineWidth = heavy ? 8 : 6; x.beginPath(); x.moveTo(X - ux * l, Y - uy * l); x.lineTo(X, Y); x.stroke(); x.strokeStyle = 'rgba(255,252,235,.95)'; x.lineWidth = heavy ? 4 : 2.6; x.stroke(); lit(col, X, Y, hot || s.k === 'ice' ? 19 : s.src === 'hero' || heavy ? 16 : 11);
}
function draw(a, t, dt) {
  ground(); x.setTransform(K, 0, 0, K, 0, 0); if (!S) { x.drawImage(bg, 0, 0, W, H); return; }
  shake *= Math.exp(-9 * dt); if (shake > 0.2) x.setTransform(K, 0, 0, K, sin(t * 83) * shake * K * 0.5, cos(t * 71) * shake * K * 0.5); x.drawImage(bg, 0, 0, W, H);
  for (const z of S.zones) lying(z, t); for (const r of R) if (r.k === 'blot') MOMENT.blot(r, r.t / r.life);
  for (const s of S.e) if (s.k === 'shaman' && !s.dead && s.stun <= 0) ell(s.x, sy(s.y), 90, 3, '#7dff6a', 0.35);
  if (aim) { if (aim.y !== undefined) area(aim.s, aim.x, aim.y, t, 1); else if (aim.t > 0.12 && S.ready(aim.s)) { if ((aim.spotT = (aim.spotT || 0) - dt) < 0) { aim.spot = S.spot(aim.s); aim.spotT = 0.1; } if (aim.spot) area(aim.s, aim.spot.x, aim.spot.y, t, 0.7); } }
  const L = []; for (const e of S.e) L.push([lerp(e.ly ?? e.y, e.y, a) - (e.dead ? 5 : 0), e, 0]); for (const z of S.zones) if (z.k === 'fwall' || z.k === 'twister' || z.k === 'orb' || z.k === 'lance') L.push([z.y, z, 1]); L.sort((p, q) => q[0] - p[0]);
  x.fillStyle = 'rgba(15,20,30,.26)'; x.beginPath(); for (const [y, o, z] of L) if (!z && !o.dead) { const X = lerp(o.lx ?? o.x, o.x, a); x.moveTo(X + o.r * 1.1, sy(y)); x.ellipse(X, sy(y), o.r * 1.1, o.r * 0.42, 0, 0, TAU); } x.fill();
  for (const [, o, z] of L) if (z) standing(o, t); else foe(o, a, t);
  for (const r of R) if (r.k !== 'blot') MOMENT[r.k]?.(r, r.t / r.life, t);
  for (const p of P) if (p.chip !== undefined) { x.save(); x.globalAlpha = min(1, (1 - p.t / p.life) * 2); x.translate(p.x, sy(p.y)); x.rotate(p.a); x.drawImage(spikes[p.chip], -p.r * 0.36, -p.r / 2, p.r * 0.72, p.r * 1.1); x.restore(); } else if (p.dark) { x.globalAlpha = 1 - p.t / p.life; x.fillStyle = `rgb(${p.col})`; x.beginPath(); x.arc(p.x, sy(p.y), p.r, 0, TAU); x.fill(); } x.globalAlpha = 1;
  // those on the wall
  const rage = S.rage > 0, men = archerOf(S.pass.spec); if (rage) add2(() => { for (const X of [...TOWER, ...PASS, HERO]) lit(GOLD, X, wallY + 20, 46 + sin(t * 14 + X) * 6, 0.7); });
  for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(40,20,5,.35)'; x.beginPath(); x.ellipse(PASS[i], wallY + 61, 15, 5, 0, 0, TAU); x.fill(); man(men, PASS[i], wallY + 65, 60 + min(8, S.pass.lv * 1.4), S.passAtk[i] > 0.45); }
  tower('left', 0, t); tower('right', 1, t);
  const hot = S.heroAtk > 0.45, Z = 104 + (S.hero.legend ? 26 : S.hero.path ? 14 : S.picks > 1 ? 6 : 0); add2(() => lit(hue(), HERO, wallY + 8, hot ? 66 : 54, 0.5)); man(I[look()], HERO, wallY + 52, Z, hot);
  add2(() => { x.lineCap = 'round'; for (const s of S.shots) shot(s, a, t); for (const p of P) if (p.chip === undefined && !p.dark) { const q = p.t / p.life, r = p.r * (0.6 + 0.5 * q); x.globalAlpha = (1 - q) * 0.9; x.drawImage(glowOf(p.col), p.x - r, sy(p.y) - r, r * 2, r * 2); } x.globalAlpha = 1; for (const r of R) LIGHT[r.k]?.(r, r.t / r.life); });
  for (const z of S.zones) if (z.k === 'beam') beam(z, t);
  x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = '#152238'; for (const n of N) { const q = n.t / 0.75, Y = sy(n.y) - 40 - q * 26; x.globalAlpha = min(1, (1 - q) * 2.2); x.font = `900 ${n.big ? 19 : 14}px system-ui`; x.strokeText(n.n, n.x + n.dx, Y); x.fillStyle = `rgb(${from(n.src) === FIRE ? '255,207,112' : from(n.src) === GOLD ? '255,245,205' : '205,225,255'})`; x.fillText(n.n, n.x + n.dx, Y); } x.globalAlpha = 1;
}
function tickFx(dt) {
  for (const p of P) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= p.g * dt; if (p.va) p.a += p.va * dt; } P = P.filter((p) => p.t < p.life);
  for (const n of N) n.t += dt; N = N.filter((n) => n.t < 0.75); for (const r of R) r.t += dt; R = R.filter((r) => r.t < r.life); red *= Math.exp(-3 * dt); modAt[0] += dt; modAt[1] += dt;
}

// ---- sounds
const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* no storage */ } return null; };
let ctx = null; const buf = {}, at = {}; let mute = keep('proto.mute') === '1';
function wake() { if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; } try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } for (const n of ['boom', 'twang', 'whoosh', 'glasshit1', 'glasshit2', 'glass1', 'won', 'fail', 'star', 'thud', 'stonehit', 'rumble', 'bong']) fetch(`../sfx/${n}.wav`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b, (d) => { buf[n] = d; }, () => {})).catch(() => {}); }
function sound(n, vol, rate = 1, gap = 0.05) { if (!ctx || mute || !buf[n] || ctx.currentTime - (at[n] ?? -9) < gap) return; at[n] = ctx.currentTime; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate * rnd(0.94, 1.06); g.gain.value = vol * 0.8; s.connect(g).connect(ctx.destination); s.start(); }
addEventListener('pointerup', wake, { capture: true }); addEventListener('touchend', wake, { capture: true });

// ---- the screens
let S = null, paused = false, aim = null, level = 0; const bot = PLAYERS[Q.get('bot')] || null;
const won = new Set((keep('proto3.done') || '').split(',').filter(Boolean));
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const art = (ico, z = 132) => { const [c, g] = cnv(z); icon(g, ico, z * 0.05, z * 0.05, z * 0.9); return c; };
function pick(ico, name, text, label, cls) { const b = el('button', 'card ' + (cls || '')), i = el('div', 'ico'); i.append(art(ico, cls ? 220 : 132)); const d = el('div'); if (label) d.append(el('em', '', label)); d.append(el('b', '', name), el('small', '', text)); b.append(i, d); return b; }
function screen(title, text) { const s = $('scr'); s.replaceChildren(); s.hidden = false; s.scrollTop = 0; s.append(el('div', 'fill'), el('h1', '', title)); if (text) s.append(el('p', '', text)); return s; }
const big = (t, f, cls) => { const b = el('button', 'big ' + (cls || ''), t); b.onclick = f; return b; };
const hide = () => { $('scr').hidden = true; }, go = () => { last = performance.now(); acc = 0; };
function homeScreen() {
  S = null; hud(false); const s = screen(T.title, T.about);
  LEVELS.forEach((l, i) => { const t = LEVEL[l.id], b = pick([l.hero + ['a4', 'b4', 'a4'][i]], t.name, t.text, `${i + 1}. ${t.place}`, 'level'); if (won.has(l.id)) b.lastChild.append(el('i', '', '✓ ' + T.done)); b.onclick = () => fight(i); s.append(b); }); s.append(el('div', 'fill'));
}
function face(c) { // a card: picture, name, text, and whose it is
  const h = S.hero.k, at0 = T.seat[c.seat];
  if (c.way) return [...WAY[c.way], `${at0}: ${BLOWS[c.k].name}`]; if (c.spec) return [...SPEC[c.spec], c.new ? '' : at0]; if (c.path) return [...PATH[h][c.path], [h + c.path + 3], '']; if (c.legend) return [...LEGEND[c.legend], c.legend === 'might' ? ['tricks', 18] : ['tricks', 22], ''];
  if (c.form) return c.new ? [`${BLOWS[c.k].name}: ${FORM[c.form][0].toLowerCase()}`, `${BLOWS[c.k].text} ${FORM[c.form][1]}`, FORM[c.form][2], ''] : [...FORM[c.form], `${at0}: ${BLOWS[c.k].name}`];
  if (c.more) return [...T.power, c.seat === 'hero' ? [look()] : BLOWS[c.k].ico, at0]; const b = BLOWS[c.k]; return [b.name, b.text, b.ico, ''];
}
const ids = (c) => [c.way, c.spec, c.path && S.hero.k + c.path, c.form, c.k].filter(Boolean), iconOf = (k) => BLOWS[k]?.ico || SPEC[k]?.[2] || WAY[k]?.[2] || FORM[k]?.[2] || [k + (S.hero.legend ? 4 : 3)];
function links(c) { // what it goes with, of all that is on the wall already: two at the most
  if (c.more || c.legend) return []; const mine = c.way ? [c.way] : ids(c), seen = new Set(), have = new Set([S.skill.h1.k, ...S.taken.flatMap(ids)]), l = [];
  for (const [a, b, text] of LINK) for (const [p, q] of [[a, b], [b, a]]) if (mine.includes(p) && have.has(q) && !mine.includes(q) && !seen.has(q) && l.length < 2) { seen.add(q); l.push([iconOf(q), text]); } return l;
}
function cardScreen() {
  const n = S.picks + 1, c0 = S.offer[0], title = !c0.new && !c0.path && !c0.legend ? T.grow : c0.path ? T.path : c0.legend ? T.legend : c0.seat === 'hero' ? T.skill : T.seat[c0.seat], s = screen(title); $('word').className = ''; s.firstChild.after(el('p', 'held', T.held(S.wave))); if (n === 3) s.append(el('p', '', T.opens)); s.classList.add('lock'); setTimeout(() => s.classList.remove('lock'), 350);   // the thumb was busy on the buttons
  S.offer.forEach((c, i) => {
    const b = pick(...((v) => [v[2], v[0], v[1], v[3]])(face(c)));
    b.onclick = () => { if (!S || S.pause !== 'card') return; const was = S.cap(); sound('star', 0.5, 1.2); S.pick(i); hide(); slots(); go(); if (S.cap() > was) tip((S.cap() < 5 ? T.more : T.five)(S.cap()), 4); else if (n === 1) tip(T.seals, 5); else if (n === 2) tip(T.aim, 5); }; for (const [ico, text] of links(c)) { const r = el('div', 'link'); r.append(art(ico, 60), el('span', '', text)); b.lastChild.append(r); } s.append(b);
  });
  s.append(el('div', 'fill'));
}
function fight(i) { level = i; hide(); place = LEVELS[i].place; S = makeBattle({ level: i, seed: +Q.get('seed') || floor(random() * 1e6) }); P = []; N = []; R = []; red = shake = 0; modAt = [9, 9]; ended = 0; paused = false; aim = null; slowN = slowT = 0; told.clear(); $('boss').querySelector('b').textContent = LEVEL[LEVELS[i].id].chief; archerOf([]); slots(); hud(true); fit(); go(); tip(T.hint, 6); window.S = S; }
function hud(on) { $('hud').hidden = $('acts').hidden = !on; if (!on) { tip('', 0); $('boss').hidden = true; $('hurt').style.opacity = 0; drop(); } }
const whose = (k) => (k === 'hero' ? [LEVEL[LEVELS[level].id].name, [look()]] : k === 'pass' ? [T.by.pass, BLOWS.volley.ico] : k === 'guard' ? [T.by.guard, ['archer1']] : [BLOWS[k].name, BLOWS[k].ico]);
function endScreen(ok) {
  const st = S.stat, top = Object.entries(st.lost).sort((a, b) => b[1] - a[1])[0], sum = Object.values(st.by).reduce((a, b) => a + b, 0) || 1; hud(false); if (ok) { won.add(LEVELS[level].id); keep('proto3.done', [...won].join(',')); }
  const s = screen(ok ? T.won : T.lost, (ok ? '' : T.reached(S.wave, WAVES)) + T.sum(st, top && T.who[top[0]])), l = el('div', 'by'); s.append(el('p', '', T.damage), l);
  for (const [k, v] of Object.entries(st.by).sort((a, b) => b[1] - a[1])) { const [name, ico] = whose(k), r = el('div', 'row'), i = el('i'); i.style.width = max(2, v / sum * 100) + '%'; r.append(art(ico, 80), el('span', '', name), i, el('b', '', Math.round(v / sum * 100) + ' %')); l.append(r); }
  if (ok && level < LEVELS.length - 1) s.append(big(T.next, () => fight(level + 1))); else if (!ok) s.append(big(T.again, () => fight(level))); s.append(big(T.levels, homeScreen, ok && level === LEVELS.length - 1 ? '' : 'alt'), el('div', 'fill'));
}
$('stop').onclick = () => { if (!live()) return; drop(); paused = true; screen(T.pause).append(big(T.on, () => { hide(); paused = false; go(); }), big(mute ? T.soundOn : T.soundOff, (e) => { mute = !mute; keep('proto.mute', mute ? '1' : '0'); e.target.textContent = mute ? T.soundOn : T.soundOff; }, 'alt'), big(T.again, () => fight(level), 'alt'), big(T.levels, homeScreen, 'alt'), el('div', 'fill')); };

// ---- fingers: a tap on a button strikes the thickest of the horde; pulled onto the field, it is aimed by hand
const BTN = {}, AFTER = { left: 1, h2: 2, wall: 3, right: 5, h3: 6 };
for (const s of SLOTS) { const b = el('button', 'act'); b.append(el('i'), el('u'), el('span')); $('acts').append(b); BTN[s] = b; b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(s, e); }); }
function slots() { for (const s of SLOTS) { const k = S.kindOf(s), b = BTN[s]; b.disabled = !k; if (b._k === k && b.children[2].textContent) continue; b._k = k; b.children[1].replaceChildren(...(k ? [art(BLOWS[k].ico)] : [])); b.children[2].textContent = k ? BLOWS[k].btn : T.from(AFTER[s] + 1); } }
const at2 = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (wallY - (e.clientY - r.top) / r.height * H) / ky]; };
const live = () => S && !S.over && !S.pause && !paused;
function press(s, e) { if (!live() || aim || !S.kindOf(s)) return; if (S.seals <= 0) { S.strike(s); return; } aim = { s, id: e.pointerId, cx: e.clientX, cy: e.clientY, t: 0 }; BTN[s].classList.add('held'); }
function drop() { if (aim) BTN[aim.s].classList.remove('held'); aim = null; }
addEventListener('pointermove', (e) => { if (!aim || aim.id !== e.pointerId) return; const [X, Y] = at2(e); if (Y > 8) { aim.x = X; aim.y = Y + 34; aim.out = 1; } else aim.x = aim.y = undefined; });   // a little above the finger, so it is seen
addEventListener('pointerup', (e) => { if (!aim || aim.id !== e.pointerId) return; const q = aim; drop(); if (!live()) return; if (q.y !== undefined) S.strike(q.s, q.x, q.y); else if (!q.out && Math.hypot(e.clientX - q.cx, e.clientY - q.cy) < 45) S.strike(q.s); });
addEventListener('pointercancel', (e) => { if (aim?.id === e.pointerId) drop(); }); addEventListener('blur', drop);

// ---- the loop
let frames = 0, last = 0, acc = 0, clock = 0, ended = 0, bt = 0;
const set = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; if (k === 'text') e.textContent = v; else e.style.transform = v; } };
const wi = $('wall').children, ti = $('time').children, bi = $('boss').children[0], pips = Array.from({ length: 6 }, () => { const i = el('i'); $('pow').append(i); return i; });
function frame(now) {
  requestAnimationFrame(frame); let dt = max(0, min(0.05, (now - last) / 1000 || 0)); last = now; clock += dt; let a = 1;
  if (S && !paused) {
    if (!S.over && !S.pause) pace(dt); if (S.over) drop(); if (aim) aim.t += dt; if (aim && aim.t > 0.15) dt *= 0.25;
    if (!S.over) { if (bot && S.pause) { bot(S); slots(); } if (!S.pause) { acc += dt * (+Q.get('speed') || 1); while (acc >= DT) { acc -= DT; for (const e of S.e) { e.lx = e.x; e.ly = e.y; } if (bot && ++bt % 8 === 0) bot(S); S.step(); if (S.over || S.pause) { acc = 0; break; } } } a = S.over || S.pause ? 1 : acc / DT; }
    for (const e of S.ev.splice(0)) EV[e.type]?.(e); if (!S.pause) tickFx(dt);
    if (tipT > 0 && (tipT -= dt) <= 0) $('hint').textContent = '';
    set(wi[0], 'tr', `scaleX(${(S.wall / 100).toFixed(3)})`); set(wi[1], 'text', T.wall(Math.ceil(S.wall))); set(ti[0], 'tr', `scaleX(${S.progress().toFixed(3)})`); set(ti[1], 'text', T.wave(S.wave, WAVES));
    $('boss').hidden = !S.boss; if (S.boss) set(bi, 'tr', `scaleX(${max(0, S.boss.hp / S.boss.max).toFixed(3)})`);
    const cap = S.cap(); pips.forEach((p, i) => { p.hidden = i >= cap; p.classList.toggle('full', i < S.seals); }); for (const s of SLOTS) BTN[s].classList.toggle('on', !!S.kindOf(s) && S.seals > 0); if (frames++ % 12 === 0) { const q = S.prime(); for (const s of SLOTS) BTN[s].classList.toggle('prime', s === q); }
    $('hurt').style.opacity = red.toFixed(2);
    if (S.over && (ended += dt) > 1.6) { ended = -1e9; endScreen(S.over === 'won'); }
  }
  draw(a, clock, dt);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && live()) $('stop').click(); });
document.title = T.page; $('hint').textContent = T.load;
pictures().then(() => { prepare(); fit(); $('hint').textContent = ''; if (bot) fight(+Q.get('level') || 0); else homeScreen(); window.ready = 1; requestAnimationFrame(frame); }).catch((e) => { $('hint').textContent = T.fail + e.message; });
