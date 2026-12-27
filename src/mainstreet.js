// Main Street drawn the long way: every surface built from separate pencil strokes that follow its shape, over paper that's allowed to show.
import { mix, INK, defineArt, view, canvas, Pencil, art, defBox, put, clamp, drawText } from './gfx.js';

const TAU = 6.2832, COOL = '#3a2f78', WARM = '#ffe2a0';
/** Colour a shape in with real strokes. light(u, v) is 0..1 across the shape; angle(x, y) is which way the pencil moves there. */
export function strokes(p, pts, col, { light = () => 0.6, angle = () => -0.9, len = 7, w = 0.8, dens = 0.34, base = 0.55, edge = 0.8, smooth = false, paper = '#efdfc6', shadow = COOL, glow = WARM, spread = 0.2, alpha = 0.62, wob = 0.3 } = {}) {
  const c = p.c, path = p.path(pts, { smooth, wob }), [x0, y0, x1, y1] = p.bounds(pts), W = x1 - x0, H = y1 - y0, N = 9, bins = Array.from({ length: N }, () => new Path2D());
  c.save(); c.clip(path); c.fillStyle = mix(paper, col, base); c.fillRect(x0 - 1, y0 - 1, W + 2, H + 2);
  for (let i = 0, n = W * H * dens; i < n; i++) {
    const x = x0 + p.r() * W, y = y0 + p.r() * H, l = clamp(light((x - x0) / W, (y - y0) / H, x, y) + p.j(spread), 0, 0.999), a = angle(x, y) + p.j(0.13), L = len * (0.6 + p.r() * 0.8), dx = Math.cos(a) * L / 2, dy = Math.sin(a) * L / 2, b = bins[Math.floor(l * N)];
    b.moveTo(x - dx, y - dy); b.quadraticCurveTo(x + p.j(0.6), y + p.j(0.6), x + dx, y + dy);
  }
  bins.forEach((b, i) => { const l = i / (N - 1); c.strokeStyle = l < 0.5 ? mix(col, shadow, (0.5 - l) * 1.35) : mix(col, glow, (l - 0.5) * 1.15); c.globalAlpha = alpha; c.lineWidth = w * (l < 0.3 ? 1.2 : 1); c.stroke(b); });
  c.restore(); c.globalAlpha = 1; if (edge) line(p, path, mix(col, '#1c1530', 0.78), edge);
}
function line(p, path, col, w) { const c = p.c; c.strokeStyle = col; c.globalAlpha = 0.85; c.lineWidth = w * 0.75; c.stroke(path); c.save(); c.translate(w * 0.4, w * 0.45); c.globalAlpha = 0.55; c.stroke(path); c.restore(); c.globalAlpha = 1; }
export const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const slab = (p, x, y, w, h, col, o) => strokes(p, box(x, y, w, h), col, o);
export const round = (x, y, rx, ry, n = 14) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * rx, y + Math.sin(i / n * TAU) * ry]);
export const flat = () => 0.03;

/* ---------- Sky ---------- */
const TONES = { day: { sky: [[0, '#4f93c4'], [0.3, '#86bdd6'], [0.6, '#cfe0cf'], [0.8, '#f8dba6'], [1, '#f4b581']], cloud: ['#fffaf0', '#f6d3b0', '#8fa9c4'], hill: ['#a9bfc0', '#8ba79a'], roof: '#8795a0' }, dusk: { sky: [[0, '#2c2f6c'], [0.26, '#5b4a92'], [0.46, '#a85c93'], [0.64, '#ea7f6e'], [0.8, '#fdb066'], [1, '#ffe29a']], cloud: ['#ffd9a0', '#f58f7c', '#60488c'], hill: ['#9b6a92', '#6d4f86'], roof: '#54437a' } };
const at = (st, t) => { let i = 0; while (i < st.length - 2 && t > st[i + 1][0]) i++; return mix(st[i][1], st[i + 1][1], clamp((t - st[i][0]) / (st[i + 1][0] - st[i][0]), 0, 1)); };
const flow = (x, y) => -0.16 + Math.sin(x * 0.021 + y * 0.034) * 0.34 + Math.sin(y * 0.06) * 0.12;
function skyPage(p, w, h, T, hour) {
  const c = p.c, g = c.createLinearGradient(0, 0, 0, h); T.sky.forEach(([k, q]) => g.addColorStop(k, mix(q, '#efdfc6', 0.22))); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0, n = w * h * 0.34; i < n; i++) { const x = p.r() * w, y = p.r() * h, t = clamp(y / h + p.j(0.09), 0, 1), a = flow(x, y), L = 6 + p.r() * 15, q = at(T.sky, t), k = p.r(); c.strokeStyle = k < 0.12 ? mix(q, at(T.sky, clamp(t + 0.3, 0, 1)), 0.7) : k < 0.55 ? mix(q, '#ffffff', 0.12) : mix(q, '#2b2168', 0.13); c.globalAlpha = 0.42; c.lineWidth = 0.6 + p.r() * 0.7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2, x + Math.cos(flow(x + L, y)) * L, y + Math.sin(flow(x + L, y)) * L); c.stroke(); }
  c.globalAlpha = 1;
  const bank = (x, y, s) => { for (const [ox, oy, r] of [[-27, 3, 9], [-15, -3, 12], [0, -8, 15], [15, -4, 12], [28, 2, 9], [40, 4, 6]]) { const X = x + ox * s, Y = y + oy * s, R = r * s; c.save(); c.beginPath(); c.rect(X - R * 2, y - 40 * s, R * 4, 40 * s + 5 * s); c.clip(); for (let i = 0, n = R * R * 1.5; i < n; i++) { const a = p.r() * TAU, q = Math.sqrt(p.r()) * R, u = X + Math.cos(a) * q, v = Y + Math.sin(a) * q * 0.85, l = 0.5 + (Y - v) / R * 0.5 - (u - X) / R * 0.2 + p.j(0.24), k = a + 1.57; c.strokeStyle = hour === 'dusk' ? (l > 0.68 ? T.cloud[2] : l > 0.36 ? T.cloud[1] : T.cloud[0]) : (l > 0.45 ? T.cloud[0] : l > 0.2 ? T.cloud[1] : T.cloud[2]); c.globalAlpha = 0.6; c.lineWidth = 0.9; c.beginPath(); c.moveTo(u, v); c.quadraticCurveTo(u + Math.cos(k) * 2, v + Math.sin(k) * 2, u + Math.cos(k + 0.5) * 4, v + Math.sin(k + 0.5) * 4); c.stroke(); } c.restore(); } c.globalAlpha = 1; };
  bank(w * 0.22, 82, 1.1); bank(w * 0.93, 52, 1.0); bank(w * 0.5, 108, 0.6);
  if (hour === 'dusk') { for (let i = 0; i < 46; i++) { const x = p.r() * w, y = p.r() ** 1.6 * 74, s = 0.5 + p.r(); p.line([[x - s, y], [x + s, y]], '#fff1c4', 0.4, { alpha: 0.8 }); p.line([[x, y - s], [x, y + s]], '#fff1c4', 0.4, { alpha: 0.8 }); } const mx = w * 0.3, my = 34; for (let r = 24; r > 9; r -= 2.2) { c.globalAlpha = 0.13; c.strokeStyle = '#ffeec0'; c.lineWidth = 1.3; c.stroke(p.path(round(mx, my, r, r), { wob: 0.5 })); } c.globalAlpha = 1; strokes(p, round(mx, my, 8, 8), '#ffeebc', { light: (u, v) => 0.95 - u * 0.4, angle: (x, y) => Math.atan2(y - my, x - mx) + 1.57, len: 4, edge: 0.4, smooth: true }); }
  for (const [x, y, s] of [[0.56, 40, 2.6], [0.6, 36, 2.2], [0.635, 41, 2.3], [0.67, 35, 1.8], [0.7, 39, 1.6]]) p.line([[w * x - s, y - s * 0.5], [w * x - s * 0.4, y - s * 0.8], [w * x, y], [w * x + s * 0.5, y - s * 0.8], [w * x + s, y - s * 0.4]], '#2c2350', 0.7);
}
/** A round-headed tree a long way off, one leaf-stroke at a time. */
export function tuft(p, x, y, r, col, l0 = 0.5) { const c = p.c; for (let i = 0, n = r * r * 1.5; i < n; i++) { const a = p.r() * TAU, q = Math.sqrt(p.r()) * r, u = x + Math.cos(a) * q * 0.86, v = y + Math.sin(a) * q, l = clamp(l0 - Math.cos(a) * q / r * 0.32 - Math.sin(a) * q / r * 0.42 + p.j(0.24), 0, 1); c.strokeStyle = l < 0.5 ? mix(col, COOL, (0.5 - l) * 1.3) : mix(col, WARM, (l - 0.5) * 1.1); c.globalAlpha = 0.72; c.lineWidth = 0.9; c.beginPath(); c.moveTo(u, v); c.lineTo(u + 1.2 + p.j(1), v - 1.4 + p.j(1)); c.stroke(); } c.globalAlpha = 1; }
export const farRich = (hour) => {
  const T = TONES[hour === 'day' ? 'day' : 'dusk'], dusk = hour !== 'day';
  return [
    { depth: 0, h: 192, paint: (p, w) => skyPage(p, w, 192, T, dusk ? 'dusk' : 'day') },
    { depth: 0.16, h: 192, paint(p, w) { const top = (x) => 122 + Math.sin(x * 0.016 + 1) * 10 + Math.sin(x * 0.05) * 3, pts = [[-8, 194]]; for (let x = -8; x < w + 16; x += 8) pts.push([x, top(x)]); pts.push([w + 12, 194]); strokes(p, pts, T.hill[0], { light: (u, v) => 0.7 - v * 0.4, angle: (x) => Math.cos(x * 0.016 + 1) * 0.3, len: 11, dens: 0.2, edge: 0, base: 0.8 }); } },
    { depth: 0.4, h: 192, paint(p, w) {
      const col = T.roof, trees = dusk ? ['#a85a5a', '#c47a4e', '#7a4f7a'] : ['#cf8a45', '#b9643f', '#9fa05a'];
      for (let x = -6; x < w + 10; x += 13 + p.r() * 12) tuft(p, x, 134 + p.r() * 14, 11 + p.r() * 8, trees[Math.floor(p.r() * 3)], 0.42);
      for (let x = 4, i = 0; x < w; i++) { const a = 24 + p.r() * 18, t = 128 + p.r() * 12, q = mix(col, trees[i % 3], 0.18); strokes(p, box(x, t + 8, a, 66), q, { dens: 0.22, light: (u) => 0.72 - u * 0.5 }); strokes(p, [[x - 3, t + 9], [x + a / 2, t - 4], [x + a + 3, t + 9]], mix(q, INK, 0.2), { dens: 0.4, angle: () => 0.5 }); p.rect(x + a * 0.7, t - 5, 3.4, 9, mix(q, INK, 0.25), { ew: 0.5 }); if (dusk) for (let k = 0; k < 2; k++) if (p.r() < 0.75) p.rect(x + 5 + k * 10, t + 14, 3.6, 5, '#ffd37a', { shade: 0, base: 0, ew: 0.4 }); x += a + 8 + p.r() * 18; }
      const X = w * 0.7, q = mix(col, '#ffffff', 0.16); strokes(p, box(X - 7, 98, 14, 60), q, { light: (u) => 0.85 - u * 0.7, dens: 0.5 }); strokes(p, [[X - 9, 99], [X, 58], [X + 9, 99]], mix(col, INK, 0.1), { light: (u) => 0.8 - u * 0.7, dens: 0.6, angle: () => 1.3 }); p.line([[X, 58], [X, 50]], INK, 0.8); p.line([[X - 2.4, 53], [X + 2.4, 53]], INK, 0.8); p.oval(X, 108, 3.2, 3.2, dusk ? '#ffe2a0' : '#f3ead8', { shade: 0, ew: 0.5 }); p.line([[X, 108], [X, 105.6]], INK, 0.5); p.line([[X, 108], [X - 1, 105.8]], INK, 0.5); // five to eleven, always
      const K = w * 0.38, leg = mix(col, INK, 0.35), tank = mix(col, '#ffffff', 0.22); for (const d of [-13, -4.5, 4.5, 13]) p.line([[K + d * 0.8, 66], [K + d * 1.35, 160]], leg, 1.5); for (const y of [74, 92, 110]) { p.line([[K - 12, y], [K + 13, y + 14]], leg, 0.6); p.line([[K + 12, y], [K - 13, y + 14]], leg, 0.6); }
      strokes(p, [[K - 19, 40], [K - 19.6, 57], [K - 12, 66], [K, 70], [K + 12, 66], [K + 19.6, 57], [K + 19, 40]], tank, { light: (u, v) => 0.95 - u * 0.75 - v * 0.15, angle: () => 1.5, len: 9, dens: 0.8 }); strokes(p, [[K - 21, 41], [K - 11, 30], [K, 25], [K + 11, 30], [K + 21, 41]], mix(col, '#a84a4a', 0.35), { light: (u) => 0.9 - u * 0.8, angle: (x) => 1.57 + (x - K) * 0.05, dens: 0.9 }); for (let y = 60; y > 57; y -= 2) p.line([[K - 22, y], [K + 22, y]], leg, 0.7); for (let x = -20; x <= 20; x += 5) p.line([[K + x, 56], [K + x, 60]], leg, 0.5); p.line([[K, 25], [K, 18]], leg, 1); p.dot(K, 17, 1.5, dusk ? '#ff8a70' : '#c9483f'); p.text('WICKETT', K, 44.5, mix(col, INK, 0.62), 9); } },
  ];
};

/* ---------- Shopfronts ---------- */
export const TALL = { bev: 84, pruitt: 121, okafor: 82, bank: 112, regal: 112, shoe: 82, arcade: 94, dime: 92 };
const HUE = { bev: '#ecc48f', pruitt: '#b5583f', okafor: '#7fb8ad', bank: '#c8b69a', regal: '#c46f80', shoe: '#a9a078', arcade: '#8672b4', dime: '#d8946c' };
export function sashed(p, x, y, w, h, lit, curtain) {
  slab(p, x - 2, y - 2, w + 4, h + 4, '#efe0c4', { dens: 0.8, len: 4, edge: 0.7 }); slab(p, x, y, w, h, lit ? '#ffcf74' : '#4a5684', { light: lit ? (u, v) => 0.9 - v * 0.4 : (u, v) => 0.75 - u * 0.4 - v * 0.3, len: 5, dens: 1, edge: 0.6 });
  if (curtain) for (const s of [0, 1]) strokes(p, s ? [[x + w, y], [x + w * 0.55, y], [x + w * 0.8, y + h * 0.6], [x + w, y + h]] : [[x, y], [x + w * 0.45, y], [x + w * 0.2, y + h * 0.6], [x, y + h]], curtain, { angle: () => 1.4, len: 4, dens: 1.2, edge: 0.4 });
  p.line([[x + w / 2, y], [x + w / 2, y + h]], '#efe0c4', 1.1); p.line([[x, y + h * 0.48], [x + w, y + h * 0.48]], '#efe0c4', 1.1); slab(p, x - 3.4, y + h + 1.6, w + 6.8, 2.6, '#d9c3a0', { len: 4, dens: 1, edge: 0.6, angle: flat });
}
function ivy(p, x, y0, y1, w) { for (let i = 0, n = (y1 - y0) * w * 0.34; i < n; i++) { const y = y0 + p.r() ** 0.8 * (y1 - y0), k = (y - y0) / (y1 - y0), a = x + Math.sin(y * 0.16) * 2 + p.j(w * (0.25 + k * 0.6)); p.oval(a, y, 1.3 + p.r(), 1 + p.r() * 0.7, ['#4f7a4a', '#6d8f4c', '#a8553a', '#c98a3f'][Math.floor(p.r() * 4)], { edge: '#2a2540', ew: 0.25, shade: 0, base: 0.05, gap: 0.8 }); } }
export function planter(p, x, y, w) { for (let i = 0; i < w * 1.6; i++) { const a = x + p.r() * w, h = 2 + p.r() * 4.4; p.line([[a, y], [a + p.j(1), y - h]], ['#4f7a4a', '#6d8f4c'][i % 2], 0.7); if (i % 2) p.dot(a + p.j(0.8), y - h, 0.8 + p.r() * 0.6, ['#e0604c', '#ffd66e', '#e88aa6', '#fbf6ea'][i % 4]); } slab(p, x - 1, y, w + 2, 4, '#8a5a40', { len: 4, dens: 1.2, edge: 0.6, angle: flat }); }
/** A sign on an iron arm, with a picture on it instead of a word. */
function hung(p, x, y, col, draw) { p.line([[x, y - 4], [x + 13, y - 4]], INK, 1.3); p.line([[x, y + 1], [x + 7, y - 4]], INK, 0.8); p.line([[x + 4, y - 4], [x + 4, y]], INK, 0.5); p.line([[x + 11, y - 4], [x + 11, y]], INK, 0.5); strokes(p, round(x + 7.5, y + 6, 7, 6.4), col, { smooth: true, len: 4, dens: 1.2, light: (u, v) => 0.9 - u * 0.5 - v * 0.3 }); draw(x + 7.5, y + 6); }
function shopfront(p, s, base, dusk) {
  const c = p.c, h = TALL[s.id], y = base - h, { x, w, door } = s, shut = s.shut, col = shut ? mix(HUE[s.id], '#8a8298', 0.3) : HUE[s.id], g = base - 40, side = (u, v) => 0.82 - u * 0.42 - v * 0.18 - (v < 0.07 ? 0.3 : 0) - (v > 0.9 ? 0.15 : 0);
  if (s.brick) { slab(p, x, y, w, h, mix(col, '#e8cdb0', 0.35), { light: side, dens: 0.15, edge: 0 }); for (let r = 0; r < h; r += 4.2) for (let i = (r / 4.2) % 2 ? -4 : 0; i < w; i += 8.2) { const X = Math.max(x, x + i), W = Math.min(x + w, x + i + 7.4) - X; if (W < 1.5) continue; const l = side((X - x) / w, r / h) + p.j(0.16), q = l < 0.5 ? mix(col, COOL, (0.5 - l) * 1.1) : mix(col, '#ffcf9a', (l - 0.5) * 0.8), k = p.r(); if (k < 0.07) continue; c.globalAlpha = 0.86; p.poly(box(X, y + r + 0.4, W, 3.3), k > 0.92 ? mix(q, '#5a3a5a', 0.4) : q, { edge: null, shade: 0, gap: 0.8, base: 0.1, hatch: 0.75, wob: 0.2 }); } c.globalAlpha = 1; line(p, p.path(box(x, y, w, h), { smooth: false }), '#33203a', 1); }
  else { slab(p, x, y, w, h, col, { light: side, dens: 0.62, len: 9, angle: s.id === 'okafor' ? () => 1.35 : flat, edge: 1 }); if (s.id !== 'okafor') for (let r = 5; r < h; r += 5) { p.line([[x + 1, y + r], [x + w - 1, y + r]], mix(col, COOL, 0.55), 0.55, { alpha: 0.6 }); p.line([[x + 1, y + r + 0.9], [x + w * 0.6, y + r + 0.9]], mix(col, WARM, 0.6), 0.45, { alpha: 0.6 }); } }
  // The top of every building is its own shape, like hats
  const trim = mix(col, '#f3e2c0', 0.55), hat = (pts, q = col) => strokes(p, pts.map(([a, b]) => [x + a * w, y - b]), q, { light: (u) => 0.85 - u * 0.5, dens: 0.7, edge: 1 });
  if (s.id === 'bev') { hat([[0.16, -1], [0.16, 8], [0.3, 8], [0.36, 16], [0.64, 16], [0.7, 8], [0.84, 8], [0.84, -1]]); p.text('EST. 1949', x + w / 2, y - 12, '#7a4a3a', 6.5); }
  if (s.id === 'pruitt') { for (let i = 0; i < 7; i++) slab(p, x + 4 + i * (w - 13) / 6, y - 6, 5, 8, mix(col, '#e8cdb0', 0.2), { len: 4, dens: 1 }); slab(p, x + 9, y - 20, 9, 15, mix(col, INK, 0.12), { dens: 0.9 }); }
  if (s.id === 'okafor') hat([[0, -1], [0.04, 5], [0.28, 7], [0.5, 15], [0.72, 7], [0.96, 5], [1, -1]]);
  if (['bank', 'regal'].includes(s.id)) hat([[0.1, -1], [0.1, 5], [0.5, 18], [0.9, 5], [0.9, -1]]);
  slab(p, x - 3, y - 4, w + 6, 6, trim, { len: 8, dens: 0.9, angle: flat, light: (u, v) => 0.9 - v * 0.5 - u * 0.2, edge: 0.9 }); for (let i = 4; i < w - 3; i += 7) slab(p, x + i, y + 2, 2.6, 4.4, trim, { len: 3, dens: 1.2, edge: 0.5 });
  c.fillStyle = '#2a1f5244'; c.fillRect(x + 1, y + 2, w - 2, 4.4);
  if (s.tall) { const n = Math.floor(w / 27); for (let i = 0; i < n; i++) { const a = x + (w - n * 25) / 2 + 6 + i * 25; sashed(p, a, y + 15, 13, 24, dusk && s.id === 'pruitt' && i === 2, s.id === 'pruitt' ? ['#7d95b0', null, '#d9705a'][i] : null); strokes(p, [[a - 3, y + 13], [a - 1, y + 9], [a + 6.5, y + 7.4], [a + 14, y + 9], [a + 16, y + 13]], trim, { len: 4, dens: 1, edge: 0.6 }); } if (s.id === 'pruitt') planter(p, x + 59, y + 44, 15); }
  // Somebody took two words off this sign, and the brick remembers them
  if (s.id === 'pruitt') { c.save(); c.globalAlpha = 0.6; drawText(c, '& SON', x + 31, base - 73, '#fbeccb', 11, 'center'); c.restore(); }
  const glass = shut ? '#77798f' : '#8fbccb';
  for (const [a, b] of [[6, door - 11], [door + 11, w - 6]]) if (b - a > 8) { slab(p, x + a - 2, g + 3, b - a + 4, 36, mix(trim, col, 0.35), { len: 5, dens: 0.7, edge: 0.8, light: (u, v) => 0.8 - v * 0.4 }); slab(p, x + a, g + 5, b - a, 27, glass, { angle: () => -1, len: 9, dens: 0.6, light: (u, v) => 0.8 - v * 0.5 - (Math.abs(u - v * 0.4 - 0.2) < 0.1 ? -0.3 : 0), glow: '#ffffff', edge: 0.8 }); if (shut) for (const [q, r] of [[8, 29], [29, 9], [18, 20]]) p.line([[x + a - 1, g + q], [x + b + 1, g + r]], '#8f7458', 3); else for (let k = x + a + 3; k < x + b - 3; k += 6) p.line([[k, g + 33.6], [k, g + 38]], mix(col, COOL, 0.4), 0.6); }
  slab(p, x + door - 10, base - 37, 20, 37, trim, { len: 6, dens: 0.8, edge: 0.8 }); slab(p, x + door - 8, base - 34, 16, 34, shut ? '#6b5f6d' : { bev: '#c04a40', pruitt: '#3f6a52', okafor: '#3f5f8a', arcade: '#c98a35' }[s.id] || '#7a4a3a', { angle: () => 1.5, len: 8, dens: 0.8, light: (u) => 0.75 - u * 0.4 }); slab(p, x + door - 5, base - 29, 10, 13, glass, { len: 5, dens: 0.9, edge: 0.6 }); slab(p, x + door - 5, base - 13, 10, 8, mix('#7a4a3a', shut ? '#6b5f6d' : '#ffffff', 0.12), { len: 4, dens: 0.9, edge: 0.5, alpha: 0.35 }); p.dot(x + door + 5.6, base - 14, 1.1, '#ffd66e'); slab(p, x + door - 11, base - 2, 22, 3.4, '#b5a9a8', { len: 5, dens: 0.8, edge: 0.6, angle: flat });
  if (s.awning) { const n = Math.round((w - 8) / 8), k = (w - 8) / n, A = shut ? mix(s.awning, '#8a8298', 0.4) : s.awning; for (let i = 0; i < n; i++) { const a = x + 4 + i * k; strokes(p, [[a + 0.6, g - 6], [a + k + 0.6, g - 6], [a + k, g + 5], [a + k * 0.75, g + 8.4], [a + k / 2, g + 9], [a + k * 0.25, g + 8.4], [a, g + 5]], i % 2 ? '#fbf0dc' : A, { angle: () => 1.5, len: 6, dens: 1, light: (u, v) => 0.95 - v * 0.6, edge: 0.6 }); } c.fillStyle = '#2a1f5266'; c.fillRect(x + 5, g + 9, w - 10, 3.6); }
  if (s.name && s.id !== 'regal') { const sw = Math.min(w - 8, s.name.length * (s.letters || 10) * 0.52 + 14), sy = g - (s.awning ? 23 : 18), X = x + (w - sw) / 2; c.fillStyle = '#2a1f5250'; c.fillRect(X + 1.6, sy + 2, sw, 14.4); slab(p, X, sy, sw, 14.4, mix(s.sign, shut ? '#a098a8' : '#ffffff', shut ? 0.35 : 0.05), { len: 9, dens: 0.6, angle: flat, light: (u, v) => 0.85 - v * 0.35, edge: 1 }); p.line([[X + 2, sy + 2], [X + sw - 2, sy + 2], [X + sw - 2, sy + 12.6], [X + 2, sy + 12.6], [X + 2, sy + 2]], mix(HUE[s.id], INK, 0.35), 0.6, { smooth: false }); drawText(c, s.name, x + w / 2, sy + 2.2, INK, s.letters || 10, 'center'); }
  // What each one would tell you if you stopped
  if (s.id === 'bev') { planter(p, x + 65, base - 6, 25); hung(p, x + w - 2, base - 58, '#fbe3b4', (a, b) => { p.rect(a - 3.4, b - 2, 6, 5, '#fbf6ea', { ew: 0.6 }); p.oval(a + 3.4, b + 0.4, 1.3, 1.6, null, { ew: 0.6 }); for (const k of [-2, 0.4]) p.line([[a + k, b - 3], [a + k + 0.8, b - 4.4], [a + k, b - 5.6]], INK, 0.5); }); }
  if (s.id === 'pruitt') { ivy(p, x + 4, y + 6, base - 2, 9); p.line([[x + w - 2, base], [x + w + 2.6, base - 26]], '#8a5a3a', 1.2); for (let i = -3; i <= 3; i++) p.line([[x + w + 2.8, base - 26], [x + w + 3 + i, base - 32]], '#4b4a5c', 0.6); slab(p, x + w - 7, base - 10, 8, 10, '#a8713f', { angle: () => 1.5, len: 6, dens: 1.2 }); for (const k of [-7, -3]) p.line([[x + w - 7, base + k], [x + w + 1, base + k]], INK, 0.6); }
  if (s.id === 'okafor') { hung(p, x - 1, base - 57, '#fbf0dc', (a, b) => { p.line([[a - 4.4, b + 2], [a, b - 1.4], [a + 4.4, b + 2], [a - 4.4, b + 2]], INK, 0.8, { smooth: false }); p.line([[a, b - 1.4], [a, b - 3], [a + 1.4, b - 3.8]], INK, 0.7); }); planter(p, x + 8, base - 6, 20); }
  if (s.id === 'regal') { slab(p, x - 7, base - 57, w + 14, 25, dusk ? '#e8dcc4' : '#efe6d8', { angle: flat, len: 10, dens: 0.6, light: (u, v) => 0.8 - v * 0.3 }); for (let k = x - 3; k < x + w + 6; k += 6.6) for (const q of [-55.2, -34]) p.dot(k, base + q, 1.1, '#b3a8b0'); slab(p, x + w / 2 - 6, y - 38, 12, 34, mix(col, '#a8353f', 0.5), { angle: () => 1.5, light: (u) => 0.9 - u * 0.6 }); 'REGAL'.split('').forEach((q, i) => p.text(q, x + w / 2, y - 37 + i * 6.3, '#f7e6b0', 7)); }
  if (shut) { ivy(p, x + w - 6, y + 14, base, 10); for (let i = 0; i < 22; i++) { const a = x + p.r() * w; p.line([[a, base + 1], [a + p.j(2), base - 2 - p.r() * 4]], '#6d8f4c', 0.7); } }
}

/** One fallen leaf. */
export const leafAt = (p, x, y, s = 1) => { const a = p.r() * TAU, q = ['#e8953a', '#d15a3f', '#e0b84a', '#a8453f'][Math.floor(p.r() * 4)], X = Math.cos(a) * 2.3 * s, Y = Math.sin(a) * 1.5 * s; p.shape([[x - X, y - Y], [x - Y * 0.7, y + X * 0.4], [x + X, y + Y], [x + Y * 0.7, y - X * 0.4]], q, { ew: 0.3, shade: 0, gap: 0.8, wob: 0.1 }); p.line([[x - X, y - Y], [x + X * 1.3, y + Y * 1.3]], '#5a2f3a', 0.3); };

/* ---------- The ground ---------- */
export function paintRich(p, w, h, SHOPS, BASE, dusk) {
  const c = p.c; c.clearRect(0, 0, w, h);
  for (let i = 0; i < SHOPS.length - 1; i++) { const A = SHOPS[i], B = SHOPS[i + 1], x = A.x + A.w, g = B.x - x; if (g < 4) continue; tuft(p, x + g / 2, BASE - 42, 15, ['#c9743a', '#b5503a', '#c99a3f'][i % 3]); slab(p, x, BASE - 26, g, 27, '#8a6a5c', { angle: () => 1.5, len: 9, dens: 0.6 }); for (let k = 4; k < g; k += 4.6) p.line([[x + k, BASE - 26], [x + k, BASE]], '#45324a', 0.6); }
  for (const x of [8, 862, 890]) { tuft(p, x, BASE - 34, 26, x > 870 ? '#b5503a' : '#c9843a'); p.line([[x, BASE], [x + 1, BASE - 26]], '#5a3c3c', 3); }
  // Paving, one stone at a time
  slab(p, 0, BASE - 1, w, 33, '#cbb9b8', { angle: flat, len: 10, dens: 0.22, edge: 0 }); for (let x = 0; x < w;) { const a = 17 + p.r() * 9; for (const [y, q] of [[BASE - 1, 15], [BASE + 14, 16]]) slab(p, x + (y > BASE ? 6 : 0), y, a, q, mix('#cdbcb8', ['#b59fb4', '#d9c3a8', '#b8b4c4', '#e0cdb4'][Math.floor(p.r() * 4)], 0.6), { angle: () => 0.05 + p.j(0.4), len: 6, dens: 0.42, light: (u, v) => 0.68 - v * 0.25, edge: 0.45 }); x += a; }
  slab(p, 0, 219, w, 5.4, '#ddd0c4', { angle: flat, len: 12, dens: 0.6, light: (u, v) => 0.95 - v * 0.8, edge: 0.7 });
  slab(p, 0, 224, w, 70, dusk ? '#83789c' : '#938b9c', { angle: (x, y) => Math.sin(x * 0.02) * 0.05, len: 15, dens: 0.4, light: (u, v) => 0.42 + Math.sin(v * 9) * 0.07 + Math.abs(v - 0.5) * 0.14, spread: 0.3, edge: 0 });
  for (let x = 14; x < w; x += 34) slab(p, x, 255.4, 17, 3, '#f2cc6c', { angle: flat, len: 6, dens: 1.1, edge: 0, alpha: 0.75 });
  slab(p, 0, 290.6, w, 4.6, '#ddd0c4', { angle: flat, len: 12, dens: 0.6, edge: 0.7 }); for (let x = 0; x < w;) { const a = 22 + p.r() * 12; slab(p, x, 295, a, 24, mix('#c6b3ba', ['#b59fb4', '#d9c3a8', '#b8b4c4'][Math.floor(p.r() * 3)], 0.55), { angle: () => 0.05 + p.j(0.4), len: 7, dens: 0.42, edge: 0.45 }); x += a; }
  // Pim's hopscotch goes all the way up to eleven
  for (let i = 0; i < 11; i++) { const x = 246 + i * 12, y = 300 + (i % 3 === 1 ? 1 : 0); p.line([[x, y], [x + 11, y + 0.4], [x + 10.4, y + 12], [x - 0.6, y + 11.4], [x, y]], i === 10 ? '#ffd66e' : '#fbf6ea', 0.9, { smooth: false, alpha: 0.75 }); drawText(c, String(i + 1), x + 5.2, y + 1.4, i === 10 ? '#ffd66e' : '#fbf6ea', 8.4, 'center'); }
  slab(p, 0, 319, w, h - 319, dusk ? '#5f7f58' : '#7fa05a', { angle: (x, y) => 1.45 + Math.sin(x * 0.04 + y * 0.05) * 0.4, len: 7, dens: 0.4, light: (u, v, x, y) => 0.52 + Math.sin(x * 0.03 + y * 0.06) * 0.16 - v * 0.1, edge: 0.6, spread: 0.28, glow: '#ffe08a' });
  for (let i = 0; i < 900; i++) { const x = p.r() * w, y = 322 + p.r() * (h - 324), L = 2.5 + p.r() * 3.6; p.line([[x, y], [x + p.j(1.6), y - L]], ['#3f6348', '#a3b464', '#d9c26a', '#4f5f7a'][i % 4], 0.6, { alpha: 0.75 }); }
  for (let i = 0; i < 70; i++) { const x = p.r() * w, y = 326 + p.r() * (h - 330); p.dot(x, y, 0.9, ['#fbf6ea', '#e8b0d0', '#ffd66e'][i % 3]); }
  c.globalAlpha = 1; const leaf = (x, y) => leafAt(p, x, y);
  for (let i = 0; i < 330; i++) { const x = p.r() * w, k = p.r(); leaf(x, k < 0.42 ? 287 + p.r() * 5 : k < 0.62 ? 225 + p.r() * 5 : 296 + p.r() * (h - 300)); } for (const x of [196, 236, 646]) for (let i = 0; i < 40; i++) { const a = p.r() * Math.PI, q = Math.sqrt(p.r()); leaf(x + Math.cos(a) * q * 13, 350 - Math.sin(a) * q * 7); } // raked, for sale
  for (const s of SHOPS) shopfront(p, s, BASE, dusk);
  { const g = c.createLinearGradient(0, BASE, 0, BASE + 12); g.addColorStop(0, '#2a1f5290'); g.addColorStop(1, '#2a1f5200'); c.fillStyle = g; c.fillRect(0, BASE, w, 12); }
  for (const x of [290]) p.oval(x, 376, 44, 17, '#a59fae', { gap: 1.4 });
}

/* ---------- After dark ---------- */
defineArt('pane2', [0, 0, 74, 27], (p, arg) => {
  const [id, W, side] = arg.split(':'), w = +W, c = p.c, d = '#7a3f3a', m = '#b5633f'; c.save(); c.beginPath(); c.rect(0, 0, w, 27); c.clip();
  slab(p, 0, 0, w, 27, '#ffc35c', { light: (u, v) => 1.05 - Math.hypot(u - 0.5, v - 0.35) * 0.9, angle: (x, y) => Math.atan2(y - 9, x - w / 2) + 1.57, len: 5, dens: 1.1, edge: 0, shadow: '#a83f4a', glow: '#fffbe0', base: 0.8 });
  const lampAt = (x) => { p.line([[x, 0], [x, 5]], d, 0.6); p.poly([[x - 4, 8.4], [x - 1.5, 5], [x + 1.5, 5], [x + 4, 8.4]], '#a8453f', { ew: 0.4, gap: 0.8 }); p.dot(x, 9, 1.2, '#fffbe0'); }, body = (x, s = 1, q = d) => { p.oval(x, 13.4, 2.7 * s, 3 * s, q, { edge: null, base: 0, gap: 0.7 }); p.shape([[x - 5.4 * s, 28], [x - 4.4 * s, 19], [x, 16.8], [x + 4.4 * s, 19], [x + 5.4 * s, 28]], q, { edge: null, base: 0, gap: 0.7 }); };
  if (id === 'bev') { lampAt(w * 0.3); lampAt(w * 0.72); if (side === '1') { body(w * 0.3); body(w * 0.7, 0.92); } else body(w * 0.62); slab(p, -1, 21, w + 2, 7, m, { angle: flat, dens: 1 }); p.oval(w * 0.5, 20.4, 4, 1.7, '#fbe3b4', { ew: 0.5 }); p.line([[w * 0.5 - 2, 17], [w * 0.5 - 1, 15], [w * 0.5 - 2, 13]], '#fffbe0', 0.6); } // two cups out, one person
  else if (id === 'pruitt') { lampAt(w * 0.5); if (side === '1') { body(w * 0.36); p.line([[w * 0.36 - 3, 12], [w * 0.36 + 3, 11.4]], '#fbf6ea', 1); } for (let i = 2; i < w; i += 5.4) { const k = p.r() * 5; if (side === '1' && Math.abs(i - w * 0.36) < 7) continue; p.line([[i + 1, 22], [i + 1, 13 + k]], d, 0.9); p.rect(i - 0.6, 11 + k, 3.4, 2.4, m, { ew: 0.4 }); } slab(p, -1, 22, w + 2, 6, m, { angle: flat, dens: 1 }); }
  else if (id === 'okafor') { p.line([[0, 5], [w, 5]], d, 0.8); ['#fbf0dc', '#7fa6c9', '#d9705a', '#4aa79a'].forEach((q, i) => { const x = 4 + i * 8; if (x > w - 4) return; p.line([[x, 5], [x, 7]], d, 0.5); p.shape([[x - 3, 8.4], [x, 7], [x + 3, 8.4], [x + 3, 18 + (i % 2) * 3], [x - 3, 18 + (i % 2) * 3]], q, { ew: 0.4, gap: 0.8 }); }); if (side === '1') body(w * 0.78, 1); }
  else { lampAt(w * 0.5); body(w * 0.34, 0.9); body(w * 0.68); for (const x of [0.12, 0.5, 0.88]) p.rect(w * x - 3, 16, 6, 12, '#5a3f8a', { ew: 0.4 }); }
  c.restore(); p.line([[w / 2, 0], [w / 2, 27]], '#efe0c4', 1); p.line([[0, 0], [w, 0], [w, 27], [0, 27], [0, 0]], INK, 0.9, { smooth: false });
});
/** Light lying on the road in long pencil strokes, the way it does after rain. */
defineArt('shine', [-26, 0, 52, 74], (p) => { const c = p.c; for (let i = 0; i < 190; i++) { const k = p.r() ** 1.3, x = p.j(1) * (7 + k * 13) * (0.4 + p.r() * 0.6), y = k * 64, L = 3 + p.r() * 8; c.strokeStyle = p.r() < 0.3 ? '#fff0b8' : p.r() < 0.5 ? '#ffb45c' : '#f58f6c'; c.globalAlpha = (1 - k) * 0.55; c.lineWidth = 0.7 + p.r() * 0.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + p.j(0.5), y + L); c.stroke(); } c.globalAlpha = 1; });
/** Bulbs strung from lamp to lamp. The lamp works closed, but nobody took these down. */
export function strung(c, t, xs, lit) {
  for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1], n = Math.round((b - a) / 11), sag = 15; c.strokeStyle = '#2a2140'; c.lineWidth = 0.8; c.beginPath(); for (let k = 0; k <= 20; k++) { const u = k / 20; c.lineTo(a + (b - a) * u, 158 + Math.sin(u * Math.PI) * sag * 0.5 - 24 + 14 * (1 - 0)); } c.stroke();
    for (let k = 1; k < n; k++) { const u = k / n, x = a + (b - a) * u, y = 149.6 + Math.sin(u * Math.PI) * sag * 0.5, out = (k + i * 3) % 11 === 0; put(c, 'fairy', x, y, { arg: lit && !out ? 'on' : 'off', rot: view.still ? 0 : Math.sin(t * 1.1 + x) * 0.08 }); } }
}
defineArt('fairy', [-7, -6, 14, 16], (p, arg) => { const c = p.c, on = arg === 'on'; if (on) { const g = c.createRadialGradient(0, 2.6, 0, 0, 2.6, 7); g.addColorStop(0, '#ffe08aa8'); g.addColorStop(1, '#ffe08a00'); c.fillStyle = g; c.fillRect(-7, -6, 14, 16); } p.rect(-0.8, -1.4, 1.6, 2, '#3a3350', { edge: null }); p.oval(0, 2.4, 1.6, 2.1, on ? '#fff0b0' : '#8a86a0', { ew: 0.4, shade: 0, base: 0 }); });

defineArt('car2', [-32, -28, 64, 32], (p, arg) => { const col = arg || '#c98a94', sm = { smooth: true };
  strokes(p, [[-27, -5], [-28, -12], [-24, -15], [-15, -16], [-9, -23.6], [-2, -25], [6, -24.6], [12, -22], [18, -16], [26, -13.6], [28.5, -9], [28, -5]], col, { ...sm, len: 8, dens: 1.1, angle: (x, y) => (y < -15 ? -0.5 : 0.04), light: (u, v) => 1.02 - v * 0.85 - u * 0.1, edge: 1 });
  for (const q of [[[-12.6, -15.6], [-8, -22], [-0.6, -22.8], [-0.6, -15.6]], [[1.6, -15.6], [1.6, -22.8], [7.6, -22.2], [14, -15.6]]]) strokes(p, q, '#a9cbd6', { len: 6, dens: 1.2, angle: () => -1, light: (u, v) => 0.95 - v * 0.6, glow: '#ffffff', edge: 0.7 });
  p.line([[-27, -9.6], [28, -9.4]], '#fbf0dc', 1.5); p.line([[-27, -8.6], [28, -8.4]], '#5a3550', 0.5); p.line([[0.4, -15], [0.6, -6]], '#5a3550', 0.6); p.line([[3, -13], [6, -13]], '#fbf0dc', 0.9);
  for (const x of [-16, 17]) { strokes(p, round(x, -3.6, 5.4, 5.4), '#3f3a52', { smooth: true, len: 3, dens: 2, angle: (a, b) => Math.atan2(b + 3.6, a - x) + 1.57, light: (u, v) => 0.7 - v * 0.5, edge: 0.9 }); p.oval(x, -3.6, 2.5, 2.5, '#d9d0dc', { ew: 0.6, gap: 0.7 }); p.dot(x, -3.6, 0.7, INK); }
  p.oval(26.6, -10.8, 1.6, 1.9, '#fff0b0', { shade: 0, ew: 0.6 }); p.line([[-29, -5.4], [-23, -5.2]], '#d9d0dc', 1.8); p.line([[24, -5.2], [30, -5.4]], '#d9d0dc', 1.8); });

/* ---------- Up close: things growing at the front of the page ---------- */
defineArt('verge', [0, -46, 250, 48], (p) => {
  const blade = (x, h, b, q, w) => p.line([[x, 2], [x + b * 0.3, -h * 0.55], [x + b, -h]], q, w, { alpha: 0.95 });
  for (let i = 0; i < 150; i++) blade(p.r() * 250, 8 + p.r() * 16, p.j(6), ['#2f3f58', '#35304f', '#3f5a52'][i % 3], 1.3); for (let i = 0; i < 90; i++) blade(p.r() * 250, 6 + p.r() * 13, p.j(5), ['#5f7f5a', '#8a9a58', '#4f6a6a'][i % 3], 0.8);
  for (let i = 0; i < 15; i++) { const x = 8 + i * 16.4 + p.j(5), h = 20 + p.r() * 19, b = p.j(7); blade(x, h, b, '#4a5a4a', 0.9); if (i % 3 === 0) for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; p.line([[x + b, -h], [x + b + Math.cos(a) * 3.6, -h + Math.sin(a) * 3]], '#c49ae0', 1.1); } if (i % 3 === 0) p.dot(x + b, -h, 1.4, '#ffd66e'); else if (i % 3 === 1) for (let k = 0; k < 8; k++) p.line([[x + b * (1 - k * 0.03), -h + k * 1.4], [x + b + (k % 2 ? 2 : -2), -h + k * 1.4 - 2]], '#d9a860', 0.8); else p.oval(x + b, -h, 1.6, 2.4, '#b5503a', { ew: 0.5, gap: 0.8 }); }
});
defineArt('bough', [-8, -10, 170, 84], (p) => {
  const lim = (pts, w) => { p.line(pts, '#2a1f38', w, { alpha: 1, wob: 0.5 }); p.line(pts.map(([x, y]) => [x - 0.3, y - w * 0.22]), '#8a5a5a', w * 0.3, { alpha: 0.7, wob: 0.6 }); };
  lim([[-8, 4], [24, 9], [60, 9], [96, 18], [132, 22]], 5); lim([[28, 9], [46, 25], [68, 36]], 2.6); lim([[64, 10], [90, 5], [118, 2]], 2.4); lim([[96, 18], [110, 34], [115, 50]], 2); lim([[6, 6], [16, 26], [18, 44]], 2.4);
  const leaf = (x, y, s, a) => { const c = p.c, q = ['#e8953a', '#cf4f3a', '#e6b74a', '#a83f45', '#c9703a'][Math.floor(p.r() * 5)]; c.save(); c.translate(x, y); c.rotate(a); strokes(p, [[0, 0], [s * 0.45, -s * 0.42], [s * 1.15, -s * 0.3], [s * 1.7, 0], [s * 1.15, s * 0.32], [s * 0.45, s * 0.42]], q, { smooth: true, len: 3, dens: 2.2, w: 0.6, angle: (u, v) => v < 0 ? -0.7 : 0.7, light: (u, v) => 0.85 - v * 0.6, edge: 0.5, wob: 0.12 }); p.line([[-s * 0.3, 0], [s * 1.55, 0]], '#5a2436', 0.45); c.restore(); };
  for (const [x, y] of [[18, 46], [14, 32], [20, 24], [46, 26], [58, 32], [70, 38], [80, 34], [115, 52], [108, 40], [104, 30], [134, 24], [124, 16], [118, 3], [102, 5], [90, 8], [40, 12], [56, 4], [30, 2], [76, 14], [6, 14]]) for (let i = 0; i < 3; i++) leaf(x + p.j(3), y + p.j(3), 4.4 + p.r() * 2.6, 0.9 + p.j(1.5));
});

/* ---------- The page itself ---------- */
let frame = null, frameKey = '';
/** The drawing stops before the paper does: loose strokes run out into a thin bare edge. A small room sits in the middle of its page. */
export function drawPage(c, tint, top = 0, bottom = view.H, left = 0, right = view.W) {
  const W = view.W, H = view.H; top = Math.max(0, Math.round(top)); bottom = Math.min(H, Math.round(bottom)); left = Math.max(0, Math.round(left)); right = Math.min(W, Math.round(right));
  const key = [W, H, view.k, tint, top, bottom, left, right].join();
  if (key !== frameKey) { frameKey = key; const k = view.k, w = right - left, h = bottom - top; frame = canvas(W * k, H * k); const q = frame.getContext('2d'); q.scale(k, k); const p = new Pencil(q, 5); q.fillStyle = tint; q.fillRect(0, 0, W, H);
    if (top > 12 || left > 12) { const dark = mix(tint, '#1b1640', 0.3); for (let i = 0; i < 260; i++) { const x = p.r() * W, y = p.r() * H, L = 10 + p.r() * 30; p.line([[x, y], [x + L * 0.58, y - L * 0.8]], p.r() < 0.5 ? dark : mix(tint, '#ffffff', 0.12), 0.6, { alpha: 0.16 }); } }
    q.globalCompositeOperation = 'destination-out'; q.lineCap = 'round'; q.fillStyle = '#000'; q.fill(p.path([[5, 5.4], [w / 2, 4.8], [w - 5, 5.4], [w - 4.6, h / 2], [w - 5, h - 5], [w / 2, h - 4.6], [5, h - 5], [4.6, h / 2]].map(([x, y]) => [x + left, y + top]), { smooth: false, wob: 0.8 })); q.strokeStyle = '#000';
    for (let i = 0; i < (w + h) * 3.4; i++) { const u = p.r() * (w + h) * 2, [x, y] = u < w ? [u, 5] : u < w * 2 ? [u - w, h - 5] : u < w * 2 + h ? [5, u - w * 2] : [w - 5, u - w * 2 - h], L = 2.5 + p.r() * 5, a = -0.9 + p.j(0.12); q.globalAlpha = 0.5 + p.r() * 0.5; q.lineWidth = 0.6 + p.r() * 0.9; q.beginPath(); q.moveTo(left + x - Math.cos(a) * L / 2, top + y - Math.sin(a) * L / 2); q.lineTo(left + x + Math.cos(a) * L / 2, top + y + Math.sin(a) * L / 2); q.stroke(); } }
  // Only the paper round the edge has anything on it, so only that is laid down
  const k = view.k, m = 12, strip = (x, y, w, h) => { if (w > 0 && h > 0) c.drawImage(frame, x * k, y * k, w * k, h * k, x, y, w, h); }, t = Math.min(H, top + m), b = Math.max(t, bottom - m), l = left + m, r = right - m;
  strip(0, 0, W, t); strip(0, b, W, H - b); strip(0, t, l, b - t); strip(r, t, W - r, b - t);
}
