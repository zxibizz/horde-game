// The record of flights the game sends (public/telemetry.js); the same way as in fruit-game:
//   POST /api/telemetry — a JSON list of records, appended one per line to $TELEMETRY_DIR/<day>.jsonl. The page is open to
//                         anyone, so a record must look like one, a request is at most 256 KB and 100 records, an address
//                         may send 600 records a minute, a day stops at 50 MB. No TELEMETRY_DIR: the address is off (404).
//   GET  /api/telemetry?from=YYYY-MM-DD&to=YYYY-MM-DD — the records of those days, only with Authorization: Bearer
//                         $TELEMETRY_TOKEN (no token set: no reading at all). For tools/sessions.mjs.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createHash, timingSafeEqual } from 'node:crypto';

const TYPES = new Set(['start', 'kit', 'battle', 'dock', 'end', 'far', 'quit']), BODY = 256 * 1024, BATCH = 100, PER_MIN = 600, DAY_CAP = 50 * 1024 * 1024;
const day = () => new Date().toISOString().slice(0, 10), str = (v) => typeof v === 'string' && v.length > 0 && v.length <= 64;
const good = (r) => r && typeof r === 'object' && !Array.isArray(r) && r.v === 1 && TYPES.has(r.type) && str(r.id) && str(r.dev) && str(r.k) && Number.isInteger(r.grade) && r.grade > 0 && r.grade < 100 && Number.isInteger(r.hop) && r.hop >= 0 && r.hop < 100;
const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
// past max the rest is read and dropped, so that the answer reaches the sender; past ten times max it is cut off
const body = (req) => new Promise((ok, fail) => {
  let n = 0; const parts = [], big = () => fail(Object.assign(new Error('too big'), { code: 413 }));
  req.on('data', (c) => { n += c.length; if (n <= BODY) parts.push(c); else if (n > BODY * 10) { req.destroy(); big(); } }); req.on('end', () => (n > BODY ? big() : ok(Buffer.concat(parts).toString('utf8')))); req.on('error', fail);
});

export function telemetry({ dir = process.env.TELEMETRY_DIR, token = process.env.TELEMETRY_TOKEN?.trim(), cap = DAY_CAP } = {}) {
  const seen = new Map(), sizes = new Map(), reply = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(o ? JSON.stringify(o) : ''); };
  async function handle(req, res, url) {
    if (!dir) return reply(res, 404);
    if (req.method === 'POST') {
      let list; try { list = JSON.parse(await body(req)); } catch (e) { return reply(res, e.code === 413 ? 413 : 400); }
      if (!Array.isArray(list) || list.length > BATCH || !list.every(good)) return reply(res, 400);
      // the address the proxy in front saw: the last one it added
      const ip = String(req.headers['x-forwarded-for'] || '').split(',').map((v) => v.trim()).filter(Boolean).at(-1) || req.socket.remoteAddress || '', now = Math.floor(Date.now() / 60000), s = seen.get(ip), n = (s?.[0] === now ? s[1] : 0) + list.length;
      if (n > PER_MIN) return reply(res, 429); seen.set(ip, [now, n]); if (seen.size > 5000) for (const [k, v] of seen) if (v[0] !== now) seen.delete(k);
      if (!list.length) return reply(res, 200, { ok: true, n: 0 });
      const d = day(), file = path.join(dir, `${d}.jsonl`), got = Date.now(), text = `${list.map((r) => JSON.stringify({ ...r, got })).join('\n')}\n`, bytes = Buffer.byteLength(text);
      if (!sizes.has(d)) { let was = 0; try { was = (await fs.stat(file)).size; } catch { /* a new day */ } if (!sizes.has(d)) { sizes.clear(); sizes.set(d, was); } }
      if (sizes.get(d) + bytes > cap) return reply(res, 507); sizes.set(d, sizes.get(d) + bytes);   // counted before the write
      await fs.mkdir(dir, { recursive: true }); await fs.appendFile(file, text); return reply(res, 200, { ok: true, n: list.length });
    }
    if (req.method !== 'GET') return reply(res, 405);
    if (!token || !same(req.headers.authorization || '', `Bearer ${token}`)) return reply(res, 401);
    const from = url.searchParams.get('from') || '0000-00-00', to = url.searchParams.get('to') || '9999-99-99';
    let days = []; try { days = (await fs.readdir(dir)).filter((f) => /^\d{4}-\d\d-\d\d\.jsonl$/.test(f) && f.slice(0, 10) >= from && f.slice(0, 10) <= to).sort(); } catch { /* nothing yet */ }
    res.writeHead(200, { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' }); for (const f of days) await pipeline(createReadStream(path.join(dir, f)), res, { end: false }); res.end();
  }
  return (req, res, url) => { handle(req, res, url).catch((e) => { console.error('telemetry', e.message); if (!res.headersSent) reply(res, 500); else res.destroy(); }); };
}
