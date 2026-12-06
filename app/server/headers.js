// Security headers. The same values are set by the app (local and Vercel functions) and, for files Vercel's CDN
// serves straight from public/, by vercel.json (tests/deploy.mjs checks the two stay identical).
// With Blob storage the browser uploads images straight to Vercel Blob (https://vercel.com/api/blob), so that
// origin is added to connect-src; nothing else changes.
export const cspFor = (storageMode) => "default-src 'self'; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; "
  + `connect-src 'self'${storageMode === 'blob' ? ' https://vercel.com' : ''}; frame-ancestors 'self'`;
export const SECURITY_HEADERS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN' };
