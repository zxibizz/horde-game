// The game's web server: static files and /healthz (server/kit-server.js, from game-kit), and the record of flights (telemetry.js). The addresses of the old
// prototype lead to the game itself.
import { createServer, main } from './kit-server.js';
import { telemetry } from './telemetry.js';

const away = (req, res) => { res.writeHead(302, { location: '/', 'cache-control': 'no-cache' }); res.end(); };
export const routes = { '/proto/': away, '/proto/ws': away, '/api/telemetry': telemetry() };

export { createServer };
main(import.meta.url, 'horde-game', { routes });
