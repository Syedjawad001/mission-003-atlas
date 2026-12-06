// End-to-end test of the main ATLAS journey (Playwright).
// Run: npm run test:e2e   (starts a server on a temporary data dir with the sample image library)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');

const PORT = process.env.E2E_PORT || 3988; const BASE = `http://localhost:${PORT}`;
const SHOTS = process.env.E2E_SHOTS || ''; let step = 0; const results = []; const consoleErrors = [];
const ok = (name, cond, extra = '') => { results.push([!!cond, name, extra]); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  · ' + extra : ''}`); };

async function main() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-e2e-'));
  const env = { ...process.env, PORT: String(PORT), ATLAS_DATA_DIR: dataDir, ATLAS_IMAGE_PROVIDER: 'fixture', ANTHROPIC_API_KEY: process.env.E2E_USE_AI ? process.env.ANTHROPIC_API_KEY : '' };
  const srv = spawn(process.execPath, ['--no-warnings', path.join(__dirname, '..', 'server', 'index.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  srv.stderr.on('data', d => process.stderr.write('[server] ' + d));
  await new Promise((res) => srv.stdout.on('data', d => String(d).includes('running') && res()));
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error' && !/status of (401|503)/.test(m.text())) consoleErrors.push(m.text()); }); // expected: 401 from the wrong-password check, 503 from the simulated provider outage
    page.on('pageerror', e => consoleErrors.push(String(e)));
    const shot = async (n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${String(++step).padStart(2, '0')}-${n}.png`), fullPage: false }); } };
    const settle = () => page.waitForTimeout(350);

    // 1. Sign up
    await page.goto(BASE + '/'); await page.waitForURL(/\/login/); await shot('login');
    await page.click('text=Create an account');
    await page.fill('#a-name', 'Alex Rivera'); await page.fill('#a-email', 'alex@example.com'); await page.fill('#a-pw', 'correct-horse-1');
    await page.click('button:has-text("Create account")'); await page.waitForSelector('text=What are you creating?');
    ok('sign up lands on Home', page.url() === BASE + '/'); await shot('home-first');

    // 2. Create project from the brief
    await page.fill('#brief-in', 'A premium Japanese-inspired coffee brand'); await page.click('button:has-text("Start project")');
    await page.waitForURL(/\/p\/.+\/overview/); await settle();
    ok('project created, Overview shown', await page.isVisible('text=Creative brief'));
    ok('next step points to Find', await page.isVisible('.next >> text=Find images')); await shot('overview-new');
    ok('threshold shows 0 of 6', await page.isVisible('text=0 of 6 usable references'));

    // 3. Find: suggested searches (validated), search, save six
    await page.click('.next >> text=Find images'); await page.waitForURL(/inspiration\/find/); await page.waitForSelector('h2:has-text("Find images for")');
    ok('Find is scoped to the project', await page.isVisible('h2:has-text("Find images for")'));
    await page.click('button:has-text("Suggest searches from my brief")');
    await page.waitForSelector('.suggest .chip'); await settle();
    const chips = await page.$$eval('.suggest .chip', els => els.map(e => e.textContent.trim()));
    ok('suggested searches are phrases, not single words', chips.length >= 3 && chips.every(c => c.split(' ').length >= 2), chips.slice(0, 5).join(' | '));
    await page.waitForSelector('.masonry .tile'); await shot('find-results');
    const tiles = await page.$$('.masonry .tile .savebtn.primary');
    ok('Save is visible without hovering', tiles.length > 0 && await tiles[0].isVisible());
    for (let i = 0; i < 6; i++) { const b = (await page.$$('.masonry .tile .savebtn.primary:not(.icon)'))[0]; await b.click(); await page.waitForSelector('.toast'); await settle(); }
    await page.waitForSelector('text=enough to start'); ok('threshold reached after six saves', true); await shot('find-saved');

    // provider unavailable: uploads and saved work still offered
    await page.fill('#find-q', 'fail'); await page.press('#find-q', 'Enter'); await page.waitForSelector('text=Image search is temporarily unavailable');
    ok('provider outage shows retry and upload', await page.isVisible('.banner >> text=Retry') && await page.isVisible('.banner >> text=Upload instead'));
    // no-results alternatives
    await page.fill('#find-q', 'zzqx unicorn'); await page.press('#find-q', 'Enter'); await page.waitForSelector('text=No images found');
    ok('no results offers alternatives', (await page.$$('.empty .chip')).length > 0);

    // 4. Upload one image
    const pngPath = path.join(dataDir, 'upload-test.png');
    const buf = await (await fetch(`${BASE}/api/provider/thumb/fx-005`)).arrayBuffer(); fs.writeFileSync(pngPath, Buffer.from(buf));
    await page.click('a:has-text("Upload")'); await page.waitForSelector('#dropzone');
    await page.setInputFiles('#file-in', pngPath);
    await page.click('button:has-text("I confirm, upload")');
    await page.waitForSelector('.qrow >> text=Added', { timeout: 15000 }); ok('upload completes with per-file status', true); await shot('upload');

    // 5. Saved references
    await page.click('a:has-text("Saved references")'); await page.waitForSelector('.masonry .tile');
    ok('saved references lists all 7', (await page.$$('.masonry .tile')).length === 7);
    ok('uploaded badge present', await page.isVisible('.badge:has-text("Uploaded")'));
    await page.click('.masonry .tile >> nth=0'); await page.waitForSelector('.drawer');
    ok('reference detail shows licence/usage', await page.isVisible('.drawer .banner')); await shot('detail');
    await page.fill('#ref-note', 'Love the warm light'); await page.waitForSelector('#note-state:has-text("Saved")'); ok('project note autosaves', true);
    await page.keyboard.press('Escape');

    // 6. Moodboard: group for me, accept
    await page.click('nav.tabs >> text=Moodboard'); await page.waitForSelector('text=Not on the board yet');
    ok('moodboard explains its purpose', await page.isVisible('text=Choose saved references and arrange them into sections'));
    await page.click('button:has-text("Group for me")'); await page.waitForSelector('text=Suggested sections');
    await shot('group-proposal'); await page.click('button:has-text("Accept sections")'); await page.waitForSelector('.section');
    ok('sections created from proposal', (await page.$$('.section')).length >= 1); await shot('moodboard');
    // move one item back to the tray via the menu (keyboard/touch alternative to drag)
    await page.hover('.section .mitem >> nth=0'); await page.click('.section .mitem >> nth=0 >> .savebtn'); await page.click('.menu >> text=Remove from board');
    await page.waitForSelector('text=Still saved in the project'); ok('remove from board keeps it saved', true);

    // 7. Insights
    await page.click('nav.tabs >> text=AI Insights'); await page.click('button:has-text("Generate insights")');
    await page.waitForSelector('.icard', { timeout: 60000 }); await settle();
    ok('insights generated', (await page.$$('.icard')).length >= 2); await shot('insights');
    await page.click('.icard >> nth=0 >> button:has-text("Pin")'); await page.waitForSelector('.icard.pinned'); ok('pin an insight', true);

    // 8. Direction: draft → accept → export
    await page.click('a:has-text("Create direction")'); await page.click('button:has-text("Create direction")');
    await page.waitForSelector('text=Draft. Not accepted yet', { timeout: 60000 }); await shot('direction-draft');
    ok('first direction is a draft awaiting acceptance', true);
    ok('export not offered before acceptance', !(await page.isVisible('button:has-text("Export")')));
    await page.click('.banner >> button:has-text("Accept direction")'); await page.waitForSelector('text=Direction accepted');
    ok('direction accepted', true); await shot('direction-accepted');
    await page.click('.doc-sec#sec-summary >> button:has-text("Edit")'); await page.fill('#de-v', 'Calm, warm and handmade.'); await page.click('#de-ok');
    await page.waitForSelector('text=Edited by you'); ok('edit a direction section', true);
    await page.click('button:has-text("Export") >> nth=0'); await page.waitForSelector('#ex-md');
    const md = await page.inputValue('#ex-md'); ok('export includes credits', md.includes('## Credits') && md.includes('Calm, warm and handmade.')); await page.keyboard.press('Escape');

    // 9. Staleness: edit the brief → out of date, nothing overwritten
    await page.click('nav.tabs >> text=Overview'); await page.fill('#b-desc', 'A premium Japanese-inspired specialty coffee brand'); await page.click('h2:has-text("At a glance")');
    await page.waitForSelector('#brief-state:has-text("Saved")'); await page.waitForTimeout(600);
    await page.click('nav.tabs >> text=AI Insights'); await page.waitForSelector('text=These insights are out of date'); ok('brief change marks insights out of date', true);

    // 10. Explore → save to a new collection via the picker
    await page.click('nav.rail >> text=Explore'); await page.waitForSelector('text=Not tied to a project');
    ok('Explore shows no brief suggestions', !(await page.isVisible('text=Suggested searches')));
    await page.fill('#ex-q', 'ceramic'); await page.press('#ex-q', 'Enter'); await page.waitForSelector('.masonry .tile');
    await page.click('.masonry .tile >> nth=8 >> .savebtn'); await page.waitForSelector('text=New collection');
    await page.click('.modal button:has-text("New collection")'); await page.fill('#pick-in', 'Ceramics'); await page.click('button:has-text("Create and save")');
    await page.waitForSelector('.toast:has-text("Ceramics")'); ok('save to a new collection from Explore', true);
    // Toasts now survive navigation, so the card is targeted explicitly (the "Ceramics" toast may still be showing).
    await page.click('nav.rail >> text=Collections'); await page.click('.pcard:has-text("Ceramics")'); await page.waitForSelector('.masonry .tile');
    ok('collection holds the saved image', (await page.$$('.masonry .tile')).length === 1); await shot('collection');

    // 11. Workspace search
    await page.fill('#gs', 'coffee'); await page.press('#gs', 'Enter'); await page.waitForSelector('h1:has-text("Results for")');
    ok('workspace search finds the project', await page.isVisible('.card >> text=Japanese-inspired')); await shot('search');

    // 12. Sign out / in
    await page.click('.avatar'); await page.click('text=Sign out'); await page.waitForURL(/\/login/);
    await page.fill('#a-email', 'alex@example.com'); await page.fill('#a-pw', 'wrong-password'); await page.click('button:has-text("Sign in")');
    await page.waitForSelector('#auth-err:has-text("don\'t match")'); ok('wrong password rejected', true);
    await page.fill('#a-pw', 'correct-horse-1'); await page.click('button:has-text("Sign in")'); await page.waitForSelector('.pcard');
    ok('sign in restores workspace', await page.isVisible('.pcard'));

    // 13. Mobile layout
    const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, storageState: await ctx.storageState() });
    const mp = await m.newPage(); mp.on('pageerror', e => consoleErrors.push(String(e)));
    await mp.goto(BASE + '/'); await mp.waitForSelector('.bottombar'); ok('mobile bottom navigation', await mp.isVisible('.bottombar'));
    const overflow = await mp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); ok('no horizontal scroll on mobile', !overflow);
    await mp.click('.pcard >> nth=0'); await mp.waitForSelector('nav.tabs'); if (SHOTS) await mp.screenshot({ path: path.join(SHOTS, 'm-overview.png') });
    await mp.click('nav.tabs >> text=Moodboard'); await mp.waitForSelector('.tray'); if (SHOTS) await mp.screenshot({ path: path.join(SHOTS, 'm-moodboard.png') });
    const ov2 = await mp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); ok('moodboard fits mobile width', !ov2);
    await m.close();
  } catch (e) { ok('unexpected error', false, e.message.split('\n')[0]); }
  finally {
    ok('no console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
    await browser.close(); srv.kill(); fs.rmSync(dataDir, { recursive: true, force: true });
    const failed = results.filter(r => !r[0]).length; console.log(`\n${results.length - failed}/${results.length} checks passed`); process.exit(failed ? 1 : 0);
  }
}
main();
