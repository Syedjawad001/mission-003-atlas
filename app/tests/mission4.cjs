// Mission #004 regression tests (Playwright): Moodboard, touch, navigation, history, toasts, forms, layout and motion.
// Run: npm run test:mission4   (starts a server on a temporary data dir with the sample image library)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');

const PORT = process.env.M4_PORT || 3997; const BASE = `http://localhost:${PORT}`;
const results = []; const jsErrors = [];
const ok = (name, cond, extra = '') => { results.push([!!cond, name]); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  · ' + extra : ''}`); };
const H = { 'X-ATLAS': '1', 'Content-Type': 'application/json' };

async function main() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-m4-'));
  const env = { ...process.env, PORT: String(PORT), ATLAS_DATA_DIR: dataDir, ATLAS_IMAGE_PROVIDER: 'fixture', ANTHROPIC_API_KEY: '' };
  const srv = spawn(process.execPath, ['--no-warnings', path.join(__dirname, '..', 'server', 'index.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  srv.stderr.on('data', d => process.stderr.write('[server] ' + d));
  await new Promise((res) => srv.stdout.on('data', d => String(d).includes('running') && res()));
  const browser = await chromium.launch();
  const watch = (p) => { p.on('pageerror', e => jsErrors.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) jsErrors.push(m.text()); }); };
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage(); watch(page);
    const settle = (ms = 300) => page.waitForTimeout(ms);
    await page.goto(BASE + '/signup'); await page.fill('#a-name', 'Noa Park'); await page.fill('#a-email', 'noa@example.com'); await page.fill('#a-pw', 'correct-horse-4');
    await page.click('button:has-text("Create account")'); await page.waitForSelector('#brief-in');

    // A project with 8 saved references and two sections: "Light" (4 images) and "Material" (2), two left in the tray.
    const setup = await page.evaluate(async (H) => {
      const j = async (u, o = {}) => (await fetch(u, { headers: H, ...o })).json();
      const p = (await j('/api/projects', { method: 'POST', body: JSON.stringify({ description: 'A premium Japanese-inspired coffee brand' }) })).project;
      const s = await j(`/api/search/images?q=coffee&project=${p.id}`);
      const refs = [];
      for (const r of s.results.slice(0, 8)) refs.push((await j('/api/refs/provider', { method: 'POST', body: JSON.stringify({ providerId: r.providerId, projectId: p.id }) })).ref.id);
      const a = (await j(`/api/projects/${p.id}/sections`, { method: 'POST', body: JSON.stringify({ name: 'Light' }) })).sectionId;
      const b = (await j(`/api/projects/${p.id}/sections`, { method: 'POST', body: JSON.stringify({ name: 'Material' }) })).sectionId;
      for (const [i, rid] of refs.slice(0, 6).entries()) await j(`/api/projects/${p.id}/board/move`, { method: 'POST', body: JSON.stringify({ refId: rid, sectionId: i < 4 ? a : b }) });
      return { pid: p.id, refs, a, b };
    }, H);
    const { pid, a: secA, b: secB } = setup;
    const order = (sid) => page.$$eval(`.section[data-drop="${sid}"] .mitem`, els => els.map(e => e.dataset.ref));
    const serverOrder = (sid) => page.evaluate(async ([pid, sid]) => (await (await fetch('/api/projects/' + pid)).json()).board.find(s => s.id === sid).items, [pid, sid]);

    // ---------- H5: optimistic moves ----------
    await page.goto(`${BASE}/p/${pid}/moodboard`); await page.waitForSelector('.section');
    const before = await order(secA);
    let release; const gate = new Promise(r => (release = r));
    await page.route('**/board/move', async (route) => { await gate; route.continue(); });
    await page.click(`.section[data-drop="${secA}"] .mitem >> nth=0 >> [data-act="itemMenu"]`); await page.click('.menu >> text=Move later');
    await settle(150);
    const optimistic = await order(secA);
    ok('move shows on screen before the server responds', optimistic[0] === before[1] && optimistic[1] === before[0], optimistic.slice(0, 2).join(','));
    release(); await page.waitForResponse('**/board/move'); await settle(400);
    ok('server confirms the same order', JSON.stringify(await serverOrder(secA)) === JSON.stringify(optimistic));
    ok('board unchanged after confirmation', JSON.stringify(await order(secA)) === JSON.stringify(optimistic));
    await page.unroute('**/board/move');
    await page.reload(); await page.waitForSelector('.section');
    ok('move persists after reload', JSON.stringify(await order(secA)) === JSON.stringify(optimistic));

    // two quick moves are applied in order (no lost or duplicated update)
    const first = (await order(secA))[0];
    await page.click(`.section[data-drop="${secA}"] .mitem >> nth=0 >> [data-act="itemMenu"]`); await page.click('.menu >> text=Material');
    await page.click(`.section[data-drop="${secA}"] .mitem >> nth=0 >> [data-act="itemMenu"]`); await page.click('.menu >> text=Material');
    await settle(900);
    const srvA = await serverOrder(secA), srvB = await serverOrder(secB);
    ok('rapid moves all reach the server in order', srvA.length === 2 && srvB.length === 4 && srvB.includes(first), `A=${srvA.length} B=${srvB.length}`);
    ok('screen matches server after rapid moves', JSON.stringify(await order(secB)) === JSON.stringify(srvB));

    // failure: the board is restored and the person is told
    const beforeFail = await order(secA);
    await page.route('**/board/move', r => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"Server error"}' }));
    await page.click(`.section[data-drop="${secA}"] .mitem >> nth=0 >> [data-act="itemMenu"]`); await page.click('.menu >> text=Remove from board');
    await page.waitForSelector('.toast.err:has-text("Couldn\'t update the board")');
    await settle(300);
    ok('failed move restores the board', JSON.stringify(await order(secA)) === JSON.stringify(beforeFail));
    await page.unroute('**/board/move');
    jsErrors.length = 0; // a deliberate 500 above

    // ---------- M18: drag with an insertion marker ----------
    await page.reload(); await page.waitForSelector('.section');
    const dragSrc = `.tray .mitem >> nth=0`; const srcId = await page.getAttribute(dragSrc, 'data-ref');
    const targetBox = await page.locator(`.section[data-drop="${secB}"] .mitem >> nth=1`).boundingBox();
    await page.hover(dragSrc); await page.mouse.down();
    await page.mouse.move(targetBox.x + 10, targetBox.y + targetBox.height / 2, { steps: 8 });
    await settle(100);
    const marker = await page.$$eval('.ins-before, .ins-after', els => els.map(e => e.dataset.ref));
    ok('dragging shows an insertion marker', marker.length === 1);
    await page.mouse.up(); await settle(700);
    const bOrder = await order(secB);
    ok('drop lands at the marked position', bOrder.indexOf(srcId) === 1, bOrder.indexOf(srcId));
    ok('marker is cleared after the drop', (await page.$$('.ins-before, .ins-after')).length === 0);
    ok('drop persists on the server', (await serverOrder(secB)).indexOf(srcId) === 1);

    // ---------- section delete is immediate, with Undo ----------
    await page.click(`.section[data-drop="${secB}"] [data-act="sectionMenu"]`); await page.click('.menu >> text=Delete section');
    await settle(100); ok('deleting a section updates the board immediately', !(await page.$(`.section[data-drop="${secB}"]`)));
    await page.waitForSelector('.toast:has-text("Deleted “Material”")'); await page.click('.toast button:has-text("Undo")');
    await page.waitForSelector('.section:has(input[value="Material"])'); ok('Undo restores the deleted section', true);

    // ---------- H3 / H4: touch ----------
    const m = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, storageState: await ctx.storageState() });
    const mp = await m.newPage(); watch(mp);
    await mp.goto(`${BASE}/p/${pid}/moodboard`); await mp.waitForSelector('.section .mitem');
    ok('Moodboard item menu is visible without hover', (await mp.$eval('.section .mitem .mmenu', e => getComputedStyle(e).opacity)) === '1');
    const sid0 = await mp.getAttribute('.section >> nth=0', 'data-drop'); const t0 = (await mp.$$eval(`.section[data-drop="${sid0}"] .mitem`, els => els.map(e => e.dataset.ref)));
    await mp.tap(`.section[data-drop="${sid0}"] .mitem >> nth=0 >> [data-act="itemMenu"]`); await mp.waitForSelector('.menu.sheet');
    await mp.tap('.menu >> text=Move later'); await mp.waitForTimeout(700);
    const t1 = await mp.$$eval(`.section[data-drop="${sid0}"] .mitem`, els => els.map(e => e.dataset.ref));
    ok('items can be rearranged by touch', t1[1] === t0[0]);
    const sizes = await mp.evaluate(() => {
      const hit = (el) => { const r = el.getBoundingClientRect(); const a = getComputedStyle(el, '::after'); const ext = a.content !== 'none' && a.position === 'absolute' ? -parseFloat(a.top || 0) : 0; return Math.min(r.width, r.height) + 2 * Math.max(0, ext); };
      const sel = ['.mitem [data-act="itemMenu"]', '.section-head [data-act="sectionMenu"]', '.avatar', '.bottombar a', 'nav.tabs a', '.btn'];
      return sel.map(s => [s, Math.min(...[...document.querySelectorAll(s)].filter(e => e.getClientRects().length).map(hit))]);
    });
    const small = sizes.filter(([, v]) => v < 44);
    ok('touch targets are at least 44px on mobile', !small.length, small.map(([s, v]) => `${s}=${Math.round(v)}`).join(' '));
    ok('inputs are 16px on touch (no iOS zoom)', (await mp.$eval('#gs', e => getComputedStyle(e).fontSize)) === '16px');
    await m.close();

    // ---------- H6: navigation feedback and project data reuse ----------
    const projectGets = []; page.on('request', r => { if (r.method() === 'GET' && r.url().endsWith(`/api/projects/${pid}`)) projectGets.push(r.url()); });
    await page.goto(`${BASE}/p/${pid}/overview`); await page.waitForSelector('#b-desc'); projectGets.length = 0;
    for (const t of ['Moodboard', 'AI Insights', 'Creative Direction', 'Overview']) { await page.click(`nav.tabs >> text=${t}`); await page.waitForSelector(`nav.tabs a.on:has-text("${t}")`); await settle(150); }
    ok('switching project tabs reuses project data (no refetch)', projectGets.length === 0, `${projectGets.length} GETs`);
    await page.click('nav.rail >> text=Explore'); await page.waitForSelector('h1:has-text("Explore")');
    await page.route(`**/api/projects/${pid}`, async (r) => { await new Promise(res => setTimeout(res, 900)); r.continue(); });
    await page.click('nav.rail >> text=Projects'); await page.waitForSelector('.pcard'); projectGets.length = 0;
    // Let the page's short entrance finish first: Playwright only clicks once the card stops moving, which would
    // otherwise shift the click past the timing below. (Real clicks aren't delayed: cards stay clickable while entering.)
    await page.waitForFunction(() => !window.gsap || !window.gsap.globalTimeline.getChildren(true, true, false).some(t => (t.targets?.() || []).some(x => x instanceof Element)), null, { timeout: 3000 }).catch(() => {});
    const nav = page.click('.pcard >> nth=0 >> a'); await settle(400);
    ok('slow navigation shows the progress bar', await page.evaluate(() => document.documentElement.classList.contains('loading')));
    ok('content is marked busy while loading', (await page.getAttribute('#content', 'aria-busy')) === 'true');
    await nav; await page.waitForSelector('h1.ptitle'); await page.unroute(`**/api/projects/${pid}`);
    ok('arriving from another page fetches fresh project data', projectGets.length === 1);
    ok('progress bar clears after loading', !(await page.evaluate(() => document.documentElement.classList.contains('loading'))));

    // ---------- H7: masonry in reading order; Load more doesn't move earlier tiles ----------
    await page.goto(`${BASE}/explore?q=coffee`); await page.waitForSelector('.masonry .tile'); await settle(300);
    const rects = () => page.$$eval('.masonry > .tile', els => els.map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY)]; }));
    const r1 = await rects(); const cols = new Set(r1.map(r => r[0])).size;
    const firstRow = r1.slice(0, cols);
    ok('masonry fills the first row left to right', cols >= 2 && firstRow.every((r, i) => r[1] === firstRow[0][1] && (i === 0 || r[0] > firstRow[i - 1][0])), `${cols} cols`);
    ok('each tile starts no higher than the tile before it in its column', r1.every((r, i) => r1.slice(0, i).filter(q => q[0] === r[0]).every(q => q[1] < r[1])));
    await page.click('button:has-text("Load more")'); await page.waitForFunction((n) => document.querySelectorAll('.masonry > .tile').length > n, r1.length);
    const r2 = await rects();
    ok('Load more leaves earlier tiles exactly where they were', JSON.stringify(r2.slice(0, r1.length)) === JSON.stringify(r1), `${r1.length}→${r2.length}`);

    // ---------- M14: Explore state in the URL; Back and Forward ----------
    await page.goto(`${BASE}/explore`); await page.waitForSelector('.catcard');
    ok('Explore landing has no duplicate category chips (M4)', (await page.$$('.chip[data-act="exCat"]')).length === 0);
    await page.waitForFunction(() => document.querySelectorAll('.catart img').length > 0, null, { timeout: 8000 }).catch(() => {});
    ok('category cards show images from their category (M4)', (await page.$$('.catart img')).length > 0);
    await page.fill('#ex-q', 'ceramic'); await page.press('#ex-q', 'Enter'); await page.waitForURL(/explore\?q=ceramic/); await page.waitForSelector('.masonry .tile');
    ok('Explore search is in the URL', page.url().endsWith('/explore?q=ceramic'));
    // the announcer is filled a moment after rendering, so the change is noticed by screen readers
    ok('search result count is announced (M6)', await page.waitForFunction(() => /images shown/.test(document.getElementById('announcer').textContent), null, { timeout: 3000 }).then(() => true, () => false));
    await page.click('.chip[data-act="exCat"] >> nth=1'); await page.waitForURL(/cat=/); await page.waitForSelector('.chip.on');
    ok('selected category exposes aria-pressed (M5)', (await page.getAttribute('.chip.on', 'aria-pressed')) === 'true');
    await page.goBack(); await page.waitForURL(/q=ceramic/); await page.waitForFunction(() => document.getElementById('ex-q')?.value === 'ceramic');
    ok('Back restores the previous search', true);
    await page.goBack(); await page.waitForSelector('.catcard'); ok('Back again returns to the Explore landing', page.url().endsWith('/explore'));
    await page.goForward(); await page.waitForSelector('.masonry .tile'); ok('Forward restores the search results', page.url().endsWith('q=ceramic'));
    await page.reload(); await page.waitForSelector('.masonry .tile'); ok('refresh keeps the search', (await page.inputValue('#ex-q')) === 'ceramic');

    // ---------- M15: filtering keeps results on screen while updating ----------
    await page.route('**/api/search/images**', async (r) => { await new Promise(res => setTimeout(res, 700)); r.continue(); });
    await page.click('label.toggle'); await settle(250);
    ok('changing a filter keeps current results visible (dimmed)', (await page.$$('.masonry.is-updating .tile')).length > 0 && !(await page.$('.skel')));
    await page.waitForSelector('.masonry:not(.is-updating) .tile'); await page.unroute('**/api/search/images**');
    ok('updated results replace the old ones', true);

    // ---------- H11: search scopes are named ----------
    ok('top search is labelled as workspace search', /workspace/i.test(await page.getAttribute('#gs', 'placeholder')) && (await page.getAttribute('#gs', 'type')) === 'search');
    ok('Explore search is labelled as image-library search', /image library/i.test(await page.getAttribute('#ex-q', 'placeholder')));

    // ---------- Find: query in the URL and kept across Inspiration tabs ----------
    await page.goto(`${BASE}/p/${pid}/inspiration/find`); await page.waitForSelector('#find-q');
    await page.fill('#find-q', 'ceramic'); await page.press('#find-q', 'Enter'); await page.waitForURL(/find\?q=ceramic/); await page.waitForSelector('.masonry .tile');
    await page.click('.seg >> text=Upload'); await page.waitForSelector('#dropzone'); await page.click('.seg >> text=Find'); await page.waitForSelector('.masonry .tile');
    ok('Find keeps its search when switching Inspiration tabs', (await page.inputValue('#find-q')) === 'ceramic');

    // ---------- H12: the detail drawer and browser history ----------
    await page.goto(`${BASE}/p/${pid}/inspiration/saved`); await page.waitForSelector('.tile-open');
    const savedURL = page.url(); const len0 = await page.evaluate(() => history.length);
    await page.click('.tile-open >> nth=0'); await page.waitForSelector('.drawer');
    await page.goBack(); await page.waitForSelector('.drawer', { state: 'detached' });
    ok('Back closes the drawer and stays on the page', page.url() === savedURL && await page.isVisible('.masonry'));
    await page.click('.tile-open >> nth=0'); await page.waitForSelector('.drawer'); await page.click('.drawer [data-close]:visible'); await page.waitForSelector('.drawer', { state: 'detached' }); await settle(200);
    ok('closing the drawer leaves no extra history entry', (await page.evaluate(() => history.length)) === len0 + 1 && page.url() === savedURL);
    await page.goBack(); await page.waitForURL(u => !u.toString().endsWith('/inspiration/saved'));
    ok('Back after closing leaves the page (no duplicate entry)', !page.url().endsWith('/inspiration/saved'));
    await page.goto(`${BASE}/p/${pid}/inspiration/saved`); await page.waitForSelector('.tile-open');
    await page.click('.tile-open >> nth=0'); await page.waitForSelector('.drawer .kv');
    await page.click('.drawer a.link:has-text("View at source"), .drawer a[href^="/"]').catch(() => {});
    jsErrors.length = 0;

    // ---------- H8: toasts ----------
    const MAC = await page.evaluate(() => /Mac/.test(navigator.platform));
    await page.goto(`${BASE}/p/${pid}/moodboard`); await page.waitForSelector('.section .mitem');
    await page.click('.section .mitem >> nth=0 >> [data-act="itemMenu"]'); await page.click('.menu >> text=Remove from board');
    await page.waitForSelector('.toast:has-text("Removed from the board")');
    await page.click('nav.tabs >> text=Overview'); await page.waitForSelector('#b-desc');
    ok('toasts survive navigation', !!(await page.$('.toast:has-text("Removed from the board")')));
    await page.goto(`${BASE}/p/${pid}/inspiration/saved`); await page.waitForSelector('.tile-open');
    await page.click('[data-act="savedSelect"]'); await page.click('.tile-open >> nth=0'); await page.click('[data-act="bulkRemove"]');
    // a reference on the board asks for confirmation first; otherwise it's removed straight away with Undo
    if (await page.waitForSelector('#cfm-ok, .toast:has-text("Removed 1 reference")').then(el => el.getAttribute('id')) === 'cfm-ok') await page.click('#cfm-ok');
    await page.waitForSelector('.toast:has-text("Removed 1 reference")');
    ok('Undo toast tells screen-reader users about the keyboard shortcut', /to undo/.test(await page.textContent('.toast:has-text("Removed 1 reference") .sr')));
    const count1 = (await page.$$('.masonry .tile')).length;
    await page.hover('.toast:has-text("Removed 1 reference")'); await page.waitForTimeout(11000);
    ok('a hovered toast stays open past its timeout', !!(await page.$('.toast:has-text("Removed 1 reference")')));
    await page.mouse.move(10, 10);
    await page.keyboard.press(MAC ? 'Meta+z' : 'Control+z'); await page.waitForSelector('.toast:has-text("Restored")');
    await page.waitForFunction((n) => document.querySelectorAll('.masonry .tile').length === n + 1, count1);
    ok('Cmd/Ctrl+Z triggers the most recent Undo', true);

    // ---------- M1 / M13: exit motion, and none when reduced motion is requested ----------
    if ((await page.getAttribute('[data-act="savedSelect"]', 'aria-pressed')) === 'true') await page.click('[data-act="savedSelect"]'); // leave Select mode if it's on
    await page.click('.tile-open >> nth=0'); await page.waitForSelector('.drawer'); await page.keyboard.press('Escape');
    ok('closing the drawer plays an exit on a copy', !!(await page.$('.overlay-exit .drawer')));
    ok('the real overlay is cleared at once', (await page.$eval('#overlay', e => e.innerHTML)) === '');
    const rm = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', storageState: await ctx.storageState() });
    const rp = await rm.newPage(); watch(rp);
    await rp.goto(`${BASE}/p/${pid}/inspiration/saved`); await rp.waitForSelector('.tile-open'); await rp.click('.tile-open >> nth=0'); await rp.waitForSelector('.drawer'); await rp.keyboard.press('Escape');
    ok('reduced motion: overlays close without an exit animation', !(await rp.$('.overlay-exit')));
    ok('reduced motion: looping animations run once', (await rp.evaluate(() => { const s = document.createElement('span'); s.className = 'spin'; document.body.append(s); const v = getComputedStyle(s).animationIterationCount; s.remove(); return v; })) === '1');
    await rm.close();

    // ---------- M7: inline form errors ----------
    const anon = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const ap = await anon.newPage(); watch(ap);
    await ap.goto(`${BASE}/signup`); await ap.waitForSelector('h1'); await ap.click('button:has-text("Create account")');
    ok('empty sign-up shows errors under each field', (await ap.textContent('#a-name-err')).length > 0 && (await ap.textContent('#a-email-err')).length > 0 && (await ap.textContent('#a-pw-err')).length > 0);
    ok('invalid fields are marked aria-invalid and linked to their message', (await ap.getAttribute('#a-email', 'aria-invalid')) === 'true' && /a-email-err/.test(await ap.getAttribute('#a-email', 'aria-describedby')));
    ok('focus moves to the first invalid field', (await ap.evaluate(() => document.activeElement.id)) === 'a-name');
    await ap.fill('#a-name', 'A'); await ap.fill('#a-email', 'not-an-email'); await ap.fill('#a-pw', 'short'); await ap.click('button:has-text("Create account")');
    ok('format errors are explained', /name@example\.com/.test(await ap.textContent('#a-email-err')) && /8 characters/.test(await ap.textContent('#a-pw-err')));
    await ap.setViewportSize({ width: 390, height: 844 }); ok('mobile sign-in shows the ATLAS brand', await ap.isVisible('.auth-brand'));
    await anon.close();
    await page.goto(`${BASE}/settings`); await page.waitForSelector('#s-cur');
    await page.click('button:has-text("Change password")');
    ok('password change shows inline errors', (await page.textContent('#s-new-err')).length > 0 && (await page.getAttribute('#s-cur', 'aria-invalid')) === 'true');
    ok('Settings email field is labelled', (await page.evaluate(() => document.getElementById('s-email').labels.length)) === 1);

    // ---------- M8: Enter during IME composition doesn't submit ----------
    await page.goto(`${BASE}/`); await page.waitForSelector('#brief-in'); await page.fill('#brief-in', 'コーヒー');
    await page.evaluate(() => document.getElementById('brief-in').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true })));
    await settle(400); ok('Enter while composing (IME) does not start a project', page.url() === BASE + '/');
    await page.fill('#brief-in', ''); await page.press('#brief-in', 'Enter');
    ok('empty brief shows an inline error, not just a toast', (await page.textContent('#brief-in-err')).length > 0 && (await page.getAttribute('#brief-in', 'aria-invalid')) === 'true');

    // ---------- M9 / M16 / M5: insights and direction ----------
    await page.evaluate(async ([pid, H]) => {
      const wait = async (kind) => { for (let i = 0; i < 60; i++) { const s = await (await fetch('/api/projects/' + pid)).json(); if (!s.jobs.some(j => j.kind === kind && j.status === 'running')) return s; await new Promise(r => setTimeout(r, 500)); } };
      await fetch(`/api/projects/${pid}/insights/generate`, { method: 'POST', headers: H, body: '{}' }); await wait('insights');
      await fetch(`/api/projects/${pid}/direction/generate`, { method: 'POST', headers: H, body: '{}' }); const s = await wait('direction');
      await fetch(`/api/projects/${pid}/direction/${s.direction.draft.id}/accept`, { method: 'POST', headers: H, body: '{}' });
    }, [pid, H]);
    await page.goto(`${BASE}/p/${pid}/insights`); await page.waitForSelector('.icard');
    const dt = await page.$('details.dt');
    if (dt) {
      await page.click('details.dt >> nth=0 >> summary'); await page.click('.icard [data-act="insPin"] >> nth=0'); await page.waitForSelector('.icard.pinned');
      ok('open disclosures stay open after a re-render (M16)', await page.$eval('details.dt', d => d.open));
    } else ok('open disclosures stay open after a re-render (M16)', false, 'no details.dt rendered');
    ok('Pin exposes aria-pressed (M5)', (await page.getAttribute('.icard.pinned [data-act="insPin"]', 'aria-pressed')) === 'true');
    await page.goto(`${BASE}/p/${pid}/direction`); await page.waitForSelector('#sec-themes');
    for (const k of ['themes', 'style', 'palette', 'summary', 'questions']) {
      await page.click(`#sec-${k} [data-act="dirEdit"]`); await page.waitForSelector('#de-ok');
      const unlabelled = await page.$$eval('#overlay .modal-b input, #overlay .modal-b textarea', els => els.filter(el => !(el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby'))).length);
      ok(`every ${k} field has a label (M9)`, unlabelled === 0, `${unlabelled} unlabelled`);
      await page.keyboard.press('Escape'); await page.waitForSelector('#de-ok', { state: 'detached' });
    }

    // ---------- M6 / M5 / minor: states for assistive technology ----------
    await page.goto(`${BASE}/p/${pid}/overview`); await page.waitForSelector('#brief-state');
    ok('brief save status is a live region', (await page.getAttribute('#brief-state', 'role')) === 'status');
    ok('"More details" reports aria-expanded', ['true', 'false'].includes(await page.getAttribute('[data-act="briefMore"]', 'aria-expanded')));
    const j = await page.$$eval('.journey li', lis => ({ n: lis.length, done: lis.filter(l => l.classList.contains('done')).length, cur: lis.filter(l => l.getAttribute('aria-current') === 'step').length, sr: lis.filter(l => /\((done|current step)\)/.test(l.querySelector('.sr')?.textContent || '')).length }));
    ok('journey exposes each step\'s state (aria-current on the current step; none once all are done)', j.cur === (j.done === j.n ? 0 : 1) && j.sr === j.done + j.cur, JSON.stringify(j));

    // ---------- M17: failed images keep their space and say so ----------
    await page.route('**/api/provider/thumb/**', r => r.fulfill({ status: 404, body: '' }));
    await page.goto(`${BASE}/explore?q=texture`); await page.waitForSelector('.masonry .tile'); await settle(600);
    const failed = await page.$$eval('.tile.img-failed', els => els.map(e => e.getBoundingClientRect().height));
    ok('failed images show an unavailable state', failed.length > 0);
    ok('failed images keep their reserved height', failed.every(h => h > 60));
    await page.unroute('**/api/provider/thumb/**');

    // ---------- responsive layouts and Back/Forward between pages ----------
    const screens = ['/', '/projects', '/explore', '/explore?q=coffee', '/collections', `/p/${pid}/overview`, `/p/${pid}/inspiration/saved`, `/p/${pid}/moodboard`, `/p/${pid}/insights`, `/p/${pid}/direction`, '/settings'];
    for (const w of [1440, 900, 390, 375]) {
      const c = await browser.newContext({ viewport: { width: w, height: 900 }, ...(w < 500 ? { isMobile: true, hasTouch: true } : {}), storageState: await ctx.storageState() });
      const cp = await c.newPage(); watch(cp); const over = [];
      for (const s of screens) { await cp.goto(BASE + s); await cp.waitForSelector('#content h1'); await cp.waitForTimeout(150); if (await cp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) over.push(s); }
      ok(`no horizontal overflow at ${w}px`, !over.length, over.join(', '));
      if (w < 500) {
        await cp.goto(`${BASE}/p/${pid}/direction`); await cp.waitForSelector('nav.tabs a.on');
        const vis = await cp.$eval('nav.tabs a.on', a => { const r = a.getBoundingClientRect(), b = a.parentElement.getBoundingClientRect(); return r.left >= b.left - 1 && r.right <= b.right + 1; });
        ok(`active Creative Direction tab is visible at ${w}px (M3)`, vis);
        await cp.goto(`${BASE}/p/${pid}/inspiration/saved`); await cp.waitForSelector('.tile-open'); await cp.tap('.tile-open >> nth=0'); await cp.waitForSelector('.drawer');
        const x = await cp.$eval('.drawer-x', b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && getComputedStyle(b).display !== 'none'; });
        ok(`drawer close button is pinned in view at ${w}px (H12)`, x);
        await cp.tap('.drawer-x'); await cp.waitForSelector('.drawer', { state: 'detached' });
        await cp.click('[data-act="accountMenu"]'); await cp.waitForSelector('.menu.sheet');
        ok(`mobile menu sheet has a scrim and locks page scroll at ${w}px (M2)`, !!(await cp.$('.menu-scrim')) && await cp.evaluate(() => document.documentElement.classList.contains('scroll-lock')));
        await cp.tap('.menu-scrim', { position: { x: 20, y: 20 } }); await cp.waitForSelector('.menu-scrim', { state: 'detached' });
        ok(`closing the sheet unlocks scrolling at ${w}px`, !(await cp.evaluate(() => document.documentElement.classList.contains('scroll-lock'))));
        if (w === 375) {
          await cp.goto(`${BASE}/`); await cp.waitForSelector('#brief-in');
          const [ta, bt] = await Promise.all([cp.$eval('#brief-in', e => e.getBoundingClientRect()), cp.$eval('.composer .btn', e => e.getBoundingClientRect())]);
          ok('Home composer stacks the button under the text at 375px', bt.top >= ta.bottom - 1);
        }
      }
      await c.close();
    }
    await page.goto(`${BASE}/`); await page.waitForSelector('h1'); await page.click('nav.rail >> text=Projects'); await page.waitForSelector('h1:has-text("Projects")');
    await page.click('.pcard >> nth=0 >> a'); await page.waitForSelector('h1.ptitle'); await page.click('nav.tabs >> text=Moodboard'); await page.waitForSelector('.section');
    await page.goBack(); await page.waitForSelector('#b-desc'); ok('Back returns to the previous project tab', /\/overview$|\/p\/[^/]+$/.test(page.url()));
    await page.goBack(); await page.waitForSelector('h1:has-text("Projects")'); ok('Back returns to Projects', page.url().endsWith('/projects'));
    await page.goForward(); await page.waitForSelector('h1.ptitle'); ok('Forward returns to the project', /\/p\//.test(page.url()));
  } catch (e) { ok('unexpected error', false, e.message.split('\n')[0]); }
  finally {
    ok('no console errors', jsErrors.length === 0, jsErrors.slice(0, 3).join(' | '));
    await browser.close(); srv.kill(); fs.rmSync(dataDir, { recursive: true, force: true });
    const failed = results.filter(r => !r[0]).length; console.log(`\n${results.length - failed}/${results.length} checks passed`); process.exit(failed ? 1 : 0);
  }
}
main();
