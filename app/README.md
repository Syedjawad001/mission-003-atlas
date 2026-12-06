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
- **Server:** Node + Express (`server/app.js`), sessions in the database with HttpOnly cookies and scrypt password hashing.
  - Locally: SQLite (`node:sqlite`) in `data/atlas.db`, uploads in `data/uploads` and `data/thumbs`.
  - On Vercel: Turso (libSQL) and a private Vercel Blob store. `server/db.js` and `server/storage.js` choose by configuration.
- **Client:** framework-free ES modules in `public/` (no build step locally), responsive down to 390px.
- **AI:** Claude via the Anthropic SDK (`server/ai.js`), structured JSON outputs, image inputs, server-side refusal fallback. Without a key, a clearly labelled basic analysis keeps every flow working.
- **Images:** [Openverse](https://api.openverse.org) (`server/openverse.js`): free, openly licensed images with creator, source and licence on every result. Thumbnails are proxied and cached.

## Configuration
See `.env.example`. Key settings: `ANTHROPIC_API_KEY`, `OPENVERSE_CLIENT_ID` / `OPENVERSE_CLIENT_SECRET` (free registration; anonymous access is limited to about 1,000 requests a day per IP), `ATLAS_DATA_DIR` (persistent volume for the database and uploads).

## Deploying to Vercel
ATLAS runs on Vercel as one Express function (`index.js` exports the app). Static files in `public/` are served by Vercel's CDN.

**Project settings**
- Root Directory: `app`
- Framework Preset: Express (detected automatically)
- `vercel.json` sets the build command (`npm run build`, which copies GSAP and the Blob upload client into `public/vendor/`), the region (`iad1`, US East) and security headers.

**Storage, created from the project's Storage tab**
- Turso database (Marketplace), region US East. This sets `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.
- Blob store with private access. This sets `BLOB_READ_WRITE_TOKEN`.

Without these settings the API refuses to run, rather than keeping data in the function's temporary disk.

**Optional environment variables:** `ANTHROPIC_API_KEY` (otherwise the basic offline analysis is used), `OPENVERSE_CLIENT_ID` / `OPENVERSE_CLIENT_SECRET`, `ATLAS_ALLOW_SIGNUP=false` (to close sign-up after creating your account).

**How it differs from `npm start`** (same features and screens):
- **Uploads.** The browser sends originals straight to the private Blob store, because a request to a Vercel function is limited to 4.5 MB. It uses a one-file token from `POST /api/refs/upload/token`; `POST /api/refs/upload/complete` then checks the file's real type and size, removes duplicates, and adds it. Files are only ever served through ATLAS to their signed-in owner. The 20 MB limit is unchanged.
- **AI jobs** keep running after the response using `waitUntil`. A job has 270 s, inside Vercel Hobby's 300 s function limit. Each AI request gets 120 s and 1 retry. A job past its deadline is recorded as failed ("This took too long. Please try again."). A result that arrives later is discarded, never overwriting the failure. Jobs left running by an ended function are expired when read.
- **Sign-in rate limiting** is per server instance.

**Copying your local data to the cloud** (`scripts/copy-to-cloud.mjs`)
1. Stop `npm start`.
2. Put `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` and `BLOB_READ_WRITE_TOKEN` in `app/.env.cloud`. The file is git-ignored.
3. `npm run copy-to-cloud` previews what would be copied and changes nothing.
4. `npm run copy-to-cloud -- --apply` copies the data and checks it.

The script reads a temporary snapshot of the database and never modifies local files. It only copies into an empty cloud database. Sessions and job history are not copied, so you sign in again on the live site.

## Deploying with Docker
```bash
docker build -t atlas ./app
docker run -p 3000:3000 -v atlas-data:/data --env-file app/.env atlas
```
Serve behind HTTPS (cookies are `Secure` when `NODE_ENV=production`). Health check: `GET /api/health`. Back up the `/data` volume.

## Tests
```bash
npm install          # includes Playwright (dev dependency; not installed in the Docker image)
npm run test:setup   # one-time: downloads the Chromium build Playwright drives
npm test             # all suites below
```
- `test:ai`: Claude integration contract (mock API) · `test:ai-ui`: AI consent and insights in the browser
- `test:e2e`: the main journey, desktop and mobile · `test:a11y`: keyboard, focus, headings and dialogs
- `test:regressions`: specific bug regressions · `test:mission4`: Moodboard, touch, navigation and history, toasts, forms, motion and responsive layouts (1440/900/390/375px)
- `test:mission5`: the ATLAS logo at every placement and width, and the GSAP motion foundation (loading, plugins, cleanup, reduced motion, working without GSAP)
- `test:deploy`: the Vercel set-up, with no cloud account needed.
  - `tests/storage.mjs`: Blob uploads, serving, duplicates and deletion (against a stand-in Blob store), plus database transactions.
  - `tests/jobs.mjs`: job deadlines, late results and interrupted jobs.
  - `tests/deploy.mjs`: Vercel entry point, configuration guard, headers, git-ignore rules, build and the data copy script.
- `npm run test:libsql`: runs every suite again through the Turso (libSQL) driver, against a local file.

Browser suites start their own server on a temporary data directory with the sample image library, so they don't touch your data.
