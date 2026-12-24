// The record of what is played, sent to the game's own server (/api/telemetry), so that the game can be judged by real
// flights and not only by bots (tools/sessions.mjs reads it back). Nothing personal goes: a random id of the device, the
// version, the size of the screen and the flight itself. A flight is a few records under one id (kept in the save, run.tid):
//   start  — the stage, the seed, the king; kit — what was taken to begin with; battle — one per battle: the fork and the road taken, the ship, where the
//            pluses went and how long that took, every blow (when, where, how many were there, how long it had stood ready),
//            the hull along the way, what did the damage and what did the harm, how smoothly it ran;
//   dock   — what was bought, sold and mended; end — won or lost; far — went on after the signal; quit — given up.
// A battle or a dock left in the middle is sent marked cut; if it goes on, the full record comes later under the same key b.
// Records wait in localStorage until the server takes them, so a flight played offline is sent later. The checks (a browser
// that is driven) send nothing unless their device is named agent-….
import { VERSION } from './version.js';
import { KEYS } from './ship.js';

const KEY = 'horde.tq', DEV = 'horde.dev', MAX = 300, URL_ = 'api/telemetry', BYTES = 200 * 1024, BEACON = 60 * 1024;
const COUNT = new Set(['aim', 'lance', 'foiled', 'eaten', 'mute', 'jump', 'open', 'wardon', 'roar']);
const rid = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`), r1 = (v) => Math.round(v * 10) / 10;
const round = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, Math.round(v)])), brief = (s) => ({ kind: s.kind || (s.king ? 'king' : s.lead || 'front'), arena: s.arena, threat: s.threat, danger: s.danger, scrap: s.scrap, gift: s.gift ?? null, ...(s.sells ? { sells: s.sells } : {}) }), short = (m) => `${m.k}${m.lv > 1 ? `:${m.lv}` : ''}${m.to ? `.${m.to}` : ''}${m.trait ? `+${m.trait}` : ''}${m.gold ? '!' : ''}`;
// a ship in a line of words: arm=rocket:3.wide+echo, gun=plasma:2, …
export const fitted = (ship) => (ship ? KEYS.filter((n) => ship[n]).map((n) => `${n}=${short(ship[n])}`) : []);

export function createTelemetry({ storage = globalThis.localStorage, post = null, clock = () => performance.now(), driven = !!globalThis.navigator?.webdriver, off = false } = {}) {
  const get = (k) => { try { return storage.getItem(k); } catch { return null; } }, put = (k, v) => { try { storage.setItem(k, v); } catch { /* full or forbidden: this is lost, the game goes on */ } };
  const read = () => { try { const q = JSON.parse(get(KEY) || '[]'); return Array.isArray(q) ? q : []; } catch { return []; } }, write = (q) => put(KEY, JSON.stringify(q.slice(-MAX)));
  let dev = get(DEV); const on = !off && !(driven && !dev?.startsWith('agent-')); if (on && !dev) { dev = rid(); put(DEV, dev); }
  let seq = 0, fight = null, shop = null, chain = Promise.resolve();
  const push = (type, run, data) => { run.tid ||= rid(); const q = read(); q.push({ v: 1, type, k: `${Date.now().toString(36)}.${seq++}`, id: run.tid, dev, ver: VERSION, grade: run.grade, hop: run.hop, at: Date.now(), ...data }); write(q); };
  const batch = (bytes) => { const out = []; let n = 2; for (const r of read().slice(0, 100)) { const s = new TextEncoder().encode(JSON.stringify(r)).length + 1; if (out.length && n + s > bytes) break; out.push(r); n += s; } return out; };
  const drop = (sent) => { const ks = new Set(sent.map((r) => r.k)); write(read().filter((r) => !ks.has(r.k))); };
  const send = post || (async (body) => (await fetch(URL_, { method: 'POST', headers: { 'content-type': 'application/json' }, body })).status);
  function flush() {
    if (!on) return Promise.resolve();
    const go = async () => { for (let i = 0; i < 10; i++) { const b = batch(BYTES); if (!b.length) return; let s; try { s = await send(JSON.stringify(b)); } catch { return; } if (s >= 200 && s < 300 || s === 400 || s === 413) drop(b); else return; } };
    chain = chain.then(go, go); return chain;
  }
  // a beacon says nothing of how it ended, so the records stay and go once more the next time; the reader drops the second copy
  const away = () => { if (!on || !globalThis.navigator?.sendBeacon) return; const b = batch(BEACON); try { if (b.length) navigator.sendBeacon(URL_, new Blob([JSON.stringify(b)], { type: 'application/json' })); } catch { /* next time */ } };

  function closeFight(run, cut) {
    const f = fight; if (!f) return; const S = f.S; if (!cut) fight = null;
    push('battle', f.run, { hop: f.hop, b: f.b, ...(cut ? { cut: true } : {}), stop: brief(f.stop), fork: f.fork, took: f.took, thought: f.thought, over: S.over, t: r1(S.t), real: r1((clock() - f.t0) / 1000), paused: r1((f.paused + (f.since ? clock() - f.since : 0)) / 1000),
      hull: [f.hull, Math.ceil(S.wall)], line: f.line, waves: f.waves, pluses: f.pluses, left: S.points, blows: f.blows, kegs: f.kegs, early: f.early, idle: r1(f.idle), ship: fitted(S.ship), by: round(S.stat.by), lost: round(S.stat.lost), dead: f.dead, saw: f.saw, ...(S.kind === 'raid' ? { loot: S.loot, fled: S.lost } : {}), frames: f.frames, ...(S.spared ? { spared: S.spared } : {}) });
  }
  function closeShop(cut) { const s = shop; if (!s) return; if (!cut) shop = null; push('dock', s.run, { hop: s.hop, b: s.b, ...(cut ? { cut: true } : {}), shelf: s.shelf, did: s.did, scrap: [s.scrap0, s.run.scrap], hull: s.run.hull, points: s.run.points, ship: fitted(s.run.ship), real: r1((clock() - s.t0) / 1000) }); }
  const look = (run) => ({ scrap: run.scrap, hull: run.hull, ship: fitted(run.ship), n: run.shop?.n || 0 });
  let mapAt = 0;

  const api = {
    get pending() { return read().length; }, flush,
    start(run, more = {}) { push('start', run, { seed: run.seed, king: run.king, ...more }); flush(); },
    kit(run) { push('kit', run, { ship: fitted(run.ship) }); },
    map() { closeShop(); mapAt = clock(); flush(); },
    // a battle begins: its taps, cards and steps are listened to from here on; the rules know nothing of it
    battle(run, S) {
      if (fight) closeFight(fight.run, true); const same = JSON.stringify(run.stop), f = fight = { run, S, hop: run.hop, stop: run.stop, b: rid(), t0: clock(), paused: 0, since: 0, hull: run.hull, fork: run.stops.map(brief), took: run.stops.findIndex((s) => JSON.stringify(s) === same), thought: mapAt ? r1((clock() - mapAt) / 1000) : null,
        line: [], waves: [], pluses: [], blows: [], kegs: 0, early: 0, idle: 0, ready: 0, dead: {}, saw: {}, frames: [0, 0, 0], shown: clock(), wave: 0, next: 0, was: 0 };
      mapAt = 0; const { step, tap, close } = S;
      S.step = () => {
        const p = S.pause; step(); const dt = S.t - f.was; f.was = S.t; if (!p && S.pause) f.shown = clock();
        if (S.charge >= 1) { f.idle += dt; f.ready += dt; } if (S.wave !== f.wave) { f.wave = S.wave; f.waves.push([r1(S.t), Math.ceil(S.wall)]); }
        if (S.t >= f.next && f.line.length < 200) { f.next = S.t + 5; f.line.push([Math.round(S.t), Math.ceil(S.wall), S.e.filter((e) => !e.dead).length]); }
        for (const e of S.ev) if (e.type === 'dead') f.dead[e.k] = (f.dead[e.k] || 0) + 1; else if (COUNT.has(e.type)) f.saw[e.type] = (f.saw[e.type] || 0) + 1;
      };
      S.tap = (x, y) => {
        const n = S.stat.blows, near = S.e.filter((e) => !e.dead && !(e.come > 0) && Math.hypot(e.x - x, e.y - y) < 90).length, got = tap(x, y);
        if (S.stat.blows > n) { if (f.blows.length < 200) f.blows.push([r1(S.t), Math.round(x), Math.round(y), near, r1(f.ready)]); f.ready = 0; } else if (got) f.kegs++; else if (!S.over && !S.pause) f.early++; return got;
      };
      // the ship is closed: the second, where the pluses went and to what level, how long it was thought over
      S.close = () => { const was = [...S.added], up = S.pause === 'ship', ok = close(); if (ok || up) f.pluses.push([r1(S.t), was.map((n) => `${n}=${short(S.ship[n])}`), up ? r1((clock() - f.shown) / 1000) : null]); f.shown = clock(); return ok; };
    },
    // the time between two frames of the battle: all, slower than 30 a second, slower than 20
    frame(ms) { if (!fight || !(ms > 0) || ms > 1000) return; const n = fight.frames; n[0]++; if (ms > 34) n[1]++; if (ms > 50) n[2]++; },
    pause(yes) { const f = fight; if (!f) return; if (yes) f.since ||= clock(); else if (f.since) { f.paused += clock() - f.since; f.since = 0; } },
    // the battle is over; call it before the flight takes the result in (finish changes the hull and the scrap)
    over() { closeFight(fight?.run); flush(); },
    end(run) { push('end', run, { over: run.at, hull: run.hull, kills: run.kills, ship: fitted(run.ship), king: run.king }); flush(); },
    far(run) { push('far', run, { king: run.king }); }, quit(run) { push('quit', run, { was: run.at, hull: run.hull }); flush(); },
    dock(run) { shop = { run, hop: run.hop, b: rid(), t0: clock(), scrap0: run.scrap, shelf: run.shop.goods.map(short), did: [], was: look(run) }; },
    deal(run) {
      if (!shop) return; const a = shop.was, b = shop.was = look(run), add = (what) => shop.did.push([what, b.scrap]);
      for (const m of b.ship) if (!a.ship.includes(m)) add(`+${m}`); for (const m of a.ship) if (!b.ship.includes(m)) add(`-${m}`); if (b.hull > a.hull) add('fix'); if (b.n > a.n) { add('reroll'); shop.shelf.push('|', ...run.shop.goods.map(short)); }
    },
    // the page is hidden, or the player goes home in the middle: what is so far is sent; leave — it will not go on in this page
    cut(leave = false) { if (fight) { closeFight(fight.run, true); if (leave) fight = null; } if (shop) { closeShop(true); if (leave) shop = null; } if (leave) flush(); else away(); },
  };
  // the record must never spoil the game: a mistake in it is swallowed; switched off, it does nothing
  for (const k of Object.keys(api)) if (typeof api[k] === 'function' && k !== 'flush') { const f = api[k]; api[k] = (...a) => { if (!on) return; try { f(...a); } catch (e) { console.warn('telemetry', e); } }; }
  return api;
}
