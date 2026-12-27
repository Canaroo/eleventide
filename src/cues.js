// The quiet hints drawn over the world: what can be looked at, where a tap is taking you, which way is out. All of it waits until you're close.
import { view, drawText, panel, clamp, INK } from './gfx.js';

const PEOPLE = /^(sis|dot|gerald|folk|foe-|steep|level|grandpa|flamingo|streetlamp|basket)/;
export const isPerson = (e) => !!e.who || PEOPLE.test(e.art || '');
/** A way out: a strip you walk into that isn't somebody or something. */
export const isExit = (e) => !!e.touch && (e.exit ?? (!e.art && !!(e.x || e.y)));
const pen = (c, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); };

const dots = (c, x, y, n = 3) => { c.fillStyle = INK; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + (i - (n - 1) / 2) * 3.2, y, 1, 0, 7); c.fill(); } };
export const PICS = {
  bubble(c, x, y, col, more) { pen(c, 1.1, INK); c.ellipse(x, y - 1, 8.4, 5.8, 0, 2.2, 8); c.lineTo(x - 3.4, y + 8.2); c.closePath(); c.fillStyle = '#fffaf0'; c.fill(); c.stroke(); if (more) drawText(c, '?', x, y - 7.6, col, 11, 'center'); else dots(c, x, y - 1); },
  eye(c, x, y, col) { panel(c, x - 9.5, y - 7, 19, 13.5, col, '#fffaf0'); pen(c, 1.3, INK); c.moveTo(x - 6.2, y); c.quadraticCurveTo(x, y - 6.6, x + 6.2, y); c.quadraticCurveTo(x, y + 5.8, x - 6.2, y); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x, y - 0.3, 2.3, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x, y - 0.3, 1.1, 0, 7); c.fill(); },
  door(c, x, y, col) { panel(c, x - 7, y - 7, 14, 13.5, col, '#fffaf0'); pen(c, 1.7, INK); c.moveTo(x, y + 3.4); c.lineTo(x, y - 3.4); c.moveTo(x - 3, y - 0.8); c.lineTo(x, y - 3.8); c.lineTo(x + 3, y - 0.8); c.stroke(); },
  check(c, x, y) { c.globalAlpha = 0.8; panel(c, x - 7, y - 6, 14, 12, '#8d8899', '#c3bfca'); pen(c, 1.5, '#6b6678'); c.moveTo(x - 3.2, y); c.lineTo(x - 0.8, y + 2.3); c.lineTo(x + 3.4, y - 2.8); c.stroke(); c.globalAlpha = 1; },
  heart(c, x, y) { panel(c, x - 7, y - 6, 14, 12, '#4f9a57', '#fffaf0'); c.fillStyle = '#e0604c'; c.beginPath(); c.moveTo(x, y + 3.4); c.bezierCurveTo(x - 6.5, y - 1, x - 3, y - 5.2, x, y - 2); c.bezierCurveTo(x + 3, y - 5.2, x + 6.5, y - 1, x, y + 3.4); c.fill(); },
  star(c, x, y, t) {
    const k = 1 + Math.sin(t * 3) * 0.09, g = c.createRadialGradient(x, y, 1, x, y, 17); g.addColorStop(0, '#ffe58aaa'); g.addColorStop(1, '#ffe58a00'); c.fillStyle = g; c.fillRect(x - 17, y - 17, 34, 34);
    pen(c, 2.8, INK); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = (i % 2 ? 3.7 : 8.2) * k; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.stroke(); c.fillStyle = '#ffd13d'; c.fill();
  },
  paw(c, x, y) { panel(c, x - 7.5, y - 7, 15, 14, '#8b8a9c', '#fffaf0'); c.fillStyle = '#6b6678'; c.beginPath(); c.ellipse(x, y + 2.2, 3.2, 2.6, 0, 0, 7); c.fill(); for (const [a, b] of [[-3.9, -0.9], [-1.5, -3.4], [1.5, -3.4], [3.9, -0.9]]) { c.beginPath(); c.ellipse(x + a, y + b, 1.15, 1.5, 0, 0, 7); c.fill(); } },
};
/** A pencil twinkle: four short strokes that grow and go. */
export function glint(c, x, y, t, col = '#fff0b0') {
  const k = view.still ? 0.8 : Math.max(0, Math.sin(t * 2.1 + x * 0.7)) ** 2; if (k < 0.04) return; c.globalAlpha = Math.min(1, k * 1.4);
  for (const [w, q] of [[2.6, INK], [1.3, col]]) { pen(c, w, q); const r = 2 + 4.4 * k; c.moveTo(x, y - r); c.lineTo(x, y + r); c.moveTo(x - r * 0.75, y); c.lineTo(x + r * 0.75, y); c.stroke(); } c.globalAlpha = 1;
}

/** Marks step to one side rather than sit on the hero. */
const aside = (W, x, y) => { const p = W.p; if (Math.abs(x - p.x) > 17 || y < p.y - 40 || y > p.y + 8) return x; const side = p.x - W.cam.x > view.W - 40 ? -1 : p.x - W.cam.x < 40 ? 1 : x < p.x ? -1 : 1; return p.x + side * 23; };

/** What each thing still has for you. The story's star shows from across the street; everything else waits until you're near, and only the nearest says more than a glint. */
export function drawMarks(c, W) {
  const p = W.p, t = view.still ? 0 : W.t, all = [], put2 = [];
  for (const e of W.ents) { const m = W.markOf(e); if (m) all.push([e, m, Math.hypot(e.x - p.x, e.y - p.y)]); }
  const first = W.closest = all.filter(([, m, d]) => m !== 'done' && d < 44).sort((a, b) => a[2] - b[2])[0]?.[0] || null;
  for (const [e, m, d] of all) {
    if (d > (m === 'star' ? 999 : m === 'done' ? 40 : 66)) continue;
    let x = e.x; const sy = e.y - W.cam.y, top = sy > view.st + 24 ? W.cam.y + view.st + (W.banner > 0 && Math.abs(x - W.cam.x - view.W / 2) < 66 ? 36 : 14) : -1e9, y = Math.max(e.y - (e.tall || 30) - 9 + (m === 'done' ? 0 : Math.sin(t * 4 + e.x) * 1.4), top); // never under the notch
    x = aside(W, x, y);
    if (m === 'star' || (m !== 'done' && isPerson(e))) { for (let i = 0; i < 3 && put2.some(([a, b]) => Math.abs(a - x) < 16 && Math.abs(b - y) < 17); i++) x += x < p.x ? -17 : 17; put2.push([x, y]); } // two people, two marks, side by side
    if (m === 'star') PICS.star(c, x, y, t); else if (m === 'done') PICS.check(c, x, y); else if (m === 'rest') PICS.heart(c, x, y);
    else if (isPerson(e)) PICS.bubble(c, x, y, '#2fa79c', m === 'more'); else if (e.door) PICS.door(c, x, y, '#d9a21f'); else if (m === 'more') PICS.eye(c, x, y, '#2fa79c'); // there's a second look in it
    else if (e === first && d < 36) PICS.eye(c, x, y, '#d9a21f'); else glint(c, x + 4, e.y - (e.tall || 30) * 0.62, W.t + e.y);
  }
  // Crouton only advertises when there's nothing better to do
  const k = W.cat; if (W.catAct || (!first && W.pal == null && W.hasCat && k.idle > 1.6 && k.idle < 8 && Math.hypot(k.x - p.x, k.y - p.y) < 34)) { const y = Math.max(k.y - 30 + Math.sin(t * 3) * 1.2, W.cam.y + view.st + 14); PICS.paw(c, aside(W, k.x, y), y); }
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
