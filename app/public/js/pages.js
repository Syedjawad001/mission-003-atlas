// Screens outside a project: auth, Home, Projects, Explore, Collections, Search, Settings.
import { S, api, esc, ic, logoMark, img, act, render, go, plural, ago, toast, toastErr, busy, modal, closeOverlay, confirmDialog, promptDialog, openMenu, ui, announce, $, $$ } from './core.js';
import { resultTile, refTile, sourceBadge, pickDestination, providerName, detailHTML, openDrawer, startUpload, uploads, queueHTML, dropZone, bindDrop } from './components.js';

// ---------- auth ----------
export function authView(mode) {
  const up = mode === 'signup';
  // The brand panel is the same on both screens (main.js keeps it in place when switching between them). Its two images
  // are unedited crops of ATLAS itself, made with the bundled sample library: a moodboard and a Creative Direction palette.
  return `<div class="auth">
    <div class="auth-art"><a class="brand" href="/login">${logoMark()}<span class="brand-name">ATLAS</span></a>
      <div class="auth-show" aria-hidden="true">
        <figure class="shot shot-board"><img src="/auth-moodboard.webp" width="1120" height="727" alt="" decoding="async" fetchpriority="high"><figcaption>Moodboard</figcaption></figure>
        <figure class="shot shot-dir"><img src="/auth-direction.webp" width="600" height="484" alt="" decoding="async"><figcaption>Creative direction</figcaption></figure>
      </div>
      <div class="auth-copy"><p class="auth-headline">Ideas become directions. Inspiration becomes something real.</p>
        <p class="auth-sub">A visual workspace to discover inspiration, connect references and build creative directions with clarity.</p></div></div>
    <div class="auth-form"><div class="auth-card">
      <a class="brand auth-brand" href="/login" aria-label="ATLAS">${logoMark()}<span class="brand-name" aria-hidden="true">ATLAS</span></a>
      <h1 class="h1">${up ? 'Create your account' : 'Welcome back'}</h1>
      <p class="auth-lede">${up ? 'Start your first project in under a minute.' : 'Sign in to pick up where you left off.'}</p>
      <form data-submit="${up ? 'signup' : 'login'}" novalidate>
        ${up ? `<div class="field"><label for="a-name">Name</label><input class="input" id="a-name" name="name" autocomplete="name" required aria-describedby="a-name-err"><span class="err-text" id="a-name-err"></span></div>` : ''}
        <div class="field"><label for="a-email">Email</label><input class="input" id="a-email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" required aria-describedby="a-email-err" ${up ? '' : 'autofocus'}><span class="err-text" id="a-email-err"></span></div>
        <div class="field"><label for="a-pw">Password</label><input class="input" id="a-pw" name="password" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" required minlength="8" aria-describedby="${up ? 'a-pw-hint ' : ''}a-pw-err">${up ? '<span class="hint" id="a-pw-hint">At least 8 characters.</span>' : ''}<span class="err-text" id="a-pw-err"></span></div>
        <div class="err-text" id="auth-err" role="alert"></div>
        <button class="btn primary lg auth-submit" data-busy="${up ? 'Creating account…' : 'Signing in…'}">${up ? 'Create account' : 'Sign in'}</button>
      </form>
      <p class="auth-switch">${up ? 'Already have an account? <a class="link" href="/login">Sign in</a>' : (S.cfg?.allowSignup !== false ? 'New to ATLAS? <a class="link" href="/signup">Create an account</a>' : '')}</p>
    </div></div></div>`;
}
// Inline validation: each problem is shown under its field (linked with aria-describedby), and focus moves to the first one.
export function fieldErrors(form, errors) {
  $$('[aria-invalid]', form).forEach(el => el.removeAttribute('aria-invalid'));
  $$('.field.error', form).forEach(el => el.classList.toggle('error', false));
  $$('.err-text[id$="-err"]', form).forEach(el => { el.textContent = ''; });
  let first = null;
  for (const [id, msg] of Object.entries(errors)) { const inp = form.querySelector('#' + id); if (!inp) continue; inp.setAttribute('aria-invalid', 'true'); inp.closest('.field')?.classList.add('error'); const t = form.querySelector('#' + id + '-err'); if (t) t.textContent = msg; first ??= inp; }
  first?.focus(); return !!first;
}
async function authSubmit(path, f, form) {
  const up = path.endsWith('signup'); const errs = {};
  if (up && !(f.name || '').trim()) errs['a-name'] = 'Enter your name.';
  if (!(f.email || '').trim()) errs['a-email'] = 'Enter your email address.'; else if (!form.querySelector('#a-email').checkValidity()) errs['a-email'] = 'Enter an email address like name@example.com.';
  if (!f.password) errs['a-pw'] = 'Enter your password.'; else if (up && f.password.length < 8) errs['a-pw'] = 'Use at least 8 characters.';
  $('#auth-err').textContent = '';
  if (fieldErrors(form, errs)) return;
  const btn = form.querySelector('button.primary');
  await busy(btn, async () => {
    try { const r = await api(path, { method: 'POST', body: f }); S.user = r.user; go(new URLSearchParams(location.search).get('next') || '/', { replace: true }); }
    catch (e) { $('#auth-err').textContent = e.message; }
  });
}
act({ login: (f, form) => authSubmit('/api/auth/login', f, form), signup: (f, form) => authSubmit('/api/auth/signup', f, form) });

// ---------- shared card renderers ----------
const mosaic = (cover) => `<div class="mosaic ${cover.length < 4 ? 'n1' : ''}">${cover.length >= 4 ? cover.slice(0, 4).map(c => `<div>${img(c)}</div>`).join('') : cover.length ? `<div>${img(cover[0])}</div>` : `<div class="mph">${ic('image', 32)}</div>`}</div>`;
function stage(p) { return p.hasDirection ? 4 : p.directionDraft || p.hasInsights ? 3 : p.usable >= S.cfg.threshold ? 2 : p.refCount ? 1 : 0; }
const stageLabel = ['Just started', 'Collecting references', 'Ready to analyse', 'Insights ready', 'Direction accepted'];
export const projectCard = (p) => `<div class="pcard"><a href="/p/${p.id}" style="text-decoration:none;color:inherit">${mosaic(p.cover)}<div class="pb">
  <div class="pt">${esc(p.title)}</div><div class="pd">${esc(p.brief?.description || '')}</div>
  <div class="steps" style="margin-top:8px" aria-label="${stageLabel[stage(p)]}">${[1, 2, 3, 4].map(i => `<i class="${stage(p) >= i ? 'on' : ''}"></i>`).join('')}</div>
  <div class="row between xs muted" style="margin-top:4px"><span>${stageLabel[stage(p)]} · ${plural(p.refCount, 'reference')}</span><span>${ago(p.updatedAt)}</span></div></div></a>
  <div class="pm"><button class="btn sm icon" data-act="projectMenu" data-id="${p.id}" data-menu-anchor aria-label="Project options: ${esc(p.title)}" aria-haspopup="menu" aria-expanded="false">${ic('more', 18)}</button></div></div>`;

// ---------- home ----------
const EXAMPLES = ['A premium Japanese-inspired coffee brand', 'A calm website for a yoga studio', 'Packaging for a small-batch olive oil', 'A spring campaign for a stationery shop'];
export async function home() {
  const { projects } = await api('/api/projects'); S.projects = projects;
  const first = !projects.length; const hideHow = S.user.prefs?.hideHow && !first;
  return { title: 'Home', html: `
    <section class="hero">
      <div class="eyebrow">${first ? `Welcome to ATLAS, ${esc(S.user.name.split(' ')[0])}` : `Good to see you, ${esc(S.user.name.split(' ')[0])}`}</div>
      <h1 class="h-display" style="margin-top:10px">What are you creating${first ? '' : ' next'}?</h1>
      <p class="lede">Describe it in a sentence. ATLAS helps you find references, arrange them and turn what they share into a creative direction.</p>
      <form class="composer" data-submit="startProject" novalidate><label class="sr" for="brief-in">Describe what you’re creating</label>
        <textarea id="brief-in" name="description" rows="1" placeholder="e.g. A premium Japanese-inspired coffee brand…" maxlength="1000" required aria-describedby="brief-in-err"></textarea>
        <button class="btn primary lg" data-busy="Creating…">Start project ${ic('right', 18)}</button></form>
      <p class="err-text composer-err" id="brief-in-err" role="alert"></p>
      <div class="chips" aria-label="Examples"><span class="muted small" style="align-self:center">Try:</span>${EXAMPLES.map(e => `<button class="chip" data-act="example" data-v="${esc(e)}">${esc(e)}</button>`).join('')}</div>
    </section>
    ${hideHow ? '' : `<div class="row between"><h2 class="eyebrow">How it works</h2>${first ? '' : '<button class="link small" data-act="hideHow">Hide</button>'}</div>
    <div class="how">
      <div class="step"><div class="num">1</div><h3 class="h3">Write a brief</h3><p class="muted small" style="margin:4px 0 0">One sentence is enough to begin. Add detail whenever you like.</p></div>
      <div class="step"><div class="num">2</div><h3 class="h3">Collect references</h3><p class="muted small" style="margin:4px 0 0">Search openly licensed images or upload your own. Sources and licences stay visible.</p></div>
      <div class="step"><div class="num">3</div><h3 class="h3">Get a direction</h3><p class="muted small" style="margin:4px 0 0">ATLAS points out recurring ideas and drafts a creative direction for you to accept and edit.</p></div></div>`}
    ${projects.length ? `<div class="section-title"><h2 class="h2">Continue</h2><a class="link small" href="/projects">All projects</a></div><div class="cards">${projects.slice(0, 6).map(projectCard).join('')}</div>` : ''}`,
    after: () => { const t = $('#brief-in'); if (t) { t.addEventListener('input', () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }); t.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); t.form.requestSubmit(); } }); } } }; // Enter during IME composition picks a character; it never submits
}
act({
  example: (d) => { const t = $('#brief-in'); t.value = d.v; t.focus(); t.dispatchEvent(new Event('input')); },
  startProject: async (f, form) => {
    const description = (f.description || '').trim(); const t = $('#brief-in'); const err = $('#brief-in-err');
    if (!description) { t.setAttribute('aria-invalid', 'true'); err.textContent = 'Tell us a little about what you’re creating.'; t.focus(); return; }
    t.removeAttribute('aria-invalid'); err.textContent = '';
    await busy(form.querySelector('button'), async () => { try { const s = await api('/api/projects', { method: 'POST', body: { description } }); S.project = s; go(`/p/${s.project.id}/overview`); } catch (e) { toastErr(e); } });
  },
  hideHow: async () => { try { const r = await api('/api/me', { method: 'PATCH', body: { prefs: { hideHow: true } } }); S.user = r.user; render(); } catch (e) { toastErr(e); } },
  newProject: async () => {
    const d = await promptDialog({ title: 'New project', label: 'What are you creating?', placeholder: 'e.g. A calm website for a yoga studio', ok: 'Create project', multiline: true });
    if (!d) return; try { const s = await api('/api/projects', { method: 'POST', body: { description: d } }); S.project = s; go(`/p/${s.project.id}/overview`); } catch (e) { toastErr(e); }
  },
  projectMenu: (d, el) => openMenu(el, `<a class="mi" href="/p/${d.id}">${ic('right', 18)} Open</a><button class="mi" data-act="renameProject" data-id="${d.id}">${ic('edit', 18)} Rename</button><div class="msep"></div><button class="mi danger" data-act="deleteProject" data-id="${d.id}">${ic('trash', 18)} Delete project</button>`),
  renameProject: async (d) => {
    const p = (S.projects || []).find(x => x.id === d.id) || S.project?.project; const t = await promptDialog({ title: 'Rename project', label: 'Project name', value: p?.title || '' });
    if (!t) return; try { const s = await api(`/api/projects/${d.id}`, { method: 'PATCH', body: { title: t } }); if (S.project?.project.id === d.id) S.project = s; toast('Project renamed'); render(); } catch (e) { toastErr(e); }
  },
  deleteProject: async (d) => {
    const p = (S.projects || []).find(x => x.id === d.id) || S.project?.project;
    if (!(await confirmDialog({ title: 'Delete this project?', body: `<b>${esc(p?.title || 'This project')}</b>, its brief, moodboard, insights and direction will be deleted. Images also saved in other projects or collections are kept. This can't be undone.`, ok: 'Delete project', danger: true }))) return;
    try { await api(`/api/projects/${d.id}`, { method: 'DELETE' }); toast('Project deleted'); if (S.project?.project.id === d.id) { S.project = null; go('/projects'); } else render(); } catch (e) { toastErr(e); }
  },
});

// ---------- projects ----------
export async function projects() {
  const { projects } = await api('/api/projects'); S.projects = projects;
  return { title: 'Projects', html: `<div class="page-head"><div><h1 class="h1">Projects</h1><p class="muted">Each project holds a brief, its references, a moodboard, insights and a creative direction.</p></div><button class="btn primary" data-act="newProject">${ic('plus', 18)} New project</button></div>
    ${projects.length ? `<div class="cards">${projects.map(projectCard).join('')}</div>` : `<div class="empty"><div class="ei">${ic('projects', 26)}</div><h3>No projects yet</h3><p>Start with a sentence about what you're creating. You can refine the brief at any time.</p><div class="row"><button class="btn primary" data-act="newProject">${ic('plus', 18)} New project</button></div></div>`}` };
}

// ---------- explore (open-ended discovery across ATLAS) ----------
// The search (?q=) or category (?cat=) is part of the URL, so Back/Forward, refresh and shared links restore it.
const EX = () => ui('explore', { q: '', cat: null, results: [], page: 1, pageCount: 0, total: 0, status: 'idle', error: null, commercial: false, token: 0 });
// Placeholder skeleton tiles with fixed shapes, laid out by the same masonry as real results.
export const skeletons = (n) => `<div class="masonry" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const k = [0.92, 1.25, 1.08, 0.75][i % 4]; return `<div class="skel" data-ratio="${k}" style="aspect-ratio:1/${k}"></div>`; }).join('')}</div>`;
async function runExplore(more = false) {
  const e = EX(); const q = e.cat ? S.cfg.categories.find(c => c.id === e.cat)?.q || e.q : e.q; if (!q) return;
  const token = ++e.token; // a newer search wins even if an older response arrives later
  e.status = more ? 'more' : 'loading'; e.error = null; render(); // current results stay on screen (dimmed) until new ones arrive
  try {
    const r = await api(`/api/search/images?q=${encodeURIComponent(q)}&page=${more ? e.page + 1 : 1}${e.commercial ? '&commercial=1' : ''}`);
    if (token !== e.token) return;
    e.results = more ? e.results.concat(r.results) : r.results; e.page = r.page; e.pageCount = r.pageCount; e.total = r.total; e.status = 'done';
    announce(r.total ? `${more ? 'More images loaded. ' : ''}${e.results.length} of ${r.total >= 240 ? 'hundreds of' : r.total} images shown` : `No images found for ${e.q}`);
  } catch (err) { if (token !== e.token) return; e.status = more ? 'done' : 'error'; e.error = err; if (more) toastErr(err); }
  render();
}
const catCovers = () => ui('catCovers', {});
const TONES = ['#c9b8a0', '#bfbab2', '#b99b76', '#ddd3c2', '#7f8f5a', '#a86b3c', '#3c4f74', '#efe9df'];
const catArt = (c, i) => { const imgs = catCovers()[c.id] || []; return `<div class="catart" data-cat="${c.id}" style="background:${TONES[i % TONES.length]}" aria-hidden="true">${imgs.slice(0, 3).map(t => img(t, '')).join('')}</div>`; };
// Category covers come from each category's own search (cached by the server), loaded after the page shows and kept for the session.
async function loadCatCovers(cats) {
  const todo = cats.filter(c => !catCovers()[c.id]); let next = 0;
  const worker = async () => { while (next < todo.length) { const c = todo[next++];
    try { const r = await api(`/api/search/images?q=${encodeURIComponent(c.q)}`); catCovers()[c.id] = r.results.slice(0, 3).map(x => x.thumb); const box = $(`.catart[data-cat="${c.id}"]`); if (box) box.innerHTML = catCovers()[c.id].map(t => img(t, '')).join(''); }
    catch { catCovers()[c.id] = []; } } };
  await Promise.all([worker(), worker(), worker()]);
}
export async function explore(q) {
  const e = EX(); const uq = q.get('q') || '', ucat = q.get('cat') || null;
  if (uq !== (e.cat ? '' : e.q) || ucat !== e.cat) { // the URL changed (search, category, Back/Forward): follow it
    Object.assign(e, { q: ucat ? S.cfg.categories.find(c => c.id === ucat)?.name || '' : uq, cat: ucat, page: 1, error: null });
    if (uq || ucat) { e.status = 'loading'; setTimeout(() => runExplore(), 0); } else Object.assign(e, { results: [], status: 'idle', total: 0, pageCount: 0 });
  }
  const [{ projects }, { categories: cats }] = await Promise.all([S.projects ? { projects: S.projects } : api('/api/projects'), api('/api/explore/categories')]);
  S.projects = projects; const recent = projects[0];
  const active = !!(e.q || e.cat);
  let body = '';
  if (e.status === 'loading' && !e.results.length) body = skeletons(12);
  else if (e.status === 'error') body = providerErrorHTML(e.error, 'retryExplore');
  else if (e.status === 'done' && !e.results.length) body = `<div class="empty"><div class="ei">${ic('search', 26)}</div><h2 class="h3">No images found for “${esc(e.q)}”</h2><p>Try fewer or broader words, pick a category, or upload your own images.</p><div class="row">${e.q.split(' ').length > 1 ? `<button class="btn" data-act="exSearch" data-q="${esc(e.q.split(' ').slice(-1)[0])}">Search “${esc(e.q.split(' ').slice(-1)[0])}”</button>` : ''}<button class="btn" data-act="uploadInstead">${ic('upload', 18)} Upload instead</button></div></div>`;
  else if (e.results.length) body = `<div class="results-meta"><span class="muted small">${e.status === 'loading' ? '<span class="spin" style="width:12px;height:12px"></span> Updating results…' : `${e.total >= 240 ? 'Hundreds of' : e.total} openly licensed images from ${esc(providerName())}`}</span><label class="toggle"><input type="checkbox" data-change="exCommercial" ${e.commercial ? 'checked' : ''}> Commercial use allowed</label></div>
    <div class="masonry ${e.status === 'loading' ? 'is-updating' : ''}" ${e.status === 'loading' ? 'aria-busy="true"' : ''}>${e.results.map((r, i) => resultTile(r, { saved: r.savedAnywhere, eager: i < 8 })).join('')}</div>
    ${e.page < e.pageCount ? `<div class="row" style="justify-content:center;margin-top:16px"><button class="btn" data-act="exMore" ${e.status === 'more' ? 'disabled aria-busy="true"' : ''}>${e.status === 'more' ? '<span class="spin"></span> Loading…' : 'Load more'}</button></div>` : e.results.length > 8 ? '<p class="muted small" style="text-align:center">That’s all we found for this search.</p>' : ''}`;
  else body = `<h2 class="sr">Browse by category</h2><div class="cards catcards">${cats.map((c, i) => `<button class="pcard catcard" data-act="exCat" data-id="${c.id}">${catArt(c, i)}<div class="pb"><div class="pt">${esc(c.name)}</div><div class="pd">Browse ${esc(c.name.toLowerCase())}</div></div></button>`).join('')}</div>`;
  return { title: e.q ? `${e.q} · Explore` : 'Explore', html: `<div class="page-head"><div><h1 class="h1">Explore</h1><p class="muted">Browse and search openly licensed images from ${esc(providerName())}. Not tied to a project; you choose where each image goes.</p></div>
      ${recent ? `<a class="btn ghost" href="/p/${recent.id}/inspiration/find">Searching for ${esc(recent.title.length > 32 ? recent.title.slice(0, 30) + '…' : recent.title)}? Open Find ${ic('right', 16)}</a>` : ''}</div>
    <div class="searchbar"><form data-submit="exSearchForm" role="search" aria-label="Image library">${ic('search', 20)}<label class="sr" for="ex-q">Search openly licensed images</label><input id="ex-q" name="q" type="search" enterkeyhint="search" value="${esc(e.cat ? '' : e.q)}" placeholder="Search the image library, e.g. ceramic coffee cup…" autocomplete="off"><button class="btn primary">Search</button></form><button class="btn" data-act="uploadInstead">${ic('upload', 18)} Upload instead</button></div>
    ${active ? `<div class="chips" style="margin-bottom:24px" role="group" aria-label="Categories">${cats.map(c => `<button class="chip ${e.cat === c.id ? 'on' : ''}" data-act="exCat" data-id="${c.id}" aria-pressed="${e.cat === c.id}">${esc(c.name)}</button>`).join('')}<button class="chip" data-act="exClear">Clear</button></div>` : ''}
    ${body}`, after: () => { if (!active) loadCatCovers(cats); } };
}
export function providerErrorHTML(err, retry) {
  const busyMsg = err?.status === 429;
  return `<div class="banner ${busyMsg ? 'warn' : 'danger'}">${ic('alert', 20)}<div class="grow"><div class="bt">${busyMsg ? 'Search is busy' : 'Image search is temporarily unavailable'}</div><div class="small">${busyMsg ? 'Try again in a moment.' : 'Your projects, saved references and uploads still work.'}</div></div><div class="actions"><button class="btn sm" data-act="${retry}">${ic('refresh', 16)} Retry</button><button class="btn sm" data-act="uploadInstead">${ic('upload', 16)} Upload instead</button></div></div>`;
}
act({
  exSearchForm: (f) => { const q = (f.q || '').trim(); if (q) go('/explore?q=' + encodeURIComponent(q)); else announce('Type something to search for'); },
  exSearch: (d) => go('/explore?q=' + encodeURIComponent(d.q)),
  exCat: (d) => go('/explore?cat=' + encodeURIComponent(d.id)),
  exClear: () => go('/explore'),
  exMore: () => runExplore(true), retryExplore: () => runExplore(),
  exCommercial: (_d, el) => { EX().commercial = el.checked; runExplore(); },
  uploadInstead: async () => {
    const dest = await pickDestination({ title: 'Where should these images go?' }); if (!dest) return;
    if (dest.newProject || dest.newCollection) {
      try {
        if (dest.newProject) { const s = await api('/api/projects', { method: 'POST', body: { description: dest.newProject } }); return go(`/p/${s.project.id}/inspiration/upload`); }
        const c = await api('/api/collections', { method: 'POST', body: { name: dest.newCollection } }); return go(`/collections/${c.collection.id}?upload=1`);
      } catch (e) { return toastErr(e); }
    }
    go(dest.projectId ? `/p/${dest.projectId}/inspiration/upload` : `/collections/${dest.collectionId}?upload=1`);
  },
});

// Saving provider results (shared by Explore and project Find).
export async function saveProviderResult(result, dest, { onDone } = {}) {
  try {
    const r = await api('/api/refs/provider', { method: 'POST', body: { providerId: result.providerId, ...dest, fallback: { title: result.title, creator: result.creator, license: result.license, license_version: result.licenseVersion, foreign_landing_url: result.landingUrl, url: result.imageUrl, width: result.width, height: result.height } } });
    const name = r.destination.name || dest.name;
    if (r.already) { toast(`Already saved to ${name}`, { key: 'save' }); return r; }
    result.refId = r.ref.id; result.savedAnywhere = true; if (r.destination.projectId && S.project?.project.id === r.destination.projectId) result.savedHere = true;
    onDone?.(r);
    toast(`${r.created ? `Created ${r.created.type} "${name}" and saved` : `Saved to ${name}`}`, { actions: [
      { label: 'Undo', fn: async () => { try { await api(r.destination.projectId ? `/api/projects/${r.destination.projectId}/refs/${r.ref.id}` : `/api/collections/${r.destination.collectionId}/refs/${r.ref.id}`, { method: 'DELETE' }); result.savedHere = false; if (!r.destination.projectId || !S.project) result.savedAnywhere = false; onDone?.(null); toast('Save undone', { key: 'save' }); render(); } catch (e) { toastErr(e); } } },
      { label: 'Open', fn: () => go(r.destination.projectId ? `/p/${r.destination.projectId}/inspiration/saved` : `/collections/${r.destination.collectionId}`) }], key: 'save' }); // repeated saves replace one message instead of stacking
    render(); return r;
  } catch (e) { toastErr(e); return null; }
}
const findResult = (pid) => [...(S.ui.explore?.results || []), ...(S.ui.find?.results || [])].find(r => r.providerId === pid);
act({
  saveResult: async (d) => {
    const r = findResult(d.pid); if (!r) return;
    const inProject = location.pathname.startsWith('/p/') && S.project;
    if (inProject) { if (r.savedHere) return toast(`Already saved to ${S.project.project.title}`, { key: 'save' }); const res = await saveProviderResult(r, { projectId: S.project.project.id, name: S.project.project.title }); if (res && !res.already) await refreshProject(); return; }
    const dest = await pickDestination({ title: 'Save to…' }); if (dest) await saveProviderResult(r, dest);
  },
  openResult: (d, el, e) => {
    if (e.target.closest('button') !== el) return; const r = findResult(d.pid); if (!r) return;
    const inProject = location.pathname.startsWith('/p/') && S.project;
    openDrawer(detailHTML({ ...r, source: 'provider', available: true, providerName: providerName() }, { mode: 'preview', actions: `<div class="row wrap"><button class="btn primary" data-act="saveResult" data-pid="${esc(r.providerId)}">${r.savedHere || (!inProject && r.savedAnywhere) ? ic('check', 18) + ' Saved' : inProject ? `Save to ${esc(S.project.project.title.length > 24 ? S.project.project.title.slice(0, 22) + '…' : S.project.project.title)}` : 'Save to…'}</button>${inProject ? `<button class="btn" data-act="saveResultTo" data-pid="${esc(r.providerId)}" data-menu-anchor>Save to a collection</button>` : ''}</div>` }));
  },
});
export async function refreshProject() { if (!S.project) return; try { S.project = await api(`/api/projects/${S.project.project.id}`); render(); } catch {} }

// ---------- collections ----------
export async function collections() {
  const { collections } = await api('/api/collections'); S.collections = collections;
  return { title: 'Collections', html: `<div class="page-head"><div><h1 class="h1">Collections</h1><p class="muted">Reusable groups of references across projects. A moodboard is the arranged board inside one project.</p></div><button class="btn primary" data-act="newCollection">${ic('plus', 18)} New collection</button></div>
    ${collections.length ? `<div class="cards">${collections.map(c => `<a class="pcard" href="/collections/${c.id}">${mosaic(c.cover)}<div class="pb"><div class="pt">${esc(c.name)}</div><div class="pd">${esc(c.description || plural(c.count, 'reference'))}</div><div class="xs muted">${plural(c.count, 'reference')} · ${ago(c.updatedAt)}</div></div></a>`).join('')}</div>`
      : `<div class="empty"><div class="ei">${ic('collections', 26)}</div><h3>No collections yet</h3><p>Collections hold references you want to reuse in more than one project, like a personal library of ceramics or type.</p><div class="row"><button class="btn primary" data-act="newCollection">${ic('plus', 18)} New collection</button></div></div>`}` };
}
const CV = () => ui('coll', { sel: [], selectMode: false, source: 'all', upload: false });
export async function collection(cid) {
  const { collection: c, refs } = await api(`/api/collections/${cid}`); const v = CV();
  if (v.cid !== cid) { Object.assign(v, { cid, sel: [], selectMode: false, source: 'all', upload: new URLSearchParams(location.search).get('upload') === '1' }); }
  S.ui.collRefs = refs;
  const list = refs.filter(r => v.source === 'all' || (v.source === 'upload' ? r.source === 'upload' : r.source === 'provider'));
  return { title: c.name, html: `<div class="crumbs" style="padding-top:12px"><a href="/collections">Collections</a> ${ic('right', 14)}</div>
    <div class="page-head" style="padding-top:4px"><div><h1 class="h1">${esc(c.name)}</h1><p class="muted">${esc(c.description || 'A reusable group of references.')} · ${plural(refs.length, 'reference')}</p></div>
      <div class="row wrap"><button class="btn" data-act="collUploadToggle" aria-expanded="${!!v.upload}">${ic('upload', 18)} Upload</button><button class="btn" data-act="collSelect" aria-pressed="${!!v.selectMode}">${v.selectMode ? 'Done' : 'Select'}</button><button class="btn icon" data-act="collMenu" data-id="${c.id}" data-menu-anchor aria-label="Collection options" aria-haspopup="menu" aria-expanded="false">${ic('more', 18)}</button></div></div>
    ${v.upload ? `<div style="margin-bottom:24px">${dropZone(c.name)}${queueHTML(it => it.dest.collectionId === c.id)}</div>` : ''}
    ${v.selectMode ? `<div class="banner accent">${ic('check', 18)}<div class="grow"><b>${plural(v.sel.length, 'reference')} selected</b></div><div class="actions"><button class="btn sm" data-act="collToProject" ${v.sel.length ? '' : 'disabled'}>Add to project</button><button class="btn sm danger" data-act="collRemove" ${v.sel.length ? '' : 'disabled'}>Remove from collection</button></div></div>` : ''}
    ${refs.length ? `<div class="chips" style="margin-bottom:16px" role="group" aria-label="Filter by source">${[['all', 'All'], ['upload', 'Uploaded'], ['provider', providerName()]].map(([k, l]) => `<button class="chip ${v.source === k ? 'on' : ''}" data-act="collSource" data-k="${k}" aria-pressed="${v.source === k}">${esc(l)}</button>`).join('')}</div>
      <div class="masonry">${list.map(r => refTile(r, { selectable: v.selectMode, selected: v.sel.includes(r.id) })).join('')}</div>`
      : `<div class="empty"><div class="ei">${ic('collections', 26)}</div><h3>This collection is empty</h3><p>Save images here from Explore or a project, or upload your own.</p><div class="row"><a class="btn" href="/explore">Explore images</a><button class="btn primary" data-act="collUploadToggle">${ic('upload', 18)} Upload</button></div></div>`}`,
    after: () => { const inp = $('#file-in'); if (inp) { inp.addEventListener('change', () => { startUpload(inp.files, { collectionId: c.id, name: c.name }); inp.value = ''; }); bindDrop($('#dropzone'), (f) => startUpload(f, { collectionId: c.id, name: c.name })); } uploads.listeners.clear(); uploads.listeners.add(() => { const q = $('.queue'); const box = $('#dropzone')?.parentElement; if (box) { q?.remove(); box.insertAdjacentHTML('beforeend', queueHTML(it => it.dest.collectionId === c.id)); } }); uploads.onBatch = () => render(); } };
}
act({
  newCollection: async () => { const n = await promptDialog({ title: 'New collection', label: 'Name', placeholder: 'e.g. Ceramics', ok: 'Create' }); if (!n) return; try { const r = await api('/api/collections', { method: 'POST', body: { name: n } }); go(`/collections/${r.collection.id}`); } catch (e) { toastErr(e); } },
  collSource: (d) => { CV().source = d.k; render(); },
  collSelect: () => { const v = CV(); v.selectMode = !v.selectMode; v.sel = []; render(); },
  collUploadToggle: () => { const v = CV(); v.upload = !v.upload; render(); },
  toggleSel: (d) => {
    if (location.pathname.startsWith('/collections/')) { const v = CV(); v.sel = v.sel.includes(d.id) ? v.sel.filter(x => x !== d.id) : [...v.sel, d.id]; }
    else { const v = S.ui.saved; v.sel = v.sel.includes(d.id) ? v.sel.filter(x => x !== d.id) : [...v.sel, d.id]; }
    render();
  },
  collToProject: async () => {
    const v = CV(); const dest = await pickDestination({ title: 'Add to project', allowCollections: false }); if (!dest) return;
    try {
      let pid = dest.projectId; if (dest.newProject) pid = (await api('/api/projects', { method: 'POST', body: { description: dest.newProject } })).project.id;
      const r = await api(`/api/projects/${pid}/refs`, { method: 'POST', body: { refIds: v.sel } });
      toast(`Added ${plural(r.added, 'reference')} to ${r.state.project.title}${r.skipped ? ` (${r.skipped} already there)` : ''}`, { actions: [{ label: 'Open', fn: () => go(`/p/${pid}/inspiration/saved`) }] });
      v.selectMode = false; v.sel = []; render();
    } catch (e) { toastErr(e); }
  },
  collRemove: async () => {
    const v = CV(); const ids = v.sel.slice();
    try { await Promise.all(ids.map(id => api(`/api/collections/${v.cid}/refs/${id}`, { method: 'DELETE' }))); v.sel = []; v.selectMode = false;
      toast(`Removed ${plural(ids.length, 'reference')} from this collection`, { actions: [{ label: 'Undo', fn: async () => { await api(`/api/collections/${v.cid}/refs`, { method: 'POST', body: { refIds: ids } }); render(); } }] }); render(); } catch (e) { toastErr(e); }
  },
  collMenu: (d, el) => openMenu(el, `<button class="mi" data-act="collRename" data-id="${d.id}">${ic('edit', 18)} Rename</button><div class="msep"></div><button class="mi danger" data-act="collDelete" data-id="${d.id}">${ic('trash', 18)} Delete collection</button>`),
  collRename: async (d) => { const n = await promptDialog({ title: 'Rename collection', label: 'Name', value: $('h1.h1')?.textContent || '' }); if (!n) return; try { await api(`/api/collections/${d.id}`, { method: 'PATCH', body: { name: n } }); render(); } catch (e) { toastErr(e); } },
  collDelete: async (d) => { if (!(await confirmDialog({ title: 'Delete this collection?', body: 'The collection is deleted. References that are also in projects or other collections are kept.', ok: 'Delete collection', danger: true }))) return; try { await api(`/api/collections/${d.id}`, { method: 'DELETE' }); toast('Collection deleted'); go('/collections'); } catch (e) { toastErr(e); } },
});
export async function openLibraryRef(id) {
  try { const { ref } = await api(`/api/refs/${id}`); openDrawer(detailHTML(ref, { mode: 'library', usedIn: ref.usedIn })); } catch (e) { toastErr(e); }
}

// ---------- workspace search ----------
export async function search(q) {
  if (!q) return { title: 'Search', html: `<div class="empty" style="margin-top:32px"><div class="ei">${ic('search', 26)}</div><h1>Search your workspace</h1><p>Find projects, collections and saved references by name, brief, note or credit.</p></div>` };
  const r = await api(`/api/search/workspace?q=${encodeURIComponent(q)}`); S.ui.searchRefs = r.refs;
  const none = !r.projects.length && !r.collections.length && !r.refs.length;
  const sec = (t, n, inner) => n ? `<div class="section-title" style="margin-top:28px"><h2 class="h2">${t} <span class="muted">${n}</span></h2></div>${inner}` : '';
  return { title: `Results for ${q}`, html: `<div class="page-head"><div><h1 class="h1">Results for “${esc(q)}”</h1><p class="muted">Searching your projects, collections and saved references.</p></div><a class="btn" href="/explore?q=${encodeURIComponent(q)}">${ic('explore', 18)} Find new images in Explore</a></div>
    ${none ? `<div class="empty"><div class="ei">${ic('search', 26)}</div><h3>Nothing in your workspace matches “${esc(q)}”</h3><p>Try another word, or look for new images in Explore.</p><div class="row"><a class="btn primary" href="/explore?q=${encodeURIComponent(q)}">Search Explore</a><a class="btn" href="/">Start a project</a></div></div>` : ''}
    ${sec('Projects', r.projects.length, `<div class="stack" style="gap:8px">${r.projects.map(p => `<a class="card pad-s" href="/p/${p.id}" style="text-decoration:none;display:block"><b>${esc(p.title)}</b><div class="muted small">${esc(p.brief || '')}</div></a>`).join('')}</div>`)}
    ${sec('Collections', r.collections.length, `<div class="stack" style="gap:8px">${r.collections.map(c => `<a class="card pad-s" href="/collections/${c.id}" style="text-decoration:none;display:block"><b>${esc(c.name)}</b> <span class="muted small">· ${plural(c.count, 'reference')}</span></a>`).join('')}</div>`)}
    ${sec('References', r.refs.length, `<div class="masonry">${r.refs.map(x => refTile(x)).join('')}</div>`)}` };
}

// ---------- settings ----------
export async function settings() {
  const u = S.user; const aiOn = S.cfg.ai === 'claude';
  return { title: 'Settings', html: `<div class="page-head"><div><h1 class="h1">Profile and settings</h1></div></div>
    <div class="stack" style="max-width:720px">
      <form class="card" data-submit="saveProfile"><h2 class="h2" style="margin-bottom:16px">Profile</h2>
        <div class="field"><label for="s-name">Name</label><input class="input" id="s-name" name="name" value="${esc(u.name)}" maxlength="80"></div>
        <div class="field"><label for="s-email">Email</label><input class="input" id="s-email" type="email" value="${esc(u.email)}" disabled aria-describedby="s-email-hint"><span class="hint" id="s-email-hint">Your sign-in email can’t be changed here.</span></div>
        <button class="btn primary">Save profile</button></form>
      <form class="card" data-submit="savePassword" novalidate><h2 class="h2" style="margin-bottom:16px">Password</h2>
        <div class="field"><label for="s-cur">Current password</label><input class="input" id="s-cur" name="currentPassword" type="password" autocomplete="current-password" aria-describedby="s-cur-err"><span class="err-text" id="s-cur-err"></span></div>
        <div class="field"><label for="s-new">New password</label><input class="input" id="s-new" name="newPassword" type="password" autocomplete="new-password" minlength="8" aria-describedby="s-new-hint s-new-err"><span class="hint" id="s-new-hint">At least 8 characters.</span><span class="err-text" id="s-new-err"></span></div>
        <button class="btn">Change password</button></form>
      <div class="card"><h2 class="h2" style="margin-bottom:8px">AI features</h2>
        ${aiOn ? `<p class="muted">ATLAS uses an AI service to suggest searches, group references, find patterns and draft directions. Your brief and project images are sent to it when you use these features.</p>
          <div class="row between" style="flex-wrap:wrap;gap:12px"><div>${u.aiConsent ? '<span class="badge ok">On</span> You have agreed to AI features.' : '<span class="badge">Off</span> You will be asked before the first AI action.'}</div>${u.aiConsent ? '<button class="btn" data-act="revokeAI">Turn off AI features</button>' : ''}</div>`
          : `<p class="muted" style="margin:0">The AI service isn't configured on this server, so ATLAS uses its built-in basic analysis of titles, tags and measured colours.</p>`}</div>
      <div class="card"><h2 class="h2" style="margin-bottom:8px">Images and licences</h2><p class="muted" style="margin:0">Library images come from ${esc(providerName())}, a catalogue of openly licensed images. Each image keeps its creator, source and licence. Check the licence before using an image outside ATLAS; exported directions include a Credits list.</p></div>
      <form class="card danger-card" data-submit="deleteAccount" novalidate><h2 class="h2" style="margin-bottom:8px">Delete account</h2><p class="muted">Permanently deletes your account, projects, collections and uploaded images.</p>
        <div class="field"><label for="s-del">Password</label><input class="input" id="s-del" name="password" type="password" autocomplete="current-password" aria-describedby="s-del-err"><span class="err-text" id="s-del-err"></span></div><button class="btn danger solid">Delete my account</button></form>
    </div>` };
}
act({
  saveProfile: async (f, form) => busy(form.querySelector('button'), async () => { try { const r = await api('/api/me', { method: 'PATCH', body: { name: f.name } }); S.user = r.user; toast('Profile saved'); render(); } catch (e) { toastErr(e); } }),
  savePassword: async (f, form) => {
    const errs = {}; if (!f.currentPassword) errs['s-cur'] = 'Enter your current password.'; if (!f.newPassword) errs['s-new'] = 'Enter a new password.'; else if (f.newPassword.length < 8) errs['s-new'] = 'Use at least 8 characters.';
    if (fieldErrors(form, errs)) return;
    await busy(form.querySelector('button'), async () => { try { await api('/api/me', { method: 'PATCH', body: f }); form.reset(); toast('Password changed'); } catch (e) { fieldErrors(form, { 's-cur': e.message }); } });
  },
  revokeAI: async () => { try { const r = await api('/api/me/ai-consent', { method: 'POST', body: { accept: false } }); S.user = r.user; toast('AI features turned off. You will be asked again before the next AI action.'); render(); } catch (e) { toastErr(e); } },
  deleteAccount: async (f, form) => {
    if (!f.password) return fieldErrors(form, { 's-del': 'Enter your password to confirm.' });
    fieldErrors(form, {});
    if (!(await confirmDialog({ title: 'Delete your account?', body: 'Everything in your workspace is deleted permanently. This can\'t be undone.', ok: 'Delete account', danger: true }))) return;
    try { await api('/api/me', { method: 'DELETE', body: { password: f.password } }); S.user = null; go('/signup'); } catch (e) { fieldErrors(form, { 's-del': e.message }); }
  },
});
