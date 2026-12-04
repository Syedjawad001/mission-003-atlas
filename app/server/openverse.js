// Image discovery provider: Openverse (https://api.openverse.org).
// Free, openly licensed (Creative Commons / public domain) images with licence and attribution data.
// Anonymous access is allowed and rate-limited; set OPENVERSE_TOKEN for higher limits.
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';

export const PROVIDER = { key: 'openverse', name: 'Openverse' };

export class ProviderError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; } // kind: unavailable | rate_limited | error
}

const cache = new Map(); // short-lived search cache: query -> {t, data}
const TTL = 10 * 60e3;

// Optional registered client (free): higher rate limits than anonymous access.
let token = null;
async function authHeader() {
  if (config.openverseToken) return { Authorization: `Bearer ${config.openverseToken}` };
  if (!config.openverseClientId || !config.openverseClientSecret) return {};
  if (token && token.exp > Date.now() + 60e3) return { Authorization: `Bearer ${token.value}` };
  try {
    const res = await fetch(`${config.openverseBase}/auth_tokens/token/`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'client_credentials', client_id: config.openverseClientId, client_secret: config.openverseClientSecret }), signal: AbortSignal.timeout(10000) });
    if (!res.ok) { console.error('[openverse] token request failed', res.status); return {}; }
    const j = await res.json(); token = { value: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 };
    return { Authorization: `Bearer ${token.value}` };
  } catch { return {}; }
}

async function call(pathname, params = {}) {
  const u = new URL(config.openverseBase + pathname);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '' && v !== null) u.searchParams.set(k, v);
  const key = u.toString();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < TTL) return hit.data;
  let res;
  try {
    res = await fetch(u, {
      headers: { Accept: 'application/json', 'User-Agent': 'ATLAS/1.0', ...(await authHeader()) },
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    throw new ProviderError('unavailable', 'Image search is temporarily unavailable.');
  }
  if (res.status === 429) throw new ProviderError('rate_limited', 'Search is busy. Try again in a moment.');
  if (res.status >= 500) throw new ProviderError('unavailable', 'Image search is temporarily unavailable.');
  if (!res.ok) throw new ProviderError('error', 'Search failed. Please try again.');
  const data = await res.json();
  cache.set(key, { t: Date.now(), data });
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  return data;
}

const LICENSE_NAMES = { by: 'CC BY', 'by-sa': 'CC BY-SA', 'by-nd': 'CC BY-ND', 'by-nc': 'CC BY-NC', 'by-nc-sa': 'CC BY-NC-SA', 'by-nc-nd': 'CC BY-NC-ND', cc0: 'CC0', pdm: 'Public Domain Mark', sampling: 'Sampling+', 'nc-sampling': 'NC Sampling+' };
export const licenseLabel = (l, v) => l ? `${LICENSE_NAMES[l] || l.toUpperCase()}${v && !['cc0', 'pdm'].includes(l) ? ' ' + v : ''}` : null;
export const commercialOk = (l) => !!l && !l.includes('nc');

export function normalise(r) {
  return {
    provider: PROVIDER.key, providerId: r.id, title: r.title || 'Untitled', creator: r.creator || null, creatorUrl: r.creator_url || null,
    license: r.license || null, licenseVersion: r.license_version || null, licenseUrl: r.license_url || null,
    licenseLabel: licenseLabel(r.license, r.license_version), commercial: commercialOk(r.license),
    landingUrl: r.foreign_landing_url || null, imageUrl: r.url || null, width: r.width || null, height: r.height || null,
    source: r.source || r.provider || null, tags: (r.tags || []).map(t => t.name).filter(Boolean).slice(0, 12),
    thumb: `/api/provider/thumb/${encodeURIComponent(r.id)}`,
  };
}

export async function search({ q, page = 1, pageSize = config.openverseToken || config.openverseClientId ? 24 : 20, commercial = false }) {
  const data = await call('/images/', {
    q, page, page_size: pageSize, license_type: commercial ? 'commercial' : undefined, mature: 'false',
  });
  return { total: data.result_count || 0, pageCount: data.page_count || 0, page: Number(page), results: (data.results || []).map(normalise) };
}

// Lightweight count used to validate suggested searches.
export async function count(q) {
  const data = await call('/images/', { q, page_size: 1, mature: 'false' });
  return data.result_count || 0;
}

export async function detail(providerId) {
  const data = await call(`/images/${encodeURIComponent(providerId)}/`);
  return normalise(data);
}

// Thumbnail proxy with a disk cache: keeps images same-origin (colour extraction, AI input) and limits provider load.
const thumbDir = path.join(config.dataDir, 'cache');
const safe = (s) => String(s).replace(/[^a-zA-Z0-9-]/g, '');
export async function thumbnail(providerId) {
  const f = path.join(thumbDir, `ov_${safe(providerId)}`);
  if (fs.existsSync(f)) return { file: f, type: fs.existsSync(f + '.type') ? fs.readFileSync(f + '.type', 'utf8') : 'image/jpeg' };
  let res;
  try {
    res = await fetch(`${config.openverseBase}/images/${encodeURIComponent(providerId)}/thumb/`, { signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'ATLAS/1.0', ...(await authHeader()) } });
  } catch { throw new ProviderError('unavailable', 'Image temporarily unavailable.'); }
  if (res.status === 404) throw new ProviderError('gone', 'Image no longer available.');
  if (!res.ok) throw new ProviderError(res.status === 429 ? 'rate_limited' : 'unavailable', 'Image temporarily unavailable.');
  const type = (res.headers.get('content-type') || 'image/jpeg').split(';')[0];
  if (!type.startsWith('image/')) throw new ProviderError('unavailable', 'Image temporarily unavailable.');
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(f, buf); fs.writeFileSync(f + '.type', type);
  return { file: f, type };
}

export const CATEGORIES = [
  { id: 'interiors', name: 'Interiors', q: 'minimal interior design' },
  { id: 'architecture', name: 'Architecture', q: 'modern architecture facade' },
  { id: 'packaging', name: 'Packaging & print', q: 'product packaging design' },
  { id: 'materials', name: 'Textures & materials', q: 'natural material texture' },
  { id: 'nature', name: 'Nature & botanicals', q: 'botanical plants leaves' },
  { id: 'food', name: 'Food & drink', q: 'food styling photography' },
  { id: 'fashion', name: 'Fashion & textiles', q: 'textile fabric pattern' },
  { id: 'type', name: 'Typography & signage', q: 'typography signage lettering' },
];
