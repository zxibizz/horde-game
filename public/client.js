// The page: screens, taps and the clock; the rules are in sim.js, the picture in view.js, the sounds in sounds.js.
// The shell (window, sound, saving, updates, languages, settings) comes from kit/.
//
// A battle is about three and a half minutes: pairs of barrels, the horde, and its chief at the end. It stands still
// while a way or a relic is being picked, and runs slowly while a blow is being aimed: a tap on the hero, then a tap
// on the field (or one drag from him to the field; a second tap on him — he strikes where he thinks best).
// A win opens the next level (a tougher horde of another kind); any level already open and any hero to begin with are
// picked on the home screen, where a bot plays a battle behind the title.
import './lang.js';   // first: it puts the words into the page
import { VERSION } from './version.js';
import { t } from './kit/i18n.js';
import { initShell, loop, Quality, view as win } from './kit/shell.js';
import { initAudio } from './kit/audio.js';
import { load, save, loadSettings } from './kit/store.js';
import { initUpdate, home as updateHome } from './kit/update.js';
import { addIcons } from './kit/icons.js';
import { $, on, langSheet, settingsSheet, anySheetOpen, closeTopSheet, versionLabel } from './kit/ui.js';
import { perfStrip } from './kit/perf.js';
import { makeSim, BOTS, HEROES, BOSS_AT, DT } from './sim.js';
import { RELIC_LIST, BLOWS, themeOf } from './forms.js';
import { createView, lookOf } from './view.js';
import { playEvents, tick } from './sounds.js';

addIcons({
  heart: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  skull: 'M12 2C7 2 3 5.8 3 10.5c0 2.9 1.5 5.4 3.8 6.9V20c0 .6.4 1 1 1H9v-2h1.5v2h3v-2H15v2h1.200c.6 0 1-.4 1-1v-2.600C19.500 15.900 21 13.400 21 10.500 21 5.800 17 2 12 2zM8.500 13.500a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm3.500 3-1.200-2h2.400zm3.500-3a2 2 0 1 1 0-4 2 2 0 0 1 0 4z',
  time: 'M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.030-6.610 1.420-1.420c-.43-.51-.9-.99-1.410-1.410l-1.420 1.420A8.962 8.962 0 0 0 12 4c-4.970 0-9 4.030-9 9s4.020 9 9 9a8.994 8.994 0 0 0 7.030-14.610zM12 20c-3.870 0-7-3.130-7-7s3.130-7 7-7 7 3.130 7 7-3.130 7-7 7z',
  bolt: 'M11 21h-1l1-7H7.500c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.480 10.940 10.420 7.540 13 3h1l-1 7h3.500c.49 0 .56.330.47.510l-.07.150C12.960 17.550 11 21 11 21z',
});
const SET_KEY = 'horde.settings', SAVE_KEY = 'horde.save';
const settings = loadSettings(SET_KEY, { vol: 0.6, music: 0, haptic: true });
const progress = { open: 1, level: 1, lead: 'archer', wins: 0, taught: 0, ...load(SAVE_KEY, 1, {}) };
progress.open = Math.max(1, progress.open | 0); progress.level = Math.min(progress.open, Math.max(1, progress.level | 0));
if (!HEROES.includes(progress.lead)) progress.lead = 'archer';
const query = new URLSearchParams(location.search);
// for the checks: ?level=N&seed=N&bot=good plays by itself; the player's own progress stays as it was
const trial = query.has('level') || query.has('bot');
const saveProgress = () => { if (!trial) save(SAVE_KEY, progress); };
initAudio(settings);

// ---------- the game ----------
let mode = 'load', view = null, S = null, acc = 0, needFrame = true, aiming = null;
const perf = perfStrip(), quality = new Quality();
let perfCv = null;
if (perf) { perfCv = document.createElement('canvas'); perfCv.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:9'; document.body.append(perfCv); }

function resize() {
  if (!view) return;
  const w = win.w || innerWidth, h = win.h || innerHeight, shown = Math.min(w, h * 0.64);
  view.resize(w, h, Math.min(3, devicePixelRatio || 1, Math.sqrt(3.2e6 / Math.max(1, shown * h))) * quality.value);
  view.fine = quality.value > 0.9 ? 1 : quality.value > 0.75 ? 0.7 : 0.45;
  document.documentElement.style.setProperty('--col', view.width + 'px');
  needFrame = true;
  if (perfCv) { perfCv.width = win.w * 2; perfCv.height = win.h * 2; perfCv.style.width = win.w + 'px'; perfCv.style.height = win.h + 'px'; }
}
initShell({ resize });

function battle(o) { S = makeSim(o); view.setBattle(S); acc = 0; aiming = null; }
// the home screen: a bot plays, from a minute in, with everybody on the field
function demo() {
  battle({ seed: 1 + Math.floor(Math.random() * 1e6), level: 1, lead: progress.lead });
  S.demo = 1;
  S.call(0, progress.lead, 2, 'ab'[S.id % 2]);
  HEROES.filter((k) => k !== progress.lead).sort(() => Math.random() - 0.5).slice(0, 3).forEach((k, i) => S.call(i + 1, k, 3 - (i % 3), 'ab'[i % 2]));
  for (let i = 0; i < 30 * 16; i++) advance(false);
}
function advance(sound) {
  const bot = S.demo ? BOTS.random : query.get('bot') && BOTS[query.get('bot')];
  if (bot && (S.choice || Math.round(S.t * 30) % 12 === 0)) bot(S);
  S.step(DT);
  if (sound) { playEvents(S.ev); for (const e of S.ev) notice(e); }
  S.ev.length = 0;
}

// ---------- words over the battle ----------
function shout(text, cls) {
  const el = $('shout');
  el.className = ''; void el.offsetWidth;   // the animation from the start again
  el.textContent = text; el.className = 'go ' + cls;
}
function notice(e) {
  if (e.type === 'legend') shout(t('way.' + S.banner.form), S.banner.k);
  else if (e.type === 'boss') shout(t('boss'), 'boss');
  else if (e.type === 'wind') shout(t('hint.wind'), 'boss');
  else if (e.type === 'broke') shout(t('hint.broke'), 'druid');
  else if (e.type === 'barrels') view.warm(S.barrels.filter((b) => HEROES.includes(b.k)).map((b) => { const q = S.hero(b.k), lv = Math.min(4, (q?.lv || 0) + b.up); return lookOf(b.k, lv > 2 && !q?.way ? 2 : lv, q?.way); }));
  else if (e.type === 'choice') choose();
  else if (e.type === 'relic') bag();
}
const set = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; if (k === 'text') el.textContent = v; else el.style[k] = v; } };
function hud() {
  set($('life'), 'transform', `scaleX(${S.life.toFixed(3)})`);
  $('lifeBox').classList.toggle('low', S.life < 0.3);
  set($('road'), 'transform', `scaleX(${Math.min(1, S.t / BOSS_AT).toFixed(3)})`);
  set($('hurt'), 'opacity', String(Math.max(0, Math.min(0.75, (0.5 - (S.t - S.hurtAt)) * 1.6)).toFixed(2)));
  $('boss').hidden = !S.boss; $('over').classList.toggle('chief', !!S.boss);
  if (S.boss) set($('bossLife'), 'transform', `scaleX(${Math.max(0, S.boss.hp / S.boss.max).toFixed(3)})`);
  const en = $('energy');
  en.hidden = !S.squads.some((q) => q.way) || !!S.over;
  if (!en.hidden) { if (en.children.length !== S.cap) en.innerHTML = '<span><i></i></span>'.repeat(S.cap); [...en.children].forEach((c, i) => { const f = Math.max(0, Math.min(1, S.energy - i)); const v = f.toFixed(2); if (c._f !== v) c.style.setProperty('--f', c._f = v); c.classList.toggle('full', f > 0.999); }); }
  const c = S.combo, on = c.n >= 15 && S.t - c.last < 1.2;
  set($('combo'), 'opacity', on ? '1' : '0');
  if (on) set($('combo'), 'text', '×' + c.n);
  hints();
}
// the first battles show where to tap: a barrel, a hero who can strike, where to strike, a shaman
function hints() {
  const b = S.barrels.filter((o) => !o.done && o.z > -44);
  let at = null, word = '';
  if (S.over) { /* nothing to do any more */ } else if (aiming) { word = 'hint.aim'; if (!(progress.taught & 8) && !aiming.held) at = { x: aiming.x, z: aiming.z, flat: 1 }; }
  else if (!(progress.taught & 1) && b.length === 2 && !S.focus) { at = b[Math.floor(S.t / 1.6) % 2]; word = 'hint.barrel'; }
  else if (!(progress.taught & 8)) { const q = S.squads.find((o) => S.ready(o) && !(o.auto > 0)); if (q) { at = q; word = 'hint.hero'; } }
  if (!at && !word && !S.over && !(progress.taught & 4) && !S.focus) { const e = S.e.find((o) => o.ward && !o.dead && o.z > -42); if (e) { at = e; word = 'hint.shaman'; } }
  $('finger').hidden = !at; $('hint').hidden = !word;
  if (word) set($('hint'), 'text', t(word));
  if (!at) return;
  const [x, y] = view.screenOf(at);
  $('finger').style.transform = `translate(${x.toFixed(0)}px, ${(y + 10).toFixed(0)}px)`;
}
const taught = (bit) => { if (!(progress.taught & bit)) { progress.taught |= bit; saveProgress(); } };
// the relics of this battle: small pictures under the bars, with words on the pause
const relicPic = (k, cls = '') => { const i = RELIC_LIST.indexOf(k); return `<span class="relic ${cls}" style="background-position:${(i % 4) * 33.333}% ${(i >> 2) * 33.333}%"></span>`; };
function bag() {
  const L = Object.keys(S.relics);
  $('bag').innerHTML = L.map((k) => relicPic(k)).join('');
  $('pauseBag').innerHTML = L.map((k) => `<li>${relicPic(k)}<span><b>${t('relic.' + k)}</b>${t('relic.' + k + '.d')}</span></li>`).join('');
}

// ---------- a choice: a way or a relic ----------
let openedAt = 0;
function choose() {
  if (S.demo || BOTS[query.get('bot')] || mode !== 'play' || !S.choice) return;   // (a bot picks by itself)
  mode = 'choice'; openedAt = performance.now(); setAim(null);
  const c = S.choice, way = c.type === 'way';
  $('pickWord').textContent = t(way ? 'pick.way' : 'pick.relic');
  $('picks').className = way ? 'ways' : 'relics';
  $('picks').innerHTML = c.opts.map((o, i) => {
    if (!way) return `<button data-i="${i}">${relicPic(o)}<span><b>${t('relic.' + o)}</b>${t('relic.' + o + '.d')}</span></button>`;
    const f = `${c.q.k}-${o}`;
    return `<button data-i="${i}" class="${c.q.k}"><img src="art/face/${lookOf(c.q.k, 4, o)}.webp" alt=""><b${t('way.' + f).split(' ').some((w) => w.length > 9) ? ' class="long"' : ''}>${t('way.' + f)}</b><span>${t('way.' + f + '.d')}</span><span class="blow"><i>${'◆'.repeat(BLOWS[f].cost)}</i> ${t('way.' + f + '.b')}</span></button>`;
  }).join('');
  if (way) view.warm(c.opts.map((o) => lookOf(c.q.k, c.q.due, o)));
  show('choose');
}
$('picks').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || mode !== 'choice' || performance.now() - openedAt < 350) return;   // (a tap meant for the battle is not a choice)
  S.pick(+b.dataset.i); bag();
  mode = 'play'; show(null); loop.prev = undefined;
});

// ---------- the clock ----------
loop((dt, now) => {
  if (!view || !S) return;
  const t0 = performance.now();
  if (mode !== 'pause' && mode !== 'load' && mode !== 'choice') {
    // the end is slower for a moment: one sees how it happened
    if (aiming && ((aiming.left -= dt) <= 0 || !S.ready(aiming.q))) setAim(null);
    acc = Math.min(0.1, acc + dt * (aiming ? 0.16 : S.over && !S.demo && S.t - S.overAt < 0.8 ? 0.45 : 1));
    while (acc >= DT && mode !== 'choice') { acc -= DT; advance(mode === 'play'); }
    if (S.demo && (S.over || S.t > 120)) demo();
    if (mode === 'play') { hud(); if (S.over && S.t - S.overAt > 2) finish(); }
  } else if (!needFrame && !perf) return;
  needFrame = false;
  view.render(mode === 'pause' || S.choice ? 1 : Math.min(1, acc / DT));
  const work = performance.now() - t0;
  if (perf) {
    const ctx = perfCv.getContext('2d'); ctx.clearRect(0, 0, perfCv.width, perfCv.height);
    perf.draw(ctx, perfCv.width, perfCv.height, 2, `v${VERSION} ${view.renderer.getPixelRatio().toFixed(2)}x ${view.renderer.info.render.calls}dc ${S.e.length}e`);
    perf.frame(now, work);
  }
  if (mode === 'play' && quality.watch(now - (loop.prev ?? now), work + 6)) resize();   // (+6: the GPU's share is not seen from here)
  loop.prev = now;
});

// ---------- input ----------
// aiming: {q — whose blow, x z — where, left — seconds to decide, held — the finger is down, from — where it went down}
function setAim(a) { aiming = a; if (view) view.aim = a; if (!a && $('hint')) $('hint').hidden = $('finger').hidden = true; }
const point = (e) => { const g = view.ground(e.clientX, e.clientY); if (!g.low) { aiming.x = g.x; aiming.z = g.z; } return g; };
function strike(q, x, z) { if (S.strike(q, x, z)) taught(8); setAim(null); }
document.addEventListener('pointerdown', (e) => {
  if (mode !== 'play' || !view || e.target !== view.renderer.domElement || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (aiming?.held) return;   // a second finger
  const p = view.pick(e.clientX, e.clientY, !!aiming);
  if (aiming) {
    if (p?.hero === aiming.q) { strike(aiming.q); return; }
    if (!p?.hero) { if (point(e).low) { setAim(null); return; } aiming.held = e.pointerId; aiming.from = null; return; }
  }
  if (!p) return;
  if (p.barrel) { if (S.aim(p.barrel)) taught(1); } else if (p.hero) {
    if (S.ready(p.hero)) { const a = S.spot(p.hero); setAim({ q: p.hero, x: a.x, z: a.z, left: 6, held: e.pointerId, from: [e.clientX, e.clientY] }); tick(); } else if (p.hero.way) S.ev.push({ type: 'dry' });
  } else if (S.aim(p.foe) && p.foe.ward) taught(4);
});
document.addEventListener('pointermove', (e) => {
  if (!aiming || aiming.held !== e.pointerId) return;
  if (aiming.from && Math.hypot(e.clientX - aiming.from[0], e.clientY - aiming.from[1]) < 36) return;
  aiming.from = null; point(e);
});
const up = (e) => {
  if (!aiming || aiming.held !== e.pointerId) return;
  const drag = !aiming.from;
  aiming.held = 0;
  if (e.type === 'pointercancel' || (drag && view.ground(e.clientX, e.clientY).low)) setAim(null);
  else if (drag) strike(aiming.q, aiming.x, aiming.z);
};
document.addEventListener('pointerup', up);
document.addEventListener('pointercancel', up);
document.addEventListener('keydown', (e) => {
  if (anySheetOpen() || e.repeat) return;
  if (mode === 'choice') { const i = +e.key - 1; if (S.choice?.opts[i]) $('picks').children[i].click(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (aiming) setAim(null); else if (mode === 'play') pause(); else if (mode === 'pause') resume(); } else if (mode === 'play' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
    const b = S.barrels.filter((o) => !o.done && (o.x < 0) === (e.code === 'ArrowLeft')).sort((x, y) => y.z - x.z)[0];
    if (b && S.aim(b)) taught(1);
  } else if (mode === 'play' && (e.code === 'Space' || '1234'.includes(e.key))) { e.preventDefault(); const L = S.squads.filter((o) => S.ready(o)), q = e.code === 'Space' ? L[0] : L.find((o) => S.squads.filter((w) => w.x < o.x).length === +e.key - 1); if (q) strike(q); }
});

// ---------- screens ----------
function show(id) {
  for (const s of ['home', 'pause', 'choose', 'end']) $(s).hidden = s !== id;
  $('hud').hidden = id === 'home'; $('over').hidden = id === 'home';
  if (id) { $('finger').hidden = $('hint').hidden = true; }
}
function homeWords() {
  $('level').innerHTML = `${t('level')} ${progress.level}<small>${t('theme.' + themeOf(progress.level))}</small>`;
  $('btnLess').disabled = progress.level <= 1; $('btnMore').disabled = progress.level >= progress.open;
  for (const b of document.querySelectorAll('#leads button')) b.setAttribute('aria-pressed', String(b.dataset.hero === progress.lead));
}
function showHome() { mode = 'home'; show('home'); homeWords(); demo(); updateHome(); }
function start() {
  mode = 'play'; show(null); $('shout').className = '';
  battle({ seed: query.has('seed') ? +query.get('seed') : 1 + Math.floor(Math.random() * 1e6), level: trial ? Math.max(1, query.get('level') | 0) : progress.level, lead: progress.lead });
  $('hudLevel').textContent = String(S.level); bag();
  for (let n = (+query.get('skip') || 0) * 30; n > 0 && !S.over; n--) { advance(false); if (S.choice) BOTS.none(S); }
}
function finish() {
  mode = 'end'; setAim(null);
  const won = S.over === 'won', first = won && !trial && S.level === progress.open;
  if (won && !trial) { progress.wins++; if (first) progress.open = S.level + 1; progress.level = Math.min(progress.open, S.level + 1); saveProgress(); }
  $('endWord').textContent = t(won ? 'won' : 'lost'); $('end').classList.toggle('won', won);
  const s = Math.floor(S.overAt);
  $('endTime').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('endKills').textContent = String(S.kills); $('endCombo').textContent = '×' + S.combo.best;
  $('endTeam').innerHTML = S.squads.map((q) => `<span class="mate ${q.k}${q.lv > 3 ? ' leg' : ''}"><img src="art/face/${lookOf(q.k, q.lv, q.way)}.webp" alt="${t('hero.' + q.k)}"><i>${'◆'.repeat(q.lv)}</i></span>`).join('');
  $('endBag').innerHTML = Object.keys(S.relics).map((k) => relicPic(k)).join('');
  $('btnNextWord').textContent = won ? `${t('level')} ${S.level + 1}` : t('again');
  show('end');
}
function pause() { if (mode !== 'play' || S.over) return; mode = 'pause'; setAim(null); show('pause'); needFrame = true; }
function resume() { if (mode !== 'pause') return; mode = 'play'; show(null); loop.prev = undefined; }
on('btnPlay', start);
on('btnPause', pause);
on('btnResume', resume);
on('btnHome', showHome);
on('btnEndHome', showHome);
on('btnAgain', start);
on('btnNext', start);
on('btnLess', () => { progress.level = Math.max(1, progress.level - 1); tick(); homeWords(); saveProgress(); });
on('btnMore', () => { progress.level = Math.min(progress.open, progress.level + 1); tick(); homeWords(); saveProgress(); });
for (const k of HEROES) {
  const b = document.createElement('button');
  b.dataset.hero = k; b.className = 'lead ' + k; b.setAttribute('aria-label', t('hero.' + k));
  b.innerHTML = `<img src="art/face/${k}-2.webp" alt=""><span>${t('hero.' + k)}</span>`;
  b.addEventListener('click', () => { progress.lead = k; tick(); homeWords(); saveProgress(); demo(); });
  $('leads').append(b);
}
const langs = langSheet({ beforeReload: () => saveProgress() });
const sets = settingsSheet(settings, { save: () => save(SET_KEY, settings) });
on('btnLang', () => langs.open());
on('btnSet', () => sets.open());
on('btnPauseSet', () => sets.open());
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
initUpdate({ button: $('btnUpdate'), idle: () => mode === 'home' && !anySheetOpen() });
versionLabel($('home'), VERSION);
document.title = t('app.name');

show('home'); homeWords(); $('btnPlay').disabled = true;
createView(document.body).then((v) => {
  view = v; resize(); $('btnPlay').disabled = false; document.body.classList.add('ready');
  if (trial) start(); else showHome();
}).catch((e) => { console.error(e); $('noGl').hidden = false; });
window.__horde = { get S() { return S; }, get mode() { return mode; }, get aiming() { return aiming; }, get view() { return view; }, progress, quality, closeTopSheet,
  // for the checks and pictures: n steps, or until the battle is as wanted; then one frame, and the clock stands
  step(n, until = null) { mode = 'pause'; for (let i = 0; i < n && !S.over && !until?.(S); i++) { if (S.choice) BOTS.none(S); advance(false); } if (S.choice) BOTS.none(S); bag(); hud(); view.render(1);
  }, start, hud };
