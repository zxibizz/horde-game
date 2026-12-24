// The page: screens, the finger and the clock; the rules are in battle.js, the modules in ship.js, the picture in view.js,
// the sounds in sounds.js. The shell (window, sound, saving, updates, languages, settings) comes from kit/.
//
// A flight is nine battles of a minute or two, in three acts (run.js), with a map and a dock between them (flight.js); it is saved at every
// step and can be left at any moment. A battle stands still while the ship is open (a level gained: a plus to put); the finger has one thing in it:
// a tap on the field strikes there. What stays: the stage reached. On the home screen a bot plays behind the title.
import './lang.js';   // first: it puts the words into the page
import { VERSION } from './version.js';
import { createTelemetry } from './telemetry.js';
import { t } from './kit/i18n.js';
import { initShell, loop, Quality, view as win } from './kit/shell.js';
import { initAudio, muffleMusic } from './kit/audio.js';
import { load, save, loadSettings } from './kit/store.js';
import { initUpdate, home as updateHome } from './kit/update.js';
import { addIcons } from './kit/icons.js';
import { $, on, langSheet, settingsSheet, anySheetOpen, closeTopSheet, versionLabel } from './kit/ui.js';
import { perfStrip } from './kit/perf.js';
import { makeBattle, PLAYERS, DT, W, GRADES, KIND, KINDS, HAUL, fits } from './battle.js';
import { SIDES, ARMS, shipOf, goldOf, forkOf } from './ship.js';
import { newRun, choose, depart, battleOf, finish, whole, lenOf, further, beaten, onward, HOPS, ARENAS, KINGS } from './run.js';
import { el, svg, titleOf, strip, kit, map, dock, yard, yardOf, unfold, track } from './flight.js';
import { V0, fit, field, screenAt, scene, tell, draw, mini, face, modArt, kingArt, kindArt, nutArt } from './view.js';
import { hear, tick } from './sounds.js';

addIcons({
  heart: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  star: 'M12 17.27 18.180 21l-1.640-7.030L22 9.240l-7.190-.610L12 2 9.190 8.630 2 9.240l5.460 4.730L5.820 21z',
  crown: 'M5 16 3 5l5.500 5L12 4l3.500 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z',
  flag: 'M14.400 6 14 4H5v17h2v-7h5.600l.4 2h7V6z',
  tick: 'M9 16.200 4.800 12l-1.400 1.400L9 19 21 7l-1.400-1.400z',
  wrench: 'M22.700 19l-9.100-9.100c.9-2.300.4-5-1.500-6.900-2-2-5-2.400-7.400-1.300L9 6 6 9 1.600 4.700C.4 7.100.9 10.100 2.900 12.100c1.900 1.900 4.600 2.400 6.900 1.500l9.100 9.100c.4.4 1 .4 1.400 0l2.300-2.300c.5-.4.5-1.100.1-1.400z',
  dice: 'M19 3H5c-1.100 0-2 .9-2 2v14c0 1.100.9 2 2 2h14c1.100 0 2-.9 2-2V5c0-1.100-.9-2-2-2zM7.500 18c-.83 0-1.500-.67-1.500-1.500S6.670 15 7.500 15s1.500.67 1.500 1.500S8.330 18 7.500 18zm0-9C6.670 9 6 8.330 6 7.500S6.670 6 7.500 6 9 6.670 9 7.500 8.330 9 7.500 9zm4.500 4.500c-.83 0-1.500-.67-1.500-1.500s.67-1.500 1.500-1.500 1.500.67 1.500 1.500-.67 1.500-1.500 1.500zm4.500 4.500c-.83 0-1.500-.67-1.500-1.500s.67-1.500 1.500-1.500 1.500.67 1.500 1.500-.67 1.500-1.500 1.500zm0-9c-.83 0-1.500-.67-1.500-1.500S15.670 6 16.500 6s1.500.67 1.500 1.500S17.330 9 16.500 9z',
});
const query = new URLSearchParams(location.search), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), bot = PLAYERS[query.get('bot')] || null;
// the settings and the save have new names since 0.10: before it the game had no music, and its save was of another game
const SET_KEY = 'horde.set', SAVE_KEY = 'horde.one', old = loadSettings('horde.settings', { vol: 0.6, haptic: true });
const settings = loadSettings(SET_KEY, { vol: old.vol, music: 0.4, haptic: old.haptic });
const plain = (k) => { try { return +localStorage.getItem(k) || 0; } catch { return 0; } };
const progress = { open: clamp(plain('horde4.open') || 1, 1, GRADES), grade: clamp(plain('horde4.grade') || 1, 1, GRADES), taught: [], ...load(SAVE_KEY, 1, {}) };
{ const n = (v) => clamp(Math.floor(+v) || 1, 1, GRADES); progress.open = n(progress.open); progress.grade = n(progress.grade); if (!Array.isArray(progress.taught)) progress.taught = []; progress.run = whole(progress.run); }   // a spoiled save is not a spoiled game
progress.grade = Math.min(progress.grade, progress.open);
// for the checks: ?go=1 begins at once, &grade=N&seed=N&bot=good&hop=3&arena=lava&threat=mole&kind=ring&king=maw&cards=gun.twin,gun.near,side.oil,side.oil&mods=scatter,echo&at=60; the player's progress stays as it was
const trial = ['go', 'bot', 'grade'].some((k) => query.has(k)), keep = () => { if (!trial) save(SAVE_KEY, progress); };
const tele = createTelemetry({ off: trial });   // what is played goes to our own server, nothing personal
initAudio(settings, { tracks: ['meadow', 'night'] });

// ---------- the picture ----------
let mode = 'load', S = null, run = null, acc = 0, ticks = 0, still = 2, cv = null, left = 0;
const perf = perfStrip(), quality = new Quality();
let perfCv = null; if (perf) { perfCv = document.createElement('canvas'); perfCv.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:9'; document.body.append(perfCv); }
function resize() {
  const w = win.w || innerWidth, h = win.h || innerHeight, col = Math.min(w, Math.round(h * 0.66)), next = document.createElement('canvas');
  // a new canvas for every size (kit/shell.js says why); the old one gives its memory back at once
  next.id = 'field'; left = Math.round((w - col) / 2); next.style.cssText = `left:${left}px;width:${col}px;height:${h}px`; if (cv) { cv.replaceWith(next); cv.width = cv.height = 0; } else document.body.prepend(next); cv = next;
  V0.q = quality.value; document.documentElement.style.setProperty('--col', `${col}px`); document.documentElement.style.setProperty('--gap', `${left}px`);
  const foot = clamp(h * 0.1, 66, 88) * Math.min(1.35, col / 390) + (win.insets?.b || 0) * 0.6; document.documentElement.style.setProperty('--foot', `${foot}px`); fit(cv, col, h, foot, (win.top || 0) + 58); still = 2;
  if (perfCv) { perfCv.width = win.w * 2; perfCv.height = win.h * 2; perfCv.style.width = `${win.w}px`; perfCv.style.height = `${win.h}px`; }
}

// ---------- a battle ----------
function begin(o) { S = makeBattle(o); S.bot = bot; acc = 0; scene(S); still = 2; }
// behind the title: the middle of somebody's flight
const SHOW = [['auto', 'arm.rocket', 'gun.boom', 'side.oil', 'side.frost', 'blow.split'], ['scatter', 'arm.gun', 'gun.wall', 'side.frost', 'blow.burst', 'side.turret', 'drone.wing'], ['plasma', 'arm.grav', 'gun.over', 'side.coil', 'side.pylon', 'blow.hole'], ['mortar', 'arm.laser', 'gun.split', 'side.coil', 'side.void', 'blow.cross', 'blow.trail'],
  ['auto', 'arm.wave', 'gun.near', 'side.frost', 'side.coil', 'blow.ram'], ['mortar', 'arm.saw', 'gun.volley', 'side.void', 'blow.back', 'side.frost'], ['scatter', 'arm.rail', 'gun.kick', 'side.coil', 'blow.shrap', 'side.pylon', 'drone.wing'], ['plasma', 'arm.swarm', 'gun.huge', 'side.oil', 'blow.flock', 'side.void']];
function demo() {
  const n = Math.floor(Math.random() * 1e6), [base, ...own] = SHOW[n % SHOW.length]; begin({ seed: 1 + n, cards: [...own, ...own.filter((c) => !c.startsWith('arm')).slice(0, 3)], mods: [base], stop: { hop: 2, arena: ARENAS[n % 4], threat: ['troll', 'banner', 'mole'][n % 3], danger: 1 } });
  S.demo = 1; S.bot = PLAYERS.good; for (let i = 0; i < 30 * (12 + (n % 20)) && !S.over; i++) once(false);
}
function once(loud) {
  if (S.bot && (S.pause || ticks++ % 8 === 0)) S.bot(S); if (S.pause) return; S.step(); const l = S.ev.splice(0); if (!loud && !S.shown) return;
  for (const e of l) { tell(e); if (loud) { hear(e); notice(e); } }
}
// ---------- the flight ----------
const seedOf = () => (query.has('seed') ? +query.get('seed') : 1 + Math.floor(Math.random() * 1e6)), log = () => { if (!trial) { progress.run = ['won', 'lost'].includes(run.at) ? null : run; keep(); } };
function fresh() {
  const list = (k) => (query.get(k) || '').split(',').filter(Boolean); run = newRun(seedOf(), trial && query.has('grade') ? clamp(+query.get('grade'), 1, GRADES) : progress.grade, trial ? clamp(+query.get('hop') || 0, 0, HOPS - 1) : 0);
  if (!trial) { tele.start(run, { open: progress.open, screen: [innerWidth, innerHeight, Math.round(devicePixelRatio * 100) / 100], app: matchMedia('(display-mode: standalone)').matches }); log(); return; } if (query.get('to') !== 'kit') { const own = list('cards'), mods = list('mods'); choose(run, 0); if (own.length || mods.length) run.ship = shipOf(own, mods); run.scrap = +query.get('scrap') || 0; run.points = +query.get('points') || 0; } if (KINGS.includes(query.get('king'))) { run.king = query.get('king'); for (const s of run.stops) if (s.king) s.king = run.king; }
  const s = run.stops[0]; const as = query.get('kind'); if (as) delete s.lead; if (KINDS.includes(as) && !s.king) { s.kind = as; if (as === 'rush') s.arena = 'space'; else if (s.arena === 'space') s.arena = ARENAS[0]; } else if (as) { delete s.kind; if (s.arena === 'space') s.arena = ARENAS[0]; }
  if (s.kind !== 'rush' && ARENAS.includes(query.get('arena'))) s.arena = query.get('arena'); if (KIND[query.get('threat')] && !s.king) s.threat = query.get('threat'); if (!s.king && !fits(s.threat, s.kind)) s.threat = 'runner';
}
// where the flight stands: the fork, the dock, a battle broken off (it begins anew, the same one)
function go() { if (!run) fresh(); if (run.at === 'kit') toKit(); else if (run.at === 'dock') toDock(); else if (run.at === 'fight') start(); else toMap(); }
// a finger still busy with the battle must not buy or choose anything
function calm(id) { const c = $(id).classList; c.add('calm'); setTimeout(() => c.remove('calm'), 450); }
function toKit() { mode = 'kit'; muffleMusic(false); show('kit'); calm('kit'); kit(run, () => { tele.kit(run); log(); toMap(); }); }
function toMap() { tele.map(); mode = 'map'; muffleMusic(false); show('map'); calm('map'); map(run, () => { log(); start(); }); $('mapGot').onclick = () => ship('map'); }
function toDock(back = false) { mode = 'dock'; show('dock'); calm('dock'); if (!back) tele.dock(run); dock(run, () => { log(); tele.deal(run); }, toMap, () => ship('dock')); }
function start() {
  if (!run) fresh(); if (run.at === 'kit') choose(run, 0); if (run.at === 'map') depart(run, 0); if (run.at !== 'fight') return; begin(battleOf(run)); tele.battle(run, S); if (!trial && !run.tid) { run.tid = `${run.seed}-${Date.now().toString(36)}`; log(); }   // a flight saved before 0.21
  if (trial) for (const at = +query.get('at') || 0; S.t < at && !S.over;) { if (S.pause) PLAYERS.plan(S); PLAYERS.good(S); S.step(); S.ev.length = 0; S.wall = 100; }
  S.shown = 1; mode = 'play'; hintT = 0; pend = []; $('bossSign').replaceChildren(...(S.habit ? [kingArt(S.habit, 40)] : S.lead ? [face(S.lead, 46, 42)] : S.kind === 'duel' ? [face('ace', 52, 40)] : S.kind === 'raid' ? [nutArt(34), el('b', 'num')] : [])); $('bossBar').hidden = true; $('pips').replaceChildren(...Array.from({ length: S.waves }, () => el('i'))); muffleMusic(false); show(null); hud(); if (S.kind) { S.cry = { s: t(`kind.${S.kind}`), t: 0 }; later(S.kind); } if (S.pause) ship('battle');
}

// ---------- words: the name of what is coming, and a hint the first time one meets it ----------
let pend = [], hintT = 0;
const known = (k) => progress.taught.includes(k), learn = (k) => { if (!known(k)) { progress.taught.push(k); keep(); } };
const WITH = { saucer: 'saucer', shield: 'shield', mole: 'mole', banner: 'banner', hive: 'hive', troll: 'troll', chief: 'chief', queen: 'queen', dome: 'boss' };
function notice(e) {
  if (e.type === 'ship') ship('battle'); else if (e.type === 'seen' && WITH[e.k]) later(e.k); else if (e.type === 'dome' && S.kind !== 'duel') later('dome'); else if (e.type === 'supply' && S.t > 20) later('keg'); else if (e.type === 'strike') { learn(e.k); if (hintK === e.k) hintT = 0; } else if (['vent', 'eaten', 'mute'].includes(e.type) && !e.gas) later(e.type);
}
let hintK = ''; const later = (k) => { if (!known(k) && !pend.includes(k) && !S.bot) pend.push(k); };
function hints(dt) {
  if (hintT > 0 && (hintT -= dt) <= 0 || !hintT) $('hint').hidden = true;
  const first = S.arm, need = first && S.charge >= 1 && !known(first) && !S.bot ? first : null;
  if (!(hintT > 0)) { const k = need || pend.shift(); if (k) { hintK = k; if (!need) learn(k); hintT = need ? 60 : 5; $('hint').replaceChildren(need ? mini(k, 44) : k === 'keg' ? mini('field', 44) : k === 'vent' ? mini('fire', 44) : k === 'eaten' ? kingArt('maw', 44) : k === 'mute' ? kingArt('mute', 44) : KINDS.includes(k) ? kindArt(k, 44) : face(WITH[k], 44, 44), t(`hint.${k}`)); $('hint').hidden = false; } }
  // the finger shows where a first blow would tell
  let at = null; if (need && hintK === need) { let b = 0; for (const e of S.e) if (!e.dead && !(e.come > 0) && e.y < 520 && !S.props.some((p) => Math.hypot(p.x - e.x, p.y - e.y) < 50)) { let n = 0; for (const p of S.e) if (!p.dead && Math.hypot(p.x - e.x, p.y - e.y) < 70) n++; if (n > b) { b = n; at = e; } } }
  $('finger').hidden = !at; if (at) { const p = screenAt(at.x, at.y); $('finger').style.transform = `translate(${(left + p.x).toFixed(0)}px, ${p.y.toFixed(0)}px)`; }
}
const set = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; if (k === 'text') el.textContent = v; else el.style[k] = v; } };
let hudWave = -1;
function hud() {
  set($('hp'), 'transform', `scaleX(${(S.wall / 100).toFixed(3)})`); $('hpBox').classList.toggle('low', S.wall < 30); set($('xp'), 'transform', `scaleX(${S.fill().toFixed(3)})`); set($('rank'), 'text', `${S.hop + 1}/${run ? lenOf(run) : HOPS}`); $('xpBox').classList.toggle('done', !S.rise && !S.more());
  if (S.wave !== hudWave) { hudWave = S.wave; [...$('pips').children].forEach((e, i) => { e.className = i < S.wave - 1 ? 'on' : i === S.wave - 1 ? 'on now' : ''; }); }
  const raid = S.kind === 'raid'; $('bossBar').hidden = !S.boss && !raid; $('bossBar').classList.toggle('loot', raid);   // of a raid the bar tells how much of the scrap is got
  if (raid) { set($('bossHp'), 'transform', `scaleX(${(S.loot / HAUL).toFixed(3)})`); set($('bossSign').lastChild, 'text', `${S.loot}/${HAUL}`); } else if (S.boss) set($('bossHp'), 'transform', `scaleX(${Math.max(0, S.boss.hp / S.boss.max).toFixed(3)})`);
}

// ---------- the ship ----------
// one screen for all its places: a level gained in battle, the pause, the dock and the map. In battle nothing is settled till it is closed
let from = null, openedAt = 0;
function ship(where) {
  if (where === 'battle' && (S.bot || mode === 'ship')) return; from = where; mode = 'ship'; openedAt = performance.now(); unfold(null); const inside = where === 'battle' || where === 'pause';
  if (inside) { $('hint').hidden = $('finger').hidden = true; if (hintT > 5) hintT = 0; }
  $('ship').classList.toggle('space', !inside); $('shipWord').textContent = t(where === 'battle' ? 'ship.level' : 'ship'); $('btnShip').textContent = t(inside ? 'play' : 'ship.done'); calm('ship'); show('ship'); $('shipRows').scrollTop = 0;
  yard(inside ? { ship: S.ship, points: () => S.points, cost: () => 0, can: () => S.points > 0, plus: S.plus, minus: S.minus, added: (n) => S.added.includes(n) } : yardOf(run, () => { log(); if (from === 'dock') tele.deal(run); }));
}
function shut() {
  if (mode !== 'ship' || performance.now() - openedAt < 380) return; tick(); if (from === 'dock') { toDock(true); return; } if (from === 'map') { toMap(); return; }
  if (from === 'pause') tele.pause(false); mode = 'play'; const l = S.added.map((n) => S.ship[n]); S.close(); for (const e of S.ev.splice(0)) { tell(e); hear(e); } const m = l.find((q) => q.gold) || l.find((q) => q.to && q.lv === forkOf(q.k)); if (m) S.cry = { s: `${m.gold ? t(`c.gold.${goldOf(m)}`) : titleOf(m)}!`, gold: !!m.gold, t: 0 }; show(null); lastT = undefined;
}
on('btnShip', shut);

// ---------- the clock ----------
let lastT;
loop((dt, now) => {
  if (!S || !cv) return; const t0 = performance.now(); let go = ['play', 'home', 'over'].includes(mode) ? dt : 0;
  if (document.body.dataset.land !== S.arena) document.body.dataset.land = S.arena;
  if (V0.stop > 0 && go) { V0.stop -= dt; go *= 0.08; }   // the blow lands: for a moment all stands still
  if (mode === 'over') go *= 0.6;
  if (go) {
    acc = Math.min(0.12, acc + go); while (acc >= DT && !(S.pause && !S.bot)) { acc -= DT; once(mode !== 'home'); if (V0.stop > 0) { acc = 0; break; } }
    if (S.demo && (S.over || S.t > 90)) { demo(); S.shown = 1; }
    if (mode === 'play') { hud(); hints(dt); if (S.over) { mode = 'over'; overT = 1.5; $('hint').hidden = $('finger').hidden = true; } } else if (mode === 'over' && (overT -= dt) <= 0) after();
  } else if (still <= 0 && !perf) return;
  still--; draw(go);
  const work = performance.now() - t0; if (perf) { const c = perfCv.getContext('2d'); c.clearRect(0, 0, perfCv.width, perfCv.height); perf.draw(c, perfCv.width, perfCv.height, 2, `v${VERSION} ${V0.dpr.toFixed(2)}x ${S.e.length}e`); perf.frame(now, work); }
  if (mode === 'play' && lastT !== undefined) tele.frame(now - lastT);
  if (mode === 'play' && quality.watch(now - (lastT ?? now), work + 6)) { resize(); draw(0); } lastT = now;   // (+6: the GPU's share is not seen from here; the new canvas is empty, and it is shown at once)
});

// ---------- the finger ----------
document.addEventListener('pointerdown', (e) => { if (mode !== 'play' || e.target !== cv || e.pointerType === 'mouse' && e.button !== 0) return; const p = field(e.clientX - left, e.clientY); if (p.y < S.box.b - 20) return; S.tap(p.x, p.y); });
document.addEventListener('keydown', (e) => {
  if (anySheetOpen() || e.repeat) return; if (mode === 'ship') { if (e.code === 'Escape' || e.code === 'Enter' && e.target === document.body) shut(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'pause') resume(); } else if (e.code === 'Space' && mode === 'play') { e.preventDefault(); let b = null, n = 0; for (const o of S.e) if (!o.dead && !(o.come > 0)) { const v = S.e.filter((p) => !p.dead && Math.hypot(p.x - o.x, p.y - o.y) < 80).length; if (v > n) { n = v; b = o; } } if (b) S.tap(b.x, b.y); }
});

// ---------- screens ----------
function show(id) { for (const s of ['home', 'kit', 'map', 'dock', 'pause', 'ship', 'end']) $(s).hidden = s !== id; const off = ['home', 'kit', 'map', 'dock', 'end'].includes(id) || id === 'ship' && !['battle', 'pause'].includes(from); $('hud').hidden = off; if (off) $('hint').hidden = $('finger').hidden = $('bossBar').hidden = true; still = 2; }
// a flight that waits: go on with it, or give it up (with a second tap) and choose the stage again
let sure = false;
function homeWords() {
  const r = trial ? null : progress.run; $('playWord').textContent = t(r ? 'resume' : 'play'); $('btnNew').hidden = !r; $('btnNew').textContent = t(sure ? 'fresh.sure' : 'fresh'); $('btnNew').classList.toggle('sure', sure); $('waits').hidden = !r; if (r) $('waits').replaceChildren(`${t('stage')} ${r.grade}`, el('span', 'num', `${r.hop + 1}/${lenOf(r)}`), svg('heart'), el('span', 'num', String(r.hull)));
  $('stageRow').hidden = !!r || progress.open < 2; $('stageN').textContent = `${t('stage')} ${progress.grade}`; $('btnLess').disabled = progress.grade <= 1; $('btnMore').disabled = progress.grade >= progress.open;
}
function home() { tele.cut(true); mode = 'home'; sure = false; run = trial ? null : progress.run; muffleMusic(false); show('home'); homeWords(); demo(); S.shown = 1; updateHome(); }
on('btnNew', () => { tick(); if (!sure) sure = true; else { sure = false; if (progress.run) tele.quit(progress.run); run = progress.run = null; keep(); } homeWords(); });
const stage = (d) => { progress.grade = clamp(progress.grade + d, 1, progress.open); tick(); keep(); homeWords(); };
on('btnLess', () => stage(-1)); on('btnMore', () => stage(1));
let overT = 0;
function pause() { if (mode !== 'play' || S.over) return; tele.pause(true); mode = 'pause'; $('finger').hidden = true; $('gotAll').replaceChildren(...strip(S.ship, 40)); $('mineUp').hidden = !S.points; $('mineUp').textContent = `+${S.points}`; show('pause'); }
function resume() { if (mode !== 'pause') return; tele.pause(false); mode = 'play'; show(null); lastT = undefined; }
// the battle is over: on to the dock, or the flight has ended
function after() { if (!run || run.at !== 'fight') return; tele.over(); finish(run, S); log(); if (run.at === 'dock') toDock(); else { tele.end(run); end(); } }
// the end of a flight: how far it came, what did the work, and what was built
function end() {
  mode = 'end'; const won = beaten(run), up = won && run.grade === progress.open && progress.open < GRADES && !trial; if (up) { progress.open++; keep(); } if (!won) muffleMusic(true);
  $('endWord').textContent = t(won ? 'won' : 'lost'); $('end').classList.toggle('won', won); $('endStage').textContent = `${t('stage')} ${run.grade}`; $('endTrack').replaceChildren(...track(run, run.at === 'won' ? lenOf(run) : run.hop));
  const m = S.ship, squall = [m.arm?.k, m.arm2?.k].includes('gun'), by = {}; for (const [k, v] of Object.entries(run.by)) { const own = k === 'gun' && !squall && !run.by.base ? 'base' : [...ARMS, 'base', 'drone'].includes(k) || S.sides.some((h) => h?.k === k) || run.been?.includes(k) ? k : 'field'; by[own] = (by[own] || 0) + v; }   // ('gun': before 0.26 both the squall and the gun that fires by itself)
  const sum = Object.values(by).reduce((a, b) => a + b, 0) || 1, rows = Object.entries(by).filter(([, v]) => v / sum > 0.015).sort((a, b) => b[1] - a[1]).slice(0, 6), top = rows[0]?.[1] || 1, gun = m.gun?.k || 'auto', name = (k) => t(k === 'base' ? `mod.${gun}` : k === 'gun' ? 'c.arm.gun' : `who.${k}`), pic = (k, s = 34) => (k === 'base' ? modArt(gun, s) : SIDES.includes(k) ? face(k, s, s * 1.1) : mini(k, s));
  // what was built: the arm with what it has grown into, the second one; and the two that did the most together
  const crown = [m.side0, m.side1, m.gun, m.arm].find((q) => q?.gold), two = rows.slice(0, 2), chief = crown || m.arm;
  $('endBuild').className = crown ? 'gold' : ''; $('endBuild').replaceChildren(modArt(chief.k, 60), el('span', '', el('b', '', crown ? t(`c.gold.${goldOf(crown)}`) : [titleOf(m.arm), m.arm2 && t(`c.arm.${m.arm2.k}`), m.gun && titleOf(m.gun)].filter(Boolean).join(' + ')), two.length > 1 ? el('small', '', `${name(two[0][0])} + ${name(two[1][0])} — ${Math.round((two[0][1] + two[1][1]) / sum * 100)}% ${t('damage')}`) : null));
  $('endRows').replaceChildren(...rows.map(([k, v]) => { const bar = el('i'); bar.style.transform = `scaleX(${(v / top).toFixed(3)})`; return el('li', '', pic(k), el('span', '', name(k), el('u', '', bar)), el('b', 'num', `${Math.round(v / sum * 100)}%`)); }));
  $('endGot').replaceChildren(...strip(S.ship, 34)); const next = won && run.grade < progress.open; $('btnFar').hidden = !further(run); $('btnFar').onclick = () => { if (!onward(run)) return; tele.far(run); log(); tick(); toDock(); }; $('nextWord').textContent = next ? `${t('stage')} ${run.grade + 1}` : t('again'); $('btnNext').onclick = () => { if (next) { progress.grade = run.grade + 1; keep(); } run = null; go(); }; show('end');
}
on('btnPlay', () => go()); on('btnKitHome', home); on('mine', () => { if (mode === 'pause') ship('pause'); }); on('btnMapHome', home); on('btnDockHome', home); on('btnPause', pause); on('btnResume', resume); on('btnHome', home); on('btnEndHome', home);
const langs = langSheet({ beforeReload: keep }), sets = settingsSheet(settings, { save: () => save(SET_KEY, settings), music: true });
on('btnLang', () => langs.open()); on('btnSet', () => sets.open()); on('btnPauseSet', () => sets.open());
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); tele.cut(); } });
addEventListener('pagehide', () => tele.cut()); addEventListener('online', () => tele.flush()); tele.flush();
initUpdate({ button: $('btnUpdate'), idle: () => mode === 'home' && !anySheetOpen() });
versionLabel($('home'), VERSION);

show('home'); homeWords(); initShell({ resize });
// the letters over the battle are drawn on the canvas: they need the font to be there
Promise.race([Promise.all([document.fonts.load('900 18px Nunito', '1'), document.fonts.load('800 18px Nunito', t('app.name'))]), new Promise((r) => { setTimeout(r, 1500); })]).catch(() => {}).then(() => { document.body.classList.add('ready'); if (!trial) home(); else if (['kit', 'map'].includes(query.get('to'))) go(); else if (query.get('to') === 'dock') { start(); S.close(); S.over = 'won'; after(); } else start(); });
window.__horde = { get S() { return S; }, get mode() { return mode; }, get run() { return run; }, progress, quality, settings, start, home, after, pause, resume, ship, shut, dock: toDock, field, screenAt, W, closeTopSheet, get left() { return left; },
  // for the checks: n steps at once, the pluses go by the plan
  step(n, until = null) { for (let i = 0; i < n && !S.over && !until?.(S); i++) { if (S.pause) PLAYERS.plan(S); S.step(); for (const e of S.ev.splice(0)) tell(e); } hud(); still = 2; } };
