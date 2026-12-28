// The quiet hints drawn over the world: what can be looked at, where a tap is taking you, which way is out. All of it waits until you're close.
import { view, panel, clamp, INK } from './gfx.js';

const PEOPLE = /^(sis|dot|gerald|folk|foe-|steep|level|grandpa|flamingo|streetlamp|basket)/;
export const isPerson = (e) => !!e.who || PEOPLE.test(e.art || '');
/** A way out: a strip you walk into that isn't somebody or something. */
export const isExit = (e) => !!e.touch && (e.exit ?? (!e.art && !!(e.x || e.y)));
const pen = (c, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); };

export const PICS = {
  check(c, x, y) { c.globalAlpha = 0.8; panel(c, x - 7, y - 6, 14, 12, '#8d8899', '#c3bfca'); pen(c, 1.5, '#6b6678'); c.moveTo(x - 3.2, y); c.lineTo(x - 0.8, y + 2.3); c.lineTo(x + 3.4, y - 2.8); c.stroke(); c.globalAlpha = 1; },
  star(c, x, y, t) {
    const k = 1 + Math.sin(t * 3) * 0.09, g = c.createRadialGradient(x, y, 1, x, y, 17); g.addColorStop(0, '#ffe58aaa'); g.addColorStop(1, '#ffe58a00'); c.fillStyle = g; c.fillRect(x - 17, y - 17, 34, 34);
    pen(c, 2.8, INK); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = (i % 2 ? 3.7 : 8.2) * k; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.stroke(); c.fillStyle = '#ffd13d'; c.fill();
  },
};
/** A pencil twinkle: four short strokes that grow and go. */
export function glint(c, x, y, t, col = '#fff0b0') {
  const k = view.still ? 0.8 : Math.max(0, Math.sin(t * 2.1 + x * 0.7)) ** 2; if (k < 0.04) return; c.globalAlpha = Math.min(1, k * 1.4);
  for (const [w, q] of [[2.6, INK], [1.3, col]]) { pen(c, w, q); const r = 2 + 4.4 * k; c.moveTo(x, y - r); c.lineTo(x, y + r); c.moveTo(x - r * 0.75, y); c.lineTo(x + r * 0.75, y); c.stroke(); } c.globalAlpha = 1;
}

/** Marks step to one side rather than sit on the hero. */
const aside = (W, x, y) => { const p = W.p; if (Math.abs(x - p.x) > 17 || y < p.y - 40 || y > p.y + 8) return x; const side = p.x - W.cam.x > view.W - 40 ? -1 : p.x - W.cam.x < 40 ? 1 : x < p.x ? -1 : 1; return p.x + side * 23; };

/** What each thing still has for you. The story's star shows from across the street. Anything unheard gives off a glint once you're near, and a check means that's all of it. */
export function drawMarks(c, W) {
  const p = W.p, t = view.still ? 0 : W.t, all = [];
  for (const e of W.ents) { const m = W.markOf(e); if (m && m !== 'rest') all.push([e, m, Math.hypot(e.x - p.x, e.y - p.y)]); }
  W.closest = all.filter(([, m, d]) => m !== 'done' && d < 44).sort((a, b) => a[2] - b[2])[0]?.[0] || null;
  for (const [e, m, d] of all) {
    if (d > (m === 'star' ? 999 : m === 'done' ? 40 : 72)) continue;
    const tall = e.tall || 30, sy = e.y - W.cam.y, top = sy > view.st + 24 ? W.cam.y + view.st + (W.banner > 0 && Math.abs(e.x - W.cam.x - view.W / 2) < 66 ? 36 : 14) : -1e9; // never under the notch
    if (m === 'star' || m === 'done') { const y = Math.max(e.y - tall - 9 + (m === 'done' ? 0 : Math.sin(t * 4 + e.x) * 1.4), top), x = aside(W, e.x, y); if (m === 'star') PICS.star(c, x, y, t); else PICS.check(c, x, y); } else if (isPerson(e)) glint(c, e.x + 9, Math.max(e.y - tall - 3, top), W.t + e.y); else glint(c, e.x + 4, e.y - tall * 0.62, W.t + e.y);
  }
}
/** Where a tap is taking you, for as long as it takes to get there. */
export function drawGoal(c, W) {
  const g = W.goal, r = W.ring;
  if (g?.path.length) { const [x, y] = g.e ? [g.e.x, g.e.y] : g.end, k = view.still ? 1 : 1 + Math.sin(W.t * 6) * 0.12; for (const [w, col, a] of [[3, INK, 0.35], [1.5, '#ffe58a', 0.9]]) { c.globalAlpha = a; pen(c, w, col); c.ellipse(x, y, (g.e ? 12 : 7) * k, (g.e ? 5 : 3.6) * k, 0, 0.3, 6.3); c.stroke(); } c.globalAlpha = 1; }
  if (r && r.t < 1) { c.globalAlpha = 1 - r.t; pen(c, 1.6, '#ffe58a'); c.ellipse(r.x, r.y, 3 + r.t * 11, 2 + r.t * 7, 0.2, 0, 7); c.stroke(); if (r.t < 0.5) { pen(c, 1.2, '#fff6dc'); c.ellipse(r.x, r.y, 1 + r.t * 9, 1 + r.t * 5.5, 0.2, 0, 7); c.stroke(); } c.globalAlpha = 1; }
}
/** Stand still near a way out and the ground warms up in front of it, with a few steps pointing there. */
export function drawExits(c, W) {
  const p = W.p, a = Math.min(1, Math.max(0, (W.rest || 0) - 0.45) * 2.2); if (!a) return;
  for (const e of W.ents) {
    if (!isExit(e)) continue; const [x0, y0, x1, y1] = e.touch, x = clamp(p.x, x0, x1), y = clamp(p.y, y0, y1), d = Math.hypot(x - p.x, y - p.y); if (d > 62) continue;
    const wide = x1 - x0 > y1 - y0, dx = wide ? 0 : Math.sign((x0 + x1) / 2 - p.x), dy = wide ? Math.sign((y0 + y1) / 2 - p.y) : 0, mx = wide ? clamp(p.x, x0 + 14, x1 - 14) : x, my = wide ? y : clamp(p.y, y0 + 14, y1 - 14);
    const g = c.createRadialGradient(mx, my, 2, mx, my, 36); g.addColorStop(0, '#ffd98a88'); g.addColorStop(1, '#ffd98a00'); c.globalAlpha = a * (view.still ? 0.8 : 0.7 + 0.25 * Math.sin(W.t * 2.4)); c.fillStyle = g; c.fillRect(mx - 36, my - 36, 72, 72);
    for (let i = 0; i < 3; i++) { const off = 5 + (2 - i) * 9, ax = mx - dx * off, ay = my - dy * off; if (Math.hypot(ax - p.x, ay - p.y) < 9) continue; c.globalAlpha = a * (view.still ? 0.8 : 0.3 + 0.7 * Math.max(0, Math.sin(W.t * 4 - i * 1.1))); for (const [w, col] of [[3.6, INK], [1.8, '#ffe9a8']]) { pen(c, w, col); c.moveTo(ax - dx * 2.4 - dy * 4.4, ay - dy * 2.4 - dx * 4.4); c.lineTo(ax + dx * 2.4, ay + dy * 2.4); c.lineTo(ax - dx * 2.4 + dy * 4.4, ay - dy * 2.4 + dx * 4.4); c.stroke(); } }
    c.globalAlpha = 1;
  }
}
