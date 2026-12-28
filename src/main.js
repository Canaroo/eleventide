import { game, applySettings, updateTransition, setScene, hush } from './core.js';
import { view, clearArt, canvas, tickBoil, paperGrain, INK, rng, FONT } from './gfx.js';
import './art.js';
import './cast.js';
import './furniture.js';
import './props.js';
import { initTouch, setPress, setTap, releaseAll, currentList, padMode } from './touch.js';
import { updateUi, drawUi, drawCards, uiPress, setMeasure, talking } from './ui.js';
import { tickAudio, suspend, audioInfo } from './audio.js';
import { Title } from './screens.js';
import { World } from './world.js';

const cv = document.getElementById('screen'), ctx = cv.getContext('2d', { alpha: false });
let vignette = null, sharp = 4; // sharp: how many pixels a unit is worth, at most

/** The height that can actually be seen. Phones disagree with themselves about this, so the smallest honest answer wins. */
export function seen() {
  const v = window.visualViewport, all = [document.body.getBoundingClientRect().height, document.documentElement.clientHeight, window.innerHeight, v && v.scale < 1.02 ? v.height : 0].filter((n) => n > 60);
  return Math.floor(Math.min(...all) * (game.settings.short ? 0.9 : 1));
}
function fit() { const h = seen() + 'px', d = document.documentElement; if (d.style.getPropertyValue('--h') !== h) d.style.setProperty('--h', h); if (window.scrollY) window.scrollTo(0, 0); }
function resize() {
  fit();
  const r = document.getElementById('stage').getBoundingClientRect();
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  if (r.width < 10 || r.height < 10) return;
  const css = Math.max(0.6, Math.min(r.width / 190, r.height / 330)), k = Math.min(sharp, css * dpr), safe = getComputedStyle(document.getElementById('safe'));
  view.st = parseFloat(safe.paddingTop) / css || 0; view.sb = Math.max(0, parseFloat(safe.paddingBottom) / css * 0.7) || 0;
  view.css = css; view.W = r.width / css; view.H = r.height / css;
  if (Math.abs(k - view.k) > 0.01) { view.k = k; clearArt(); }
  cv.width = Math.round(view.W * k); cv.height = Math.round(view.H * k);
  setMeasure(ctx); vignette = null;
  game.scene?.resize?.();
}

function drawTransition(c) {
  const t = game.trans; if (!t) return;
  const f = t.phase === 'in' ? Math.min(1, t.t / t.dur) : 1 - Math.min(1, t.t / t.dur);
  if (t.kind === 'fade') { c.globalAlpha = f; c.fillStyle = INK; c.fillRect(0, 0, view.W, view.H); c.globalAlpha = 1; return; }
  // A pencil scribbling the whole page dark
  const r = rng(5), n = 15, step = view.H / (n - 2);
  c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = step * 1.7; c.beginPath();
  const total = n * f;
  for (let i = 0; i < total; i++) {
    const p = Math.min(1, total - i), l = i % 2 === 0, y = i * step - step * 0.5, a = l ? -10 : view.W + 10, b = l ? view.W + 10 : -10;
    c.moveTo(a, y + r() * 5); c.lineTo(a + (b - a) * p, y + step * 0.5 * p + r() * 5);
  }
  c.stroke();
  if (f >= 1) { c.fillStyle = INK; c.fillRect(0, 0, view.W, view.H); }
}

function step(dt) {
  tickBoil(dt); updateUi(dt); updateTransition(dt);
  if (!game.trans || game.trans.phase === 'out') game.scene?.update?.(dt);
  if (game.playing || game.scene?.inPlay) game.state.stats.time += dt;
}
/** If a phone can't keep up while you're walking about, draw everything a little softer rather than a little late. */
const args = new URLSearchParams(location.search), pace = { n: 0, sum: 0, bad: 0, good: 0 };
function keepUp(ms) {
  if (args.has('debug') && !args.has('lite') || !(game.playing || game.scene?.inPlay) || game.trans || ms > 250) return;
  pace.sum += ms; if (++pace.n < 120) return; const mean = pace.sum / pace.n; pace.n = pace.sum = 0;
  if (sharp === 4) { pace.bad = mean > 34 ? pace.bad + 1 : 0; if (pace.bad >= 2) { pace.good = 0; sharp = Math.max(1.6, view.k * 0.66); resize(); } return; }
  pace.good = mean < 19 ? pace.good + 1 : 0; if (pace.good >= 10 && !pace.again) { pace.again = true; pace.bad = 0; sharp = 4; resize(); } // it was only busy for a bit: one more try at full size
}
/** Start again on the new version, once. */
function renew() { game.stale = false; location.reload(); }
let last = 0;
/** Sixty a second is plenty, and a still page only needs thirty. Phones get warm. */
const rest = () => (game.trans ? 10.5 : game.scene?.calm ? 28 : 10.5);
function frame(now) {
  requestAnimationFrame(frame); if (now - last < rest()) return;
  if (game.stale && game.scene instanceof Title && !game.trans) renew();
  keepUp(now - last);
  const dt = Math.min(1 / 20, Math.max(0, (now - last) / 1000)); last = now;
  for (let i = 0; i < (game.speed || 1); i++) step(dt);
  tickAudio();
  ctx.setTransform(view.k, 0, 0, view.k, 0, 0);
  game.scene?.draw(ctx, dt); drawCards(ctx, dt); drawUi(ctx, dt);
  hush.t -= dt; hush.a = Math.max(0, Math.min(1, hush.a + (hush.t > 0 ? dt * 14 : -dt * 3)));
  const grey = Math.max(hush.a, game.scene?.grey || 0);
  if (grey > 0) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = grey; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, view.W, view.H); ctx.restore(); }
  drawTransition(ctx);
  if (!vignette) { // paper grain over everything, baked once per size
    vignette = canvas(cv.width, cv.height); paperGrain(vignette.getContext('2d'), cv.width, cv.height, 0.55);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(vignette, 0, 0);
}

async function boot() {
  initTouch(cv);
  setPress((k) => { if (game.trans) return; if (!uiPress(k)) game.scene?.press?.(k); });
  setTap((x, y) => { if (!game.trans) game.scene?.tap?.(x, y); });
  document.addEventListener('visibilitychange', () => { suspend(document.hidden); releaseAll(); });
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); game.installPrompt = e; });
  addEventListener('appinstalled', () => { game.installPrompt = null; });
  try { await Promise.race([document.fonts.load(`20px ${FONT}`), new Promise((r) => setTimeout(r, 2500))]); } catch { /* fall back to a system font */ }
  applySettings(); resize();
  new ResizeObserver(resize).observe(document.getElementById('stage')); new ResizeObserver(fit).observe(document.body);
  // The system bars can slide in after the page has loaded, or while the app was away
  for (const [t, n] of [[window, 'resize'], [window, 'orientationchange'], [window, 'pageshow'], [window, 'fit'], [document, 'visibilitychange'], [window.visualViewport, 'resize'], [window.visualViewport, 'scroll']]) t?.addEventListener(n, fit);
  for (const ms of [100, 400, 1200, 3000]) setTimeout(fit, ms);
  setScene(new Title());
  last = performance.now(); requestAnimationFrame(frame);
  if (new URLSearchParams(location.search).has('debug')) globalThis.__qh = { game, view, talking, audioInfo, currentList, padMode };
  if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname) || new URLSearchParams(location.search).has('sw')) {
    // A new version takes over on the title screen, never in the middle of a game.
    // Phones keep an app asleep for days, so it looks for one every time it wakes, not only when it's opened.
    const sw = navigator.serviceWorker, had = !!sw?.controller; let look = () => {};
    sw?.addEventListener('controllerchange', () => { game.stale = had; });
    sw?.register('sw.js').then((r) => { const watch = (w) => w?.addEventListener('statechange', () => { game.updating = w.state === 'installing'; }); r.addEventListener('updatefound', () => { game.updating = had; watch(r.installing); }); look = () => r.update().catch(() => { /* no signal: next time */ }); }).catch(() => { /* offline support is optional */ });
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; const W = game.scene; if (game.stale && W instanceof World && !W.busy && !game.trans && !talking() && W.p) { W.checkpoint(); renew(); } else look(); });
  }
}
boot();
