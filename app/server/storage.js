// Uploaded image storage behind one interface.
// - local: dataDir/uploads and dataDir/thumbs (npm start, exactly as before)
// - blob:  a private Vercel Blob store (uploads/<name>, thumbs/<name>). Browsers upload originals straight to Blob
//          into incoming/<user>/…, then ATLAS checks the file and moves it to uploads/. Files are always served
//          through ATLAS (signed-in owner only); the store itself is never public.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { config } from './config.js';

const KINDS = new Set(['uploads', 'thumbs']);
const safeName = (n) => { const s = String(n || ''); if (!/^[A-Za-z0-9_.-]+$/.test(s) || s.startsWith('.')) throw new Error('Invalid file name'); return s; };
const check = (kind, name) => { if (!KINDS.has(kind)) throw new Error('Invalid storage kind'); return safeName(name); };

// ---------- local files ----------
const localFile = (kind, name) => path.join(config.dataDir, kind, check(kind, name));
const local = {
  mode: 'local',
  async put(kind, name, buf) { await fs.promises.writeFile(localFile(kind, name), buf); },
  async read(kind, name) { try { return await fs.promises.readFile(localFile(kind, name)); } catch { return null; } },
  async remove(kind, name) { await fs.promises.rm(localFile(kind, name), { force: true }); },
  async send(res, kind, name, type, cacheControl) {
    const f = localFile(kind, name);
    if (!fs.existsSync(f)) return res.status(404).end();
    res.set('Cache-Control', cacheControl).type(type).sendFile(f);
  },
  async localPath(kind, name) { const f = localFile(kind, name); return fs.existsSync(f) ? f : null; },
};

// ---------- Vercel Blob (private) ----------
let sdkOverride = null, sdkP = null;
/** Tests only: replace the @vercel/blob SDK with a stand-in. */
export function useBlobSdk(sdk) { sdkOverride = sdk; }
const sdk = async () => sdkOverride || (sdkP ||= import('@vercel/blob'));
const key = (kind, name) => `${kind}/${check(kind, name)}`;
async function streamOf(pathname) {
  const r = await (await sdk()).get(pathname, { access: 'private' });
  return r && r.statusCode === 200 && r.stream ? r : null;
}
async function readAll(pathname, max = Infinity) {
  const r = await streamOf(pathname); if (!r) return null;
  if (r.blob?.size > max) { await r.stream.cancel?.().catch(() => {}); return { tooLarge: true, size: r.blob.size }; }
  const chunks = []; let n = 0;
  for await (const c of Readable.fromWeb(r.stream)) { n += c.length; if (n > max) return { tooLarge: true, size: n }; chunks.push(c); }
  return { buffer: Buffer.concat(chunks), type: r.blob?.contentType };
}
// Server-side reads of private blobs keep a copy in /tmp for the AI engine (it needs a file path).
const cacheFile = (kind, name) => path.join(config.dataDir, 'cache', `blob_${kind}_${check(kind, name)}`);
const blob = {
  mode: 'blob',
  async put(kind, name, buf, type) { await (await sdk()).put(key(kind, name), buf, { access: 'private', contentType: type, addRandomSuffix: false, allowOverwrite: true }); },
  async read(kind, name) { const r = await readAll(key(kind, name)); return r?.buffer || null; },
  async remove(kind, name) { await (await sdk()).del(key(kind, name)); fs.rm(cacheFile(kind, name), { force: true }, () => {}); },
  async send(res, kind, name, type, cacheControl) {
    const r = await streamOf(key(kind, name));
    if (!r) return res.status(404).end();
    res.set('Cache-Control', cacheControl).type(type);
    if (r.blob?.size) res.set('Content-Length', String(r.blob.size));
    await pipeline(Readable.fromWeb(r.stream), res);
  },
  async localPath(kind, name) {
    const f = cacheFile(kind, name);
    if (fs.existsSync(f)) return f;
    const buf = await blob.read(kind, name); if (!buf) return null;
    await fs.promises.writeFile(f, buf); return f;
  },
};

export const storage = () => (config.storage === 'blob' ? blob : local);

// ---------- direct browser uploads (Blob only) ----------
export const incomingPrefix = (userId) => `incoming/${safeName(userId)}/`;
/** A one-file upload token, valid for 15 minutes, limited to this exact path, the allowed image types and the size limit. */
export async function createUploadToken(userId, ext, types, maxBytes) {
  const pathname = `${incomingPrefix(userId)}${crypto.randomBytes(12).toString('base64url')}.${safeName(ext)}`;
  const { generateClientTokenFromReadWriteToken } = sdkOverride || await import('@vercel/blob/client');
  const token = await generateClientTokenFromReadWriteToken({
    token: process.env.BLOB_READ_WRITE_TOKEN, pathname, allowedContentTypes: types, maximumSizeInBytes: maxBytes,
    validUntil: Date.now() + 15 * 60e3, addRandomSuffix: false, allowOverwrite: false,
  });
  return { pathname, token };
}
/** Reads an uploaded file from incoming/ (refusing anything over maxBytes). */
export const readIncoming = (pathname, maxBytes) => readAll(pathname, maxBytes);
export async function removeIncoming(pathname) { try { await (await sdk()).del(pathname); } catch {} }
/** Moves a checked upload from incoming/ to its permanent place. */
export async function promoteIncoming(pathname, kind, name, type) {
  const s = await sdk();
  await s.copy(pathname, key(kind, name), { access: 'private', contentType: type, addRandomSuffix: false, allowOverwrite: true });
  await s.del(pathname).catch(() => {});
}
