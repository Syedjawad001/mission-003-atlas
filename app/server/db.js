// Database access behind one small async interface (one / all / run / tx).
// - Locally (npm start): Node's built-in SQLite driver on data/atlas.db, exactly as before.
// - On Vercel: Turso (libSQL) when TURSO_DATABASE_URL is set.
// Transactions: tx(fn) runs fn with every query routed to the transaction (AsyncLocalStorage). Queries outside a
// transaction wait while one is open in this process, so they never land inside someone else's transaction.
// Deletes remove dependent rows explicitly (see the delete* helpers) instead of relying on ON DELETE CASCADE,
// so behaviour is identical whether or not the database enforces foreign keys.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import { config } from './config.js';

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, name TEXT NOT NULL,
  password_hash TEXT NOT NULL, ai_consent_at INTEGER, prefs TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL, brief TEXT NOT NULL DEFAULT '{}', brief_rev INTEGER NOT NULL DEFAULT 1,
  suggestions TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS refs (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('upload','provider')), provider TEXT, provider_id TEXT,
  title TEXT, creator TEXT, creator_url TEXT, license TEXT, license_version TEXT, license_url TEXT,
  landing_url TEXT, image_url TEXT, width INTEGER, height INTEGER,
  file_name TEXT, thumb_name TEXT, mime TEXT, original_name TEXT, content_hash TEXT,
  colors TEXT, tags TEXT, credit_note TEXT, available INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS refs_provider ON refs(user_id, provider, provider_id) WHERE provider_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS refs_hash ON refs(user_id, content_hash) WHERE content_hash IS NOT NULL;
CREATE TABLE IF NOT EXISTS project_refs (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  ref_id TEXT NOT NULL REFERENCES refs(id) ON DELETE CASCADE, note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL, UNIQUE(project_id, ref_id));
CREATE TABLE IF NOT EXISTS sections (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', position INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS board_items (
  project_ref_id TEXT PRIMARY KEY REFERENCES project_refs(id) ON DELETE CASCADE,
  section_id TEXT NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  position INTEGER NOT NULL, caption TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS collections (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS collection_refs (
  collection_id TEXT NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  ref_id TEXT NOT NULL REFERENCES refs(id) ON DELETE CASCADE, created_at INTEGER NOT NULL,
  PRIMARY KEY (collection_id, ref_id));
CREATE TABLE IF NOT EXISTS ai_outputs (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('insights','direction')),
  status TEXT NOT NULL CHECK (status IN ('current','draft','previous')),
  snapshot TEXT NOT NULL, body TEXT NOT NULL, engine TEXT NOT NULL,
  source_id TEXT, created_at INTEGER NOT NULL, accepted_at INTEGER);
CREATE INDEX IF NOT EXISTS ai_outputs_project ON ai_outputs(project_id, kind, status);
CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  kind TEXT NOT NULL, status TEXT NOT NULL, error TEXT, result TEXT, created_at INTEGER NOT NULL, finished_at INTEGER);
`;
const statements = () => SCHEMA.split(';').map(s => s.trim()).filter(Boolean);

// ---------- backends ----------
async function sqliteBackend() {
  const { DatabaseSync } = await import('node:sqlite');
  fs.mkdirSync(config.dataDir, { recursive: true });
  const db = new DatabaseSync(path.join(config.dataDir, 'atlas.db'));
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  db.exec(SCHEMA);
  const conn = {
    one: async (sql, a) => db.prepare(sql).get(...a),
    all: async (sql, a) => db.prepare(sql).all(...a),
    run: async (sql, a) => ({ changes: Number(db.prepare(sql).run(...a).changes) }),
  };
  return {
    name: 'sqlite', ...conn,
    async begin() { db.exec('BEGIN'); return { ...conn, commit: async () => db.exec('COMMIT'), rollback: async () => db.exec('ROLLBACK') }; },
    close: () => db.close(),
  };
}

async function libsqlBackend() {
  const url = config.dbUrl;
  // Remote Turso uses the pure-HTTP client (no native module); file: URLs (tests) need the Node client.
  const { createClient } = url.startsWith('file:') ? await import('@libsql/client') : await import('@libsql/client/web');
  const client = createClient({ url, authToken: config.dbToken || undefined });
  const rows = (rs) => rs.rows.map(r => Object.fromEntries(rs.columns.map((c, i) => [c, r[i]])));
  const wrapExec = (exec) => ({
    one: async (sql, a) => rows(await exec({ sql, args: a }))[0],
    all: async (sql, a) => rows(await exec({ sql, args: a })),
    run: async (sql, a) => ({ changes: (await exec({ sql, args: a })).rowsAffected }),
  });
  await client.batch(statements(), 'write');
  return {
    name: 'libsql', ...wrapExec((s) => client.execute(s)),
    async begin() {
      const t = await client.transaction('write');
      return { ...wrapExec((s) => t.execute(s)), commit: async () => { try { await t.commit(); } finally { t.close(); } }, rollback: async () => { try { await t.rollback(); } finally { t.close(); } } };
    },
    close: () => client.close(),
  };
}

let backendP = null;
const backend = () => (backendP ||= (config.dbUrl ? libsqlBackend() : sqliteBackend()).catch(e => { backendP = null; throw e; }));
export const ready = () => backend();
export const driverName = async () => (await backend()).name;
export async function close() { if (backendP) { const b = await backendP; backendP = null; await b.close(); } }

// ---------- queries & transactions ----------
const als = new AsyncLocalStorage();
let open = null; // promise that settles when the transaction currently open in this process ends
async function target() {
  const t = als.getStore(); if (t) return t;
  const b = await backend();
  while (open) await open;
  return b;
}
export const one = async (sql, ...a) => (await target()).one(sql, a);
export const all = async (sql, ...a) => (await target()).all(sql, a);
export const run = async (sql, ...a) => (await target()).run(sql, a);
export async function tx(fn) {
  if (als.getStore()) return fn(); // already inside a transaction
  const b = await backend();
  while (open) await open;
  let release; open = new Promise(r => (release = r));
  try {
    const t = await b.begin();
    try { const r = await als.run(t, fn); await t.commit(); return r; }
    catch (e) { await t.rollback().catch(() => {}); throw e; }
  } finally { open = null; release(); }
}

// ---------- deletes (children first, so no foreign-key cascade is needed) ----------
export async function deleteProject(pid) {
  await tx(async () => {
    await run('DELETE FROM board_items WHERE section_id IN (SELECT id FROM sections WHERE project_id = ?)', pid);
    await run('DELETE FROM board_items WHERE project_ref_id IN (SELECT id FROM project_refs WHERE project_id = ?)', pid);
    for (const t of ['sections', 'project_refs', 'ai_outputs', 'jobs']) await run(`DELETE FROM ${t} WHERE project_id = ?`, pid);
    await run('DELETE FROM projects WHERE id = ?', pid);
  });
}
export async function deleteCollection(cid) {
  await tx(async () => { await run('DELETE FROM collection_refs WHERE collection_id = ?', cid); await run('DELETE FROM collections WHERE id = ?', cid); });
}
export async function deleteRef(rid) {
  await tx(async () => {
    await run('DELETE FROM board_items WHERE project_ref_id IN (SELECT id FROM project_refs WHERE ref_id = ?)', rid);
    await run('DELETE FROM project_refs WHERE ref_id = ?', rid);
    await run('DELETE FROM collection_refs WHERE ref_id = ?', rid);
    await run('DELETE FROM refs WHERE id = ?', rid);
  });
}
export async function deleteProjectRef(prid) {
  await tx(async () => { await run('DELETE FROM board_items WHERE project_ref_id = ?', prid); await run('DELETE FROM project_refs WHERE id = ?', prid); });
}
export async function deleteSection(sid) {
  await tx(async () => { await run('DELETE FROM board_items WHERE section_id = ?', sid); await run('DELETE FROM sections WHERE id = ?', sid); });
}
export async function deleteUser(uid) {
  await tx(async () => {
    for (const p of await all('SELECT id FROM projects WHERE user_id = ?', uid)) await deleteProject(p.id);
    for (const c of await all('SELECT id FROM collections WHERE user_id = ?', uid)) await deleteCollection(c.id);
    for (const r of await all('SELECT id FROM refs WHERE user_id = ?', uid)) await deleteRef(r.id);
    await run('DELETE FROM sessions WHERE user_id = ?', uid);
    await run('DELETE FROM users WHERE id = ?', uid);
  });
}

export const id = (p = '') => p + crypto.randomBytes(9).toString('base64url');
export const now = () => Date.now();
export const json = (s, d) => { try { return s == null ? d : JSON.parse(s); } catch { return d; } };
