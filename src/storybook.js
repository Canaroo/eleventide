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
export const drawFar = (c, baked, X, Y) => { for (const l of baked) c.drawImage(l.cv, X * (1 - l.depth) - (l.depth ? 0 : 0), 0, l.w, l.h); };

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
/** Painted over the pattern: a wall that thins out in the middle, a floor in perspective, and something dark at each side. */
export function paintStage(p, W, H, foot, kind) {
  const c = p.c, hor = foot - 17, r = rng(8), cx = W / 2;
  let g = c.createRadialGradient(cx, foot - 48, 18, cx, foot - 40, Math.max(W, 190) * 0.82); g.addColorStop(0, '#13102200'); g.addColorStop(0.5, '#1310225c'); g.addColorStop(1, '#131022e8'); c.fillStyle = g; c.fillRect(0, 0, W, hor);
  g = c.createLinearGradient(0, hor, 0, H); g.addColorStop(0, kind === 'home' ? '#5a3b4a' : '#3d3a62'); g.addColorStop(0.3, kind === 'home' ? '#38263c' : '#2a2848'); g.addColorStop(1, '#171426'); c.fillStyle = g; c.fillRect(0, hor, W, H - hor);
  c.save(); c.beginPath(); c.rect(0, hor, W, H - hor); c.clip(); for (let i = -14; i <= 14; i++) p.line([[cx + i * 9, hor], [cx + i * 46, hor + 150]], '#1d1528', 0.9, { alpha: 0.6, smooth: false }); for (let i = 0; i < 70; i++) { const y = hor + r() ** 1.6 * 120, x = r() * W, L = 8 + r() * 26; p.line([[x, y], [x + L, y + p.j(0.5)]], r() < 0.5 ? '#8a5f62' : '#1d1528', 0.7 + r(), { alpha: 0.22 }); }
  if (kind === 'home') { p.oval(cx, foot + 3, 82, 15, '#4a5f7c', { edge: '#1d1528', gap: 1.6, shade: 0.2 }); p.oval(cx, foot + 3, 66, 11.4, '#a8834f', { edge: null, gap: 1.6, shade: 0.2 }); p.oval(cx, foot + 3, 53, 8.8, '#4a5f7c', { edge: null, gap: 1.6, shade: 0.2 }); }
  c.restore(); p.rect(-4, hor - 5, W + 8, 5.4, kind === 'home' ? '#4f3546' : '#34325a', { shade: 0.2, edge: '#17121f' });
  if (kind === 'home') { for (const [x, y, w, h, a] of [[13, hor - 92, 22, 28, -0.05], [W - 37, hor - 84, 24, 19, 0.07]]) { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(a); p.rect(-w / 2, -h / 2, w, h, '#6d4a45', { gap: 1.4 }); p.rect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, '#4f5878', { gap: 1.4, ew: 0.5 }); p.oval(0, 2, 3.4, 4, '#8a8098', { edge: null }); c.restore(); }
    for (const s of [-1, 1]) { const X = (q) => cx + s * (cx - q); p.shape([[X(-6), -8], [X(26), -8], [X(18), 60], [X(9), hor - 56], [X(14), foot + 22], [X(-6), foot + 24]], '#4a2f52', { gap: 2.2, edge: '#17121f', ew: 1.1, base: 0, shade: 0.5 }); for (const q of [3, 9, 15]) p.line([[X(q), -6], [X(q * 0.8), hor - 60], [X(q * 0.6), foot + 18]], '#241631', 1.5, { alpha: 0.6 }); p.line([[X(1), hor - 58], [X(12), hor - 54]], '#c9984f', 2.4); }
  } else for (const s of [-1, 1]) { const X = (q) => cx + s * (cx - q); p.shape([[X(-6), -8], [X(11), -8], [X(7), hor * 0.55], [X(13), foot + 24], [X(-6), foot + 24]], '#262044', { gap: 2.2, edge: '#17121f', base: 0 }); p.line([[X(6), hor * 0.35], [X(24), hor * 0.2], [X(40), hor * 0.17]], '#1d1833', 3); }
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
  if (moon) { const [a, b, r] = moon; if (!p.bare) for (let q = r * 3; q > r * 1.15; q -= r * 0.27) { c.globalAlpha = 0.13; c.strokeStyle = '#ffeec0'; c.lineWidth = r * 0.16; c.beginPath(); c.arc(a, b, q, 0, 7); c.stroke(); } c.globalAlpha = 1; p.oval(a, b, r, r, '#ffeebc', { shade: 0.2, base: 0.1, ew: 0.6 }); }
}
