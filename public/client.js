// The page: screens, the finger and the clock; the rules are in battle.js, the cards in cards.js, the picture in view.js,
// the sounds in sounds.js. The shell (window, sound, saving, updates, languages, settings) comes from kit/.
//
// A battle lasts some five minutes and stands still while a card is being picked. What the player builds out of the cards
// is the battle; the finger has one thing: a tap on the field sends a rocket there. What stays:
// the stage reached. On the home screen a bot plays behind the title.
import './lang.js';   // first: it puts the words into the page
import { VERSION } from './version.js';
import { t } from './kit/i18n.js';
import { initShell, loop, Quality, view as win } from './kit/shell.js';
import { initAudio, muffleMusic } from './kit/audio.js';
import { load, save, loadSettings } from './kit/store.js';
import { initUpdate, home as updateHome } from './kit/update.js';
import { addIcons } from './kit/icons.js';
import { $, on, langSheet, settingsSheet, anySheetOpen, closeTopSheet, versionLabel } from './kit/ui.js';
import { perfStrip } from './kit/perf.js';
import { makeBattle, PLAYERS, DT, W, WAVES, GRADES } from './battle.js';
import { CARDS, SIDES, TOP } from './cards.js';
import { V0, fit, field, screenAt, scene, tell, draw, cardArt, mini, face } from './view.js';
import { hear, tick } from './sounds.js';

addIcons({
  heart: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  star: 'M12 17.27 18.180 21l-1.640-7.030L22 9.240l-7.190-.610L12 2 9.190 8.630 2 9.240l5.460 4.730L5.820 21z',
  crown: 'M5 16 3 5l5.500 5L12 4l3.500 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z',
  flag: 'M14.400 6 14 4H5v17h2v-7h5.600l.4 2h7V6z',
  dice: 'M19 3H5c-1.100 0-2 .9-2 2v14c0 1.100.9 2 2 2h14c1.100 0 2-.9 2-2V5c0-1.100-.9-2-2-2zM7.500 18c-.83 0-1.500-.67-1.500-1.500S6.670 15 7.500 15s1.500.67 1.500 1.500S8.330 18 7.500 18zm0-9C6.670 9 6 8.330 6 7.500S6.670 6 7.500 6 9 6.670 9 7.500 8.330 9 7.500 9zm4.500 4.500c-.83 0-1.500-.67-1.500-1.500s.67-1.500 1.500-1.500 1.500.67 1.500 1.500-.67 1.500-1.500 1.500zm4.500 4.500c-.83 0-1.500-.67-1.500-1.500s.67-1.500 1.500-1.500 1.500.67 1.500 1.500-.67 1.500-1.500 1.500zm0-9c-.83 0-1.500-.67-1.500-1.500S15.670 6 16.500 6s1.500.67 1.500 1.500S17.330 9 16.500 9z',
});
const query = new URLSearchParams(location.search), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), bot = PLAYERS[query.get('bot')] || null;
// the settings and the save have new names since 0.10: before it the game had no music, and its save was of another game
const SET_KEY = 'horde.set', SAVE_KEY = 'horde.one', old = loadSettings('horde.settings', { vol: 0.6, haptic: true });
const settings = loadSettings(SET_KEY, { vol: old.vol, music: 0.4, haptic: old.haptic });
const plain = (k) => { try { return +localStorage.getItem(k) || 0; } catch { return 0; } };
const progress = { open: clamp(plain('horde4.open') || 1, 1, GRADES), grade: clamp(plain('horde4.grade') || 1, 1, GRADES), taught: [], ...load(SAVE_KEY, 1, {}) };
{ const n = (v) => clamp(Math.floor(+v) || 1, 1, GRADES); progress.open = n(progress.open); progress.grade = n(progress.grade); if (!Array.isArray(progress.taught)) progress.taught = []; }   // a spoiled save is not a spoiled game
progress.grade = Math.min(progress.grade, progress.open);
// for the checks: ?go=1 begins at once, &grade=N&seed=N&bot=good&cards=way.fire,gun.twin,gun.twin,side.oil&at=60; the player's progress stays as it was
const trial = ['go', 'bot', 'grade'].some((k) => query.has(k)), keep = () => { if (!trial) save(SAVE_KEY, progress); };
initAudio(settings, { tracks: ['meadow', 'night'] });

// ---------- the picture ----------
let mode = 'load', S = null, acc = 0, ticks = 0, still = 2, cv = null, left = 0;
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
function begin(seed, grade) { S = makeBattle({ seed, grade }); S.bot = bot; acc = 0; scene(S); still = 2; }
function demo() { begin(1 + Math.floor(Math.random() * 1e6), 1); S.demo = 1; S.bot = PLAYERS.good; const n = 30 * (20 + Math.random() * 50); for (let i = 0; i < n && !S.over; i++) once(false); }
function once(loud) {
  if (S.bot && (S.pause || ticks++ % 8 === 0)) S.bot(S); if (S.pause) return; S.step(); const l = S.ev.splice(0); if (!loud && !S.shown) return;
  for (const e of l) { tell(e); if (loud) { hear(e); notice(e); } }
}
function start() {
  const seed = query.has('seed') ? +query.get('seed') : 1 + Math.floor(Math.random() * 1e6); begin(seed, query.has('grade') ? clamp(+query.get('grade'), 1, GRADES) : progress.grade);
  for (const id of (query.get('cards') || '').split(',')) if (CARDS[id]) S.take(id); for (const at = +query.get('at') || 0; S.t < at && !S.over;) { if (S.pause) PLAYERS.plan(S); PLAYERS.good(S); S.step(); S.ev.length = 0; S.wall = 100; }
  S.shown = 1; mode = 'play'; hintT = 0; pend = []; first = 0; $('bossBar').hidden = true; muffleMusic(false); show(null); hud(); if (S.pause === 'card') cards();
}

// ---------- words: the name of what is coming, and a hint the first time one meets it ----------
let pend = [], hintT = 0, first = 0;
const known = (k) => progress.taught.includes(k), learn = (k) => { if (!known(k)) { progress.taught.push(k); keep(); } };
const WITH = { shield: 'shield', mole: 'mole', banner: 'banner', hive: 'hive', troll: 'troll', dome: 'boss' };
function notice(e) {
  if (e.type === 'card') cards(); else if (e.type === 'seen' && WITH[e.k]) later(e.k); else if (e.type === 'dome') later('dome'); else if (e.type === 'supply' && S.t > 20) later('keg'); else if (e.type === 'strike') { learn('tap'); if (hintK === 'tap') hintT = 0; } else if (e.type === 'test' && !S.bot) { pend = pend.filter((k) => k !== 'test'); pend.unshift('test'); if (hintK !== 'tap') hintT = 0; }
}
let hintK = ''; const later = (k) => { if (!known(k) && !pend.includes(k) && !S.bot) pend.push(k); };
function hints(dt) {
  if (hintT > 0 && (hintT -= dt) <= 0 || !hintT) $('hint').hidden = true;
  const need = S.charge >= 1 && !known('tap') && !S.bot ? 'tap' : null;
  if (!(hintT > 0)) { const k = need || pend.shift(); if (k) { hintK = k; if (!need && k !== 'test') learn(k); hintT = need ? 60 : 5; $('hint').replaceChildren(need ? mini('rocket', 44) : k === 'keg' ? mini('field', 44) : face(k === 'test' ? 'troll' : WITH[k], 44, 44), t(`hint.${k}`)); $('hint').classList.toggle('test', k === 'test'); $('hint').hidden = false; } }
  // the finger shows where a first blow would tell
  let at = null; if (need) { let b = 0; for (const e of S.e) if (!e.dead && !(e.come > 0) && e.y < 520 && !S.props.some((p) => Math.hypot(p.x - e.x, p.y - e.y) < 50)) { let n = 0; for (const p of S.e) if (!p.dead && Math.hypot(p.x - e.x, p.y - e.y) < 70) n++; if (n > b) { b = n; at = e; } } }
  $('finger').hidden = !at; if (at) { const p = screenAt(at.x, at.y); $('finger').style.transform = `translate(${(left + p.x).toFixed(0)}px, ${p.y.toFixed(0)}px)`; }
}
const set = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; if (k === 'text') el.textContent = v; else el.style[k] = v; } };
function hud() {
  set($('hp'), 'transform', `scaleX(${(S.wall / 100).toFixed(3)})`); $('hpBox').classList.toggle('low', S.wall < 30); set($('xp'), 'transform', `scaleX(${S.fill().toFixed(3)})`); set($('rank'), 'text', String(S.rank)); set($('waveN'), 'text', `${S.wave}/${WAVES}`);
  $('bossBar').hidden = !S.boss; if (S.boss) set($('bossHp'), 'transform', `scaleX(${Math.max(0, S.boss.hp / S.boss.max).toFixed(3)})`);
}

// ---------- the cards ----------
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false)); return e; }, svg = (id) => { const s = document.createElement('span'); s.className = 'i'; s.innerHTML = `<svg><use href="#i-${id}"/></svg>`; return s; };
const ROME = ['', 'I', 'II', 'III'], kind = (id) => { const [of, p] = id.split('.'); return of === 'side' || of === 'way' ? p : of === 'gold' ? CARDS[id].side : of; };
// one of those taken, with its level
const small = (id, s = 40) => { const n = S.deck.lv(id), gold = CARDS[id].gold, e = el('span', `got ${kind(id)}${gold || n >= TOP ? ' gold' : ''}`, cardArt(id, s, s * 0.9, n), gold ? null : el('i', '', ROME[n])); e.title = t(`c.${id}`); return e; }, mine = (s) => Object.keys(S.deck.own).map((id) => small(id, s));
// what a card is on its way to: the steps done, whom or what else it needs, the crown
function roadTo(c) {
  const r = S.deck.road(c.id); if (!r) return null; const side = c.of === 'side', n = r.n + (side && c.lv > 2 ? 0 : 1), done = side ? S.deck.lv(r.line) >= TOP : S.deck.lv(`side.${r.side}`) > 1;
  return el('span', 'road', ...Array.from({ length: r.of }, (_, j) => el('i', j < n ? (j === n - 1 && n > r.n ? 'on now' : 'on') : '')), el('span', 'with', done ? null : '+', done ? null : side ? mini(kind(r.line), 24) : face(r.side, 24, 27), svg('crown')));
}
let openedAt = 0;
function cards() {
  if (S.bot || mode === 'cards' && !S.offer.length) return; mode = 'cards'; openedAt = performance.now(); $('hint').hidden = $('finger').hidden = true; if (hintT > 5) hintT = 0;
  const w = Math.min(cv.clientWidth - 24, 470), art = Math.min(118, (w - 20) / 3 - 14);
  const first = !S.deck.way; $('pickLevel').textContent = first ? t('way') : `${t('level')} ${S.rank}`; $('picks').replaceChildren(...S.offer.map((c, i) => {
    const own = c.of === 'side' ? (c.lv > 1 ? c.p : 'side') : c.of, b = el('button', `pick ${kind(c.id)}${c.gold ? ' gold' : c.lv >= TOP ? ' top' : ''}`, el('em', '', c.gold ? t('golden') : t(`who.${own}`)), cardArt(c.id, art, art * 0.88, c.lv),
      c.gold ? null : el('span', 'lv', ...ROME.slice(1).map((r, j) => el('i', j < c.lv ? (j === c.lv - 1 ? 'on now' : 'on') : '', r))), el('b', '', t(`c.${c.id}`)), el('small', '', t(`c.${c.id}.${c.gold ? 'd' : c.lv}`)),
      el('span', 'foot', c.fits.length ? el('span', 'pair', svg('star'), ...c.fits.slice(0, 3).map((k) => mini(k, 24))) : null, first ? null : roadTo(c)));
    if (c.fits.length) b.title = t('pair'); b.style.animationDelay = `${i * 70}ms`; b.onclick = () => { if (mode !== 'cards' || performance.now() - openedAt < 380) return; tick(); mode = 'play'; S.pick(i); const l = S.ev.splice(0); for (const e of l) { tell(e); hear(e); } if (c.gold || c.lv >= TOP) S.cry = { s: `${t(`c.${c.id}`)}${c.gold ? '!' : ' III'}`, gold: c.gold, t: 0 }; show(null); if (S.pause === 'card') cards(); }; return b;
  }));
  $('btnOther').hidden = first || S.rolls < 1; $('rolls').textContent = `×${S.rolls}`; $('gotRow').replaceChildren(...mine(34)); show('choose');
}
on('btnOther', () => { if (mode === 'cards' && performance.now() - openedAt > 380 && S.reroll()) { tick(); cards(); } });

// ---------- the clock ----------
let lastT;
loop((dt, now) => {
  if (!S || !cv) return; const t0 = performance.now(); let go = ['play', 'home', 'over'].includes(mode) ? dt : 0;
  if (V0.stop > 0 && go) { V0.stop -= dt; go *= 0.08; }   // the blow lands: for a moment all stands still
  if (mode === 'over') go *= 0.6;
  if (go) {
    acc = Math.min(0.12, acc + go); while (acc >= DT && !(S.pause && !S.bot)) { acc -= DT; once(mode !== 'home'); if (V0.stop > 0) { acc = 0; break; } }
    if (S.demo && (S.over || S.t > 235)) { demo(); S.shown = 1; }
    if (mode === 'play') { hud(); hints(dt); if (S.over) { mode = 'over'; overT = 1.5; $('hint').hidden = $('finger').hidden = true; } } else if (mode === 'over' && (overT -= dt) <= 0) end();
  } else if (still <= 0 && !perf) return;
  still--; draw(go);
  const work = performance.now() - t0; if (perf) { const c = perfCv.getContext('2d'); c.clearRect(0, 0, perfCv.width, perfCv.height); perf.draw(c, perfCv.width, perfCv.height, 2, `v${VERSION} ${V0.dpr.toFixed(2)}x ${S.e.length}e`); perf.frame(now, work); }
  if (mode === 'play' && quality.watch(now - (lastT ?? now), work + 6)) resize(); lastT = now;   // (+6: the GPU's share is not seen from here)
});

// ---------- the finger ----------
document.addEventListener('pointerdown', (e) => { if (mode !== 'play' || e.target !== cv || e.pointerType === 'mouse' && e.button !== 0) return; const p = field(e.clientX - left, e.clientY); if (p.y < -20) return; S.tap(p.x, p.y); });
document.addEventListener('keydown', (e) => {
  if (anySheetOpen() || e.repeat) return; if (mode === 'cards') { const b = $('picks').children[+e.key - 1]; if (b) b.click(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'pause') resume(); } else if (e.code === 'Space' && mode === 'play') { e.preventDefault(); let b = null, n = 0; for (const o of S.e) if (!o.dead && !(o.come > 0)) { const v = S.e.filter((p) => !p.dead && Math.hypot(p.x - o.x, p.y - o.y) < 80).length; if (v > n) { n = v; b = o; } } if (b) S.tap(b.x, b.y); }
});

// ---------- screens ----------
function show(id) { for (const s of ['home', 'pause', 'choose', 'end']) $(s).hidden = s !== id; $('hud').hidden = id === 'home' || id === 'end'; if (id === 'home') $('hint').hidden = $('finger').hidden = $('bossBar').hidden = true; still = 2; }
function homeWords() { $('stageRow').hidden = progress.open < 2; $('stageN').textContent = `${t('stage')} ${progress.grade}`; $('btnLess').disabled = progress.grade <= 1; $('btnMore').disabled = progress.grade >= progress.open; }
function home() { mode = 'home'; muffleMusic(false); show('home'); homeWords(); demo(); S.shown = 1; updateHome(); }
const stage = (d) => { progress.grade = clamp(progress.grade + d, 1, progress.open); tick(); keep(); homeWords(); };
on('btnLess', () => stage(-1)); on('btnMore', () => stage(1));
let overT = 0;
function pause() { if (mode !== 'play' || S.over) return; mode = 'pause'; $('finger').hidden = true; $('mine').hidden = !S.taken.length; $('gotAll').replaceChildren(...mine(46)); show('pause'); }
function resume() { if (mode !== 'pause') return; mode = 'play'; show(null); lastT = undefined; }
// the end: what did the work, and what was built
function end() {
  mode = 'end'; const won = S.over === 'won', st = S.stat, up = won && S.grade === progress.open && progress.open < GRADES && !trial; if (up) { progress.open++; keep(); } if (!won) muffleMusic(true);
  $('endWord').textContent = t(won ? 'won' : 'lost'); $('end').classList.toggle('won', won); $('endStage').textContent = `${t('stage')} ${S.grade}`; $('endWave').textContent = `${t('wave')} ${S.wave}/${WAVES}`;
  const by = {}; for (const [k, v] of Object.entries(st.by)) { const own = ['gun', 'rocket', 'volley', 'drone', 'way'].includes(k) || S.sides.some((h) => h?.k === k) ? k : 'field'; by[own] = (by[own] || 0) + v; }
  const sum = Object.values(by).reduce((a, b) => a + b, 0) || 1, rows = Object.entries(by).filter(([, v]) => v / sum > 0.015).sort((a, b) => b[1] - a[1]).slice(0, 6), top = rows[0]?.[1] || 1, way = S.deck.way, name = (k) => t(k === 'way' ? `c.way.${way}` : `who.${k}`), pic = (k, s = 34) => (SIDES.includes(k) ? face(k, s, s * 1.1) : mini(k === 'way' ? way : k, s));
  // what was built: the summit gives it its name, or else the way and the line that has gone the furthest; and the two that did the most together
  const crown = S.deck.top, chief = S.deck.chief(), got = crown || chief || (way && `way.${way}`), two = rows.slice(0, 2);
  $('endBuild').hidden = !got; if (got) { $('endBuild').className = crown ? 'gold' : ''; $('endBuild').replaceChildren(cardArt(got, 76, 68, crown ? 1 : S.deck.lv(got)), el('span', '', el('b', '', crown ? t(`c.${crown}`) : [way && t(`c.way.${way}`), chief && t(`c.${chief}`)].filter(Boolean).join(' · ')), two.length > 1 ? el('small', '', `${name(two[0][0])} + ${name(two[1][0])} — ${Math.round((two[0][1] + two[1][1]) / sum * 100)}% ${t('damage')}`) : null)); }
  $('endRows').replaceChildren(...rows.map(([k, v]) => { const bar = el('i'); bar.style.transform = `scaleX(${(v / top).toFixed(3)})`; return el('li', '', pic(k), el('span', '', name(k), el('u', '', bar)), el('b', 'num', `${Math.round(v / sum * 100)}%`)); }));
  $('endGot').replaceChildren(...mine(36)); $('nextWord').textContent = up ? `${t('stage')} ${S.grade + 1}` : t('again'); $('btnNext').onclick = () => { if (up) { progress.grade = progress.open; keep(); } start(); }; show('end');
}
on('btnPlay', () => start()); on('btnPause', pause); on('btnResume', resume); on('btnHome', home); on('btnEndHome', home);
const langs = langSheet({ beforeReload: keep }), sets = settingsSheet(settings, { save: () => save(SET_KEY, settings), music: true });
on('btnLang', () => langs.open()); on('btnSet', () => sets.open()); on('btnPauseSet', () => sets.open());
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
initUpdate({ button: $('btnUpdate'), idle: () => mode === 'home' && !anySheetOpen() });
versionLabel($('home'), VERSION);

show('home'); homeWords(); initShell({ resize });
// the letters over the battle are drawn on the canvas: they need the font to be there
Promise.race([Promise.all([document.fonts.load('900 18px Nunito', '1'), document.fonts.load('800 18px Nunito', t('app.name'))]), new Promise((r) => { setTimeout(r, 1500); })]).catch(() => {}).then(() => { document.body.classList.add('ready'); if (trial) start(); else home(); });
window.__horde = { get S() { return S; }, get mode() { return mode; }, progress, quality, settings, start, home, end, pause, resume, cards, field, screenAt, W, closeTopSheet, get left() { return left; },
  // for the checks: n steps at once, a card is picked by the plan
  step(n, until = null) { for (let i = 0; i < n && !S.over && !until?.(S); i++) { if (S.pause) PLAYERS.plan(S); S.step(); for (const e of S.ev.splice(0)) tell(e); } hud(); still = 2; } };
