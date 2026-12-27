// Every drawing in the game, as pencil strokes. The origin is the feet or base centre unless noted.
import { defineArt, INK, PAPER, MOOD, mix, clamp } from './gfx.js';

export const C = {
  hair: '#5a3f58', skin: '#efb88c', teal: '#2fa79c', coral: '#ea604a', jeans: '#4d62a6', white: '#fbf6ea',
  gray: '#8b8a9c', cream: '#ecb877', yellow: '#f7c63c', brown: '#87583a', leaf: '#5d8f58', amber: '#ffbf52',
};
export const soft = { wob: 0.18, gap: 1.1 };
/** Skin is coloured in more gently than cloth, so faces stay clear. */
export const skin = { wob: 0.14, gap: 0.9, hatch: 0.24, shade: 0.2, base: 0.12 };
/** An eye with a catch of light in it, small as it is. */
export const eye = (p, x, y, s = 1) => { p.oval(x, y, 1.05 * s, 1.35 * s, INK, { edge: null, shade: 0, hatch: 0, base: 0, wob: 0.03 }); p.dot(x - 0.35 * s, y - 0.55 * s, 0.38 * s, '#fffaf0'); };

/* ---------- The boy: arg = direction + step (0..3) ---------- */
const boy = (p, arg) => {
  const dir = arg.slice(0, -1), f = +arg.slice(-1);
  const L = f === 1 ? -2 : 0, R = f === 3 ? -2 : 0;
  if (dir === 'side') {
    const s = f === 1 ? 2.6 : f === 3 ? -2.6 : 0;
    p.poly([[-2.5, -9], [2, -9], [2 - s, -1], [-2 - s, -1]], mix(C.jeans, INK, 0.25), soft);
    p.oval(0.5 - s, -0.8, 2.8, 1.5, C.white, soft);
    p.poly([[-2.5, -9], [2.5, -9], [2 + s, -1], [-2 + s, -1]], C.jeans, soft);
    p.oval(1 + s, -0.8, 2.9, 1.5, C.white, soft);
    p.shape([[-4, -17], [3.5, -17], [4.5, -8], [-4.5, -8]], C.teal, soft);
    p.oval(-0.5 - s * 0.7, -11.5, 1.9, 4.2, mix(C.teal, INK, 0.2), soft);
    p.oval(-0.5 - s * 1.1, -7.8, 1.4, 1.3, C.skin, soft);
    p.oval(1, -23, 6.4, 6.4, C.skin, skin); p.scribble(3.4, -21.6, 2.4, 1.6, '#e8795f', { alpha: 0.4 });
    p.shape([[-7, -21], [-7, -28], [-1, -31.5], [5, -30], [7, -26], [3, -26.5], [1.5, -23], [-1, -22], [-2, -18]], C.hair, soft);
    eye(p, 5, -23.2); p.line([[5, -19.7], [6.4, -20]], INK, 0.6);
    p.line([[-3.5, -17], [0, -15.6], [3.5, -17]], C.coral, 2.2); p.oval(1, -16, 1.8, 2, C.coral, soft);
    return;
  }
  p.rect(-4.6, -9 , 4, 8 + L, C.jeans, soft); p.rect(0.6, -9, 4, 8 + R, C.jeans, soft);
  p.oval(-2.8, -0.9 + L, 2.7, 1.6, C.white, soft); p.oval(2.8, -0.9 + R, 2.7, 1.6, C.white, soft);
  p.oval(-6, -12 - R * 0.5, 1.9, 4.4, C.teal, soft); p.oval(6, -12 - L * 0.5, 1.9, 4.4, C.teal, soft);
  p.oval(-6.2, -7.8 - R * 0.5, 1.4, 1.3, C.skin, soft); p.oval(6.2, -7.8 - L * 0.5, 1.4, 1.3, C.skin, soft);
  p.shape([[-5, -17], [5, -17], [5.8, -8], [-5.8, -8]], C.teal, soft);
  if (dir === 'down') {
    p.line([[-3.4, -11], [3.4, -11]], mix(C.teal, INK, 0.5), 0.6);
    p.line([[-1.4, -16], [-1.6, -13]], C.white, 0.6); p.line([[1.4, -16], [1.6, -13.4]], C.white, 0.6);
    p.oval(0, -22.5, 6.6, 6.2, C.skin, skin);
    p.shape([[-7.4, -20.5], [-7.6, -27], [-3, -31.5], [3.5, -31.5], [7.6, -27], [7.3, -20.5], [5.6, -24.5], [2.5, -26], [0.5, -24], [-1.5, -26.3], [-5, -24.2]], C.hair, soft);
    eye(p, -2.6, -21.6); eye(p, 2.6, -21.6); p.line([[-4.4, -28.6], [-1.6, -30], [1.4, -30]], mix(C.hair, '#ffd9c0', 0.45), 1, { alpha: 0.7 });
    p.line([[-1.2, -18.7], [0.3, -18.3], [1.5, -18.8]], INK, 0.6);
    p.line([[-3.8, -23.9], [-1.8, -24]], C.hair, 0.7); p.line([[1.8, -24], [3.8, -23.9]], C.hair, 0.7);
    p.scribble(-5, -20.6, 2, 1.4, '#e8795f', { alpha: 0.5 }); p.scribble(3, -20.6, 2, 1.4, '#e8795f', { alpha: 0.5 });
  } else {
    p.shape([[-3.5, -17], [3.5, -17], [2, -13], [-2, -13]], mix(C.teal, INK, 0.2), soft);
    p.oval(0, -23, 6.6, 6.2, C.skin, soft);
    p.shape([[-7.4, -21], [-7.6, -27], [-3, -31.5], [3.5, -31.5], [7.6, -27], [7.3, -21], [4, -17.6], [0, -18.5], [-4, -17.6]], C.hair, soft);
  }
  p.line([[-4.2, -17.2], [0, -15.6], [4.2, -17.2]], C.coral, 1.8);
  p.oval(-4.6, -16.6, 1.7, 2.1, C.coral, soft); p.oval(4.6, -16.6, 1.7, 2.1, C.coral, soft);
};
defineArt('me', [-11, -33, 22, 35], boy, 3);
/** The same boy's drawing in somebody else's clothes. */
export function boyAs(p, arg, cols) { const was = { ...C }; Object.assign(C, cols); try { boy(p, arg); } finally { Object.assign(C, was); } }

/* ---------- Crouton: side0-3, down, up, sit, blink, back, loaf ---------- */
export const catHead = (p, x, y, face) => {
  p.poly([[x - 5.4, y - 2], [x - 5, y - 8.2], [x - 0.8, y - 4.4]], C.gray, soft);
  p.poly([[x + 5.4, y - 2], [x + 5, y - 8.2], [x + 0.8, y - 4.4]], C.white, soft);
  p.oval(x, y, 6, 4.9, C.white, { ...soft, shade: 0.2 });
  p.shape([[x - 5.8, y + 0.6], [x - 5, y - 3.6], [x - 1, y - 4.8], [x + 0.6, y - 2.6], [x - 1.6, y - 0.6], [x - 3.4, y + 1.6]], C.gray, { ...soft, edge: null });
  if (face !== 'back') p.oval(x + 3.6, y - 2.4, 1.5, 1.1, C.cream, { ...soft, edge: null, shade: 0 });
  if (face === 'back') { p.shape([[x - 5.4, y - 2], [x, y - 4.6], [x + 2, y], [x - 1, y + 4], [x - 4.6, y + 2]], C.gray, { ...soft, edge: null }); return; }
  if (face === 'blink') {
    p.line([[x - 3.7, y - 0.2], [x - 2.5, y + 0.6], [x - 1.4, y - 0.2]], INK, 0.7); p.line([[x + 1.4, y - 0.2], [x + 2.5, y + 0.6], [x + 3.7, y - 0.2]], INK, 0.7);
  } else {
    for (const s of [-1, 1]) { p.oval(x + s * 2.5, y - 0.2, 1.25, 1.35, '#8fc24e', { wob: 0.05, ew: 0.5, shade: 0 }); p.dot(x + s * 2.4, y - 0.1, 0.65); }
  }
  p.dot(x, y + 1.5, 0.75, '#e27c86');
  p.line([[x - 1.2, y + 2.8], [x, y + 2.2], [x + 1.2, y + 2.8]], INK, 0.5);
  for (const s of [-1, 1]) { p.line([[x + s * 4, y + 1.4], [x + s * 7.6, y + 0.8]], '#6b6878', 0.35); p.line([[x + s * 4, y + 2.2], [x + s * 7.4, y + 2.8]], '#6b6878', 0.35); }
};
defineArt('crouton', [-14, -22, 28, 24], (p, arg) => {
  if (arg.startsWith('side')) {
    const f = +arg.slice(-1), s = [0, 1.8, 0, -1.8][f];
    p.line([[-7, -7], [-11, -10], [-10.5, -15], [-12, -17]], INK, 3.2); p.line([[-7, -7], [-11, -10], [-10.5, -15], [-12, -17]], C.gray, 2);
    for (const [x, d] of [[-5, s], [-2.5, -s], [3, s], [5.4, -s]]) p.poly([[x - 1.2, -5], [x + 1.2, -5], [x + 1.1 + d, 0], [x - 1.1 + d, 0]], C.white, soft);
    p.oval(0, -6.6, 8.2, 3.9, C.white, { ...soft, shade: 0.25 });
    p.shape([[-6, -9], [0, -10.4], [3, -8.4], [0, -5.6], [-4, -6]], C.gray, { ...soft, edge: null });
    p.oval(-6, -5.6, 1.7, 1.4, C.cream, { ...soft, edge: null, shade: 0 });
    catHead(p, 7, -11.4, 'open');
    return;
  }
  if (arg === 'loaf') { p.oval(0, -4, 8.5, 4.4, C.white, { ...soft, shade: 0.25 }); p.oval(-3.4, -5, 3.5, 2.6, C.gray, { ...soft, edge: null }); p.oval(4.6, -3, 2, 1.4, C.cream, { ...soft, edge: null, shade: 0 }); catHead(p, 0, -10, 'blink'); return; }
  const walk = arg.startsWith('down') || arg.startsWith('up'), back = arg.startsWith('up') || arg === 'back';
  const f = walk ? +arg.slice(-1) : 0, l = f === 1 ? -1.4 : 0, r = f === 3 ? -1.4 : 0;
  if (!back) { p.line([[4, -2], [8, -2.4], [9, -6]], INK, 3); p.line([[4, -2], [8, -2.4], [9, -6]], C.gray, 1.8); }
  p.shape([[-3.4, -10], [3.4, -10], [5, -2.4], [3, -0.4], [-3, -0.4], [-5, -2.4]], C.white, { ...soft, shade: 0.25 });
  p.oval(-3, -4.6, 1.8, 2.6, C.gray, { ...soft, edge: null }); p.oval(3, -3.4, 1.4, 1.4, C.cream, { ...soft, edge: null, shade: 0 });
  p.oval(-2, -0.7 + l, 1.7, 1.2, C.white, soft); p.oval(2, -0.7 + r, 1.7, 1.2, C.white, soft);
  if (back) { p.line([[0, -2], [1, -7], [4, -9]], INK, 3); p.line([[0, -2], [1, -7], [4, -9]], C.gray, 1.8); }
  catHead(p, 0, -13, back ? 'back' : arg === 'blink' ? 'blink' : 'open');
}, 3);

/* ---------- His sister, Dot, Gerald ---------- */
defineArt('sis', [-11, -29, 22, 31], (p, arg) => {
  if (/^(up|side|down)\d/.test(arg)) {
    const f = +arg.slice(-1), side = arg.startsWith('side'), s = f === 1 ? 2 : f === 3 ? -2 : 0, back = arg.startsWith('up');
    if (side) { p.rect(-1.6 - s, -4, 3.2, 3.6, mix(C.coral, INK, 0.2), soft); p.rect(-1.4 + s, -4, 3.2, 3.6, C.coral, soft); } else { p.rect(-3.4, -4, 2.8, 3.4 - Math.max(0, s) * 0.7, C.coral, soft); p.rect(0.6, -4, 2.8, 3.4 + Math.min(0, s) * 0.7, C.coral, soft); }
    p.shape(side ? [[-3.6, -15], [3.6, -15], [5.4, -4], [-5.8, -4]] : [[-4, -15], [4, -15], [7, -4], [-7, -4]], C.yellow, soft);
    if (side) p.oval(-0.4 - s * 0.5, -9.8, 1.7, 3.8, mix(C.yellow, INK, 0.12), soft); else { p.oval(-6, -9.5 - s * 0.4, 1.8, 3.8, C.yellow, soft); p.oval(6, -9.5 + s * 0.4, 1.8, 3.8, C.yellow, soft); }
    p.oval(0, -20, 7.6, 7.2, C.yellow, soft);
    if (back) { p.shape([[-4, -25], [0, -29], [4, -25]], C.yellow, soft); p.line([[0, -26], [0, -14]], mix(C.yellow, INK, 0.35), 0.6); return; }
    const x = side ? 2.6 : 0;
    p.oval(x, -19.4, side ? 4.4 : 5.6, 5.4, C.skin, skin); p.shape(side ? [[-1.4, -17], [-1.6, -23], [2.4, -25], [6.4, -22.6], [3.4, -21.6], [1, -20]] : [[-5.8, -17], [-5.4, -23], [0, -25], [5.4, -23], [5.8, -17], [4, -21], [0.6, -22.4], [-3.6, -20.6]], C.brown, soft);
    if (side) { eye(p, 4.6, -18.8, 0.92); p.line([[4.6, -16.2], [6, -16.4]], INK, 0.6); } else { eye(p, -2.1, -18.6, 0.92); eye(p, 2.1, -18.6, 0.92); p.line([[-1.4, -16.4], [0, -15.9], [1.4, -16.4]], INK, 0.6); }
    return;
  }
  p.rect(-3.4, -4, 2.8, 3.4, C.coral, soft); p.rect(0.6, -4, 2.8, 3.4, C.coral, soft);
  p.shape([[-4, -15], [4, -15], [7, -4], [-7, -4]], C.yellow, soft);
  p.oval(-6, -9.5, 1.8, 3.8, C.yellow, soft); p.oval(6, arg === 'wave' ? -15 : -9.5, 1.8, 3.8, C.yellow, soft);
  p.line([[0, -14], [0, -4.5]], mix(C.yellow, INK, 0.4), 0.6); p.dot(-1.2, -11, 0.5); p.dot(-1.2, -7.6, 0.5);
  p.oval(0, -20, 7.6, 7.2, C.yellow, soft);
  p.oval(0, -19.4, 5.6, 5.4, C.skin, skin);
  p.shape([[-5.8, -17], [-5.4, -23], [0, -25], [5.4, -23], [5.8, -17], [4, -21], [0.6, -22.4], [-3.6, -20.6]], C.brown, soft);
  eye(p, -2.1, -18.6, 0.92); eye(p, 2.1, -18.6, 0.92); p.line([[-1.4, -16.4], [0, -15.7], [1.4, -16.4]], INK, 0.6);
  p.scribble(-4.4, -17.6, 1.8, 1.3, '#e8795f', { alpha: 0.5 }); p.scribble(2.6, -17.6, 1.8, 1.3, '#e8795f', { alpha: 0.5 });
}, 3);
defineArt('dot', [-14, -33, 32, 35], (p) => {
  p.oval(-2.6, -0.8, 2.6, 1.5, '#ee8fa6', soft); p.oval(2.6, -0.8, 2.6, 1.5, '#ee8fa6', soft);
  p.shape([[-4.5, -17], [4.5, -17], [7, -2], [-7, -2]], '#a884d6', soft);
  p.line([[0, -16], [0.4, -2.6]], mix('#a884d6', INK, 0.5), 0.6);
  p.oval(-6.4, -11, 2, 4.6, '#a884d6', soft); p.oval(7, -11, 2, 4.2, '#a884d6', soft);
  p.oval(0, -22, 6, 5.8, '#b07a56', soft);
  p.oval(0, -30, 3, 2.4, '#d8d2e2', soft);
  p.shape([[-6.6, -21], [-6, -26], [0, -28.8], [6, -26], [6.6, -21], [3.4, -25], [-3.4, -25]], '#d8d2e2', soft);
  for (const s of [-1, 1]) { p.oval(s * 2.5, -21.6, 2, 1.9, '#fbf6ea', { ...soft, shade: 0, ew: 0.7 }); p.dot(s * 2.5, -21.4, 0.8); }
  p.line([[-1.6, -18.4], [0, -17.7], [1.6, -18.4]], INK, 0.6);
  p.rect(9, -10, 6, 5, '#7fa6c9', soft); p.line([[15, -7], [17.5, -10]], INK, 1);
}, 3);
defineArt('gerald', [-14, -33, 28, 35], (p) => {
  p.line([[-4, -3], [-10, -2], [-12, -7]], INK, 2.4); p.line([[-4, -3], [-10, -2], [-12, -7]], '#eaa7a0', 1.4);
  p.rect(-4, -5, 3.2, 4, C.gray, soft); p.rect(0.8, -5, 3.2, 4, C.gray, soft);
  p.shape([[-4.6, -16], [4.6, -16], [6.2, -4], [-6.2, -4]], '#4f78c4', soft);
  p.line([[-4.6, -15], [5.6, -7]], C.brown, 1.4); p.rect(2.6, -9.5, 7, 6, '#b4774a', soft); p.rect(4, -11, 4, 2.6, '#fbf6ea', soft);
  p.oval(-6, -10.6, 1.9, 4.2, '#4f78c4', soft);
  p.oval(-7, -25, 2.6, 2.6, '#eaa7a0', soft); p.oval(7, -25, 2.6, 2.6, '#eaa7a0', soft);
  p.oval(0, -21.5, 6.8, 5.6, '#a5a1b2', soft);
  p.shape([[-4.5, -23], [4.5, -23], [3, -17], [0, -14.6], [-3, -17]], '#fbf6ea', soft);
  p.dot(-2.4, -21.4, 1); p.dot(2.4, -21.4, 1); p.dot(0, -15.8, 1.1, '#e27c86');
  p.shape([[-6.2, -25.4], [-5.4, -30], [0, -31.4], [5.4, -30], [6.2, -25.4]], '#4f78c4', soft); p.line([[-7, -25.4], [7, -25.4]], INK, 1.6);
  p.dot(0, -28, 1.2, C.yellow);
}, 3);
defineArt('sock', [-8, -15, 16, 17], (p, arg) => {
  const col = arg === 'b' ? '#6fb6d8' : '#ee8fa6';
  p.shape([[-3, -13], [3, -13], [3, -6], [6, -3], [5, 0], [-2, 0], [-3.4, -4]], col, soft);
  p.line([[-3, -10.4], [3, -10.4]], C.white, 1.4); p.line([[-3, -7.4], [3, -7.4]], C.white, 1.2);
  p.dot(-1.1, -4.6, 0.7); p.dot(1.9, -4.6, 0.7);
}, 3);

/* ---------- Battle foes. arg = mood ---------- */
export const sleepyEye = (p, x, y, r, mood) => {
  p.oval(x, y, r, r, PAPER, { wob: 0.15, shade: 0, ew: 0.8 });
  const lid = { rattled: -0.9, focused: -0.35, neutral: -0.1, mellow: 0.35 }[mood] ?? 0;
  p.dot(x, y + (mood === 'mellow' ? r * 0.45 : 0), mood === 'rattled' ? r * 0.28 : r * 0.45);
  if (mood !== 'rattled') p.line([[x - r, y + lid * r], [x + r, y + lid * r]], INK, 1.3);
  p.line([[x - r * 0.8, y + r + 1.4], [x, y + r + 2.2], [x + r * 0.8, y + r + 1.4]], '#7a5a78', 0.7);
};
const mouths = {
  rattled: [[-5, 0], [-3, -1.6], [-1, 0.6], [1, -1.6], [3, 0.6], [5, -1]], focused: [[-4, 0], [4, 0]],
  mellow: [[-4, -1], [0, 1.6], [4, -1]], neutral: [[-3, 0.4], [0, -0.6], [3, 0.4]],
};
export const mouth = (p, x, y, mood, s = 1) => p.line((mouths[mood] || mouths.neutral).map(([a, b]) => [x + a * s, y + b * s]), INK, 1);
defineArt('foe-lamp', [-36, -92, 72, 95], (p, mood) => {
  const metal = '#5f7f86';
  p.shape([[-12, 0], [-9, -7], [9, -7], [12, 0]], metal, { gap: 1.6 });
  p.shape([[-3, -6], [-4, -30], [-9, -48], [-4, -58], [1, -58], [-3, -48], [2, -30], [3, -6]], metal, { gap: 1.6 });
  p.line([[-3.4, -26], [2.4, -26]], INK, 1); p.line([[-4, -29], [2.4, -29]], INK, 0.8);
  p.line([[-4, -32], [-16, -26], [-20, -34]], INK, 2.8); p.line([[-4, -32], [-16, -26], [-20, -34]], metal, 1.6);
  p.line([[1, -32], [13, -27], [18, -20]], INK, 2.8); p.line([[1, -32], [13, -27], [18, -20]], metal, 1.6);
  const glow = mood === 'mellow' ? '#ffcf73' : mood === 'rattled' ? '#fff2a8' : '#ffe08a';
  p.shape([[-17, -57], [-20, -74], [0, -80], [20, -74], [17, -57], [0, -53]], glow, { gap: 1.4, shade: 0.2 });
  p.shape([[-23, -73], [-13, -83], [0, -87], [13, -83], [23, -73], [0, -77]], metal, { gap: 1.4 });
  p.oval(0, -89, 2, 2, metal);
  sleepyEye(p, -7.5, -67.5, 4.8, mood); sleepyEye(p, 7.5, -67.5, 4.8, mood); mouth(p, 0, -58.6, mood, 0.9);
}, 3);
defineArt('foe-basket', [-42, -70, 84, 73], (p, mood) => {
  const cols = ['#6fb6d8', '#ee8fa6', '#f7c63c', '#93cf8b', '#fbf6ea', '#a884d6'];
  [[-22, -46], [-9, -53], [7, -51], [21, -46], [-2, -45], [14, -42], [-15, -41]].forEach(([x, y], i) => p.oval(x, y, 11, 8, cols[i % 6], { gap: 1.5 }));
  p.shape([[-20, -52], [-26, -60], [-20, -66], [-14, -58], [-12, -50]], '#ee8fa6'); p.line([[-24, -58], [-15, -56]], C.white, 1.6);
  p.shape([[-32, -42], [32, -42], [25, 0], [-25, 0]], '#d59a5b', { gap: 1.7, wob: 0.4 });
  for (let y = -34; y < -4; y += 7) p.line([[-30 + (y + 38) * 0.14, y], [30 - (y + 38) * 0.14, y]], '#8d5d34', 0.8, { wob: 0.6 });
  for (let x = -24; x <= 24; x += 8) p.line([[x * 1.15, -41], [x * 0.9, -1]], '#8d5d34', 0.6, { alpha: 0.6 });
  p.rect(-35, -45, 70, 6, '#e6b172'); p.shape([[-35, -44], [-41, -36], [-34, -32]], '#e6b172'); p.shape([[35, -44], [41, -36], [34, -32]], '#e6b172');
  p.oval(-10, -25, 6.6, 6.4, '#e9b67c', { edge: null, shade: 0 }); p.oval(10, -25, 6.6, 6.4, '#e9b67c', { edge: null, shade: 0 });
  sleepyEye(p, -10, -25, 5.2, mood); sleepyEye(p, 10, -25, 5.2, mood); mouth(p, 0, -12.5, mood, 1.3);
}, 3);
defineArt('foe-sock', [-24, -52, 48, 55], (p, mood) => {
  p.shape([[-11, -46], [11, -46], [11, -22], [21, -12], [18, 0], [-6, 0], [-12, -14]], '#ee8fa6', { gap: 1.6 });
  p.line([[-11, -38], [11, -38]], C.white, 4); p.line([[-11, -30], [11, -30]], C.white, 3);
  sleepyEye(p, -4, -18, 3.4, mood); sleepyEye(p, 6, -18, 3.4, mood); mouth(p, 2, -9, mood, 0.7);
}, 3);
defineArt('foe-static', [-50, -90, 100, 93], (p, mood) => {
  p.line([[-6, -70], [-22, -82]], INK, 1.5); p.line([[6, -70], [18, -83]], INK, 1.5); p.dot(-22, -82, 1.8, C.coral); p.dot(18, -83, 1.8, C.coral);
  p.line([[-22, -6], [-28, 1]], INK, 3.4); p.line([[22, -6], [28, 1]], INK, 3.4);
  p.shape([[-40, -70], [40, -70], [43, -38], [40, -6], [-40, -6], [-43, -38]], '#6a5478', { gap: 1.7 });
  p.shape([[-34, -64], [20, -64], [23, -38], [20, -12], [-34, -12], [-37, -38]], '#2b2744', { gap: 1.7, base: 0, shade: 0.2 });
  p.oval(31, -54, 4.6, 4.6, '#d8b27a'); p.oval(31, -41, 4.6, 4.6, '#d8b27a');
  p.line([[31, -54], [33.5, -57]], INK, 1.2); p.line([[31, -41], [28.5, -43.6]], INK, 1.2);
  for (let y = -31; y < -13; y += 3.4) p.line([[27, y], [35, y]], INK, 0.8);
  p.dot(31, -10.4, 1.4, mood === 'clear' ? '#93dd9c' : C.coral);
}, 3);

defineArt('foe-kettle', [-48, -92, 98, 95], (p, mood) => {
  const hot = mood === 'rattled', body = hot ? '#d9694a' : mood === 'mellow' ? '#7f9fb0' : '#c98a52';
  for (const [x, h] of [[-20, 9], [-6, 13], [8, 12], [21, 8]]) p.shape([[x - 6, 0], [x - 5, -h * 0.6], [x, -h - p.r() * 4], [x + 5, -h * 0.5], [x + 6, 0]], hot ? '#ffd04a' : '#7fb4e0', { gap: 1.4, shade: 0.1 });
  p.line([[-24, -46], [-30, -74], [0, -88], [30, -74], [24, -46]], INK, 5.4); p.line([[-24, -46], [-30, -74], [0, -88], [30, -74], [24, -46]], '#4b3a3a', 3.4);
  p.shape([[30, -30], [43, -48], [47, -45], [40, -26], [30, -14]], body, { gap: 1.6 });
  p.shape([[-33, -14], [-32, -34], [-19, -49], [19, -49], [32, -34], [33, -14], [24, -6], [-24, -6]], body, { gap: 1.7, wob: 0.4 });
  p.shape([[-26, -28], [-20, -43], [-8, -46], [-14, -34]], '#fff1d6', { edge: null, shade: 0, hatch: 0.3, base: 0.3 });
  p.shape([[-17, -48], [-12, -56], [12, -56], [17, -48]], mix(body, INK, 0.25), { gap: 1.5 }); p.oval(0, -59, 4, 3.6, '#4b3a3a');
  if (hot) for (const x of [-9, 10]) p.line([[x, -58], [x + 3, -64], [x - 2, -70], [x + 2, -77]], '#fff6e6', 1.6);
  p.line([[-31, -18], [31, -18]], mix(body, INK, 0.5), 1);
  sleepyEye(p, -11, -31, 5.6, mood); sleepyEye(p, 11, -31, 5.6, mood); mouth(p, 0, -19.6, mood, 1.4);
  p.shape([[-9, -9], [9, -9], [7, 0], [-7, 0]], '#f3ead8', { gap: 1.4 }); p.line([[-5, -5], [5, -5]], '#8a6a4a', 0.9);
}, 3);
defineArt('foe-chair', [-40, -96, 80, 99], (p, mood) => {
  const wood = '#b3764a', dk = mix(wood, INK, 0.4), t = mood === 'rattled' ? 3 : 0;
  p.poly([[-20, -38], [-15, -38], [-20 - t, 0], [-26 - t, 0]], dk, { gap: 1.6 }); p.poly([[16, -38], [21, -38], [25, -6], [20, -6]], dk, { gap: 1.6 });
  p.poly([[-24, -92], [-17, -93], [-15, -36], [-22, -36]], wood, { gap: 1.6 }); p.poly([[17, -93], [24, -92], [22, -36], [15, -36]], wood, { gap: 1.6 });
  p.shape([[-20, -88], [0, -92], [20, -88], [19, -74], [0, -78], [-19, -74]], wood, { gap: 1.6 });
  for (const x of [-10, 0, 10]) p.line([[x, -76], [x * 0.95, -42]], INK, 3.8), p.line([[x, -76], [x * 0.95, -42]], wood, 2.2);
  p.shape([[-19, -70], [19, -70], [18, -50], [-18, -50]], '#d8a06a', { gap: 1.5, shade: 0.25 });
  p.poly([[-27, -40], [27, -40], [32, -30], [-32, -30]], '#c98a58', { gap: 1.6 }); p.poly([[-32, -30], [32, -30], [31, -25], [-31, -25]], dk, { gap: 1.4 });
  p.poly([[-29, -25], [-23, -25], [-24 - t, 2], [-29 - t, 2]], wood, { gap: 1.5 }); p.poly([[23, -25], [29, -25], [31, -5], [26, -5]], wood, { gap: 1.5 });
  p.line([[24, -14], [31, -13]], '#5fb3e0', 4.4); p.line([[24, -11], [31, -10]], '#5fb3e0', 1.2);
  p.poly([[20, -4], [37, -4], [36, 1], [21, 1]], '#f3ead8', { gap: 1.3 }); p.line([[22, -1.4], [35, -1.4]], '#8a8590', 0.7);
  p.line([[-29, -34], [-37, -44], [-34, -52]], INK, 3); p.line([[29, -34], [37, -42], [35, -52]], INK, 3); p.line([[-29, -34], [-37, -44], [-34, -52]], wood, 1.7); p.line([[29, -34], [37, -42], [35, -52]], wood, 1.7);
  sleepyEye(p, -8, -62, 5, mood); sleepyEye(p, 8, -62, 5, mood); mouth(p, 0, -53.4, mood, 1.1);
}, 3);

/* ---------- Battle props ---------- */
defineArt('flashlight', [-20, -52, 40, 56], (p) => {
  p.poly([[-6, -36], [-18, -52], [18, -52], [6, -36]], '#ffe9a0', { edge: null, shade: 0, hatch: 0.3 });
  p.poly([[-9, -36], [9, -36], [5.5, -26], [-5.5, -26]], '#e0604c', { wob: 0.2 }); p.rect(-5, -26, 10, 25, '#4b5a78', { wob: 0.2 });
  for (const y of [-7, -11, -15]) p.line([[-4, y], [4, y]], INK, 0.7); p.oval(0, -20, 1.8, 2.2, C.yellow, soft); p.oval(0, -36, 9, 2, '#fff6cf', { shade: 0, wob: 0.15 });
});
defineArt('paperheart', [-18, -42, 36, 46], (p, arg) => {
  const col = arg === 'ready' ? '#ff8fa3' : '#f6efe0';
  p.shape([[0, -28], [6, -35], [14, -31], [14, -22], [7, -12], [0, -4], [-7, -12], [-14, -22], [-14, -31], [-6, -35]], col, { shade: 0.2 });
  p.line([[0, -28], [0, -5]], '#b9a9a0', 0.8); if (arg !== 'ready') { p.line([[-9, -28], [-3, -19], [-7, -14]], '#b9a9a0', 0.6); p.line([[4, -30], [9, -22], [4, -14]], '#b9a9a0', 0.6); } else p.line([[-10, -28], [-8, -32], [-5, -32]], '#fff', 1.2);
}, 2);

/* ---------- Dodge box ---------- */
export const tiny = { wob: 0.12, gap: 0.9, ew: 0.6 };
defineArt('heart', [-6, -6, 12, 13], (p) => {
  p.shape([[0, -2], [2, -4.4], [4.6, -3.2], [4.2, 0], [0, 4], [-4.2, 0], [-4.6, -3.2], [-2, -4.4]], '#ff6f86', { ...tiny, ew: 0.8 });
  p.line([[-3.6, -1.6], [0, -2.6], [3.4, -0.2]], '#ffd0d6', 0.5); p.line([[-3, 0.8], [0, -0.4], [2, 1.8]], '#ffd0d6', 0.5);
  p.oval(0, 4.6, 1.5, 1.4, C.yellow, tiny);
}, 3);
defineArt('b-spark', [-4, -4, 8, 8], (p) => p.poly([[0, -3.2], [0.9, -0.9], [3.2, 0], [0.9, 0.9], [0, 3.2], [-0.9, 0.9], [-3.2, 0], [-0.9, -0.9]], '#ffe26a', tiny), 2);
defineArt('b-moth', [-8, -6, 16, 12], (p, arg) => {
  const u = arg === '1' ? 2.6 : -2.6;
  p.shape([[0, 0], [-6, -2 + u], [-5, 2.4 + u * 0.3]], '#c9b3ea', tiny); p.shape([[0, 0], [6, -2 + u], [5, 2.4 + u * 0.3]], '#c9b3ea', tiny);
  p.oval(0, 0, 1.4, 3, '#f1e4c4', tiny);
}, 2);
defineArt('b-sock', [-6, -7, 12, 14], (p, arg) => {
  const col = ['#6fc3ea', '#ff9fb4', '#f7c63c', '#93dd9c'][+arg || 0];
  p.shape([[-2.4, -5.4], [2.2, -5.4], [2.2, 0], [4.6, 2.4], [3.6, 5], [-1.6, 5], [-2.8, 1]], col, tiny); p.line([[-2.4, -3.2], [2.2, -3.2]], C.white, 1);
}, 2);
defineArt('b-pin', [-3, -7, 6, 14], (p) => { p.poly([[-1.6, -5.6], [1.6, -5.6], [1.8, 5.6], [0.4, 5.6], [0, -1], [-0.4, 5.6], [-1.8, 5.6]], '#e8b878', tiny); p.line([[-2, -1.6], [2, -1.6]], '#cfd6e6', 0.9); }, 2);
defineArt('b-snow', [-3, -3, 6, 6], (p) => p.rect(-1.7, -1.7, 3.4, 3.4, '#e9ecff', { ...tiny, base: 0.6, shade: 0 }), 3);
defineArt('b-sig', [-5, -5, 10, 10], (p) => { p.oval(0, 0, 3, 3, '#8ff0dc', tiny); p.oval(0, 0, 1.2, 1.2, C.white, { edge: null, shade: 0 }); }, 3);

defineArt('b-puff', [-8, -8, 16, 16], (p) => { p.shape([[-5, 2], [-5.4, -2], [-1.6, -5], [3, -4.4], [5.4, -0.6], [4, 3.6], [0, 5], [-3.6, 4.4]], '#fff1dc', { ...tiny, shade: 0.12 }); p.line([[-2, 1], [0.6, -1.4], [2.4, 0.6]], '#c9a98a', 0.6); }, 3);
defineArt('b-drop', [-5, -6, 10, 12], (p) => p.shape([[0, -4.6], [2.8, 0.4], [1.6, 3.4], [-1.6, 3.4], [-2.8, 0.4]], '#d99a5a', tiny), 2);
defineArt('b-note', [-5, -7, 10, 12], (p) => { p.oval(-1, 1.4, 2.4, 1.9, '#ffd98a', tiny); p.line([[1.2, 1], [1.4, -5], [4, -3.2]], INK, 1.5); p.line([[1.2, 1], [1.4, -5], [4, -3.2]], '#ffd98a', 0.8); }, 2);
defineArt('b-screw', [-7, -4, 14, 8], (p) => { p.poly([[-5.4, -2.6], [-3.4, -2.6], [-3.4, 2.6], [-5.4, 2.6]], '#cfd6e6', tiny); p.poly([[-3.4, -1.4], [3, -1.4], [5.8, 0], [3, 1.4], [-3.4, 1.4]], '#aeb8cc', tiny); for (const x of [-2, 0, 2]) p.line([[x, -1.6], [x + 1, 1.6]], INK, 0.5); }, 2);
defineArt('b-dust', [-3, -3, 6, 6], (p) => p.poly([[-1.8, -0.8], [0.6, -1.9], [1.9, 0.6], [-0.4, 1.8]], '#e6b878', tiny), 3);

/* ---------- Scenery ---------- */
defineArt('steep', [-12, -30, 24, 32], (p) => {
  p.line([[-2.4, -3], [-3, 0]], INK, 1.2); p.line([[2.4, -3], [3, 0]], INK, 1.2);
  p.shape([[-7, -4], [-6.4, -15], [-3, -19], [3, -19], [6.4, -15], [7, -4], [0, -2.4]], '#ead9b8', { ...soft, shade: 0.2 }); p.shape([[-6, -5], [-5.6, -10], [5.6, -10], [6, -5], [0, -3.4]], '#a9713d', { ...soft, edge: null });
  p.line([[0, -19], [1.6, -25], [7, -27]], INK, 0.7); p.rect(5, -30, 6, 6, '#e0604c', soft); p.dot(-2.2, -13.4, 0.85); p.dot(2.2, -13.4, 0.85); p.line([[-1.4, -11.2], [0, -10.8], [1.4, -11.2]], INK, 0.6);
}, 3);
defineArt('level', [-18, -26, 36, 28], (p) => {
  p.line([[-7, -6], [-7, 0]], INK, 1.4); p.line([[7, -6], [7, 0]], INK, 1.4);
  p.rect(-15, -17, 30, 11, '#e6c23a', { gap: 1.3 }); p.rect(-6, -20, 12, 6, '#c9f0a0', { shade: 0.1 }); p.oval(Math.sin(p.r() * 6) * 0.9, -17, 2, 1.6, '#f4ffe2', { shade: 0, ew: 0.6 }); p.line([[-2.8, -20], [-2.8, -14]], INK, 0.6); p.line([[2.8, -20], [2.8, -14]], INK, 0.6);
  p.dot(-10, -12.4, 1); p.dot(10, -12.4, 1); p.line([[-1.6, -9.4], [1.6, -9.4]], INK, 0.8); p.line([[-15, -10], [-18, -14]], INK, 1.2); p.line([[15, -10], [18, -14]], INK, 1.2);
}, 3);
defineArt('stove', [-26, -50, 52, 53], (p, arg) => {
  p.rect(-22, -28, 44, 28, '#e9e0cf', { gap: 1.8 }); p.rect(-22, -34, 44, 7, '#c9beae'); p.rect(-15, -20, 30, 15, '#5b5266', { shade: 0.3 }); p.line([[-14, -22.6], [14, -22.6]], INK, 1.5);
  for (const x of [-16, -8, 8, 16]) p.dot(x, -25.6, 1.2, C.coral);
  p.shape([[-16, -34], [-15, -43], [-4, -43], [-3, -34]], '#5f86a8', soft); p.line([[-4, -41], [3, -43]], INK, 1.8);
  p.rect(8, -48, 7, 14, '#c9483f', soft); p.rect(9, -51 + 3, 5, 4, '#f3ead8', soft); if (arg !== 'cold') for (const x of [-12, -8]) p.line([[x, -44], [x + 1.6, -47], [x - 1, -49.6]], '#fff6e6', 1);
}, 3);
defineArt('mugboat', [-20, -34, 42, 38], (p) => { p.line([[12, -13], [18, -12], [17, -5], [11, -4]], INK, 3); p.line([[12, -13], [18, -12], [17, -5], [11, -4]], '#f3ead8', 1.6); p.shape([[-13, -17], [13, -17], [11, 1], [-11, 1]], '#f3ead8', { smooth: false }); p.line([[-12.6, -13], [12.6, -13]], '#4f78c4', 1.8); p.line([[0, -17], [0, -32]], INK, 1.2); p.shape([[1, -32], [12, -24], [1, -19]], '#e0604c'); }, 2);
defineArt('seachair', [-14, -34, 28, 38], (p) => { for (const x of [-8, 7]) p.rect(x, -32, 2.4, 30, '#a8714f'); p.rect(-8, -32, 17, 5, '#b98058'); p.rect(-8, -24, 17, 4, '#b98058'); p.poly([[-10, -14], [10, -14], [12, -9], [-12, -9]], '#c98f62'); for (const x of [-11, 9]) p.rect(x, -9, 2.4, 11, '#a8714f'); });
defineArt('workbench', [-44, -40, 88, 43], (p) => {
  p.rect(-40, -20, 7, 20, '#8d5f42'); p.rect(33, -20, 7, 20, '#8d5f42'); p.rect(-42, -26, 84, 8, '#c08a58', { gap: 1.7 }); p.rect(-30, -14, 60, 4, '#9c6a48');
  p.line([[-24, -27], [-10, -30], [2, -27]], '#4b5a78', 2.4); p.oval(-24, -29, 4, 4.4, '#4b5a78', soft); p.oval(3, -29, 4, 4.4, '#4b5a78', soft); p.oval(16, -29.6, 5, 5, '#5fb3e0', soft); p.oval(16, -29.6, 2.2, 2.2, '#c08a58', soft); p.line([[26, -27], [36, -33]], C.coral, 2.6);
}, 2);
defineArt('bolt', [-15, -52, 30, 55], (p, arg) => { const m = arg === 'b' ? '#8f86a8' : '#7f93a8'; p.rect(-4, -34, 8, 34, m, { gap: 1.5 }); for (let y = -30; y < -2; y += 4.4) p.line([[-4.6, y + 2], [4.6, y]], INK, 0.9); p.poly([[-12, -36], [-9, -48], [9, -48], [12, -36], [6, -33], [-6, -33]], mix(m, '#fff3d6', 0.2), { gap: 1.6 }); });
defineArt('pencilpost', [-6, -60, 12, 63], (p, arg) => { p.rect(-3.6, -48, 7.2, 48, arg || '#e6b13a', { gap: 1.4 }); p.line([[-1, -47], [-1, -1]], INK, 0.5); p.poly([[-3.6, -48], [0, -58], [3.6, -48]], '#efc79a'); p.poly([[-1.2, -55], [0, -58], [1.2, -55]], INK); });
defineArt('backdoor', [-12, -38, 24, 40], (p, arg) => { p.rect(-10, -35, 20, 35, '#7d5a48', { gap: 1.7 }); if (arg === 'open') { p.rect(-8, -33, 16, 33, '#ffe2a0', { shade: 0.05 }); p.poly([[-10, -35], [-3, -32], [-3, 1], [-10, 0]], '#93694f'); p.dot(-4.6, -15, 1, C.yellow); } else { p.rect(-6.6, -31, 13, 11, '#8f6751'); p.rect(-6.6, -16, 13, 12, '#8f6751'); p.dot(6, -17, 1.2, C.yellow); if (arg === 'lit') p.line([[-8, 0.4], [8, 0.4]], '#ffe58a', 1.6); } });
defineArt('radio', [-13, -26, 26, 28], (p) => { p.rect(-9, -8, 18, 8, '#8d5f42'); p.line([[5, -20], [11, -26]], INK, 0.9); p.shape([[-10, -20], [10, -20], [10, -8], [-10, -8]], '#b4553f', soft); p.oval(-4, -14, 4, 4, '#e6cfa0', soft); p.line([[2.4, -16.6], [8, -16.6]], '#ffe58a', 1.6); p.dot(5.4, -11.4, 1.4, C.cream); }, 2);
defineArt('armchair', [-20, -34, 40, 37], (p) => { p.shape([[-13, -31], [13, -31], [15, -10], [-15, -10]], '#5c8a6a', { gap: 1.6 }); p.shape([[-13, -14], [13, -14], [14, -5], [-14, -5]], '#6f9f7c', { gap: 1.5 }); p.oval(-15, -9, 4.4, 8, '#5c8a6a'); p.oval(15, -9, 4.4, 8, '#5c8a6a'); p.shape([[-7, -33], [7, -33], [8, -24], [-8, -24]], '#f3ead8', { gap: 1.4 }); p.line([[-10, -2], [-10, 0]], INK, 2); p.line([[10, -2], [10, 0]], INK, 2); });
defineArt('bed', [-20, -48, 40, 51], (p) => { p.rect(-16, -46, 32, 6, '#8d5f42'); p.rect(-15, -40, 30, 36, '#e9e0cf'); p.rect(-11, -38, 22, 9, '#fbf6ea'); p.rect(-15, -26, 30, 24, '#7f93b8', { gap: 1.7 }); p.line([[-15, -22], [15, -22]], C.white, 1.8); p.rect(-16, -3, 32, 4, '#8d5f42'); });
defineArt('list', [-9, -14, 18, 17], (p) => { p.rect(-7, -13, 14, 15, '#fff6d8', soft); for (const y of [-10, -7, -4, -1]) { p.line([[-3, y], [5, y]], '#3f63a8', 0.7); if (y < -2) p.line([[-5.6, y], [-4.8, y + 0.8], [-3.8, y - 1]], '#3f63a8', 0.6); } });
/** arg: side0-3, back, sit, face */
defineArt('grandpa', [-14, -54, 28, 56], (p, arg) => {
  const t = { wob: 0.25, gap: 1.2 }, cap = '#6f5a46', wool = '#8a6a4a', trs = '#5c5865', skin = '#e6b08c', hair = '#d8d2e2', f = /side(\d)/.exec(arg)?.[1], s = f ? [0, 2.4, 0, -2.4][+f] : 0, back = arg === 'back';
  if (arg === 'sit') { p.poly([[-6, -16], [7, -16], [12, -13], [12, -2], [7, -2], [6, -10], [-6, -10]], trs, t); p.oval(10, -1, 4, 1.7, '#4a3a34', t); } else { p.rect(-5.6 - s, -13, 5, 12, trs, t); p.rect(0.8 + s, -13, 5, 12, trs, t); p.oval(-3 - s, -0.8, 3.6, 1.7, '#4a3a34', t); p.oval(3.4 + s, -0.8, 3.6, 1.7, '#4a3a34', t); }
  p.shape([[-8, -12], [-9.4, -29], [-6.4, -35.6], [6.4, -35.6], [9.4, -29], [8, -12]], wool, t); p.oval(-9, -23 + s * 0.4, 2.6, 7.4, mix(wool, INK, 0.12), t); p.oval(9, -23 - s * 0.4, 2.6, 7.4, mix(wool, INK, 0.12), t);
  if (!back) { p.poly([[-2.6, -35.4], [0, -29], [2.6, -35.4]], '#f3ead8', t); p.line([[0, -29], [0, -13]], INK, 0.6); for (const y of [-26, -21, -16]) p.dot(1.8, y, 0.8, '#d9b266'); }
  p.oval(0, -41, 6.2, 6.8, back ? hair : skin, t);
  if (!back) { p.shape([[-6.4, -38], [-6.4, -43], [-4.6, -43.6], [-4.8, -38]], hair, { ...t, edge: null }); p.shape([[6.4, -38], [6.4, -43], [4.6, -43.6], [4.8, -38]], hair, { ...t, edge: null });
    for (const q of [-1, 1]) p.line([[q * 2.6 - 1.4, -41], [q * 2.6, -42.2], [q * 2.6 + 1.4, -41]], INK, 0.8); p.shape([[-3.4, -37], [0, -38.6], [3.4, -37], [0, -36.2]], hair, t); p.scribble(-5.4, -39.6, 2.4, 1.8, '#e8795f', { alpha: 0.5 }); p.scribble(3, -39.6, 2.4, 1.8, '#e8795f', { alpha: 0.5 }); }
  p.shape([[-7.4, -44], [-6, -49], [2, -50.4], [7, -46.6], back ? [7.4, -44] : [10, -43.6]], cap, t);
}, 3);
defineArt('streetlamp', [-14, -62, 28, 64], (p, arg) => {
  const metal = '#5f7f86', lit = arg !== 'off';
  p.shape([[-5, 0], [-3.4, -4], [3.4, -4], [5, 0]], metal); p.rect(-1.3, -44, 2.6, 41, metal);
  p.shape([[-6, -44], [-8, -54], [8, -54], [6, -44]], lit ? '#ffd982' : '#4b4a62', { shade: lit ? 0.1 : 0.5 });
  p.shape([[-10, -53], [0, -60], [10, -53]], metal);
  if (arg === 'face' || arg === 'nap') {
    if (arg === 'nap') { p.line([[-4.4, -49], [-3, -48], [-1.6, -49]], INK, 0.8); p.line([[1.6, -49], [3, -48], [4.4, -49]], INK, 0.8); p.line([[-1, -46], [1, -46]], INK, 0.7); } else { p.oval(-3, -49.6, 1.9, 1.9, PAPER, { shade: 0, ew: 0.6 }); p.oval(3, -49.6, 1.9, 1.9, PAPER, { shade: 0, ew: 0.6 }); p.dot(-3, -49.6, 0.7); p.dot(3, -49.6, 0.7); p.line([[-2, -46], [0, -46.8], [2, -46]], INK, 0.7); }
  }
}, 2);
defineArt('basket', [-16, -28, 32, 30], (p, arg) => {
  if (arg !== 'empty') [['#6fb6d8', -6, -17], ['#ee8fa6', 1, -20], ['#f7c63c', 7, -17]].forEach(([c, x, y]) => p.oval(x, y, 5.4, 4.4, c));
  p.shape([[-13, -15], [13, -15], [10, 0], [-10, 0]], '#d59a5b', { smooth: false });
  p.line([[-12, -10], [12, -10]], '#8d5d34', 0.7); p.line([[-11, -5], [11, -5]], '#8d5d34', 0.7);
  if (arg === 'nap') { p.line([[-5, -8], [-3.4, -7], [-2, -8]], INK, 0.8); p.line([[2, -8], [3.4, -7], [5, -8]], INK, 0.8); } else if (arg !== 'empty') { p.dot(-3.6, -8, 1.1); p.dot(3.6, -8, 1.1); p.line([[-2, -3.4], [0, -4.4], [2, -3.4]], INK, 0.7); }
}, 2);
defineArt('house', [-34, -84, 68, 88], (p, arg) => {
  const [wall, roof, lit] = { a: ['#b9886a', '#6c4a66', 1], b: ['#8d9bb0', '#4c5a86', 1], c: ['#c7a86a', '#8a4f4a', 0], d: ['#8a7fae', '#4d3f6e', 1], tilt: ['#7d74a8', '#3f3766', 1] }[arg];
  p.rect(-26, -46, 52, 46, wall, { gap: 1.9 });
  for (let y = -40; y < 0; y += 6) p.line([[-25, y], [25, y]], mix(wall, INK, 0.4), 0.4, { alpha: 0.6 });
  p.rect(12, -78, 7, 20, '#9a5c4e'); p.poly([[-32, -45], [0, -76], [32, -45]], roof, { gap: 1.8 });
  const win = lit ? '#ffd375' : '#3b3856';
  for (const x of [-20, 8]) { p.rect(x, -34, 12, 13, win, { shade: lit ? 0.1 : 0.5 }); p.line([[x + 6, -34], [x + 6, -21]], INK, 0.8); p.line([[x, -28], [x + 12, -28]], INK, 0.8); }
  p.rect(-5, -20, 10, 20, '#7a4a3a'); p.dot(3, -10, 0.8, C.yellow); p.oval(0, -56, 4, 4, win, { shade: 0.1 });
});
defineArt('tree', [-24, -58, 48, 61], (p, arg) => {
  p.shape([[-4, 0], [-3, -22], [3, -22], [4, 0]], '#7a5240');
  const g = arg === 'odd' ? '#7a6ab4' : '#54805a';
  p.shape([[-20, -26], [-19, -40], [-9, -52], [6, -55], [18, -43], [20, -28], [8, -19], [-8, -19]], g, { gap: 1.6, wob: 0.7 });
  const c = p.c; for (let i = 0; i < 46; i++) { const a = p.r() * 6.3, q = Math.sqrt(p.r()), x = Math.cos(a) * q * 18, y = -37 + Math.sin(a) * q * 15, l = clamp(0.5 - (x * 0.6 + (y + 37)) / 26, 0, 1); p.oval(x, y, 2.6 + p.r() * 1.6, 1.8 + p.r(), l > 0.5 ? mix(g, '#ffe9a0', (l - 0.5) * 0.95) : mix(g, '#2a2152', (0.5 - l) * 0.75), { edge: null, shade: 0, base: 0, gap: 1, hatch: 0.4 }); } // clumps of leaves, lit from the upper left
});
defineArt('bush', [-13, -15, 26, 18], (p) => p.shape([[-10, 0], [-11, -7], [-4, -12], [5, -12], [11, -6], [10, 0]], '#5d8f58', { wob: 0.6 }));
defineArt('flamingo', [-9, -24, 18, 26], (p) => {
  p.line([[0, -9], [0.4, 0]], INK, 0.9); p.oval(0, -11, 5.4, 3.4, '#ff86a2');
  p.line([[4, -12], [6, -17], [3, -20]], INK, 2.8); p.line([[4, -12], [6, -17], [3, -20]], '#ff86a2', 1.7); p.oval(2.4, -20, 2, 1.7, '#ff86a2'); p.line([[0.6, -20], [-1.6, -18.6]], INK, 1.2); p.dot(2, -20.4, 0.5);
}, 2);
defineArt('mailbox', [-8, -21, 16, 23], (p) => { p.rect(-1, -10, 2, 10, C.brown); p.shape([[-6, -10], [-6, -16], [-3, -19], [6, -19], [6, -10]], '#5b83c9'); p.line([[6, -15], [6, -20]], C.coral, 1.6); p.line([[-4, -14], [1, -14]], INK, 0.7); });
defineArt('shoes', [-9, -8, 18, 10], (p) => { p.oval(-4, -2, 3.6, 2, '#ef7f5f'); p.oval(4, -2.4, 3.6, 2, C.yellow); p.line([[-5, -3], [-3, -3]], C.white, 0.7); });
defineArt('tv', [-16, -34, 32, 36], (p, arg) => {
  p.rect(-14, -9, 28, 9, '#8d5f42'); p.line([[-3, -26], [-8, -33]], INK, 1); p.line([[2, -26], [7, -33]], INK, 1);
  p.shape([[-12, -26], [12, -26], [13, -17], [12, -9], [-12, -9], [-13, -17]], '#7a5b6e'); p.shape([[-9, -23.6], [5, -23.6], [6, -17], [5, -11], [-9, -11], [-10, -17]], arg === 'off' ? '#2b2744' : '#9fb4c9', { shade: 0.1 });
  p.dot(9, -20, 1.4, C.cream); p.dot(9, -15.6, 1.4, C.cream);
  if (arg !== 'off') for (let i = 0; i < 16; i++) p.dot(-8 + p.r() * 12.6, -22.6 + p.r() * 10.6, 0.6, p.r() > 0.5 ? INK : C.white);
}, 3);
defineArt('couch', [-28, -24, 56, 27], (p) => {
  p.shape([[-22, -20], [22, -20], [23, -6], [-23, -6]], '#b0564f', { gap: 1.6 }); p.rect(-21, -10, 21, 8, '#c96a5d'); p.rect(0, -10, 21, 8, '#c96a5d');
  p.oval(-23, -7, 4, 7, '#b0564f'); p.oval(23, -7, 4, 7, '#b0564f'); p.rect(6, -17, 9, 8, C.yellow);
});
defineArt('shelf', [-17, -42, 34, 44], (p) => {
  p.rect(-15, -40, 30, 40, '#8d5f42');
  for (const y of [-37, -25, -13]) {
    p.rect(-12, y, 24, 9, '#4a3040', { shade: 0 });
    let x = -11; const cols = ['#c9483f', '#5b83c9', '#f7c63c', '#5d8f58', '#a884d6', '#fbf6ea'];
    for (let i = 0; x < 8; i++) { const w = 2.4 + p.r() * 1.8, h = 6 + p.r() * 2.4; p.rect(x, y + 9 - h, w, h, cols[Math.floor(p.r() * 6)], { ew: 0.5 }); x += w + 0.3; }
  }
});
defineArt('fridge', [-12, -42, 24, 44], (p) => { p.rect(-10, -40, 20, 40, '#c4d6d4', { gap: 1.7 }); p.line([[-10, -26], [10, -26]], INK, 0.9); p.line([[6, -34], [6, -29]], INK, 1.3); p.line([[6, -22], [6, -14]], INK, 1.3); p.rect(-7, -23, 9, 8, '#fff3b0', { shade: 0 }); p.line([[-5.5, -20.5], [0, -20.5]], INK, 0.5); p.line([[-5.5, -18], [-1, -18]], INK, 0.5); p.dot(-2.5, -23, 0.9, C.coral); });
defineArt('coatrack', [-14, -44, 28, 46], (p) => {
  p.line([[0, -40], [0, -1]], INK, 3.4); p.line([[0, -40], [0, -1]], '#8d5f42', 2); p.line([[-7, 0], [0, -5], [7, 0]], INK, 1.6);
  for (const [x, y] of [[-9, -39], [-4, -42], [4, -42], [9, -39]]) p.line([[0, -35], [x, y]], '#8d5f42', 1.6);
  p.shape([[-10, -37], [-5, -36], [-3, -17], [-12, -17]], C.teal, { shade: 0.2 }); p.shape([[-5, -39], [0, -38], [2, -14], [-6, -14]], '#a884d6', { shade: 0.2 }); p.shape([[1, -38], [5, -37], [6, -25], [0, -25]], C.yellow, { shade: 0.15 }); p.shape([[5.6, -38], [7, -42.6], [12, -42], [13, -38.4]], '#6f5a46', { shade: 0.1 });
});
defineArt('photo', [-9, -12, 18, 16], (p, arg) => { // everyone, squinting. Look twice.
  p.rect(-8, -11, 16, 13, '#d9b266', { shade: 0.1 }); p.rect(-6, -9, 12, 9, '#bcd6e4', { shade: 0, ew: 0.4 });
  for (const [x, h, col] of [[-3.4, 5.4, '#5c8a6a'], [-0.6, 5, '#a884d6'], [2, 3.4, C.teal], [4.2, 2.4, C.yellow]]) { p.line([[x, 0], [x, -h + 1.4]], col, 1.8); p.dot(x, -h, 1, C.skin); }
  if (arg === 'thumb') p.oval(4.6, -8, 2.6, 2.2, '#e8a27c', { shade: 0.1, ew: 0.5 });
});
/** A person-shaped place nobody coloured in. arg 0..3 = how much of him has been noticed. */
defineArt('blank', [-13, -52, 26, 54], (p, arg) => {
  const n = +arg || 0, o = { shade: 0, hatch: 0, base: 1, edge: null, wob: 0.5 }, col = '#f3ead8', t = { wob: 0.3, gap: 1.3 };
  p.shape([[-7, 0], [-8, -14], [-10, -30], [-7, -36], [7, -36], [10, -30], [8, -14], [7, 0]], col, o); p.oval(0, -41, 6, 6.6, col, o);
  if (n > 1) { p.shape([[-9, -13], [-10, -30], [-7, -36], [7, -36], [10, -30], [9, -13]], '#8a6a4a', t); p.line([[0, -35], [0, -14]], INK, 0.7); for (const y of [-29, -23, -17]) p.dot(1.8, y, 0.8, '#d9b266'); }
  if (n > 2) { p.oval(0, -40.6, 6, 6.4, '#e6b08c', t); p.line([[-4.6, -36.6], [0, -35], [4.6, -36.6]], '#d8d2e2', 2.2); for (const s of [-1, 1]) p.line([[s * 2.6 - 1.4, -41], [s * 2.6, -42], [s * 2.6 + 1.4, -41]], INK, 0.8); p.rect(-6, -13, 5, 12, '#5c5865', t); p.rect(1, -13, 5, 12, '#5c5865', t); }
  if (n > 0) p.shape([[-7.4, -44], [-6, -49], [2, -50.4], [7, -46.6], [10, -43.6]], '#6f5a46', t);
  if (n < 3) for (let i = 0; i < 15; i++) { const a = -0.9 + i * 0.42; p.line([[Math.cos(a) * 7.2, -41 + Math.sin(a) * 7.6], [Math.cos(a + 0.2) * 7.2, -41 + Math.sin(a + 0.2) * 7.6]], '#8a8590', 0.6); }
  if (n < 2) for (const s of [-1, 1]) for (let y = -34; y < -1; y += 5) p.line([[s * (y < -26 ? 10 : 8.4), y], [s * (y < -26 ? 9.8 : 8), y + 2.6]], '#8a8590', 0.6);
}, 3);
defineArt('table', [-13, -17, 26, 19], (p, arg) => {
  p.rect(-9, -9, 2.4, 9, C.brown); p.rect(6.6, -9, 2.4, 9, C.brown); p.shape([[-12, -9], [-10, -13], [10, -13], [12, -9]], '#a8714f', { smooth: false });
  p.oval(0, -12.4, 6, 2.2, '#5b83c9'); if (arg === 'keys') { p.line([[-2, -13], [1, -14.4], [3, -13]], C.yellow, 1.5); p.dot(-2.4, -13.4, 1.4, C.yellow); }
});
defineArt('plant', [-9, -28, 18, 30], (p) => { for (const [x, y] of [[-6, -22], [-2, -26], [3, -25], [6, -20]]) { p.shape([[0, -8], [x - 1.5, y + 3], [x, y], [x + 1.6, y + 4]], '#5d9a5a'); } p.poly([[-5, -8], [5, -8], [3.6, 0], [-3.6, 0]], '#cf7a50'); });
defineArt('window', [-13, -13, 26, 26], (p, arg) => { p.rect(-11, -11, 22, 21, arg === 'day' ? '#a9d0e0' : '#33406b', { gap: 1.6 }); if (arg === 'day') { p.oval(-4, -4, 5, 2.4, '#fffaf0', { shade: 0, edge: null }); p.rect(-10, 5, 20, 4.4, '#8fb07a', { shade: 0, edge: null }); } else p.oval(4, -4, 3.4, 3.4, '#ffeeb0', { shade: 0, ew: 0.5 }); p.line([[0, -11], [0, 10]], C.white, 1.6); p.line([[-11, 0], [11, 0]], C.white, 1.6); p.line([[-11, -11], [11, -11], [11, 10], [-11, 10], [-11, -11]], '#7a5240', 1.6, { smooth: false }); });
defineArt('door', [-18, -32, 36, 34], (p, arg) => {
  if (arg === 'open') { p.rect(-16, -30, 4, 30, '#7a4a3a'); return; }
  p.rect(-16, -30, 32, 30, '#a8553f', { gap: 1.7 }); p.line([[0, -30], [0, 0]], INK, 1); for (const x of [-13, 3]) { p.rect(x, -27, 10, 10, '#ffd375', { shade: 0.1 }); p.rect(x, -14, 10, 11, '#954a38'); } p.dot(-2.4, -14, 1.1, C.yellow); p.dot(2.4, -14, 1.1, C.yellow);
});
defineArt('bench', [-20, -17, 40, 19], (p) => { p.rect(-15, -7, 2.4, 7, '#5f7f86'); p.rect(12.6, -7, 2.4, 7, '#5f7f86'); p.rect(-17, -15, 34, 4, '#b07a4c'); p.rect(-17, -9, 34, 4, '#c08a58'); });
defineArt('sign', [-14, -34, 28, 36], (p, arg) => { p.rect(-1.2, -20, 2.4, 20, '#5f7f86'); p.rect(-12, -32, 24, 13, arg === 'bus' ? '#4f78c4' : '#5d8f58'); p.text(arg === 'bus' ? 'BUS' : 'SLOW-ISH', 0, -30.4, C.white, arg === 'bus' ? 9 : 5.6); });
defineArt('door-odd', [-11, -34, 22, 40], (p, arg) => { p.rect(-9, -32, 18, 32, '#4d3f6e'); p.rect(-7, -30, 14, 30, arg === 'b' ? '#d8705a' : '#4aa79a'); p.dot(4, -14, 1.1, C.yellow); p.oval(0, -23, 3, 3, '#ffd375', { shade: 0 }); }, 2);
defineArt('tvpile', [-46, -44, 92, 47], (p) => {
  for (const [x, y, w, h, c] of [[-42, -22, 26, 21, '#7a5b6e'], [-14, -20, 24, 19, '#5f6f86'], [14, -23, 28, 22, '#86604e'], [-28, -41, 25, 19, '#5c6a5a'], [2, -41, 24, 19, '#6a5478']]) {
    p.rect(x, y, w, h, c); p.rect(x + 3, y + 3, w - 10, h - 6, '#a9bccf', { shade: 0.1 });
    for (let i = 0; i < 14; i++) p.dot(x + 4 + p.r() * (w - 12), y + 4 + p.r() * (h - 8), 0.7, p.r() > 0.5 ? INK : C.white);
    p.dot(x + w - 3.6, y + 6, 1.1, C.cream);
  }
}, 3);
defineArt('hedge', [-9, -17, 18, 20], (p, arg) => p.shape([[-8.6, 1], [-8.6, -11], [-3, -14 - p.r() * 2], [3, -14 + p.r()], [8.6, -11], [8.6, 1]], arg === 'odd' ? '#6a5fa8' : '#4f7f55', { wob: 0.7, gap: 1.5 }));
defineArt('paperplane', [-7, -5, 14, 10], (p) => p.poly([[-6, 1], [6, -3], [-1, 4], [-1.4, 1.4]], C.white, tiny), 2);
defineArt('sparkle', [-5, -5, 10, 10], (p) => { p.line([[0, -4], [0, 4]], '#ffe58a', 0.9); p.line([[-4, 0], [4, 0]], '#ffe58a', 0.9); }, 3);
defineArt('note', [-4, -8, 9, 10], (p) => { p.oval(-1, 0, 1.8, 1.4, '#ffe58a', tiny); p.line([[0.8, 0], [0.8, -6], [3.4, -4.6]], INK, 0.8); }, 2);

/* ---------- Portraits. Origin is bottom centre, 54 wide. arg = expression ---------- */
export const look2 = { wob: 0.22, gap: 1.25 };
export const eyes = (p, y, gap, mood, r = 1.7) => {
  for (const s of [-1, 1]) {
    const x = s * gap;
    if (mood === 'happy' || mood === 'soft') p.line(mood === 'happy' ? [[x - 2.6, y + 1], [x, y - 1.6], [x + 2.6, y + 1]] : [[x - 2.6, y - 0.6], [x, y + 1], [x + 2.6, y - 0.6]], INK, 1.3);
    else if (mood === 'worry') { p.oval(x, y, r * 1.25, r * 1.45, '#fbf6ea', { ...look2, shade: 0, ew: 0.6 }); p.dot(x, y + 0.3, r * 0.6); } else { p.dot(x, y, r); p.dot(x + 0.6, y - 0.7, 0.5, '#fbf6ea'); }
  }
};
export const brows = (p, y, gap, mood) => { const t = { worry: -1.7, firm: 1.6, sad: -1.5, soft: -0.4, happy: -0.5 }[mood] || 0; for (const s of [-1, 1]) p.line([[s * (gap - 2.8), y + t], [s * (gap + 2.8), y - t * 0.6]], INK, 1); };
export const lips = (p, y, mood) => p.line({ happy: [[-3.4, y - 1], [0, y + 1.8], [3.4, y - 1]], soft: [[-2.4, y - 0.4], [0, y + 0.8], [2.4, y - 0.4]], worry: [[-2.4, y + 0.6], [-0.8, y - 0.6], [0.8, y + 0.5], [2.4, y - 0.5]], sad: [[-2.6, y + 0.8], [0, y - 0.8], [2.6, y + 0.8]], firm: [[-2.6, y], [2.6, y - 0.3]] }[mood] || [[-2, y], [2, y + 0.2]], INK, 1);
export const blush = (p, y, gap, on) => { if (on) for (const s of [-1, 1]) p.scribble(s * gap - 2.6, y, 5.2, 2.8, '#e8795f', { alpha: 0.55, gap: 1 }); };
const sweat = (p, x, y) => p.shape([[x, y - 3], [x + 1.6, y + 0.4], [x, y + 1.8], [x - 1.6, y + 0.4]], '#9fd4ee', { ...look2, shade: 0, ew: 0.6 });
/* What each feeling looks like behind the hero's face. Drawn three times, so it never sits still. */
defineArt('feeling', [-20, -20, 40, 40], (p, arg) => {
  const m = arg.split('-')[0], d = arg.endsWith('-deep'), M = MOOD[m], hi = M.color;
  p.c.fillStyle = mix(M.b, d ? INK : M.b, d ? 0.35 : 0); p.c.fillRect(-20, -20, 40, 40); p.scribble(-20, -20, 40, 40, mix(M.b, INK, 0.4), { gap: 2.4, w: 1.3, alpha: 0.5 });
  if (m === 'focused') for (let i = 0; i < 14; i++) { const a = i * 0.449 + p.r() * 0.2, r = d ? 13 : 17; p.line([[Math.cos(a) * r, -3 + Math.sin(a) * r], [Math.cos(a) * 31, -3 + Math.sin(a) * 31]], hi, 1 + p.r() * (d ? 1.8 : 1)); }
  else if (m === 'rattled') for (let j = 0; j < (d ? 7 : 4); j++) { const y = -18 + j * (d ? 6 : 10), pts = []; for (let x = -21; x <= 21; x += 6) pts.push([x, y + (p.r() - 0.5) * (d ? 13 : 9)]); p.line(pts, hi, d ? 1.8 : 1.3, { smooth: false }); }
  else if (m === 'mellow') for (let j = 0; j < 6; j++) { const y = -18 + j * 7.4, pts = []; for (let x = -22; x <= 22; x += 4) pts.push([x, y + Math.sin(x * 0.2 + j + p.r() * 0.5) * (d ? 4 : 2.4)]); p.line(pts, hi, 1.3); }
  else for (let j = 0; j < 9; j++) p.line([[-22, -18 + j * 6], [22, -26 + j * 6]], hi, 0.7);
}, 3);
export const FACE = [-28, -54, 56, 56];
defineArt('face-him', FACE, (p, m) => {
  p.shape([[-23, 2], [-19, -9], [-8, -13], [8, -13], [19, -9], [23, 2]], '#8a6a4a', look2); p.poly([[-7, -13], [0, 1], [7, -13]], '#f3ead8', look2);
  p.oval(-14, -25, 3, 4.4, '#e6b08c', look2); p.oval(14, -25, 3, 4.4, '#e6b08c', look2); p.oval(0, -25, 13.6, 14, '#e6b08c', look2);
  for (const s of [-1, 1]) p.shape([[s * 14, -20], [s * 14.6, -33], [s * 10, -33], [s * 11, -22]], '#d8d2e2', look2);
  brows(p, -29.6, 5.6, m === 'happy' ? 'happy' : 'soft'); eyes(p, -25, 5.6, m === 'calm' ? 'soft' : m); p.shape([[-8, -17.4], [-4, -20], [0, -18.8], [4, -20], [8, -17.4], [3, -15.6], [0, -16.6], [-3, -15.6]], '#d8d2e2', look2); lips(p, -13.4, 'soft');
  for (const s of [-1, 1]) p.line([[s * 11, -27], [s * 13, -28.6]], '#a87a62', 0.7); blush(p, -21.6, 9, true);
  p.shape([[-16, -33], [-13.6, -43], [0, -46.6], [13, -43], [16, -34], [21, -32.6], [8, -31.6]], '#6f5a46', look2); p.line([[-14, -34.6], [15, -34.4]], INK, 0.8);
}, 3);
defineArt('face-steep', FACE, (p, m) => { p.line([[0, -46], [4, -54]], INK, 1.2); p.shape([[-19, 2], [-18, -30], [-9, -44], [9, -44], [18, -30], [19, 2]], '#ead9b8', look2); p.shape([[-18, 2], [-17.6, -12], [-6, -15], [7, -11], [17.6, -14], [18, 2]], '#a9713d', { ...look2, edge: null }); brows(p, -30, 6, m); eyes(p, -25, 6, m, 2); lips(p, -18, m === 'calm' ? 'soft' : m); blush(p, -22, 10, true); }, 3);
defineArt('face-level', FACE, (p, m) => { p.rect(-26, -34, 52, 30, '#e6c23a', look2); p.rect(-14, -46, 28, 13, '#c9f0a0', look2); p.oval(m === 'worry' || m === 'sad' ? 6 : 0, -39.6, 5, 4, '#f4ffe2', { ...look2, shade: 0 }); p.line([[-6.4, -46], [-6.4, -33]], INK, 0.8); p.line([[6.4, -46], [6.4, -33]], INK, 0.8); brows(p, -28, 9, m === 'calm' ? 'firm' : m); eyes(p, -22, 9, m, 2.1); lips(p, -12.6, m === 'calm' ? 'firm' : m); }, 3);
defineArt('face-me', FACE, (p, m) => {
  p.shape([[-22, 2], [-19, -8], [-9, -13], [9, -13], [19, -8], [22, 2]], C.teal, look2); p.line([[-3, -10], [-3.6, -2]], C.white, 1); p.line([[3, -10], [3.6, -3]], C.white, 1);
  p.oval(0, -26, 13.4, 13.4, C.skin, look2); p.line([[-10, -12], [0, -8.6], [10, -12]], C.coral, 3.2); p.oval(-11, -12.6, 3.4, 4.4, C.coral, look2); p.oval(11, -12.6, 3.4, 4.4, C.coral, look2);
  p.shape([[-15, -21], [-16.5, -34], [-8, -45], [5, -46.5], [15, -38], [15.4, -21], [12.4, -30], [7, -34], [3, -29.5], [-1.5, -35], [-6, -30], [-11, -29]], C.hair, look2);
  brows(p, -28.6, 5.6, m); eyes(p, -24, 5.6, m); lips(p, -17.6, m); blush(p, -21.4, 9, m === 'soft' || m === 'happy'); if (m === 'worry') sweat(p, 14.6, -30);
}, 3);
defineArt('face-sis', FACE, (p, m) => {
  p.shape([[-20, 2], [-17, -8], [0, -13], [17, -8], [20, 2]], C.yellow, look2); p.dot(0, -5, 1.1, C.brown);
  p.oval(0, -26, 18, 18.6, C.yellow, look2); p.oval(0, -24, 13, 13, C.skin, look2);
  p.shape([[-13.4, -18], [-13, -31], [-6, -37], [6, -37], [13, -31], [13.4, -18], [9, -28], [2, -31.5], [-5, -28]], C.brown, look2);
  brows(p, -26.6, 5, m); eyes(p, -21.6, 5, m, 1.9); lips(p, -15.4, m); blush(p, -19, 8.4, true); if (m === 'sad') sweat(p, 8.6, -16.6);
}, 3);
defineArt('face-dot', FACE, (p, m) => {
  p.shape([[-20, 2], [-16, -9], [16, -9], [20, 2]], '#a884d6', look2); p.oval(0, -46, 7, 5, '#d8d2e2', look2); p.oval(0, -25, 14, 14, '#b07a56', look2);
  p.shape([[-15.4, -22], [-15, -34], [-6, -41], [6, -41], [15, -34], [15.4, -22], [9, -33], [0, -35.5], [-9, -33]], '#d8d2e2', look2);
  for (const s of [-1, 1]) p.oval(s * 6, -24, 5, 4.8, '#fbf6ea', { ...look2, shade: 0, ew: 1 }); p.line([[-1.2, -24.4], [1.2, -24.4]], INK, 1);
  eyes(p, -24, 6, m, 1.7); lips(p, -15.8, m === 'calm' ? 'soft' : m); blush(p, -18.6, 9.4, true);
}, 3);
defineArt('face-gerald', FACE, (p, m) => {
  p.shape([[-20, 2], [-16, -9], [16, -9], [20, 2]], '#4f78c4', look2); p.oval(-15, -34, 5.6, 6, '#eaa7a0', look2); p.oval(15, -34, 5.6, 6, '#eaa7a0', look2);
  p.oval(0, -25, 14.6, 12.4, '#a5a1b2', look2); p.shape([[-10, -29], [10, -29], [7, -18], [0, -9.5], [-7, -18]], '#fbf6ea', look2);
  eyes(p, -25, 5.2, m, 2); p.dot(0, -12, 2.1, '#e27c86'); lips(p, -7.8, m === 'calm' ? 'firm' : m);
  p.shape([[-14, -34], [-12, -45], [0, -48.5], [12, -45], [14, -34]], '#4f78c4', look2); p.line([[-16.4, -33.6], [16.4, -33.6]], INK, 2.6); p.dot(0, -40.6, 2.4, C.yellow);
}, 3);
defineArt('face-crouton', FACE, (p, m) => {
  p.shape([[-13, 2], [-11, -10], [11, -10], [13, 2]], C.white, look2); p.scribble(-12, -9, 9, 10, C.gray, { gap: 1.3 });
  const f = m === 'worry' ? 3 : 0;
  p.poly([[-15, -24], [-16 - f, -45 + f], [-4, -34]], C.gray, look2); p.poly([[15, -24], [16 + f, -45 + f], [4, -34]], C.white, look2); p.scribble(9, -40, 5, 9, '#f0b3b8', { gap: 1.2 });
  p.oval(0, -22, 17, 13.8, C.white, { ...look2, shade: 0.2 }); p.shape([[-16, -20], [-14, -31], [-4, -35.4], [1, -30], [-4, -24], [-10, -16]], C.gray, { ...look2, edge: null }); p.oval(9.6, -29.6, 4.2, 3, C.cream, { ...look2, edge: null, shade: 0 });
  if (m === 'happy' || m === 'soft') eyes(p, -23, 7, m); else for (const s of [-1, 1]) { p.oval(s * 7, -23, 3.7, m === 'smug' ? 2.2 : 3.9, '#8fc24e', { ...look2, shade: 0 }); p.oval(s * 7, -23, m === 'worry' ? 0.8 : 1.7, m === 'smug' ? 1.6 : 2.8, INK, { edge: null, shade: 0 }); if (m === 'smug') p.line([[s * 7 - 4, -25], [s * 7 + 4, -25]], INK, 1.2); }
  p.dot(0, -18, 1.6, '#e27c86'); p.line([[-3.4, -14.4], [0, -16], [3.4, -14.4]], INK, 0.9);
  for (const s of [-1, 1]) for (const q of [0, 1]) p.line([[s * 11, -18 + q * 3], [s * 22, -20 + q * 5]], '#6b6878', 0.6);
}, 3);

/* ---------- Drawings for the empty pages. Origin is the middle. ---------- */
const page = { wob: 0.4, gap: 1.8, base: 0.75, shade: 0.35, hatch: 0.45 };
defineArt('page-house', [-75, -60, 150, 120], (p) => {
  p.poly([[-44, 40], [-44, -8], [44, -8], [44, 40]], '#a9a5ad', page); p.poly([[-54, -6], [0, -48], [54, -6]], '#77727e', page); p.rect(-30, 6, 20, 18, '#5c5865', page); p.rect(12, 6, 20, 18, '#5c5865', page); p.rect(-7, 12, 14, 28, '#8a8590', page);
  p.line([[-70, 40], [70, 40]], INK, 1); for (let i = 0; i < 9; i++) p.dot(-66 + p.r() * 132, -56 + p.r() * 30, 0.8);
}, 3);
defineArt('page-bed', [-75, -60, 150, 120], (p) => {
  p.rect(-54, -26, 8, 62, '#8a8590', page); p.rect(46, 0, 8, 36, '#8a8590', page); p.poly([[-46, 2], [46, 2], [46, 26], [-46, 26]], '#cfcbd2', page); p.shape([[-44, 2], [-42, -8], [-22, -8], [-20, 2]], '#f1eef0', page); p.line([[-14, 2], [-12, 26]], INK, 0.9); p.line([[-46, 12], [46, 12]], INK, 0.7);
}, 3);
defineArt('page-mat', [-75, -60, 150, 120], (p) => { p.shape([[-46, 26], [-38, 4], [38, 4], [46, 26]], '#a9a5ad', { ...page, smooth: false }); for (let x = -36; x < 40; x += 8) p.line([[x, 6], [x * 1.18, 24]], INK, 0.5); p.oval(-9, 13, 6, 3.4, '#dedae0', { ...page, ew: 0.6 }); p.oval(9, 13, 6, 3.4, '#dedae0', { ...page, ew: 0.6 }); }, 3);
defineArt('page-steps', [-75, -60, 150, 120], (p) => { for (let i = 0; i < 6; i++) { const x = -50 + i * 20, y = 30 - i * 11 + (i % 2 ? 6 : 0); p.oval(x, y, 4, 2.4, '#f7c63c', { ...page, base: 0.1, ew: 0.7 }); } }, 3);
defineArt('page-tv', [-75, -60, 150, 120], (p) => { p.line([[10, -28], [2, -44]], INK, 1); p.line([[22, -28], [34, -43]], INK, 1); p.shape([[-10, -28], [44, -28], [47, 0], [44, 30], [-10, 30], [-13, 0]], '#8a8590', page); p.shape([[-4, -21], [29, -21], [31, 0], [29, 22], [-4, 22], [-6, 0]], '#e8e4ea', page); for (let i = 0; i < 50; i++) p.dot(-3 + p.r() * 31, -19 + p.r() * 39, 0.7); p.dot(37, -12, 2.4); p.dot(37, 0, 2.4); p.line([[-70, 32], [70, 32]], INK, 0.9); }, 3);
defineArt('page-dot', [-75, -60, 150, 120], (p) => { p.line([[-60, 20], [60, 20]], INK, 0.8); }, 3);
/** Grown-ups in the beach picture. arg = coat, hair, skirt. */
defineArt('blank0', [-14, -54, 28, 56], (p, arg) => {
  const [coat, hair, skirt] = (arg || '#5c8a6a,#5a3f38,').split(','), t = { wob: 0.25, gap: 1.2 };
  if (skirt) { p.line([[-2.6, -10], [-2.6, -1]], C.skin, 2.6); p.line([[2.6, -10], [2.6, -1]], C.skin, 2.6); p.shape([[-6, -24], [6, -24], [9, -8], [-9, -8]], mix(coat, '#ffffff', 0.2), t); } else { p.rect(-5.6, -14, 5, 13, '#4d62a6', t); p.rect(0.8, -14, 5, 13, '#4d62a6', t); }
  p.oval(-3, -0.8, 3.2, 1.6, '#c98a52', t); p.oval(3.2, -0.8, 3.2, 1.6, '#c98a52', t);
  p.shape([[-7, -14], [-8.4, -30], [-5.6, -35.6], [5.6, -35.6], [8.4, -30], [7, -14]], coat, t); p.oval(-8.4, -24, 2.2, 7, coat, t); p.oval(8.4, -24, 2.2, 7, coat, t);
  if (skirt) p.shape([[-8, -33], [-8, -45], [0, -50], [8, -45], [8, -33]], hair, t);
  p.oval(0, -41, 6, 6.6, C.skin, t); p.shape([[-6.6, -41], [-6, -47], [0, -49.6], [6, -47], [6.6, -41], [3, -45], [-3, -45]], hair, t);
  for (const s of [-1, 1]) p.line([[s * 2.6 - 1.4, -40.4], [s * 2.6, -41.4], [s * 2.6 + 1.4, -40.4]], INK, 0.8); p.line([[-1.8, -37], [0, -36], [1.8, -37]], INK, 0.8);
}, 1);
