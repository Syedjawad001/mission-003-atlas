// Offline sample image library with the same interface as the Openverse provider.
// Used for development and automated tests (ATLAS_IMAGE_PROVIDER=fixture). Images are generated PNGs.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { config } from './config.js';
import { ProviderError, normalise as ovNormalise } from './openverse.js';

export const PROVIDER = { key: 'fixture', name: 'Sample library' };

const SUBJECTS = [
  ['Ceramic pour-over coffee', ['coffee', 'ceramic', 'pour over'], '#c9b8a0', '#5b4636'], ['Washi paper packaging', ['packaging', 'paper', 'japanese'], '#ece6da', '#9a8a74'],
  ['Matte stoneware cup', ['ceramic', 'cup', 'coffee'], '#d8d2c8', '#6e675d'], ['Morning light in a tea room', ['light', 'interior', 'japanese'], '#efe7d6', '#b89f78'],
  ['Cedar wood counter', ['wood', 'interior', 'cafe'], '#a5754d', '#5a3a22'], ['Kraft coffee bag', ['packaging', 'coffee', 'kraft'], '#b99b76', '#4a3a2a'],
  ['Minimal cafe interior', ['interior', 'cafe', 'minimal'], '#e6e1d8', '#8b8478'], ['Hand-thrown tea bowl', ['ceramic', 'bowl', 'japanese'], '#7d6a5a', '#2f2924'],
  ['Roasted coffee beans', ['coffee', 'beans', 'texture'], '#6b4429', '#2c1a10'], ['Ink brush lettering', ['typography', 'ink', 'japanese'], '#f4f1ea', '#1c1c1c'],
  ['Linen and clay still life', ['texture', 'linen', 'ceramic'], '#ddd3c2', '#8a7a62'], ['Moss garden path', ['nature', 'garden', 'japanese'], '#7f8f5a', '#3d4a28'],
  ['Copper kettle on stove', ['coffee', 'kettle', 'metal'], '#b8754a', '#4a2a18'], ['Paper lantern glow', ['light', 'paper', 'japanese'], '#f3dcae', '#a6763a'],
  ['Espresso crema close-up', ['coffee', 'espresso', 'texture'], '#a86b3c', '#3b2212'], ['Concrete and oak shop', ['interior', 'architecture', 'cafe'], '#bfbab2', '#6f6658'],
  ['Indigo dyed fabric', ['textile', 'indigo', 'japanese'], '#3c4f74', '#1b2438'], ['Coffee label typography', ['typography', 'label', 'coffee'], '#efe9df', '#3a3029'],
  ['Bamboo whisk and bowl', ['tea', 'bamboo', 'japanese'], '#c8c08c', '#6a6440'], ['Soft shadow on plaster', ['light', 'texture', 'minimal'], '#e9e4dc', '#a79f92'],
  ['Single-origin coffee tin', ['packaging', 'coffee', 'tin'], '#2f3a36', '#c9b48a'], ['Stone garden raked sand', ['nature', 'garden', 'minimal'], '#d7d2c6', '#8e887b'],
  ['Barista pouring milk', ['coffee', 'cafe', 'people'], '#c4a283', '#4b3424'], ['Natural wood grain', ['wood', 'texture', 'material'], '#b48a5e', '#6a4628'],
];
const FIXTURES = Array.from({ length: 72 }, (_, i) => {
  const [title, tags, a, b] = SUBJECTS[i % SUBJECTS.length]; const v = Math.floor(i / SUBJECTS.length);
  const lic = ['by', 'cc0', 'by-sa', 'by-nc'][i % 4];
  return { id: `fx-${String(i).padStart(3, '0')}`, title: v ? `${title} ${v + 1}` : title, tags, a, b, creator: `Sample Creator ${(i % 7) + 1}`,
    creator_url: 'https://example.com/creator', license: lic, license_version: lic === 'cc0' ? '1.0' : '4.0', license_url: `https://creativecommons.org/licenses/${lic}/4.0/`,
    foreign_landing_url: `https://example.com/image/${i}`, url: null, width: 1200, height: i % 3 ? 900 : 1500, source: 'sample' };
});

const norm = (f) => ({ ...ovNormalise(f), provider: PROVIDER.key, thumb: `/api/provider/thumb/${f.id}` });
const match = (q) => { const w = q.toLowerCase().split(/\s+/).filter(Boolean); return FIXTURES.filter(f => w.some(x => f.title.toLowerCase().includes(x) || f.tags.some(t => t.includes(x)))); };

export async function search({ q, page = 1, pageSize = 20, commercial = false }) {
  if (/^(fail|error)$/i.test(q)) throw new ProviderError('unavailable', 'Image search is temporarily unavailable.');
  let r = match(q); if (commercial) r = r.filter(f => !f.license.includes('nc'));
  const start = (page - 1) * pageSize;
  return { total: r.length, pageCount: Math.ceil(r.length / pageSize), page: Number(page), results: r.slice(start, start + pageSize).map(norm) };
}
export async function count(q) { return match(q).length; }
export async function detail(id) { const f = FIXTURES.find(x => x.id === id); if (!f) throw new ProviderError('gone', 'Not found'); return norm(f); }

// --- tiny PNG encoder ---
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); }
const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function png(f) {
  const W = 320, H = Math.round(320 * f.height / f.width); const [a, b] = [rgb(f.a), rgb(f.b)];
  const seed = parseInt(f.id.slice(3), 10); const cx = 80 + (seed * 53) % 160, cy = 60 + (seed * 31) % (H - 120), rad = 40 + (seed % 5) * 12;
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) {
    raw[y * (W * 3 + 1)] = 0;
    for (let x = 0; x < W; x++) {
      const t = y / H; let c = a.map((v, i) => Math.round(v * (1 - t * .35) + b[i] * t * .35));
      if ((x - cx) ** 2 + (y - cy) ** 2 < rad * rad) c = b;
      if (y > H * .8) c = c.map(v => Math.round(v * .85));
      raw.set(c, y * (W * 3 + 1) + 1 + x * 3);
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
export async function thumbnail(id) {
  const f = FIXTURES.find(x => x.id === id); if (!f) throw new ProviderError('gone', 'Not found');
  const file = path.join(config.dataDir, 'cache', `fixture_${id}`);
  if (!fs.existsSync(file)) { fs.writeFileSync(file, png(f)); fs.writeFileSync(file + '.type', 'image/png'); }
  return { file, type: 'image/png' };
}
