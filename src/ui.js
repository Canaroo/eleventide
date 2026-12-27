// Dialogue, choices and waits, all as promises so scenes can be written as plain scripts.
import { view, panel, mix, put, drawText, wrapText, textWidth, INK, PAPER } from './gfx.js';
import { showPad, padMode, currentList, showFocus } from './touch.js';
import { voice, sfx } from './audio.js';
import { fill } from './names.js';
import { parse, plain, layout, schedule } from './richtext.js';

export const ABORT = Symbol('abort');
const WHO = {
  narrator: ['', '#8f86b8'], me: ['{me}', '#2fa79c'], crouton: ['Crouton', '#8b8a9c'], sis: ['{sis}', '#d9a21f'],
  dot: ['Mrs. Dot', '#a884d6'], gerald: ['Gerald', '#4f78c4'], lamp: ['Streetlamp', '#d99a2b'], basket: ['Laundry Basket', '#c98746'],
  sock: ['Stray Sock', '#ee8fa6'], static: ['The Midnight Static', '#7a5b8e'], wall: ['Through the wall', '#77727e'],
  him: ['', '#8a6a4a'], steep: ['Steep', '#b5793f'], level: ['Level', '#c9a21f'],
};
/** Let the town speak: name, colour, speed and whether there's a portrait. */
export function addVoice(id, name, col, tempo = 34, face = true) { WHO[id] = [name, col]; TEMPO[id] = tempo; if (face) PORTRAITS.add(id); }
export const voiceColor = (id) => (WHO[id] || WHO.narrator)[1];
const PAGE = 3, SIZE = 12.5, LH = 13.2;
// How fast each voice talks, in letters per second.
const TEMPO = { narrator: 40, me: 38, crouton: 34, sis: 30, dot: 32, gerald: 46, lamp: 52, basket: 30, sock: 50, static: 44, page: 17, wall: 21, him: 24, steep: 27, level: 42 };
const PORTRAITS = new Set(['me', 'crouton', 'sis', 'dot', 'gerald', 'him', 'steep', 'level']);
let talk = null, waits = [], pending = new Set();

function defer() {
  let o;
  const p = new Promise((resolve, reject) => { o = { resolve: (v) => { pending.delete(o); resolve(v); }, reject: (e) => { pending.delete(o); reject(e); } }; });
  pending.add(o); return [p, o];
}
/** Cancel every open line, choice and wait (used when the HP meter runs out mid-menu). */
export function abortAll() {
  talk = null; waits = [];
  const all = [...pending]; pending.clear();
  for (const o of all) o.reject(ABORT);
}
export function wait(sec) { const [p, o] = defer(); waits.push({ t: sec, o }); return p; }

/** Reading speed, from the settings: 1 is as written. */
let pace = 1;
export const setPace = (n) => { pace = n || 1; };
/** What the corner of the page says about the thing you're looking at: 'more' folds it over, 'done' ticks it, 'star' means it mattered. */
let corner = null;
export const setCorner = (k) => { corner = k; };

let boxFn = () => ({ x: 6, y: view.H - view.sb - 66, w: view.W - 12, h: 56 });
export const setTextBox = (fn) => { boxFn = fn; };
let measure = null;
export const setMeasure = (c) => { measure = c; };
export const worldBox = () => ({ x: 6, y: view.H - view.sb - 66, w: view.W - 12, h: 56 });

/** say('crouton', 'Mrrp.', ':happy:Second ~page~.') See richtext.js for the markup. */
export async function say(who, ...lines) {
  const back = padMode();
  showPad('tap');
  for (const text of lines.flat()) {
    const b = boxFn(), page = who === 'page', size = page ? 15 : SIZE, { mood, chars } = parse(text);
    const rows = layout(chars, page ? view.W - 36 : b.w - 20, (s) => textWidth(measure, s, size));
    document.getElementById('live').textContent = (WHO[who]?.[0] ? fill(WHO[who][0]) + ': ' : '') + plain(text);
    for (let i = 0; i < rows.length; i += PAGE) {
      const [p, o] = defer(), part = rows.slice(i, i + PAGE), same = talk?.who === who;
      talk = { who, mood: mood || 'calm', rows: part, end: schedule(part, (TEMPO[who] || 40) * pace), t: 0, heard: 0, size, slide: same ? 1 : 0, squash: same && talk.mood !== mood ? 1 : 0, o };
      await p;
    }
  }
  talk = null;
  if (back === 'world') showPad('world');
}
export const talking = () => !!talk;
export const speaker = () => (talk ? talk.who : null);

/** Show big buttons and resolve with the chosen id (null if cancelled). */
let backHints = 0;
export async function choose(items, opts = {}) {
  if (opts.cancel && !opts.battle && !items.some((i) => ['done', 'no'].includes(i.id)) && backHints++ < 5) opts = { ...opts, title: (opts.title ? opts.title + '\n' : '') + '(Tap the picture to go back)' };
  const back = padMode(), [p, o] = defer();
  showPad(opts.battle ? 'battle' : 'list', { items, cols: opts.cols || 1, title: opts.title, cancel: opts.cancel, inNote: opts.inNote, start: opts.start, done: o.resolve });
  try { return await p; } finally { showPad(back === 'list' || back === 'battle' ? 'none' : back); }
}
/** Returns true if the press was used by the dialogue. */
export function uiPress(k) {
  if (!talk) return false;
  if (k !== 'a' && k !== 'b') return true;
  if (talk.t < talk.end) { talk.t = talk.end + 0.3; talk.heard = 1e9; } else { sfx('tick'); const t = talk; t.o.resolve(); }
  return true;
}
export function updateUi(dt) {
  if (talk) {
    talk.t += dt; talk.slide = Math.min(1, talk.slide + dt * 5); talk.squash = Math.max(0, talk.squash - dt * 5);
    const all = talk.rows.flat(); let n = talk.heard;
    while (n < all.length && all[n].t <= talk.t) { if (n % (talk.who === 'page' ? 1 : 2) === 0) voice(talk.who, all[n].ch); n++; }
    if (talk.heard < 1e8) talk.heard = n;
  }
  const due = waits.filter((w) => (w.t -= dt) <= 0);
  if (due.length) { waits = waits.filter((w) => w.t > 0); due.forEach((w) => w.o.resolve()); }
}
let blink = 0;
/** One row of lettering: each letter is sketched in, then waves, trembles or sits still. */
function drawRow(c, row, x, y, size, col) {
  for (const l of row) {
    const age = talk.t - l.t; if (age < 0 || l.ch === ' ') continue;
    const a = Math.min(1, age / 0.2), e = 1 - (1 - a) ** 2, still = view.still, i = l.x * 0.9;
    let dx = 0, dy = still ? 0 : (1 - e) * -4, rot = still ? 0 : (1 - e) * (i % 2 > 1 ? 0.35 : -0.35), k = still ? 1 : 1 + (1 - e) * 0.5;
    if (!still && l.fx === 'wave') dy += Math.sin(blink * 5 + i * 0.16) * 1.5;
    if (!still && l.fx === 'shake') { const f = Math.floor(blink * 14); dx += Math.sin(f * 12.9 + i * 7) * 0.7; dy += Math.sin(f * 7.7 + i * 11) * 0.8; }
    c.save(); c.globalAlpha *= a * (l.fx === 'soft' ? 0.62 : 1); c.translate(x + l.x + dx, y + dy);
    if (rot || k !== 1) { c.translate(size * 0.22, size * 0.5); c.rotate(rot); c.scale(k, k); c.translate(-size * 0.22, -size * 0.5); }
    drawText(c, l.ch, 0, 0, l.fx === 'bold' || l.fx === 'shake' ? mix(col, INK, 0.35) : INK, size); c.restore();
  }
}
export function drawUi(c, dt) {
  blink += dt;
  if (!talk) return;
  const ready = talk.t >= talk.end;
  if (talk.who === 'page') { // lettering alone on an empty page
    const y = view.H * 0.66; talk.rows.forEach((r, i) => drawRow(c, r, (view.W - r.w) / 2, y + i * 19, talk.size, INK));
    if (ready) { c.fillStyle = '#6d6678'; c.globalAlpha = 0.5 + 0.4 * Math.sin(blink * 3); c.beginPath(); c.arc(view.W / 2, y + talk.rows.length * 19 + 12, 1.8, 0, 7); c.fill(); c.globalAlpha = 1; }
    return;
  }
  const b = boxFn(), [name, col] = WHO[talk.who] || WHO.narrator, s = 1 - (1 - talk.slide) ** 3;
  const face = PORTRAITS.has(talk.who), P = 54;
  c.save(); c.globalAlpha = s; c.translate(0, (1 - s) * 7);
  if (face) { // a taped-in portrait that bobs while they talk
    const bob = ready || view.still ? 0 : Math.abs(Math.sin(blink * 9)) * 1.1, left = talk.who === 'me' || talk.who === 'crouton', x = left ? b.x + 2 : b.x + b.w - P - 2, y = b.y - P + 5;
    panel(c, x, y, P, P, col, mix(col, PAPER, 0.7));
    c.save(); c.beginPath(); c.rect(x + 3, y + 3, P - 6, P - 6); c.clip();
    put(c, 'face-' + talk.who, x + P / 2, y + P - 3 - bob, { arg: talk.mood, sy: 1 - talk.squash * 0.08, sx: 1 + talk.squash * 0.05 }); c.restore();
  }
  panel(c, b.x, b.y, b.w, b.h, col, PAPER, true);
  if (corner) { // folded over: look again. A tick, or a star: that's all of it
    const x = b.x + b.w - 2, y = b.y + 2;
    if (corner === 'more') { c.fillStyle = mix(col, PAPER, 0.35); c.strokeStyle = INK; c.lineWidth = 1; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 17, y); c.lineTo(x - 17, y + 17); c.lineTo(x, y + 17); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1d1a2c'; c.beginPath(); c.moveTo(x - 17, y - 2.5); c.lineTo(x + 2.5, y - 2.5); c.lineTo(x + 2.5, y + 17); c.closePath(); c.globalAlpha *= 0.55; c.fill(); c.globalAlpha = s; c.fillStyle = INK; for (const o of [0, 1]) { c.beginPath(); c.arc(x - 12.6 + o * 4.6, y + 8 + o * 4.6, 1.4, 0, 7); c.fill(); } }
    else { c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (corner === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 2.8 : 6.2; c.lineTo(x - 10 + Math.cos(a) * r, y + 10 + Math.sin(a) * r); } c.closePath(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fillStyle = '#ffd13d'; c.fill(); } else { c.moveTo(x - 14, y + 9); c.lineTo(x - 11, y + 12); c.lineTo(x - 5, y + 5); c.strokeStyle = '#8d8899'; c.lineWidth = 1.7; c.stroke(); } }
  }
  if (name) {
    const left = !face || talk.who === 'me' || talk.who === 'crouton', w = textWidth(c, name, 11.5) + 14, x = left ? b.x + (face ? P + 5 : 6) : b.x + b.w - P - 5 - w;
    panel(c, x, b.y - 12, w, 17, col, '#fffaf0'); drawText(c, name, x + 7, b.y - 9.6, INK, 11.5);
  }
  talk.rows.forEach((r, i) => drawRow(c, r, b.x + 10, b.y + 7.5 + i * LH, talk.size, col));
  if (ready) { // a small pencil, waiting
    const x = b.x + b.w - 16, y = b.y + b.h - 10 + Math.sin(blink * 4) * 1.4; c.translate(x, y); c.rotate(0.7);
    c.fillStyle = INK; c.fillRect(-2.6, -9.6, 5.2, 9); c.fillStyle = col; c.fillRect(-1.7, -8.7, 3.4, 7.2); c.fillStyle = '#efc79a'; c.beginPath(); c.moveTo(-2.4, -1); c.lineTo(2.4, -1); c.lineTo(0, 4); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(0, 3, 0.9, 0, 7); c.fill();
  }
  c.restore();
}
/** Text sitting on the paper while a menu is open. */
export function drawNote(c, text, col = '#8f86b8', b = boxFn()) {
  panel(c, b.x, b.y, b.w, b.h, col, PAPER, true);
  wrapText(c, text, b.w - 20, SIZE).slice(0, Math.max(1, Math.floor((b.h - 8) / LH))).forEach((r, i) => drawText(c, r, b.x + 10, b.y + 8 + i * LH, INK, SIZE));
}

/** Paper cards dealt across the lower half of the picture. */
export function drawCards(c, dt) {
  const l = currentList();
  if (!l || l.fixed) return;
  const W = view.W, gap = 6, cols = l.cols, cw = (W - 14 - gap * (cols - 1)) / cols, rows = [];
  for (let i = 0; i < l.items.length; i += cols) rows.push(l.items.slice(i, i + cols));
  const S = 14.5, s = 10.5;
  for (const it of l.items) { const full = textWidth(c, it.label, S); it.size = l.inNote && full > cw - 18 && full * 12.2 / S <= cw - 10 ? Math.min(S, S * (cw - 11) / full) : S; it.top = l.inNote && full * it.size / S <= cw - 10 ? [it.label] : wrapText(c, it.label, cw - 14, S); // in a fight, a slightly smaller line beats a second one
    it.lines = it.sub ? wrapText(c, it.sub, cw - 14, s) : []; }
  const hs = rows.map((r) => Math.max(...r.map((it) => 13 + it.top.length * 14 + it.lines.length * 10.4), 31)), total = hs.reduce((a, b) => a + b + gap, 0);
  l.age = Math.min(1, (l.age || 0) + dt * 5);
  l.y = view.H - view.sb - 6 - total; let y = l.y + (1 - l.age) * 26, n = 0;
  const up = l.inNote ? 3 : 34, shade = c.createLinearGradient(0, y - up, 0, y + 24); shade.addColorStop(0, '#1a182400'); shade.addColorStop(1, '#1a1824b8'); c.fillStyle = shade; c.fillRect(0, y - up, W, view.H - y + up);
  if (l.title && !l.inNote) wrapText(c, l.title, W - 20, 12.5).reverse().forEach((r, i) => inked(c, r, W / 2, y - 17 - i * 13, 12.5, PAPER));
  rows.forEach((r, ri) => {
    const w = r.length < cols ? cw : cw, x0 = r.length < cols ? (W - w) / 2 : 7;
    r.forEach((it, ci) => {
      const x = x0 + ci * (cw + gap), h = hs[ri], i = n++, press = l.down === i ? 1.6 : 0;
      it.rects = [[x, y, w, h]];
      it.nudge = Math.max(0, (it.nudge || 0) - dt * 3);
      c.save(); c.translate(x + w / 2 + Math.sin(it.nudge * 18) * it.nudge * 3, y + h / 2 + press); c.rotate((i % 2 ? 0.012 : -0.01) * (cols > 1 ? 1.4 : 1));
      if (it.glow || (showFocus() && l.i === i)) { c.fillStyle = '#ffe58a'; c.globalAlpha = it.glow ? 0.45 + 0.35 * Math.sin(performance.now() / 170) : 0.9; c.fillRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6); c.globalAlpha = 1; }
      c.fillStyle = '#1a182477'; c.fillRect(-w / 2 + 2, -h / 2 + 3 - press, w, h);
      const col = it.color || PAPER;
      panel(c, -w / 2, -h / 2, w, h, mix(col, INK, 0.25), it.disabled ? mix(mix(col, '#8a8698', 0.6), PAPER, 0.1) : mix(col, PAPER, 0.45));
      let ty = -(it.top.length * 14 + it.lines.length * 10.4) / 2 - 1;
      for (const t of it.top) { drawText(c, t, 0, ty, it.disabled ? '#4b465c' : INK, it.size, 'center'); ty += 14; }
      for (const t of it.lines) { drawText(c, t, 0, ty + 1, it.disabled ? '#4b465c' : '#3c364c', s, 'center'); ty += 10.4; }
      c.restore();
    });
    y += hs[ri] + gap;
  });
}
/** Lettering with a dark edge, readable over anything. */
export function inked(c, s, x, y, size, col, align = 'center') {
  drawText(c, s, x, y, INK, size, align); c.strokeStyle = INK; c.lineWidth = Math.max(2.4, size * 0.24); c.lineJoin = 'round'; c.strokeText(fill(s), x, y + size * 0.8); drawText(c, s, x, y, col, size, align);
}
