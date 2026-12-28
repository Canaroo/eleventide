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

/** An arm, a leg, a tail: one bent line with its own outline, so it can go anywhere. */
export const limb = (p, pts, col, w = 3.4, edge = INK) => { p.line(pts, edge, w + 1.3, { wob: 0.08 }); p.line(pts, col, w, { wob: 0.08 }); p.line(pts.map(([x, y]) => [x - w * 0.2, y - w * 0.12]), mix(col, '#fff0cc', 0.3), w * 0.28, { alpha: 0.7, wob: 0.08 }); };
/** Single hairs, laid over a head of hair. */
export const strands = (p, col, lines) => lines.forEach((l, i) => p.line(l, i % 3 === 1 ? mix(col, INK, 0.45) : mix(col, '#ffd9b0', 0.38), 0.5, { alpha: 0.85, wob: 0.1 }));
const folds = (p, col, lines) => lines.forEach((l) => p.line(l, mix(col, '#2a1f52', 0.5), 0.55, { alpha: 0.75, wob: 0.1 }));

/* ---------- The boy: arg = direction + step (0..3), or a way of standing about: pocket, look, phones, blink, sidep ---------- */
let bare = false, young = false; // 1956 hasn't got headphones, and neither has a nine-year-old
const boy = (p, arg) => {
  const c = p.c, how = /^(down|up|side)\d$/.test(arg) ? '' : arg, dir = how === 'sidep' || how === 'reach' ? 'side' : how === 'upp' ? 'up' : how ? 'down' : arg.slice(0, -1) || 'down', f = how ? 0 : +arg.slice(-1), bob = f % 2 ? 0.6 : 0, T = C.teal, dk = mix(T, '#2a1f52', 0.3);
  if (dir === 'side') {
    const s = f === 1 ? 3 : f === 3 ? -3 : 0, lift = (q) => q < 0 ? 0.9 : 0;
    limb(p, [[0, -10], [0.6 - s * 0.4, -5.4], [-s, -2 - lift(-s)]], mix(C.jeans, INK, 0.28), 3.2); p.shape([[-2 - s, -2.2 - lift(-s)], [1.4 - s, -2.6 - lift(-s)], [3.8 - s, -0.8 - lift(-s)], [3.4 - s, 0.2 - lift(-s)], [-2 - s, 0.2 - lift(-s)]], mix(C.white, INK, 0.18), soft);
    limb(p, [[0, -10], [0.8 + s * 0.4, -5.4], [s, -2 - lift(s)]], C.jeans, 3.4); p.shape([[-2 + s, -2.4 - lift(s)], [1.4 + s, -2.8 - lift(s)], [4 + s, -0.8 - lift(s)], [3.6 + s, 0.3 - lift(s)], [-2 + s, 0.3 - lift(s)]], C.white, soft); p.line([[-1.8 + s, -0.5 - lift(s)], [3.6 + s, -0.5 - lift(s)]], C.coral, 0.5);
    c.save(); c.translate(0, bob); if (f % 2) c.rotate(0.045);
    p.shape([[-3.6, -17.4], [2.8, -17.6], [4.4, -13], [4.4, -8], [3.6, -7.2], [-3.8, -7.2], [-5, -8.6], [-4.8, -13]], T, soft); p.line([[-4.4, -8.4], [4, -8.4]], dk, 0.6); folds(p, T, [[[1.8, -9.4], [3.6, -10.8]], [[-3.4, -14], [-2.6, -11.4]]]);
    if (how === 'reach') { limb(p, [[-0.6, -15.2], [3.2, -13], [7.4, -16.8]], mix(T, INK, 0.08), 3); p.oval(8.2, -17.8, 1.4, 1.4, C.skin, soft); } else if (how === 'sidep') { limb(p, [[-1, -15.4], [-3, -11.8], [1.4, -10]], mix(T, INK, 0.08), 3); } else { const a = -s * 1.15; limb(p, [[-0.8, -15.4], [-1.6 + a * 0.4, -11.8], [-0.2 + a, -9]], mix(T, INK, 0.08), 3); p.oval(0.1 + a * 1.05, -7.9, 1.35, 1.3, C.skin, soft); }
    if (young) p.shape([[-3.4, -18.4], [-3, -16], [2.6, -15.6], [3, -18]], mix(T, '#ffffff', 0.4), soft); else p.shape([[-5.6, -19.4], [-4.4, -14.4], [0, -14.8], [-1, -18.6]], dk, soft);
    p.shape([[-5, -26], [0, -29.6], [5.6, -28], [7.2, -24], [7.9, -22.4], [6.9, -21.6], [6.4, -18.6], [3, -16.8], [-2, -17], [-5, -20]], C.skin, skin);
    p.scribble(2.8, -21.4, 2.6, 1.6, '#e8795f', { alpha: 0.45 });
    p.shape([[-7, -20.4], [-8.4, -25], [-7, -29], [-8.2, -31], [-4, -31.4], [-1.6, -33.4], [1.6, -31.6], [6, -31], [8.6, -27.4], [5.4, -27], [4.6, -24.6], [2.6, -26], [1, -22.8], [-0.6, -23.6], [-1, -19.4], [-3.4, -17.8], [-4.6, -19.6]], C.hair, soft); strands(p, C.hair, [[[-6, -29], [-1, -30.8], [5.4, -29.6]], [[-7, -25.6], [-3, -29], [2, -29.4]], [[-6.2, -22], [-4.6, -26], [-0.6, -28]], [[-3.6, -19.2], [-3.2, -22.6]]]);
    if (how === 'blink') p.line([[4, -23], [5.8, -22.8]], INK, 0.8); else eye(p, 5, -23); p.line([[3.8, -25], [5.6, -25.4]], C.hair, 0.8); p.line([[4.8, -19], [6.4, -19.4]], INK, 0.65);
    if (young) { /* just a collar */ } else if (bare) p.line([[-3.8, -18], [0, -16], [3.6, -17]], C.coral, 1.7); else { const band = [[-4.7, -18.8], [-3, -17], [1.4, -16.2]]; p.line(band, INK, 2.6); p.line(band, C.coral, 1.5); p.oval(2, -15.4, 1.9, 2.3, C.coral, soft); p.oval(2.2, -15.4, 0.8, 1.1, mix(C.coral, INK, 0.35), { ...soft, edge: null }); } c.restore();
    return;
  }
  const back = dir === 'up', la = f === 1 ? 1.8 : 0, ra = f === 3 ? 1.8 : 0, look = how === 'look' ? 1.6 : 0;
  if (how === 'sit') { c.translate(0, 3.4); for (const s of [-1, 1]) { limb(p, [[s * 2.2, -9.4], [s * 3.1, -6], [s * 3.1, -3.4]], C.jeans, 3.8); p.shape([[s * 3.1 - 2.6, -2.2], [s * 3.1 - 2.1, -4], [s * 3.1 + 2.1, -4], [s * 3.1 + 2.6, -2.2]], C.white, soft); } } else for (const [s, up] of [[-1, la], [1, ra]]) { limb(p, [[s * 2.2, -10], [s * 2.7, -5.6 - up * 0.5], [s * 2.8, -2.4 - up]], C.jeans, 3.6); p.line([[s * 2.8 - 1.9, -2.8 - up], [s * 2.8 + 1.9, -2.8 - up]], mix(C.jeans, '#e6ecff', 0.5), 0.9); p.shape([[s * 2.9 - 2.7, -0.4 - up], [s * 2.9 - 2.2, -2.2 - up], [s * 2.9 + 2.2, -2.2 - up], [s * 2.9 + 2.7, -0.4 - up], [s * 2.9, 0.5 - up]], C.white, soft); if (!back) p.line([[s * 2.9 - 1, -1.7 - up], [s * 2.9 + 1, -1.3 - up]], C.coral, 0.55); }
  c.save(); c.translate(0, bob); if (f % 2) c.rotate(f === 1 ? 0.03 : -0.03);
  const arm = (s, pts, hand) => { limb(p, pts.map(([x, y]) => [x * s, y]), mix(T, INK, 0.06), 3.2); if (hand) p.oval(hand[0] * s, hand[1], 1.45, 1.4, C.skin, soft); }, hang = (s, k) => arm(s, [[4.4, -16], [6.6, -12.4], [6.4 - k * 0.3, -9 - k]], [6.4 - k * 0.4, -7.7 - k]);
  if (how === 'sit') for (const s of [-1, 1]) arm(s, [[4.4, -16], [6.4, -12.4], [3.6, -9.4]], [2.8, -8.8]);
  if (back || !how || how === 'blink' || how === 'look') { hang(-1, ra); hang(1, la); }
  p.shape([[-4.4, -17.8], [4.4, -17.8], [6.2, -14], [5.6, -10.4], [6, -8], [5, -7.2], [-5, -7.2], [-6, -8], [-5.6, -10.4], [-6.2, -14]], T, soft); p.line([[-5.4, -8.5], [0, -8.1], [5.4, -8.5]], dk, 0.7); for (let x = -4.4; x < 5; x += 1.4) p.line([[x, -8.2], [x, -7.4]], dk, 0.4, { alpha: 0.8 });
  if (back) {
    p.shape([[-4.4, -18], [4.4, -18], [3.8, -14.2], [0, -11.6], [-3.8, -14.2]], dk, soft); folds(p, T, [[[-4, -11.6], [-2.6, -9.6]], [[4, -11.6], [2.6, -9.6]], [[0, -11.4], [0, -9.4]]]);
    p.oval(-6.6, -22, 1.3, 1.7, C.skin, soft); p.oval(6.6, -22, 1.3, 1.7, C.skin, soft);
    p.shape([[-7, -20.6], [-8, -25], [-7, -29.4], [-8, -31], [-4.4, -31.6], [-2, -33.6], [0.6, -32], [4, -32.4], [7, -29.6], [8.4, -28.8], [7.8, -24.4], [6.9, -20.6], [4.6, -17], [3, -18.4], [1.2, -16.4], [-1, -18.2], [-3.4, -16.6], [-5, -18.6]], C.hair, soft);
    strands(p, C.hair, [[[0, -30], [-3.4, -27], [-5.6, -21]], [[0, -30], [-1.4, -25], [-2.6, -19]], [[0, -30], [1, -25], [1, -18.6]], [[0.6, -30], [3.6, -27], [4.4, -19.4]], [[0.6, -30.4], [5.4, -28], [6.4, -22]], [[-1, -30.6], [-5, -29.4], [-6.8, -25.6]]]);
  } else {
    p.shape([[-3.6, -12.4], [3.6, -12.4], [4.8, -9.2], [-4.8, -9.2]], mix(T, INK, 0.1), { ...soft, ew: 0.6 }); folds(p, T, [[[-5, -14.6], [-3.8, -13]], [[5, -14.6], [3.8, -13]]]);
    for (const s of [-1, 1]) { p.line([[s * 1.4, -16], [s * 1.7, -13 - s * 0.4]], C.white, 0.7); p.dot(s * 1.7, -12.9 - s * 0.4, 0.45, C.white); }
    if (how === 'pocket') for (const s of [-1, 1]) arm(s, [[4.6, -16], [6.8, -12.6], [3.4, -10.6]]);
    c.save(); c.translate(look, look ? 0.3 : how === 'pocket' ? 0.7 : how === 'phones' ? 0.6 : 0); if (how === 'phones') { c.translate(0, -18); c.rotate(-0.09); c.translate(0, 18); }
    if (how !== 'phones' && !bare) { const band = [[-5.3, -15.6], [-5.9, -18.4], [0, -21], [5.9, -18.4], [5.3, -15.6]]; p.line(band, INK, 2.7); p.line(band, C.coral, 1.6); } // the band goes round the back of his neck
    p.oval(-6.7, -21.6, 1.3, 1.8, C.skin, skin); p.oval(6.7, -21.6, 1.3, 1.8, C.skin, skin);
    p.shape([[-6.4, -24], [-4, -28.6], [4, -28.6], [6.4, -24], [5.9, -20], [3.2, -16.9], [0, -16.1], [-3.2, -16.9], [-5.9, -20]], C.skin, skin);
    p.scribble(-5.2, -20.6, 2.2, 1.5, '#e8795f', { alpha: 0.5 }); p.scribble(3 + look * 0.4, -20.6, 2.2, 1.5, '#e8795f', { alpha: 0.5 });
    p.shape([[-7.2, -20], [-8.2, -25], [-7.2, -29.2], [-8.4, -31], [-4.6, -31.4], [-2.2, -33.8], [0.4, -32], [4, -32.6], [7, -29.6], [8.4, -28.8], [7.9, -24.4], [7.1, -20], [5.6, -24.4], [4, -26.6], [2.2, -24.2], [0.6, -26.8], [-1.6, -23.6], [-3, -26.4], [-5.6, -23.8]], C.hair, soft);
    strands(p, C.hair, [[[-1, -31.4], [-3.2, -29], [-5.4, -25.4]], [[-0.6, -31.4], [-1.4, -28.4], [-1.8, -25.2]], [[0, -31.4], [2, -29], [2.4, -25.6]], [[0.6, -31.6], [4.4, -29.6], [5.8, -26]], [[-2, -31.4], [-5.6, -29.6], [-7, -25.6]], [[1.6, -31.4], [6, -29.4], [7.2, -24.6]]]);
    if (how === 'blink' || how === 'phones') for (const s of [-1, 1]) p.line([[s * 2.7 - 1.3, -21.4], [s * 2.7, -20.7], [s * 2.7 + 1.3, -21.4]], INK, 0.8); else for (const s of [-1, 1]) eye(p, s * 2.7 + look * 0.5, -21.4 + (how === 'pocket' ? 0.4 : 0), 1.08);
    p.line([[-4.1, -23.6], [-1.6, -24.2]], C.hair, 0.8); p.line([[1.6, -24.2], [4.1, -23.6]], C.hair, 0.8); p.dot(0.2 + look * 0.5, -19.6, 0.4, '#c9806a');
    p.line(how === 'pocket' ? [[-1.2, -18], [0.4, -18.2], [1.5, -17.9]] : [[-1.4, -18.3], [0.2, -17.7], [1.7, -18.5]], INK, 0.65); c.restore();
  }
  if (how === 'phones') { for (const s of [-1, 1]) p.oval(s * 7.2, -21.2, 2, 2.7, C.coral, soft); p.line([[-7.4, -23], [-7.6, -29], [0, -34], [7.6, -29], [7.4, -23]], INK, 2.4); p.line([[-7.4, -23], [-7.6, -29], [0, -34], [7.6, -29], [7.4, -23]], C.coral, 1.3); for (const s of [-1, 1]) arm(s, [[4.8, -15.6], [9, -14.4], [8.9, -18.4]], [8.7, -20]); } else if (back || bare) { p.line([[-4.8, -18], [0, -15.7], [4.8, -18]], INK, 2.6); p.line([[-4.8, -18], [0, -15.7], [4.8, -18]], C.coral, 1.5); if (!bare) for (const s of [-1, 1]) p.oval(s * 5.2, -17, 1.5, 2.2, C.coral, soft); } else for (const s of [-1, 1]) { p.oval(s * 4.8, -14.9, 1.9, 2.4, C.coral, soft); p.oval(s * 4.6, -14.9, 0.8, 1.2, mix(C.coral, INK, 0.35), { ...soft, edge: null }); }
  c.restore();
};
defineArt('me', [-12, -37, 24, 39], boy, 3);
/** The same boy's drawing in somebody else's clothes. */
export function boyAs(p, arg, cols, kid = false) { young = kid; const was = { ...C }; Object.assign(C, cols); bare = true; try { boy(p, arg); } finally { bare = young = false; Object.assign(C, was); } }

/* ---------- Crouton: side0-3, down, up, sit, blink, back, loaf, wash, yawn, stretch ---------- */
const fur = { wob: 0.2, gap: 0.9, shade: 0.26, hatch: 0.4 };
export const catHead = (p, x, y, face) => {
  for (const [s, q] of [[-1, C.gray], [1, C.white]]) { p.shape([[x + s * 6, y - 1.4], [x + s * 6.3, y - 8.8], [x + s * 0.6, y - 4.4]], q, { ...fur, smooth: false }); if (face !== 'back') p.poly([[x + s * 5, y - 3], [x + s * 5.4, y - 7], [x + s * 2.4, y - 4.4]], '#e8a3a0', { ...fur, edge: null }); }
  p.shape([[x - 6.4, y - 0.6], [x - 4.6, y - 4.4], [x, y - 5.4], [x + 4.6, y - 4.4], [x + 6.4, y - 0.6], [x + 6, y + 2], [x + 7, y + 3.6], [x + 4.4, y + 3.8], [x + 2, y + 5], [x - 2, y + 5], [x - 4.4, y + 3.8], [x - 7, y + 3.6], [x - 6, y + 2]], C.white, fur);
  if (face === 'back') { p.shape([[x - 6, y - 1], [x - 4.4, y - 4.2], [x, y - 5], [x + 3, y - 3], [x + 1.6, y + 1.6], [x - 1, y + 4.6], [x - 5, y + 3]], C.gray, { ...fur, edge: null }); for (const k of [-3.6, -1.6, 0.4]) p.line([[x + k, y - 4.4], [x + k + 0.4, y - 1.4]], mix(C.gray, INK, 0.5), 0.7); return; }
  p.shape([[x - 6.2, y + 1], [x - 5.6, y - 3], [x - 2, y - 5], [x + 0.6, y - 4.6], [x - 0.4, y - 1.6], [x - 2.6, y + 0.8], [x - 4.6, y + 2.8]], C.gray, { ...fur, edge: null }); p.oval(x + 4, y - 2.6, 1.8, 1.5, C.cream, { ...fur, edge: null });
  for (const k of [-3.4, -2, -0.6]) p.line([[x + k, y - 4.8], [x + k * 0.9, y - 3]], mix(C.gray, INK, 0.55), 0.6);
  if (face === 'blink') for (const s of [-1, 1]) p.line([[x + s * 2.7 - 1.4, y - 0.3], [x + s * 2.7, y + 0.6], [x + s * 2.7 + 1.4, y - 0.3]], INK, 0.8);
  else for (const s of [-1, 1]) { p.shape([[x + s * 1.1, y + 0.6], [x + s * 1.7, y - 1.1], [x + s * 3.1, y - 1.5], [x + s * 4.4, y - 0.5], [x + s * 3.4, y + 1], [x + s * 2, y + 1.2]], '#9ccf55', { wob: 0.05, ew: 0.6, shade: 0 }); p.oval(x + s * 2.6, y - 0.1, 0.6, 1.1, INK, { edge: null, shade: 0, hatch: 0, base: 0, wob: 0 }); p.dot(x + s * 2.6 - 0.4, y - 0.6, 0.35, '#fffaf0'); }
  p.shape([[x - 0.9, y + 1.4], [x + 0.9, y + 1.4], [x, y + 2.3]], '#e27c86', { ...fur, ew: 0.4 }); if (face === 'yawn') { p.oval(x, y + 3.6, 1.5, 1.8, '#a8434f', { ...fur, ew: 0.6 }); p.line([[x - 0.8, y + 2.6], [x - 0.6, y + 3.3]], C.white, 0.6); p.line([[x + 0.8, y + 2.6], [x + 0.6, y + 3.3]], C.white, 0.6); } else p.line([[x - 1.7, y + 3], [x - 0.8, y + 3.3], [x, y + 2.4], [x + 0.8, y + 3.3], [x + 1.7, y + 3]], INK, 0.5);
  for (const s of [-1, 1]) for (const [a, b] of [[1.6, 0.6], [2.4, 2.4], [3, 4]]) p.line([[x + s * 3.6, y + a], [x + s * 8.6, y + b]], '#f3ecdf', 0.35);
};
const tail = (p, pts) => { limb(p, pts, C.gray, 2.4); for (let i = 1; i < pts.length; i++) p.line([[pts[i][0] - 1.1, pts[i][1] + 0.4], [pts[i][0] + 1.1, pts[i][1] - 0.4]], mix(C.gray, INK, 0.5), 0.7); p.oval(...pts.at(-1), 1.4, 1.5, C.white, { ...fur, ew: 0.6 }); };
defineArt('crouton', [-15, -24, 31, 26], (p, arg) => {
  const patches = (x, y, k = 1) => { p.shape([[x - 6 * k, y - 0.6], [x - 3, y - 3.6], [x + 2, y - 3.4], [x + 3, y - 0.8], [x - 1, y + 1.4], [x - 5 * k, y + 1.4]], C.gray, { ...fur, edge: null }); for (const s of [-3, -1, 1]) p.line([[x + s, y - 3], [x + s + 0.5, y - 0.4]], mix(C.gray, INK, 0.5), 0.6); };
  if (arg.startsWith('side') || arg === 'stretch') {
    const st = arg === 'stretch', f = st ? 0 : +arg.slice(-1), s = [0, 2.2, 0, -2.2][f], y = f % 2 ? 0.4 : 0;
    tail(p, st ? [[-7, -9], [-10, -13], [-8.6, -18], [-10.4, -21]] : [[-7.4, -7], [-11, -9.6], [-11.4, -14.6], [-9.6, -18.4]]);
    if (st) { for (const x of [-6, -3.6]) limb(p, [[x, -7], [x - 0.6, -1]], C.white, 2.2); for (const x of [6.6, 8.6]) limb(p, [[x - 4, -3.4], [x + 3, -0.6]], C.white, 2.1); p.shape([[-9, -7], [-7.4, -11.4], [-3.6, -11.4], [2, -7.4], [7.4, -5], [7, -1.8], [1, -2.4], [-4, -4.4]], C.white, fur); patches(-3, -7.6); catHead(p, 9, -7, 'blink'); return; }
    for (const [x, d, q] of [[-3, -s, 0.2], [5.6, -s, 0.2], [-5.4, s, 0], [3.2, s, 0]]) limb(p, [[x, -6], [x + d * 0.4, -3], [x + d, -0.8]], mix(C.white, INK, q), 2.1);
    p.shape([[-8.6, -6.4 + y], [-7.6, -9.6 + y], [-2, -10.4 + y], [4, -11 + y], [8, -9 + y], [7.6, -5 + y], [3, -3.6 + y], [-1, -4.4 + y], [-6, -3.6 + y]], C.white, fur); patches(-1.4, -7.4 + y, 1.1); p.oval(-6, -5.8 + y, 1.6, 1.3, C.cream, { ...fur, edge: null }); catHead(p, 7, -12.6 + y, 'open'); return;
  }
  if (arg === 'loaf') { p.shape([[-9.4, -1], [-9, -5.4], [-4, -8.6], [4, -8.6], [9, -5.4], [9.4, -1], [0, 0.3]], C.white, fur); patches(-3.6, -4); p.oval(6, -3.4, 2, 1.5, C.cream, { ...fur, edge: null }); p.line([[8.6, -0.6], [2, 0.4], [-5, -0.4]], INK, 3); p.line([[8.6, -0.6], [2, 0.4], [-5, -0.4]], C.gray, 1.8); catHead(p, 0, -9.4, 'blink'); return; }
  const walk = arg.startsWith('down') || arg.startsWith('up'), back = arg.startsWith('up') || arg === 'back', f = walk ? +arg.slice(-1) || 0 : 0, l = f === 1 ? -1.6 : 0, r = f === 3 ? -1.6 : 0, wash = arg === 'wash';
  if (!back) tail(p, walk ? [[3, -6], [6.4, -9], [6.8, -14], [9, -17.4]] : [[4, -1.4], [8.4, -1.6], [10.4, -5], [8.8, -8.4]]);
  p.shape([[-3.8, -11], [3.8, -11], [5.4, -5], [6.2, -2], [4, 0], [-4, 0], [-6.2, -2], [-5.4, -5]], C.white, fur); p.shape([[-5.4, -4.6], [-4, -9.6], [-1.6, -7], [-2.6, -2.2], [-5.8, -1.6]], C.gray, { ...fur, edge: null }); for (const y of [-7.4, -5.2, -3]) p.line([[-5, y], [-3, y + 0.5]], mix(C.gray, INK, 0.5), 0.6); p.oval(4, -3.6, 1.6, 1.9, C.cream, { ...fur, edge: null });
  if (back) tail(p, walk ? [[0, -4], [1.6, -10], [0, -15], [2, -19]] : [[0, -1.6], [5, -0.8], [9.4, -2.6], [10, -6.4]]);
  else { for (const [x, q] of [[-2, l], [2, r]]) { if (wash && x > 0) continue; limb(p, [[x, -5.6 + q], [x, -1.4 + q]], C.white, 2.2); for (const d of [-0.5, 0.5]) p.line([[x + d, -1.2 + q], [x + d, -0.2 + q]], INK, 0.4); } p.line([[-2.4, -9], [-1, -7.4], [0, -8.6], [1, -7.2], [2.4, -9]], mix(C.white, INK, 0.35), 0.6); } // the ruff
  const face = back ? 'back' : arg === 'blink' || wash ? 'blink' : arg === 'yawn' ? 'yawn' : 'open', c = p.c; c.save(); c.translate(0, -14); if (wash) c.rotate(0.24); catHead(p, 0, 0, face); c.restore(); if (wash) limb(p, [[3.4, -6], [7, -9], [5, -12.4]], C.white, 2.3);
}, 3);

/* ---------- His sister, Dot, Gerald ---------- */
defineArt('sis', [-13, -33, 27, 35], (p, arg) => {
  const c = p.c, walk = /^(up|side|down)\d/.test(arg), f = walk ? +arg.slice(-1) : 0, side = arg.startsWith('side'), back = arg.startsWith('up'), s = f === 1 ? 2.4 : f === 3 ? -2.4 : 0, Y = C.yellow, dk = mix(Y, '#8a4a2a', 0.45), boot = (x, y, q = C.coral) => { p.shape([[x - 1.9, y - 4.6], [x + 1.7, y - 4.6], [x + 1.9, y - 1.8], [x + (side ? 3.6 : 2.4), y - 0.6], [x + (side ? 3.4 : 2.2), y + 0.4], [x - 2.1, y + 0.4]], q, soft); p.line([[x - 1.8, y - 3.7], [x + 1.6, y - 3.7]], C.white, 0.7); };
  if (side) { boot(-s, 0, mix(C.coral, INK, 0.25)); boot(s, s < 0 ? -0.8 : 0); } else { boot(-2.4, s > 0 ? -1.5 : 0); boot(2.4, s < 0 ? -1.5 : 0); }
  c.save(); c.translate(0, f % 2 ? 0.5 : 0); if (arg === 'wave') c.rotate(-0.05);
  p.shape(side ? [[-3.4, -16], [3.2, -16], [5, -9], [6.4, -4], [0, -3], [-6.6, -4], [-5, -9]] : [[-4, -16], [4, -16], [6, -9], [8, -4], [4, -3], [0, -3.8], [-4, -3], [-8, -4], [-6, -9]], Y, soft);
  folds(p, mix(Y, '#c9762a', 0.5), side ? [[[-3, -10], [-4, -5]], [[2.6, -9], [3.6, -5]]] : [[[-4, -9], [-5.2, -5]], [[4, -9], [5.2, -5]]]);
  if (side) { limb(p, [[-0.6, -14], [-1.8 - s * 0.3, -10.6], [-0.2 - s * 0.9, -8.2]], mix(Y, '#c9762a', 0.2), 3); p.oval(0 - s, -7, 1.2, 1.2, C.skin, soft); } else {
    const L = [[-4.4, -14.4], [-7.4, -11], [-7 , -7.8 - Math.max(0, s) * 0.3]], R = arg === 'wave' ? [[4.4, -14.4], [9, -14.6], [10.4, -19]] : [[4.4, -14.4], [7.4, -11], [7, -7.8]];
    limb(p, L, Y, 3); limb(p, R, Y, 3); p.oval(-6.9, -6.6, 1.2, 1.2, C.skin, soft); p.oval(arg === 'wave' ? 10.5 : 6.9, arg === 'wave' ? -20.4 : -6.6, 1.3, 1.3, C.skin, soft);
    if (!back) { p.line([[0, -15], [0.2, -4]], dk, 0.7); for (const y of [-12.6, -9.4, -6.2]) { p.dot(-1.3, y, 0.75, '#f6efe0'); p.dot(-1.3, y, 0.3); } for (const q of [-1, 1]) p.rect(q * 3.6 - 1.5, -8.4, 3, 2.2, mix(Y, '#c9762a', 0.12), { ...soft, ew: 0.5 }); } }
  c.save(); if (arg === 'wave') { c.translate(0, -15); c.rotate(0.12); c.translate(0, 15); }
  p.shape(side ? [[-7.6, -18], [-7.8, -23], [-4.6, -27.4], [-1, -30], [4, -27.4], [6.6, -23], [5.4, -18], [2, -14.4], [-4, -14.4]] : [[-8, -18.6], [-8, -22.6], [-4.6, -27], [0, -29.8], [4.6, -27], [8, -22.6], [8, -18.6], [5, -14.6], [0, -13.6], [-5, -14.6]], Y, soft);
  if (back) { p.line([[0, -28], [0.4, -21], [0, -14.4]], dk, 0.7); folds(p, mix(Y, '#c9762a', 0.5), [[[-5, -23], [-4, -18]], [[5, -23], [4, -18]]]); c.restore(); c.restore(); return; }
  const x = side ? 2.4 : 0; p.shape(side ? [[-1.6, -18], [-1.4, -23], [2.6, -25.4], [6.4, -23.4], [7.4, -20.4], [6.4, -17.6], [3, -15.2], [0, -15.6]] : [[-5.9, -19], [-5, -23.4], [0, -25.4], [5, -23.4], [5.9, -19], [4, -15.8], [0, -14.7], [-4, -15.8]], C.skin, skin);
  p.scribble(x - 4.4 + (side ? 2.6 : 0), -18, 2, 1.4, '#e8795f', { alpha: 0.55 }); if (!side) p.scribble(2.6, -18, 2, 1.4, '#e8795f', { alpha: 0.55 });
  p.shape(side ? [[-1.8, -16.4], [-2, -22], [1.6, -25.4], [6.6, -23.6], [4.6, -22], [2.4, -22.4], [1, -20]] : [[-6, -16.4], [-6, -22], [-2, -25.4], [3, -25.2], [6, -22], [6, -16.4], [4.6, -20.4], [2.4, -22.6], [0.4, -21.4], [-1.6, -22.8], [-4.2, -20.2]], C.brown, soft); strands(p, C.brown, side ? [[[2, -24.6], [-0.8, -21.6], [-1.2, -18]]] : [[[0, -24.8], [-3.6, -22.6], [-5.2, -18]], [[0.4, -24.8], [1.6, -23.4]], [[1, -24.8], [4, -22.8], [5.4, -18]]]);
  if (side) { eye(p, 4.6, -19.2, 1); p.line([[4.4, -16.6], [5.8, -16.9]], INK, 0.65); } else { if (arg === 'wave') for (const q of [-1, 1]) p.line([[q * 2.3 - 1.2, -18.6], [q * 2.3, -19.7], [q * 2.3 + 1.2, -18.6]], INK, 0.8); else { eye(p, -2.3, -19, 1.08); eye(p, 2.3, -19, 1.08); } if (arg === 'wave') p.shape([[-1.8, -17], [1.8, -17], [0, -15.3]], '#a8434f', { ...soft, ew: 0.6 }); else p.line([[-1.4, -16.7], [0, -16.1], [1.5, -16.8]], INK, 0.65); }
  c.restore(); c.restore();
}, 3);
defineArt('dot', [-15, -37, 34, 39], (p) => {
  const coat = '#a884d6', silver = '#dcd6e6'; for (const s of [-1, 1]) { limb(p, [[s * 2.4, -4], [s * 2.4, -1.6]], '#c99a86', 2); p.shape([[s * 2.6 - 3, 0.3], [s * 2.6 - 2.6, -1.8], [s * 2.6 + 2.6, -1.8], [s * 2.6 + 3, 0.3]], '#ee8fa6', soft); p.dot(s * 2.6, -1.4, 0.8, '#fbf6ea'); }
  p.shape([[-4.6, -17.6], [4.6, -17.6], [6.4, -9], [7.8, -2.8], [3, -3.4], [0, -2.6], [-3, -3.4], [-7.8, -2.8], [-6.4, -9]], coat, soft); for (let y = -14; y < -4; y += 3.2) p.line([[-5 - (y + 14) * 0.18, y], [0, y + 0.7], [5 + (y + 14) * 0.18, y]], mix(coat, INK, 0.3), 0.5, { alpha: 0.6 }); p.line([[0.2, -17], [0.5, -3.2]], mix(coat, INK, 0.5), 0.7); for (const y of [-13, -9]) p.dot(1.7, y, 0.7, '#f7e6b0');
  limb(p, [[-4.6, -15.8], [-9, -12.4], [-5.6, -9.4]], coat, 3.4); limb(p, [[4.8, -15.8], [8.6, -12.4], [10.4, -10.4]], coat, 3.4); p.oval(10.9, -10, 1.4, 1.4, '#b07a56', soft); p.shape([[8.6, -8.6], [15, -8.6], [14.4, -3.4], [9.2, -3.4]], '#7fa6c9', soft); p.line([[14.8, -6], [18, -9.6]], INK, 1.1); p.line([[9, -8.6], [10.8, -11.6], [14, -11], [14.8, -8.6]], INK, 0.8); // hand on hip, watering can in the other
  p.shape([[-6.2, -23], [-4, -28], [4, -28], [6.2, -23], [5, -18.6], [0, -16.4], [-5, -18.6]], '#b07a56', skin); p.scribble(-5, -20.8, 2, 1.5, '#d9604f', { alpha: 0.4 }); p.scribble(3, -20.8, 2, 1.5, '#d9604f', { alpha: 0.4 });
  p.oval(0.4, -32.4, 3.6, 2.9, silver, soft); p.shape([[-7, -21], [-7, -26], [-3.4, -30], [3.4, -30], [7, -26], [7, -21], [5, -25], [0, -27], [-5, -25]], silver, soft); strands(p, silver, [[[0, -29.6], [-4, -27.6], [-6.4, -23]], [[0.6, -29.6], [4, -27.8], [6.4, -23]], [[-1.6, -33.6], [0.6, -31.4], [2.6, -33.4]]]); p.line([[2.4, -34.4], [5, -36.4]], '#e6a83a', 1);
  for (const s of [-1, 1]) { p.oval(s * 2.7, -22.2, 2.3, 2.2, '#fdf8ea', { ...soft, shade: 0, ew: 0.8 }); p.dot(s * 2.7, -22, 0.95); p.dot(s * 2.7 - 0.4, -22.5, 0.35, '#fffaf0'); } p.line([[-2, -18.8], [0, -17.9], [2, -18.8]], INK, 0.7); p.line([[-5.4, -20.4], [-5, -19]], '#8a573c', 0.5);
}, 3);
defineArt('gerald', [-15, -36, 30, 38], (p) => {
  const coat = '#4f78c4', furr = '#aaa5b6'; limb(p, [[-4, -3], [-10, -1.6], [-13, -5], [-11.4, -9]], '#eaa7a0', 1.7); for (const s of [-1, 1]) { limb(p, [[s * 2.4, -7], [s * 2.6, -2.4]], '#454a6a', 3.2); p.shape([[s * 2.7 - 2.6, 0.3], [s * 2.7 - 2.2, -1.8], [s * 2.7 + 2.2, -1.8], [s * 2.7 + 2.6, 0.3]], '#4b4038', soft); }
  p.shape([[-4.8, -17], [4.8, -17], [6.6, -10], [6.2, -4.6], [-6.2, -4.6], [-6.6, -10]], coat, soft); p.line([[0, -16], [0, -5.2]], mix(coat, INK, 0.5), 0.6); for (const y of [-13.4, -10.4, -7.4]) p.dot(1.2, y, 0.7, C.yellow); p.shape([[-2.4, -17], [2.4, -17], [0, -13.4]], '#f6efe0', soft); p.line([[0, -15.8], [0, -13]], '#c9483f', 1.1);
  p.line([[-5, -15.6], [6, -7]], INK, 2.4); p.line([[-5, -15.6], [6, -7]], C.brown, 1.3); p.shape([[2.4, -10], [10.6, -10], [10, -3], [3, -3]], '#b4774a', soft); p.shape([[2.4, -10], [10.6, -10], [6.6, -6.4]], mix('#b4774a', INK, 0.15), soft); p.poly([[4, -10], [3.6, -13.4], [7, -13.8], [7.4, -10]], '#fbf6ea', soft); p.poly([[7, -10], [7.4, -12.6], [9.6, -12], [9.4, -10]], '#f3d9c0', soft); limb(p, [[-4.8, -15.4], [-8, -12], [-6, -8.6]], coat, 3.2); p.oval(-5.4, -7.6, 1.3, 1.3, '#eaa7a0', soft); limb(p, [[4.8, -15.4], [8.4, -13], [8, -10]], coat, 3.2);
  for (const s of [-1, 1]) { p.oval(s * 7, -26.6, 3.1, 3.1, mix(furr, INK, 0.25), soft); p.oval(s * 7, -26.4, 1.7, 1.7, '#eaa7a0', { ...soft, edge: null }); }
  p.shape([[-7, -24], [-4.6, -28], [4.6, -28], [7, -24], [7.6, -20.6], [5.4, -20.6], [4.6, -17.8], [-4.6, -17.8], [-5.4, -20.6], [-7.6, -20.6]], furr, fur); p.shape([[-4.8, -24.6], [0, -26], [4.8, -24.6], [3.4, -18.6], [0, -14.8], [-3.4, -18.6]], '#fbf6ea', fur); eye(p, -2.7, -22.4, 1); eye(p, 2.7, -22.4, 1); p.line([[-4.2, -24.6], [-1.8, -25]], furr, 0.8); p.line([[1.8, -25], [4.2, -24.6]], furr, 0.8); p.oval(0, -16, 1.4, 1.1, '#e27c86', { ...soft, ew: 0.5 }); for (const s of [-1, 1]) for (const k of [0, 1.4]) p.line([[s * 1.6, -17 + k * 0.4], [s * 7, -17.6 + k]], '#f3ecdf', 0.35);
  p.shape([[-6.6, -26.8], [-6.8, -31.4], [0, -34], [6.8, -31.4], [6.6, -26.8]], coat, soft); p.line([[-6.8, -28], [6.8, -28]], mix(coat, INK, 0.45), 1.3); p.shape([[-7.8, -26.4], [0, -28], [7.8, -26.4], [5, -25], [-5, -25]], '#2f3a5c', soft); p.oval(0, -30.4, 1.6, 1.6, C.yellow, { ...soft, ew: 0.5 });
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
  for (const x of [-12.6, 0, 12.6]) p.line([[x * 0.86, -55], [x, -74]], mix(metal, INK, 0.3), 0.9); for (let i = 0; i < 6; i++) p.dot(-15 + i * 6, -75.6 - Math.sin(i * 0.63) * 4, 0.6, '#cfe0dc');
  p.poly([[-7, -26], [3, -27], [4, -14], [-6, -13]], '#f6ecd6', { gap: 1, ew: 0.6 }); p.text('LOST', -1.6, -25.2, '#c9483f', 3.6); p.oval(-1, -17.6, 2, 1.7, C.gray, { ew: 0.4, gap: 0.8 }); p.line([[-4, -26.4], [-2, -28]], '#5fb3e0', 1.6); // an old poster, on with blue tape
  for (const [x, y] of [[-26, -66], [25, -60], [22, -83]]) { p.shape([[x, y], [x - 3, y - 2.6], [x - 2.6, y + 1]], '#e6dcc4', { ew: 0.5, gap: 0.8 }); p.shape([[x, y], [x + 3, y - 2.6], [x + 2.6, y + 1]], '#e6dcc4', { ew: 0.5, gap: 0.8 }); p.line([[x, y - 1.6], [x, y + 1.6]], INK, 0.8); }
}, 3);
defineArt('foe-basket', [-42, -70, 84, 73], (p, mood) => {
  const cols = ['#6fb6d8', '#ee8fa6', '#f7c63c', '#93cf8b', '#fbf6ea', '#a884d6'];
  [[-22, -46], [-9, -53], [7, -51], [21, -46], [-2, -45], [14, -42], [-15, -41]].forEach(([x, y], i) => p.oval(x, y, 11, 8, cols[i % 6], { gap: 1.5 }));
  p.shape([[-20, -52], [-26, -60], [-20, -66], [-14, -58], [-12, -50]], '#ee8fa6'); p.line([[-24, -58], [-15, -56]], C.white, 1.6);
  p.shape([[-32, -42], [32, -42], [25, 0], [-25, 0]], '#d59a5b', { gap: 1.7, wob: 0.4 });
  for (let y = -34; y < -4; y += 7) p.line([[-30 + (y + 38) * 0.14, y], [30 - (y + 38) * 0.14, y]], '#8d5d34', 0.8, { wob: 0.6 });
  for (let y = -38, r = 0; y < -3; y += 4.4, r++) for (let x = -30 + (r % 2) * 4; x < 30; x += 8) if (Math.abs(x + 2) < 30 - (y + 40) * 0.17) p.shape([[x - 2.8, y], [x + 2.8, y - 0.6], [x + 3, y + 3], [x - 2.8, y + 3.4]], r % 2 ? '#e0ac6a' : '#c98a4e', { ew: 0.4, gap: 1, hatch: 0.4 }); // woven, over and under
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
  p.line([[-29, -24], [-27, -34], [-21, -42]], '#fff1d6', 1.4, { alpha: 0.7 }); for (const x of [-26, -13, 0, 13, 26]) p.dot(x, -15.4, 0.9, mix(body, '#fff1d6', 0.5)); p.oval(20, -20, 3.6, 2.4, mix(body, INK, 0.28), { edge: null, gap: 1 }); p.line([[17, -21], [22, -18]], mix(body, INK, 0.6), 0.6); // a dent, from a floor, once
  for (let i = 0; i < 5; i++) p.line([[-26 + i * 13, -10], [-23 + i * 13, -7]], mix(body, INK, 0.45), 0.6);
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
  for (const [x, y, w] of [[-14, -84, 11], [2, -86, 13], [-15, -53, 9], [6, -53, 10], [-22, -36, 17], [4, -35, 19]]) p.line([[x, y], [x + w / 2, y + 0.8], [x + w, y]], mix(wood, INK, 0.45), 0.6, { alpha: 0.8 }); p.line([[-3, -84], [0, -81.6], [3, -84], [0, -86.4], [-3, -84]], dk, 0.8); for (const [x, y] of [[-20, -84], [20, -84], [-19, -46], [19, -46]]) p.dot(x, y, 0.9, '#5a3f38');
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
defineArt('pencilpost', [-6, -60, 12, 63], (p, arg) => { p.rect(-3.6, -48, 7.2, 48, arg || '#e6b13a', { gap: 1.4 }); p.line([[-1, -47], [-1, -1]], INK, 0.5); p.poly([[-3.6, -48], [0, -58], [3.6, -48]], '#efc79a'); p.poly([[-1.2, -55], [0, -58], [1.2, -55]], INK); });
defineArt('radio', [-13, -26, 26, 28], (p) => { p.rect(-9, -8, 18, 8, '#8d5f42'); p.line([[5, -20], [11, -26]], INK, 0.9); p.shape([[-10, -20], [10, -20], [10, -8], [-10, -8]], '#b4553f', soft); p.oval(-4, -14, 4, 4, '#e6cfa0', soft); p.line([[2.4, -16.6], [8, -16.6]], '#ffe58a', 1.6); p.dot(5.4, -11.4, 1.4, C.cream); }, 2);
defineArt('armchair', [-22, -37, 44, 39], (p) => {
  const g = '#5d9468', dk = '#2f5a48'; for (const s of [-1, 1]) p.rect(s * 13 - 1.6, -3, 3.2, 4, '#6a4632', { gap: 1 }); p.shape([[-15, -8], [-16.4, -26], [-11, -34], [0, -35.6], [11, -34], [16.4, -26], [15, -8]], g, { gap: 1.1 }); for (const [x, y] of [[-6, -27], [0, -23], [6, -27], [-6, -18.6], [6, -18.6]]) { p.dot(x, y, 0.8, dk); for (const a of [-1, 1]) p.line([[x, y], [x + a * 2.6, y - 1.8]], dk, 0.45); }
  p.shape([[-8, -35.6], [8, -35.6], [8.6, -27.4], [4, -25.6], [0, -27], [-4, -25.6], [-8.6, -27.4]], '#f6ecd8', { gap: 1, shade: 0.2 }); for (let x = -6; x <= 6; x += 3) p.dot(x, -29, 0.6, '#c9a884');
  p.shape([[-12, -13], [12, -13], [13, -4.6], [-13, -4.6]], mix(g, '#ffe6b0', 0.2), { gap: 1.1 }); p.line([[-6, -10], [0, -8], [6, -10]], dk, 0.8); p.line([[-13, -3.4], [13, -3.4]], dk, 0.9);
  for (const s of [-1, 1]) { p.shape([[s * 11.6, -1.6], [s * 11.6, -14], [s * 14.6, -18.4], [s * 19.4, -16.4], [s * 20, -1.6]], g, { gap: 1.1 }); p.oval(s * 15.8, -13.8, 2.8, 2.7, mix(g, '#ffe6b0', 0.25), { ew: 0.6, gap: 1 }); p.line([[s * 14, -10], [s * 14, -4]], dk, 0.5); } p.line([[15, -17.6], [18.4, -15.8]], '#8a5a3a', 1.3); });
defineArt('list', [-9, -14, 18, 17], (p) => { p.rect(-7, -13, 14, 15, '#fff6d8', soft); for (const y of [-10, -7, -4, -1]) { p.line([[-3, y], [5, y]], '#3f63a8', 0.7); if (y < -2) p.line([[-5.6, y], [-4.8, y + 0.8], [-3.8, y - 1]], '#3f63a8', 0.6); } });
defineArt('me-nine', [-12, -37, 24, 39], (p, arg) => boyAs(p, arg || 'reach', { teal: '#f1e8d4', jeans: '#4a4a63', white: '#5a463c', coral: '#3f332e' }, true), 3);
/** arg: side0-3, back, sit, stair (facing you, hands on his knees), face */
defineArt('grandpa', [-14, -54, 28, 56], (p, arg) => {
  const t = { wob: 0.25, gap: 1.2 }, cap = '#6f5a46', wool = '#8a6a4a', trs = '#5c5865', skin = '#e6b08c', hair = '#d8d2e2', f = /side(\d)/.exec(arg)?.[1], s = f ? [0, 2.4, 0, -2.4][+f] : 0, back = arg === 'back', stair = arg === 'stair';
  if (stair) { p.c.save(); p.c.translate(0, 5); } else if (arg === 'sit') { p.poly([[-6, -16], [7, -16], [12, -13], [12, -2], [7, -2], [6, -10], [-6, -10]], trs, t); p.oval(10, -1, 4, 1.7, '#4a3a34', t); } else { p.rect(-5.6 - s, -13, 5, 12, trs, t); p.rect(0.8 + s, -13, 5, 12, trs, t); p.oval(-3 - s, -0.8, 3.6, 1.7, '#4a3a34', t); p.oval(3.4 + s, -0.8, 3.6, 1.7, '#4a3a34', t); }
  p.shape([[-8, -12], [-9.4, -29], [-6.4, -35.6], [6.4, -35.6], [9.4, -29], [8, -12]], wool, t); for (const q of stair ? [] : [-1, 1]) { limb(p, [[q * 7.6, -32.4], [q * 10.4, -25.4], [q * 9.6, -18.6 + s * q * 0.4]], mix(wool, INK, 0.1), 4.4); if (arg !== 'back') p.oval(q * 9.6, -16.4 + s * q * 0.4, 2, 1.9, skin, t); p.oval(q * 10.4, -25.2, 1.7, 2.1, mix(wool, '#c98a4a', 0.4), { ...t, ew: 0.5 }); } for (let y = -32; y < -14; y += 3) for (let x = -5.6; x < 6; x += 2.8) p.line([[x - 0.7, y + 0.8], [x, y], [x + 0.7, y + 0.8]], mix(wool, INK, 0.35), 0.45, { alpha: 0.6 }); p.line([[-7.6, -13.4], [7.6, -13.4]], mix(wool, INK, 0.45), 0.6); if (!back) for (const q of [-1, 1]) p.line([[q * 3.4, -18.6], [q * 6.4, -18.2]], mix(wool, INK, 0.55), 0.8); else { p.line([[0, -35], [0, -13]], mix(wool, INK, 0.45), 0.6); p.line([[-4, -23], [4, -23]], mix(wool, INK, 0.5), 1); } // elbow patches, herringbone
  if (!back) { p.poly([[-2.6, -35.4], [0, -29], [2.6, -35.4]], '#f3ead8', t); p.line([[0, -29], [0, -13]], INK, 0.6); for (const y of [-26, -21, -16]) p.dot(1.8, y, 0.8, '#d9b266'); }
  p.oval(0, -41, 6.2, 6.8, back ? hair : skin, t);
  if (!back) { p.shape([[-6.4, -38], [-6.4, -43], [-4.6, -43.6], [-4.8, -38]], hair, { ...t, edge: null }); p.shape([[6.4, -38], [6.4, -43], [4.6, -43.6], [4.8, -38]], hair, { ...t, edge: null });
    for (const q of [-1, 1]) p.line([[q * 2.6 - 1.4, -41], [q * 2.6, -42.2], [q * 2.6 + 1.4, -41]], INK, 0.8); p.shape([[0, -38.4], [2.2, -39], [4.6, -36.8], [2.2, -36.9], [0, -37.3], [-2.2, -36.9], [-4.6, -36.8], [-2.2, -39]], hair, { ...t, ew: 0.6 }); p.line([[-1.5, -36], [0, -35.4], [1.5, -36]], INK, 0.6); p.scribble(-5.4, -39.6, 2.4, 1.8, '#e8795f', { alpha: 0.5 }); p.scribble(3, -39.6, 2.4, 1.8, '#e8795f', { alpha: 0.5 }); }
  p.shape([[-7.4, -44], [-6, -49], [2, -50.4], [7, -46.6], back ? [7.4, -44] : [10, -43.6]], cap, t); for (const q of [-3.4, 0.4, 4]) p.line([[q, -44.4], [q * 0.6 + 0.8, -49.4]], mix(cap, INK, 0.45), 0.5, { alpha: 0.8 }); if (back) strands(p, hair, [[[-4, -43], [-3.6, -38]], [[0, -43], [0.2, -37]], [[4, -43], [3.6, -38]]]); p.dot(0.8, -50.2, 0.8, mix(cap, INK, 0.3));
  if (stair) { // knees toward you, a hand on each
    p.c.restore(); for (const q of [-1, 1]) { limb(p, [[q * 6.2, -9.6], [q * 6.4, -2.6]], trs, 5); p.oval(q * 6, -10.4, 3.8, 3.5, mix(trs, '#ffffff', 0.12), t); p.shape([[q * 6.6 - 3.2, 0.8], [q * 6.6 - 3, -1.8], [q * 6.6, -3], [q * 6.6 + 3, -1.8], [q * 6.6 + 3.2, 0.8]], '#4a3a34', t); }
    for (const q of [-1, 1]) { limb(p, [[q * 7.6, -27.2], [q * 11.4, -20], [q * 8, -13.6]], mix(wool, INK, 0.1), 4.2); p.oval(q * 11, -19.6, 1.6, 1.9, mix(wool, '#c98a4a', 0.4), { ...t, ew: 0.5 }); p.oval(q * 6.6, -12.4, 2.2, 1.7, skin, t); }
  }
}, 3);
defineArt('streetlamp', [-15, -66, 30, 68], (p, arg) => {
  const metal = '#4f747c', hi = '#8fb0b0', lit = arg !== 'off', face = arg === 'face' || arg === 'nap';
  p.shape([[-6.4, 0.6], [-5.6, -2.4], [-3.4, -3.6], [-2.6, -8], [2.6, -8], [3.4, -3.6], [5.6, -2.4], [6.4, 0.6]], metal, { gap: 1 }); p.line([[-3.4, -3.6], [3.4, -3.6]], INK, 0.7); p.shape([[-1.6, -7], [-1.2, -43], [1.2, -43], [1.6, -7]], metal, { gap: 1 }); p.line([[-0.5, -9], [-0.4, -42]], hi, 0.6, { alpha: 0.8 }); for (const y of [-12, -26, -38]) p.rect(-2.2, y, 4.4, 1.8, metal, { gap: 1, ew: 0.6 });
  for (const s of [-1, 1]) p.line([[s * 1.4, -33], [s * 5, -35.4], [s * 6, -39.4], [s * 3.6, -40.4], [s * 3.4, -38]], metal, 1.1); p.shape([[-4.4, -42.4], [4.4, -42.4], [6, -45], [-6, -45]], metal, { gap: 1 });
  p.shape([[-5.8, -45], [-8.4, -55], [8.4, -55], [5.8, -45]], lit ? '#ffd982' : '#4b4a62', { shade: lit ? 0.12 : 0.5, gap: 1 }); if (lit) p.oval(0, -49.6, 3.4, 3.8, '#fff3c0', { edge: null, shade: 0, gap: 0.8 }); if (!face) for (const x of [-2.6, 2.6]) p.line([[x * 0.8, -45], [x * 1.15, -55]], metal, 0.9);
  p.shape([[-11, -54.4], [-6, -59.6], [0, -61.6], [6, -59.6], [11, -54.4], [0, -56]], metal, { gap: 1 }); p.line([[-8, -56.2], [-4.4, -59.4]], hi, 0.8, { alpha: 0.8 }); p.oval(0, -62.6, 1.3, 1.5, metal, { ew: 0.6 });
  if (arg === 'nap') { p.line([[-4.6, -50], [-3, -48.8], [-1.4, -50]], INK, 0.85); p.line([[1.4, -50], [3, -48.8], [4.6, -50]], INK, 0.85); p.line([[-1, -46.8], [0, -46.4], [1, -46.8]], INK, 0.75); } else if (face) { for (const s of [-1, 1]) { p.oval(s * 3.1, -50.4, 2, 2.1, PAPER, { shade: 0, ew: 0.7 }); p.dot(s * 3.1, -50.2, 0.8); } p.line([[-2, -46.4], [0, -47.2], [2, -46.4]], INK, 0.75); }
}, 2);
defineArt('basket', [-18, -30, 36, 32], (p, arg) => {
  if (arg !== 'empty') { [['#6fb6d8', -7, -17], ['#fbf6ea', 0, -17.6], ['#ee8fa6', 1.4, -21], ['#f7c63c', 8, -17]].forEach(([c, x, y]) => p.oval(x, y, 6, 4.6, c, { gap: 0.9 })); p.shape([[-9, -20], [-11, -24.4], [-7.6, -26.6], [-5.4, -22]], '#ee8fa6', { gap: 0.9 }); p.line([[-10.2, -23], [-6, -23]], C.white, 0.9); }
  p.shape([[-13.6, -14], [13.6, -14], [10.8, 0.4], [-10.8, 0.4]], '#d59a5b', { smooth: false, gap: 1 }); for (let y = -11.6, r = 0; y < 0; y += 2.8, r++) for (let x = -10.6 + (r % 2) * 2.2; x < 11; x += 4.4) p.line([[x - 1.5, y], [x + 1.5, y + 0.2]], r % 2 ? '#8d5d34' : '#f0c890', 1.1, { alpha: 0.75 }); p.rect(-14.8, -16, 29.6, 3.2, '#e6b172', { gap: 1 }); for (const s of [-1, 1]) p.line([[s * 14.4, -14.4], [s * 17, -11.4], [s * 13.6, -9]], '#c98a4e', 1.4);
  if (arg !== 'empty') { for (const s of [-1, 1]) p.oval(s * 4, -8.4, 2.3, 2.2, '#f0c08a', { edge: null, shade: 0 }); if (arg === 'nap') for (const s of [-1, 1]) p.line([[s * 4 - 1.6, -8.8], [s * 4, -7.6], [s * 4 + 1.6, -8.8]], INK, 0.9); else { for (const s of [-1, 1]) { p.dot(s * 4, -8.4, 1.3); p.dot(s * 4 - 0.4, -8.9, 0.4, '#fffaf0'); } p.line([[-2, -3.6], [0, -4.8], [2, -3.6]], INK, 0.8); } }
}, 2);
defineArt('flamingo', [-11, -29, 22, 31], (p) => {
  p.line([[-1.4, -10], [-1, 0]], '#8a5a5a', 0.9); p.line([[1.4, -10], [1.8, -5], [0.4, -6.4]], '#8a5a5a', 0.9); p.shape([[-8, -13], [-4, -16.4], [2, -16], [5.6, -13], [3, -9.4], [-3, -9.2]], '#ff86a2', { gap: 0.9 }); p.shape([[-8.4, -13.4], [-3, -14.6], [1.6, -12.4], [-2, -10.4], [-5.6, -11]], '#e8668a', { gap: 0.8, ew: 0.6 }); for (const x of [-5, -3, -1]) p.line([[x, -13.4], [x - 1.4, -11.4]], '#b8486a', 0.5);
  limb(p, [[4, -13.4], [7, -17], [3.6, -20], [5, -24]], '#ff86a2', 1.9); p.oval(4, -24.8, 2.5, 2.1, '#ff86a2', { gap: 0.8 }); p.shape([[2, -25.4], [-1.2, -23.8], [-1, -21.6], [1.4, -23]], '#f6e6cc', { ew: 0.5, gap: 0.7 }); p.line([[-1.2, -23.4], [-1, -21.8]], INK, 1.2); p.dot(3.6, -25.4, 0.55); p.dot(3.4, -25.6, 0.2, '#fff');
}, 2);
defineArt('mailbox', [-10, -25, 20, 27], (p) => { limb(p, [[0, 0], [0, -12]], '#9a6545', 2); p.shape([[-7.6, -11], [-7.6, -17.4], [-4.6, -21.4], [5, -21.4], [7.6, -18], [7.6, -11]], '#5b83c9', { gap: 1 }); p.shape([[-7.6, -11], [-7.6, -17.4], [-5, -21], [-2.4, -17.4], [-2.4, -11]], '#7fa3dc', { gap: 1, ew: 0.7 }); p.line([[7.4, -17], [7.4, -23.4]], INK, 2); p.line([[7.4, -17], [7.4, -23.4]], C.coral, 1.1); p.poly([[6.4, -23.8], [9.4, -23], [6.4, -21]], C.coral, { ew: 0.5 }); p.text('11', 2.6, -18.6, '#fbf6ea', 5); p.dot(-5, -14.4, 0.6); for (let i = 0; i < 7; i++) p.line([[-4 + i * 1.3, 1], [-4.6 + i * 1.5, -2.4 - (i % 3)]], '#4f7a55', 0.7); });
defineArt('shoes', [-9, -8, 18, 10], (p) => { p.oval(-4, -2, 3.6, 2, '#ef7f5f'); p.oval(4, -2.4, 3.6, 2, C.yellow); p.line([[-5, -3], [-3, -3]], C.white, 0.7); });
defineArt('tv', [-18, -38, 36, 40], (p, arg) => {
  p.rect(-15, -9, 30, 7.6, '#9a6545', { gap: 1 }); for (const x of [-7.4, 7.4]) { p.rect(x - 5.6, -7.6, 11.2, 4.8, '#8a563a', { gap: 1, ew: 0.6 }); p.dot(x, -5.2, 0.7, '#e6c27a'); } for (const s of [-1, 1]) p.line([[s * 12.6, -1.6], [s * 13.6, 1]], INK, 1.6);
  p.line([[-1, -27], [-8, -36]], INK, 0.9); p.line([[1, -27], [8, -35]], INK, 0.9); p.dot(-8, -36, 0.9, C.coral); p.dot(8, -35, 0.9, C.coral); p.line([[-9.4, -33], [-6.8, -34.4]], '#5fb3e0', 1.8); p.shape([[-13, -27], [13, -27], [14, -18], [13, -9.4], [-13, -9.4], [-14, -18]], '#86607a', { gap: 1 });
  p.shape([[-10.4, -24.8], [5.6, -24.8], [6.8, -18], [5.6, -11.6], [-10.4, -11.6], [-11.6, -18]], arg === 'off' ? '#2b2744' : '#9fb4c9', { shade: 0.15, gap: 1 }); p.line([[-9.4, -23], [-6.4, -23.6]], '#fbf6ea', 1, { alpha: 0.7 }); for (const y of [-22, -17.6]) { p.oval(10, y, 1.7, 1.7, '#e6c99a', { ew: 0.6, gap: 0.8 }); p.line([[10, y], [10.8, y - 1]], INK, 0.6); } for (const y of [-14.6, -13.2, -11.8]) p.line([[8.2, y], [11.8, y]], INK, 0.5);
  if (arg !== 'off') for (let i = 0; i < 46; i++) p.rect(-10 + p.r() * 15, -24 + p.r() * 11.6, 0.5 + p.r() * 1.4, 0.6, p.r() > 0.55 ? '#4a4a6a' : C.white, { edge: null, hatch: 0, base: 0 });
}, 3);
defineArt('couch', [-30, -27, 60, 30], (p) => {
  const r = '#bb5a50', q = '#cf7064'; for (const s of [-1, 1]) p.rect(s * 20 - 1.6, -3, 3.2, 4, '#6a4632', { gap: 1 }); p.shape([[-23, -20], [-12, -23.6], [0, -22], [12, -23.6], [23, -20], [24, -5], [-24, -5]], r, { gap: 1.1 }); p.line([[0, -21.6], [0, -10]], '#7d3833', 0.8); for (const x of [-12, 12]) { p.dot(x, -16, 0.8, '#7d3833'); for (const a of [-1, 1]) p.line([[x, -16], [x + a * 4, -18.6]], '#7d3833', 0.5); }
  p.shape([[-21, -10.6], [-1, -11.4], [0, -3.4], [-21, -3]], q, { gap: 1.1 }); p.shape([[1, -11.4], [21, -10.6], [21, -3], [0, -3.4]], q, { gap: 1.1 }); p.line([[6, -8.6], [10, -6.8], [14, -8.8]], '#8d423c', 0.8); p.line([[-22, -2.4], [22, -2.4]], '#7d3833', 0.9);
  for (const s of [-1, 1]) { p.shape([[s * 20.4, -1], [s * 20.4, -11], [s * 23, -14.6], [s * 27, -13], [s * 27.6, -1]], r, { gap: 1.1 }); p.oval(s * 24, -11.4, 2.2, 2.1, q, { ew: 0.5, gap: 1 }); }
  p.shape([[-20, -21.8], [-7, -23.4], [-7.6, -14], [-19, -12.6]], '#5f8f9a', { gap: 1 }); for (const [x, y] of [[-17, -19.4], [-13, -20], [-9.6, -20.4], [-15, -16.4], [-11, -17]]) p.rect(x - 1.2, y - 1.2, 2.6, 2.6, (x + y) % 2 ? '#f0d9a4' : '#e08a6a', { ew: 0.3, gap: 0.8 }); c4(p);
});
const c4 = (p) => { const c = p.c; c.save(); c.translate(10.6, -13.6); c.rotate(0.16); p.shape([[-5, -4.6], [0, -4], [5, -4.6], [4.4, 0], [5, 4.6], [0, 4], [-5, 4.6], [-4.4, 0]], C.yellow, { gap: 1 }); p.line([[-2.4, 0], [0, -2], [2.4, 0], [0, 2], [-2.4, 0]], '#c9762a', 0.7); c.restore(); };
defineArt('fridge', [-13, -45, 26, 47], (p) => { for (const s of [-1, 1]) p.rect(s * 7 - 1.4, -2, 2.8, 2.6, '#5c5865', { gap: 1 }); p.shape([[-10.4, -1.4], [-10.4, -40], [-8, -42.6], [8, -42.6], [10.4, -40], [10.4, -1.4]], '#b5d2cc', { gap: 1.1 }); p.line([[-10.4, -28], [10.4, -28]], INK, 0.9); p.line([[-10.4, -26.8], [10.4, -26.8]], '#7fa09c', 0.6); for (const [a, b] of [[-36, -31], [-24, -15]]) { p.line([[7, a], [7, b]], INK, 2); p.line([[7, a], [7, b]], '#e8eeea', 1); }
  p.rect(-7.6, -24.4, 9.4, 9.4, '#fff3b0', { shade: 0.05, gap: 1 }); for (const y of [-21.4, -19.2, -17]) p.line([[-6, y], [y === -17 ? -2 : 0.4, y]], '#6a5a7a', 0.5); p.dot(-3, -24.4, 1.1, C.coral); p.rect(-7, -38.6, 6.6, 6, '#fbf6ea', { gap: 1, ew: 0.5 }); p.oval(-3.8, -35.4, 1.6, 1.5, '#e8a27c', { ew: 0.4 }); p.dot(-3.8, -38.6, 0.8, '#5b83c9'); p.shape([[2, -39.4], [4.4, -40], [4.6, -37.4], [2.4, -37]], '#5d9a5a', { ew: 0.4 }); p.rect(-6, -12.6, 5, 5.6, '#f7dcc4', { gap: 1, ew: 0.5 }); p.line([[-5, -8.4], [-3.4, -11], [-2, -8.6]], '#a884d6', 0.7); });
defineArt('coatrack', [-15, -47, 30, 49], (p) => {
  for (const s of [-1, 1]) limb(p, [[0, -7], [s * 5, -4], [s * 7.6, 0]], '#9a6545', 1.4); limb(p, [[0, -43], [0, -4]], '#9a6545', 1.8); p.oval(0, -44.4, 1.7, 1.7, '#c98a58', { ew: 0.6 }); for (const s of [-1, 1]) for (const [x, y] of [[10, -41.6], [5, -44]]) p.line([[0, -37], [s * x * 0.7, -38.6], [s * x, y]], '#9a6545', 1.5);
  const hang = (x, y, w, h, q) => { p.shape([[x - 1.6, y], [x + 1.6, y], [x + w * 0.42, y + 3], [x + w * 0.5, y + h], [x + w * 0.18, y + h - 1.4], [x - w * 0.16, y + h + 0.6], [x - w * 0.5, y + h - 0.6], [x - w * 0.42, y + 3]], q, { gap: 1, shade: 0.35 }); for (const k of [-0.2, 0.14]) p.line([[x + w * k * 0.6, y + 6], [x + w * k, y + h - 2.6]], mix(q, INK, 0.4), 0.6, { alpha: 0.8 }); p.line([[x + w * 0.4, y + 4], [x + w * 0.42, y + h * 0.6]], mix(q, INK, 0.35), 0.6); };
  hang(8, -39, 9, 21, '#8a6a4a'); hang(-8.4, -39.6, 10, 21, C.teal); hang(-1.6, -40, 10, 25, '#a884d6'); hang(4, -38.6, 7, 14, C.yellow); for (const y of [-34, -30, -26]) p.dot(9, y, 0.5, '#d9b266');
  p.shape([[5.4, -41.6], [6.6, -45.6], [11, -46.4], [14, -43.6], [14.6, -41.2], [9, -41.8]], '#6f5a46', { gap: 0.9 }); });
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
defineArt('bench', [-21, -21, 42, 23], (p) => { for (const s of [-1, 1]) { limb(p, [[s * 14, 0], [s * 13, -7], [s * 14.6, -18]], '#4f747c', 1.8); limb(p, [[s * 17, 0], [s * 16.4, -7], [s * 12, -8]], '#4f747c', 1.8); limb(p, [[s * 14, -12], [s * 18, -12], [s * 17.6, -8]], '#4f747c', 1.4); } for (const [y, h, q] of [[-19.4, 3, '#b07a4c'], [-15.8, 3, '#a8703f'], [-10, 2.6, '#c08a58'], [-7.2, 2.6, '#cf9a66']]) p.rect(-18.6, y, 37.2, h, q, { gap: 1 }); for (const x of [-14, 14]) for (const y of [-18, -14.4, -8.8]) p.dot(x, y, 0.5); p.line([[2, -18.6], [4, -17], [6, -18.6], [4, -17], [4, -16.8]], '#6a4632', 0.5); });
defineArt('paperplane', [-7, -5, 14, 10], (p) => p.poly([[-6, 1], [6, -3], [-1, 4], [-1.4, 1.4]], C.white, tiny), 2);
defineArt('sparkle', [-5, -5, 10, 10], (p) => { p.line([[0, -4], [0, 4]], '#ffe58a', 0.9); p.line([[-4, 0], [4, 0]], '#ffe58a', 0.9); }, 3);
defineArt('note', [-4, -8, 9, 10], (p) => { p.oval(-1, 0, 1.8, 1.4, '#ffe58a', tiny); p.line([[0.8, 0], [0.8, -6], [3.4, -4.6]], INK, 0.8); }, 2);

/* ---------- Portraits. Origin is bottom centre, 54 wide. arg = expression ---------- */
export const look2 = { wob: 0.22, gap: 1.25 };
export const eyes = (p, y, gap, mood, r = 1.7) => {
  for (const s of [-1, 1]) {
    const x = s * gap, look = mood === 'sad' ? 0.9 : mood === 'worry' ? -0.2 : 0;
    if (mood === 'happy' || mood === 'soft') { p.line(mood === 'happy' ? [[x - 3, y + 1.2], [x, y - 1.8], [x + 3, y + 1.2]] : [[x - 2.8, y - 0.7], [x, y + 1.1], [x + 2.8, y - 0.7]], INK, 1.4); if (mood === 'soft') p.line([[x + s * 2.6, y - 0.5], [x + s * 3.7, y - 1.2]], INK, 0.8); continue; }
    p.oval(x, y, r * 1.62, r * (mood === 'worry' ? 2.05 : mood === 'firm' ? 1.35 : 1.7), '#fdf8ec', { ...look2, shade: 0, ew: 0.5, edge: '#6a4a52' }); p.oval(x, y + 0.2 + look, r * (mood === 'worry' ? 0.8 : 1.12), r * (mood === 'worry' ? 1 : 1.35), '#3a2a3c', { ...look2, edge: null, base: 0, shade: 0.2 });
    p.dot(x - r * 0.4, y - r * 0.5 + look, r * 0.42, '#fffdf4'); p.dot(x + r * 0.45, y + r * 0.7 + look, r * 0.2, '#c9a58a'); p.line([[x - r * 1.75, y - r * (mood === 'sad' ? 0.5 : 0.9) + (s < 0 && mood === 'sad' ? 0.8 : 0)], [x, y - r * (mood === 'firm' ? 1.2 : 1.75)], [x + r * 1.75, y - r * (mood === 'sad' ? 0.5 : 0.9) + (s > 0 && mood === 'sad' ? 0.8 : 0)]], INK, 1.15);
    if (mood === 'sad') p.line([[x - 2.2, y + r * 2.1], [x, y + r * 2.4], [x + 2.2, y + r * 2.1]], '#b0785f', 0.6);
  }
};
export const brows = (p, y, gap, mood) => { const t = { worry: -1.7, firm: 1.6, sad: -1.5, soft: -0.4, happy: -0.5 }[mood] ?? -0.7; for (const s of [-1, 1]) p.line([[s * (gap - 2.8), y + t], [s * (gap + 2.8), y - t * 0.6]], INK, 1); };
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
/** Shoulders and head both do the talking: a tilt, a duck, a lift. */
const tilt = { worry: [0.03, 1.2], sad: [0.09, 2.4], firm: [-0.03, -0.4], happy: [-0.08, -0.8], soft: [0.07, 0.8] };
const leaning = (p, m, f, k = 1) => { const [a, d] = tilt[m] || [0, 0], c = p.c; c.save(); c.translate(0, -10 + d); c.rotate(a * k); c.translate(0, 10); f(); c.restore(); };
const nose = (p, x, y) => { p.line([[x - 0.8, y], [x + 0.6, y + 0.7], [x + 0.9, y - 0.2]], '#b0785f', 0.8); };
defineArt('face-me', FACE, (p, m) => {
  const up = m === 'worry' ? -2.4 : m === 'sad' ? 1.4 : 0, dk = mix(C.teal, '#2a1f52', 0.32); p.shape([[-24, 3], [-22, -5 + up], [-13, -12 + up * 0.6], [13, -12 + up * 0.6], [22, -5 + up], [24, 3]], C.teal, look2); p.shape([[-13, -9], [0, -4.4], [13, -9], [14, -15], [-14, -15]], dk, look2);
  for (const s of [-1, 1]) { p.line([[s * 4, -6], [s * 4.6, 1]], C.white, 1.3); p.line([[s * 15, -5 + up], [s * 12.6, 1]], dk, 0.8); }
  leaning(p, m, () => {
    const band = [[-13, -10], [-14.4, -16], [-9, -21], [9, -21], [14.4, -16], [13, -10]]; p.line(band, INK, 4.6); p.line(band, C.coral, 3); // round the back of his neck
    p.shape([[-5, -17], [5, -17], [6, -9], [0, -7], [-6, -9]], mix(C.skin, '#a8553f', 0.22), look2); for (const s of [-1, 1]) p.oval(s * 13.6, -25, 2.8, 3.8, C.skin, look2);
    p.shape([[-13.4, -30], [-9, -39], [9, -39], [13.4, -30], [12.8, -22], [7.6, -14.4], [0, -12], [-7.6, -14.4], [-12.8, -22]], C.skin, look2);
    for (const s of [-1, 1]) { p.oval(s * 12.6, -8, 4.2, 5.2, C.coral, look2); p.oval(s * 12, -8, 2, 3, mix(C.coral, INK, 0.4), { ...look2, edge: null }); }
    blush(p, -21, 9.4, true); nose(p, 0.4, -20.4); eyes(p, -25.4, 5.8, m, 1.75); lips(p, -16.4, m);
    p.shape([[-14.6, -20], [-17, -31], [-14.6, -39], [-18, -43], [-10.6, -43.8], [-6, -49.6], [-1, -46], [5, -50.4], [8.6, -45], [15.4, -44.4], [14.8, -38], [18, -35], [15.8, -28], [14.6, -20], [12.2, -28.4], [9, -33.6], [5.6, -28.6], [2.4, -35], [-2, -28], [-5.4, -34.6], [-10.6, -28]], C.hair, look2);
    strands(p, C.hair, [[[-2, -45], [-8, -40], [-11.6, -31]], [[-1, -45], [-5, -40], [-5.6, -36]], [[0, -45.4], [-1, -39], [-2, -31]], [[1.4, -45.6], [3, -41], [2.8, -36.6]], [[2.6, -46], [7, -41], [6, -31.6]], [[4, -46.4], [11, -41], [12.4, -31]], [[-4, -45.6], [-11.6, -41], [-14.8, -32]], [[6, -46], [13.4, -41], [15, -31]], [[-13.8, -26], [-15, -31]], [[-9, -43], [-13, -42]], [[4.6, -48.4], [3.4, -44]]]);
    brows(p, -30.4, 5.8, m); if (m === 'worry') sweat(p, 15.6, -33);
  });
}, 3);
defineArt('face-sis', FACE, (p, m) => {
  const Y = C.yellow, dk = mix(Y, '#8a4a2a', 0.4); p.shape([[-21, 3], [-18, -6], [-8, -12], [8, -12], [18, -6], [21, 3]], Y, look2); p.line([[0, -9], [0.4, 2]], dk, 1.1); for (const y of [-5, 0.4]) { p.oval(-3, y, 1.4, 1.4, '#f6efe0', { ...look2, ew: 0.6 }); }
  leaning(p, m, () => {
    p.shape([[-18.6, -20], [-19, -31], [-12, -42], [-2, -49.6], [3, -49], [12, -42], [19, -31], [18.6, -20], [12, -10.4], [0, -7.4], [-12, -10.4]], Y, look2); for (const l of [[[-15.6, -34], [-10, -41]], [[15.6, -34], [10, -41]], [[0, -47], [0.6, -42]], [[-16.4, -18], [-13, -13]], [[16.4, -18], [13, -13]]]) p.line(l, dk, 0.8);
    p.shape([[-12.6, -28], [-8, -36], [8, -36], [12.6, -28], [12, -20], [7, -13], [0, -11], [-7, -13], [-12, -20]], C.skin, look2); blush(p, -19, 8, true); nose(p, 0.3, -18.4); eyes(p, -23.2, 5.2, m, 1.85); if (m === 'happy') p.shape([[-3.4, -15.8], [3.4, -15.8], [0, -11.9]], '#a8434f', { ...look2, ew: 0.8 }); else lips(p, -14.8, m);
    p.shape([[-13, -17], [-13.4, -29], [-8, -37.4], [2, -38.6], [9, -36.6], [13.4, -29], [13, -17], [10.6, -26], [6.6, -31], [3, -27.6], [-0.6, -32], [-4.6, -27.4], [-9.6, -25.4]], C.brown, look2); strands(p, C.brown, [[[1, -37], [-6, -33], [-10.6, -26.6]], [[1.4, -37], [-2, -33.6], [-4, -29.4]], [[2, -37], [2.6, -33], [3, -29.4]], [[3, -37], [8.6, -32.4], [11.4, -25]], [[-6, -36], [-11.4, -30], [-12.4, -22]]]); p.line([[3.4, -38], [5.6, -40.8]], C.brown, 1);
    for (const s of [-1, 1]) for (const [a, b] of [[7, -18.6], [8.8, -17.8]]) p.dot(s * a, b, 0.42, '#c0744f'); brows(p, -28, 5.2, m); if (m === 'sad') sweat(p, 8.8, -18);
  }, 1.3);
}, 3);
defineArt('face-dot', FACE, (p, m) => {
  const coat = '#a884d6', silver = '#dcd6e6'; p.shape([[-22, 3], [-18, -7], [-8, -11], [8, -11], [18, -7], [22, 3]], coat, look2); for (const y of [-5, -0.4]) p.line([[-19, y + 1], [0, y + 2], [19, y + 1]], mix(coat, INK, 0.3), 0.8); p.shape([[-9, -11], [0, -5], [9, -11], [6, -14], [-6, -14]], '#f3e2c0', look2);
  leaning(p, m, () => {
    p.shape([[-13.6, -28], [-9, -38], [9, -38], [13.6, -28], [13, -20], [8, -12.6], [0, -10], [-8, -12.6], [-13, -20]], '#b07a56', look2); p.oval(0.6, -45.6, 8, 6, silver, look2); p.line([[4, -50], [10, -54]], '#e6a83a', 2); strands(p, silver, [[[-5, -48], [0, -42.6], [6, -47.6]], [[-3, -50], [1, -45], [4, -50]]]);
    p.shape([[-15, -21], [-15.4, -33], [-7, -41.4], [7, -41.4], [15.4, -33], [15, -21], [10.6, -31.6], [0, -35.6], [-10.6, -31.6]], silver, look2); strands(p, silver, [[[0, -40.4], [-8, -37], [-13, -28]], [[0, -40.4], [-4, -38], [-7, -34.6]], [[1, -40.4], [5, -38], [8, -34.4]], [[1, -40.4], [9, -37], [13.4, -28]]]);
    blush(p, -18, 9, true); eyes(p, -24, 6.2, m, 1.6); for (const s of [-1, 1]) { p.line(Array.from({ length: 13 }, (_, i) => [s * 6.2 + Math.cos(i * 0.524) * 5.4, -24 + Math.sin(i * 0.524) * 5.1]), '#c9543f', 1.5); p.line([[s * 9, -27.4], [s * 7.4, -26]], '#ffffff', 0.8, { alpha: 0.8 }); p.line([[s * 11.6, -20], [s * 10.8, -17.4]], '#8a573c', 0.6); p.line([[s * 4.6, -17.4], [s * 6, -14.6]], '#8a573c', 0.6); } p.line([[-1, -24.6], [1, -24.6]], '#c9543f', 1.4); nose(p, 0.2, -19.4); lips(p, -14.8, m === 'calm' ? 'soft' : m); brows(p, -31, 6, m);
  });
}, 3);
defineArt('face-gerald', FACE, (p, m) => {
  const coat = '#4f78c4', furr = '#aaa5b6'; p.shape([[-22, 3], [-18, -7], [-8, -11], [8, -11], [18, -7], [22, 3]], coat, look2); p.shape([[-8, -11], [8, -11], [0, 0]], '#f6efe0', look2); p.shape([[-1.8, -7.6], [1.8, -7.6], [1.2, 3], [-1.2, 3]], '#c9483f', look2); p.line([[-18, -6], [-7, 3]], C.brown, 2.4);
  leaning(p, m, () => {
    for (const s of [-1, 1]) { p.oval(s * 15, -36, 6.4, 6.6, mix(furr, INK, 0.25), look2); p.oval(s * 15, -35.6, 3.8, 4, '#eaa7a0', { ...look2, edge: null }); }
    p.shape([[-14.4, -29], [-10, -37], [10, -37], [14.4, -29], [16.4, -22.4], [12, -21.4], [11, -16.4], [6, -15], [-6, -15], [-11, -16.4], [-12, -21.4], [-16.4, -22.4]], furr, look2); p.shape([[-10.6, -29], [-4, -33], [4, -33], [10.6, -29], [8, -18], [3, -10], [0, -8.4], [-3, -10], [-8, -18]], '#fbf6ea', look2); strands(p, furr, [[[-12, -30], [-13.6, -24]], [[12, -30], [13.6, -24]], [[-10.6, -22], [-9.6, -17.6]], [[10.6, -22], [9.6, -17.6]]]);
    eyes(p, -25.4, 5.6, m, 1.8); p.oval(0, -12, 2.9, 2.2, '#e27c86', { ...look2, ew: 0.8 }); p.dot(-0.8, -12.7, 0.6, '#fff6ea'); lips(p, -7.6, m === 'calm' ? 'firm' : m); for (const s of [-1, 1]) for (const k of [0, 2, 4]) p.line([[s * 3.6, -13.4 + k * 0.4], [s * 15, -15.4 + k * 1.3]], '#6b6878', 0.5); brows(p, -30.6, 5.6, m);
    p.shape([[-13.4, -34.6], [-14.4, -44], [-7, -50.6], [7, -50.6], [14.4, -44], [13.4, -34.6]], coat, look2); p.line([[-13.6, -38], [0, -39.4], [13.6, -38]], mix(coat, INK, 0.5), 2.6); p.shape([[-16, -33.6], [0, -37.6], [16, -33.6], [10, -31], [0, -33], [-10, -31]], '#2f3a5c', look2); p.oval(0, -43.6, 3.2, 3.2, C.yellow, look2); p.line([[-1.4, -43.6], [1.4, -43.6]], INK, 0.7);
  });
}, 3);
defineArt('face-crouton', FACE, (p, m) => {
  const f = m === 'worry' ? 4 : 0, g = C.gray, bar = mix(g, INK, 0.5); p.shape([[-15, 3], [-13, -8], [-6, -13], [6, -13], [13, -8], [15, 3]], C.white, look2); p.shape([[-14.4, 3], [-12.6, -8], [-6, -11], [-3, 3]], g, { ...look2, edge: null }); for (const l of [[[-8, -7], [-5, -3.4], [-2.4, -7], [0, -3], [2.4, -7], [5, -3.4], [8, -7]]]) p.line(l, mix(C.white, INK, 0.35), 0.8); p.line([[-9, -10.4], [0, -7.4], [9, -10.4]], C.coral, 2); p.oval(0, -5.6, 2, 2.2, '#f7c63c', { ...look2, ew: 0.7 });
  leaning(p, m, () => {
    for (const [s, q] of [[-1, g], [1, C.white]]) { p.shape([[s * 16, -26], [s * (17 + f), -48 + f * 2.2], [s * 3, -36]], q, { ...look2, smooth: false }); p.poly([[s * 13.4, -31], [s * (14.6 + f), -43 + f * 2], [s * 7, -36]], '#e8a3a0', { ...look2, edge: null }); for (const k of [0, 1.6]) p.line([[s * (8 + k), -34], [s * (10.4 + k), -38 + f]], '#fdf6ec', 0.7); }
    p.shape([[-17, -24], [-12, -34], [0, -37], [12, -34], [17, -24], [16.4, -17], [19.6, -12.6], [13, -12.4], [7, -8.4], [0, -7.6], [-7, -8.4], [-13, -12.4], [-19.6, -12.6], [-16.4, -17]], C.white, look2); p.shape([[-16.6, -19], [-15.6, -28], [-10, -34.6], [1, -36], [-0.6, -29], [-4, -24], [-10, -15.4]], g, { ...look2, edge: null }); p.shape([[5.4, -34.6], [12, -32], [14, -27], [9, -26.6]], C.cream, { ...look2, edge: null }); for (const k of [-9, -5.6, -2]) p.line([[k, -35], [k + 0.6, -30.6]], bar, 1.1); for (const y of [-24, -20.4]) p.line([[-16, y], [-12.4, y + 0.6]], bar, 0.9);
    if (m === 'happy' || m === 'soft') eyes(p, -23, 7, m); else for (const s of [-1, 1]) { const h = m === 'smug' ? 2.4 : m === 'worry' ? 4.6 : 3.9; p.shape([[s * 2.6, -21], [s * 4, -23 - h * 0.7], [s * 8, -23 - h], [s * 11.6, -24.4], [s * 9.6, -23 + h * 0.8], [s * 5.6, -23 + h * 0.8]], '#9ccf55', { ...look2, shade: 0.2 }); p.oval(s * 7.2, -23, m === 'worry' ? 0.8 : 1.8, m === 'smug' ? 2 : 3, INK, { edge: null, shade: 0, base: 0, hatch: 0 }); p.dot(s * 7.2 - 1, -24.4, 0.8, '#fffdf4'); if (m === 'smug') p.line([[s * 2.6, -24.4], [s * 11.6, -25.4]], INK, 1.6); }
    p.shape([[-2, -18.6], [2, -18.6], [0, -16.2]], '#e27c86', { ...look2, ew: 0.7 }); p.line([[-4.6, -13.6], [-2.2, -12.8], [0, -15.6], [2.2, -12.8], [4.6, -13.6]], INK, 1); for (const s of [-1, 1]) for (const q of [0, 1, 2]) { p.dot(s * (5 + q), -15.4 + (q % 2), 0.35, '#8a8590'); p.line([[s * 8, -17 + q * 2], [s * 25, -20 + q * 5]], '#fbf6ea', 0.55); }
  });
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
