// The picture of the battle. It only reads the rules (battle.js) and hears what happened (tell); nothing here changes them.
import { W, LEN, KIND, RIVER, MID, DOME, TUNE } from './battle.js';
import { E, B, P, N, flat, line, ink, wob, star, turn, mk, lerp, sin, cos, min, max, abs, PI, TAU, floor, random, hypot } from './pen.js';
const { atan2 } = Math;
import { K, R, O, Y1, G, C, GR, FOE, TALL, HUE, carrier, disc } from './foes.js';
import { MEN, ICON, TINT, gat, rivet, scatter, post, art, fire, hole, keg, mine, flake } from './men.js';
import { CARDS } from './cards.js';
import { place, hull } from './place.js';
import { MOD, HABIT, KINDART, beacon, nut, skull, planet } from './signs.js';
export const V0 = { k: 1, dpr: 1, q: 1, stop: 0, calm: 0 };
const F = 0.8; let cv, x, S = null, WY = 700, BY = 700, DX = 0, TOP = LEN, TY = 132, HZ = 0, VH = 844, bg = null, fg = null, bank = new Map(), held = 0, frames = 0, fx = [], marks = [], shake = 0, now = 0, ripe = { t: 0, k: '' };
export const sc = (y) => 1 / (1 + max(DX ? -160 : -40, y) / LEN * (1 / F - 1)), sy = (y) => HZ + (WY - HZ) * sc(y), px = (X, y) => W / 2 + (X - W / 2) * lerp(1, sc(y), 0.8);
export const field = (cx, cy) => { const Y = cy / V0.k, s = max(0.05, (Y - HZ) / (WY - HZ)), y = (1 / s - 1) * LEN / (1 / F - 1); return { x: W / 2 + (cx / V0.k - DX - W / 2) / lerp(1, sc(y), 0.8), y }; };
export const screenAt = (X, y) => ({ x: (px(X, y) + DX) * V0.k, y: sy(y) * V0.k });
// foot: what the ship takes at the bottom, head: where the panel at the top ends, in the pixels of the page
// how much of the place is seen. Round the beacon one looks from higher up: the field is wider than the ship's and goes on below it
let size = null;
function lens(b, far) {
  const [w, h, foot, head] = size; DX = far ? -b.l : 0; TOP = b ? b.t : LEN; V0.k = w / (W + 2 * DX); VH = h / V0.k; TY = head / V0.k + 46;
  if (far) { const a = sc(TOP), z = sc(b.b - 20), D = (VH - TY) / (z - a); HZ = TY - D * a; WY = HZ + D; } else { WY = VH - foot / V0.k; HZ = (TY - F * WY) / (1 - F); }
}
function frame() {
  lens(S?.box, S?.kind === 'ring');
  for (const s of bank.values()) s.c.width = 0; bank.clear(); held = 0;
}
export function fit(canvas, w, h, foot, head) {
  cv = canvas; x = cv.getContext('2d'); size = [w, h, foot, head]; V0.dpr = min(2.5, max(1.5, window.devicePixelRatio || 1)) * V0.q;
  cv.width = Math.round(w * V0.dpr); cv.height = Math.round(h * V0.dpr); frame(); paint();
}
const U = () => V0.k * V0.dpr, layer = (f) => { const [c, g] = mk(cv.width, cv.height); g.scale(U(), U()); g.translate(DX, 0); g.lineJoin = 'round'; f(g); return c; }, paint = () => { BY = S?.kind === 'ring' ? sy(S.oy) : WY; if (bg) bg.width = 0; bg = layer((g) => place(g, S, sy, px, sc, VH, DX)); if (fg) fg.width = 0; fg = layer((g) => hull(g, WY, VH, S)); };
// a drawing kept as a sprite: feet at (0, 0), 24 units above the lower edge. tint: laid over it; [colour, 1] — nothing but the outline of that colour
function spr(key, draw, box = 170, tint = '') {
  const k = key + tint, b = bank.get(k); if (b) { b.at = frames; return b; } if (held > HOLD) sweep(); const q = U() * 1.12, [c, g] = mk(box * q, box * q); g.scale(q, q); g.translate(box / 2, box - 24); g.lineJoin = 'round'; draw(g);
  if (tint) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); } const n = { c, box, at: frames }; bank.set(k, n); held += c.width * c.height; return n;
}
// a phone gives a page little memory for canvases (an old iPhone some 256 MB): past 24 million pixels (96 MB) the sprites unseen the longest go
const HOLD = 24e6;
function sweep() { for (const [k, b] of [...bank].sort((p, q) => p[1].at - q[1].at)) { if (held < HOLD * 0.7 || b.at >= frames - 1) break; held -= b.c.width * b.c.height; b.c.width = 0; bank.delete(k); } }
const lay = (s, X, Y, k = 1, ky = 1, rot = 0, up = 0) => { x.save(); x.translate(X, Y - up); if (rot) x.rotate(rot); x.scale(k, k * ky); x.drawImage(s.c, -s.box / 2, -s.box + 24 + up / k, s.box, s.box); x.restore(); };
const flameAt = (X, Y, w, h, ph) => { const f = ((floor(ph * 1.6) % 6) + 6) % 6; lay(spr('fl' + f, (g) => fire(g, 26, 46, f / 6 * TAU), 96), X, Y, w / 26, h / 46 * 26 / w); };
// pictures for the screens
const shot2 = (w, h, f) => { const d = min(3, window.devicePixelRatio || 1), [c, g] = mk(w * d, h * d); c.style.width = `${w}px`; c.style.height = `${h}px`; g.scale(d, d); g.lineJoin = 'round'; f(g); return c; };
export const cardArt = (id, w, h, n = 1) => shot2(w, h, (g) => { const k = min(w / 104, h / 94); g.translate(w / 2, h / 2); g.scale(k, k); art(g, id, n); });
// a small sign of one of ours: for the pairs on a card and the rows at the end
export const mini = (k, s) => shot2(s, s, (g) => { g.scale(s / 50, s / 50); g.translate(25, 25); ICON[k](g); });
// the signs of the flight: a module, the king's habit, scrap, danger, a planet
const sign = (f) => (s, k) => shot2(s, s, (g) => { g.scale(s / 50, s / 50); g.translate(25, 25); f(g, k); });
export const modArt = (id, s) => sign(MOD[id])(s), kingArt = (k, s) => sign(HABIT[k])(s), nutArt = sign(nut), skullArt = sign(skull), kindArt = (k, s) => sign(KINDART[k])(s), planetArt = sign(planet);
// a view of an arena for the fork: the river and a bridge, drawn once in every size
const views = new Map();
export function arenaArt(k, w, h) {
  if (DX) { lens(); const c = arenaArt(k, w, h); lens(S.box, true); return c; }   // the picture is of the ordinary view, wherever one comes from
  const key = `${k}${w}x${h}`; if (k === 'space' && !views.has(key)) views.set(key, shot2(w, h, (g) => { place(g, { arena: k }, sy, px, sc, h); for (const [X, y, q, n] of [[0.2, 0.2, 0.5, 'boulder'], [0.84, 0.13, 0.62, 'rock'], [0.88, 0.6, 0.42, 'boulder'], [0.1, 0.72, 0.6, 'rock']]) turn(g, w * X, h * y, 0, () => FOE[n](g, X * 9), q); }));
  if (!views.has(key)) views.set(key, shot2(w, h, (g) => { const q = w / W * 1.12, my = sy(RIVER.y); g.translate(w / 2, h * 0.56); g.scale(q, q); g.translate(-W / 2, -my); place(g, { arena: k, bridges: [{ x: 128 }], w: 34 }, sy, px, sc, VH); const X = px(128, RIVER.y), a = sy(RIVER.y + RIVER.h) - 12, b = sy(RIVER.y - RIVER.h) + 12; ink(g, B(X - 28, a, 56, b - a, 3), '#a9b6dc', K, 3); for (const x of [-28, 28]) line(g, `M${X + x} ${a - 6} V${b + 3}`, Y1, 6); }));
  const s = views.get(key); return shot2(w, h, (g) => g.drawImage(s, 0, 0, w, h));
}
const HERO = { gun: gat, tech: rivet, leap: scatter };   // whose hands hold what
const WIDE = { runner: 86, shield: 84, banner: 90, hive: 142, troll: 128, nest: 112, boulder: 84, boss: 148 };
export const face = (k, w, h, o) => shot2(w, h, (g) => { const m = MEN[k], q = HERO[k] ? h / 128 : m ? h / (k[0] === 'd' ? 50 : 118) : min(h / (TALL[k] + 18), w / (WIDE[k] || 60)); g.translate(w / 2, h - (m ? 6 : 10) * q); g.scale(q, q); if (HERO[k]) { m(g, o || {}); turn(g, 22, -31, 0.2, () => HERO[k](g, o || {}), 1.12); } else if (m) m(g, o, 0.35); else FOE[k](g, 0.6, 0); });

// ---- effects: each lives for a while and is drawn among the figures or over them
const add = (k, life, o = {}) => { if (fx.length < 220) fx.push({ r0: random() * 6, ...o, k, life, t: 0 }); }, quake = (n) => { if (!V0.calm) shake = max(shake, n); }, stop = (n) => { V0.stop = max(V0.stop, n); }, many = (k) => { let n = 0; for (const f of fx) n += f.k === k; return n; };
const mark = (X, y, r, k) => { if (S.kind === 'rush' || S.river && abs(y - RIVER.y) < RIVER.h + 6 || y < -10) return; marks.push({ x: X, y, r, k, t: 0, s: floor(random() * 3) }); if (marks.length > 34) marks.shift(); };
const ring = (e, r, c, life = 0.45) => add('ring', life, { ...e, r, c }), puff = (e, r, c, life = 0.3) => add('puff', life, { ...e, r, c });
const EV = {
  dead(e) { const big = KIND[e.k].big; add('dead', big ? 1.25 : { boom: 0.95, shot: 0.8, fire: 0.75, ice: 0.6, zap: 0.6, void: 0.4 }[e.how] || 0.7, { ...e, kind: e.k, far: 34 + random() * 40, tw: (random() - 0.5) * 9 }); if (big && !KIND[e.k].boss) { stop(0.06); quake(5); } if (e.how === 'fire') mark(e.x, e.y, 13, 'ash'); },
  blast(e) { add('blast', e.big ? 0.6 : 0.42, e); if (e.r > 50) add('wave', 0.32, e); quake(e.big ? 8 : e.r > 50 ? 2.4 : 0.8); if (e.big) { stop(e.src === 'rocket' || e.src === 'leap' ? 0.085 : 0.05); mark(e.x, e.y, e.r * 0.5, 'pit'); for (let i = 0; i < 9; i++) add('clod', 0.75, { ...e, a: i * 0.7 + random(), d: 40 + random() * 70, h: 40 + random() * 50 }); } else if (e.r > 45) mark(e.x, e.y, e.r * 0.4, 'soot'); },
  // DRAFT of 0.17: the blows of the arms and what their helpers answer with
  lane: (e) => { add('lane', 0.34, { ...e, a: atan2(e.y - S.oy, e.x - MID) }); quake(3); stop(0.05); S.kick = 1; }, cut: (e) => { add('cut', e.thin ? 0.24 : 0.36, e); if (!e.thin) { quake(3); stop(0.05); S.kick = 1; } },
  pull: (e) => { add('pull', 0.42, e); }, clash: (e) => { const r = 44 + min(8, e.n) * 6; add('clash', 0.42, { ...e, r }); add('wave', 0.32, { ...e, r }); quake(2 + min(8, e.n)); stop(0.04 + min(8, e.n) * 0.006); mark(e.x, e.y, r * 0.4, 'soot'); },
  trace: (e) => add('trace', 0.2, { ...e, x: MID }), locked: (e) => add('lock', 0.9, e), mire: (e) => ring(e, e.r * 1.2, '#b49cff', 0.4),
  bolt: (e) => add('bolt', 0.2, e), puff: (e) => puff(e, 18, O), chill: (e) => puff(e, e.r, '#c4ecff', 0.34), steam: (e) => add('steam', 0.75, e), shards: (e) => add('shards', 0.45, e), nova: (e) => { add('nova', 0.75, e); quake(3); }, sky: (e) => { add('sky', 0.26, e); mark(e.x, e.y, 14, 'soot'); quake(1.5); },
  pop: (e) => { puff(e, e.r, '#fff08a'); ring(e, e.r, '#8f7bf0', 0.3); }, lob: (e) => add('lob', 0.6, e), splash: (e) => puff(e, 40, '#9a7be0'), num: (e) => { if (e.act && many('num') < 5) add('num', 0.8, { ...e, dx: (random() - 0.5) * 22 }); }, tally: (e) => { S.praise = { n: e.n, t: 0 }; },
  hit: (e) => { if (random() < (e.act ? 0.9 : 0.6)) add('spark', 0.16, e); if (!e.act && random() < 0.3) add('chip', 0.35, e); }, clang: (e) => add('clang', 0.2, e), unearth: (e) => add('dirt', 0.5, e), emerge: (e) => { add('dirt', 0.6, e); quake(2); mark(e.x, e.y, 18, 'soot'); }, land: (e) => add('dust', 0.35, e),
  plate: (e) => { add('plate', 0.9, e); quake(4); stop(0.045); ring(e, 50, '#fff', 0.25); }, roar: (e) => { ring(e, 170, R, 0.6); quake(5); }, dome: (e) => ring(e, 90, C, 0.5), crack: (e) => { add('shards', 0.45, { ...e, r: 90 }); quake(5); stop(0.05); }, open: (e) => { ring(e, 140, Y1, 0.6); add('shards', 0.6, { ...e, r: 140 }); quake(9); stop(0.12); }, froze: (e) => puff(e, 24, '#e6f8ff'),
  ward: () => { S.wardHit = 1; }, wardoff: () => { ring({ x: MID, y: S.oy }, 180, '#8ff0ff', 0.5); quake(7); for (let i = 0; i < 9; i++) add('plank', 0.7, { x: MID + cos(i * 0.7) * 80, y: S.oy + sin(i * 0.7) * 80, a: i * 0.7, ice: 1 }); }, wardon: () => { S.wardUp = now; ring({ x: MID, y: S.oy }, 130, '#8ff0ff', 0.5); },
  joined: (e) => add('join', 0.8, e), grown: (e) => { const top = e.gold || e.top; add('join', top ? 1.2 : 0.7, { ...e, gold: top }); if (top) quake(4); }, ray: (e) => add('ray', 0.32, { ...e, y: 40 }), rocket: (e) => { add('rocket', 0.42, e); add('dust', 0.4, { x: MID - 20, y: S.kind === 'ring' ? S.oy : 0 }); }, bomblet: (e) => add('bomblet', 0.36, e), rain: (e) => add(e.how ? 'drop' : 'rain', 0.4, e), shock: () => { if (S.kind === 'ring') ring({ x: MID, y: S.oy }, 130, '#7cc8ff', 0.6); else add('shock', 0.6, { x: MID, y: 20 }); quake(4); }, strike: (e) => { add('aim', 0.45, e); S.kick = 1; }, dive: () => {}, tired: (e) => add('no', 0.35, e), snipe: (e) => add('snipe', 0.14, e), cast: (e) => add('call', 0.5, { ...e, x: S.sides[e.i].x }),
  throw: (e) => add('throw', 0.42, e), planted: (e) => { add('dust', 0.45, e); mark(e.x, e.y, 14, 'soot'); }, raced: (e) => { ring(e, 64, O, 0.4); puff({ ...e, y: e.y + 20 }, 26, '#ffb13d', 0.35); },
  unplanted: (e) => { for (let i = 0; i < (e.how === 'old' ? 4 : 8); i++) add('plank', 0.6, { ...e, a: i * 0.8 }); puff(e, 26, e.how === 'old' ? '#dfe6f7' : '#80718c', 0.4); if (e.how !== 'old') quake(3); },
  leap: (e) => { add('dust', 0.45, { x: e.x0, y: e.y0 < 50 && S.kind !== 'ring' ? 0 : e.y0 }); S.kick = 1; }, fist: (e) => add('pow', 0.2, e), home: () => { add('dust', 0.35, { x: MID, y: S.kind === 'ring' ? S.oy : 0 }); S.kick = 1; }, spat: (e) => { ring(e, 110, '#c06bff', 0.5); quake(5); }, became: () => { add('join', 1.1, { x: MID, gold: 1 }); quake(3); },
  crash: () => {}, hatch: (e) => { puff({ ...e, y: e.y - 6 }, 44, '#ff8ac0', 0.4); (S.gape ||= {})[`${e.x | 0}`] = now + 0.7; }, nestdead: (e) => { for (let i = 0; i < 5; i++) add('blast', 0.5 + i * 0.1, { x: e.x + (random() - 0.5) * 60, y: e.y + random() * 40, r: 58 }); ring(e, 130, '#ff8ac0', 0.6); quake(11); stop(0.16); mark(e.x, e.y, 58, 'pit'); }, jump: () => { S.leap = now; quake(8); },
  arrive: (e) => { if (e.how === 'gate' || e.how === 'ship' || e.how === 'fall') add(e.how, e.t + 0.5, e); },
  came: (e) => { if (e.how === 'fall') { quake(16); stop(0.14); mark(e.x, e.y, 62, 'pit'); add('wave', 0.45, { ...e, r: 150 }); for (let i = 0; i < 14; i++) add('clod', 0.9, { ...e, a: i * 0.45, d: 70 + random() * 90, h: 60 + random() * 60 }); add('dust', 0.7, e); } else if (e.how === 'beam') ring(e, 30, '#9ff6ff', 0.3); else if (e.how === 'dig' || e.how === 'root') { add('dirt', 0.6, e); if (e.how === 'root') quake(3); } else if (e.how !== 'sky') add('dust', 0.3, e); },
  bomb: (e) => { add('blast', 0.5, { ...e, y: S.kind === 'ring' ? e.y : 14, r: 56, big: 1 }); quake(6); }, bossdead(e) { for (let i = 0; i < 8; i++) add('blast', 0.6 + i * 0.13, { x: e.x + (random() - 0.5) * 130, y: e.y + random() * 90, r: 74 }); quake(14); stop(0.3); }, hurt: () => { S.hurtT = 1; }, bridge: (e) => { if (e.down) for (let i = 0; i < 9; i++) add('plank', 0.7, { ...e, a: i * 0.7 }); else ring(e, 40, G); }, spawned: (e) => puff(e, 40, GR, 0.4), fed: (e) => ring(e, 100, { fire: O, volt: Y1, ice: '#7cc7f2', oil: '#7a5ac0' }[e.el]), healed: (e) => ring(e, 110, GR, 0.6), wave: (e) => add('dust', 0.4, { x: MID, y: e.y }),
  eaten: (e) => { ring({ ...e, y: e.y + 10 }, 70, '#c06bff', 0.5); add('plus', 0.9, { x: e.x, y: e.y + 60, c: '#d99bff', n: 3 }); }, mute: (e) => { for (const r of [160, 330, 520]) ring(e, r, '#b49cff', 0.7); quake(4); for (const h of S.sides) if (h) add('call', 0.6, { x: h.x }); }, mended: (e) => { if (many('plus') < 4) add('plus', 0.7, { x: S.kind === 'ring' ? MID : e.x, y: S.kind === 'ring' ? S.oy : 26, c: GR, n: 1 }); }, leak: (e) => { const y = S.kind === 'ring' ? e.y : 14; puff({ x: e.x, y }, 30, HUE[e.k], 0.35); add('dust', 0.4, { x: e.x, y: y - 10 }); quake(4); },
};
const label = (s, X, Y, n, c, w = 4.5) => { x.font = `900 ${n}px Nunito, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = K; x.lineWidth = w; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); };
// the side of the sprite each kind fits into
const ROOM = { goblin: 94, runner: 94, saucer: 86, bomber: 116, shield: 104, mole: 92, banner: 132, hive: 146, troll: 168, nest: 150, rock: 90, boulder: 128, boss: 206 };
const body = (k, v, p, f, tint) => spr(`${k}|${v}|${p}|${f}`, (g) => FOE[k](g, f / N * TAU, v, p), ROOM[k], tint), look = (e) => [e.k, e.k === 'goblin' ? e.id % 3 : e.k === 'troll' ? e.id % 2 : e.k === 'nest' && S.gape?.[`${e.x | 0}`] > now ? 1 : 0, KIND[e.k].plates ? e.plates : 0];
const beam = (X, a, w) => { const c = cos(a), n = sin(a), pt = (d, m) => { const u = X + c * d - n * w * m, q = S.oy + n * d + c * w * m; return `${px(u, q)} ${sy(q) - 20 * sc(q)}`; }, L = S.kind === 'ring' ? 430 : min(620, (LEN - 40) / max(0.05, n)), b = (m) => P(`M${pt(0, m)} L${pt(L, m)} L${pt(L, -m)} L${pt(0, -m)}Z`), Y0 = BY - 58, base = (m) => P(`M${X - w * m} ${Y0} L${pt(14, m)} L${pt(14, -m)} L${X + w * m} ${Y0}Z`); for (const [m, k] of [[1.7, 'rgba(60,220,240,.35)'], [1.1, '#17aecb'], [0.78, '#9ff6ff'], [0.35, '#fff']]) { flat(x, base(m), k); flat(x, b(m), k); } };

// how one falls depends on what has felled him
function fall(f, X, Y, s) {
  const u = f.t / f.life, big = KIND[f.kind].big, v = f.kind === 'goblin' ? f.v : f.kind === 'troll' ? f.v2 : 0, im = (t) => body(f.kind, v, 0, 0, t), h = TALL[f.kind] * 1.1, z = s * 1.16;
  if (big) { // a big one sways, goes down and shakes the ground
    const q = min(1, u * 1.7), a = q * q * 1.35 * (f.v % 2 ? 1 : -1); x.globalAlpha = min(1, 3.2 - 3.2 * u); lay(im(f.how === 'ice' ? 'rgba(150,215,255,.7)' : u < 0.08 ? '#fff' : f.how === 'fire' ? 'rgba(40,20,30,.6)' : ''), X, Y, z, 1, a); if (q >= 1 && !f.bang) { f.bang = 1; quake(6); add('dust', 0.5, { x: f.x + (f.v % 2 ? 50 : -50), y: f.y }); mark(f.x, f.y, 24, 'soot'); } return;
  }
  if (f.how === 'ice') { x.globalAlpha = 1 - u * u; for (let i = 0; i < 8; i++) { const a = i * 0.79 + f.r0, d = (10 + 44 * (1 - (1 - u) ** 2)) * s; turn(x, X + cos(a) * d, Y - h * 0.4 * s + sin(a) * d * 0.6 - sin(u * PI) * 20 * s + u * u * 26 * s, a * 3 + u * 6, () => { ink(x, P(i % 2 ? 'M0 -11 L7 -1 L2 9 L-7 3Z' : 'M-6 -7 L5 -6 L7 6 L-4 8Z'), i % 3 ? '#c4ecff' : HUE[f.kind], '#4f9fe0', 1.8); }, s); } return; }
  if (f.how === 'fire' || f.how === 'zap') { const zap = f.how === 'zap' && u < 0.45, q = max(0, 1 - max(0, u - 0.35) * 1.5); x.globalAlpha = min(1, 2.4 - 2.4 * u); lay(im(zap && floor(u * 26) % 2 ? '#fff6a8' : '#2a2038'), X + (zap ? sin(f.t * 90) * 2 : 0), Y, z * (1 + (1 - q) * 0.12), q); if (zap) { x.globalAlpha = 1; for (const c of [-1, 1]) line(x, `M${X + c * 8} ${Y - h * 0.7 * s} l${c * 9} -7 l${c * -3} -6 l${c * 9} -8`, '#8f7bf0', 2.6); } else if (u < 0.7) flameAt(X, Y - h * 0.3 * s, 20 * s * (1 - u), 34 * s, f.t * 12); for (let i = 0; i < 5; i++) flat(x, E(X + sin(i * 2 + u * 5) * 13 * s, Y - (6 + i * 5 + u * 46) * s, 2.4 * (1 - u) * s + 0.3), i % 2 ? O : '#4a4058'); return; }
  if (f.how === 'void') { x.globalAlpha = 1 - u * 0.5; lay(im('rgba(60,30,130,.55)'), X, Y - u * 16, z * (1 - u), 1 + u, u * 7, h * 0.5 * s * (1 - u)); return; }
  // thrown by an explosion: up, over and down; by a bullet: a step back and onto the back
  const l = hypot(f.dx, f.dy) || 1, boom = f.how === 'boom', d = (boom ? f.far * 1.7 : 20) * (1 - (1 - min(1, u * 1.35)) ** 2), q = min(1, u * 1.35), y = max(0, f.y + f.dy / l * d), X1 = px(f.x + f.dx / l * d, y), up = boom ? sin(q * PI) * f.far * 1.5 * s : sin(q * PI) * 9 * s;
  x.globalAlpha = min(1, 5.5 - 5.5 * u); flat(x, E(X1, sy(y), 13 * s, 4 * s), 'rgba(20,50,60,.2)'); lay(im(u < 0.1 ? '#fff' : boom ? 'rgba(40,20,40,.42)' : ''), X1, sy(y) - up, z, 1, boom ? q * (f.tw > 0 ? 4.7 + f.tw * 0.3 : -4.7 + f.tw * 0.3) : min(1, u * 2.6) * 1.5 * (f.dx < 0 ? -1 : 1), boom ? h * 0.45 * s : 4);
}
// a strip along the ground from the ship through a place: as wide near as far
const strip = (a, w, l = 0) => { const c = cos(a), n = sin(a), L = l || (S.kind === 'ring' ? 430 : min(620, (LEN - 40) / max(0.05, n))), pt = (d, m) => { const q = S.oy + n * d + c * w * m; return `${px(MID + c * d - n * w * m, q)} ${sy(q)}`; }; return (m) => P(`M${pt(20, m)} L${pt(L, m)} L${pt(L, -m)} L${pt(20, -m)}Z`); };
const band = (y, w) => (m) => { const t = sy(y + w * m), b = sy(y - w * m); return P(`M${-DX - 9} ${t} H${W + DX + 9} V${b} H${-DX - 9}Z`); };
function effect(f) {
  const u = f.t / f.life, y = f.y || 0, s = sc(y), X = px(f.x || 0, y), Y = sy(y), k = 1 - (1 - u) ** 3; x.save();
  if (f.k === 'dead') fall(f, X, Y, s);
  else if (f.k === 'blast') {
    const r = f.r * s; x.globalAlpha = min(1, 2.2 - 2.2 * u); for (let i = 0; i < (f.big ? 9 : 6); i++) { const a = i * 0.74 + f.r0, d = r * (0.35 + 0.5 * k); flat(x, E(X + cos(a) * d, Y - 10 + sin(a) * d * 0.66 - u * 22 * s, r * (0.24 + 0.12 * sin(i * 3)) * (1 - u * 0.4)), u > 0.45 ? (i % 2 ? '#5a4d66' : '#80718c') : i % 2 ? O : '#e8402f'); }
    if (u < 0.6) { x.globalAlpha = 1 - u * 1.5; flat(x, star(X, Y - 10, r * (0.4 + 0.5 * k), 10, 0.62, f.r0), Y1); flat(x, E(X, Y - 10, r * 0.42 * (1 - u)), '#fff'); }
  } else if (f.k === 'wave') { x.globalAlpha = (1 - u) * 0.8; line(x, E(X, Y, f.r * 1.3 * k * s, f.r * 0.85 * k * s), '#fff', 7 * (1 - u) + 0.5); }
  else if (f.k === 'clod') { const d = f.d * k; x.globalAlpha = min(1, 3 - 3 * u); flat(x, wob(X + cos(f.a) * d * s, Y + sin(f.a) * d * 0.6 * s - sin(u * PI) * f.h * s, 4.6 * s, 6, 0.2, f.a), f.a % 1 > 0.5 ? '#7a5238' : '#55392c'); }
  else if (f.k === 'bolt') { x.globalAlpha = 1 - u * u; const p = new Path2D(); f.pts.forEach(([a, b], i) => { const X1 = px(a, b), Y1 = sy(b) - 18 * sc(b); if (i) { const [c, z] = f.pts[i - 1], X0 = px(c, z), Y0 = sy(z) - (z === S.oy + 20 ? 56 : 18 * sc(z)); for (let j = 1; j < 5; j++) p.lineTo(lerp(X0, X1, j / 5) + sin(f.r0 + j * 5 + i + floor(f.t * 30)) * 8, lerp(Y0, Y1, j / 5) + cos(f.r0 * 3 + j * 7) * 8); p.lineTo(X1, Y1); } else p.lineTo(X1, b === S.oy + 20 ? Y1 - 38 : Y1); }); line(x, p, 'rgba(140,110,255,.45)', f.thin ? 9 : 15); line(x, p, '#9d86ff', f.thin ? 4 : 6.5); line(x, p, '#fff', f.thin ? 1.7 : 3); }
  else if (f.k === 'lane') { // a heavy burst straight through: a row of long slugs, dust on both sides
    x.globalAlpha = 1 - u * u; const b = strip(f.a, 17 * (1 - u * 0.5)), c = cos(f.a), n = sin(f.a); flat(x, b(1), 'rgba(255,150,50,.5)'); flat(x, b(0.45), '#fff3b0');
    for (let i = 0; i < 11; i++) { const d = 40 + i * 46 + u * 120, y0 = S.oy + n * d, X1 = MID + c * d; if (y0 > LEN) break; const q = sc(y0), A = px(X1, y0), B0 = sy(y0) - 14 * q, y2 = y0 + n * 24, A2 = px(X1 + c * 24, y2), B2 = sy(y2) - 14 * sc(y2); line(x, `M${A} ${B0} L${A2} ${B2}`, O, 9 * q); line(x, `M${A} ${B0} L${A2} ${B2}`, '#fff', 4 * q); for (const m of [-1, 1]) flat(x, E(A + m * (16 + 20 * k) * q, B0 + 12 * q - u * 14, (5 + (i % 3) * 2) * q * (1 - u * 0.5)), '#f3e3c4'); }
  }
  else if (f.k === 'trace') { x.globalAlpha = 1 - u; const b = strip(f.a, 5); flat(x, b(1), O); flat(x, b(0.4), '#fff'); }
  else if (f.k === 'cut') { // the beam sweeps across the whole field at one height
    const w = f.thin ? 6 : 17, q = min(1, u * 2.4), e0 = W + DX, l = lerp(-DX, e0, q), h = Y - 14 * s; x.globalAlpha = min(1, 2 - 2 * u); line(x, `M${-DX} ${h} H${l}`, 'rgba(255,60,120,.5)', w * 1.9 * s * (1 - u * 0.5)); line(x, `M${-DX} ${h} H${l}`, '#ff4f8a', w * s * (1 - u * 0.5)); line(x, `M${-DX} ${h} H${l}`, '#fff', w * 0.42 * s);
    if (q < 1) { line(x, `M${MID} ${BY - 66} L${l} ${h}`, 'rgba(255,79,138,.75)', f.thin ? 4 : 9); line(x, `M${MID} ${BY - 66} L${l} ${h}`, '#fff', f.thin ? 1.5 : 3); flat(x, star(l, h, (f.thin ? 14 : 26) * s, 8, 0.4, f.t * 30), '#fff'); }
    for (let i = 0; i < 12; i++) { const a = -DX + (i + 0.5) / 12 * (W + 2 * DX); if (a < l) flat(x, E(a + sin(i * 5) * 9, h + 8 * s - u * (18 + (i % 4) * 10), 3.4 * s * (1 - u)), i % 2 ? Y1 : O); }
  }
  else if (f.k === 'pull') { // threads from everyone caught, drawn into one place
    x.globalAlpha = 1 - u * u; for (const [a, b] of f.from) { const A = px(a, b), C0 = sy(b) - 14 * sc(b), q0 = min(1, u * 1.3), A1 = lerp(A, X, q0), C1 = lerp(C0, Y - 14 * s, q0); line(x, `M${A1} ${C1} L${X} ${Y - 14 * s}`, 'rgba(120,80,240,.55)', 9 * s); line(x, `M${A1} ${C1} L${X} ${Y - 14 * s}`, '#e4d6ff', 3 * s); }
    for (let i = 0; i < 3; i++) { const r = (96 - i * 26) * (1 - k) * s + 8; line(x, E(X, Y - 8 * s, r, r * 0.62), i % 2 ? '#c06bff' : '#8f7bf0', 4); } flat(x, E(X, Y - 14 * s, (10 + 12 * u) * s), '#2a1650'); line(x, E(X, Y - 14 * s, (10 + 12 * u) * s), '#d9a8ff', 3);
  }
  else if (f.k === 'clash') { x.globalAlpha = 1 - u * u; const r = f.r * s; flat(x, star(X, Y - 14 * s, r * (0.45 + 0.55 * k), 9, 0.55, f.r0), '#8f5bf0'); flat(x, star(X, Y - 14 * s, r * (0.3 + 0.4 * k), 9, 0.5, f.r0 + 1), '#e9d8ff'); for (let i = 0; i < 8; i++) { const a = i * 0.785 + f.r0, d = r * (0.5 + 0.9 * k); line(x, `M${X + cos(a) * d * 0.7} ${Y - 14 * s + sin(a) * d * 0.46} L${X + cos(a) * d} ${Y - 14 * s + sin(a) * d * 0.66}`, '#fff', 4 * (1 - u)); } }
  else if (f.k === 'lock') { x.globalAlpha = min(1, 3 - 3 * u); const r = (44 - 16 * min(1, u * 4)) * s, h = Y - 34 * s; for (let i = 0; i < 4; i++) turn(x, X, h, i * PI / 2 + f.t * 0.8, () => line(x, `M${r * 0.55} ${-r} H${r} V${-r * 0.55}`, R, 5)); line(x, `M${X - 6} ${h} h12 M${X} ${h - 6} v12`, '#fff', 3); }
  else if (f.k === 'ray') { x.globalAlpha = 1 - u * u; beam(f.x, f.a, f.w * (1 - u * 0.6)); }
  else if (f.k === 'rocket' || f.k === 'bomblet' || f.k === 'rain') {
    const one = f.k === 'rocket', rain = f.k === 'rain', q = (one ? 1.25 + 0.27 * (f.big || 0) : rain ? 0.95 : 0.6) * lerp(one ? 1.1 : s, s, u), X0 = one ? f.x0 - 26 : rain ? X - 90 : px(f.x0, f.y0), Y0 = one ? BY - 84 : rain ? -40 : sy(f.y0) - 10, at = (t) => [lerp(X0, X, t), lerp(Y0, Y - 6, rain ? t : t * (one ? t * 0.45 + 0.55 : 1)) - (rain ? 0 : sin(t * PI) * (one ? 74 : 52))], [a, b] = at(u), [c, d] = at(u + 0.03);
    flat(x, E(X, Y, (one ? 26 : 13) * s * (0.4 + 0.6 * u), (one ? 11 : 6) * s * (0.4 + 0.6 * u)), 'rgba(30,20,60,.3)'); for (let i = 1; i < 8; i++) if (u - i * 0.055 > 0) { const [m, n] = at(u - i * 0.055); flat(x, E(m, n, (3 + i * 1.3) * q), i < 3 ? `rgba(255,190,90,${0.8 - i * 0.1})` : `rgba(255,255,255,${0.7 - i * 0.08})`); } lay(spr('rk' + (f.big ? 1 : 0), (g) => { g.translate(0, -24); ICON.rocket0(g); }, 96), a, b, q, 1, Math.atan2(d - b, c - a) + PI / 2, 0);
  } else if (f.k === 'drop') { // an icicle or a star, down from the sky
    const X0 = X + (f.how === 'star' ? 120 : 46), Y0 = -40, a = lerp(X0, X, u), b = lerp(Y0, Y - 8, u), r = (f.how === 'star' ? 17 : 12) * lerp(1, s, u), d = Math.atan2(Y - Y0, X - X0); flat(x, E(X, Y, 14 * s * (0.3 + 0.7 * u), 6 * s * (0.3 + 0.7 * u)), 'rgba(30,20,60,.28)');
    line(x, `M${a - cos(d) * r * 4} ${b - sin(d) * r * 4} L${a} ${b}`, f.how === 'star' ? 'rgba(180,156,255,.8)' : 'rgba(216,243,255,.75)', r * 0.8); if (f.how === 'star') ink(x, star(a, b, r, 5, 0.45, now * 9), Y1, K, 2.2); else turn(x, a, b, d - PI / 2, () => ink(x, P('M0 17 L7 1 L4 -13 H-4 L-7 1Z'), '#d8f3ff', '#4f9fe0', 2.2), r / 12);
  } else if (f.k === 'shock') { x.globalAlpha = 1 - u; const y1 = sy(k * 130); line(x, `M-10 ${y1 + 16} Q${W / 2} ${y1 - 22} ${W + 10} ${y1 + 16}`, 'rgba(120,200,255,.6)', 16 * (1 - u) + 3); line(x, `M-10 ${y1 + 16} Q${W / 2} ${y1 - 22} ${W + 10} ${y1 + 16}`, '#fff', 6 * (1 - u) + 1);
  } else if (f.k === 'gate') { // a small rift standing on the ground: the squad jumps out of it
    const big = f.kind === 'troll', o = min(1, f.t * 4) * min(1, (f.life - f.t) * 4), q = o * o * (3 - 2 * o), w = (big ? 46 : 31) * s * q, h = (big ? 68 : 40) * s * q, cy = Y - h * 0.86; if (w > 1) { flat(x, E(X, Y + 2, w * 1.25, w * 0.34), 'rgba(255,110,210,.35)'); for (const [k, c] of [[1.2, 'rgba(255,90,200,.3)'], [1.05, '#ffd9a0'], [0.95, '#d8489f'], [0.78, '#6b2aa0'], [0.55, '#22124f']]) flat(x, E(X, cy, w * k, h * k), c); for (let i = 0; i < 7; i++) { const a = i * 0.9 + now * 3, d = 0.45 + 0.4 * ((i * 0.37 + now * 0.5) % 1); flat(x, E(X + cos(a) * w * d, cy + sin(a) * h * d, 2.6 * s), i % 2 ? '#ffb3e6' : Y1); } }
  } else if (f.k === 'ship') { // a carrier comes from the side, lets them down its beam and leaves
    const a = min(1, f.t / 0.7), b = max(0, 1 - (f.life - f.t) / 0.5), side = f.x < W / 2 ? -1 : 1, X1 = X + side * ((1 - a) ** 2 * 260 + b * b * 300), Y1b = Y - 118 * s - (1 - a) * 26 - b * 44 + sin(now * 4) * 2, on = min(1, max(0, (f.t - 0.6) * 5)) * (1 - min(1, b * 4)); if (on > 0) { x.globalAlpha = on * 0.5; flat(x, P(`M${X1 - 24 * s} ${Y1b} H${X1 + 24 * s} L${X + 66 * s} ${Y + 8} H${X - 66 * s}Z`), '#a9ffd0'); flat(x, E(X, Y + 8, 66 * s, 15 * s), '#d9ffe8'); x.globalAlpha = 1; } lay(spr('carrier' + (floor(now * 6) & 1), (g) => { g.scale(1.25, 1.25); carrier(g, floor(now * 6) & 1); }, 200), X1, Y1b + 24 * s, s * 0.95, 1, (1 - a) * side * -0.25 + b * side * 0.3);
  } else if (f.k === 'fall') { /* the falling overlord draws himself */ } else if (f.k === 'aim') { x.globalAlpha = 1 - u; const r = (46 - 26 * k) * s; line(x, E(X, Y, r, r * 0.7), '#fff', 3.4); line(x, `M${X} ${Y - r - 6} v8 M${X} ${Y + r * 0.7 + 6} v-8 M${X - r - 7} ${Y} h9 M${X + r + 7} ${Y} h-9`, '#fff', 3.4); }
  else if (f.k === 'no') { x.globalAlpha = 0.8 * (1 - u); const r = 13 * s; line(x, E(X, Y, r, r), '#fff', 3); }
  else if (f.k === 'snipe') { x.globalAlpha = 1 - u; line(x, `M${MID + 18} ${BY - 70} L${X} ${Y - 14}`, O, 7); line(x, `M${MID + 18} ${BY - 70} L${X} ${Y - 14}`, '#fff6c8', 3); }
  else if (f.k === 'puff') { x.globalAlpha = 1 - u; for (let i = 0; i < 6; i++) flat(x, E(X + cos(i * 1.05 + f.r0) * f.r * k * s, Y - 12 * s + sin(i * 1.05 + f.r0) * f.r * 0.7 * k * s, 8 * (1 - u) * s + 1), f.c); }
  else if (f.k === 'smoke') { x.globalAlpha = 0.42 * (1 - u); flat(x, E(6 + u * 26 + sin(f.r0 + u * 4) * 6, WY + 22 - u * 96, 6 + u * 15), '#5a4d66'); }
  else if (f.k === 'dust') { x.globalAlpha = 0.7 * (1 - u); for (let i = 0; i < 6; i++) flat(x, E(X + (i - 2.5) * 11 * (0.5 + k) * s, Y - (3 + (i % 3) * 3) * s * (1 + u), (4 + 5 * k) * s), '#f3e3c4'); }
  else if (f.k === 'steam') { x.globalAlpha = 0.85 * (1 - u); for (let i = 0; i < 8; i++) flat(x, E(X + cos(i * 0.8 + f.r0) * f.r * 0.75 * k * s, Y - 14 - u * 40 + sin(i * 0.8 + f.r0) * f.r * 0.45 * k * s, (10 + 12 * k) * s), i % 2 ? '#fff' : '#d9ecf8'); }
  else if (f.k === 'shards') { x.globalAlpha = 1 - u; line(x, E(X, Y - 8, f.r * k * s, f.r * 0.7 * k * s), '#c4ecff', 5 * (1 - u) + 0.5); for (let i = 0; i < 11; i++) { const a = i * 0.57 + f.r0, d = f.r * k * s; turn(x, X + cos(a) * d, Y - 14 + sin(a) * d * 0.7, a + PI / 2, () => ink(x, P('M0 -12 L4.6 0 L0 12 L-4.6 0Z'), '#d8f3ff', '#4f9fe0', 1.8), s); } }
  else if (f.k === 'nova') { x.globalAlpha = 1 - u * u; const r = f.r * k * s; flat(x, E(X, Y, r, r * 0.72), 'rgba(196,236,255,.62)'); line(x, E(X, Y, r, r * 0.72), '#fff', 6); line(x, E(X, Y, r * 0.96, r * 0.69), '#58aef0', 3); for (let i = 0; i < 8; i++) turn(x, X + cos(i * 0.79) * r * 0.66, Y + sin(i * 0.79) * r * 0.46 - u * 14, u * 2, () => flake(x, 12, '#fff')); }
  else if (f.k === 'sky') { x.globalAlpha = 1 - u * u; const p = new Path2D(); p.moveTo(X + 26, -10); for (let i = 1; i < 7; i++) p.lineTo(X + 26 * (1 - i / 7) + sin(f.r0 + i * 4) * 17, (Y - 6) * i / 7); p.lineTo(X, Y - 6); line(x, p, 'rgba(140,110,255,.45)', 18); line(x, p, '#9d86ff', 9); line(x, p, '#fff', 4); flat(x, star(X, Y - 6, 26 * s, 8, 0.5, f.r0), '#fff08a'); flat(x, E(X, Y - 6, 9 * s), '#fff'); }
  else if (f.k === 'lob' && f.mine) turn(x, lerp(f.x0, X, u), lerp(BY - 50, Y, u) - sin(u * PI) * 90, u * 7, () => mine(x), 0.8 * lerp(1, s, u));
  else if (f.k === 'lob') { const h = sin(u * PI) * 80; if (f.lit) flameAt(lerp(f.x0, X, u), lerp(BY - 40, Y, u) - h + 8, 20, 32, f.t * 14); turn(x, lerp(f.x0, X, u), lerp(BY - 40, Y, u) - h, u * 9, () => { ink(x, B(-4, -15, 8, 6, 2), Y1, K, 2); ink(x, B(-9, -10, 18, 22, 5), '#8f63c9', K, 2.4); flat(x, B(-9, -2, 18, 5, 0), Y1); }, 1.05); }
  else if (f.k === 'throw') { const q = lerp(0.86, s, u) * (f.big ? 1.1 : 0.72); flat(x, E(X, Y, 20 * s * (0.4 + 0.6 * u), 8 * s * (0.4 + 0.6 * u)), 'rgba(30,20,60,.3)'); turn(x, lerp(f.x0 - 24, X, u), lerp(BY - 60, Y, u) - sin(u * PI) * 92, u * TAU, () => { x.translate(0, 26); post(x, 0, { el: S.deck.way, big: f.big }); }, q); }
  else if (f.k === 'pow') { const a = X + sin(f.r0) * 9, b = Y - 24 * s; x.globalAlpha = 1 - u * u; flat(x, star(a, b, (15 + 9 * k) * s, 7, 0.5, f.r0), '#fff'); flat(x, star(a, b, (10 + 6 * k) * s, 7, 0.5, f.r0), Y1); }
  else if (f.k === 'num') { x.globalAlpha = min(1, 3 - 3 * u); label(String(f.n), X + f.dx, Y - (34 + 30 * k) * s, min(23, 12 + f.n ** 0.4), '#fff2a8', 4); }
  else if (f.k === 'plus') { x.globalAlpha = min(1, 2.4 - 2.4 * u); for (let i = 0; i < f.n; i++) turn(x, X + (i - (f.n - 1) / 2) * 30, Y - 30 - u * 46 - (i % 2) * 14, 0, () => ink(x, P('M-3.4 -9 H3.4 V-3.4 H9 V3.4 H3.4 V9 H-3.4 V3.4 H-9 V-3.4 H-3.4Z'), f.c, K, 2.4)); }
  else if (f.k === 'ring') { x.globalAlpha = 1 - u; line(x, E(X, Y - 10 * s, f.r * k * s, f.r * 0.7 * k * s), f.c, 6 * (1 - u) + 1); }
  else if (f.k === 'spark') { x.globalAlpha = 1 - u; const a = X + sin(f.r0) * 6, b = Y - 20 * s; flat(x, star(a, b, (f.act ? 13 : 9) * s, 5, 0.36, f.r0), f.act ? O : Y1); flat(x, E(a, b, 3 * s), '#fff'); }
  else if (f.k === 'chip') { x.globalAlpha = 1 - u; for (let i = 0; i < 3; i++) flat(x, E(X + sin(f.r0 + i * 2) * 22 * k * s, Y - (20 + 16 * sin(u * PI) - 14 * u) * s + i * 3, 2.2 * s), f.kn || '#fff'); }
  else if (f.k === 'clang') { x.globalAlpha = 1 - u; line(x, `M${X - 12} ${Y - 28} l-9 -7 M${X} ${Y - 38} v-11 M${X + 12} ${Y - 28} l9 -7`, '#e4f1ff', 3); }
  else if (f.k === 'dirt') { x.globalAlpha = 1 - u; for (let i = 0; i < 9; i++) { const a = i * 0.7; flat(x, E(X + cos(a) * 36 * k * s, Y - 10 - sin(u * PI) * 34 * (0.5 + (i % 3) * 0.3) + sin(a) * 10, 5.5 * s), i % 2 ? '#9a6a48' : '#6e4a34'); } }
  else if (f.k === 'plate') { x.globalAlpha = min(1, 3 - 3 * u); const boss = KIND[f.kind]?.boss; for (const q of [-1, 1]) turn(x, X + q * 62 * k * s, Y - (64 + sin(min(1, u * 1.3) * PI) * 46) * s + max(0, u - 0.3) * 84 * s, q * u * 8, () => ink(x, P('M-15 -12 Q0 -20 15 -12 L12 10 Q0 18 -12 10Z'), boss ? '#55608f' : '#b9c4da', K, 2.6), s * (boss ? 1.4 : 1.1)); }
  else if (f.k === 'plank') { x.globalAlpha = 1 - u; turn(x, X + cos(f.a) * 66 * k, Y - sin(u * PI) * 50 + sin(f.a) * 16, u * 8 + f.a, () => ink(x, B(-14, -4, 28, 8, 2), '#a9b6dc', K, 2)); }
  else if (f.k === 'call') { x.globalAlpha = 1 - u; line(x, E(f.x, BY - 34, 42 * k, 42 * k), '#fff', 6 * (1 - u) + 1); for (let i = 0; i < 8; i++) { const a = i * PI / 4; line(x, `M${f.x + cos(a) * 30 * (1 + k)} ${BY - 34 + sin(a) * 30 * (1 + k)} l${cos(a) * 9} ${sin(a) * 9}`, Y1, 3.4); } }
  else if (f.k === 'join') { x.globalAlpha = 1 - u; const n = f.gold ? 12 : 7; line(x, E(f.x, BY - 28, 52 * k, 46 * k), Y1, 8 * (1 - u) + 1); for (let i = 0; i < n; i++) flat(x, star(f.x + cos(i * TAU / n + 0.5) * (f.gold ? 84 : 56) * k, BY - 32 + sin(i * TAU / n + 0.5) * (f.gold ? 74 : 50) * k, f.gold ? 10 : 7), i % 2 ? Y1 : '#fff'); }
  x.restore();
}

// how one arrives: u goes from 0 to 1 in the last moments before he is on the field
function comes(e, X, Y, s) {
  const big = KIND[e.k].big, t = e.come, z = s * 1.16, im = (c) => body(...look(e), 0, c), u = (d) => max(0, 1 - t / d); x.save();
  if (e.how === 'gate') { const q = u(0.42); if (q > 0) { const gx = px(e.gx ?? e.x, e.gy ?? e.y), gy = sy(e.gy ?? e.y); x.globalAlpha = min(1, q * 3); lay(im(q < 0.35 ? 'rgba(255,150,220,.75)' : ''), lerp(gx, X, q), lerp(gy, Y, q) - sin(q * PI) * 15 * s, z * lerp(0.35, 1, q)); } }
  else if (e.how === 'beam') { const q = u(0.55); if (q > 0) { const w = (e.r + 8) * s * (1 - q * 0.6); x.globalAlpha = 0.75 * (1 - q * q); flat(x, B(X - w, Y - 190 * s, w * 2, 192 * s, w), '#8ff0ff'); flat(x, B(X - w * 0.45, Y - 190 * s, w * 0.9, 192 * s, w * 0.4), '#fff'); x.globalAlpha = 1; flat(x, E(X, Y, w * 1.3, w * 0.5), 'rgba(160,246,255,.7)'); x.globalAlpha = q; lay(im(q < 0.75 ? '#e9fdff' : ''), X, Y, z * (0.55 + 0.45 * q), 1.6 - 0.6 * q); } }
  else if (e.how === 'ship') { const q = u(0.7); if (q > 0) { flat(x, E(X, Y + 1, 15 * s * q, 4.6 * s * q), 'rgba(15,40,60,.28)'); x.globalAlpha = min(1, q * 4); lay(im(''), X, Y - (1 - q) ** 1.4 * 96 * s, z * (0.7 + 0.3 * q), 1, sin(e.id + q * 5) * 0.12 * (1 - q)); } }
  else if (e.how === 'sky') { const q = u(1.1), k = q * q * (3 - 2 * q); if (q > 0) { flat(x, E(X, Y + 1, (big ? 32 : 15) * s * k, (big ? 8 : 4.6) * s * k), 'rgba(15,40,60,.16)'); x.globalAlpha = min(1, q * 5); lay(im(''), lerp(X + sin(e.id * 2.1) * 130, X, k), lerp(TY * 0.35, Y - 16 * s, k), z * lerp(0.12, 1, k), 1, sin(e.id * 2.1) * -0.5 * (1 - k)); } }
  else if (e.how === 'dig') { const q = u(0.6); if (q > 0) lay(spr('dug' + (floor(now * 12) & 3), (g) => FOE.dug(g, (floor(now * 12) & 3) * 1.57), 78), X + sin(now * 40) * 1.5, Y, s * q, 1); }
  else if (e.how === 'root') { const q = u(0.9); if (q > 0) lay(im(''), X + sin(now * 40) * 1.5, Y, z * (0.4 + 0.6 * q), q); }
  else if (e.how === 'fall') { const q = u(1.6), f = u(0.42); flat(x, E(X, Y, 60 * s * q, 17 * s * q), `rgba(20,10,40,${0.12 + 0.3 * q})`); line(x, E(X, Y, (110 - 50 * q) * s, (34 - 15 * q) * s), R, 3); if (f > 0) { const y = Y - (1 - f) * 620; for (let i = 1; i < 5; i++) { x.globalAlpha = 0.5 - i * 0.1; flat(x, E(X, y - 60 * s - i * 44, (44 - i * 7) * s, 52 * s), i % 2 ? O : Y1); } x.globalAlpha = 1; lay(im(''), X, y, z, 1.08); } }
  x.restore();
}
function foe(e) {
  if (e.come > 0) { comes(e, px(e.x, e.y), sy(e.y), sc(e.y)); return; }
  const X = px(e.x, e.y), Y = sy(e.y), s = sc(e.y), T = KIND[e.k], big = T.big, f = ((floor((T.still ? now * 2.4 + e.id : e.ph) / TAU * N) % N) + N) % N, wade = S.inRiver(e) ? 11 : 0, h = TALL[e.k] * 1.12; x.save(); x.globalAlpha = min(1, max(0, (TOP + 30 - e.y) / 34));
  if (e.dig > 0) { lay(spr('dug' + (f & 3), (g) => FOE.dug(g, (f & 3) * 1.57), 78), X, Y, s); x.restore(); return; }
  if (e.k === 'banner' && !(e.ice > 0)) { x.save(); x.globalAlpha *= 0.6 + 0.2 * sin(now * 5); const r = px(e.x + 105, e.y) - X; flat(x, E(X, Y, r, r * 0.66), 'rgba(240,80,60,.14)'); x.setLineDash([9, 8]); x.lineDashOffset = -now * 22; line(x, E(X, Y, r, r * 0.66), R, 2.8); x.restore(); }
  const air = e.fly > 0 ? sin((1 - e.fly / 0.5) * PI) * 46 * s : 0, spin = e.fly > 0 ? (1 - e.fly / 0.5) * 5.2 * (e.spin || 1) : e.lie > 0 ? (e.lie / 0.5) * 1.45 * (e.spin || 1) : 0;
  const space = S.kind === 'rush', ride = space && !T.air ? sin(now * 3 + e.id) * 3 : 0; if (space) { if (!T.air && !(e.fly > 0)) lay(spr('disc' + (floor(now * 12 + e.id) & 1), (g) => disc(g, floor(now * 12 + e.id) & 1), 90), X, Y + ride, s * (big ? 1.9 : 1)); if (T.rock) { x.globalAlpha *= 0.3; line(x, `M${X} ${Y - h * s} v${-34 * s}`, '#c9bcff', e.r * s); x.globalAlpha = 1; } }
  if (!wade && !space) flat(x, E(X, Y + 1, (big ? (T.still ? 46 : 32) : 15) * s * (1 - air / 160), (big ? 8 : 4.6) * s), T.air ? 'rgba(15,40,60,.16)' : 'rgba(15,40,60,.28)');
  if (e.oil > 0) flat(x, wob(X, Y, (big ? 34 : 19) * s, 8, 0.1, e.id, 0.45), '#4b3490');
  if (wade) { x.beginPath(); x.rect(-DX, 0, W + 2 * DX, Y + 1); x.clip(); }
  const [k, v, p] = look(e), hitK = e.hit > 0.5 ? 1 : 0, z = s * 1.16 * (hitK && !big ? 1.06 : 1), YY = Y + wade * s - air - (T.rock ? 0 : T.air ? 16 * s + sin(e.ph) * 3 : -ride), XX = X + (e.stun > 0 && !(e.fly > 0) ? sin(now * 38) * (big ? 2 : 1) : 0), rot = spin || (big && e.stun > 0 ? sin(now * 13) * 0.07 : 0), up = e.fly > 0 ? h * 0.45 * s : 0;
  if (ripe.on && S.ripe && good(e)) { x.save(); x.globalAlpha *= 0.55 + 0.45 * sin(now * 9); const c = { ice: '#fff', oil: '#ffb13d', held: '#d9a8ff' }[ripe.k], o = body(k, v, p, f, c), d = 3.2; for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) lay(o, XX + a, YY + b, z, 1, rot, up); x.restore(); }
  lay(body(k, v, p, f, e.ice > 0 ? 'rgba(150,215,255,.62)' : hitK ? (big ? 'rgba(255,255,255,.24)' : 'rgba(255,255,255,.7)') : e.oil > 0 ? 'rgba(74,48,150,.4)' : ''), XX, YY, z, 1, rot, up);
  if (wade) { x.restore(); x.save(); line(x, `M${X - 14} ${Y + 2} q7 -4 14 0 t14 0`, S.arena === 'lava' ? '#ffe27a' : '#fff', 2.6); }
  if (e.ice > 0) { x.globalAlpha = 0.92; const w = (big ? 38 : 21) * s, t = Y - h * 0.8 * s; ink(x, P(`M${X - w} ${Y + 3} L${X - w * 1.05} ${t + 9} L${X - w * 0.4} ${t - 5} L${X + w * 0.5} ${t} L${X + w * 1.05} ${t + 13} L${X + w} ${Y + 3}Z`), 'rgba(170,226,255,.45)', '#e9f9ff', 2.4); line(x, `M${X - w * 0.6} ${Y - h * 0.52 * s} l${w * 0.5} ${-h * 0.14 * s} M${X + w * 0.2} ${Y - h * 0.2 * s} l${w * 0.4} ${-h * 0.1 * s}`, '#fff', 3); }
  if (e.burn > 0) { flameAt(X - 6 * s, Y - h * 0.45 * s, (big ? 22 : 12) * s, (big ? 40 : 24) * s, e.age * 9 + e.id + 2); flameAt(X + 3 * s, Y - h * 0.82 * s, (big ? 30 : 17) * s, (big ? 50 : 32) * s, e.age * 9 + e.id); }
  if (e.wet > 0 && !wade && e.id % 2) flat(x, P(`M${X + 13 * s} ${Y - h * 0.7 * s} q4 6 0 8 q-4 -2 0 -8Z`), '#9fe0ff');
  if (e.stun > 0 && !(e.ice > 0) && !(e.fly > 0)) for (let i = 0; i < 3; i++) ink(x, star(X + cos(now * 5 + i * 2.1) * 15 * s, Y - (h + 5) * s + sin(now * 5 + i * 2.1) * 4, 5.4 * s), Y1, K, 1.3);
  if (e.dome > 0) { const r = 76 * s, q = Y - 66 * s; x.globalAlpha = 0.92; ink(x, E(X, q, r, r * 1.15), 'rgba(60,220,240,.24)', '#b9f6ff', 4.4); for (let i = 0; i < 5; i++) { const a = i * 1.26 + now * 0.7; line(x, `M${X + cos(a) * r * 0.55} ${q + sin(a) * r * 0.6} l${cos(a) * r * 0.3} ${sin(a) * r * 0.3}`, '#fff', 2.6); } for (let i = 0; i < e.dome; i++) ink(x, E(X + (i - (e.dome - 1) / 2) * 21, Y - (h - 4) * s, 8), C, K, 2.4); }
  if (e.hp < e.max * 0.96 && (big || T.xp >= 3) && !T.boss && !T.rock) { const w = (big ? 50 : 30) * s, q = Y - (h + 7) * s; flat(x, B(X - w / 2 - 2, q - 2, w + 4, 8, 4), K); flat(x, B(X - w / 2, q, max(2, w * e.hp / e.max), 4, 2), '#ff5a48'); }
  x.restore();
}
// is he one of the crowd worth striking right now
const good = (e) => hypot(e.x - S.ripe.x, e.y - S.ripe.y) < S.ripe.r + e.r * 0.6 && (ripe.k === 'ice' ? e.ice > 0 : ripe.k === 'oil' ? e.oil > 0 : e.held > S.t);
function zone(z) {
  const y = z.y || 0, s = sc(y), X = px(z.x || 0, y), Y = sy(y), t = now; x.save(); x.globalAlpha = min(1, z.t * 2);
  if (z.k === 'oil') {
    if (z.band) { const p = new Path2D(), y0 = sy(z.y + z.h), y1 = sy(z.y - z.h); for (let q = -10 - DX; q <= W + 10 + DX; q += 20) p.lineTo(q, y0 + sin(q * 0.06) * 4); for (let q = W + 10 + DX; q >= -10 - DX; q -= 20) p.lineTo(q, y1 + sin(q * 0.05 + 2) * 4); flat(x, p, z.lit ? '#e8502a' : '#3d2b78'); for (let i = 0; i < 9; i++) flat(x, E(24 + i * 43, y0 + 10 + (i * 17) % max(8, y1 - y0 - 14), 12, 3), z.lit ? Y1 : '#8f78d6'); if (z.lit) for (let r = 0; r < 2; r++) for (let i = 0; i <= 10; i++) flameAt((i + r / 2) / 10 * (W + 2 * DX) - DX, (r ? y1 : y0 + 12) - 2, 32 * s, (46 + 10 * sin(t * 9 + i * 2)) * s, t * 8 + i * 1.7 + r); }
    else { flat(x, wob(X, Y, z.r * s, 11, 0.09, z.x, 0.42), z.lit ? '#e8502a' : '#3d2b78'); flat(x, wob(X - 6, Y - 2, z.r * 0.4 * s, 8, 0.1, 2, 0.3), z.lit ? Y1 : '#8f78d6'); if (z.lit) for (let i = 0; i < 3; i++) flameAt(X + (i - 1) * z.r * 0.55 * s, Y + (i % 2) * 5, 20 * s, 32 * s, t * 9 + i * 2); }
  } else if (z.k === 'mire') { // the heavy field lies where the blow went
    const c = 'rgba(110,70,220,.3)', g = z.shape === 'gun' ? strip(atan2(z.y - S.oy, z.x - MID), 30) : z.shape === 'laser' ? band(z.y, 34) : null; if (g) { flat(x, g(1), c); line(x, g(1), 'rgba(190,150,255,.75)', 2.4); } else { flat(x, E(X, Y, z.r * s, z.r * 0.6 * s), c); line(x, E(X, Y, z.r * s, z.r * 0.6 * s), 'rgba(190,150,255,.75)', 2.4); }
    for (let i = 0; i < 9; i++) { const q = (i * 0.37 + t * 0.5) % 1, d = 60 + i * 52, a = atan2(z.y - S.oy, z.x - MID), [u, v] = z.shape === 'laser' ? [20 + i * 44, z.y + sin(i * 4) * 22] : g ? [MID + cos(a) * d + sin(i * 4) * 16, S.oy + sin(a) * d] : [z.x + cos(i * 2.4) * z.r * 0.6, z.y + sin(i * 2.4) * z.r * 0.5], b = sc(v); if (v < LEN) line(x, `M${px(u, v)} ${sy(v) - (1 - q) * 26 * b} v${8 * b}`, `rgba(214,190,255,${sin(q * PI)})`, 3); }
  } else if (z.k === 'blaze') { flat(x, wob(X, Y, z.r * s, 12, 0.07, 1, 0.42), '#e8502a'); flat(x, wob(X, Y, z.r * 0.66 * s, 10, 0.08, 3, 0.4), Y1); for (let i = 0; i < 7; i++) flameAt(X + cos(i * 0.9) * z.r * 0.66 * s, Y + sin(i * 0.9) * z.r * 0.28 * s + 2, 25 * s, (38 + 8 * sin(t * 8 + i)) * s, t * 9 + i * 2); }
  else if (z.k === 'rime') { flat(x, wob(X, Y, z.r * s, 12, 0.06, 2, 0.6), 'rgba(196,236,255,.7)'); line(x, wob(X, Y, z.r * s, 12, 0.06, 2, 0.6), '#fff', 2.4); for (let i = 0; i < 6; i++) turn(x, X + cos(i * 1.05) * z.r * 0.6 * s, Y + sin(i * 1.05) * z.r * 0.34 * s, i, () => flake(x, 9, '#fff')); }
  else if (z.k === 'mine') { flat(x, E(X, Y + 4 * s, 19 * s, 6 * s), 'rgba(20,40,50,.3)'); lay(spr('mine' + (z.big ? 1 : 0), (g) => mine(g, z.big), 80), X, Y, s * (z.big ? 1.05 : 0.86)); if ((t * 1.5 + z.x) % 1 < 0.3) flat(x, E(X, Y - 4 * s, 5 * s), '#fff'); }
  else if (z.k === 'vent') { const u = 1 - z.t / 1.4, r = z.r * s; x.globalAlpha = 1; flat(x, wob(X, Y, r * (0.4 + 0.6 * u), 11, 0.08, z.x, 0.5), `rgba(255,${floor(150 - 70 * u)},40,${0.25 + 0.4 * u})`); line(x, E(X, Y, r, r * 0.5), floor(t * 9) % 2 ? '#fff' : R, 3.4); for (let i = 0; i < 5; i++) { const a = i * 1.26 + z.x; line(x, `M${X} ${Y} L${X + cos(a) * r * 0.4} ${Y + sin(a) * r * 0.24} L${X + cos(a + 0.35) * r * 0.85 * u} ${Y + sin(a + 0.35) * r * 0.42 * u}`, i % 2 ? Y1 : O, 2 + 3 * u); } }
  else if (z.k === 'orb') hole(x, X, Y - 20 * s, z.r * 0.62 * s, t, 0.8, 0);
  else if (z.k === 'hole') { const f = z.fed, r = z.r * 0.74 * s; hole(x, X, Y - 10, r, t, 0.62, f.fire > 0.3); for (let i = 0; i < 10; i++) { const q = 1 - ((i * 0.1 + t * 0.8) % 1), a = i * 2.4 - t * 2; flat(x, E(X + cos(a) * r * 1.5 * q, Y - 10 + sin(a) * r * 0.95 * q, 2.6 * q + 0.6), '#e6dcff'); } if (f.fire > 0.3) for (let i = 0; i < 7; i++) { const q = i * 0.9 - t * 4; flameAt(X + cos(q) * r * 0.8, Y - 6 + sin(q) * r * 0.5, 22 * s, 36 * s, t * 9 + i); } if (f.ice > 0.3) for (let i = 0; i < 5; i++) { const q = i * 1.26 - t * 3; turn(x, X + cos(q) * r * 0.75, Y - 12 + sin(q) * r * 0.46, t, () => flake(x, 10, '#fff')); } if (f.oil > 0.3) for (let i = 0; i < 5; i++) { const q = i * 1.26 - t * 3.4 + 0.5; flat(x, E(X + cos(q) * r * 0.6, Y - 12 + sin(q) * r * 0.38, 7), '#3d2b78'); } }
  else if (z.k === 'sweep') beam(z.x, z.a, z.w * (0.85 + 0.15 * sin(t * 40)));
  else if (z.k === 'spark') { const w = z.wide ? 1.45 : 1, q = Y - 24 * s; flat(x, E(X, q, 25 * s * w), 'rgba(140,110,255,.4)'); ink(x, E(X, q, 15 * s * w), '#fff6b0', '#8f7bf0', 3.4); for (let i = 0; i < 5; i++) { const a = t * 7 + i * 1.26; line(x, `M${X + cos(a) * 16 * s * w} ${q + sin(a) * 16 * s * w} l${cos(a + 0.6) * 10} ${sin(a + 0.6) * 10}`, '#c9bcff', 2.8); } }
  x.restore();
}
function shot(o) {
  const s = sc(o.y), ringed = S.kind === 'ring', near = o.hop ? 0 : ringed ? max(0, 1 - hypot(o.x - MID, o.y - S.oy) / 110) : o.y < 150 ? 1 - max(0, o.y - 40) / 110 : 0, hero = ['gun', 'volley', 'tech', 'leap'].includes(o.src), X = px(o.x, o.y) + near * (hero ? 16 : 0), Y = sy(o.y) - 18 * s - near * (hero ? 38 : o.src === 'drone' ? 30 : 22); x.save(); x.translate(X, Y); x.rotate(Math.atan2(-o.vy, o.vx) + PI / 2); x.scale(s, s);
  if (o.k === 'spit') { x.save(); x.rotate(PI); flameAt(0, 4, 17, 32, now * 12 + o.x); x.restore(); flat(x, E(0, -1, 4.4), '#fff6c8'); } else if (o.k === 'chip') ink(x, P('M0 -10 L4.6 -1 L2 8 H-2 L-4.6 -1Z'), '#d8f3ff', '#4f9fe0', 1.8); else if (o.k === 'ice') { line(x, 'M0 8 V26', 'rgba(216,243,255,.55)', 6); ink(x, P('M0 -17 L7 -3 L3 13 H-3 L-7 -3Z'), '#d8f3ff', '#4f9fe0', 2.2); }
  else { // a bullet carries the way and what the cards of the gun have made of it
    const T = TINT[o.el], w = o.act ? 7 : o.src === 'gun' ? 5.6 : 4, c = T ? T[2] : o.ap && !o.act ? '#22b6d6' : o.boom ? '#ff4d3a' : O, l = o.lance ? 34 : o.hard ? 22 : 11; if (o.act || o.boom || o.lance || T && hero) { x.globalAlpha = 0.5; line(x, `M0 ${l + 1} V${l + 19}`, T ? T[2] : O, w * 0.8); x.globalAlpha = 1; }
    if (o.lance) line(x, `M0 ${l} V-15`, 'rgba(255,255,255,.55)', w + 6); line(x, `M0 ${l} V-10`, c, w + (o.hard ? 2 : 0)); line(x, `M0 ${l - 5} V-9`, T ? T[1] : '#fff6c8', w * 0.46); if (o.boom) flat(x, E(0, -9, 3.4 + o.boom), '#ff4d3a'); } x.restore();
}
function trace(m) { // what a blow leaves on the ground
  const X = px(m.x, m.y), Y = sy(m.y), a = min(1, (26 - m.t) / 8); if (a <= 0) return; x.globalAlpha = a; const im = spr(`mk${m.k}${m.s}`, (g) => { g.translate(0, -26); if (m.k === 'pit') { flat(g, wob(0, 0, 47, 13, 0.11, m.s, 0.5), 'rgba(40,24,40,.4)'); flat(g, wob(0, 0, 38, 12, 0.09, m.s + 1, 0.5), '#8a5a3e'); flat(g, wob(0, 2, 32, 11, 0.08, m.s, 0.5), '#4b2f2b'); flat(g, wob(0, 5, 24, 10, 0.08, m.s + 2, 0.45), '#33201f'); for (let i = 0; i < 9; i++) flat(g, E(cos(i * 0.7) * 44, sin(i * 0.7) * 22, 3 + i % 3), i % 2 ? '#8a5a3e' : '#6b452f'); } else { flat(g, wob(0, 0, 40, 12, 0.16, m.s, 0.46), 'rgba(35,22,40,.32)'); flat(g, wob(0, 1, 24, 10, 0.16, m.s + 1, 0.44), m.k === 'ash' ? '#3a3040' : 'rgba(35,22,40,.4)'); } }, 120); lay(im, X, Y + 26 * m.r / 40 * 0, m.r / 40 * sc(m.y)); x.globalAlpha = 1;
}
// the stars that fly by; at the end of the road they stretch into lines
function stars() {
  const k = S.leap ? min(1, (now - S.leap) * 1.6) : 0, v = 1 + k * 5; S.sail = (S.sail || 0) + (now - (S.sailAt ?? now)) * v; S.sailAt = now;
  for (let i = 0; i < 46; i++) { const q = 0.35 + (i * 0.37 % 1) * 0.9, X = (i * 97.3 % W), Y = ((i * 61.7 + S.sail * 150 * q) % (VH + 60)) - 30, l = (5 + 14 * q) * (1 + k * 9); x.globalAlpha = 0.25 + 0.5 * q; line(x, `M${X} ${Y} v${-l}`, i % 7 ? '#fff' : '#9fd8ff', 1 + q * 1.3); } x.globalAlpha = 1;
}
// the shield over the beacon: thinner with every blow, cracked when little is left; the arc round it tells how much
function dome() {
  const q = S.guard / TUNE.guard, up = min(1, (now - (S.wardUp ?? -9)) * 3), r = DOME * (0.6 + 0.4 * up), a = px(MID + r, S.oy) - MID, b = (sy(S.oy - r) - sy(S.oy + r)) / 2.2, Y = BY - 6; S.wardHit = max(0, (S.wardHit || 0) - 0.06); if (!(q > 0)) {
    const w = min(1, (S.t - S.guardAt) / TUNE.regrow); x.globalAlpha = 0.5; line(x, E(MID, Y, a, b), 'rgba(140,240,255,.35)', 2); const p = new Path2D(); p.ellipse(MID, Y, a, b, 0, -PI / 2, -PI / 2 + TAU * w); line(x, p, '#8ff0ff', 4); x.globalAlpha = 1; return; }
  x.globalAlpha = 0.1 + 0.08 * q + 0.3 * S.wardHit; flat(x, E(MID, Y, a, b), '#6fe0ff'); x.globalAlpha = 0.55 + 0.45 * S.wardHit; line(x, E(MID, Y, a, b), '#2a5f9e', 2); const p = new Path2D(); p.ellipse(MID, Y, a, b, 0, -PI / 2 - PI * q, -PI / 2 + PI * q); line(x, p, S.wardHit > 0.3 ? '#fff' : '#8ff0ff', 5);
  x.globalAlpha = 0.5; const g = new Path2D(); g.ellipse(MID, Y, a * 0.86, b * 0.86, 0, PI * 1.12, PI * 1.38); line(x, g, '#fff', 6); if (q < 0.5) for (const [u, v] of [[0.7, 0.2], [-0.62, 0.5], [0.3, -0.75]].slice(0, q < 0.25 ? 3 : 2)) line(x, `M${MID + a * u} ${Y + b * v} l9 -12 l-6 -9 l12 -10 M${MID + a * u + 3} ${Y + b * v - 21} l-14 -5`, '#fff', 2.4); x.globalAlpha = 1;
}
// the beacon with its light going round, and how it is hurt
function mast() {
  const Y = BY - 12, p = (now * 0.5) % 1; for (const [q, a] of [[p, 0.5], [(p + 0.5) % 1, 0.5]]) { x.globalAlpha = a * (1 - q); line(x, E(MID, BY, 40 + 100 * q, (40 + 100 * q) * 0.5), '#8ff0ff', 4 * (1 - q) + 1); } x.globalAlpha = 0.3 + 0.15 * sin(now * 5); flat(x, E(MID, Y - 112, 34), '#8ff0ff'); x.globalAlpha = 1;
  lay(spr('beacon', (g) => { g.translate(0, 60); beacon(g, 1.8); }, 180), MID, Y - 67); if (S.hurtT > 0) { x.globalAlpha = max(0, S.hurtT) * 0.7; line(x, E(MID, BY + 3, 88, 41), '#ff3b2e', 7); x.globalAlpha = 1; }
}
function ground() {
  for (const m of marks) trace(m); if (S.kind === 'rush') { stars(); return; }
  for (const g of S.grass) { const X = px(g.x, g.y), Y = sy(g.y), r = g.r * sc(g.y), n = 20; if (!g.dry) { x.globalAlpha = min(0.8, g.t / 6); flat(x, wob(X, Y, r * 0.9, 10, 0.08, g.x, 0.42), 'rgba(48,40,60,.5)'); x.globalAlpha = 1; continue; } flat(x, wob(X, Y, r, 11, 0.07, g.x, 0.42), '#d6b04a'); let d = '', d2 = ''; for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt(i / n) * r * 0.88, w = sin(now * 1.6 + i) * 1.6, l = `M${X + cos(a) * q} ${Y + sin(a) * q * 0.4} l${-4 + w} -13 m${4 - w} 13 l${1 + w} -17 m${-1 - w} 17 l${5 + w} -12 `; if (i % 2) d += l; else d2 += l; } line(x, d, '#a87b25', 2.6); line(x, d2, '#ffe07a', 2.2); }
  if (!S.river) return; const a = sy(RIVER.y + RIVER.h), b = sy(RIVER.y - RIVER.h); let d = ''; for (let i = 0; i < 10; i++) { const X = ((i * 47 + now * 16) % 430) - 20; d += `M${X} ${lerp(a, b, 0.25 + (i % 3) * 0.27)} q6 -4 12 0 t12 0 `; } if (S.arena === 'lava') { line(x, d, 'rgba(255,236,130,.85)', 3); for (let i = 0; i < 7; i++) { const u = (now * 0.5 + i * 0.37) % 1; x.globalAlpha = 1 - u; flat(x, E(((i * 61 + floor(now * 0.5 + i * 0.37) * 97) % 390), lerp(a, b, 0.2 + (i % 4) * 0.2) - u * 26, 3.4 * (1 - u) + 0.6), i % 2 ? Y1 : '#ff7a3a'); } x.globalAlpha = 1; } else line(x, d, 'rgba(255,255,255,.7)', 2.4);
  for (const q of S.bridges) {
    const X0 = px(q.x - S.w, RIVER.y), X1 = px(q.x + S.w, RIVER.y), y0 = a - 12, y1 = b + 12, w = X1 - X0; if (q.down) { for (const X of [X0, X1]) line(x, `M${X} ${y0 + 4} v13 M${X} ${y1 - 13} v13`, K, 6); ink(x, B(X0 + 3, y1 - 9, w * 0.3, 7, 2), '#a9b6dc', K, 2); ink(x, B(X1 - 3 - w * 0.22, y0 + 3, w * 0.22, 7, 2), '#a9b6dc', K, 2); continue; }
    lay(spr(`br${S.w}`, (g) => { g.translate(-w / 2, -(y1 - y0)); flat(g, B(2, 6, w, y1 - y0, 4), 'rgba(15,40,80,.35)'); const n = 5, H = (y1 - y0) / n; for (let i = 0; i < n; i++) { ink(g, B(0, i * H, w, H, 2), i % 2 ? '#93a3cc' : '#a9b6dc', K, 1.8); for (let j = 0; j < 4; j++) line(g, `M${w * (0.2 + j * 0.2) - 4} ${i * H + H * 0.68} l8 ${-H * 0.36}`, '#7384b3', 2); } line(g, `M0 0 H${w} V${y1 - y0} H0Z`, K, 2.8); for (const X of [0, w]) { line(g, `M${X} -9 V${y1 - y0 + 3}`, K, 9); line(g, `M${X} -8 V${y1 - y0 + 2}`, Y1, 4.4); for (let y = -4; y < y1 - y0; y += 9) line(g, `M${X - 2.2} ${y + 3} l4.4 -3`, K, 2.4); } }, 240), (X0 + X1) / 2, y1);
    if (q.hp < 3) line(x, `M${X0 + 14} ${y0 + 4} l9 13 l-6 10 l11 12`, K, 3);
  }
}
const flash = (X, Y, r, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); flat(x, star(0, -r * 0.4, r * 1.25, 7, 0.42, now * 30), O); flat(x, star(0, -r * 0.4, r * 0.85, 7, 0.45, now * 23), Y1); flat(x, E(0, -r * 0.3, r * 0.36), '#fff'); x.restore(); };
const HK = 0.86;
function gunner(h) {
  if (h.out) { x.globalAlpha = 0.5 + 0.3 * sin(now * 6); line(x, E(h.x, BY + 3, 30, 7), Y1, 3); x.globalAlpha = 1; return; }   // his place waits for him
  const lv = S.deck.lv, Y = BY + 3, burst = h.burst > S.t, el = S.deck.way || '', kick = burst ? sin(now * 90) * 2.4 : h.atk > 0.5 ? sin(now * 70) * 1.2 + 1.2 : 0, k = 1 + 0.015 * sin(now * 3), pod = floor(S.charge);
  const o = { el, top: lv('way.' + el) > 2 ? 1 : 0, gold: S.deck.top ? 1 : 0, pod, nuke: lv('rocket.nuke'), quick: lv('hero.quick') ? 1 : 0 }, w = { el, twin: lv('gun.twin'), spin: lv('gun.spin'), pierce: lv('gun.pierce'), boom: lv('gun.boom'), bounce: lv('gun.bounce') ? 1 : 0, crit: lv('gun.crit') ? 1 : 0, gold: S.deck.has('gold.gun') ? 1 : 0, hot: burst ? 1 : 0 };
  const k0 = h.k, body = { gun: o, tech: { el, top: o.top, gold: o.gold, pod: min(1, pod), big: S.deck.spec === 'fort' ? 1 : 0, quick: o.quick }, leap: { el, top: o.top, gold: o.gold, jet: min(1, pod), quick: o.quick, ram: S.deck.spec === 'ram' ? 1 : 0, ward: S.deck.spec === 'ward' ? 1 : 0 } }[k0], arm = { gun: w, tech: { el }, leap: { el, shot: lv('leap.shot') } }[k0];
  S.kick = max(0, (S.kick || 0) - 0.06); flat(x, E(h.x, Y, 30, 6), 'rgba(20,24,60,.32)'); if (pod && k0 === 'gun') { x.globalAlpha = 0.35 + 0.25 * sin(now * 6); flat(x, E(h.x - 26, Y - 92, 30), '#ffcf6a'); x.globalAlpha = 1; }
  // he turns to where he shoots, or the gun would hide his face; not more often than twice a second
  let off = PI / 2 - h.a; if (off > PI) off -= TAU; const low = S.kind === 'ring' ? 2.7 : 0.8; if (off < -0.12 !== !!S.turned && Math.abs(off) > 0.12 && !(S.t < S.turnAt)) { S.turned = off < 0 ? 1 : 0; S.turnAt = S.t + 0.5; } const side = S.turned ? -1 : 1;
  x.save(); x.translate(h.x, 0); x.scale(side, 1); x.translate(-h.x, 0);
  lay(spr('h' + k0 + Object.values(body).join(), (g) => MEN[k0](g, body), 250), h.x - 4, Y + S.kick * 5, HK * (1 + S.kick * 0.04), k * (1 - S.kick * 0.08));
  const a = min(low, max(-0.3, off * side)) * 0.9 + 0.08, X1 = h.x - 4 + (21 + max(0, -a) * 24) * HK, Y1b = Y - (31 - max(0, -a) * 10) * HK + kick + S.kick * 4; x.save(); x.translate(X1, Y1b); x.rotate(a); const im = spr('arm' + k0 + Object.values(arm).join(), (g) => { g.translate(0, -40); HERO[k0](g, arm); }, 170); x.drawImage(im.c, -im.box / 2 * HK * 1.12, (-im.box + 24 + 40) * HK * 1.12 + kick, im.box * HK * 1.12, im.box * HK * 1.12); if (h.atk > 0.55 || burst) flash(0, (k0 === 'gun' ? -62 : -46) * HK * 1.12, burst ? 22 : k0 === 'leap' ? 24 : 13); x.restore(); x.restore();
}
// the Trooper away from the ship: in the air on fire, then with his fists among them
function trooper(h) {
  const u = h.out, s = sc(u.y), go = u.phase !== 'stay', q = u.phase === 'go' ? min(1, u.t / 0.38) : min(1, u.t / 0.42), up = go ? sin(q * PI) * 86 + (u.y < 70 && S.kind !== 'ring' ? 20 : 0) : 0, X = px(u.x, u.y), Y = sy(u.y), lv = S.deck.lv, el = S.deck.way || '', left = cos(u.a ?? 0) < 0;
  const o = { el, top: lv('way.' + el) > 2 ? 1 : 0, gold: S.deck.top ? 1 : 0, pose: go ? 1 : h.atk > 0.25 ? (left ? 2 : 3) : u.hits % 2 ? 2 : 3, jet: 0, quick: 0, ram: S.deck.spec === 'ram' ? 1 : 0, ward: S.deck.spec === 'ward' ? 1 : 0 }, z = 0.7 * s * (1 + (go ? 0.25 * sin(q * PI) : 0));
  flat(x, E(X, Y + 1, 24 * s, 7 * s), 'rgba(15,40,60,.35)'); if (!go) { const w = min(1, max(0, (u.till - u.t) / max(0.1, u.till))); if (o.ward) { const r = px(u.x + 138, u.y) - X; x.globalAlpha = 0.16 + 0.05 * sin(now * 6); flat(x, E(X, Y, r, r * 0.62), Y1); x.globalAlpha = 0.7; line(x, E(X, Y, r, r * 0.62), Y1, 2.6); x.globalAlpha = 1; } const p = new Path2D(); p.ellipse(X, Y, 34 * s, 14 * s, 0, -PI / 2, -PI / 2 + TAU * w); line(x, E(X, Y, 34 * s, 14 * s), 'rgba(20,24,60,.35)', 6); line(x, p, u.held > 20 ? O : '#fff', 3.6); }
  lay(spr('hl' + Object.values(o).join(), (g) => MEN.leap(g, o), 250), X + (go ? 0 : (left ? -5 : 5) * h.atk * s), Y - (go ? 0 : abs(sin(now * 11)) * 3 * s), z, 1, go ? (u.phase === 'go' ? (u.tx - u.x0) : MID - u.x0) * 0.0022 : 0, up);
}
// the Mechanic's turrets, and the arcs between them
function sentry(p) {
  const s = sc(p.y), X = px(p.x, p.y), Y = sy(p.y), hot = S.racing(p), cold = !hot && p.cool > S.t, age = S.t - p.born, pop = min(1, 0.5 + age * 4), lv = S.deck.lv, z = s * (p.big ? 1.15 : 0.84) * (pop + (age < 0.3 ? sin(age / 0.3 * PI) * 0.12 : 0)), a = floor((PI / 2 - p.a) / TAU * 32 + 0.5) / 32 * TAU, o = { el: S.deck.way || '', big: p.big ? 1 : 0, boom: lv('post.boom'), pierce: lv('post.pierce'), hot: hot ? 1 : 0, cold: cold ? 1 : 0 };
  if (age < 1.3) { const f = S.span(); x.globalAlpha = min(1, 1.3 - age) * 0.55; x.setLineDash([10, 9]); line(x, E(X, Y, px(p.x + f, p.y) - X, (sy(p.y - f * 0.9) - sy(p.y + f * 0.9)) / 2), '#fff', 3); x.setLineDash([]); x.globalAlpha = 1; }
  flat(x, E(X, Y + 1, 25 * z, 8 * z), 'rgba(15,40,60,.32)'); if (hot) flameAt(X, Y - 2, 40 * z, 62 * z, now * 12 + p.id); else if (S.charge >= 1 && S.e.reduce((n, e) => n + (!e.dead && !(e.come > 0) && hypot(e.x - p.x, e.y - p.y) < 120 ? 1 : 0), 0) > 5) { x.globalAlpha = 0.55 + 0.4 * sin(now * 9); line(x, E(X, Y, 34 * z, 14 * z), Y1, 4); x.globalAlpha = 1; }
  lay(spr('pt' + a.toFixed(2) + Object.values(o).join(), (g) => post(g, a, o), 150, cold ? 'rgba(70,74,120,.45)' : ''), X, Y + p.atk * 2 * s, z); if (p.atk > 0.6) flash(X + sin(a) * 44 * z, Y - (34 + cos(a) * 44) * z, (hot ? 13 : 9) * s * (p.big ? 1.5 : 1), a);
  if (cold) for (let i = 0; i < 3; i++) { const u = (now * 0.9 + i / 3) % 1; x.globalAlpha = 0.6 * (1 - u); flat(x, E(X + sin(i * 2 + u * 3) * 8 * s, Y - (46 + u * 34) * z, (4 + 7 * u) * s), '#e9edfa'); x.globalAlpha = 1; }
}
function arcs() {
  for (const [a, b] of S.wires()) { const X0 = px(a.x, a.y), Y0 = sy(a.y) - 26 * sc(a.y), X1 = px(b.x, b.y), Y1b = sy(b.y) - 26 * sc(b.y), p = new Path2D(), n = 9; p.moveTo(X0, Y0); for (let i = 1; i < n; i++) p.lineTo(lerp(X0, X1, i / n) + sin(i * 5 + floor(now * 22) * 1.7) * 6, lerp(Y0, Y1b, i / n) + cos(i * 7 + floor(now * 22) * 2.3) * 6); p.lineTo(X1, Y1b); line(x, p, 'rgba(140,110,255,.45)', 13); line(x, p, '#9d86ff', 5); line(x, p, '#fff', 2.2); }
}
// under him on the hull: how soon the rocket is ready; those in store load on the ring behind it, a second and a third
function gauge() {
  const X = MID, Y = BY + 34, on = S.charge >= 1, r = 17, q = on ? 1 + 0.07 * sin(now * 7) : 1, full = S.full(), two = full > 1; x.save(); x.translate(X, Y); x.scale(q, q); if (two) flat(x, E(0, 0, r + 10), K); flat(x, E(0, 0, r + 5), K); flat(x, E(0, 0, r), on ? '#ffd85a' : '#55608f'); if (!on) { const p = new Path2D(); p.moveTo(0, 0); p.arc(0, 0, r, -PI / 2, -PI / 2 + TAU * S.charge); p.closePath(); flat(x, p, '#8f9cc8'); }
  x.globalAlpha = on ? 1 : 0.62; const ic = { gun: 'rocket', tech: 'post', leap: 'jump' }[S.hero.k], im = spr('ic' + ic, (g) => { g.translate(0, -26); ICON[ic](g); }, 100); x.drawImage(im.c, -im.box / 2 * 0.72, (-im.box + 24 + 26) * 0.72, im.box * 0.72, im.box * 0.72); x.globalAlpha = 1; line(x, E(0, 0, r + 2.5), on ? '#fff' : '#2b2d4a', on ? 2.4 : 1);
  if (two && S.charge > 1) { const part = (u, c) => { const p = new Path2D(); p.arc(0, 0, r + 7, -PI / 2, -PI / 2 + TAU * min(1, u)); line(x, p, c, 4); }; part(S.charge - 1, S.charge >= 2 ? '#ff7a3a' : '#ffd85a'); if (S.charge > 2) part(S.charge - 2, '#e2305a'); } x.restore();
}
const HUSH = 'rgba(52,44,86,.62)', still = (X, Y) => { if (floor(now * 7 + X) % 3) return; line(x, `M${X - 10} ${Y - 44} l7 -6 l3 8 l8 -7`, '#c9bcff', 2.8); };
function mate(h) {
  const hush = S.t < S.mute ? HUSH : '', m = MEN[h.k], big = S.deck.lv(`side.${h.k}`) > 2 || CARDS[S.deck.top]?.side === h.k ? 1 : 0, Y = BY + 1, pop = min(1, (S.t - h.since) * 3 + 0.4), ph = h.k === 'void' ? floor(now * 12) % 12 : 0; flat(x, E(h.x, Y, 23, 5), 'rgba(20,24,60,.3)');
  if (h.k === 'turret') { const a = PI / 2 - (h.a ?? PI / 2), hot = h.hot > S.t; lay(spr(`tt${big}${floor(a * 9)}`, (g) => m(g, big, floor(a * 9) / 9), 150, hush), h.x, Y, 0.86 * pop); if (h.atk > 0.7) flash(h.x + sin(a) * 38, Y - 32 - cos(a) * 38, hot ? 15 : 10, a); if (hot) flameAt(h.x, Y - 36, 22, 34, now * 10); }
  else lay(spr('m' + h.k + big + ph, (g) => m(g, big, 0.4 + ph * PI / 30), 150, hush), h.x - (h.k === 'frost' ? 5 : 0), Y + h.atk * 3, 0.82 * pop, h.k === 'oil' || h.k === 'frost' ? 1 - h.atk * 0.09 : 1);
  if (hush) still(h.x, Y);
  if (h.k === 'coil' && h.atk > 0.4) for (const s of [-1, 1]) line(x, `M${h.x + s * 11} ${Y - 62} l${s * 9} -7 l${s * -4} -5 l${s * 10} -8`, '#fff', 3.2); if (h.k === 'pylon' && h.atk > 0.2) { flat(x, E(h.x, Y - 52, 22 * h.atk), 'rgba(159,246,255,.6)'); flat(x, E(h.x, Y - 52, 10 * h.atk), '#fff'); }
}
const LOOK = { fire: 'dfire', ice: 'dice', volt: 'dvolt' };
function copter(d) {
  if (d.gone > 0) return; const n = LOOK[S.way] || 'drone', s = spr(n, MEN[n], 90, S.t < S.mute ? HUSH : ''), pop = min(1, (S.t - d.since) * 2.2), X = d.x + sin(now * 1.7 + d.i * 2) * 4, Y = BY - (d.i > 1 ? 78 : 40) + sin(now * 3.1 + d.i) * 3 - (1 - pop) * 90;
  if (d.dive) { const u = min(1, d.dive.t / 0.5), q = u * u, A = px(d.dive.x, d.dive.y), C2 = sy(d.dive.y); turn(x, lerp(X, A, q), lerp(Y, C2, q) - sin(u * PI) * 26, (A - X) * 0.004 * u, () => { flameAt(0, 6, 15, 26, now * 12); lay(s, 0, 0, 1); }, lerp(1, sc(d.dive.y), q) * 1.15); return; }
  flat(x, E(d.x, BY - 2, 12, 3), 'rgba(20,24,60,.2)'); lay(s, X, Y + d.atk * 3, 1.05, 1, sin(now * 1.7 + d.i * 2) * 0.08); if (d.atk > 0.6) flash(X, Y - 36, 8);
}
export function scene(battle) { S = battle; fx = []; marks = []; shake = 0; V0.stop = 0; ripe.on = 0; if (cv) { if (DX || S.kind === 'ring') frame(); paint(); } }
export function tell(e) { const f = EV[e.type]; if (f) f(e.type === 'plate' || e.type === 'arrive' ? { ...e, kind: e.k } : { ...e }); }
const LOW = ['oil', 'rime', 'hole', 'vent'];   // they lie on the ground, under everybody
export function draw(dt) {
  now += dt; frames++; shake = max(0, shake - dt * 26); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(bg, 0, 0); x.setTransform(U(), 0, 0, U(), DX * U(), 0); if (!S) return;
  const q = shake > 0.3 ? shake * 0.5 : 0; if (q) x.translate(sin(now * 71) * q, cos(now * 57) * q);
  // the light on a crowd worth striking goes on for a moment only: a hint, not a lamp
  if (S.ripe) { if (ripe.k !== S.ripe.k || now - ripe.seen > 0.6) { ripe.t = now; ripe.k = S.ripe.k; } ripe.seen = now; ripe.on = now - ripe.t < 2.4; } else ripe.on = 0;
  ground(); for (const z of S.zones) if (LOW.includes(z.k)) zone(z); for (const m of marks) m.t += dt; marks = marks.filter((m) => m.t < 26);
  const l = []; for (const z of S.zones) if (!LOW.includes(z.k) && z.k !== 'hail' && z.k !== 'sweep') l.push([z.y, () => zone(z)]); for (const e of S.e) if (!e.dead && e.y < TOP + 14) l.push([e.y, () => foe(e)]);
  for (const p of S.posts) l.push([p.y, () => sentry(p)]); if (S.posts.length > 1) l.push([-1e3, arcs]); if (S.hero.out) l.push([S.hero.out.y - 2, () => trooper(S.hero)]);
  for (const p of S.props) if (!p.gone) l.push([p.y, () => { const X = px(p.x, p.y), f = min(1, (S.t - p.born) / 1.1), g = sy(p.y), Y = g - (1 - f) ** 1.5 * 260; flat(x, E(X, g + 1, 15 * f, 4.6 * f), 'rgba(15,40,60,.28)'); if (f < 1) { ink(x, P(`M${X - 24} ${Y - 52} Q${X} ${Y - 92} ${X + 24} ${Y - 52} Q${X} ${Y - 62} ${X - 24} ${Y - 52}Z`), '#fff', K, 2.4); line(x, `M${X - 22} ${Y - 53} L${X} ${Y - 26} L${X + 22} ${Y - 53}`, K, 1.8); } lay(spr('keg', keg, 90), X, Y, sc(p.y) * 1.05); }]);
  for (const f of fx) { f.t += dt; if (f.k === 'dead' || f.k === 'clod' || f.k === 'gate') l.push([f.k === 'gate' ? f.y + 60 : f.y + 1, () => f.t < f.life && effect(f)]); } fx = fx.filter((f) => f.t < f.life); if (S.kind === 'ring') l.push([S.oy + 12, mast], [S.oy, () => { gauge(); S.sides.forEach((h) => h && mate(h)); gunner(S.hero); }], [S.oy - 113, dome]); l.sort((a, b) => b[0] - a[0]); for (const [, f] of l) f();
  if (S.kind !== 'ring') x.drawImage(fg, 0, 0, W, VH); if (S.kind === 'rush') for (const X of [MID - 83, MID + 83]) turn(x, X, WY + 62, PI, () => flameAt(0, 0, 24, 40 + 10 * sin(now * 20 + X) + (S.leap ? 60 : 0), now * 14 + X)); if (S.hurtT > 0) { S.hurtT -= dt * 4; x.globalAlpha = max(0, S.hurtT) * 0.6; if (S.kind !== 'ring') line(x, `M0 ${WY + 4} H${W}`, '#ff3b2e', 9); x.globalAlpha = 1; }
  if (S.river && many('smoke') < 5 && random() < dt * 3.4) add('smoke', 2.4, { x: 0, y: 0 }); if (S.kind !== 'ring') { gauge(); S.sides.forEach((h) => h && mate(h)); } for (const s of S.shots) shot(s); if (S.kind !== 'ring') gunner(S.hero); S.drones.forEach(copter); for (const z of S.zones) if (z.k === 'sweep') zone(z); for (const f of fx) if (f.k !== 'dead' && f.k !== 'clod' && f.k !== 'gate') effect(f);
  if (S.cry) { // what has just been built, in big letters
    const c = S.cry, u = (c.t += dt) / 1.7; if (u >= 1) S.cry = null; else { x.font = '900 40px Nunito, sans-serif'; const n = min(c.gold ? 46 : 36, 40 * (W - 50) / max(1, x.measureText(c.s).width)); x.globalAlpha = min(1, 4 - 4 * u); turn(x, MID, sy(235) - u * 14, 0, () => { if (c.gold) for (let i = 0; i < 12; i++) turn(x, 0, 0, i * PI / 6 + now * 0.5, () => flat(x, P('M-4 -30 L-12 -150 H12 L4 -30Z'), 'rgba(255,215,80,.35)')); label(c.s, 0, 0, n, c.gold ? Y1 : '#fff', 9); }, u < 0.1 ? 0.4 + u * 7 : 1.1 - min(0.1, (u - 0.1) * 0.8)); x.globalAlpha = 1; } }
  if (S.praise) { const p = S.praise; p.t += dt; const u = p.t / 1.3; if (u >= 1) S.praise = null; else { x.globalAlpha = min(1, 3 - 3 * u); turn(x, MID, sy(170) - u * 18, -0.05, () => label(`×${p.n}`, 0, 0, 44, p.n > 11 ? '#ffb13d' : Y1, 9), u < 0.12 ? 0.5 + u * 5.4 : 1.15 - min(0.15, (u - 0.12) * 0.9)); x.globalAlpha = 1; } }
}
