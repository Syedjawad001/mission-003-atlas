// Build step for Vercel (runs automatically there; harmless locally): Vercel's CDN serves only files in public/,
// so the two browser libraries ATLAS serves itself are copied into public/vendor/ (git-ignored, rebuilt each deploy):
// - GSAP's minified builds (the pinned version in package.json)
// - the Vercel Blob upload client, bundled into one ES module (used only when uploads go straight to Blob)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public', 'vendor');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'gsap'), { recursive: true });
const gsapDist = path.join(root, 'node_modules', 'gsap', 'dist');
for (const f of fs.readdirSync(gsapDist)) if (f.endsWith('.min.js')) fs.copyFileSync(path.join(gsapDist, f), path.join(out, 'gsap', f));
await build({
  stdin: { contents: "export { put } from '@vercel/blob/client';", resolveDir: root, loader: 'js' },
  bundle: true, format: 'esm', platform: 'browser', target: 'es2020', minify: true, legalComments: 'none',
  outfile: path.join(out, 'blob-client.js'), logLevel: 'warning',
});
console.log('Built public/vendor (GSAP, Blob upload client).');
