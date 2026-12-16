// Prototype: the picture, the fingers and the screens over sim.js. Canvas 2D, the old game's drawings.
import { W, LEN, DT, HERO, TOWER, KIND, STYLES, CARDS, ARSENAL, makeBattle, offer, radiusOf, BOTS } from './sim.js';
import { makeDuel, MODES, LINK, HOMES, PLAYERS } from './duel.js';
import { STYLE, CARD, MOD, FOE, T, DUEL } from './ru.js';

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
function fit() { const r = $('app').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); K = cv.width / W; H = cv.height / K; const safe = parseFloat(getComputedStyle($('go')).bottom) || 12; wallY = H - (S?.duel === 'chain' ? 138 : 176) - safe * W / r.width; ky = Math.min(1.05, (wallY - 20) / (LEN - 10)); bgFor = ''; }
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
const EV = {
  shot() { sound('whoosh', 0.1, 1.7, 0.16); },
  hit(e) { puff(e.x, e.y + 14, PALE, { r: 13, life: 0.16 }); },
  num(e) { if (N.length < 26) N.push({ ...e, t: 0, dx: rnd(-8, 8) }); },
  dead(e) { if (e.src === 'shatter' || e.src === 'sweep' || e.src === 'chain' || e.src === 'mirror' || e.src === 'echo') { chips(e.x, e.y + 14, 4, 190); } else spray(e.x, e.y + 14, 3, e.k === 'bomber' ? FIRE : PALE, 80, 8); if (e.k === 'troll') { sound('boom', 0.5, 0.6); shake = Math.max(shake, 5); } },
  ice(e) { sound('glasshit1', 0.35, 0.8); spray(e.x, e.y, 10, PALE, 110, 10); for (let i = 0; i < 6; i++) puff(e.x + rnd(-e.w / 2, e.w / 2), e.y, PALE, { vy: 60, r: 14, life: 0.4 }); },
  move(e) { EV.ice({ ...e, w: 130 }); for (let i = 0; i < 12; i++) { const q = i / 12; puff(lerp(e.x0, e.x, q), lerp(e.y0, e.y, q), ICE, { r: 15, life: 0.25 + q * 0.2 }); } },
  catch(e) { sound('glasshit2', 0.13, 1.5, 0.07); puff(e.x, e.y + 12, ICE, { r: 26, life: 0.3 }); if (e.k === 'bomber') word(T.bombIn, 'bad'); },
  shatter(e) {
    const q = e.mirror || e.echo; ring(e.x, e.y, e.r, q ? ICE : PALE, 0.5, 5 + e.r / 14); ring(e.x, e.y, e.r * 0.7, ICE, 0.35, 12); puff(e.x, e.y + 10, PALE, { r: e.r * 1.25, life: 0.22 });
    chips(e.x, e.y + 8, 8 + Math.min(26, e.n * 3), 150 + e.r * 2); spray(e.x, e.y, 10, ICE, e.r * 2.4, 13);
    if (q) { sound('glass1', 0.3, 1.2); return; }
    sound('glass1', 0.35 + Math.min(0.5, e.n * 0.06), 1.15 - Math.min(0.5, e.n * 0.04)); if (e.n > 3) sound('boom', 0.2 + e.n * 0.03, 0.8); if (e.n > 7) sound('rumble', 0.6, 0.9);
    shake = Math.max(shake, Math.min(13, 2 + e.n)); if (e.n >= 6) { stop = 0.07; navigator.vibrate?.(25); }
  },
  tally(e) { if (e.n >= 5) word(S.duel ? DUEL.tally[S.duel](e.n) : T.tally(e.n), 'cold'); if (S.duel === 'pack') { shake = Math.max(shake, Math.min(12, e.n)); if (e.n > 3) { sound('boom', 0.5, 0.9); navigator.vibrate?.(20); } } },
  chain(e) { sound('glass1', 0.3 + Math.min(0.55, e.n * 0.07), 1.2 - Math.min(0.5, e.n * 0.05)); if (e.n > 3) sound('boom', 0.15 + Math.min(0.5, e.n * 0.05), 0.85); if (e.n > 6) sound('rumble', 0.6, 0.9); shake = Math.max(shake, Math.min(12, e.n * 1.3)); if (e.n > 4) { stop = 0.06; navigator.vibrate?.(25); } },
  thaw(e) { spray(e.x, e.y + 10, 3, PALE, 50, 8, 0.3); }, order(e) { ring(e.x, e.y + 14, 30, PALE, 0.35, 5); sound('glasshit2', 0.2, 1.7); },
  send(e) { sound('whoosh', 0.5, 1.1); ring(e.x, e.y, 60, ICE, 0.5, 6); }, back() { sound('whoosh', 0.7, 0.7); sound('rumble', 0.3, 1.2); }, slash(e) { chips(e.x, e.y + 12, 3, 170); puff(e.x, e.y + 12, PALE, { r: 24, life: 0.2 }); sound('stonehit', 0.2, 1.4, 0.04); },
  crack(e) { ring(e.x, e.y, e.r, e.n > 2 ? PALE : ICE, 0.35, e.n > 2 ? 8 : 3); chips(e.x, e.y + 8, e.n > 2 ? 9 : 3, 130 + (e.n || 0) * 14); if (e.n > 2) puff(e.x, e.y + 10, PALE, { r: 58, life: 0.2 }); sound('glasshit1', 0.25, 1.1, 0.06); },
  burst(e) { word(T.burst, 'bad!'); sound('fail', 0.4, 1.2); chips(e.x, e.y, 12, 160); },
  melt(e) { spray(e.x, e.y, 8, ICE, 60, 12); },
  smash(e) { word(T.smash, 'bad!'); chips(e.x, e.y, 22, 260); shake = 9; sound('boom', 0.6, 0.7); },
  wave(e) { for (let i = 0; i < 3; i++) R.push({ wave: 1, x: e.x, y: e.y, w: e.w * 1.6, t: -i * 0.1, life: 0.7, col: ICE }); sound('whoosh', 0.5, 0.6); },
  ray(e) { R.push({ ray: 1, ...e, rw: e.w, t: 0, life: 0.4, col: ICE }); sound('whoosh', 0.5, 0.8); sound('stonehit', 0.4, 0.7); shake = Math.max(shake, 6); },
  cannon(e) { modAt[e.i] = 0; sound('boom', 0.35, 1.3); R.push({ shell: 1, x0: e.x0, x: e.x, y: e.y, t: 0, life: 0.7, col: FIRE }); },
  ballista(e) { modAt[e.i] = 0; sound('twang', 0.4, 0.6); },
  blast(e) { ring(e.x, e.y, e.r, e.ice ? PALE : FIRE, 0.35, 8); puff(e.x, e.y + 10, e.ice ? PALE : FIRE, { r: e.r * 1.4, life: 0.25 }); if (e.ice) chips(e.x, e.y, 9, 190); else spray(e.x, e.y, 9, FIRE, 150, 14); sound('boom', 0.35, 1, 0.1); },
  fall(e) { R.push({ rock: 1, x: e.x, y: e.y, t: 0, life: 0.55 }); },
  hail(e) { chips(e.x, e.y + 6, 3, 110); puff(e.x, e.y + 8, PALE, { r: 24, life: 0.2 }); sound('glasshit2', 0.2, 1.3, 0.1); },
  froze(e) { ring(e.x, e.y, 30, PALE, 0.3); sound('glasshit1', 0.3, 1); },
  pylon(e) { ring(e.x, e.y, 34, ICE, 0.4); }, split(e) { puff(e.x, e.y, PALE, { r: 22, life: 0.2 }); },
  giant() { word(T.giant, 'cold'); sound('rumble', 0.7, 0.7); }, thud(e) { spray(e.x, e.y, 5, PALE, 130, 10); sound('thud', 0.4, 0.8, 0.1); shake = Math.max(shake, 3); },
  bite(e) { puff(e.x, e.y + 14, PALE, { r: 15, life: 0.14 }); sound('stonehit', 0.07, 2.2, 0.12); },
  guard(e) { chips(e.x, 12, 10, 160); sound('glass1', 0.4, 1.2); }, bomb(e) { puff(e.x, 10, FIRE, { r: 80, life: 0.35 }); spray(e.x, 12, 18, FIRE, 220, 18); ring(e.x, 10, 70, FIRE); shake = 13; sound('boom', 0.8, 0.7); word(T.bomb, 'bad'); },
  hurt(e) { red = Math.min(1, red + e.d * 0.06 + 0.02); sound('thud', 0.25, 0.9, 0.4); }, shield() { R.length < 40 && Math.random() < 0.12 && ring(rnd(40, 350), 6, 26, ICE, 0.25, 4); }, shieldoff() { word(T.shieldOff, 'bad'); sound('glass1', 0.5, 0.7); },
  rampart() { for (let i = 0; i < 7; i++) chips(30 + i * 55, 20, 4, 150); R.push({ wave: 1, x: 195, y: 0, w: 420, t: 0, life: 0.6, col: PALE }); sound('glass1', 0.6, 0.7); },
  boss() { word(T.boss, 'bad!'); sound('bong', 0.9, 0.4); shake = 10; }, call() { word(T.call, 'bad!'); sound('bong', 0.7, 0.5); }, bossdead(e) { for (let i = 0; i < 5; i++) ring(e.x, e.y, 60 + i * 50, i % 2 ? ICE : PALE, 0.5 + i * 0.12, 12); chips(e.x, e.y, 40, 420); shake = 20; },
  seen(e) { if (S.duel) { const h = DUEL.foe[S.duel][e.k]; if (h && !told.has(S.duel + e.k)) { told.add(S.duel + e.k); tip(h, 4.2); } } else if (FOE[e.k] && !told.has(e.k)) { told.add(e.k); tip(FOE[e.k], 4.2); } }, dry() { sound('stonehit', 0.15, 0.6); },
  card() { sound('star', 0.5, 1); setTimeout(() => cardScreen(false), 60); }, won() { sound('won', 0.8, 1); }, lost() { sound('fail', 0.7, 0.7); },
};
const told = new Set(); let tipT = 0; const tip = (s, t) => { $('hint').textContent = s; tipT = t; };

// ---- drawing
function foe(e, a, t) {
  const px = lerp(e.lx ?? e.x, e.x, a), py = lerp(e.ly ?? e.y, e.y, a), Z = SIZE[e.k], air = KIND[e.k].air ? 26 : 0, X = px, Y = sy(py);
  const [cx, cy, c] = CELL[e.k], boss = e.k === 'boss', n = boss ? 2 : 4; let f;
  if (e.dead) { x.globalAlpha = Math.max(0, 1 - e.dead * 2.4); x.save(); x.translate(X, Y - air); x.rotate((e.id % 2 ? 1 : -1) * e.dead * 3); x.drawImage(white[e.k], -Z / 2, -Z * 0.9, Z, Z); x.restore(); x.globalAlpha = 1; return; }
  if (S.duel && e.stun > 0) { // a statue: it stands on its own ice and trembles before it thaws
    const j = e.taken ? Math.sin(t * 90) * 2.5 : e.stun < 1 ? Math.sin(t * 60) * 1.4 : 0, z = Z * 0.42;
    x.drawImage(spikes[e.id % 5], X - Z * 0.36 + j, Y - z * 0.72, z * 0.6, z); x.drawImage(ice[e.k], X - Z / 2 + j, Y - Z * 0.92, Z, Z); if (e.taken || (e.stun < 1 && Math.sin(t * 24) > 0.2)) { x.globalAlpha = e.taken ? 0.75 : 0.35; x.drawImage(white[e.k], X - Z / 2 + j, Y - Z * 0.92, Z, Z); x.globalAlpha = 1; }
    x.drawImage(spikes[(e.id + 2) % 5], X + Z * 0.08 + j, Y - z * 0.6, z * 0.5, z * 0.85); return;
  }
  if (e.held || (e.stun > 0 && !boss)) { x.drawImage(ice[e.k], X - Z / 2, Y - Z * 0.92 - air, Z, Z); return; }
  if (boss) f = e.stun > 0 ? 3 : e.atk > 0 ? 2 + Math.floor(t * 2) % 2 : Math.floor(t * 2.4) % 2; else if (air) f = Math.floor(t * 13 + e.id) % 10; else f = e.atk > 0 ? 10 + Math.floor(t * 8 + e.id) % 6 : e.mv < 0.1 ? Math.floor(t * 2 + e.id) % 2 : 2 + Math.floor(e.ph / TAU * 8) % 8;
  x.drawImage(I.foes, cx + (f % n) * c, cy + Math.floor(f / n) * c, c, c, X - Z / 2, Y - Z * 0.92 - air, Z, Z);
  if (e.hit > 0.2) { x.globalAlpha = e.hit * (KIND[e.k].big ? 0.25 : 0.6); x.drawImage(white[e.k], X - Z / 2, Y - Z * 0.92 - air, Z, Z); x.globalAlpha = 1; } else if (e.slow > 0) { x.globalAlpha = 0.35; x.drawImage(ice[e.k], X - Z / 2, Y - Z * 0.92 - air, Z, Z); x.globalAlpha = 1; }
  if (e.hp < e.max * 0.98 && (KIND[e.k].big || e.k === 'shaman') && !boss) { const w = Z * 0.5; x.fillStyle = '#10131d'; x.fillRect(X - w / 2 - 1, Y - Z * 0.95, w + 2, 6); x.fillStyle = '#ff7a5c'; x.fillRect(X - w / 2, Y - Z * 0.95 + 1, w * e.hp / e.max, 4); }
}
function drawIce(c, t) {
  const g = clamp(c.age / 0.22, 0, 1), up = 1 - (1 - g) ** 3, full = c.load / c.cap, n = Math.round(c.w / 17), hot = full > 0.75, old = c.life < 2.2, j = hot || old ? Math.sin(t * 50) * (hot ? 1.6 : 0.8) : 0, Y = sy(c.y);
  x.fillStyle = 'rgba(20,50,90,.35)'; x.beginPath(); x.ellipse(c.x, Y + 3, c.w / 2 + 8, 11, 0, 0, TAU); x.fill();
  x.globalAlpha = old ? 0.6 + 0.4 * Math.sin(t * 16) ** 2 : 1;
  for (let i = 0; i < n; i++) { const q = (i + 0.5) / n - 0.5, s = spikes[(i * 3 + c.id) % 5], z = (34 + ((i * 29 + c.id * 7) % 17)) * up * (0.75 + 0.25 * c.life / 9); x.drawImage(s, c.x + q * c.w - z * 0.36 + j, Y - z + 5, z * 0.72, z * 1.1); }
  x.globalAlpha = 1;
}
function ell(X, Y, r, w, col, a) { x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.ellipse(X, Y, r, r * ky, 0, 0, TAU); x.stroke(); x.globalAlpha = 1; }
function lineTo(x0, y0, x1, y1, w, t) { for (const [k, a, c] of [[3.2, 0.25, ICE], [1.4, 0.6, ICE], [0.5, 1, '235,252,255']]) { x.strokeStyle = `rgba(${c},${a})`; x.lineWidth = w * k * (1 + 0.15 * Math.sin(t * 40)); x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); } }
function module(m, i, t) {
  const X = TOWER[i], Y = wallY + 44, Z = 78, at = modAt[i];
  x.fillStyle = 'rgba(40,20,5,.35)'; x.beginPath(); x.ellipse(X, Y, 27, 8, 0, 0, TAU); x.fill();
  if (m === 'cannon' || m === 'ballista') { const f = m === 'cannon' ? (at < 0.16 ? 2 : at < 0.5 ? 3 : 0) : at < 0.12 ? 2 : at < 1.2 ? 3 : 1, o = m === 'cannon' ? 0 : 512; x.drawImage(I.m, o + (f & 1) * 256, (f >> 1) * 256, 256, 256, X - Z * 0.62, Y - Z * 1.02 + (at < 0.15 ? 6 : 0), Z * 1.24, Z * 1.24); return; }
  if (m === 'bell') { icon(x, ['relics', 8], X - 33, Y - 62 + Math.abs(Math.sin(t * 2)) * 2, 66); return; }
  if (m === 'beam') { for (const [k, dx, z] of [[1, -13, 46], [3, 13, 50], [0, 0, 72]]) x.drawImage(spikes[k], X + dx - z * 0.36, Y - z + 4, z * 0.72, z * 1.1); return; }
  const glass = x.createLinearGradient(X - 20, Y - 70, X + 20, Y); glass.addColorStop(0, '#f0fcff'); glass.addColorStop(0.5, '#6fcaf7'); glass.addColorStop(1, '#2f7fd0');
  x.lineWidth = 6; x.strokeStyle = '#8a5a1c'; x.fillStyle = glass; x.beginPath(); if (m === 'mirror') x.ellipse(X, Y - 36, 21, 31, 0, 0, TAU); else x.arc(X, Y - 36, 22, 0, TAU); x.fill(); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#ffd877'; x.stroke();
  if (m === 'shield') { x.fillStyle = '#fff'; x.globalAlpha = 0.8; x.beginPath(); x.moveTo(X, Y - 22); x.lineTo(X - 10, Y - 34); x.lineTo(X - 10, Y - 47); x.lineTo(X + 10, Y - 47); x.lineTo(X + 10, Y - 34); x.fill(); x.globalAlpha = 1; }
}
function icon(g, ico, X, Y, z) {
  const [s, n] = ico; if (s === 'wolf') { g.drawImage(blue.wolf[3], X, Y, z, z); return; }
  if (s === 'm') g.drawImage(I.m, n * 512, 0, 256, 256, X, Y, z, z); else if (s === 'x') { if (n === 'beam') { for (const [k, dx, h] of [[1, 0.24, 0.6], [3, 0.72, 0.62], [0, 0.48, 0.95]]) g.drawImage(spikes[k], X + z * (dx - h * 0.33), Y + z * (0.98 - h), z * h * 0.66, z * h); } else { g.lineWidth = z * 0.08; g.strokeStyle = '#ffd877'; g.fillStyle = '#7fd2f8'; g.beginPath(); if (n === 'mirror') g.ellipse(X + z / 2, Y + z / 2, z * 0.27, z * 0.4, 0, 0, TAU); else { g.moveTo(X + z / 2, Y + z * 0.9); g.lineTo(X + z * 0.17, Y + z * 0.55); g.lineTo(X + z * 0.17, Y + z * 0.15); g.lineTo(X + z * 0.83, Y + z * 0.15); g.lineTo(X + z * 0.83, Y + z * 0.55); g.closePath(); } g.fill(); g.stroke(); } } else { const c = s === 'tricks' ? 6 : 4; g.drawImage(I[s], (n % c) * 192, Math.floor(n / c) * 192, 192, 192, X, Y, z, z); }
}
const rage = () => (S.pack && S.pack.at !== 'home' ? Math.min(1, S.pack.hunt / 3.2) : 0);
function duelGround(t) {
  if (S.duel === 'chain') { // the cracks between neighbours show how far the break will run
    const st = S.e.filter((e) => !e.dead && e.stun > 0 && !e.taken);
    for (const [w, c] of [[9, 'rgba(80,180,255,.35)'], [3, 'rgba(235,250,255,.9)']]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); for (let i = 0; i < st.length; i++) for (let j = i + 1; j < st.length; j++) { const p = st[i], q = st[j]; if (Math.hypot(p.x - q.x, p.y - q.y) < LINK + (p.r + q.r) * 0.3 && !(p.ward && q.ward)) { x.moveTo(p.x, sy(p.y)); x.lineTo((p.x + q.x) / 2 + 4, (sy(p.y) + sy(q.y)) / 2 - 4); x.lineTo(q.x, sy(q.y)); } } x.stroke(); }
    for (const e of st) { const n = S.links(e).size; if (n > 2) { const z = n > 5 ? 84 : 60; x.globalAlpha = n > 5 ? 0.95 : 0.7; x.drawImage(glowOf(n > 5 ? GOLD : PALE), e.x - z / 2, sy(e.y) - z * 0.3, z, z * 0.6); x.globalAlpha = 1; } }
    if (S.order) ell(S.order.e.x, sy(S.order.e.y), 24, 3, '#e8faff', 0.6 + 0.4 * Math.sin(t * 20));
    return;
  }
  const P = S.pack;
  if (P.at === 'home') { const b = S.prey(); if (b) { x.setLineDash([7, 6]); x.lineDashOffset = -t * 18; ell(b.x, sy(b.y), 44, 2.5, '#bfeaff', 0.7); x.setLineDash([]); } return; }
  const q = rage(); // the four ways home
  x.lineCap = 'round'; S.beasts.forEach((w, i) => { const g = x.createLinearGradient(0, sy(P.y), 0, sy(16)); g.addColorStop(0, `rgba(150,220,255,${0.12 + q * 0.4})`); g.addColorStop(1, `rgba(150,220,255,${0.04 + q * 0.16})`); x.strokeStyle = g; x.lineWidth = 16 + q * 44; x.beginPath(); x.moveTo(P.at === 'fly' ? P.x : w.x, sy(P.at === 'back' ? w.y : P.y)); x.lineTo(HOMES[i], sy(16)); x.stroke(); });
  if (P.at === 'out') ell(P.x, sy(P.y), 105, 2, '#bfeaff', 0.35);
}
const rank = () => { const n = run.cards.length, w = run.style === 'pylon' ? 'b' : 'a'; return n < 2 ? '1' : n < 5 ? '2' : n < 8 ? w + '3' : w + '4'; };
function draw(a, t, dt) {
  if (!S) { x.setTransform(K, 0, 0, K, 0, 0); ground(0); x.drawImage(bg, 0, 0, W, H); return; }
  ground(S.stage); shake *= Math.exp(-9 * dt);
  x.setTransform(K, 0, 0, K, Math.sin(t * 83) * shake * K * 0.5, Math.cos(t * 71) * shake * K * 0.5);
  x.drawImage(bg, 0, 0, W, H);
  for (const z of S.zones) { x.fillStyle = `rgba(150,215,255,${0.2 * Math.min(1, z.t)})`; x.beginPath(); x.ellipse(z.x, sy(z.y), z.r, z.r * ky, 0, 0, TAU); x.fill(); ell(z.x, sy(z.y), z.r, 2, '#d8f4ff', 0.6 * Math.min(1, z.t)); for (let i = 0; i < 3; i++) if (Math.random() < 0.5) { const q = rnd(0, TAU), d = Math.sqrt(Math.random()) * z.r; puff(z.x + Math.cos(q) * d, z.y + Math.sin(q) * d, PALE, { vx: 120, vy: -40, r: 6, life: 0.4 }); } }
  for (const q of S.traps) { ell(q.x, sy(q.y), 26, 3, '#bfefff', 0.5 + 0.3 * Math.sin(t * 6)); x.drawImage(spikes[2], q.x - 9, sy(q.y) - 16, 18, 26); }
  for (const c of S.ices) { // what the blow will reach
    const r = radiusOf(S, c), n = c.n, Y = sy(c.y + Math.min(40, n * 2.5)); x.fillStyle = 'rgba(140,215,255,.1)'; x.beginPath(); x.ellipse(c.x, Y, r, r * ky, 0, 0, TAU); x.fill(); x.setLineDash([7, 6]); x.lineDashOffset = -t * 18; ell(c.x, Y, r, 2.5, c.load > c.cap * 0.75 ? '#ffc15e' : '#e4f8ff', 0.85);
    if (S.style === 'bow') { const an = Math.atan2(c.y + 20, c.x - HERO); x.globalAlpha = 0.4; x.strokeStyle = '#bdeeff'; x.lineWidth = 2; x.beginPath(); x.moveTo(HERO, sy(-20)); x.lineTo(HERO + Math.cos(an) * 800, sy(-20 + Math.sin(an) * 800)); x.stroke(); x.globalAlpha = 1; }
    x.setLineDash([]);
    if (S.mods.includes('mirror')) ell(W - c.x, Y, r, 2, '#a8c8ff', 0.4);
  }
  for (const s of S.e) if (s.k === 'shaman' && !s.held && !s.dead) ell(s.x, sy(s.y), 95, 3, '#7dff6a', 0.35);
  if (S.duel) duelGround(t);
  // everyone who stands, from the far to the near
  const L = []; for (const e of S.e) L.push([lerp(e.ly ?? e.y, e.y, a) - (e.dead ? 5 : 0), 0, e]); for (const c of S.ices) L.push([c.y - 6, 1, c]); for (const p of S.pylons) L.push([p.y, 2, p]); for (const b of S.beasts) L.push([b.y, 3, b]); for (const b of S.balls) L.push([b.y, 4, b]); for (const g of S.guards) L.push([4, 5, g]);
  L.sort((p, q) => q[0] - p[0]);
  x.fillStyle = 'rgba(15,20,30,.26)'; x.beginPath(); for (const [y, k, o] of L) if (k === 0 && !o.dead) { const X = lerp(o.lx ?? o.x, o.x, a); x.moveTo(X + o.r * 1.1, sy(y)); x.ellipse(X, sy(y), o.r * 1.1, o.r * 0.42, 0, 0, TAU); } x.fill();
  for (const [, k, o] of L) {
    if (k === 0) foe(o, a, t); else if (k === 1) drawIce(o, t);
    else if (k === 2) { const z = 60, q = Math.min(1, o.t); x.globalAlpha = q; x.drawImage(spikes[1], o.x - 26, sy(o.y) - 34, 24, 38); x.drawImage(spikes[4], o.x + 4, sy(o.y) - 36, 24, 40); x.drawImage(spikes[0], o.x - z * 0.36, sy(o.y) - z + 4, z * 0.72, z * 1.1); x.globalAlpha = 1; }
    else if (k === 3) { const big = o.k === 'giant', s = big ? blue.bear : blue.wolf, Z = big ? 150 : S.duel ? 64 + rage() * 16 : 56, X = lerp(o.lx ?? o.x, o.x, a), Y = sy(lerp(o.ly ?? o.y, o.y, a)); x.globalAlpha = Math.min(1, o.t); if (S.duel) { const z = Z * (1 + rage()); x.drawImage(glowOf(ICE), X - z / 2, Y - Z * 0.4 - z / 2, z, z); } x.drawImage(s[2 + Math.floor(o.ph * (big ? 0.5 : 1)) % 8], X - Z / 2, Y - Z * 0.92, Z, Z); x.globalAlpha = 1; }
    else if (k === 4) { const g = x.createRadialGradient(o.x - 5, sy(o.y) - o.r - 6, 2, o.x, sy(o.y) - o.r, o.r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#8cc8ee'); x.fillStyle = g; x.strokeStyle = '#2c5a86'; x.lineWidth = 2; x.beginPath(); x.arc(o.x, sy(o.y) - o.r, o.r, 0, TAU); x.fill(); x.stroke(); }
    else { const Y = sy(2); x.strokeStyle = '#2c5a86'; x.lineWidth = 2; for (const [dy, r] of [[8, 13], [26, 9]]) { x.fillStyle = '#f2fbff'; x.beginPath(); x.arc(o.x, Y - dy, r, 0, TAU); x.fill(); x.stroke(); } x.fillStyle = '#f08a2c'; x.fillRect(o.x - 2, Y - 28, 5, 3); }
  }
  // the shots and the light
  for (const r of R) if (r.shell) { const q = r.t / r.life, X = lerp(r.x0, r.x, q), Y = lerp(wallY - 10, sy(r.y), q) - Math.sin(q * Math.PI) * 70; x.fillStyle = '#23242c'; x.beginPath(); x.arc(X, Y, 8, 0, TAU); x.fill(); } else if (r.rock) { const q = r.t / r.life; ell(r.x, sy(r.y), 48, 3, '#d8f4ff', 0.6); x.drawImage(spikes[0], r.x - 30, sy(r.y) - 84 - (1 - q * q) * 420, 60, 92); }
  for (const p of P) if (p.chip !== undefined) { x.save(); x.globalAlpha = Math.min(1, (1 - p.t / p.life) * 2); x.translate(p.x, sy(p.y)); x.rotate(p.a); x.drawImage(spikes[p.chip], -p.r * 0.36, -p.r / 2, p.r * 0.72, p.r * 1.1); x.restore(); }
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'lighter';
  S.mods.forEach((m, i) => { if (m === 'beam') for (const c of S.ices) lineTo(TOWER[i], wallY - 22, c.x, sy(c.y) - 14, 4.5, t + i); });
  if (S.has('arc')) { const N2 = [...S.pylons, ...S.ices]; for (let i = 0; i + 1 < N2.length; i++) lineTo(N2[i].x, sy(N2[i].y) - 26, N2[i + 1].x, sy(N2[i + 1].y) - 20, 4, t + i * 2); }
  for (const s of S.shots) { const X = s.x - s.vx * DT * (1 - a), Y = sy(s.y - s.vy * DT * (1 - a)) - 14, l = s.k === 'bolt' ? 34 : s.k === 'arrow' ? 28 : 17, ux = Math.cos(s.a), uy = -Math.sin(s.a); x.strokeStyle = s.k === 'bolt' ? 'rgba(255,220,150,.95)' : 'rgba(215,245,255,.95)'; x.lineWidth = s.k === 'shard' ? 4.5 : 3.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - ux * l, Y - uy * l); x.lineTo(X, Y); x.stroke(); const z = s.k === 'shard' ? 30 : 36; x.drawImage(glowOf(s.k === 'bolt' ? GOLD : ICE), X - z / 2, Y - z / 2, z, z); }
  for (const p of P) if (p.chip === undefined) { const q = p.t / p.life, r = p.r * (0.6 + 0.5 * q); x.globalAlpha = (1 - q) * 0.9; x.drawImage(glowOf(p.col), p.x - r, sy(p.y) - r, r * 2, r * 2); }
  for (const r of R) { if (r.t < 0 || r.shell || r.rock) continue; const q = r.t / r.life, o = 1 - q; if (r.wave) { x.strokeStyle = `rgba(${r.col},${o * 0.8})`; x.lineWidth = 12 * o; const Y = sy(r.y + q * 210); x.beginPath(); x.moveTo(r.x - r.w / 2, Y + 14); x.quadraticCurveTo(r.x, Y - 24, r.x + r.w / 2, Y + 14); x.stroke(); } else if (r.ray) lineTo(r.x0, sy(r.y0), r.x1, sy(r.y1), r.rw * o * 1.5, t); else { const k = 1 - (1 - q) ** 3; x.globalAlpha = o; x.strokeStyle = `rgb(${r.col})`; x.lineWidth = r.w * o + 1; x.beginPath(); x.ellipse(r.x, sy(r.y), r.r * k, r.r * k * ky, 0, 0, TAU); x.stroke(); } }
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  // the wall's own
  if (S.shield > 0) { const q = S.shield / S.shieldMax; x.strokeStyle = `rgba(120,215,255,${0.3 + 0.5 * q})`; x.lineWidth = 3 + 4 * q; x.beginPath(); x.moveTo(-10, wallY + 24); x.quadraticCurveTo(W / 2, wallY - 44, W + 10, wallY + 24); x.stroke(); }
  S.mods.forEach((m, i) => m && module(m, i, t));
  const look = I['h' + rank()], f = S.heroAtk > 0.45 ? 1 : 0, Z = [112, 122, 134, 146][Math.min(3, Math.floor(S.cards.length / 2.7))]; x.drawImage(glowOf(ICE), HERO - 60, wallY - 56, 120, 120);
  x.drawImage(look, f * 384, 0, 384, 384, HERO - Z / 2, wallY + 48 - Z * 0.93 + (f ? 3 : 0), Z, Z);
  for (const n of N) { const q = n.t / 0.75; x.globalAlpha = Math.min(1, (1 - q) * 2.2); x.font = `900 ${n.big ? 21 : 14}px system-ui`; x.textAlign = 'center'; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = '#152238'; const Y = sy(n.y) - 40 - q * 26; x.strokeText(n.n, n.x + n.dx, Y); x.fillStyle = n.src === 'cannon' || n.src === 'bomb' ? '#ffc46b' : n.big ? '#ffffff' : '#bfefff'; x.fillText(n.n, n.x + n.dx, Y); } x.globalAlpha = 1;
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

// ---- the run and the screens
let S = null, run = { style: 'frost', cards: [], stage: 0, mods: [null, null], seed: 1 }, paused = false, bot = Q.get('mode') ? PLAYERS[Q.get('mode')]?.[Q.get('bot')] : BOTS[Q.get('bot')] || null;
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
function pick(ico, name, text, label, cls) { const b = el('button', 'card ' + (cls || '')), i = el('div', 'ico'), [c, g] = cnv(108); icon(g, ico, 6, 6, 96); i.append(c); const d = el('div'); if (label) d.append(el('em', '', label)); d.append(el('b', '', name), el('small', '', text)); b.append(i, d); return b; }
function screen(title, text) { const s = $('scr'); s.replaceChildren(); s.hidden = false; s.scrollTop = 0; s.append(el('div', 'fill'), el('h1', '', title)); if (text) s.append(el('p', '', text)); return s; }
const big = (t, f, cls) => { const b = el('button', 'big ' + (cls || ''), t); b.onclick = f; return b; };
const hide = () => { $('scr').hidden = true; };
const have = () => { const h = el('div', 'have'); h.append(el('span', '', STYLE[run.style][0])); for (const c of run.cards) h.append(el('span', '', CARD[c][0])); return h; };
const played = new Set();
function homeScreen() {
  S = null; hud(false); const s = screen(DUEL.title, DUEL.about), ico = { chain: STYLE.frost[2], pack: ['wolf'] };
  for (const m of MODES) { const b = pick(ico[m], DUEL[m].name, DUEL[m].text); b.onclick = () => duel(m); s.append(b); }
  s.append(big(DUEL.old, styleScreen, 'alt'), el('div', 'fill'));
}
function duel(mode) { run = { style: 'frost', cards: [], stage: 0, mods: [], seed: 1, at: [] }; S = makeDuel({ mode, seed: +Q.get('seed') || Math.floor(Math.random() * 1e6) }); begin(); tip(DUEL[mode].hint, 6.5); more = DUEL[mode].more; }
let more = '';
function duelEnd(won) {
  const m = S.duel, o = MODES.find((k) => k !== m), top = Object.entries(S.stat.lost).sort((a, b) => b[1] - a[1])[0]; played.add(m); hud(false);
  const s = screen(won ? DUEL.won : DUEL.lost, DUEL.sum[m](S.stat) + (top ? ' ' + DUEL.hurt(T.who[top[0]]) : ''));
  if (played.size > 1) s.append(el('p', 'ask', DUEL.ask));
  s.append(big(DUEL.again, () => duel(m)), big(DUEL.other(DUEL[o].name), () => duel(o), played.has(o) ? 'alt' : ''), big(DUEL.menu, homeScreen, 'alt'), el('div', 'fill'));
}
function styleScreen() { S = null; hud(false); const s = screen(T.title, T.about); for (const k of STYLES) { const [n, t, i] = STYLE[k], b = pick(i, n, t); b.onclick = () => { run = { style: k, cards: [], stage: 0, mods: [null, null], seed: Math.floor(Math.random() * 1e6) }; wallScreen(); }; s.append(b); } s.append(el('div', 'fill')); }
function wallScreen() {
  S = null; hud(false); const s = screen(T.wallOf(run.stage), T.towers); let sel = [];
  const go = big(T.fight, () => { run.mods = sel.slice(); run.at = run.cards.slice(); fight(); }); go.disabled = true;
  const B = ARSENAL[run.stage].map((m) => { const [n, t, i] = MOD[m], b = pick(i, n, t, ' '); b.onclick = () => { sel = sel.includes(m) ? sel.filter((q) => q !== m) : [...sel.slice(-1), m]; B.forEach(([q, c]) => { c.classList.toggle('sel', sel.includes(q)); c.querySelector('em').textContent = sel.indexOf(q) < 0 ? ' ' : sel.indexOf(q) ? T.right : T.left; }); go.disabled = sel.length < 2; }; return [m, b]; });
  s.append(...B.map((b) => b[1]), go); if (run.cards.length) s.append(have()); s.append(el('div', 'fill'));
}
function cardScreen(after) {
  const leg = after && run.stage === 1, s = screen(leg ? T.legend : after ? T.stood : T.power, after ? T.stays : ''), list = offer(run.cards, run.style, Math.random, leg);
  for (const c of list) { const [n, t, i] = CARD[c], b = pick(i, n, t, leg ? T.legTag : CARDS[c] ? STYLE[run.style][0] : '', leg ? 'leg' : ''); b.onclick = () => { if (b.done) return; b.done = 1; sound('star', 0.5, 1.2); run.cards.push(c); if (after) { run.stage++; wallScreen(); } else { hide(); S.resume(); last = performance.now(); acc = 0; } }; s.append(b); }
  s.append(have(), el('div', 'fill'));
}
function fight() { hide(); S = makeBattle({ stage: run.stage, style: run.style, cards: run.cards, mods: run.mods, seed: run.seed }); begin(); if (!learned) tip(T.touch, 99); else tip('', 0); }
function begin() { hide(); P = []; N = []; R = []; red = 0; shake = 0; modAt = [9, 9]; ended = 0; paused = false; acc = 0; last = performance.now(); hud(true); fit(); window.S = S; }
function hud(on) { $('hud').hidden = $('go').hidden = !on; $('go').style.visibility = S?.duel === 'chain' ? 'hidden' : ''; if (!on) { $('hint').textContent = ''; $('boss').hidden = true; $('hurt').style.opacity = 0; } }
function endScreen(won) {
  hud(false); const st = S.stat, what = T.who, top = Object.entries(st.lost).sort((a, b) => b[1] - a[1])[0];
  const by = T.by, sum = Object.values(st.by).reduce((a, b) => a + b, 0) || 1;
  const s = screen(won ? T.won : T.fell(run.stage), T.sum(st, top && what[top[0]]));
  s.append(el('p', '', T.damage + Object.entries(st.by).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${by[k] || k} ${Math.round(v / sum * 100)} %`).join(', ')), have());
  if (!won) s.append(big(T.again, () => { run.cards = run.at.slice(); run.seed++; wallScreen(); })); s.append(big(won ? T.other : T.fresh, styleScreen, won ? '' : 'alt'), el('div', 'fill'));
}
$('stop').onclick = () => { if (!S || S.over || S.pause) return; paused = true; const s = screen(T.pause); if (!S.duel) s.append(have()); s.append(big(T.on, () => { hide(); paused = false; last = performance.now(); }), big(mute ? T.soundOn : T.soundOff, (e) => { mute = !mute; try { localStorage.setItem('proto.mute', mute ? '1' : '0'); } catch { /* */ } e.target.textContent = mute ? T.soundOn : T.soundOff; }, 'alt'), big(DUEL.menu, homeScreen, 'alt'), el('div', 'fill')); };

// ---- fingers
let learned = false; try { learned = localStorage.getItem('proto.learned') === '1'; } catch { /* */ }
let step2 = false;
cv.addEventListener('pointerdown', (e) => {
  if (!S || S.over || S.pause || paused) return; const r = cv.getBoundingClientRect(), X = (e.clientX - r.left) / r.width * W, Y = (wallY - (e.clientY - r.top) / r.height * H) / ky; if (Y < -14) { if (S.pack) S.home(); return; }
  if (S.duel) { const did = S.tap(X, Y); if (!did) puff(X, Y, ICE, { r: 18, life: 0.2 }); else if (more && did !== 'order') { tip(more, 4.5); more = ''; } return; }
  const on = S.ices.find((c) => Math.abs(X - c.x) < c.w / 2 + 4 && Y > c.y - 20 && Y < c.y + 34);
  if (on) { if (on.age > 0.3) blow(on); return; }
  if (S.place(X, Y)) { if (!learned && !step2) { step2 = true; tip(T.gather, 99); } } else puff(X, Y, ICE, { r: 18, life: 0.2 });
});
function blow(c) { if (S.shatter(c) && !learned && S.stat.best >= 1) { learned = true; try { localStorage.setItem('proto.learned', '1'); } catch { /* */ } tip(T.more, 5); } }
$('go').addEventListener('pointerdown', (e) => { e.preventDefault(); if (!S || S.over || S.pause || paused) return; if (S.pack) { if (S.pack.at === 'home') S.send(); else if (S.home() && more) { tip(more, 4.5); more = ''; } } else if (!S.duel) blow(null); });

// ---- the loop
let last = 0, acc = 0, clock = 0, ended = 0, bt = 0;
const set = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; if (k === 'text') e.textContent = v; else if (k === 'cls') e.className = v; else e.style.transform = v; } };
const wi = $('wall').children, ti = $('time').children[0], bi = $('boss').children[0], go = $('go'), gi = go.children[0], gs = go.children[1];
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; clock += dt;
  const speed = +Q.get('speed') || 1; let a = 1;
  if (S && !paused) {
    if (stop > 0) stop -= dt; else if (!S.over && !S.pause) { acc += dt * speed; while (acc >= DT) { acc -= DT; for (const e of S.e) { e.lx = e.x; e.ly = e.y; } for (const b of S.beasts) { b.lx = b.x; b.ly = b.y; } if (bot && ++bt % 8 === 0) bot(S); S.step(); if (S.over || S.pause) { acc = 0; break; } } } a = S.over || S.pause ? 1 : acc / DT;
    for (const e of S.ev) EV[e.type]?.(e); S.ev.length = 0; tickFx(dt);
    if (tipT > 0 && (tipT -= dt) <= 0) $('hint').textContent = '';
    set(wi[0], 'tr', `scaleX(${(S.wall / 100).toFixed(3)})`); set(wi[1], 'tr', `scaleX(${S.shieldMax ? (S.shield / S.shieldMax).toFixed(3) : 0})`); set(wi[2], 'text', T.wall(Math.ceil(S.wall))); set(ti, 'tr', `scaleX(${S.progress().toFixed(3)})`);
    $('boss').hidden = !S.boss; if (S.boss) set(bi, 'tr', `scaleX(${Math.max(0, S.boss.hp / S.boss.max).toFixed(3)})`);
    if (S.pack) { const q = S.pack.at, f = rage(); set(go, 'cls', q === 'home' ? 'on' : q === 'out' ? `on${f > 0.95 ? ' hot over' : ''}` : ''); set(gi, 'tr', `scaleX(${q === 'home' ? 1 : f.toFixed(3)})`); set(gs, 'text', q === 'home' ? DUEL.go : q === 'out' ? DUEL.home : DUEL.way); }
    else if (!S.duel) { const c = S.ices.slice().sort((p, q) => q.load / q.cap - p.load / p.cap)[0], f = c ? Math.min(1, c.load / c.cap) : 0; set(go, 'cls', c ? `on${f > 0.75 ? ' hot over' : c.life < 2.2 && f ? ' over' : ''}` : ''); set(gi, 'tr', `scaleX(${c ? f.toFixed(3) : clamp(1 - S.cold / 2, 0, 1).toFixed(3) * 0})`); set(gs, 'text', c ? (c.load ? T.goN(S.ices.reduce((q, i) => q + i.n, 0)) : T.go) : S.cold > 0 ? T.cold(Math.ceil(S.cold)) : T.put); }
    $('hurt').style.opacity = red.toFixed(2);
    if (S.over) { ended += dt; if (ended > 1.5) { const w = S.over === 'won'; ended = -1e9; if (S.duel) duelEnd(w); else if (w && run.stage < 2) { hud(false); cardScreen(true); } else endScreen(w); } }
  }
  draw(a, clock, dt);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && S && !S.over && !S.pause && !paused) $('stop').click(); });
document.title = T.page; $('boss').querySelector('b').textContent = T.chief; $('hint').textContent = T.load;
pictures().then(() => { prepare(); fit(); $('hint').textContent = ''; if (MODES.includes(Q.get('mode'))) duel(Q.get('mode')); else if (Q.get('style')) { run = { style: Q.get('style'), cards: (Q.get('cards') || '').split(',').filter(Boolean), stage: +Q.get('stage') || 0, mods: (Q.get('mods') || 'cannon,beam').split(','), seed: +Q.get('seed') || 1, at: [] }; fight(); } else homeScreen(); window.ready = 1; requestAnimationFrame(frame); }).catch((e) => { $('hint').textContent = T.fail + e.message; });
