// The place: a meadow of another planet under open space, down to the ship that has crashed here. The ship lies across the bottom and is the wall. Both are drawn once and kept as pictures.
import { E, B, P, flat, line, wob, star, turn, both, rnd, sin, cos, abs, PI } from './pen.js';
import { W, LEN, RIVER, MID, ROADS } from './battle.js';
import { K, R, O, Y1, C } from './foes.js';
const grad = (g, x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
const glow = (g, x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
export function sky(g, top) {
  const r = rnd(5); g.fillStyle = grad(g, 0, 0, 0, top + 10, '#1a1747', '#33277a', '#6b3f9e'); g.fillRect(0, 0, W, top + 20); glow(g, 90, top * 0.5, 120, 'rgba(255,90,170,.28)'); glow(g, 300, top * 0.35, 130, 'rgba(70,150,255,.3)');
  for (let i = 0; i < 70; i++) { const y = r() * top, q = 0.5 + r() * 1.1; g.globalAlpha = 0.4 + r() * 0.6; flat(g, E(r() * W, y, q), '#fff'); } g.globalAlpha = 1; for (const [x, y] of [[150, 0.3], [232, 0.62], [28, 0.72]]) flat(g, star(x, top * y, 4.5, 4, 0.22), '#fff');
  const Y = top * 0.44; turn(g, 333, Y, -0.35, () => { line(g, 'M-24 -3 Q-44 6 -33 9 Q0 14 33 2 Q44 -5 23 -5', '#b98a5a', 5); both(g, E(0, 0, 22), '#ffb765', '#5a2f6e', 2, 2.4); g.save(); g.clip(E(0, 0, 21)); for (const [y, c] of [[-9, '#ffd194'], [2, '#ef9550'], [11, '#ffd194']]) line(g, `M-24 ${y} Q0 ${y + 6} 24 ${y}`, c, 3.4); g.restore(); line(g, 'M-33 9 Q0 16 34 1', '#ffe3b0', 4); });
  both(g, E(54, top * 0.36, 11), '#9fc4ff', '#3a2f7a', 1.8, 2); flat(g, E(51, top * 0.34, 2.6), 'rgba(40,50,130,.3)'); flat(g, E(58, top * 0.43, 1.8), 'rgba(40,50,130,.3)');
  for (const [d, c] of [[[0, 26, 40, 12, 80, 27, 130, 8, 175, 25, 230, 11, 280, 28, 330, 9, 390, 24], '#4b3a8f'], [[0, 12, 55, 22, 100, 9, 160, 17, 215, 6, 262, 19, 320, 7, 390, 16], '#3b5f94']]) { let s = `M0 ${top + 12}`; for (let i = 0; i < d.length; i += 2) s += ` L${d[i]} ${top - d[i + 1]}`; flat(g, P(`${s} V${top + 12}Z`), c); }
}
// the colours of the arenas: the ground, its spots, pits, bare earth, blades, what grows at the sides, the river and its banks, the soil under the ship
const LAND = {
  valley: { ground: ['#3f9a8b', '#55b07f', '#6cc079'], rim: '#8fe0b8', spots: ['rgba(30,120,110,.16)', 'rgba(170,240,150,.17)'], pit: ['rgba(170,245,170,.3)', 'rgba(24,104,100,.3)', 'rgba(40,130,112,.45)'], bare: ['rgba(40,120,96,.45)', '#c99f68', '#ddb67d'], grit: ['#b58450', '#f0d3a0'], blade: ['#3d9579', '#8edb97'], rock: ['#8f9ac2', '#7480a8'], gem: ['#9f7bf0', '#c59bff', '#b18bff'], bank: ['#2f8573', '#caa06a', '#2c6fb5'], river: ['#2f7fd0', '#46b6ea'], shore: 'rgba(255,255,255,.35)', soil: ['#4d9f6c', '#7a5238', '#8f6142', '#5e3d2a', '#b98a5e'] },
  ice: { ground: ['#6d9bcc', '#92bbe1', '#aed0ec'], rim: '#f4fbff', spots: ['rgba(70,110,180,.14)', 'rgba(255,255,255,.24)'], pit: ['rgba(255,255,255,.4)', 'rgba(70,110,175,.24)', 'rgba(100,145,200,.35)'], bare: ['rgba(80,115,170,.4)', '#8ea9cb', '#a5bddb'], grit: ['#6f8ab0', '#eef7ff'], blade: ['#6f97c6', '#eef8ff'], rock: ['#8ea3c8', '#6f85ae'], gem: ['#5ac8f2', '#a5ecff', '#7edcff'], bank: ['#6c93c0', '#eef8ff', '#5f97d0'], river: ['#7cc8ee', '#bdeafb'], shore: 'rgba(255,255,255,.95)', soil: ['#a9cbe8', '#66779a', '#7d90b3', '#4f5f80', '#c4d6ea'] },
  swamp: { ground: ['#3b5048', '#536a4c', '#6b7f4e'], rim: '#a9bd6c', spots: ['rgba(16,40,44,.24)', 'rgba(200,220,90,.12)'], pit: ['rgba(190,215,110,.2)', 'rgba(24,44,48,.4)', 'rgba(60,96,84,.6)'], bare: ['rgba(34,34,30,.45)', '#776646', '#8f7d57'], grit: ['#56482f', '#b8a675'], blade: ['#2f4c3a', '#a9bf5c'], rock: ['#77836f', '#5a6759'], gem: ['#a6cf48', '#dff27c', '#c4e25c'], bank: ['#26352e', '#50442c', '#1b1630'], river: ['#2b2150', '#4b3678'], shore: 'rgba(180,150,245,.55)', soil: ['#536a4c', '#47392a', '#5b4b35', '#30271c', '#85734f'] },
  lava: { ground: ['#3b2d55', '#54385a', '#6b4458'], rim: '#a0688a', spots: ['rgba(30,16,50,.2)', 'rgba(255,130,90,.1)'], pit: ['rgba(255,150,110,.16)', 'rgba(36,20,50,.36)', 'rgba(28,16,42,.45)'], bare: ['rgba(40,22,50,.45)', '#7d5a68', '#94707a'], grit: ['#5c3d50', '#b58f94'], blade: ['#3a2748', '#8a5c70'], rock: ['#5f5078', '#4a3d62'], gem: ['#ff7a4a', '#ffb060', '#ff9350'], bank: ['#2c1c3c', '#472a42', '#8a2320'], river: ['#e8451f', '#ff9a2e'], shore: 'rgba(255,240,150,.75)', soil: ['#54385a', '#402a3e', '#553850', '#2c1c30', '#8a6478'] },
};
// open space, for the ship in flight: clouds of light from edge to edge; the stars fly by themselves (view.js)
function deep(g, VH) {
  g.fillStyle = grad(g, 0, 0, 0, VH, '#17123f', '#2a1f66', '#3d2a7c', '#231a58'); g.fillRect(0, 0, W, VH + 4);
  for (const [x, y, q, c] of [[70, 0.2, 190, 'rgba(255,90,170,.26)'], [330, 0.36, 210, 'rgba(70,150,255,.27)'], [110, 0.62, 200, 'rgba(110,90,255,.3)'], [320, 0.82, 190, 'rgba(255,120,120,.2)']]) glow(g, x, VH * y, q, c);
  const r = rnd(9); for (let i = 0; i < 130; i++) { g.globalAlpha = 0.25 + r() * 0.5; flat(g, E(r() * W, r() * VH, 0.5 + r()), '#fff'); } g.globalAlpha = 1;
}
// the ground round the beacon: trodden bare, with a plate of metal in the middle for those who hold it
function yard(g, L, sy, px, sc, y) {
  const X = MID, Y = sy(y), s = sc(y); for (const [q, c] of [[1.12, L.bare[0]], [1, L.bare[1]], [0.76, L.bare[2]]]) flat(g, wob(X, Y, 142 * s * q, 16, 0.07, 3, 0.62), c);
  flat(g, E(X, Y + 9, 96 * s, 46 * s), 'rgba(20,30,60,.3)'); both(g, E(X, Y + 3, 93 * s, 43 * s), '#8391bb', K, 3.2, 1.2); flat(g, E(X, Y, 82 * s, 36 * s), '#a9b6dc'); line(g, E(X, Y, 64 * s, 27 * s), '#7384b3', 2.4);
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; flat(g, E(X + cos(a) * 87 * s, Y + 2 + sin(a) * 39 * s, 3), i % 2 ? Y1 : '#5d6f9c'); }
}
// a road of a raid, from edge to edge, with ruts
function road(g, L, sy, sc, v) {
  const s = sc(v), e = (d, k) => { const l = []; for (let X = -10; X <= W + 10; X += 14) l.push(`${X} ${sy(v + d) + sin(X * 0.045 + v + d) * 2.4}`); return (k ? l.reverse() : l).join(' L'); }, band = (d, c) => flat(g, P(`M${e(d)} L${e(-d, 1)}Z`), c); band(29, L.bare[0]); band(25, L.bare[1]); band(16, L.bare[2]);
  for (const d of [-9, 9]) line(g, `M${e(d)}`, L.bare[0], 3.4 * s); for (let i = 0; i < 22; i++) flat(g, E((i * 71 + v) % W, sy(v + ((i * 13) % 40) - 20), (2 + i % 3) * s, (1.2 + i % 2) * s), L.grit[i % 2]);
}
export function place(g, m, sy, px, sc, VH, D = 0) {   // D: how much wider than the ship's field it is, on each side
  if (m?.arena === 'space') { deep(g, VH); return; }
  const L = LAND[m?.arena] || LAND.valley, lava = L === LAND.lava, ice = L === LAND.ice, wet = L === LAND.swamp, bald = lava || ice || wet, LO = m?.box?.b ?? 0, HI = m?.box?.t ?? LEN, WD = W + 2 * D, top = sy(HI) - 4, r = rnd(8), q = WD / W; g.save(); g.translate(-D, 0); g.scale(q, q); sky(g, top / q); g.restore(); g.fillStyle = grad(g, 0, top, 0, VH, ...L.ground); g.fillRect(-D, top, WD, VH); line(g, `M${-D} ${top + 1} H${W + D}`, L.rim, 2.4);
  if (!m) return; const spot = (x, y, q, c, k = 0.42) => flat(g, wob(px(x, y), sy(y), q * sc(y), 11, 0.1, x + y, k), c);
  for (let i = 0; i < 26; i++) spot(r() * WD - D, LO + r() * (HI - LO - 20), 26 + r() * 46, L.spots[+!(i % 2)]);
  // old pits of falling stars, large and soft: the shape of the ground, in its own colour
  for (const [x, y, q] of [[88, 505, 50], [316, 412, 56], [70, 240, 46], [226, 175, 62], [340, 95, 48], [120, 62, 44]]) { const X = px(x, y), Y = sy(y), k = q * sc(y); flat(g, wob(X, Y, k * 1.12, 12, 0.05, x, 0.44), L.pit[0]); flat(g, wob(X, Y + 1, k, 12, 0.05, x, 0.42), L.pit[1]); flat(g, wob(X, Y + 4 * sc(y), k * 0.84, 12, 0.05, x, 0.4), L.pit[2]); }
  // bare earth only where everybody has to go: before and behind a bridge
  const bare = (x, y) => m.bridges.some((b) => Math.hypot((x - b.x) / (m.w * 1.15), (y - RIVER.y) / 84) < 1);
  for (const b of m.bridges) for (const [q, c] of [[1.12, L.bare[0]], [1, L.bare[1]], [0.78, L.bare[2]]]) { const Y = sy(RIVER.y), h = (sy(RIVER.y - 84) - sy(RIVER.y + 84)) / 2; flat(g, wob(px(b.x, RIVER.y), Y, m.w * 1.1 * q, 14, 0.08, b.x, h / (m.w * 1.1)), c); }
  const dry = m.kind === 'ring', raid = m.kind === 'raid', free = (y) => (raid ? !ROADS.some((v) => abs(y - v) < 27) : dry || abs(y - RIVER.y) > 40); if (dry) yard(g, L, sy, px, sc, m.oy); if (raid) for (const v of ROADS) road(g, L, sy, sc, v);
  for (let i = 0; i < 520; i++) { const y = LO + r() * (HI - LO - 4), x = r() * WD - D, q = r(); if (!free(y) || dry && Math.hypot(x - MID, (y - m.oy) * 0.8) < 108) continue; const X = px(x, y), Y = sy(y), s = sc(y); if (bare(x, y)) { if (q < 0.4) flat(g, E(X, Y, (1 + q * 5) * s, (0.8 + q * 2.4) * s), L.grit[q < 0.2 ? 0 : 1]); } else if (lava) { if (q < 0.45) line(g, `M${X} ${Y} l${7 * s} ${-3 * s} l${6 * s} ${3 * s} l${8 * s} ${-2 * s}`, q < 0.07 ? '#ff8a3c' : L.blade[q < 0.3 ? 0 : 1], (q < 0.07 ? 2.2 : 1.5) * s); } else line(g, `M${X} ${Y} l${-3 * s} ${-6 * s} M${X} ${Y} l${0.6 * s} ${-8 * s} M${X} ${Y} l${3.4 * s} ${-5.4 * s}`, L.blade[q < 0.5 ? 0 : 1], 1.6 * s); }
  // flowers and pebbles here and there; what stands tall frames the field and leaves its middle to the battle
  for (let i = 0; i < 16; i++) { const y = LO + 20 + r() * (HI - LO - 50), x = 40 - D + r() * (310 + 2 * D); if (!free(y) || bare(x, y) || dry && Math.hypot(x - MID, y - m.oy) < 130) continue; const X = px(x, y), Y = sy(y), s = sc(y); if (i % 3 && !bald) for (let t = 0; t < 5; t++) flat(g, E(X + cos(t * 1.26) * 3 * s, Y + sin(t * 1.26) * 2.6 * s, 2.2 * s), i % 2 ? '#fff' : '#ffb9e0'); else { flat(g, E(X, Y, 4 * s, 2.6 * s), bald ? L.rock[0] : '#7f8bb0'); continue; } flat(g, E(X, Y, 1.7 * s), Y1); }
  const tall = []; for (const side of [0, 1]) for (let y = HI - 34; y > LO + 70; y -= 30 + r() * 84) if (free(y)) tall.push([side ? W + D - 1 - r() * 13 : 1 - D + r() * 13, y]); tall.sort((a, b) => b[1] - a[1]); let n = 0;
  for (const [x, y] of tall) {
    const X = px(x, y) + (x < MID ? -1 : 1) * (1 - sc(y)) * 70, Y = sy(y), s = sc(y) * (0.86 + r() * 0.5), q = n++ % 4; g.save(); g.translate(X, Y); g.scale(s, s); flat(g, E(1, 1, 16, 5), 'rgba(20,60,70,.26)');
    if (q === 0) { both(g, wob(0, -7, 15, 7, 0.12, y, 0.8), L.rock[0], K, 2.2, 1.6); both(g, wob(14, -3, 8, 7, 0.1, y, 0.7), L.rock[1], K, 2); }
    else if (q === 2) for (const [a, h, w, d, c] of [[-8, 24, 6, -0.3, L.gem[0]], [8, 20, 5.4, 0.32, L.gem[1]], [0, 36, 7.5, 0.03, L.gem[2]]]) turn(g, a, 2, d, () => { both(g, P(`M${-w} 0 L${-w} ${-h * 0.72} L0 ${-h} L${w} ${-h * 0.72} L${w} 0 Q0 4 ${-w} 0Z`), c, K, 2.2, 1.3); line(g, `M${-w * 0.35} ${-h * 0.72} V-5`, 'rgba(255,255,255,.55)', 2); });
    else if (lava) { both(g, P('M-22 3 L-7 -25 Q0 -21 8 -26 L23 3Z'), L.rock[0], K, 2.4, 1.4); flat(g, P('M-7 -25 Q0 -20 8 -26 L6 -20 L9 -8 L3 -14 L0 -3 L-3 -17Z'), O); flat(g, E(0, -24, 5, 2), Y1); }
    else if (ice) for (const [a, k] of [[-10, 0.8], [8, 1.2]]) turn(g, a, 0, 0, () => { line(g, 'M0 0 V-8', K, 7); line(g, 'M0 0 V-8', '#6b5a78', 3); for (const [y, w] of [[-6, 15], [-17, 12], [-27, 8.5]]) { both(g, P(`M${-w} ${y} Q0 ${y + 5} ${w} ${y} L0 ${y - 19}Z`), q === 1 ? '#4f8fae' : '#4a7fb0', K, 2.2, 1.2); flat(g, P(`M${-w * 0.62} ${y - 6} Q0 ${y - 2} ${w * 0.62} ${y - 6} L0 ${y - 18}Z`), '#f4fbff'); } }, k);
    else if (wet) for (const [a, h, n] of [[-7, 24, -1], [7, 40, 1]]) { line(g, `M${a} 0 Q${a + n * 2} ${-h * 0.6} ${a + n * 5} ${-h} Q${a + n * 9} ${-h - 11} ${a + n * 17} ${-h + 1}`, K, 8); line(g, `M${a} -1 Q${a + n * 2} ${-h * 0.6} ${a + n * 5} ${-h} Q${a + n * 9} ${-h - 11} ${a + n * 17} ${-h + 1}`, '#5e8a5a', 4); const X1 = a + n * 17, Y1b = -h + 8; flat(g, E(X1, Y1b, 14), 'rgba(220,255,110,.22)'); both(g, E(X1, Y1b, 7.4, 9), q === 1 ? '#dff27c' : '#ffb84d', K, 2.2, 1.1); flat(g, E(X1 - 2.4, Y1b - 3, 2), '#fff'); }
    else for (const [a, h, k] of [[-10, 15, 0.9], [7, 27, 1.35]]) { line(g, `M${a} 0 V${-h}`, K, 7.4 * k); line(g, `M${a} -1 V${-h}`, '#e9dcff', 3.6 * k); both(g, P(`M${a - 12 * k} ${-h} Q${a} ${-h - 20 * k} ${a + 12 * k} ${-h} Q${a} ${-h + 4} ${a - 12 * k} ${-h}Z`), q === 1 ? '#ff7fb8' : '#6f8dff', K, 2.2, 1.3); flat(g, E(a - 3 * k, -h - 6 * k, 2.2 * k), '#fff'); flat(g, E(a + 5 * k, -h - 4 * k, 1.6 * k), '#fff'); }
    g.restore();
  }
  if (m.river === false) return;
  // the river, with banks
  const a = sy(RIVER.y + RIVER.h + 4), b = sy(RIVER.y - RIVER.h - 4), edge = (Y, d, k, back) => { const l = []; for (let X = -6; X <= W + 12; X += 12) l.push(`${X} ${Y + sin(X * 0.05 + d) * k}`); return (back ? l.reverse() : l).join(' L'); }, band = (y0, y1, k, c) => flat(g, P(`M${edge(y0, 0, k)} L${edge(y1, 1, k, 1)}Z`), c);
  if (lava) { const q = grad(g, 0, a - 60, 0, b + 60, 'rgba(255,110,40,0)', 'rgba(255,110,40,.42)', 'rgba(255,110,40,0)'); g.fillStyle = q; g.fillRect(0, Math.min(a, b) - 60, W, Math.abs(b - a) + 120); } band(a - 9, b + 11, 3, L.bank[0]); band(a - 6, b + 8, 3, L.bank[1]); band(a, b + 2, 3, L.bank[2]); g.save(); g.clip(P(`M${edge(a, 0, 3)} L${edge(b + 2, 1, 3, 1)}Z`)); g.fillStyle = grad(g, 0, a, 0, b, ...L.river); g.fillRect(0, a + 5, W, b - a + 8); g.restore(); line(g, `M${edge(a + 7, 0, 3)}`, L.shore, 2.4);
  if (ice) for (const [x, n] of [[34, 1], [118, -1], [205, 1], [288, -1], [352, 1]]) { const h = b - a; line(g, `M${x} ${a + h * 0.2} l${n * 12} ${h * 0.24} l${-n * 5} ${h * 0.2} l${n * 14} ${h * 0.22} M${x + n * 12} ${a + h * 0.44} l${n * 17} ${-h * 0.06}`, 'rgba(255,255,255,.85)', 2.2); }
  if (wet) for (let i = 0; i < 9; i++) flat(g, E(20 + i * 44, a + (b - a) * (0.3 + (i % 3) * 0.24), 13, 3), 'rgba(160,130,235,.4)');
  for (let i = 0; i < 12; i++) { const X = r() * W, up = i % 2; both(g, wob(X, up ? a - 5 : b + 7, 5 + r() * 4, 7, 0.1, i, 0.66), bald ? L.rock[1] : '#9aa3c4', K, 1.6); }
}
// the ship: his own rocket, fallen on its side into the ploughed up ground. They all stand on it
// the same ship in flight, seen from behind and above: two wings from edge to edge and the back they stand on
function wings(g, WY, VH) {
  const Y = WY + 2, H = VH - WY; for (const s of [-1, 1]) turn(g, MID, 0, 0, (q) => { q.scale(s, 1);
    both(q, P(`M40 ${Y - 12} L150 ${Y - 4} Q196 ${Y} 200 ${Y + 14} L200 ${Y + 38} Q150 ${Y + 32} 40 ${Y + 50}Z`), '#dbe3f5', K, 3.4, 1.6); flat(q, P(`M166 ${Y - 1} Q196 ${Y + 1} 199 ${Y + 14} V${Y + 36} Q184 ${Y + 34} 166 ${Y + 34}Z`), R); line(q, `M166 ${Y - 1} V${Y + 34} M112 ${Y - 6} V${Y + 36}`, 'rgba(43,45,74,.35)', 2.2); line(q, `M56 ${Y + 38} Q110 ${Y + 28} 158 ${Y + 28}`, R, 5);
    both(q, B(66, Y + 30, 34, 30, 8), '#5d6f9c', K, 3, 1.2); flat(q, B(70, Y + 52, 26, 10, 3), '#ffb13d'); });
  const body = P(`M${MID - 62} ${VH + 8} L${MID - 60} ${Y + 6} Q${MID - 52} ${Y - 30} ${MID} ${Y - 32} Q${MID + 52} ${Y - 30} ${MID + 60} ${Y + 6} L${MID + 62} ${VH + 8}Z`); g.fillStyle = grad(g, MID - 62, 0, MID + 62, 0, '#ffffff', '#eef2fc', '#a9b7da'); g.fill(body);
  g.save(); g.clip(body); flat(g, E(MID, Y - 30, 70, 14), R); line(g, `M${MID - 70} ${Y - 14} Q${MID} ${Y - 26} ${MID + 70} ${Y - 14}`, K, 2.6); for (const s of [-1, 1]) line(g, `M${MID + s * 44} ${Y - 10} V${VH + 8}`, 'rgba(43,45,74,.22)', 2); line(g, `M${MID - 64} ${Y + H * 0.8} H${MID + 64}`, R, 6); g.restore(); line(g, body, K, 3.4);
}
export function hull(g, WY, VH, m) {
  const arena = m?.arena; if (arena === 'space') { wings(g, WY, VH); return; } if (m?.kind === 'ring') return;   // at the beacon there is no ship
  const { soil } = LAND[arena] || LAND.valley, Y = WY + 2, H = 66, r = rnd(4); flat(g, P(`M0 ${Y + 20} H${W} V${VH + 4} H0Z`), soil[0]); flat(g, P(`M0 ${Y + 30} Q60 ${Y + 16} 140 ${Y + 24} T300 ${Y + 20} T${W} ${Y + 28} V${VH + 4} H0Z`), soil[1]);
  both(g, P(`M30 ${Y + 9} L4 ${Y + 1} Q-3 ${Y + H / 2} 4 ${Y + H - 1} L30 ${Y + H - 9}Z`), '#5d6f9c', K, 3); line(g, `M17 ${Y + 7} V${Y + H - 7}`, 'rgba(43,45,74,.5)', 3); flat(g, E(4, Y + H / 2, 5, H / 2 - 5), '#ff8f2b'); flat(g, E(3, Y + H / 2, 3, H / 2 - 12), Y1);
  both(g, P(`M88 ${Y + 1} Q58 ${Y - 14} 40 ${Y - 48} Q22 ${Y - 54} 8 ${Y - 47} Q20 ${Y - 18} 28 ${Y + 8}Z`), R, K, 3, 1.3); line(g, `M70 ${Y - 7} Q46 ${Y - 20} 32 ${Y - 42}`, 'rgba(255,255,255,.4)', 3);
  const body = P(`M28 ${Y + 6} Q110 ${Y - 3} 200 ${Y - 3} Q296 ${Y - 3} 338 ${Y + 3} Q376 ${Y + 10} 387 ${Y + H / 2} Q376 ${Y + H - 10} 338 ${Y + H - 3} Q296 ${Y + H + 2} 200 ${Y + H + 2} Q110 ${Y + H + 2} 28 ${Y + H - 6}Z`); g.fillStyle = grad(g, 0, Y - 3, 0, Y + H, '#ffffff', '#e3e9f8', '#9dabd0'); g.fill(body);
  g.save(); g.clip(body); flat(g, P(`M334 ${Y - 8} Q346 ${Y + H / 2} 334 ${Y + H + 8} H400 V${Y - 8}Z`), R); flat(g, P(`M334 ${Y - 8} Q346 ${Y + H / 2} 334 ${Y + H + 8}`), R); flat(g, E(350, Y + 12, 26, 6, 0.2), 'rgba(255,255,255,.35)'); line(g, `M334 ${Y - 8} Q346 ${Y + H / 2} 334 ${Y + H + 8}`, K, 3);
  for (const X of [92, 104]) line(g, `M${X} ${Y - 8} Q${X + 8} ${Y + H / 2} ${X} ${Y + H + 8}`, R, 7); line(g, `M150 ${Y - 6} Q157 ${Y + H / 2} 150 ${Y + H + 6} M246 ${Y - 6} Q253 ${Y + H / 2} 246 ${Y + H + 6}`, 'rgba(43,45,74,.28)', 2); flat(g, P(`M20 ${Y + H - 20} Q200 ${Y + H - 8} 400 ${Y + H - 22} V${Y + H + 10} H20Z`), 'rgba(60,40,110,.2)');
  for (const X of [127, 270, 306]) { both(g, E(X, Y + 28, 13), '#7d98c9', K, 2.6); both(g, E(X, Y + 28, 8.6), '#7fdcff', K, 2, 1.4); line(g, `M${X - 4.6} ${Y + 26} q1 -4 5 -4`, '#fff', 2.2); }
  turn(g, 62, Y + 30, -0.2, () => { both(g, B(-14, -8, 28, 16, 3), '#c3cde6', K, 2.2); for (const [a, b] of [[-10, -4], [10, -4], [-10, 4], [10, 4]]) flat(g, E(a, b, 1.6), K); }); line(g, `M222 ${Y - 3} l5 11 l-7 7 l8 9`, K, 2.6); g.restore(); line(g, body, K, 3.4);
  // the earth it has thrown up
  for (let i = 0; i < 17; i++) flat(g, wob(-6 + i * 26, Y + H + 2 + r() * 5, 20 + r() * 9, 8, 0.12, i, 0.62), i % 2 ? soil[2] : soil[1]); for (let i = 0; i < 26; i++) flat(g, E(r() * W, Y + H - 5 + r() * 16, 2 + r() * 3.4, 1.6 + r() * 2), r() < 0.5 ? soil[3] : soil[4]); flat(g, P(`M0 ${Y + H + 18} H${W} V${VH + 40} H0Z`), soil[1]);
}
