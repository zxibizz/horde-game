// The page: screens, taps and the clock; the rules are in sim.js, the picture in view.js, the sounds in sounds.js.
// The shell (window, sound, saving, updates, languages, settings) comes from kit/.
//
// A run is five battles with one squad (run.js); between them the player picks on the road screen: a companion, a door, a
// way, a relic. In a battle it stands still while something is picked, and runs slowly while a blow is being aimed: a tap
// on the hero, then a tap on the field (or one drag from him to the field; a second tap on him — he strikes where he
// thinks best). A run is saved after every battle and every pick. What stays after it, won or lost: what the heroes
// learned, relics found, skulls. All of it is put together on the home screen, where a bot plays behind the title.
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
import { makeSim, BOTS, HEROES, DT } from './sim.js';
import { RELIC_LIST, BLOWS, TRICKS, TRICK_LIST, SKULLS, FIGHT_LIST, CHIEFS } from './forms.js';
import { newRun, battleOf, settle, choose as chooseOf, reap, newMeta, levelOf, tricksOf, slotsOf, LEVELS, STAGES, sound } from './run.js';
import { createView, lookOf } from './view.js';
import { playEvents, tick } from './sounds.js';

addIcons({
  crown: 'M5 16 3 5l5.500 5L12 4l3.500 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z',
  flag: 'M14.400 6 14 4H5v17h2v-7h5.600l.4 2h7V6z',
  sword: 'M20.700 3.300V8L9.900 18.800l-1.400-1.400L19 7V5h-2L6.600 15.500l-1.400-1.400L16 3.300h4.700zM3.300 15l5.700 5.700-1.400 1.400-2.200-2.200-2 2L2 20.500l2-2-2.100-2.100L3.300 15z',
  heart: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  skull: 'M12 2C7 2 3 5.8 3 10.5c0 2.9 1.5 5.4 3.8 6.9V20c0 .6.4 1 1 1H9v-2h1.5v2h3v-2H15v2h1.200c.6 0 1-.4 1-1v-2.600C19.500 15.900 21 13.400 21 10.500 21 5.800 17 2 12 2zM8.500 13.500a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm3.500 3-1.200-2h2.400zm3.500-3a2 2 0 1 1 0-4 2 2 0 0 1 0 4z',
  time: 'M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.030-6.610 1.420-1.420c-.43-.51-.9-.99-1.410-1.410l-1.420 1.420A8.962 8.962 0 0 0 12 4c-4.970 0-9 4.030-9 9s4.020 9 9 9a8.994 8.994 0 0 0 7.030-14.610zM12 20c-3.870 0-7-3.130-7-7s3.130-7 7-7 7 3.130 7 7-3.130 7-7 7z',
  bolt: 'M11 21h-1l1-7H7.500c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.480 10.940 10.420 7.540 13 3h1l-1 7h3.500c.49 0 .56.330.47.510l-.07.150C12.960 17.550 11 21 11 21z',
});
const SET_KEY = 'horde.settings', SAVE_KEY = 'horde.save';
const settings = loadSettings(SET_KEY, { vol: 0.6, music: 0, haptic: true });
const progress = { lead: 'archer', way: {}, trick: {}, heir: null, skulls: [], run: null, taught: 0, meta: newMeta(), ...load(SAVE_KEY, 1, {}) };
if (!HEROES.includes(progress.lead)) progress.lead = 'archer';
progress.meta = { ...newMeta(), ...progress.meta };
if (progress.run && !sound(progress.run)) progress.run = null;
if (progress.open !== undefined) { // a save of 0.2: battles won then are the lead's experience now
  progress.meta.xp[progress.lead] = (progress.meta.xp[progress.lead] || 0) + Math.min(8, 2 * (progress.open - 1));
  for (const k of ['open', 'level', 'wins']) delete progress[k];
}
const query = new URLSearchParams(location.search);
// for the checks: ?stage=N&fight=bats&chief=ram&hero=fire&way=b&seed=N begins there, &bot=good plays by itself; the
// player's own progress stays as it was
const trial = ['stage', 'fight', 'chief', 'bot'].some((k) => query.has(k));
const saveProgress = () => { if (!trial) save(SAVE_KEY, progress); };
initAudio(settings);

// ---------- the game ----------
let mode = 'load', view = null, S = null, run = null, acc = 0, needFrame = true, aiming = null;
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

function battle(s) { S = s; view.setBattle(S); acc = 0; aiming = null; }
// the home screen: a bot plays with everybody on the field
let demoN = 0;
function demo() {
  const way = progress.way[progress.lead] || 'a', others = HEROES.filter((k) => k !== progress.lead).sort(() => Math.random() - 0.5).slice(0, 3);
  battle(makeSim({ seed: 1 + Math.floor(Math.random() * 1e6), stage: 1, fight: FIGHT_LIST[demoN++ % 4], squad: [{ k: progress.lead, lv: 3, way, cell: 0 }, ...others.map((k, i) => ({ k, lv: 3 - (i % 3), way: 'ab'[i % 2], cell: i + 1 }))] }));
  S.demo = 1;
  for (let i = 0; i < 30 * 14; i++) advance(false);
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
  el.className = 'bigword'; void el.offsetWidth;   // the animation from the start again
  el.textContent = text; el.className = 'bigword go ' + cls;
}
// a line under the battle that stays for a while: how this chief is beaten
let noteWord = '', noteTill = 0;
const note = (key, s = 5) => { noteWord = key; noteTill = S.t + s; };
function notice(e) {
  if (e.type === 'legend') shout(t('way.' + S.banner.form), S.banner.k);
  else if (e.type === 'boss') { shout(t('chief.' + e.k), 'boss'); note('hint.' + e.k, 7); }
  else if (e.type === 'wind') { if (e.k === 'boss') shout(t('hint.wind'), 'boss'); }
  else if (e.type === 'broke') shout(t(e.k === 'ram' ? 'hint.tired' : e.k === 'witch' ? 'hint.bare' : 'hint.broke'), 'druid');
  else if (e.type === 'thief') { shout(t('thief'), 'archer'); note('hint.thief', 6); }
  else if (e.type === 'phoenix') shout(t('trick.phoenix'), 'fire');
  else if (e.type === 'goal') { if (!(progress.taught & 16)) { taught(16); note('hint.goal', 5); } }
  else if (e.type === 'barrels') view.warm(S.barrels.filter((b) => HEROES.includes(b.k)).map((b) => { const q = S.hero(b.k), lv = Math.min(3, (q?.lv || 0) + b.up); return lookOf(b.k, lv > 2 && !q?.way ? 2 : lv, q?.way); }));
  else if (e.type === 'choice') choose();
  else if (e.type === 'relic') bag();
}
const set = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; if (k === 'text') el.textContent = v; else el.style[k] = v; } };
function hud() {
  set($('life'), 'transform', `scaleX(${S.life.toFixed(3)})`);
  $('lifeBox').classList.toggle('low', S.life < 0.3);
  set($('road'), 'transform', `scaleX(${S.progress().toFixed(3)})`);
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
  else if (!(progress.taught & 8)) { const q = S.squads.find((o) => S.ready(o) && !(o.auto > 0)); if (q && S.e.filter((o) => !o.dead && o.z > -34).length > 11) { at = q; word = 'hint.hero'; } }
  if (!at && !word && !S.over && !(progress.taught & 4) && !S.focus) { const e = S.e.find((o) => o.ward && !o.dead && o.z > -42); if (e) { at = e; word = 'hint.shaman'; } }
  if (!S.over && aiming && progress.taught & 8) word = 'goal.' + S.form(aiming.q);   // what his blow is made for
  else if (!word && !S.over && S.t < noteTill) word = noteWord;
  $('finger').hidden = !at; $('hint').hidden = !word;
  if (word) set($('hint'), 'text', t(word));
  if (!at) return;
  const [x, y] = view.screenOf(at);
  $('finger').style.transform = `translate(${x.toFixed(0)}px, ${(y + 10).toFixed(0)}px)`;
}
const taught = (bit) => { if (!(progress.taught & bit)) { progress.taught |= bit; saveProgress(); } };
// relics and tricks: small pictures under the bars, with words on the pause
const relicPic = (k, cls = '') => { const i = RELIC_LIST.indexOf(k); return `<span class="relic ${cls}" style="background-position:${(i % 4) * 33.333}% ${(i >> 2) * 33.333}%"></span>`; };
const SIGNS = [...TRICK_LIST, 'crown', 'energy', 'powder', 'ice', 'trick', 'rest'];   // the order of art/tricks.webp, 6 × 4
const signPic = (k, cls = '') => { const i = SIGNS.indexOf(k); return `<span class="relic sign ${cls}" style="background-position:${(i % 6) * 20}% ${Math.floor(i / 6) * 33.333}%"></span>`; };
const facePic = (k, lv = 2, way = null) => `<img class="face ${k}" src="art/face/${lookOf(k, lv, way)}.webp" alt="">`;
function bag() {
  const L = Object.keys(S.relics), A = Object.keys(S.tricks);
  $('bag').innerHTML = A.map((k) => signPic(k)).join('') + L.map((k) => relicPic(k)).join('');
  $('pauseBag').innerHTML = S.squads.filter((q) => q.way).map((q) => `<li>${facePic(q.k, q.lv, q.way)}<span><b>${t('way.' + S.form(q))}</b>${t('goal.' + S.form(q))} <i class="dia">◆</i></span></li>`).join('')
    + A.map((k) => `<li>${signPic(k)}<span><b>${t('trick.' + k)}</b>${t('trick.' + k + '.d')}</span></li>`).join('') + L.map((k) => `<li>${relicPic(k)}<span><b>${t('relic.' + k)}</b>${t('relic.' + k + '.d')}</span></li>`).join('');
}

// ---------- a choice: in a battle, on the road, at home ----------
let openedAt = 0, picked = null;
const row = (pic, head, text, cls = '', attr = '') => `<button class="${cls}" ${attr}>${pic}<span><b>${head}</b>${text}</span></button>`;
const wayCard = (k, w) => { const f = `${k}-${w}`, name = t('way.' + f); return `<button class="${k}"><img src="art/face/${lookOf(k, 4, w)}.webp" alt=""><b${name.split(' ').some((x) => x.length > 9) ? ' class="long"' : ''}>${name}</b><span>${t('way.' + f + '.d')}</span><span class="blow"><i>${'◆'.repeat(BLOWS[f].cost)}</i> ${t('way.' + f + '.b')}</span></button>`; };
const relicRow = (k, cls, attr) => row(relicPic(k), t('relic.' + k), t('relic.' + k + '.d'), cls, attr), trickRow = (k, cls, attr) => row(signPic(k), t('trick.' + k), t('trick.' + k + '.d'), cls, attr);
// what a door or a camp gives: a picture and words
function gift(k) {
  if (HEROES.includes(k)) { const q = run.squad.find((o) => o.k === k); return [facePic(k, Math.min(3, (q?.lv || 0) + 1) === 3 ? 2 : Math.min(2, (q?.lv || 0) + 1)), t('hero.' + k), t(q ? 'prize.rank' : 'prize.join')]; }
  if (k === 'relic') return ['<span class="relic box"></span>', t('prize.relic'), t('prize.relic.d')];
  const again = k === 'crown' && run.squad[0].lv > 3 ? '2' : '';
  return [signPic(k), t('prize.' + k), t('prize.' + k + '.d' + again)];
}
// cards — html of buttons; cls — how they lie; done(i) — what a tap does
function offer(word, cls, cards, done) {
  openedAt = performance.now(); picked = done;
  $('pickWord').textContent = word; $('picks').className = cls; $('picks').innerHTML = cards.join('');
  show('choose');
}
function choose() {
  if (S.demo || BOTS[query.get('bot')] || mode !== 'play' || !S.choice) return;   // (a bot picks by itself)
  mode = 'choice'; setAim(null); $('map').hidden = $('btnShut').hidden = true;
  const c = S.choice, way = c.type === 'way';
  if (way) view.warm(c.opts.map((o) => lookOf(c.q.k, c.q.due, o)));
  offer(t(way ? 'pick.way' : 'pick.relic'), way ? 'ways' : 'relics', c.opts.map((o) => (way ? wayCard(c.q.k, o) : relicRow(o))), (i) => { S.pick(i); bag(); mode = 'play'; show(null); loop.prev = undefined; });
}
$('picks').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled || !['choice', 'road', 'menu'].includes(mode) || performance.now() - openedAt < 350) return;   // (a tap meant for the battle is not a choice)
  tick(); picked([...$('picks').children].indexOf(b));
});

// ---------- the road between battles ----------
function road() {
  mode = 'road'; $('btnShut').hidden = true; $('map').hidden = false;
  // five battles: those behind, the one ahead, the chief at the end
  $('map').innerHTML = Array.from({ length: STAGES }, (_, i) => `<span class="${i < run.stage ? 'past' : i === run.stage ? 'now' : ''}${i === STAGES - 1 ? ' chief' : ''}">${i === STAGES - 1 ? `<img src="art/door/${run.chief}.webp" alt="${t('chief.' + run.chief)}">` : i < run.stage ? '<svg><use href="#i-done"/></svg>' : i + 1}</span>`).join('<i></i>')
    + `<div class="mates">${run.squad.map((q) => `<span class="mate ${q.k}${q.lv > 3 ? ' leg' : ''}"><img src="art/face/${lookOf(q.k, q.lv, q.way)}.webp" alt=""><i>${'◆'.repeat(q.lv)}</i></span>`).join('')}<span class="plank"><svg><use href="#i-heart"/></svg><span class="tube"><i style="transform:scaleX(${run.life.toFixed(3)})"></i></span></span></div>`;
  const O = run.offer, bot = BOTS[query.get('bot')], next = run.places[run.stage];
  view.prepare(next, run.chief).catch(() => {});   // (fight() tries again)
  const go = (i) => { chooseOf(run, i); keep(); if (run.offer) road(); else fight(); };
  if (bot) { go(Math.floor(Math.random() * O.opts.length)); return; }
  const blind = run.skulls.includes('blind'), what = { doors: 'pick.door', camp: 'pick.camp', mate: 'pick.mate', way: 'pick.way', relic: 'pick.relic', trick: 'pick.trick' };
  offer(t(what[O.type]), { doors: 'doors', way: 'ways' }[O.type] || 'relics', O.opts.map((o) => {
    if (O.type === 'way') return wayCard(O.k, o);
    if (O.type === 'relic') return relicRow(o);
    if (O.type === 'trick') return trickRow(o);
    if (O.type === 'mate') return row(facePic(o, 2), t('hero.' + o), t('mate.' + o), o);
    if (O.type === 'camp') return row(...gift(o.k));
    const [pic, head] = blind ? ['<span class="ask">?</span>', ''] : gift(o.prize.k);
    return `<button class="door"><img src="art/door/${o.kind}.webp" alt=""><span class="who"><b>${t('fight.' + o.kind)}</b>${o.guest ? `<small>+ ${t('fight.' + o.guest)}</small>` : ''}</span><span class="prize">${pic}<b>${head}</b></span></button>`;
  }), go);
}
const keep = () => { progress.run = run && !run.over ? run : null; saveProgress(); };
async function fight() {
  mode = 'load'; show(null); $('hud').hidden = $('over').hidden = true;
  const place = run.places[run.stage], chief = run.stage === STAGES - 1 ? run.chief : null;
  try { await view.prepare(place, chief); } catch { /* the old field will do */ }
  view.setPlace(place, chief); battle(battleOf(run));
  if (trial && query.has('fight')) for (let n = (+query.get('skip') || 0) * 30; n > 0 && !S.over; n--) { advance(false); if (S.choice) BOTS.none(S); }
  mode = 'play'; show(null); bag(); $('shout').className = 'bigword'; noteTill = 0; loop.prev = undefined;
  $('hudLevel').textContent = `${run.stage + 1}/${STAGES}`; $('bossName').textContent = t('chief.' + run.chief);
  if (!chief) shout(t('fight.' + run.fight.kind), 'archer');
}
// the battle is over: the road goes on, or the run is over
function finish() {
  setAim(null); settle(run, S); keep();
  if (run.over) sum(); else road();
}

// ---------- the clock ----------
loop((dt, now) => {
  if (!view || !S) return;
  const t0 = performance.now();
  if (['play', 'home', 'menu', 'road', 'end'].includes(mode)) {
    // the end is slower for a moment: one sees how it happened
    if (aiming && ((aiming.left -= dt) <= 0 || !S.ready(aiming.q))) setAim(null);
    acc = Math.min(0.1, acc + dt * (aiming ? 0.16 : S.over && !S.demo && S.t - S.overAt < 0.8 ? 0.45 : 1));
    while (acc >= DT && mode !== 'choice') { acc -= DT; advance(mode === 'play'); }
    if (S.demo && (S.over || S.t > 50)) demo();
    if (mode === 'play') { hud(); if (S.over && S.t - S.overAt > (S.over === 'won' ? 1.7 : 2)) finish(); }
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
function strike(q, x, z) { if (S.strike(q, x, z, aiming ? 6 - aiming.left : 0)) taught(8); setAim(null); }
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
  if (['choice', 'road', 'menu'].includes(mode)) { const b = $('picks').children[+e.key - 1]; if (b) b.click(); else if (e.code === 'Escape' && mode === 'menu') shut(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (aiming) setAim(null); else if (mode === 'play') pause(); else if (mode === 'pause') resume(); } else if (mode === 'play' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
    const b = S.barrels.filter((o) => !o.done && (o.x < 0) === (e.code === 'ArrowLeft')).sort((x, y) => y.z - x.z)[0];
    if (b && S.aim(b)) taught(1);
  } else if (mode === 'play' && (e.code === 'Space' || '1234'.includes(e.key))) { e.preventDefault(); const L = S.squads.filter((o) => S.ready(o)), q = e.code === 'Space' ? L[0] : L.find((o) => S.squads.filter((w) => w.x < o.x).length === +e.key - 1); if (q) strike(q); }
});

// ---------- screens ----------
function show(id) {
  for (const s of ['home', 'pause', 'choose', 'end']) $(s).hidden = s !== id;
  $('hud').hidden = $('over').hidden = id === 'home' || mode === 'road' || mode === 'menu' || mode === 'end';
  if (id) { $('finger').hidden = $('hint').hidden = true; }
}
// ---------- home: who goes, which way, with what ----------
const meta = progress.meta, wayOf = (k) => progress.way[k] || 'a';
// a hero's tricks for the next run: those he knows, as many as he can take
function bringOf(k) {
  const known = tricksOf(meta, k), n = slotsOf(meta, k), L = (progress.trick[k] || []).filter((x) => known.includes(x)).slice(0, n);
  return L.length || progress.trick[k]?.length === 0 ? L : known.slice(-1);
}
function homeWords() {
  const k = progress.lead, xp = meta.xp[k] || 0, lv = levelOf(xp), from = LEVELS[lv - 1] || 0, to = LEVELS[lv];
  for (const b of document.querySelectorAll('#leads button')) b.setAttribute('aria-pressed', String(b.dataset.hero === k));
  $('wayPick').innerHTML = ['a', 'b'].map((w) => { const f = `${k}-${w}`, b = meta.best[f]; return `<button class="${k}" data-way="${w}" aria-pressed="${wayOf(k) === w}"><img src="art/face/${lookOf(k, 3, w)}.webp" alt=""><span><b>${t('way.' + f)}</b>${b ? `<small>${b.skulls >= 0 ? `<svg><use href="#i-crown"/></svg>${b.skulls ? ` ×${b.skulls} <svg><use href="#i-skull"/></svg>` : ''}` : `${b.stage}/${STAGES}`}</small>` : ''}</span></button>`; }).join('');
  $('heroLv').innerHTML = `<b>${t('hero.' + k)}</b><span class="tube"><i style="transform:scaleX(${to ? ((xp - from) / (to - from)).toFixed(3) : 1})"></i></span><span class="num">${lv ? '★'.repeat(lv) : ''}</span>`;
  const T = bringOf(k), known = tricksOf(meta, k);
  $('kitRow').hidden = !meta.runs;
  $('kitTrick').innerHTML = known.length ? (T.length ? T.map((x) => signPic(x)).join('') : signPic('trick', 'off')) : signPic('trick', 'off');
  $('kitHeir').innerHTML = progress.heir && meta.relics.includes(progress.heir) && progress.heir !== meta.tired ? relicPic(progress.heir) : '<span class="relic box off"></span>';
  $('kitSkull').hidden = !meta.wins; $('kitSkull').innerHTML = `<svg><use href="#i-skull"/></svg><b>${progress.skulls.length}</b>`;
  $('btnNew').hidden = !progress.run; $('btnPlay').classList.toggle('on', !!progress.run);
  $('goOn').hidden = !progress.run; if (progress.run) $('goOn').textContent = `${t('run.goon')} ${progress.run.stage + 1}/${STAGES}`;
}
$('wayPick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; progress.way[progress.lead] = b.dataset.way; tick(); homeWords(); saveProgress(); demo(); });
// lists of the home screen: tricks, the relic to begin with, skulls
function menu(word, cards, done) { mode = 'menu'; $('map').hidden = true; $('btnShut').hidden = false; offer(word, 'relics list', cards, done); }
function shut() { mode = 'home'; show('home'); homeWords(); }
const on1 = (b) => `aria-pressed="${!!b}"`;
function tricksMenu() {
  const k = progress.lead, known = tricksOf(meta, k), n = slotsOf(meta, k), T = bringOf(k);
  menu(t(n > 1 ? 'pick.tricks2' : 'pick.trick'), TRICKS[k].map((x, i) => (known.includes(x) ? trickRow(x, '', on1(T.includes(x))) : row(signPic(x, 'off'), t('trick.' + x), `<svg class="lk"><use href="#i-lock"/></svg> ${t('exp')} ${meta.xp[k] || 0}/${LEVELS[i]}`, 'locked', 'disabled'))), (i) => {
    const x = TRICKS[k][i]; progress.trick[k] = T.includes(x) ? T.filter((y) => y !== x) : [...T, x].slice(-n); saveProgress(); if (n === 1) shut(); else tricksMenu();
  });
}
function heirMenu() {
  const L = RELIC_LIST.filter((k) => meta.relics.includes(k));
  menu(t('pick.heir'), L.length ? L.map((k) => (k === meta.tired ? row(relicPic(k, 'off'), t('relic.' + k), t('heir.tired'), 'locked', 'disabled') : relicRow(k, '', on1(progress.heir === k)))) : [row('<span class="relic box off"></span>', t('heir.none'), t('heir.none.d'), 'locked', 'disabled')], (i) => { progress.heir = progress.heir === L[i] ? null : L[i]; saveProgress(); shut(); });
}
function skullsMenu() {
  menu(t('pick.skulls'), SKULLS.map((k) => row('<svg class="sk"><use href="#i-skull"/></svg>', t('skull.' + k), t('skull.' + k + '.d'), '', on1(progress.skulls.includes(k)))), (i) => { const k = SKULLS[i], L = progress.skulls; progress.skulls = L.includes(k) ? L.filter((x) => x !== k) : [...L, k]; saveProgress(); skullsMenu(); });
}
on('kitTrick', tricksMenu); on('kitHeir', heirMenu); on('kitSkull', skullsMenu); on('btnShut', shut);

function showHome() { mode = 'home'; show('home'); homeWords(); view.setPlace('meadow'); demo(); updateHome(); }
// a new run, or the one that was left
function start(fresh = false) {
  if (progress.run && !fresh && !trial) { run = progress.run; if (run.offer) { road(); return; } fight(); return; }
  const k = trial && query.get('hero') || progress.lead, seed = query.has('seed') ? +query.get('seed') : 1 + Math.floor(Math.random() * 1e6);
  run = newRun({ seed, hero: k, way: trial && query.get('way') || wayOf(k), tricks: trial ? (query.get('trick') || '').split(',').filter(Boolean) : bringOf(k), relic: !trial && progress.heir && progress.heir !== meta.tired && meta.relics.includes(progress.heir) ? progress.heir : null, skulls: trial || !meta.wins ? [] : progress.skulls });
  if (trial) begin();
  keep(); fight();
}
// (a check begins in the middle: with as much as one has by then)
function begin() {
  const n = Math.min(STAGES - 1, query.get('stage') | 0), L = HEROES.filter((k) => k !== run.hero);
  run.stage = n;
  for (let i = 0; i < Math.min(3, n); i++) run.squad.push({ k: L[(i * 2 + n) % 5], lv: Math.min(3, 1 + n - i), way: n - i > 1 ? 'ab'[i % 2] : null, cell: i + 1 });
  if (n > 2) run.squad[0].lv = 4;
  if (CHIEFS.includes(query.get('chief'))) run.chief = query.get('chief');
  if (FIGHT_LIST.includes(query.get('fight'))) run.fight = { kind: query.get('fight'), guest: null, prize: { k: 'relic' } };
  if (query.get('place')) run.places[n] = query.get('place');
}
// the end of a run: what was done and what stays
function sum() {
  mode = 'end';
  const won = run.over === 'won', got = trial ? { gain: 0, heroes: [], relics: [], record: false } : reap(meta, run);
  progress.run = null; saveProgress();
  $('endWord').textContent = t(won ? 'won' : 'lost'); $('end').classList.toggle('won', won);
  const s = Math.floor(run.time);
  $('endStage').textContent = `${Math.min(STAGES, run.stage + (won ? 0 : 1))}/${STAGES}`;
  $('endTime').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('endKills').textContent = String(run.kills); $('endGoals').textContent = String(run.goals);
  // experience: every hero's bar grows, what he has learned is told
  $('endTeam').innerHTML = run.squad.map((q) => {
    const h = got.heroes.find((o) => o.k === q.k), lv = h ? levelOf(h.to) : 0, from = LEVELS[lv - 1] || 0, to = LEVELS[lv];
    return `<span class="mate ${q.k}${q.lv > 3 ? ' leg' : ''}"><img src="art/face/${lookOf(q.k, q.lv, q.way)}.webp" alt="${t('hero.' + q.k)}"><i>${'◆'.repeat(q.lv)}</i>${h ? `<span class="tube"><i style="transform:scaleX(${to ? ((h.to - from) / (to - from)).toFixed(3) : 1})"></i></span><em>+${h.to - h.from}</em>` : ''}</span>`;
  }).join('');
  const news = got.heroes.flatMap((h) => [...h.learned.map((k) => [signPic(k), t('trick.' + k), t('trick.' + k + '.d'), h.k]), ...(h.master ? [[facePic(h.k, 2), t('hero.' + h.k), t('master'), h.k]] : [])]);
  $('endNews').innerHTML = news.map(([pic, a, b, k]) => `<li class="${k}">${pic}<span><small>${t('learned')}</small><b>${a}</b>${b}</span></li>`).join('') + (got.relics.length ? `<li><span><small>${t('found')}</small></span><span class="pics">${got.relics.map((k) => relicPic(k)).join('')}</span></li>` : '');
  show('end');
}
function pause() { if (mode !== 'play' || S.over) return; mode = 'pause'; setAim(null); show('pause'); needFrame = true; }
function resume() { if (mode !== 'pause') return; mode = 'play'; show(null); loop.prev = undefined; }
on('btnPlay', () => start());
on('btnNew', () => { leave(); start(true); });
on('btnPause', pause);
on('btnResume', resume);
on('btnHome', showHome);       // (the run waits: it goes on from this battle's beginning)
on('btnQuit', () => { mode = 'play'; run.over = 'lost'; sum(); });
on('btnNext', () => { if (trial) start(true); else showHome(); });
// a run given up for a new one is still an experience
function leave() { const r = progress.run; if (!r) return; r.over = 'left'; reap(meta, r); progress.run = null; saveProgress(); }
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
  if (trial) start(true); else showHome();
}).catch((e) => { console.error(e); $('noGl').hidden = false; });
window.__horde = { get S() { return S; }, get mode() { return mode; }, get run() { return run; }, road, get aiming() { return aiming; }, get view() { return view; }, progress, quality, closeTopSheet,
  // for the checks and pictures: n steps, or until the battle is as wanted; then one frame, and the clock stands
  step(n, until = null) { mode = 'pause'; for (let i = 0; i < n && !S.over && !until?.(S); i++) { if (S.choice) BOTS.none(S); advance(false); } if (S.choice) BOTS.none(S); bag(); hud(); view.render(1);
  }, start, hud };
