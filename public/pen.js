// The pen: shapes, volume and small helpers shared by the drawings and the screen.
export const { sin, cos, min, max, abs, PI, floor, random, hypot } = Math, TAU = PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t, P = (d) => new Path2D(d);
export const E = (x, y, a, b = a, t = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, t, 0, TAU); return p; };
export const B = (x, y, w, h, r = 4) => { const p = new Path2D(), q = max(0, min(r, w / 2, h / 2)); p.moveTo(x + q, y); p.arcTo(x + w, y, x + w, y + h, q); p.arcTo(x + w, y + h, x, y + h, q); p.arcTo(x, y + h, x, y, q); p.arcTo(x, y, x + w, y, q); p.closePath(); return p; };   // (roundRect came only with iOS 16)
export const flat = (g, p, c) => { g.fillStyle = c; g.fill(p); };
export const line = (g, d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(typeof d === 'string' ? P(d) : d); };
export const rnd = (s) => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
export const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext('2d')]; };
export const tongue = (g, w, h, ph) => { const p = new Path2D(), k = sin(ph) * w * 0.26; p.moveTo(k, -h); p.bezierCurveTo(w * 0.2 + k, -h * 0.7, w * 0.62, -h * 0.55, w * 0.5, -h * 0.2); p.bezierCurveTo(w * 0.42, h * 0.07, -w * 0.42, h * 0.07, -w * 0.5, -h * 0.2); p.bezierCurveTo(-w * 0.58, -h * 0.48, -w * 0.15 + k, -h * 0.6, k, -h); return p; };
export const N = 8, turn = (g, X, Y, r, f, k = 1) => { g.save(); g.translate(X, Y); g.rotate(r); g.scale(k, k); f(g); g.restore(); };
export const wob = (X, Y, r, n, d, s = 0, ky = 1) => { const p = new Path2D(), pt = (i) => { const a = i / n * TAU, R = r * (1 + d * sin(i * 2.7 + s) + d * 0.6 * cos(i * 5.1 + s)); return [X + cos(a) * R, Y + sin(a) * R * ky]; }; let a = pt(n - 1 + 0), b = pt(0); a = pt(n - 1); p.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); for (let i = 0; i < n; i++) { const c = pt(i), e = pt((i + 1) % n); p.quadraticCurveTo(c[0], c[1], (c[0] + e[0]) / 2, (c[1] + e[1]) / 2); } p.closePath(); return p; };
export const star = (X, Y, r, n = 5, m = 0.45, a0 = -PI / 2) => { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = a0 + i / n * PI, R = i % 2 ? r * m : r; p.lineTo(X + cos(a) * R, Y + sin(a) * R); } p.closePath(); return p; };
export const heart = P('M0 10 C-14 0 -11 -10 -5 -10 C-2 -10 0 -8 0 -6 C0 -8 2 -10 5 -10 C11 -10 14 0 0 10Z');
// flat with an outline: cheap, for what is drawn anew every frame
export const ink = (g, d, f, K, w) => { flat(g, d, f); line(g, d, K, w); };
// the same with volume: a lit upper left edge and a shaded lower right one. For sprites, which are drawn once and kept
const rim = (g, p, k, c) => { const q = new Path2D(); q.rect(-900, -900, 1800, 1800); q.addPath(p, new DOMMatrix([1, 0, 0, 1, k, k * 1.25])); g.fillStyle = c; g.fill(q, 'evenodd'); };
export const both = (g, d, f, K, w, v = 1) => { flat(g, d, f); if (w > 1.2 && v) { g.save(); g.clip(d); rim(g, d, -w * 1.15 * v, 'rgba(38,20,92,.24)'); rim(g, d, w * 0.95 * v, 'rgba(255,255,255,.36)'); g.restore(); } line(g, d, K, w); };
// a thick arm or leg
export const limb = (g, d, c, w, K = '#2b2d4a') => { line(g, d, K, w + 4.6); line(g, d, c, w); };
