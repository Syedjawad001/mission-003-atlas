// Runs ATLAS as a normal Node server: `npm start` (local, Docker). On Vercel, index.js at the project root is used instead.
import app from './app.js';
import { config } from './config.js';
import { ready, run, now, close } from './db.js';
import * as ai from './ai.js';
import * as ov from './provider.js';

await ready();
// A single local server: jobs still marked running were interrupted by a restart, so mark them failed now.
// (Not done on Vercel, where many instances share the database; there, stale jobs are expired when read.)
if (!config.vercel) await run("UPDATE jobs SET status = 'failed', error = 'Interrupted. Please try again.', finished_at = ? WHERE status = 'running'", now());
const server = app.listen(config.port, () => console.log(`ATLAS running on http://localhost:${config.port} (AI: ${ai.engineName()}, images: ${ov.PROVIDER.name})`));
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { server.close(() => { close().catch(() => {}).finally(() => process.exit(0)); }); setTimeout(() => process.exit(0), 5000).unref(); });
export { app };
