// Copies your local ATLAS data (account, projects, references, collections, AI results, uploaded images) to the
// cloud: the database to Turso and uploaded images to the private Vercel Blob store.
//
//   npm run copy-to-cloud              → preview only: shows what would be copied, changes nothing anywhere
//   npm run copy-to-cloud -- --apply   → copies (only into an empty cloud database)
//
// Safety:
// - Your local data is never modified. The database is first copied to a temporary snapshot (with its -wal/-shm
//   files) and only the snapshot is read; uploaded images are only read. Stop `npm start` before running this.
// - The cloud database must be empty (no accounts); otherwise nothing is copied.
// - Sign-in sessions and job history are not copied: you sign in again on the live site.
// - Cloud credentials are read from the environment or from app/.env.cloud (git-ignored), never printed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TABLES = ['users', 'projects', 'refs', 'project_refs', 'sections', 'board_items', 'collections', 'collection_refs', 'ai_outputs'];
const SKIPPED = ['sessions', 'jobs'];

/** Reads a consistent snapshot of the local data without touching the original files. */
export async function readLocal(dataDir) {
  const src = path.join(dataDir, 'atlas.db');
  if (!fs.existsSync(src)) throw new Error(`No database found at ${src}`);
  const snapDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-snapshot-'));
  for (const ext of ['', '-wal', '-shm']) if (fs.existsSync(src + ext)) fs.copyFileSync(src + ext, path.join(snapDir, 'atlas.db' + ext));
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(path.join(snapDir, 'atlas.db'));
  try {
    const rows = {}; for (const t of [...TABLES, ...SKIPPED]) rows[t] = db.prepare(`SELECT * FROM ${t}`).all().map(r => ({ ...r }));
    const files = [];
    for (const r of rows.refs.filter(r => r.source === 'upload')) for (const [kind, name] of [['uploads', r.file_name], ['thumbs', r.thumb_name]]) {
      if (!name) continue;
      const f = path.join(dataDir, kind, name);
      files.push({ kind, name, file: f, exists: fs.existsSync(f), size: fs.existsSync(f) ? fs.statSync(f).size : 0, type: kind === 'thumbs' ? 'image/jpeg' : r.mime });
    }
    return { rows, files };
  } finally { db.close(); fs.rmSync(snapDir, { recursive: true, force: true }); }
}

/** Preview (apply = false) or copy (apply = true). `target` = { createClient, url, authToken, blob } */
export async function copyToCloud({ dataDir, target, apply = false, log = console.log }) {
  const { rows, files } = await readLocal(dataDir);
  log('Local data (read from a temporary snapshot; the original is not changed):');
  for (const t of TABLES) log(`  ${t.padEnd(16)} ${rows[t].length}`);
  log(`  not copied: ${SKIPPED.map(t => `${t} (${rows[t].length})`).join(', ')}`);
  const missing = files.filter(f => !f.exists);
  log(`Uploaded image files: ${files.length - missing.length} (${(files.reduce((n, f) => n + f.size, 0) / 1048576).toFixed(1)} MB)${missing.length ? `, ${missing.length} missing on disk: ${missing.map(f => f.name).join(', ')}` : ''}`);

  const client = target.createClient({ url: target.url, authToken: target.authToken });
  try {
    const { SCHEMA } = await import('../server/db.js');
    const schema = SCHEMA.split(';').map(s => s.trim()).filter(Boolean);
    const hasUsers = await client.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'users'");
    const existing = hasUsers.rows.length ? Number((await client.execute('SELECT COUNT(*) n FROM users')).rows[0][0]) : 0;
    log(`Cloud database: ${existing ? `NOT empty (${existing} account${existing === 1 ? '' : 's'})` : 'empty'}`);
    if (existing) throw new Error('The cloud database already has data, so nothing was copied. (This protects anything already there.)');
    if (!apply) { log('\nPreview only: nothing was copied. Run again with --apply to copy.'); return { applied: false, rows, files }; }

    // 1. Images first (private), so every copied reference has its file before the data appears.
    for (const f of files.filter(f => f.exists)) {
      await target.blob.put(`${f.kind}/${f.name}`, fs.readFileSync(f.file), { access: 'private', contentType: f.type, addRandomSuffix: false, allowOverwrite: true });
      log(`  copied ${f.kind}/${f.name}`);
    }
    // 2. Data, in one transaction: either everything is copied or nothing is.
    const stmts = [...schema];
    for (const t of TABLES) for (const r of rows[t]) {
      const cols = Object.keys(r);
      stmts.push({ sql: `INSERT INTO ${t} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`, args: cols.map(c => r[c]) });
    }
    await client.batch(stmts, 'write');
    // 3. Check.
    const counts = {};
    for (const t of TABLES) counts[t] = Number((await client.execute(`SELECT COUNT(*) n FROM ${t}`)).rows[0][0]);
    const mismatched = TABLES.filter(t => counts[t] !== rows[t].length);
    let filesOk = 0;
    for (const f of files.filter(f => f.exists)) { const g = await target.blob.get(`${f.kind}/${f.name}`, { access: 'private' }); if (g?.statusCode === 200) { filesOk++; await g.stream?.cancel?.().catch(() => {}); } }
    log(`\nCopied: ${TABLES.map(t => `${t} ${counts[t]}`).join(', ')}; images ${filesOk}/${files.filter(f => f.exists).length}.`);
    const imagesOk = filesOk === files.filter(f => f.exists).length;
    if (mismatched.length || !imagesOk) throw new Error(`Check failed for: ${[...mismatched, imagesOk ? '' : 'images'].filter(Boolean).join(', ')}`);
    log('Everything was copied and checked.');
    return { applied: true, counts, rows, files };
  } finally { client.close(); }
}

// ---------- command line ----------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const envFile = path.join(appDir, '.env.cloud');
  if (fs.existsSync(envFile)) for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  const need = ['TURSO_DATABASE_URL', 'TURSO_AUTH_TOKEN', 'BLOB_READ_WRITE_TOKEN'].filter(k => !process.env[k]);
  if (need.length) { console.error(`Missing ${need.join(', ')}. Put them in app/.env.cloud (see README → Copying your data to the cloud).`); process.exit(1); }
  const dataDir = path.resolve(appDir, process.env.ATLAS_DATA_DIR || 'data');
  const { createClient } = await import('@libsql/client/web');
  const blob = await import('@vercel/blob');
  try {
    await copyToCloud({ dataDir, apply: process.argv.includes('--apply'), target: { createClient, url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN, blob } });
  } catch (e) { console.error('\n' + e.message); process.exit(1); }
}
