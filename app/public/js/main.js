// Boot, app shell and routing.
import { S, api, esc, ic, logoMark, act, render, onRender, route, go, openMenu, $, $$, toastErr, focusKey, findByKey, focusEl, focusMain } from './core.js';
import * as pages from './pages.js';
import { projectView } from './project.js';
import { colorizePending, layoutMasonry } from './components.js';
import { initMotion, beginView, enterView, enterAuth } from './motion.js';

const NAV = [['/', 'home', 'Home'], ['/explore', 'explore', 'Explore'], ['/projects', 'projects', 'Projects'], ['/collections', 'collections', 'Collections']];
const initials = (n) => (n || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();

function shell(content, path) {
  const on = (p) => (p === '/' ? path === '/' : path.startsWith(p) || (p === '/projects' && path.startsWith('/p/')));
  const q = path === '/search' ? new URLSearchParams(location.search).get('q') || '' : '';
  return `<div class="app">
    <a class="skip" href="#content" data-act="skipToContent">Skip to content</a>
    <nav class="rail" aria-label="Main">
      <a class="brand" href="/">${logoMark()}<span class="brand-name">ATLAS</span></a>
      ${NAV.map(([h, i, l]) => `<a class="nav-link ${on(h) ? 'on' : ''}" href="${h}" data-label="${l}" ${on(h) ? 'aria-current="page"' : ''}>${ic(i)}<span class="lbl">${l}</span></a>`).join('')}
      <div class="rail-foot">Discover ideas. Connect inspiration. Create visual directions.</div>
    </nav>
    <div class="main">
      <header class="topbar" id="topbar">
        <a class="mobile-brand brand" href="/" style="padding:0" aria-label="ATLAS home">${logoMark()}</a>
        <form class="gsearch" role="search" aria-label="Workspace" data-submit="globalSearch"><label class="sr" for="gs">Search your workspace: projects, collections and saved references</label>${ic('search', 18)}<input id="gs" name="q" type="search" enterkeyhint="search" value="${esc(q)}" placeholder="Search your workspace…" title="Searches your projects, collections and saved references" autocomplete="off" spellcheck="false"></form>
        <button class="avatar" data-act="accountMenu" data-menu-anchor aria-label="Account menu" aria-haspopup="menu" aria-expanded="false">${esc(initials(S.user.name))}</button>
      </header>
      <main class="content" id="content">${content}</main>
    </div>
    <nav class="bottombar" aria-label="Main">${NAV.map(([h, i, l]) => `<a class="${on(h) ? 'on' : ''}" href="${h}" ${on(h) ? 'aria-current="page"' : ''}>${ic(i, 22)}${l}</a>`).join('')}</nav>
  </div>`;
}

act({
  globalSearch: (f) => { const q = (f.q || '').trim(); if (q) go('/search?q=' + encodeURIComponent(q)); },
  accountMenu: (_d, el) => openMenu(el, `<div class="mh">${esc(S.user.name)}</div><div class="muted xs" style="padding:0 10px 8px">${esc(S.user.email)}</div>
    <a class="mi" href="/settings">${ic('gear', 18)} Profile and settings</a><div class="msep"></div><button class="mi" data-act="signOut">${ic('logout', 18)} Sign out</button>`),
  skipToContent: () => focusMain(),
  signOut: async () => { try { await api('/api/auth/logout', { method: 'POST' }); } catch {} S.user = null; S.projects = S.collections = S.project = null; S.ui = {}; go('/login'); },
});
addEventListener('scroll', () => $('#topbar')?.classList.toggle('scrolled', scrollY > 4), { passive: true });

// Keeps keyboard focus (and any text being typed) in place when the page is re-rendered.
// Same page: refocus the same control, restoring the text field's value, caret and scroll.
// New page: keep focus on the link that was used if it's still there (rail, tabs), otherwise move it to the page heading.
let lastPath = null;
function captureFocus(root) {
  const a = document.activeElement; if (!a || a === document.body || !root.contains(a)) return null;
  const text = a.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="color"]), textarea');
  return { key: focusKey(a), link: a.matches('a[href]'), field: text ? { value: a.value, start: a.selectionStart, end: a.selectionEnd, scroll: a.scrollTop } : null };
}
function restoreFocus(f, samePage) {
  if (!f) return;
  const el = findByKey(f.key);
  if (samePage && el) {
    focusEl(el);
    if (f.field && el.matches('input, textarea') && !el.readOnly) {
      if (el.value !== f.field.value) el.value = f.field.value; // never discard text the person is typing
      try { el.setSelectionRange(f.field.start, f.field.end); } catch {}
      el.scrollTop = f.field.scroll;
    }
  } else if (!samePage && f.link && el) focusEl(el);
  else focusMain();
}

// Navigation feedback: the link that was used is marked active at once, and if the next view takes a moment
// a thin progress bar appears (after a short delay, so fast navigations don't flash).
let loadingTimer = null;
function loadingStart(path) {
  const isOn = (h) => (h === '/' ? path === '/' : path === h || path.startsWith(h + '/') || (h === '/projects' && path.startsWith('/p/')));
  $$('.rail .nav-link, .bottombar a').forEach(l => { const on = isOn(l.pathname); l.classList.toggle('on', on); on ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'); });
  $$('nav.tabs a, .seg a').forEach(l => { const on = path === l.pathname || path.startsWith(l.pathname + '/'); l.classList.toggle('on', on); });
  clearTimeout(loadingTimer); loadingTimer = setTimeout(() => { document.documentElement.classList.add('loading'); $('#content')?.setAttribute('aria-busy', 'true'); }, 150);
}
function loadingEnd() { clearTimeout(loadingTimer); document.documentElement.classList.remove('loading'); $('#content')?.removeAttribute('aria-busy'); }

// Project tabs scroll sideways on small screens: keep the active one in view (e.g. Creative Direction, the last tab).
function revealActiveTab() {
  const bar = $('nav.tabs'); if (!bar) return; const t = $('a.on', bar);
  const edges = () => { bar.classList.toggle('fade-l', bar.scrollLeft > 4); bar.classList.toggle('fade-r', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4); };
  if (t && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2;
  edges(); bar.addEventListener('scroll', edges, { passive: true });
}

let renderSeq = 0;
async function draw() {
  const seq = ++renderSeq; const { a, path, q } = route(); const root = $('#root');
  if (path !== lastPath) loadingStart(path);
  if (!S.user) {
    if (!['login', 'signup'].includes(a[0])) return go('/login' + (path !== '/' ? '?next=' + encodeURIComponent(path + location.search) : ''), { replace: true });
    loadingEnd(); beginView(root);
    // Switching between sign-in and sign-up replaces only the form: the brand panel stays exactly where it is.
    const keep = root.querySelector('.auth > .auth-art'), html = pages.authView(a[0]);
    if (keep) { const t = document.createElement('template'); t.innerHTML = html; root.querySelector('.auth > .auth-form').replaceWith(t.content.querySelector('.auth-form')); }
    else root.innerHTML = html;
    lastPath = null; document.title = (a[0] === 'signup' ? 'Create account' : 'Sign in') + ' · ATLAS';
    enterAuth(root, { switched: !!keep }); return;
  }
  if (['login', 'signup'].includes(a[0])) return go(q.get('next') || '/', { replace: true });
  let view;
  try {
    if (!a.length) view = await pages.home();
    else if (a[0] === 'projects') view = await pages.projects();
    else if (a[0] === 'p' && a[1]) view = await projectView(a[1], a[2] || 'overview', a[3], { from: lastPath });
    else if (a[0] === 'explore') view = await pages.explore(q);
    else if (a[0] === 'collections' && a[1]) view = await pages.collection(a[1]);
    else if (a[0] === 'collections') view = await pages.collections();
    else if (a[0] === 'search') view = await pages.search(q.get('q') || '');
    else if (a[0] === 'settings') view = await pages.settings();
    else view = { title: 'Not found', html: `<div class="empty" style="margin-top:48px"><div class="ei">${ic('compass', 26)}</div><h1>This page doesn't exist</h1><p>The link may be broken or the page may have moved.</p><div class="row"><a class="btn primary" href="/">Go home</a></div></div>` };
  } catch (e) {
    if (seq !== renderSeq) return;
    if (e.status === 401) { loadingEnd(); return; }
    view = { title: 'Error', html: `<div class="empty" style="margin-top:48px"><div class="ei">${ic('alert', 26)}</div><h1>${e.status === 404 ? 'This isn\'t available' : 'Something went wrong'}</h1><p>${esc(e.message)}</p><div class="row"><button class="btn primary" data-act="reload">Try again</button><a class="btn" href="/">Go home</a></div></div>` };
  }
  if (seq !== renderSeq) return; // a newer navigation won
  loadingEnd(); if (!view) return;
  const f = captureFocus(root); const samePage = lastPath === path;
  const open = samePage ? new Set([...root.querySelectorAll('details[data-keep][open]')].map(d => d.dataset.keep)) : null; // keep disclosures open across re-renders
  beginView(root); root.innerHTML = shell(view.html, path); lastPath = path;
  open?.forEach(k => { const d = root.querySelector(`details[data-keep="${CSS.escape(k)}"]`); if (d) d.open = true; });
  document.title = `${view.title ? view.title + ' · ' : ''}ATLAS`;
  layoutMasonry();
  revealActiveTab();
  view.after?.();
  restoreFocus(f, samePage);
  colorizePending();
  enterView(root); // motion for the new content (same task as the swap, so nothing paints in between)
}
act({ reload: () => render() });
onRender(draw);

(async function boot() {
  initMotion(); // loads GSAP alongside the first requests; never waited for
  try {
    const [me, cfg] = await Promise.all([api('/api/me'), api('/api/config')]);
    S.user = me.user; S.cfg = cfg;
  } catch (e) { $('#root').innerHTML = `<div class="empty" style="margin:48px auto;max-width:520px"><h3>ATLAS couldn't start</h3><p>${esc(e.message)}</p><a class="btn primary" href="/">Reload</a></div>`; return; }
  render();
})();
window.addEventListener('unhandledrejection', (e) => { if (e.reason?.name !== 'AbortError' && e.reason?.status !== 401) { console.error(e.reason); toastErr(e.reason); } });
