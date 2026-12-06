// Storage and database adapter tests (no cloud account or network needed).
// - Vercel Blob mode, against an in-memory stand-in for the @vercel/blob SDK: direct-upload token rules, upload
//   registration (ownership, type sniffing, size limit, duplicates), private file serving, AI image access, deletion.
// - Path safety for stored file names. (Local file storage is covered by the end-to-end tests.)
// - Database adapter: transactions (commit, rollback, isolation from concurrent queries) on the active driver
//   (node:sqlite by default; libSQL with ATLAS_DB_DRIVER=libsql).
// Run: node tests/storage.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-storage-'));
Object.assign(process.env, { ATLAS_DATA_DIR: dataDir, ATLAS_STORAGE: 'blob', BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_test_secret', ATLAS_IMAGE_PROVIDER: 'fixture', ANTHROPIC_API_KEY: '', ATLAS_UPLOAD_LIMIT_MB: '1' });
const results = [];
const ok = (name, cond, extra = '') => { results.push(!!cond); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  · ' + extra : ''}`); };

// ---------- in-memory Vercel Blob ----------
const store = new Map(); const tokens = [];
const toStream = (buf) => new ReadableStream({ start(c) { c.enqueue(new Uint8Array(buf)); c.close(); } });
const fakeBlob = {
  async put(pathname, body, o) { if (o.access !== 'private') throw new Error('must be private'); store.set(pathname, { buf: Buffer.from(body), type: o.contentType }); return { pathname }; },
  async get(pathname, o) { if (o.access !== 'private') throw new Error('must be private'); const b = store.get(pathname); return b ? { statusCode: 200, stream: toStream(b.buf), blob: { size: b.buf.length, contentType: b.type, pathname } } : null; },
  async del(p) { for (const x of [].concat(p)) store.delete(x); },
  async copy(from, to, o) { if (o.access !== 'private') throw new Error('must be private'); const b = store.get(from); if (!b) throw new Error('not found'); store.set(to, { buf: b.buf, type: o.contentType || b.type }); return { pathname: to }; },
  async generateClientTokenFromReadWriteToken(opts) { tokens.push(opts); return 'client-token-' + tokens.length; },
};
const storageMod = await import('../server/storage.js');
storageMod.useBlobSdk(fakeBlob);
const { default: app } = await import('../server/app.js');
const db = await import('../server/db.js');
const { refThumbPath } = await import('../server/projects.js');

const server = app.listen(0); await new Promise(r => server.once('listening', r));
const BASE = `http://127.0.0.1:${server.address().port}`;
let cookie = '';
async function call(method, url, body, { raw } = {}) {
  const res = await fetch(BASE + url, { method, headers: { 'X-ATLAS': '1', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const sc = res.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
  if (raw) return res;
  const ct = res.headers.get('content-type') || '';
  return { status: res.status, headers: res.headers, body: ct.includes('json') ? await res.json() : await res.text() };
}
// A tiny valid PNG (plus a variant with different bytes) and a JPEG preview.
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const png2 = Buffer.concat([png, Buffer.from('extra')]);
const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(40, 1)]);

try {
  // ---------- set-up ----------
  const su = await call('POST', '/api/auth/signup', { name: 'Blob Tester', email: 'blob@example.com', password: 'correct-horse-1' });
  ok('sign up', su.status === 201);
  const uid = su.body.user.id;
  const cfg = await call('GET', '/api/config');
  ok('config tells the browser to upload directly', cfg.body.uploads === 'direct');
  ok('CSP allows uploads to Vercel Blob only', /connect-src 'self' https:\/\/vercel\.com;/.test(cfg.headers.get('content-security-policy')));
  const proj = await call('POST', '/api/projects', { description: 'A storage test project' });
  const pid = proj.body.project.id;

  // ---------- upload token rules ----------
  let r = await call('POST', '/api/refs/upload/token', { name: 'a.png', size: png.length, type: 'image/png' });
  ok('token needs the rights confirmation first', r.status === 409 && r.body.needRights === true);
  r = await call('POST', '/api/refs/upload/token', { name: 'a.svg', size: 10, type: 'image/svg+xml', rightsConfirmed: true });
  ok('token refuses unsupported types', r.status === 415 && r.body.kind === 'unsupported');
  r = await call('POST', '/api/refs/upload/token', { name: 'big.png', size: 1024 * 1024 + 1, type: 'image/png', rightsConfirmed: true });
  ok('token refuses files over the limit', r.status === 413 && r.body.kind === 'too_large');
  r = await call('POST', '/api/refs/upload/token', { name: 'a.png', size: png.length, type: 'image/png', rightsConfirmed: true });
  const tok = r.body;
  ok('token issued for a private incoming path of this user', r.status === 200 && tok.pathname.startsWith(`incoming/${uid}/`) && tok.pathname.endsWith('.png') && tok.token === 'client-token-' + tokens.length);
  const t = tokens.at(-1);
  ok('token is limited to that path, image types, size and 15 minutes', t.pathname === tok.pathname && t.maximumSizeInBytes === 1024 * 1024 && t.allowedContentTypes.join() === 'image/jpeg,image/png,image/webp,image/gif' && t.validUntil - Date.now() <= 15 * 60e3 && t.allowOverwrite === false);
  ok('token response does not expose the store secret', !JSON.stringify(r.body).includes('vercel_blob_rw_test_secret'));
  ok('rights confirmation is remembered', !!(await call('GET', '/api/me')).body.user.prefs.rightsConfirmedAt);

  // ---------- registration ----------
  store.set(tok.pathname, { buf: png, type: 'image/png' }); // what the browser upload does
  r = await call('POST', '/api/refs/upload/complete', { pathname: `incoming/u_someoneelse/x.png`, projectId: pid });
  ok('cannot register another user\'s upload', r.status === 404);
  r = await call('POST', '/api/refs/upload/complete', { pathname: `incoming/${uid}/../u_x/x.png`, projectId: pid });
  ok('path tricks are refused', r.status === 404);
  r = await call('POST', '/api/refs/upload/complete', { pathname: tok.pathname, name: 'Sunrise.png', thumb: jpeg.toString('base64'), colors: ['#aabbcc', 'nope'], width: 1, height: 1, projectId: pid });
  ok('upload registered', r.status === 201 && r.body.ref?.source === 'upload' && r.body.duplicate === false, `status ${r.status}`);
  const ref = r.body.ref;
  const rid = ref.id;
  ok('original moved to uploads/, incoming copy removed', store.has(`uploads/${rid}.png`) && !store.has(tok.pathname));
  ok('preview stored in thumbs/', store.get(`thumbs/${rid}.jpg`)?.buf.equals(jpeg));
  ok('title and colours kept', ref.title === 'Sunrise' && ref.colors.join() === '#aabbcc');
  const st = await call('GET', `/api/projects/${pid}`);
  ok('reference is in the project', st.body.refs.some(x => x.id === rid));

  // ---------- serving (private, through ATLAS) ----------
  let res = await call('GET', `/api/refs/${rid}/file`, null, { raw: true });
  ok('original served to its owner', res.status === 200 && res.headers.get('content-type') === 'image/png' && Buffer.from(await res.arrayBuffer()).equals(png));
  ok('served as private', /private/.test(res.headers.get('cache-control')));
  res = await call('GET', `/api/refs/${rid}/thumb`, null, { raw: true });
  ok('preview served', res.status === 200 && res.headers.get('content-type') === 'image/jpeg' && Buffer.from(await res.arrayBuffer()).equals(jpeg));
  const saved = cookie; cookie = '';
  res = await call('GET', `/api/refs/${rid}/file`, null, { raw: true });
  ok('signed-out visitors cannot fetch uploads', res.status === 401);
  cookie = saved;

  // ---------- AI engine reads uploads through storage ----------
  const row = await db.one('SELECT * FROM refs WHERE id = ?', rid);
  const tp = await refThumbPath(row);
  ok('AI gets a local copy of the private preview', tp.thumbType === 'image/jpeg' && fs.readFileSync(tp.thumbPath).equals(jpeg));

  // ---------- duplicates, bad files, size ----------
  let k = await call('POST', '/api/refs/upload/token', { name: 'again.png', size: png.length, type: 'image/png' });
  store.set(k.body.pathname, { buf: png, type: 'image/png' });
  r = await call('POST', '/api/refs/upload/complete', { pathname: k.body.pathname, name: 'again.png', projectId: pid });
  const uploadsCount = [...store.keys()].filter(x => x.startsWith('uploads/')).length;
  ok('same image again: linked, no second copy', r.status === 201 && (r.body.duplicate || r.body.already) && r.body.ref.id === rid && uploadsCount === 1 && !store.has(k.body.pathname));
  k = await call('POST', '/api/refs/upload/token', { name: 'fake.png', size: 20, type: 'image/png' });
  store.set(k.body.pathname, { buf: Buffer.from('<html>not an image</html>'), type: 'image/png' });
  r = await call('POST', '/api/refs/upload/complete', { pathname: k.body.pathname, name: 'fake.png', projectId: pid });
  ok('a file that is not really an image is refused and deleted', r.status === 415 && !store.has(k.body.pathname));
  k = await call('POST', '/api/refs/upload/token', { name: 'huge.png', size: 100, type: 'image/png' });
  store.set(k.body.pathname, { buf: Buffer.concat([png, Buffer.alloc(1024 * 1024)]), type: 'image/png' });
  r = await call('POST', '/api/refs/upload/complete', { pathname: k.body.pathname, name: 'huge.png', projectId: pid });
  ok('a file over the limit is refused and deleted, even if the browser lied about its size', r.status === 413 && !store.has(k.body.pathname));
  r = await call('POST', '/api/refs/upload/complete', { pathname: k.body.pathname, name: 'gone.png', projectId: pid });
  ok('registering a missing upload fails cleanly', r.status === 404);

  // ---------- a second upload, then account deletion removes every file ----------
  k = await call('POST', '/api/refs/upload/token', { name: 'b.png', size: png2.length, type: 'image/png' });
  store.set(k.body.pathname, { buf: png2, type: 'image/png' });
  r = await call('POST', '/api/refs/upload/complete', { pathname: k.body.pathname, name: 'b.png', projectId: pid });
  ok('second distinct upload registered', r.status === 201 && r.body.duplicate === false && store.has(`uploads/${r.body.ref.id}.png`));
  r = await call('DELETE', '/api/me', { password: 'correct-horse-1' });
  ok('account deleted', r.status === 200);
  ok('all of the account\'s files are deleted from the store', [...store.keys()].filter(x => x.startsWith('uploads/') || x.startsWith('thumbs/')).length === 0);
  const left = await Promise.all(['users', 'projects', 'refs', 'project_refs', 'sessions'].map(async t => (await db.one(`SELECT COUNT(*) n FROM ${t}`)).n));
  ok('no rows are left behind (no reliance on foreign-key cascades)', left.every(n => n === 0), left.join(','));

  // ---------- path safety ----------
  let threw = 0;
  for (const bad of ['../atlas.db', '/etc/passwd', '.hidden', 'a/b.png', '']) { try { await storageMod.storage().read('uploads', bad); } catch { threw++; } }
  try { await storageMod.storage().put('../data', 'x.png', png); } catch { threw++; }
  ok('storage refuses unsafe file names and folders', threw === 6);

  // ---------- database adapter: transactions ----------
  const driver = await db.driverName();
  await db.run('CREATE TABLE IF NOT EXISTS t_test (k TEXT PRIMARY KEY, v INTEGER)');
  await db.tx(async () => { await db.run('INSERT INTO t_test VALUES (?, ?)', 'a', 1); await db.run('INSERT INTO t_test VALUES (?, ?)', 'b', 2); });
  ok(`[${driver}] transaction commits`, (await db.one('SELECT COUNT(*) n FROM t_test')).n === 2);
  try { await db.tx(async () => { await db.run('INSERT INTO t_test VALUES (?, ?)', 'c', 3); throw new Error('boom'); }); } catch {}
  ok(`[${driver}] failed transaction rolls back`, !(await db.one("SELECT 1 x FROM t_test WHERE k = 'c'")));
  try { await db.tx(async () => { await db.run("UPDATE t_test SET v = 99 WHERE k = 'a'"); await db.run('INSERT INTO t_test VALUES (?, ?)', 'a', 5); }); } catch {}
  ok(`[${driver}] constraint error rolls back earlier statements`, (await db.one("SELECT v FROM t_test WHERE k = 'a'")).v === 1);
  // A query from another request must not run inside an open transaction (and so must not be rolled back with it).
  const order = [];
  const slow = db.tx(async () => { await db.run('INSERT INTO t_test VALUES (?, ?)', 'd', 4); order.push('tx-write'); await new Promise(r => setTimeout(r, 120)); throw new Error('rollback'); }).catch(() => order.push('tx-rolled-back'));
  await new Promise(r => setTimeout(r, 20));
  const outside = db.run('INSERT INTO t_test VALUES (?, ?)', 'e', 5).then(() => order.push('outside-write'));
  await Promise.all([slow, outside]);
  ok(`[${driver}] outside queries wait for an open transaction`, order.join() === 'tx-write,tx-rolled-back,outside-write', order.join());
  ok(`[${driver}] outside write survives the other transaction's rollback`, !!(await db.one("SELECT 1 x FROM t_test WHERE k = 'e'")) && !(await db.one("SELECT 1 x FROM t_test WHERE k = 'd'")));
  const n = await db.tx(async () => { await db.tx(async () => db.run('INSERT INTO t_test VALUES (?, ?)', 'f', 6)); return (await db.one('SELECT COUNT(*) n FROM t_test')).n; });
  ok(`[${driver}] nested transaction joins the outer one`, n === 4);
  const integers = await db.one("SELECT v, typeof(v) t FROM t_test WHERE k = 'a'");
  ok(`[${driver}] integers come back as numbers`, integers.v === 1 && typeof integers.v === 'number');
} catch (e) { ok('unexpected error: ' + e.stack, false); }
finally { server.close(); await db.close().catch(() => {}); fs.rmSync(dataDir, { recursive: true, force: true }); }

const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} checks passed`);
process.exit(passed === results.length ? 0 : 1);
