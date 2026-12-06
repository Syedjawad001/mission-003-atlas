import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const root = path.resolve(here, '..');

// Minimal .env loader (KEY=VALUE lines); real environment variables win.
const envFile = path.join(root, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

const env = process.env;
// Vercel runs ATLAS as a serverless function: the file system is read-only except /tmp (used only as a disposable
// thumbnail cache), the database is Turso and uploaded images live in a private Vercel Blob store.
const vercel = env.VERCEL === '1';
const dataDir = vercel ? path.join('/tmp', 'atlas') : path.resolve(root, env.ATLAS_DATA_DIR || 'data');
export const config = {
  port: Number(env.PORT || 3000),
  production: env.NODE_ENV === 'production' || vercel,
  vercel,
  dataDir,
  // Database: Turso (libSQL) when TURSO_DATABASE_URL is set, otherwise the local SQLite file in dataDir.
  // ATLAS_DB_DRIVER=libsql runs the libSQL driver against a local file (used to test that path without the cloud).
  dbUrl: env.TURSO_DATABASE_URL || (env.ATLAS_DB_DRIVER === 'libsql' ? 'file:' + path.join(dataDir, 'atlas-libsql.db') : ''),
  dbToken: env.TURSO_AUTH_TOKEN || '',
  // Uploaded images: private Vercel Blob store when BLOB_READ_WRITE_TOKEN is set, otherwise dataDir/uploads and dataDir/thumbs.
  storage: env.ATLAS_STORAGE || (env.BLOB_READ_WRITE_TOKEN ? 'blob' : 'local'),
  // Background AI jobs. On Vercel a function may run for at most 300 s (Hobby), so a job gets 270 s and the AI
  // request budget fits inside it. Locally the limits are as before (10 minutes; 180 s per attempt, 2 retries).
  jobDeadlineMs: Number(env.ATLAS_JOB_DEADLINE_MS || (vercel ? 270e3 : 10 * 60e3)),
  aiTimeoutMs: Number(env.ATLAS_AI_TIMEOUT_MS || (vercel ? 120e3 : 180e3)),
  aiRetries: Number(env.ATLAS_AI_RETRIES ?? (vercel ? 1 : 2)),
  // AI: Claude via the Anthropic API. Without a key ATLAS uses its built-in offline analysis.
  anthropicKey: env.ANTHROPIC_API_KEY || '',
  aiModel: env.ATLAS_AI_MODEL || 'claude-opus-5-5',
  aiEffort: env.ATLAS_AI_EFFORT || 'medium',
  // Image discovery: Openverse (free, CC-licensed, anonymous access allowed).
  openverseBase: env.OPENVERSE_API || 'https://api.openverse.org/v1',
  openverseToken: env.OPENVERSE_TOKEN || '',
  openverseClientId: env.OPENVERSE_CLIENT_ID || '',
  openverseClientSecret: env.OPENVERSE_CLIENT_SECRET || '',
  // 'openverse' in production; 'fixture' serves bundled sample images (development and automated tests, no network).
  provider: env.ATLAS_IMAGE_PROVIDER || 'openverse',
  uploadLimitMb: Number(env.ATLAS_UPLOAD_LIMIT_MB || 20),
  threshold: Number(env.ATLAS_REFERENCE_THRESHOLD || 6),
  sessionDays: 30,
  allowSignup: env.ATLAS_ALLOW_SIGNUP !== 'false',
};
for (const d of ['uploads', 'thumbs', 'cache']) fs.mkdirSync(path.join(config.dataDir, d), { recursive: true });

// On Vercel, refuse to run without the cloud database and file store: falling back to /tmp would silently lose data.
export function configProblems() {
  const p = [];
  if (vercel && !env.TURSO_DATABASE_URL) p.push('TURSO_DATABASE_URL is not set');
  if (vercel && env.TURSO_DATABASE_URL && !env.TURSO_DATABASE_URL.startsWith('file:') && !env.TURSO_AUTH_TOKEN) p.push('TURSO_AUTH_TOKEN is not set');
  if (vercel && config.storage !== 'blob') p.push('BLOB_READ_WRITE_TOKEN is not set');
  return p;
}
