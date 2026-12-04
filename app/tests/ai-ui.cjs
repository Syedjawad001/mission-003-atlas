// Browser test of the AI-enabled path (disclosure before the first AI action, consent, insights) against a mock Messages API.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const http = require('http'); const fs = require('fs'); const os = require('os'); const path = require('path');
const PORT = 3987, BASE = `http://localhost:${PORT}`; let fails = 0;
const ok = (n, c) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${n}`); if (!c) fails++; };

const mock = http.createServer((req, res) => { let b = ''; req.on('data', d => (b += d)); req.on('end', () => {
  const j = JSON.parse(b); const schema = JSON.stringify(j.output_config?.format?.schema || {});
  const ids = [...JSON.stringify(j.messages).matchAll(/Reference id=(r_[\w-]+)/g)].map(m => m[1]);
  let out;
  if (schema.includes('phrases')) out = { phrases: ['ceramic coffee cup', 'washi paper packaging', 'coffee shop interior'], broader: ['coffee beans'] };
  else if (schema.includes('lookAndFeel')) out = { summary: 'Warm, quiet and tactile.', ideas: [{ title: 'Warm natural tones', body: 'Browns and beiges dominate.', designTerms: 'Analogous warm palette', evidence: ids.slice(0, 3) }, { title: 'Handmade ceramics', body: 'Cups and bowls recur.', designTerms: 'Craft materiality', evidence: ids.slice(2, 5) }], colours: [{ hex: '#c9b8a0', name: 'Warm beige', note: 'Backgrounds' }], lookAndFeel: { headline: 'Quiet craft', body: 'Restrained and warm.', designTerms: 'Wabi-sabi', keywords: ['calm', 'warm'] }, gaps: [{ title: 'Typography', body: 'No type yet.' }] };
  else if (schema.includes('sections')) out = { sections: [{ name: 'All', refIds: ids }] };
  else out = { summary: 'Lead with warm craft.', themes: [{ title: 'Warm craft', body: 'Handmade warmth.', evidence: [] }], palette: [{ hex: '#c9b8a0', name: 'Beige', role: 'Background' }], style: { keywords: ['warm'], do: ['Space'], dont: ['Neon'] }, typography: 'Quiet serif.', imagery: 'Natural light.', questions: ['What leads?'] };
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ id: 'm', type: 'message', role: 'assistant', model: j.model, content: [{ type: 'text', text: JSON.stringify(out) }], stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1 } }));
}); });

(async () => {
  await new Promise(r => mock.listen(0, r));
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-aiui-'));
  const srv = spawn(process.execPath, ['--no-warnings', path.join(__dirname, '..', 'server', 'index.js')], { env: { ...process.env, PORT: String(PORT), ATLAS_DATA_DIR: dataDir, ATLAS_IMAGE_PROVIDER: 'fixture', ANTHROPIC_API_KEY: 'test', ANTHROPIC_BASE_URL: `http://127.0.0.1:${mock.address().port}` }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise(r => srv.stdout.on('data', d => String(d).includes('running') && r()));
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(BASE + '/signup'); await page.fill('#a-name', 'Sam'); await page.fill('#a-email', 'sam@example.com'); await page.fill('#a-pw', 'password123'); await page.click('button:has-text("Create account")');
    await page.fill('#brief-in', 'A premium Japanese-inspired coffee brand'); await page.click('button:has-text("Start project")'); await page.waitForURL(/overview/);
    ok('no AI disclosure on Overview (no AI action there)', !(await page.isVisible('text=How ATLAS uses AI')));
    await page.goto(page.url().replace('overview', 'inspiration/find')); await page.waitForSelector('text=Suggest searches from my brief');
    ok('AI disclosure shown inline before the first AI action', await page.isVisible('.ai-note >> text=How ATLAS uses AI'));
    await page.click('text=Suggest searches from my brief'); await page.waitForSelector('.suggest .chip');
    ok('suggestions appear without an interrupting dialog', !(await page.isVisible('.modal')));
    const consent = await page.evaluate(() => fetch('/api/me').then(r => r.json()).then(j => j.user.aiConsent)); ok('consent recorded on first AI action', consent === true);
    await page.waitForSelector('.masonry .tile');
    for (let i = 0; i < 6; i++) { await (await page.$$('.masonry .tile .savebtn.primary:not(.icon)'))[0].click(); await page.waitForTimeout(400); }
    await page.click('nav.tabs >> text=Moodboard'); await page.waitForSelector('text=Not on the board yet');
    ok('no disclosure on the moodboard once seen', !(await page.isVisible('text=How ATLAS uses AI')));
    await page.click('nav.tabs >> text=AI Insights'); await page.click('button:has-text("Generate insights")'); await page.waitForSelector('text=Warm natural tones', { timeout: 20000 });
    ok('Claude insights rendered with evidence', (await page.$$('.icard >> nth=0 >> .thumb')).length === 3);
    ok('no "basic analysis" label with AI on', !(await page.isVisible('text=Basic analysis')));
  } catch (e) { ok('unexpected error: ' + e.message.split('\n')[0], false); }
  await browser.close(); srv.kill(); mock.close(); fs.rmSync(dataDir, { recursive: true, force: true });
  console.log(fails ? `\n${fails} failed` : '\nAll AI UI checks passed'); process.exit(fails ? 1 : 0);
})();
