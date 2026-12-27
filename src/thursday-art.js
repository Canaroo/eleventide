// Thursday night, place by place. Each one is drawn around a single idea:
// home is all warm grain and small repairs; the street forgets to be a street the further you go;
// the sea is cocoa under a gingham cloth; the shed is a pegboard with one outline missing; the corner turns around her.
import { mix, INK, put, defineArt, clamp } from './gfx.js';
import { tufts } from './roomkit.js';
import { strokes, slab, box, round, tuft, planter, leafAt, sashed, flat } from './mainstreet.js';
import { flowSky } from './storybook.js';

const T = 16; export const up = () => 1.52, TAU = 6.2832;
export const clip = (p, x, y, w, h, f) => { const c = p.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); f(); c.restore(); };
export const fade = (p, x, y, w, h, col, a, dir = 'down') => { const c = p.c, g = dir === 'down' ? c.createLinearGradient(0, y, 0, y + h) : dir === 'up' ? c.createLinearGradient(0, y + h, 0, y) : dir === 'right' ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(x + w, 0, x, 0); g.addColorStop(0, col + a); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(x, y, w, h); };
/** Floorboards, each its own piece of wood. */
export function boards(p, x, y, w, h, col, { step = 11, v = false } = {}) {
  const n = Math.ceil((v ? w : h) / step); for (let i = 0; i < n; i++) { let at = v ? y : x; const end = v ? y + h : x + w; at -= p.r() * 40;
    while (at < end) { const L = 46 + p.r() * 60, q = mix(col, ['#7a4632', '#e0a468', '#a8643f', '#8a5a5a'][Math.floor(p.r() * 4)], p.r() * 0.42), a = Math.max(at, v ? y : x), b = Math.min(at + L, end); if (b - a > 1) { if (v) slab(p, x + i * step, a, step, b - a, q, { angle: up, len: 11, dens: 0.26, edge: 0.4, spread: 0.24, light: () => 0.55 }); else slab(p, a, y + i * step, b - a, step, q, { angle: flat, len: 12, dens: 0.26, edge: 0.4, spread: 0.24, light: (u, k) => 0.66 - k * 0.22 }); if (p.r() < 0.3) { const kx = a + (b - a) * p.r(), ky = v ? 0 : y + i * step + step / 2; if (!v) for (const r of [1, 2]) p.line(round(kx, ky, r * 1.9, r, 8), mix(q, INK, 0.45), 0.4, { alpha: 0.5 }); } } at += L; } }
}
/** Grass, one blade at a time, leaning a little. */
export function lawn(p, x, y, w, h, col) { slab(p, x, y, w, h, col, { angle: (a, b) => 1.45 + Math.sin(a * 0.05 + b * 0.04) * 0.45, len: 6, dens: 0.42, edge: 0, spread: 0.2, light: (u, v, a, b) => 0.52 + Math.sin(a * 0.04 + b * 0.05) * 0.15 }); tufts(p, x + 1, y + 6, w - 2, h - 6, w * h / 95, mix(col, '#2f4a48', 0.35)); }
export function picket(p, x, y0, y1) { p.line([[x, y0 - 6], [x, y1 - 6]], '#b9adc4', 1.4); for (let y = y0; y < y1; y += 5.4) { p.poly([[x - 1.6, y], [x - 1.6, y - 8], [x, y - 10], [x + 1.6, y - 8], [x + 1.6, y]], '#f1e6d6', { ew: 0.55, gap: 0.8 }); } }
export const drift = (p, x, y, w, h, n) => { for (let i = 0; i < n; i++) leafAt(p, x + p.r() * w, y + p.r() * h, 0.7 + p.r() * 0.4); };
export const sprigs = (p, x0, x1, y0, y1, col, dot) => { for (let x = x0, i = 0; x < x1; x += 11, i++) for (let y = y0 + (i % 2) * 6; y < y1; y += 12) { p.line([[x, y + 3], [x, y - 1]], col, 0.6, { alpha: 0.8 }); p.line([[x, y + 1], [x - 1.8, y - 0.6]], col, 0.5, { alpha: 0.8 }); p.line([[x, y + 1], [x + 1.8, y - 0.6]], col, 0.5, { alpha: 0.8 }); p.dot(x, y - 2, 1, dot); } };
/** A plaited rug: every ring is worked round, not filled in. */
export function braid(p, x, y, rx, ry, cols) { const n = cols.length; cols.forEach((q, i) => { const k = 1 - i / n, a = rx * k, b = ry * k; strokes(p, round(x, y, a, b, 30), q, { smooth: true, len: 3.4, dens: 0.75, w: 0.9, edge: 0.6, base: 0.75, spread: 0.24, light: (u, v) => 0.68 - v * 0.24, angle: (X, Y) => Math.atan2((Y - y) / ry, (X - x) / rx) + 1.57 + ((X * 7 + Y * 3) % 2 > 1 ? 0.5 : -0.35) }); }); }

/* ---------- Home ---------- */
export function paintHome(p) {
  const c = p.c; slab(p, 0, 0, 256, 48, '#c98a78', { angle: up, len: 11, dens: 0.34, edge: 0, light: (u, v) => 0.68 - Math.abs(u - 0.5) * 0.5 - (v < 0.2 ? 0.12 : 0) });
  for (let x = 22, i = 0; x < 240; x += 11, i++) p.line([[x, 1], [x, 42]], i % 2 ? '#efc59c' : '#a8606a', i % 2 ? 1.6 : 0.7, { alpha: 0.55 }); sprigs(p, 27.5, 240, 6, 40, '#6d7a54', '#f7dca0');
  const pic = (x, y, w, h, q, f, a = 0) => { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(a); c.fillStyle = '#3a1f3a66'; c.fillRect(-w / 2 + 1.4, -h / 2 + 1.8, w, h); slab(p, -w / 2, -h / 2, w, h, '#8a5638', { len: 4, dens: 1, edge: 0.8 }); slab(p, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, q, { len: 4, dens: 1, edge: 0.4 }); f(w, h); c.restore(); };
  const who = (x, y, s, q, hair) => { p.oval(x, y - 2 * s, 1.5 * s, 1.6 * s, '#efc49a', { ew: 0.35, gap: 0.7 }); p.shape([[x - 1.7 * s, y - 2.2 * s], [x, y - 4 * s], [x + 1.7 * s, y - 2.2 * s]], hair, { edge: null, gap: 0.6 }); p.shape([[x - 2 * s, y + 2.4 * s], [x - 1.4 * s, y], [x + 1.4 * s, y], [x + 2 * s, y + 2.4 * s]], q, { ew: 0.35, gap: 0.7 }); };
  pic(60, 13, 13, 16, '#a9c4cc', () => who(0, 2, 1.1, '#c9705a', '#5a3f38'), -0.04); pic(104, 15, 11, 12, '#d9c08a', () => { who(-1.6, 1.4, 0.8, '#4aa79a', '#5a3f58'); who(1.9, 2, 0.65, '#f7c63c', '#87583a'); }, 0.03); pic(148, 12, 11, 14, '#b493b0', () => who(0, 2, 1, '#6f8a5a', '#d8d2e2'), 0.02);
  // Two sets of pencil marks up the door frame. One stopped at five foot six; the other's still going
  for (let i = 0; i < 6; i++) p.line([[100, 41 - i * 4.6], [102.6 + (i % 2), 41 - i * 4.6]], i < 3 ? '#4d62a6' : '#3a2a3a', 0.6);
  fade(p, 0, 0, 256, 18, '#2a1838', '8c'); slab(p, 16, 41.5, 224, 6.5, '#8a563e', { angle: flat, len: 12, dens: 0.8, edge: 0.7, light: (u, v) => 0.95 - v * 0.7 });
  boards(p, 16, 48, 224, 112, '#bd8054'); fade(p, 16, 48, 224, 15, '#2a1838', '9c'); fade(p, 16, 48, 26, 112, '#2a1838', '88', 'right'); fade(p, 212, 48, 28, 112, '#2a1838', '88', 'left'); fade(p, 16, 146, 224, 14, '#2a1838', '66', 'up');
  c.fillStyle = '#2a183850'; c.beginPath(); c.ellipse(129.6, 101.4, 60, 27.4, 0, 0, 7); c.fill(); braid(p, 128, 98, 59, 27, ['#3f7486', '#5b8f98', '#e0b85e', '#c9705a', '#e6d2a4', '#3f7486', '#d99a4a', '#5b8f98']);
  for (const x of [0, 240]) slab(p, x, 0, 16, 176, '#5b4660', { angle: up, len: 10, dens: 0.4, edge: 0.8, light: (u) => x ? 0.55 - u * 0.4 : 0.15 + u * 0.4 });
  boards(p, 110, 150, 36, 27, '#a87352'); for (const x of [0, 144]) { for (let i = 0; i < 3; i++) slab(p, x, 154 + i * 7.4, 112, 7.4, mix('#b98464', ['#a86a58', '#d9a878', '#a87a6a'][i], 0.35), { angle: flat, len: 12, dens: 0.45, edge: 0.6, light: (u, v) => 0.85 - v * 0.5 }); }
  boards(p, 0, 176, 256, 48, '#a4856e', { step: 12, v: true }); fade(p, 0, 176, 256, 16, '#2a1838', 'a8'); slab(p, 0, 221, 256, 4, '#8a6a58', { angle: flat, len: 10, dens: 0.8, edge: 0.8 });
  lawn(p, 0, 225, 256, 191, '#5f8a5c'); fade(p, 0, 225, 256, 20, '#1b1640', 'a0');
  for (const [a, b] of [[4, 100], [156, 250]]) planter(p, a, 232, b - a);
  for (const [a, b] of [[4, 108], [148, 252]]) { for (const y of [205, 217]) slab(p, a, y, b - a, 2.6, '#f1e6d6', { angle: flat, len: 8, dens: 1, edge: 0.6 }); for (let x = a; x <= b; x += 8.6) p.poly([[x - 1.5, 224], [x - 1.5, 204], [x, 201.4], [x + 1.5, 204], [x + 1.5, 224]], '#f6ecdc', { ew: 0.6, gap: 0.8 }); }
  // One picket's held on with blue tape
  p.rect(41.4, 209, 6.4, 3, '#5fb3e0', { ew: 0.4, gap: 0.7 });
  for (let y = 224, i = 0; y < 416; i++) { const k = 13 + p.r() * 5, m = 118 + p.r() * 20; for (const [a, b] of [[110, m], [m, 146]]) strokes(p, [[a + 0.8, y + 0.8], [b - 0.8, y + 0.6 + p.j(0.6)], [b - 0.8, y + k - 0.8], [a + 0.8, y + k - 0.6]], mix('#b3a8ae', ['#c9b49a', '#9a94b0', '#bfa8b0'][i % 3], 0.5), { len: 5, dens: 0.55, edge: 0.6, angle: () => 0.1 + p.j(0.5), light: (u, v) => 0.8 - v * 0.4 - u * 0.1 }); y += k; }
  drift(p, 4, 250, 100, 160, 46); drift(p, 152, 250, 100, 160, 46); drift(p, 108, 230, 6, 180, 16); drift(p, 142, 230, 6, 180, 16); put(c, 'window', 172, 24);
  for (const [x, s] of [[157, -1], [187, 1]]) { strokes(p, [[x - 5, 8], [x + 5, 8], [x + 3 + s * 1.5, 24], [x + 4 + s * 2.4, 40], [x - 4 + s * 2.4, 40], [x - 3 + s * 1.5, 24]], '#b8504a', { smooth: true, angle: () => 1.5 + s * 0.06, len: 9, dens: 1, edge: 0.8, light: (u) => 0.5 + Math.sin(u * 15) * 0.3 }); p.line([[x - 2.6 + s, 25], [x + 2.6 + s, 25]], '#e6b84a', 1.3); } p.line([[149, 7.6], [195, 7.6]], '#5a3a34', 1.9); p.dot(149, 7.6, 1.6, '#c9984f'); p.dot(195, 7.6, 1.6, '#c9984f');
}

/* ---------- The street, and where it stops being one ---------- */
/** Kerbs, paving, tarmac and leaves, from N down the page. Friday's street is this one with the stars put away. */
export function road(p, w, h, N, grass = '#5c8558', tar = '#857b9c') {
  const c = p.c;
  lawn(p, 0, N, 48, h - N, grass); lawn(p, 208, N, 48, h - N, grass);
  for (const [a, b] of [[634, 668], [522, 556], [412, 446], [724, h]]) { picket(p, 45, a, b); picket(p, 211, a - 18, b - 18); }
  slab(p, 64, 0, 128, h, tar, { angle: (x, y) => 1.52 + Math.sin(y * 0.02) * 0.05, len: 15, dens: 0.36, edge: 0, spread: 0.2, light: (u, v) => 0.5 + (Math.abs(u - 0.26) < 0.07 || Math.abs(u - 0.74) < 0.07 ? 0.13 : 0) - Math.abs(u - 0.5) * 0.16 });
  for (const [x, a] of [[48, 0], [192, 1]]) for (let y = N - 10; y < h;) { const k = 17 + p.r() * 8; slab(p, x + (a ? 2 : 0), y, 14, k, mix('#b3a7b8', ['#a095b4', '#cbb8a8', '#aaa8ba'][Math.floor(p.r() * 3)], 0.55), { angle: () => 0.1 + p.j(0.5), len: 5, dens: 0.5, edge: 0.55, light: (u, v) => 0.72 - v * 0.3 }); y += k; }
  slab(p, 62, N, 3, h - N, '#cfc2bf', { angle: up, len: 9, dens: 1, edge: 0.6 }); slab(p, 191, N, 3, h - N, '#cfc2bf', { angle: up, len: 9, dens: 1, edge: 0.6 });
  fade(p, 65, N, 7, h - N, '#241c48', '78', 'right'); fade(p, 185, N, 6, h - N, '#241c48', '50', 'left');
  for (let y = N ? 356 : 86; y < h; y += 30) slab(p, 126, y, 4.4, 15, '#f3cf72', { angle: up, len: 5, dens: 1.2, edge: 0, alpha: 0.7 });
  for (let i = 0; i < 12; i++) { const x = 72 + p.r() * 104, y = 350 + p.r() * 370; let a = x, b = y; const pts = [[a, b]]; for (let k = 0; k < 4; k++) { a += 2 + p.r() * 5; b += p.j(5) + 2; pts.push([a, b]); } p.line(pts, '#3f3a58', 0.7, { alpha: 0.65 }); }
  p.oval(98, 600, 8.4, 5.4, '#6d6684', { gap: 1 }); for (const r of [6, 3.6]) p.line(round(98, 600, r, r * 0.64, 12).concat([[98 + r, 600]]), INK, 0.5, { alpha: 0.6 });
  const n = (h - N) / 400; drift(p, 65, N + 6, 5, h - N - 10, 80 * n); drift(p, 186, N + 6, 5, h - N - 10, 80 * n); drift(p, 4, N + 16, 40, h - N - 20, 46 * n); drift(p, 212, N + 16, 40, h - N - 20, 46 * n); drift(p, 70, N + 16, 116, h - N - 20, 36 * n);
  // Chalk, from the afternoon: a family, holding hands. There's always one more than you count
  { const k = (x, s, q) => { p.line(round(x, 672 - 10 * s, 2.2 * s, 2.2 * s, 9).concat([[x + 2.2 * s, 672 - 10 * s]]), q, 0.9, { alpha: 0.72 }); p.line([[x, 672 - 8 * s], [x, 672 - 3.4 * s]], q, 0.9, { alpha: 0.72 }); p.line([[x - 2 * s, 672], [x, 672 - 3.4 * s], [x + 2 * s, 672]], q, 0.9, { alpha: 0.72 }); p.line([[x - 4, 672 - 5.4 * s], [x, 672 - 6.8 * s], [x + 4, 672 - 5.4 * s]], q, 0.9, { alpha: 0.72 }); }; k(150, 0.9, '#fbf0b8'); k(158, 1.2, '#bfe6e0'); k(166, 1.65, '#f6ecdc'); p.line([[170.6, 671], [171, 668], [174, 668], [174.6, 671], [177, 666]], '#f6ecdc', 0.9, { alpha: 0.72 }); for (let i = 0; i < 6; i++) p.line([[180, 654], [180 + Math.cos(i) * 5, 654 + Math.sin(i) * 5]], '#ffd98a', 0.8, { alpha: 0.6 }); }
}
export function paintStreet(p, w, h) {
  if (!h) return; const c = p.c, N = 334; road(p, w, h, N);
  // North of the second hedge: the pavement comes loose, and there's nothing under it but evening
  const stops = [[0, '#1a1746'], [0.4, '#2c2563'], [0.75, '#443478'], [1, '#5b4684']];
  flowSky(p, 0, 0, w, N, stops, { stars: 150, swirl: 1.5 });
  slab(p, 68, 0, 120, N, '#4b3f84', { angle: (x, y) => 1.5 + Math.sin(y * 0.03 + x * 0.04) * 0.5, len: 13, dens: 0.3, edge: 0, base: 0.94, paper: '#5a4a90', spread: 0.24, light: (u, v) => 0.4 + v * 0.14 });
  for (let i = 0; i < 26; i++) { const l = i % 2, y = 12 + i * 12.4, k = 1 - y / N, x = l ? 52 : 196, a = p.j(0.1 + k * 0.5); c.save(); c.translate(x + 5 + p.j(3 + k * 9), y + p.j(4)); c.rotate(a); c.fillStyle = '#12103055'; c.fillRect(-6, 5, 14, 12); slab(p, -7, -8, 13, 17, mix('#a89cc4', '#7a6cb0', k * 0.8), { angle: () => 0.2, len: 5, dens: 0.6, edge: 0.7 }); slab(p, -7, 9, 13, 3.4, '#5a4a86', { angle: flat, len: 4, dens: 1, edge: 0.6 }); c.restore(); }
  { const pts = [[64, 330], [104, 300], [150, 276], [122, 238], [96, 200], [140, 160], [128, 104]]; for (const [d, q] of [[0, '#f5d57a'], [1.2, '#ffe9a8'], [-1, '#e0a860']]) p.line(pts.map(([x, y]) => [x + d, y]), q, 1.1, { alpha: 0.55, wob: 0.5 }); }
  for (const [x, y, a, b] of [[92, 262, 20, 9.6], [168, 172, 16, 7.6]]) { strokes(p, round(x, y, a, b, 18), '#232a66', { smooth: true, len: 6, dens: 0.8, angle: flat, base: 0.95, edge: 0.7, light: (u, v) => 0.3 + v * 0.5 }); p.line(round(x, y, a - 2, b - 1.6, 16).slice(8, 15), '#a9b8f0', 0.8, { alpha: 0.7 }); for (let i = 0; i < 9; i++) p.dot(x + p.j(a * 0.7), y + p.j(b * 0.6), 0.5 + p.r() * 0.5, '#fff3c8'); }
  for (let i = 0; i < 70; i++) { const x = 70 + p.r() * 116, y = p.r() ** 1.6 * 150, s = 0.5 + p.r(); p.line([[x - s, y], [x + s, y]], '#e9ecff', 0.4, { alpha: 0.8 }); p.line([[x, y - s], [x, y + s]], '#e9ecff', 0.4, { alpha: 0.8 }); }
}
paintStreet.near = [{ art: 'bough', x: -14, y: 690, depth: 1.3 }, { art: 'bough', x: 330, y: 556, depth: 1.3, flip: true }, { art: 'bough', x: -30, y: 440, depth: 1.3 }];

/* ---------- The corner: every line goes round her ---------- */
export function paintCorner(p, w, h) {
  const cx = 128, cy = 118, turn = (x, y) => Math.atan2(y - cy, x - cx) + 1.57;
  strokes(p, box(0, 0, w, h), '#5f8a5c', { angle: turn, len: 9, dens: 0.4, edge: 0, spread: 0.18, light: (u, v, x, y) => 0.6 + Math.sin(Math.hypot(x - cx, y - cy) * 0.16) * 0.12 - Math.hypot(x - cx, y - cy) / 900 });
  tufts(p, 0, 76, 47, 336, 150, '#3f6a4c'); tufts(p, 209, 76, 47, 336, 150, '#3f6a4c');
  strokes(p, box(48, 72, 160, 344), '#b0a2b6', { angle: turn, len: 11, dens: 0.42, edge: 0.9, spread: 0.17, light: (u, v, x, y) => { const d = Math.hypot(x - cx, y - cy); return 0.86 - d / 420 + Math.sin(d * 0.2) * 0.1; } });
  for (let r = 34; r < 330; r += 27) { const pts = []; for (let a = 0; a <= 1.001; a += 0.02) { const x = cx + Math.cos(a * TAU) * r, y = cy + Math.sin(a * TAU) * r; if (x > 48.5 && x < 207.5 && y > 72.5 && y < h) pts.push([x, y]); else if (pts.length > 1) { p.line(pts.splice(0), '#5a4a72', 0.65, { alpha: 0.6 }); } else pts.length = 0; } if (pts.length > 1) p.line(pts, '#5a4a72', 0.65, { alpha: 0.6 });
    const n = Math.round(r / 5); for (let i = 0; i < n; i++) { const a = (i + (r / 27 % 2) * 0.5) / n * TAU, pt = (q) => [cx + Math.cos(a) * q, cy + Math.sin(a) * q], A = pt(r), B = pt(r + 27); if ([A, B].every(([x, y]) => x > 49 && x < 207 && y > 73 && y < h)) p.line([A, B], '#5a4a72', 0.55, { alpha: 0.5 }); } }
  slab(p, 0, 0, w, 62, '#756c90', { angle: flat, len: 15, dens: 0.4, edge: 0, spread: 0.18, light: (u, v) => 0.4 + v * 0.16 }); for (let x = 6; x < w; x += 34) slab(p, x, 29.6, 17, 3.6, '#f3cf72', { angle: flat, len: 6, dens: 1.1, edge: 0, alpha: 0.7 }); slab(p, 0, 61, w, 5, '#cfc2bf', { angle: flat, len: 10, dens: 0.7, edge: 0.7 });
  drift(p, 0, 56, w, 5, 40); drift(p, 50, 80, 156, 330, 90); drift(p, 2, 80, 44, 330, 34); drift(p, 210, 80, 44, 330, 34); for (let i = 0; i < 34; i++) { const a = p.r() * TAU, r = 40 + p.r() * 22; leafAt(p, cx + Math.cos(a) * r, cy + 4 + Math.sin(a) * r * 0.62, 1); }
}
paintCorner.near = [{ art: 'bough', x: -16, y: 210, depth: 1.25 }, { art: 'bough', x: 318, y: 330, depth: 1.25, flip: true }];

/* ---------- The Warm Sea: a tablecloth afloat on cocoa ---------- */
const edges = (M, f) => { for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.floor(x, y)) f(x, y, !M.floor(x, y - 1), !M.floor(x, y + 1), !M.floor(x - 1, y), !M.floor(x + 1, y)); };
export function paintSea(p, w, h, M) {
  const c = p.c, eyes = [[40, 60, 1], [226, 214, -1], [22, 300, 1], [214, 470, 1], [46, 500, -1], [236, 60, -1]], swirl = (x, y) => { let a = 0.1 + Math.sin(x * 0.03 + y * 0.02) * 0.3; for (const [ex, ey, s] of eyes) { const d = Math.hypot(x - ex, y - ey); if (d < 62) { const k = (1 - d / 62) ** 0.6; a = a * (1 - k) + (Math.atan2(y - ey, x - ex) + 1.57 * s) * k; } } return a; };
  strokes(p, box(0, 0, w, h), '#9c5a36', { angle: swirl, len: 13, dens: 0.34, edge: 0, base: 0.9, paper: '#d99a62', shadow: '#4a1f38', glow: '#ffdca4', spread: 0.24, light: (u, v, x, y) => { let l = 0.46 + Math.sin(x * 0.05 + y * 0.09) * 0.1; for (const [ex, ey] of eyes) { const d = Math.hypot(x - ex, y - ey); if (d < 50) l += Math.sin(d * 0.55) * 0.16; } return l; } });
  for (const [x, y, r] of [[26, 100, 14], [232, 176, 17], [18, 330, 12], [238, 440, 14], [30, 480, 18], [226, 30, 12]]) for (const [a, b, k] of [[0, 0, 1], [r * 0.85, 4, 0.66]]) { c.fillStyle = '#3a183066'; c.beginPath(); c.ellipse(x + a + 2, y + b + r * k * 0.42, r * k, r * k * 0.4, 0, 0, 7); c.fill(); strokes(p, round(x + a, y + b, r * k, r * k * 0.56), '#fbe6cc', { smooth: true, len: 5, dens: 0.8, angle: (X, Y) => Math.atan2(Y - y - b, X - x - a) + 1.57, light: (u, v) => 1 - v * 0.75, shadow: '#b06a6a', edge: 0.9 }); }
  // A cinnamon stick, adrift
  strokes(p, [[196, 330], [240, 318], [242, 324], [198, 337]], '#a8643a', { angle: () => -0.27, len: 9, dens: 1 }); p.line([[199, 333], [240, 321]], '#5a2f2a', 0.7);
  edges(M, (x, y, n, s, l, r) => { const X = x * T, Y = y * T; c.fillStyle = '#4a1f3860'; c.fillRect(X - (l ? 4 : 0), Y + (n ? -3 : 0), T + (l ? 4 : 0) + (r ? 5 : 0), T + (s ? 17 : 0) + (n ? 3 : 0)); });
  edges(M, (x, y, n, s, l, r) => { const X = x * T, Y = y * T; for (const [on, a, b, d, e] of [[s, X - 3, Y + T + 13, X + T + 3, Y + T + 14], [l, X - 5, Y + 2, X - 4, Y + T + 2], [r, X + T + 4, Y + 2, X + T + 5, Y + T + 2]]) if (on) for (let i = 0; i < 5; i++) { const k = p.r(); p.line([[a + (d - a) * k + p.j(3), b + (e - b) * k + p.j(2)], [a + (d - a) * k + 5 + p.j(3), b + (e - b) * k + p.j(2.4)]], '#ffe9c4', 0.8, { alpha: 0.7 }); } });
  for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.floor(x, y)) { const k = (x % 2) + (y % 2), col = ['#f6e6cc', '#dd9a86', '#c2584c'][k]; slab(p, x * T, y * T, T, T, col, { angle: () => k === 1 ? (x % 2 ? 1.55 : 0.02) : p.r() < 0.5 ? 1.55 : 0.02, len: 6, dens: 0.55, w: 0.7, edge: 0, base: 0.88, spread: 0.16, light: () => 0.6, wob: 0 }); }
  edges(M, (x, y, n, s, l, r) => {
    const X = x * T, Y = y * T; if (s) { for (let i = 0; i < 4; i++) { const a = X + i * 4; strokes(p, [[a, Y + T], [a + 4, Y + T], [a + 4, Y + T + 7 + (i % 2)], [a + 2, Y + T + 10], [a, Y + T + 7 + ((i + 1) % 2)]], (x % 2 ? i % 2 : 1 - i % 2) ? '#a8443f' : '#e6cdb4', { angle: up, len: 5, dens: 1, edge: 0.5, light: (u, v) => 0.6 - v * 0.45 }); } p.line([[X, Y + T], [X + T, Y + T]], '#5a2430', 1); }
    const hem = (a, b) => { for (let i = 0; i < 4; i++) { const k = i / 4 + 0.05, q = k + 0.13; p.line([[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]], '#fff6e2', 0.8); } }, o = { smooth: false, wob: 0.3 };
    if (n) { p.line([[X, Y], [X + T, Y]], '#5a2430', 1.1, o); hem([X, Y + 2], [X + T, Y + 2]); } if (l) { p.line([[X, Y], [X, Y + T]], '#5a2430', 1.1, o); hem([X + 2, Y], [X + 2, Y + T]); } if (r) { p.line([[X + T, Y], [X + T, Y + T]], '#5a2430', 1.1, o); hem([X + T - 2, Y], [X + T - 2, Y + T]); } if (s) hem([X, Y + T - 2], [X + T, Y + T - 2]);
  });
  for (const [x, y] of [[70, 86], [176, 238], [60, 372], [170, 440]]) for (let i = 0; i < 9; i++) p.dot(x + p.j(8), y + p.j(5), 0.4 + p.r() * 0.6, '#a8643a'); // crumbs
}

/* ---------- The Shed: a floor of planks over a wall of pegboard ---------- */
export function paintShedBack(p, w, h) {
  slab(p, 0, 0, w, h, '#48687c', { angle: (x, y) => 1.5 + Math.sin(y * 0.02) * 0.08, len: 14, dens: 0.34, edge: 0, base: 0.86, spread: 0.17, light: (u, v) => 0.42 + Math.sin(u * 7 + v * 9) * 0.08 });
  for (let y = 6; y < h; y += 13) for (let x = 6; x < w; x += 13) { p.dot(x + 0.5, y + 0.6, 1.2, '#7f9fae'); p.dot(x, y, 1.1, '#1d2c40'); }
}
export function paintShedFloor(p, M) {
  const c = p.c; edges(M, (x, y, n, s, l, r) => { c.fillStyle = '#141a3458'; c.fillRect(x * T + (l ? 3 : 0), y * T, T + (r ? 6 : 0), T + (s ? 15 : 0)); });
  for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.floor(x, y) && !M.floor(x - 1, y)) { let e = x; while (M.floor(e, y)) e++; for (const k of [0, 8]) { let a = x * T; while (a < e * T) { const b = Math.min(e * T, a + 34 + p.r() * 60), q = mix('#c08c5a', ['#8a5a44', '#e6b87c', '#a87a62'][Math.floor(p.r() * 3)], p.r() * 0.5); slab(p, a, y * T + k, b - a, 8, q, { angle: flat, len: 12, dens: 0.36, edge: 0.5, spread: 0.24, light: (u, v) => 0.7 - v * 0.24, wob: 0.2 }); p.dot(a + 2.2, y * T + k + 4, 0.55, '#4a3a4a'); p.dot(b - 2.2, y * T + k + 4, 0.55, '#4a3a4a'); a = b; } } }
  edges(M, (x, y, n, s, l, r) => { const X = x * T, Y = y * T, o = { smooth: false, wob: 0.4 }; if (s) { for (let i = 0; i < 2; i++) slab(p, X + i * 8, Y + T, 8, 7, i ? '#7a5038' : '#8a5f44', { angle: up, len: 4, dens: 1, edge: 0.7, light: (u, v) => 0.6 - v * 0.5 }); p.line([[X, Y + T], [X + T, Y + T]], INK, 1.1, o); } if (n) p.line([[X, Y], [X + T, Y]], INK, 1.1, o); if (l) p.line([[X, Y], [X, Y + T]], INK, 1.1, o); if (r) p.line([[X + T, Y], [X + T, Y + T]], INK, 1.1, o); });
  for (const [x0, y0, x1, y1] of [[128, 466, 128, 378], [129, 382, 77, 328], [78, 332, 78, 248], [76, 251, 162, 219], [160, 223, 160, 140]]) { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * 2.7, ny = Math.cos(a) * 2.7, m = Math.max(1, Math.round(L / 44)); for (let i = 0; i < m; i++) { const A = i / m, B = Math.min(1, (i + 1.05) / m), P = (k, s) => [x0 + (x1 - x0) * k + nx * s + p.j(0.4), y0 + (y1 - y0) * k + ny * s + p.j(0.4)]; strokes(p, [P(A, -1), P(B, -1), P(B, 1), P(A, 1)], '#58aede', { angle: () => a, len: 9, dens: 0.8, edge: 0.45, base: 0.8, light: () => 0.6 }); } } // blue tape, torn off in arm's lengths
  for (const [x, y] of [[74, 410], [180, 386], [90, 270], [150, 336], [70, 150], [184, 104], [104, 350]]) for (let i = 0; i < 4; i++) { const a = x + p.j(12), b = y + p.j(7), r = 1.6 + p.r() * 1.8; p.line(Array.from({ length: 8 }, (_, k) => [a + Math.cos(k * 0.95) * r * (1 - k * 0.07), b + Math.sin(k * 0.95) * r * 0.7 * (1 - k * 0.07)]), '#f0cf96', 0.9); } // shavings
}

/* ---------- The back room ---------- */
export function paintBack(p) {
  const c = p.c; slab(p, 0, 0, 208, 48, '#7f9a80', { angle: up, len: 11, dens: 0.36, edge: 0, light: (u, v) => 0.66 - Math.abs(u - 0.5) * 0.5 }); for (let x = 19; x < 192; x += 11) p.line([[x, 0], [x, 42]], '#5c7a62', 0.8, { alpha: 0.5 }); sprigs(p, 24.5, 192, 6, 40, '#4f6a4c', '#f3dfc0'); fade(p, 0, 0, 208, 16, '#2a1838', '80');
  slab(p, 16, 41.5, 176, 6.5, '#8a563e', { angle: flat, len: 12, dens: 0.8, edge: 0.7, light: (u, v) => 0.95 - v * 0.7 }); boards(p, 16, 48, 176, 128, '#b57a50'); fade(p, 16, 48, 176, 14, '#2a1838', '90'); fade(p, 16, 48, 24, 128, '#2a1838', '80', 'right'); fade(p, 168, 48, 24, 128, '#2a1838', '80', 'left');
  for (const [x, y, w, h] of [[0, 0, 16, 176], [192, 0, 16, 176], [0, 160, 84, 16], [124, 160, 84, 16]]) slab(p, x, y, w, h, '#5b4660', { angle: w > h ? flat : up, len: 10, dens: 0.42, edge: 0.8, light: () => 0.42 });
  c.fillStyle = '#2a183850'; c.fillRect(61.5, 90, 88, 51); slab(p, 60, 88, 88, 50, '#a8503e', { angle: flat, len: 6, dens: 0.6, edge: 0.9 }); slab(p, 65, 92, 78, 42, '#dcb670', { angle: flat, len: 6, dens: 0.6, edge: 0.5 }); for (let y = 97; y < 132; y += 7) { const pts = []; for (let x = 67; x <= 141; x += 5.2) pts.push([x, y + (pts.length % 2 ? 3 : 0)]); p.line(pts, ['#4a7f8c', '#a8503e', '#6d8f5a'][((y - 97) / 7) % 3], 1.3, { smooth: false, alpha: 0.85 }); } for (let x = 61; x < 148; x += 3.4) for (const [y, d] of [[88, -3], [138, 3]]) p.line([[x, y], [x + p.j(0.6), y + d]], '#e6cda0', 0.8);
  put(c, 'window', 104, 24);
  const paper = (x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#2a183855'; c.fillRect(-7, -6, 16, 14); slab(p, -8, -7, 16, 13, '#fbf3e2', { len: 5, dens: 0.4, edge: 0.6 }); f(); p.rect(-2.4, -8.4, 5, 2.6, '#5fb3e0', { ew: 0.3, gap: 0.6 }); c.restore(); };
  paper(66, 26, -0.05, () => { p.rect(-5, -3, 6, 5, '#8a7aa8', { ew: 0.4, gap: 0.7 }); p.oval(4, 0, 1.5, 1.5, '#f7c63c', { ew: 0.3 }); p.shape([[2, 5], [3, 1.6], [5, 1.6], [6, 5]], '#f7c63c', { ew: 0.3 }); }); paper(140, 21, 0.06, () => { p.line([[-5, 3], [0, -3], [5, 3]], '#e6a83a', 1.4); p.dot(-3, -3, 1.4, '#ea604a'); }); paper(157, 30, -0.03, () => { for (const [x, s, q] of [[-4, 0.8, '#f7c63c'], [0, 1, '#2fa79c'], [4, 1.4, '#8a6a4a']]) p.line([[x, 4], [x, 4 - 4 * s]], q, 2); });
}

/* ---------- Things that stand in these places ---------- */
defineArt('house', [-36, -92, 72, 96], (p, arg) => {
  const [wall, roof, door, lit] = { a: ['#c48a62', '#6c4668', '#3f6a6a', 1], b: ['#8fa4bf', '#46568a', '#c9583f', 1], c: ['#d0ae6c', '#8a4a44', '#4a5a86', 0], d: ['#94809f', '#4d3a6e', '#d99a3f', 1], tilt: ['#7d74a8', '#3f3766', '#4aa79a', 1] }[arg], trim = '#efe2cc', side = (u, v) => 0.84 - u * 0.4 - v * 0.2;
  slab(p, 13, -86, 8, 24, '#a85a48', { angle: flat, len: 4, dens: 1, light: (u) => 0.8 - u * 0.5 }); slab(p, 11.6, -88, 10.8, 3.4, '#c98a70', { len: 4, dens: 1 });
  slab(p, -26, -47, 52, 47, wall, { angle: flat, len: 9, dens: 0.62, light: side, edge: 1 }); for (let y = -43; y < 0; y += 4.4) p.line([[-25.4, y], [25.4, y]], mix(wall, '#2f2560', 0.5), 0.45, { alpha: 0.6 });
  strokes(p, [[-26, -46], [0, -72], [26, -46]], mix(wall, trim, 0.2), { angle: up, len: 7, dens: 0.6, light: side }); sashed(p, -4.5, -62, 9, 11, lit, lit ? '#e0a090' : null);
  for (const s of [-1, 1]) strokes(p, [[s * 34, -42], [s * 34, -46], [0, -80], [0, -74]], roof, { angle: () => s * 0.79, len: 7, dens: 1, light: () => s < 0 ? 0.75 : 0.35, edge: 0.9 });
  for (const x of [-21, 9]) { sashed(p, x, -37, 12, 14, lit, x < 0 ? '#c9705a' : '#efe0c4'); for (const s of [-4.6, 13.6]) slab(p, x + s, -38, 3, 16, roof, { angle: flat, len: 3, dens: 1.2, edge: 0.5 }); }
  planter(p, -21, -19, 12); slab(p, -7, -24, 14, 24, trim, { angle: up, len: 6, dens: 0.8, edge: 0.7 }); slab(p, -5, -21, 10, 21, door, { angle: up, len: 6, dens: 1, light: (u) => 0.8 - u * 0.4 }); slab(p, -3, -19, 6, 5, lit ? '#ffd375' : '#4a5684', { len: 3, dens: 1.2, edge: 0.4 }); p.dot(3, -10, 0.9, '#ffe08a'); strokes(p, [[-10, -24], [0, -31], [10, -24]], roof, { len: 5, dens: 1, edge: 0.8 }); slab(p, -9, -2, 18, 4, '#b9adb4', { angle: flat, len: 5, dens: 1, edge: 0.6 });
  for (let i = 0; i < 16; i++) { const x = p.r() < 0.5 ? -26 + p.r() * 14 : 12 + p.r() * 14; p.line([[x, 1], [x + p.j(2), -3 - p.r() * 5]], '#4f7a55', 0.8); }
});
const canopy = (arg) => arg === 'odd' ? ['#7a6ab8', '#9a7fd0', '#5a4a98', '#c08ad0'] : arg === 'late' ? ['#c9763a', '#b5503a', '#d9a03f', '#a8453f'] : ['#7f8f4a', '#c98a3f', '#5f8250', '#d1a546'];
defineArt('tree', [-28, -68, 56, 71], (p, arg) => {
  strokes(p, [[-5, 1], [-3.4, -14], [-3, -30], [3, -30], [3.4, -14], [6, 1]], '#7a5044', { angle: up, len: 8, dens: 1.1, light: (u) => 0.85 - u * 0.7, edge: 1 }); p.line([[-2, -24], [-10, -38]], '#5a3a3c', 1.8); p.line([[2, -26], [10, -40]], '#5a3a3c', 1.8);
  const q = canopy(arg); for (const [x, y, r, k] of [[-11, -32, 12, 2], [12, -33, 12, 2], [0, -30, 11, 2], [-14, -44, 12, 0], [14, -45, 12, 1], [0, -42, 14, 0], [-6, -54, 12, 3], [8, -55, 11, 1]]) { p.oval(x, y, r * 0.86, r * 0.84, mix(q[k], '#2f2560', 0.42), { edge: null, base: 0.05, shade: 0.4 }); }
  for (const [x, y, r, k] of [[-11, -32, 12, 2], [12, -33, 12, 2], [0, -30, 11, 2], [-14, -44, 12, 0], [14, -45, 12, 1], [0, -42, 14, 0], [-6, -54, 12, 3], [8, -55, 11, 1]]) tuft(p, x, y, r, q[k], 0.62 - x * 0.008);
  for (let i = 0; i < 26; i++) { const a = p.r() * TAU, r = 0.8 + p.r() * 0.25, x = Math.cos(a) * 22 * r, y = -43 + Math.sin(a) * 19 * r; p.oval(x, y, 1.5, 1, q[i % 4], { edge: null, gap: 0.7, shade: 0.2 }); }
});
defineArt('bush', [-15, -18, 30, 21], (p) => { p.shape([[-11, 0], [-12, -7], [-4, -12], [5, -12], [12, -6], [11, 0]], '#46694f', { edge: null }); for (const [x, y, r] of [[-7, -5, 6], [6, -5, 6.4], [0, -9, 6]]) tuft(p, x, y, r, '#6d8f55', 0.6); for (let i = 0; i < 7; i++) p.dot(p.j(9), -5 + p.j(4), 0.9, '#d1553f'); });
defineArt('hedge', [-10, -20, 20, 23], (p, arg) => { const q = arg === 'odd' ? '#6a5ab0' : '#4f7d52'; p.shape([[-9, 2], [-9, -11], [-3, -14 - p.r() * 2], [3, -14 + p.r()], [9, -11], [9, 2]], mix(q, '#2f2560', 0.3), { edge: mix(q, INK, 0.7), ew: 0.7, wob: 0.6, base: 0.05 }); for (const [x, y] of [[-5, -3], [5, -3], [-5, -10], [5, -10], [0, -7]]) tuft(p, x, y, 5.4, q, 0.58 - (y + 7) * 0.03); for (let i = 0; i < 3; i++) p.oval(p.j(7), -6 + p.j(6), 1.3, 0.9, arg === 'odd' ? '#c08ad0' : '#d1a546', { ew: 0.3, gap: 0.7 }); });
export { clamp };
