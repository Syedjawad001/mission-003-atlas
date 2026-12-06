// Deployment checks (no cloud account or network needed):
// - the Vercel entry point (index.js) starts in Vercel mode with Turso (libSQL) and Blob settings, serves the API and
//   the app page with security headers, secure cookies and the Vercel time budget
// - in Vercel mode without the cloud settings it refuses to run (rather than silently storing data in /tmp)
// - vercel.json headers match the app's; secrets, data and build output are git-ignored; the build produces public/vendor
// - the data copy script previews without changing anything, never modifies the local data, refuses a non-empty
//   cloud database, and copies everything exactly
// Run: node tests/deploy.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];
const ok = (name, cond, extra = '') => { results.push(!!cond); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  · ' + extra : ''}`); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-deploy-'));

// Starts index.js (the Vercel entry) in a child process with the given environment and runs `probe` against it.
function vercelChild(env) {
  const code = `
    const { default: app } = await import(${JSON.stringify(path.join(appDir, 'index.js'))});
    const { config } = await import(${JSON.stringify(path.join(appDir, 'server', 'config.js'))});
    const s = app.listen(0, () => process.stdout.write(JSON.stringify({ port: s.address().port, config: { dataDir: config.dataDir, production: config.production, storage: config.storage, jobDeadlineMs: config.jobDeadlineMs, aiTimeoutMs: config.aiTimeoutMs, aiRetries: config.aiRetries } }) + '\\n'));`;
  const base = { PATH: process.env.PATH, HOME: process.env.HOME, ATLAS_IMAGE_PROVIDER: 'fixture' };
  const child = spawn(process.execPath, ['--no-warnings', '--input-type=module', '-e', code], { env: { ...base, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  let err = ''; child.stderr.on('data', d => (err += d));
  const started = new Promise((resolve, reject) => {
    let out = ''; child.stdout.on('data', d => { out += d; if (out.includes('\n')) resolve(JSON.parse(out.split('\n')[0])); });
    child.on('exit', c => reject(new Error('exited ' + c + ': ' + err)));
  });
  return { started, child, stderr: () => err };
}

try {
  // ---------- Vercel mode, configured ----------
  const env = { VERCEL: '1', TURSO_DATABASE_URL: 'file:' + path.join(tmp, 'cloud.db'), BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_test_secret', ANTHROPIC_API_KEY: '' };
  const v = vercelChild(env); const info = await v.started; const B = `http://127.0.0.1:${info.port}`;
  try {
    const health = await fetch(B + '/api/health');
    ok('Vercel entry serves the API (Turso driver)', health.status === 200 && (await health.json()).ok === true);
    ok('Vercel mode: data only in /tmp, production settings, Blob storage', info.config.dataDir.startsWith('/tmp') && info.config.production === true && info.config.storage === 'blob');
    const c = info.config;
    ok('AI requests (with retry) and image preparation fit inside the job deadline, which fits Vercel\'s 300 s limit',
      c.jobDeadlineMs === 270e3 && c.aiTimeoutMs * (c.aiRetries + 1) + 20e3 < c.jobDeadlineMs && c.jobDeadlineMs < 300e3, `${c.aiTimeoutMs / 1e3}s × ${c.aiRetries + 1} + 20s < ${c.jobDeadlineMs / 1e3}s`);
    const page = await fetch(B + '/p/some-project/overview');
    const html = await page.text();
    ok('app pages are served (single-page app fallback)', page.status === 200 && /text\/html/.test(page.headers.get('content-type')) && html.includes('<div id="root">'));
    ok('security headers on pages', /connect-src 'self' https:\/\/vercel\.com/.test(page.headers.get('content-security-policy')) && page.headers.get('x-frame-options') === 'SAMEORIGIN' && page.headers.get('x-content-type-options') === 'nosniff');
    const su = await fetch(B + '/api/auth/signup', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-ATLAS': '1' }, body: JSON.stringify({ name: 'V', email: 'v@example.com', password: 'correct-horse-1' }) });
    const sc = su.headers.get('set-cookie') || '';
    ok('session cookie is Secure, HttpOnly and SameSite=Lax', su.status === 201 && /Secure/.test(sc) && /HttpOnly/.test(sc) && /SameSite=Lax/i.test(sc));
    const cookie = sc.split(';')[0];
    const me = await fetch(B + '/api/me', { headers: { Cookie: cookie } });
    ok('sessions are stored in the database (work on any instance)', (await me.json()).user?.email === 'v@example.com');
    const csrf = await fetch(B + '/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: '{"description":"x"}' });
    ok('cross-site requests without the app header are blocked', csrf.status === 403);
    const multipart = await fetch(B + '/api/config', { headers: { Cookie: cookie } });
    ok('browser is told to upload straight to Blob', (await multipart.json()).uploads === 'direct');
  } finally { v.child.kill(); }

  // ---------- Vercel mode, not configured ----------
  const bad = vercelChild({ VERCEL: '1' }); const binfo = await bad.started;
  try {
    const r = await fetch(`http://127.0.0.1:${binfo.port}/api/health`);
    ok('without Turso/Blob settings the API refuses to run (no silent /tmp data)', r.status === 503 && /TURSO_DATABASE_URL is not set/.test(bad.stderr()) && /BLOB_READ_WRITE_TOKEN is not set/.test(bad.stderr()));
  } finally { bad.child.kill(); }

  // ---------- vercel.json ----------
  const vj = JSON.parse(fs.readFileSync(path.join(appDir, 'vercel.json'), 'utf8'));
  const { cspFor, SECURITY_HEADERS } = await import('../server/headers.js');
  const hs = Object.fromEntries(vj.headers.find(h => h.source === '/(.*)').headers.map(h => [h.key, h.value]));
  ok('vercel.json headers match the app (files served by the CDN get the same protection)', hs['Content-Security-Policy'] === cspFor('blob') && Object.entries(SECURITY_HEADERS).every(([k, val]) => hs[k] === val));
  ok('vercel.json runs the build and uses the US East region (next to Turso)', vj.buildCommand === 'npm run build' && vj.regions?.[0] === 'iad1');

  // ---------- git: nothing private or generated is committed ----------
  const repo = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: appDir }).toString().trim();
  const rel = (p) => path.relative(repo, path.join(appDir, p));
  const ignored = (p) => { try { execFileSync('git', ['check-ignore', '-q', '--no-index', rel(p)], { cwd: repo }); return true; } catch { return false; } };
  const mustIgnore = ['data/atlas.db', 'data/uploads/x.png', '.env', '.env.cloud', '.env.local', '.vercel/project.json', 'public/vendor/blob-client.js', 'node_modules/x'];
  const notIgnored = mustIgnore.filter(p => !ignored(p));
  ok('database, uploads, .env files, Vercel link and build output are git-ignored', !notIgnored.length, notIgnored.join(', '));
  ok('.env.example stays committable', !ignored('.env.example'));
  const tracked = execFileSync('git', ['ls-files'], { cwd: repo }).toString().split('\n');
  const leaked = tracked.filter(f => /(^|\/)(\.env(\.(?!example$)[^/]*)?|atlas\.db.*|data\/uploads\/.*)$/.test(f));
  ok('no secrets or data files are tracked by git', !leaked.length, leaked.join(', '));

  // ---------- build ----------
  execFileSync(process.execPath, [path.join(appDir, 'scripts', 'build.mjs')], { cwd: appDir, stdio: 'ignore' });
  const vend = path.join(appDir, 'public', 'vendor');
  const bc = fs.readFileSync(path.join(vend, 'blob-client.js'), 'utf8');
  ok('build copies GSAP for the CDN', fs.existsSync(path.join(vend, 'gsap', 'gsap.min.js')));
  ok('build bundles the Blob upload client (only talks to vercel.com/api/blob)', /export\s*\{[^}]*\bput\b/.test(bc) && !/BLOB_READ_WRITE_TOKEN=|vercel_blob_rw_/.test(bc));

  // ---------- data copy script ----------
  const src = path.join(tmp, 'local'); for (const d of ['uploads', 'thumbs']) fs.mkdirSync(path.join(src, d), { recursive: true });
  const { DatabaseSync } = await import('node:sqlite');
  const { SCHEMA } = await import('../server/db.js');
  const sdb = new DatabaseSync(path.join(src, 'atlas.db'));
  sdb.exec('PRAGMA journal_mode = WAL;'); sdb.exec(SCHEMA);
  const ins = (sql, ...a) => sdb.prepare(sql).run(...a);
  ins("INSERT INTO users (id, email, name, password_hash, prefs, created_at) VALUES ('u_a', 'me@example.com', 'Me', 'scrypt$abc$def', '{\"rightsConfirmedAt\":1}', 1)");
  ins("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES ('h', 'u_a', 9, 1)");
  ins("INSERT INTO projects (id, user_id, title, brief, created_at, updated_at) VALUES ('p_a', 'u_a', 'Coffee', '{\"description\":\"Coffee brand\"}', 1, 2)");
  ins("INSERT INTO refs (id, user_id, source, file_name, thumb_name, mime, content_hash, original_name, created_at) VALUES ('r_up', 'u_a', 'upload', 'r_up.png', 'r_up.jpg', 'image/png', 'hash1', 'mine.png', 1)");
  ins("INSERT INTO refs (id, user_id, source, provider, provider_id, title, license, created_at) VALUES ('r_ov', 'u_a', 'provider', 'openverse', 'abc-123', 'Cup', 'by', 1)");
  ins("INSERT INTO project_refs (id, project_id, ref_id, note, created_at) VALUES ('pr_1', 'p_a', 'r_up', 'note', 1), ('pr_2', 'p_a', 'r_ov', '', 1)");
  ins("INSERT INTO sections (id, project_id, name, position) VALUES ('s_1', 'p_a', 'Light', 0)");
  ins("INSERT INTO board_items (project_ref_id, section_id, position, caption) VALUES ('pr_1', 's_1', 0, 'cap')");
  ins("INSERT INTO collections (id, user_id, name, created_at, updated_at) VALUES ('c_1', 'u_a', 'Inspo', 1, 1)");
  ins("INSERT INTO collection_refs (collection_id, ref_id, created_at) VALUES ('c_1', 'r_ov', 1)");
  ins("INSERT INTO ai_outputs (id, project_id, kind, status, snapshot, body, engine, created_at) VALUES ('o_1', 'p_a', 'insights', 'current', '{}', '{\"ideas\":[]}', 'claude', 1)");
  ins("INSERT INTO jobs (id, project_id, kind, status, created_at) VALUES ('j_1', 'p_a', 'insights', 'done', 1)");
  fs.writeFileSync(path.join(src, 'uploads', 'r_up.png'), crypto.randomBytes(5000));
  fs.writeFileSync(path.join(src, 'thumbs', 'r_up.jpg'), crypto.randomBytes(800));
  // Keep the source open (as a running server would), with changes still in the -wal file.
  const fingerprint = () => fs.readdirSync(src, { recursive: true }).filter(f => fs.statSync(path.join(src, f)).isFile()).sort()
    .map(f => f + ':' + crypto.createHash('sha256').update(fs.readFileSync(path.join(src, f))).digest('hex') + ':' + fs.statSync(path.join(src, f)).mtimeMs).join('|');
  const before = fingerprint();

  const { copyToCloud } = await import('../scripts/copy-to-cloud.mjs');
  const { createClient } = await import('@libsql/client');
  const store = new Map();
  const blob = {
    async put(p, body, o) { if (o.access !== 'private') throw new Error('must be private'); store.set(p, Buffer.from(body)); },
    async get(p) { return store.has(p) ? { statusCode: 200, stream: null } : null; },
  };
  const targetUrl = 'file:' + path.join(tmp, 'target.db');
  const target = { createClient, url: targetUrl, blob };
  const quiet = () => {};
  const preview = await copyToCloud({ dataDir: src, target, apply: false, log: quiet });
  const tclient = createClient({ url: targetUrl });
  const tableCount = async () => Number((await tclient.execute("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table'")).rows[0][0]);
  ok('copy preview reads everything, including changes not yet checkpointed', !preview.applied && preview.rows.users.length === 1 && preview.rows.ai_outputs.length === 1 && preview.files.length === 2);
  ok('copy preview changes nothing in the cloud', (await tableCount()) === 0 && store.size === 0);
  const applied = await copyToCloud({ dataDir: src, target, apply: true, log: quiet });
  ok('copy: every table copied with the same row counts', applied.applied && Object.entries(applied.counts).every(([t, n]) => n === preview.rows[t].length));
  const same = async (t, key) => {
    const a = preview.rows[t].map(r => JSON.stringify(r)).sort();
    const rs = await tclient.execute(`SELECT * FROM ${t}`);
    const b = rs.rows.map(r => JSON.stringify(Object.fromEntries(rs.columns.map((c, i) => [c, r[i]])))).sort();
    return JSON.stringify(a) === JSON.stringify(b);
  };
  const identical = [];
  for (const t of ['users', 'projects', 'refs', 'project_refs', 'sections', 'board_items', 'collections', 'collection_refs', 'ai_outputs']) if (await same(t)) identical.push(t);
  ok('copy: rows are identical (account, password, projects, references, notes, board, collections, AI results)', identical.length === 9, identical.join(','));
  ok('copy: sign-in sessions and job history are not copied', Number((await tclient.execute('SELECT COUNT(*) FROM sessions')).rows[0][0]) === 0 && Number((await tclient.execute('SELECT COUNT(*) FROM jobs')).rows[0][0]) === 0);
  ok('copy: uploaded image and preview copied byte for byte, privately', store.get('uploads/r_up.png')?.equals(fs.readFileSync(path.join(src, 'uploads', 'r_up.png'))) && store.get('thumbs/r_up.jpg')?.equals(fs.readFileSync(path.join(src, 'thumbs', 'r_up.jpg'))));
  let refused = false; try { await copyToCloud({ dataDir: src, target, apply: true, log: quiet }); } catch (e) { refused = /already has data/.test(e.message); }
  ok('copy refuses to run into a cloud database that already has data', refused);
  ok('local database and images are never modified', fingerprint() === before);
  tclient.close(); sdb.close();
} catch (e) { ok('unexpected error: ' + e.stack, false); }
finally { fs.rmSync(tmp, { recursive: true, force: true }); }

const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} checks passed`);
process.exit(passed === results.length ? 0 : 1);
