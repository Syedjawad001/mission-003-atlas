// Mission #005 tests (Playwright): the ATLAS logo (Stage 0), the GSAP motion foundation (Stage 1) and the motion experience (Stages 2–7).
// Run: npm run test:mission5   (starts a server on a temporary data dir with the sample image library)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');

const PORT = process.env.M5_PORT || 3991; const BASE = `http://localhost:${PORT}`;
const results = []; const jsErrors = []; const badResponses = [];
const ok = (name, cond, extra = '') => { results.push([!!cond, name]); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  · ' + extra : ''}`); };
const USER = { name: 'Noa Park', email: 'noa@example.com', pw: 'correct-horse-4' };

// Watches a page for script errors and failed requests. `allow` matches requests that are expected to fail.
function watch(page, allow = null) {
  page.on('pageerror', e => jsErrors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) jsErrors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400 && !r.url().includes('/api/') && !(allow && allow.test(r.url()))) badResponses.push(`${r.status()} ${r.url()}`); });
  page.on('requestfailed', r => { if (!(allow && allow.test(r.url()))) badResponses.push(`failed ${r.url()}`); });
}
// Runs fn(motionModule, arg) in the page. (Evaluated by Playwright, not by page code: the app's CSP forbids eval.)
const motion = async (page, fn, arg = null) => {
  await page.evaluate(async () => { if (!window.__m) window.__m = await import('/js/motion.js'); });
  return page.evaluate(`(${fn})(window.__m, ${JSON.stringify(arg)})`);
};
// Runs `action` and waits until the page content has actually been replaced (the current heading has left the DOM).
// Rendering is asynchronous (it may fetch first), so a fixed delay isn't enough on a busy machine.
async function afterSwap(page, action) {
  await page.evaluate(() => document.querySelector('#root h1')?.setAttribute('data-before-swap', ''));
  await action();
  await page.waitForFunction(() => !document.querySelector('[data-before-swap]') && document.querySelector('#root h1'));
}
const imgInfo = (loc) => loc.evaluate(i => ({ loaded: i.complete && i.naturalWidth > 0, w: i.width, h: i.height, alt: i.getAttribute('alt'), src: i.getAttribute('src') }));

async function main() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-m5-'));
  const env = { ...process.env, PORT: String(PORT), ATLAS_DATA_DIR: dataDir, ATLAS_IMAGE_PROVIDER: 'fixture', ANTHROPIC_API_KEY: '' };
  const srv = spawn(process.execPath, ['--no-warnings', path.join(__dirname, '..', 'server', 'index.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  srv.stderr.on('data', d => process.stderr.write('[server] ' + d));
  await new Promise((res) => srv.stdout.on('data', d => String(d).includes('running') && res()));
  const browser = await chromium.launch();
  try {
    // ---------- 1. Logo: assets ----------
    console.log('\n1. Logo assets');
    const sym = await fetch(BASE + '/logo-symbol.svg'); const svg = await sym.text();
    ok('the symbol is served as SVG', sym.status === 200 && /image\/svg\+xml/.test(sym.headers.get('content-type')));
    ok('the symbol uses the brand red and a white form, with no effects', svg.includes('#C10216') && svg.includes('fill="#fff"') && !/gradient|filter|stroke|shadow/i.test(svg));
    const touch = await fetch(BASE + '/apple-touch-icon.png');
    ok('the Apple touch icon is served as PNG', touch.status === 200 && /image\/png/.test(touch.headers.get('content-type')));
    ok('the old "A" favicon is gone', !fs.existsSync(path.join(__dirname, '..', 'public', 'favicon.svg')));

    // ---------- 2. Logo: sign-in screens ----------
    console.log('\n2. Logo on sign-in');
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); watch(page);
    await page.goto(BASE + '/login'); await page.waitForSelector('h1');
    ok('the favicon points at the symbol', (await page.getAttribute('link[rel="icon"]', 'href')) === '/logo-symbol.svg');
    ok('the touch icon is declared', (await page.getAttribute('link[rel="apple-touch-icon"]', 'href')) === '/apple-touch-icon.png');
    const touchImg = await page.evaluate(async () => { const i = new Image(); i.src = '/apple-touch-icon.png'; await i.decode(); return [i.naturalWidth, i.naturalHeight]; });
    ok('the touch icon is 180×180', touchImg[0] === 180 && touchImg[1] === 180, touchImg.join('×'));
    const art = await imgInfo(page.locator('.auth-art .brand img'));
    ok('desktop sign-in: the symbol loads at 30px beside the wordmark', art.loaded && art.w === 30 && art.h === 30 && art.src === '/logo-symbol.svg', JSON.stringify(art));
    ok('desktop sign-in: the symbol is decorative (the wordmark names it)', art.alt === '' && (await page.textContent('.auth-art .brand .brand-name')) === 'ATLAS');
    const mob = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage(); watch(mob);
    await mob.goto(BASE + '/login'); await mob.waitForSelector('h1');
    const ab = await imgInfo(mob.locator('.auth-brand img'));
    ok('mobile sign-in: the logo shows above the form', (await mob.isVisible('.auth-brand')) && ab.loaded && ab.w === 30, JSON.stringify(ab));
    ok('mobile sign-in: the logo link is named ATLAS', (await mob.getByRole('link', { name: 'ATLAS', exact: true }).count()) === 1);

    // ---------- 3. Logo: app navigation at each width ----------
    console.log('\n3. Logo in the app');
    await page.goto(BASE + '/signup'); await page.fill('#a-name', USER.name); await page.fill('#a-email', USER.email); await page.fill('#a-pw', USER.pw);
    await page.click('button:has-text("Create account")'); await page.waitForSelector('.hero');
    for (const [w, h] of [[1440, 900], [900, 900], [390, 844], [375, 812]]) {
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150);
      if (w > 720) {
        const rail = await page.locator('nav.rail').boundingBox(); const brand = await page.locator('.rail .brand').boundingBox(); const im = await imgInfo(page.locator('.rail .brand img'));
        ok(`${w}px: the rail logo loads at 30px`, im.loaded && im.w === 30 && im.h === 30 && im.alt === '');
        ok(`${w}px: rail and logo row keep their size`, rail.width === (w > 1100 ? 232 : 76) && brand.height === 54, `rail ${rail.width}, row ${brand.height}`);
        ok(`${w}px: the rail logo link is named ATLAS`, (await page.locator('nav.rail').getByRole('link', { name: 'ATLAS', exact: true }).count()) === 1);
        ok(`${w}px: the wordmark ${w > 1100 ? 'shows' : 'is visually hidden (icon rail)'}`, w > 1100 ? (await page.locator('.rail .brand-name').boundingBox()).width > 40 : (await page.locator('.rail .brand-name').boundingBox()).width <= 1);
      } else {
        const im = await imgInfo(page.locator('.topbar .mobile-brand img')); const bb = await page.locator('.topbar .mobile-brand').boundingBox();
        ok(`${w}px: the top bar shows the symbol at 30px`, (await page.isVisible('.topbar .mobile-brand')) && im.loaded && bb.width === 30 && bb.height === 30, JSON.stringify(bb));
        ok(`${w}px: the top-bar logo link is named "ATLAS home"`, (await page.getByRole('link', { name: 'ATLAS home' }).count()) === 1);
        ok(`${w}px: no horizontal overflow`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });

    // ---------- 4. Logo: startup screen ----------
    console.log('\n4. Logo on the startup screen');
    const bootCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const boot = await bootCtx.newPage();
    await boot.route('**/js/main.js', () => {}); // hold the app so the startup markup stays on screen
    await boot.goto(BASE + '/', { waitUntil: 'commit' }); await boot.waitForSelector('.boot img');
    const bi = await imgInfo(boot.locator('.boot img'));
    ok('startup: the stacked logo shows (symbol above the wordmark)', bi.loaded && bi.w === 56 && (await boot.textContent('.boot .brand-name')) === 'ATLAS'
      && (await boot.locator('.boot img').boundingBox()).y < (await boot.locator('.boot .brand-name').boundingBox()).y);
    ok('startup: the loading state is announced', (await boot.getAttribute('.boot', 'role')) === 'status' && /Loading/.test(await boot.textContent('.boot')));
    await bootCtx.close();

    // ---------- 5. GSAP foundation ----------
    console.log('\n5. GSAP foundation');
    await page.goto(BASE + '/'); await page.waitForSelector('.hero');
    await page.waitForFunction(async () => (await import('/js/motion.js')).motionState().loaded, null, { timeout: 5000 });
    // A tween is live while it's still in GSAP's timeline (a killed tween can still report isActive()).
    await page.evaluate(() => { window.live = (t) => window.gsap.globalTimeline.getChildren(true, true, false).includes(t); });
    const st = await motion(page, (m) => m.motionState());
    ok('GSAP loads (pinned 3.15.1) and motion is allowed', st.loaded && st.version === '3.15.1' && st.allowed && st.view, JSON.stringify(st));
    const core = await fetch(BASE + '/vendor/gsap/gsap.min.js');
    ok('GSAP is served by ATLAS itself as JavaScript', core.status === 200 && /javascript/.test(core.headers.get('content-type')));
    const missing = await fetch(BASE + '/vendor/gsap/nope.min.js');
    ok('a missing vendor file is a 404, not the app page', missing.status === 404 && !/<html/i.test(await missing.text()));
    const startup = await page.evaluate(() => [...document.scripts].map(s => s.src).filter(s => s.includes('/vendor/gsap/')).map(s => s.split('/').pop()));
    ok('startup loads the core and the ease; Flip and ScrollTrigger wait until a page needs them', startup.includes('gsap.min.js') && startup.includes('CustomEase.min.js') && !startup.includes('Flip.min.js') && !startup.includes('ScrollTrigger.min.js'), startup.join());
    const ease = await motion(page, () => {
      const g = window.gsap; const f = g.parseEase('atlas');
      // CSS cubic-bezier(0.31, 1, 0.34, 1), solved numerically
      const bx = (t) => 3 * .31 * t * (1 - t) ** 2 + 3 * .34 * t * t * (1 - t) + t ** 3, by = (t) => 3 * 1 * t * (1 - t) ** 2 + 3 * 1 * t * t * (1 - t) + t ** 3;
      const css = (x) => { let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; bx(mid) < x ? lo = mid : hi = mid; } return by((lo + hi) / 2); };
      return Math.max(...[.1, .25, .5, .75, .9].map(x => Math.abs(f(x) - css(x))));
    });
    ok('the "atlas" ease matches the CSS --ease curve', ease < 0.01, `max diff ${ease.toFixed(4)}`);
    const defaults = await motion(page, (m) => { const t = m.inView(g => g.to('h1', { x: 1 })); const r = [t.duration(), m.DUR.base]; t.kill(); window.gsap.set('h1', { clearProps: 'all' }); return r; });
    ok('tweens default to the ATLAS timing', defaults[0] === defaults[1], defaults.join(' vs '));
    const plug = await motion(page, async (m) => { const p = await m.loadPlugins('Flip', 'ScrollTrigger', 'SplitText'); return p && { flip: typeof p.Flip.getState, st: typeof p.ScrollTrigger.create, split: typeof p.SplitText.create, list: m.motionState().plugins }; });
    ok('Flip, ScrollTrigger and SplitText load and register on demand', plug && plug.flip === 'function' && plug.st === 'function' && plug.split === 'function', JSON.stringify(plug));
    const again = await motion(page, async (m) => { await m.loadPlugins('Flip'); return [...document.scripts].filter(s => s.src.endsWith('/Flip.min.js')).length; });
    ok('a plugin is requested only once', again === 1);
    ok('an unknown plugin resolves to null instead of throwing', (await motion(page, async (m) => m.loadPlugins('NotAPlugin'))) === null);
    ok('firstTime() is true once per key', JSON.stringify(await motion(page, (m) => [m.firstTime('k'), m.firstTime('k'), m.firstTime('other')])) === '[true,false,true]');

    // Lifecycle: what a view starts is cleaned up when the page changes, and nothing piles up across navigations.
    await motion(page, (m) => { window.__t = m.inView(g => g.to('.hero h1', { x: 40, duration: 10 })); window.__st = m.inView(() => window.ScrollTrigger.create({ trigger: '.hero' })); });
    ok('a view animation runs', await page.evaluate(() => live(window.__t) && window.ScrollTrigger.getAll().length === 1));
    await page.click('nav.rail >> text=Explore'); await page.waitForSelector('h1:has-text("Explore")');
    ok('navigating away stops it and removes its ScrollTrigger', await page.evaluate(() => !live(window.__t) && window.ScrollTrigger.getAll().length === 0));
    await motion(page, (m) => { window.__t2 = m.inView(g => g.to('h1', { x: 40, duration: 10 })); });
    await afterSwap(page, () => page.evaluate(async () => { (await import('/js/core.js')).render(); }));
    ok('a same-page re-render also ends the previous view\'s animation', await page.evaluate(() => !live(window.__t2)));
    for (const t of ['Projects', 'Collections', 'Home', 'Explore', 'Projects', 'Home']) {
      await motion(page, (m) => { m.inView(g => g.to('h1', { opacity: .9, duration: 10 })); }); // (returns nothing: a tween isn't serialisable)
      await afterSwap(page, () => page.click(`nav.rail >> text=${t}`)); await page.waitForSelector(`nav.rail a.on:has-text("${t}")`);
    }
    await page.waitForFunction(() => !window.gsap.globalTimeline.getChildren(true, true, false).some(t => (t.targets?.() || []).some(x => x instanceof Element)), null, { timeout: 3000 }).catch(() => {}); // the last page's own short entrance
    // Tweens on page elements only: ScrollTrigger schedules its own short refresh (a delayedCall on a function) when
    // the page height changes, which finishes by itself and isn't an animation.
    const strayInfo = await page.evaluate(() => window.gsap.globalTimeline.getChildren(true, true, false)
      .filter(t => (t.targets?.() || []).some(x => x instanceof Element)).map(t => t.targets().map(x => `${x.tagName}[${x.isConnected ? 'on page' : 'detached'}:${x.textContent.slice(0, 24)}] t=${t.time().toFixed(2)} ${JSON.stringify({ o: t.vars.opacity, x: t.vars.x, d: t.vars.duration })}`).join('+')));
    ok('after six navigations no animations are left running', strayInfo.length === 0, `${strayInfo.length} left: ${strayInfo.join(', ')}`);
    ok('the page has no leftover inline motion styles', await page.evaluate(() => !/transform|opacity/.test(document.querySelector('#root h1').getAttribute('style') || '')));

    // ---------- 6. Motion: Stages 2–7 ----------
    console.log('\n6. Motion stages 2–7');
    const seed = await page.evaluate(async () => {
      const H = { 'X-ATLAS': '1', 'Content-Type': 'application/json' }; const j = async (u, o = {}) => (await fetch(u, { headers: H, ...o })).json();
      await j('/api/me/ai-consent', { method: 'POST', body: JSON.stringify({ accept: true }) });
      const pr = (await j('/api/projects', { method: 'POST', body: JSON.stringify({ description: 'A premium Japanese-inspired coffee brand' }) })).project;
      const s = await j(`/api/search/images?q=coffee&project=${pr.id}`); const refs = [];
      for (const r of s.results.slice(0, 10)) refs.push((await j('/api/refs/provider', { method: 'POST', body: JSON.stringify({ providerId: r.providerId, projectId: pr.id }) })).ref.id);
      const a = (await j(`/api/projects/${pr.id}/sections`, { method: 'POST', body: JSON.stringify({ name: 'Light' }) })).sectionId;
      const b = (await j(`/api/projects/${pr.id}/sections`, { method: 'POST', body: JSON.stringify({ name: 'Material' }) })).sectionId;
      for (const [i, rid] of refs.slice(0, 6).entries()) await j(`/api/projects/${pr.id}/board/move`, { method: 'POST', body: JSON.stringify({ refId: rid, sectionId: i < 4 ? a : b }) });
      await j(`/api/projects/${pr.id}/insights/generate`, { method: 'POST', body: '{}' });
      for (let i = 0; i < 60 && !(await j('/api/projects/' + pr.id)).insights.current; i++) await new Promise(r => setTimeout(r, 300));
      await j(`/api/projects/${pr.id}/direction/generate`, { method: 'POST' });
      let st; for (let i = 0; i < 60; i++) { st = await j('/api/projects/' + pr.id); if (st.direction.draft) break; await new Promise(r => setTimeout(r, 300)); }
      await j(`/api/projects/${pr.id}/direction/${st.direction.draft.id}/accept`, { method: 'POST', body: '{}' });
      return { pid: pr.id, a, b };
    });
    // Page helpers: how many running tweens target elements matching `sel` (or inside it); wait until nothing is animating;
    // elements left with an inline transform.
    const helpers = () => page.evaluate(() => {
      const tw = () => window.gsap ? window.gsap.globalTimeline.getChildren(true, true, false).filter(t => (t.targets?.() || []).some(x => x instanceof Element)) : [];
      window.animating = (sel) => tw().flatMap(t => t.targets()).filter(x => x instanceof Element && x.isConnected && (x.matches(sel) || x.closest(sel))).length;
      window.idle = () => tw().length === 0;
      window.who = (sel) => tw().flatMap(t => t.targets()).filter(x => x instanceof Element && x.isConnected && (x.matches(sel) || x.closest(sel))).map(x => x.tagName + '.' + [...x.classList].join('.')).join(' ');
      window.styled = () => [...document.querySelectorAll('#root [style]')].filter(e => /transform|translate|scale\(|visibility/.test(e.getAttribute('style'))).length;
    });
    const settled = () => page.waitForFunction(() => window.idle(), null, { timeout: 4000 }).then(() => true, () => false);
    const order = (sid) => page.$$eval(`.section[data-drop="${sid}"] .mitem`, els => els.map(e => e.dataset.ref));
    const serverOrder = (sid) => page.evaluate(async ([p, s]) => (await (await fetch('/api/projects/' + p)).json()).board.find(x => x.id === s).items, [seed.pid, sid]);

    // Stage 2: page entrances, once per navigation, never on a same-page re-render.
    await page.goto(BASE + '/'); await page.waitForSelector('.hero'); await page.waitForFunction(() => window.gsap && window.SplitText, null, { timeout: 5000 }); await helpers();
    await afterSwap(page, () => page.click('nav.rail >> text=Projects'));
    ok('Stage 2: a new page\'s content enters', await page.evaluate(() => window.animating('#content') > 0));
    ok('Stage 2: the entrance finishes and leaves no inline styles', (await settled()) && (await page.evaluate(() => window.styled())) === 0);
    await afterSwap(page, () => page.evaluate(async () => { (await import('/js/core.js')).render(); }));
    ok('Stage 2: a same-page re-render doesn\'t replay the entrance', await page.evaluate(() => window.animating('#content') === 0));
    for (const t of ['Explore', 'Collections', 'Home', 'Projects']) await page.click(`nav.rail >> text=${t}`); // rapid navigation
    await page.waitForSelector('nav.rail a[aria-current="page"]:has-text("Projects")'); await page.waitForSelector('h1:has-text("Projects")');
    ok('Stage 2: rapid navigation ends on the right page with nothing left animating', (await settled()) && (await page.evaluate(() => window.styled())) === 0);

    // Stage 2 + 7: project tabs — the content enters (the project header stays put) and the underline slides across.
    await page.goto(`${BASE}/p/${seed.pid}/overview`); await page.waitForSelector('nav.tabs'); await helpers(); await settled();
    await afterSwap(page, () => page.click('nav.tabs >> text=Moodboard'));
    const tab = await page.evaluate(() => ({ ink: !!document.querySelector('nav.tabs .tab-ink'), content: window.animating('#content') > 0, head: window.who('.phead').split(' ').filter(x => x && x !== 'SPAN.tab-ink').length }));
    ok('Stage 2: a tab change animates the tab content, not the project header', tab.content && tab.head === 0, JSON.stringify(tab));
    ok('Stage 7: the tab underline slides to the new tab', tab.ink);
    const inkEnd = [await settled(), await page.evaluate(() => [!!document.querySelector('.tab-ink'), [...document.querySelectorAll('nav.tabs a')].map(a => a.getAttribute('style')).filter(x => x !== null)])];
    ok('Stage 7: the slide ends and the underline is removed', inkEnd[0] && !inkEnd[1][0] && inkEnd[1][1].every(x => !x), JSON.stringify(inkEnd));

    // Stage 3: moodboard Flip.
    await page.waitForFunction(() => window.Flip, null, { timeout: 5000 });
    const before = await order(seed.a);
    await page.click(`.section[data-drop="${seed.a}"] .mitem >> nth=0 >> [data-act="itemMenu"]`); await page.click('.menu >> text=Material');
    await page.waitForFunction(() => window.animating('[data-flip-id]') > 0, null, { timeout: 1000 }).catch(() => {});
    ok('Stage 3: moving an image animates the board', await page.evaluate(() => window.animating('[data-flip-id]') > 0));
    ok('Stage 3: the move ends in the saved order with no inline styles', (await settled()) && (await page.evaluate(() => window.styled())) === 0
      && (await order(seed.b)).includes(before[0]) && JSON.stringify(await order(seed.a)) === JSON.stringify(await serverOrder(seed.a)));
    for (let i = 0; i < 3; i++) { await page.click(`.section[data-drop="${seed.b}"] .mitem >> nth=0 >> [data-act="itemMenu"]`); await page.click('.menu >> text=Move later'); }
    await page.waitForTimeout(500);
    ok('Stage 3: rapid moves still match the server and settle cleanly', (await settled()) && (await page.evaluate(() => window.styled())) === 0
      && JSON.stringify(await order(seed.b)) === JSON.stringify(await serverOrder(seed.b)));
    const img = await page.$eval('.mitem img', i => i.complete && i.naturalWidth > 0);
    ok('Stage 3: images on the board are intact after moving', img);

    // Stage 4: Insights and Direction reveal once per result; text is in the page from the first frame.
    await afterSwap(page, () => page.click('nav.tabs >> text=AI Insights'));
    const ins = await page.evaluate(() => ({ n: window.animating('[data-reveal] > *, [data-reveal-item]'), text: document.querySelector('.ins-grid')?.textContent.length || 0 }));
    ok('Stage 4: Insights reveal progressively, with the text already in the page', ins.n > 1 && ins.text > 50, JSON.stringify(ins));
    const insDur = await page.evaluate(() => Math.max(...window.gsap.globalTimeline.getChildren(true, true, false).map(t => t.endTime() - window.gsap.globalTimeline.time())));
    ok('Stage 4: the reveal is short (under a second)', insDur < 1, insDur.toFixed(2) + 's');
    await settled();
    await afterSwap(page, () => page.click('nav.tabs >> text=Creative Direction'));
    ok('Stage 4: Creative Direction reveals', await page.evaluate(() => window.animating('[data-reveal] > *') > 0));
    await settled();
    await afterSwap(page, () => page.click('nav.tabs >> text=AI Insights'));
    ok('Stage 4: returning to the same Insights doesn\'t replay the reveal', await page.evaluate(() => window.animating('[data-reveal] > *') === 0), await page.evaluate(() => window.who('[data-reveal] > *')));
    ok('Stage 4: nothing is left hidden', (await settled()) && (await page.evaluate(() => window.styled() === 0 && [...document.querySelectorAll('[data-reveal] > *')].every(e => getComputedStyle(e).opacity === '1'))));

    // Stage 5: image grids reveal on scroll, once, and their triggers go with the page.
    await page.goto(BASE + '/explore?q=coffee'); await page.waitForSelector('.masonry .tile'); await helpers();
    await page.waitForFunction(() => window.ScrollTrigger && window.ScrollTrigger.getAll().length > 0, null, { timeout: 5000 }).catch(() => {});
    const triggers = await page.evaluate(() => window.ScrollTrigger?.getAll().length || 0);
    ok('Stage 5: tiles below the fold wait for scrolling', triggers > 0, `${triggers} triggers`);
    await page.mouse.wheel(0, 4000); await page.waitForTimeout(300); await settled();
    const shown = await page.evaluate(() => [...document.querySelectorAll('.masonry .tile')].filter(t => { const r = t.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }).every(t => getComputedStyle(t).opacity === '1' && !t.getAttribute('style')?.includes('transform')));
    ok('Stage 5: scrolled-to tiles end fully visible', shown);
    await page.mouse.wheel(0, -4000); await page.waitForTimeout(200);
    ok('Stage 5: scrolling back doesn\'t replay the reveal', await page.evaluate(() => window.animating('.masonry .tile') === 0));
    await afterSwap(page, () => page.evaluate(async () => { (await import('/js/core.js')).render(); }));
    ok('Stage 5: a re-render doesn\'t replay tiles already shown', await page.evaluate(() => window.animating('.masonry .tile') === 0));

    // Stage 6: SplitText on the Home headline only, once, restored afterwards.
    await page.waitForFunction(() => window.SplitText, null, { timeout: 5000 });
    await afterSwap(page, () => page.click('nav.rail >> text=Home'));
    const sp = await page.evaluate(() => ({ lines: document.querySelectorAll('.hero h1 .split-line').length, name: document.querySelector('.hero h1').getAttribute('aria-label') || document.querySelector('.hero h1').textContent }));
    ok('Stage 6: the Home headline rises in by line, keeping its accessible name', sp.lines > 0 && sp.name === 'What are you creating next?', JSON.stringify(sp));
    await settled();
    ok('Stage 6: afterwards the headline is plain text again', await page.evaluate(() => { const h = document.querySelector('.hero h1'); return !h.querySelector('.split-line') && h.textContent === 'What are you creating next?' && !h.hasAttribute('aria-label'); }));
    await afterSwap(page, () => page.click('nav.rail >> text=Projects')); await afterSwap(page, () => page.click('nav.rail >> text=Home'));
    ok('Stage 6: the split plays only once per visit to ATLAS', await page.evaluate(() => !document.querySelector('.hero h1 .split-line')));
    ok('Stage 6: no other heading is split', await page.evaluate(() => document.querySelectorAll('.split-line').length === 0));

    // Stage 7: saving confirms with a small pop; the Inspiration count bumps.
    await page.goto(`${BASE}/p/${seed.pid}/inspiration/find?q=tea`); await page.waitForSelector('.masonry .tile .savebtn.primary:not(.icon)'); await helpers();
    await page.waitForFunction(() => window.gsap, null, { timeout: 5000 }); await settled();
    const badge0 = Number(await page.textContent('nav.tabs a[href*="inspiration"] .badge'));
    await page.click('.masonry .tile .savebtn.primary:not(.icon) >> nth=0');
    const popped = await page.waitForFunction(() => { const s = document.querySelector('.savebtn.saved svg'); const m = s && getComputedStyle(s).transform; return m && m !== 'none' && parseFloat(m.slice(7)) < 1; }, null, { timeout: 1500 }).then(() => true, () => false);
    ok('Stage 7: the save button\'s check pops in', popped);
    await page.waitForFunction((b) => Number(document.querySelector('nav.tabs a[href*="inspiration"] .badge')?.textContent) === b + 1, badge0, { timeout: 3000 }).catch(() => {});
    ok('Stage 7: the Inspiration count goes up and everything settles', Number(await page.textContent('nav.tabs a[href*="inspiration"] .badge')) === badge0 + 1 && (await settled()) && (await page.evaluate(() => window.styled())) === 0);
    ok('Stage 7: hover and press feedback stays in CSS (no pointer-following scripts)', await page.evaluate(() => [...document.styleSheets].some(s => [...s.cssRules].some(r => /\.pcard:active/.test(r.selectorText || '')))));

    // Reduced motion: GSAP may load, but nothing animates, and a running animation finishes when the preference turns on.
    console.log('\n7. Reduced motion');
    await page.evaluate(() => { window.live = (t) => window.gsap.globalTimeline.getChildren(true, true, false).includes(t); });
    await motion(page, (m) => { window.__t3 = m.inView(g => g.to('h1', { x: 60, duration: 10 })); });
    await page.emulateMedia({ reducedMotion: 'reduce' }); await page.waitForTimeout(100);
    ok('turning on reduced motion ends a running animation and clears its styles', await page.evaluate(() => !live(window.__t3) && !/transform/.test(document.querySelector('#root h1').getAttribute('style') || '')));
    const rm = await motion(page, (m) => ({ allowed: m.motionOK(), made: m.inView(g => g.to('h1', { x: 10 })) }));
    ok('with reduced motion, helpers do nothing', rm.allowed === false && rm.made === null);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const rmCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const rmp = await rmCtx.newPage(); watch(rmp);
    await rmp.goto(BASE + '/login'); await rmp.fill('#a-email', USER.email); await rmp.fill('#a-pw', USER.pw); await rmp.click('button:has-text("Sign in")'); await rmp.waitForSelector('.hero');
    const rmState = await motion(rmp, async (m) => { await m.initMotion(); return m.motionState(); });
    ok('reduced motion from the start: GSAP loads but motion is not allowed', rmState.loaded && !rmState.allowed, JSON.stringify(rmState));
    // Walk every Stage 2–7 path and record whether GSAP ever animated a page element.
    await rmp.evaluate(() => { window.__moved = 0; const g = window.gsap; const tick = () => { if (g.globalTimeline.getChildren(true, true, false).some(t => (t.targets?.() || []).some(x => x instanceof Element))) window.__moved++; requestAnimationFrame(tick); }; tick(); });
    for (const t of ['Projects', 'Explore', 'Home']) { await rmp.click(`.bottombar >> text=${t}`); await rmp.waitForSelector(`.bottombar a[aria-current="page"]:has-text("${t}")`); }
    ok('reduced motion: the Home headline isn\'t split', await rmp.evaluate(() => !document.querySelector('.split-line')));
    await rmp.click('.bottombar >> text=Projects'); await rmp.click(`a[href="/p/${seed.pid}"], a[href^="/p/${seed.pid}/"]`); await rmp.waitForSelector('nav.tabs');
    await rmp.click('nav.tabs >> text=Moodboard'); await rmp.waitForSelector('.section');
    ok('reduced motion: no sliding tab underline', await rmp.evaluate(() => !document.querySelector('.tab-ink')));
    const rmB = await rmp.$$eval(`.section[data-drop="${seed.b}"] .mitem`, els => els.length);
    await rmp.click(`.section[data-drop="${seed.a}"] .mitem >> nth=0 >> [data-act="itemMenu"]`); await rmp.click('.menu >> text=Material');
    await rmp.waitForFunction(([sid, n]) => document.querySelectorAll(`.section[data-drop="${sid}"] .mitem`).length === n + 1, [seed.b, rmB]);
    for (const t of ['AI Insights', 'Creative Direction']) { await rmp.click(`nav.tabs >> text=${t}`); await rmp.waitForSelector(`nav.tabs a[aria-current="page"]:has-text("${t}")`); }
    const rmMoved = await rmp.evaluate(() => window.__moved);
    await rmp.goto(BASE + '/explore?q=coffee'); await rmp.waitForSelector('.masonry .tile'); await rmp.mouse.wheel(0, 3000); await rmp.waitForTimeout(400);
    const rmEnd = await rmp.evaluate(() => ({ st: window.ScrollTrigger?.getAll().length || 0, hidden: [...document.querySelectorAll('.masonry .tile')].filter(t => getComputedStyle(t).opacity !== '1').length }));
    ok('reduced motion: pages, tabs, the moodboard, Insights and Direction change without animating', rmMoved === 0, `${rmMoved} animated frames`);
    ok('reduced motion: image grids show at once, with no scroll triggers', rmEnd.st === 0 && rmEnd.hidden === 0, JSON.stringify(rmEnd));
    await rmCtx.close();

    // GSAP unavailable: the app works exactly as before.
    console.log('\n8. Without GSAP');
    const offCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const off = await offCtx.newPage(); watch(off, /\/vendor\/gsap\//);
    await off.route('**/vendor/gsap/**', r => r.abort());
    await off.goto(BASE + '/login'); await off.fill('#a-email', USER.email); await off.fill('#a-pw', USER.pw); await off.click('button:has-text("Sign in")'); await off.waitForSelector('.hero');
    for (const t of ['Explore', 'Projects', 'Collections', 'Home']) { await off.click(`nav.rail >> text=${t}`); await off.waitForSelector(`nav.rail a.on:has-text("${t}")`); }
    const offState = await motion(off, async (m) => ({ ready: await m.initMotion(), state: m.motionState(), made: m.inView(g => g.to('h1', { x: 1 })), plugins: await m.loadPlugins('Flip') }));
    ok('if GSAP can\'t load, the app still signs in and navigates', !offState.ready && !offState.state.loaded && (await off.isVisible('.hero')));
    ok('if GSAP can\'t load, helpers do nothing and plugins resolve to null', offState.made === null && offState.plugins === null);
    await off.goto(`${BASE}/p/${seed.pid}/moodboard`); await off.waitForSelector('.section');
    const offB = await off.$$eval(`.section[data-drop="${seed.b}"] .mitem`, els => els.length);
    await off.click(`.section[data-drop="${seed.a}"] .mitem >> nth=0 >> [data-act="itemMenu"]`); await off.click('.menu >> text=Material');
    const offMoved = await off.waitForFunction(([sid, n]) => document.querySelectorAll(`.section[data-drop="${sid}"] .mitem`).length === n + 1, [seed.b, offB], { timeout: 4000 }).then(() => true, () => false);
    await off.click('nav.tabs >> text=AI Insights'); await off.waitForSelector('.ins-grid');
    ok('if GSAP can\'t load, the moodboard, Insights and Explore still work', offMoved && (await off.isVisible('.ins-grid'))
      && (await off.goto(BASE + '/explore?q=coffee'), await off.waitForSelector('.masonry .tile'), await off.evaluate(() => [...document.querySelectorAll('.masonry .tile')].every(t => getComputedStyle(t).opacity === '1'))));
    await offCtx.close();
  } catch (e) { ok('unexpected error', false, e.message.split('\n')[0]); }
  finally {
    ok('no broken asset requests', badResponses.length === 0, badResponses.slice(0, 3).join(' | '));
    ok('no console errors', jsErrors.length === 0, jsErrors.slice(0, 3).join(' | '));
    await browser.close(); srv.kill(); fs.rmSync(dataDir, { recursive: true, force: true });
    const failed = results.filter(r => !r[0]).length; console.log(`\n${results.length - failed}/${results.length} checks passed`); process.exit(failed ? 1 : 0);
  }
}
main();
