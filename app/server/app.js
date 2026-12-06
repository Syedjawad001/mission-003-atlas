// The ATLAS web app (Express). server/index.js runs it locally (npm start); index.js at the project root exports it
// for Vercel. Behaviour is the same in both; only the database and file storage differ (see db.js, storage.js).
import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { config, root, configProblems } from './config.js';
import { one, all, run, id, now, tx, json, deleteProject, deleteCollection, deleteRef, deleteProjectRef, deleteSection, deleteUser } from './db.js';
import { hashPassword, verifyPassword, createSession, destroySession, loadUser, requireUser, requireAppHeader, publicUser, limitAuth, newUserId } from './auth.js';
import * as ov from './provider.js';
import * as ai from './ai.js';
import { projectState, projectRefs, refView, refThumbPath, snapshotOf, usable, touch, ownProject, expireStaleJobs } from './projects.js';
import { storage, createUploadToken, readIncoming, removeIncoming, promoteIncoming, incomingPrefix } from './storage.js';
import { startJob, claimJob } from './jobs.js';
import { cspFor, SECURITY_HEADERS } from './headers.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.set({ ...SECURITY_HEADERS, 'Content-Security-Policy': cspFor(storage().mode) });
  next();
});
const problems = configProblems();
if (problems.length) {
  console.error('[config] ATLAS cannot start: ' + problems.join('; ') + '. See README → Deploying to Vercel.');
  app.use('/api', (req, res) => res.status(503).json({ error: 'ATLAS is not configured yet. Please try again later.' }));
}
// Upload registration carries a small preview image (base64), so it accepts a larger body than other calls.
app.use('/api/refs/upload/complete', express.json({ limit: '4mb' }));
app.use(express.json({ limit: '1mb' }));
app.use(loadUser);
app.use('/api', requireAppHeader);

// ---------- helpers ----------
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
class HttpError extends Error { constructor(status, msg, extra) { super(msg); this.status = status; this.extra = extra; } }
const bad = (msg, s = 400, extra) => { throw new HttpError(s, msg, extra); };
const text = (v, max = 2000) => String(v ?? '').trim().slice(0, max);
async function project(req) { const p = await ownProject(req.user, req.params.pid); if (!p) bad('This project isn\'t available.', 404); return p; }
async function ownRef(req, rid) { const r = await one('SELECT * FROM refs WHERE id = ? AND user_id = ?', rid, req.user.id); if (!r) bad('Reference not found.', 404); return r; }
async function ownCollection(req, cid) { const c = await one('SELECT * FROM collections WHERE id = ? AND user_id = ?', cid, req.user.id); if (!c) bad('Collection not found.', 404); return c; }
const titleFrom = (d) => { const t = d.replace(/^(i|we)\s+(want|need|would like)\s+to\s+(build|create|make|design)\s+/i, '').replace(/^(an?|the)\s+/i, '').trim(); return (t.charAt(0).toUpperCase() + t.slice(1)).slice(0, 80) || 'Untitled project'; };
function requireAIConsent(req) { if (ai.aiEnabled() && !req.user.ai_consent_at) bad('Please review how ATLAS uses AI first.', 409, { needConsent: true }); }
const userRow = (uid) => one('SELECT * FROM users WHERE id = ?', uid);
const removeFiles = (r) => Promise.all([['uploads', r.file_name], ['thumbs', r.thumb_name]].filter(([, n]) => n).map(([d, n]) => storage().remove(d, n).catch(e => console.error('[storage] remove failed', e.message))));

// ---------- auth ----------
app.get('/api/config', (req, res) => res.json({ ai: ai.engineName(), provider: ov.PROVIDER, threshold: config.threshold, uploadLimitMb: config.uploadLimitMb, uploads: storage().mode === 'blob' ? 'direct' : 'server', allowSignup: config.allowSignup, categories: ov.CATEGORIES.map(({ id, name }) => ({ id, name })) }));
app.get('/api/health', wrap(async (req, res) => { try { await one('SELECT 1 AS ok'); res.json({ ok: true, ai: ai.engineName(), images: ov.PROVIDER.key }); } catch { res.status(503).json({ ok: false }); } }));
app.get('/api/me', (req, res) => res.json({ user: publicUser(req.user) || null }));
app.post('/api/auth/signup', limitAuth, wrap(async (req, res) => {
  if (!config.allowSignup) bad('Sign-up is closed.', 403);
  const name = text(req.body.name, 80), email = text(req.body.email, 200).toLowerCase(), pw = String(req.body.password || '');
  if (!name) bad('Please enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad('Please enter a valid email address.');
  if (pw.length < 8) bad('Use at least 8 characters for your password.');
  if (await one('SELECT id FROM users WHERE email = ?', email)) bad('That account already exists. Log in instead.', 409);
  const uid = newUserId();
  await run('INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?,?,?,?,?)', uid, email, name, await hashPassword(pw), now());
  await createSession(res, uid);
  res.status(201).json({ user: publicUser(await userRow(uid)) });
}));
app.post('/api/auth/login', limitAuth, wrap(async (req, res) => {
  const u = await one('SELECT * FROM users WHERE email = ?', text(req.body.email, 200).toLowerCase());
  if (!u || !(await verifyPassword(String(req.body.password || ''), u.password_hash))) bad('That email and password don\'t match.', 401);
  await createSession(res, u.id);
  res.json({ user: publicUser(u) });
}));
app.post('/api/auth/logout', wrap(async (req, res) => { await destroySession(req, res); res.json({ ok: true }); }));

app.use('/api', (req, res, next) => (req.path.startsWith('/provider/thumb/') ? next() : requireUser(req, res, next)));

app.patch('/api/me', wrap(async (req, res) => {
  const u = req.user; const prefs = { ...json(u.prefs, {}), ...(req.body.prefs && typeof req.body.prefs === 'object' ? req.body.prefs : {}) };
  const name = req.body.name !== undefined ? text(req.body.name, 80) || u.name : u.name;
  await run('UPDATE users SET name = ?, prefs = ? WHERE id = ?', name, JSON.stringify(prefs), u.id);
  if (req.body.newPassword) {
    if (!(await verifyPassword(String(req.body.currentPassword || ''), u.password_hash))) bad('Your current password is incorrect.');
    if (String(req.body.newPassword).length < 8) bad('Use at least 8 characters for your new password.');
    await run('UPDATE users SET password_hash = ? WHERE id = ?', await hashPassword(String(req.body.newPassword)), u.id);
  }
  res.json({ user: publicUser(await userRow(u.id)) });
}));
app.post('/api/me/ai-consent', wrap(async (req, res) => {
  await run('UPDATE users SET ai_consent_at = ? WHERE id = ?', req.body.accept ? now() : null, req.user.id);
  res.json({ user: publicUser(await userRow(req.user.id)) });
}));
app.delete('/api/me', wrap(async (req, res) => {
  if (!(await verifyPassword(String(req.body.password || ''), req.user.password_hash))) bad('Password incorrect.');
  const files = await all('SELECT file_name, thumb_name FROM refs WHERE user_id = ? AND source = ?', req.user.id, 'upload');
  await deleteUser(req.user.id);
  await Promise.all(files.map(removeFiles));
  await destroySession(req, res); res.json({ ok: true });
}));

// ---------- projects ----------
app.get('/api/projects', wrap(async (req, res) => {
  const rows = await all('SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC', req.user.id);
  res.json({ projects: await Promise.all(rows.map(async p => {
    const refs = await projectRefs(p.id);
    const has = async (k, st) => !!(await one('SELECT 1 FROM ai_outputs WHERE project_id = ? AND kind = ? AND status = ?', p.id, k, st));
    return { id: p.id, title: p.title, brief: json(p.brief, {}), updatedAt: p.updated_at, createdAt: p.created_at,
      refCount: refs.length, usable: usable(refs).length, cover: refs.slice(0, 4).map(r => refView(r).thumb),
      hasInsights: await has('insights', 'current'), hasDirection: await has('direction', 'current'), directionDraft: await has('direction', 'draft') };
  })) });
}));
app.post('/api/projects', wrap(async (req, res) => {
  const description = text(req.body.description, 1000);
  if (!description) bad('Tell us a little about what you\'re creating.');
  const pid = id('p_');
  await run('INSERT INTO projects (id, user_id, title, brief, created_at, updated_at) VALUES (?,?,?,?,?,?)', pid, req.user.id, text(req.body.title, 80) || titleFrom(description), JSON.stringify({ description }), now(), now());
  res.status(201).json(await projectState(await one('SELECT * FROM projects WHERE id = ?', pid)));
}));
app.get('/api/projects/:pid', wrap(async (req, res) => res.json(await projectState(await project(req)))));
app.patch('/api/projects/:pid', wrap(async (req, res) => {
  const p = await project(req);
  if (req.body.title !== undefined) { const t = text(req.body.title, 80); if (!t) bad('Project name can\'t be empty.'); await run('UPDATE projects SET title = ? WHERE id = ?', t, p.id); }
  if (req.body.brief) {
    const old = json(p.brief, {}); const b = {};
    for (const k of ['description', 'audience', 'mood', 'avoid', 'industry']) b[k] = req.body.brief[k] !== undefined ? text(req.body.brief[k], 1000) : (old[k] || '');
    if (!b.description) bad('The brief needs a description.');
    const changed = JSON.stringify(b) !== JSON.stringify({ description: old.description || '', audience: old.audience || '', mood: old.mood || '', avoid: old.avoid || '', industry: old.industry || '' });
    if (changed) await run('UPDATE projects SET brief = ?, brief_rev = brief_rev + 1 WHERE id = ?', JSON.stringify(b), p.id);
  }
  await touch(p.id);
  res.json(await projectState(await project(req)));
}));
app.delete('/api/projects/:pid', wrap(async (req, res) => { const p = await project(req); await deleteProject(p.id); await cleanupOrphans(req.user.id); res.json({ ok: true }); }));

// ---------- suggested searches (AI, validated against the provider) ----------
app.post('/api/projects/:pid/suggestions', wrap(async (req, res) => {
  const p = await project(req); requireAIConsent(req);
  let out;
  try { out = await ai.suggestSearches(json(p.brief, {})); } catch (e) { bad(e.message || 'Couldn\'t suggest searches right now.', 502); }
  const checked = []; let unchecked = false;
  const tryPhrase = async (ph) => { try { const n = await ov.count(ph); return n; } catch { unchecked = true; return null; } };
  for (const ph of out.phrases) {
    if (checked.length >= 5) break;
    const n = await tryPhrase(ph);
    if (n === null) { checked.push({ q: ph, count: null }); continue; }
    if (n > 0) { checked.push({ q: ph, count: n }); continue; }
    const broader = ph.split(' ').slice(-2).join(' '); // drop leading modifiers
    if (broader !== ph && !checked.some(c => c.q === broader)) { const m = await tryPhrase(broader); if (m > 0) checked.push({ q: broader, count: m }); }
  }
  for (const ph of out.broader) { if (checked.length >= 4) break; if (checked.some(c => c.q === ph)) continue; const n = await tryPhrase(ph); if (n > 0) checked.push({ q: ph, count: n }); }
  const s = { items: checked, unchecked, engine: ai.engineName(), at: now(), briefRev: p.brief_rev };
  await run('UPDATE projects SET suggestions = ? WHERE id = ?', JSON.stringify(s), p.id);
  res.json(s);
}));

// ---------- image search (provider) ----------
function providerError(res, e) {
  if (e instanceof ov.ProviderError) return res.status(e.kind === 'rate_limited' ? 429 : 503).json({ error: e.message, kind: e.kind });
  throw e;
}
app.get('/api/search/images', wrap(async (req, res) => {
  const q = text(req.query.q, 200); if (!q) bad('Type something to search for.');
  try {
    const r = await ov.search({ q, page: Math.max(1, Math.min(12, Number(req.query.page) || 1)), commercial: req.query.commercial === '1' });
    const mine = new Map((await all('SELECT id, provider_id FROM refs WHERE user_id = ? AND provider = ?', req.user.id, ov.PROVIDER.key)).map(x => [x.provider_id, x.id]));
    const inProject = req.query.project ? new Set((await all('SELECT ref_id FROM project_refs pr JOIN projects p ON p.id = pr.project_id WHERE p.id = ? AND p.user_id = ?', req.query.project, req.user.id)).map(x => x.ref_id)) : null;
    r.results = r.results.map(x => { const rid = mine.get(x.providerId); return { ...x, refId: rid || null, savedHere: !!(rid && inProject?.has(rid)), savedAnywhere: !!rid }; });
    res.json(r);
  } catch (e) { providerError(res, e); }
}));
app.get('/api/provider/thumb/:pid', wrap(async (req, res) => {
  try { const t = await ov.thumbnail(req.params.pid); res.set('Cache-Control', 'public, max-age=604800').type(t.type).sendFile(t.file); }
  catch (e) {
    if (e instanceof ov.ProviderError) {
      if (e.kind === 'gone') await run('UPDATE refs SET available = 0 WHERE provider = ? AND provider_id = ?', ov.PROVIDER.key, req.params.pid);
      return res.status(e.kind === 'gone' ? 404 : 503).end();
    }
    throw e;
  }
}));
app.get('/api/explore/categories', (req, res) => res.json({ categories: ov.CATEGORIES }));

// ---------- workspace search ----------
app.get('/api/search/workspace', wrap(async (req, res) => {
  const q = text(req.query.q, 200); if (!q) return res.json({ projects: [], collections: [], refs: [] });
  const like = `%${q.replace(/[%_]/g, '')}%`;
  const projects = (await all('SELECT * FROM projects WHERE user_id = ? AND (title LIKE ? OR brief LIKE ?) ORDER BY updated_at DESC LIMIT 50', req.user.id, like, like))
    .map(p => ({ id: p.id, title: p.title, brief: json(p.brief, {}).description, updatedAt: p.updated_at }));
  const collections = (await all('SELECT c.*, (SELECT COUNT(*) FROM collection_refs cr WHERE cr.collection_id = c.id) n FROM collections c WHERE user_id = ? AND (name LIKE ? OR description LIKE ?) LIMIT 50', req.user.id, like, like))
    .map(c => ({ id: c.id, name: c.name, count: c.n }));
  const refs = await Promise.all((await all(`SELECT DISTINCT r.* FROM refs r LEFT JOIN project_refs pr ON pr.ref_id = r.id
    WHERE r.user_id = ? AND (r.title LIKE ? OR r.creator LIKE ? OR r.original_name LIKE ? OR r.credit_note LIKE ? OR r.tags LIKE ? OR pr.note LIKE ?) LIMIT 60`, req.user.id, like, like, like, like, like, like))
    .map(async r => refView(r, { usedIn: await usedIn(req.user.id, r.id) })));
  res.json({ projects, collections, refs });
}));
async function usedIn(uid, rid) {
  return {
    projects: await all('SELECT p.id, p.title FROM project_refs pr JOIN projects p ON p.id = pr.project_id WHERE pr.ref_id = ? AND p.user_id = ?', rid, uid),
    collections: await all('SELECT c.id, c.name FROM collection_refs cr JOIN collections c ON c.id = cr.collection_id WHERE cr.ref_id = ? AND c.user_id = ?', rid, uid),
  };
}

// ---------- references ----------
async function linkRef(uid, rid, dest) {
  if (dest.projectId) {
    const p = await one('SELECT id FROM projects WHERE id = ? AND user_id = ?', dest.projectId, uid); if (!p) bad('Project not found.', 404);
    if (await one('SELECT 1 FROM project_refs WHERE project_id = ? AND ref_id = ?', p.id, rid)) return { already: true };
    await run('INSERT INTO project_refs (id, project_id, ref_id, created_at) VALUES (?,?,?,?)', id('pr_'), p.id, rid, now()); await touch(p.id);
  } else if (dest.collectionId) {
    const c = await one('SELECT id FROM collections WHERE id = ? AND user_id = ?', dest.collectionId, uid); if (!c) bad('Collection not found.', 404);
    if (await one('SELECT 1 FROM collection_refs WHERE collection_id = ? AND ref_id = ?', c.id, rid)) return { already: true };
    await run('INSERT INTO collection_refs (collection_id, ref_id, created_at) VALUES (?,?,?)', c.id, rid, now());
    await run('UPDATE collections SET updated_at = ? WHERE id = ?', now(), c.id);
  } else bad('Choose where to save this.');
  return { already: false };
}
async function resolveDest(req, body) {
  // Inline creation of a destination (New project / New collection) from the picker.
  if (body.newProject) { const d = text(body.newProject, 1000); if (!d) bad('Name the new project.'); const pid = id('p_'); await run('INSERT INTO projects (id, user_id, title, brief, created_at, updated_at) VALUES (?,?,?,?,?,?)', pid, req.user.id, titleFrom(d), JSON.stringify({ description: d }), now(), now()); return { projectId: pid, created: { type: 'project', id: pid, name: titleFrom(d) } }; }
  if (body.newCollection) { const n = text(body.newCollection, 80); if (!n) bad('Name the new collection.'); const cid = id('c_'); await run('INSERT INTO collections (id, user_id, name, created_at, updated_at) VALUES (?,?,?,?,?)', cid, req.user.id, n, now(), now()); return { collectionId: cid, created: { type: 'collection', id: cid, name: n } }; }
  return { projectId: body.projectId, collectionId: body.collectionId };
}
const destName = async (d) => d.projectId ? (await one('SELECT title FROM projects WHERE id = ?', d.projectId))?.title : (await one('SELECT name FROM collections WHERE id = ?', d.collectionId))?.name;

app.post('/api/refs/provider', wrap(async (req, res) => {
  const pid = text(req.body.providerId, 100); if (!pid) bad('Missing image.');
  let meta;
  try { meta = await ov.detail(pid); } catch { meta = req.body.fallback ? ov.normalise({ ...req.body.fallback, id: pid }) : null; }
  if (!meta) bad('That image couldn\'t be saved right now. Try again.', 503);
  const result = await tx(async () => {
    const dest = await resolveDest(req, req.body);
    let r = await one('SELECT * FROM refs WHERE user_id = ? AND provider = ? AND provider_id = ?', req.user.id, ov.PROVIDER.key, pid);
    if (!r) {
      const rid = id('r_');
      await run(`INSERT INTO refs (id, user_id, source, provider, provider_id, title, creator, creator_url, license, license_version, license_url, landing_url, image_url, width, height, tags, created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, rid, req.user.id, 'provider', ov.PROVIDER.key, pid, meta.title, meta.creator, meta.creatorUrl, meta.license, meta.licenseVersion, meta.licenseUrl, meta.landingUrl, meta.imageUrl, meta.width, meta.height, JSON.stringify(meta.tags || []), now());
      r = await one('SELECT * FROM refs WHERE id = ?', rid);
    }
    const l = await linkRef(req.user.id, r.id, dest);
    return { ref: refView(r), already: l.already, destination: { ...dest, name: await destName(dest) }, created: dest.created || null };
  });
  ov.thumbnail(pid).catch(() => {}); // warm the cache for colour extraction and AI
  res.json(result);
}));

// ---------- uploads ----------
const ALLOWED = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
const LIMIT = config.uploadLimitMb * 1024 * 1024;
function sniff(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8) return 'image/jpeg';
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'image/webp';
  if (buf.slice(0, 3).toString() === 'GIF') return 'image/gif';
  return null;
}
const tooLarge = (res) => res.status(413).json({ error: `Too large. The limit is ${config.uploadLimitMb} MB.`, kind: 'too_large' });
const unsupported = (res) => res.status(415).json({ error: 'Unsupported format. Use JPG, PNG, WebP or GIF.', kind: 'unsupported' });
async function confirmRights(req, confirmed) {
  const prefs = json(req.user.prefs, {});
  if (!prefs.rightsConfirmedAt && !confirmed) bad('Please confirm you have the right to use these images.', 409, { needRights: true });
  if (!prefs.rightsConfirmedAt) { const next = { ...prefs, rightsConfirmedAt: now() }; await run('UPDATE users SET prefs = ? WHERE id = ?', JSON.stringify(next), req.user.id); req.user.prefs = JSON.stringify(next); }
}
/**
 * Saves a checked upload: links an existing copy when the same image is already in the library (no second copy),
 * otherwise stores the file (and the browser-made preview) and creates the reference. `place(rid, ext)` stores the
 * original; files are written before the database transaction and removed again if it fails.
 */
async function saveUpload(req, { buffer, type, originalName, thumb, fields }, place) {
  const hash = crypto.createHash('sha256').update(buffer).digest('hex');
  const colors = (Array.isArray(fields.colors) ? fields.colors : json(fields.colors, [])).filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 6);
  const existing = await one('SELECT id FROM refs WHERE user_id = ? AND content_hash = ?', req.user.id, hash);
  let written = null;
  if (!existing) {
    const rid = id('r_'), fname = `${rid}.${ALLOWED[type]}`;
    await place(fname);
    let tname = null;
    if (thumb && sniff(thumb) === 'image/jpeg' && thumb.length < 2e6) { tname = `${rid}.jpg`; await storage().put('thumbs', tname, thumb, 'image/jpeg'); }
    written = { rid, file_name: fname, thumb_name: tname };
  }
  try {
    return await tx(async () => {
      const dest = await resolveDest(req, fields);
      let r = await one('SELECT * FROM refs WHERE user_id = ? AND content_hash = ?', req.user.id, hash), duplicate = !!r;
      if (r && written) { removeFiles(written); written = null; } // the same image was saved a moment ago
      if (!r) {
        await run(`INSERT INTO refs (id, user_id, source, title, original_name, file_name, thumb_name, mime, content_hash, colors, width, height, credit_note, created_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, written.rid, req.user.id, 'upload', text(originalName, 200).replace(/\.[a-z0-9]+$/i, ''), text(originalName, 200), written.file_name, written.thumb_name, type, hash, JSON.stringify(colors), Number(fields.width) || null, Number(fields.height) || null, text(fields.credit, 300), now());
        r = await one('SELECT * FROM refs WHERE id = ?', written.rid);
      }
      const l = await linkRef(req.user.id, r.id, dest);
      return { ref: refView(r), duplicate, already: l.already, destination: { ...dest, name: await destName(dest) }, created: dest.created || null };
    });
  } catch (e) { if (written) await removeFiles(written); throw e; }
}

// Local (npm start): the file is sent to ATLAS in one request. One file per request keeps per-file progress,
// errors and retry simple on the client.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: LIMIT, files: 41 } });
app.post('/api/refs/upload', (req, res, next) => upload.fields([{ name: 'file', maxCount: 1 }, { name: 'thumb', maxCount: 1 }])(req, res, (err) => {
  if (err?.code === 'LIMIT_FILE_SIZE') return tooLarge(res);
  if (err) return next(err);
  next();
}), wrap(async (req, res) => {
  await confirmRights(req, req.body.rightsConfirmed === '1');
  const f = req.files?.file?.[0]; if (!f) bad('No file received.');
  const type = sniff(f.buffer);
  if (!type || !ALLOWED[type]) return unsupported(res);
  const out = await saveUpload(req, { buffer: f.buffer, type, originalName: f.originalname, thumb: req.files?.thumb?.[0]?.buffer, fields: req.body },
    (fname) => storage().put('uploads', fname, f.buffer, type));
  res.status(201).json(out);
}));

// Vercel: the browser uploads the original straight to the private Blob store (a request to a Vercel function is
// limited to 4.5 MB), using a one-file token from here; then it asks ATLAS to check and register the file.
app.post('/api/refs/upload/token', wrap(async (req, res) => {
  if (storage().mode !== 'blob') bad('Not available.', 404);
  await confirmRights(req, req.body.rightsConfirmed === true || req.body.rightsConfirmed === '1');
  const type = String(req.body.type || ''), size = Number(req.body.size) || 0;
  if (!ALLOWED[type]) return unsupported(res);
  if (size > LIMIT) return tooLarge(res);
  res.json(await createUploadToken(req.user.id, ALLOWED[type], Object.keys(ALLOWED), LIMIT));
}));
app.post('/api/refs/upload/complete', wrap(async (req, res) => {
  if (storage().mode !== 'blob') bad('Not available.', 404);
  const pathname = String(req.body.pathname || '');
  if (!pathname.startsWith(incomingPrefix(req.user.id)) || pathname.includes('..')) bad('Upload not found.', 404);
  await confirmRights(req, req.body.rightsConfirmed === true || req.body.rightsConfirmed === '1');
  const got = await readIncoming(pathname, LIMIT);
  if (!got) bad('Upload not found. Please try again.', 404);
  if (got.tooLarge) { await removeIncoming(pathname); return tooLarge(res); }
  const type = sniff(got.buffer);
  if (!type || !ALLOWED[type]) { await removeIncoming(pathname); return unsupported(res); }
  const thumb = typeof req.body.thumb === 'string' && req.body.thumb.length < 2.8e6 ? Buffer.from(req.body.thumb, 'base64') : null;
  let placed = false;
  const out = await saveUpload(req, { buffer: got.buffer, type, originalName: req.body.name, thumb, fields: req.body },
    async (fname) => { await promoteIncoming(pathname, 'uploads', fname, type); placed = true; });
  if (!placed) await removeIncoming(pathname); // duplicate: the library already has this image
  res.status(201).json(out);
}));

async function sendUpload(req, res, kind) {
  const r = await ownRef(req, req.params.rid); if (r.source !== 'upload') bad('Not an upload.', 404);
  const thumb = kind === 'thumb' && r.thumb_name;
  await storage().send(res, thumb ? 'thumbs' : 'uploads', thumb ? r.thumb_name : r.file_name, thumb ? 'image/jpeg' : r.mime, 'private, max-age=86400');
}
app.get('/api/refs/:rid/file', wrap((req, res) => sendUpload(req, res, 'file')));
app.get('/api/refs/:rid/thumb', wrap((req, res) => sendUpload(req, res, 'thumb')));
app.get('/api/refs/:rid', wrap(async (req, res) => { const r = await ownRef(req, req.params.rid); res.json({ ref: refView(r, { usedIn: await usedIn(req.user.id, r.id) }) }); }));
app.patch('/api/refs/:rid', wrap(async (req, res) => {
  const r = await ownRef(req, req.params.rid);
  if (Array.isArray(req.body.colors)) await run('UPDATE refs SET colors = ? WHERE id = ?', JSON.stringify(req.body.colors.filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 6)), r.id);
  if (req.body.creditNote !== undefined && r.source === 'upload') await run('UPDATE refs SET credit_note = ? WHERE id = ?', text(req.body.creditNote, 300), r.id);
  if (req.body.unavailable === true && r.source === 'provider') await run('UPDATE refs SET available = 0 WHERE id = ?', r.id);
  res.json({ ref: refView(await one('SELECT * FROM refs WHERE id = ?', r.id)) });
}));
app.post('/api/projects/:pid/refs', wrap(async (req, res) => {
  const p = await project(req); const ids = (req.body.refIds || []).slice(0, 200); let added = 0, skipped = 0;
  await tx(async () => { for (const rid of ids) { await ownRef(req, rid); (await linkRef(req.user.id, rid, { projectId: p.id })).already ? skipped++ : added++; } });
  if (req.body.restore) { // undo of a removal: restore note and board position
    const { refId, note, sectionId, position, caption } = req.body.restore;
    const pr = await one('SELECT id FROM project_refs WHERE project_id = ? AND ref_id = ?', p.id, refId);
    if (pr) { await run('UPDATE project_refs SET note = ? WHERE id = ?', text(note, 4000), pr.id); if (sectionId && await one('SELECT 1 FROM sections WHERE id = ? AND project_id = ?', sectionId, p.id)) await run('INSERT OR REPLACE INTO board_items (project_ref_id, section_id, position, caption) VALUES (?,?,?,?)', pr.id, sectionId, Number(position) || 0, text(caption, 300)); }
  }
  res.json({ added, skipped, state: await projectState(p) });
}));
app.patch('/api/projects/:pid/refs/:rid', wrap(async (req, res) => {
  const p = await project(req);
  const pr = await one('SELECT id FROM project_refs WHERE project_id = ? AND ref_id = ?', p.id, req.params.rid); if (!pr) bad('Not in this project.', 404);
  if (req.body.note !== undefined) await run('UPDATE project_refs SET note = ? WHERE id = ?', text(req.body.note, 4000), pr.id);
  res.json({ ok: true });
}));
app.delete('/api/projects/:pid/refs/:rid', wrap(async (req, res) => {
  const p = await project(req);
  const pr = await one('SELECT pr.*, bi.section_id, bi.position, bi.caption FROM project_refs pr LEFT JOIN board_items bi ON bi.project_ref_id = pr.id WHERE pr.project_id = ? AND pr.ref_id = ?', p.id, req.params.rid);
  if (!pr) bad('Not in this project.', 404);
  await deleteProjectRef(pr.id); await touch(p.id);
  res.json({ removed: { refId: req.params.rid, note: pr.note, sectionId: pr.section_id, position: pr.position, caption: pr.caption }, state: await projectState(p) });
}));
async function cleanupOrphans(uid) {
  // Remove uploads no longer used by any project or collection.
  const orphans = await all(`SELECT * FROM refs r WHERE r.user_id = ? AND NOT EXISTS (SELECT 1 FROM project_refs WHERE ref_id = r.id) AND NOT EXISTS (SELECT 1 FROM collection_refs WHERE ref_id = r.id) AND r.created_at < ?`, uid, now() - 60e3);
  for (const r of orphans) {
    await deleteRef(r.id);
    if (r.source === 'upload') await removeFiles(r);
  }
}

// ---------- collections ----------
app.get('/api/collections', wrap(async (req, res) => {
  const cs = await all('SELECT * FROM collections WHERE user_id = ? ORDER BY updated_at DESC', req.user.id);
  res.json({ collections: await Promise.all(cs.map(async c => { const refs = await all('SELECT r.* FROM collection_refs cr JOIN refs r ON r.id = cr.ref_id WHERE cr.collection_id = ? ORDER BY cr.created_at DESC', c.id); return { id: c.id, name: c.name, description: c.description, count: refs.length, cover: refs.slice(0, 4).map(r => refView(r).thumb), updatedAt: c.updated_at }; })) });
}));
app.post('/api/collections', wrap(async (req, res) => {
  const name = text(req.body.name, 80); if (!name) bad('Name your collection.');
  const cid = id('c_'); await run('INSERT INTO collections (id, user_id, name, description, created_at, updated_at) VALUES (?,?,?,?,?,?)', cid, req.user.id, name, text(req.body.description, 500), now(), now());
  res.status(201).json({ collection: { id: cid, name } });
}));
app.get('/api/collections/:cid', wrap(async (req, res) => {
  const c = await ownCollection(req, req.params.cid);
  const refs = await all('SELECT r.* FROM collection_refs cr JOIN refs r ON r.id = cr.ref_id WHERE cr.collection_id = ? ORDER BY cr.created_at DESC', c.id);
  res.json({ collection: { id: c.id, name: c.name, description: c.description }, refs: refs.map(r => refView(r)) });
}));
app.patch('/api/collections/:cid', wrap(async (req, res) => {
  const c = await ownCollection(req, req.params.cid);
  const name = req.body.name !== undefined ? text(req.body.name, 80) : c.name; if (!name) bad('Name your collection.');
  await run('UPDATE collections SET name = ?, description = ?, updated_at = ? WHERE id = ?', name, req.body.description !== undefined ? text(req.body.description, 500) : c.description, now(), c.id);
  res.json({ ok: true });
}));
app.delete('/api/collections/:cid', wrap(async (req, res) => { const c = await ownCollection(req, req.params.cid); await deleteCollection(c.id); await cleanupOrphans(req.user.id); res.json({ ok: true }); }));
app.post('/api/collections/:cid/refs', wrap(async (req, res) => {
  const c = await ownCollection(req, req.params.cid); let added = 0, skipped = 0;
  await tx(async () => { for (const rid of (req.body.refIds || []).slice(0, 200)) { await ownRef(req, rid); (await linkRef(req.user.id, rid, { collectionId: c.id })).already ? skipped++ : added++; } });
  res.json({ added, skipped });
}));
app.delete('/api/collections/:cid/refs/:rid', wrap(async (req, res) => { const c = await ownCollection(req, req.params.cid); await run('DELETE FROM collection_refs WHERE collection_id = ? AND ref_id = ?', c.id, req.params.rid); res.json({ ok: true }); }));

// ---------- moodboard ----------
const prOf = (pid, rid) => one('SELECT id FROM project_refs WHERE project_id = ? AND ref_id = ?', pid, rid);
app.post('/api/projects/:pid/sections', wrap(async (req, res) => {
  const p = await project(req); const name = text(req.body.name, 60) || 'New section';
  const pos = ((await one('SELECT MAX(position) m FROM sections WHERE project_id = ?', p.id))?.m ?? -1) + 1;
  const sid = id('s_'); await run('INSERT INTO sections (id, project_id, name, position) VALUES (?,?,?,?)', sid, p.id, name, pos); await touch(p.id);
  res.json({ sectionId: sid, state: await projectState(p) });
}));
app.patch('/api/projects/:pid/sections/:sid', wrap(async (req, res) => {
  const p = await project(req); const s = await one('SELECT * FROM sections WHERE id = ? AND project_id = ?', req.params.sid, p.id); if (!s) bad('Section not found.', 404);
  await run('UPDATE sections SET name = ?, note = ? WHERE id = ?', req.body.name !== undefined ? (text(req.body.name, 60) || s.name) : s.name, req.body.note !== undefined ? text(req.body.note, 1000) : s.note, s.id);
  res.json({ state: await projectState(p) });
}));
app.delete('/api/projects/:pid/sections/:sid', wrap(async (req, res) => {
  const p = await project(req); const s = await one('SELECT * FROM sections WHERE id = ? AND project_id = ?', req.params.sid, p.id); if (!s) bad('Section not found.', 404);
  const items = await all('SELECT pr.ref_id, bi.position, bi.caption FROM board_items bi JOIN project_refs pr ON pr.id = bi.project_ref_id WHERE bi.section_id = ? ORDER BY bi.position', s.id);
  await deleteSection(s.id);
  res.json({ removed: { name: s.name, note: s.note, position: s.position, items }, state: await projectState(p) });
}));
app.post('/api/projects/:pid/sections/restore', wrap(async (req, res) => {
  const p = await project(req); const r = req.body || {};
  await tx(async () => {
    const sid = id('s_'); await run('INSERT INTO sections (id, project_id, name, note, position) VALUES (?,?,?,?,?)', sid, p.id, text(r.name, 60) || 'Section', text(r.note, 1000), Number(r.position) || 0);
    let i = 0; for (const it of r.items || []) { const pr = await prOf(p.id, it.ref_id); if (pr) await run('INSERT OR REPLACE INTO board_items (project_ref_id, section_id, position, caption) VALUES (?,?,?,?)', pr.id, sid, i, text(it.caption, 300)); i++; }
  });
  res.json({ state: await projectState(p) });
}));
// Move a reference to a section (at index) or back to the tray (sectionId null).
app.post('/api/projects/:pid/board/move', wrap(async (req, res) => {
  const p = await project(req); const pr = await prOf(p.id, req.body.refId); if (!pr) bad('Not in this project.', 404);
  await tx(async () => {
    const cur = await one('SELECT * FROM board_items WHERE project_ref_id = ?', pr.id);
    if (!req.body.sectionId) { await run('DELETE FROM board_items WHERE project_ref_id = ?', pr.id); return; }
    const s = await one('SELECT id FROM sections WHERE id = ? AND project_id = ?', req.body.sectionId, p.id); if (!s) bad('Section not found.', 404);
    const ids = (await all('SELECT project_ref_id FROM board_items WHERE section_id = ? AND project_ref_id != ? ORDER BY position', s.id, pr.id)).map(x => x.project_ref_id);
    const idx = Math.max(0, Math.min(ids.length, req.body.index ?? ids.length)); ids.splice(idx, 0, pr.id);
    await run('DELETE FROM board_items WHERE project_ref_id = ?', pr.id);
    await run('INSERT INTO board_items (project_ref_id, section_id, position, caption) VALUES (?,?,?,?)', pr.id, s.id, idx, cur?.caption || '');
    for (const [i, x] of ids.entries()) await run('UPDATE board_items SET position = ? WHERE project_ref_id = ?', i, x);
  });
  await touch(p.id); res.json({ state: await projectState(p) });
}));
app.patch('/api/projects/:pid/board/items/:rid', wrap(async (req, res) => {
  const p = await project(req); const pr = await prOf(p.id, req.params.rid); if (!pr) bad('Not in this project.', 404);
  await run('UPDATE board_items SET caption = ? WHERE project_ref_id = ?', text(req.body.caption, 300), pr.id); res.json({ state: await projectState(p) });
}));
app.post('/api/projects/:pid/group', wrap(async (req, res) => {
  const p = await project(req); requireAIConsent(req);
  const rows = (await projectRefs(p.id)).filter(r => !r.section_id && r.available);
  if (rows.length < 2) bad('Add at least two references that are not on the board yet.');
  try {
    const sections = await ai.groupReferences(json(p.brief, {}), await aiRefs(rows));
    res.json({ sections, engine: ai.engineName() });
  } catch (e) { bad(e.message || 'Couldn\'t group these right now.', 502); }
}));
app.post('/api/projects/:pid/group/apply', wrap(async (req, res) => {
  const p = await project(req);
  await tx(async () => {
    let pos = ((await one('SELECT MAX(position) m FROM sections WHERE project_id = ?', p.id))?.m ?? -1) + 1;
    for (const s of (req.body.sections || []).slice(0, 12)) {
      const sid = id('s_'); await run('INSERT INTO sections (id, project_id, name, position) VALUES (?,?,?,?)', sid, p.id, text(s.name, 60) || 'Section', pos++);
      let i = 0; for (const rid of s.refIds || []) { const pr = await prOf(p.id, rid); if (pr && !(await one('SELECT 1 FROM board_items WHERE project_ref_id = ?', pr.id))) await run('INSERT INTO board_items (project_ref_id, section_id, position) VALUES (?,?,?)', pr.id, sid, i++); }
    }
  });
  await touch(p.id); res.json({ state: await projectState(p) });
}));

// ---------- AI insights & creative direction (background jobs, see jobs.js) ----------
// Reference images for the AI engine. Preparing them is capped at 20 s so the AI request keeps its time budget;
// an image that isn't ready in time is described by its title, tags and colours only.
async function aiRefs(rows) {
  const avail = rows.filter(r => r.available);
  const withImage = Promise.all(avail.map(async r => ({ thumbPath: null, ...(await refThumbPath(r).catch(() => ({}))) })));
  const timeout = new Promise(resolve => setTimeout(() => resolve(null), 20e3).unref?.());
  const imgs = (await Promise.race([withImage, timeout])) || avail.map(() => ({}));
  return avail.map((r, i) => ({ id: r.id, title: r.title, tags: json(r.tags, []), colors: json(r.colors, []), ...imgs[i] }));
}
function saveOutput(jid, pid, kind, snapshot, body, sourceId) {
  return tx(async () => {
    await claimJob(jid); // throws (and saves nothing) if the job already timed out or failed
    const hasCurrent = await one("SELECT id FROM ai_outputs WHERE project_id = ? AND kind = ? AND status = 'current'", pid, kind);
    // Insights: the first set becomes current directly. Direction: always a draft until accepted (the user decides; AI proposes).
    const status = kind === 'insights' && !hasCurrent ? 'current' : 'draft';
    await run("DELETE FROM ai_outputs WHERE project_id = ? AND kind = ? AND status = 'draft'", pid, kind);
    const oid = id('o_');
    await run('INSERT INTO ai_outputs (id, project_id, kind, status, snapshot, body, engine, source_id, created_at, accepted_at) VALUES (?,?,?,?,?,?,?,?,?,?)', oid, pid, kind, status, JSON.stringify(snapshot), JSON.stringify(body), ai.engineName(), sourceId || null, now(), status === 'current' ? now() : null);
    return oid;
  });
}
async function launch(res, p, kind, work) {
  const j = await startJob(p.id, kind, work);
  if (j.busy) bad('This is already being generated.', 409);
  res.status(202).json({ jobId: j.jid });
}
app.post('/api/projects/:pid/insights/generate', wrap(async (req, res) => {
  const p = await project(req); requireAIConsent(req);
  const rows = await projectRefs(p.id);
  const subset = Array.isArray(req.body.refIds) && req.body.refIds.length ? new Set(req.body.refIds) : null;
  const use = usable(rows).filter(r => !subset || subset.has(r.id));
  if (use.length < config.threshold) bad(`ATLAS needs at least ${config.threshold} usable references. You have ${use.length}.`, 422, { blocked: true });
  const snap = snapshotOf(p, rows);
  await launch(res, p, 'insights', async (jid) => {
    const body = await ai.generateInsights(json(p.brief, {}), await aiRefs(use));
    await saveOutput(jid, p.id, 'insights', snap, body);
  });
}));
app.post('/api/projects/:pid/direction/generate', wrap(async (req, res) => {
  const p = await project(req); requireAIConsent(req);
  const ins = await one("SELECT * FROM ai_outputs WHERE project_id = ? AND kind = 'insights' AND status = 'current'", p.id);
  if (!ins) bad('Generate insights first. The direction is built from your accepted insights.', 422);
  const insights = json(ins.body, {});
  if (!insights.ideas?.some(i => !i.dismissed)) bad('Keep at least one insight to build a direction from.', 422);
  const rows = await projectRefs(p.id); const snap = snapshotOf(p, rows);
  await launch(res, p, 'direction', async (jid) => {
    const body = await ai.generateDirection(json(p.brief, {}), insights, await aiRefs(rows));
    await saveOutput(jid, p.id, 'direction', snap, body, ins.id);
  });
}));
app.get('/api/jobs/:jid', wrap(async (req, res) => {
  const q = () => one('SELECT j.* FROM jobs j JOIN projects p ON p.id = j.project_id WHERE j.id = ? AND p.user_id = ?', req.params.jid, req.user.id);
  let j = await q();
  if (!j) bad('Not found.', 404);
  if (j.status === 'running') { await expireStaleJobs('id = ?', j.id); j = await q(); }
  res.json({ job: { id: j.id, kind: j.kind, status: j.status, error: j.error } });
}));
async function outputFor(p, kind, oid) { const o = await one('SELECT * FROM ai_outputs WHERE id = ? AND project_id = ? AND kind = ?', oid, p.id, kind); if (!o) bad('Version not found.', 404); return o; }
app.post('/api/projects/:pid/:kind(insights|direction)/:oid/accept', wrap(async (req, res) => {
  const p = await project(req); const kind = req.params.kind; const draft = await outputFor(p, kind, req.params.oid);
  if (draft.status !== 'draft') bad('Only a draft can be accepted.');
  await tx(async () => {
    const cur = await one("SELECT * FROM ai_outputs WHERE project_id = ? AND kind = ? AND status = 'current'", p.id, kind);
    let body = json(draft.body, {});
    if (cur) {
      const cb = json(cur.body, {}); const keep = new Set(req.body.keep || []);
      if (kind === 'insights') body.ideas = [...cb.ideas.filter(i => keep.has(i.id)).map(i => ({ ...i, id: 'k' + i.id })), ...body.ideas];
      else for (const k of ai.DIRECTION_SECTIONS) if (keep.has(k)) { body[k] = cb[k]; body.edited = { ...(body.edited || {}), [k]: cb.edited?.[k] || false }; body.kept = [...(body.kept || []), k]; }
      await run("DELETE FROM ai_outputs WHERE project_id = ? AND kind = ? AND status = 'previous'", p.id, kind);
      await run("UPDATE ai_outputs SET status = 'previous' WHERE id = ?", cur.id);
    }
    await run("UPDATE ai_outputs SET status = 'current', body = ?, accepted_at = ? WHERE id = ?", JSON.stringify(body), now(), draft.id);
  });
  await touch(p.id); res.json(await projectState(p));
}));
app.post('/api/projects/:pid/:kind(insights|direction)/:oid/discard', wrap(async (req, res) => {
  const p = await project(req); const o = await outputFor(p, req.params.kind, req.params.oid);
  if (o.status !== 'draft') bad('Only a draft can be discarded.');
  await run('DELETE FROM ai_outputs WHERE id = ?', o.id); res.json(await projectState(p));
}));
app.post('/api/projects/:pid/:kind(insights|direction)/:oid/restore', wrap(async (req, res) => {
  // Make a previous version current again (the current one becomes previous).
  const p = await project(req); const kind = req.params.kind; const o = await outputFor(p, kind, req.params.oid);
  if (o.status !== 'previous') bad('Only a previous version can be restored.');
  await tx(async () => { await run("UPDATE ai_outputs SET status = 'previous' WHERE project_id = ? AND kind = ? AND status = 'current'", p.id, kind); await run("UPDATE ai_outputs SET status = 'current', accepted_at = ? WHERE id = ?", now(), o.id); });
  res.json(await projectState(p));
}));
app.patch('/api/projects/:pid/insights/current/ideas/:iid', wrap(async (req, res) => {
  const p = await project(req); const o = await one("SELECT * FROM ai_outputs WHERE project_id = ? AND kind = 'insights' AND status = 'current'", p.id); if (!o) bad('No insights yet.', 404);
  const b = json(o.body, {}); const it = b.ideas.find(i => i.id === req.params.iid); if (!it) bad('Insight not found.', 404);
  if (req.body.pinned !== undefined) it.pinned = !!req.body.pinned;
  if (req.body.dismissed !== undefined) it.dismissed = !!req.body.dismissed;
  if (req.body.title !== undefined) { it.title = text(req.body.title, 120) || it.title; it.edited = true; }
  if (req.body.body !== undefined) { it.body = text(req.body.body, 1000); it.edited = true; }
  await run('UPDATE ai_outputs SET body = ? WHERE id = ?', JSON.stringify(b), o.id); res.json(await projectState(p));
}));
app.patch('/api/projects/:pid/direction/current', wrap(async (req, res) => {
  const p = await project(req); const o = await one("SELECT * FROM ai_outputs WHERE project_id = ? AND kind = 'direction' AND status = 'current'", p.id); if (!o) bad('Accept a direction first.', 409);
  const b = json(o.body, {}); const k = req.body.section; if (!ai.DIRECTION_SECTIONS.includes(k)) bad('Unknown section.');
  const v = req.body.value;
  if (['summary', 'typography', 'imagery'].includes(k)) b[k] = text(v, 4000);
  else if (k === 'questions') b[k] = (Array.isArray(v) ? v : []).map(x => text(x, 300)).filter(Boolean).slice(0, 12);
  else if (k === 'themes') b[k] = (Array.isArray(v) ? v : []).slice(0, 8).map((t, i) => ({ title: text(t.title, 120), body: text(t.body, 1000), evidence: (b.themes[i]?.evidence || []) })).filter(t => t.title);
  else if (k === 'style') b[k] = { keywords: (v.keywords || []).map(x => text(x, 40)).filter(Boolean), do: (v.do || []).map(x => text(x, 200)).filter(Boolean), dont: (v.dont || []).map(x => text(x, 200)).filter(Boolean) };
  else if (k === 'palette') b[k] = (Array.isArray(v) ? v : []).filter(c => /^#[0-9a-f]{6}$/i.test(c.hex)).map(c => ({ hex: c.hex, name: text(c.name, 40), role: text(c.role, 40) })).slice(0, 8);
  b.edited = { ...(b.edited || {}), [k]: true };
  await run('UPDATE ai_outputs SET body = ? WHERE id = ?', JSON.stringify(b), o.id); await touch(p.id); res.json(await projectState(p));
}));
app.get('/api/projects/:pid/direction/export', wrap(async (req, res) => {
  const p = await project(req); const o = await one("SELECT * FROM ai_outputs WHERE project_id = ? AND kind = 'direction' AND status = 'current'", p.id); if (!o) bad('Accept a direction to export it.', 409);
  const b = json(o.body, {}); const rows = await projectRefs(p.id); const byId = new Map(rows.map(r => [r.id, r]));
  const ev = new Set(b.themes.flatMap(t => t.evidence));
  const credits = [...ev].map(i => byId.get(i)).filter(Boolean);
  const L = [];
  L.push(`# Creative direction: ${p.title}`, '', `> ${json(p.brief, {}).description || ''}`, '', '## Summary', '', b.summary, '', '## Visual themes', '');
  b.themes.forEach((t, i) => L.push(`${i + 1}. **${t.title}.** ${t.body}`));
  if (b.palette.length) { L.push('', '## Colour palette', ''); b.palette.forEach(c => L.push(`- ${c.name} \`${c.hex}\`${c.role ? ` (${c.role})` : ''}`)); }
  L.push('', '## Style', '', `Keywords: ${b.style.keywords.join(', ')}`, '', '**Do**', ...b.style.do.map(x => `- ${x}`), '', '**Don\'t**', ...b.style.dont.map(x => `- ${x}`));
  L.push('', '## Typography direction', '', b.typography, '', '## Imagery and texture', '', b.imagery, '', '## Open questions and next steps', '', ...b.questions.map(x => `- ${x}`));
  L.push('', '## Credits', '');
  const missing = [];
  credits.forEach(r => {
    if (r.source === 'upload') { if (r.credit_note) L.push(`- ${r.title || r.original_name}: ${r.credit_note} (uploaded)`); return; }
    if (!r.license) missing.push(r.title);
    L.push(`- "${r.title || 'Untitled'}"${r.creator ? ` by ${r.creator}` : ''}${r.license ? `, ${ov.licenseLabel(r.license, r.license_version)}` : ', licence not provided'}${r.landing_url ? ` (${r.landing_url})` : ''}. Via ${ov.PROVIDER.name}.`);
  });
  if (!credits.length) L.push('- No provider images were used as evidence.');
  if (req.query.check) return res.json({ missing, count: credits.length });
  const md = L.join('\n') + '\n';
  // ASCII slug of the title (non-Latin titles fall back to "atlas"), e.g. "a-premium-coffee-brand-direction.md"
  if (req.query.download) res.set('Content-Disposition', `attachment; filename="${p.title.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase().slice(0, 80) || 'atlas'}-direction.md"`);
  res.type('text/markdown').send(md);
}));

// ---------- errors & static ----------
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));
app.use((err, req, res, _next) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, ...(err.extra || {}) });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large.' });
  console.error(err);
  if (res.headersSent) return res.end();
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
});
// Static files. On Vercel, everything in public/ is served by Vercel's CDN before requests reach this app
// (npm run build copies GSAP and the Blob upload client into public/vendor/); these routes serve them locally.
const pub = path.join(root, 'public');
// GSAP's minified builds, served from this server (the CSP allows scripts from 'self' only). The files are versioned
// by the pinned package, so they can be cached longer than the app's own files. A missing file is a plain 404, never
// the app page (which the browser would try to run as a script).
app.use('/vendor/gsap', express.static(path.join(root, 'node_modules', 'gsap', 'dist'), { index: false, maxAge: config.production ? '7d' : 0 }),
  (req, res) => res.status(404).type('text/plain').send('Not found'));
app.use(express.static(pub, { index: false, maxAge: config.production ? '1h' : 0 }));
app.use('/vendor', (req, res) => res.status(404).type('text/plain').send('Not found'));
// Every other path is a page of the single-page app.
// (On Vercel the page is read once at start-up; this also tells Vercel to include the file in the function.)
const indexHtml = config.vercel ? fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8') : null;
app.get('*', (req, res) => (indexHtml ? res.type('html').send(indexHtml) : res.sendFile(path.join(pub, 'index.html'))));

export default app;
export { app };
