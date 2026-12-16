// The battle's sounds: recordings (CC0, sources in CREDITS.md), public/sfx/*.wav, loaded on the first sound and played
// through the kit's effects bus; until they are here the kit's notes stand in for the important ones. A horde makes
// hundreds of sounds a second: each kind has its least gap, and the frequent ones are quiet.
import { note, semi, vary, haptic, live, fxBus } from './kit/audio.js';

const FILES = ['boom', 'twang', 'whoosh', 'wood1', 'wood2', 'wood3', 'woodhit1', 'woodhit2', 'glasshit1', 'glasshit2', 'glass1', 'won', 'fail', 'star', 'thud', 'stonehit', 'rumble', 'bong'];
const bufs = {}, last = {};
let loading = false, failedAt = -1e9, tone = null, toneCtx = null;
function loadAll(ctx) {
  if (loading || performance.now() - failedAt < 30000) return;
  loading = true;
  const decode = (ab) => new Promise((ok, no) => { const p = ctx.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); });   // old Safari: callbacks only
  Promise.all(FILES.map((id) => fetch(`sfx/${id}.wav`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then(decode).then((b) => { bufs[id] = b; })))
    .catch(() => { failedAt = performance.now(); loading = false; });
}
function bus(ctx) {
  if (toneCtx !== ctx) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = 0.4; lp.connect(fxBus()); tone = lp; toneCtx = ctx; }
  return tone;
}
function play(id, { rate = 1, vol = 0.5, delay = 0, lp = 0, x = 0, gap = 0.05 } = {}) {
  const ctx = live();
  if (!ctx) return true;
  if (!bufs[id]) { loadAll(ctx); return false; }
  if (ctx.currentTime + delay - (last[id] ?? -9) < gap && last[id] <= ctx.currentTime + delay) return true;
  last[id] = ctx.currentTime + delay;
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = bufs[id]; src.playbackRate.value = rate * vary(0.06); g.gain.value = vol;
  let head = src;
  if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; head.connect(f); head = f; }
  if (x && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-0.6, Math.min(0.6, x / 18)); head.connect(p); head = p; }
  head.connect(g); g.connect(bus(ctx));
  src.start(ctx.currentTime + delay);
  return true;
}
const chord = (base, steps, o = {}) => steps.forEach((n, i) => note(semi(base, n), { type: 'triangle', vol: 0.09, dur: 0.22, delay: i * 0.07, lp: 2200, ...o }));
let n = 0;

// what a battle's events sound like (S.ev of sim.js)
const EV = {
  shot(e) {
    if (e.f === 'archer-b') { play('twang', { rate: 0.55, vol: 0.42, x: e.x, gap: 0.2 }); play('whoosh', { rate: 1.1, vol: 0.2, x: e.x, gap: 0.2 }); }
    else if (e.k === 'archer') play('twang', { rate: 1.15 - e.lv * 0.08, vol: 0.1 + e.lv * 0.025, x: e.x, gap: 0.16, lp: 2600 });
    else if (e.k === 'fire') play('whoosh', { rate: 0.8, vol: 0.16, x: e.x, gap: 0.2, lp: 1800 });
    else if (e.f === 'storm-b') play('stonehit', { rate: 2.3, vol: 0.1, x: e.x, gap: 0.26 });
    else if (e.k === 'storm') play('stonehit', { rate: 1.9, vol: 0.2, x: e.x, gap: 0.2 });
    else if (e.k === 'tinker') { play('thud', { rate: 1.5 - e.lv * 0.12, vol: 0.32, x: e.x, gap: 0.2 }); play('boom', { rate: 1.7, vol: 0.1, x: e.x, gap: 0.2, lp: 1400 }); }
    else if (e.k === 'frost' && e.f === 'frost-b') play('whoosh', { rate: 1.5, vol: 0.14, x: e.x, gap: 0.2 });
  },
  boom(e) { play('boom', { rate: 1.25 - e.lv * 0.12, vol: 0.13 + e.lv * 0.04, x: e.x, gap: 0.14, lp: 1500 }); },
  ice(e) { play(n++ % 2 ? 'glasshit1' : 'glasshit2', { rate: 0.9, vol: 0.16 + e.lv * 0.03, x: e.x, gap: 0.14 }); },
  knock(e) { play(n++ % 2 ? 'woodhit1' : 'woodhit2', { rate: 1.05, vol: 0.28, x: e.x, gap: 0.09 }); },
  burst(e) { if (!play(['wood1', 'wood2', 'wood3'][n++ % 3], { rate: 0.85, vol: 0.85, x: e.x })) note(150, { type: 'square', vol: 0.1, dur: 0.15, lp: 700 }); play('star', { vol: 0.4, delay: 0.08 }); haptic(25); },
  lostbar(e) { play('thud', { rate: 0.7, vol: 0.5, x: e.x }); },
  aim() { note(620, { type: 'triangle', vol: 0.1, dur: 0.07, lp: 2400 }); haptic(8); },
  rank(e) { chord(330 + e.lv * 30, [0, 4, 7, 12]); play('won', { rate: 0.9 + e.lv * 0.06, vol: 0.25 }); haptic(20); },
  legend() { play('rumble', { rate: 0.8, vol: 0.9 }); chord(294, [0, 7, 12, 16, 19], { vol: 0.12, dur: 0.5, delay: 0 }); haptic([30, 40, 60]); },
  heal() { chord(440, [0, 5, 9, 12], { type: 'sine' }); },
  haste() { chord(392, [0, 7, 12], { dur: 0.12 }); },
  ready() { play('star', { rate: 1.2, vol: 0.4 }); note(880, { type: 'sine', vol: 0.07, dur: 0.3, delay: 0.05 }); },
  blow(e) { const k = e.k; if (k === 'fire-a' || k === 'fire-b') { play('rumble', { rate: 0.7, vol: 0.9 }); play('whoosh', { rate: 0.5, vol: 0.6 }); } else if (k === 'frost-b') { for (let i = 0; i < 4; i++) play('glass1', { rate: 0.5 + i * 0.12, vol: 0.5, delay: i * 0.06, gap: 0.02 }); } else if (k === 'frost-a') { play('whoosh', { rate: 0.4, vol: 0.7 }); play('glass1', { rate: 0.6, vol: 0.4 }); } else if (k === 'archer-b') { play('twang', { rate: 0.35, vol: 0.9 }); play('rumble', { rate: 1.3, vol: 0.6 }); } else if (k === 'druid-a' || k === 'druid-b') { play('bong', { rate: 0.7, vol: 0.5 }); play('rumble', { rate: 0.9, vol: 0.6, delay: 0.1 }); } else if (k === 'tinker-a') { for (let i = 0; i < 5; i++) play('boom', { rate: 1.3, vol: 0.3, delay: i * 0.12, gap: 0.05 }); } else if (k === 'tinker-b') { for (let i = 0; i < 6; i++) play('woodhit1', { rate: 1.4 + i * 0.05, vol: 0.3, delay: i * 0.05, gap: 0.02 }); } else if (k === 'archer-a') { for (let i = 0; i < 4; i++) play('twang', { rate: 0.7 + i * 0.08, vol: 0.4, delay: i * 0.07, gap: 0.02 }); play('whoosh', { rate: 0.6, vol: 0.5, delay: 0.1 }); } haptic([15, 30, 40]); },
  relic() { chord(494, [0, 3, 7, 10, 15], { vol: 0.1, dur: 0.35 }); play('star', { rate: 0.8, vol: 0.5 }); haptic([15, 30, 15]); },
  choice() { play('star', { rate: 1, vol: 0.5 }); note(660, { type: 'sine', vol: 0.08, dur: 0.3 }); },
  goal() { chord(660, [0, 7, 12], { type: 'sine', vol: 0.11, dur: 0.18, delay: 0 }); play('star', { rate: 1.5, vol: 0.35, gap: 0.2 }); haptic(15); },
  thief() { play('whoosh', { rate: 1.3, vol: 0.5 }); chord(587, [0, 3, 6], { vol: 0.09, dur: 0.12 }); },
  phoenix() { play('whoosh', { rate: 0.5, vol: 0.8 }); play('rumble', { rate: 0.9, vol: 0.6 }); chord(392, [0, 4, 7, 12], { vol: 0.12, dur: 0.4 }); haptic([30, 40, 60]); },
  dry() { note(180, { type: 'triangle', vol: 0.1, dur: 0.1, lp: 900 }); },
  steam(e) { play('whoosh', { rate: 1.6, vol: 0.3, x: e.x, gap: 0.12 }); },
  over(e) { play('boom', { rate: 1.6, vol: 0.3, x: e.x, gap: 0.12 }); play('stonehit', { rate: 2.4, vol: 0.3, x: e.x, gap: 0.12 }); },
  crash(e) { play('boom', { rate: 0.5, vol: 1, x: e.x }); play('rumble', { rate: 0.9, vol: 0.8 }); haptic([50, 30, 30]); },
  flock(e) { if (e.k === 'shaman') play('bong', { rate: 1.3, vol: 0.35 }); },
  wind() { play('bong', { rate: 0.6, vol: 0.7 }); play('whoosh', { rate: 0.4, vol: 0.6 }); haptic([30, 30, 30]); },
  broke() { play('glass1', { rate: 0.7, vol: 0.7 }); chord(523, [0, 7, 12]); haptic(40); },
  call() { play('bong', { rate: 0.4, vol: 0.7 }); },
  thunder(e) { if (e.soft) { play('boom', { rate: 1.4, vol: 0.35, x: e.x, gap: 0.2 }); return; } play('rumble', { rate: 1.1, vol: 0.8, gap: 0.2 }); play('boom', { rate: 0.8, vol: 0.5, gap: 0.2 }); haptic(20); },
  nova(e) { play('glass1', { rate: 0.8, vol: 0.7, x: e.x }); },
  bigdead(e) { play('boom', { rate: 0.6, vol: 0.6, x: e.x, lp: 1200 }); },
  troll() { play('bong', { rate: 0.45, vol: 0.5 }); },
  boss() { play('bong', { rate: 0.3, vol: 0.9 }); play('rumble', { rate: 0.5, vol: 0.9, delay: 0.15 }); haptic([60, 60, 60]); },
  hurt() { play('thud', { rate: 0.8, vol: 0.4, gap: 0.45 }); haptic(12); },
  won() { play('won', { vol: 0.8 }); chord(392, [0, 4, 7, 12, 16, 19], { delay: 0.2 }); haptic([20, 40, 20, 40, 60]); },
  lost() { play('fail', { rate: 0.7, vol: 0.7 }); chord(262, [0, -3, -7], { dur: 0.4 }); haptic([80, 50, 80]); },
};
export const playEvents = (list) => { for (const e of list) EV[e.type]?.(e); };
export const tick = () => note(520, { type: 'triangle', vol: 0.09, dur: 0.07, lp: 2000 });
