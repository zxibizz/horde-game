// The record of flights: what the game writes down and what the server takes. node --test test/telemetry.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createTelemetry } from '../public/telemetry.js';
import { telemetry } from '../server/telemetry.js';
import { createServer } from '../server/server.js';
import { newRun, choose, depart, battleOf, finish, buy, places, plusAt, leave, whole } from '../public/run.js';
import { makeBattle, PLAYERS } from '../public/battle.js';
import { flights, played, fate } from '../tools/sessions.mjs';

const box = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const fight = (S, till = 30 * 400) => { for (let i = 0; i < till && !S.over; i++) { if (S.pause || i % 8 === 0) PLAYERS.good(S); S.step(); S.ev.length = 0; } };
// a flight as the page flies it: two battles and a dock between them
function flown(tele, run = newRun(5)) {
  tele.start(run, { open: 1 }); choose(run, 0); tele.kit(run); tele.map(); depart(run, 0); const S = makeBattle(battleOf(run)); tele.battle(run, S); fight(S); S.over = 'won'; tele.over(); finish(run, S);
  run.scrap = 60; run.points = 0; tele.dock(run); const id = run.shop.goods[0].k; assert.ok(buy(run, 0, places(run, run.shop.goods[0])[0].nest)); tele.deal(run); assert.ok(plusAt(run, 'gun')); tele.deal(run); leave(run); tele.map(); return { run, S, id };
}

test('a flight is written down: the start, what was taken, the battle with its pluses and blows, the dock', async () => {
  const sent = [], tele = createTelemetry({ storage: box(), post: async (b) => { sent.push(...JSON.parse(b)); return 200; } }), { run, S, id } = flown(tele); await tele.flush();
  assert.deepEqual(sent.map((r) => r.type), ['start', 'kit', 'battle', 'dock']); assert.equal(new Set(sent.map((r) => r.id)).size, 1); assert.equal(sent[0].id, run.tid); assert.equal(tele.pending, 0);
  assert.equal(sent[1].ship.length, 3); const b = sent[2]; assert.equal(b.hop, 0); assert.equal(b.took, 0); assert.equal(b.fork.length, 2); assert.equal(b.over, 'won'); assert.ok(b.blows.length > 3 && b.blows.length === S.stat.blows); assert.equal(b.pluses.flatMap((o) => o[1]).length, S.taken.length); assert.ok(b.pluses.length && b.pluses.every((o) => o[1].length && o[2] >= 0)); assert.ok(b.ship.length >= 3);
  assert.ok(b.line.length > 5 && b.waves.length === S.wave && Object.keys(b.dead).length && Object.keys(b.by).length); assert.ok(JSON.stringify(b).length < 20000, `${JSON.stringify(b).length} bytes`);
  const d = sent[3]; assert.equal(d.hop, 0); assert.ok(d.did.some((v) => v[0].includes(id)), JSON.stringify(d.did)); assert.equal(d.scrap[0], 60); assert.ok(d.shelf.length === 5); assert.ok(whole(JSON.parse(JSON.stringify(run))).tid);
});

test('listening changes nothing in the battle', () => {
  const play = (listen) => { const run = newRun(8); choose(run, 0); depart(run, 0); const S = makeBattle(battleOf(run)); if (listen) createTelemetry({ storage: box(), post: async () => 200 }).battle(run, S); fight(S, 3000); return [S.t, S.wall, S.kills, S.taken, S.stat]; };
  assert.deepEqual(play(true), play(false));
});

test('offline the records wait; junk is not sent for ever; a checked browser sends nothing; a broken storage does not stop the game', async () => {
  const storage = box(); let answer = 0; const post = async () => { if (!answer) throw new Error('offline'); return answer; }, a = createTelemetry({ storage, post }); flown(a); await a.flush(); assert.equal(a.pending, 4);
  answer = 503; await a.flush(); assert.equal(a.pending, 4); answer = 400; const b = createTelemetry({ storage, post }); await b.flush(); assert.equal(b.pending, 0);
  const c = createTelemetry({ storage: box(), post, driven: true }); flown(c); assert.equal(c.pending, 0); const agent = box(); agent.setItem('horde.dev', 'agent-check'); answer = 0; const d = createTelemetry({ storage: agent, post, driven: true }); flown(d); assert.equal(d.pending, 4);
  const bad = () => { throw new Error('no'); }; flown(createTelemetry({ storage: { getItem: bad, setItem: bad }, post }));
});

test('a battle left in the middle is sent as cut, and in full under the same key when it goes on', async () => {
  const sent = [], tele = createTelemetry({ storage: box(), post: async (b) => { sent.push(...JSON.parse(b)); return 200; } }), run = newRun(5); choose(run, 0); depart(run, 0); const S = makeBattle(battleOf(run)); tele.battle(run, S); fight(S, 600); tele.cut(); fight(S); tele.over(); await tele.flush();
  assert.equal(sent.length, 2); assert.equal(sent[0].cut, true); assert.equal(sent[1].cut, undefined); assert.equal(sent[0].b, sent[1].b);
});

test('the server keeps what looks like a record and shows it only to the one with the token', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'horde-')), up = async (o) => { const s = createServer({ routes: { '/api/telemetry': telemetry(o) } }); await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); return [s, `http://127.0.0.1:${s.address().port}/api/telemetry`]; };
  const [s, url] = await up({ dir, token: 'secret', cap: 3000 }), [off, none] = await up({ dir: '' }), [wide, roomy] = await up({ dir: path.join(dir, 'all'), token: 'secret' }), post = (b, u = url) => fetch(u, { method: 'POST', body: typeof b === 'string' ? b : JSON.stringify(b) }).then((r) => r.status), rec = { v: 1, type: 'end', id: 'a', dev: 'b', k: 'c', grade: 1, hop: 3 };
  try {
    assert.equal(await post([rec]), 200); const said = []; flown(createTelemetry({ storage: box(), post: async (b) => { said.push(...JSON.parse(b)); return 200; } })); await new Promise((ok) => setTimeout(ok, 50)); assert.equal(said.length, 4); for (const r of said) assert.equal(await post([r], roomy), 200, `the server knows ${r.type}`); for (const b of ['{', {}, [null], [{ ...rec, type: 'x' }], [{ ...rec, grade: 'x' }], Array(101).fill(rec)]) assert.equal(await post(b), 400); assert.equal(await post(`["${'x'.repeat(300 * 1024)}"]`), 413); assert.equal(await post([rec], none), 404);
    assert.equal((await fetch(url)).status, 401); assert.equal((await fetch(url, { headers: { authorization: 'Bearer wrong' } })).status, 401); const r = await fetch(url, { headers: { authorization: 'Bearer secret' } }); assert.equal(r.status, 200); const l = (await r.text()).trim().split('\n').map((v) => JSON.parse(v)); assert.equal(l.length, 1); assert.equal(l[0].id, 'a'); assert.ok(l[0].got);
    assert.equal(await post([{ ...rec, x: 'y'.repeat(4000) }]), 507);
  } finally { s.close(); off.close(); wide.close(); await fs.rm(dir, { recursive: true }); }
});

test('the records are read back as flights: a draft gives way to the full record, one sent twice counts once', async () => {
  const sent = [], tele = createTelemetry({ storage: box(), post: async (b) => { sent.push(...JSON.parse(b)); return 200; } }), { run } = flown(tele); depart(run, 0); const S = makeBattle(battleOf(run)); tele.battle(run, S); fight(S, 600); tele.cut(); await tele.flush();
  let [f, ...rest] = flights([...sent, ...sent]); assert.equal(rest.length, 0); assert.equal(f.battles.length, 2); assert.equal(played(f).length, 1); assert.equal(f.docks.length, 1); assert.equal(fate(f), 'open');
  fight(S); S.over = 'lost'; tele.over(); finish(run, S); tele.end(run); await tele.flush(); [f] = flights([...sent].reverse()); assert.equal(f.battles.length, 2); assert.equal(played(f).length, 2); assert.equal(fate(f), 'lost');
});
