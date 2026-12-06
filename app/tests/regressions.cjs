// Regression tests for specific bugs (Playwright).
// Run: npm run test:regressions   (starts a server on a temporary data dir with the sample image library)
//
// Brief autosave after leaving Overview: leaving a brief field schedules a save that used to run after the next view had
// rendered, writing to the missing #brief-state ("Cannot set properties of null (setting 'innerHTML')") and, when the
// next view was another project, saving the brief into that other project.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');

const PORT = process.env.REG_PORT || 3995; const BASE = `http://localhost:${PORT}`;
const results = []; const jsErrors = [];
const ok = (name, cond, extra = '') => { results.push([!!cond, name]); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  · ' + extra : ''}`); };

async function main() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-reg-'));
  const env = { ...process.env, PORT: String(PORT), ATLAS_DATA_DIR: dataDir, ATLAS_IMAGE_PROVIDER: 'fixture', ANTHROPIC_API_KEY: '' };
  const srv = spawn(process.execPath, ['--no-warnings', path.join(__dirname, '..', 'server', 'index.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  srv.stderr.on('data', d => process.stderr.write('[server] ' + d));
  await new Promise((res) => srv.stdout.on('data', d => String(d).includes('running') && res()));
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    page.on('pageerror', e => jsErrors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) jsErrors.push(m.text()); });
    const patches = []; page.on('request', r => { if (r.method() === 'PATCH' && /\/api\/projects\/[^/]+$/.test(r.url())) patches.push(r.url()); });
    const errorToasts = () => page.$$eval('.toast.err', t => t.map(x => x.textContent));
    const brief = (id) => page.evaluate(async (id) => (await (await fetch('/api/projects/' + id)).json()).project.brief.description, id);
    const settle = (ms = 800) => page.waitForTimeout(ms);
    const typeAtEnd = async (text) => { await page.focus('#b-desc'); await page.evaluate(() => { const t = document.getElementById('b-desc'); t.setSelectionRange(t.value.length, t.value.length); }); await page.keyboard.type(text); };
    const clean = async (label) => { const t = await errorToasts(); ok(`${label}: no JavaScript error`, !jsErrors.length, jsErrors.slice(0, 2).join(' | ')); ok(`${label}: no error toast`, !t.length, t.join(' | ')); jsErrors.length = 0; };

    await page.goto(BASE + '/signup'); await page.fill('#a-name', 'Rin Sato'); await page.fill('#a-email', 'rin@example.com'); await page.fill('#a-pw', 'correct-horse-3');
    await page.click('button:has-text("Create account")'); await page.waitForSelector('#brief-in');
    await page.fill('#brief-in', 'A premium Japanese-inspired coffee brand'); await page.click('button:has-text("Start project")');
    await page.waitForURL(/\/p\/.+\/overview/); await page.waitForSelector('#b-desc');
    const pidA = page.url().split('/p/')[1].split('/')[0];

    // 1. Focus the brief without editing, then go to Find through the Next step card (the reported flow).
    await page.focus('#b-desc'); patches.length = 0;
    await page.click('.next >> text=Find images'); await page.waitForSelector('h2:has-text("Find images for")'); await settle();
    await clean('focus brief → Next step → Find');
    ok('leaving an unedited brief sends no save request', patches.length === 0, `${patches.length} PATCH`);

    // 2. Find flow keeps working: suggested searches, results, saving.
    await page.click('button:has-text("Suggest searches from my brief")'); await page.waitForSelector('.suggest .chip');
    await page.waitForSelector('.masonry .tile'); ok('suggested searches load results', (await page.$$('.masonry .tile')).length > 0);
    await page.click('.suggest .chip >> nth=1'); await page.waitForSelector('.suggest .chip.on >> nth=0'); await page.waitForSelector('.masonry .tile');
    ok('choosing another suggestion shows results', (await page.$$('.masonry .tile')).length > 0);
    await page.click('.masonry .tile .savebtn.primary:not(.icon) >> nth=0'); await page.waitForSelector('.toast:has-text("Saved to")');
    await clean('Find: suggestions, results and save');

    // 3. Edit the brief, then switch tab before the autosave fires: no error, and the edit is still saved.
    await page.click('nav.tabs >> text=Overview'); await page.waitForSelector('#b-desc');
    await typeAtEnd(' for home brewers'); await page.click('nav.tabs >> text=Inspiration'); await page.waitForURL(/inspiration/); await settle(1500);
    await clean('edit brief → Inspiration tab');
    ok('the edit is saved after leaving Overview', (await brief(pidA)) === 'A premium Japanese-inspired coffee brand for home brewers', await brief(pidA));

    // 4. Every project tab, then back to Overview: the status indicator still reports normally.
    for (const t of ['Moodboard', 'AI Insights', 'Creative Direction', 'Inspiration', 'Overview']) { await page.click(`nav.tabs >> text=${t}`); await page.waitForSelector('nav.tabs a.on:has-text("' + t + '")'); }
    await page.waitForSelector('#b-desc'); await clean('navigation between project tabs');
    await typeAtEnd('!'); await page.waitForSelector('#brief-state:has-text("Editing")');
    await page.click('h2:has-text("At a glance")'); await page.waitForSelector('#brief-state:has-text("Saved")');
    ok('brief status still shows Editing… then Saved on Overview', true);

    // 5. A failed save still offers Retry, and Retry saves.
    await page.route(`**/api/projects/${pidA}`, r => r.request().method() === 'PATCH' ? r.abort() : r.continue());
    await typeAtEnd('!'); await page.click('h2:has-text("At a glance")');
    await page.waitForSelector('#brief-state:has-text("Not saved")'); ok('failed save shows Not saved with Retry', await page.isVisible('#brief-state >> text=Retry'));
    await page.unroute(`**/api/projects/${pidA}`);
    await page.click('#brief-state >> text=Retry'); await page.waitForSelector('#brief-state:has-text("Saved")');
    ok('Retry saves the brief', (await brief(pidA)).endsWith('!!'));
    jsErrors.length = 0;

    // 6. Leaving one project's Overview for another project must not save the brief into the other project.
    const pidB = await page.evaluate(async () => (await (await fetch('/api/projects', { method: 'POST', headers: { 'X-ATLAS': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ description: 'A calm website for a yoga studio' }) })).json()).project.id);
    await page.goto(`${BASE}/p/${pidA}/overview`); await page.waitForSelector('#b-desc'); const beforeA = await page.inputValue('#b-desc');
    await typeAtEnd(' (A)');
    // Browser history navigation (as with Back/Forward) leaves while the typing autosave is still pending.
    await page.evaluate((id) => { history.pushState(null, '', `/p/${id}/overview`); dispatchEvent(new PopStateEvent('popstate')); }, pidB);
    await page.waitForSelector('h1.ptitle:has-text("yoga")'); await settle(1500);
    await clean('edit brief → another project via history');
    ok('the edit is saved to the project it was made in', (await brief(pidA)) === beforeA + ' (A)', await brief(pidA));
    ok('the other project\'s brief is untouched', (await brief(pidB)) === 'A calm website for a yoga studio', await brief(pidB));
    ok('the other project\'s Overview shows its own brief', (await page.inputValue('#b-desc')) === 'A calm website for a yoga studio');

    // ---------- 7. Repeated saves show one toast, not a stack ----------
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`${BASE}/p/${pidB}/inspiration/find?q=coffee`); await page.waitForSelector('.masonry .tile');
      for (let i = 0; i < 4; i++) { await page.click('.masonry .tile .savebtn.primary:not(.icon) >> nth=0'); await page.waitForTimeout(150); }
      await page.waitForTimeout(500);
      const toasts = await page.$$eval('#toasts .toast:not(.leaving)', els => els.map(e => { const r = e.getBoundingClientRect(); return { key: e.dataset.key, top: r.top, bottom: r.bottom, text: e.querySelector('.grow').childNodes[0].textContent }; }));
      ok(`four quick saves show a single save toast at ${w}px`, toasts.filter(t => t.key === 'save').length === 1, toasts.map(t => t.text).join(' | '));
      ok(`no toasts overlap at ${w}px`, toasts.every((t, i) => i === 0 || t.top >= toasts[i - 1].bottom));
      const savedN = (await page.evaluate(async (id) => (await (await fetch('/api/projects/' + id)).json()).refs.length, pidB));
      await page.click('#toasts .toast[data-key="save"] button:has-text("Undo")'); await page.waitForSelector('.toast:has-text("Save undone")');
      ok(`Undo on the single toast undoes the latest save at ${w}px`, (await page.evaluate(async (id) => (await (await fetch('/api/projects/' + id)).json()).refs.length, pidB)) === savedN - 1);
      ok(`"Save undone" replaces the save toast at ${w}px`, (await page.$$('#toasts .toast[data-key="save"]:not(.leaving)')).length === 1);
    }
    await page.setViewportSize({ width: 1440, height: 900 });

    // ---------- 8. Image placeholders always resolve: loaded, or a clear unavailable state ----------
    // Every image in view must either be fully decoded or marked failed (with its container showing the unavailable state).
    const unresolved = () => page.$$eval('img', imgs => imgs.filter(i => { const r = i.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; })
      .filter(i => !(i.complete && i.naturalWidth > 0) && !(i.dataset.failed && i.parentElement.closest('.img-failed, .tile, .mitem, .thumb, .pi, .catart, .qt, .img'))).map(i => i.getAttribute('src') || '(no src)'));
    const views = ['/projects', '/explore', `/explore?q=coffee`, `/p/${pidB}/inspiration/saved`, `/p/${pidB}/moodboard`, `/p/${pidB}/inspiration/find?q=ceramic`];
    let bad = [];
    for (const v of views) { await page.goto(BASE + v); await page.waitForSelector('#content h1'); await page.waitForTimeout(1200); bad = bad.concat((await unresolved()).map(s => `${v}: ${s}`)); }
    ok('all visible images load when the server is healthy', !bad.length, bad.slice(0, 3).join(' | '));
    ok('no image is marked failed when the server is healthy', (await page.$$('.img-failed')).length === 0);
    await page.route('**/api/provider/thumb/**', r => r.fulfill({ status: 404, body: '' }));
    await page.route('**/api/refs/*/thumb', r => r.fulfill({ status: 404, body: '' }));
    await page.route('**/api/refs/*/file', r => r.fulfill({ status: 404, body: '' }));
    bad = [];
    for (const v of views) { await page.goto(BASE + v); await page.waitForSelector('#content h1'); await page.waitForTimeout(1200); bad = bad.concat((await unresolved()).map(s => `${v}: ${s}`)); }
    ok('when images fail, every visible one shows a failed state (none left loading)', !bad.length, bad.slice(0, 3).join(' | '));
    await page.goto(`${BASE}/p/${pidB}/inspiration/saved`); await page.waitForSelector('.tile.img-failed');
    ok('failed tiles say "Image unavailable" and keep their size', await page.$eval('.tile.img-failed', t => getComputedStyle(t, '::after').content.includes('Image unavailable') && t.getBoundingClientRect().height > 60));
    await page.click('.tile-open >> nth=0'); await page.waitForSelector('.drawer'); await page.waitForTimeout(500);
    ok('the detail view shows an unavailable state for a failed image', await page.$eval('.detail .img', el => el.classList.contains('img-failed') && getComputedStyle(el, '::after').content.includes('Image unavailable')));
    await page.keyboard.press('Escape'); await page.unrouteAll();
    jsErrors.length = 0; // deliberate 404s above

    // ---------- 9. Creative Direction Markdown export downloads as a .md file ----------
    const pidJ = await page.evaluate(async (H) => {
      const j = async (u, o = {}) => (await fetch(u, { headers: H, ...o })).json();
      const p = (await j('/api/projects', { method: 'POST', body: JSON.stringify({ description: 'コーヒーのブランド' }) })).project; // a title with no Latin letters
      const s = await j(`/api/search/images?q=coffee&project=${p.id}`);
      for (const r of s.results.slice(0, 6)) await j('/api/refs/provider', { method: 'POST', body: JSON.stringify({ providerId: r.providerId, projectId: p.id }) });
      const wait = async (kind) => { for (let i = 0; i < 60; i++) { const st = await j('/api/projects/' + p.id); if (!st.jobs.some(x => x.kind === kind && x.status === 'running')) return st; await new Promise(r => setTimeout(r, 500)); } };
      await j(`/api/projects/${p.id}/insights/generate`, { method: 'POST', body: '{}' }); await wait('insights');
      await j(`/api/projects/${p.id}/direction/generate`, { method: 'POST', body: '{}' }); const st = await wait('direction');
      await j(`/api/projects/${p.id}/direction/${st.direction.draft.id}/accept`, { method: 'POST', body: '{}' });
      return p.id;
    }, { 'X-ATLAS': '1', 'Content-Type': 'application/json' });
    for (const [pidX, label] of [[pidJ, 'non-Latin title']]) {
      await page.goto(`${BASE}/p/${pidX}/direction`); await page.waitForSelector('button:has-text("Export")');
      await page.click('button:has-text("Export") >> nth=0'); await page.waitForSelector('#ex-md');
      const preview = await page.inputValue('#ex-md');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('a:has-text("Download .md")')]);
      const file = await dl.path(); const text = fs.readFileSync(file, 'utf8');
      ok(`export downloads a .md file (${label})`, /^[a-z0-9][a-z0-9-]*-direction\.md$/.test(dl.suggestedFilename()), dl.suggestedFilename());
      ok(`downloaded Markdown matches the preview (${label})`, text === preview);
      ok(`downloaded Markdown has the direction and Credits (${label})`, text.startsWith('# Creative direction:') && text.includes('## Credits'));
      await page.keyboard.press('Escape');
    }
    const hdr = await page.evaluate(async (id) => { const r = await fetch(`/api/projects/${id}/direction/export?download=1`); return [r.headers.get('content-type'), r.headers.get('content-disposition')]; }, pidJ);
    ok('export is served as text/markdown with an attachment filename', /text\/markdown/.test(hdr[0]) && /attachment; filename="[a-z0-9-]+-direction\.md"/.test(hdr[1] || ''), hdr.join(' · '));
  } catch (e) { ok('unexpected error', false, e.message.split('\n')[0]); }
  finally {
    await browser.close(); srv.kill(); fs.rmSync(dataDir, { recursive: true, force: true });
    const failed = results.filter(r => !r[0]).length; console.log(`\n${results.length - failed}/${results.length} checks passed`); process.exit(failed ? 1 : 0);
  }
}
main();
