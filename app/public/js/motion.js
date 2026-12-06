// Motion: the one place ATLAS uses GSAP. Every other module asks this one to animate, so timing, easing, reduced
// motion and cleanup are decided here.
//
// Loading. GSAP's minified builds are served by our own server from /vendor/gsap/ (see server/index.js); the CSP allows
// scripts from 'self' only, and there is no CDN. The core and the ATLAS ease load at startup, in parallel with the app's
// first data request, and never block it. Plugins (Flip, ScrollTrigger, SplitText) load the first time a screen asks.
//
// Motion is an enhancement only. If GSAP can't load, or the person prefers reduced motion, every helper does nothing
// and the interface appears exactly as it does without animation. Nothing in CSS hides content waiting for a tween.
//
// Lifecycle. Each rendered view gets one gsap.context(). main.js calls beginView() just before it replaces the page,
// which reverts the previous view's tweens and ScrollTriggers (and the inline styles they set), so animations never
// pile up or run on detached elements, however often the page re-renders.
import { reducedMotion } from './core.js';

const VENDOR = '/vendor/gsap/';
const FILES = { gsap: 'gsap.min.js', CustomEase: 'CustomEase.min.js', Flip: 'Flip.min.js', ScrollTrigger: 'ScrollTrigger.min.js', SplitText: 'SplitText.min.js' };

// Timing tokens. Durations in seconds; `atlas` is the app's CSS --ease (cubic-bezier(0.31, 1, 0.34, 1)), so GSAP
// and CSS transitions share one curve.
export const DUR = { fast: 0.16, base: 0.28, slow: 0.45 };
export const EASE = 'atlas';
const EASE_CURVE = '0.31,1,0.34,1';

let gsap = null;          // the GSAP instance once loaded
let readyP = null;        // the startup promise (resolves true when GSAP is usable, false if it isn't)
let view = null;          // gsap.context() for the view currently on screen
let viewRoot = null;      // the element views render into (#root)
const scripts = new Map(); // file -> load promise (each file is requested once)
const plugins = {};        // name -> registered plugin

function loadScript(file) {
  if (!scripts.has(file)) scripts.set(file, new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = VENDOR + file; s.async = true;
    s.onload = resolve; s.onerror = () => { s.remove(); reject(new Error(`Couldn't load ${file}`)); };
    document.head.append(s);
  }));
  return scripts.get(file);
}

// Starts loading GSAP. Safe to call more than once; returns the same promise.
export function initMotion() {
  return readyP ??= (async () => {
    try {
      await loadScript(FILES.gsap); gsap = window.gsap;
      if (!gsap?.version) throw new Error('GSAP did not initialise');
      await loadPlugins('CustomEase');
      plugins.CustomEase.create(EASE, EASE_CURVE);
      gsap.defaults({ duration: DUR.base, ease: EASE, overwrite: 'auto' });
      gsap.config({ nullTargetWarn: false }); // a view without the targeted element is normal, not an error
      // If the person turns on reduced motion while something is moving, finish it now (revert = the final, static state).
      gsap.matchMedia().add('(prefers-reduced-motion: reduce)', () => { view?.revert(); });
      // GSAP usually arrives after the first page is drawn: give that page its context now.
      if (!view && viewRoot) view = gsap.context(() => {}, viewRoot);
      if (location.pathname === '/') loadPlugins('SplitText'); // the Home headline uses it; small, and only here
      return true;
    } catch (e) {
      gsap = null; console.warn('[motion] Animation is unavailable; ATLAS works the same without it.', e.message);
      return false;
    }
  })();
}

// Loads and registers plugins by name (e.g. loadPlugins('Flip')). Resolves to { Flip, ... }, or null if GSAP or a
// plugin isn't available, so callers can simply skip the animation.
export async function loadPlugins(...names) {
  if (!gsap && !(await initMotion())) return null;
  try {
    for (const n of names) {
      if (plugins[n]) continue;
      if (!FILES[n]) throw new Error(`Unknown plugin ${n}`);
      await loadScript(FILES[n]); const p = window[n];
      if (!p) throw new Error(`${n} did not initialise`);
      gsap.registerPlugin(p); plugins[n] = p;
    }
    return Object.fromEntries(names.map(n => [n, plugins[n]]));
  } catch (e) { console.warn('[motion]', e.message); return null; }
}

// True when animation should run: GSAP is loaded and the person hasn't asked for reduced motion.
export const motionOK = () => !!gsap && !reducedMotion();

// Called by main.js immediately before the page content is replaced. Ends the previous view's animations (killing
// tweens and ScrollTriggers and removing the inline styles they set), notes the few things about the outgoing page
// that the next one animates from, and opens a fresh context for the new view.
let before = null;
export function beginView(root) {
  view?.revert(); view = null; viewRoot = root;
  if (!gsap) return;
  before = snapshot(root);
  view = gsap.context(() => {}, root);
}

// Runs `fn(gsap)` inside the current view's context, so whatever it creates is cleaned up with the view.
// Does nothing (returns null) when motion isn't available or allowed.
export function inView(fn) {
  if (!motionOK() || !view) return null;
  let out = null; view.add(() => { out = fn(gsap); });
  return out;
}

// True the first time it's called with a given key in this session: for motion that should play once
// (e.g. a result's reveal), not on every re-render or revisit.
const seen = new Set();
export const firstTime = (key) => !seen.has(key) && !!seen.add(key);

// For tests and debugging.
export const motionState = () => ({ loaded: !!gsap, version: gsap?.version || null, allowed: motionOK(), plugins: Object.keys(plugins), view: !!view });

// =====================================================================================================================
// View motion. main.js calls enterView() right after it has replaced the page (same task, so nothing is painted in
// between: no flash of the final state, no blank frame). What plays depends on how the page changed:
//   page  a different page            the content enters (Stage 2); the Home headline rises line by line (Stage 6)
//   tab   another tab of this project the tab body enters and the tab underline slides across (Stages 2, 7)
//   same  this page, re-rendered      nothing enters; only what changed moves: moodboard layout (Stage 3), new
//                                     tiles (Stage 5), a just-saved image, a count that went up (Stage 7)
// AI results reveal in sequence once per result (Stage 4); image grids reveal as they scroll in (Stage 5).
// Everything runs inside the view's context, so the next render (or reduced motion) ends it cleanly.
// =====================================================================================================================
const small = () => matchMedia('(max-width: 720px)').matches;
const projectOf = (p) => p?.match(/^\/p\/([^/]+)/)?.[1] || null;
const $$in = (root, sel) => [...root.querySelectorAll(sel)];
let shownPath = null;   // the path of the view on screen
let pendingFlip = null; // moodboard layout captured just before a board change re-renders

function snapshot(root) {
  // aria-current, not .on: navigation feedback moves .on to the clicked tab before the page is redrawn.
  const tab = root.querySelector('nav.tabs a[aria-current="page"]');
  return {
    tabRect: tab ? tab.getBoundingClientRect() : null,
    saved: new Set($$in(root, '.savebtn.saved[data-pid]').map(b => b.dataset.pid)),
    badges: Object.fromEntries($$in(root, 'nav.tabs a').map(a => [a.pathname, Number(a.querySelector('.badge')?.textContent)]).filter(([, n]) => !Number.isNaN(n))),
  };
}

export function enterView(root) {
  const path = location.pathname, prev = shownPath; shownPath = path;
  const b = before, flip = pendingFlip; before = null; pendingFlip = null;
  if (!motionOK() || !view) return;
  const kind = prev === path ? 'same' : (projectOf(prev) && projectOf(prev) === projectOf(path)) ? 'tab' : 'page';
  const ctx = view;
  ctx.add(() => {
    const revealing = reveals(root);
    const hero = kind === 'page' && path === '/' ? splitHeadline(root) : null;
    if (kind !== 'same') enterContent(root, kind, { skip: revealing, hero });
    if (kind === 'same' && flip) flipBoard(root, flip);
    tiles(root, kind, ctx);
    if (kind === 'tab') slideTabInk(root, b);
    if (kind !== 'page') { popSaved(root, b); bumpBadges(root, b); }
  });
  // Plugins this view may need next (each file loads once).
  if (root.querySelector('[data-flip-id]')) loadPlugins('Flip');
  if (!plugins.SplitText && path !== '/') (window.requestIdleCallback || setTimeout)(() => loadPlugins('SplitText'));
}

// ---------- Sign in / create account ----------
// Arriving: the two product images rise into place, the words follow, and the form settles in, all within ~0.7s.
// Switching between sign-in and sign-up: main.js keeps the brand panel, so only the form moves (less, and quicker).
// Nothing loops or floats; with reduced motion, or without GSAP, the screen simply appears.
export function enterAuth(root, { switched = false } = {}) {
  shownPath = location.pathname; // the next app page counts as a new page (it gets its entrance)
  before = null; pendingFlip = null;
  if (!motionOK() || !view) return;
  view.add(() => {
    const form = $$in(root, '.auth-card > *').filter(e => e.offsetParent !== null || e.getClientRects().length);
    gsap.from(form, { opacity: 0, y: switched ? 6 : 10, duration: switched ? 0.24 : 0.4, delay: switched ? 0 : 0.04, stagger: (i) => Math.min(i, 3) * 0.05, clearProps: 'opacity,transform' });
    if (switched) return;
    // The images fade as one layer (so the overlapping cards never show through each other) and rise a little, one after the other.
    const show = root.querySelector('.auth-show');
    if (show?.getClientRects().length) {
      gsap.from(show, { opacity: 0, duration: 0.5, clearProps: 'opacity' });
      gsap.from(show.querySelectorAll('.shot'), { y: 16, duration: 0.7, stagger: 0.08, clearProps: 'transform' });
    }
    const copy = root.querySelector('.auth-copy');
    if (copy?.getClientRects().length) gsap.from(copy, { opacity: 0, y: 8, duration: 0.45, delay: 0.16, clearProps: 'opacity,transform' });
  });
}

// ---------- Stage 2: page and tab entrances ----------
// Top-level blocks of the content rise 8px and fade in, a few at a time. A tab change moves less (6px, shorter) and
// leaves the project header still. Blocks that run their own reveal, and the split headline, are left to that.
function enterContent(root, kind, { skip = [], hero = null }) {
  const content = root.querySelector('#content'); if (!content) return;
  let els = [...content.children].filter(e => !(kind === 'tab' && e.classList.contains('phead')));
  if (hero) els = els.flatMap(e => e.contains(hero) ? [...e.children].filter(c => c !== hero) : [e]);
  els = els.filter(e => !skip.some(c => e === c || e.contains(c)) && !e.style.opacity); // never override a designed opacity
  if (!els.length) return;
  const tab = kind === 'tab';
  gsap.from(els, { opacity: 0, y: tab ? 6 : small() ? 6 : 8, duration: tab ? 0.22 : DUR.base, stagger: (i) => Math.min(i, 4) * 0.04, clearProps: 'opacity,transform' });
}

// ---------- Stage 3: moodboard layout changes (Flip) ----------
// project.js calls captureFlip() just before a board change re-renders; after the render, images glide from where they
// were to where they are, sections and the tray resize smoothly, new items fade in. An image dropped by dragging
// (`settle`) is already where the pointer left it, so it settles in place instead of flying from its old spot.
export function captureFlip({ settle = null } = {}) {
  const Flip = plugins.Flip; if (!motionOK() || !Flip || !viewRoot) return;
  const els = viewRoot.querySelectorAll('[data-flip-id]'); if (!els.length) return;
  pendingFlip = { state: Flip.getState(els), settle, path: location.pathname };
}
function flipBoard(root, f) {
  const Flip = plugins.Flip; if (!Flip || f.path !== location.pathname) return;
  const all = $$in(root, '[data-flip-id]'); const settleEl = f.settle ? all.find(e => e.dataset.flipId === 'm-' + f.settle) : null;
  Flip.from(f.state, {
    targets: all.filter(e => e !== settleEl), duration: small() ? 0.32 : 0.4, ease: 'power2.inOut', nested: true, prune: true,
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: DUR.base, clearProps: 'opacity,transform' }),
  });
  if (settleEl) gsap.from(settleEl, { scale: 0.94, opacity: 0.6, duration: DUR.base, clearProps: 'opacity,transform' });
}

// ---------- Stage 4: AI Insights and Creative Direction ----------
// Markup marks a result with its id: [data-reveal="key"] reveals its children in order, [data-reveal-item="key"] reveals
// itself as one step. Each key plays once per session (a new result, or the previous version, plays; re-renders after
// pinning or editing don't). Text is never held back: the first block starts at once and the whole sequence is
// short, with each step only fading up 10px. Colour swatches grow up from their base as their card arrives.
function reveals(root) {
  const keys = [...new Set($$in(root, '[data-reveal],[data-reveal-item]').map(e => e.dataset.reveal || e.dataset.revealItem))].filter(k => firstTime('reveal:' + k));
  const containers = [];
  keys.forEach(k => {
    const items = $$in(root, `[data-reveal="${CSS.escape(k)}"] > *, [data-reveal-item="${CSS.escape(k)}"]`);
    if (!items.length) return;
    containers.push(...$$in(root, `[data-reveal="${CSS.escape(k)}"], [data-reveal-item="${CSS.escape(k)}"]`));
    const each = Math.min(0.06, 0.36 / items.length);
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    tl.from(items, { opacity: 0, y: small() ? 8 : 10, duration: 0.4, stagger: each, clearProps: 'opacity,transform' }, 0);
    items.forEach((it, i) => { const sw = it.querySelectorAll('.swatch i'); if (sw.length) tl.from(sw, { scaleY: 0, transformOrigin: '50% 100%', duration: 0.4, stagger: 0.03, clearProps: 'transform,transformOrigin' }, i * each + 0.1); });
  });
  return containers;
}

// ---------- Stage 5: image grids ----------
// Tiles reveal (fade up 14px) the first time each one appears on a page: those in view at once, the rest as they scroll
// into view (ScrollTrigger.batch, once each), including tiles added later by "Load more" or a new search. A tile seen
// on this page doesn't play again when the page re-renders or the person scrolls back. On a new page, tiles already in
// view arrive with the page's own entrance.
const seenTiles = new Map(); // path -> Set of tile keys
const tileKey = (t) => { const k = t.querySelector('[data-pid],[data-id]') || t; return k.dataset.pid || k.dataset.id || ''; };
function tiles(root, kind, ctx) {
  const all = $$in(root, '.masonry .tile'); if (!all.length) return;
  const seen = seenTiles.get(location.pathname) || new Set(); seenTiles.set(location.pathname, seen);
  const fresh = all.filter(t => { const k = tileKey(t); return k && !seen.has(k); });
  if (!fresh.length) return;
  const inView = (t) => { const r = t.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
  const now = fresh.filter(inView), later = fresh.filter(t => !inView(t));
  const reveal = (els) => { els.forEach(t => seen.add(tileKey(t))); return gsap.from(els, { opacity: 0, y: small() ? 10 : 14, duration: DUR.slow, stagger: Math.min(0.04, 0.3 / els.length), clearProps: 'opacity,transform' }); };
  if (kind === 'same') reveal(now); else now.forEach(t => seen.add(tileKey(t))); // a new page's entrance covers these
  if (!later.length) return;
  loadPlugins('ScrollTrigger').then((p) => {
    if (!p || ctx !== view || !motionOK()) return; // the view changed while the plugin loaded
    ctx.add(() => p.ScrollTrigger.batch(later.filter(t => t.isConnected), {
      start: 'top bottom', once: true, batchMax: small() ? 4 : 8,
      onEnter: (els) => ctx.add(() => reveal(els)),
    }));
  });
}

// ---------- Stage 6: the Home headline ----------
// The main headline rises line by line from behind its own baseline, once per session. SplitText keeps the heading's
// accessible name (aria-label) while split, and the split is undone as soon as the motion ends, so the text is plain
// text again for selection, translation and focus. Runs only if SplitText is already loaded (no flash of a late split).
function splitHeadline(root) {
  const h = root.querySelector('.hero .h-display'); const S = plugins.SplitText;
  if (!h || !S || seen.has('hero-split')) return null;
  firstTime('hero-split');
  const split = S.create(h, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
  gsap.from(split.lines, { yPercent: 100, duration: 0.6, stagger: 0.08, ease: EASE, onComplete: () => split.revert(), onInterrupt: () => split.revert() });
  return h;
}

// ---------- Stage 7: feedback on meaningful state changes ----------
// Tab underline: slides from the tab you left to the one you chose.
function slideTabInk(root, b) {
  const bar = root.querySelector('nav.tabs'), on = bar?.querySelector('a.on'); if (!b?.tabRect || !on) return;
  const nr = bar.getBoundingClientRect(), to = on.getBoundingClientRect(), from = b.tabRect;
  if (Math.abs(from.left - to.left) < 1) return;
  const ink = document.createElement('span'); ink.className = 'tab-ink'; ink.setAttribute('aria-hidden', 'true');
  const top = to.bottom - nr.top - 2;
  ink.style.cssText = `top:${top}px;left:${bar.scrollLeft}px;width:${from.width}px;transform:translateX(${from.left - nr.left}px)`;
  bar.append(ink); gsap.set(on, { borderBottomColor: 'transparent' });
  gsap.to(ink, { x: to.left - nr.left, width: to.width, duration: DUR.base, ease: EASE, onComplete: () => { gsap.set(on, { clearProps: 'borderBottomColor' }); ink.remove(); }, onInterrupt: () => ink.remove() });
}
// A just-saved image: its check mark pops in where it was clicked. A save redraws the page more than once (the saved
// state, then the refreshed project), so a pop that's under way resumes where it was instead of being cut off.
const POP = 0.3; const popAt = new Map(); // pid -> time its pop started
function popSaved(root, b) {
  if (!b) return; const now = performance.now();
  $$in(root, '.savebtn.saved[data-pid]').forEach(x => {
    const id = x.dataset.pid, icon = x.querySelector('svg'); if (!icon) return;
    if (!b.saved.has(id) && !popAt.has(id)) popAt.set(id, now);
    const t = popAt.get(id); if (t === undefined) return;
    const done = (now - t) / 1000 / POP; if (done >= 1) { popAt.delete(id); return; }
    gsap.from(icon, { scale: 0.4, opacity: 0, duration: POP, ease: 'back.out(1.6)', clearProps: 'all' }).progress(done);
  });
}
// A project tab count that went up (e.g. Inspiration after a save) gives a small nudge.
function bumpBadges(root, b) {
  if (!b) return;
  const up = $$in(root, 'nav.tabs a').filter(a => { const n = Number(a.querySelector('.badge')?.textContent); return b.badges[a.pathname] !== undefined && n > b.badges[a.pathname]; }).map(a => a.querySelector('.badge'));
  if (up.length) gsap.fromTo(up, { scale: 1.25 }, { scale: 1, duration: 0.35, ease: EASE, clearProps: 'transform' });
}
