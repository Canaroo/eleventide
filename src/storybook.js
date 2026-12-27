// Storybook depth: blended skies, far layers that drift, shadows that fall away from the light, and dark things close to the eye.
import { view, canvas, Pencil, defineArt, art, defBox, mix, rng, INK, clamp } from './gfx.js';

/** A sky with no stripes in it: one long gradient, then layers of soft strokes that follow it. stops = [[0..1, colour], ...] */
export function wash(p, x, y, w, h, stops, { angle = -0.35, stars = 0, starTo = 0.6 } = {}) {
  const c = p.c, g = c.createLinearGradient(0, y, 0, y + h); for (const [k, q] of stops) g.addColorStop(k, q);
  c.fillStyle = g; c.fillRect(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const at = (t) => { let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++; const [a, q] = stops[i], [b, s] = stops[i + 1]; return mix(q, s, clamp((t - a) / (b - a), 0, 1)); };
  for (let i = 0, n = Math.round(w * h / 42); i < n; i++) { // each stroke borrows its colour from a little above or below, so the edges melt
    const sx = x + p.r() * w, sy = y + p.r() * h, L = 9 + p.r() * 22, a = angle + p.j(0.16), q = at(clamp((sy - y) / h + p.j(0.13), 0, 1));
    c.strokeStyle = p.r() < 0.5 ? mix(q, '#ffffff', 0.1) : mix(q, '#2a2350', 0.09); c.globalAlpha = 0.2 + p.r() * 0.26; c.lineWidth = 0.8 + p.r() * 1.5;
    c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + Math.cos(a) * L / 2, sy + Math.sin(a) * L / 2 + p.j(1.2), sx + Math.cos(a) * L, sy + Math.sin(a) * L); c.stroke();
  }
  c.globalAlpha = 1; for (let i = 0; i < stars; i++) { const t = p.r() ** 1.5 * starTo; c.globalAlpha = 0.4 + p.r() * 0.6; p.dot(x + p.r() * w, y + t * h, 0.35 + p.r() ** 3 * 1.2, '#fff3c8'); }
  c.globalAlpha = 1; c.restore();
}
/** A pencilled cloud, lit from the left. */
export function cloud(p, x, y, s, lightC, dark) {
  const c = p.c, puffs = [[-15, 0, 8], [-7, -5, 10], [4, -7, 11], [14, -2, 9], [23, 1, 6]]; c.save(); c.beginPath(); c.rect(x - 40 * s, y - 30 * s, 90 * s, (30 + 5) * s); c.clip();
  for (const [col, ox, oy, k, a] of [[dark, 1.4, 1.6, 1, 0.5], [lightC, 0, 0, 0.96, 0.62], [mix(lightC, '#ffffff', 0.5), -1.6, -1.8, 0.7, 0.5]]) for (const [a0, b0, r] of puffs) { c.save(); c.globalAlpha = a; const pts = Array.from({ length: 12 }, (_, i) => [x + (a0 + ox + Math.cos(i * 0.5236) * r * k) * s, y + (b0 + oy + Math.sin(i * 0.5236) * r * k * 0.82) * s]); c.clip(p.path(pts)); c.globalAlpha = 1; p.hatch(x + (a0 - r) * s, y + (b0 - r) * s, x + (a0 + r) * s, y + (b0 + r) * s, col, { gap: 1.1, w: 1.5, alpha: a, angle: -0.5 }); c.restore(); }
  c.restore();
}
/** Hills, or a line of trees, going quiet with distance. */
export function ridge(p, w, base, top, amp, col, { step = 26, bumps = 0, seed = 0 } = {}) {
  const pts = [[-10, base]]; for (let x = -10; x <= w + step; x += step) pts.push([x, top + Math.sin(x * 0.013 + seed) * amp + Math.sin(x * 0.041 + seed * 3) * amp * 0.45 - (bumps ? p.r() * bumps : 0)]); pts.push([w + 10, base]);
  const c = p.c; c.save(); c.clip(p.path(pts, { wob: 0.4 })); const g = c.createLinearGradient(0, top - amp * 2, 0, base); g.addColorStop(0, col); g.addColorStop(1, mix(col, '#f3ead8', 0.35)); c.fillStyle = g; c.fillRect(-10, top - amp * 3 - 30, w + 40, base);
  p.hatch(0, top - amp * 2 - 10, w, base, mix(col, INK, 0.25), { gap: 2.4, w: 1.1, alpha: 0.3, angle: -0.8 }); p.hatch(0, top - amp * 2 - 10, w, base, mix(col, '#fff3d0', 0.4), { gap: 4, w: 1.2, alpha: 0.32, angle: -0.35 }); c.restore();
}

/* ---------- Far layers: painted once, then drawn a little slower than the ground ---------- */
export function bakeFar(far, mw) {
  const k = Math.min(view.k, 3), W = view.W; return far.map((l, i) => { const w = Math.max(W, W + (mw - W) * l.depth) + 2, cv = canvas(w * k, l.h * k), c = cv.getContext('2d'); c.scale(k, k); l.paint(new Pencil(c, 60 + i), w, l.h); return { cv, w, h: l.h, depth: l.depth }; });
}
/** Only the part that's on the page is laid down. */
export const drawFar = (c, baked, X, Y) => { for (const l of baked) { const x = X * (1 - l.depth), k = l.cv.width / l.w, y0 = Math.max(0, Y), h = Math.min(l.h - y0, view.H), off = Math.max(0, X - x), w = Math.min(l.w - off, view.W + 1); if (h > 0 && w > 0) c.drawImage(l.cv, off * k, y0 * k, w * k, h * k, x + off, y0, w, h); } };

/* ---------- Shadows ---------- */
let flat = new Map(), flatK = 0;
/** A drawing with everything taken out but its outline. */
function silhouette(name, arg) {
  if (flatK !== view.k) { flat = new Map(); flatK = view.k; }
  const key = name + '|' + arg; let cv = flat.get(key); if (cv) return cv; if (flat.size > 160) flat.clear();
  const src = art(name, arg, 0, 1); cv = canvas(src.width / 2, src.height / 2); const c = cv.getContext('2d'); c.drawImage(src, 0, 0, cv.width, cv.height); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#1b1640'; c.fillRect(0, 0, cv.width, cv.height); flat.set(key, cv); return cv;
}
/** Lay a drawing's shadow on the ground. (sx, sy) is how far each unit of height falls. */
export function cast(c, name, arg, x, y, sx, sy, alpha, { flip = false, s = 1 } = {}) {
  if (alpha < 0.02) return; const [bx, by, w, h] = defBox(name); c.save(); c.translate(x, y - 0.6); c.transform(flip ? -s : s, 0, -sx * s, -sy * s, 0, 0); c.globalAlpha *= alpha; c.drawImage(silhouette(name, arg), bx, by, w, h); c.restore();
}
/** Which way a shadow falls from here: the sun's way by day, away from the nearest lamp after dark. */
export function fall(x, y, lamps, day) {
  if (day) return [0.62, 0.3, 0.3]; let best = null, bd = 118; for (const l of lamps) { const d = Math.hypot(x - l.x, (y - l.y) * 1.5); if (d < bd && d > 3) { bd = d; best = l; } }
  if (!best) return null; const dx = (x - best.x) / bd, dy = ((y - best.y) * 1.5) / bd, L = 0.35 + bd / 85; return [dx * L, dy * L * 0.55 || 0.05, 0.42 * (1 - bd / 118)];
}
/** Light falling out of a window and across the ground: a soft, spreading patch. Drawn into the light map. */
export function spill(l, x0, x1, y, len, col, lean = 0, a = 1) {
  const g = l.createLinearGradient(0, y, 0, y + len); g.addColorStop(0, col); g.addColorStop(0.35, mix(col, '#000000', 0.42)); g.addColorStop(1, '#000000');
  for (const [sp, al] of [[0.42, 0.45], [0.28, 0.4], [0.14, 0.4]]) { l.globalAlpha = al * a; l.fillStyle = g; l.beginPath(); l.moveTo(x0, y); l.lineTo(x1, y); l.lineTo(x1 + len * (sp + lean), y + len); l.lineTo(x0 - len * (sp - lean), y + len); l.closePath(); l.fill(); } l.globalAlpha = 1;
}

/* ---------- Close to the eye: soft, dark, a little out of focus ---------- */
const NEAR = '#211b38';
defineArt('near-branch', [-6, -8, 150, 66], (p) => {
  const c = p.c, twig = (pts, w) => p.line(pts, NEAR, w, { alpha: 1, wob: 0.6 });
  twig([[-6, 4], [24, 9], [58, 10], [92, 20], [124, 24]], 5); twig([[30, 9], [48, 24], [70, 34]], 2.8); twig([[66, 11], [88, 6], [112, 2]], 2.6); twig([[92, 20], [106, 34], [112, 46]], 2); twig([[8, 6], [18, 22], [20, 36]], 2.4);
  for (const [x, y] of [[20, 38], [15, 26], [48, 26], [60, 32], [72, 37], [80, 33], [112, 48], [106, 38], [101, 30], [126, 26], [118, 18], [112, 3], [98, 5], [88, 9], [40, 14], [56, 5], [30, 3], [134, 30]]) for (let i = 0; i < 2; i++) { const a = p.r() * 6.3, X = x + p.j(4), Y = y + p.j(4), r = 3.4 + p.r() * 2.4; c.save(); c.translate(X, Y); c.rotate(a); c.fillStyle = mix(['#a8562f', '#8f3f3a', '#a87a2f'][Math.floor(p.r() * 3)], NEAR, 0.5); c.beginPath(); c.ellipse(0, 0, r, r * 0.55, 0, 0, 7); c.fill(); c.restore(); }
});
defineArt('near-grass', [0, -34, 240, 36], (p) => { const c = p.c; c.fillStyle = NEAR; c.beginPath(); c.moveTo(0, 2); for (let x = 0; x <= 240; x += 5) c.lineTo(x, -5 - Math.sin(x * 0.078) * 3); c.lineTo(240, 2); c.fill(); for (let i = 0; i < 120; i++) { const x = p.r() * 240, h = 7 + p.r() ** 2 * 17, b = p.j(5); p.line([[x, 1], [x + b * 0.35, -h * 0.6], [x + b, -h]], NEAR, 0.9 + p.r() * 1.1, { alpha: 1 }); } });
/** items: { art, x, depth, top | y, flip }. top = pinned to the top of the page; y = pinned to a place in the room. */
export function drawNear(c, items, X, Y, W, H, mh, t) {
  for (const n of items) { const [bx, by, w, h] = defBox(n.art), z = n.depth || 1.3, x = n.x - X * z, y = n.top ? view.st * 0.6 + (n.dy || 0) - Y * 0.5 : Math.min(H + (n.dy || 0), (n.y ?? mh) - Y + (n.dy || 0)); if (x + w < -10 || x + bx > W + 10 + (n.flip ? w : 0)) continue;
    c.save(); c.translate(x, y); if (n.top && !view.still) c.rotate(Math.sin(t * 0.7 + n.x) * 0.012); if (n.flip) c.scale(-1, 1); c.globalAlpha = n.alpha ?? 0.94; c.drawImage(art(n.art, '', 0, n.art === 'bough' || n.art === 'verge' ? 1 : 0.5), bx, by, w, h); c.restore(); }
}

/* ---------- Fight stages: a place for the fight to happen in, under the moving pattern ---------- */
/** Behind a fight: the place it's happening in, closing round the two of you. The middle's left open for the mood to show through. */
export function paintStage(p, W, H, foot, kind) {
  const c = p.c, hor = foot - 17, cx = W / 2, lay = (pts, col, o = {}) => { const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]); c.save(); c.clip(p.path(pts, { smooth: false, wob: 0.6 })); c.fillStyle = mix(col, '#1b1640', 0.3); c.fillRect(Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) - Math.min(...xs) + 4, Math.max(...ys) - Math.min(...ys) + 4); p.lay(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), col, { gap: 1.7, len: 9, alpha: 0.7, cover: 1.7, ...o }); c.restore(); p.line([...pts, pts[0]], '#17121f', 0.9, { smooth: false }); };
  let g = c.createRadialGradient(cx, foot - 48, 18, cx, foot - 40, Math.max(W, 190) * 0.82); g.addColorStop(0, '#13102200'); g.addColorStop(0.5, '#1310224c'); g.addColorStop(1, '#131022e0'); c.fillStyle = g; c.fillRect(0, 0, W, hor);
  const col = { home: '#7a5060', street: '#5a5488', sea: '#a8503f', shed: '#7a5a48', kitchen: '#8a6a56', main: '#5c5a80', studio: '#4c4870', works: '#6a5a58', road: '#4a4a70', hall: '#7f4a50', tape: '#5a4a6a' }[kind] || '#5a5488', far = H - hor;
  c.save(); c.beginPath(); c.rect(0, hor, W, far); c.clip(); c.fillStyle = mix(col, '#1b1640', 0.25); c.fillRect(0, hor, W, far); p.lay(0, hor, W, H, col, { gap: 1.8, len: 15, angle: 0.02, alpha: 0.7, cover: 1.5, light: (u, v, x, y) => 0.62 - Math.abs(x - cx) / W * 0.5 - v * 0.7 });
  if (kind === 'sea') { let y = hor; for (let r = 0; y < foot + 90; r++) { const h = 3.4 + r * 2.8; for (let i = -9; i < 9; i++) if ((i + r) % 2 === 0) { const k = (q) => 1 + (q - hor) * 0.03; p.poly([[cx + i * 11 * k(y), y], [cx + (i + 1) * 11 * k(y), y], [cx + (i + 1) * 11 * k(y + h), y + h], [cx + i * 11 * k(y + h), y + h]], mix('#f0d8c0', '#2a1838', Math.min(0.8, 0.12 + r * 0.09 + Math.abs(i) * 0.04)), { edge: null, gap: 1.6, hatch: 0.4 }); } y += h; } }
  else if (kind !== 'kitchen' && kind !== 'tape' && kind !== 'road') for (let i = -14; i <= 14; i++) p.line([[cx + i * 9, hor], [cx + i * 46, hor + 150]], '#1d1528', kind === 'street' ? 0.5 : 1, { alpha: kind === 'street' ? 0.35 : 0.65, smooth: false });
  if (kind === 'home') for (const [rx, ry, q] of [[82, 15, '#4a6f88'], [68, 12.2, '#c9a050'], [54, 9.4, '#a85a4e'], [40, 6.8, '#4a6f88']]) { p.oval(cx, foot + 3, rx, ry, q, { edge: '#1d1528', ew: 0.6, gap: 1.2 }); }
  if (kind === 'shed') p.line([[cx - 8, H], [cx - 5, foot + 26], [cx - 34, foot + 12], [cx - 60, foot + 6]], '#4f9fd0', 4, { smooth: false, alpha: 0.8 });
  g = c.createLinearGradient(0, foot, 0, H); g.addColorStop(0, '#17142600'); g.addColorStop(0.5, '#171426a0'); g.addColorStop(1, '#171426d8'); c.fillStyle = g; c.fillRect(0, foot, W, H); c.restore();
  const X = (s) => (q) => cx + s * (cx - q);
  if (kind === 'home') { p.rect(-4, hor - 5, W + 8, 5.4, '#6a4a55', { edge: '#17121f' }); for (const [x, y, w, h, a] of [[13, hor - 92, 22, 28, -0.05], [W - 37, hor - 84, 24, 19, 0.07]]) { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(a); p.rect(-w / 2, -h / 2, w, h, '#8a5a48', { gap: 1.4 }); p.rect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, '#5f6a92', { gap: 1.2, ew: 0.5 }); p.oval(0, 2, 3.4, 4, '#a89ab0', { edge: null }); c.restore(); }
    for (const s of [-1, 1]) { const x = X(s); lay([[x(-6), -8], [x(26), -8], [x(20), hor * 0.4], [x(9), hor - 56], [x(15), foot + 22], [x(-6), foot + 24]], '#7a3f5a', { angle: 1.5, light: (u, v, a) => 0.42 + Math.sin(a * 0.9) * 0.22 }); p.line([[x(1), hor - 58], [x(12), hor - 54]], '#e0ac58', 2.6); } }
  else if (kind === 'sea') { p.rect(-4, hor - 6, W + 8, 7, '#8a4f34', { edge: null, gap: 1.4 }); p.line([[0, hor - 6], [cx * 0.6, hor - 7.4], [cx * 1.4, hor - 5.4], [W, hor - 7]], '#ffdca4', 1.2);
    for (const s of [-1, 1]) { const x = X(s), w = s < 0 ? 40 : 34, top = hor - (s < 0 ? 66 : 48); lay([[x(-8), top], [x(w), top], [x(w - 6), hor + 2], [x(-8), hor + 2]], s < 0 ? '#6f86a8' : '#b8755a', { angle: 1.5, light: (u) => 0.6 - Math.abs(u - 0.5) * 0.5 }); p.line([[x(-8), top + 9], [x(w - 1), top + 9]], '#f0e2cc', 2.2); for (let i = 0; i < 3; i++) p.line(Array.from({ length: 7 }, (_, k) => [x(6 + i * 9) + Math.sin(k + i) * 2.6, top - 5 - k * 6]), '#f0dcc4', 1.5, { alpha: 0.35 }); }
    for (const [q, r, s] of [[52, 7, -1], [44, 8, 1]]) p.shape([[X(s)(q) - r, hor], [X(s)(q) - r, hor - r], [X(s)(q), hor - r * 1.4], [X(s)(q) + r, hor - r], [X(s)(q) + r, hor]], '#e6d0c4', { gap: 1.3 }); }
  else if (kind === 'shed') { p.rect(-4, hor - 5, W + 8, 5.4, '#8a6248', { edge: '#17121f' }); for (const s of [-1, 1]) { const x = X(s); lay([[x(-6), -8], [x(38), -8], [x(38), hor - 4], [x(-6), hor - 4]], '#476a80', { angle: 1.5 }); for (let y = 8; y < hor - 8; y += 9) for (let q = 4; q < 36; q += 9) p.dot(x(q), y, 1, '#152238'); }
    const saw = X(-1), T2 = hor - 88; p.poly([[saw(6), T2], [saw(33), T2 + 38], [saw(27), T2 + 44], [saw(4), T2 + 12]], '#a9b4c4', { gap: 1.2 }); p.shape([[saw(3), T2 - 8], [saw(15), T2 - 6], [saw(12), T2 + 9], [saw(2), T2 + 10]], '#b06a42', { gap: 1.2 }); const ham = X(1); p.rect(ham(24), T2 + 2, 5, 48, '#b8804e', { gap: 1.2 }); p.shape([[ham(34), T2 - 6], [ham(10), T2 - 6], [ham(8), T2 + 5], [ham(34), T2 + 6]], '#8f9aae', { gap: 1.2 }); p.line([[ham(31), T2 + 58], [ham(29), T2 + 66], [ham(12), T2 + 66], [ham(10), T2 + 58], [ham(31), T2 + 58]], '#e8e2d0', 0.8, { alpha: 0.6 }); }
  else if (kind === 'street') { for (const s of [-1, 1]) { const x = X(s), t = hor - (s < 0 ? 70 : 82), q = s < 0 ? '#6a5a8a' : '#58507f'; lay([[x(-8), hor], [x(-8), t], [x(24), t + 4], [x(27), hor]], q, { angle: 0.02 }); lay([[x(-10), t + 2], [x(4), t - 30], [x(33), t + 8]], '#3a3266', { angle: s * 0.8 }); p.rect(x(12) - 5, t + 16, 10, 13, '#ffd375', { gap: 1, shade: 0.2 }); p.line([[x(12), t + 16], [x(12), t + 29]], '#3a2a4a', 0.9); p.line([[x(12) - 5, t + 22], [x(12) + 5, t + 22]], '#3a2a4a', 0.9); }
    const n = Math.ceil(W / 7); for (let i = 0; i <= n; i++) { const x = i * 7; p.oval(x, hor - 5 - (i * 7 % 3), 5.6, 6 + (i * 5 % 4), i % 2 ? '#40507a' : '#4a5a80', { edge: null, gap: 1 }); } for (let i = 0; i < 26; i++) { const x = p.r() * W, y = foot - 6 + p.r() * 46; p.shape([[x - 2.4, y], [x, y - 1.4], [x + 2.4, y], [x, y + 1.2]], ['#d9843a', '#c9503f', '#e0b04a'][i % 3], { ew: 0.4, gap: 0.8 }); } }
}

/** A sky that moves: strokes follow a slow current, bend around the moon, and borrow colour from further up and down. */
export function flowSky(p, x, y, w, h, stops, { stars = 0, moon = null, swirl = 1, clouds = [], cloud = ['#ffd9a0', '#f58f7c', '#60488c'] } = {}) {
  const c = p.c; if (p.bare) { c.fillStyle = '#f3ead8'; c.fillRect(x, y, w, h); } else {
    const at = (t) => { let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++; return mix(stops[i][1], stops[i + 1][1], clamp((t - stops[i][0]) / (stops[i + 1][0] - stops[i][0]), 0, 1)); };
    const flow = (a, b) => { let q = -0.16 + (Math.sin(a * 0.021 + b * 0.034) * 0.34 + Math.sin(b * 0.06) * 0.12) * swirl; if (moon) { const d = Math.hypot(a - moon[0], b - moon[1]), R = moon[2] * 4.6; if (d < R) { const k = (1 - d / R) ** 0.7; q = q * (1 - k) + (Math.atan2(b - moon[1], a - moon[0]) + 1.57) * k; } } return q; };
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); stops.forEach(([k, q]) => g.addColorStop(k, mix(q, '#efdfc6', 0.14))); c.fillStyle = g; c.fillRect(x, y, w, h);
    const M = 26, bins = Array.from({ length: M * 3 }, () => new Path2D()); // sorted by height and tone, so a whole sky is only a few dozen strokes of the brush to the browser
    for (let i = 0, n = Math.min(30000, w * h * 0.34); i < n; i++) { const X = x + p.r() * w, Y = y + p.r() * h, t = clamp((Y - y) / h + p.j(0.08), 0, 0.999), L = 6 + p.r() * 14, a = flow(X, Y), b = flow(X + Math.cos(a) * L / 2, Y + Math.sin(a) * L / 2), q = bins[Math.floor(t * M) * 3 + (p.r() < 0.14 ? 2 : p.r() < 0.5 ? 1 : 0)]; q.moveTo(X, Y); q.quadraticCurveTo(X + Math.cos(a) * L / 2, Y + Math.sin(a) * L / 2, X + (Math.cos(a) + Math.cos(b)) * L / 2, Y + (Math.sin(a) + Math.sin(b)) * L / 2); }
    bins.forEach((q, i) => { const t = (Math.floor(i / 3) + 0.5) / M, col = at(t), k = i % 3; c.strokeStyle = k === 2 ? mix(col, at(clamp(t + 0.3, 0, 1)), 0.7) : k ? mix(col, '#ffffff', 0.13) : mix(col, '#2b2168', 0.16); c.globalAlpha = 0.45; c.lineWidth = 0.95; c.stroke(q); }); c.globalAlpha = 1;
    for (const [X, Y, s] of clouds) for (const [ox, oy, r] of [[-27, 3, 9], [-15, -3, 12], [0, -8, 15], [15, -4, 12], [28, 2, 9], [40, 4, 6]]) { const A = X + ox * s, B = Y + oy * s, R = r * s; c.save(); c.beginPath(); c.rect(A - R * 2, Y - 40 * s, R * 4, 45 * s); c.clip(); const lay = [new Path2D(), new Path2D(), new Path2D()]; for (let i = 0, n = R * R * 1.6; i < n; i++) { const a = p.r() * 6.2832, q = Math.sqrt(p.r()) * R, u = A + Math.cos(a) * q, v = B + Math.sin(a) * q * 0.85, l = 0.5 + (B - v) / R * 0.5 - (u - A) / R * 0.2 + p.j(0.24), k = a + 1.57, z = lay[l > 0.68 ? 2 : l > 0.36 ? 1 : 0]; z.moveTo(u, v); z.quadraticCurveTo(u + Math.cos(k) * 2, v + Math.sin(k) * 2, u + Math.cos(k + 0.5) * 4, v + Math.sin(k + 0.5) * 4); } lay.forEach((z, i) => { c.strokeStyle = cloud[i]; c.globalAlpha = 0.62; c.lineWidth = 0.9; c.stroke(z); }); c.restore(); }
    c.restore(); c.globalAlpha = 1;
  }
  for (let i = 0; i < stars; i++) { const X = x + p.r() * w, Y = y + p.r() ** 1.3 * h * 0.92, s = 0.4 + p.r() * 0.9; p.line([[X - s, Y], [X + s, Y]], '#fff1c4', 0.4, { alpha: 0.85 }); p.line([[X, Y - s], [X, Y + s]], '#fff1c4', 0.4, { alpha: 0.85 }); }
  if (moon) { const [a, b, r] = moon; if (!p.bare) for (let q = r * 3; q > r * 1.15; q -= r * 0.27) { c.globalAlpha = 0.07; c.strokeStyle = '#ffeec0'; c.lineWidth = r * 0.16; c.beginPath(); c.arc(a, b, q, 0, 7); c.stroke(); } c.globalAlpha = 1; p.oval(a, b, r, r, '#ffeebc', { shade: 0.2, base: 0.1, ew: 0.6 }); }
}
