// All input. The whole screen is the control: taps, drags and paper cards drawn in the scene.
import { view } from './gfx.js';
import { unlock, sfx } from './audio.js';

let cv, mode = 'none', list = null, serial = 0;
let onPress = () => {}, onDrag = () => {}, onTap = () => {};
const keys = new Set();
/** While a name is being written, letters are letters. fn(key) returns true if it used it. */
let typing = null;
export const setTyping = (fn) => { typing = fn; };
/** The finger that is down: start, current and an anchor that trails behind it (logical units). */
let g = null;
const TAP = 5, FULL = 20;

export const padMode = () => mode;
export const setPress = (fn) => { onPress = fn; };
export const setDrag = (fn) => { onDrag = fn; };
export const setTap = (fn) => { onTap = fn; };
export const currentList = () => list;
export const walkStick = () => (g && g.walk ? g : null);
export const slowHeld = () => keys.has('b');

/** Walking direction from a drag (analogue) or arrow keys. */
export function dir() {
  if (g?.walk) {
    const x = g.x - g.ax, y = g.y - g.ay, m = Math.hypot(x, y);
    if (m < 3) return { x: 0, y: 0 };
    const p = Math.min(1, 0.35 + (m / FULL) * 0.65);
    return { x: (x / m) * p, y: (y / m) * p };
  }
  const x = +keys.has('right') - +keys.has('left'), y = +keys.has('down') - +keys.has('up'), m = Math.hypot(x, y) || 1;
  return { x: x / m, y: y / m };
}
export function releaseAll() { keys.clear(); if (g) g.dead = true, g.walk = false; }

const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', z: 'a', Enter: 'a', ' ': 'a', x: 'b', Shift: 'b', Escape: 'b' };
const at = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * view.W, ((e.clientY - r.top) / r.height) * view.H]; };

export function initTouch(canvas) {
  cv = canvas;
  cv.addEventListener('pointerdown', (e) => {
    unlock(); e.preventDefault();
    // A first finger going down means none are held, so anything still remembered was lost by the browser.
    if (g && (!e.isPrimary || e.pointerId === g.id && e.pointerType === 'mouse')) return;
    const [x, y] = at(e); keyboard = false;
    g = { id: e.pointerId, x, y, sx: x, sy: y, ax: x, ay: y, t: performance.now(), n: serial, dead: false, walk: false, kind: e.pointerType };
    try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    if (mode === 'tap' || mode === 'talk') { g.dead = true; onPress('a'); } else if (mode === 'dodge') onDrag('start', x, y, e.pointerType); else if (mode === 'rub') onDrag('rub', x, y, true);
    else if (list) list.down = hit(x, y);
  });
  cv.addEventListener('pointermove', (e) => {
    if (g?.id !== e.pointerId) return;
    const [x, y] = at(e), dx = x - g.x, dy = y - g.y; g.x = x; g.y = y;
    if (g.dead) return;
    if (mode === 'dodge') { onDrag('move', dx, dy); return; }
    if (mode === 'rub') { onDrag('rub', x, y); return; }
    if (mode === 'world') {
      if (!g.walk && Math.hypot(x - g.sx, y - g.sy) > TAP) { g.walk = true; onDrag('walk'); }
      const m = Math.hypot(x - g.ax, y - g.ay); // the anchor follows, so turning round is instant
      if (m > FULL * 1.3) { const k = 1 - (FULL * 1.3) / m; g.ax += (x - g.ax) * k; g.ay += (y - g.ay) * k; }
    }
  });
  const up = (e) => {
    if (g?.id !== e.pointerId) return;
    unlock(); const q = g; g = null;
    const down = list?.down; if (list) list.down = -1;
    if (q.dead || e.type === 'pointercancel' || q.n !== serial) return;
    if (list) { const i = hit(q.x, q.y); if (i === down) i >= 0 ? pickCard(i) : list.cancel && Math.hypot(q.x - q.sx, q.y - q.sy) < TAP * 2 && !list.fixed && outside(q.y) && cancel(); return; }
    if (mode === 'world' && !q.walk) onTap(q.x, q.y);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('keydown', (e) => {
    if (typing && !e.ctrlKey && !e.metaKey && !e.altKey && typing(e.key)) { e.preventDefault(); return; }
    const k = KEYMAP[e.key]; if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault(); unlock(); if (e.repeat) return;
    keyboard = true; keys.add(k); if (list) navigate(k); else onPress(k);
  });
  addEventListener('keyup', (e) => keys.delete(KEYMAP[e.key]));
  addEventListener('blur', releaseAll);
  for (const t of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(t, (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
}

/* ---------- Things to choose ---------- */
let keyboard = false;
export const showFocus = () => keyboard;
function hit(x, y) {
  const slop = 3; let best = -1, bd = 1e9;
  list.items.forEach((it, i) => {
    for (const r of it.rects || []) {
      if (x < r[0] - slop || x > r[0] + r[2] + slop || y < r[1] - slop || y > r[1] + r[3] + slop) continue;
      const d = Math.hypot(x - r[0] - r[2] / 2, y - r[1] - r[3] / 2); if (d < bd) { bd = d; best = i; }
    }
  });
  return best;
}
const outside = (y) => y < Math.min(...list.items.flatMap((i) => (i.rects || []).map((r) => r[1]))) - 4;
const settled = () => performance.now() - list.at > 160; // ignore a tap meant for the screen before
function pickCard(i) {
  const it = list.items[i]; if (!it || !settled()) return;
  if (it.disabled) { sfx('back'); it.nudge = 1; return; }
  sfx('click'); list.done(it.id);
}
function cancel() { if (settled()) { sfx('back'); list.done(null); } }
function navigate(k) {
  const n = list.items.length, c = list.cols;
  if (k === 'a') return pickCard(list.i);
  if (k === 'b') return list.cancel ? cancel() : undefined;
  list.i = Math.max(0, Math.min(n - 1, list.i + { left: -1, right: 1, up: -c, down: c }[k])); sfx('tick');
}
/** none, world, tap (press anywhere), dodge, list (paper cards) or battle (things in the scene). */
export function showPad(next, data = {}) {
  serial++; keys.clear(); if (g) { g.dead = next !== 'dodge'; g.walk = false; }
  mode = next; list = null;
  if (next === 'list' || next === 'battle') list = { items: data.items, cols: data.cols || 1, title: data.title, inNote: data.inNote, i: Math.max(0, data.items.findIndex((x) => x.id === data.start)), done: data.done, cancel: data.cancel, fixed: next === 'battle', at: performance.now(), down: -1 };
}
