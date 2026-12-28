// Full-page illustrations. Some arrive in colour; the ones that matter arrive as outlines and you rub the colour in,
// and every bit of colour is another note of the tune.
import { game, setScene, transition } from './core.js';
import { view, canvas, Pencil, PAPER, INK, clamp, mix, stamp, put } from './gfx.js';
import * as K from './plate-kit.js';
import { say, wait, setTextBox, worldBox, inked } from './ui.js';
import { showPad, setDrag, dir } from './touch.js';
import { play, sfx, tuneNote, TUNE_NOTES, TUNE_SHORT } from './audio.js';
import { saveSettings } from './state.js';
import { fridayPlates } from './plates-friday.js';
import { weekendPlates } from './plates-weekend.js';

const steam = (c, x, y, t, col = '#fff6e6', n = 3) => { c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const k = (t * 0.22 + i / n) % 1; c.globalAlpha *= 1; c.save(); c.globalAlpha *= Math.sin(k * Math.PI) * 0.6; c.lineWidth = 2.4; c.beginPath(); for (let s = 0; s <= 8; s++) { const yy = y - k * 34 - s * 2.6, xx = x + (i - 1) * 5 + Math.sin(s * 0.8 + t * 1.8 + i) * 2.6; s ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore(); } };

const { PW, PH, s, b, disc, wash, sky, glow, vig, shadow, under, wall, planks, rug, pane, lamp, houseBig, avenue, water, grass, bush, fall, hills, flat, up, sm } = K;

export const PLATES = {
  ...fridayPlates(K), ...weekendPlates(K),
  tide: { name: 'Eleventide', draw(p) {
    sky(p, ['#1a1c46', '#2a2b66', '#4a3d86', '#7d538f', '#c86f80', '#f5a874'], 262, { moon: [150, 74, 20], n: 90 }); hills(p, 250, '#5a4680', 14);
    houseBig(p, 58, 262, 22, 24, '#6a5490', '#3c3670', [[0.38, 0.8, 1]]); houseBig(p, 122, 262, 22, 26, '#745a92', '#3c3670', [[0.38, 0.8, 1]]); bush(p, 90, 262, 9, ['#3f4a70', '#54587a']); bush(p, 112, 262, 8, ['#3f4a70', '#54587a']);
    grass(p, -4, 258, PW + 8, 166, '#4f5a7c'); houseBig(p, 26, 282, 38, 50, '#6d5a96', '#3c3670', [[0.12, 0.8, 1], [0.62, 0.8, 0]], { porch: 1 }); houseBig(p, 138, 280, 36, 48, '#7a5a8a', '#3c3670', [[0.14, 0.8, 1], [0.62, 0.8, 1]], { porch: 1 }); houseBig(p, -34, 322, 72, 96, '#5c5090', '#332e60', [[0.6, 0.84, 1]], { porch: 1 }); houseBig(p, 166, 318, 70, 100, '#665292', '#332e60', [[0.12, 0.84, 0]], { porch: 1 });
    avenue(p, 262); for (const [x, y, r] of [[10, 338, 15], [190, 336, 15], [48, 292, 8], [154, 290, 8]]) bush(p, x, y, r, ['#3f5a62', '#5a6f62', '#8a8a62']);
    for (const [x, y, z] of [[71, 272, 0.6], [129, 272, 0.6], [54, 290, 1.1], [146, 290, 1.1], [18, 334, 2.3], [182, 334, 2.3]]) { stamp(p, 'streetlamp', x, y, z, ''); glow(p, x, y - 47 * z, 46 * z, '#ffb455', 0.62); disc(p, x, y, 0.1, 0.1, '#ffc266', { edge: 0 }); } fall(p, 0, 330, PW, 80, 26); vig(p, 100, 230, 270, '#17123a', 0.5);
    shadow(p, [[82, 352], [102, 352], [106, 396], [76, 396]], 0.3); shadow(p, [[112, 354], [127, 354], [130, 380], [110, 380]], 0.25); stamp(p, 'me', 92, 352, 1.9, 'up0'); stamp(p, 'crouton', 120, 354, 1.8, 'back');
  }, live(c, t) { for (let i = 0; i < 6; i++) { const x = 22 + Math.sin(t * 1.1 + i * 2) * 15 + (i % 2) * 156, y = 204 + Math.cos(t * 1.7 + i) * 12; c.fillStyle = '#ffe9a8'; c.globalAlpha = 0.7; c.beginPath(); c.arc(x, y, 1, 0, 7); c.fill(); } c.globalAlpha = 1; } },

  screens: { name: 'The end of the street', draw(p) {
    b(p, -4, -4, PW + 8, 300, '#1c1838', { edge: 0 }); let r = 0; for (let y = 6; y < 282; y += 42) { for (let x = -18 - (r % 2) * 22; x < PW; x += 48) { const w = 45, h = 38, i = Math.floor(p.r() * 5), on = p.r() > 0.16, q = ['#7a5a80', '#5f7490', '#8a6048', '#5c7060', '#8a5a66'][i]; for (const e of [0.3, 0.6]) if (i % 2) p.line([[x + w * 0.5, y], [x + w * e * 1.4, y - 7]], '#8a84a4', 0.8); b(p, x, y, w, h, q, { angle: flat }); s(p, [[x + 4, y + 7], [x + 8, y + 4], [x + 26, y + 4], [x + 31, y + 7], [x + 31, y + 29], [x + 26, y + 32], [x + 8, y + 32], [x + 4, y + 29]], on ? '#a9c4ea' : '#2b2850', { smooth: true, angle: flat, len: 4, light: (u, v) => 1 - Math.hypot(u - 0.4, v - 0.4) * 0.8, glow: '#ffffff' });
      if (on && !p.bare) for (let k = 0; k < 44; k++) p.dot(x + 7 + p.r() * 21, y + 7 + p.r() * 22, 0.6 + p.r() * 0.4, p.r() < 0.45 ? '#3a3a6a' : '#fff'); if (on) glow(p, x + 18, y + 18, 26, '#8fb4ff', 0.3); disc(p, x + 38, y + 10, 2.4, 2.4, '#e6c08a', { edge: 0.6 }); disc(p, x + 38, y + 18, 2.4, 2.4, '#e6c08a', { edge: 0.6 }); for (let k = 0; k < 3; k++) p.line([[x + 35, y + 25 + k * 3], [x + 41, y + 25 + k * 3]], K.INK, 0.8); } r++; }
    b(p, -4, 284, PW + 8, 140, '#565090', { edge: 0, angle: flat, len: 12, light: (u, v, x, y) => 1 - Math.hypot(x - 100, (y - 290) * 1.3) / 170, glow: '#cfe0ff' }); p.line([[0, 284], [PW, 284]], K.INK, 1.4); for (let i = 0; i < 9; i++) p.line([[100 + (i - 4) * 24, 285], [100 + (i - 4) * 64, 420]], '#2a2750', 0.8, { alpha: 0.6 }); p.line(Array.from({ length: 30 }, (_, i) => [i * 7, 304 + Math.sin(i * 0.7) * 5 + i * 0.4]), '#1a1634', 2.2); p.line(Array.from({ length: 30 }, (_, i) => [i * 7, 296 + Math.sin(i * 0.5 + 2) * 6]), '#1a1634', 1.8);
    glow(p, 100, 250, 140, '#8fb0ff', 0.45); vig(p, 100, 260, 250, '#0f0c24', 0.75); shadow(p, [[88, 318], [112, 318], [134, 416], [66, 416]], 0.55); stamp(p, 'sis', 100, 318, 2.7, 'up0');
  }, live(c, t) { for (let i = 0; i < 9; i++) { const k = Math.floor(t * 5 + i * 3), r = (i * 2) % 6, q = (i * 3) % 4; c.globalAlpha = 0.12 + 0.14 * Math.abs(Math.sin(k * 4.7)); c.fillStyle = '#dfe9ff'; c.fillRect(-18 - (r % 2) * 22 + q * 48 + 6, 6 + r * 42 + 6, 24, 24); } c.globalAlpha = 1; } },

  sea: { name: 'Ten past five', notes: TUNE_SHORT, draw(p) {
    wall(p, 272, '#d18a4e', { at: [150, 150], r: 280, stripe: '#f2c07c', dot: '#fbe0a6', rail: 0 }); pane(p, 20, 42, 58, 66, { curtain: '#c9584a', moon: null });
    disc(p, 150, 46, 18, 18, '#c9853a'); disc(p, 150, 46, 14.6, 14.6, '#fbf3e0', { dens: 0.3 }); for (let i = 0; i < 12; i++) p.dot(150 + Math.sin(i * 0.5236) * 12, 46 - Math.cos(i * 0.5236) * 12, 0.8); p.line([[150, 46], [154.6, 53.6]], K.INK, 2.2); p.line([[150, 46], [156, 36.6]], K.INK, 1.5); p.dot(150, 46, 1.6, '#c9483f');
    b(p, 100, 78, 92, 4, '#8a5a3c', { angle: flat }); for (const [x, q, h] of [[106, '#5f86a8', 9], [118, '#fbf0dc', 12], [130, '#c9584a', 8], [172, '#d9a23a', 13], [183, '#6d9458', 10]]) { b(p, x - 4.4, 78 - h, 8.8, h, q, { edge: 0.8 }); if (h > 9) b(p, x - 3.4, 75.4 - h, 6.8, 2.8, '#7a5038', { edge: 0.6 }); else p.line([[x + 4, 78 - h * 0.7], [x + 7, 78 - h * 0.5], [x + 4, 78 - h * 0.25]], K.INK, 1); }
    planks(p, 272, '#a8694a', { at: [140, 300] }); b(p, 96, 178, 98, 102, '#f0e4ce', { angle: up }); b(p, 106, 208, 74, 56, '#4f4660', { angle: () => -0.9 }); b(p, 112, 214, 62, 38, '#e8894a', { light: (u, v) => 1 - Math.hypot(u - 0.5, v - 0.9) * 0.9 }); glow(p, 143, 244, 40, '#ff9a4a', 0.6); p.line([[108, 206], [178, 206]], '#b8c0d0', 3); b(p, 92, 166, 106, 13, '#d3c7b6', { angle: flat }); for (const x of [112, 126, 158, 172]) { disc(p, x, 192, 4, 4, '#e0604c', { edge: 0.8 }); p.line([[x, 192], [x, 189]], '#fff', 1); }
    for (const x of [154, 162, 170, 178]) s(p, [[x - 3, 166], [x, 157], [x + 3, 166]], '#ffb84a', { smooth: true, edge: 0.6, light: () => 1 }); s(p, [[151, 162], [149, 140], [186, 140], [184, 162]], '#5f8cb4', { angle: flat }); b(p, 146, 136, 43, 5, '#7fa8c8', { angle: flat }); p.line([[187, 146], [204, 142]], K.INK, 4.4); p.line([[154, 158], [152, 144]], '#dcecfa', 2, { alpha: 0.8 });
    under(p, 122, 294, 26); stamp(p, 'grandpa', 122, 292, 3.5, 'back'); // the flask is already on the table
    p.c.save(); p.c.translate(0, -24); b(p, 70, 334, 7, 76, '#8d5f42', { angle: up }); s(p, [[-4, 316], [84, 316], [92, 334], [-4, 334]], '#cf9a62', { angle: flat }); s(p, [[-4, 320], [-4, 296], [8, 292], [22, 300], [30, 320]], '#2fa79c', { smooth: true }); disc(p, 26, 303, 14, 12, '#efb88c', { edge: 0.9, dens: 0.4 }); s(p, [[10, 308], [9, 296], [13, 287], [18, 290], [24, 284], [28, 288], [35, 286], [36, 291], [42, 294], [37, 297], [33, 295], [27, 299], [23, 297], [18, 305], [16, 313]], '#6a4a66', { angle: (x) => 1.2 + x * 0.03 }); p.line([[29, 304], [32, 306], [35, 304]], K.INK, 1.1); p.line([[31, 311], [34, 311]], K.INK, 0.9); p.scribble(30, 307, 4, 2.4, '#e8795f', { alpha: 0.4 }); s(p, [[4, 322], [8, 313], [32, 313], [46, 316], [46, 322]], '#2a9186', { smooth: true });
    under(p, 172, 324, 16); stamp(p, 'crouton', 172, 324, 1.8, 'loaf'); b(p, 62, 286, 14, 34, '#c9483f', { angle: up }); for (const y of [294, 311]) p.line([[63, y], [75, y]], '#fbf3e0', 1.2); b(p, 64, 278, 10, 9, '#f3ead8', { edge: 0.8 }); p.c.restore();
    glow(p, 158, 150, 100, '#ffb455', 0.6); vig(p, 130, 200, 290, '#4a1f2a', 0.6);
  }, live(c, t) { steam(c, 167, 140, t); steam(c, 71, 250, t + 1, '#fff6e6', 2); } },

  mend: { name: 'Blue tape', notes: TUNE_SHORT, draw(p) {
    b(p, -4, -4, PW + 8, 258, '#8a5f48', { edge: 0, angle: up, len: 14, light: (u, v, x, y) => 0.95 - Math.hypot(x - 118, y - 120) / 190 }); for (let y = 12; y < 240; y += 13) for (let x = 7; x < PW; x += 13) p.dot(x, y, 1, '#3a2432');
    b(p, 26, 30, 8, 68, '#c08a58', { angle: up }); s(p, [[12, 20], [48, 22], [52, 28], [46, 38], [12, 38]], '#a3abbd'); p.line([[10, 18], [30, 14], [50, 18], [50, 42], [36, 42], [36, 98], [24, 98], [24, 42], [10, 42], [10, 18]], '#f3e6cc', 0.8, { alpha: 0.6 }); b(p, 59, 26, 7, 54, '#e0604c', { angle: up }); b(p, 61, 80, 3.4, 32, '#b9c0d0', { angle: up }); s(p, [[154, 28], [161, 25], [189, 76], [182, 80]], '#b9c0d0'); disc(p, 188, 84, 11, 11, '#b9c0d0'); disc(p, 188, 84, 5, 5, '#6a4438');
    b(p, -4, 132, 58, 5, '#a8713f', { angle: flat }); for (const [x, q] of [[6, '#8fc4b8'], [22, '#d9a23a'], [38, '#c9685a']]) { b(p, x, 115, 13, 17, q, { edge: 0.8 }); b(p, x - 0.6, 112, 14.2, 4, '#c9ced8', { edge: 0.7 }); for (let i = 0; i < 6; i++) p.line([[x + 2 + i * 1.7, 129], [x + 3 + i * 1.7, 122 - (i % 3) * 2]], '#5a4a5a', 0.7); }
    p.line([[118, 0], [118, 52]], K.INK, 2.4); s(p, [[90, 78], [104, 50], [132, 50], [146, 78]], '#3f8f7a', { angle: (x) => 1.57 + (118 - x) * 0.02 }); disc(p, 118, 78, 13, 6.4, '#fff3b8', { light: () => 1, edge: 0.7 }); glow(p, 118, 120, 150, '#ffbe5e', 0.7);
    b(p, -4, 250, PW + 8, 174, '#c98a54', { edge: 0, angle: flat, len: 15, light: (u, v, x, y) => 1 - Math.hypot(x - 112, y - 280) / 190 }); p.line([[-4, 250], [PW + 4, 250]], K.INK, 2.2); for (const y of [288, 330, 378]) p.line([[0, y], [70, y + 3], [PW, y - 2]], '#7a4f38', 1.2); for (let i = 0; i < 24; i++) p.line([[70 + p.r() * 60, 258 + p.r() * 120], [74 + p.r() * 60, 258 + p.r() * 120]].map((q, k, a) => k ? [a[0][0] + 3 + p.r() * 3, a[0][1] + p.j(1.5)] : q), '#ffe0a8', 0.9, { alpha: 0.6 });
    const band = [[56, 236], [60, 196], [100, 172], [140, 196], [144, 236]]; p.line(band, K.INK, 13); p.line(band, '#ea604a', 9); p.line(band.map(([x, y]) => [x, y - 2.4]), '#ffa58a', 2, { alpha: 0.7 });
    for (const x of [54, 146]) { disc(p, x, 250, 16, 23, '#ea604a'); disc(p, x + (x < 100 ? 4 : -4), 250, 8.6, 16.4, '#4b3a4a', { angle: up }); }
    p.line([[84, 180], [100, 172], [116, 180]], K.INK, 15); p.line([[84, 180], [100, 172], [116, 180]], '#5fb3e0', 13); p.line([[86, 176], [100, 169], [112, 174]], '#b4e2f8', 2, { alpha: 0.8 }); for (const [a, c] of [[[88, 172], [92, 184]], [[104, 167], [106, 181]]]) p.line([a, c], '#3f83b0', 1);
    const hand = (e) => { const x = (a) => 100 + e * a; s(p, [[x(74), 306], [x(60), 268], [x(42), 230], [x(26), 200], [x(20), 184], [x(27), 181], [x(38), 197], [x(38), 180], [x(46), 180], [x(54), 206], [x(76), 244], [x(92), 292]], '#e8b48e', { smooth: true, angle: () => 1.2 * e, dens: 0.6, light: (u, v) => 0.92 - v * 0.35 }); for (const q of [[[30, 192], [26, 184]], [[48, 216], [56, 226]], [[40, 188], [44, 188]], [[36, 212], [41, 219]]]) p.line(q.map(([a, y]) => [x(a), y]), '#a87a62', 1.1); s(p, [[x(66), 424], [x(60), 330], [x(50), 262], [x(78), 246], [x(112), 300], [x(112), 424]], '#8f6a48', { smooth: true, angle: () => 1.3 * e, light: (u, v) => 0.8 - v * 0.3 }); for (let i = 0; i < 22; i++) { const y = 282 + p.r() * 126, X = x(68 + p.r() * 34 + (y - 282) * 0.02); p.line([[X - 3, y], [X, y - 3], [X + 3, y]], '#5f4632', 1, { alpha: 0.6 }); } p.line([[x(52), 272], [x(82), 256]], '#5f4632', 1.4); }; hand(-1); hand(1);
    disc(p, 100, 356, 19, 19, '#5fb3e0', { angle: (x, y) => Math.atan2(y - 356, x - 100) + 1.57 }); disc(p, 100, 356, 9, 9, '#a86a42'); p.line([[118, 352], [136, 344], [148, 348]], K.INK, 7); p.line([[118, 352], [136, 344], [148, 348]], '#5fb3e0', 5); p.line([[66, 318], [92, 310]], INK, 6); p.line([[66, 318], [92, 310]], '#e0604c', 4.4); vig(p, 108, 190, 270, '#2a1230', 0.6);
  }, live(c, t) { for (let i = 0; i < 14; i++) { const k = (t * 0.05 + i * 0.37) % 1; c.globalAlpha = Math.sin(k * Math.PI) * 0.6; c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(60 + ((i * 37) % 120) + Math.sin(t * 0.7 + i) * 6, 90 + k * 150, 0.9, 0, 7); c.fill(); } c.globalAlpha = 1; } },

  shadows: { name: 'Four shadows', draw(p) {
    sky(p, ['#191b46', '#2a2a66', '#463c82', '#7a5590'], 214); hills(p, 206, '#3f3a70', 12); houseBig(p, -14, 220, 62, 80, '#5a5090', '#332e60', [[0.56, 0.84, 0]], { porch: 1 }); houseBig(p, 150, 220, 64, 76, '#665292', '#332e60', [[0.14, 0.84, 1]], { porch: 1 }); for (const [x, r] of [[56, 9], [70, 7], [134, 8], [146, 10]]) bush(p, x, 220, r, ['#34406a', '#44507a', '#5a5a86']);
    for (let x = -4; x < PW; x += 7) if (Math.abs(x - 98) > 22) { b(p, x, 209, 4.4, 13, '#a79fc4', { angle: up, edge: 0.6 }); } p.line([[-4, 214], [76, 214]], '#8a82ac', 1.4); p.line([[122, 214], [204, 214]], '#8a82ac', 1.4);
    b(p, -4, 220, PW + 8, 204, '#8f87b0', { edge: 0, angle: flat, len: 12, light: (u, v, x, y) => 1.02 - Math.hypot(x - 100, (y - 236) * 0.9) / 190, glow: '#ffdf9a' }); for (let y = 232, h = 12; y < PH; y += h, h *= 1.3) { p.line([[-4, y], [204, y]], '#4a4470', 0.9); for (let x = (y * 7 % 40) - 20; x < PW; x += 30 + h) p.line([[x, y], [x + (x - 100) * h * 0.007, y + h]], '#4a4470', 0.8); }
    stamp(p, 'streetlamp', 100, 218, 2.5, 'nap'); glow(p, 100, 100, 140, '#ffb455', 0.75); glow(p, 100, 262, 130, '#ffb455', 0.4); fall(p, 0, 300, PW, 110, 16);
    // Three of them walk home. Count again on the ground.
    const long = (x0, x1, w, h, head) => shadow(p, [[x0 - w, 262], [x0 + w, 262], [x1 + w * 1.7, 262 + h], [x1 + head, 262 + h + head * 1.4], [x1, 262 + h + head * 2.3], [x1 - head, 262 + h + head * 1.4], [x1 - w * 1.7, 262 + h]], 0.66);
    long(66, 38, 5, 62, 8); long(94, 86, 7, 84, 10); long(118, 118, 5, 26, 7); long(140, 158, 8, 88, 11); shadow(p, [[142, 366], [146, 358], [160, 354], [172, 360], [184, 370]], 0.66); vig(p, 100, 220, 260, '#17123a', 0.55);
    stamp(p, 'sis', 66, 264, 1.7, 'down0'); stamp(p, 'me', 94, 264, 1.8, 'down0'); stamp(p, 'crouton', 120, 265, 1.6, 'sit');
  }, live(c, t) { for (let i = 0; i < 5; i++) { const a = t * (0.9 + i * 0.13) + i * 1.3; c.fillStyle = '#ffe9a8'; c.globalAlpha = 0.8; c.beginPath(); c.arc(100 + Math.cos(a) * (18 + i * 5), 98 + Math.sin(a * 1.3) * 13, 1.1, 0, 7); c.fill(); } c.globalAlpha = 1; } },

  'end-good': { name: 'The Good Quiet', draw(p) {
    wall(p, 280, '#c98570', { at: [168, 150], r: 260, stripe: '#f0c49a', dot: '#ffe0b0' }); pane(p, 62, 44, 74, 78, { moon: [116, 66, 7], curtain: '#5f8f8a' }); b(p, 17, 67, 32, 28, '#d9ae58'); b(p, 21, 71, 24, 20, '#bcd9e4', { edge: 0.7 }); disc(p, 42, 73, 4, 3.4, '#e8a27c', { edge: 0.6 }); for (const [x, h, q] of [[26, 9, '#5c8a6a'], [31, 8, '#a884d6'], [35.6, 6, '#2fa79c'], [39.6, 4, '#f7c63c']]) { p.line([[x, 90], [x, 92 - h]], q, 2.4); p.dot(x, 90 - h, 1.4, '#efb88c'); }
    planks(p, 278, '#a8694a', { at: [120, 320] }); rug(p, 100, 358, 98, 36, ['#4a7f92', '#e0b85c', '#b0564f', '#4a7f92', '#e0b85c', '#b0564f']); lamp(p, 180, 290, 1);
    under(p, 100, 300, 96); s(p, [[12, 250], [16, 198], [30, 188], [100, 184], [168, 188], [182, 198], [186, 250], [186, 298], [12, 298]], '#b0524c', { smooth: true, angle: (x) => 1.5 + Math.sin(x * 0.06) * 0.14, light: (u, v) => 0.5 + u * 0.35 - v * 0.2 }); for (const x of [62, 100, 138]) { p.line([[x, 190], [x + 1, 246]], '#7d3833', 0.9); p.dot(x, 216, 1.6, '#7d3833'); } b(p, 26, 250, 74, 36, '#cc6a5c', { angle: flat, light: (u, v) => 0.9 - v * 0.4 }); b(p, 100, 253, 74, 33, '#cc6a5c', { angle: flat, light: (u, v) => 0.95 - v * 0.4 }); for (const x of [13, 187]) { disc(p, x, 268, 14, 30, '#b9584f', { angle: up }); disc(p, x, 250, 11, 9, '#cc6a5c'); }
    disc(p, 128, 262, 13, 4.4, '#a8483f', { edge: 0.6 }); // the older dent, kept free
    stamp(p, 'me', 84, 288, 2.7, 'down0'); stamp(p, 'sis', 50, 290, 2.3, ''); const quilt = [[24, 300], [30, 266], [66, 256], [106, 266], [114, 300]]; s(p, quilt, '#5b86cc', { smooth: true, angle: () => 1.4 }); p.c.save(); p.c.clip(p.path(quilt, {})); for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) b(p, 26 + x * 11, 258 + y * 11, 10.4, 10.4, ['#f0e2c4', '#e0a44a', '#c9685a', '#6d9a72'][(x * 3 + y) % 4], { edge: 0.5 }); p.c.restore(); p.line([[26, 298], [68, 300], [112, 298]], '#3f63a8', 1.4);
    stamp(p, 'crouton', 159, 276, 1.8, 'loaf'); for (const x of [51, 86]) { b(p, x - 6, 260, 12, 13, '#fbf0dc'); p.line([[x - 6, 264], [x + 6, 264]], '#4f78c4', 1.8); for (const e of [-1, 1]) p.oval(x + e * 6.4, 269, 3, 2.7, '#e6b08c', { ew: 0.9 }); } vig(p, 120, 210, 270, '#3a1530', 0.6);
  }, live(c, t) { steam(c, 51, 256, t, '#fff6e6', 2); steam(c, 86, 256, t + 1.7, '#fff6e6', 2); } },

  'end-empty': { name: 'The Other Kind', draw(p) {
    wall(p, 332, '#4c4f80', { at: [150, 220], r: 210, stripe: '#6a6fa4', dot: '#7a7fb4' }); planks(p, 330, '#4a4468', { at: [120, 340], r: 180 }); b(p, 20, 60, 30, 24, '#5f5a80'); b(p, 24, 64, 22, 16, '#7f86ac', { edge: 0.6 }); b(p, 62, 48, 22, 28, '#5f5a80'); b(p, 66, 52, 14, 20, '#7f86ac', { edge: 0.6 });
    b(p, 113, 106, 80, 226, '#7a5a60', { angle: up }); b(p, 122, 116, 62, 216, '#ffd486', { angle: up, len: 14, light: (u, v) => 1.05 - Math.abs(u - 0.5) * 0.5 - v * 0.15, glow: '#fffbe6' }); if (!p.bare) { const c = p.c; c.save(); c.globalAlpha = 0.6; c.fillStyle = '#ffd486'; c.fill(p.path([[122, 332], [184, 332], [150, 424], [22, 424]], sm)); c.restore(); }
    // Only the edges of him
    const c = p.c; c.save(); c.setLineDash([4, 4]); c.strokeStyle = '#a07a50'; c.lineWidth = 2; c.globalAlpha = 0.95; c.beginPath(); c.ellipse(153, 196, 14, 16, 0, 0, 7); c.moveTo(134, 330); c.lineTo(130, 246); c.quadraticCurveTo(132, 222, 146, 219); c.moveTo(172, 330); c.lineTo(176, 246); c.quadraticCurveTo(174, 222, 160, 219); c.moveTo(136, 192); c.lineTo(172, 190); c.stroke(); c.restore();
    for (let i = 5; i >= 0; i--) { const y = 420 - i * 32, w = 104 - i * 9; b(p, -4, y - 32, w + 4, 34, '#5a5078', { angle: up, light: (u, v) => 0.2 + u * 0.5 }); b(p, -4, y - 34, w + 7, 7, '#8a6f86', { angle: flat, light: (u) => 0.25 + u * 0.7 }); } for (let i = 0; i < 6; i++) p.line([[98 - i * 9, 386 - i * 32], [98 - i * 9, 330 - i * 32]], '#8a6a5a', 3); 
    under(p, 34, 294, 14); stamp(p, 'me', 34, 293, 2.7, 'side0'); stamp(p, 'crouton', 58, 326, 1.8, 'back'); p.line([[110, 368], [56, 176]], K.INK, 8); p.line([[110, 368], [56, 176]], '#a87a5a', 5.4); b(p, 104, 362, 13, 62, '#7d5a50', { angle: up }); b(p, 101, 358, 19, 6, '#a87a5a', { angle: flat }); disc(p, 110.5, 351, 8, 7.4, '#a87a5a'); glow(p, 153, 230, 130, '#ffb85a', 0.45); vig(p, 130, 240, 260, '#0f1030', 0.7);
  }, live(c, t) { c.globalAlpha = 0.05 + 0.05 * Math.sin(t * 1.3); c.fillStyle = '#ffe9b0'; c.fillRect(122, 118, 62, 212); c.globalAlpha = 1; } },

  'end-long': { name: 'The Long Night', draw(p) {
    wall(p, 318, '#363a66', { at: [100, 180], r: 230, stripe: '#4a4f80', dot: '#565c90' }); planks(p, 316, '#34304e', { at: [100, 330], r: 170 }); b(p, 48, 50, 104, 268, '#4f3f56', { angle: up, light: (u, v) => 0.5 - Math.abs(u - 0.5) * 0.4 }); b(p, 58, 60, 84, 258, '#5f4656', { angle: up, light: (u, v) => 0.66 - v * 0.4 });
    for (const x of [68, 104]) { b(p, x - 2, 72, 32, 74, '#7a5f6a', { angle: up }); b(p, x, 74, 28, 70, '#7f9ad0', { angle: up, light: (u, v) => 0.9 - v * 0.4, glow: '#e6f0ff' }); for (let i = 0; i < 9; i++) p.line([[x + 3 + p.r() * 22, 78 + p.r() * 50], [x + 2 + p.r() * 22, 92 + p.r() * 46]].map((q, k, a) => k ? [a[0][0] - 1, a[0][1] + 6 + p.r() * 6] : q), '#dbe8ff', 0.8, { alpha: 0.6 }); } b(p, 68, 160, 64, 68, '#553e4e', { angle: up, light: () => 0.45 }); b(p, 68, 236, 64, 66, '#553e4e', { angle: up, light: () => 0.35 }); disc(p, 130, 231, 4.4, 4.4, '#c9a45a');
    if (!p.bare) { const c = p.c, g = c.createLinearGradient(0, 140, 0, 420); g.addColorStop(0, '#a9c4ff66'); g.addColorStop(1, '#a9c4ff10'); c.fillStyle = g; for (const [a, d, e, f2] of [[68, 96, 78, 6], [104, 132, 194, 122]]) { c.beginPath(); c.moveTo(a, 144); c.lineTo(d, 144); c.lineTo(e, 420); c.lineTo(f2, 420); c.fill(); } }
    under(p, 100, 346, 40, 0.5); s(p, [[74, 338], [78, 296], [90, 282], [110, 282], [122, 296], [126, 338]], '#2a9186', { smooth: true }); s(p, [[70, 346], [74, 312], [90, 302], [99, 312], [99, 346]], '#4a62a8', { smooth: true, angle: up }); s(p, [[130, 346], [126, 312], [110, 302], [101, 312], [101, 346]], '#4a62a8', { smooth: true, angle: up }); for (const [w, q] of [[12, K.INK], [9.6, '#2a9186']]) p.line([[76, 308], [88, 296], [100, 292], [112, 296], [124, 308]], q, w); for (const x of [87, 114]) disc(p, x, 347, 11, 4.6, '#e6e0d6'); for (const x of [78, 122]) disc(p, x, 289, 5, 7, '#c9584a');
    s(p, [[78, 290], [73, 280], [74, 266], [70, 260], [78, 257], [82, 247], [92, 248], [97, 239], [105, 246], [115, 244], [119, 253], [127, 256], [125, 264], [128, 274], [122, 288], [114, 297], [107, 293], [101, 300], [94, 293], [86, 297]], '#6d5068', { angle: (x) => 1.57 + (x - 100) * 0.03, light: (u, v) => 0.9 - v * 0.35, len: 9 }); for (const q of [[[98, 248], [90, 256], [84, 270]], [[104, 250], [112, 260], [116, 274]], [[95, 262], [92, 276], [94, 288]], [[106, 268], [107, 280], [104, 290]]]) p.line(q, '#4a3450', 0.9);
    s(p, [[142, 370], [146, 358], [160, 354], [172, 360], [184, 368], [172, 372]], '#8a6f52', { smooth: true }); p.line([[147, 366], [172, 367]], '#5a4636', 1); stamp(p, 'crouton', 38, 372, 2.1, 'loaf'); vig(p, 100, 230, 250, '#090a1e', 0.75); // his cap, on the floor
  }, live(c, t) { c.strokeStyle = '#8fa4cc'; c.lineWidth = 0.7; for (let i = 0; i < 12; i++) { const k = (t * 0.5 + i * 0.27) % 1, x = 70 + (i * 23) % 60; if (x > 94 && x < 104) continue; c.globalAlpha = 0.4; c.beginPath(); c.moveTo(x, 76 + k * 60); c.lineTo(x - 1.5, 83 + k * 60); c.stroke(); } c.globalAlpha = 1; } },

  'end-eleven': { name: 'All of us, squinting', notes: TUNE_NOTES, draw(p) {
    sky(p, ['#5fa8d4', '#8cc4dc', '#b9dcdc', '#f3e6c0'], 178); disc(p, 158, 44, 17, 17, '#ffdf7a', { light: () => 0.95, angle: (x, y) => Math.atan2(y - 44, x - 158) + 1.57 }); for (let i = 0; i < 16; i++) { const a = i * 0.3927; p.line([[158 + Math.cos(a) * 21, 44 + Math.sin(a) * 21], [158 + Math.cos(a) * (26 + i % 2 * 5), 44 + Math.sin(a) * (26 + i % 2 * 5)]], '#ffdf7a', 2); } glow(p, 158, 44, 90, '#ffe9a0', 0.4);
    hills(p, 172, '#7fa89a', 9, 2); water(p, 176, 58, '#3f93ae', '#f3fbf4'); s(p, [[112, 176], [112, 142], [138, 172]], '#fffaf0', { angle: up }); s(p, [[109, 174], [109, 150], [94, 172]], '#e9604c', { angle: up }); s(p, [[92, 175], [132, 175], [125, 185], [100, 185]], '#c9483f', { angle: flat }); b(p, 14, 196, 40, 4, '#9a6f4c', { angle: flat }); for (const x of [18, 34, 48]) b(p, x, 198, 3, 14, '#7a5038', { edge: 0.7 });
    s(p, [[-4, 232], [60, 227], [130, 233], [204, 228], [204, 424], [-4, 424]], '#f0cb86', { edge: 0, angle: (x, y) => -0.1 + Math.sin(y * 0.08) * 0.25, len: 8, light: (u, v, x, y) => 0.86 - v * 0.35 + Math.sin(x * 0.05 + y * 0.09) * 0.12 }); for (const [y, w] of [[230, 3.4], [235, 1.4]]) p.line([[-4, y + 2], [60, y - 3], [130, y + 3], [204, y - 1]], '#ffffff', w, { alpha: 0.9 }); for (let i = 0; i < 90; i++) p.dot(p.r() * PW, 244 + p.r() * 172, 0.7, '#b98f58'); for (const [x, y, q] of [[20, 268, '#f48a7a'], [186, 372, '#fff6e6'], [70, 384, '#f0b0a0']]) { s(p, [[x - 5, y + 2], [x - 4, y - 3], [x, y - 5], [x + 4, y - 3], [x + 5, y + 2]], q, { smooth: true }); for (const k of [-2, 0, 2]) p.line([[x, y + 2], [x + k, y - 3]], '#a86a5a', 0.6); }
    s(p, [[172, 250], [160, 236], [176, 226], [194, 228], [208, 244]], '#e9604c', { smooth: true, angle: up }); for (const x of [170, 184]) s(p, [[184, 226], [x - 3, 242], [x + 5, 242]], '#fff3dc', { edge: 0.5, angle: up }); p.line([[184, 226], [188, 300]], '#8a5a3c', 2.4);
    for (const [x, y, w] of [[44, 318, 20], [82, 318, 20], [136, 322, 22], [102, 344, 15], [164, 344, 14], [132, 354, 11]]) shadow(p, [[x - w * 0.8, y - 2], [x + w * 0.7, y - 2], [x - w * 0.6, y + w * 0.9], [x - w * 2, y + w * 0.9]], 0.22);
    const big = (x, y, z, coat, hair, skirt) => { stamp(p, 'blank0', x, y, z, [coat, hair, skirt].join()); };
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
  get calm() { return !this.rub || this.filled; }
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
