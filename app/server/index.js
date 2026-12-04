import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { config, root } from './config.js';
import { db, one, all, run, id, now, tx, json } from './db.js';
import { hashPassword, verifyPassword, createSession, destroySession, loadUser, requireUser, requireAppHeader, publicUser, limitAuth, newUserId } from './auth.js';
import * as ov from './provider.js';
import * as ai from './ai.js';
import { projectState, projectRefs, refView, refThumbPath, snapshotOf, usable, touch, ownProject } from './projects.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'self'" });
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use(loadUser);
app.use('/api', requireAppHeader);

// ---------- helpers ----------
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
class HttpError extends Error { constructor(status, msg, extra) { super(msg); this.status = status; this.extra = extra; } }
const bad = (msg, s = 400, extra) => { throw new HttpError(s, msg, extra); };
const text = (v, max = 2000) => String(v ?? '').trim().slice(0, max);
function project(req) { const p = ownProject(req.user, req.params.pid); if (!p) bad('This project isn\'t available.', 404); return p; }
function ownRef(req, rid) { const r = one('SELECT * FROM refs WHERE id = ? AND user_id = ?', rid, req.user.id); if (!r) bad('Reference not found.', 404); return r; }
function ownCollection(req, cid) { const c = one('SELECT * FROM collections WHERE id = ? AND user_id = ?', cid, req.user.id); if (!c) bad('Collection not found.', 404); return c; }
const titleFrom = (d) => { const t = d.replace(/^(i|we)\s+(want|need|would like)\s+to\s+(build|create|make|design)\s+/i, '').replace(/^(an?|the)\s+/i, '').trim(); return (t.charAt(0).toUpperCase() + t.slice(1)).slice(0, 80) || 'Untitled project'; };
function requireAIConsent(req) { if (ai.aiEnabled() && !req.user.ai_consent_at) bad('Please review how ATLAS uses AI first.', 409, { needConsent: true }); }

// ---------- auth ----------
app.get('/api/config', (req, res) => res.json({ ai: ai.engineName(), provider: ov.PROVIDER, threshold: config.threshold, uploadLimitMb: config.uploadLimitMb, allowSignup: config.allowSignup, categories: ov.CATEGORIES.map(({ id, name }) => ({ id, name })) }));
app.get('/api/health', (req, res) => { try { one('SELECT 1 AS ok'); res.json({ ok: true, ai: ai.engineName(), images: ov.PROVIDER.key }); } catch { res.status(503).json({ ok: false }); } });
app.get('/api/me', (req, res) => res.json({ user: publicUser(req.user) || null }));
app.post('/api/auth/signup', limitAuth, wrap(async (req, res) => {
  if (!config.allowSignup) bad('Sign-up is closed.', 403);
  const name = text(req.body.name, 80), email = text(req.body.email, 200).toLowerCase(), pw = String(req.body.password || '');
  if (!name) bad('Please enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad('Please enter a valid email address.');
  if (pw.length < 8) bad('Use at least 8 characters for your password.');
  if (one('SELECT id FROM users WHERE email = ?', email)) bad('That account already exists. Log in instead.', 409);
  const uid = newUserId();
  run('INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?,?,?,?,?)', uid, email, name, await hashPassword(pw), now());
  createSession(res, uid);
  res.status(201).json({ user: publicUser(one('SELECT * FROM users WHERE id = ?', uid)) });
}));
app.post('/api/auth/login', limitAuth, wrap(async (req, res) => {
  const u = one('SELECT * FROM users WHERE email = ?', text(req.body.email, 200).toLowerCase());
  if (!u || !(await verifyPassword(String(req.body.password || ''), u.password_hash))) bad('That email and password don\'t match.', 401);
  createSession(res, u.id);
  res.json({ user: publicUser(u) });
}));
app.post('/api/auth/logout', (req, res) => { destroySession(req, res); res.json({ ok: true }); });

app.use('/api', (req, res, next) => (req.path.startsWith('/provider/thumb/') ? next() : requireUser(req, res, next)));

app.patch('/api/me', wrap(async (req, res) => {
  const u = req.user; const prefs = { ...json(u.prefs, {}), ...(req.body.prefs && typeof req.body.prefs === 'object' ? req.body.prefs : {}) };
  const name = req.body.name !== undefined ? text(req.body.name, 80) || u.name : u.name;
  run('UPDATE users SET name = ?, prefs = ? WHERE id = ?', name, JSON.stringify(prefs), u.id);
  if (req.body.newPassword) {
    if (!(await verifyPassword(String(req.body.currentPassword || ''), u.password_hash))) bad('Your current password is incorrect.');
    if (String(req.body.newPassword).length < 8) bad('Use at least 8 characters for your new password.');
    run('UPDATE users SET password_hash = ? WHERE id = ?', await hashPassword(String(req.body.newPassword)), u.id);
  }
  res.json({ user: publicUser(one('SELECT * FROM users WHERE id = ?', u.id)) });
}));
app.post('/api/me/ai-consent', (req, res) => {
  run('UPDATE users SET ai_consent_at = ? WHERE id = ?', req.body.accept ? now() : null, req.user.id);
  res.json({ user: publicUser(one('SELECT * FROM users WHERE id = ?', req.user.id)) });
});
app.delete('/api/me', wrap(async (req, res) => {
  if (!(await verifyPassword(String(req.body.password || ''), req.user.password_hash))) bad('Password incorrect.');
  const files = all('SELECT file_name, thumb_name FROM refs WHERE user_id = ? AND source = ?', req.user.id, 'upload');
  run('DELETE FROM users WHERE id = ?', req.user.id);
  files.forEach(f => { for (const [d, n] of [['uploads', f.file_name], ['thumbs', f.thumb_name]]) if (n) fs.rm(path.join(config.dataDir, d, n), { force: true }, () => {}); });
  destroySession(req, res); res.json({ ok: true });
}));

// ---------- projects ----------
app.get('/api/projects', (req, res) => {
  const rows = all('SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC', req.user.id);
  res.json({ projects: rows.map(p => {
    const refs = projectRefs(p.id);
    const has = (k, st) => !!one('SELECT 1 FROM ai_outputs WHERE project_id = ? AND kind = ? AND status = ?', p.id, k, st);
    return { id: p.id, title: p.title, brief: json(p.brief, {}), updatedAt: p.updated_at, createdAt: p.created_at,
      refCount: refs.length, usable: usable(refs).length, cover: refs.slice(0, 4).map(r => refView(r).thumb),
      hasInsights: has('insights', 'current'), hasDirection: has('direction', 'current'), directionDraft: has('direction', 'draft') };
  }) });
});
app.post('/api/projects', (req, res) => {
  const description = text(req.body.description, 1000);
  if (!description) bad('Tell us a little about what you\'re creating.');
  const pid = id('p_');
  run('INSERT INTO projects (id, user_id, title, brief, created_at, updated_at) VALUES (?,?,?,?,?,?)', pid, req.user.id, text(req.body.title, 80) || titleFrom(description), JSON.stringify({ description }), now(), now());
  res.status(201).json(projectState(one('SELECT * FROM projects WHERE id = ?', pid)));
});
app.get('/api/projects/:pid', (req, res) => res.json(projectState(project(req))));
app.patch('/api/projects/:pid', (req, res) => {
  const p = project(req);
  if (req.body.title !== undefined) { const t = text(req.body.title, 80); if (!t) bad('Project name can\'t be empty.'); run('UPDATE projects SET title = ? WHERE id = ?', t, p.id); }
  if (req.body.brief) {
    const old = json(p.brief, {}); const b = {};
    for (const k of ['description', 'audience', 'mood', 'avoid', 'industry']) b[k] = req.body.brief[k] !== undefined ? text(req.body.brief[k], 1000) : (old[k] || '');
    if (!b.description) bad('The brief needs a description.');
    const changed = JSON.stringify(b) !== JSON.stringify({ description: old.description || '', audience: old.audience || '', mood: old.mood || '', avoid: old.avoid || '', industry: old.industry || '' });
    if (changed) run('UPDATE projects SET brief = ?, brief_rev = brief_rev + 1 WHERE id = ?', JSON.stringify(b), p.id);
  }
  touch(p.id);
  res.json(projectState(project(req)));
});
app.delete('/api/projects/:pid', (req, res) => { const p = project(req); run('DELETE FROM projects WHERE id = ?', p.id); cleanupOrphans(req.user.id); res.json({ ok: true }); });

// ---------- suggested searches (AI, validated against the provider) ----------
app.post('/api/projects/:pid/suggestions', wrap(async (req, res) => {
  const p = project(req); requireAIConsent(req);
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
  run('UPDATE projects SET suggestions = ? WHERE id = ?', JSON.stringify(s), p.id);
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
    const mine = new Map(all('SELECT id, provider_id FROM refs WHERE user_id = ? AND provider = ?', req.user.id, ov.PROVIDER.key).map(x => [x.provider_id, x.id]));
    const inProject = req.query.project ? new Set(all('SELECT ref_id FROM project_refs pr JOIN projects p ON p.id = pr.project_id WHERE p.id = ? AND p.user_id = ?', req.query.project, req.user.id).map(x => x.ref_id)) : null;
    r.results = r.results.map(x => { const rid = mine.get(x.providerId); return { ...x, refId: rid || null, savedHere: !!(rid && inProject?.has(rid)), savedAnywhere: !!rid }; });
    res.json(r);
  } catch (e) { providerError(res, e); }
}));
app.get('/api/provider/thumb/:pid', wrap(async (req, res) => {
  try { const t = await ov.thumbnail(req.params.pid); res.set('Cache-Control', 'public, max-age=604800').type(t.type).sendFile(t.file); }
  catch (e) {
    if (e instanceof ov.ProviderError) {
      if (e.kind === 'gone') run('UPDATE refs SET available = 0 WHERE provider = ? AND provider_id = ?', ov.PROVIDER.key, req.params.pid);
      return res.status(e.kind === 'gone' ? 404 : 503).end();
    }
    throw e;
  }
}));
app.get('/api/explore/categories', (req, res) => res.json({ categories: ov.CATEGORIES }));

// ---------- workspace search ----------
app.get('/api/search/workspace', (req, res) => {
  const q = text(req.query.q, 200); if (!q) return res.json({ projects: [], collections: [], refs: [] });
  const like = `%${q.replace(/[%_]/g, '')}%`;
  const projects = all('SELECT * FROM projects WHERE user_id = ? AND (title LIKE ? OR brief LIKE ?) ORDER BY updated_at DESC LIMIT 50', req.user.id, like, like)
    .map(p => ({ id: p.id, title: p.title, brief: json(p.brief, {}).description, updatedAt: p.updated_at }));
  const collections = all('SELECT c.*, (SELECT COUNT(*) FROM collection_refs cr WHERE cr.collection_id = c.id) n FROM collections c WHERE user_id = ? AND (name LIKE ? OR description LIKE ?) LIMIT 50', req.user.id, like, like)
    .map(c => ({ id: c.id, name: c.name, count: c.n }));
  const refs = all(`SELECT DISTINCT r.* FROM refs r LEFT JOIN project_refs pr ON pr.ref_id = r.id
    WHERE r.user_id = ? AND (r.title LIKE ? OR r.creator LIKE ? OR r.original_name LIKE ? OR r.credit_note LIKE ? OR r.tags LIKE ? OR pr.note LIKE ?) LIMIT 60`, req.user.id, like, like, like, like, like, like)
    .map(r => refView(r, { usedIn: usedIn(req.user.id, r.id) }));
  res.json({ projects, collections, refs });
});
function usedIn(uid, rid) {
  return {
    projects: all('SELECT p.id, p.title FROM project_refs pr JOIN projects p ON p.id = pr.project_id WHERE pr.ref_id = ? AND p.user_id = ?', rid, uid),
    collections: all('SELECT c.id, c.name FROM collection_refs cr JOIN collections c ON c.id = cr.collection_id WHERE cr.ref_id = ? AND c.user_id = ?', rid, uid),
  };
}

// ---------- references ----------
function linkRef(uid, rid, dest) {
  if (dest.projectId) {
    const p = one('SELECT id FROM projects WHERE id = ? AND user_id = ?', dest.projectId, uid); if (!p) bad('Project not found.', 404);
    if (one('SELECT 1 FROM project_refs WHERE project_id = ? AND ref_id = ?', p.id, rid)) return { already: true };
    run('INSERT INTO project_refs (id, project_id, ref_id, created_at) VALUES (?,?,?,?)', id('pr_'), p.id, rid, now()); touch(p.id);
  } else if (dest.collectionId) {
    const c = one('SELECT id FROM collections WHERE id = ? AND user_id = ?', dest.collectionId, uid); if (!c) bad('Collection not found.', 404);
    if (one('SELECT 1 FROM collection_refs WHERE collection_id = ? AND ref_id = ?', c.id, rid)) return { already: true };
    run('INSERT INTO collection_refs (collection_id, ref_id, created_at) VALUES (?,?,?)', c.id, rid, now());
    run('UPDATE collections SET updated_at = ? WHERE id = ?', now(), c.id);
  } else bad('Choose where to save this.');
  return { already: false };
}
function resolveDest(req, body) {
  // Inline creation of a destination (New project / New collection) from the picker.
  if (body.newProject) { const d = text(body.newProject, 1000); if (!d) bad('Name the new project.'); const pid = id('p_'); run('INSERT INTO projects (id, user_id, title, brief, created_at, updated_at) VALUES (?,?,?,?,?,?)', pid, req.user.id, titleFrom(d), JSON.stringify({ description: d }), now(), now()); return { projectId: pid, created: { type: 'project', id: pid, name: titleFrom(d) } }; }
  if (body.newCollection) { const n = text(body.newCollection, 80); if (!n) bad('Name the new collection.'); const cid = id('c_'); run('INSERT INTO collections (id, user_id, name, created_at, updated_at) VALUES (?,?,?,?,?)', cid, req.user.id, n, now(), now()); return { collectionId: cid, created: { type: 'collection', id: cid, name: n } }; }
  return { projectId: body.projectId, collectionId: body.collectionId };
}
const destName = (d) => d.projectId ? one('SELECT title FROM projects WHERE id = ?', d.projectId)?.title : one('SELECT name FROM collections WHERE id = ?', d.collectionId)?.name;

app.post('/api/refs/provider', wrap(async (req, res) => {
  const pid = text(req.body.providerId, 100); if (!pid) bad('Missing image.');
  let meta;
  try { meta = await ov.detail(pid); } catch { meta = req.body.fallback ? ov.normalise({ ...req.body.fallback, id: pid }) : null; }
  if (!meta) bad('That image couldn\'t be saved right now. Try again.', 503);
  const result = tx(() => {
    const dest = resolveDest(req, req.body);
    let r = one('SELECT * FROM refs WHERE user_id = ? AND provider = ? AND provider_id = ?', req.user.id, ov.PROVIDER.key, pid);
    if (!r) {
      const rid = id('r_');
      run(`INSERT INTO refs (id, user_id, source, provider, provider_id, title, creator, creator_url, license, license_version, license_url, landing_url, image_url, width, height, tags, created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, rid, req.user.id, 'provider', ov.PROVIDER.key, pid, meta.title, meta.creator, meta.creatorUrl, meta.license, meta.licenseVersion, meta.licenseUrl, meta.landingUrl, meta.imageUrl, meta.width, meta.height, JSON.stringify(meta.tags || []), now());
      r = one('SELECT * FROM refs WHERE id = ?', rid);
    }
    const l = linkRef(req.user.id, r.id, dest);
    return { ref: refView(r), already: l.already, destination: { ...dest, name: destName(dest) }, created: dest.created || null };
  });
  ov.thumbnail(pid).catch(() => {}); // warm the cache for colour extraction and AI
  res.json(result);
}));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: config.uploadLimitMb * 1024 * 1024, files: 41 } });
const ALLOWED = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
function sniff(buf) {
  if (buf[0] === 0xff && buf[1] === 0xd8) return 'image/jpeg';
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'image/webp';
  if (buf.slice(0, 3).toString() === 'GIF') return 'image/gif';
  return null;
}
// One file per request keeps per-file progress, errors and retry simple on the client.
app.post('/api/refs/upload', (req, res, next) => upload.fields([{ name: 'file', maxCount: 1 }, { name: 'thumb', maxCount: 1 }])(req, res, (err) => {
  if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: `Too large. The limit is ${config.uploadLimitMb} MB.`, kind: 'too_large' });
  if (err) return next(err);
  next();
}), wrap(async (req, res) => {
  const prefs = json(req.user.prefs, {});
  if (!prefs.rightsConfirmedAt && req.body.rightsConfirmed !== '1') bad('Please confirm you have the right to use these images.', 409, { needRights: true });
  if (!prefs.rightsConfirmedAt) run('UPDATE users SET prefs = ? WHERE id = ?', JSON.stringify({ ...prefs, rightsConfirmedAt: now() }), req.user.id);
  const f = req.files?.file?.[0]; if (!f) bad('No file received.');
  const type = sniff(f.buffer);
  if (!type || !ALLOWED[type]) return res.status(415).json({ error: 'Unsupported format. Use JPG, PNG, WebP or GIF.', kind: 'unsupported' });
  const hash = crypto.createHash('sha256').update(f.buffer).digest('hex');
  const colors = json(req.body.colors, []).filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 6);
  const out = tx(() => {
    const dest = resolveDest(req, req.body);
    let r = one('SELECT * FROM refs WHERE user_id = ? AND content_hash = ?', req.user.id, hash), duplicate = !!r;
    if (!r) {
      const rid = id('r_'); const fname = `${rid}.${ALLOWED[type]}`;
      fs.writeFileSync(path.join(config.dataDir, 'uploads', fname), f.buffer);
      let tname = null; const t = req.files?.thumb?.[0];
      if (t && sniff(t.buffer) === 'image/jpeg' && t.size < 2e6) { tname = `${rid}.jpg`; fs.writeFileSync(path.join(config.dataDir, 'thumbs', tname), t.buffer); }
      run(`INSERT INTO refs (id, user_id, source, title, original_name, file_name, thumb_name, mime, content_hash, colors, width, height, credit_note, created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, rid, req.user.id, 'upload', text(f.originalname, 200).replace(/\.[a-z0-9]+$/i, ''), text(f.originalname, 200), fname, tname, type, hash, JSON.stringify(colors), Number(req.body.width) || null, Number(req.body.height) || null, text(req.body.credit, 300), now());
      r = one('SELECT * FROM refs WHERE id = ?', rid);
    }
    const l = linkRef(req.user.id, r.id, dest);
    return { ref: refView(r), duplicate, already: l.already, destination: { ...dest, name: destName(dest) }, created: dest.created || null };
  });
  res.status(201).json(out);
}));
function sendUpload(req, res, kind) {
  const r = ownRef(req, req.params.rid); if (r.source !== 'upload') bad('Not an upload.', 404);
  const name = kind === 'thumb' && r.thumb_name ? r.thumb_name : r.file_name;
  const f = path.join(config.dataDir, kind === 'thumb' && r.thumb_name ? 'thumbs' : 'uploads', name);
  if (!fs.existsSync(f)) return res.status(404).end();
  res.set('Cache-Control', 'private, max-age=86400').type(kind === 'thumb' && r.thumb_name ? 'image/jpeg' : r.mime).sendFile(f);
}
app.get('/api/refs/:rid/file', (req, res) => sendUpload(req, res, 'file'));
app.get('/api/refs/:rid/thumb', (req, res) => sendUpload(req, res, 'thumb'));
app.get('/api/refs/:rid', (req, res) => { const r = ownRef(req, req.params.rid); res.json({ ref: refView(r, { usedIn: usedIn(req.user.id, r.id) }) }); });
app.patch('/api/refs/:rid', (req, res) => {
  const r = ownRef(req, req.params.rid);
  if (Array.isArray(req.body.colors)) run('UPDATE refs SET colors = ? WHERE id = ?', JSON.stringify(req.body.colors.filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 6)), r.id);
  if (req.body.creditNote !== undefined && r.source === 'upload') run('UPDATE refs SET credit_note = ? WHERE id = ?', text(req.body.creditNote, 300), r.id);
  if (req.body.unavailable === true && r.source === 'provider') run('UPDATE refs SET available = 0 WHERE id = ?', r.id);
  res.json({ ref: refView(one('SELECT * FROM refs WHERE id = ?', r.id)) });
});
app.post('/api/projects/:pid/refs', (req, res) => {
  const p = project(req); const ids = (req.body.refIds || []).slice(0, 200); let added = 0, skipped = 0;
  tx(() => ids.forEach(rid => { ownRef(req, rid); linkRef(req.user.id, rid, { projectId: p.id }).already ? skipped++ : added++; }));
  if (req.body.restore) { // undo of a removal: restore note and board position
    const { refId, note, sectionId, position, caption } = req.body.restore;
    const pr = one('SELECT id FROM project_refs WHERE project_id = ? AND ref_id = ?', p.id, refId);
    if (pr) { run('UPDATE project_refs SET note = ? WHERE id = ?', text(note, 4000), pr.id); if (sectionId && one('SELECT 1 FROM sections WHERE id = ? AND project_id = ?', sectionId, p.id)) run('INSERT OR REPLACE INTO board_items (project_ref_id, section_id, position, caption) VALUES (?,?,?,?)', pr.id, sectionId, Number(position) || 0, text(caption, 300)); }
  }
  res.json({ added, skipped, state: projectState(p) });
});
app.patch('/api/projects/:pid/refs/:rid', (req, res) => {
  const p = project(req);
  const pr = one('SELECT id FROM project_refs WHERE project_id = ? AND ref_id = ?', p.id, req.params.rid); if (!pr) bad('Not in this project.', 404);
  if (req.body.note !== undefined) run('UPDATE project_refs SET note = ? WHERE id = ?', text(req.body.note, 4000), pr.id);
  res.json({ ok: true });
});
app.delete('/api/projects/:pid/refs/:rid', (req, res) => {
  const p = project(req);
  const pr = one('SELECT pr.*, bi.section_id, bi.position, bi.caption FROM project_refs pr LEFT JOIN board_items bi ON bi.project_ref_id = pr.id WHERE pr.project_id = ? AND pr.ref_id = ?', p.id, req.params.rid);
  if (!pr) bad('Not in this project.', 404);
  run('DELETE FROM project_refs WHERE id = ?', pr.id); touch(p.id);
  res.json({ removed: { refId: req.params.rid, note: pr.note, sectionId: pr.section_id, position: pr.position, caption: pr.caption }, state: projectState(p) });
});
function cleanupOrphans(uid) {
  // Remove uploads no longer used by any project or collection.
  const orphans = all(`SELECT * FROM refs r WHERE r.user_id = ? AND NOT EXISTS (SELECT 1 FROM project_refs WHERE ref_id = r.id) AND NOT EXISTS (SELECT 1 FROM collection_refs WHERE ref_id = r.id) AND r.created_at < ?`, uid, now() - 60e3);
  for (const r of orphans) {
    run('DELETE FROM refs WHERE id = ?', r.id);
    if (r.source === 'upload') for (const [d, n] of [['uploads', r.file_name], ['thumbs', r.thumb_name]]) if (n) fs.rm(path.join(config.dataDir, d, n), { force: true }, () => {});
  }
}

// ---------- collections ----------
app.get('/api/collections', (req, res) => {
  const cs = all('SELECT * FROM collections WHERE user_id = ? ORDER BY updated_at DESC', req.user.id);
  res.json({ collections: cs.map(c => { const refs = all('SELECT r.* FROM collection_refs cr JOIN refs r ON r.id = cr.ref_id WHERE cr.collection_id = ? ORDER BY cr.created_at DESC', c.id); return { id: c.id, name: c.name, description: c.description, count: refs.length, cover: refs.slice(0, 4).map(r => refView(r).thumb), updatedAt: c.updated_at }; }) });
});
app.post('/api/collections', (req, res) => {
  const name = text(req.body.name, 80); if (!name) bad('Name your collection.');
  const cid = id('c_'); run('INSERT INTO collections (id, user_id, name, description, created_at, updated_at) VALUES (?,?,?,?,?,?)', cid, req.user.id, name, text(req.body.description, 500), now(), now());
  res.status(201).json({ collection: { id: cid, name } });
});
app.get('/api/collections/:cid', (req, res) => {
  const c = ownCollection(req, req.params.cid);
  const refs = all('SELECT r.* FROM collection_refs cr JOIN refs r ON r.id = cr.ref_id WHERE cr.collection_id = ? ORDER BY cr.created_at DESC', c.id);
  res.json({ collection: { id: c.id, name: c.name, description: c.description }, refs: refs.map(r => refView(r)) });
});
app.patch('/api/collections/:cid', (req, res) => {
  const c = ownCollection(req, req.params.cid);
  const name = req.body.name !== undefined ? text(req.body.name, 80) : c.name; if (!name) bad('Name your collection.');
  run('UPDATE collections SET name = ?, description = ?, updated_at = ? WHERE id = ?', name, req.body.description !== undefined ? text(req.body.description, 500) : c.description, now(), c.id);
  res.json({ ok: true });
});
app.delete('/api/collections/:cid', (req, res) => { const c = ownCollection(req, req.params.cid); run('DELETE FROM collections WHERE id = ?', c.id); cleanupOrphans(req.user.id); res.json({ ok: true }); });
app.post('/api/collections/:cid/refs', (req, res) => {
  const c = ownCollection(req, req.params.cid); let added = 0, skipped = 0;
  tx(() => (req.body.refIds || []).slice(0, 200).forEach(rid => { ownRef(req, rid); linkRef(req.user.id, rid, { collectionId: c.id }).already ? skipped++ : added++; }));
  res.json({ added, skipped });
});
app.delete('/api/collections/:cid/refs/:rid', (req, res) => { const c = ownCollection(req, req.params.cid); run('DELETE FROM collection_refs WHERE collection_id = ? AND ref_id = ?', c.id, req.params.rid); res.json({ ok: true }); });

// ---------- moodboard ----------
const prOf = (pid, rid) => one('SELECT id FROM project_refs WHERE project_id = ? AND ref_id = ?', pid, rid);
app.post('/api/projects/:pid/sections', (req, res) => {
  const p = project(req); const name = text(req.body.name, 60) || 'New section';
  const pos = (one('SELECT MAX(position) m FROM sections WHERE project_id = ?', p.id)?.m ?? -1) + 1;
  const sid = id('s_'); run('INSERT INTO sections (id, project_id, name, position) VALUES (?,?,?,?)', sid, p.id, name, pos); touch(p.id);
  res.json({ sectionId: sid, state: projectState(p) });
});
app.patch('/api/projects/:pid/sections/:sid', (req, res) => {
  const p = project(req); const s = one('SELECT * FROM sections WHERE id = ? AND project_id = ?', req.params.sid, p.id); if (!s) bad('Section not found.', 404);
  run('UPDATE sections SET name = ?, note = ? WHERE id = ?', req.body.name !== undefined ? (text(req.body.name, 60) || s.name) : s.name, req.body.note !== undefined ? text(req.body.note, 1000) : s.note, s.id);
  res.json({ state: projectState(p) });
});
app.delete('/api/projects/:pid/sections/:sid', (req, res) => {
  const p = project(req); const s = one('SELECT * FROM sections WHERE id = ? AND project_id = ?', req.params.sid, p.id); if (!s) bad('Section not found.', 404);
  const items = all('SELECT pr.ref_id, bi.position, bi.caption FROM board_items bi JOIN project_refs pr ON pr.id = bi.project_ref_id WHERE bi.section_id = ? ORDER BY bi.position', s.id);
  run('DELETE FROM sections WHERE id = ?', s.id);
  res.json({ removed: { name: s.name, note: s.note, position: s.position, items }, state: projectState(p) });
});
app.post('/api/projects/:pid/sections/restore', (req, res) => {
  const p = project(req); const r = req.body || {};
  tx(() => {
    const sid = id('s_'); run('INSERT INTO sections (id, project_id, name, note, position) VALUES (?,?,?,?,?)', sid, p.id, text(r.name, 60) || 'Section', text(r.note, 1000), Number(r.position) || 0);
    (r.items || []).forEach((it, i) => { const pr = prOf(p.id, it.ref_id); if (pr) run('INSERT OR REPLACE INTO board_items (project_ref_id, section_id, position, caption) VALUES (?,?,?,?)', pr.id, sid, i, text(it.caption, 300)); });
  });
  res.json({ state: projectState(p) });
});
// Move a reference to a section (at index) or back to the tray (sectionId null).
app.post('/api/projects/:pid/board/move', (req, res) => {
  const p = project(req); const pr = prOf(p.id, req.body.refId); if (!pr) bad('Not in this project.', 404);
  tx(() => {
    const cur = one('SELECT * FROM board_items WHERE project_ref_id = ?', pr.id);
    if (!req.body.sectionId) { run('DELETE FROM board_items WHERE project_ref_id = ?', pr.id); return; }
    const s = one('SELECT id FROM sections WHERE id = ? AND project_id = ?', req.body.sectionId, p.id); if (!s) bad('Section not found.', 404);
    const ids = all('SELECT project_ref_id FROM board_items WHERE section_id = ? AND project_ref_id != ? ORDER BY position', s.id, pr.id).map(x => x.project_ref_id);
    const idx = Math.max(0, Math.min(ids.length, req.body.index ?? ids.length)); ids.splice(idx, 0, pr.id);
    run('DELETE FROM board_items WHERE project_ref_id = ?', pr.id);
    run('INSERT INTO board_items (project_ref_id, section_id, position, caption) VALUES (?,?,?,?)', pr.id, s.id, idx, cur?.caption || '');
    ids.forEach((x, i) => run('UPDATE board_items SET position = ? WHERE project_ref_id = ?', i, x));
  });
  touch(p.id); res.json({ state: projectState(p) });
});
app.patch('/api/projects/:pid/board/items/:rid', (req, res) => {
  const p = project(req); const pr = prOf(p.id, req.params.rid); if (!pr) bad('Not in this project.', 404);
  run('UPDATE board_items SET caption = ? WHERE project_ref_id = ?', text(req.body.caption, 300), pr.id); res.json({ state: projectState(p) });
});
app.post('/api/projects/:pid/group', wrap(async (req, res) => {
  const p = project(req); requireAIConsent(req);
  const rows = projectRefs(p.id).filter(r => !r.section_id && r.available);
  if (rows.length < 2) bad('Add at least two references that are not on the board yet.');
  try {
    const sections = await ai.groupReferences(json(p.brief, {}), rows.map(r => ({ id: r.id, title: r.title, tags: json(r.tags, []), colors: json(r.colors, []), ...refThumbPath(r) })));
    res.json({ sections, engine: ai.engineName() });
  } catch (e) { bad(e.message || 'Couldn\'t group these right now.', 502); }
}));
app.post('/api/projects/:pid/group/apply', (req, res) => {
  const p = project(req);
  tx(() => {
    let pos = (one('SELECT MAX(position) m FROM sections WHERE project_id = ?', p.id)?.m ?? -1) + 1;
    for (const s of (req.body.sections || []).slice(0, 12)) {
      const sid = id('s_'); run('INSERT INTO sections (id, project_id, name, position) VALUES (?,?,?,?)', sid, p.id, text(s.name, 60) || 'Section', pos++);
      let i = 0; for (const rid of s.refIds || []) { const pr = prOf(p.id, rid); if (pr && !one('SELECT 1 FROM board_items WHERE project_ref_id = ?', pr.id)) run('INSERT INTO board_items (project_ref_id, section_id, position) VALUES (?,?,?)', pr.id, sid, i++); }
    }
  });
  touch(p.id); res.json({ state: projectState(p) });
});

// ---------- AI insights & creative direction (background jobs) ----------
function aiRefs(rows) { return rows.filter(r => r.available).map(r => ({ id: r.id, title: r.title, tags: json(r.tags, []), colors: json(r.colors, []), ...refThumbPath(r) })); }
async function warmThumbs(rows) { await Promise.all(rows.filter(r => r.source === 'provider' && r.available).map(r => ov.thumbnail(r.provider_id).catch(() => {}))); }
function startJob(p, kind, work) {
  if (one("SELECT 1 FROM jobs WHERE project_id = ? AND kind = ? AND status = 'running' AND created_at > ?", p.id, kind, now() - 10 * 60e3)) bad('This is already being generated.', 409);
  const jid = id('j_'); run('INSERT INTO jobs (id, project_id, kind, status, created_at) VALUES (?,?,?,?,?)', jid, p.id, kind, 'running', now());
  work().then(() => run("UPDATE jobs SET status = 'done', finished_at = ? WHERE id = ?", now(), jid))
    .catch(e => { console.error(`[job ${kind}]`, e.message); run("UPDATE jobs SET status = 'failed', error = ?, finished_at = ? WHERE id = ?", e.message || 'Something went wrong.', now(), jid); });
  return jid;
}
function saveOutput(pid, kind, snapshot, body, sourceId) {
  return tx(() => {
    const hasCurrent = one("SELECT id FROM ai_outputs WHERE project_id = ? AND kind = ? AND status = 'current'", pid, kind);
    // Insights: the first set becomes current directly. Direction: always a draft until accepted (the user decides; AI proposes).
    const status = kind === 'insights' && !hasCurrent ? 'current' : 'draft';
    run("DELETE FROM ai_outputs WHERE project_id = ? AND kind = ? AND status = 'draft'", pid, kind);
    const oid = id('o_');
    run('INSERT INTO ai_outputs (id, project_id, kind, status, snapshot, body, engine, source_id, created_at, accepted_at) VALUES (?,?,?,?,?,?,?,?,?,?)', oid, pid, kind, status, JSON.stringify(snapshot), JSON.stringify(body), ai.engineName(), sourceId || null, now(), status === 'current' ? now() : null);
    return oid;
  });
}
app.post('/api/projects/:pid/insights/generate', wrap(async (req, res) => {
  const p = project(req); requireAIConsent(req);
  let rows = projectRefs(p.id);
  const subset = Array.isArray(req.body.refIds) && req.body.refIds.length ? new Set(req.body.refIds) : null;
  const use = usable(rows).filter(r => !subset || subset.has(r.id));
  if (use.length < config.threshold) bad(`ATLAS needs at least ${config.threshold} usable references. You have ${use.length}.`, 422, { blocked: true });
  const snap = snapshotOf(p, rows);
  const jid = startJob(p, 'insights', async () => {
    await warmThumbs(use);
    const body = await ai.generateInsights(json(p.brief, {}), aiRefs(use));
    saveOutput(p.id, 'insights', snap, body);
  });
  res.status(202).json({ jobId: jid });
}));
app.post('/api/projects/:pid/direction/generate', wrap(async (req, res) => {
  const p = project(req); requireAIConsent(req);
  const ins = one("SELECT * FROM ai_outputs WHERE project_id = ? AND kind = 'insights' AND status = 'current'", p.id);
  if (!ins) bad('Generate insights first. The direction is built from your accepted insights.', 422);
  const insights = json(ins.body, {});
  if (!insights.ideas?.some(i => !i.dismissed)) bad('Keep at least one insight to build a direction from.', 422);
  const rows = projectRefs(p.id); const snap = snapshotOf(p, rows);
  const jid = startJob(p, 'direction', async () => {
    const body = await ai.generateDirection(json(p.brief, {}), insights, aiRefs(rows));
    saveOutput(p.id, 'direction', snap, body, ins.id);
  });
  res.status(202).json({ jobId: jid });
}));
app.get('/api/jobs/:jid', (req, res) => {
  const j = one('SELECT j.* FROM jobs j JOIN projects p ON p.id = j.project_id WHERE j.id = ? AND p.user_id = ?', req.params.jid, req.user.id);
  if (!j) bad('Not found.', 404);
  res.json({ job: { id: j.id, kind: j.kind, status: j.status, error: j.error } });
});
function outputFor(p, kind, oid) { const o = one('SELECT * FROM ai_outputs WHERE id = ? AND project_id = ? AND kind = ?', oid, p.id, kind); if (!o) bad('Version not found.', 404); return o; }
app.post('/api/projects/:pid/:kind(insights|direction)/:oid/accept', (req, res) => {
  const p = project(req); const kind = req.params.kind; const draft = outputFor(p, kind, req.params.oid);
  if (draft.status !== 'draft') bad('Only a draft can be accepted.');
  tx(() => {
    const cur = one("SELECT * FROM ai_outputs WHERE project_id = ? AND kind = ? AND status = 'current'", p.id, kind);
    let body = json(draft.body, {});
    if (cur) {
      const cb = json(cur.body, {}); const keep = new Set(req.body.keep || []);
      if (kind === 'insights') body.ideas = [...cb.ideas.filter(i => keep.has(i.id)).map(i => ({ ...i, id: 'k' + i.id })), ...body.ideas];
      else for (const k of ai.DIRECTION_SECTIONS) if (keep.has(k)) { body[k] = cb[k]; body.edited = { ...(body.edited || {}), [k]: cb.edited?.[k] || false }; body.kept = [...(body.kept || []), k]; }
      run("DELETE FROM ai_outputs WHERE project_id = ? AND kind = ? AND status = 'previous'", p.id, kind);
      run("UPDATE ai_outputs SET status = 'previous' WHERE id = ?", cur.id);
    }
    run("UPDATE ai_outputs SET status = 'current', body = ?, accepted_at = ? WHERE id = ?", JSON.stringify(body), now(), draft.id);
  });
  touch(p.id); res.json(projectState(p));
});
app.post('/api/projects/:pid/:kind(insights|direction)/:oid/discard', (req, res) => {
  const p = project(req); const o = outputFor(p, req.params.kind, req.params.oid);
  if (o.status !== 'draft') bad('Only a draft can be discarded.');
  run('DELETE FROM ai_outputs WHERE id = ?', o.id); res.json(projectState(p));
});
app.post('/api/projects/:pid/:kind(insights|direction)/:oid/restore', (req, res) => {
  // Make a previous version current again (the current one becomes previous).
  const p = project(req); const kind = req.params.kind; const o = outputFor(p, kind, req.params.oid);
  if (o.status !== 'previous') bad('Only a previous version can be restored.');
  tx(() => { run("UPDATE ai_outputs SET status = 'previous' WHERE project_id = ? AND kind = ? AND status = 'current'", p.id, kind); run("UPDATE ai_outputs SET status = 'current', accepted_at = ? WHERE id = ?", now(), o.id); });
  res.json(projectState(p));
});
app.patch('/api/projects/:pid/insights/current/ideas/:iid', (req, res) => {
  const p = project(req); const o = one("SELECT * FROM ai_outputs WHERE project_id = ? AND kind = 'insights' AND status = 'current'", p.id); if (!o) bad('No insights yet.', 404);
  const b = json(o.body, {}); const it = b.ideas.find(i => i.id === req.params.iid); if (!it) bad('Insight not found.', 404);
  if (req.body.pinned !== undefined) it.pinned = !!req.body.pinned;
  if (req.body.dismissed !== undefined) it.dismissed = !!req.body.dismissed;
  if (req.body.title !== undefined) { it.title = text(req.body.title, 120) || it.title; it.edited = true; }
  if (req.body.body !== undefined) { it.body = text(req.body.body, 1000); it.edited = true; }
  run('UPDATE ai_outputs SET body = ? WHERE id = ?', JSON.stringify(b), o.id); res.json(projectState(p));
});
app.patch('/api/projects/:pid/direction/current', (req, res) => {
  const p = project(req); const o = one("SELECT * FROM ai_outputs WHERE project_id = ? AND kind = 'direction' AND status = 'current'", p.id); if (!o) bad('Accept a direction first.', 409);
  const b = json(o.body, {}); const k = req.body.section; if (!ai.DIRECTION_SECTIONS.includes(k)) bad('Unknown section.');
  const v = req.body.value;
  if (['summary', 'typography', 'imagery'].includes(k)) b[k] = text(v, 4000);
  else if (k === 'questions') b[k] = (Array.isArray(v) ? v : []).map(x => text(x, 300)).filter(Boolean).slice(0, 12);
  else if (k === 'themes') b[k] = (Array.isArray(v) ? v : []).slice(0, 8).map((t, i) => ({ title: text(t.title, 120), body: text(t.body, 1000), evidence: (b.themes[i]?.evidence || []) })).filter(t => t.title);
  else if (k === 'style') b[k] = { keywords: (v.keywords || []).map(x => text(x, 40)).filter(Boolean), do: (v.do || []).map(x => text(x, 200)).filter(Boolean), dont: (v.dont || []).map(x => text(x, 200)).filter(Boolean) };
  else if (k === 'palette') b[k] = (Array.isArray(v) ? v : []).filter(c => /^#[0-9a-f]{6}$/i.test(c.hex)).map(c => ({ hex: c.hex, name: text(c.name, 40), role: text(c.role, 40) })).slice(0, 8);
  b.edited = { ...(b.edited || {}), [k]: true };
  run('UPDATE ai_outputs SET body = ? WHERE id = ?', JSON.stringify(b), o.id); touch(p.id); res.json(projectState(p));
});
app.get('/api/projects/:pid/direction/export', (req, res) => {
  const p = project(req); const o = one("SELECT * FROM ai_outputs WHERE project_id = ? AND kind = 'direction' AND status = 'current'", p.id); if (!o) bad('Accept a direction to export it.', 409);
  const b = json(o.body, {}); const rows = projectRefs(p.id); const byId = new Map(rows.map(r => [r.id, r]));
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
  if (req.query.download) res.set('Content-Disposition', `attachment; filename="${p.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-direction.md"`);
  res.type('text/markdown').send(md);
});

// ---------- errors & static ----------
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));
app.use((err, req, res, _next) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, ...(err.extra || {}) });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
});
const pub = path.join(root, 'public');
app.use(express.static(pub, { index: false, maxAge: config.production ? '1h' : 0 }));
app.get('*', (req, res) => res.sendFile(path.join(pub, 'index.html')));

// Mark interrupted jobs as failed on start.
run("UPDATE jobs SET status = 'failed', error = 'Interrupted. Please try again.', finished_at = ? WHERE status = 'running'", now());
const server = app.listen(config.port, () => console.log(`ATLAS running on http://localhost:${config.port} (AI: ${ai.engineName()}, images: ${ov.PROVIDER.name})`));
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { server.close(() => { try { db.close(); } catch {} process.exit(0); }); setTimeout(() => process.exit(0), 5000).unref(); });
export { app, db };
