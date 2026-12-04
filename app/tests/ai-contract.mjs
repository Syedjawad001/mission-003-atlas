// Contract test for the Claude integration, using a local mock of the Messages API (no key or network needed).
// Verifies request shape (model, structured output schema, images, refusal fallback) and response handling.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const seen = [];
const reply = (schemaHint) => {
  if (schemaHint.includes('phrases')) return { phrases: ['ceramic pour over coffee', 'washi paper packaging', 'coffee', 'soft natural light interior'], broader: ['coffee cup', 'paper texture'] };
  if (schemaHint.includes('sections') && !schemaHint.includes('themes')) return { sections: [{ name: 'Soft light', refIds: ['r1', 'r2', 'bogus'] }, { name: 'Ceramics', refIds: ['r3'] }] };
  if (schemaHint.includes('lookAndFeel')) return { summary: 'Calm and warm.', ideas: [{ title: 'Soft natural light', body: 'Low-angle light.', designTerms: 'Chiaroscuro', evidence: ['r1', 'r2', 'nope'] }], colours: [{ hex: '#c9b8a0', name: 'Warm beige', note: 'Backgrounds' }, { hex: 'bad', name: 'x', note: '' }], lookAndFeel: { headline: 'Quiet', body: 'Restrained.', designTerms: 'Minimal', keywords: ['calm'] }, gaps: [{ title: 'Typography', body: 'None yet.' }] };
  return { summary: 'Lead with light.', themes: [{ title: 'Light', body: 'Soft.', evidence: ['r1', 'zzz'] }], palette: [{ hex: '#c9b8a0', name: 'Beige', role: 'Background' }], style: { keywords: ['calm'], do: ['Space'], dont: ['Clutter'] }, typography: 'Restrained sans.', imagery: 'Natural light.', questions: ['Which theme leads?'] };
};
const srv = http.createServer((req, res) => {
  let body = ''; req.on('data', d => (body += d)); req.on('end', () => {
    const j = JSON.parse(body); seen.push({ url: req.url, headers: req.headers, body: j });
    if (j.messages[0].content.some?.(c => c.type === 'text' && c.text.includes('REFUSE'))) {
      res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ id: 'm', type: 'message', role: 'assistant', model: j.model, content: [], stop_reason: 'refusal', stop_details: { type: 'refusal', category: null }, usage: { input_tokens: 1, output_tokens: 1 } }));
    }
    const out = reply(JSON.stringify(j.output_config?.format?.schema || {}));
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ id: 'msg_test', type: 'message', role: 'assistant', model: j.model, content: [{ type: 'thinking', thinking: '', signature: 'x' }, { type: 'text', text: JSON.stringify(out) }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 10 } }));
  });
});
await new Promise(r => srv.listen(0, r));
process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${srv.address().port}`;
process.env.ANTHROPIC_API_KEY = 'test-key';
process.env.ATLAS_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-ai-'));
const ai = await import('../server/ai.js');

let fails = 0; const ok = (n, c, x = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${n}${x ? '  · ' + x : ''}`); if (!c) fails++; };
const png = path.join(process.env.ATLAS_DATA_DIR, 't.png'); fs.writeFileSync(png, Buffer.from('89504e470d0a1a0a', 'hex'));
const refs = ['r1', 'r2', 'r3'].map((id, i) => ({ id, title: `Ref ${i}`, tags: ['coffee'], colors: ['#c9b8a0'], thumbPath: png, thumbType: 'image/png' }));
const brief = { description: 'A premium Japanese-inspired coffee brand', mood: 'calm' };

ok('engine is claude when a key is set', ai.engineName() === 'claude');
const s = await ai.suggestSearches(brief);
ok('suggestions drop single generic words', !s.phrases.includes('coffee') && s.phrases.includes('washi paper packaging'), s.phrases.join(' | '));
const req = seen.at(-1);
ok('uses claude-opus-5-5', req.body.model === 'claude-opus-5-5');
ok('structured output schema sent', req.body.output_config?.format?.type === 'json_schema' && req.body.output_config.format.schema.additionalProperties === false);
ok('refusal fallback enabled (beta header + fallbacks)', String(req.headers['anthropic-beta']).includes('server-side-fallback-2026-07-01') && req.body.fallbacks === 'default');
ok('no sampling params or disabled thinking', req.body.temperature === undefined && req.body.thinking === undefined);

const g = await ai.groupReferences(brief, refs);
ok('grouping drops unknown ids', !JSON.stringify(g).includes('bogus') && g.flatMap(x => x.refIds).sort().join() === 'r1,r2,r3');
ok('images sent as base64 blocks', seen.at(-1).body.messages[0].content.filter(c => c.type === 'image').length === 3);

const ins = await ai.generateInsights(brief, refs);
ok('insights parsed and evidence validated', ins.ideas[0].evidence.join() === 'r1,r2' && ins.colours.length === 1 && ins.basedOn === 3);
const dir = await ai.generateDirection(brief, ins, refs);
ok('direction parsed and evidence validated', dir.themes[0].evidence.join() === 'r1' && dir.palette.length === 1);

try { await ai.suggestSearches({ description: 'REFUSE' }); ok('refusal surfaces as an error', false); } catch (e) { ok('refusal surfaces as an error', e.kind === 'refused'); }
srv.close(); fs.rmSync(process.env.ATLAS_DATA_DIR, { recursive: true, force: true });
console.log(fails ? `\n${fails} failed` : '\nAll AI contract checks passed'); process.exit(fails ? 1 : 0);
