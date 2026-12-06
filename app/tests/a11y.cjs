// Keyboard and accessibility behaviour (Playwright): skip link, headings, tiles, focus management, menus, dialogs, polling.
// Run: npm run test:a11y   (starts a server on a temporary data dir with the sample image library)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');

const PORT = process.env.A11Y_PORT || 3989; const BASE = `http://localhost:${PORT}`;
const results = []; const consoleErrors = [];
const ok = (name, cond, extra = '') => { results.push([!!cond, name]); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  · ' + extra : ''}`); };

async function main() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-a11y-'));
  const env = { ...process.env, PORT: String(PORT), ATLAS_DATA_DIR: dataDir, ATLAS_IMAGE_PROVIDER: 'fixture', ANTHROPIC_API_KEY: '' };
  const srv = spawn(process.execPath, ['--no-warnings', path.join(__dirname, '..', 'server', 'index.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  srv.stderr.on('data', d => process.stderr.write('[server] ' + d));
  await new Promise((res) => srv.stdout.on('data', d => String(d).includes('running') && res()));
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', e => consoleErrors.push(String(e)));
    const active = () => page.evaluate(() => { const a = document.activeElement; return { tag: a.tagName, id: a.id, act: a.dataset?.act, k: a.dataset?.k, dataId: a.dataset?.id, text: a.textContent.trim().slice(0, 40), cls: a.className, inOverlay: !!a.closest('#overlay'), inMenu: !!a.closest('.menu') }; });
    const h1Count = () => page.$$eval('h1', els => els.filter(e => e.getClientRects().length || e.classList.contains('sr')).length);
    const settle = () => page.waitForTimeout(300);

    // ---------- auth ----------
    await page.goto(BASE + '/signup'); await page.waitForSelector('h1'); // the app renders after its async boot
    ok('auth: exactly one h1', (await h1Count()) === 1);
    await page.fill('#a-name', 'Kai Morgan'); await page.fill('#a-email', 'kai@example.com'); await page.fill('#a-pw', 'correct-horse-2');
    await page.click('button:has-text("Create account")'); await page.waitForSelector('text=What are you creating?');

    // Set up a project with three saved references through the API.
    const pid = await page.evaluate(async () => {
      const h = { 'X-ATLAS': '1', 'Content-Type': 'application/json' };
      const p = await (await fetch('/api/projects', { method: 'POST', headers: h, body: JSON.stringify({ description: 'A calm website for a yoga studio' }) })).json();
      const s = await (await fetch(`/api/search/images?q=ceramic&project=${p.project.id}`, { headers: h })).json();
      for (const r of s.results.slice(0, 3)) await fetch('/api/refs/provider', { method: 'POST', headers: h, body: JSON.stringify({ providerId: r.providerId, projectId: p.project.id }) });
      return p.project.id;
    });
    ok('setup: project with saved references', !!pid);

    // ---------- H10: skip link and headings ----------
    await page.goto(BASE + '/'); await page.waitForSelector('h1');
    await page.keyboard.press('Tab'); let a = await active();
    ok('skip link is the first tab stop', a.cls.includes('skip'), a.text);
    ok('skip link is visible when focused', await page.isVisible('.skip'));
    await page.keyboard.press('Enter'); a = await active();
    ok('skip link moves focus to the page heading', a.tag === 'H1');
    const screens = ['/', '/projects', '/explore', '/collections', '/search', '/settings', '/nowhere',
      `/p/${pid}/overview`, `/p/${pid}/inspiration/find`, `/p/${pid}/inspiration/upload`, `/p/${pid}/inspiration/saved`, `/p/${pid}/moodboard`, `/p/${pid}/insights`, `/p/${pid}/direction`];
    const bad = [];
    for (const s of screens) { await page.goto(BASE + s); await page.waitForSelector('#content h1'); if ((await h1Count()) !== 1) bad.push(s); }
    ok('every screen has exactly one h1', !bad.length, bad.join(', '));
    await page.goto(`${BASE}/p/${pid}/overview`); await page.waitForSelector('h1.ptitle');
    ok('project title is the h1 (switcher stays a button inside it)', await page.isVisible('h1.ptitle > button.switcher'));

    // ---------- C1 / H1: tiles ----------
    await page.goto(`${BASE}/p/${pid}/inspiration/saved`); await page.waitForSelector('.masonry .tile');
    const structure = await page.evaluate(() => ({
      divButtons: document.querySelectorAll('[role="button"]:not(button):not(a)').length,
      nested: document.querySelectorAll('button button, button a, a button, [role="button"] button, [role="button"] a').length,
      openers: document.querySelectorAll('.masonry .tile > button.tile-open').length,
      tiles: document.querySelectorAll('.masonry .tile').length,
    }));
    ok('no div/span pretending to be a button', structure.divButtons === 0);
    ok('no nested interactive elements', structure.nested === 0);
    ok('every tile opens through a native button', structure.openers === structure.tiles && structure.tiles === 3);
    const firstId = await page.getAttribute('.tile-open >> nth=0', 'data-id');
    await page.focus('.tile-open >> nth=0'); await page.keyboard.press('Enter'); await page.waitForSelector('.drawer');
    ok('Enter on a tile opens the detail drawer', true); await settle();
    a = await active(); ok('focus moves into the drawer', a.inOverlay);
    ok('page behind the drawer is inert', await page.evaluate(() => document.getElementById('root').inert === true));
    let escaped = false; for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); if (!(await active()).inOverlay) escaped = true; }
    ok('Tab stays inside the drawer', !escaped);
    for (let i = 0; i < 12; i++) { await page.keyboard.press('Shift+Tab'); if (!(await active()).inOverlay) escaped = true; }
    ok('Shift+Tab stays inside the drawer', !escaped);
    await page.keyboard.press('Escape'); await page.waitForSelector('.drawer', { state: 'detached' });
    a = await active(); ok('Escape returns focus to the tile that opened it', a.dataId === firstId && a.cls.includes('tile-open'));
    ok('page is interactive again after closing', await page.evaluate(() => document.getElementById('root').inert === false));
    await page.keyboard.press(' '); await page.waitForSelector('.drawer'); ok('Space on a tile opens the drawer', true);
    await settle(); await page.click('.drawer [data-close]:visible'); await page.waitForSelector('.drawer', { state: 'detached' });
    a = await active(); ok('close button returns focus to the tile', a.dataId === firstId);

    // ---------- C3: focus survives re-renders ----------
    await page.focus('[data-act="savedSource"][data-k="upload"]'); await page.keyboard.press('Enter');
    await page.waitForSelector('[data-act="savedSource"][data-k="upload"].on'); a = await active();
    ok('filter chip keeps focus after re-render', a.act === 'savedSource' && a.k === 'upload');
    await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Enter'); // back to "All"
    await page.waitForSelector('[data-act="savedSource"][data-k="all"].on'); a = await active();
    ok('focus follows keyboard navigation between chips', a.act === 'savedSource' && a.k === 'all');
    await page.focus('[data-act="savedSelect"]'); await page.keyboard.press('Enter'); await page.waitForSelector('button:has-text("Done")');
    a = await active(); ok('Select button keeps focus when it becomes Done', a.act === 'savedSelect' && a.text === 'Done');
    ok('selectable tiles expose aria-pressed', (await page.getAttribute('.tile-open >> nth=0', 'aria-pressed')) === 'false');
    await page.focus('.tile-open >> nth=0'); await page.keyboard.press('Enter'); await page.waitForSelector('.tile.selected');
    a = await active();
    ok('Enter selects a tile and focus stays on it', a.act === 'toggleSel' && a.dataId === firstId && (await page.getAttribute('.tile-open >> nth=0', 'aria-pressed')) === 'true');
    await page.focus('[data-act="savedSelect"]'); await page.keyboard.press('Enter');

    // ---------- C2: upload drop zone ----------
    await page.goto(`${BASE}/p/${pid}/inspiration/upload`); await page.waitForSelector('#dropzone');
    await page.focus('#dropzone [data-act="browseFiles"]'); a = await active();
    ok('drop zone has a focusable browse button', a.act === 'browseFiles');
    const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 3000 }).catch(() => null), page.keyboard.press('Enter')]);
    ok('Enter on browse opens the file picker', !!chooser);
    const [chooser2] = await Promise.all([page.waitForEvent('filechooser', { timeout: 3000 }).catch(() => null), page.click('#dropzone .ei')]);
    ok('clicking anywhere on the drop zone still opens the file picker', !!chooser2);

    // ---------- C6: menus ----------
    await page.goto(`${BASE}/p/${pid}/overview`); await page.waitForSelector('.switcher');
    await page.focus('.switcher'); await page.keyboard.press('Enter'); await page.waitForSelector('.menu');
    a = await active(); ok('menu opens with focus on the first item', a.inMenu);
    ok('trigger reports aria-expanded=true', (await page.getAttribute('.switcher', 'aria-expanded')) === 'true');
    ok('menu items have role=menuitem', await page.$$eval('.menu .mi', els => els.length > 0 && els.every(e => e.getAttribute('role') === 'menuitem')));
    const t1 = (await active()).text; await page.keyboard.press('ArrowDown'); const t2 = (await active()).text;
    ok('ArrowDown moves between menu items', t1 !== t2 && (await active()).inMenu);
    const ringed = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    ok('focused menu item shows a visible ring (H2)', ringed === 'solid');
    await page.keyboard.press('Escape'); await page.waitForSelector('.menu', { state: 'detached' });
    a = await active(); ok('Escape returns focus to the menu trigger', a.act === 'switcher');
    ok('trigger reports aria-expanded=false after closing', (await page.getAttribute('.switcher', 'aria-expanded')) === 'false');

    // ---------- H9: destructive confirmations default to Cancel ----------
    await page.keyboard.press('Enter'); await page.waitForSelector('.menu'); await page.keyboard.press('End');
    a = await active(); ok('End jumps to the last item (Delete)', /Delete this project/.test(a.text));
    await page.keyboard.press('Enter'); await page.waitForSelector('.modal'); await settle();
    a = await active(); ok('delete confirmation focuses Cancel, not Delete', a.text === 'Cancel', a.text);
    await page.keyboard.press('Enter'); await page.waitForSelector('.modal', { state: 'detached' });
    ok('pressing Enter on the default keeps the project', await page.isVisible('h1.ptitle'));
    a = await active(); ok('focus returns to the menu trigger after the dialog', a.act === 'switcher');

    // ---------- C6: modal focus trap ----------
    await page.keyboard.press('Enter'); await page.waitForSelector('.menu');
    await page.click('.menu >> text=Rename this project'); await page.waitForSelector('#pd-in'); await settle();
    a = await active(); ok('rename dialog focuses its field', a.id === 'pd-in');
    escaped = false; for (let i = 0; i < 6; i++) { await page.keyboard.press('Tab'); if (!(await active()).inOverlay) escaped = true; }
    ok('Tab stays inside the dialog', !escaped);
    await page.keyboard.press('Escape'); await page.waitForSelector('.modal', { state: 'detached' });
    a = await active(); ok('closing the dialog returns focus to the trigger', a.act === 'switcher');

    // ---------- H2: field focus ring ----------
    await page.focus('#gs');
    const gsBorder = await page.evaluate(() => getComputedStyle(document.getElementById('gs')).borderTopColor);
    ok('global search shows the accent border on focus', gsBorder === 'rgb(31, 77, 63)', gsBorder);

    // ---------- C4: polling doesn't disturb typing ----------
    // Simulate an AI job: running first, then finished. The server's brief stays at the old text so a re-render would wipe new typing.
    let jobStatus = 'running';
    await page.route(`**/api/projects/${pid}`, async (route) => {
      const resp = await route.fetch(); const j = await resp.json();
      j.jobs = [{ id: 'j_test', kind: 'insights', status: jobStatus, error: null, created_at: Date.now() }]; // the real server reports running jobs on every project response
      if (route.request().method() === 'GET') j.project.brief.description = 'A calm website for a yoga studio';
      return route.fulfill({ response: resp, json: j });
    });
    await page.goto(`${BASE}/p/${pid}/overview`); await page.waitForSelector('#b-desc');
    await page.evaluate(() => { document.getElementById('b-desc').dataset.marker = 'original'; });
    await page.focus('#b-desc'); await page.evaluate(() => { const t = document.getElementById('b-desc'); t.setSelectionRange(t.value.length, t.value.length); });
    await page.keyboard.type(' with morning classes');
    await page.waitForTimeout(3200); // at least one poll while the job is running
    ok('no full re-render while the job is still running', (await page.getAttribute('#b-desc', 'data-marker')) === 'original');
    await page.keyboard.type(' and tea');
    jobStatus = 'done';
    await page.waitForSelector('.toast:has-text("Insights are ready")', { timeout: 6000 });
    const after = await page.evaluate(() => ({ v: document.getElementById('b-desc').value, focused: document.activeElement.id, marker: document.getElementById('b-desc').dataset.marker }));
    ok('page re-renders once the job finishes', after.marker !== 'original');
    ok('typed text survives the re-render', after.v === 'A calm website for a yoga studio with morning classes and tea', after.v);
    ok('the brief keeps focus after the re-render', after.focused === 'b-desc');
    await page.unroute(`**/api/projects/${pid}`);

    // ---------- C5: icon-only rail at intermediate widths ----------
    const mid = await browser.newContext({ viewport: { width: 900, height: 800 }, storageState: await ctx.storageState() });
    const mp = await mid.newPage(); mp.on('pageerror', e => consoleErrors.push(String(e)));
    await mp.goto(BASE + '/'); await mp.waitForSelector('nav.rail');
    const names = await Promise.all(['Home', 'Explore', 'Projects', 'Collections'].map(n => mp.locator('nav.rail').getByRole('link', { name: n, exact: true }).count()));
    ok('rail links keep accessible names at 900px', names.every(n => n === 1), names.join(','));
    ok('rail labels are visually hidden at 900px', !(await mp.isVisible('nav.rail .lbl >> nth=0')) || (await mp.$eval('nav.rail .lbl', e => e.getBoundingClientRect().width)) <= 1);
    ok('brand link is named ATLAS', (await mp.locator('nav.rail').getByRole('link', { name: 'ATLAS', exact: true }).count()) === 1);
    await mp.focus('nav.rail .nav-link >> nth=1'); await mp.keyboard.press('Tab'); await mp.keyboard.press('Shift+Tab'); // keyboard focus → tooltip
    const tip = await mp.evaluate(() => getComputedStyle(document.activeElement, '::after').content);
    ok('focused rail icon shows its label as a tooltip', /Explore/.test(tip), tip);
    await mid.close();

    // ---------- mobile: tiles and dialogs still work by touch ----------
    const m = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, storageState: await ctx.storageState() });
    const tp = await m.newPage(); tp.on('pageerror', e => consoleErrors.push(String(e)));
    await tp.goto(`${BASE}/p/${pid}/inspiration/saved`); await tp.waitForSelector('.masonry .tile');
    await tp.tap('.masonry .tile >> nth=0'); await tp.waitForSelector('.drawer'); ok('tapping a tile opens the drawer on mobile', true);
    await tp.tap('.drawer [data-close]:visible'); await tp.waitForSelector('.drawer', { state: 'detached' });
    ok('no horizontal scroll on mobile Saved', !(await tp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));
    await m.close();
  } catch (e) { ok('unexpected error', false, e.message.split('\n')[0]); }
  finally {
    ok('no console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
    await browser.close(); srv.kill(); fs.rmSync(dataDir, { recursive: true, force: true });
    const failed = results.filter(r => !r[0]).length; console.log(`\n${results.length - failed}/${results.length} checks passed`); process.exit(failed ? 1 : 0);
  }
}
main();
