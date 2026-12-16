// Prototype: the picture, the fingers and the screens over fort.js. Canvas 2D, the old game's drawings.
import { W, LEN, DT, HERO, TOWER, KIND, SEATS, BLOW, CAP, makeFort, PLAYERS } from './fort.js';
import { WHO, WAY, FOE, T } from './ru.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), A = '../art/';
const cv = $('c'), x = cv.getContext('2d', { alpha: false }), TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });
const cnv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const I = {};
const LOOK = ['1', '2', 'a3', 'a4', 'b3', 'b4'];
async function pictures() {
  const want = { foes: A + 'foes.webp', tricks: A + 'tricks.webp', relics: A + 'relics.webp', m: 'machines.webp', wall: 'wall.webp', g0: A + 'field.webp', d0: A + 'decor.webp', g1: A + 'place/swamp-field.webp', d1: A + 'place/swamp-decor.webp', g2: A + 'place/ember-field.webp', d2: A + 'place/ember-decor.webp' };
  for (const l of LOOK) want['h' + l] = `${A}hero/frost-${l}.webp`;
  await Promise.all(Object.entries(want).map(async ([k, u]) => { I[k] = await load(u); }));
}

// ---- sprites
const CELL = { troll: [0, 0, 256], boss: [1024, 0, 512], bear: [2048, 0, 256] };
['goblin', 'spear', 'armor', 'runner', 'shaman', 'bomber', 'bat', 'wolf'].forEach((k, i) => { CELL[k] = [(i % 4) * 768, 1024 + (i >> 2) * 768, 192]; });
const SIZE = { goblin: 57, armor: 60, runner: 72, shaman: 76, bomber: 72, bat: 62, troll: 126, boss: 216, wolf: 66, bear: 130 };
const ice = {}, white = {}, blue = {};
function tinted(k, f, col, a) { const [cx, cy, c] = CELL[k], n = k === 'boss' ? 2 : 4, [q, g] = cnv(c); g.drawImage(I.foes, cx + (f % n) * c, cy + Math.floor(f / n) * c, c, c, 0, 0, c, c); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, c, c); return q; }
const glows = {};
function glowOf(col) { if (glows[col]) return glows[col]; const [c, g] = cnv(64), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${col},1)`); r.addColorStop(0.35, `rgba(${col},.45)`); r.addColorStop(1, `rgba(${col},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return glows[col] = c; }
const ICE = '90,190,255', PALE = '200,240,255', FIRE = '255,150,50', GREEN = '90,255,90', GOLD = '255,215,110';
const spikes = [];
function makeSpikes() { // faceted crystals, drawn once
  for (let n = 0; n < 5; n++) {
    const [c, g] = cnv(96, 160), lean = (n - 2) * 5, top = 12 + (n * 37 % 40), w = 26 + (n * 13 % 12), m = 48, b = 152;
    const L = [m - w, b], LM = [m - w * 0.85 + lean * 0.4, top + 44], T = [m + lean, top], RM = [m + w * 0.8 + lean * 0.4, top + 52], Rr = [m + w, b], C = [m - 3 + lean * 0.4, top + 60], B = [m - 4, b];
    const face = (p, col) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fillStyle = col; g.fill(); };
    face([L, LM, T, RM, Rr], '#5bbcf2'); face([L, LM, C, B], '#8fdcff'); face([LM, T, C], '#d9f6ff'); face([T, RM, C], '#7accf8'); face([C, RM, Rr, B], '#3f97dc');
    g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#173a63'; g.beginPath(); [L, LM, T, RM, Rr].forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.stroke();
    spikes.push(c);
  }
}
function prepare() {
  for (const k of ['goblin', 'armor', 'runner', 'shaman', 'bomber', 'bat', 'troll']) ice[k] = tinted(k, 4, '#58c4ff', 0.62);
  for (const k of Object.keys(ice)) white[k] = tinted(k, 2, '#ffffff', 0.8); ice.boss = tinted('boss', 0, '#58c4ff', 0.5); white.boss = tinted('boss', 0, '#fff', 0.6);
  blue.wolf = Array.from({ length: 10 }, (_, f) => tinted('wolf', f, '#4fc0ff', 0.55)); blue.bear = Array.from({ length: 10 }, (_, f) => tinted('bear', f, '#4fc0ff', 0.6));
  makeSpikes();
}

// ---- the screen: 390 across; the field is squeezed on short phones
let K = 1, H = 844, wallY = 640, ky = 1, bg = null, bgFor = '';
const sy = (y) => wallY - y * ky;
function fit() { const r = $('app').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); K = cv.width / W; H = cv.height / K; const safe = parseFloat(getComputedStyle($('acts')).bottom) || 12; wallY = H - 186 - safe * W / r.width; ky = Math.min(1.05, (wallY - 20) / (LEN - 10)); bgFor = ''; }
addEventListener('resize', fit);
function ground(stage) {
  if (bgFor === stage + ':' + H) return; bgFor = stage + ':' + H;
  const [c, g] = cnv(cv.width, cv.height); g.scale(K, K); g.fillStyle = '#171b28'; g.fillRect(0, 0, W, H);
  const gi = I['g' + stage], dh = Math.max(wallY + 130, W * 1.5); g.drawImage(gi, 0, 0, dh / 1.5 < W ? W : dh / 1.5, dh);
  const d = I['d' + stage]; for (let i = 0; i < 15; i++) { const s = i % 2, f = (i * 7) % 6, z = 60 + (i * 31) % 34, y = (i / 15) * (wallY - 10); g.drawImage(d, (f % 3) * 512, Math.floor(f / 3) * 512, 512, 512, s ? W - z * 0.42 - (i % 3) * 3 : -z * 0.58 + (i % 3) * 3, y - z * 0.6, z, z); }
  const v = g.createLinearGradient(0, 0, 0, 110); v.addColorStop(0, 'rgba(15,20,35,.6)'); v.addColorStop(1, 'rgba(15,20,35,0)'); g.fillStyle = v; g.fillRect(0, 0, W, 110);
  g.fillStyle = 'rgba(10,14,24,.35)'; g.beginPath(); g.ellipse(W / 2, wallY + 8, W * 0.6, 22, 0, 0, TAU); g.fill();
  g.drawImage(I.wall, 0, wallY - 2, W, W * I.wall.height / I.wall.width); g.fillStyle = '#1c2133'; g.fillRect(0, wallY + 112, W, H);
  bg = c;
}

// ---- effects
let P = [], N = [], R = [], shake = 0, stop = 0, red = 0, modAt = [9, 9];
const puff = (x0, y0, col, o = {}) => { if (P.length < 420) P.push({ x: x0, y: y0, vx: 0, vy: 0, g: 0, r: 8, t: 0, life: 0.5, col, ...o }); };
const spray = (x0, y0, n, col, v, r, life = 0.5) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), q = rnd(0.3, 1) * v; puff(x0, y0, col, { vx: Math.cos(a) * q, vy: Math.sin(a) * q + 30, g: 190, r: r * rnd(0.6, 1.3), life: life * rnd(0.6, 1.2) }); } };
const chips = (x0, y0, n, v) => { for (let i = 0; i < n && P.length < 420; i++) { const a = rnd(0, TAU), q = rnd(0.35, 1) * v; P.push({ chip: i % 5, x: x0, y: y0, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.8 + 60, g: 330, r: rnd(7, 17), t: 0, life: rnd(0.45, 0.9), a, va: rnd(-9, 9) }); } };
const ring = (x0, y0, r, col, life = 0.45, w = 7) => R.push({ x: x0, y: y0, r, col, t: 0, life, w });
let wordT = 0; const word = (s, c = '') => { const w = $('word'); if (performance.now() - wordT < 500 && !c.includes('!')) return; wordT = performance.now(); w.textContent = s; w.className = ''; void w.offsetWidth; w.className = 'go ' + c.replace('!', ''); };
const FROM = { fire: FIRE, cannon: FIRE, bomb: FIRE, storm: GOLD };
const EV = {
  shot() { sound('whoosh', 0.08, 1.7, 0.2); }, hit(e) { puff(e.x, e.y + 14, PALE, { r: 12, life: 0.14 }); },
  num(e) { if (N.length < 22) N.push({ ...e, t: 0, dx: rnd(-8, 8) }); },
  dead(e) { if (e.src === 'mage' || e.src === 'wolves' || e.src === 'giant') chips(e.x, e.y + 14, 3, 150); else spray(e.x, e.y + 14, 3, FROM[e.src] || PALE, 90, 8); if (e.k === 'troll') { sound('boom', 0.5, 0.6); shake = Math.max(shake, 5); } },
  cannon(e) { modAt[e.i] = 0; sound('boom', 0.28, 1.4, 0.08); R.push({ shell: 1, x0: e.x0, x: e.x, y: e.y, t: 0, life: e.quick ? 0.35 : 0.6, col: FIRE }); },
  ballista(e) { modAt[e.i] = 0; sound('twang', 0.35, 0.7); },
  flame(e) { modAt[e.i] = 0; const n = e.far > 300 ? 5 : 4; for (let i = 0; i < n; i++) { const a = e.a + rnd(-0.13, 0.13), v = e.far * rnd(1.5, 2.2); puff(e.x, 34, Math.random() < 0.3 ? GOLD : FIRE, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(13, 24), life: rnd(0.3, 0.46) }); } sound('whoosh', 0.1, 0.6, 0.3); },
  bolt(e) { modAt[e.i] = 0; R.push({ zap: 1, pts: e.pts, t: 0, life: 0.2, col: GOLD, n: Math.random() * 99 }); for (const p of e.pts.slice(1)) puff(p[0], p[1], GOLD, { r: 18, life: 0.18 }); sound('stonehit', 0.16, 2.1, 0.1); },
  sky(e) { R.push({ zap: 1, pts: [[e.x + rnd(-30, 30), LEN + 60], [e.x, e.y]], t: 0, life: 0.24, col: GOLD, n: Math.random() * 99, big: 1 }); ring(e.x, e.y, 32, GOLD, 0.3, 6); puff(e.x, e.y + 8, GOLD, { r: 44, life: 0.2 }); sound('boom', 0.35, 1.7, 0.05); sound('stonehit', 0.3, 1.6, 0.05); shake = Math.max(shake, 5); },
  blast(e) { ring(e.x, e.y, e.r, FIRE, 0.35, 8); puff(e.x, e.y + 10, FIRE, { r: e.r * 1.4, life: 0.25 }); spray(e.x, e.y, 8, FIRE, 150, 13); sound('thud', 0.45, 0.9, 0.06); },
  steam(e) { for (let i = 0; i < 4; i++) puff(e.x + rnd(-16, 16), e.y + rnd(0, 20), '235,240,245', { vy: 50, r: rnd(18, 30), life: 0.5 }); if (!told.has('steam')) { told.add('steam'); tip(T.steam, 3); } sound('whoosh', 0.2, 2, 0.15); },
  crack(e) { ring(e.x, e.y, e.r, PALE, 0.3, 5); chips(e.x, e.y + 8, 5, 170); sound('glasshit1', 0.22, 1.2, 0.07); }, froze(e) { if (Math.random() < 0.4) puff(e.x, e.y + 10, ICE, { r: 24, life: 0.25 }); sound('glasshit2', 0.12, 1.5, 0.08); },
  ray(e) { const a = Math.atan2(Math.max(30, e.y - 20), e.x - e.x0); R.push({ spear: 1, x0: e.x0, a, w: e.w, t: 0, life: 0.4, col: GOLD }); sound('twang', 0.7, 0.4); sound('boom', 0.5, 0.8); shake = Math.max(shake, 8); },
  bite(e) { puff(e.x, e.y + 14, PALE, { r: 14, life: 0.13 }); sound('stonehit', 0.06, 2.2, 0.12); },
  thud(e) { spray(e.x, e.y, 5, PALE, 130, 10); ring(e.x, e.y, e.r, PALE, 0.3, 4); sound('thud', 0.35, 0.8, 0.1); shake = Math.max(shake, 2); },
  slam(e) { ring(e.x, e.y, e.r * 1.2, PALE, 0.5, 14); ring(e.x, e.y, e.r * 0.8, ICE, 0.35, 10); chips(e.x, e.y, 24, 300); sound('boom', 0.8, 0.6); sound('rumble', 0.6, 0.9); shake = 13; stop = 0.05; },
  blow(e) {
    const b = BTN[e.s]; b.classList.remove('hitd'); void b.offsetWidth; b.classList.add('hitd'); navigator.vibrate?.(15); shake = Math.max(shake, 5);
    if (e.k === 'mage') { const r = BLOW.mage.r; ring(e.x, e.y, r, PALE, 0.5, 14); ring(e.x, e.y, r * 0.7, ICE, 0.4, 12); puff(e.x, e.y, PALE, { r: r * 1.4, life: 0.3 }); chips(e.x, e.y + 10, 18, 260); for (let i = 0; i < 14; i++) { const a = rnd(0, TAU), q = rnd(0.3, 1) * r; puff(e.x + Math.cos(a) * q, e.y + Math.sin(a) * q, PALE, { vx: -Math.sin(a) * 160, vy: Math.cos(a) * 160, r: 12, life: 0.7 }); } sound('glass1', 0.7, 0.9); sound('whoosh', 0.6, 0.7); }
    if (e.k === 'fire') { for (let i = 0; i < 26; i++) puff(i * 15.6, e.y + rnd(-20, 20), FIRE, { vy: 90, r: rnd(18, 34), life: rnd(0.3, 0.6) }); sound('whoosh', 0.8, 0.5); sound('boom', 0.5, 0.8); }
    if (e.k === 'wolves') { R.push({ run: 1, x: e.x, t: 0, life: 0.85, col: ICE }); sound('rumble', 0.7, 1.2); sound('whoosh', 0.7, 0.8); }
    if (e.k === 'giant') sound('whoosh', 0.6, 0.6);
  },
  tally(e) { word(T.tally(e.n), e.n >= 25 ? '' : 'cold'); if (e.n >= 15) { sound('star', 0.35, 1.3); shake = Math.max(shake, 8); navigator.vibrate?.(25); } },
  focus(e) { ring(e.x, e.y, 70, GOLD, 0.35, 5); sound('glasshit2', 0.2, 1.8); }, dry() { sound('stonehit', 0.15, 0.6); const p = $('pow'); p.classList.remove('no'); void p.offsetWidth; p.classList.add('no'); },
  bomb(e) { puff(e.x, 10, FIRE, { r: 80, life: 0.35 }); spray(e.x, 12, 18, FIRE, 220, 18); ring(e.x, 10, 70, FIRE); shake = 13; sound('boom', 0.8, 0.7); word(T.bomb, 'bad'); },
  hurt(e) { red = Math.min(1, red + e.d * 0.06 + 0.02); sound('thud', 0.25, 0.9, 0.4); },
  boss() { word(T.boss, 'bad!'); sound('bong', 0.9, 0.4); shake = 10; }, bossdead(e) { for (let i = 0; i < 5; i++) ring(e.x, e.y, 60 + i * 50, i % 2 ? GOLD : PALE, 0.5 + i * 0.12, 12); chips(e.x, e.y, 40, 420); shake = 20; },
  seen(e) { if (FOE[e.k] && !told.has(e.k)) { told.add(e.k); tip(FOE[e.k], 3); } },
  card() { drop(); if (!bot) { sound('star', 0.5, 1); cardScreen(); } }, picked(e) { const X = { left: TOWER[0], right: TOWER[1], mage: HERO, pal: HERO }[e.seat]; ring(X, 10, 70, GOLD, 0.5, 8); spray(X, 10, 14, GOLD, 170, 10); },
  won() { sound('won', 0.8, 1); }, lost() { sound('fail', 0.7, 0.7); },
};
const told = new Set(); let tipT = 0; const tip = (s, t) => { $('hint').textContent = s; tipT = t; };

// ---- drawing
const flames = Array.from({ length: 6 }, (_, f) => { const [c, g] = cnv(48, 64); for (const [w, h, col] of [[20, 58, '#ff7a1f'], [13, 40, '#ffc13a'], [7, 22, '#fff3b0']]) { const s = Math.sin(f / 6 * TAU) * w * 0.35; g.fillStyle = col; g.beginPath(); g.moveTo(24 + s, 62 - h); g.bezierCurveTo(24 + w * 0.5, 62 - h * 0.62, 24 + w * 1.25, 62 - h * 0.3, 24 + w * 0.5, 61); g.lineTo(24 - w * 0.5, 61); g.bezierCurveTo(24 - w * 1.25, 62 - h * 0.3, 24 - w * 0.2, 62 - h * 0.6, 24 + s, 62 - h); g.fill(); } return c; });
const flame = (X, Y, w, h, t) => { x.globalAlpha = 0.85; x.drawImage(flames[Math.floor(t * 11) % 6], X - w / 2, Y - h, w, h); x.globalAlpha = 1; };
function foe(e, a, t) {
  const px = lerp(e.lx ?? e.x, e.x, a), py = lerp(e.ly ?? e.y, e.y, a), Z = SIZE[e.k], air = KIND[e.k].air ? 26 : 0, X = px, Y = sy(py);
  const [cx, cy, c] = CELL[e.k], boss = e.k === 'boss', n = boss ? 2 : 4; let f;
  if (e.dead) { x.globalAlpha = Math.max(0, 1 - e.dead * 2.4); x.save(); x.translate(X, Y - air); x.rotate((e.id % 2 ? 1 : -1) * e.dead * 3); x.drawImage(white[e.k], -Z / 2, -Z * 0.9, Z, Z); x.restore(); x.globalAlpha = 1; return; }
  if (e.cold && e.stun > 0 && !boss) { // frozen: it stands on its own ice and trembles before it thaws
    const j = e.stun < 0.6 ? Math.sin(t * 60) * 1.4 : 0, z = Z * 0.42;
    x.drawImage(spikes[e.id % 5], X - Z * 0.36 + j, Y - z * 0.72 - air, z * 0.6, z); x.drawImage(ice[e.k], X - Z / 2 + j, Y - Z * 0.92 - air, Z, Z); x.drawImage(spikes[(e.id + 2) % 5], X + Z * 0.08 + j, Y - z * 0.6 - air, z * 0.5, z * 0.85); return;
  }
  if (boss) f = e.stun > 0 ? 3 : e.atk > 0 ? 2 + Math.floor(t * 2) % 2 : Math.floor(t * 2.4) % 2; else if (air) f = Math.floor(t * 13 + e.id) % 10; else f = e.atk > 0 ? 10 + Math.floor(t * 8 + e.id) % 6 : e.mv < 0.1 ? Math.floor(t * 2 + e.id) % 2 : 2 + Math.floor(e.ph / TAU * 8) % 8;
  x.drawImage(I.foes, cx + (f % n) * c, cy + Math.floor(f / n) * c, c, c, X - Z / 2, Y - Z * 0.92 - air, Z, Z);
  if (e.hit > 0.2) { x.globalAlpha = e.hit * (KIND[e.k].big ? 0.25 : 0.6); x.drawImage(white[e.k], X - Z / 2, Y - Z * 0.92 - air, Z, Z); x.globalAlpha = 1; } else if (e.slow > 0) { x.globalAlpha = 0.35; x.drawImage(ice[e.k], X - Z / 2, Y - Z * 0.92 - air, Z, Z); x.globalAlpha = 1; }
  if (e.hp < e.max * 0.98 && (KIND[e.k].big || e.k === 'shaman') && !boss) { const w = Z * 0.5; x.fillStyle = '#10131d'; x.fillRect(X - w / 2 - 1, Y - Z * 0.95, w + 2, 6); x.fillStyle = '#ff7a5c'; x.fillRect(X - w / 2, Y - Z * 0.95 + 1, w * e.hp / e.max, 4); }
  if (e.burn > 0) { const z = Z * (0.55 + 0.1 * Math.sin(t * 17 + e.id)); flame(X + Math.sin(t * 9 + e.id) * 2, Y - air - Z * 0.1, z * 0.6, z * 0.8, t + e.id); }
  if (e.stun > 0 && !e.cold) { x.fillStyle = '#ffe66b'; for (let i = 0; i < 3; i++) { const q = t * 7 + i * 2.1; x.fillRect(X + Math.cos(q) * Z * 0.22 - 2, Y - air - Z * 0.84 + Math.sin(q) * 4, 4, 4); } }
}
function ell(X, Y, r, w, col, a) { x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.ellipse(X, Y, r, r * ky, 0, 0, TAU); x.stroke(); x.globalAlpha = 1; }
const BACK = { wolf: () => blue.wolf[3], bear: () => blue.bear[3] };
function icon(g, [s, n], X, Y, z) {
  if (BACK[s]) g.drawImage(BACK[s](), X, Y, z, z); else if (s === 'm') g.drawImage(I.m, n * 512, 0, 256, 256, X, Y, z, z);
  else { const c = s === 'tricks' ? 6 : 4; g.drawImage(I[s], (n % c) * 192, Math.floor(n / c) * 192, 192, 192, X, Y, z, z); }
}
function tower(q, i, t) {
  const X = TOWER[i], Y = wallY + 44, at = modAt[i];
  x.fillStyle = 'rgba(40,20,5,.35)'; x.beginPath(); x.ellipse(X, Y, 27, 8, 0, 0, TAU); x.fill();
  if (!q) { x.setLineDash([5, 5]); ell(X, Y - 4, 24, 2.5, '#ffe9b8', 0.6); x.setLineDash([]); return; }
  const Z = 92 + q.lv * 3;
  if (q.k === 'cannon' || q.k === 'ballista') { const f = q.k === 'cannon' ? (at < 0.16 ? 2 : at < 0.5 ? 3 : 0) : at < 0.12 ? 2 : at < 0.8 ? 3 : 1, o = q.k === 'cannon' ? 0 : 512; x.drawImage(I.m, o + (f & 1) * 256, (f >> 1) * 256, 256, 256, X - Z / 2, Y - Z * 0.83 + (at < 0.15 ? 6 : 0), Z, Z); return; }
  const z = Z * 0.74, hot = at < 0.2; icon(x, WHO[q.k].ico, X - z / 2, Y - z * 0.9 + (hot ? 2 : 0), z);
  if (q.k === 'fire') { flame(X - 9, Y - z * 0.5, 24, hot ? 44 : 30, t); flame(X + 8, Y - z * 0.5, 26, hot ? 50 : 34, t + 1.3); } else if (hot) { x.globalCompositeOperation = 'lighter'; x.drawImage(glowOf(GOLD), X - 42, Y - z * 0.5 - 42, 84, 84); x.globalCompositeOperation = 'source-over'; }
}
function zap(r) { // a jagged line, new at every look
  const P0 = r.pts, o = 1 - r.t / r.life; x.lineJoin = 'round';
  for (const [w, c] of [[r.big ? 13 : 8, `rgba(255,190,60,${o * 0.35})`], [r.big ? 5 : 3, `rgba(255,248,200,${o})`]]) {
    x.lineWidth = w; x.strokeStyle = c; x.beginPath();
    for (let i = 0; i + 1 < P0.length; i++) { const [ax, ay] = P0[i], [bx, by] = P0[i + 1], n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 24)); if (!i) x.moveTo(ax, sy(ay)); for (let k = 1; k <= n; k++) { const q = k / n, j = k < n ? Math.sin(r.n + i * 5 + k * 12.9 + Math.floor(r.t * 30) * 7) * 9 : 0; x.lineTo(lerp(ax, bx, q) + j, sy(lerp(ay, by, q)) + j * 0.5); } }
    x.stroke();
  }
}
function area(s, X, Y, t, a) { // what the blow will reach
  const q = S.seat[s], B = BLOW[q.k]; x.fillStyle = `rgba(255,240,170,${0.16 * a})`; x.strokeStyle = `rgba(255,244,190,${0.95 * a})`; x.lineWidth = 3; x.setLineDash([9, 6]); x.lineDashOffset = -t * 30; x.beginPath();
  if (B.shape === 'ring') x.ellipse(X, sy(Y), B.r, B.r * ky, 0, 0, TAU); else if (B.shape === 'band') x.rect(-5, sy(Y + B.h), W + 10, B.h * 2 * ky); else if (B.shape === 'column') x.rect(X - B.w, sy(LEN + 40), B.w * 2, (LEN + 20) * ky);
  else { const x0 = s === 'left' ? TOWER[0] : TOWER[1], an = Math.atan2(Math.max(30, Y - 20), X - x0), c = Math.cos(an), n = Math.sin(an), p = (f, g) => [x0 + c * f - n * g, sy(20 + n * f + c * g)]; x.moveTo(...p(0, -B.w)); x.lineTo(...p(900, -B.w)); x.lineTo(...p(900, B.w)); x.lineTo(...p(0, B.w)); x.closePath(); }
  x.fill(); x.stroke(); x.setLineDash([]);
}
const look = () => { const n = S.seat.mage.lv + S.picks * 0.35; return n < 3 ? '1' : n < 5 ? '2' : n < 7 ? 'a3' : 'a4'; };
let place = 0;
function draw(a, t, dt) {
  ground(place); if (!S) { x.setTransform(K, 0, 0, K, 0, 0); x.drawImage(bg, 0, 0, W, H); return; }
  shake *= Math.exp(-9 * dt); x.setTransform(K, 0, 0, K, Math.sin(t * 83) * shake * K * 0.5, Math.cos(t * 71) * shake * K * 0.5); x.drawImage(bg, 0, 0, W, H);
  for (const f of S.fires) { const q = Math.min(1, f.t); x.globalAlpha = q; x.drawImage(glowOf(FIRE), f.band ? -60 : f.x - f.r * 1.5, sy(f.y) - (f.band ? f.h * 1.5 : f.r), f.band ? W + 120 : f.r * 3, f.band ? f.h * 3 : f.r * 2); x.globalAlpha = 1; if (f.band) for (let i = 0; i < 24; i++) flame((i + 0.5) * W / 24 + Math.sin(i * 7) * 5, sy(f.y + Math.sin(i * 5.3) * f.h * 0.7), 30, (34 + (i * 13) % 18) * q, t + i * 0.37); else for (let i = 0; i < 5; i++) flame(f.x + Math.cos(i * 2.4) * f.r * 0.6, sy(f.y + Math.sin(i * 2.4) * f.r * 0.5), 22, 30 * q, t + i * 0.4); }
  for (const s of S.e) if (s.k === 'shaman' && !s.dead && s.stun <= 0) ell(s.x, sy(s.y), 90, 3, '#7dff6a', 0.35);
  if (S.focus) { x.setLineDash([8, 6]); x.lineDashOffset = -t * 24; ell(S.focus.x, sy(S.focus.y), 70, 3, '#ffd877', Math.min(1, S.focus.t) * 0.8); x.setLineDash([]); }
  if (aim) { if (aim.y !== undefined) area(aim.s, aim.x, aim.y, t, 1); else if (aim.t > 0.12 && S.ready(aim.s)) { if (!aim.spot || (aim.spotT -= dt) < 0) { aim.spot = S.spot(aim.s); aim.spotT = 0.1; } area(aim.s, aim.spot.x, aim.spot.y, t, 0.7); } }
  // everyone who stands, from the far to the near
  const L = []; for (const e of S.e) L.push([lerp(e.ly ?? e.y, e.y, a) - (e.dead ? 5 : 0), 0, e]); for (const b of S.beasts) L.push([b.y, 1, b]);
  L.sort((p, q) => q[0] - p[0]);
  x.fillStyle = 'rgba(15,20,30,.26)'; x.beginPath(); for (const [y, , o] of L) if (!o.dead) { const X = lerp(o.lx ?? o.x, o.x, a), r = o.r || (o.k === 'giant' ? 34 : 15); x.moveTo(X + r * 1.1, sy(y)); x.ellipse(X, sy(y), r * 1.1, r * 0.42, 0, 0, TAU); } x.fill();
  for (const [, k, o] of L) {
    if (k === 0) { foe(o, a, t); continue; }
    const g = o.k === 'giant', s = g ? blue.bear : blue.wolf, Z = (g ? 128 : 60) + S.seat.pal.lv * (g ? 5 : 2), X = lerp(o.lx ?? o.x, o.x, a), Y = sy(lerp(o.ly ?? o.y, o.y, a)) - (o.up || 0), z = Z * 1.1;
    x.globalAlpha = 0.7; x.drawImage(glowOf(ICE), X - z / 2, Y - Z * 0.4 - z / 2, z, z); x.globalAlpha = 1; x.drawImage(s[2 + Math.floor(o.ph * (g ? 0.7 : 1)) % 8], X - Z / 2, Y - Z * 0.92, Z, Z);
  }
  // the shots and the light
  for (const r of R) if (r.shell) { const q = r.t / r.life, X = lerp(r.x0, r.x, q), Y = lerp(wallY - 10, sy(r.y), q) - Math.sin(q * Math.PI) * 70; x.fillStyle = '#23242c'; x.beginPath(); x.arc(X, Y, 8, 0, TAU); x.fill(); } else if (r.run) { const y0 = r.t / 0.05 * 42 - 10; for (let i = 0; i < 8; i++) { const X = r.x + ((i * 37) % 100 - 50), y = y0 - (i * 53) % 110, Z = 74; if (y > -10) { x.globalAlpha = 0.9; x.drawImage(blue.wolf[2 + Math.floor(t * 20 + i * 3) % 8], X - Z / 2, sy(y) - Z * 0.9, Z, Z); } } x.globalAlpha = 1; }
  for (const p of P) if (p.chip !== undefined) { x.save(); x.globalAlpha = Math.min(1, (1 - p.t / p.life) * 2); x.translate(p.x, sy(p.y)); x.rotate(p.a); x.drawImage(spikes[p.chip], -p.r * 0.36, -p.r / 2, p.r * 0.72, p.r * 1.1); x.restore(); }
  x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
  for (const s of S.shots) { const X = s.x - s.vx * DT * (1 - a), Y = sy(s.y - s.vy * DT * (1 - a)) - 14, l = s.k === 'bolt' ? 34 : 17, ux = Math.cos(s.a), uy = -Math.sin(s.a), z = s.k === 'bolt' ? 36 : 30; x.strokeStyle = s.k === 'bolt' ? 'rgba(255,220,150,.95)' : 'rgba(215,245,255,.95)'; x.lineWidth = s.k === 'bolt' ? (s.heavy ? 6 : 4) : 4.5; x.beginPath(); x.moveTo(X - ux * l, Y - uy * l); x.lineTo(X, Y); x.stroke(); x.drawImage(glowOf(s.k === 'bolt' ? GOLD : ICE), X - z / 2, Y - z / 2, z, z); }
  for (const p of P) if (p.chip === undefined) { const q = p.t / p.life, r = p.r * (0.6 + 0.5 * q); x.globalAlpha = (1 - q) * 0.9; x.drawImage(glowOf(p.col), p.x - r, sy(p.y) - r, r * 2, r * 2); } x.globalAlpha = 1;
  for (const r of R) { if (r.t < 0 || r.shell || r.run) continue; const q = r.t / r.life, o = 1 - q; if (r.zap) zap(r); else if (r.spear) { const c = Math.cos(r.a), n = Math.sin(r.a), f = q * 1500, X = r.x0 + c * f, Y = 20 + n * f; for (const [w, al, l] of [[r.w * 2.4, 0.25, 520], [r.w, 0.5, 420], [8, 1, 260]]) { x.strokeStyle = `rgba(255,${w < 10 ? '250,220' : '190,80'},${al * o})`; x.lineWidth = w; x.beginPath(); x.moveTo(r.x0 + c * Math.max(0, f - l), sy(20 + n * Math.max(0, f - l))); x.lineTo(X, sy(Y)); x.stroke(); } } else { const k = 1 - (1 - q) ** 3; x.globalAlpha = o; x.strokeStyle = `rgb(${r.col})`; x.lineWidth = r.w * o + 1; x.beginPath(); x.ellipse(r.x, sy(r.y), r.r * k, r.r * k * ky, 0, 0, TAU); x.stroke(); x.globalAlpha = 1; } }
  x.globalCompositeOperation = 'source-over';
  tower(S.seat.left, 0, t); tower(S.seat.right, 1, t);
  const f = S.heroAtk > 0.45 ? 1 : 0, Z = 112 + Math.min(34, S.picks * 3.5); x.drawImage(glowOf(ICE), HERO - 60, wallY - 56, 120, 120); x.drawImage(I['h' + look()], f * 384, 0, 384, 384, HERO - Z / 2, wallY + 48 - Z * 0.93 + (f ? 3 : 0), Z, Z);
  for (const n of N) { const q = n.t / 0.75; x.globalAlpha = Math.min(1, (1 - q) * 2.2); x.font = `900 ${n.big ? 20 : 14}px system-ui`; x.textAlign = 'center'; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = '#152238'; const Y = sy(n.y) - 40 - q * 26; x.strokeText(n.n, n.x + n.dx, Y); x.fillStyle = FROM[n.src] ? '#ffcf70' : n.big ? '#ffffff' : '#bfefff'; x.fillText(n.n, n.x + n.dx, Y); } x.globalAlpha = 1;
}
function tickFx(dt) {
  for (const p of P) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= p.g * dt; if (p.va) p.a += p.va * dt; } P = P.filter((p) => p.t < p.life);
  for (const n of N) n.t += dt; N = N.filter((n) => n.t < 0.75); for (const r of R) r.t += dt; R = R.filter((r) => r.t < r.life); red *= Math.exp(-3 * dt); modAt[0] += dt; modAt[1] += dt;
}

// ---- sounds
let ctx = null; const buf = {}, at = {}; let mute = false; try { mute = localStorage.getItem('proto.mute') === '1'; } catch { /* no storage */ }
function wake() { if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; } try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } for (const n of ['boom', 'twang', 'whoosh', 'glasshit1', 'glasshit2', 'glass1', 'won', 'fail', 'star', 'thud', 'stonehit', 'rumble', 'bong']) fetch(`../sfx/${n}.wav`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b, (d) => { buf[n] = d; }, () => {})).catch(() => {}); }
function sound(n, vol, rate = 1, gap = 0.05) { if (!ctx || mute || !buf[n] || ctx.currentTime - (at[n] ?? -9) < gap) return; at[n] = ctx.currentTime; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate * rnd(0.94, 1.06); g.gain.value = vol * 0.8; s.connect(g).connect(ctx.destination); s.start(); }
addEventListener('pointerup', wake, { capture: true }); addEventListener('touchend', wake, { capture: true });

// ---- the screens
let S = null, paused = false, aim = null; const bot = PLAYERS[Q.get('bot')] || null;
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const art = (ico, z = 108) => { const [c, g] = cnv(z); icon(g, ico, z * 0.05, z * 0.05, z * 0.9); return c; };
function pick(ico, name, text, label, cls) { const b = el('button', 'card ' + (cls || '')), i = el('div', 'ico'); i.append(art(ico)); const d = el('div'); if (label) d.append(el('em', '', label)); d.append(el('b', '', name), el('small', '', text)); b.append(i, d); return b; }
function screen(title, text) { const s = $('scr'); s.replaceChildren(); s.hidden = false; s.scrollTop = 0; s.append(el('div', 'fill'), el('h1', '', title)); if (text) s.append(el('p', '', text)); return s; }
const big = (t, f, cls) => { const b = el('button', 'big ' + (cls || ''), t); b.onclick = f; return b; };
const hide = () => { $('scr').hidden = true; };
const go = () => { last = performance.now(); acc = 0; };
function homeScreen() { S = null; hud(false); screen(T.title, T.about).append(big(T.start, fight), el('div', 'fill')); }
function cardScreen() {
  const c0 = S.offer[0], s = screen(!c0.new ? T.grow : T[c0.seat]); s.classList.add('lock'); setTimeout(() => s.classList.remove('lock'), 320);   // the thumb was busy on the buttons
  S.offer.forEach((c, i) => {
    const w = WHO[c.k], v = c.way ? WAY[c.way] : c.more ? [...T.power, w.ico] : [w.name, w.text, w.ico];
    const b = pick(v[2], v[0], v[1], c.new ? '' : w.name); b.onclick = () => { if (!S || S.pause !== 'card') return; sound('star', 0.5, 1.2); S.pick(i); hide(); seats(); go(); if (S.picks === 1) tip(T.hint, 6); if (S.picks === 2) tip(T.aim, 5); if (S.picks === 3) tip(T.look, 5); }; s.append(b);
  });
  s.append(el('div', 'fill'));
}
function fight() { hide(); place = Math.floor(Math.random() * 3); S = makeFort({ seed: +Q.get('seed') || Math.floor(Math.random() * 1e6) }); P = []; N = []; R = []; red = 0; shake = 0; modAt = [9, 9]; ended = 0; paused = false; aim = null; told.clear(); tip('', 0); seats(); hud(true); fit(); go(); window.S = S; }
function hud(on) { $('hud').hidden = $('acts').hidden = !on; if (!on) { tip('', 0); $('boss').hidden = true; $('hurt').style.opacity = 0; drop(); } }
function endScreen(won) {
  hud(false); const st = S.stat, top = Object.entries(st.lost).sort((a, b) => b[1] - a[1])[0], sum = Object.values(st.by).reduce((a, b) => a + b, 0) || 1;
  const s = screen(won ? T.won : T.lost, T.sum(st, top && T.who[top[0]])), l = el('div', 'by'); s.append(el('p', '', T.damage), l);
  for (const [k, v] of Object.entries(st.by).sort((a, b) => b[1] - a[1])) if (WHO[k]) { const r = el('div', 'row'), i = el('i'); i.style.width = Math.max(2, v / sum * 100) + '%'; r.append(art(WHO[k].ico, 64), el('span', '', WHO[k].name), i, el('b', '', Math.round(v / sum * 100) + ' %')); l.append(r); }
  s.append(big(T.again, fight), el('div', 'fill'));
}
$('stop').onclick = () => { if (!S || S.over || S.pause || paused) return; drop(); paused = true; screen(T.pause).append(big(T.on, () => { hide(); paused = false; go(); }), big(mute ? T.soundOn : T.soundOff, (e) => { mute = !mute; try { localStorage.setItem('proto.mute', mute ? '1' : '0'); } catch { /* */ } e.target.textContent = mute ? T.soundOn : T.soundOff; }, 'alt'), big(T.fresh, homeScreen, 'alt'), el('div', 'fill')); };

// ---- fingers: a tap on a button strikes the thickest of the horde; pulled onto the field, it is aimed by hand
const BTN = {};
for (const s of SEATS) { const b = el('button', 'act'); b.append(el('i'), el('u'), el('span')); b.dataset.s = s; $('acts').append(b); BTN[s] = b; b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(s, e); }); }
function seats() { for (const s of SEATS) { const q = S.seat[s], b = BTN[s]; b.disabled = !q; if (b._k === q?.k) continue; b._k = q?.k; b.children[1].replaceChildren(...(q ? [art(WHO[q.k].ico, 96)] : [])); b.children[2].textContent = q ? WHO[q.k].blow : ''; } }
const at2 = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (wallY - (e.clientY - r.top) / r.height * H) / ky]; };
const live = () => S && !S.over && !S.pause && !paused;
function press(s, e) { if (!live() || aim || !S.seat[s]) return; if (!S.ready(s)) { S.strike(s); return; } aim = { s, id: e.pointerId, cx: e.clientX, cy: e.clientY, t: 0 }; BTN[s].classList.add('held'); }
function drop() { if (aim) BTN[aim.s].classList.remove('held'); aim = null; }
cv.addEventListener('pointerdown', (e) => { if (!live()) return; const [X, Y] = at2(e); if (Y > -12) { if (!aim) S.look(X, Y); return; } press(X < 100 ? 'left' : X > 290 ? 'right' : 'mage', e); });
addEventListener('pointermove', (e) => { if (!aim || aim.id !== e.pointerId) return; const [X, Y] = at2(e); if (Y > 8) { aim.x = X; aim.y = Y + 34; aim.out = 1; } else aim.x = aim.y = undefined; });   // a little above the finger, so it is seen
addEventListener('pointerup', (e) => { if (!aim || aim.id !== e.pointerId) return; const q = aim; drop(); if (!live()) return; if (q.y !== undefined) S.strike(q.s, q.x, q.y); else if (!q.out && Math.hypot(e.clientX - q.cx, e.clientY - q.cy) < 45) S.strike(q.s); });
addEventListener('pointercancel', (e) => { if (aim?.id === e.pointerId) drop(); });

// ---- the loop
let last = 0, acc = 0, clock = 0, ended = 0, bt = 0;
const set = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; if (k === 'text') e.textContent = v; else e.style.transform = v; } };
const wi = $('wall').children, ti = $('time').children[0], bi = $('boss').children[0]; for (let i = 0; i < CAP; i++) $('pow').append(el('div')), $('pow').lastChild.append(el('i'));
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; clock += dt; let a = 1;
  if (S && !paused) {
    if (S.over) drop(); if (aim) aim.t += dt; const slow = aim && aim.t > 0.15 ? 0.25 : 1; dt *= slow;
    if (stop > 0) stop -= dt; else if (!S.over) { if (bot && S.pause) { bot(S); seats(); } if (!S.pause) { acc += dt * (+Q.get('speed') || 1); while (acc >= DT) { acc -= DT; for (const e of S.e) { e.lx = e.x; e.ly = e.y; } for (const b of S.beasts) { b.lx = b.x; b.ly = b.y; } if (bot && ++bt % 8 === 0) bot(S); S.step(); if (S.over || S.pause) { acc = 0; break; } } } a = S.over || S.pause ? 1 : acc / DT; }
    const l = S.ev.splice(0); for (const e of l) EV[e.type]?.(e); if (!S.pause) tickFx(dt);
    if (tipT > 0 && (tipT -= dt) <= 0) $('hint').textContent = '';
    set(wi[0], 'tr', `scaleX(${(S.wall / 100).toFixed(3)})`); set(wi[1], 'text', T.wall(Math.ceil(S.wall))); set(ti, 'tr', `scaleX(${S.progress().toFixed(3)})`);
    $('boss').hidden = !S.boss; if (S.boss) set(bi, 'tr', `scaleX(${Math.max(0, S.boss.hp / S.boss.max).toFixed(3)})`);
    for (let i = 0; i < CAP; i++) { const q = clamp(S.energy - i, 0, 1), d = $('pow').children[i]; set(d.children[0], 'tr', `scaleX(${q.toFixed(2)})`); d.classList.toggle('full', q >= 1); }
    for (const s of SEATS) BTN[s].classList.toggle('on', !!S.seat[s] && S.energy >= 1);
    $('hurt').style.opacity = red.toFixed(2);
    if (S.over && (ended += dt) > 1.6) { ended = -1e9; endScreen(S.over === 'won'); }
  }
  draw(a, clock, dt);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && live()) $('stop').click(); });
document.title = T.page; $('boss').querySelector('b').textContent = T.chief; $('hint').textContent = T.load;
pictures().then(() => { prepare(); fit(); $('hint').textContent = ''; if (bot) fight(); else homeScreen(); window.ready = 1; requestAnimationFrame(frame); }).catch((e) => { $('hint').textContent = T.fail + e.message; });
