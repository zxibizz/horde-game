// The game's web server: static files and /healthz (server/kit-server.js, from game-kit), and the prototype of the next
// version (server/proto/) beside them. The prototype is not in the game's offline cache, so it is always the newest; its page
// answers at /proto/ws too: that is the address a phone with the game's old worker lets through to the server.
import fs from 'node:fs';
import { createServer, main } from './kit-server.js';

const DIR = new URL('./proto/', import.meta.url);
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', webp: 'image/webp' };
export const routes = {};
for (const f of fs.existsSync(DIR) ? fs.readdirSync(DIR) : []) {
  const type = TYPE[f.split('.').pop()];
  if (!type) continue;
  const body = fs.readFileSync(new URL(f, DIR));
  const send = (req, res) => { res.writeHead(200, { 'content-type': type, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' }); res.end(req.method === 'HEAD' ? undefined : body); };
  routes[`/proto/${f}`] = send;
  if (f === 'index.html') routes['/proto/'] = routes['/proto/ws'] = send;
}

export { createServer };
main(import.meta.url, 'horde-game', { routes });
