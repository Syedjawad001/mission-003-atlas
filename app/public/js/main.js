// Boot, app shell and routing.
import { S, api, esc, ic, act, render, onRender, route, go, openMenu, $, toastErr } from './core.js';
import * as pages from './pages.js';
import { projectView } from './project.js';
import { colorizePending } from './components.js';

const NAV = [['/', 'home', 'Home'], ['/explore', 'explore', 'Explore'], ['/projects', 'projects', 'Projects'], ['/collections', 'collections', 'Collections']];
const initials = (n) => (n || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();

function shell(content, path) {
  const on = (p) => (p === '/' ? path === '/' : path.startsWith(p) || (p === '/projects' && path.startsWith('/p/')));
  const q = path === '/search' ? new URLSearchParams(location.search).get('q') || '' : '';
  return `<div class="app">
    <nav class="rail" aria-label="Main">
      <a class="brand" href="/"><span class="brand-mark">A</span><span class="brand-name">ATLAS</span></a>
      ${NAV.map(([h, i, l]) => `<a class="nav-link ${on(h) ? 'on' : ''}" href="${h}" ${on(h) ? 'aria-current="page"' : ''}>${ic(i)}<span class="lbl">${l}</span></a>`).join('')}
      <div class="rail-foot">Discover ideas. Connect inspiration. Create visual directions.</div>
    </nav>
    <div class="main">
      <header class="topbar" id="topbar">
        <a class="mobile-brand brand" href="/" style="padding:0" aria-label="ATLAS home"><span class="brand-mark">A</span></a>
        <form class="gsearch" role="search" data-submit="globalSearch"><label class="sr" for="gs">Search your projects, collections and references</label>${ic('search', 18)}<input id="gs" name="q" value="${esc(q)}" placeholder="Search your projects, collections and references" autocomplete="off"></form>
        <button class="avatar" data-act="accountMenu" data-menu-anchor aria-label="Account menu">${esc(initials(S.user.name))}</button>
      </header>
      <main class="content" id="content">${content}</main>
    </div>
    <nav class="bottombar" aria-label="Main">${NAV.map(([h, i, l]) => `<a class="${on(h) ? 'on' : ''}" href="${h}">${ic(i, 22)}${l}</a>`).join('')}</nav>
  </div>`;
}

act({
  globalSearch: (f) => { const q = (f.q || '').trim(); if (q) go('/search?q=' + encodeURIComponent(q)); },
  accountMenu: (_d, el) => openMenu(el, `<div class="mh">${esc(S.user.name)}</div><div class="muted xs" style="padding:0 10px 8px">${esc(S.user.email)}</div>
    <a class="mi" href="/settings">${ic('gear', 18)} Profile and settings</a><div class="msep"></div><button class="mi" data-act="signOut">${ic('logout', 18)} Sign out</button>`),
  signOut: async () => { try { await api('/api/auth/logout', { method: 'POST' }); } catch {} S.user = null; S.projects = S.collections = S.project = null; S.ui = {}; go('/login'); },
});
addEventListener('scroll', () => $('#topbar')?.classList.toggle('scrolled', scrollY > 4), { passive: true });

let renderSeq = 0;
async function draw() {
  const seq = ++renderSeq; const { a, path, q } = route(); const root = $('#root');
  if (!S.user) {
    if (!['login', 'signup'].includes(a[0])) return go('/login' + (path !== '/' ? '?next=' + encodeURIComponent(path + location.search) : ''), { replace: true });
    root.innerHTML = pages.authView(a[0]); document.title = (a[0] === 'signup' ? 'Create account' : 'Sign in') + ' · ATLAS'; return;
  }
  if (['login', 'signup'].includes(a[0])) return go(q.get('next') || '/', { replace: true });
  let view;
  try {
    if (!a.length) view = await pages.home();
    else if (a[0] === 'projects') view = await pages.projects();
    else if (a[0] === 'p' && a[1]) view = await projectView(a[1], a[2] || 'overview', a[3]);
    else if (a[0] === 'explore') view = await pages.explore(q);
    else if (a[0] === 'collections' && a[1]) view = await pages.collection(a[1]);
    else if (a[0] === 'collections') view = await pages.collections();
    else if (a[0] === 'search') view = await pages.search(q.get('q') || '');
    else if (a[0] === 'settings') view = await pages.settings();
    else view = { title: 'Not found', html: `<div class="empty" style="margin-top:48px"><div class="ei">${ic('compass', 26)}</div><h3>This page doesn't exist</h3><p>The link may be broken or the page may have moved.</p><div class="row"><a class="btn primary" href="/">Go home</a></div></div>` };
  } catch (e) {
    if (seq !== renderSeq) return;
    if (e.status === 401) return;
    view = { title: 'Error', html: `<div class="empty" style="margin-top:48px"><div class="ei">${ic('alert', 26)}</div><h3>${e.status === 404 ? 'This isn\'t available' : 'Something went wrong'}</h3><p>${esc(e.message)}</p><div class="row"><button class="btn primary" data-act="reload">Try again</button><a class="btn" href="/">Go home</a></div></div>` };
  }
  if (seq !== renderSeq || !view) return; // a newer navigation won
  const focused = document.activeElement?.id; const caret = document.activeElement?.selectionStart;
  root.innerHTML = shell(view.html, path);
  document.title = `${view.title ? view.title + ' · ' : ''}ATLAS`;
  if (focused) { const el = document.getElementById(focused); if (el && el.focus && el.tagName !== 'BUTTON') { el.focus(); try { if (caret != null) el.setSelectionRange(caret, caret); } catch {} } }
  view.after?.();
  colorizePending();
}
act({ reload: () => render() });
onRender(draw);

(async function boot() {
  try {
    const [me, cfg] = await Promise.all([api('/api/me'), api('/api/config')]);
    S.user = me.user; S.cfg = cfg;
  } catch (e) { $('#root').innerHTML = `<div class="empty" style="margin:48px auto;max-width:520px"><h3>ATLAS couldn't start</h3><p>${esc(e.message)}</p><a class="btn primary" href="/">Reload</a></div>`; return; }
  render();
})();
window.addEventListener('unhandledrejection', (e) => { if (e.reason?.name !== 'AbortError' && e.reason?.status !== 401) { console.error(e.reason); toastErr(e.reason); } });
