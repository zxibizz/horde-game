// The pen: shapes, the stick man with a big head, and small helpers shared by the drawings and the screen.
export const { sin, cos, min, max, abs, PI, floor, random, hypot } = Math, TAU = PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t, P = (d) => new Path2D(d);
export const E = (x, y, a, b = a, t = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, t, 0, TAU); return p; };
export const B = (x, y, w, h, r = 4) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const flat = (g, p, c) => { g.fillStyle = c; g.fill(p); };
export const line = (g, d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(typeof d === 'string' ? P(d) : d); };
export const rnd = (s) => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
export const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext('2d')]; };
export const tongue = (g, w, h, ph) => { const p = new Path2D(), k = sin(ph) * w * 0.26; p.moveTo(k, -h); p.bezierCurveTo(w * 0.2 + k, -h * 0.7, w * 0.62, -h * 0.55, w * 0.5, -h * 0.2); p.bezierCurveTo(w * 0.42, h * 0.07, -w * 0.42, h * 0.07, -w * 0.5, -h * 0.2); p.bezierCurveTo(-w * 0.58, -h * 0.48, -w * 0.15 + k, -h * 0.6, k, -h); return p; };
export const N = 8, turn = (g, X, Y, r, f, k = 1) => { g.save(); g.translate(X, Y); g.rotate(r); g.scale(k, k); f(g); g.restore(); };
export const wob = (X, Y, r, n, d, s = 0, ky = 1) => { const p = new Path2D(), pt = (i) => { const a = i / n * TAU, R = r * (1 + d * sin(i * 2.7 + s) + d * 0.6 * cos(i * 5.1 + s)); return [X + cos(a) * R, Y + sin(a) * R * ky]; }; let a = pt(n - 1 + 0), b = pt(0); a = pt(n - 1); p.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); for (let i = 0; i < n; i++) { const c = pt(i), e = pt((i + 1) % n); p.quadraticCurveTo(c[0], c[1], (c[0] + e[0]) / 2, (c[1] + e[1]) / 2); } p.closePath(); return p; };
export const star = (X, Y, r, n = 5, m = 0.45, a0 = -PI / 2) => { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = a0 + i / n * PI, R = i % 2 ? r * m : r; p.lineTo(X + cos(a) * R, Y + sin(a) * R); } p.closePath(); return p; };
export const heart = P('M0 10 C-14 0 -11 -10 -5 -10 C-2 -10 0 -8 0 -6 C0 -8 2 -10 5 -10 C11 -10 14 0 0 10Z');
export const pen = (g, p, w, c) => line(g, p.length > 2 ? `M${p[0]} Q${p[1]} ${p[2]}` : `M${p[0]} L${p[1]}`, c, w);
export const man = (g, a, h, o = {}) => {
  const K = o.K || '#23262f', w = o.w || 2.6, S = o.pen || pen, hip = [0, -0.4 * h + (o.dy || 0)], neck = [o.lean ?? 0.05 * h, -0.72 * h + (o.dy || 0)], hr = o.head || 0.15 * h;
  if (!o.sit) for (const s of [0, PI]) { const f = [(o.still ? (s ? 1 : -1) * 0.14 : sin(a + s) * 0.25) * h, o.still ? 0 : -max(0, cos(a + s)) * 0.13 * h]; S(g, [hip, [(hip[0] + f[0]) / 2 + 0.08 * h, (hip[1] + f[1]) / 2], f], w, K); }
  S(g, [hip, neck], w * 1.2, K); const n = [neck[0], neck[1] + 0.05 * h], L = o.left || [-0.27 * h, -0.5 * h + sin(a) * 0.06 * h], T = o.right || [0.27 * h, -0.5 * h - sin(a) * 0.06 * h];
  if (o.left !== 0) S(g, [n, [(n[0] + L[0]) / 2 - 0.05 * h, (n[1] + L[1]) / 2 + 0.08 * h], L], w, K); S(g, [n, [(n[0] + T[0]) / 2 + 0.05 * h, (n[1] + T[1]) / 2 + 0.08 * h], T], w, K);
  const c = [neck[0], neck[1] - hr * 0.9]; flat(g, E(c[0], c[1], hr), o.fill || K); if (o.rim !== 0) line(g, E(c[0], c[1], hr), K, w * 0.9); return { c, hr, L, T };
};
export const eyes = (g, c, r, K = '#23262f', brow = 1) => { for (const s of [-1, 1]) { flat(g, E(c[0] + s * r * 0.4, c[1] + r * 0.05, r * 0.27, r * 0.32), '#fff'); flat(g, E(c[0] + s * r * 0.34, c[1] + r * 0.12, r * 0.14), K); if (brow) line(g, `M${c[0] + s * r * 0.75} ${c[1] - r * 0.5} L${c[0] + s * r * 0.15} ${c[1] - r * 0.22}`, K, max(1.6, r * 0.17)); } };
export const both = (g, d, f, K, w) => { flat(g, d, f); line(g, d, K, w); };
