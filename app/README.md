# ATLAS

AI-powered visual research and discovery workspace: brief → references → moodboard → AI insights → creative direction.

## Run locally
```bash
cd app
npm install
cp .env.example .env    # add ANTHROPIC_API_KEY (optional) and Openverse client (optional)
npm start               # http://localhost:3000
```
Requires Node 22.5 or later (uses the built-in SQLite driver). For offline development without network access, set `ATLAS_IMAGE_PROVIDER=fixture` to use the bundled sample image library.

## Stack
- **Server:** Node + Express, SQLite (`node:sqlite`), sessions with HttpOnly cookies and scrypt password hashing, uploads stored on disk.
- **Client:** framework-free ES modules in `public/` (no build step), responsive down to 390px.
- **AI:** Claude via the Anthropic SDK (`server/ai.js`), structured JSON outputs, image inputs, server-side refusal fallback. Without a key, a clearly labelled basic analysis keeps every flow working.
- **Images:** [Openverse](https://api.openverse.org) (`server/openverse.js`): free, openly licensed images with creator, source and licence on every result. Thumbnails are proxied and cached.

## Configuration
See `.env.example`. Key settings: `ANTHROPIC_API_KEY`, `OPENVERSE_CLIENT_ID` / `OPENVERSE_CLIENT_SECRET` (free registration; anonymous access is limited to about 1,000 requests a day per IP), `ATLAS_DATA_DIR` (persistent volume for the database and uploads).

## Deploy
```bash
docker build -t atlas ./app
docker run -p 3000:3000 -v atlas-data:/data --env-file app/.env atlas
```
Serve behind HTTPS (cookies are `Secure` when `NODE_ENV=production`). Health check: `GET /api/health`. Back up the `/data` volume.

## Tests
```bash
npm test     # AI contract test (mock API), AI UI test, end-to-end journey (Playwright, sample library)
```
