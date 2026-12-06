// Core utilities: API client, store, routing, rendering helpers, overlays and toasts.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const plural = (n, w, p) => `${n} ${n === 1 ? w : (p || w + 's')}`;
const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto', style: 'short' });
const dtf = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
export function ago(t) {
  const d = Date.now() - t; if (d < 6e4) return 'just now';
  if (d < 36e5) return rtf.format(-Math.round(d / 6e4), 'minute'); if (d < 864e5) return rtf.format(-Math.round(d / 36e5), 'hour');
  const n = Math.round(d / 864e5); return n < 30 ? rtf.format(-n, 'day') : dtf.format(t);
}

// ---------- API ----------
export class ApiError extends Error { constructor(status, body) { super(body?.error || 'Something went wrong.'); this.status = status; this.body = body || {}; } }
export async function api(path, { method = 'GET', body, form, signal } = {}) {
  const opts = { method, headers: { 'X-ATLAS': '1' }, signal, credentials: 'same-origin' };
  if (form) opts.body = form; else if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  let res;
  try { res = await fetch(path, opts); } catch (e) { if (e.name === 'AbortError') throw e; throw new ApiError(0, { error: 'You appear to be offline. Check your connection and try again.' }); }
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('json') ? await res.json().catch(() => ({})) : await res.text();
  if (res.status === 401 && path !== '/api/auth/login') { S.user = null; if (!['/login', '/signup'].includes(location.pathname)) go('/login?next=' + encodeURIComponent(location.pathname + location.search)); }
  if (!res.ok) throw new ApiError(res.status, typeof data === 'object' ? data : { error: String(data) });
  return data;
}

// ---------- store ----------
export const S = { user: null, cfg: null, projects: null, collections: null, project: null, ui: {} };
export const ui = (k, d) => (S.ui[k] ??= (typeof d === 'function' ? d() : d));

// ---------- router ----------
let renderFn = () => {};
export const onRender = (fn) => { renderFn = fn; };
export function go(path, { replace = false } = {}) {
  if (path === location.pathname + location.search) return render();
  if (popPending) { pendingGo = [path, { replace }]; return; } // a drawer's history entry is still being removed; navigate after it
  // Leaving from inside a drawer replaces the drawer's history entry, so Back returns to the page beneath it.
  const viaOverlay = overlayHistory; overlayHistory = false;
  history[replace || viaOverlay ? 'replaceState' : 'pushState'](null, '', path);
  closeOverlay(); render(); window.scrollTo(0, 0); // toasts stay: an Undo must survive navigation
}
export function render() { renderFn(); }
export function route() {
  const u = new URL(location.href); const a = u.pathname.split('/').filter(Boolean);
  return { a, q: u.searchParams, path: u.pathname };
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || a.hasAttribute('download')) return;
  const href = a.getAttribute('href'); if (!href.startsWith('/') || href.startsWith('/api/')) return;
  e.preventDefault(); go(href);
});
// Overlays opened with { history: true } (the detail drawer) add a history entry, so Back closes them instead of leaving the page.
let overlayHistory = false, popPending = false, pendingGo = null;
window.addEventListener('popstate', () => {
  if (popPending) { popPending = false; const g = pendingGo; pendingGo = null; if (g) go(...g); return; } // our own history.back()
  if (overlayHistory) { overlayHistory = false; closeOverlay(); return; } // Back while a drawer is open: close it, stay on the page
  closeOverlay(); render();
});

// ---------- icons ----------
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1z"/>', explore: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  projects: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', collections: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', down: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="m9 6 6 6-6 6"/>', left: '<path d="m15 6-6 6 6 6"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', upload: '<path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>', spark: '<path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', pin: '<path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>', link: '<path d="M14 4h6v6M20 4 10 14M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>', board: '<rect x="3" y="3" width="8" height="10" rx="1.5"/><rect x="13" y="3" width="8" height="6" rx="1.5"/><rect x="13" y="11" width="8" height="10" rx="1.5"/><rect x="3" y="15" width="8" height="6" rx="1.5"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>', logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  download: '<path d="M12 4v12m0 0-4.5-4.5M12 16l4.5-4.5M4 20h16"/>', bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>', layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A4.6 4.6 0 0 0 22 9.8C22 6 17.5 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>', compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
};
// The ATLAS symbol (red circle with the white ribbon). Decorative wherever it sits next to the ATLAS name or inside
// a link that is already named, so its alt text is empty.
export const logoMark = (s = 30) => `<img class="brand-mark" src="/logo-symbol.svg" alt="" width="${s}" height="${s}" decoding="async">`;
export const ic = (n, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

// ---------- actions (event delegation) ----------
const actions = {};
export const act = (map) => Object.assign(actions, map);
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = actions[el.dataset.act]; if (!fn) return;
  e.preventDefault(); fn(el.dataset, el, e);
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-submit]'); if (!f) return;
  e.preventDefault(); const fn = actions[f.dataset.submit]; if (fn) fn(Object.fromEntries(new FormData(f)), f, e);
});
document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && actions[el.dataset.change]) actions[el.dataset.change](el.dataset, el, e); });
// Safety net: any non-native element exposed as a button must also respond to Enter and Space.
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role="button"]:not(button):not(a)')) { e.preventDefault(); e.target.click(); }
});

// ---------- focus helpers ----------
// The app re-renders by replacing markup, so elements are found again by a stable key built from their id or data attributes.
const KEY_ATTRS = ['act', 'change', 'pid', 'id', 'k', 'v', 'c', 'q', 'sid', 'd', 'kind', 'pick', 'new', 'sec'];
export function focusKey(el) {
  if (!el || el === document.body || !el.isConnected || !el.tagName) return null;
  const tag = el.tagName.toLowerCase(); let sel = null;
  if (el.id) sel = '#' + CSS.escape(el.id);
  else {
    const attrs = KEY_ATTRS.filter(a => el.dataset?.[a] !== undefined).map(a => `[data-${a}="${CSS.escape(el.dataset[a])}"]`).join('');
    if (attrs) sel = tag + attrs;
    else if (tag === 'a' && el.getAttribute('href')) sel = `a[href="${CSS.escape(el.getAttribute('href'))}"]`;
    else if (el.name) sel = `${tag}[name="${CSS.escape(el.name)}"]`;
  }
  return sel ? { sel, index: Math.max(0, $$(sel).indexOf(el)) } : null;
}
export function findByKey(key) { if (!key) return null; const all = $$(key.sel); return all[key.index] || all[0] || null; }
export function focusEl(el) { if (!el?.focus) return false; el.focus({ preventScroll: true }); return document.activeElement === el; }
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
export const focusables = (box) => $$(FOCUSABLE, box).filter(el => el.getClientRects().length && !el.closest('[hidden], [inert]'));
// Move focus to the page's main heading (used by the skip link and after navigation).
export function focusMain() {
  const h = $('#content h1') || $('#content'); if (!h) return;
  if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
  focusEl(h);
}

// ---------- screen-reader announcements ----------
// For changes that have no visible text of their own (a board move, a result count after filtering).
let announceTimer;
export function announce(msg) {
  const el = $('#announcer'); if (!el) return;
  el.textContent = ''; clearTimeout(announceTimer); announceTimer = setTimeout(() => { el.textContent = msg; }, 60);
}

// ---------- busy buttons ----------
export async function busy(el, fn) {
  if (el?.classList?.contains('busy')) return;
  const html = el?.innerHTML; if (el) { el.classList.add('busy'); el.setAttribute('aria-busy', 'true'); el.innerHTML = `<span class="spin" aria-hidden="true"></span>${el.dataset.busy ? esc(el.dataset.busy) : '<span class="sr">Working…</span>'}`; }
  try { return await fn(); } finally { if (el && el.isConnected) { el.classList.remove('busy'); el.removeAttribute('aria-busy'); el.innerHTML = html; } }
}

// ---------- toasts ----------
// Toasts with an action (Undo, Open) stay longer, pause while hovered or focused, and survive navigation.
// The most recent Undo is also available from the keyboard with Cmd/Ctrl+Z (outside text fields).
let toastId = 0;
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAC = /Mac|iPhone|iPad/.test(navigator.platform);
function leaveToast(el) {
  if (!el.isConnected || el.classList.contains('leaving')) return;
  if (reducedMotion()) return el.remove();
  el.classList.add('leaving'); setTimeout(() => el.remove(), 180);
}
// `key`: a toast with the same key replaces the previous one instead of stacking (e.g. several saves in a row
// show one current "Saved to …" message, whose Undo applies to the latest save).
export function toast(msg, { actions: acts = [], error = false, ms = acts.length ? 10000 : 5000, key = null } = {}) {
  const id = 't' + (++toastId); const box = $('#toasts');
  if (key) $$('.toast', box).filter(t => t.dataset.key === key).forEach(t => t.remove());
  const el = document.createElement('div'); el.className = 'toast' + (error ? ' err' : ''); el.id = id; if (key) el.dataset.key = key;
  const undo = acts.findIndex(a => a.label === 'Undo');
  el.innerHTML = `<div class="grow">${esc(msg)}${undo >= 0 ? `<span class="sr"> Press ${MAC ? 'Command' : 'Control'} Z to undo.</span>` : ''}</div>${acts.map((a, i) => `<button data-i="${i}" ${i === undo ? `aria-keyshortcuts="${MAC ? 'Meta+Z' : 'Control+Z'}"` : ''}>${esc(a.label)}</button>`).join('')}<button aria-label="Dismiss" data-close>${ic('x', 16)}</button>`;
  let left = ms, started = Date.now(), timer = null, paused = false;
  const close = () => { clearTimeout(timer); leaveToast(el); };
  const pause = () => { if (paused) return; paused = true; clearTimeout(timer); left -= Date.now() - started; };
  const resume = () => { if (!paused) return; paused = false; started = Date.now(); timer = setTimeout(close, Math.max(left, 2000)); };
  el.addEventListener('mouseenter', pause); el.addEventListener('mouseleave', () => { if (!el.contains(document.activeElement)) resume(); });
  el.addEventListener('focusin', pause); el.addEventListener('focusout', (e) => { if (!el.contains(e.relatedTarget) && !el.matches(':hover')) resume(); });
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) acts[b.dataset.i].fn(); close(); });
  if (undo >= 0) el.undo = () => { acts[undo].fn(); close(); };
  box.appendChild(el); while (box.children.length > 3) box.firstChild.remove();
  timer = setTimeout(close, ms);
}
document.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'z' || e.shiftKey || e.altKey || !(MAC ? e.metaKey : e.ctrlKey) || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  const t = $$('#toasts .toast:not(.leaving)').reverse().find(x => x.undo); if (t) { e.preventDefault(); t.undo(); }
});
export const toastErr = (e) => toast(e?.message || 'Something went wrong.', { error: true });
export function dismissToasts() { $('#toasts').innerHTML = ''; }

// ---------- overlays: modal, drawer, menu ----------
// While a dialog, drawer or mobile sheet is open, the page behind doesn't scroll.
const syncScrollLock = () => document.documentElement.classList.toggle('scroll-lock', !!($('#overlay')?.innerHTML || menuEl?.classList.contains('sheet')));
// Closing plays a short reverse of the opening motion on a detached copy, so the real overlay is gone immediately
// (focus, ids and inert state are cleaned up at once) while the eye still sees where it went.
function exitCopy(nodes, cls) {
  if (reducedMotion() || !nodes.length) return;
  const ghost = document.createElement('div'); ghost.className = cls; ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
  ghost.append(...nodes); $$('[id]', ghost).forEach(n => n.removeAttribute('id'));
  document.body.append(ghost); setTimeout(() => ghost.remove(), 220);
}
// Focus: the page behind an overlay is made inert, Tab is kept inside the dialog, and focus returns to the trigger on close.
let overlayClose = null, overlayReturn = null, overlayGen = 0;
export function openOverlay(html, { onClose, history: withHistory = false } = {}) {
  const o = $('#overlay'); const active = document.activeElement;
  // Opening one overlay from inside another (e.g. a picker from the detail drawer) keeps the original trigger.
  if (!(o.innerHTML && o.contains(active) && overlayReturn)) {
    const t = active?.closest?.('.menu') ? menuAnchor : active;
    overlayReturn = t && t !== document.body ? { el: t, key: focusKey(t) } : null;
  }
  closeOverlay(true, { keepReturn: true });
  o.innerHTML = html; overlayClose = onClose || null;
  if (withHistory && !overlayHistory) { history.pushState({ atlasOverlay: true }, '', location.href); overlayHistory = true; }
  const root = $('#root'); if (root) root.inert = true; syncScrollLock();
  const gen = ++overlayGen;
  setTimeout(() => {
    if (gen !== overlayGen || !o.innerHTML) return;
    const dlg = o.querySelector('[role="dialog"]'); const body = o.querySelector('.modal-b');
    // Default focus: an explicit [autofocus], else the first field or safe button in the body, else the dialog itself.
    const first = o.querySelector('[autofocus]') || (body && focusables(body).find(el => el.matches('input, textarea, select, button:not([data-close]):not(.danger)')));
    focusEl(first || dlg);
  }, 30);
}
export function closeOverlay(silent, { keepReturn = false } = {}) {
  const o = $('#overlay'); if (!o || !o.innerHTML) return;
  if (!keepReturn) exitCopy([...o.childNodes], 'overlay-exit');
  o.innerHTML = ''; const root = $('#root'); if (root) root.inert = false; syncScrollLock();
  const fn = overlayClose; overlayClose = null;
  // Closed from the page (not by Back): remove the drawer's history entry so Back doesn't land on a duplicate of this page.
  if (overlayHistory && !keepReturn) { overlayHistory = false; popPending = true; history.back(); }
  if (!keepReturn) { const r = overlayReturn; overlayReturn = null; if (r) focusEl(r.el?.isConnected ? r.el : findByKey(r.key)); }
  if (!silent && fn) fn();
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab' || menuEl) return; const o = $('#overlay'); if (!o?.innerHTML) return;
  const dlg = o.querySelector('[role="dialog"]') || o; const f = focusables(dlg); const a = document.activeElement;
  if (!f.length) { e.preventDefault(); return; }
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && (a === first || a === dlg || !dlg.contains(a))) { e.preventDefault(); focusEl(last); }
  else if (!e.shiftKey && (a === last || a === dlg || !dlg.contains(a))) { e.preventDefault(); focusEl(first); }
});
export function modal({ title, body, foot = '', wide = false, onClose }) {
  openOverlay(`<div class="scrim" data-scrim><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
    <div class="modal-h"><h2 id="modal-title">${esc(title)}</h2><button class="btn ghost sm icon" data-close aria-label="Close">${ic('x', 18)}</button></div>
    <div class="modal-b">${body}</div>${foot ? `<div class="modal-f">${foot}</div>` : ''}</div></div>`, { onClose });
}
document.addEventListener('mousedown', (e) => {
  if (e.target.matches('[data-scrim]')) closeOverlay();
  if (menuEl && !menuEl.contains(e.target) && !e.target.closest('[data-menu-anchor]')) closeMenu(); // the live menu, not a closing copy
});
document.addEventListener('click', (e) => { if (e.target.closest('[data-close]') && e.target.closest('#overlay')) closeOverlay(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (menuEl) closeMenu(); else closeOverlay(); } });
// Destructive confirmations default focus to Cancel, so a stray Enter or Space can't delete anything.
export function confirmDialog({ title, body, ok = 'Confirm', danger = false, focus = danger ? 'cancel' : 'ok' }) {
  return new Promise((resolve) => {
    let done = false; const fin = (v) => { if (done) return; done = true; resolve(v); };
    modal({ title, body: `<div class="muted">${body}</div>`, foot: `<button class="btn" data-close ${focus === 'cancel' ? 'autofocus' : ''}>Cancel</button><button class="btn ${danger ? 'danger solid' : 'primary'}" id="cfm-ok" ${focus === 'cancel' ? '' : 'autofocus'}>${esc(ok)}</button>`, onClose: () => fin(false) });
    $('#cfm-ok').addEventListener('click', () => { fin(true); closeOverlay(true); });
  });
}
export function promptDialog({ title, label, value = '', ok = 'Save', placeholder = '', multiline = false }) {
  return new Promise((resolve) => {
    let done = false; const fin = (v) => { if (done) return; done = true; resolve(v); };
    modal({ title, body: `<form id="pd-form" class="field" novalidate><label for="pd-in">${esc(label)}</label>${multiline ? `<textarea class="textarea" id="pd-in" placeholder="${esc(placeholder)}" autofocus aria-describedby="pd-err">${esc(value)}</textarea>` : `<input class="input" id="pd-in" value="${esc(value)}" placeholder="${esc(placeholder)}" autofocus maxlength="200" autocomplete="off" aria-describedby="pd-err">`}<span class="err-text" id="pd-err" role="alert"></span></form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" form="pd-form">${esc(ok)}</button>`, onClose: () => fin(null) });
    $('#pd-form').addEventListener('submit', (e) => { e.preventDefault(); const inp = $('#pd-in'); const v = inp.value.trim();
      if (!v) { inp.setAttribute('aria-invalid', 'true'); inp.closest('.field').classList.add('error'); $('#pd-err').textContent = `${label.replace(/\s*\(.*\)$/, '')} can't be empty.`; inp.focus(); return; }
      fin(v); closeOverlay(true); });
  });
}

let menuEl = null, menuAnchor = null;
export function openMenu(anchor, html) {
  closeMenu(false);
  menuEl = document.createElement('div'); menuEl.className = 'menu'; menuEl.setAttribute('role', 'menu'); menuEl.innerHTML = html;
  const name = anchor?.getAttribute('aria-label') || anchor?.textContent.trim(); if (name) menuEl.setAttribute('aria-label', name);
  $$('.mi', menuEl).forEach(m => { m.setAttribute('role', 'menuitem'); m.tabIndex = -1; });
  $$('.msep', menuEl).forEach(s => s.setAttribute('role', 'separator'));
  menuAnchor = anchor || null; menuAnchor?.setAttribute('aria-expanded', 'true');
  menuEl.addEventListener('keydown', menuKeys);
  document.body.appendChild(menuEl);
  const mobile = innerWidth <= 720;
  if (mobile) { menuEl.classList.add('sheet'); const sc = document.createElement('div'); sc.className = 'menu-scrim'; sc.setAttribute('aria-hidden', 'true'); document.body.insertBefore(sc, menuEl); syncScrollLock(); }
  else {
    const r = anchor.getBoundingClientRect(); const mw = menuEl.offsetWidth, mh = menuEl.offsetHeight;
    let left = Math.min(r.left, innerWidth - mw - 12); let top = r.bottom + 6; if (top + mh > innerHeight - 12) top = Math.max(12, r.top - mh - 6);
    menuEl.style.left = Math.max(12, left) + 'px'; menuEl.style.top = top + 'px';
  }
  menuEl.addEventListener('click', (e) => { if (e.target.closest('.mi')) setTimeout(closeMenu, 0); });
  focusEl(menuEl.querySelector('.mi'));
}
// Arrow keys move between items; Tab closes the menu and continues from its trigger.
function menuKeys(e) {
  const items = $$('.mi', menuEl); const i = items.indexOf(document.activeElement); const n = items.length;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); focusEl(items[i < 0 ? (e.key === 'ArrowDown' ? 0 : n - 1) : (i + (e.key === 'ArrowDown' ? 1 : -1) + n) % n]); }
  else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); focusEl(items[e.key === 'Home' ? 0 : n - 1]); }
  else if (e.key === ' ' && document.activeElement?.tagName === 'A') { e.preventDefault(); document.activeElement.click(); }
  else if (e.key === 'Tab') closeMenu();
}
export function closeMenu(restore = true) {
  if (!menuEl) return;
  const hadFocus = menuEl.contains(document.activeElement) || document.activeElement === document.body;
  const el = menuEl; menuEl = null; // cleared first, so the scroll lock and handlers see the menu as closed
  $$('.menu-scrim').forEach(x => x.remove()); exitCopy([el], 'menu-exit'); el.remove(); const a = menuAnchor; menuAnchor = null; syncScrollLock();
  a?.setAttribute('aria-expanded', 'false');
  if (restore && hadFocus && a?.isConnected) focusEl(a);
}

// ---------- images ----------
export const img = (src, alt = '', attrs = '') => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" ${attrs}>`;
document.addEventListener('error', (e) => {
  const t = e.target; if (t.tagName !== 'IMG' || t.dataset.failed) return;
  // Keep the reserved box (no layout jump) and show a clear "unavailable" state instead of a broken-image icon.
  t.dataset.failed = '1'; t.removeAttribute('src'); t.removeAttribute('srcset');
  t.alt = t.alt ? `${t.alt} (image unavailable)` : 'Image unavailable';
  (t.closest('.tile, .mitem, .thumb, .pi, .mosaic > div, .catart, .qt') || t.parentElement)?.classList.add('img-failed');
}, true);

// Dominant colours from an image (same-origin), as hex strings.
export function extractColors(imageEl, max = 5) {
  try {
    const c = document.createElement('canvas'); const W = 48, H = Math.max(1, Math.round(48 * (imageEl.naturalHeight / imageEl.naturalWidth || 1)));
    c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(imageEl, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H).data; const b = new Map();
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const k = (d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | (d[i + 2] >> 4); const v = b.get(k) || [0, 0, 0, 0]; v[0] += d[i]; v[1] += d[i + 1]; v[2] += d[i + 2]; v[3]++; b.set(k, v); }
    const cands = [...b.values()].map(v => [v[0] / v[3], v[1] / v[3], v[2] / v[3], v[3]]).sort((a, b2) => b2[3] - a[3]);
    const out = [];
    for (const c2 of cands) { if (out.every(o => Math.hypot(o[0] - c2[0], o[1] - c2[1], o[2] - c2[2]) > 38)) out.push(c2); if (out.length >= max) break; }
    return out.map(([r, g, bl]) => '#' + [r, g, bl].map(v => Math.round(v).toString(16).padStart(2, '0')).join(''));
  } catch { return []; }
}
export const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

// Downscaled JPEG for upload thumbnails (used for previews and AI analysis).
export async function makeThumb(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = await loadImage(url); const s = Math.min(1, 768 / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85));
    return { blob, colors: extractColors(im), width: im.naturalWidth, height: im.naturalHeight, preview: url };
  } catch { return { blob: null, colors: [], preview: url }; }
}
