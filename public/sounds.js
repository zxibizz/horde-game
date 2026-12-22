// The battle's sounds: recordings (CREDITS.md), public/sfx/*.wav, loaded on the first sound and played through the kit's
// effects bus. A horde makes hundreds of sounds a second: each kind has its least gap, and the frequent ones are quiet.
import { note, semi, vary, haptic, live, fxBus } from './kit/audio.js';
const FILES = ['boom', 'whoosh', 'wood1', 'glasshit1', 'glasshit2', 'glass1', 'won', 'fail', 'star', 'thud', 'stonehit', 'rumble', 'bong'];
const bufs = {}, last = {}; let loading = false, failedAt = -1e9, n = 0;
function loadAll(ctx) {
  if (loading || performance.now() - failedAt < 30000) return; loading = true;
  const decode = (ab) => new Promise((ok, no) => { const p = ctx.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); });   // old Safari: callbacks only
  Promise.all(FILES.map((id) => fetch(`sfx/${id}.wav`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then(decode).then((b) => { bufs[id] = b; }))).catch(() => { failedAt = performance.now(); loading = false; });
}
function play(id, vol = 0.5, rate = 1, gap = 0.05, delay = 0) {
  const ctx = live(); if (!ctx) return; if (!bufs[id]) { loadAll(ctx); return; }
  const at = ctx.currentTime + delay; if (Math.abs(at - (last[id + (gap > 0.3 ? rate : '')] ?? -9)) < gap) return; last[id + (gap > 0.3 ? rate : '')] = at;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bufs[id]; s.playbackRate.value = rate * vary(0.06); g.gain.value = vol; s.connect(g); g.connect(fxBus()); s.onended = () => { s.disconnect(); g.disconnect(); }; s.start(at);
}
const chord = (base, steps, o = {}) => steps.forEach((k, i) => note(semi(base, k), { type: 'triangle', vol: 0.09, dur: 0.22, delay: i * 0.07, lp: 2200, ...o }));
const EV = {
  shot: (e) => (e.k === 'gun' ? play('wood1', 0.12, 2.1, 0.09) : e.k === 'turret' ? play('wood1', 0.07, 2.8, 0.09) : e.k === 'pylon' ? play('bong', 0.12, 2.6, 0.2) : e.k === 'coil' ? play('stonehit', 0.14, 2.2, 0.15) : play('whoosh', 0.1, e.k === 'void' ? 0.7 : 1.3, 0.2)),
  blast(e) { play('boom', e.big ? 0.75 : 0.28, e.big ? 0.75 : 1.4, 0.07); if (e.big && e.src === 'rocket') { play('rumble', 0.5, 1.2, 0.2); haptic(30); } }, shards: () => play('glass1', 0.4, 1.2, 0.12), froze: () => play(n++ % 2 ? 'glasshit1' : 'glasshit2', 0.14, 1.5, 0.1), steam: () => play('whoosh', 0.3, 1.7, 0.15), sky: () => play('stonehit', 0.35, 1.5, 0.08), rocket: () => play('whoosh', 0.5, 0.6, 0.12), rain: () => play('whoosh', 0.2, 1.1, 0.12), dive: () => play('whoosh', 0.2, 1.6, 0.15), nova: () => play('glass1', 0.6, 0.7), hole: () => play('rumble', 0.6, 1.4), wave: () => play('whoosh', 0.45, 0.7), clang: () => play('stonehit', 0.09, 2.6, 0.14), plate: () => { play('stonehit', 0.5, 0.8); play('boom', 0.3, 1.1); },
  ready: () => { play('star', 0.16, 1.7, 0.2); haptic(8); }, tired: () => note(180, { type: 'triangle', vol: 0.08, dur: 0.1, lp: 900 }), snipe: () => play('wood1', 0.4, 1.4), rank: () => play('star', 0.45, 1.25), roar: () => play('rumble', 0.7, 0.8), dome: () => play('bong', 0.6, 0.7), crack: () => { play('glass1', 0.7, 0.9); haptic(20); }, open: () => { play('glass1', 0.8, 0.6); haptic([30, 30, 60]); }, emerge: () => play('thud', 0.5, 0.8), unearth: () => play('thud', 0.5, 1),
  arrive: (e) => (e.how === 'gate' ? play('whoosh', 0.22, 0.8, 0.3) : e.how === 'beam' ? note(420, { to: 1300, vol: 0.06, dur: 0.5 }) : e.how === 'ship' || e.how === 'sky' ? note(520, { to: 260, type: 'triangle', vol: 0.06, dur: 0.9 }) : e.how === 'fall' ? play('whoosh', 0.7, 0.4) : play('thud', 0.3, 0.7)), came: (e) => { if (e.how === 'fall') { play('boom', 1, 0.5); play('rumble', 0.9, 0.7); haptic([60, 40, 60]); } },
  bossdead() { play('boom', 0.9, 0.6); play('rumble', 0.9, 0.6); haptic([60, 40, 90]); }, won() { play('won', 0.8); chord(392, [0, 4, 7, 12, 16, 19], { delay: 0.2 }); haptic([20, 40, 20, 40, 60]); }, lost() { play('fail', 0.7, 0.7); chord(262, [0, -3, -7], { dur: 0.4 }); haptic([80, 50, 80]); }, hurt: () => { play('thud', 0.3, 1.1, 0.4); haptic(10); }, bridge: (e) => play(e.down ? 'boom' : 'wood1', 0.5, 0.9),
  joined: () => { play('star', 0.4, 1); chord(330, [0, 4, 7]); }, grown: (e) => { chord(e.gold ? 392 : 330, e.gold ? [0, 4, 7, 12, 16] : [0, 7]); if (e.gold) haptic([20, 30, 40]); },
};
export const hear = (e) => EV[e.type]?.(e);
export const tick = () => note(520, { type: 'triangle', vol: 0.09, dur: 0.07, lp: 2000 });
