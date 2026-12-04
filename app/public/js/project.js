// Project workspace: Overview, Inspiration (Find / Upload / Saved references), Moodboard, AI Insights, Creative Direction.
import { S, api, esc, ic, img, act, render, go, plural, ago, toast, toastErr, busy, modal, closeOverlay, confirmDialog, promptDialog, openMenu, ui, $, $$ } from './core.js';
import { resultTile, refTile, sourceBadge, thresholdBar, aiNote, needsConsent, ensureConsent, engineLabel, detailHTML, openDrawer, pickCollection, resolveCollection, providerName, startUpload, uploads, queueHTML, dropZone, bindDrop, colorizePending } from './components.js';
import { saveProviderResult, providerErrorHTML, refreshProject, openLibraryRef } from './pages.js';

const P = () => S.project; const pid = () => S.project.project.id;
let lastPath = null, pollTimer = null;

export async function projectView(id, tab, mode) {
  const path = location.pathname;
  if (!S.project || S.project.project.id !== id || lastPath !== path) { S.project = await api(`/api/projects/${id}`); }
  lastPath = path; schedulePoll();
  const st = P(); const t = { overview: overview, inspiration: inspiration, moodboard: moodboard, insights: insightsView, direction: directionView }[tab];
  if (!t) return go(`/p/${id}/overview`, { replace: true });
  const body = t(st, mode);
  return { title: `${st.project.title}`, html: header(st, tab) + body.html, after: body.after };
}
function schedulePoll() {
  clearTimeout(pollTimer);
  if (!P()?.jobs?.some(j => j.status === 'running')) return;
  pollTimer = setTimeout(async () => {
    if (!location.pathname.startsWith(`/p/${pid()}`)) return;
    try { const before = P().jobs.filter(j => j.status === 'running').map(j => j.id); S.project = await api(`/api/projects/${pid()}`);
      const failed = P().jobs.filter(j => before.includes(j.id) && j.status === 'failed'); failed.forEach(j => toast(j.error || 'Generation failed.', { error: true }));
      const done = P().jobs.filter(j => before.includes(j.id) && j.status === 'done'); done.forEach(j => toast(j.kind === 'insights' ? 'Insights are ready' : 'Your direction draft is ready to review'));
      render(); } catch { schedulePoll(); }
  }, 2500);
}
const running = (kind) => P().jobs.find(j => j.kind === kind && j.status === 'running');

// ---------- header ----------
function header(st, tab) {
  const ins = st.insights, dir = st.direction;
  const insFlag = ins.draft ? '<span class="badge accent">Draft</span>' : ins.current?.stale.length ? '<span class="dotlabel">Out of date</span>' : '';
  const dirFlag = dir.draft ? `<span class="badge accent">${dir.current ? 'Draft' : 'To accept'}</span>` : dir.current?.stale.length ? '<span class="dotlabel">Out of date</span>' : '';
  const tabs = [['overview', 'Overview', ''], ['inspiration', 'Inspiration', `<span class="badge">${st.counts.total}</span>`], ['moodboard', 'Moodboard', ''], ['insights', 'AI Insights', insFlag], ['direction', 'Creative Direction', dirFlag]];
  return `<div class="phead"><div class="crumbs"><a href="/projects">Projects</a>${ic('right', 14)}</div>
    <button class="switcher" data-act="switcher" data-menu-anchor aria-haspopup="menu"><span>${esc(st.project.title)}</span>${ic('down', 22)}</button>
    <nav class="tabs" aria-label="Project sections">${tabs.map(([k, l, b]) => `<a href="/p/${st.project.id}/${k}" class="${tab === k ? 'on' : ''}" ${tab === k ? 'aria-current="page"' : ''}>${l}${b}</a>`).join('')}</nav></div>`;
}
act({
  switcher: async (_d, el) => {
    const list = S.projects || (S.projects = (await api('/api/projects')).projects);
    openMenu(el, `<div class="mh">Recent projects</div>${list.filter(p => p.id !== pid()).slice(0, 6).map(p => `<a class="mi" href="/p/${p.id}">${esc(p.title)}</a>`).join('') || '<div class="muted small" style="padding:4px 10px 8px">No other projects</div>'}
      <a class="mi" href="/projects">${ic('projects', 18)} All projects</a><button class="mi" data-act="newProject">${ic('plus', 18)} New project</button><div class="msep"></div>
      <button class="mi" data-act="renameProject" data-id="${pid()}">${ic('edit', 18)} Rename this project</button><button class="mi danger" data-act="deleteProject" data-id="${pid()}">${ic('trash', 18)} Delete this project</button>`);
  },
});

// ---------- overview ----------
function nextStep(st) {
  const base = `/p/${st.project.id}`; const { direction: d, insights: i, counts: c } = st;
  if (d.draft && !d.current) return { t: 'Review and accept your direction', p: 'Your first creative direction is ready. Read it, then accept it to make it yours.', href: `${base}/direction`, cta: 'Review direction' };
  if (d.draft) return { t: 'Review the updated direction', p: 'Compare the draft with your current direction and choose what to keep.', href: `${base}/direction`, cta: 'Review draft' };
  if (d.current?.stale.length) return { t: 'Update your direction', p: d.current.stale.join('. ') + '.', href: `${base}/direction`, cta: 'Open direction' };
  if (d.current) return { t: 'Refine or export your direction', p: 'Everything is up to date. Edit any section, or export it with credits.', href: `${base}/direction`, cta: 'Open direction' };
  if (i.draft) return { t: 'Review updated insights', p: 'An updated set of insights is waiting for you.', href: `${base}/insights`, cta: 'Review draft' };
  if (i.current?.stale.length) return { t: 'Update your insights', p: i.current.stale.join('. ') + '.', href: `${base}/insights`, cta: 'Open insights' };
  if (i.current) return { t: 'Create your creative direction', p: 'Turn your insights into a structured, editable direction.', href: `${base}/direction`, cta: 'Create direction' };
  if (running('insights')) return { t: 'Generating insights…', p: 'You can keep working. We\'ll let you know when they\'re ready.', href: `${base}/insights`, cta: 'View progress' };
  if (c.usable < c.threshold) return { t: c.total ? 'Collect a few more references' : 'Find inspiration', p: `Search openly licensed images or upload your own. You have ${c.usable} of ${c.threshold} usable references.`, href: `${base}/inspiration/find`, cta: 'Find images' };
  if (!c.onBoard) return { t: 'Organise your moodboard', p: 'Arrange your favourite references into sections. Optional: you can go straight to insights.', href: `${base}/moodboard`, cta: 'Open moodboard', alt: { href: `${base}/insights`, label: 'Skip to insights' } };
  return { t: 'See what your references share', p: 'ATLAS will point out recurring ideas, main colours, the overall look and feel, and gaps.', href: `${base}/insights`, cta: 'Generate insights' };
}
function overview(st) {
  const b = st.project.brief; const n = nextStep(st); const base = `/p/${st.project.id}`; const c = st.counts;
  const steps = [
    ['Write your brief', 'A sentence is enough', !!b.description, `${base}/overview`],
    ['Find or upload images', 'Openly licensed search or your own files', c.total > 0, `${base}/inspiration/find`],
    [`Collect ${c.threshold} usable references`, `${c.usable} of ${c.threshold} so far`, c.usable >= c.threshold, `${base}/inspiration/saved`],
    ['Organise the moodboard', 'Optional', c.onBoard > 0, `${base}/moodboard`],
    ['Generate AI insights', 'What your references share', !!st.insights.current, `${base}/insights`],
    ['Accept a creative direction', 'Your deliverable', !!st.direction.current, `${base}/direction`],
  ];
  const curIdx = steps.findIndex(s => !s[2]);
  const more = ui('briefMore', !!(b.audience || b.mood || b.avoid || b.industry));
  return { html: `<div class="grid-2">
    <div class="stack">
      <form class="card" id="brief-form" autocomplete="off"><div class="card-title"><h2 class="h2">Creative brief</h2><span class="saving" id="brief-state">${ic('check', 14)} Saved</span></div>
        <div class="field"><label for="b-desc">What are you creating?</label><textarea class="textarea" id="b-desc" name="description" rows="3" maxlength="1000">${esc(b.description || '')}</textarea></div>
        <button type="button" class="link small" data-act="briefMore">${more ? 'Hide details' : 'More details (optional)'}</button>
        <div ${more ? '' : 'hidden'} style="margin-top:16px">
          <div class="field"><label for="b-aud">Who is it for?</label><input class="input" id="b-aud" name="audience" value="${esc(b.audience || '')}" placeholder="e.g. Design-conscious coffee drinkers, 25–45"></div>
          <div class="field"><label for="b-mood">Mood words</label><input class="input" id="b-mood" name="mood" value="${esc(b.mood || '')}" placeholder="e.g. calm, warm, handmade"></div>
          <div class="field"><label for="b-avoid">Things to avoid</label><input class="input" id="b-avoid" name="avoid" value="${esc(b.avoid || '')}" placeholder="e.g. clichés, neon, clutter"></div>
          <div class="field" style="margin:0"><label for="b-ind">Industry</label><input class="input" id="b-ind" name="industry" value="${esc(b.industry || '')}" placeholder="e.g. Food and beverage"></div>
        </div>
        ${st.insights.current || st.direction.current ? '<p class="muted xs" style="margin:12px 0 0">Changing the brief marks your insights and direction as out of date. Nothing is overwritten.</p>' : ''}
      </form>
      <div class="card"><div class="card-title"><h2 class="h2">At a glance</h2></div>
        <div class="stats">
          <div class="stat"><b>${c.total}</b><span class="muted small">saved references · ${c.uploaded} uploaded, ${c.provider} from ${esc(providerName())}</span></div>
          <div class="stat"><b>${c.onBoard}</b><span class="muted small">on the moodboard in ${plural(st.board.length, 'section')}</span></div>
          <div class="stat"><b>${st.insights.current ? st.insights.current.body.ideas.filter(x => !x.dismissed).length : '—'}</b><span class="muted small">insights${st.insights.current ? ' · ' + ago(st.insights.current.createdAt) : ''}</span></div>
          <div class="stat"><b>${st.direction.current ? 'Accepted' : st.direction.draft ? 'Draft' : '—'}</b><span class="muted small">creative direction</span></div>
        </div></div>
    </div>
    <div class="stack">
      <div class="next"><div class="eyebrow">Next step</div><h3>${esc(n.t)}</h3><p>${esc(n.p)}</p><div class="row wrap"><a class="btn" href="${n.href}">${esc(n.cta)} ${ic('right', 16)}</a>${n.alt ? `<a class="link" style="color:#fff" href="${n.alt.href}">${esc(n.alt.label)}</a>` : ''}</div></div>
      ${thresholdBar(c, { compact: true })}
      <div class="card"><div class="card-title"><h2 class="h2">Your journey</h2></div><ol class="journey">${steps.map((s, i) => `<li class="${s[2] ? 'done' : i === curIdx ? 'cur' : ''}"><span class="jd">${s[2] ? ic('check', 14) : ''}</span><a href="${s[3]}"><div class="jt">${esc(s[0])}</div><div class="muted xs">${esc(s[1])}</div></a></li>`).join('')}</ol></div>
    </div></div>`,
    after: () => {
      const f = $('#brief-form'); if (!f) return; let t;
      const save = async () => {
        const data = Object.fromEntries(new FormData(f)); if (!data.description.trim()) { $('#brief-state').innerHTML = '<span class="err-text">The brief needs a description</span>'; return; }
        $('#brief-state').innerHTML = '<span class="spin" style="width:12px;height:12px"></span> Saving';
        try { const s = await api(`/api/projects/${pid()}`, { method: 'PATCH', body: { brief: data } }); const changed = s.project.briefRev !== P().project.briefRev; S.project = s; $('#brief-state') && ($('#brief-state').innerHTML = `${ic('check', 14)} Saved`); if (changed && (s.insights.current || s.direction.current)) render(); }
        catch (e) { $('#brief-state') && ($('#brief-state').innerHTML = `<span class="err-text">Not saved. <button type="button" class="link" data-act="retryBrief">Retry</button></span>`); }
      };
      f.addEventListener('input', () => { clearTimeout(t); $('#brief-state').textContent = 'Editing…'; t = setTimeout(save, 900); });
      f.addEventListener('focusout', () => { clearTimeout(t); t = setTimeout(save, 150); });
      act({ retryBrief: save });
    } };
}
act({ briefMore: () => { S.ui.briefMore = !S.ui.briefMore; render(); } });

// ---------- inspiration ----------
function inspiration(st, mode = 'find') {
  if (!['find', 'upload', 'saved'].includes(mode)) mode = 'find';
  const base = `/p/${st.project.id}/inspiration`;
  const seg = `<div class="row between wrap" style="margin-bottom:16px;gap:12px"><div class="seg" role="tablist">${[['find', 'Find'], ['upload', 'Upload'], ['saved', `Saved references (${st.counts.total})`]].map(([k, l]) => `<a href="${base}/${k}" class="${mode === k ? 'on' : ''}" role="tab" aria-selected="${mode === k}">${l}</a>`).join('')}</div></div>`;
  const inner = mode === 'find' ? findView(st) : mode === 'upload' ? uploadView(st) : savedView(st);
  return { html: seg + thresholdBar(st.counts) + inner.html, after: inner.after };
}

// Find: project-scoped discovery driven by the brief.
const FIND = () => { const f = ui('find', {}); if (f.pid !== pid()) Object.assign(f, { pid: pid(), q: '', results: [], status: 'idle', page: 1, pageCount: 0, error: null, commercial: false, sugg: 'idle' }); return f; };
async function runFind(q, more = false) {
  const f = FIND(); if (q !== undefined) f.q = q; if (!f.q) return;
  f.status = more ? 'more' : 'loading'; f.error = null; if (!more) f.results = []; render();
  try {
    const r = await api(`/api/search/images?q=${encodeURIComponent(f.q)}&page=${more ? f.page + 1 : 1}&project=${pid()}${f.commercial ? '&commercial=1' : ''}`);
    f.results = more ? f.results.concat(r.results) : r.results; f.page = r.page; f.pageCount = r.pageCount; f.total = r.total; f.status = 'done';
  } catch (e) { f.status = more ? 'done' : 'error'; f.error = e; if (more) toastErr(e); }
  render();
}
function findView(st) {
  const f = FIND(); const s = st.project.suggestions; const fresh = s && s.briefRev === st.project.briefRev;
  const chips = fresh ? s.items : [];
  let sugg;
  if (f.sugg === 'loading') sugg = `<div class="row muted small"><span class="spin"></span> Finding search ideas that return images…</div>`;
  else if (chips.length) sugg = `<div class="row wrap" style="gap:8px"><span class="muted small">Suggested searches:</span>${chips.map(c => `<button class="chip ${f.q === c.q ? 'on' : ''}" data-act="findChip" data-q="${esc(c.q)}">${esc(c.q)}${c.count === null ? ' <span class="count">· unchecked</span>' : ''}</button>`).join('')}<button class="btn ghost sm" data-act="suggest" title="Suggest again">${ic('refresh', 16)}</button></div>${s.unchecked ? '<p class="muted xs" style="margin:6px 0 0">Some suggestions couldn\'t be checked because image search is unavailable right now.</p>' : ''}`;
  else if (fresh && !chips.length) sugg = `<div class="banner">${ic('info', 18)}<div class="grow small">We couldn't find images for the ideas in your brief yet. Try your own search below, or upload images.</div><div class="actions"><button class="btn sm" data-act="suggest">Try again</button></div></div>`;
  else sugg = `${aiNote('Suggest searches')}<div class="row wrap"><button class="btn accent" data-act="suggest">${ic('spark', 18)} Suggest searches from my brief</button>${s && !fresh ? '<span class="muted small">Your brief changed since the last suggestions.</span>' : ''}</div>`;
  const savedHere = new Set(st.refs.map(r => r.providerId).filter(Boolean));
  const already = f.q ? st.refs.filter(r => f.q.toLowerCase().split(/\s+/).some(w => w.length > 2 && ((r.title || '').toLowerCase().includes(w) || (r.note || '').toLowerCase().includes(w)))).slice(0, 6) : [];
  let body = '';
  if (f.status === 'loading') body = `<div class="masonry">${Array.from({ length: 10 }, (_, i) => `<div class="skel" style="height:${[220, 300, 260, 180][i % 4]}px"></div>`).join('')}</div>`;
  else if (f.status === 'error') body = providerErrorHTML(f.error, 'findRetry');
  else if (f.status === 'done' && !f.results.length) {
    const broader = f.q.split(' ').length > 1 ? f.q.split(' ').slice(-1)[0] : null;
    const alts = [...(broader ? [broader] : []), ...chips.map(c => c.q).filter(q => q !== f.q && q !== broader)].slice(0, 4);
    body = `<div class="empty"><div class="ei">${ic('search', 26)}</div><h3>No images found for "${esc(f.q)}"</h3><p>${alts.length ? 'Try one of these instead:' : 'Try fewer or broader words, or upload your own images.'}</p><div class="row">${alts.map(q => `<button class="chip" data-act="findChip" data-q="${esc(q)}">${esc(q)}</button>`).join('')}<a class="btn" href="/p/${pid()}/inspiration/upload">${ic('upload', 18)} Upload your own images</a></div></div>`;
  } else if (f.results.length) body = `<div class="results-meta"><span class="muted small">${f.total >= 240 ? 'Hundreds of' : f.total} openly licensed images from ${esc(providerName())} · saving to <b>${esc(st.project.title)}</b></span><label class="toggle"><input type="checkbox" data-change="findCommercial" ${f.commercial ? 'checked' : ''}> Commercial use allowed</label></div>
    <div class="masonry">${f.results.map(r => resultTile({ ...r, savedHere: r.savedHere || savedHere.has(r.providerId) }, { saveLabel: 'Save', saved: r.savedHere || savedHere.has(r.providerId), project: st.project })).join('')}</div>
    ${f.page < f.pageCount ? `<div class="row" style="justify-content:center;margin-top:16px"><button class="btn" data-act="findMore" ${f.status === 'more' ? 'disabled' : ''}>${f.status === 'more' ? '<span class="spin"></span> Loading' : 'Load more'}</button></div>` : '<p class="muted small" style="text-align:center">That\'s all we found for this search.</p>'}`;
  else body = `<div class="empty"><div class="ei">${ic('search', 26)}</div><h3>Search for images that fit your brief</h3><p>Pick a suggested search above, or type your own. Images you save go straight to this project.</p></div>`;
  return { html: `<div class="row between wrap" style="margin-bottom:12px;gap:8px"><div><h2 class="h2">Find images for ${esc(st.project.title)}</h2><p class="muted small" style="margin:2px 0 0">Brief: ${esc((st.project.brief.description || '').slice(0, 140))} <a class="link" href="/p/${pid()}/overview">Edit</a></p></div></div>
    <div class="suggest">${sugg}</div>
    <div class="searchbar"><form data-submit="findSearch" role="search">${ic('search', 20)}<label class="sr" for="find-q">Search images</label><input id="find-q" name="q" value="${esc(f.q)}" placeholder="Search images for this project"><button class="btn primary">Search</button></form></div>
    ${already.length ? `<div class="card pad-s" style="margin-bottom:16px"><div class="label" style="margin-bottom:8px">Already saved in this project</div><div class="thumbs">${already.map(r => `<button class="thumb" data-act="openRef" data-id="${r.id}" title="${esc(r.title)}">${img(r.thumb, r.title)}</button>`).join('')}</div></div>` : ''}
    ${body}` };
}
act({
  suggest: async (_d, el) => {
    const f = FIND();
    try { await ensureConsent(); } catch (e) { return toastErr(e); }
    f.sugg = 'loading'; render();
    try { const s = await api(`/api/projects/${pid()}/suggestions`, { method: 'POST' }); P().project.suggestions = s; f.sugg = 'idle'; if (s.items[0] && !f.q) runFind(s.items[0].q); else render(); }
    catch (e) { f.sugg = 'idle'; toastErr(e); render(); }
  },
  findChip: (d) => { if (!location.pathname.endsWith('/find')) { FIND().q = d.q; go(`/p/${pid()}/inspiration/find`); runFind(d.q); return; } runFind(d.q); },
  findSearch: (fd) => runFind((fd.q || '').trim()),
  findRetry: () => runFind(), findMore: () => runFind(undefined, true),
  findCommercial: (_d, el) => { FIND().commercial = el.checked; runFind(); },
  saveResultTo: async (d) => {
    const r = [...(S.ui.find?.results || []), ...(S.ui.explore?.results || [])].find(x => x.providerId === d.pid); if (!r) return;
    let dest = await pickCollection(); if (!dest) return;
    try { dest = await resolveCollection(dest); } catch (e) { return toastErr(e); }
    await saveProviderResult(r, dest);
  },
});

// Upload
function uploadView(st) {
  const dest = { projectId: st.project.id, name: st.project.title };
  return { html: `${dropZone(st.project.title)}<div id="queue-box">${queueHTML(it => it.dest.projectId === st.project.id)}</div>
    <p class="muted xs" style="margin-top:16px">Uploads stay private to your account. Duplicates are detected automatically, so the same image is never stored twice.</p>`,
    after: () => {
      const inp = $('#file-in'); inp?.addEventListener('change', () => { startUpload(inp.files, dest); inp.value = ''; });
      bindDrop($('#dropzone'), (files) => startUpload(files, dest));
      uploads.listeners.clear(); uploads.listeners.add(() => { const b = $('#queue-box'); if (b) b.innerHTML = queueHTML(it => it.dest.projectId === st.project.id); });
      uploads.onBatch = (done) => { if (done.some(x => x.dest.projectId === st.project.id)) refreshProject(); };
    } };
}

// Saved references: everything collected for this project.
const SV = () => { const v = ui('saved', {}); if (v.pid !== pid()) Object.assign(v, { pid: pid(), source: 'all', color: null, sel: [], selectMode: false }); return v; };
const near = (a, b) => { const p = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [p(a), p(b)]; return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 60; };
function savedView(st) {
  const v = SV(); const refs = st.refs;
  if (!refs.length) return { html: `<div class="empty"><div class="ei">${ic('bookmark', 26)}</div><h3>No saved references yet</h3><p>Everything you find or upload for this project is kept here. Your moodboard is then built from these references.</p><div class="row"><a class="btn primary" href="/p/${pid()}/inspiration/find">${ic('search', 18)} Find images</a><a class="btn" href="/p/${pid()}/inspiration/upload">${ic('upload', 18)} Upload</a></div></div>` };
  const withC = refs.filter(r => r.colors?.length); const pal = [];
  withC.forEach(r => r.colors.slice(0, 2).forEach(c => { if (!pal.some(p => near(p, c))) pal.push(c); }));
  const list = refs.filter(r => (v.source === 'all' || r.source === v.source) && (!v.color || r.colors?.some(c => near(c, v.color))));
  return { html: `<div class="row between wrap" style="margin-bottom:16px;gap:12px">
      <p class="muted small" style="margin:0">Everything you've collected for this project. Arrange your favourites on the <a class="link" href="/p/${pid()}/moodboard">Moodboard</a> (${st.counts.onBoard} of ${refs.length} placed).</p>
      <button class="btn sm" data-act="savedSelect">${v.selectMode ? 'Done' : 'Select'}</button></div>
    <div class="row wrap" style="gap:16px;margin-bottom:16px"><div class="chips">${[['all', 'All'], ['upload', 'Uploaded'], ['provider', providerName()]].map(([k, l]) => `<button class="chip ${v.source === k ? 'on' : ''}" data-act="savedSource" data-k="${k}">${esc(l)} <span class="count">${k === 'all' ? refs.length : refs.filter(r => r.source === k).length}</span></button>`).join('')}</div>
      ${pal.length ? `<div class="row" style="gap:6px" aria-label="Filter by colour"><span class="muted small">Colour</span>${pal.slice(0, 10).map(c => `<button class="cfilter ${v.color === c ? 'on' : ''}" style="background:${c}" data-act="savedColor" data-c="${c}" aria-label="Filter by colour ${c}"></button>`).join('')}${v.color ? '<button class="link small" data-act="savedColor" data-c="">Clear</button>' : ''}</div>` : '<span class="muted small">Colour filtering isn\'t available for these images yet.</span>'}
      ${pal.length && withC.length < refs.length ? `<span class="muted xs">Colour filter covers ${withC.length} of ${refs.length} references</span>` : ''}</div>
    ${v.selectMode ? `<div class="banner accent">${ic('check', 18)}<div class="grow"><b>${plural(v.sel.length, 'reference')} selected</b></div><div class="actions"><button class="btn sm" data-act="bulkCollection" ${v.sel.length ? '' : 'disabled'}>Add to collection</button><button class="btn sm danger" data-act="bulkRemove" ${v.sel.length ? '' : 'disabled'}>Remove from project</button></div></div>` : ''}
    ${list.length ? `<div class="masonry">${list.map(r => refTile(r, { selectable: v.selectMode, selected: v.sel.includes(r.id), marker: r.sectionId ? '<span class="badge dark">On the moodboard</span>' : '' })).join('')}</div>` : `<div class="empty"><h3>No references match this filter</h3><div class="row"><button class="btn" data-act="savedClear">Clear filters</button></div></div>`}` };
}
act({
  savedSource: (d) => { SV().source = d.k; render(); }, savedColor: (d) => { SV().color = d.c || null; render(); },
  savedClear: () => { Object.assign(SV(), { source: 'all', color: null }); render(); },
  savedSelect: () => { const v = SV(); v.selectMode = !v.selectMode; v.sel = []; render(); },
  bulkCollection: async () => {
    const v = SV(); let dest = await pickCollection(); if (!dest) return;
    try { dest = await resolveCollection(dest); const r = await api(`/api/collections/${dest.collectionId}/refs`, { method: 'POST', body: { refIds: v.sel } }); toast(`Added ${plural(r.added, 'reference')} to ${dest.name}${r.skipped ? ` (${r.skipped} already there)` : ''}`, { actions: [{ label: 'Open', fn: () => go(`/collections/${dest.collectionId}`) }] }); v.selectMode = false; v.sel = []; render(); } catch (e) { toastErr(e); }
  },
  bulkRemove: async () => {
    const v = SV(); const ids = v.sel.slice(); const used = ids.filter(id => isUsed(id));
    if (used.length && !(await confirmDialog({ title: `Remove ${plural(ids.length, 'reference')}?`, body: `${plural(used.length, 'reference')} ${used.length === 1 ? 'is' : 'are'} on the moodboard or cited by your insights or direction. Removing ${used.length === 1 ? 'it takes it' : 'them takes them'} off the board and marks AI output as out of date. Nothing else is deleted.`, ok: 'Remove', danger: true }))) return;
    try { const removed = []; for (const id of ids) removed.push((await api(`/api/projects/${pid()}/refs/${id}`, { method: 'DELETE' })).removed);
      await refreshProject(); v.sel = []; v.selectMode = false; render();
      toast(`Removed ${plural(ids.length, 'reference')} from this project`, { actions: [{ label: 'Undo', fn: () => restoreRefs(removed) }] }); } catch (e) { toastErr(e); }
  },
});
function isUsed(id) {
  const st = P(); const r = st.refs.find(x => x.id === id);
  const cited = (o) => o && JSON.stringify(o.body).includes(id);
  return !!(r?.sectionId || cited(st.insights.current) || cited(st.direction.current));
}
async function restoreRefs(removed) {
  try { for (const x of removed) await api(`/api/projects/${pid()}/refs`, { method: 'POST', body: { refIds: [x.refId], restore: x } }); await refreshProject(); toast('Restored'); } catch (e) { toastErr(e); }
}

// Reference detail inside a project.
act({
  openRef: async (d) => {
    const r = location.pathname.startsWith('/p/') && S.project ? P().refs.find(x => x.id === d.id) : null;
    if (!r) return openLibraryRef(d.id);
    openDrawer(detailHTML(r, { mode: 'project', note: r.note, actions: `<div class="row wrap"><button class="btn sm" data-act="refToCollection" data-id="${r.id}">${ic('collections', 16)} Add to collection</button>${r.sectionId ? '<span class="badge accent">On the moodboard</span>' : `<button class="btn sm" data-act="refToBoard" data-id="${r.id}" data-menu-anchor>${ic('board', 16)} Add to moodboard</button>`}<button class="btn sm danger" data-act="refRemove" data-id="${r.id}">${ic('trash', 16)} Remove from project</button></div>` }));
  },
  refToCollection: async (d) => {
    let dest = await pickCollection(); if (!dest) return;
    try { dest = await resolveCollection(dest); const r = await api(`/api/collections/${dest.collectionId}/refs`, { method: 'POST', body: { refIds: [d.id] } }); toast(r.skipped ? `Already in ${dest.name}` : `Added to ${dest.name}`, { actions: [{ label: 'Open', fn: () => go(`/collections/${dest.collectionId}`) }] }); } catch (e) { toastErr(e); }
  },
  refToBoard: (d, el) => openMenu(el, moveMenu(d.id, null, true)),
  refRemove: async (d) => {
    const r = P().refs.find(x => x.id === d.id);
    if (isUsed(d.id) && !(await confirmDialog({ title: 'Remove this reference?', body: `<b>${esc(r?.title || 'This image')}</b> is ${r?.sectionId ? 'on the moodboard and may be ' : ''}cited by your insights or direction. Removing it ${r?.sectionId ? 'takes it off the board and ' : ''}marks AI output as out of date. It stays in any collections.`, ok: 'Remove', danger: true }))) return;
    try { const res = await api(`/api/projects/${pid()}/refs/${d.id}`, { method: 'DELETE' }); S.project = res.state; closeOverlay(true); render(); toast('Removed from this project', { actions: [{ label: 'Undo', fn: () => restoreRefs([res.removed]) }] }); } catch (e) { toastErr(e); }
  },
});

// ---------- moodboard ----------
function moodboard(st) {
  const refs = st.refs; const tray = refs.filter(r => !r.sectionId && r.available);
  if (!refs.length) return { html: `<p class="muted" style="margin-top:-8px">Choose saved references and arrange them into sections.</p><div class="empty"><div class="ei">${ic('board', 26)}</div><h3>Your moodboard is built from saved references</h3><p>Save some first. Find openly licensed images or upload your own, then arrange your favourites here.</p><div class="row"><a class="btn primary" href="/p/${pid()}/inspiration/find">Find images</a><a class="btn" href="/p/${pid()}/inspiration/upload">Upload</a></div></div>` };
  const byId = new Map(refs.map(r => [r.id, r]));
  const boardCols = []; st.board.forEach(s => s.items.forEach(id => byId.get(id)?.colors?.slice(0, 1).forEach(c => boardCols.push(c))));
  const groupBusy = S.ui.grouping;
  return { html: `<div class="row between wrap" style="margin:-8px 0 16px;gap:12px"><p class="muted" style="margin:0">Choose saved references and arrange them into sections · <b>${st.counts.onBoard} of ${refs.length}</b> saved references on the board.</p>
      <div class="row wrap"><button class="btn" data-act="addSection">${ic('plus', 18)} Add section</button><button class="btn accent" data-act="groupForMe" ${tray.length < 2 || groupBusy ? 'disabled' : ''}>${groupBusy ? '<span class="spin"></span> Grouping…' : ic('spark', 18) + ' Group for me'}</button></div></div>
    ${tray.length >= 2 && needsConsent() ? aiNote('Group for me') : ''}
    ${!st.board.length ? `<div class="banner accent">${ic('board', 20)}<div class="grow"><div class="bt">Your moodboard is empty</div><div class="small">Drag saved references from "Not on the board yet" into a section, or let Group for me suggest sections. Nothing is applied until you accept.</div></div></div>` : ''}
    ${boardCols.length ? `<div class="palette" style="margin-bottom:16px" title="Palette from references on the board">${boardCols.slice(0, 12).map(c => `<i style="background:${c}"></i>`).join('')}</div>` : ''}
    <div class="mb">
      <aside class="tray" data-drop="" aria-label="Not on the board yet"><div class="row between" style="margin-bottom:10px"><b class="small">Not on the board yet (${tray.length})</b></div>
        ${tray.length ? `<div class="traygrid">${tray.map(r => mitem(r)).join('')}</div>` : '<div class="dropph">Everything is on the board. Drop here to take an image off the board; it stays saved.</div>'}</aside>
      <div class="sections">${st.board.map(s => `<section class="section" data-drop="${s.id}" aria-label="${esc(s.name)}">
          <div class="section-head"><input value="${esc(s.name)}" data-sec="${s.id}" aria-label="Section name" maxlength="60"><span class="muted xs">${plural(s.items.length, 'image')}</span><button class="btn ghost sm icon" data-act="sectionMenu" data-id="${s.id}" data-menu-anchor aria-label="Section options">${ic('more', 18)}</button></div>
          <div class="sgrid">${s.items.map(id => byId.get(id)).filter(Boolean).map(r => mitem(r, s.id)).join('') || '<div class="dropph">Drag images here</div>'}</div>
        </section>`).join('') || `<div class="empty" style="padding:40px 24px"><h3>No sections yet</h3><p>Create a section like "Soft light" or "Packaging", or let Group for me propose some.</p><div class="row"><button class="btn" data-act="addSection">${ic('plus', 18)} Add section</button></div></div>`}</div>
    </div>`, after: bindBoardDnD };
}
const mitem = (r, sid) => `<div class="mitem" draggable="true" data-ref="${r.id}" tabindex="0">${img(r.thumb, r.title)}${sid ? `<div class="cap" data-act="caption" data-id="${r.id}" role="button" tabindex="0">${r.caption ? esc(r.caption) : '<span class="muted">Add caption</span>'}</div>` : ''}
  <div class="mmenu"><button class="savebtn icon" data-act="itemMenu" data-id="${r.id}" data-sid="${sid || ''}" data-menu-anchor aria-label="Move or edit ${esc(r.title)}">${ic('more', 16)}</button></div></div>`;
function moveMenu(id, sid, fromDetail = false) {
  const secs = P().board.filter(s => s.id !== sid);
  return `<div class="mh">Move to section</div>${secs.map(s => `<button class="mi" data-act="moveTo" data-id="${id}" data-sid="${s.id}">${esc(s.name)}</button>`).join('')}<button class="mi" data-act="moveNew" data-id="${id}">${ic('plus', 16)} New section…</button>
    ${sid ? `<div class="msep"></div><button class="mi" data-act="moveBy" data-id="${id}" data-sid="${sid}" data-d="-1">Move earlier</button><button class="mi" data-act="moveBy" data-id="${id}" data-sid="${sid}" data-d="1">Move later</button><button class="mi" data-act="caption" data-id="${id}">${ic('edit', 16)} Edit caption</button><button class="mi" data-act="moveTo" data-id="${id}" data-sid="">${ic('x', 16)} Remove from board</button>` : ''}
    ${fromDetail ? '' : `<div class="msep"></div><button class="mi" data-act="openRef" data-id="${id}">${ic('eye', 16)} View details</button>`}`;
}
async function move(refId, sectionId, index) {
  try { const r = await api(`/api/projects/${pid()}/board/move`, { method: 'POST', body: { refId, sectionId: sectionId || null, index } }); S.project = r.state; render(); if (!sectionId) toast('Removed from the board. Still saved in the project.'); } catch (e) { toastErr(e); }
}
act({
  itemMenu: (d, el) => openMenu(el, moveMenu(d.id, d.sid || null)),
  moveTo: (d) => { closeOverlay(true); move(d.id, d.sid); },
  moveNew: async (d) => { const n = await promptDialog({ title: 'New section', label: 'Section name', placeholder: 'e.g. Soft light', ok: 'Create and move' }); if (!n) return; try { const r = await api(`/api/projects/${pid()}/sections`, { method: 'POST', body: { name: n } }); S.project = r.state; await move(d.id, r.sectionId); } catch (e) { toastErr(e); } },
  moveBy: (d) => { const s = P().board.find(x => x.id === d.sid); const i = s.items.indexOf(d.id); move(d.id, d.sid, Math.max(0, i + Number(d.d))); },
  caption: async (d) => { const r = P().refs.find(x => x.id === d.id); const c = await promptDialog({ title: 'Caption', label: 'Caption (shown on the board)', value: r?.caption || '', ok: 'Save' }); if (c === null) return; try { S.project = (await api(`/api/projects/${pid()}/board/items/${d.id}`, { method: 'PATCH', body: { caption: c } })).state; render(); } catch (e) { toastErr(e); } },
  addSection: async () => { const n = await promptDialog({ title: 'New section', label: 'Section name', placeholder: 'e.g. Paper packaging', ok: 'Add section' }); if (!n) return; try { S.project = (await api(`/api/projects/${pid()}/sections`, { method: 'POST', body: { name: n } })).state; render(); } catch (e) { toastErr(e); } },
  sectionMenu: (d, el) => openMenu(el, `<button class="mi" data-act="sectionNote" data-id="${d.id}">${ic('edit', 16)} Section note</button><button class="mi danger" data-act="sectionDelete" data-id="${d.id}">${ic('trash', 16)} Delete section</button>`),
  sectionNote: async (d) => { const s = P().board.find(x => x.id === d.id); const n = await promptDialog({ title: 'Section note', label: `Note for "${s.name}"`, value: s.note || '', multiline: true }); if (n === null) return; try { S.project = (await api(`/api/projects/${pid()}/sections/${d.id}`, { method: 'PATCH', body: { note: n } })).state; toast('Note saved'); render(); } catch (e) { toastErr(e); } },
  sectionDelete: async (d) => {
    try { const r = await api(`/api/projects/${pid()}/sections/${d.id}`, { method: 'DELETE' }); S.project = r.state; render();
      toast(`Deleted "${r.removed.name}". ${plural(r.removed.items.length, 'image')} moved to Not on the board yet.`, { actions: [{ label: 'Undo', fn: async () => { S.project = (await api(`/api/projects/${pid()}/sections/restore`, { method: 'POST', body: r.removed })).state; render(); } }] }); } catch (e) { toastErr(e); }
  },
  groupForMe: async () => {
    try { await ensureConsent(); } catch (e) { return toastErr(e); }
    S.ui.grouping = true; render();
    try {
      const r = await api(`/api/projects/${pid()}/group`, { method: 'POST' }); S.ui.grouping = false; render();
      const byId = new Map(P().refs.map(x => [x.id, x]));
      modal({ title: 'Suggested sections', wide: true, body: `<p class="muted small">From your ${plural(r.sections.reduce((a, s) => a + s.refIds.length, 0), 'reference')} not on the board yet. Rename anything, then accept. Nothing is applied until you do. ${engineLabel(r.engine)}</p>
        ${r.sections.map((s, i) => `<div class="card pad-s" style="margin-bottom:10px"><input class="input" id="pg-${i}" value="${esc(s.name)}" aria-label="Section name" maxlength="60"><div class="thumbs" style="margin-top:10px">${s.refIds.map(id => `<div class="thumb">${img(byId.get(id)?.thumb || '', '')}</div>`).join('')}</div></div>`).join('')}`,
        foot: `<button class="btn" data-close>Discard</button><button class="btn primary" id="pg-accept">${ic('check', 18)} Accept sections</button>` });
      $('#pg-accept').addEventListener('click', async () => {
        const sections = r.sections.map((s, i) => ({ name: $('#pg-' + i).value.trim() || s.name, refIds: s.refIds }));
        try { S.project = (await api(`/api/projects/${pid()}/group/apply`, { method: 'POST', body: { sections } })).state; closeOverlay(true); render(); toast(`${plural(sections.length, 'section')} added. Your existing sections weren't changed.`); } catch (e) { toastErr(e); }
      });
    } catch (e) { S.ui.grouping = false; render(); toastErr(e); }
  },
});
function bindBoardDnD() {
  let dragId = null;
  $$('.mitem').forEach(el => {
    el.addEventListener('dragstart', (e) => { dragId = el.dataset.ref; e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; el.classList.add('dragging'); });
    el.addEventListener('dragend', () => el.classList.remove('dragging'));
  });
  $$('[data-drop]').forEach(zone => {
    zone.addEventListener('dragover', (e) => { if (!dragId) return; e.preventDefault(); zone.classList.add('over'); });
    zone.addEventListener('dragleave', (e) => { if (!zone.contains(e.relatedTarget)) zone.classList.remove('over'); });
    zone.addEventListener('drop', (e) => {
      e.preventDefault(); zone.classList.remove('over'); const id = e.dataTransfer.getData('text/plain') || dragId; dragId = null; if (!id) return;
      const sid = zone.dataset.drop; let index;
      if (sid) { const items = $$('.mitem', zone).filter(x => x.dataset.ref !== id); index = items.findIndex(x => { const r = x.getBoundingClientRect(); return e.clientY < r.top + r.height / 2 && e.clientX < r.left + r.width / 2 || e.clientY < r.top; }); if (index < 0) index = items.length; }
      const cur = P().refs.find(r => r.id === id); if (!sid && !cur?.sectionId) return;
      move(id, sid, index);
    });
  });
  $$('.section-head input').forEach(inp => inp.addEventListener('change', async () => { try { S.project = (await api(`/api/projects/${pid()}/sections/${inp.dataset.sec}`, { method: 'PATCH', body: { name: inp.value } })).state; } catch (e) { toastErr(e); } }));
}

// ---------- AI insights ----------
function insightsView(st) {
  const { current, draft, previous } = st.insights; const job = running('insights'); const c = st.counts;
  const view = ui('insView', 'current');
  if (job && !current) return { html: genPanel('Looking at your references', `ATLAS is studying ${plural(c.usable, 'reference')} and your brief. This can take a minute; you can keep working and come back.`) };
  if (!current) {
    if (c.usable < c.threshold) return { html: `<div class="gen-panel"><div class="pulse" style="animation:none">${ic('layers', 26)}</div><h2 class="h2">Collect a few more references first</h2><p class="muted" style="max-width:520px;margin:8px auto 20px">ATLAS looks for patterns across your references. With fewer than ${c.threshold} it can't tell a pattern from a one-off.</p><div style="max-width:560px;margin:0 auto">${thresholdBar(c)}</div><div class="row" style="justify-content:center"><a class="btn primary" href="/p/${pid()}/inspiration/find">Find images</a><a class="btn" href="/p/${pid()}/inspiration/upload">Upload</a></div></div>` };
    return { html: `<div class="gen-panel"><div class="pulse" style="animation:none">${ic('spark', 26)}</div><h2 class="h2">See what your references share</h2><p class="muted" style="max-width:560px;margin:8px auto 20px">ATLAS looks at your brief and ${plural(c.usable, 'reference')} and points out recurring ideas, main colours, the overall look and feel, and gaps. You can edit, pin or dismiss anything.</p><div style="max-width:620px;margin:0 auto;text-align:left">${aiNote('Generate insights')}</div><button class="btn accent lg" data-act="genInsights">${ic('spark', 18)} Generate insights</button></div>` };
  }
  const shown = view === 'previous' && previous ? previous : current;
  const ideas = shown.body.ideas;
  const banners = [];
  if (job) banners.push(`<div class="banner">${ic('refresh', 20)}<div class="grow"><div class="bt">Creating an updated draft…</div><div class="small">Your current insights stay as they are until you review and accept the draft.</div></div><span class="spin"></span></div>`);
  if (draft && !job) banners.push(`<div class="banner accent">${ic('spark', 20)}<div class="grow"><div class="bt">An updated draft is ready to review</div><div class="small">Made ${ago(draft.createdAt)}${draft.stale.length ? '. Made before your latest changes' : ''}. Your current insights are unchanged until you accept.</div></div><div class="actions"><button class="btn sm primary" data-act="reviewInsights">Review draft</button></div></div>`);
  if (current.stale.length && !draft && !job) banners.push(`<div class="banner warn">${ic('alert', 20)}<div class="grow"><div class="bt">These insights are out of date</div><div class="small">${current.stale.map(esc).join('. ')}. They stay readable; updating creates a draft for you to review.</div></div><div class="actions"><button class="btn sm" data-act="genInsights">${ic('refresh', 16)} Update insights</button></div></div>`);
  if (view === 'previous') banners.unshift(`<div class="banner">${ic('undo', 20)}<div class="grow"><div class="bt">Viewing your previous version</div><div class="small">Accepted ${ago(previous.acceptedAt || previous.createdAt)}.</div></div><div class="actions"><button class="btn sm" data-act="insView" data-v="current">Back to current</button><button class="btn sm" data-act="restoreVersion" data-kind="insights" data-id="${previous.id}">Make this current</button></div></div>`);
  const b = shown.body; const byId = new Map(st.refs.map(r => [r.id, r]));
  const ev = (ids) => `<div class="thumbs">${ids.map(id => byId.get(id)).map((r, i) => r ? `<button class="thumb" data-act="openRef" data-id="${r.id}" title="${esc(r.title)}">${img(r.thumb, r.title)}</button>` : `<span class="thumb" title="Source removed" style="display:grid;place-items:center;color:var(--muted)">${ic('x', 14)}</span>`).join('')}</div>`;
  const editable = shown === current;
  const card = (x) => `<article class="icard ${x.pinned ? 'pinned' : ''}"><div class="kind">Recurring idea ${x.pinned ? '<span class="badge accent">Pinned</span>' : ''}${x.edited ? '<span class="badge">Edited by you</span>' : ''}</div>
    <h3>${esc(x.title)}</h3><p style="margin:0;color:var(--ink-2)">${esc(x.body)}</p>
    ${x.designTerms ? `<details class="dt"><summary>In design terms</summary><p>${esc(x.designTerms)}</p></details>` : ''}
    <div><div class="muted xs" style="margin-bottom:6px">Evidence (${x.evidence.length})</div>${ev(x.evidence)}</div>
    ${editable ? `<div class="acts"><button class="btn ghost sm" data-act="insPin" data-id="${x.id}">${ic('pin', 16)} ${x.pinned ? 'Unpin' : 'Pin'}</button><button class="btn ghost sm" data-act="insEdit" data-id="${x.id}">${ic('edit', 16)} Edit</button><button class="btn ghost sm" data-act="insDismiss" data-id="${x.id}">${ic('x', 16)} Dismiss</button></div>` : ''}</article>`;
  const live = ideas.filter(x => !x.dismissed).sort((a, b2) => b2.pinned - a.pinned), dismissed = ideas.filter(x => x.dismissed);
  return { html: `${banners.join('')}
    <div class="row between wrap" style="margin-bottom:20px;gap:12px"><div><p class="lede" style="margin:0 0 6px">${esc(b.summary)}</p><div class="muted small">Based on ${plural(b.basedOn, 'reference')} · generated ${ago(shown.createdAt)} ${engineLabel(shown.engine)}</div></div>
      <div class="row wrap">${previous && view !== 'previous' ? '<button class="btn ghost sm" data-act="insView" data-v="previous">View previous</button>' : ''}${!job && !draft && !current.stale.length ? `<button class="btn sm" data-act="genInsights">${ic('refresh', 16)} Regenerate</button>` : ''}<a class="btn primary" href="/p/${pid()}/direction">${st.direction.current || st.direction.draft ? 'Open direction' : 'Create direction'} ${ic('right', 16)}</a></div></div>
    <div class="ins-grid">${live.map(card).join('')}
      ${b.lookAndFeel ? `<article class="icard"><div class="kind">Look and feel</div><h3>${esc(b.lookAndFeel.headline)}</h3><p style="margin:0;color:var(--ink-2)">${esc(b.lookAndFeel.body)}</p>${b.lookAndFeel.keywords?.length ? `<div class="chips">${b.lookAndFeel.keywords.map(k => `<span class="badge">${esc(k)}</span>`).join('')}</div>` : ''}${b.lookAndFeel.designTerms ? `<details class="dt"><summary>In design terms</summary><p>${esc(b.lookAndFeel.designTerms)}</p></details>` : ''}</article>` : ''}
      <article class="icard"><div class="kind">Main colours</div>${b.colours.length ? `<div class="swatches">${b.colours.map(c2 => `<div class="swatch"><i style="background:${c2.hex}"></i><div><b>${esc(c2.name)}</b><span class="muted">${c2.hex}</span>${c2.note ? `<div class="muted" style="margin-top:4px">${esc(c2.note)}</div>` : ''}</div></div>`).join('')}</div><p class="muted xs" style="margin:0">Based on ${b.colourCoverage?.withColour ?? '?'} of ${b.colourCoverage?.total ?? '?'} references with colour information.</p>` : '<p class="muted small" style="margin:0">Colour information isn\'t available for these images.</p>'}</article>
      ${b.gaps?.length ? `<article class="icard"><div class="kind">Gaps to fill</div>${b.gaps.map(g => `<div><b>${esc(g.title)}</b><p class="muted small" style="margin:2px 0 0">${esc(g.body)}</p></div>`).join('')}<a class="link small" href="/p/${pid()}/inspiration/find">Find more references</a></article>` : ''}
    </div>
    ${dismissed.length && editable ? `<details style="margin-top:24px"><summary class="link small">Dismissed (${dismissed.length}). Dismissed insights aren't used in your direction</summary><div class="ins-grid" style="margin-top:12px">${dismissed.map(x => `<article class="icard" style="opacity:.7"><h3>${esc(x.title)}</h3><div class="acts"><button class="btn ghost sm" data-act="insDismiss" data-id="${x.id}">${ic('undo', 16)} Restore</button></div></article>`).join('')}</div></details>` : `<p class="muted xs" style="margin-top:16px">Dismissed insights aren't used in your direction.</p>`}` };
}
const genPanel = (t, p) => `<div class="gen-panel"><div class="pulse">${ic('spark', 26)}</div><h2 class="h2">${esc(t)}</h2><p class="muted" style="max-width:520px;margin:8px auto 0">${esc(p)}</p></div>`;
async function patchIdea(id, body) { try { S.project = await api(`/api/projects/${pid()}/insights/current/ideas/${id}`, { method: 'PATCH', body }); render(); } catch (e) { toastErr(e); } }
act({
  insView: (d) => { S.ui.insView = d.v; render(); },
  genInsights: async (_d, el) => {
    try { await ensureConsent(); } catch (e) { return toastErr(e); }
    if (P().insights.draft && !(await confirmDialog({ title: 'Replace the waiting draft?', body: 'An updated draft is already waiting for review. Creating a new one replaces it.', ok: 'Replace draft' }))) return;
    await busy(el, async () => { try { await api(`/api/projects/${pid()}/insights/generate`, { method: 'POST', body: {} }); S.project = await api(`/api/projects/${pid()}`); render(); } catch (e) { toastErr(e); } });
  },
  insPin: (d) => { const x = P().insights.current.body.ideas.find(i => i.id === d.id); patchIdea(d.id, { pinned: !x.pinned }); },
  insDismiss: (d) => { const x = P().insights.current.body.ideas.find(i => i.id === d.id); patchIdea(d.id, { dismissed: !x.dismissed }); if (!x.dismissed) toast('Insight dismissed. It won\'t be used in your direction.', { actions: [{ label: 'Undo', fn: () => patchIdea(d.id, { dismissed: false }) }] }); },
  insEdit: (d) => {
    const x = P().insights.current.body.ideas.find(i => i.id === d.id);
    modal({ title: 'Edit insight', body: `<div class="field"><label for="ie-t">Headline</label><input class="input" id="ie-t" value="${esc(x.title)}" maxlength="120"></div><div class="field"><label for="ie-b">Description</label><textarea class="textarea" id="ie-b">${esc(x.body)}</textarea></div>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" id="ie-ok">Save</button>` });
    $('#ie-ok').addEventListener('click', () => { closeOverlay(true); patchIdea(d.id, { title: $('#ie-t')?.value ?? x.title, body: $('#ie-b')?.value ?? x.body }); });
  },
  reviewInsights: () => {
    const { current, draft } = P().insights; const keepable = current.body.ideas.filter(i => (i.edited || i.pinned) && !i.dismissed);
    modal({ title: 'Review updated insights', wide: true, body: `<p class="muted small">Draft · not your current version yet. Made ${ago(draft.createdAt)}${draft.stale.length ? ' (before your latest changes)' : ''}.</p>
      <div class="cmp"><div class="col"><div class="label" style="margin-bottom:8px">Current</div>${current.body.ideas.filter(i => !i.dismissed).map(i => `<div style="margin-bottom:8px"><b>${esc(i.title)}</b><div class="muted xs">${esc(i.body)}</div></div>`).join('')}</div>
        <div class="col" style="background:var(--accent-soft)"><div class="label" style="margin-bottom:8px">Draft</div>${draft.body.ideas.map(i => `<div style="margin-bottom:8px"><b>${esc(i.title)}</b><div class="muted xs">${esc(i.body)}</div></div>`).join('')}</div></div>
      ${keepable.length ? `<div class="label" style="margin:20px 0 4px">From your current version</div><p class="muted xs">Your edited and pinned insights. Keep them alongside the new ones?</p>${keepable.map(i => `<label class="keep-row"><input type="checkbox" class="keep" value="${i.id}" checked style="accent-color:var(--accent);margin-top:4px"><span><b>${esc(i.title)}</b> ${i.pinned ? '<span class="badge accent">Pinned</span>' : ''}${i.edited ? '<span class="badge">Edited</span>' : ''}<br><span class="muted small">${esc(i.body)}</span></span></label>`).join('')}` : ''}
      <p class="muted xs" style="margin-top:12px">Dismissed insights aren't carried into the draft. Your current version is kept as the previous version.</p>`,
      foot: `<button class="btn danger" id="rv-discard">Discard draft</button><button class="btn" data-close>Decide later</button><button class="btn primary" id="rv-accept">${ic('check', 18)} Accept new version</button>` });
    $('#rv-accept').addEventListener('click', async () => { const keep = $$('#overlay .keep:checked').map(x => x.value); try { S.project = await api(`/api/projects/${pid()}/insights/${draft.id}/accept`, { method: 'POST', body: { keep } }); closeOverlay(true); render(); toast('New insights accepted. Your previous version is kept.'); } catch (e) { toastErr(e); } });
    $('#rv-discard').addEventListener('click', async () => { try { S.project = await api(`/api/projects/${pid()}/insights/${draft.id}/discard`, { method: 'POST' }); closeOverlay(true); render(); toast('Draft discarded. Your current insights are unchanged.'); } catch (e) { toastErr(e); } });
  },
  restoreVersion: async (d) => { try { S.project = await api(`/api/projects/${pid()}/${d.kind}/${d.id}/restore`, { method: 'POST' }); S.ui.insView = 'current'; S.ui.dirView = 'current'; render(); toast('Previous version restored'); } catch (e) { toastErr(e); } },
});

// ---------- creative direction ----------
const SECTIONS = [['summary', 'Summary'], ['themes', 'Visual themes'], ['palette', 'Colour palette'], ['style', 'Style: look and feel'], ['typography', 'Typography direction'], ['imagery', 'Imagery and texture'], ['questions', 'Open questions and next steps']];
function secBody(k, b, byId) {
  const ev = (ids) => ids?.length ? `<div class="thumbs" style="margin-top:8px">${ids.map(id => byId.get(id)).filter(Boolean).map(r => `<button class="thumb" data-act="openRef" data-id="${r.id}" title="${esc(r.title)}">${img(r.thumb, r.title)}</button>`).join('')}</div>` : '';
  if (k === 'summary') return `<div class="body">${esc(b.summary)}</div>`;
  if (k === 'themes') return `<ol>${b.themes.map(t => `<li><b>${esc(t.title)}.</b> ${esc(t.body)}${ev(t.evidence)}</li>`).join('')}</ol>`;
  if (k === 'palette') return b.palette.length ? `<div class="swatches">${b.palette.map(c => `<div class="swatch"><i style="background:${c.hex}"></i><div><b>${esc(c.name)}</b><span class="muted">${c.hex}${c.role ? ' · ' + esc(c.role) : ''}</span></div></div>`).join('')}</div><p class="muted xs" style="margin:8px 0 0">Roles are suggestions.</p>` : '<p class="muted">No colour information is available for these references, so no palette was proposed.</p>';
  if (k === 'style') return `<div class="chips">${b.style.keywords.map(x => `<span class="badge">${esc(x)}</span>`).join('')}</div><div class="dodont"><div class="card soft pad-s"><div class="label">Do</div><ul style="margin-top:8px">${b.style.do.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="card soft pad-s"><div class="label">Don't</div><ul style="margin-top:8px">${b.style.dont.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`;
  if (k === 'questions') return `<ul>${b.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ul>`;
  return `<div class="body">${esc(b[k])}</div>`;
}
function credits(b, byId) {
  const ids = [...new Set(b.themes.flatMap(t => t.evidence))]; const refs = ids.map(id => byId.get(id)).filter(Boolean);
  if (!refs.length) return '<p class="muted">No references are cited as evidence.</p>';
  return `<ul>${refs.map(r => `<li class="small">${r.source === 'upload' ? `${esc(r.title)} · uploaded${r.creditNote ? ': ' + esc(r.creditNote) : ' (no credit note)'}` : `"${esc(r.title)}"${r.creator ? ` by ${esc(r.creator)}` : ''}, ${r.licenseLabel ? esc(r.licenseLabel) : '<span style="color:var(--warn)">licence not provided</span>'}${r.landingUrl ? ` · <a class="link" href="${esc(r.landingUrl)}" target="_blank" rel="noopener">source</a>` : ''}`}</li>`).join('')}</ul>`;
}
function directionView(st) {
  const { current, draft, previous } = st.direction; const job = running('direction'); const ins = st.insights.current;
  const byId = new Map(st.refs.map(r => [r.id, r])); const view = ui('dirView', 'current');
  if (!ins && !current && !draft) return { html: `<div class="gen-panel"><div class="pulse" style="animation:none">${ic('doc', 26)}</div><h2 class="h2">Your direction is built from your insights</h2><p class="muted" style="max-width:520px;margin:8px auto 20px">Generate AI insights first. Then ATLAS drafts a structured direction: summary, themes, palette, style, typography, imagery and next steps.</p><a class="btn primary" href="/p/${pid()}/insights">Go to AI Insights</a></div>` };
  if (job && !current && !draft) return { html: genPanel('Drafting your creative direction', 'Turning your accepted insights into a structured direction. You can keep working and come back.') };
  if (!current && !draft) return { html: `<div class="gen-panel"><div class="pulse" style="animation:none">${ic('doc', 26)}</div><h2 class="h2">Turn your insights into a direction</h2><p class="muted" style="max-width:560px;margin:8px auto 20px">A structured draft: summary, themes, palette, style, typography, imagery, open questions and credits. You review it and accept it before it becomes your direction.</p><div style="max-width:620px;margin:0 auto;text-align:left">${aiNote('Create direction')}</div><button class="btn accent lg" data-act="genDirection">${ic('spark', 18)} Create direction</button></div>` };
  // First direction: a draft until the user accepts it.
  if (draft && !current) return { html: `<div class="banner accent">${ic('spark', 20)}<div class="grow"><div class="bt">Draft. Not accepted yet</div><div class="small">Read your first creative direction. Accept it to make it yours; then you can edit any section and export it. ${engineLabel(draft.engine)}</div></div><div class="actions"><button class="btn sm" data-act="dirDiscard" data-id="${draft.id}">Discard draft</button><button class="btn sm" data-act="genDirection">${ic('refresh', 16)} Generate again</button><button class="btn sm primary" data-act="dirAccept" data-id="${draft.id}">${ic('check', 16)} Accept direction</button></div></div>
    ${job ? `<div class="banner">${ic('refresh', 20)}<div class="grow">Generating a new draft…</div><span class="spin"></span></div>` : ''}
    <div class="draft-frame doc">${SECTIONS.map(([k, l]) => `<section class="doc-sec"><div class="sh"><h2>${l}</h2></div>${secBody(k, draft.body, byId)}</section>`).join('')}<section class="doc-sec"><div class="sh"><h2>Credits</h2></div>${credits(draft.body, byId)}</section></div>
    <div class="row" style="justify-content:flex-end;margin-top:20px;gap:8px"><button class="btn" data-act="dirDiscard" data-id="${draft.id}">Discard draft</button><button class="btn primary lg" data-act="dirAccept" data-id="${draft.id}">${ic('check', 18)} Accept direction</button></div>` };
  const shown = view === 'previous' && previous ? previous : current; const b = shown.body; const editable = shown === current;
  const banners = [];
  if (S.ui.justAccepted === current.id) banners.push(`<div class="banner ok">${ic('check', 20)}<div class="grow"><div class="bt">Direction accepted</div><div class="small">It's yours now. Edit any section, or export it with credits.</div></div><div class="actions"><button class="btn sm primary" data-act="dirExport">${ic('download', 16)} Export</button></div></div>`);
  if (job) banners.push(`<div class="banner">${ic('refresh', 20)}<div class="grow"><div class="bt">Creating an updated draft…</div><div class="small">Your current direction stays as it is until you review the draft.</div></div><span class="spin"></span></div>`);
  if (draft && !job) banners.push(`<div class="banner accent">${ic('spark', 20)}<div class="grow"><div class="bt">An updated draft is ready to review</div><div class="small">Choose section by section what to keep. Your current direction is unchanged until you accept.</div></div><div class="actions"><button class="btn sm primary" data-act="reviewDirection">Review draft</button></div></div>`);
  const ins2 = st.insights;
  if (current.stale.length && !draft && !job) banners.push(`<div class="banner warn">${ic('alert', 20)}<div class="grow"><div class="bt">This direction is out of date</div><div class="small">${current.stale.map(esc).join('. ')}.${ins2.current?.stale.length ? ' Update your insights first, because the direction is built from them.' : ''}</div></div><div class="actions">${ins2.current?.stale.length ? `<a class="btn sm" href="/p/${pid()}/insights">Update insights first</a>` : ''}<button class="btn sm" data-act="genDirection">${ic('refresh', 16)} Update direction</button></div></div>`);
  else if (current.insightsChanged && !draft && !job) banners.push(`<div class="banner">${ic('info', 20)}<div class="grow small">Built from earlier insights. Your insights have changed since this direction was made.</div><div class="actions"><button class="btn sm" data-act="genDirection">Update direction</button></div></div>`);
  if (view === 'previous') banners.unshift(`<div class="banner">${ic('undo', 20)}<div class="grow"><div class="bt">Viewing your previous version</div></div><div class="actions"><button class="btn sm" data-act="dirView" data-v="current">Back to current</button><button class="btn sm" data-act="restoreVersion" data-kind="direction" data-id="${previous.id}">Make this current</button></div></div>`);
  return { html: `${banners.join('')}
    <div class="row between wrap" style="margin-bottom:8px;gap:12px"><div class="muted small">Accepted ${ago(shown.acceptedAt || shown.createdAt)} ${engineLabel(shown.engine)}${b.kept?.length ? ' · some sections were kept from your earlier version' : ''}</div>
      <div class="row wrap">${previous && view !== 'previous' ? '<button class="btn ghost sm" data-act="dirView" data-v="previous">View previous</button>' : ''}${!job && !draft && !current.stale.length ? `<button class="btn sm" data-act="genDirection">${ic('refresh', 16)} Regenerate</button>` : ''}<button class="btn primary" data-act="dirExport">${ic('download', 16)} Export</button></div></div>
    <div class="doc">${SECTIONS.map(([k, l]) => `<section class="doc-sec" id="sec-${k}"><div class="sh"><h2>${l} ${b.edited?.[k] ? '<span class="badge">Edited by you</span>' : ''}</h2>${editable ? `<button class="btn ghost sm" data-act="dirEdit" data-k="${k}">${ic('edit', 16)} Edit</button>` : ''}</div>${secBody(k, b, byId)}</section>`).join('')}
      <section class="doc-sec"><div class="sh"><h2>Credits</h2></div><p class="muted small">Attribution for library images cited as evidence. Included when you export.</p>${credits(b, byId)}</section></div>` };
}
act({
  dirView: (d) => { S.ui.dirView = d.v; render(); },
  genDirection: async (_d, el) => {
    try { await ensureConsent(); } catch (e) { return toastErr(e); }
    if (P().direction.draft && !(await confirmDialog({ title: 'Replace the waiting draft?', body: 'A draft is already waiting for review. Creating a new one replaces it.', ok: 'Replace draft' }))) return;
    await busy(el, async () => { try { await api(`/api/projects/${pid()}/direction/generate`, { method: 'POST' }); S.project = await api(`/api/projects/${pid()}`); render(); } catch (e) { toastErr(e); } });
  },
  dirAccept: async (d, el) => busy(el, async () => { try { S.project = await api(`/api/projects/${pid()}/direction/${d.id}/accept`, { method: 'POST', body: {} }); S.ui.justAccepted = S.project.direction.current.id; render(); window.scrollTo(0, 0); } catch (e) { toastErr(e); } }),
  dirDiscard: async (d) => { if (!(await confirmDialog({ title: 'Discard this draft?', body: P().direction.current ? 'Your current direction stays as it is.' : 'You can generate a new draft at any time.', ok: 'Discard draft' }))) return; try { S.project = await api(`/api/projects/${pid()}/direction/${d.id}/discard`, { method: 'POST' }); render(); toast('Draft discarded'); } catch (e) { toastErr(e); } },
  reviewDirection: () => {
    const { current, draft } = P().direction; const byId = new Map(P().refs.map(r => [r.id, r]));
    modal({ title: 'Review updated direction', wide: true, body: `<p class="muted small">Choose what to keep, section by section. Sections you edited default to keeping your version. Your current version is kept as the previous version.</p>
      ${SECTIONS.map(([k, l]) => `<div class="keep-row" style="display:block"><div class="row between wrap"><b>${l}</b><div class="seg"><button type="button" class="${current.body.edited?.[k] ? 'on' : ''}" data-pick="${k}" data-v="keep">Keep current</button><button type="button" class="${current.body.edited?.[k] ? '' : 'on'}" data-pick="${k}" data-v="draft">Use draft</button></div></div>
        <div class="cmp" style="margin-top:10px"><div class="col"><div class="xs muted" style="margin-bottom:4px">Current${current.body.edited?.[k] ? ' · edited by you' : ''}</div>${secBody(k, current.body, byId)}</div><div class="col" style="background:var(--accent-soft)"><div class="xs muted" style="margin-bottom:4px">Draft</div>${secBody(k, draft.body, byId)}</div></div></div>`).join('')}`,
      foot: `<button class="btn danger" id="dr-discard">Discard draft</button><button class="btn" data-close>Decide later</button><button class="btn primary" id="dr-accept">${ic('check', 18)} Accept new version</button>` });
    $$('#overlay [data-pick]').forEach(b => b.addEventListener('click', () => { $$(`#overlay [data-pick="${b.dataset.pick}"]`).forEach(x => x.classList.toggle('on', x === b)); }));
    $('#dr-accept').addEventListener('click', async () => { const keep = $$('#overlay [data-pick].on').filter(x => x.dataset.v === 'keep').map(x => x.dataset.pick); try { S.project = await api(`/api/projects/${pid()}/direction/${draft.id}/accept`, { method: 'POST', body: { keep } }); closeOverlay(true); render(); toast(keep.length ? 'New version accepted. Some sections were kept from your version.' : 'New version accepted. Your previous version is kept.'); } catch (e) { toastErr(e); } });
    $('#dr-discard').addEventListener('click', async () => { try { S.project = await api(`/api/projects/${pid()}/direction/${draft.id}/discard`, { method: 'POST' }); closeOverlay(true); render(); toast('Draft discarded. Your direction is unchanged.'); } catch (e) { toastErr(e); } });
  },
  dirEdit: (d) => {
    const b = P().direction.current.body; const k = d.k; const lab = SECTIONS.find(s => s[0] === k)[1]; let fields;
    if (['summary', 'typography', 'imagery'].includes(k)) fields = `<textarea class="textarea" id="de-v" rows="8">${esc(b[k])}</textarea>`;
    else if (k === 'questions') fields = `<label class="label" for="de-v">One per line</label><textarea class="textarea" id="de-v" rows="8">${esc(b.questions.join('\n'))}</textarea>`;
    else if (k === 'themes') fields = b.themes.map((t, i) => `<div class="card soft pad-s" style="margin-bottom:10px"><input class="input" data-tt="${i}" value="${esc(t.title)}" style="margin-bottom:8px"><textarea class="textarea" data-tb="${i}">${esc(t.body)}</textarea></div>`).join('');
    else if (k === 'style') fields = `<div class="field"><label>Keywords (comma separated)</label><input class="input" id="de-kw" value="${esc(b.style.keywords.join(', '))}"></div><div class="field"><label>Do (one per line)</label><textarea class="textarea" id="de-do">${esc(b.style.do.join('\n'))}</textarea></div><div class="field"><label>Don't (one per line)</label><textarea class="textarea" id="de-dont">${esc(b.style.dont.join('\n'))}</textarea></div>`;
    else if (k === 'palette') fields = b.palette.map((c, i) => `<div class="row" style="margin-bottom:8px"><input type="color" value="${c.hex}" data-ph="${i}" aria-label="Colour"><input class="input" data-pn="${i}" value="${esc(c.name)}" aria-label="Name"><input class="input" data-pr="${i}" value="${esc(c.role || '')}" placeholder="Role" aria-label="Role"></div>`).join('') || '<p class="muted">No palette to edit.</p>';
    modal({ title: `Edit: ${lab}`, wide: k !== 'summary', body: fields, foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" id="de-ok">Save</button>` });
    $('#de-ok').addEventListener('click', async () => {
      let value; const lines = (s) => s.split('\n').map(x => x.trim()).filter(Boolean);
      if (['summary', 'typography', 'imagery'].includes(k)) value = $('#de-v').value; else if (k === 'questions') value = lines($('#de-v').value);
      else if (k === 'themes') value = b.themes.map((t, i) => ({ title: $(`[data-tt="${i}"]`).value, body: $(`[data-tb="${i}"]`).value }));
      else if (k === 'style') value = { keywords: $('#de-kw').value.split(',').map(x => x.trim()).filter(Boolean), do: lines($('#de-do').value), dont: lines($('#de-dont').value) };
      else value = b.palette.map((c, i) => ({ hex: $(`[data-ph="${i}"]`).value, name: $(`[data-pn="${i}"]`).value, role: $(`[data-pr="${i}"]`).value }));
      try { S.project = await api(`/api/projects/${pid()}/direction/current`, { method: 'PATCH', body: { section: k, value } }); closeOverlay(true); render(); toast(`${lab} saved`); } catch (e) { toastErr(e); }
    });
  },
  dirExport: async () => {
    try {
      const [md, chk] = await Promise.all([api(`/api/projects/${pid()}/direction/export`), api(`/api/projects/${pid()}/direction/export?check=1`)]);
      modal({ title: 'Export creative direction', wide: true, body: `${chk.missing.length ? `<div class="banner warn">${ic('alert', 18)}<div class="small">${plural(chk.missing.length, 'cited image')} ${chk.missing.length === 1 ? 'has' : 'have'} no licence information. Check the source before using ${chk.missing.length === 1 ? 'it' : 'them'}.</div></div>` : ''}
        <p class="muted small">Markdown, including a Credits list for ${plural(chk.count, 'cited image')}.</p><textarea class="textarea" id="ex-md" rows="16" readonly style="font:13px/1.5 ui-monospace,Menlo,monospace">${esc(md)}</textarea>`,
        foot: `<button class="btn" id="ex-copy">${ic('copy', 18)} Copy</button><a class="btn primary" href="/api/projects/${pid()}/direction/export?download=1" download>${ic('download', 18)} Download .md</a>` });
      $('#ex-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(md); toast('Copied to clipboard'); } catch { $('#ex-md').select(); document.execCommand('copy'); toast('Copied to clipboard'); } });
    } catch (e) { toastErr(e); }
  },
});
