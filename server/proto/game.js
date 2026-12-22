// The fingers, the screens, the sounds and the loop over battle.js; the picture is view.js, the words are ru.js.
import { W, DT, WAVES, GRADES, TUNE, SIDES, makeBattle, PLAYERS } from './battle.js';
import { WHO, BLOW, FORKS, PERK, GUN, DRONE, PATH, REACT, REACTS, WAVE, HINT, FOE, GRADE, T } from './ru.js';
import { V0, WORDS, fit, field, scene, tell, draw, icon, face } from './view.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), { min, max, random, round } = Math, bot = PLAYERS[Q.get('bot')] || null, SPEED = +(Q.get('speed') || 1);
const HOT = '#ffe08a', TINT = { hero: HOT, volley: HOT, rocket: '#ffcfb0', mark: '#ffc6c6', drone: '#cfeaf7', pylon: '#c4f3f8', turret: '#dde3f4', coil: '#e2dcff', oil: '#e6d8f7', frost: '#d6eeff', void: '#d5d3f7' }, LOOK = { fire: 'dfire', ice: 'dice', kami: 'dkami' }; WORDS.react = REACT;
const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* no storage */ } return null; };
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter((k) => k !== null && k !== undefined)); return e; };
const small = (c, s) => { c.style.width = `${s}px`; c.style.height = `${s}px`; return c; }, pic = (k, s, back) => small(icon(k, s, back), s), who = (k, w, h, big) => { const c = face(k, w, h, big); c.style.width = `${w}px`; c.style.height = `${h}px`; return c; };
let S = null, paused = false, aim = null, last = 0, acc = 0, grade = min(GRADES, max(1, +(Q.get('grade') || keep('horde4.grade') || 1))), open = min(GRADES, +(keep('horde4.open') || 1)); if (Q.get('grade')) open = GRADES; grade = min(grade, open);

// ---- sounds
let ctx = null; const buf = {}, at = {}; let mute = keep('proto.mute') === '1';
function wake() { if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; } try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } for (const n of ['boom', 'whoosh', 'glasshit1', 'glass1', 'won', 'fail', 'star', 'thud', 'stonehit', 'rumble', 'bong', 'wood1']) fetch(`/sfx/${n}.wav`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b, (d) => { buf[n] = d; }, () => {})).catch(() => {}); }
function sound(n, vol, rate = 1, gap = 0.05) { if (!ctx || mute || !buf[n] || ctx.currentTime - (at[n] ?? -9) < gap) return; at[n] = ctx.currentTime; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate * (0.94 + random() * 0.12); g.gain.value = vol * 0.8; s.connect(g).connect(ctx.destination); s.start(); }
addEventListener('pointerup', wake, { capture: true }); addEventListener('touchend', wake, { capture: true });
const HEAR = {
  shot: (e) => (e.k === 'gun' ? sound('wood1', 0.06, 2.1, 0.09) : e.k === 'turret' ? sound('wood1', 0.04, 2.8, 0.09) : e.k === 'pylon' ? sound('bong', 0.1, 2.6, 0.2) : e.k === 'coil' ? sound('stonehit', 0.12, 2.2, 0.15) : sound('whoosh', 0.09, e.k === 'void' ? 0.7 : 1.3, 0.2)), blast: (e) => sound('boom', e.big ? 0.6 : 0.24, e.big ? 0.8 : 1.4, 0.07), shards: () => sound('glass1', 0.4, 1.2, 0.12), froze: () => sound('glasshit1', 0.13, 1.6, 0.1), steam: () => sound('whoosh', 0.3, 1.7, 0.15), sky: () => sound('stonehit', 0.35, 1.5, 0.08), rocket: () => sound('whoosh', 0.45, 0.6, 0.12), dive: () => sound('whoosh', 0.2, 1.6, 0.15), marked: () => sound('bong', 0.4, 1.5), nova: () => sound('glass1', 0.6, 0.7), hole: () => sound('rumble', 0.6, 1.4), wave: () => sound('whoosh', 0.45, 0.7), clang: () => sound('stonehit', 0.07, 2.6, 0.14), focus: () => sound('bong', 0.25, 1.9), seal: () => sound('star', 0.12, 1.7), rank: () => sound('star', 0.45, 1.25), roar: () => sound('rumble', 0.7, 0.8), dome: () => sound('bong', 0.6, 0.7), crack: () => sound('glass1', 0.7, 0.9), open: () => sound('glass1', 0.8, 0.6), emerge: () => sound('thud', 0.5, 0.8), unearth: () => sound('thud', 0.5, 1), bossdead: () => sound('boom', 0.9, 0.6), won: () => sound('won', 0.8), lost: () => sound('fail', 0.7, 0.7), hurt: () => sound('thud', 0.12, 1.2, 0.35), bridge: (e) => sound(e.down ? 'boom' : 'wood1', 0.5, 0.9), joined: () => sound('star', 0.4, 1),
};

// ---- words and hints
let wordT = 0, hintT = 0; const hinted = new Set((keep('horde4.hints') || '').split(','));
const word = (s, c = '', force = 0) => { if (!force && performance.now() - wordT < 700) return; wordT = performance.now(); const w = $('word'); w.textContent = s; w.className = ''; void w.offsetWidth; w.className = `go ${c}`; };
function hint(k, img) { if (hinted.has(k) || hintT > 0 || bot && !Q.get('hints')) return false; hinted.add(k); keep('horde4.hints', [...hinted].filter(Boolean).join()); $('hint').replaceChildren(...(img ? [who(img, 40, 44)] : []), HINT[k]); $('hint').hidden = false; hintT = 5.5; return true; }
const SAY = {
  'wave!': (e) => word(WAVE[e.name], e.name === 'boss' ? 'bad' : '', 1), seen: (e) => { if (HINT[e.k]) pend.push([e.k, e.k]); }, open: () => word(T.open, 'hot', 1), dome: () => pend.push(['dome', 'boss']), supply: () => { if (S.t > 25) pend.push(['keg', null]); }, tally: (e) => word(T.kills(e.n), 'hot'), bridge: (e) => { if (e.down) word(T.bridge); }, dry: () => shake('pow'), tired: (e) => shake(e.i), nobody: () => word(T.nobody), card: () => { drop(); if (!bot || Q.get('cards')) cards(); }, joined: () => { seats(); if (S.sides.some((h) => h && (h.k === 'frost' || h.k === 'coil'))) pend.push(['river', null]); }, grown: () => seats(), won: () => end(true), lost: () => end(false),
};
let pend = []; const shake = (id) => { const b = id === 'pow' ? $('pow') : btn[id]; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); };

// ---- the buttons: a tap strikes where it is best, a drag onto the field chooses the place
const btn = [0, 1, 2, 3, 4].map((i) => { const b = el('button', `act${i % 4 ? ' own' : ''}`, el('s'), el('span')); b.disabled = true; $('acts').append(b); b.addEventListener('pointerdown', (e) => { if (!live() || !S.blows[i]) return; e.preventDefault(); drop(); try { b.setPointerCapture(e.pointerId); } catch { /* gone */ } aim = { i, id: e.pointerId, y0: e.clientY, x0: e.clientX, at: null }; b.classList.add('held'); }); return b; });
const live = () => S && !S.over && !S.pause && !paused, drop = () => { if (aim) btn[aim.i].classList.remove('held'); aim = null; };
const onField = (e) => { const r = $('app').getBoundingClientRect(); return field(e.clientX - r.left, e.clientY - r.top); };
addEventListener('pointermove', (e) => { if (!aim || aim.id !== e.pointerId) return; const top = $('acts').getBoundingClientRect().top; if (e.clientY < top - 16) { const p = onField({ clientX: e.clientX, clientY: e.clientY - 34 }); aim.at = { x: min(W, max(0, p.x)), y: min(585, max(24, p.y)) }; } else aim.at = null; });
addEventListener('pointerup', (e) => { if (!aim || aim.id !== e.pointerId) return; const { i, at: p, y0, x0 } = aim; drop(); if (!live()) return; if (p) S.strike(i, p.x, p.y); else if (Math.hypot(e.clientX - x0, e.clientY - y0) < 44) S.strike(i); });
addEventListener('pointercancel', (e) => { if (aim?.id === e.pointerId) drop(); }); addEventListener('blur', drop); addEventListener('contextmenu', (e) => e.preventDefault());
$('c').addEventListener('pointerdown', (e) => { if (!live()) return; const p = onField(e); S.point(p.x, p.y); });
function seats() { btn.forEach((b, i) => { const h = S.blows[i], old = b.querySelector('canvas'), key = h && h.k + (S.fork[h.k] || ''), own = i % 4 ? ' own' : ''; if (!h) { b.querySelector('s').style.transform = ''; if (old) old.remove(); delete b.dataset.k; b.disabled = true; b.lastChild.textContent = ''; b.className = `act${own}`; return; } if (b.dataset.k === key && old) return; if (old) old.remove(); b.dataset.k = key; b.disabled = false; b.style.setProperty('--c', TINT[h.k]); b.prepend(pic(S.fork[h.k] || h.k, 46)); b.lastChild.textContent = BLOW[h.k]; }); }
let shown = {}; const set = (k, v, f) => { if (shown[k] !== v) { shown[k] = v; f(v); } };
function hud() {
  set('hp', Math.ceil(S.wall), (v) => { $('hp').querySelector('span').textContent = v; }); set('rank', S.rank, (v) => { $('xp').querySelector('b').textContent = v; }); set('wave', S.wave, (v) => { $('xp').querySelector('span').textContent = T.wave(v, WAVES); }); set('fill', round(S.fill() * 100), (v) => { $('xp').firstChild.style.transform = `scaleX(${v / 100})`; });
  set('boss', S.boss ? max(0, round(S.boss.hp / S.boss.max * 200)) : -1, (v) => { $('boss').hidden = v < 0; $('hint').style.marginTop = v < 0 ? '' : '20px'; $('boss').firstChild.style.transform = `scaleX(${v / 200})`; });
  set('cap', S.cap, (n) => { $('pow').replaceChildren(...Array.from({ length: n }, () => el('i'))); shown.seals = null; }); set('seals', `${S.seals}|${round(S.mana * 20)}`, () => { [...$('pow').children].forEach((c, i) => { c.className = i < S.seals ? 'full' : ''; c.style.setProperty('--m', i === S.seals ? S.mana : 0); }); });
  S.blows.forEach((h, i) => { if (!h) return; const r = h.rest > 0 ? round(h.rest / TUNE.rest * 40) / 40 : 0; set(`r${i}`, r, (v) => { btn[i].querySelector('s').style.transform = `scaleY(${v})`; }); set(`on${i}`, !r && S.seals > 0, (v) => btn[i].classList.toggle('on', v)); });
}
let ripeT = 0; function ripe() { let b = -1, bv = 13; if (S.seals > 0) S.blows.forEach((h, i) => { if (!h || h.rest > 0) return; const p = S.spot(i); if (!p) return; const v = S.value(i, p.x, p.y); if (v > bv) { bv = v; b = i; } }); btn.forEach((q, i) => q.classList.toggle('ripe', i === b)); }   // one button at the most calls: its crowd has gathered

// ---- the screens
const big = (t, f, cls = '') => { const b = el('button', `big ${cls}`, t); b.onclick = f; return b; }, hide = () => { $('scr').hidden = true; };
function screen(cls, ...kids) { const s = $('scr'); s.className = `scr ${cls}`; s.replaceChildren(...kids); s.hidden = false; s.scrollTop = 0; if (cls !== 'home') { s.classList.add('lock'); setTimeout(() => s.classList.remove('lock'), 320); } return s; }
function home() {
  S = null; scene(null); $('hud').hidden = true; $('hint').hidden = true; const note = el('p', '', GRADE[grade]), row = el('div', 'grades'); for (let g = 1; g <= GRADES; g++) { const b = el('button', g === grade ? 'sel' : '', g <= open ? String(g) : '🔒'); b.disabled = g > open; b.onclick = () => { grade = g; keep('horde4.grade', g); home(); }; row.append(b); }
  const list = el('div', 'panel', el('div', 'sum', ...REACTS.map(([a, b, t]) => el('div', '', pic(a, 28), '+', pic(b, 28), t))));
  screen('home', el('div', 'fill'), el('h1', '', T.title), el('p', '', T.about), el('div', 'lead', who('drone', 58, 58), who('gun', 150, 172, { gold: 0, pod: 1 }), who('drone', 58, 58)), el('p', '', T.sides), el('div', 'crew', ...SIDES.map((k) => who(k, 66, 79))), list, el('div', 'fill'), el('p', '', T.grade), row, note, big(T.play, () => start()), el('div', 'fill'));
}
function start() { hide(); paused = false; pend = []; hintT = 0; $('hint').hidden = true; shown = {}; S = window.S = makeBattle({ seed: +(Q.get('seed') || 1 + Math.floor(random() * 1e6)), grade }); btn.forEach((b) => { delete b.dataset.k; }); scene(S); $('hud').hidden = false; seats(); hud(); last = 0; acc = 0; if (S.pause === 'card' && (!bot || Q.get('cards'))) cards(); }
function cards() {
  const l = S.offer.map((c, i) => {
    const mine = ['blow', 'fork', 'gun'].includes(c.t), [kind, name, text] = { blow: () => [T.blow, BLOW[c.k], WHO[c.k]], fork: () => [T.fork(BLOW[c.k]), ...FORKS[c.p]], gun: () => [T.gun, ...GUN[c.p]], drone: () => [T.drones, ...DRONE[c.p]], path: () => [T.path, ...PATH[c.p]], side: () => [T.side, WHO[c.k][0], `${WHO[c.k][1]}. ${WHO[c.k][2]}`], perk: () => [WHO[c.k][0], ...PERK[c.k][c.p]] }[c.t](), man = c.t === 'side' ? c.k : c.t === 'path' ? LOOK[c.p] : c.t === 'drone' ? 'drone' : null;
    const ico = el('div', 'ico', man ? who(man, 94, 108) : pic(c.p || c.k, 66), c.t === 'perk' ? who(c.k, 36, 40) : c.p === 'four' ? el('u', '', '×4') : c.p === 'two' ? el('u', '', '×2') : null), b = el('button', `card${mine ? ' own' : ''}`, ico, el('div', 'txt', el('em', '', kind), el('b', '', name), el('small', '', text), c.fits?.length ? el('div', 'fits', T.works, ...c.fits.map((k) => pic(k, 22))) : null));
    b.style.setProperty('--c', TINT[c.t === 'gun' ? 'hero' : c.k]); b.style.animationDelay = `${i * 60}ms`; b.onclick = () => { hide(); S.pick(i); seats(); hear(); last = 0; }; return b;
  });
  $('word').className = '';
  screen('', el('div', 'fill'), el('h1', '', T.level(S.rank)), ...l, el('div', 'fill'));
}
function pause() { if (!live()) return; drop(); paused = true; screen('', el('div', 'fill'), el('h1', '', T.pause), big(T.on, () => { hide(); paused = false; last = 0; }), big(mute ? T.soundOn : T.soundOff, () => { mute = !mute; keep('proto.mute', mute ? '1' : '0'); paused = false; pause(); }, 'calm'), big(T.again, start, 'calm'), big(T.home, home, 'calm'), el('div', 'fill')); }
function end(ok) { hintT = 0; $('hint').hidden = true;
  drop(); const B = S, st = B.stat, was = grade; if (ok && open < GRADES && was === open) { open++; keep('horde4.open', open); }
  setTimeout(() => {
    if (S !== B) return; const by = { ...st.by, gun: (st.by.gun || 0) + (st.by.rocket || 0) + (st.by.mark || 0) }, here = (k) => B.sides.some((h) => h?.k === k), sum = Object.values(st.by).reduce((a, b) => a + b, 0) || 1; for (const k of ['frost', 'coil']) if (by[k] && !here(k)) { const to = k === 'frost' && B.drones.length ? 'drone' : k === 'coil' && here('void') ? 'void' : 'field'; by[to] = (by[to] || 0) + by[k]; } const rows = ['gun', ...(B.drones.length ? ['drone'] : []), ...B.sides.filter(Boolean).map((h) => h.k), 'field'].sort((a, b) => (by[b] || 0) - (by[a] || 0)).map((k) => { const v = round((by[k] || 0) / sum * 100), bar = el('i'); bar.style.width = `${v}%`; return el('div', 'row', pic(k === 'field' ? 'keg' : k, 34), el('div', '', k === 'field' ? T.field : k === 'gun' ? T.hero : k === 'drone' ? T.drones : WHO[k][0], el('u', '', bar)), `${v}%`); });
    const re = Object.entries(st.react), worst = Object.entries(st.lost).sort((a, b) => b[1] - a[1])[0], info = el('div', 'sum', ...re.map(([k, n]) => el('div', '', pic({ blast: 'surge', steam: 'field', shatter: 'shards', short: 'fork' }[k], 26), `${REACT[k].replace('!', '')}: ${n}`)));
    const up = ok && was < GRADES; screen('', el('div', 'fill'), el('h1', '', ok ? T.won : T.lost), el('p', '', ok ? `${T.grade} ${was}. ${GRADE[was]}` : T.reached(B.wave, WAVES) + (worst ? `. ${T.hurtBy(FOE[worst[0]])}` : '')), el('div', 'panel', ...rows, info), ...(up ? [big(T.next(was + 1), () => { grade = was + 1; keep('horde4.grade', grade); start(); })] : []), big(T.again, start, up ? 'calm' : ''), big(T.home, home, 'calm'), el('div', 'fill'));
  }, 900);
}
$('stop').onclick = pause; document.addEventListener('visibilitychange', () => { if (document.hidden && !bot) pause(); });

// ---- the loop
const hear = () => { const l = S.ev.splice(0); for (const e of l) { tell(e); HEAR[e.type]?.(e); SAY[e.type]?.(e); } };
let stale = 1, slow = 0, frames = 0, tick = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = min(0.1, last ? (t - last) / 1000 : 0); last = t;
  if (dt > 0) { slow += dt; if (++frames >= 120) { if (slow / frames > 0.024 && !V0.low && S) { V0.low = 1; size(); } slow = frames = 0; } }
  if (S && !paused) {
    acc += dt * SPEED; let n = 0; while (acc >= DT && n++ < 4 * SPEED) { acc -= DT; if (S.pause && !bot) break; if (bot && (tick++ % 8 === 0 || S.pause)) bot(S); S.step(); hear(); if (S.pause || S.over) break; } if (acc > DT * 4) acc = 0;
    hud(); if ((ripeT -= dt) < 0) { ripeT = 0.3; ripe(); } if (hintT > 0 && !S.pause && (hintT -= dt) <= 0) $('hint').hidden = true; if (pend.length && !(hintT > 0) && !S.pause && S.wt > 1.8) hint(...pend.shift());
  }
  if (!S || !paused || stale) draw(S?.pause || paused ? 0 : dt, aim?.at && S ? { i: aim.i, ...aim.at } : null); stale = 0;
}
const size = () => { stale = 1; const st = getComputedStyle($('acts')), foot = parseFloat(st.bottom) + (innerHeight <= 640 ? 95 : 105) + 12; fit($('app'), foot, 58 + $('stop').getBoundingClientRect().top); };
$('hud').hidden = false; size(); $('hud').hidden = true; addEventListener('resize', () => { const h = $('hud').hidden; $('hud').hidden = false; size(); $('hud').hidden = h; });
Object.assign(window, { V0, field, begin: start }); await Promise.race([document.fonts.load('900 18px Nunito', '1'), new Promise((r) => { setTimeout(r, 1500); })]); home(); if (bot || Q.get('go')) start(); requestAnimationFrame(frame);
