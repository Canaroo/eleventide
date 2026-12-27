// Everybody in Wickett: what they wear, how they sound, and one drawing that fits them all.
import { strokes } from './mainstreet.js';
import { defineArt, INK, mix } from './gfx.js';
import { skin, eye, C, soft, limb, strands, look2, eyes, brows, lips, blush, FACE, boyAs } from './art.js';
import { addVoice } from './ui.js';
import { addTone } from './audio.js';

const S = { pale: '#f6cfae', tan: '#e0aa82', brown: '#b07a56', deep: '#8a573c' };
/** coat, legs, hair, skin, style (hair), and extras: apron, skirt, glasses, stache, beard, cap, vest, kid. voice = [wave, pitch, loudness]. */
export const CAST = {
  mom: { name: 'Mom', col: '#6f93b8', coat: '#7f9ab8', legs: '#4d5a7a', hair: '#7a4a3a', skin: S.pale, style: 'bun', voice: ['sine', 330, 0.1], tempo: 33 },
  dad: { name: 'Dad', col: '#8c6a4a', coat: '#9a5a48', legs: '#5c5865', hair: '#4a3a34', skin: S.pale, style: 'short', beard: 1, plaid: 1, voice: ['triangle', 165, 0.12], tempo: 32 },
  rena: { name: 'Aunt Rena', col: '#c2567a', coat: '#c2567a', hair: '#d09a52', skin: S.pale, style: 'big', skirt: 1, beads: 1, voice: ['triangle', 420, 0.09], tempo: 44 },
  bev: { name: 'Bev', col: '#e0604c', coat: '#e0604c', hair: '#e6e0ea', skin: S.tan, style: 'hive', skirt: 1, apron: 1, glasses: 1, voice: ['square', 210, 0.03], tempo: 42 },
  june: { name: 'June', col: '#3f7f66', coat: '#3f7f66', legs: '#33313f', hair: '#2b2432', skin: S.tan, style: 'bob', apron: 1, voice: ['triangle', 290, 0.1], tempo: 34 },
  marcus: { name: 'Marcus', col: '#3f63a8', coat: '#3f63a8', legs: '#4b4a55', hair: '#241c20', skin: S.deep, style: 'crop', letter: 1, voice: ['triangle', 215, 0.12], tempo: 48 },
  theo: { name: 'Theo', col: '#7a5b8e', coat: '#4a4166', legs: '#6b6470', hair: '#c9783a', skin: S.pale, style: 'mop', glasses: 1, voice: ['square', 330, 0.026], tempo: 30 },
  pruitt: { name: 'Mr. Pruitt', col: '#6f7f4f', coat: '#cfc8b4', legs: '#5a5446', hair: '#b8b0a8', skin: S.pale, style: 'bald', stache: 1, braces: 1, voice: ['sine', 120, 0.17], tempo: 25 },
  okafor: { name: 'Mrs. Okafor', col: '#c98a1f', coat: '#d9a23a', hair: '#2a2024', skin: S.deep, style: 'wrap', wrap: '#4aa79a', skirt: 1, voice: ['sine', 270, 0.12], tempo: 30 },
  opal: { name: 'Miss Opal', col: '#4a7f8c', coat: '#4a7f8c', hair: '#e6e0ea', skin: S.brown, style: 'long', hat: '#d9c07a', skirt: 1, voice: ['sine', 250, 0.12], tempo: 24 },
  dell: { name: 'Dell', col: '#8d8260', coat: '#b9ab84', legs: '#4d5a7a', hair: '#5a4a40', skin: S.tan, style: 'short', cap: '#c9483f', voice: ['triangle', 180, 0.11], tempo: 34 },
  eds: { name: 'Ed', col: '#7f7a66', coat: '#7f8a66', legs: '#5c5865', hair: '#d8d2e2', skin: S.pale, style: 'bald', cap: '#4f78c4', voice: ['sine', 135, 0.15], tempo: 28 },
  aed: { name: 'Also Ed', col: '#8a6a5a', coat: '#8f6a5a', legs: '#4b4a55', hair: '#d8d2e2', skin: S.brown, style: 'bald', cap: '#5d8f58', voice: ['sine', 118, 0.16], tempo: 28 },
  wayne: { name: 'Wayne', col: '#d97a2b', coat: '#f08a3c', legs: '#5a5446', hair: '#6d4a34', skin: S.pale, style: 'short', hard: 1, vest: 1, voice: ['triangle', 200, 0.11], tempo: 38 },
  pim: { name: 'Pim', col: '#4f9a57', coat: '#5fb36a', legs: '#4d62a6', hair: '#3a2a24', skin: S.brown, style: 'puffs', kid: 1, voice: ['triangle', 520, 0.09], tempo: 44 },
  walt: { name: 'Walt', col: '#8a6a4a', hero: 1, hair: '#6d4a34', skin: S.pale, coat: '#e6dcc4', cap: '#6f5a46', voice: ['triangle', 205, 0.11], tempo: 34 },
  glad: { name: 'Gladys', col: '#e8708f', coat: '#ff86a2', hair: '#6d4a34', skin: S.pale, style: 'tails', kid: 1, skirt: 1, voice: ['triangle', 540, 0.09], tempo: 46 },
  pop: { name: 'Pop', col: '#5a6478', coat: '#5f6d88', legs: '#454a5c', hair: '#6d4a34', skin: S.pale, style: 'short', stache: 1, cap: '#6f5a46', voice: ['sine', 128, 0.17], tempo: 25 },
  bea: { name: 'Bea', col: '#d9685a', coat: '#8fc4b8', hair: '#a8553f', skin: S.tan, style: 'hive', skirt: 1, apron: 1, voice: ['square', 235, 0.03], tempo: 42 },
  usher: { name: 'Usher', col: '#a8353f', coat: '#a8353f', legs: '#2b2737', hair: '#241c20', skin: S.deep, style: 'crop', cap: '#a8353f', voice: ['triangle', 230, 0.11], tempo: 38 },
  ope: { name: 'Ope', col: '#4a7f8c', coat: '#5fa3b0', legs: '#4d62a6', hair: '#33262a', skin: S.brown, style: 'tails', voice: ['triangle', 350, 0.1], tempo: 34 },
  guard: { name: 'Gatekeeper', col: '#4a5a7a', coat: '#4a5a7a', legs: '#33384c', hair: '#8f8794', skin: S.tan, style: 'short', cap: '#33384c', stache: 1, voice: ['sine', 142, 0.15], tempo: 30 },
  host: { name: 'Your Host', col: '#c9a21f', coat: '#e6c23a', legs: '#c9a21f', hair: '#33262a', skin: '#c9d4e6', style: 'wave', bow: 1, teeth: 1, voice: ['sawtooth', 260, 0.03], tempo: 50 },
  driver: { name: 'The 11', col: '#4f78c4', voice: ['sawtooth', 92, 0.05], tempo: 27, noface: 1 },
  cab: { name: '', col: '#4f9a57', voice: ['square', 660, 0.022], tempo: 26, noface: 1 },
  /* ---- The weekend ---- */
  glads: { name: 'Aunt Gladys', col: '#d85f86', coat: '#ff9ab0', hair: '#e6e0ea', skin: S.pale, style: 'bob', skirt: 1, glasses: 1, beads: 1, voice: ['triangle', 372, 0.1], tempo: 34 },
  ray: { name: 'Uncle Ray', col: '#6a7a3f', coat: '#7f8f4a', legs: '#4d5a7a', hair: '#6d5a4a', skin: S.pale, style: 'bald', beard: 1, plaid: 1, voice: ['triangle', 140, 0.13], tempo: 40 },
  tess: { name: 'Tess', col: '#5a5f8f', coat: '#4b4f6e', legs: '#2f2b3c', hair: '#33262a', skin: S.pale, style: 'long', voice: ['sine', 300, 0.11], tempo: 30 },
  hal: { name: 'Ms. Halvorsen', col: '#6b6f7f', coat: '#5a5e70', legs: '#3f4252', hair: '#8f8794', skin: S.tan, style: 'bun', voice: ['sine', 225, 0.12], tempo: 27 },
  margie: { name: 'Margie', col: '#a8713a', coat: '#c79562', hair: '#c9b8a8', skin: S.pale, style: 'big', skirt: 1, voice: ['triangle', 350, 0.09], tempo: 38 },
  ames: { name: 'Pastor Ames', col: '#4a6f8f', coat: '#3f4a6a', legs: '#2f3448', hair: '#c9c5d0', skin: S.deep, style: 'crop', glasses: 1, voice: ['sine', 176, 0.15], tempo: 29 },
  dev: { name: 'Dev', col: '#3f7fa8', coat: '#4f8fb8', legs: '#4b4a55', hair: '#1f1a20', skin: S.brown, style: 'mop', voice: ['triangle', 250, 0.1], tempo: 44 },
  finn: { name: 'Finn', col: '#a86a3f', coat: '#d9a26a', legs: '#5a5446', hair: '#d9a24a', skin: S.pale, style: 'crop', voice: ['triangle', 275, 0.1], tempo: 42 },
  tape: { name: 'The Rewind', col: '#8a6a4a', voice: ['sawtooth', 215, 0.04], tempo: 40, noface: 1 },
  sign: { name: 'The Sign', col: '#c98a1f', voice: ['sawtooth', 120, 0.045], tempo: 24, noface: 1 },
  phone: { name: 'Your Phone', col: '#4a7f8c', voice: ['square', 440, 0.02], tempo: 30, noface: 1 },
  book: { name: 'The Guest Book', col: '#7a4a5a', voice: ['sine', 205, 0.12], tempo: 27, noface: 1 },
  radio: { name: 'Radio', col: '#8d5f42', voice: ['sawtooth', 190, 0.025], tempo: 36, noface: 1 },
};
for (const [id, q] of Object.entries(CAST)) { addVoice(id, q.name, q.col, q.tempo, !q.noface); addTone(id, q.voice); }

const o = { wob: 0.18, gap: 1.1 };
/** Hair, from the front (d), back (u) or side (s). r = head radius scale, y = head centre. */
function hair(p, q, y, d, back) {
  const h = q.hair, b = d === 'u';
  if (q.style === 'bald') { if (b) p.shape([[-6.6, y + 1], [-6.4, y + 4], [0, y + 5], [6.4, y + 4], [6.6, y + 1], [0, y + 2]], h, o); else for (const s of [-1, 1]) p.oval(s * 6.2, y + 1, 1.5, 2.6, h, o); return; }
  if (q.style === 'long' && back) return p.shape([[-7, y - 3], [-7.6, y + 10], [-4, y + 12], [4, y + 12], [7.6, y + 10], [7, y - 3]], h, o);
  if (q.style === 'tails') for (const s of [-1, 1]) p.shape([[s * 5.5, y - 1], [s * 10.5, y], [s * 10.6, y + 6], [s * 7.4, y + 4]], h, o);
  if (q.style === 'puffs') for (const s of [-1, 1]) p.oval(s * 6.6, y - 5.4, 3.7, 3.5, h, o);
  if (q.style === 'bun') p.oval(d === 's' ? -5 : 0, y - 8, 3, 2.8, h, o);
  if (q.style === 'hive') p.shape([[-5.4, y - 4], [-5, y - 13], [0, y - 15.6], [5, y - 13], [5.4, y - 4]], h, o);
  if (q.style === 'wrap') { p.shape([[-7, y - 2], [-7.4, y - 7], [-3, y - 13], [4, y - 12.6], [7.4, y - 7], [7, y - 2], [0, y - 4.6]], q.wrap, o); p.line([[-6, y - 5], [0, y - 9], [6, y - 5]], mix(q.wrap, '#fff3d0', 0.5), 1); return; }
  const low = { bob: 5, big: 6, mop: 2, long: 6, hive: 1 }[q.style] ?? 0, big = q.style === 'big' ? 1.35 : q.style === 'mop' ? 1.15 : 1;
  if (b) { p.shape([[-6.9 * big, y + 2 + low * 0.7], [-7.2 * big, y - 4], [-3, y - 8.4 * big], [3, y - 8.4 * big], [7.2 * big, y - 4], [6.9 * big, y + 2 + low * 0.7], [0, y + 4 + low * 0.6]], h, o); return; }
  if (d === 's') { p.shape([[-6.8 * big, y + 2 + low], [-7 * big, y - 4], [-1, y - 8.4 * big], [5, y - 7], [6.8, y - 3], [2, y - 3.6], [0, y + 1], [-2, y + 3 + low]], h, o); return; }
  if (q.style === 'crop') { p.shape([[-6.8, y - 1], [-6.6, y - 5], [-3, y - 7.6], [3, y - 7.6], [6.6, y - 5], [6.8, y - 1], [4, y - 4], [-4, y - 4]], h, o); return; }
  p.shape([[-6.8 * big, y + 2 + low], [-7.2 * big, y - 4], [-3, y - 8.4 * big], [3.4, y - 8.4 * big], [7.2 * big, y - 4], [6.8 * big, y + 2 + low], [5.2, y - 1.6], [2, y - 3.6], [-1.4, y - (q.style === 'mop' ? 0.6 : 3.2)], [-5, y - 1.4]], h, o);
}
/** Nobody just stands there. */
const STANCE = { mom: 'elbow', dad: 'pocket', rena: 'clasp', bev: 'hips', june: 'clasp', marcus: 'pocket', theo: 'cross', pruitt: 'pocket', okafor: 'clasp', opal: 'clasp', dell: 'cross', eds: 'cross', aed: 'chin', wayne: 'hips', pop: 'pocket', bea: 'hips', usher: 'clasp', ope: 'elbow', guard: 'cross', host: 'hips', glads: 'clasp', ray: 'cross', tess: 'elbow', hal: 'clasp', margie: 'hips', ames: 'clasp', dev: 'pocket', finn: 'chin' };
function person(p, arg) {
  const [id, pose = 'down0'] = arg.split(':'), q = CAST[id], f = +pose.slice(-1) || 0, d = pose.startsWith('side') ? 's' : pose.startsWith('up') ? 'u' : 'd', sit = pose === 'sit', c = p.c;
  if (q.hero) { boyAs(p, pose, { teal: q.coat, coral: '#8a5a44', jeans: '#6d6358', white: '#5a463c', hair: q.hair }); p.shape(d === 's' ? [[-7.4, -26.4], [-6, -31.6], [1, -33], [6.4, -29.6], [10.6, -27], [4, -26.4]] : [[-8, -26], [-6.6, -31.4], [0, -33], [6.6, -31.4], [8, -26], [0, d === 'd' ? -24.6 : -27]], q.cap, soft); return; }
  c.save(); if (q.kid) c.scale(0.8, 0.8); if (sit) c.translate(0, 4);
  const L = f === 1 ? -2 : 0, R = f === 3 ? -2 : 0, st = f === 1 ? 2.6 : f === 3 ? -2.6 : 0, way = f === 0 && d === 'd' && !sit && STANCE[id], coat = q.coat, legs = q.legs || S.pale, shoe = q.skirt ? '#6b4a44' : '#4b4038';
  if (sit) { p.poly([[-5, -10], [5, -10], [6, -4], [-6, -4]], q.skirt ? coat : legs, o); p.oval(-3, -2.6, 2.6, 1.5, shoe, o); p.oval(3, -2.6, 2.6, 1.5, shoe, o); }
  else if (d === 's') for (const [s, k] of [[-st, 0.25], [st, 0]]) { p.poly([[-2.3, -9], [2.2, -9], [1.9 + s, -1], [-1.9 + s, -1]], mix(q.skirt ? q.skin : legs, INK, k), o); p.oval(0.8 + s, -0.8, 2.8, 1.5, shoe, o); }
  else for (const [x, k] of [[-4.4, L], [0.6, R]]) { p.rect(x, -9, 3.8, 8 + k, q.skirt ? q.skin : legs, o); p.oval(x + 1.8, -0.9 + k, 2.6, 1.5, shoe, o); }
  const hem = q.skirt ? 7.4 : 5.8, bot = q.skirt ? -5 : -8;
  if (d === 's') p.shape([[-4, -18], [3.6, -18], [q.skirt ? 6 : 4.6, bot], [q.skirt ? -6 : -4.6, bot]], coat, o); else { if (!way) for (const [s, k] of [[-1, R], [1, L]]) { limb(p, [[s * 4.6, -16.4], [s * 6.9, -12.6], [s * 6.7, -9.4 - k * 0.5]], coat, 3.3); p.oval(s * 6.7, -8 - k * 0.5, 1.45, 1.4, q.skin, o); } p.shape([[-4.8, -18], [4.8, -18], [6, -14.6], [hem - 0.3, bot - 2], [hem, bot], [0, bot + 0.6], [-hem, bot], [0.3 - hem, bot - 2], [-6, -14.6]], coat, o); for (const s of [-1, 1]) p.line([[s * 4, bot - 3.6], [s * 2.8, bot - 1.2]], mix(coat, INK, 0.45), 0.5, { alpha: 0.7 }); }
  if (q.plaid && d !== 'u') { for (const x of [-3, 0.4, 3.4]) p.line([[x, -17], [x * 1.1, -9]], '#5c2f2a', 0.6); for (const y of [-15, -12]) p.line([[-4.6, y], [4.6, y]], '#e6c9a4', 0.6); }
  if (q.vest) for (const x of d === 's' ? [0] : [-3, 3]) p.line([[x, -17.6], [x, -8.4]], '#f6f0a0', 1.6);
  if (q.apron && d !== 'u') p.shape(d === 's' ? [[0, -15], [4, -15], [5, bot + 1], [1, bot + 1]] : [[-3, -15.6], [3, -15.6], [4.6, bot + 1], [-4.6, bot + 1]], '#fbf6ea', o);
  if (q.braces) for (const x of d === 's' ? [0] : [-2.8, 2.8]) p.line([[x, -18], [x, -8.4]], '#a8553f', 1.4);
  if (q.letter && d === 'd') { p.line([[0, -17.4], [0, -8.6]], '#e8dfc8', 0.8); p.text('W', -3, -16.4, '#f7c63c', 6); }
  if (q.beads && d === 'd') for (let i = -2; i <= 2; i++) p.dot(i * 1.7, -16 + (2 - Math.abs(i)) * 0.8, 0.8, '#f7e6b0');
  if (q.bow && d === 'd') p.poly([[-3, -18], [3, -15.4], [3, -18], [-3, -15.4]], '#c9483f', o);
  if (d === 's') p.oval(-0.4 - st * 0.7, -12, 1.8, 4.3, mix(coat, INK, 0.15), o), p.oval(-0.4 - st, -8.2, 1.3, 1.2, q.skin, o);
  if (way) { const w = mix(coat, INK, 0.05), hand = (x, y) => p.oval(x, y, 1.45, 1.4, q.skin, o);
    if (way === 'cross') { limb(p, [[4.8, -16.2], [7, -13], [-2.6, -11.8]], w, 3.2); limb(p, [[-4.8, -16.2], [-7, -12.6], [2.6, -11]], w, 3.2); hand(3.8, -11.6); }
    else if (way === 'hips') for (const s of [-1, 1]) { limb(p, [[s * 4.8, -16.2], [s * 9, -12.6], [s * 5.8, -9.6]], w, 3.2); hand(s * 5.2, -9.2); }
    else if (way === 'pocket') for (const s of [-1, 1]) limb(p, [[s * 4.8, -16.2], [s * 7.2, -12.4], [s * 4.8, -9.4]], w, 3.2);
    else if (way === 'clasp') { for (const s of [-1, 1]) limb(p, [[s * 4.8, -16.2], [s * 6.8, -12.4], [s * 1.6, -10]], w, 3.2); hand(-0.8, -9.6); hand(0.9, -9.5); }
    else if (way === 'elbow') { limb(p, [[4.8, -16.2], [6.9, -12.6], [6.7, -9.4]], w, 3.2); hand(6.7, -8); limb(p, [[-4.8, -16.2], [-6.8, -12], [4.6, -12]], w, 3.2); hand(5.6, -12); }
    else if (way === 'chin') { limb(p, [[-4.8, -16.2], [-7, -12.4], [3, -11.4]], w, 3.2); limb(p, [[4.8, -16.2], [7.2, -12.6], [4.4, -17]], w, 3.2); hand(4, -18.2); } }
  const y = -24, x = d === 's' ? 1 : 0; if (q.style === 'long') hair(p, q, y, d, 1);
  p.oval(x, y, 6.6, 6.3, q.skin, skin); if (d !== 'u') for (const s of d === 's' ? [3.4] : [-5, 3]) p.scribble(s, y + 1.6, 2, 1.4, '#e8795f', { alpha: 0.32 }); hair(p, q, y, d); if (!['bald', 'wrap'].includes(q.style)) strands(p, q.hair, d === 'u' ? [[[0, y - 7], [-3, y - 4], [-4.6, y + 1]], [[0, y - 7], [0.4, y - 2], [0, y + 2]], [[0.6, y - 7], [3.6, y - 4], [4.8, y + 1]]] : d === 's' ? [[[3, y - 6.4], [-2, y - 5.4], [-5.4, y - 1]], [[1, y - 6.8], [-4, y - 6], [-6, y - 2.6]]] : [[[-1, y - 7], [-4.4, y - 5], [-6, y - 1]], [[0, y - 7], [-1.6, y - 5.4], [-2.6, y - 3.8]], [[1, y - 7], [4.6, y - 5], [6, y - 1]]]);
  if (d !== 'u') {
    if (d === 's') { eye(p, 4.8, y - 0.2); p.line([[4.8, y + 3.4], [6.2, y + 3.1]], INK, 0.6); } else { eye(p, -2.5, y + 0.6); eye(p, 2.5, y + 0.6); p.line([[-1.4, y + 3.7], [0, y + 4.2], [1.4, y + 3.7]], INK, 0.6); }
    if (q.glasses) for (const s of d === 's' ? [1.8] : [-1, 1]) { p.line(Array.from({ length: 9 }, (_, i) => [s * 2.6 + Math.cos(i * 0.785) * 2, y + 0.5 + Math.sin(i * 0.785) * 1.9]), INK, 0.7); }
    if (q.beard) p.shape(d === 's' ? [[1, y + 2], [6.4, y + 2.4], [5, y + 6.4], [0, y + 5]] : [[-5.6, y + 1.6], [-3, y + 3], [3, y + 3], [5.6, y + 1.6], [3.4, y + 6.8], [-3.4, y + 6.8]], q.hair, o); if (q.beard) p.line(d === 's' ? [[4, y + 3.8], [5.8, y + 3.6]] : [[-1.5, y + 4], [0, y + 4.5], [1.5, y + 4]], mix(q.skin, '#a8433f', 0.35), 1);
    if (q.stache) p.shape(d === 's' ? [[3, y + 2], [7, y + 2.2], [5, y + 3.6]] : [[-3.6, y + 3.2], [0, y + 1.7], [3.6, y + 3.2], [0, y + 3.4]], q.style === 'bald' ? q.hair : '#8f7f74', o);
  }
  const lid = q.hard ? '#f7c63c' : q.cap;
  if (lid) p.shape(d === 's' ? [[-7, y - 3], [-6, y - 8.4], [1, y - 9.6], [6.6, y - 6.4], [10.4, y - 3], [3, y - 2.8]] : [[-7.8, y - 2.8], [-6.4, y - 8], [0, y - 9.8], [6.4, y - 8], [7.8, y - 2.8], [0, y - (d === 'd' ? 1.8 : 3.6)]], lid, o);
  if (q.hat) { p.oval(x, y - 4, 11, 2.6, q.hat, o); p.shape([[-5.4, y - 4.4], [-4.6, y - 10], [4.6, y - 10], [5.4, y - 4.4]], q.hat, o); p.line([[-5, y - 5.6], [5, y - 5.6]], '#c9483f', 1.2); }
  c.restore();
}
defineArt('folk', [-13, -43, 26, 45], person, 3);

/** One portrait for each of them, from the same table. */
for (const [id, q] of Object.entries(CAST)) if (!q.noface) defineArt('face-' + id, FACE, (p, m) => {
  const y = q.kid ? -23 : -25, h = q.hair, big = q.style === 'big' ? 1.22 : q.style === 'mop' ? 1.1 : 1, l = look2;
  if (['long', 'tails'].includes(q.style)) { if (q.style === 'long') p.shape([[-15, y - 6], [-17, 2], [17, 2], [15, y - 6]], h, l); else for (const s of [-1, 1]) p.shape([[s * 12, y - 2], [s * 22, y - 1], [s * 23, y + 12], [s * 16, y + 9]], h, l); }
  if (q.style === 'puffs') for (const s of [-1, 1]) p.oval(s * 14, y - 13, 8, 7.6, h, l);
  if (q.style === 'bun') p.oval(0, y - 19, 7, 6, h, l);
  if (q.style === 'hive') p.shape([[-12, y - 8], [-11, y - 24], [0, y - 29], [11, y - 24], [12, y - 8]], h, l);
  strokes(p, [[-22, 2], [-20, -5], [-15, -9.6], [-7, -12.6], [7, -12.6], [15, -9.6], [20, -5], [22, 2]], q.coat, { len: 5, dens: 0.8, edge: 1.1, smooth: true, angle: (x) => 1.57 + x * 0.045, light: (u, v) => 0.92 - u * 0.4 - v * 0.2 }); if (!q.apron && !q.bow) { const k = mix(q.coat, '#fff3dc', 0.5); p.poly([[-7.4, -13], [0, -5.6], [-3, -3.4], [-10, -11.4]], k, l); p.poly([[7.4, -13], [0, -5.6], [3, -3.4], [10, -11.4]], k, l); p.line([[0, -5], [0, 2]], mix(q.coat, INK, 0.45), 0.9); } for (const e of [-1, 1]) p.line([[e * 15, -6], [e * 14, 2]], mix(q.coat, INK, 0.4), 0.8);
  if (q.plaid) for (const x of [-13, -4, 5, 14]) p.line([[x, -11], [x, 2]], '#5c2f2a', 1);
  if (q.apron) p.poly([[-8, -8], [8, -8], [10, 2], [-10, 2]], '#fbf6ea', l); if (q.braces) for (const s of [-1, 1]) p.line([[s * 9, -12], [s * 10, 2]], '#a8553f', 2.6); if (q.vest) for (const s of [-1, 1]) p.line([[s * 10, -12], [s * 11, 2]], '#f6f0a0', 3);
  if (q.letter) p.text('W', -11, -9.6, '#f7c63c', 11); if (q.beads) for (let i = -4; i <= 4; i++) p.dot(i * 2.8, -10 + (4 - Math.abs(i)) * 1, 1.4, '#f7e6b0'); if (q.bow) p.poly([[-7, -13], [7, -6], [7, -13], [-7, -6]], '#c9483f', l); if (q.hero) for (const s of [-1, 1]) p.line([[s * 8, -13], [s * 9, 2]], '#8a5a44', 2.4);
  for (const s of [-1, 1]) p.oval(s * 13, y + 1, 2.6, 3.6, q.skin, l); p.oval(0, y, 13.4, 13.4, q.skin, l);
  if (q.style === 'bald') for (const s of [-1, 1]) p.oval(s * 13, y - 2, 3, 5.6, h, l);
  else if (q.style === 'wrap') { p.shape([[-14.4, y - 4], [-15, y - 14], [-6, y - 26], [8, y - 25], [15, y - 14], [14.4, y - 4], [0, y - 9]], q.wrap, l); p.line([[-13, y - 10], [0, y - 18], [13, y - 10]], mix(q.wrap, '#fff3d0', 0.5), 1.8); }
  else { const low = { bob: 11, big: 12, long: 12, mop: 4 }[q.style] || 1; p.shape([[-13.8 * big, y + low], [-15 * big, y - 8], [-7, y - 18.5 * big], [6, y - 19 * big], [15 * big, y - 9], [13.8 * big, y + low], [11.4, y - 3], [6, y - 8], [0, y - (q.style === 'mop' ? 3 : 7)], [-6, y - 7.6], [-11.4, y - 2]], h, l); }
  if (!['bald', 'wrap'].includes(q.style)) for (const x of [-11, -7.4, -3, 3.6, 8, 11.4]) p.line([[x * 0.2 + 1, y - 17], [x * 0.75 * big, y - 13.6 * big], [x * 1.06 * big, y - 8 + Math.abs(x) * 0.3]], mix(h, Math.round(x) % 2 ? '#ffe0b0' : INK, 0.28), 0.9, { alpha: 0.75 });
  if (q.beard) p.shape([[-13, y + 2], [-7, y + 6], [7, y + 6], [13, y + 2], [8, y + 14.6], [-8, y + 14.6]], h, l);
  brows(p, y - 3.6, 5.6, m); eyes(p, y + 1, 5.6, m, 1.8); if (q.teeth) { p.shape([[-6, y + 5], [6, y + 5], [4, y + 10], [-4, y + 10]], '#fffdf4', l); for (const x of [-3, 0, 3]) p.line([[x, y + 5.4], [x, y + 9.6]], INK, 0.5); } else lips(p, y + 8, m === 'calm' ? 'soft' : m);
  if (q.stache) p.shape([[-8, y + 7.4], [-3, y + 4], [0, y + 5.2], [3, y + 4], [8, y + 7.4], [0, y + 7]], q.style === 'bald' ? h : '#8f7f74', l);
  if (q.glasses) { for (const s of [-1, 1]) p.line(Array.from({ length: 13 }, (_, i) => [s * 5.8 + Math.cos(i * 0.5236) * 4.8, y + 0.8 + Math.sin(i * 0.5236) * 4.4]), INK, 1.1); p.line([[-1.2, y], [1.2, y]], INK, 1); }
  blush(p, y + 3.4, 9, m === 'soft' || m === 'happy' || q.kid);
  const lid = q.hard ? '#f7c63c' : q.cap; if (lid) { p.shape([[-16, y - 7], [-13.6, y - 17], [0, y - 21], [13.6, y - 17], [16, y - 7], [19, y - 5.4], [0, y - 7.6], [-17, y - 5.6]], lid, l); if (q.id === 'usher') p.dot(0, y - 14, 2, '#f7c63c'); }
  if (q.hat) { p.shape([[-12, y - 9], [-10, y - 22], [10, y - 22], [12, y - 9]], q.hat, l); p.oval(0, y - 9, 24, 4.6, q.hat, l); p.line([[-11, y - 12], [11, y - 12]], '#c9483f', 2.4); }
}, 3);
