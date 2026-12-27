// The coloured-pencil renderer: hatched fills, wobbly outlines and paper grain, cached as sprites.
import { fill } from './names.js';
export const INK = '#1a1824';
export const PAPER = '#f3ead8';
export const FONT = '"Patrick Hand", "Chalkboard SE", "Comic Sans MS", cursive';
export const MOOD = {
  neutral: { name: 'Steady', color: '#b9b2d6', a: '#1c1a2b', b: '#4a4470' },
  focused: { name: 'Focused', deep: 'Locked In', color: '#74c4f0', a: '#14203a', b: '#33699a' },
  rattled: { name: 'Rattled', deep: 'Frantic', color: '#ff9072', a: '#2e1626', b: '#a04453' },
  mellow: { name: 'Mellow', deep: 'Drifting', color: '#93dd9c', a: '#122a2b', b: '#338074' },
};
/** The canvas in logical units. k = device pixels per unit, css = CSS pixels per unit, st/sb = safe areas top and bottom. */
export const view = { W: 195, H: 253, k: 2, css: 2, st: 0, sb: 0, still: false };

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const strHash = (s) => { let h = 7; for (const ch of s) h = (Math.imul(h, 31) + ch.charCodeAt(0)) | 0; return h >>> 0; };
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join('');
};
export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return c;
}

/* ---------- Paper grain ---------- */
const grains = {};
function grain(color, density, alpha) {
  const key = color + density + alpha;
  if (grains[key]) return grains[key];
  const g = canvas(160, 160), c = g.getContext('2d'), r = rng(99);
  c.fillStyle = color;
  for (let i = 0; i < density; i++) {
    c.globalAlpha = alpha * (0.4 + r() * 0.6);
    c.fillRect(r() * 160, r() * 160, 1 + r() * 1.6, 1 + r());
  }
  return (grains[key] = g);
}
export function paperGrain(c, w, h, alpha = 0.3) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = c.createPattern(grain('#120f1c', 2600, 0.3), 'repeat'); c.globalAlpha = alpha; c.fillRect(0, 0, w, h);
  c.fillStyle = c.createPattern(grain('#fff6e2', 2200, 0.3), 'repeat'); c.fillRect(0, 0, w, h);
  c.restore();
}

/* ---------- The pencil ---------- */
export class Pencil {
  constructor(c, seed = 1) { this.c = c; this.r = rng(seed); c.lineCap = 'round'; c.lineJoin = 'round'; }
  j(a) { return (this.r() - 0.5) * 2 * a; }

  /** Build a wobbly Path2D. smooth = curve through the points, otherwise straight edges. */
  path(pts, { smooth = true, closed = true, wob = 0.3 } = {}) {
    const out = [], n = pts.length, segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p1 = pts[i], p2 = pts[(i + 1) % n];
      const p0 = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)];
      const p3 = closed ? pts[(i + 2) % n] : pts[Math.min(n - 1, i + 2)];
      const steps = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / (smooth ? 2.2 : 7)));
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        let x, y;
        if (smooth) {
          const f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
          x = f(p0[0], p1[0], p2[0], p3[0]); y = f(p0[1], p1[1], p2[1], p3[1]);
        } else { x = lerp(p1[0], p2[0], t); y = lerp(p1[1], p2[1], t); }
        out.push([x + this.j(wob), y + this.j(wob)]);
      }
    }
    if (!closed) out.push(pts[n - 1]);
    const p = new Path2D();
    out.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    if (closed) p.closePath();
    return p;
  }
  bounds(pts) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }
  /** Diagonal pencil strokes across a rectangle (clip first). */
  hatch(x0, y0, x1, y1, color, { gap = 1.3, w = 0.9, alpha = 0.5, angle = -0.95 } = {}) {
    if (this.bare) return; // an outline waiting to be coloured in
    const c = this.c, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const R = Math.hypot(x1 - x0, y1 - y0) / 2 + 1, dx = Math.cos(angle), dy = Math.sin(angle);
    c.strokeStyle = color;
    for (let o = -R; o < R; o += gap * (0.7 + this.r() * 0.6)) {
      c.globalAlpha = alpha * (0.55 + this.r() * 0.45); c.lineWidth = w * (0.7 + this.r() * 0.6);
      const ox = cx - dy * o, oy = cy + dx * o, b = this.j(gap);
      c.beginPath();
      c.moveTo(ox - dx * R, oy - dy * R);
      c.quadraticCurveTo(ox + b, oy + b, ox + dx * R, oy + dy * R);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  /** Colour laid down in separate strokes that follow the form: along long things, around round ones, warm where the light lands and cool where it doesn't. Clip first. */
  lay(x0, y0, x1, y1, color, { gap = 1.3, angle, alpha = 0.6, shade = 0.45, light, len, spread = 0.17, cover = 1.5 } = {}) {
    if (this.bare) return;
    const c = this.c, W = x1 - x0, H = y1 - y0, N = 8, bins = Array.from({ length: N }, () => new Path2D()), wd = clamp(gap * 0.6, 0.5, 1.7);
    const slim = Math.max(W, H) / Math.max(0.1, Math.min(W, H)), a0 = angle ?? (slim > 2.4 ? (W > H ? 0.03 : 1.53) : -0.95) + this.j(0.12), bend = angle != null || slim > 2.4 ? 0.12 : 0.75;
    const L0 = len || clamp(Math.min(W, H) * 0.6, 1.8, 9 + gap), k = shade / 0.45, f = light || ((u, v) => 0.6 + k * (0.27 - u * 0.24 - v * 0.38 - (u > 0.8 && v > 0.5 ? 0.1 : 0))), n = Math.min(26000, W * H * alpha * cover / (L0 * wd));
    for (let i = 0; i < n; i++) {
      const u = this.r(), v = this.r(), x = x0 + u * W, y = y0 + v * H, l = clamp(f(u, v, x, y) + this.j(spread), 0, 0.999), a = a0 + (u + v - 1) * bend + this.j(0.13), L = L0 * (0.55 + this.r() * 0.9), dx = Math.cos(a) * L / 2, dy = Math.sin(a) * L / 2, b = bins[Math.floor(l * N)];
      b.moveTo(x - dx, y - dy); b.quadraticCurveTo(x + this.j(L * 0.07), y + this.j(L * 0.07), x + dx, y + dy);
    }
    bins.forEach((b, i) => { const l = i / (N - 1); c.strokeStyle = l < 0.55 ? mix(color, '#2f2560', (0.55 - l) * 1.15) : mix(color, '#ffe6b0', (l - 0.55) * 0.95); c.globalAlpha = 0.6; c.lineWidth = wd * (l < 0.3 ? 1.15 : 1); c.stroke(b); });
    c.globalAlpha = 1;
  }
  shape(pts, color, o = {}) {
    const { edge = INK, ew = 0.8, shade = 0.45, gap = 1.3, base = 0.28, paper = PAPER, hatch = 0.6 } = o;
    const c = this.c, p = this.path(pts, o), [x0, y0, x1, y1] = this.bounds(pts);
    if (color) {
      c.save(); c.clip(p);
      c.fillStyle = this.bare ? PAPER : mix(color, paper, base); c.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
      if (hatch) this.lay(x0, y0, x1, y1, color, { gap, angle: o.angle, alpha: hatch, shade });
      c.restore();
    }
    if (edge && this.bare) { c.strokeStyle = '#8f8794'; c.lineWidth = Math.min(ew, 0.8); c.globalAlpha = 0.75; c.stroke(p); c.globalAlpha = 1; } else if (edge) {
      // Outlines carry a little of the colour they hold, and press harder on the side away from the light
      c.strokeStyle = edge === INK && color ? mix(color, INK, 0.84) : edge; c.lineWidth = ew * 0.82; c.globalAlpha = 0.92; c.stroke(p);
      if (ew >= 0.5) { c.save(); c.translate(ew * 0.34, ew * 0.42); c.globalAlpha = 0.62; c.lineWidth = ew * 0.72; c.stroke(p); c.restore(); }
      c.globalAlpha = 1;
    }
  }
  oval(x, y, rx, ry, color, o = {}) {
    const n = Math.max(7, Math.round((rx + ry) / 1.6)), pts = [];
    for (let i = 0; i < n; i++) pts.push([x + Math.cos((i / n) * 6.2832) * rx, y + Math.sin((i / n) * 6.2832) * ry]);
    this.shape(pts, color, o);
  }
  rect(x, y, w, h, color, o = {}) { this.shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], color, { smooth: false, ...o }); }
  poly(pts, color, o = {}) { this.shape(pts, color, { smooth: false, ...o }); }
  line(pts, color = INK, w = 0.8, o = {}) {
    const c = this.c;
    c.strokeStyle = this.bare ? '#8f8794' : color; c.lineWidth = this.bare ? Math.min(w, 0.8) : w; c.globalAlpha = (o.alpha ?? 0.92) * (this.bare ? 0.7 : 1);
    c.stroke(this.path(pts, { closed: false, wob: 0.2, ...o }));
    c.globalAlpha = 1;
  }
  dot(x, y, r, color = INK) { const c = this.c; c.fillStyle = this.bare ? '#b3abb4' : color; c.beginPath(); c.arc(x + this.j(0.08), y + this.j(0.08), r, 0, 7); c.fill(); }
  scribble(x, y, w, h, color, o = {}) {
    const c = this.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    this.hatch(x, y, x + w, y + h, color, o); c.restore();
  }
  text(s, x, y, color, size) { drawText(this.c, s, x, y, color, size, 'center'); }
}

/* ---------- Sprite cache ---------- */
const defs = new Map();
let cache = new Map();
export const clearArt = () => { cache = new Map(); };
/** box = [x, y, w, h] around the origin. boil = how many redrawn variants shimmer. */
/** People, the cat and everybody you fight: a firmer outline and light from one side, so they stand off the page. */
const FIGURES = new Set(['me', 'crouton', 'sis', 'dot', 'gerald', 'folk', 'grandpa']);
export const defBox = (name) => defs.get(name).box;
function figure(cv, k) {
  const out = canvas(cv.width, cv.height), c = out.getContext('2d'), flat = canvas(cv.width, cv.height), f = flat.getContext('2d');
  f.drawImage(cv, 0, 0); f.globalCompositeOperation = 'source-in'; f.fillStyle = INK; f.fillRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < 10; i++) c.drawImage(flat, Math.cos(i * 0.628) * k * 0.42 + k * 0.1, Math.sin(i * 0.628) * k * 0.42 + k * 0.12);
  c.drawImage(cv, 0, 0);
  // The light only touches colour, never the ink: a wash cut to the figure's shape, laid on softly
  f.globalCompositeOperation = 'source-in'; const g = f.createLinearGradient(cv.width * 0.14, 0, cv.width * 0.86, cv.height * 0.12); g.addColorStop(0, '#fff0ccb0'); g.addColorStop(0.48, '#fff0cc30'); g.addColorStop(0.6, '#2a1f5200'); g.addColorStop(1, '#2a1f5290'); f.fillStyle = g; f.fillRect(0, 0, cv.width, cv.height);
  c.globalCompositeOperation = 'soft-light'; c.drawImage(flat, 0, 0);
  return out;
}
export function defineArt(name, box, draw, boil = 1) { defs.set(name, { box, draw, boil }); }
/** q = extra resolution for drawings shown larger than life. */
export function art(name, arg = '', variant = 0, q = 1) {
  const key = `${name}|${arg}|${variant}|${q}`;
  let cv = cache.get(key);
  if (!cv) {
    const d = defs.get(name);
    if (!d) throw new Error('No art called ' + name);
    const [x, y, w, h] = d.box, k = Math.min(9, view.k * q);
    cv = canvas(w * k, h * k);
    const c = cv.getContext('2d');
    c.scale(k, k); c.translate(-x, -y);
    d.draw(new Pencil(c, strHash(name) + variant * 977 + 3), arg);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.55;
    c.fillStyle = c.createPattern(grain('#fff6e2', 2200, 0.3), 'repeat'); c.fillRect(0, 0, cv.width, cv.height);
    if (FIGURES.has(name) || name.startsWith('foe-')) cv = figure(cv, k);
    cache.set(key, cv);
  }
  return cv;
}
/** Draw a sprite's strokes straight onto a page, at any size. */
export function stamp(p, name, x, y, s = 1, arg = '', flip = false, rot = 0) { const c = p.c; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(flip ? -s : s, s); defs.get(name).draw(p, arg); c.restore(); }
export let boilT = 0;
export const tickBoil = (dt) => { boilT += dt; };
export function put(c, name, x, y, { arg = '', flip = false, rot = 0, sx = 1, sy = 1, alpha = 1, q = 1 } = {}) {
  const d = defs.get(name);
  const v = d.boil > 1 && !view.still ? Math.floor(boilT * 4.5 + (strHash(name) % 3)) % d.boil : 0;
  const img = art(name, arg, v, q), [bx, by, w, h] = d.box;
  c.save(); c.translate(x, y);
  if (rot) c.rotate(rot);
  if (flip || sx !== 1 || sy !== 1) c.scale(flip ? -sx : sx, sy);
  if (alpha !== 1) c.globalAlpha *= clamp(alpha, 0, 1);
  c.drawImage(img, bx, by, w, h);
  c.restore();
}

/* ---------- Text, panels, meters ---------- */
export function setFont(c, size = 11.5) { c.font = `${size}px ${FONT}`; }
export function drawText(c, s, x, y, color = INK, size = 11.5, align = 'left') {
  setFont(c, size); c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = color;
  c.fillText(fill(s), x, y + size * 0.8);
}
export function textWidth(c, s, size = 11.5) { setFont(c, size); return c.measureText(fill(s)).width; }
export function wrapText(c, s, maxW, size = 11.5) {
  setFont(c, size);
  const out = [];
  for (const para of fill(String(s)).split('\n')) {
    let row = '';
    for (const word of para.split(' ')) {
      const next = row ? row + ' ' + word : word;
      if (row && c.measureText(next).width > maxW) { out.push(row); row = word; } else row = next;
    }
    out.push(row);
  }
  return out;
}
/** A scrap of notebook paper. Cached by size. */
let panelCache = new Map(), panelK = 0;
export function panel(c, x, y, w, h, border = '#8f86b8', fill = PAPER, ruled = false) {
  if (panelK !== view.k) { panelCache = new Map(); panelK = view.k; }
  w = Math.round(w); h = Math.round(h);
  const key = [w, h, border, fill, ruled].join();
  let cv = panelCache.get(key);
  if (!cv) {
    if (panelCache.size > 60) panelCache.clear();
    const k = view.k;
    cv = canvas((w + 4) * k, (h + 4) * k);
    const pc = cv.getContext('2d'); pc.scale(k, k); pc.translate(2, 2);
    const p = new Pencil(pc, strHash(key));
    p.rect(0, 0, w, h, fill, { edge: null, shade: 0, hatch: 0.35, gap: 2.2, base: 0, wob: 0.4 });
    if (ruled) for (let ly = 17; ly < h - 5; ly += 12) p.line([[6, ly], [w - 6, ly]], '#8fa9cf', 0.4, { alpha: 0.5, smooth: false });
    p.line([[2, 2], [w - 2, 2], [w - 2, h - 2], [2, h - 2], [2, 2]], border, 1.7, { smooth: false, wob: 0.45 });
    p.line([[1, 1], [w - 1, 1], [w - 1, h - 1], [1, h - 1], [1, 1]], INK, 0.7, { smooth: false, wob: 0.35 });
    panelCache.set(key, cv);
  }
  c.drawImage(cv, x - 2, y - 2, w + 4, h + 4);
}
export function meter(c, x, y, w, h, frac, color, back = '#2d2942') {
  c.fillStyle = INK; c.fillRect(x - 0.8, y - 0.8, w + 1.6, h + 1.6);
  c.fillStyle = back; c.fillRect(x, y, w, h);
  const f = w * clamp(frac, 0, 1);
  if (f <= 0) return;
  c.save(); c.beginPath(); c.rect(x, y, f, h); c.clip();
  c.fillStyle = color; c.fillRect(x, y, f, h);
  c.strokeStyle = mix(color, INK, 0.35); c.lineWidth = 0.6; c.globalAlpha = 0.6; c.beginPath();
  for (let i = -h; i < w; i += 2.4) { c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); }
  c.stroke(); c.restore();
}
