// Full-page illustrations. Some arrive in colour; the ones that matter arrive as outlines and you rub the colour in,
// and every bit of colour is another note of the tune.
import { game, setScene, transition } from './core.js';
import { view, canvas, Pencil, PAPER, INK, clamp, mix, stamp, put } from './gfx.js';
import { flowSky } from './storybook.js';
import { say, wait, setTextBox, worldBox, inked } from './ui.js';
import { showPad, setDrag, dir } from './touch.js';
import { play, sfx, tuneNote, TUNE_NOTES, TUNE_SHORT } from './audio.js';
import { saveSettings } from './state.js';
import { fridayPlates } from './plates-friday.js';
import { weekendPlates } from './plates-weekend.js';

const PW = 200, PH = 420;
const wash = (p, x, y, w, h, col, { angle = -0.5 } = {}) => { const c = p.c; c.fillStyle = p.bare ? PAPER : mix(col, '#efdfc6', 0.14); c.fillRect(x, y, w, h); if (p.bare) return; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const a = p.r() * 9; p.lay(x, y, x + w, y + h, col, { gap: 1.9, angle, len: 13, alpha: 0.7, cover: 2, spread: 0.17, light: (u, v, X, Y) => 0.54 + Math.sin(X * 0.03 + a) * Math.sin(Y * 0.04 + a) * 0.13 }); c.restore(); };
/** The sky, top to bottom, in one piece. */
const sky = (p, cols, y1) => { const night = parseInt(cols[0].slice(1, 3), 16) < 90; flowSky(p, 0, 0, PW, y1 + 1, cols.map((q, i) => [i / (cols.length - 1), q]), { swirl: 1.3, clouds: night ? [] : [[50, y1 * 0.45, 0.9], [150, y1 * 0.7, 0.7]], cloud: ['#8fb0cc', '#f3dcc0', '#fffaf0'] }); };
const glow = (p, x, y, r, col, a = 0.6) => { if (p.bare) return; const c = p.c, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.globalCompositeOperation = 'screen'; c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
const shadow = (p, pts, a = 0.4) => { if (p.bare) return; const c = p.c; c.save(); c.globalAlpha = a; c.fillStyle = '#16132a'; c.fill(p.path(pts, { wob: 0.6 })); c.restore(); };
const steam = (c, x, y, t, col = '#fff6e6', n = 3) => { c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const k = (t * 0.22 + i / n) % 1; c.globalAlpha *= 1; c.save(); c.globalAlpha *= Math.sin(k * Math.PI) * 0.6; c.lineWidth = 2.4; c.beginPath(); for (let s = 0; s <= 8; s++) { const yy = y - k * 34 - s * 2.6, xx = x + (i - 1) * 5 + Math.sin(s * 0.8 + t * 1.8 + i) * 2.6; s ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore(); } };
const houseBig = (p, x, y, w, h, col, roof, wins) => { const trim = mix(col, '#efe2cc', 0.45); p.rect(x, y - h, w, h, col, { gap: 1.8, angle: 0.02 }); for (let q = y - h + 6; q < y; q += 6) p.line([[x, q], [x + w, q]], mix(col, INK, 0.35), 0.5, { alpha: 0.6 }); p.rect(x + w * 0.66, y - h - w * 0.5, w * 0.13, w * 0.4, mix(col, '#a85a48', 0.5), { gap: 1.5 }); p.poly([[x, y - h + 1], [x + w / 2, y - h - w * 0.42], [x + w, y - h + 1]], mix(col, trim, 0.3), { gap: 1.8, angle: 1.5 }); for (const s of [-1, 1]) { const m = x + w / 2, e = s * (w / 2 + 7); p.poly([[m, y - h - w * 0.52], [m + e, y - h + 4], [m + e, y - h - 3], [m, y - h - w * 0.52 - 8]], roof, { gap: 1.5, angle: s * 0.8 }); }
  for (const [a, b, on] of wins) { const X = x + w * a, Y = y - h * b, W = w * 0.24, H = h * 0.24; p.rect(X - 2, Y - 2, W + 4, H + 4, trim, { gap: 1.2 }); p.rect(X, Y, W, H, on ? '#ffd375' : '#35325a', { shade: on ? 0.1 : 0.4, gap: 1.2 }); if (on) for (const s of [0, 1]) p.poly([[X + s * W, Y], [X + W * (0.5 + (s - 0.5) * 0.3), Y], [X + s * W, Y + H]], '#d9806a', { edge: null, gap: 1.2 }); p.line([[X + W / 2, Y], [X + W / 2, Y + H]], trim, 1.2); p.line([[X, Y + H / 2], [X + W, Y + H / 2]], trim, 1.2); p.rect(X - 3, Y + H + 1, W + 6, 2.4, trim, { gap: 1 }); } };

export const PLATES = {
  ...fridayPlates({ wash, sky, glow, shadow, houseBig, PW, PH }), ...weekendPlates({ wash, sky, glow, shadow, houseBig, PW, PH }),
  tide: { name: 'Eleventide', draw(p) {
    sky(p, ['#1d1c42', '#26275a', '#3b3876', '#5f4b88', '#93608a', '#d08372'], 250);
    for (let i = 0; i < 90; i++) p.dot(p.r() * PW, p.r() * 170, 0.4 + p.r() * 1.1, '#fff3c8'); p.oval(150, 74, 21, 21, '#ffeeb0', { shade: 0.12, base: 0.1 }); glow(p, 150, 74, 74, '#ffe9a0', 0.4);
    houseBig(p, -26, 292, 62, 92, '#4a4378', '#2f2b58', [[0.5, 0.8, 1]]); houseBig(p, 164, 292, 66, 100, '#4f4680', '#332e60', [[0.12, 0.82, 0], [0.12, 0.45, 1]]); houseBig(p, 34, 270, 34, 50, '#565090', '#3c3670', [[0.4, 0.8, 1]]); houseBig(p, 136, 268, 30, 46, '#5a5292', '#3c3670', [[0.3, 0.8, 1]]);
    p.poly([[0, 420], [0, 330], [88, 248], [112, 248], [200, 330], [200, 420]], '#6a6d92', { gap: 3 }); p.poly([[0, 330], [88, 248], [76, 248], [0, 306]], '#a59fb8', { gap: 2.2 }); p.poly([[200, 330], [112, 248], [124, 248], [200, 306]], '#a59fb8', { gap: 2.2 });
    for (const [y, w, h] of [[258, 1.6, 6], [272, 2.4, 9], [292, 3.6, 13], [320, 5.4, 20]]) p.poly([[100 - w, y + h], [100 - w * 0.7, y], [100 + w * 0.7, y], [100 + w, y + h]], '#f5d57a', { edge: null, shade: 0 });
    for (const [x, y, s] of [[22, 322, 2.5], [178, 322, 2.5], [54, 284, 1.4], [146, 284, 1.4], [73, 264, 0.8], [127, 264, 0.8]]) { stamp(p, 'streetlamp', x, y, s, ''); glow(p, x, y - 47 * s, 42 * s, '#ffc266', 0.55); }
    stamp(p, 'me', 92, 352, 1.9, 'up0'); stamp(p, 'crouton', 120, 354, 1.8, 'back'); shadow(p, [[82, 352], [102, 352], [106, 396], [76, 396]], 0.25);
  }, live(c, t) { for (let i = 0; i < 6; i++) { const x = 22 + Math.sin(t * 1.1 + i * 2) * 15 + (i % 2) * 156, y = 204 + Math.cos(t * 1.7 + i) * 12; c.fillStyle = '#ffe9a8'; c.globalAlpha = 0.7; c.beginPath(); c.arc(x, y, 1, 0, 7); c.fill(); } c.globalAlpha = 1; } },

  screens: { name: 'The end of the street', draw(p) {
    sky(p, ['#120f24', '#1a1634', '#241d48', '#2b2355'], PH);
    let r = 0; for (let y = 30; y < 280; y += 41) { for (let x = -18 - (r % 2) * 22; x < PW; x += 48) { const w = 44, h = 36, c = ['#6a5478', '#5f6f86', '#7a5b6e', '#5c6a5a'][Math.floor(p.r() * 4)]; p.rect(x, y, w, h, c, { gap: 2 }); p.rect(x + 4, y + 4, w - 15, h - 9, p.r() < 0.16 ? '#2b2744' : '#b9cbe4', { shade: 0.05 }); if (!p.bare) for (let i = 0; i < 26; i++) p.dot(x + 5 + p.r() * (w - 18), y + 5 + p.r() * (h - 12), 0.8, p.r() < 0.5 ? INK : '#fff'); p.dot(x + w - 6, y + 9, 1.6, '#ecb877'); p.dot(x + w - 6, y + 16, 1.6, '#ecb877'); } r++; }
    wash(p, 0, 276, PW, 144, '#3a3560', { angle: 0.05 }); p.line([[0, 277], [PW, 277]], INK, 1.5); glow(p, 100, 250, 140, '#a9c4ff', 0.7);
    shadow(p, [[88, 318], [112, 318], [130, 400], [70, 400]], 0.5); stamp(p, 'sis', 100, 318, 2.7, 'up0');
  }, live(c, t) { for (let i = 0; i < 9; i++) { const k = Math.floor(t * 5 + i * 3); c.globalAlpha = 0.12 + 0.14 * Math.abs(Math.sin(k * 4.7)); c.fillStyle = '#dfe9ff'; c.fillRect((i * 48) % 200 - 14, 34 + Math.floor(i / 3) * 82, 29, 27); } c.globalAlpha = 1; } },

  sea: { name: 'Ten past five', notes: TUNE_SHORT, draw(p) {
    wash(p, 0, 0, PW, 270, '#b9774a'); for (let x = 8; x < PW; x += 16) p.line([[x, 0], [x, 170]], '#e0a873', 2.2, { alpha: 0.5 });
    p.rect(18, 40, 62, 70, '#27305c', { gap: 2 }); for (let i = 0; i < 12; i++) p.dot(22 + p.r() * 54, 44 + p.r() * 40, 0.8, '#fff3c8'); p.rect(18, 96, 62, 14, '#c9746a', { edge: null }); p.line([[49, 40], [49, 110]], '#f3ead8', 3); p.line([[18, 74], [80, 74]], '#f3ead8', 3); p.line([[16, 38], [82, 38], [82, 112], [16, 112], [16, 38]], '#7a4f3e', 4, { smooth: false });
    p.oval(150, 56, 17, 17, '#f3ead8'); p.line([[150, 56], [160, 50]], INK, 1.8); p.line([[150, 56], [154, 64]], INK, 2.4); p.dot(150, 56, 1.6);
    wash(p, 0, 268, PW, 152, '#8d5a44', { angle: 0.03 }); for (let y = 290; y < PH; y += 26) p.line([[0, y], [PW, y]], '#5e3a30', 1.2);
    p.rect(96, 176, 96, 104, '#e9dfcd', { gap: 2.6 }); p.rect(108, 206, 70, 56, '#5b5266', { gap: 2.2 }); p.rect(94, 166, 100, 12, '#c9beae'); for (const x of [112, 126, 158, 172]) p.oval(x, 192, 3.4, 3.4, '#e0604c');
    p.shape([[152, 166], [150, 142], [184, 142], [182, 166]], '#5f86a8'); p.line([[184, 146], [200, 142]], INK, 4); for (const x of [156, 166, 176]) p.shape([[x - 3, 166], [x, 159], [x + 3, 166]], '#ffb84a', { shade: 0, ew: 0.6 });
    stamp(p, 'grandpa', 122, 292, 3.5, 'back'); p.rect(86, 168, 14, 32, '#c9483f'); p.rect(88, 160, 10, 9, '#f3ead8'); p.line([[93, 214], [92, 200]], '#e6b08c', 7);
    p.poly([[0, 316], [84, 316], [92, 334], [0, 334]], '#c08a58', { gap: 2.2 }); p.rect(70, 334, 7, 60, '#8d5f42'); stamp(p, 'crouton', 58, 316, 2, 'loaf');
    p.shape([[2, 318], [6, 300], [22, 294], [36, 300], [40, 318]], '#2fa79c'); p.oval(24, 298, 13, 11, '#5a3f58'); p.oval(30, 304, 7, 6, '#efb88c'); p.line([[29, 304], [33, 305]], INK, 1);
    glow(p, 158, 156, 90, '#ffc266', 0.6);
  }, live(c, t) { steam(c, 167, 140, t); steam(c, 93, 158, t + 1, '#fff6e6', 2); } },

  mend: { name: 'Blue tape', notes: TUNE_SHORT, draw(p) {
    wash(p, 0, 0, PW, PH, '#3a2f4e'); for (let y = 14; y < 150; y += 15) for (let x = 8; x < PW; x += 15) p.dot(x, y, 1.1, '#241d38');
    p.line([[30, 30], [30, 96]], '#a87a5a', 7); p.poly([[14, 22], [46, 22], [46, 38], [14, 38]], '#8f93a8'); p.line([[62, 26], [62, 80]], '#e0604c', 6); p.line([[62, 80], [62, 112]], '#b9c0d0', 3.4); p.line([[158, 26], [186, 80]], '#b9c0d0', 6); p.oval(188, 84, 8, 8, null, { edge: '#b9c0d0', ew: 4 });
    p.line([[118, 0], [118, 52]], INK, 2); p.shape([[92, 76], [104, 50], [132, 50], [144, 76]], '#4f8a78', { gap: 2 }); p.oval(118, 78, 12, 6, '#fff3b8', { shade: 0 }); glow(p, 118, 120, 150, '#ffcf7a', 0.75);
    wash(p, 0, 250, PW, 170, '#b57a4c', { angle: 0.04 }); p.line([[0, 250], [PW, 250]], INK, 2); for (const y of [288, 330, 378]) p.line([[0, y], [70, y + 3], [PW, y - 2]], '#7a4f38', 1.2);
    p.shape([[-20, 420], [-8, 306], [28, 276], [58, 282], [76, 318], [58, 420]], '#8a6a4a', { gap: 2.4 }); p.shape([[220, 420], [208, 306], [172, 276], [142, 282], [126, 318], [142, 420]], '#8a6a4a', { gap: 2.4 });
    p.line([[56, 236], [60, 196], [100, 172], [140, 196], [144, 236]], INK, 13); p.line([[56, 236], [60, 196], [100, 172], [140, 196], [144, 236]], '#ea604a', 9);
    p.oval(54, 250, 16, 23, '#ea604a', { gap: 2 }); p.oval(146, 250, 16, 23, '#ea604a', { gap: 2 }); p.oval(58, 250, 8, 16, '#4b3a4a'); p.oval(142, 250, 8, 16, '#4b3a4a');
    p.line([[84, 180], [100, 172], [116, 180]], '#5fb3e0', 13); p.line([[88, 172], [92, 184]], '#3f83b0', 1); p.line([[104, 167], [106, 181]], '#3f83b0', 1);
    const hand = (s) => { const x = (a) => 100 + s * a; p.shape([[x(74), 306], [x(60), 268], [x(42), 230], [x(26), 200], [x(20), 184], [x(27), 181], [x(38), 197], [x(38), 180], [x(46), 180], [x(54), 206], [x(76), 244], [x(92), 292]], '#e6b08c', { gap: 2 }); p.line([[x(30), 192], [x(26), 184]], '#a87a62', 1.2); p.line([[x(48), 216], [x(56), 226]], '#a87a62', 1.2); }; hand(-1); hand(1);
    p.oval(100, 356, 19, 19, '#5fb3e0', { gap: 2 }); p.oval(100, 356, 9, 9, '#b57a4c', { gap: 2 }); p.line([[118, 352], [136, 344], [148, 348]], '#5fb3e0', 5); p.line([[24, 398], [54, 388]], '#e0604c', 5);
  }, live(c, t) { for (let i = 0; i < 14; i++) { const k = (t * 0.05 + i * 0.37) % 1; c.globalAlpha = Math.sin(k * Math.PI) * 0.6; c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(60 + ((i * 37) % 120) + Math.sin(t * 0.7 + i) * 6, 90 + k * 150, 0.9, 0, 7); c.fill(); } c.globalAlpha = 1; } },

  shadows: { name: 'Four shadows', draw(p) {
    sky(p, ['#1b1a3c', '#25244f', '#342f66', '#443a74'], 210); for (let i = 0; i < 50; i++) p.dot(p.r() * PW, p.r() * 130, 0.4 + p.r(), '#fff3c8');
    houseBig(p, -10, 212, 58, 84, '#3b3566', '#29254a', [[0.5, 0.8, 0]]); houseBig(p, 148, 212, 62, 76, '#3f386c', '#2b2750', [[0.2, 0.8, 1]]);
    wash(p, 0, 210, PW, 210, '#77739a', { angle: 0.03 }); p.line([[0, 211], [PW, 211]], INK, 1.4); stamp(p, 'streetlamp', 100, 214, 2.5, 'nap'); glow(p, 100, 96, 130, '#ffc266', 0.8); glow(p, 100, 240, 120, '#ffc266', 0.4);
    // Three of them walk home. Count again on the ground.
    const long = (x0, x1, w, h, head) => shadow(p, [[x0 - w, 262], [x0 + w, 262], [x1 + w * 1.7, 262 + h], [x1 + head, 262 + h + head * 1.4], [x1, 262 + h + head * 2.3], [x1 - head, 262 + h + head * 1.4], [x1 - w * 1.7, 262 + h]], 0.62);
    long(66, 38, 5, 62, 8); long(94, 86, 7, 84, 10); long(118, 118, 5, 26, 7); long(140, 158, 8, 106, 11);
    if (!p.bare) { const c = p.c; c.save(); c.globalAlpha = 0.62; c.fillStyle = '#16132a'; c.fill(p.path([[142, 384], [146, 376], [160, 372], [172, 378], [184, 388]], { wob: 0.4 })); c.restore(); }
    stamp(p, 'sis', 66, 264, 1.7, 'down0'); stamp(p, 'me', 94, 264, 1.8, 'down0'); stamp(p, 'crouton', 120, 265, 1.6, 'sit');
  }, live(c, t) { for (let i = 0; i < 5; i++) { const a = t * (0.9 + i * 0.13) + i * 1.3; c.fillStyle = '#ffe9a8'; c.globalAlpha = 0.8; c.beginPath(); c.arc(100 + Math.cos(a) * (18 + i * 5), 98 + Math.sin(a * 1.3) * 13, 1.1, 0, 7); c.fill(); } c.globalAlpha = 1; } },

  'end-good': { name: 'The Good Quiet', draw(p) {
    wash(p, 0, 0, PW, 280, '#c98f7c'); for (let x = 10; x < PW; x += 18) p.line([[x, 0], [x, 276]], '#f0c9a4', 2.2, { alpha: 0.45 });
    p.rect(62, 46, 76, 84, '#2c3568', { gap: 2 }); for (let i = 0; i < 20; i++) p.dot(66 + p.r() * 68, 50 + p.r() * 50, 0.9, '#fff3c8'); p.oval(118, 72, 9, 9, '#ffeeb0', { shade: 0 }); p.rect(62, 112, 76, 18, '#d98a72', { edge: null }); p.line([[100, 46], [100, 130]], '#f3ead8', 3); p.line([[62, 88], [138, 88]], '#f3ead8', 3); p.line([[60, 44], [140, 44], [140, 132], [60, 132], [60, 44]], '#7a4f3e', 4, { smooth: false });
    p.rect(20, 70, 26, 22, '#d9b266'); p.rect(23, 73, 20, 16, '#bcd6e4'); p.oval(40, 75, 4, 3.4, '#e8a27c'); for (const [x, h, c] of [[27, 9, '#5c8a6a'], [31, 8, '#a884d6'], [35, 6, '#2fa79c'], [38, 4, '#f7c63c']]) { p.line([[x, 88], [x, 90 - h]], c, 2.2); p.dot(x, 88 - h, 1.3, '#efb88c'); }
    wash(p, 0, 278, PW, 142, '#b9815a', { angle: 0.02 }); p.line([[0, 278], [PW, 278]], '#7a4f3e', 5); p.oval(100, 356, 96, 34, '#4a7f8c', { gap: 2.4 }); p.oval(100, 356, 78, 25, '#d9b266', { gap: 2.4 });
    p.shape([[14, 246], [18, 196], [100, 188], [182, 196], [186, 246], [186, 296], [14, 296]], '#b0564f', { gap: 2.6 }); p.rect(26, 250, 74, 34, '#c96a5d', { gap: 2.4 }); p.rect(100, 254, 74, 30, '#c96a5d', { gap: 2.4 }); p.oval(14, 266, 13, 28, '#b0564f', { gap: 2.4 }); p.oval(186, 266, 13, 28, '#b0564f', { gap: 2.4 });
    p.line([[118, 252], [138, 259], [160, 252]], '#7d3833', 2.4); // the older dent, kept free
    p.poly([[36, 290], [98, 290], [92, 258], [42, 258]], '#5b83c9', { gap: 2.2 }); stamp(p, 'me', 84, 288, 2.7, 'down0'); stamp(p, 'sis', 50, 290, 2.3, ''); p.shape([[28, 296], [32, 264], [66, 256], [104, 266], [110, 296]], '#5b83c9', { gap: 2.4 }); p.line([[34, 274], [66, 266], [102, 276]], '#f3ead8', 2.2);
    stamp(p, 'crouton', 138, 270, 2.2, 'loaf'); for (const x of [58, 88]) { p.rect(x - 6, 262, 12, 11, '#f3ead8'); p.line([[x - 6, 265], [x + 6, 265]], '#4f78c4', 1.6); }
    p.oval(168, 246, 1, 1, null); glow(p, 170, 170, 130, '#ffc266', 0.45); p.line([[176, 278], [176, 176]], INK, 3); p.shape([[160, 176], [166, 150], [186, 150], [192, 176]], '#ffd982', { shade: 0.08 });
  }, live(c, t) { steam(c, 58, 258, t, '#fff6e6', 2); steam(c, 88, 258, t + 1.7, '#fff6e6', 2); } },

  'end-empty': { name: 'The Other Kind', draw(p) {
    wash(p, 0, 0, PW, PH, '#31324e'); for (let x = 6; x < PW; x += 14) p.line([[x, 0], [x, 330]], '#3f4164', 2, { alpha: 0.7 });
    p.poly([[122, 330], [122, 118], [184, 118], [184, 330]], '#ffdc94', { gap: 3, shade: 0 }); p.line([[120, 332], [120, 114], [186, 114], [186, 332]], '#5c4652', 6, { smooth: false }); wash(p, 0, 330, PW, 90, '#262840', { angle: 0.02 });
    p.poly([[122, 332], [184, 332], [150, 420], [30, 420]], '#c9a56a', { gap: 3, edge: null, shade: 0 });
    // Only the edges of him
    const c = p.c; c.save(); c.setLineDash([4, 4]); c.strokeStyle = '#8a7a6a'; c.lineWidth = 1.8; c.globalAlpha = 0.9; c.beginPath(); c.ellipse(153, 196, 14, 16, 0, 0, 7); c.moveTo(134, 330); c.lineTo(130, 246); c.quadraticCurveTo(132, 222, 146, 219); c.moveTo(172, 330); c.lineTo(176, 246); c.quadraticCurveTo(174, 222, 160, 219); c.moveTo(136, 192); c.lineTo(172, 190); c.stroke(); c.restore();
    for (let i = 0; i < 6; i++) { const y = 420 - i * 32, w = 104 - i * 9; p.poly([[-4, y - 32], [w, y - 32], [w, y], [-4, y]], i % 2 ? '#474a70' : '#3d3f62', { gap: 2.6 }); } p.line([[106, 420], [62, 190]], '#8a6a5a', 5); for (let i = 0; i < 6; i++) p.line([[98 - i * 8, 380 - i * 34], [98 - i * 8, 340 - i * 34]], '#8a6a5a', 2);
    stamp(p, 'me', 42, 296, 2.8, 'side0'); stamp(p, 'crouton', 76, 326, 2, 'back'); glow(p, 150, 240, 120, '#ffce7a', 0.4);
  }, live(c, t) { c.globalAlpha = 0.05 + 0.05 * Math.sin(t * 1.3); c.fillStyle = '#ffe9b0'; c.fillRect(122, 118, 62, 212); c.globalAlpha = 1; } },

  'end-long': { name: 'The Long Night', draw(p) {
    wash(p, 0, 0, PW, 316, '#1c1e32'); wash(p, 0, 314, PW, 106, '#14151f', { angle: 0.02 }); for (let x = 6; x < PW; x += 14) p.line([[x, 0], [x, 312]], '#272a44', 2, { alpha: 0.8 });
    p.rect(58, 60, 84, 256, '#3a2b34', { gap: 2.6 }); p.rect(68, 74, 28, 70, '#46506e', { shade: 0.3 }); p.rect(104, 74, 28, 70, '#46506e', { shade: 0.3 }); p.rect(68, 160, 64, 140, '#33252e', { gap: 2.6 }); p.oval(130, 206, 4, 4, '#8f7a4a');
    if (!p.bare) { const c = p.c; c.globalAlpha = 0.2; c.fillStyle = '#a9bfe8'; c.beginPath(); c.moveTo(68, 144); c.lineTo(132, 144); c.lineTo(196, 420); c.lineTo(20, 420); c.fill(); c.globalAlpha = 1; }
    p.shape([[74, 338], [78, 296], [90, 282], [110, 282], [122, 296], [126, 338]], '#24776f', { gap: 2.2 }); p.oval(100, 270, 19, 18, '#40303f', { gap: 2 }); p.shape([[70, 344], [74, 312], [96, 304], [100, 344]], '#38487a', { gap: 2.2 }); p.shape([[130, 344], [126, 312], [104, 304], [100, 344]], '#38487a', { gap: 2.2 }); p.line([[78, 306], [100, 292], [122, 306]], '#24776f', 9); p.oval(88, 345, 11, 4.4, '#cfc9c0'); p.oval(114, 345, 11, 4.4, '#cfc9c0');
    p.shape([[142, 370], [146, 358], [160, 354], [172, 360], [184, 368], [172, 372]], '#6f5a46', { gap: 1.8 }); stamp(p, 'crouton', 38, 372, 2.1, 'loaf'); // his cap, on the floor
  }, live(c, t) { c.strokeStyle = '#8fa4cc'; c.lineWidth = 0.7; for (let i = 0; i < 12; i++) { const k = (t * 0.5 + i * 0.27) % 1, x = 70 + (i * 23) % 60; if (x > 94 && x < 104) continue; c.globalAlpha = 0.4; c.beginPath(); c.moveTo(x, 76 + k * 60); c.lineTo(x - 1.5, 83 + k * 60); c.stroke(); } c.globalAlpha = 1; } },

  'end-eleven': { name: 'All of us, squinting', notes: TUNE_NOTES, draw(p) {
    sky(p, ['#8fc4e0', '#a5d0e2', '#c2dfe0', '#e2ead2'], 176); p.oval(158, 44, 17, 17, '#ffe48a', { shade: 0.05 }); glow(p, 158, 44, 80, '#fff1b0', 0.4); 
    wash(p, 0, 174, PW, 58, '#4f97ac', { angle: 0.02 }); for (let i = 0; i < 14; i++) { const x = p.r() * PW, y = 180 + p.r() * 46; p.line([[x, y], [x + 9, y - 2], [x + 18, y]], '#e9f6f2', 1.3); } p.poly([[112, 176], [112, 146], [136, 172]], '#fbf6ea'); p.shape([[96, 176], [128, 176], [122, 184], [102, 184]], '#c9483f');
    wash(p, 0, 230, PW, 190, '#edcf96', { angle: -0.3 }); p.line([[0, 232], [60, 228], [130, 233], [PW, 229]], '#fbf6ea', 3); for (let i = 0; i < 70; i++) p.dot(p.r() * PW, 240 + p.r() * 176, 0.7, '#b98f58');
    const big = (x, y, s, coat, hair, skirt) => { stamp(p, 'blank0', x, y, s, [coat, hair, skirt].join()); };
    big(44, 316, 2.35, '#5c8a6a', '#5a3f38', ''); big(82, 316, 2.3, '#a884d6', '#87583a', 'y'); stamp(p, 'grandpa', 136, 320, 2.55, 'face'); stamp(p, 'me', 102, 342, 1.9, 'down0'); stamp(p, 'sis', 164, 342, 1.75, 'wave'); stamp(p, 'crouton', 132, 352, 1.7, 'blink');
    p.line([[10, 384], [22, 380], [38, 386]], '#fbf6ea', 2); stamp(p, 'mugboat', 28, 402, 0.9);
  }, live(c, t) { for (let i = 0; i < 2; i++) { const x = ((t * 9 + i * 90) % 240) - 20, y = 96 + i * 18 + Math.sin(t + i) * 6, f = Math.sin(t * 6 + i) * 3; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 6, y - f); c.quadraticCurveTo(x - 2, y - 3, x, y); c.quadraticCurveTo(x + 2, y - 3, x + 6, y - f); c.stroke(); } } },
};

/** Show a page. rub: the player colours it in. title: big lettering. lines: [[who, ...lines]]. then: swap the next scene in. */
export async function plate(id, { rub = false, title, lines = [], music, then, after } = {}) {
  const back = game.scene, sc = new Plate(id, rub, title);
  await transition(() => { setScene(sc); if (music !== undefined) play(music); });
  game.settings.echo.plates[id] = true; saveSettings(game.settings);
  if (rub) { await sc.done; await wait(0.9); } else await wait(title ? 2.6 : 1.3);
  for (const [who, ...l] of lines) await say(who, ...l);
  await after?.(sc); if (title) await wait(1.2);
  showPad('none');
  await transition(() => { setScene(back); then?.(); });
}
const GX = 9, GY = 16;
class Plate {
  constructor(id, rub, title) { this.def = PLATES[id]; this.id = id; this.rub = rub; this.title = title; this.t = 0; this.full = rub ? 0 : 1; this.cells = new Set(); this.noted = 0; this.done = new Promise((r) => { this.finish = r; }); this.pen = null; this.hint = 1; }
  enter() { setTextBox(worldBox); showPad(this.rub && !this.filled ? 'rub' : 'none'); setDrag((k, x, y, start) => { if (k === 'rub') this.colour(x, y, start); }); }
  resize() { this.col = null; }
  /** Page to screen: fill a phone, sit as a page on a table on anything wider. */
  fit() { const W = view.W, H = view.H, wide = W / H > 0.66, s = wide ? H / PH : Math.max(W / PW, H / PH); return { s, x: (W - PW * s) / 2, y: (H - PH * s) / 2, wide }; }
  bake() {
    const k = Math.min(3.2, this.fit().s * view.k);
    const one = (bare) => { const cv = canvas(PW * k, PH * k), c = cv.getContext('2d'); c.scale(k, k); c.fillStyle = PAPER; c.fillRect(0, 0, PW, PH); const p = new Pencil(c, 31); p.bare = bare; this.def.draw(p); return cv; };
    this.col = one(false); this.k = k;
    if (this.rub) { this.bare = one(true); this.mask ||= canvas(PW, PH); this.mix = canvas(PW * k, PH * k); this.dirty = true; }
  }
  colour(x, y, start) {
    if (!this.rub || this.filled) return;
    const f = this.fit(), px = (x - f.x) / f.s, py = (y - f.y) / f.s, last = start || !this.pen ? [px, py] : this.pen, c = this.mask.getContext('2d'); this.hint = 0;
    const d = Math.hypot(px - last[0], py - last[1]), n = Math.max(1, Math.ceil(d / 5)); c.lineCap = 'round'; c.strokeStyle = '#fff';
    for (let i = 1; i <= n; i++) { // a fat pencil held on its side
      const ax = last[0] + (px - last[0]) * (i / n), ay = last[1] + (py - last[1]) * (i / n);
      for (let j = 0; j < 9; j++) { const o = (j - 4) * 4.6 + (Math.random() - 0.5) * 4; c.globalAlpha = 0.5 + Math.random() * 0.5; c.lineWidth = 2.4 + Math.random() * 2.6; c.beginPath(); c.moveTo(ax + o - 11, ay + 15 + Math.random() * 5); c.lineTo(ax + o + 11, ay - 15 - Math.random() * 5); c.stroke(); }
      for (const ox of [-13, 0, 13]) for (const oy of [-11, 11]) { const gx = Math.floor((ax + ox) / PW * GX), gy = Math.floor((ay + oy) / PH * GY); if (gx >= 0 && gy >= 0 && gx < GX && gy < GY) this.cells.add(gy * GX + gx); }
    }
    this.pen = [px, py]; this.dirty = true; if (this.t > (this.rubT || 0)) { this.rubT = this.t + 0.09; sfx('rub'); }
    const goal = GX * GY * 0.56, k = Math.min(1, this.cells.size / goal), notes = this.def.notes || TUNE_SHORT, want = Math.floor(k * notes);
    if (this.noted < want && this.t > (this.noteT || 0)) { this.noteT = this.t + 0.16; tuneNote(this.noted++); }
    if (k >= 1) { this.filled = true; showPad('none'); }
  }
  update(dt) {
    this.t += dt;
    const v = dir(); if (this.rub && !this.filled && (v.x || v.y)) { const f = this.fit(); this.pen ||= [PW / 2, PH / 2]; const nx = clamp(this.pen[0] + v.x * 150 * dt, 0, PW), ny = clamp(this.pen[1] + v.y * 150 * dt, 0, PH); this.colour(nx * f.s + f.x, ny * f.s + f.y); }
    if (this.filled && this.full < 1) {
      const n = this.def.notes || TUNE_SHORT; if (this.noted < n && this.t > (this.noteT || 0)) { this.noteT = this.t + (n - this.noted < 3 ? 0.5 : 0.24); tuneNote(this.noted++); }
      this.full = Math.min(1, this.full + dt / 2.4); if (this.full >= 1) this.wait1 = true;
    }
    if (this.wait1 && this.noted >= (this.def.notes || TUNE_SHORT)) { this.wait1 = false; this.finish(); } else if (this.wait1 && this.t > (this.noteT || 0)) { this.noteT = this.t + 0.3; tuneNote(this.noted++); }
  }
  draw(c) {
    if (!this.col) this.bake();
    const W = view.W, H = view.H, f = this.fit(), z = view.still ? 1 : 1 + 0.035 * (1 - Math.min(1, this.t / 14)) * (this.rub ? 0 : 1);
    c.fillStyle = f.wide ? '#2b2337' : PAPER; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H / 2); c.scale(f.s * z, f.s * z); c.translate(-PW / 2, -PH / 2);
    if (f.wide) { c.fillStyle = '#00000055'; c.fillRect(3, 4, PW, PH); c.beginPath(); c.rect(0, 0, PW, PH); c.clip(); }
    if (this.full < 1) {
      c.drawImage(this.bare, 0, 0, PW, PH);
      if (this.dirty) { this.dirty = false; const m = this.mix.getContext('2d'); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, this.mix.width, this.mix.height); m.drawImage(this.mask, 0, 0, this.mix.width, this.mix.height); m.globalCompositeOperation = 'source-in'; m.drawImage(this.col, 0, 0); }
      c.drawImage(this.mix, 0, 0, PW, PH); if (this.full > 0) { c.globalAlpha = this.full; c.drawImage(this.col, 0, 0, PW, PH); c.globalAlpha = 1; }
    } else c.drawImage(this.col, 0, 0, PW, PH);
    if (this.full >= 1 && this.def.live) { c.save(); this.def.live(c, view.still ? 0.6 : this.t); c.restore(); }
    c.restore();
    if (this.rub && !this.filled) {
      this.hint = Math.min(1, this.hint + 0.006); c.globalAlpha = this.hint * (0.8 + Math.sin(this.t * 3) * 0.2);
      inked(c, this.cells.size ? 'Keep coloring' : 'Rub the page to color it in', W / 2, H - view.sb - 40, 16, '#ffe9a8'); c.globalAlpha = 1;
    }
    if (this.title) { const a = clamp((this.t - 0.9) / 1.4, 0, 1); c.globalAlpha = a; inked(c, this.title[0], W / 2, view.st + H * 0.13, 40, '#f8f1e2'); c.globalAlpha = clamp((this.t - 2) / 1.2, 0, 1); inked(c, this.title[1], W / 2, view.st + H * 0.13 + 46, 13, '#ffd66e'); c.globalAlpha = 1; }
  }
}
