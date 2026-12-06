// Shared components used across screens.
import { S, api, esc, ic, img, act, modal, closeOverlay, openOverlay, openMenu, toast, toastErr, busy, go, render, plural, $, $$, makeThumb, extractColors, loadImage, confirmDialog, ApiError } from './core.js';

export const providerName = () => S.cfg?.provider?.name || 'Image library';
export const sourceBadge = (r, cls = '') => r.source === 'upload'
  ? `<span class="badge ${cls}">${ic('user', 12)} Uploaded</span>`
  : `<span class="badge ${cls}">${ic('image', 12)} ${esc(r.providerName || providerName())}</span>`;

// ---------- image tiles ----------
// A tile is a plain container: the image is a native <button> that opens details, and Save sits beside it (never nested).
// Tiles reserve their space from the image's aspect ratio (4:3 when unknown), so nothing shifts as images load.
const shape = (r) => (r.width && r.height ? { ar: `${r.width}/${r.height}`, ratio: r.height / r.width } : { ar: '4/3', ratio: 0.75 });
export function resultTile(r, { saveLabel = 'Save', saved = false, project = null, eager = false } = {}) {
  const { ar, ratio: k } = shape(r); const ratio = `style="aspect-ratio:${ar}"` + (eager ? ' loading="eager" fetchpriority="high"' : '');
  return `<div class="tile" data-ratio="${k.toFixed(4)}">
    <button type="button" class="tile-open" data-act="openResult" data-pid="${esc(r.providerId)}" aria-label="View details: ${esc(r.title || 'Untitled image')}">${img(r.thumb, r.title, ratio)}</button><div class="ov"></div><div class="tl" aria-hidden="true">${esc(r.title)}</div>
    <div class="tr">
      <button class="savebtn ${saved ? 'saved' : 'primary'}" data-act="saveResult" data-pid="${esc(r.providerId)}" aria-label="${saved ? 'Saved' : esc(saveLabel)}: ${esc(r.title || 'Untitled image')}" ${saved ? 'aria-pressed="true"' : ''}>${saved ? ic('check', 14) + 'Saved' : esc(saveLabel)}</button>
      ${project ? `<button class="savebtn icon" data-act="saveResultTo" data-pid="${esc(r.providerId)}" data-menu-anchor aria-label="Save to a collection: ${esc(r.title || 'Untitled image')}">${ic('down', 14)}</button>` : ''}
    </div>
    ${r.licenseLabel ? `<div class="tlft"><span class="badge dark">${esc(r.licenseLabel)}</span></div>` : ''}
  </div>`;
}
export function refTile(r, { selectable = false, selected = false, marker = '', eager = false } = {}) {
  if (!r.available) return `<button type="button" class="tile gone" data-ratio="0.75" data-act="openRef" data-id="${r.id}">${ic('image', 28)}<div><b>No longer available</b><br>from ${esc(r.providerName || providerName())}<br><span class="xs">${esc(r.title || '')}</span></div></button>`;
  const { ar, ratio: k } = shape(r); const ratio = `style="aspect-ratio:${ar}"` + (eager ? ' loading="eager" fetchpriority="high"' : '');
  const title = r.title || 'Untitled image';
  return `<div class="tile ${selected ? 'selected' : ''}" data-ratio="${k.toFixed(4)}">
    <button type="button" class="tile-open" data-act="${selectable ? 'toggleSel' : 'openRef'}" data-id="${r.id}" ${selectable ? `aria-pressed="${selected}" aria-label="Select: ${esc(title)}"` : `aria-label="View details: ${esc(title)}"`}>${img(r.thumb, r.title, ratio + ` data-colorize="${r.colors?.length ? '' : r.id}"`)}</button><div class="ov"></div><div class="tl" aria-hidden="true">${esc(r.title || '')}</div>
    ${selectable ? `<div class="sel" aria-hidden="true">${selected ? ic('check', 14) : ''}</div>` : `<div class="tlft">${sourceBadge(r, 'dark')}${marker}</div>`}
  </div>`;
}

// Fill in colours for references that don't have them yet (provider images): measured in the browser from the same-origin thumbnail.
const colourQueue = new Set();
export function colorizePending(root = document) {
  $$('img[data-colorize]:not([data-colorize=""])', root).forEach(im => {
    const id = im.dataset.colorize; if (colourQueue.has(id)) return; colourQueue.add(id);
    const doIt = async () => { const colors = extractColors(im); if (colors.length) { try { await api(`/api/refs/${id}`, { method: 'PATCH', body: { colors } }); updateRefColors(id, colors); } catch {} } };
    if (im.complete && im.naturalWidth) doIt(); else im.addEventListener('load', doIt, { once: true });
  });
}
function updateRefColors(id, colors) { const r = S.project?.refs?.find(x => x.id === id); if (r) r.colors = colors; }

// ---------- threshold progress (C38) ----------
export function thresholdBar(counts, { compact = false } = {}) {
  const t = counts.threshold, n = counts.usable, excluded = counts.total - n;
  if (n >= t) return compact ? '' : `<div class="thresh done">${ic('check', 18)}<div class="grow"><b>You have ${n} usable references, enough to start.</b> <span class="muted small">Adding more usually gives more useful insights.</span></div></div>`;
  return `<div class="thresh"><div><b>${n} of ${t} usable references</b>${excluded ? ` <span class="muted small">· ${excluded} unavailable</span>` : ''}</div>
    <div class="progress" aria-hidden="true"><i style="width:${Math.round(n / t * 100)}%"></i></div>
    <button class="link small" data-act="whatCounts">What counts?</button></div>`;
}
act({
  whatCounts: () => modal({ title: 'What counts as a usable reference?', body: `
    <p>A <b>usable reference</b> is an image saved to this project that is still available and that ATLAS can analyse. Uploads and library images both count.</p>
    <p><b>Why ${S.cfg.threshold}?</b> ATLAS looks for patterns across your references. With fewer than ${S.cfg.threshold} it can't tell a real pattern from a one-off. More references usually give more useful insights.</p>
    <p class="muted small">${S.cfg.threshold} is ATLAS's current minimum. Reaching it doesn't guarantee accurate insights; it's the point where pattern-finding starts to be worthwhile.</p>`, foot: '<button class="btn primary" data-close>Got it</button>' }),
});

// ---------- AI disclosure (shown inline before the first AI action) ----------
export const needsConsent = () => S.cfg?.ai === 'claude' && !S.user?.aiConsent;
export function aiNote(actionLabel) {
  if (!needsConsent()) return '';
  return `<div class="ai-note"><div class="ico">${ic('spark', 18)}</div><div class="grow">
    <b>How ATLAS uses AI</b>
    <ul><li>When you use ${esc(actionLabel)} and other AI features, ATLAS sends your brief and the images in this project to an AI service to analyse them.</li>
    <li>AI suggestions are proposals. Nothing changes your work until you accept it.</li>
    <li>You can turn AI features off at any time in Settings.</li></ul>
    <div class="muted xs">Pressing the button below confirms you've read this. It's shown only once.</div></div></div>`;
}
export async function ensureConsent() {
  if (!needsConsent()) return true;
  const r = await api('/api/me/ai-consent', { method: 'POST', body: { accept: true } }); S.user = r.user; return true;
}
export const engineLabel = (e) => (e === 'offline' ? '<span class="badge warn" title="The AI service is not configured. ATLAS used its built-in analysis of titles, tags and measured colours.">Basic analysis</span>' : '');

// ---------- destination picker ----------
// Explore and other non-project contexts: the user always chooses one explicit destination. Never a dead end.
export async function pickDestination({ title = 'Save to…', allowProjects = true, allowCollections = true, intro = '' } = {}) {
  const [pr, cl] = await Promise.all([allowProjects ? api('/api/projects') : { projects: [] }, allowCollections ? api('/api/collections') : { collections: [] }]);
  return new Promise((resolve) => {
    let done = false; const fin = (v) => { if (done) return; done = true; resolve(v); };
    const row = (kind, o) => `<button class="pick" data-kind="${kind}" data-id="${o.id}"><span class="pi">${o.cover?.[0] ? img(o.cover[0]) : ic(kind === 'project' ? 'projects' : 'collections', 18)}</span><span class="grow"><b>${esc(o.title || o.name)}</b><br><span class="muted xs">${kind === 'project' ? 'Project · ' + plural(o.refCount, 'reference') : 'Collection · ' + plural(o.count, 'reference')}</span></span></button>`;
    modal({ title, body: `${intro ? `<p class="muted">${intro}</p>` : ''}<div class="picker-list">
      ${allowProjects && pr.projects.length ? `<div class="eyebrow" style="padding:8px">Projects</div>${pr.projects.map(p => row('project', p)).join('')}` : ''}
      ${allowCollections && cl.collections.length ? `<div class="eyebrow" style="padding:8px">Collections</div>${cl.collections.map(c => row('collection', c)).join('')}` : ''}
      </div><div class="sep" style="margin:12px 0"></div>
      <div class="row wrap">${allowProjects ? `<button class="btn sm" data-new="project">${ic('plus', 16)} New project</button>` : ''}${allowCollections ? `<button class="btn sm" data-new="collection">${ic('plus', 16)} New collection</button>` : ''}</div>
      <form id="pick-new" hidden class="field" style="margin-top:12px"><label for="pick-in"></label><input class="input" id="pick-in" maxlength="300"><div class="row"><button class="btn primary sm">Create and save</button></div></form>`, onClose: () => fin(null) });
    const box = $('#overlay');
    box.querySelectorAll('.pick').forEach(b => b.addEventListener('click', () => { const o = b.dataset.kind === 'project' ? pr.projects.find(x => x.id === b.dataset.id) : cl.collections.find(x => x.id === b.dataset.id); fin(b.dataset.kind === 'project' ? { projectId: o.id, name: o.title } : { collectionId: o.id, name: o.name }); closeOverlay(true); }));
    let mode = null;
    box.querySelectorAll('[data-new]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.new; const f = $('#pick-new'); f.hidden = false; f.querySelector('label').textContent = mode === 'project' ? 'What are you creating?' : 'Collection name'; $('#pick-in').placeholder = mode === 'project' ? 'e.g. A premium Japanese-inspired coffee brand' : 'e.g. Ceramics'; $('#pick-in').focus(); }));
    $('#pick-new').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#pick-in').value.trim(); if (!v) return; fin(mode === 'project' ? { newProject: v, name: v } : { newCollection: v, name: v }); closeOverlay(true); });
  });
}
export async function pickCollection() {
  const cl = await api('/api/collections');
  return new Promise((resolve) => {
    let done = false; const fin = (v) => { if (done) return; done = true; resolve(v); };
    modal({ title: 'Add to collection', body: `<p class="muted small">Collections are reusable groups of references across projects.</p><div class="picker-list">${cl.collections.map(c => `<button class="pick" data-id="${c.id}"><span class="pi">${c.cover?.[0] ? img(c.cover[0]) : ic('collections', 18)}</span><span class="grow"><b>${esc(c.name)}</b><br><span class="muted xs">${plural(c.count, 'reference')}</span></span></button>`).join('') || '<p class="muted small" style="padding:0 8px">No collections yet.</p>'}</div>
      <form id="pc-new" class="row" style="margin-top:12px"><input class="input" id="pc-in" placeholder="New collection name" maxlength="80"><button class="btn primary">Create</button></form>`, onClose: () => fin(null) });
    $$('#overlay .pick').forEach(b => b.addEventListener('click', () => { const c = cl.collections.find(x => x.id === b.dataset.id); fin({ collectionId: c.id, name: c.name }); closeOverlay(true); }));
    $('#pc-new').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#pc-in').value.trim(); if (v) { fin({ newCollection: v, name: v }); closeOverlay(true); } });
  });
}
export async function resolveCollection(dest) {
  if (dest.newCollection) { const r = await api('/api/collections', { method: 'POST', body: { name: dest.newCollection } }); return { collectionId: r.collection.id, name: r.collection.name }; }
  return dest;
}

// ---------- reference detail ----------
export function detailHTML(r, { mode = 'project', note = '', usedIn = null, actions = '' } = {}) {
  const usage = r.source === 'upload'
    ? `<div class="banner ok" style="margin:0">${ic('check', 18)}<div class="small">Uploaded by you. You confirmed you have the right to use it.</div></div>`
    : r.licenseLabel ? `<div class="banner" style="margin:0">${ic('info', 18)}<div class="small"><b>${esc(r.licenseLabel)}</b>${r.commercial ? ' · commercial use allowed under the licence terms' : ' · non-commercial licence'}. Check the licence and credit the creator before using this image outside ATLAS.${r.licenseUrl ? ` <a class="link" href="${esc(r.licenseUrl)}" target="_blank" rel="noopener">Read the licence</a>` : ''}</div></div>`
    : `<div class="banner warn" style="margin:0">${ic('alert', 18)}<div class="small">Usage information not provided. Check the source before using this image.</div></div>`;
  return `<div class="drawer" role="dialog" aria-modal="true" aria-labelledby="detail-title" tabindex="-1">
    <button class="btn icon drawer-x" data-close aria-label="Close details">${ic('x', 20)}</button>
    <div class="detail">
      <div class="img">${r.available ? `<img src="${esc(r.source === 'upload' ? r.imageUrl : r.thumb)}" alt="${esc(r.title)}">` : `<div style="color:#aaa;text-align:center">${ic('image', 40)}<p>No longer available from ${esc(r.providerName)}</p></div>`}</div>
      <div class="meta">
        <div class="row between"><div class="row">${sourceBadge(r)}${r.licenseLabel ? `<span class="badge">${esc(r.licenseLabel)}</span>` : ''}</div><button class="btn ghost sm icon meta-x" data-close aria-label="Close details">${ic('x', 18)}</button></div>
        <div><h2 class="h2" id="detail-title">${esc(r.title || 'Untitled')}</h2>${r.creator ? `<div class="muted small">by ${r.creatorUrl ? `<a href="${esc(r.creatorUrl)}" target="_blank" rel="noopener">${esc(r.creator)}</a>` : esc(r.creator)}</div>` : ''}</div>
        ${actions}
        ${usage}
        <dl class="kv">
          <dt>Source</dt><dd>${r.source === 'upload' ? 'Your upload' + (r.originalName ? ` (${esc(r.originalName)})` : '') : esc(r.providerName || providerName())}</dd>
          ${r.landingUrl ? `<dt>Original</dt><dd><a class="link" href="${esc(r.landingUrl)}" target="_blank" rel="noopener">View at source ${ic('link', 12)}</a></dd>` : ''}
          ${r.width ? `<dt>Size</dt><dd>${r.width} × ${r.height}px</dd>` : ''}
          ${r.tags?.length ? `<dt>Tags</dt><dd>${r.tags.slice(0, 8).map(esc).join(', ')}</dd>` : ''}
        </dl>
        ${r.colors?.length ? `<div><div class="label" style="margin-bottom:8px">Colours</div><div class="palette">${r.colors.map(c => `<i style="background:${c}" title="${c}"></i>`).join('')}</div></div>` : ''}
        ${mode === 'project' ? `<div class="field" style="margin:0"><label for="ref-note">Note for this project</label><textarea class="textarea" id="ref-note" data-ref="${r.id}" placeholder="Why does this image matter?">${esc(note)}</textarea><span class="saving" id="note-state" role="status"></span></div>` : ''}
        ${r.source === 'upload' && mode !== 'preview' ? `<div class="field" style="margin:0"><label for="ref-credit">Credit or source note</label><input class="input" id="ref-credit" data-ref="${r.id}" value="${esc(r.creditNote || '')}" placeholder="e.g. Photo by me, or the original photographer"><span class="hint">Included in exported credits.</span></div>` : ''}
        ${usedIn ? `<div><div class="label" style="margin-bottom:6px">Used in</div><div class="small">${[...usedIn.projects.map(p => `<a class="link" href="/p/${p.id}/inspiration/saved">${esc(p.title)}</a>`), ...usedIn.collections.map(c => `<a class="link" href="/collections/${c.id}">${esc(c.name)}</a>`)].join(' · ') || '<span class="muted">Nothing yet</span>'}</div></div>` : ''}
      </div>
    </div></div>`;
}
export function openDrawer(html, onClose) {
  openOverlay(`<div class="scrim" data-scrim style="place-items:stretch;padding:0"></div>${html}`, { onClose, history: true }); // Back closes the drawer
  const note = $('#ref-note'); if (note) {
    let t; note.addEventListener('input', () => { $('#note-state').textContent = 'Saving…'; clearTimeout(t); t = setTimeout(async () => {
      try { await api(`/api/projects/${S.project.project.id}/refs/${note.dataset.ref}`, { method: 'PATCH', body: { note: note.value } }); const r = S.project.refs.find(x => x.id === note.dataset.ref); if (r) r.note = note.value; $('#note-state') && ($('#note-state').textContent = 'Saved'); }
      catch (e) { $('#note-state') && ($('#note-state').innerHTML = `<span class="err-text">Not saved. ${esc(e.message)}</span>`); }
    }, 600); });
  }
  const credit = $('#ref-credit'); if (credit) credit.addEventListener('change', () => api(`/api/refs/${credit.dataset.ref}`, { method: 'PATCH', body: { creditNote: credit.value } }).then(() => toast('Credit note saved')).catch(toastErr));
}

// ---------- uploads (queue with per-file status) ----------
export const uploads = { items: [], running: false, dest: null, listeners: new Set() };
const notify = () => uploads.listeners.forEach(fn => fn());
const MAX = () => (S.cfg?.uploadLimitMb || 20) * 1024 * 1024;
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export async function startUpload(files, dest) {
  files = [...files]; if (!files.length) return;
  if (!S.user.prefs?.rightsConfirmedAt && !uploads.rightsOk) {
    const ok = await confirmDialog({ title: 'Do you have the right to use these images?', body: 'By uploading, you confirm you own these images or have permission to use them in your project. ATLAS keeps them private to your account.', ok: 'I confirm, upload' });
    if (!ok) return; uploads.rightsOk = true;
  }
  for (const f of files) {
    const it = { id: Math.random().toString(36).slice(2), file: f, name: f.name, status: 'queued', progress: 0, dest, error: '' };
    if (!OK_TYPES.includes(f.type)) { it.status = 'unsupported'; it.error = 'Unsupported format. Use JPG, PNG, WebP or GIF.'; }
    else if (f.size > MAX()) { it.status = 'too_large'; it.error = `Too large. The limit is ${S.cfg.uploadLimitMb} MB.`; }
    uploads.items.unshift(it);
  }
  notify(); processQueue();
}
async function processQueue() {
  if (uploads.running) return; uploads.running = true;
  let it;
  while ((it = uploads.items.slice().reverse().find(x => x.status === 'queued'))) {
    it.status = 'processing'; notify();
    const t = await makeThumb(it.file); it.preview = t.preview;
    const rights = !!(uploads.rightsOk || S.user.prefs?.rightsConfirmedAt);
    it.status = 'uploading'; notify();
    try {
      const onProgress = (p) => { it.progress = p; notify(); };
      const res = S.cfg?.uploads === 'direct' ? await directUpload(it, t, rights, onProgress) : await xhrUpload(formFor(it, t, rights), onProgress);
      it.status = res.duplicate || res.already ? 'duplicate' : 'added'; it.ref = res.ref; it.result = res;
      if (!S.user.prefs?.rightsConfirmedAt) S.user.prefs = { ...(S.user.prefs || {}), rightsConfirmedAt: Date.now() };
    } catch (e) { it.status = e.status === 415 ? 'unsupported' : e.status === 413 ? 'too_large' : 'failed'; it.error = e.message; }
    notify();
  }
  uploads.running = false;
  const done = uploads.items.filter(x => x.batchDone !== true && ['added', 'duplicate', 'failed', 'unsupported', 'too_large'].includes(x.status));
  if (done.length) {
    done.forEach(x => (x.batchDone = true));
    const added = done.filter(x => x.status === 'added').length, total = done.length;
    const where = done[0].dest?.name || 'your project';
    if (added === total) toast(`${plural(added, 'image')} added to ${where}`);
    else toast(`${added} of ${total} added to ${where}. Review the queue for details.`, { error: added === 0 });
    uploads.onBatch?.(done);
  }
}
function formFor(it, t, rights) {
  const fd = new FormData(); fd.append('file', it.file, it.name); if (t.blob) fd.append('thumb', t.blob, 'thumb.jpg');
  fd.append('colors', JSON.stringify(t.colors || [])); if (t.width) { fd.append('width', t.width); fd.append('height', t.height); }
  if (rights) fd.append('rightsConfirmed', '1');
  for (const [k, v] of Object.entries(it.dest)) if (['projectId', 'collectionId'].includes(k)) fd.append(k, v);
  return fd;
}
// Hosted on Vercel: the image goes straight from the browser to ATLAS's private file store (with a one-file
// permission from the server), then the server checks it and adds it to the library.
const toBase64 = (blob) => new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(String(r.result).split(',')[1] || null); r.onerror = () => resolve(null); r.readAsDataURL(blob); });
async function directUpload(it, t, rights, onProgress) {
  const tok = await api('/api/refs/upload/token', { method: 'POST', body: { name: it.name, size: it.file.size, type: it.file.type, rightsConfirmed: rights } });
  try {
    const { put } = await import('/vendor/blob-client.js');
    await put(tok.pathname, it.file, { access: 'private', token: tok.token, contentType: it.file.type, multipart: it.file.size > 8 * 1024 * 1024, onUploadProgress: (e) => onProgress(Math.min(99, Math.round(e.percentage))) });
  } catch (e) { throw new ApiError(0, { error: 'Upload failed. Check your connection.' }); }
  const dest = Object.fromEntries(Object.entries(it.dest).filter(([k]) => ['projectId', 'collectionId'].includes(k)));
  const res = await api('/api/refs/upload/complete', { method: 'POST', body: { pathname: tok.pathname, name: it.name, thumb: t.blob ? await toBase64(t.blob) : null, colors: t.colors || [], width: t.width || null, height: t.height || null, rightsConfirmed: rights, ...dest } });
  onProgress(100); return res;
}
function xhrUpload(fd, onProgress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest(); x.open('POST', '/api/refs/upload'); x.setRequestHeader('X-ATLAS', '1');
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round(e.loaded / e.total * 100));
    x.onload = () => { let b = {}; try { b = JSON.parse(x.responseText); } catch {} x.status < 300 ? resolve(b) : reject(new ApiError(x.status, b)); };
    x.onerror = () => reject(new ApiError(0, { error: 'Upload failed. Check your connection.' }));
    x.send(fd);
  });
}
export function retryUpload(id) { const it = uploads.items.find(x => x.id === id); if (it) { it.status = 'queued'; it.error = ''; it.batchDone = false; notify(); processQueue(); } }
export function queueHTML(filter) {
  const items = uploads.items.filter(filter || (() => true)); if (!items.length) return '';
  const label = { queued: 'Waiting', processing: 'Preparing', uploading: 'Uploading', added: 'Added', duplicate: 'Already in your library: linked, no copy made', unsupported: 'Unsupported format', too_large: 'Too large', failed: 'Failed' };
  return `<div class="queue">${items.map(it => `<div class="qrow ${['failed', 'unsupported', 'too_large'].includes(it.status) ? 'err' : ''}">
    <div class="qt">${it.preview ? `<img src="${it.preview}" alt="">` : ''}</div>
    <div class="grow"><div class="row between"><b class="small" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.name)}</b><span class="xs ${it.status === 'added' ? '' : 'muted'}">${it.status === 'added' ? ic('check', 14) : ''} ${label[it.status]}</span></div>
      ${it.error ? `<div class="err-text xs">${esc(it.error)}</div>` : ''}${it.status === 'uploading' ? `<div class="progress" role="progressbar" aria-label="Uploading ${esc(it.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${it.progress}"><i style="width:${it.progress}%"></i></div>` : ''}</div>
    ${it.status === 'failed' ? `<button class="btn sm" data-act="retryUpload" data-id="${it.id}">Retry</button>` : ''}</div>`).join('')}</div>`;
}
act({
  retryUpload: (d) => retryUpload(d.id),
  // Keyboard route into the drop zone: the visible "browse" button opens the file picker.
  browseFiles: () => $('#file-in')?.click(),
});
export function bindDrop(el, onFiles) {
  if (!el) return;
  ['dragenter', 'dragover'].forEach(ev => el.addEventListener(ev, (e) => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); el.classList.add('over'); } }));
  ['dragleave', 'drop'].forEach(ev => el.addEventListener(ev, () => el.classList.remove('over')));
  el.addEventListener('drop', (e) => { if (e.dataTransfer.files.length) { e.preventDefault(); onFiles(e.dataTransfer.files); } });
}
export function dropZone(destName) {
  return `<label class="drop" id="dropzone"><input type="file" id="file-in" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden>
    <div class="ei">${ic('upload', 26)}</div><h3 class="h3">Drop images here or <button type="button" class="link" data-act="browseFiles" aria-label="Browse for images to upload">browse</button></h3>
    <p class="muted small" style="margin:6px 0 0">Adding to <b>${esc(destName)}</b> · JPG, PNG, WebP or GIF · up to ${S.cfg.uploadLimitMb} MB each</p></label>`;
}

// ---------- masonry ----------
// Masonry in reading order: a CSS grid with 4px rows in which each tile spans the rows its image needs. Grid auto-placement
// fills left to right, so the visual order follows the content (and keyboard) order, and appending a page ("Load more")
// never moves the tiles above it. Spans are recalculated when the grid's width changes.
const ROW = 4; let masonryRO = null;
function sizeMasonry(m) {
  const first = m.firstElementChild; const w = first?.getBoundingClientRect().width; if (!w) return;
  const gap = parseFloat(getComputedStyle(m).getPropertyValue('--mgap')) || 0; // vertical space between tiles
  for (const el of m.children) el.style.gridRowEnd = `span ${Math.ceil((w * (parseFloat(el.dataset.ratio) || 0.75) + gap) / ROW)}`;
}
export function layoutMasonry(root = document) {
  masonryRO ??= new ResizeObserver((entries) => entries.forEach(e => sizeMasonry(e.target)));
  masonryRO.disconnect();
  $$('.masonry', root).forEach(m => { sizeMasonry(m); masonryRO.observe(m); });
}
