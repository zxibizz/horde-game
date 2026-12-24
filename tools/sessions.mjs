// What was really played (the records of public/telemetry.js, kept by the server):
//   node tools/sessions.mjs [--file F | --url U] [--from YYYY-MM-DD] [--to YYYY-MM-DD] [--grade 1] [--ver 0.21] [--dev ID] [--flight ID]
// Fetches the records (--url, default https://horde.games.bubas.cc/api/telemetry, with the token of $HORDE_TELEMETRY_TOKEN or
// ~/.config/homelab/horde-game/telemetry-token), keeps a copy in ~/tmp/horde-sessions/<time>.jsonl, or reads a file of them.
// Prints the flights, then how much hull a battle costs (by stop and by kind), where the pluses went and what was bought (before 0.25: the cards taken and passed over), the blow
// left standing ready, the frames. With --flight, one flight battle by battle. Devices named agent-… (the checks) are left out
// unless asked for with --dev.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const sum = (a) => a.reduce((t, v) => t + v, 0), avg = (a) => (a.length ? sum(a) / a.length : 0), pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '-');
const by = (l, f) => { const m = new Map(); for (const v of l) { const k = f(v); if (!m.has(k)) m.set(k, []); m.get(k).push(v); } return m; };

// records → flights: { id, dev, vers, grade, start, battles, docks, end, far, quit }; of the records under one b the full one counts, else the last draft
export function flights(records) {
  const out = new Map(), sorted = [...records].sort((a, b) => a.at - b.at), seen = new Set();
  for (const r of sorted) {
    if (r.type === 'battle' && (!['hull', 'line', 'blows', 'frames', 'fork'].every((k) => Array.isArray(r[k])) || !(Array.isArray(r.offers) && Array.isArray(r.cards) || Array.isArray(r.pluses) && Array.isArray(r.ship))) || r.type === 'battle' && !r.stop || r.type === 'dock' && !(Array.isArray(r.did) && Array.isArray(r.shelf) && Array.isArray(r.scrap))) continue;   // the address is open to anyone
    const k = `${r.dev} ${r.k}`; if (seen.has(k)) continue; seen.add(k);   // sent twice
    if (!out.has(r.id)) out.set(r.id, { id: r.id, dev: r.dev, vers: new Set(), grade: r.grade, at: r.at, start: null, battles: new Map(), docks: new Map(), end: null, far: null, quit: null });
    const f = out.get(r.id); f.vers.add(r.ver);
    if (r.type === 'battle' || r.type === 'dock') { const m = r.type === 'battle' ? f.battles : f.docks, was = m.get(r.b); if (!was || was.cut) m.set(r.b, r); } else f[r.type] = r;
  }
  for (const f of out.values()) for (const k of ['battles', 'docks']) f[k] = [...f[k].values()].sort((a, b) => a.hop - b.hop || a.at - b.at);
  return [...out.values()];
}
// how a flight stands: a battle left and begun anew leaves its draft behind, so only those played out are counted
export const played = (f) => f.battles.filter((b) => !b.cut && b.over);
export const fate = (f) => (f.end ? f.end.over : f.quit ? 'quit' : 'open');

async function load(opt) {
  if (opt('--file')) return readFileSync(opt('--file'), 'utf8');
  const tokenFile = join(homedir(), '.config', 'homelab', 'horde-game', 'telemetry-token'), token = process.env.HORDE_TELEMETRY_TOKEN || (existsSync(tokenFile) ? readFileSync(tokenFile, 'utf8').trim() : '');
  if (!token) throw new Error(`no token: set HORDE_TELEMETRY_TOKEN or put it in ${tokenFile}`);
  const q = new URLSearchParams(); for (const k of ['from', 'to']) if (opt(`--${k}`)) q.set(k, opt(`--${k}`));
  const r = await fetch(`${opt('--url', 'https://horde.games.bubas.cc/api/telemetry')}?${q}`, { headers: { authorization: `Bearer ${token}` } }); if (!r.ok) throw new Error(`the server said ${r.status}`);
  const text = await r.text(), dir = join(homedir(), 'tmp', 'horde-sessions'); mkdirSync(dir, { recursive: true });
  const file = join(dir, `${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.jsonl`); writeFileSync(file, text); console.error(`kept in ${file}`); return text;
}

function one(f) {
  console.log(`flight ${f.id}, device ${f.dev.slice(0, 8)}, version ${[...f.vers].join(', ')}, stage ${f.grade}, king ${f.start?.king ?? '?'}: ${fate(f)}`);
  for (const b of f.battles) {
    const s = b.stop; console.log(`\n${b.hop + 1}. ${s.kind} ${s.arena} ${s.threat} danger ${s.danger} (of ${b.fork.map((v) => `${v.kind}/${v.danger}`).join(', ')}): ${b.cut ? 'cut off' : b.over}, ${b.t}s of battle in ${b.real}s, paused ${b.paused}s; hull ${b.hull.join(' → ')}`);
    console.log(`   hull:foes ${b.line.map((v) => `${v[1]}:${v[2]}`).join(' ')}`);
    if (b.ship) console.log(`   ship ${b.ship.join(' ')}`); for (const [t, l, sec] of b.pluses || []) console.log(`   ${t}s pluses: ${l.join(' ') || 'none'}${sec === null ? '' : ` ${sec}s`}`); if (b.left) console.log(`   pluses not spent: ${b.left}`);
    for (const [t, ids, got, sec] of b.offers || []) console.log(`   ${t}s ${ids.map((c) => (c.split(':')[0] === got ? `[${c}]` : c)).join(' ')}${got === 'skip' ? ' (passed over)' : got ? '' : ' (others)'} ${sec}s`);
    console.log(`   blows ${b.blows.length}, foes under one ${avg(b.blows.map((v) => v[3])).toFixed(1)}, stood ready ${b.idle}s, taps too early ${b.early}, barrels ${b.kegs}`);
    console.log(`   damage ${JSON.stringify(b.by)}\n   harm ${JSON.stringify(b.lost)}${b.loot === undefined ? '' : `, loot ${b.loot}, fled ${b.fled}`}; frames ${b.frames.join('/')}`);
    for (const d of f.docks.filter((v) => v.hop === b.hop)) console.log(`   dock: ${d.shelf.join(' ')} → ${d.did.map((v) => v[0]).join(' ') || 'nothing'}, scrap ${d.scrap.join(' → ')}, hull ${d.hull}`);
  }
}

function all(fs, count) {
  const bs = fs.flatMap(played), won = bs.filter((b) => b.over === 'won'), cost = (b) => b.hull[0] - b.hull[1];
  console.log(`${count} records, ${fs.length} flights, ${new Set(fs.map((f) => f.dev)).size} devices, versions ${[...new Set(fs.flatMap((f) => [...f.vers]))].join(', ')}\n`);
  for (const f of fs) { const p = played(f), last = p.at(-1), arms = last?.ship?.filter((m) => /^(arm|way|gun)/.test(m)) || (last?.cards || []).filter((c) => c.startsWith('arm.') || c.startsWith('mix.')); console.log(`${new Date(f.at).toISOString().slice(0, 16)} ${f.id.slice(0, 8)} dev ${f.dev.slice(0, 6)} stage ${f.grade} ${fate(f).padEnd(5)} hull ${p.map((b) => (b.over === 'won' ? b.hull[1] : '✗')).join(' ') || '-'} | ${Math.round(sum(p.map((b) => b.real)) / 60)} min | ${arms.join(' ')}`); }
  if (!bs.length) return;
  const row = (name, l) => { const w = l.filter((b) => b.over === 'won'), n = (a, b) => pct(w.filter((x) => cost(x) >= a && cost(x) <= b).length, w.length); console.log(`${name.padEnd(12)} ${String(l.length).padStart(4)} lost ${pct(l.length - w.length, l.length).padStart(4)} | hull lost in those won: none ${n(-99, 0)}, 1–10 ${n(1, 10)}, 11–25 ${n(11, 25)}, 26–50 ${n(26, 50)}, more ${n(51, 999)} | ${Math.round(avg(l.map((b) => b.t)))}s`); };
  console.log('\nBattles'); row('all', bs); for (const [k, l] of [...by(bs, (b) => `stage ${b.grade}`)].sort()) row(k, l); for (const [k, l] of [...by(bs, (b) => b.hop)].sort((a, b) => a[0] - b[0])) row(`stop ${k + 1}`, l); for (const [k, l] of by(bs, (b) => b.stop.kind)) row(k, l);
  const lost = bs.filter((b) => b.over !== 'won'); if (lost.length) { console.log('\nLost: hull every 5 s'); for (const b of lost.slice(-12)) console.log(`  stop ${b.hop + 1} ${b.stop.kind}: ${b.line.map((v) => v[1]).join(' ')}; harm ${JSON.stringify(b.lost)}`); }
  const seen = {}, took = {}; for (const b of bs) for (const [, ids, got] of b.offers || []) { for (const c of ids) { const id = c.split(':')[0]; seen[id] = (seen[id] || 0) + 1; } if (got && got !== 'skip') took[got] = (took[got] || 0) + 1; }
  const tally = (l) => { const n = {}; for (const v of l) n[v] = (n[v] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '); }, up = bs.filter((b) => b.ship), docks = fs.flatMap((f) => f.docks).filter((d) => d.ship && !d.cut);
  if (up.length) console.log(`\nShips: how often each arm stood first ${tally(up.flatMap((b) => b.ship.filter((m) => m.startsWith('arm=')).map((m) => m.slice(4).split(/[:+.!]/)[0])))}\nPluses in battle, by nest: ${tally(up.flatMap((b) => b.pluses.flatMap((p) => p[1].map((m) => m.split('=')[0]))))}; not spent ${sum(up.map((b) => b.left || 0))}`);
  if (docks.length) console.log(`Docks: ${tally(docks.flatMap((d) => d.did.map((v) => v[0]).filter((v) => v.startsWith('+')).map((v) => v.replace(/^\+(\w+=)?/, '').split(/[:+.!]/)[0])))}; on average ${avg(docks.map((d) => d.did.length)).toFixed(1)} deals, ${avg(docks.map((d) => d.scrap[1])).toFixed(0)} scrap left`);
  if (Object.keys(seen).length) console.log(`\nCards taken/offered: ${Object.keys(seen).sort((a, b) => (took[b] || 0) - (took[a] || 0)).map((c) => `${c} ${took[c] || 0}/${seen[c]}`).join(', ')}`);
  const t = sum(bs.map((b) => b.t)), fr = [0, 1, 2].map((i) => sum(bs.map((b) => b.frames[i])));
  console.log(`\nThe blow stood ready ${pct(sum(bs.map((b) => b.idle)), t)} of the time, foes under one ${avg(bs.flatMap((b) => b.blows.map((v) => v[3]))).toFixed(1)}; frames slower than 30 a second ${pct(fr[1], fr[0])}, than 20 ${pct(fr[2], fr[0])}; won battles without a scratch ${pct(won.filter((b) => cost(b) <= 0).length, won.length)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const records = (await load(opt)).split('\n').filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } })
    .filter((r) => (opt('--dev') ? r.dev.startsWith(opt('--dev')) : !r.dev.startsWith('agent-')) && (!opt('--grade') || r.grade === +opt('--grade')) && (!opt('--ver') || String(r.ver).startsWith(opt('--ver'))));
  const fs = flights(records);
  if (opt('--flight')) { const f = fs.find((v) => v.id.startsWith(opt('--flight'))); if (!f) throw new Error('no such flight'); one(f); } else all(fs, records.length);
}
