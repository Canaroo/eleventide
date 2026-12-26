// The full-page drawings of Saturday, Sunday and the last Tuesday.
import { INK, mix, stamp } from './gfx.js';

export const weekendPlates = ({ wash, sky, glow, shadow, houseBig, PW, PH }) => ({
  letters: { name: 'A comma short', draw(p) {
    sky(p, ['#e8b48a', '#e0a08a', '#c88f9a', '#a884a8'], 300); p.rect(-6, 296, 212, 130, '#b9b2bc', { gap: 3 }); p.rect(10, 60, 180, 240, '#c98a94', { gap: 2.6 }); p.rect(26, 214, 58, 86, '#7a4a56'); p.rect(116, 214, 58, 86, '#7a4a56'); p.poly([[-2, 110], [202, 110], [190, 190], [10, 190]], '#fff1c0', { gap: 3, shade: 0.06 });
    for (let x = 4; x < 200; x += 12) { p.oval(x, 108, 3, 3, '#ffcf4a', { shade: 0 }); p.oval(12 + x * 0.89, 192, 3, 3, '#ffcf4a', { shade: 0 }); } for (const y of [134, 160]) p.line([[12, y + 8], [188, y + 8]], '#c9b98a', 1); glow(p, 100, 150, 120, '#ffd982', 0.4);
    for (const x of [122, 150]) p.line([[x, 330], [x + (x < 130 ? 6 : -6), 176]], '#8d6a4c', 4); for (let y = 196; y < 326; y += 18) p.line([[122, y], [148, y]], '#8d6a4c', 3); stamp(p, 'folk', 136, 244, 2.5, 'dell:up0'); stamp(p, 'me', 72, 352, 2.6, 'up0'); stamp(p, 'crouton', 38, 354, 2, 'back');
    p.rect(150, 322, 44, 24, '#a87a5a'); for (const [x, y, t] of [[156, 308, 'E'], [166, 304, '4'], [178, 309, 'E'], [186, 306, 'L']]) { p.rect(x - 5, y, 10, 16, '#fffdf2', { shade: 0.05 }); p.text(t, x, y + 1, '#c9483f', 13); }
  } },

  knot: { name: 'The banister', notes: 18, draw(p) {
    wash(p, 0, 0, PW, PH, '#d9a986'); for (let x = 8; x < PW; x += 18) p.line([[x, 0], [x, 330]], '#f0cfa8', 2, { alpha: 0.5 }); p.rect(20, 40, 46, 56, '#fffaf0', { gap: 2.4 }); p.rect(25, 45, 36, 38, '#9fc4d4'); p.oval(55, 50, 5, 4, '#e6b08c'); // his thumb, as usual
    for (let i = 0; i < 7; i++) { const y = 420 - i * 38; p.poly([[60 + i * 24, y], [210, y], [210, y - 38], [60 + i * 24, y - 38]], i % 2 ? '#a87a5a' : '#b98a66', { gap: 2.6 }); }
    p.line([[40, 420], [196, 162]], '#6d4a34', 12); for (let i = 0; i < 6; i++) { const x = 56 + i * 24, y = 394 - i * 40; p.line([[x, y], [x, y + 58]], '#8d6a4c', 5); } p.rect(24, 296, 22, 130, '#6d4a34', { gap: 2 }); p.oval(35, 288, 14, 13, '#8d6a4c');
    p.shape([[25, 306], [45, 306], [47, 318], [24, 318]], '#c9483f'); p.poly([[29, 317], [42, 317], [47, 384], [36, 398], [25, 384]], '#c9483f', { gap: 2 }); for (let i = 0; i < 4; i++) p.line([[27, 332 + i * 15], [45, 325 + i * 15]], '#f3d38a', 2);
    stamp(p, 'grandpa', 126, 290, 3.1, 'face'); p.line([[104, 226], [66, 262], [48, 300]], '#8a6a4a', 13); stamp(p, 'me', 84, 318, 1.9, 'down0'); p.oval(46, 306, 8, 7, '#e6b08c'); glow(p, 120, 170, 130, '#ffe0a0', 0.4);
  } },

  doorway: { name: 'As far as the door', draw(p) {
    wash(p, 0, 0, PW, 318, '#5d4f68'); for (let x = 6; x < PW; x += 14) p.line([[x, 0], [x, 316]], '#6d5f7a', 2, { alpha: 0.7 }); wash(p, 0, 316, PW, 104, '#6f4a5a', { angle: 0.02 });
    p.poly([[62, 318], [62, 96], [150, 96], [150, 318]], '#ffe2a6', { gap: 3, shade: 0 }); p.line([[59, 320], [59, 92], [153, 92], [153, 320]], '#f3ead8', 7, { smooth: false }); p.poly([[62, 318], [150, 318], [192, 420], [20, 420]], '#d9a87a', { gap: 3, edge: null, shade: 0 });
    for (const [x, s] of [[82, 1.5], [130, 1.7]]) stamp(p, 'flowers', x, 268, s, ''); stamp(p, 'flowers', 106, 252, 1.3, '#d9b98a'); stamp(p, 'streetlamp', 106, 246, 1.5, 'nap'); glow(p, 106, 180, 120, '#ffdf9a', 0.55);
    shadow(p, [[92, 352], [116, 352], [130, 420], [78, 420]], 0.35); stamp(p, 'me', 104, 356, 2.9, 'up0'); stamp(p, 'folk', 142, 354, 2.8, 'mom:up0');
  }, live(c, t) { for (let i = 0; i < 12; i++) { const k = (t * 0.04 + i * 0.29) % 1; c.globalAlpha = Math.sin(k * Math.PI) * 0.6; c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(70 + (i * 31) % 74, 300 - k * 190, 1, 0, 7); c.fill(); } c.globalAlpha = 1; } },

  step: { name: 'Fresh air', draw(p) {
    sky(p, ['#a9c6d4', '#c6d4d0', '#ecdcb8', '#f3cfa6'], 240); p.rect(-6, 236, 212, 190, '#a9ad88', { gap: 3 }); p.rect(24, 20, 152, 250, '#f3eee2', { gap: 2.8 }); for (let y = 34; y < 266; y += 13) p.line([[26, y], [174, y]], '#cfc8b8', 0.9); p.rect(76, 92, 50, 178, '#4f6a7a', { gap: 2.2 }); p.rect(84, 104, 34, 54, '#ffe2a6', { shade: 0.05 }); p.oval(118, 190, 3, 3, '#d9b266'); for (const x of [36, 140]) p.rect(x, 104, 26, 50, '#cfe0e6');
    for (let i = 0; i < 3; i++) p.rect(48 - i * 12, 268 + i * 22, 104 + i * 24, 23, mix('#cfc8c4', INK, i * 0.05), { gap: 2.4 }); stamp(p, 'me', 82, 306, 2.7, 'down0'); stamp(p, 'folk', 126, 306, 2.7, 'tess:sit'); stamp(p, 'crouton', 54, 336, 2.2, 'loaf'); for (const [x, c] of [[8, '#6a7f9a'], [160, '#a85a4a']]) stamp(p, 'oldcar', x + 14, 374, 1.7, c);
  }, live(c, t) { for (let i = 0; i < 6; i++) { const k = (t * 0.06 + i * 0.17) % 1; c.save(); c.translate((i * 41 + t * 7) % 210, k * 420); c.rotate(t + i); c.fillStyle = ['#e8a13a', '#d8705a', '#c9b04a'][i % 3]; c.beginPath(); c.ellipse(0, 0, 4, 2.2, 0, 0, 7); c.fill(); c.restore(); } } },

  after: { name: 'The rest of the tape', notes: 23, draw(p) {
    wash(p, 0, 0, PW, 280, '#e6c08a'); for (let x = 10; x < PW; x += 17) p.line([[x, 0], [x, 190]], '#f7dfae', 2.2, { alpha: 0.6 }); p.rect(46, 34, 108, 104, '#bfdfe8', { gap: 2.6 }); p.oval(128, 62, 12, 12, '#fff1b0', { shade: 0 }); p.shape([[46, 138], [46, 112], [84, 102], [120, 110], [154, 104], [154, 138]], '#9fbf8a'); p.poly([[92, 138], [100, 108], [106, 108], [118, 138]], '#c9c2c8', { edge: null }); stamp(p, 'me', 103, 116, 0.42, 'up0');
    p.line([[100, 34], [100, 138]], '#fffaf0', 4); p.line([[44, 32], [156, 32], [156, 140], [44, 140], [44, 32]], '#fffaf0', 5, { smooth: false }); for (const s of [0, 1]) p.shape(s ? [[156, 26], [176, 26], [170, 120], [158, 60]] : [[44, 26], [24, 26], [30, 120], [42, 60]], '#e0604c', { gap: 2 }); glow(p, 128, 70, 120, '#fff1b0', 0.5);
    p.rect(-4, 214, 210, 90, '#f3ead8', { gap: 2.8 }); p.rect(-4, 204, 210, 14, '#c08a58'); p.rect(60, 196, 74, 12, '#b8c0d0'); p.line([[120, 204], [120, 176], [100, 176], [100, 188]], '#8a94a8', 4); for (const x of [20, 170]) p.rect(x - 16, 230, 34, 60, '#fbf6ea'); wash(p, 0, 302, PW, 120, '#b9815a', { angle: 0.02 });
    p.oval(172, 206, 1, 1, null); stamp(p, 'lunch', 166, 206, 2.1); p.oval(28, 194, 9, 11, '#ffd66e'); p.rect(140, 196, 10, 10, '#4a7f8c'); stamp(p, 'grandpa', 92, 330, 3.7, 'back'); stamp(p, 'crouton', 152, 344, 2.3, 'back');
  }, live(c, t) { c.strokeStyle = '#fffaf0'; for (let i = 0; i < 5; i++) { const k = (t * 0.16 + i * 0.2) % 1; c.globalAlpha = (1 - k) * 0.8; c.lineWidth = 1; c.beginPath(); c.arc(74 + i * 12 + Math.sin(t + i) * 4, 194 - k * 60, 2 + (i % 3), 0, 7); c.stroke(); } c.globalAlpha = 1; } },

  porchtwo: { name: 'Four in the morning', draw(p) {
    sky(p, ['#1d2148', '#2f3266', '#54508a', '#8f6f98', '#d99a8a'], 270); for (let i = 0; i < 60; i++) p.dot(p.r() * PW, p.r() * 120, 0.4 + p.r(), '#fff3c8'); p.poly([[-4, 424], [-4, 262], [204, 262], [204, 424]], '#4f5a78', { gap: 3 }); houseBig(p, 128, 276, 60, 76, '#5a5288', '#3a3566', [[0.3, 0.8, 1]]); houseBig(p, -10, 270, 48, 60, '#544c80', '#3a3566', [[0.4, 0.8, 0]]);
    p.rect(-6, 296, 212, 14, '#d9c9b0'); p.rect(-6, 308, 212, 118, '#8d6f7a', { gap: 2.6 }); for (const x of [10, 188]) p.rect(x - 5, 60, 10, 240, '#e6dccb'); p.rect(-6, 44, 212, 20, '#6a5478'); p.oval(100, 72, 6, 8, '#fff6c8', { shade: 0 }); glow(p, 100, 80, 150, '#ffcf73', 0.75);
    stamp(p, 'folk', 70, 316, 3, 'glads:up0'); stamp(p, 'me', 124, 316, 2.8, 'up0'); stamp(p, 'flamingo', 170, 306, 1.7); stamp(p, 'crouton', 98, 326, 2, 'back');
  }, live(c, t) { for (let i = 0; i < 4; i++) { const a = t * (1.2 + i * 0.3) + i * 2; c.fillStyle = '#fff3c8'; c.globalAlpha = 0.85; c.beginPath(); c.arc(100 + Math.cos(a) * (12 + i * 5), 76 + Math.sin(a * 1.4) * 12, 1.1, 0, 7); c.fill(); } c.globalAlpha = 1; } },

  hum: { name: 'Everybody has most of it', notes: 26, draw(p) {
    wash(p, 0, 228, PW, 192, '#a87a5a', { angle: 0.02 }); wash(p, 0, 0, PW, 236, '#efdcb8'); for (const x of [16, 122]) { p.shape([[x, 176], [x, 74], [x + 31, 40], [x + 62, 74], [x + 62, 176]], '#bfe0ea', { gap: 2.6 }); p.line([[x + 31, 40], [x + 31, 176]], '#fffaf0', 4); p.line([[x, 112], [x + 62, 112]], '#fffaf0', 4); p.oval(x + 18, 92, 9, 9, '#ffe08a', { shade: 0.05 }); p.oval(x + 45, 138, 9, 9, '#ff9ab0', { shade: 0.05 }); } glow(p, 100, 110, 150, '#fff1b0', 0.5);
    p.poly([[78, 420], [92, 214], [108, 214], [124, 420]], '#c9685a', { gap: 2.4 }); p.rect(76, 190, 48, 26, '#a87a5a'); p.shape([[88, 191], [91, 181], [104, 178], [112, 184], [118, 190]], '#6f5a46');
    const w = ['mom', 'dad', 'rena', 'ray', 'tess', 'hal', 'eds', 'aed', 'bev', 'pruitt', 'okafor', 'opal', 'dell', 'wayne', 'theo', 'june', 'marcus', 'dev', 'finn', 'pim', 'margie', 'glads']; let k = 0;
    for (let r = 0; r < 5; r++) { const s = 1.05 + r * 0.3, y = 236 + r * 36; for (const side of [0, 1]) for (let i = 0; i < (r < 3 ? 3 : 2); i++) { const x = side ? 124 + r * 5 + i * 25 * s * 0.92 : 76 - r * 5 - i * 25 * s * 0.92, id = w[k++ % w.length]; stamp(p, 'folk', x, y, s, id + ':up0'); } for (const side of [0, 1]) p.rect(side ? 112 + r * 5 : -6, y - 8 * s, 94, 13 * s, '#9a6a48', { gap: 2.2 }); }
    stamp(p, 'me', 74, 400, 2.9, 'up0'); stamp(p, 'sis', 126, 402, 2.7, 'up0');
  }, live(c, t) { for (let i = 0; i < 9; i++) { const k = (t * 0.05 + i * 0.11) % 1; c.globalAlpha = Math.sin(k * Math.PI) * 0.7; c.fillStyle = '#fffbe0'; c.beginPath(); c.arc((i * 47) % 200 + Math.sin(t + i) * 8, 300 - k * 250, 1.5, 0, 7); c.fill(); } c.globalAlpha = 1; } },

  wash: { name: 'The washing-up', notes: 23, draw(p) {
    wash(p, 0, 0, PW, 240, '#a9cbc4'); for (let y = 0; y < 236; y += 20) p.line([[0, y], [PW, y]], '#cfe6dc', 1.4); for (let r = 0; r < 12; r++) for (let x = (r % 2) * 14; x < PW; x += 28) p.line([[x, r * 20], [x, r * 20 + 20]], '#cfe6dc', 1.2); p.rect(66, 30, 68, 70, '#f7dfae', { gap: 2.4 }); p.line([[100, 30], [100, 100]], '#fffaf0', 4); p.line([[64, 28], [136, 28], [136, 102], [64, 102], [64, 28]], '#fffaf0', 5, { smooth: false }); glow(p, 100, 70, 120, '#ffe9a0', 0.5);
    p.rect(-4, 214, 210, 96, '#e6dccb', { gap: 2.8 }); p.rect(-4, 204, 210, 14, '#8a94a8'); p.rect(52, 194, 84, 14, '#b8c0d0'); for (let i = 0; i < 9; i++) p.oval(58 + i * 9, 192 - (i % 3) * 3, 6, 5, '#fffaf0', { shade: 0.05, ew: 0.6 }); for (let i = 0; i < 8; i++) p.oval(18, 200 - i * 6, 14, 4, ['#5b83c9', '#fbf6ea', '#c9685a'][i % 3]); for (let i = 0; i < 4; i++) p.oval(156 + i * 9, 190, 4, 13, ['#fbf6ea', '#5b83c9'][i % 2]); wash(p, 0, 308, PW, 114, '#c98f6a', { angle: 0.02 });
    p.line([[182, 110], [182, 128]], INK, 3); p.shape([[166, 140], [170, 128], [184, 122], [196, 130], [200, 142]], '#6f5a46'); stamp(p, 'me', 88, 330, 3.7, 'up0'); stamp(p, 'sis', 142, 332, 3.4, 'up0'); stamp(p, 'crouton', 36, 340, 2.4, 'loaf');
  }, live(c, t) { c.strokeStyle = '#fffaf0'; for (let i = 0; i < 6; i++) { const k = (t * 0.14 + i * 0.17) % 1; c.globalAlpha = (1 - k) * 0.85; c.lineWidth = 1; c.beginPath(); c.arc(64 + i * 12 + Math.sin(t + i) * 5, 188 - k * 80, 2 + (i % 3), 0, 7); c.stroke(); } c.globalAlpha = 1; } },

  mindhow: { name: 'Seven forty-one', draw(p) {
    sky(p, ['#a9d0e0', '#c6dedb', '#f3e2b8'], 270); houseBig(p, 20, 262, 160, 170, '#e8c9a0', '#a8553f', [[0.06, 0.86, 0], [0.7, 0.86, 1]]); p.rect(82, 164, 38, 98, '#5b4860'); p.rect(86, 168, 30, 92, '#ffdf9a', { shade: 0.05 }); p.oval(101, 156, 4, 5, '#fff6c8', { shade: 0 }); p.rect(-6, 260, 212, 166, '#8fae72', { gap: 3 }); p.poly([[82, 262], [120, 262], [152, 424], [48, 424]], '#cfc4b8', { gap: 2.6 }); for (const [x, y] of [[20, 300], [178, 296]]) stamp(p, 'bush', x, y, 1.7);
    stamp(p, 'me', 100, 266, 2.1, 'down0'); stamp(p, 'sis', 104, 356, 3, 'wave'); p.rect(118, 322, 14, 18, '#d3a470'); stamp(p, 'crouton', 62, 292, 1.7, 'sit'); stamp(p, 'flamingo', 160, 330, 1.7);
  } },

  lighton: { name: 'Whoever\'s last in', notes: 26, draw(p) {
    sky(p, ['#16173a', '#23235a', '#3a3570'], PH); p.rect(-6, 0, 212, 300, '#7a5f6a', { gap: 2.8 }); for (let x = 8; x < PW; x += 18) p.line([[x, 0], [x, 296]], '#8d6f7a', 2, { alpha: 0.6 }); p.rect(22, 44, 100, 112, '#1f2350', { gap: 2 }); for (let i = 0; i < 26; i++) p.dot(26 + p.r() * 92, 48 + p.r() * 56, 0.4 + p.r(), '#fff3c8'); for (let i = 0; i < 9; i++) { const x = 28 + i * 10.4, y = 128 - Math.sin(i * 1.3) * 7; p.rect(x, y, 7, 9, ['#4a4378', '#544c80'][i % 2]); p.rect(x + 2, y + 3, 3, 3, '#ffd982', { ew: 0.4, shade: 0 }); glow(p, x + 3, y + 4, 12, '#ffc864', 0.9); } p.line([[72, 44], [72, 156]], '#f3ead8', 4); p.line([[20, 42], [124, 42], [124, 158], [20, 158], [20, 42]], '#f3ead8', 6, { smooth: false });
    p.rect(146, 74, 60, 230, '#5b4860'); p.rect(152, 80, 54, 224, '#26285a', { gap: 2 }); p.oval(178, 92, 5, 7, '#fff6c8', { shade: 0 }); glow(p, 178, 96, 70, '#ffcf73', 0.8); wash(p, 0, 298, PW, 124, '#9a6a4c', { angle: 0.02 }); p.poly([[152, 304], [206, 304], [206, 420], [120, 420]], '#d9a87a', { gap: 3, edge: null, shade: 0 });
    stamp(p, 'armchair', 72, 326, 2.9); stamp(p, 'me', 72, 304, 2.5, 'down0'); p.shape([[40, 332], [46, 296], [72, 288], [98, 296], [104, 332]], '#5b83c9', { gap: 2.4 }); stamp(p, 'crouton', 72, 304, 1.9, 'loaf'); p.line([[126, 300], [126, 214]], INK, 3); p.shape([[112, 216], [118, 190], [134, 190], [140, 216]], '#ffd982', { shade: 0.05 }); glow(p, 126, 220, 130, '#ffc266', 0.7); stamp(p, 'folk', 172, 328, 3, 'mom:down0');
  }, live(c, t) { c.globalAlpha = 0.06 + 0.04 * Math.sin(t * 1.2); c.fillStyle = '#ffdf9a'; c.beginPath(); c.arc(126, 210, 60, 0, 7); c.fill(); c.globalAlpha = 1; } },
});
