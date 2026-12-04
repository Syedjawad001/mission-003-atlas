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
export const config = {
  port: Number(env.PORT || 3000),
  production: env.NODE_ENV === 'production',
  dataDir: path.resolve(root, env.ATLAS_DATA_DIR || 'data'),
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
