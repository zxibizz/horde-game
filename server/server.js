// The game's web server: static files and /healthz (server/kit-server.js, from game-kit). The addresses of the old
// prototype lead to the game itself.
import { createServer, main } from './kit-server.js';

const away = (req, res) => { res.writeHead(302, { location: '/', 'cache-control': 'no-cache' }); res.end(); };
export const routes = { '/proto/': away, '/proto/ws': away };

export { createServer };
main(import.meta.url, 'horde-game', { routes });
