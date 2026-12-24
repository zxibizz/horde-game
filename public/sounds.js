// The battle's sounds: public/sfx/*.wav, some recorded (CREDITS.md), some synthesized (tools/sounds.py), loaded on the first sound and played through the kit's
// effects bus. A horde makes hundreds of sounds a second: each kind has its least gap, and the frequent ones are quiet.
import { note, semi, vary, haptic as buzz, live, fxBus, level } from './kit/audio.js';
// a page nobody has touched yet may not vibrate: the browser refuses and says so in the console
const haptic = (p) => { if (navigator.userActivation?.hasBeenActive !== false) buzz(p); };
const FILES = ['gun1', 'gun2', 'gun3', 'burst', 'blast', 'gob1', 'gob2', 'gob3', 'gob4', 'laugh', 'troll', 'roar', 'zap', 'beam', 'launch', 'saucer', 'whoosh', 'glasshit1', 'glasshit2', 'glass1', 'won', 'fail', 'star', 'thud', 'stonehit', 'rumble', 'bong', 'saw', 'rail', 'gust'];
const bufs = {}, last = {}; let loading = false, failedAt = -1e9, n = 0;
function loadAll(ctx) {
  if (loading || performance.now() - failedAt < 30000) return; loading = true;
  const decode = (ab) => new Promise((ok, no) => { const p = ctx.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); });   // old Safari: callbacks only
  Promise.all(FILES.map((id) => fetch(`sfx/${id}.wav`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then(decode).then((b) => { bufs[id] = b; }))).catch(() => { failedAt = performance.now(); loading = false; });
}
function play(id, vol = 0.5, rate = 1, gap = 0.05, delay = 0) {
  const ctx = live(); if (!ctx) return; if (!bufs[id]) { loadAll(ctx); return; }
  const at = ctx.currentTime + delay; if (Math.abs(at - (last[id + (gap > 0.3 ? rate : '')] ?? -9)) < gap) return; last[id + (gap > 0.3 ? rate : '')] = at;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bufs[id]; s.playbackRate.value = rate * vary(0.06); g.gain.value = vol * level() * 1.7; s.connect(g); g.connect(fxBus()); s.onended = () => { s.disconnect(); g.disconnect(); }; s.start(at);
}
const chord = (base, steps, o = {}) => steps.forEach((k, i) => note(semi(base, k), { type: 'triangle', vol: 0.09, dur: 0.22, delay: i * 0.07, lp: 2200, ...o }));
const one = (id, k) => id + (1 + (n++ % k));
let cry = 0;   // voices keep apart from each other whatever their names are
function shout(id, vol, rate = 1, gap = 0.22) { const now = performance.now() / 1000; if (now - cry < gap) return; cry = now; play(id, vol, rate, 0.05); }
const SMALL = { goblin: 1, runner: 1.25, banner: 0.95, shield: 0.85, bomber: 1.1 };
// the gun he holds: a rattle, a slam, a thump, a hum
const SHOT = { auto: () => play(one('gun', 3), 0.3, 1, 0), scatter: () => { play('gun2', 0.6, 0.62, 0.05); play('burst', 0.3, 1.3, 0.05); }, mortar: () => play('launch', 0.42, 0.72, 0.1), plasma: () => play('zap', 0.4, 0.55, 0.1) };
const EV = {
  shot: (e) => (e.k === 'gun' ? (SHOT[e.g] || SHOT.auto)() : e.k === 'turret' ? play('gun2', 0.12, 1.5, 0.09) : e.k === 'pylon' ? play('zap', 0.16, 1.2, 0.2) : e.k === 'coil' ? play('zap', 0.2, 0.9, 0.18) : play('whoosh', 0.1, e.k === 'void' ? 0.7 : 1.3, 0.2)),
  // what the helpers do: fire crackles fast, a pillar hums down and strikes, one is thrown, one is sucked away
  nova2: () => { play('blast', 1, 0.72, 0.1); haptic(30); }, orbit: () => play('beam', 0.42, 0.7, 0.12), vanish: (e) => play('whoosh', e.big ? 0.42 : 0.3, 2.1, 0.07), bite: () => { play('zap', 0.5, 0.55, 0.1); play('thud', 0.6, 0.7, 0.1); haptic(20); }, rip: () => play('zap', 0.24, 0.75, 0.09), clap: () => play('zap', 0.36, 1.5, 0.08),
  blast(e) { if (e.beam) { play('blast', e.big ? 0.95 : 0.55, e.big ? 0.8 : 1.2, 0.08); play('zap', 0.3, 0.6, 0.1); if (e.big) haptic(25); } else if (e.src === 'oil' && !e.big) play('burst', 0.36, 1.2, 0.055); else if (e.big) { play('blast', 1, 0.95, 0.1); if (e.src === 'rocket') haptic(30); } else play('burst', 0.32, 1.15, 0.07); },
  shards: (e) => play('glass1', e.big ? 0.75 : 0.55, e.big ? 0.85 : 1.15, 0.08), froze: () => play(n++ % 2 ? 'glasshit1' : 'glasshit2', 0.14, 1.5, 0.1), steam: () => play('whoosh', 0.3, 1.7, 0.15), burst: (e) => play('zap', e.big ? 0.5 : 0.3, e.big ? 0.6 : 0.85, 0.06), bolt: () => play('zap', 0.14, 1.1, 0.14), sky: () => play('zap', 0.4, 0.7, 0.1),
  rocket: () => play('launch', 0.7, 0.9, 0.12), rain: (e) => (e.how === 'ice' ? play('glass1', 0.12, 1.6, 0.16) : play('launch', 0.2, e.how === 'star' ? 0.8 : 1.3, 0.12)), shock: () => play('thud', 0.5, 0.7, 0.4), vent: () => play('rumble', 0.4, 1.3, 0.3), eaten: () => play('laugh', 0.4, 0.55, 0.4), mute: () => { play('bong', 0.7, 0.5); play('zap', 0.4, 0.6); }, leak: () => { play('stonehit', 0.4, 0.9, 0.1); haptic(20); }, mended: () => play('star', 0.1, 1.9, 0.3), dive: () => play('launch', 0.2, 1.6, 0.15), nova: () => play('glass1', 0.6, 0.7), hole: () => play('rumble', 0.6, 1.4), wave: () => play('whoosh', 0.45, 0.7),
  lane: () => { play('burst', 0.6, 0.75, 0.08); haptic([12, 30, 12, 30, 12, 30, 12]); }, mow: () => { play(one('gun', 3), 0.8, 0.62, 0.05); play('gun2', 0.4, 0.95, 0, 0.04); }, cut: (e) => { play('beam', e.thin ? 0.3 : 0.75, e.thin ? 1.7 : 1.25, 0.08); if (!e.thin) { play('zap', 0.4, 0.8, 0.08); haptic(20); } },
  gust: (e) => { play('gust', e.thin ? 0.4 : 0.6 + 0.35 * e.hard, e.thin ? 1.35 : 1.25 - 0.3 * e.hard, 0.08); if (!e.thin) haptic(20); }, bump: () => play('thud', 0.34, 1.3, 0.06), disc: (e) => { play('saw', e.thin ? 0.35 : 0.7, e.thin ? 1.25 : 1, 0.08); if (!e.thin) haptic(15); }, cutby: () => play('stonehit', 0.22, 2, 0.04),
  rail: (e) => { play('rail', e.thin ? 0.4 : 1, e.thin ? 1.3 : 1, 0.06); if (!e.thin) { play('thud', 0.7, 0.7); haptic(35); } }, fan: () => play('glass1', 0.4, 1.4, 0.08), flock: (e) => { play('launch', e.thin ? 0.3 : 0.5, 1.35, 0.08); if (!e.thin) { play('launch', 0.35, 1.6, 0, 0.09); haptic([8, 20, 8, 20, 8]); } }, pop1: () => play('burst', 0.3, 1.5, 0.035),
  pull: () => play('whoosh', 0.7, 0.6, 0.1), clash: (e) => { play('blast', 0.45 + Math.min(8, e.n) * 0.05, 1.25, 0.1); play('thud', 0.6, 0.8, 0.1); haptic(25); }, trace: () => play('gun2', 0.3, 1.2, 0.05), locked: () => note(740, { type: 'square', vol: 0.04, dur: 0.08, lp: 2400 }), mire: () => play('rumble', 0.3, 1.6, 0.3),
  became: () => { play('star', 0.5, 0.9); chord(330, [0, 4, 7, 12]); haptic([20, 30, 40]); },
  clang: () => play('stonehit', 0.09, 2.6, 0.14), plate: (e) => { play('stonehit', 0.6, 0.8); play('burst', 0.3, 0.9); if (e.k === 'troll') shout('troll', 0.5, 1.15); },
  dead: (e) => { if (e.tossed) play('whoosh', 0.3, 1.5, 0.08); if (SMALL[e.k]) shout(one('gob', 4), 0.2, SMALL[e.k], 0.17); else if (e.k === 'troll' || e.k === 'mole') shout('troll', 0.6, e.k === 'mole' ? 1.4 : 0.9, 0.1); else if (e.k === 'saucer' || e.k === 'hive') play('burst', 0.5, 0.8); },
  ready: () => { play('star', 0.2, 1.7, 0.2); haptic(8); }, tired: () => note(180, { type: 'triangle', vol: 0.08, dur: 0.1, lp: 900 }), snipe: () => play('gun1', 0.6, 0.6), rank: () => play('star', 0.45, 1.25), roar: () => play('roar', 0.9, 1, 0.5), dome: () => play('bong', 0.6, 0.7), crack: () => { play('glass1', 0.7, 0.9); haptic(20); }, open: () => { play('glass1', 0.8, 0.6); haptic([30, 30, 60]); }, emerge: () => play('thud', 0.5, 0.8), unearth: () => play('thud', 0.5, 1), keg: () => play('burst', 0.5, 0.8),
  hatch: () => play('laugh', 0.2, 1.5, 0.6), nestdead: () => { play('blast', 0.9, 0.75, 0.1); play('roar', 0.5, 1.3); haptic([20, 20, 40]); }, crash: (e) => { play('stonehit', 0.7, e.k === 'boulder' ? 0.6 : 0.8, 0.1); haptic(25); }, jump: () => { play('launch', 1, 0.55); play('whoosh', 0.8, 0.5); haptic([30, 30, 60]); },
  ward: () => play('glasshit1', 0.16, 0.8, 0.16), wardoff: () => { play('glass1', 0.8, 0.7); play('burst', 0.5, 0.8); haptic([30, 20, 40]); }, wardon: () => play('star', 0.4, 0.9),
  arrive: (e) => (e.how === 'drift' ? 0 : e.how === 'root' ? play('rumble', 0.5, 0.9, 0.3) : e.how === 'gate' ? (play('whoosh', 0.22, 0.8, 0.3), e.k === 'goblin' && play('laugh', 0.22, 1, 4)) : e.how === 'beam' ? play('beam', 0.2, 1, 0.3) : e.how === 'ship' || e.how === 'sky' ? play('saucer', 0.22, 1, 0.4) : e.how === 'fall' ? play('whoosh', 0.7, 0.4) : play('thud', 0.3, 0.7)), came: (e) => { if (e.how === 'fall') { play('blast', 1, 0.6); play('roar', 0.8, 0.9); haptic([60, 40, 60]); } },
  bossdead() { play('blast', 1, 0.7); play('roar', 0.9, 0.7); haptic([60, 40, 90]); }, won() { play('won', 0.8); chord(392, [0, 4, 7, 12, 16, 19], { delay: 0.2 }); haptic([20, 40, 20, 40, 60]); }, lost() { play('fail', 0.7, 0.7); chord(262, [0, -3, -7], { dur: 0.4 }); haptic([80, 50, 80]); }, hurt: () => { play('thud', 0.3, 1.1, 0.4); haptic(10); }, bridge: (e) => play(e.down ? 'burst' : 'stonehit', 0.6, e.down ? 0.9 : 1.3),
  loot: (e) => { play('stonehit', 0.5, 1.5, 0.05); chord(e.all > 2 ? 523 : 659, e.all > 2 ? [0, 4, 7, 12] : [0, 7], { dur: 0.16 }); haptic(e.all > 2 ? [20, 20, 40] : 15); }, fled: () => chord(294, [0, -4], { dur: 0.2, vol: 0.07 }),
  spit: (e) => play('saucer', e.k === 'saucer' ? 0.12 : 0.3, e.k === 'saucer' ? 2 : 1.2, 0.12), breach: () => { play('blast', 0.8, 0.6); play('glass1', 0.5, 0.6); haptic([40, 30, 60]); },
  aim: () => { chord(220, [0, 3, 7, 10, 12, 15], { type: 'sawtooth', vol: 0.035, delay: 0, dur: 1.2, lp: 900 }); play('beam', 0.25, 0.6, 0.2); }, lance: () => { play('rail', 0.8, 0.8, 0.1); play('blast', 0.5, 1.1, 0.1); }, foiled: () => { play('glass1', 0.7, 1.1); play('burst', 0.6, 0.8); chord(523, [0, 5, 9]); haptic([15, 20, 40]); }, dash: () => play('saucer', 0.34, 1.5, 0.2), squall: () => play('gust', 0.45, 0.7, 0.5),
  execute: () => { play('star', 0.4, 1.4); haptic(15); }, plating: () => { play('blast', 0.7, 0.8); play('stonehit', 0.6, 0.7); haptic([25, 20, 30]); }, back: () => play('glasshit2', 0.5, 1.2, 0.08),
  joined: () => { play('star', 0.4, 1); chord(330, [0, 4, 7]); }, grown: (e) => { chord(e.gold ? 392 : 330, e.gold ? [0, 4, 7, 12, 16] : e.top ? [0, 4, 7, 12] : [0, 7]); if (e.gold || e.top) haptic([20, 30, 40]); },
};
export const hear = (e) => EV[e.type]?.(e);
// the dock: something bought, something mended or sold
export const deal = (k) => (k === 'fix' ? play('stonehit', 0.5, 1.3, 0) : k === 'sell' ? chord(392, [4, 0]) : chord(440, [0, 7]));
export const tick = () => note(520, { type: 'triangle', vol: 0.09, dur: 0.07, lp: 2000 });
