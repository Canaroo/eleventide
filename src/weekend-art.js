// Saturday and Sunday. The visiting house is a home with everything put on too thick; the church is four windows and what comes through them;
// the basement is the warm underneath of all of it, with the earth drawn in round the outside.
import { mix, INK } from './gfx.js';
import { strokes, slab, box, round, tuft, flat, leafAt } from './mainstreet.js';
import { flowSky } from './storybook.js';
import { clip, fade, boards, up } from './thursday-art.js';

const TAU = 6.2832, sm = { smooth: false };
const frame = (p, x, y, w, h, f) => { p.c.fillStyle = '#2a183866'; p.c.fillRect(x + 1.6, y + 2.2, w, h); slab(p, x, y, w, h, '#d9ae58', { len: 4, dens: 1.1, edge: 0.9 }); p.line(box(x + 2, y + 2, w - 4, h - 4).concat([[x + 2, y + 2]]), '#8a5f34', 0.7, sm); clip(p, x + 3.4, y + 3.4, w - 6.8, h - 6.8, f); };

/* ---------- Halvorsen & Daughter ---------- */
export const hallArt = {
  extra(p, W) {
    const c = p.c; for (let y = 5, r = 0; y < 56; y += 11, r++) for (let x = 20 + (r % 2) * 8; x < W - 16; x += 16) { p.line([[x, y + 4], [x - 3, y], [x, y - 4], [x + 3, y], [x, y + 4]], '#d9c0cc', 0.7, { alpha: 0.7 }); p.dot(x, y, 0.8, '#efd9b0'); } // paper with too much pattern
    // The same painting twice. Nobody's ever noticed
    for (const x of [24, 190]) frame(p, x, 10, 31, 25, () => { slab(p, x, 10, 31, 14, '#a9cdd6', { angle: flat, len: 6, dens: 0.8, edge: 0 }); strokes(p, [[x, 25], [x + 9, 19], [x + 18, 23], [x + 31, 17], [x + 31, 27], [x, 27]], '#7f9a7a', { len: 5, dens: 0.8, edge: 0.5 }); slab(p, x, 26, 31, 9, '#5f97b0', { angle: flat, len: 6, dens: 0.8, edge: 0 }); p.line([[x + 14, 28], [x + 20, 28]], '#fbf0dc', 0.8); });
    slab(p, 16, 46, W - 32, 12, '#8a6478', { angle: up, len: 6, dens: 0.6, edge: 0.7 }); for (let x = 20; x < W - 22; x += 16) p.line(box(x, 48, 12, 8).concat([[x, 48]]), '#5f4058', 0.6, sm);
    // The far door, open, with the light on in it, and curtains held back as if it were a stage
    slab(p, 96, 6, 48, 58, '#efe0c8', { angle: up, len: 8, dens: 0.6, edge: 0.9 }); slab(p, 101, 11, 38, 53, '#ffdf9a', { light: (u, v) => 1.1 - Math.hypot(u - 0.5, v - 0.45) * 0.8, angle: (x, y) => Math.atan2(y - 36, x - 120) + 1.57, len: 6, dens: 0.8, edge: 0.7, shadow: '#c97a5a', glow: '#fffbe6' });
    for (const s of [-1, 1]) { strokes(p, [[120 + s * 40, 2], [120 + s * 19, 2], [120 + s * 20, 22], [120 + s * 27, 38], [120 + s * 26, 62], [120 + s * 39, 62]], '#8a3f58', { smooth: true, angle: () => 1.5 + s * 0.12, len: 10, dens: 1, edge: 0.9, light: (u) => 0.5 + Math.sin(u * 17) * 0.32 }); p.line([[120 + s * 39, 36], [120 + s * 26, 39]], '#e6b84a', 2); p.line([[120 + s * 33, 39], [120 + s * 33, 45]], '#e6b84a', 1.4); } slab(p, 76, 0, 88, 8, '#8a3f58', { angle: up, len: 5, dens: 1, edge: 0.9 }); for (let x = 78; x < 163; x += 4) p.line([[x, 8], [x, 11]], '#e6b84a', 1); c.globalAlpha = 1;
  },
  under(p, W, H) { // carpet: so thick it's kept the shape of everyone who's stood on it
    const x0 = 24, y0 = 72, w = W - 48, h = H - 100; strokes(p, box(x0, y0, w, h), '#a85a6c', { angle: (x, y) => 1.4 + Math.sin(x * 0.09) * Math.cos(y * 0.07) * 0.8, len: 4.4, dens: 0.8, edge: 1, base: 0.8, light: (u, v, x, y) => 0.56 + Math.sin(x * 0.12 + y * 0.05) * 0.08 });
    for (const [d, q, k] of [[6, '#e6b98a', 1.8], [10, '#6d3450', 1.2], [22, '#e6b98a', 1.1]]) p.line(box(x0 + d, y0 + d, w - d * 2, h - d * 2).concat([[x0 + d, y0 + d]]), q, k, sm); const bloom = (x, y) => { for (let i = 0; i < 5; i++) p.oval(x + Math.cos(i * 1.257) * 2.6, y + Math.sin(i * 1.257) * 2.2, 1.7, 1.5, '#efc9b0', { ew: 0.3, gap: 0.8 }); p.dot(x, y, 1, '#e6b84a'); }; for (let x = x0 + 24; x < x0 + w - 18; x += 18) { bloom(x, y0 + 16); bloom(x, y0 + h - 16); } for (let y = y0 + 34; y < y0 + h - 24; y += 18) { bloom(x0 + 16, y); bloom(x0 + w - 16, y); }
    for (const [a, b, d, e, n] of [[120, 226, 122, 86, 13], [112, 170, 62, 130, 7], [128, 150, 186, 128, 7]]) { const g = Math.atan2(e - b, d - a); for (let i = 0; i < n; i++) { const k = i / n, s = i % 2 ? 3 : -3; p.c.save(); p.c.translate(a + (d - a) * k - Math.sin(g) * s, b + (e - b) * k + Math.cos(g) * s); p.c.rotate(g); p.oval(0, 0, 3.4, 1.7, '#8a4058', { edge: null, base: 0.3 }); p.c.restore(); } }
  },
};

/* ---------- The small church ---------- */
export function paintChurch(p, w, h) {
  const c = p.c; slab(p, 0, 0, w, 78, '#ecd6b0', { angle: up, len: 12, dens: 0.34, edge: 0, light: (u, v) => 0.8 - Math.abs(u - 0.5) * 0.4 - (v < 0.2 ? 0.1 : 0) });
  for (const x of [22, 88, 168, 234]) { slab(p, x - 3, 0, 6, 76, '#9a6e50', { angle: up, len: 9, dens: 0.7, edge: 0.8, light: (u) => 0.85 - u * 0.5 }); p.line([[x + 3, 14], [x + 14, 0]], '#9a6e50', 3); p.line([[x - 3, 14], [x - 14, 0]], '#9a6e50', 3); } slab(p, 0, 0, w, 5, '#7a5240', { angle: flat, len: 9, dens: 0.8, edge: 0.8 });
  // Four panes to a window. He's in none of them, but somebody's done a lamp, a boat, a leaf and a bird
  for (const [x, a] of [[55, 0], [201, 1]]) {
    const P = [[x - 16, 62], [x - 16, 28], [x - 10, 16], [x, 8], [x + 10, 16], [x + 16, 28], [x + 16, 62]], hub = [x, 34]; strokes(p, P.map(([X, Y]) => [x + (X - x) * 1.18, 34 + (Y - 34) * 1.12]), '#b08a68', { len: 5, dens: 0.8, edge: 0.9 }); c.save(); c.clip(p.path(P, sm)); const cols = ['#ffd66e', '#8fd0e8', '#f09a8a', '#b9a0e0', '#9fd0a0', '#ffc07a', '#a9dcec', '#f3b0c4']; for (let i = 0; i < 16; i++) { const q = (k, r) => [hub[0] + Math.cos(k) * r, hub[1] + Math.sin(k) * r], A = i / 16 * TAU, B = (i + 1) / 16 * TAU; strokes(p, [q(A, 11), q(A, 48), q(B, 48), q(B, 11)], cols[(i * 3 + a) % 8], { angle: () => A + 1.7, len: 5, dens: 0.8, edge: 0.9, glow: '#ffffff', light: () => 0.75 }); } strokes(p, round(x, 34, 11, 11, 18), '#fff3c4', { smooth: true, len: 5, dens: 0.8, edge: 0.9, glow: '#ffffff', light: () => 0.8 }); c.restore();
    p.line([...P, P[0]], '#3a2a3a', 1.4, sm); if (a) { p.shape([[x - 7, 36], [x + 7, 36], [x + 4, 41], [x - 4, 41]], '#c9583f', { ew: 0.6 }); p.poly([[x, 35], [x, 25], [x + 6, 34]], '#fbf6ea', { ew: 0.6 }); } else { p.shape([[x - 4, 39], [x - 6, 32], [x, 26], [x + 6, 32], [x + 4, 39]], '#ffb83e', { ew: 0.7 }); p.rect(x - 3, 39, 6, 4, '#8a8494', { ew: 0.6 }); }
    for (let i = 0; i < 9; i++) slab(p, x - 17 + i * 3.8, 65.4, 3.2, 10, '#c9c2b4', { angle: up, len: 4, dens: 1, edge: 0.6, light: (u) => 0.9 - u * 0.6 }); p.dot(x + 19, 73, 1.6, '#c9483f'); // the radiators he did on Thursdays
  }
  c.fillStyle = '#2a183855'; c.fillRect(102, 21, 56, 30); slab(p, 100, 18, 56, 30, '#6d4a38', { angle: flat, len: 7, dens: 0.7, edge: 1 }); p.text('HYMN', 128, 19, '#f3e2c0', 6.4); [[111, '44'], [128, '11'], [145, '4']].forEach(([x, s]) => { slab(p, x - 6.4, 29, 12.8, 14, '#fbf3e0', { len: 4, dens: 0.6, edge: 0.6 }); p.text(s, x, 29.4, INK, 10.5); });
  slab(p, 16, 73, w - 32, 7, '#7a4f3e', { angle: flat, len: 11, dens: 0.8, edge: 0.8, light: (u, v) => 0.95 - v * 0.7 }); boards(p, 16, 80, w - 32, h - 94, '#b98058', { step: 12 });
  // What comes through the windows, lying across the floor and over whoever's there
  for (const [x0, dir] of [[40, 1], [190, -1]]) for (const y0 of [118, 322]) for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = x0 + dir * i * 4 + j * 13, y = y0 + i * 9 - j * 3 * dir, q = ['#ffd66e', '#8fd0e8', '#f09a8a', '#b9a0e0', '#9fd0a0'][(i * 2 + j * 3) % 5], P = [[x, y], [x + 12, y - 2.6 * dir], [x + 12 + dir * 3.6, y + 6 - 2.6 * dir], [x + dir * 3.6, y + 8]]; c.save(); c.clip(p.path(P, sm)); c.globalAlpha = 0.3; c.fillStyle = q; c.fillRect(x - 8, y - 8, 32, 24); c.globalAlpha = 0.5; c.strokeStyle = q; c.lineWidth = 0.9; for (let k = -8; k < 24; k += 1.7) { c.beginPath(); c.moveTo(x + k, y - 6); c.lineTo(x + k + dir * 6, y + 12); c.stroke(); } c.restore(); }
  c.fillStyle = '#2a183840'; c.fillRect(111, 84, 36, h - 98); strokes(p, box(112, 82, 32, h - 96), '#b04a48', { angle: flat, len: 5, dens: 0.8, edge: 0.9, light: (u, v) => 0.4 + (Math.abs(u - 0.5) < 0.24 ? 0.26 : 0) }); for (const x of [115, 141]) p.line([[x, 83], [x, h - 15]], '#efc08a', 1.3); for (let y = 90; y < h - 18; y += 12) for (const x of [118.4, 137.6]) p.dot(x, y, 0.8, '#efc08a');
  fade(p, 16, 80, w - 32, 15, '#2a1838', '80'); fade(p, 16, 80, 20, h - 94, '#2a1838', '80', 'right'); fade(p, w - 36, 80, 20, h - 94, '#2a1838', '80', 'left');
  for (const x of [0, w - 16]) slab(p, x, 0, 16, h, '#6d4f5a', { angle: up, len: 10, dens: 0.42, edge: 0.8, light: (u) => x ? 0.55 - u * 0.4 : 0.15 + u * 0.4 }); for (const [a, b] of [[0, 111], [145, w]]) slab(p, a, h - 14, b - a, 14, '#6d4f5a', { angle: flat, len: 10, dens: 0.42, edge: 0.8 }); slab(p, 111, h - 14, 34, 14, '#ffe2a6', { angle: up, len: 6, dens: 0.6, edge: 0.5 }); c.globalAlpha = 1;
}

/* ---------- Downstairs ---------- */
export const foodArt = {
  extra(p, W) {
    const c = p.c; slab(p, 0, 0, W, 9, '#8a7a78', { angle: flat, len: 9, dens: 0.6, edge: 0.7 }); for (const [y, q] of [[6, '#c9a06a'], [11.4, '#9ab0a8']]) { p.line([[10, y], [W - 10, y]], INK, 3.4); p.line([[10, y], [W - 10, y]], q, 2.3); for (let x = 34; x < W; x += 58) p.rect(x, y - 2.4, 5, 4.8, mix(q, INK, 0.3), { ew: 0.5 }); }
    for (const x of [22, 224]) { slab(p, x, 18, 28, 15, '#a9d6e2', { angle: () => -0.2, len: 6, dens: 0.6, edge: 1 }); for (let i = 0; i < 8; i++) p.line([[x + 2 + i * 3.4, 33], [x + 2 + i * 3.4 + p.j(2), 26 + p.r() * 3]], '#5f8a4a', 0.9); if (x < 99) for (const k of [8, 14]) { p.line([[x + k, 18], [x + k, 28]], '#3a3a58', 2.6); p.shape([[x + k - 1.6, 28], [x + k + 4, 30.4], [x + k - 1.6, 30.8]], '#2a2744', { ew: 0.4 }); } p.line([[x + 20, 18], [x + 20, 33]], '#fbf0dc', 1); } // a window at grass height, and somebody's good shoes
    slab(p, 16, 42, W - 32, 16, '#7f9f7c', { angle: up, len: 6, dens: 0.5, edge: 0.6 }); for (let x = 22; x < W - 18; x += 9) p.line([[x, 43], [x, 57]], '#56765a', 0.6);
    c.save(); c.translate(136, 27); c.rotate(-0.012); c.fillStyle = '#2a183844'; c.fillRect(-74, -8, 152, 22); slab(p, -77, -11, 154, 22, '#fffaec', { angle: flat, len: 12, dens: 0.3, edge: 0.9, light: (u) => 0.75 + Math.sin(u * 14) * 0.12 }); p.text('ALL WELCOME. PLEASE STACK CHAIRS', 0, -7, '#3f658c', 10); for (const x of [-76, 71]) p.rect(x, -14, 6, 5, '#5fb3e0', { ew: 0.4, gap: 0.7 }); c.restore();
  },
  under(p) {
    const c = p.c; for (let i = 0; i < 260; i++) p.dot(20 + p.r() * 232, 68 + p.r() * 200, 0.5 + p.r() * 0.6, ['#8f7a78', '#f3e6cc', '#a8705a'][i % 3]);
    for (const [x, y, q] of [[62, 150, '#d9705a'], [204, 150, '#5b8fb8'], [62, 224, '#e0a83e'], [204, 224, '#6d9a6a']]) { c.fillStyle = '#2a183855'; c.beginPath(); c.ellipse(x + 2, y + 7, 34, 15, 0, 0, 7); c.fill(); strokes(p, round(x, y + 4, 33, 15.4, 26), mix(q, '#5a3a4a', 0.35), { smooth: true, angle: up, len: 5, dens: 0.8, edge: 0.9 }); strokes(p, round(x, y, 33, 15, 26), '#fbf3e2', { smooth: true, angle: flat, len: 7, dens: 0.4, edge: 0.8 }); c.save(); c.clip(p.path(round(x, y, 32, 14.4, 26))); for (let i = -36; i < 36; i += 8) { p.line([[x + i, y - 15], [x + i + 1, y + 15]], q, 2.4, { alpha: 0.5 }); p.line([[x - 34, y + i / 2], [x + 34, y + i / 2 + 0.6]], q, 1.6, { alpha: 0.45 }); } c.restore();
      for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.6, X = x + Math.cos(a) * 21, Y = y + Math.sin(a) * 8.6; p.oval(X, Y, 5, 2.7, '#fffdf4', { ew: 0.6 }); p.oval(X + 0.4, Y - 0.3, 2.8, 1.3, ['#e0a858', '#8fae5a', '#c9705a'][i % 3], { ew: 0.35, gap: 0.8 }); if (i % 2) p.rect(X + 5, Y - 4, 3, 4, '#efe0c4', { ew: 0.5 }); } p.rect(x - 1.6, y - 6, 3.2, 6, '#cfe6ea', { ew: 0.5 }); for (const [a, b, k] of [[-3, -10, '#e88aa6'], [0, -12, '#ffd66e'], [3, -10, '#fbf6ea']]) p.oval(x + a, y + b + 1, 2, 1.8, k, { ew: 0.4, gap: 0.7 }); }
  },
};
/** Under the church, with the ground cut away: roots, a lost button, somebody's marble, and the floor overhead. */
export const underground = (p, W, H, m) => {
  const w = m.x1 - m.x0; slab(p, m.x0, m.y0, w, m.y1 - m.y0, '#7a5648', { angle: (x, y) => Math.sin(x * 0.03 + y * 0.05) * 0.5, len: 11, dens: 0.36, edge: 0, spread: 0.24, light: (u, v) => 0.5 - Math.abs(v - 0.5) * 0.3 });
  const gy = Math.max(m.y0 + 6, -34); if (m.y0 < -20) { flowSky(p, m.x0, m.y0, w, gy - m.y0 + 2, [[0, '#7fb4d0'], [1, '#f3dfb4']], { swirl: 1 }); slab(p, 30, m.y0 - 4, W - 60, gy - m.y0 + 6, '#f0e2c8', { angle: flat, len: 10, dens: 0.4, edge: 1 }); for (let y = m.y0 + 3; y < gy; y += 7) p.line([[30, y], [W - 30, y]], '#c9b094', 0.6); for (const x of [58, W - 58]) if (gy - m.y0 > 26) slab(p, x - 7, m.y0 - 2, 14, gy - m.y0 - 12, '#ffd98a', { dens: 0.8, edge: 0.9 }); for (let i = 0; i < 90; i++) { const x = m.x0 + p.r() * w; p.line([[x, gy + 3], [x + p.j(2), gy - 3 - p.r() * 5]], ['#5f8a4a', '#8fa85a', '#c9a84a'][i % 3], 0.9); } for (let i = 0; i < 24; i++) leafAt(p, m.x0 + p.r() * w, gy + p.j(2), 0.9); }
  for (let i = 0; i < 60; i++) { const x = m.x0 + p.r() * w, y = p.r() < 0.35 ? gy + 6 + p.r() * (-gy) : H + p.r() * (m.y1 - H); p.oval(x, y, 1.6 + p.r() * 4, 1.3 + p.r() * 2.6, ['#a89488', '#8f7a86', '#c9b094'][i % 3], { ew: 0.5 }); }
  for (let i = 0; i < 9; i++) { let x = m.x0 + (i + 0.5) * w / 9, y = gy + 2; const pts = [[x, y]]; for (let k = 0; k < 4; k++) { x += p.j(8); y += 5 + p.r() * 3; pts.push([x, y]); } p.line(pts, '#c9a078', 1.2, { alpha: 0.8 }); }
  if (m.y1 > H + 40) { const y = H + 26; p.oval(W * 0.2, y, 4, 4, '#a8643a', { ew: 0.7 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.dot(W * 0.2 + a * 1.2, y + b * 1.2, 0.5); p.oval(W * 0.8, y + 8, 3.6, 3.6, '#8fd0f0', { ew: 0.7 }); p.line([[W * 0.8 - 2, y + 7], [W * 0.8 + 1, y + 10]], '#fbf6ea', 0.8); }
  slab(p, -9, -7, W + 18, 9, '#a89a98', { angle: flat, len: 7, dens: 0.6, edge: 1 }); for (const x of [-9, W - 1]) slab(p, x, -2, 10, H + 10, '#a89a98', { len: 7, dens: 0.6, edge: 0.9 }); slab(p, -9, H - 1, W + 18, 10, '#a89a98', { angle: flat, len: 7, dens: 0.6, edge: 1 });
};
