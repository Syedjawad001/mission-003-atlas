// AI engine. Uses Claude (Anthropic API) when ANTHROPIC_API_KEY is configured;
// otherwise a deterministic offline analysis keeps every flow working (clearly labelled in the UI).
import Anthropic from '@anthropic-ai/sdk';
import fs from 'node:fs';
import { config } from './config.js';

export const aiEnabled = () => !!config.anthropicKey;
export const engineName = () => (aiEnabled() ? 'claude' : 'offline');
let client = null;
const getClient = () => (client ||= new Anthropic({ apiKey: config.anthropicKey, maxRetries: config.aiRetries, timeout: config.aiTimeoutMs }));

export class AIError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; }
}

const SYSTEM = `You are ATLAS, a visual research assistant for designers, founders and marketers.
You study a creative brief and a set of reference images and explain, in plain language first, what the references have in common.
Rules: be specific and visual (light, material, composition, colour, texture, typography, mood). Never invent facts about images you cannot see.
Cite evidence only with the reference ids you were given. Write plain-language headlines that a non-designer understands; put professional vocabulary in the "design terms" fields.
Do not mention licences, AI, or yourself. British or American spelling is fine; be concise.`;

async function callClaude({ content, schema, maxTokens = 16000, effort }) {
  const params = {
    model: config.aiModel,
    max_tokens: maxTokens,
    system: SYSTEM,
    messages: [{ role: 'user', content }],
    output_config: { effort: effort || config.aiEffort, format: { type: 'json_schema', schema } },
  };
  let res;
  try {
    // Server-side refusal fallback (opt-in beta) keeps requests from failing on over-cautious declines.
    res = await getClient().beta.messages.create({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) throw new AIError('config', 'The AI service rejected the configured API key.');
    if (e instanceof Anthropic.RateLimitError) throw new AIError('busy', 'The AI service is busy. Try again in a minute.');
    if (e instanceof Anthropic.BadRequestError) { console.error('[ai] bad request', e.message); throw new AIError('error', 'The AI request could not be processed.'); }
    if (e instanceof Anthropic.APIError) throw new AIError('unavailable', 'The AI service is temporarily unavailable.');
    throw new AIError('unavailable', 'The AI service could not be reached.');
  }
  if (res.stop_reason === 'refusal') throw new AIError('refused', 'The AI declined to analyse these images.');
  if (res.stop_reason === 'max_tokens') throw new AIError('error', 'The AI response was cut short. Try again with fewer references.');
  const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('');
  try { return JSON.parse(text); } catch { throw new AIError('error', 'The AI returned an unreadable response.'); }
}

// ---------- helpers ----------
const S = (props, required = Object.keys(props)) => ({ type: 'object', properties: props, required, additionalProperties: false });
const str = { type: 'string' };
const arr = (items) => ({ type: 'array', items });

function imageBlock(ref) {
  if (!ref.thumbPath || !fs.existsSync(ref.thumbPath)) return null;
  const data = fs.readFileSync(ref.thumbPath);
  if (data.length > 4.5 * 1024 * 1024) return null;
  const mt = ref.thumbType && /^image\/(jpeg|png|gif|webp)$/.test(ref.thumbType) ? ref.thumbType : 'image/jpeg';
  return { type: 'image', source: { type: 'base64', media_type: mt, data: data.toString('base64') } };
}
function refContent(refs, limit) {
  const blocks = [];
  for (const r of refs.slice(0, limit)) {
    const img = imageBlock(r);
    blocks.push({ type: 'text', text: `Reference id=${r.id} · "${r.title || 'Untitled'}"${r.tags?.length ? ' · tags: ' + r.tags.slice(0, 8).join(', ') : ''}${r.colors?.length ? ' · colours: ' + r.colors.join(' ') : ''}${img ? '' : ' (image not available, use the text only)'}` });
    if (img) blocks.push(img);
  }
  return blocks;
}
const briefText = (b) => [`Brief: ${b.description || ''}`, b.audience && `Audience: ${b.audience}`, b.mood && `Mood words: ${b.mood}`, b.avoid && `Avoid: ${b.avoid}`, b.industry && `Industry: ${b.industry}`].filter(Boolean).join('\n');

// ---------- colour utilities (shared with offline engine) ----------
const hexToRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l];
}
export function colourName(hex) {
  const [h, s, l] = rgbToHsl(hexToRgb(hex));
  if (l > .92) return 'Off-white'; if (l < .12) return 'Ink black';
  if (s < .12) return l > .65 ? 'Light grey' : l > .35 ? 'Stone grey' : 'Charcoal';
  const tone = l > .72 ? 'Pale ' : l < .3 ? 'Deep ' : '';
  const names = [[15, 'red'], [40, 'terracotta'], [55, 'amber'], [70, 'ochre'], [90, 'olive'], [150, 'green'], [190, 'teal'], [250, 'blue'], [290, 'violet'], [335, 'plum'], [361, 'red']];
  let base = names.find(([d]) => h < d)[1];
  if (base === 'terracotta' && s < .45) base = l > .6 ? 'beige' : 'brown';
  if (base === 'amber' && s < .4) base = l > .6 ? 'sand' : 'brown';
  return (tone + base).replace(/^./, c => c.toUpperCase());
}
// Merge per-reference colours into a palette with coverage counts.
export function aggregatePalette(refs, max = 6) {
  const buckets = [];
  let withColour = 0;
  for (const r of refs) {
    if (!r.colors?.length) continue; withColour++;
    r.colors.slice(0, 5).forEach((hex, i) => {
      const rgb = hexToRgb(hex); const w = 5 - i;
      const b = buckets.find(b => Math.hypot(b.rgb[0] - rgb[0], b.rgb[1] - rgb[1], b.rgb[2] - rgb[2]) < 42);
      if (b) { b.w += w; b.refs.add(r.id); } else buckets.push({ rgb, hex, w, refs: new Set([r.id]) });
    });
  }
  const top = buckets.sort((a, b) => b.w - a.w).slice(0, max).map(b => ({ hex: b.hex, name: colourName(b.hex), refIds: [...b.refs] }));
  return { colours: top, withColour, total: refs.length };
}

// ---------- suggested searches ----------
const STOP = new Set('a an the and or for of to in on with my our your i we want build make create brand premium new inspired style based like that this is are be from by as at it its into need looking'.split(' '));
export async function suggestSearches(brief) {
  if (aiEnabled()) {
    const out = await callClaude({
      effort: 'low', maxTokens: 4000,
      schema: S({ phrases: arr(str), broader: arr(str) }),
      content: [{ type: 'text', text: `${briefText(brief)}\n\nSuggest 6 image-search phrases for a stock/open image library that would surface useful visual references for this brief. Each phrase: 2 to 4 plain words naming something you can SEE (subject, material, setting, light, object). No single generic words, no brand names, no abstract adjectives on their own. Order from most to least useful. Also give 4 broader fallback phrases (2 words each) in "broader".` }],
    });
    return { phrases: clean(out.phrases), broader: clean(out.broader) };
  }
  return offlineSuggestions(brief);
}
const clean = (a) => [...new Set((a || []).map(s => String(s).toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim()).filter(s => s.split(' ').length >= 2 && s.split(' ').length <= 5))];
function offlineSuggestions(brief) {
  const text = [brief.description, brief.mood, brief.industry].filter(Boolean).join(' ').toLowerCase();
  const words = text.replace(/[^a-z\s-]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
  const nouns = [...new Set(words)];
  const visual = { coffee: ['pour over coffee', 'ceramic coffee cup', 'coffee bean packaging', 'coffee shop interior'], japanese: ['japanese ceramics', 'washi paper texture', 'japanese minimal interior', 'japanese tea ceremony'],
    tea: ['tea ceremony', 'loose leaf tea'], yoga: ['yoga studio interior', 'natural light studio'], olive: ['olive oil bottle', 'olive grove'], stationery: ['paper stationery flat lay', 'notebook desk'],
    skincare: ['skincare bottle packaging', 'botanical skincare'], bakery: ['artisan bread', 'bakery interior'], wine: ['wine bottle label', 'vineyard'], fashion: ['fashion editorial', 'textile fabric'] };
  const out = [];
  nouns.forEach(n => (visual[n] || []).forEach(p => out.push(p)));
  for (let i = 0; i < nouns.length - 1 && out.length < 8; i++) out.push(`${nouns[i]} ${nouns[i + 1]}`);
  nouns.forEach(n => { if (out.length < 8) out.push(`${n} design`); });
  return { phrases: clean(out).slice(0, 8), broader: clean(nouns.map(n => `${n} photography`)).slice(0, 4) };
}

// ---------- group for me ----------
export async function groupReferences(brief, refs) {
  if (aiEnabled()) {
    const out = await callClaude({
      effort: 'medium', maxTokens: 8000,
      schema: S({ sections: arr(S({ name: str, refIds: arr(str) })) }),
      content: [...refContent(refs, 40), { type: 'text', text: `${briefText(brief)}\n\nGroup these references into 2 to 6 moodboard sections with short, plain names (1 to 3 words, e.g. "Soft light", "Paper packaging"). Every reference id must appear in exactly one section. Use only the ids given.` }],
    });
    const valid = new Set(refs.map(r => r.id)), seen = new Set();
    const sections = (out.sections || []).map(s => ({ name: String(s.name).slice(0, 40), refIds: s.refIds.filter(i => valid.has(i) && !seen.has(i) && seen.add(i)) })).filter(s => s.refIds.length);
    const rest = refs.filter(r => !seen.has(r.id)).map(r => r.id);
    if (rest.length) sections.push({ name: 'Other', refIds: rest });
    return sections;
  }
  // Offline: cluster by dominant colour lightness/warmth, then by source.
  const groups = {};
  for (const r of refs) {
    let k = 'Assorted';
    if (r.colors?.length) { const [h, s, l] = rgbToHsl(hexToRgb(r.colors[0])); k = l > .7 ? 'Light and airy' : l < .3 ? 'Dark and moody' : s < .15 ? 'Neutral tones' : (h < 70 || h > 330) ? 'Warm tones' : 'Cool tones'; }
    (groups[k] ||= []).push(r.id);
  }
  return Object.entries(groups).map(([name, refIds]) => ({ name, refIds }));
}

// ---------- insights ----------
const INSIGHT_SCHEMA = S({
  summary: str,
  ideas: arr(S({ title: str, body: str, designTerms: str, evidence: arr(str) })),
  colours: arr(S({ hex: str, name: str, note: str })),
  lookAndFeel: S({ headline: str, body: str, designTerms: str, keywords: arr(str) }),
  gaps: arr(S({ title: str, body: str })),
});
export async function generateInsights(brief, refs) {
  const palette = aggregatePalette(refs);
  if (aiEnabled()) {
    const out = await callClaude({
      effort: config.aiEffort, schema: INSIGHT_SCHEMA,
      content: [...refContent(refs, 24), { type: 'text', text: `${briefText(brief)}\n\nMeasured palette (hex, coverage): ${palette.colours.map(c => `${c.hex} in ${c.refIds.length} refs`).join(', ') || 'none available'}.\n\nAnalyse what these ${refs.length} references have in common in relation to the brief.\n- summary: 2 sentences, plain language.\n- ideas: 3 to 5 recurring visual ideas. title is a plain headline (max 6 words); body 1 to 2 sentences; designTerms uses professional vocabulary; evidence = ids of the references that show it (at least 2 where possible).\n- colours: 4 to 6 main colours. Prefer the measured hex values; give each a friendly name and a short note on how it is used.\n- lookAndFeel: overall look and feel; keywords 3 to 6 single words.\n- gaps: 1 to 3 things the brief needs that the references do not yet cover (e.g. typography, people, packaging).` }],
    });
    return finishInsights(out, refs, palette);
  }
  return finishInsights(offlineInsights(brief, refs, palette), refs, palette);
}
function finishInsights(out, refs, palette) {
  const valid = new Set(refs.map(r => r.id));
  return {
    summary: out.summary || '',
    ideas: (out.ideas || []).slice(0, 6).map((x, i) => ({ id: 'i' + (i + 1), title: x.title, body: x.body, designTerms: x.designTerms, evidence: (x.evidence || []).filter(e => valid.has(e)).slice(0, 8), pinned: false, edited: false, dismissed: false })),
    colours: (out.colours || []).filter(c => /^#[0-9a-f]{6}$/i.test(c.hex)).slice(0, 8),
    colourCoverage: { withColour: palette.withColour, total: palette.total },
    lookAndFeel: out.lookAndFeel || null,
    gaps: out.gaps || [],
    basedOn: refs.length,
  };
}
function offlineInsights(brief, refs, palette) {
  const tagCount = {};
  refs.forEach(r => (r.tags || []).concat(String(r.title || '').toLowerCase().split(/\W+/)).forEach(t => { t = String(t).toLowerCase(); if (t.length > 3 && !STOP.has(t)) (tagCount[t] ||= new Set()).add(r.id); }));
  const top = Object.entries(tagCount).filter(([, s]) => s.size >= 2).sort((a, b) => b[1].size - a[1].size).slice(0, 4);
  const ideas = top.map(([t, s]) => ({ title: `Recurring: ${t}`, body: `${s.size} of your references feature ${t}.`, designTerms: `Motif frequency: "${t}" appears across ${s.size} references.`, evidence: [...s] }));
  if (!ideas.length) ideas.push({ title: 'A varied set so far', body: 'Your references do not share obvious subjects yet. Adding more images on one theme will sharpen the pattern.', designTerms: 'Low motif overlap.', evidence: refs.slice(0, 3).map(r => r.id) });
  const lights = palette.colours.map(c => rgbToHsl(hexToRgb(c.hex))[2]);
  const avgL = lights.length ? lights.reduce((a, b) => a + b, 0) / lights.length : .5;
  const kw = [avgL > .6 ? 'light' : avgL < .35 ? 'moody' : 'balanced', palette.colours.some(c => rgbToHsl(hexToRgb(c.hex))[1] > .4) ? 'colourful' : 'muted', 'tactile'];
  return {
    summary: `Based on ${refs.length} references for "${brief.description || 'this project'}". This is an offline analysis of titles, tags and measured colours; connect the AI service for visual analysis.`,
    ideas, colours: palette.colours.map(c => ({ hex: c.hex, name: c.name, note: `Appears in ${c.refIds.length} reference${c.refIds.length === 1 ? '' : 's'}.` })),
    lookAndFeel: { headline: `${kw[0][0].toUpperCase() + kw[0].slice(1)} and ${kw[1]}`, body: `Overall the set reads as ${kw.join(', ')}, judged from measured colour.`, designTerms: `Mean lightness ${(avgL * 100).toFixed(0)}%.`, keywords: kw },
    gaps: [{ title: 'Typography', body: 'None of the references show lettering or type yet.' }],
  };
}

// ---------- creative direction ----------
const DIRECTION_SCHEMA = S({
  summary: str,
  themes: arr(S({ title: str, body: str, evidence: arr(str) })),
  palette: arr(S({ hex: str, name: str, role: str })),
  style: S({ keywords: arr(str), do: arr(str), dont: arr(str) }),
  typography: str, imagery: str, questions: arr(str),
});
export const DIRECTION_SECTIONS = ['summary', 'themes', 'palette', 'style', 'typography', 'imagery', 'questions'];
export async function generateDirection(brief, insights, refs) {
  const ideas = insights.ideas.filter(i => !i.dismissed);
  if (aiEnabled()) {
    const out = await callClaude({
      effort: config.aiEffort, schema: DIRECTION_SCHEMA,
      content: [{ type: 'text', text: `${briefText(brief)}\n\nAccepted insights:\n${ideas.map(i => `- ${i.title}: ${i.body} (evidence: ${i.evidence.join(', ')})${i.pinned ? ' [pinned by user]' : ''}`).join('\n')}\nMain colours: ${insights.colours.map(c => `${c.name} ${c.hex}`).join(', ') || 'none'}\nLook and feel: ${insights.lookAndFeel?.headline || ''}. ${insights.lookAndFeel?.body || ''}\nGaps: ${insights.gaps.map(g => g.title).join(', ')}\nValid reference ids: ${refs.map(r => r.id).join(', ')}\n\nWrite a creative direction the user can act on.\n- summary: one paragraph direction statement in plain language.\n- themes: 3 to 5 visual themes with evidence ids.\n- palette: 4 to 6 colours from the main colours with a suggested role (e.g. background, accent, text). Use only the hex values given; if none, return an empty array.\n- style: keywords (3 to 6), do (3 to 5), dont (3 to 5).\n- typography: qualitative direction (do not name specific licensed fonts).\n- imagery: imagery and texture notes.\n- questions: 3 to 5 open questions or next steps.` }],
    });
    return finishDirection(out, refs, insights);
  }
  const out = {
    summary: `${brief.description || 'This project'} should feel ${(insights.lookAndFeel?.keywords || ['considered']).join(', ')}. Lead with ${ideas[0]?.title.toLowerCase() || 'your strongest references'}${ideas[1] ? `, supported by ${ideas[1].title.toLowerCase()}` : ''}.`,
    themes: ideas.slice(0, 4).map(i => ({ title: i.title, body: i.body, evidence: i.evidence })),
    palette: insights.colours.slice(0, 5).map((c, i) => ({ hex: c.hex, name: c.name, role: ['Background', 'Primary', 'Accent', 'Text', 'Support'][i] })),
    style: { keywords: insights.lookAndFeel?.keywords || [], do: ['Keep layouts calm with generous space', 'Let materials and texture carry the mood'], dont: ['Avoid loud, saturated colour', 'Avoid busy compositions'] },
    typography: 'Pair a restrained, readable sans-serif for text with one characterful display style used sparingly.',
    imagery: 'Prefer natural light, close-up material detail and uncluttered framing.',
    questions: ['Which single theme should lead the brand?', ...insights.gaps.map(g => `How will you cover: ${g.title.toLowerCase()}?`)],
  };
  return finishDirection(out, refs, insights);
}
function finishDirection(out, refs) {
  const valid = new Set(refs.map(r => r.id));
  return {
    summary: out.summary || '',
    themes: (out.themes || []).slice(0, 6).map(t => ({ title: t.title, body: t.body, evidence: (t.evidence || []).filter(e => valid.has(e)).slice(0, 8) })),
    palette: (out.palette || []).filter(c => /^#[0-9a-f]{6}$/i.test(c.hex)).slice(0, 8),
    style: out.style || { keywords: [], do: [], dont: [] },
    typography: out.typography || '', imagery: out.imagery || '', questions: out.questions || [],
  };
}
