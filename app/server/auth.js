import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { one, run, id, now, json } from './db.js';
import { config } from './config.js';

const scrypt = promisify(crypto.scrypt);
const COOKIE = 'atlas_session';

export async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}
export async function verifyPassword(pw, stored) {
  const [alg, s, k] = String(stored).split('$');
  if (alg !== 'scrypt') return false;
  const key = await scrypt(pw, Buffer.from(s, 'base64'), 64, { N: 16384, r: 8, p: 1 });
  const exp = Buffer.from(k, 'base64');
  return exp.length === key.length && crypto.timingSafeEqual(exp, key);
}

const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');

export async function createSession(res, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const exp = now() + config.sessionDays * 864e5;
  await run('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?,?,?,?)', sha(token), userId, exp, now());
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: config.production, maxAge: config.sessionDays * 864e5, path: '/' });
}
export async function destroySession(req, res) {
  const t = readCookie(req);
  if (t) await run('DELETE FROM sessions WHERE token_hash = ?', sha(t));
  res.clearCookie(COOKIE, { path: '/' });
}
function readCookie(req) {
  const h = req.headers.cookie || '';
  for (const part of h.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === COOKIE) return decodeURIComponent(v.join('='));
  }
  return null;
}
export function publicUser(u) {
  return u && { id: u.id, email: u.email, name: u.name, aiConsent: !!u.ai_consent_at, prefs: json(u.prefs, {}) };
}

// Attaches req.user when a valid session cookie is present.
// Sessions live in the database, so any server instance can verify them.
export async function loadUser(req, _res, next) {
  try {
    const t = readCookie(req);
    if (t) {
      const s = await one('SELECT * FROM sessions WHERE token_hash = ?', sha(t));
      if (s && s.expires_at > now()) req.user = await one('SELECT * FROM users WHERE id = ?', s.user_id);
      else if (s) await run('DELETE FROM sessions WHERE token_hash = ?', sha(t));
    }
    next();
  } catch (e) { next(e); }
}
export function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in to continue.' });
  next();
}
// CSRF defence: state-changing API calls must carry a custom header, which cross-site forms cannot set.
export function requireAppHeader(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('X-ATLAS') !== '1') return res.status(403).json({ error: 'Request blocked.' });
  next();
}

// Simple in-memory limiter for sign-in attempts (per server instance).
const attempts = new Map();
export function limitAuth(req, res, next) {
  const key = (req.ip || '') + '|' + String(req.body?.email || '').toLowerCase();
  const rec = attempts.get(key) || { n: 0, t: now() };
  if (now() - rec.t > 15 * 6e4) { rec.n = 0; rec.t = now(); }
  rec.n++; attempts.set(key, rec);
  if (rec.n > 10) return res.status(429).json({ error: 'Too many attempts. Try again in a few minutes.' });
  next();
}

export const newUserId = () => id('u_');
