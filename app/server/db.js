// SQLite persistence using Node's built-in driver (no native dependencies).
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { config } from './config.js';

fs.mkdirSync(config.dataDir, { recursive: true });
export const db = new DatabaseSync(path.join(config.dataDir, 'atlas.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');

db.exec(`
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
`);

export const id = (p = '') => p + crypto.randomBytes(9).toString('base64url');
export const now = () => Date.now();
export const one = (sql, ...a) => db.prepare(sql).get(...a);
export const all = (sql, ...a) => db.prepare(sql).all(...a);
export const run = (sql, ...a) => db.prepare(sql).run(...a);
export function tx(fn) {
  db.exec('BEGIN');
  try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
}
export const json = (s, d) => { try { return s == null ? d : JSON.parse(s); } catch { return d; } };
