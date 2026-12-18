// Prototype: the fingers, the screens, the sounds and the loop over battle.js; the picture is view.js.
import { W, DT, HERO, TOWER, REST, KIND, SLOTS, LEVELS, passOf, makeBattle, PLAYERS } from './battle.js';
import { LEVEL, BLOWS, FORM, WAY, SPEC, PATH, MATE, MASTER, LEGEND, LINK, FOE, T } from './ru.js';
import { $, cv, cnv, min, max, floor, random, rnd, V, pictures, prepare, icon, fit, ground2, draw, still, clean, look, mateLook, hue, from, seatAt, puff, spray, chips, add, ring, jolt, mark, num, play, boom, frost, struck, fallen, ICE, PALE, FIRE, GOLD, VOLT, GREEN, WILD, SMOKE, BEAM } from './view.js';

const Q = new URLSearchParams(location.search);
addEventListener('resize', fit);
let slowN = 0, slowT = 0;
function pace(dt) { slowT += dt; if (++slowN < 90) return; const f = slowT / slowN; slowN = slowT = 0; if (f > 0.023 && V.dens > 1.25 && !bot) { V.dens = max(1.25, V.dens - 0.5); fit(); } }

// ---- what the battle tells: the sound, the word and the picture of each thing
let red = 0, wordT = 0; const word = (s, c = '') => { const w = $('word'); if (performance.now() - wordT < 500 && !c.includes('!')) return; wordT = performance.now(); w.textContent = s; w.className = ''; void w.offsetWidth; w.className = 'go ' + c.replace('!', ''); };
const men = () => passOf(S.pass.men), raining = () => (S.hero.path === 'a' || S.pass.spec.includes('flame') ? 1 : 0);
const EV = {
  shot() { sound('whoosh', 0.06, 1.8, 0.16); }, cast() { sound('whoosh', 0.12, 1.1, 0.2); },
  hit(e) { struck(e.x, e.y, { w: e.heavy ? 70 : 42 }); if (e.heavy) sound('thud', 0.1, 1.6, 0.12); },
  num(e) { if (!S.done && e.n > (e.act ? 30 : 110) * (1 + S.stage * 0.45)) num(e); },
  dead(e) { const c = from(e.src); fallen(e, e.src, c === FIRE || S.hero.k === 'fire' && e.src === 'hero' ? FIRE : S.hero.k === 'storm' && e.src === 'hero' ? VOLT : ''); if (e.k === 'troll') { sound('boom', 0.5, 0.6); play('slam', e.x, e.y + 8, 150, { under: 1, wait: 0.5, life: 0.55, from: 0 }); jolt(2); } },
  lob(e) { sound('boom', 0.14, 1.9, 0.1); puff(e.x0, 4, SMOKE, { dark: 1, r: 9, vz: 60, life: 0.35 }); add({ k: 'shell', bomb: e.big ? 36 : 27, x0: e.x0, x: e.x, y: e.y, life: 0.55 }); },
  howl(e) { ring(e.x, -14, e.act ? 70 : 34, WILD, 0.45, 6); if (e.act || e.bear) sound('bong', e.act ? 0.5 : 0.3, e.bear ? 0.7 : 1.1, 0.3); else sound('whoosh', 0.1, 0.9, 0.3); },
  bite(e) { play('slash', e.x, e.y, 58, { add: 1, up: 18, life: 0.24, from: 4, to: 8 }); if (e.hot) puff(e.x, e.y, hue(), { r: 24, life: 0.22 }); sound('thud', 0.12, 1.7, 0.08); },
  claw(e) { play('slash', e.x, e.y, e.r * 1.9, { add: 1, up: 22, life: 0.32, from: 0, to: 4 }); play('slam', e.x, e.y - 8, e.r * 1.9, { under: 1, life: 0.4, a: 0.7 }); if (e.hot) puff(e.x, e.y, hue(), { r: e.r, life: 0.25 }); jolt(1.2); sound('thud', 0.35, 0.8, 0.1); },
  over(e) { boom(e.x, e.y, 24); sound('boom', 0.1, 2, 0.08); },
  sear(e) { if (random() < 0.5) struck(e.x, e.y, { w: e.hot ? 56 : 38 }); if (e.hot) spray(e.x, e.y, 2, BEAM, 150, 7, 0.35); sound('stonehit', 0.07, 2.4, 0.07); },
  seal() { sound('star', 0.12, 1.7); }, rank(e) { ring(HERO, -16, 90, GOLD, 0.5, 9); spray(HERO, -20, 16, GOLD, 220, 9); sound('star', 0.45, 1.25); word(T.rise(e.n), '!'); }, last() { word(T.last, 'bad!'); sound('bong', 0.6, 0.6); },
  beam(e) { sound('stonehit', e.act ? 0.4 : 0.1, 2.3, 0.1); if (e.act) sound('bong', 0.4, 1.9); puff(TOWER[e.i], -20, BEAM, { z: 60, r: e.act ? 70 : 34, life: 0.25 }); },
  kindled(e) { play('boom', e.x, e.y, e.r * 4, { ay: 0.72, life: 0.6 }); ring(e.x, e.y, e.r * 2, FIRE, 0.5, 12); spray(e.x, e.y, 16, GOLD, 260, 10); sound('boom', 0.5, 0.8); sound('whoosh', 0.6, 0.6); },
  bolt(e) { const c = from(e.src); add({ k: 'zap', pts: e.pts, life: e.thin ? 0.14 : 0.22, col: c, n: random() * 99, w: e.thin ? 0.6 : 1 }); if (!e.thin) { for (const p of e.pts.slice(1)) struck(p[0], p[1], { n: 'volt', w: 52, life: 0.22 }); sound('stonehit', 0.13, 2.1, 0.1); } },
  sky(e) { const c = e.big && !e.gold ? VOLT : GOLD; add({ k: 'sky', x: e.x, y: e.y, w: e.big ? 150 : 110, f: floor(random() * 2), life: 0.32, col: c }); play('slam', e.x, e.y, e.big ? 130 : 90, { under: 1, life: 0.4 }); mark(0, e.x, e.y, e.big ? 76 : 54, 3); struck(e.x, e.y, { w: 90, life: 0.25 }); spray(e.x, e.y, 5, c, 190, 8, 0.4); sound('boom', 0.24, 1.7, 0.07); sound('stonehit', 0.2, 1.6, 0.07); },
  lava(e) { add({ k: 'shell', lava: 1, x0: e.x0, x: e.x, y: e.y, life: 0.75 }); sound('whoosh', 0.2, 0.6, 0.2); },
  meteor(e) { add({ k: 'meteor', x: e.x, y: e.y, z: e.big ? 1.9 : 1, life: 0.55 }); sound('whoosh', 0.22, e.big ? 0.5 : 0.8, 0.1); },
  blast(e) { const c = from(e.src); if (c === ICE) frost(e.x, e.y, e.r); else boom(e.x, e.y, e.r); if (e.big) { spray(e.x, e.y, 14, c, 280, 11); jolt(4); sound('boom', 0.6, 0.7); } sound('thud', 0.4, 0.9, 0.06); },
  puff(e) { boom(e.x, e.y, min(24, e.r)); sound('thud', 0.08, 1.8, 0.15); }, chill(e) { frost(e.x, e.y, e.r * 0.85); sound('glasshit2', 0.08, 1.7, 0.12); },
  lit(e) { puff(e.x, e.y, GOLD, { r: 15, life: 0.16 }); },
  crack(e) { frost(e.x, e.y, e.r); chips(e.x, e.y, 5, 170); sound('glasshit1', 0.2, 1.2, 0.07); }, froze(e) { if (random() < 0.4) puff(e.x, e.y, ICE, { r: 24, life: 0.25 }); sound('glasshit2', 0.1, 1.5, 0.08); },
  drop(e) { add({ k: 'fall', x: e.x, y: e.y, a: rnd(-0.16, 0.05), f: raining(), life: 1.5 }); sound('whoosh', 0.05, 2, 0.09); },
  blizzard(e) { add({ k: 'snow', x: e.x, y: e.y, r: e.r, life: 1.9 }); sound('glass1', 0.5, 0.9); sound('whoosh', 0.5, 0.7); },
  rage() { word(T.rage, '!'); sound('star', 0.5, 0.8); sound('bong', 0.4, 1.4); for (const X of [...TOWER, ...men(), HERO]) ring(X, -16, 40, GOLD, 0.6, 6); }, volley() { sound('twang', 0.3, 1.2, 0.1); }, lance() { sound('twang', 0.7, 0.45); sound('whoosh', 0.6, 0.6); }, fwall() { sound('whoosh', 0.7, 0.5); sound('boom', 0.3, 0.8); }, twister() { sound('whoosh', 0.8, 0.4); }, orb() { sound('bong', 0.3, 2); sound('stonehit', 0.3, 1.4); }, magnet() { sound('rumble', 0.5, 1.5); },
  burst(e) { sound('rumble', 0.5, 1.3); if (e.n > 12) jolt(2); }, pop(e) { struck(e.x, e.y, { n: 'volt', w: 56 + e.n * 13, life: 0.3 }); if (e.n > 2) { struck(e.x, e.y, { w: 40 + e.n * 14 }); mark(0, e.x, e.y, 30 + e.n * 8, 2.5); } if (e.n > 3) ring(e.x, e.y + 6, 20 + e.n * 7, PALE, 0.3, 4); sound('boom', 0.16 + e.n * 0.03, 2 - e.n * 0.12, 0.06); sound('stonehit', 0.2, 1.5, 0.06); },
  clap(e) { struck(e.x, e.y, { n: 'orb', w: e.r * 2.4, up: 0, life: 0.4 }); play('slam', e.x, e.y, e.r * 2.3, { under: 1, life: 0.45 }); ring(e.x, e.y, e.r * 1.1, VOLT, 0.45, 11); spray(e.x, e.y, 12, VOLT, 240, 9); sound('boom', 0.6, e.cage ? 1.4 : 0.9); if (!e.cage) jolt(3); },
  blow(e) { const b = BTN[e.s]; b.classList.remove('hitd'); void b.offsetWidth; b.classList.add('hitd'); navigator.vibrate?.(15); const X = seatAt(e.s), c = e.s[0] === 'h' ? hue() : from(e.k); for (const q of e.s === 'wall' ? men() : [X]) { ring(q, -34, 40, c, 0.4, 6); spray(q, -24, 5, c, 120, 8); } const B = S.blow(e.s); if (B.shape === 'ring') ring(e.x, e.y, B.r, c, 0.5, 4); },
  tally(e) { word(T.tally(e.n)); if (e.n >= 20) { sound('star', 0.3, 1.3); navigator.vibrate?.(25); } },
  roar(e) { ring(e.x, e.y, 120, e.green ? GREEN : FIRE, 0.6, 10); sound('bong', 0.5, 0.6); }, heal(e) { puff(e.x, e.y, GREEN, { r: 26, life: 0.45 }); }, thud(e) { play('slam', e.x, e.y, 230, { under: 1, life: 0.6 }); mark(3, e.x, e.y, 190, 6); jolt(4); sound('boom', 0.7, 0.5); },
  dry() { sound('stonehit', 0.15, 0.6); const p = $('pow'); p.classList.remove('no'); void p.offsetWidth; p.classList.add('no'); if (!told.has('dry')) { told.add('dry'); tip(T.dry, 3); } }, tired(e) { sound('stonehit', 0.12, 0.8); const b = BTN[e.s]; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); }, nobody() { sound('stonehit', 0.1, 0.8); },
  bomb(e) { boom(e.x, 8, 64); spray(e.x, 8, 14, FIRE, 240, 12); jolt(5); sound('boom', 0.8, 0.7); word(T.bomb, 'bad'); },
  hurt(e) { red = min(1, red + e.d * 0.06 + 0.02); if (random() < 0.12) { const l = S.e.filter((q) => !q.dead && q.atk > 0), q = l[floor(random() * l.length)]; if (q) play('poof', q.x + rnd(-8, 8), 2, KIND[q.k].big ? 64 : 34, { life: 0.4, ay: 0.7 }); } sound('thud', 0.25, 0.9, 0.4); },
  boss() { word(`${LEVEL[LEVELS[S.level].id].chief}!`, 'bad!'); sound('bong', 0.9, 0.4); jolt(4); }, bossdead(e) { for (let i = 0; i < 5; i++) ring(e.x, e.y, 60 + i * 50, i % 2 ? GOLD : hue(), 0.5 + i * 0.12, 12); play('slam', e.x, e.y, 280, { under: 1, life: 0.7, wait: 0.9 }); mark(3, e.x, e.y, 220, 9); spray(e.x, e.y, 40, GOLD, 380, 14, 0.9); jolt(6); sound('boom', 0.9, 0.5); },
  rain() { sound('whoosh', 0.35, 0.7); },
  seen(e) { if (FOE[e.k] && !told.has(e.k)) { told.add(e.k); tip(FOE[e.k], 3); } },
  card() { drop(); if (!bot) { sound('star', 0.5, 1); cardScreen(); } }, picked(e) { for (const X of e.seat === 'wall' ? men() : [seatAt(e.seat)]) { ring(X, -34, 56, GOLD, 0.5, 7); spray(X, -24, 10, GOLD, 170, 9); play('poof', X, -44, 90, { life: 0.5, ay: 0.7 }); } },
  won() { sound('won', 0.8, 1); }, lost() { sound('fail', 0.7, 0.7); jolt(6); },
};
const told = new Set(); let tipT = 0; const tip = (s, t) => { $('hint').textContent = s; tipT = t; };

// ---- sounds
const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* no storage */ } return null; };
let ctx = null; const buf = {}, at = {}; let mute = keep('proto.mute') === '1';
function wake() { if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; } try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } for (const n of ['boom', 'twang', 'whoosh', 'glasshit1', 'glasshit2', 'glass1', 'won', 'fail', 'star', 'thud', 'stonehit', 'rumble', 'bong']) fetch(`../sfx/${n}.wav`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b, (d) => { buf[n] = d; }, () => {})).catch(() => {}); }
function sound(n, vol, rate = 1, gap = 0.05) { if (!ctx || mute || !buf[n] || ctx.currentTime - (at[n] ?? -9) < gap) return; at[n] = ctx.currentTime; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate * rnd(0.94, 1.06); g.gain.value = vol * 0.8; s.connect(g).connect(ctx.destination); s.start(); }
addEventListener('pointerup', wake, { capture: true }); addEventListener('touchend', wake, { capture: true });

// ---- the screens
let S = null, paused = false, aim = null, level = 0; const bot = PLAYERS[Q.get('bot')] || null;
const won = new Set((keep('proto3.done') || '').split(',').filter(Boolean));
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const art = (ico, z = 132) => { const [c, g] = cnv(z); icon(g, ico, z * 0.05, z * 0.05, z * 0.9); return c; };
function pick(ico, name, text, label, cls) { const b = el('button', 'card ' + (cls || '')), i = el('div', 'ico'); i.append(art(ico, cls ? 220 : 132)); const d = el('div'); if (label) d.append(el('em', '', label)); d.append(el('b', '', name), el('small', '', text)); b.append(i, d); return b; }
function screen(title, text) { const s = $('scr'); s.replaceChildren(); s.hidden = false; s.scrollTop = 0; s.append(el('div', 'fill'), el('h1', '', title)); if (text) s.append(el('p', '', text)); return s; }
const big = (t, f, cls) => { const b = el('button', 'big ' + (cls || ''), t); b.onclick = f; return b; };
const hide = () => { $('scr').hidden = true; }, go = () => { last = performance.now(); acc = 0; };
function homeScreen() {
  S = null; hud(false); const s = screen(T.title, T.about);
  LEVELS.forEach((l, i) => { const t = LEVEL[l.id], b = pick([l.hero + ['a4', 'b4', 'a4'][i]], t.name, t.text, `${i + 1}. ${t.place}`, 'level'); if (won.has(l.id)) b.lastChild.append(el('i', '', '✓ ' + T.done)); b.onclick = () => fight(i); s.append(b); }); s.append(el('div', 'fill'));
}
const says = (k) => { const b = BLOWS[k]; return typeof b.text === 'string' ? b.text : `${b.text[S.hero.k]} ${T.act}${b.act}.`; };
function face(c) { // a card: picture, name, text, and whose it is
  const h = S.hero.k, at0 = T.seat[c.seat], mate = c.seat === 'left' || c.seat === 'right', his = mate ? `${at0}: ${BLOWS[c.k].name}` : '', q = S.tower[c.seat];
  if (c.men) return [...T.men[c.men], ['archer1'], '']; if (c.way) { const [n, t, i] = WAY[c.way]; return [n, typeof t === 'string' ? t : q.ways.includes('sweep') ? t.sweep : t[0], i, his]; }
  if (mate && c.path) return [...MATE[c.k][c.path], [c.k + c.path + 3], his]; if (c.master) return [...MASTER[c.k + q.path], [c.k + q.path + 4], his];
  if (c.spec) return [...SPEC[c.spec], at0]; if (c.path) return [...PATH[h][c.path], [h + c.path + 3], '']; if (c.legend) return [...LEGEND[c.legend], c.legend === 'might' ? [S.hero.path ? h + S.hero.path + 4 : look()] : ['tricks', 22], ''];
  if (c.form) return c.new ? [`${BLOWS[c.k].name}: ${FORM[c.form][0].toLowerCase()}`, `${BLOWS[c.k].text} ${FORM[c.form][1]}`, FORM[c.form][2], ''] : [...FORM[c.form], `${at0}: ${BLOWS[c.k].name}`];
  if (c.more) return [...T.power, c.seat === 'hero' ? [look()] : mate && c.k !== 'pylon' ? [mateLook(q)] : BLOWS[c.k].ico, his || at0]; return [BLOWS[c.k].name, says(c.k), BLOWS[c.k].ico, ''];
}
const ids = (c) => [c.way, c.spec, c.path && (c.seat === 'hero' ? S.hero.k : c.k) + c.path, c.form, c.k].filter(Boolean), iconOf = (k) => BLOWS[k]?.ico || SPEC[k]?.[2] || WAY[k]?.[2] || FORM[k]?.[2] || [k + 3];
function links(c) { // what it goes with, of all that is on the wall already: two at the most
  if (c.more || c.legend || c.men || c.master) return []; const own1 = c.way ? [c.way] : c.form && !c.new ? [c.form] : c.path ? ids(c).slice(0, 1) : ids(c), seen = new Set(), have = new Set([S.skill.h1.k, ...S.taken.flatMap(ids)]), l = [];
  for (const [a, b, text] of LINK[S.hero.k]) for (const [p, q] of [[a, b], [b, a]]) if (own1.includes(p) && have.has(q) && !own1.includes(q) && !seen.has(q) && l.length < 2) { seen.add(q); l.push([iconOf(q), text]); } return l;
}
function cardScreen() {
  const n = S.picks + 1, c0 = S.offer[0], mate = c0.seat === 'left' || c0.seat === 'right', same = S.offer.every((c) => c.seat === c0.seat), title = mate && c0.new ? T.guest[c0.seat] : mate && same && (c0.path || c0.way) ? T.way : c0.path && !mate ? T.path : c0.legend ? T.legend : c0.new ? T.skill : T.grow, s = screen(title); $('word').className = ''; s.firstChild.after(el('p', 'held', T.rank(S.rank))); s.classList.add('lock'); setTimeout(() => s.classList.remove('lock'), 350);   // the thumb was busy on the buttons
  S.offer.forEach((c, i) => {
    const b = pick(...((v) => [v[2], v[0], v[1], v[3]])(face(c)));
    b.onclick = () => { if (!S || S.pause !== 'card') return; const was = S.cap(); sound('star', 0.5, 1.2); S.pick(i); hide(); slots(); go(); if (S.cap() > was) tip((S.cap() < 5 ? T.more : T.five)(S.cap()), 4); else if (n === 1) tip(T.aim, 5); else if (n === 3) tip(T.seals, 5); }; for (const [ico, text] of links(c)) { const r = el('div', 'link'); r.append(art(ico, 60), el('span', '', text)); b.lastChild.append(r); } s.append(b);
  });
  s.append(el('div', 'fill'));
}
function fight(i) { level = i; hide(); V.place = LEVELS[i].place; V.S = S = makeBattle({ level: i, seed: +Q.get('seed') || floor(random() * 1e6) }); clean(); red = 0; ended = 0; paused = false; aim = null; slowN = slowT = 0; told.clear(); $('boss').querySelector('b').textContent = LEVEL[LEVELS[i].id].chief; slots(); hud(true); fit(); go(); tip(T.hint, 6); window.S = S; }
function hud(on) { $('hud').hidden = $('acts').hidden = !on; if (!on) { tip('', 0); $('boss').hidden = true; $('hurt').style.opacity = 0; drop(); } }
const whose = (k) => (k === 'hero' ? [LEVEL[LEVELS[level].id].name, [look()]] : k === 'pass' ? [T.by.pass, ['archer1']] : [BLOWS[k].name, BLOWS[k].ico]);
function endScreen(ok) {
  const st = S.stat, top = Object.entries(st.lost).sort((a, b) => b[1] - a[1])[0], sum = Object.values(st.by).reduce((a, b) => a + b, 0) || 1; hud(false); if (ok) { won.add(LEVELS[level].id); keep('proto3.done', [...won].join(',')); }
  const s = screen(ok ? T.won : T.lost, (ok ? '' : T.reached(S.rank, floor(S.progress() * 100))) + T.sum(st, top && T.who[top[0]])), l = el('div', 'by'); s.append(el('p', '', T.damage), l);
  for (const [k, v] of Object.entries(st.by).sort((a, b) => b[1] - a[1])) { const [name, ico] = whose(k), r = el('div', 'row'), i = el('i'); i.style.width = max(2, v / sum * 100) + '%'; r.append(art(ico, 80), el('span', '', name), i, el('b', '', Math.round(v / sum * 100) + ' %')); l.append(r); }
  if (ok && level < LEVELS.length - 1) s.append(big(T.next, () => fight(level + 1))); else if (!ok) s.append(big(T.again, () => fight(level))); s.append(big(T.levels, homeScreen, ok && level === LEVELS.length - 1 ? '' : 'alt'), el('div', 'fill'));
}
$('stop').onclick = () => { if (!live()) return; drop(); paused = true; screen(T.pause).append(big(T.on, () => { hide(); paused = false; go(); }), big(mute ? T.soundOn : T.soundOff, (e) => { mute = !mute; keep('proto.mute', mute ? '1' : '0'); e.target.textContent = mute ? T.soundOn : T.soundOff; }, 'alt'), big(T.again, () => fight(level), 'alt'), big(T.levels, homeScreen, 'alt'), el('div', 'fill')); };

// ---- fingers: a tap on a button strikes the thickest of the horde; pulled onto the field, it is aimed by hand
const BTN = {}, AFTER = { h2: 2, left: 3, right: 8, h3: 10 };
for (const s of SLOTS) { const b = el('button', 'act'); b.append(el('i'), el('u'), el('span'), el('s')); $('acts').append(b); BTN[s] = b; b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(s, e); }); }
function slots() { for (const s of SLOTS) { const k = S.kindOf(s), b = BTN[s]; b.disabled = !k; if (b._k === k && b.children[2].textContent) continue; b._k = k; b.children[1].replaceChildren(...(k ? [art(BLOWS[k].bico || BLOWS[k].ico)] : [])); b.children[2].textContent = k ? BLOWS[k].btn : s === 'wall' ? T.hire : T.from(AFTER[s]); } }
const at2 = (e) => { const r = cv.getBoundingClientRect(); return ground2((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * V.H); };
const live = V.live = () => S && !S.over && !S.pause && !paused;
function press(s, e) { if (!live() || aim || !S.kindOf(s)) return; if (S.seals <= 0 || S.rest[s] > 0) { S.strike(s); return; } aim = { s, id: e.pointerId, cx: e.clientX, cy: e.clientY, t: 0 }; BTN[s].classList.add('held'); }
function drop() { if (aim) BTN[aim.s].classList.remove('held'); aim = null; }
addEventListener('pointermove', (e) => { if (!aim || aim.id !== e.pointerId) return; const [X, Y] = at2(e); if (Y > 8) { aim.x = X; aim.y = Y + 34; aim.out = 1; } else aim.x = aim.y = undefined; });   // a little above the finger, so it is seen
addEventListener('pointerup', (e) => { if (!aim || aim.id !== e.pointerId) return; const q = aim; drop(); if (!live()) return; if (q.y !== undefined) S.strike(q.s, q.x, q.y); else if (!q.out && Math.hypot(e.clientX - q.cx, e.clientY - q.cy) < 45) S.strike(q.s); });
addEventListener('pointercancel', (e) => { if (aim?.id === e.pointerId) drop(); }); addEventListener('blur', drop);

// ---- the loop
let frames = 0, last = 0, acc = 0, clock = 0, ended = 0, bt = 0;
const set = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; if (k === 'text') e.textContent = v; else e.style.transform = v; } };
const wi = $('wall').children, ti = $('time').children, ri = $('road').children[0], bi = $('boss').children[0], pips = Array.from({ length: 6 }, () => { const i = el('i'); $('pow').append(i); return i; });
function frame(now) {
  requestAnimationFrame(frame); let dt = max(0, min(0.05, (now - last) / 1000 || 0)); last = now; clock += dt; let a = 1;
  if (S && !paused) {
    if (!S.over && !S.pause) pace(dt); if (S.over) drop(); if (aim) aim.t += dt; if (aim && aim.t > 0.15) dt *= 0.25;
    if (!S.over) { if (bot && S.pause) { bot(S); slots(); } if (!S.pause) { acc += dt * (+Q.get('speed') || 1); while (acc >= DT) { acc -= DT; for (const e of S.e) { e.lx = e.x; e.ly = e.y; } if (bot && ++bt % 8 === 0) bot(S); S.step(); if (S.over || S.pause) { acc = 0; break; } } } a = S.over || S.pause ? 1 : acc / DT; }
    for (const e of S.ev.splice(0)) EV[e.type]?.(e); if (!S.pause) { still(dt); red *= Math.exp(-3 * dt); }
    if (tipT > 0 && (tipT -= dt) <= 0) $('hint').textContent = '';
    set(wi[0], 'tr', `scaleX(${(S.wall / 100).toFixed(3)})`); set(wi[1], 'text', T.wall(Math.ceil(S.wall))); set(ti[0], 'tr', `scaleX(${S.fill().toFixed(3)})`); set(ti[1], 'text', T.rank(S.rank)); set(ri, 'tr', `scaleX(${S.progress().toFixed(3)})`);
    $('boss').hidden = !S.boss; if (S.boss) set(bi, 'tr', `scaleX(${max(0, S.boss.hp / S.boss.max).toFixed(3)})`);
    const cap = S.cap(); pips.forEach((p, i) => { p.hidden = i >= cap; p.classList.toggle('full', i < S.seals); const m = i === S.seals ? Math.round(S.mana * 24) / 24 : 0; if (p._m !== m) { p._m = m; p.style.setProperty('--m', m); } }); for (const s of SLOTS) { const z = max(0, S.rest[s] || 0) / REST; BTN[s].classList.toggle('on', !!S.kindOf(s) && S.seals > 0 && !z); set(BTN[s].children[3], 'tr', `scaleY(${z.toFixed(3)})`); } if (frames++ % 12 === 0) { slots(); const q = S.prime(); for (const s of SLOTS) BTN[s].classList.toggle('prime', s === q); }
    $('hurt').style.opacity = red.toFixed(2);
    if (S.over && (ended += dt) > 1.6) { ended = -1e9; endScreen(S.over === 'won'); }
  }
  V.S = S; V.aim = aim; draw(a, clock, dt);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && live()) $('stop').click(); });
document.title = T.page; $('hint').textContent = T.load;
pictures((q) => { $('hint').textContent = `${T.load} ${Math.round(q * 100)} %`; }).then(() => { prepare(); fit(); $('hint').textContent = ''; if (bot) fight(+Q.get('level') || 0); else homeScreen(); window.ready = 1; requestAnimationFrame(frame); }).catch((e) => { $('hint').textContent = T.fail + e.message; });
