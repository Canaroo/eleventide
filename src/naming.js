// Who this is about. A page of pencil letters: tap them out, or type on a keyboard if there is one.
import { game, setScene, transition, applySettings } from './core.js';
import { view, put, panel, drawText, textWidth, canvas, Pencil, PAPER, INK, mix } from './gfx.js';
import { say, choose, setTextBox, worldBox, inked } from './ui.js';
import { showPad, currentList, showFocus, setTyping } from './touch.js';
import { sfx, play } from './audio.js';
import { DEFAULTS, MAX, tidy, reply, setNames } from './names.js';

const PLAIN = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], MARKED = [...'ÁÀÂÄÃÅÇÉÈÊËÍÌÎÏÑÓÒÔÖÕØÚÙÛÜÝ\'-'], COLS = 7;
const ASK = { me: ['You\'re fifteen.', 'What do people call you?'], sis: ['You have a little sister.', 'What\'s her name?'] };
/** The same two questions, asked in the middle of Thursday. */
const STORY = { me: ['Her keys are gone from the bowl. Yours have a tag on.', 'What\'s on the tag?'], sis: ['You go to the bottom of the stairs.', 'What do you shout?'] };
class Naming {
  constructor(who, start, story) { this.who = who; this.ask = (story ? STORY : ASK)[who]; this.word = start; this.fresh = true; this.t = 0; this.page = 0; this.done = new Promise((r) => { this.finish = r; }); }
  enter() { setTextBox(worldBox); this.open(); }
  leave() { setTyping(null); }
  resize() { this.bg = null; }
  open() {
    const keys = this.page ? MARKED : PLAIN;
    this.items = [...keys.map((k) => ({ id: 'k' + k, k })), { id: 'page', label: this.page ? 'ABC' : 'é ñ' }, { id: 'rub', label: 'Rub out' }, { id: 'done', label: 'That\'s it' }].map((i) => ({ ...i, rects: [] }));
    this.place(); showPad('battle', { items: this.items, cols: COLS, start: 'done', done: (id) => this.hit(id) }); setTyping((k) => this.type(k));
  }
  /** Rows of seven letters, then the wide cards along the bottom. */
  place() {
    const W = view.W, H = view.H, w = Math.min(W - 10, 230), x0 = (W - w) / 2, keys = this.items.length - 3, rows = Math.ceil(keys / COLS), side = H < 260, foot = H - view.sb - 6, ch = Math.min(27, (foot - view.st - (side ? 66 : 128)) / (rows + 1.2)), cw = w / COLS, y0 = foot - ch * (rows + 1.2);
    this.items.forEach((it, i) => { if (i < keys) it.rects = [[x0 + (i % COLS) * cw, y0 + Math.floor(i / COLS) * ch, cw, ch]]; });
    [['page', 0, 0.2], ['rub', 0.21, 0.31], ['done', 0.53, 0.47]].forEach(([id, a, b]) => { this.items.find((i) => i.id === id).rects = [[x0 + a * w + 1, foot - ch * 1.1, b * w - 2, ch * 1.1]]; }); this.top = y0; this.ch = ch;
  }
  type(k) { if (k === 'Enter') this.hit('done'); else if (k === 'Backspace') this.hit('rub'); else if (/^[\p{L}'-]$/u.test(k)) this.hit('k' + k); else return false; return true; }
  hit(id) {
    if (this.busy) return;
    if (id === 'page') { this.page ^= 1; this.open(); return; }
    if (id === 'done') { this.settle(); return; }
    if (id === 'rub') { this.word = this.fresh ? '' : [...this.word].slice(0, -1).join(''); this.fresh = false; sfx('rub'); return; }
    const was = this.fresh ? '' : this.word, next = tidy(was + (was && !/['-]$/.test(was) ? id.slice(1).toLocaleLowerCase('en') : id.slice(1))); // the first letter writes over the name that was filled in
    if (next === was || [...next].length > MAX || this.wide(next)) { sfx('back'); this.nudge = 1; return; }
    this.word = next; this.fresh = false; sfx('tick');
  }
  wide(s) { this.probe ||= canvas(1, 1).getContext('2d'); return textWidth(this.probe, s, 11.5) > 58; }
  async settle() {
    this.busy = true; setTyping(null); const r = reply(this.who, this.word, this.other); await say(...r.say);
    if (r.ok) { const a = await choose([{ id: 'yes', label: 'Yes', sub: this.word, color: '#ffd66e' }, { id: 'back', label: 'Not quite', sub: 'Change it', color: '#b9b2d6' }], { cols: 2, title: this.who === 'me' ? 'Is that him?' : 'Is that her?' }); if (a === 'yes') { sfx('item'); this.finish(tidy(this.word)); return; } }
    this.busy = false; this.open();
  }
  update(dt) { this.t += dt; this.nudge = Math.max(0, (this.nudge || 0) - dt * 3); }
  draw(c) {
    const W = view.W, H = view.H, me = this.who === 'me', col = me ? '#2fa79c' : '#d9a21f';
    if (!this.bg) { this.bg = canvas(W * 2, H * 2); const b = this.bg.getContext('2d'); b.scale(2, 2); b.fillStyle = PAPER; b.fillRect(0, 0, W, H); const p = new Pencil(b, 12); p.scribble(0, 0, W, H, '#cfc4b0', { gap: 9, w: 0.7, alpha: 0.28 }); for (let y = 20; y < H; y += 13) p.line([[4, y], [W - 4, y]], '#8fa9cf', 0.4, { alpha: 0.35, smooth: false }); }
    c.drawImage(this.bg, 0, 0, W, H); this.place(); const top = view.st + 6, side = H < 260, room = this.top - top, [a, q] = this.ask;
    if (!side) drawText(c, a, W / 2, top, '#6d6678', 11.5, 'center'); drawText(c, q, W / 2, top + (side ? 0 : 15), INK, side ? 14 : 18, 'center');
    const ny = this.top - (side ? 30 : 34), s = side ? 0 : Math.min(2.7, (room - 78) / 34), sway = Math.sin(this.nudge * 18) * this.nudge * 4; // the drawing stands on the line its name goes on
    if (s > 0.8) { put(c, me ? 'me' : 'sis', W / 2 - (me ? 12 : 0), ny - 6, { arg: me ? 'down0' : '', sx: s, sy: s, q: s }); if (me) put(c, 'crouton', W / 2 + 17 * s * 0.62 + 12, ny - 5, { arg: this.t % 4 < 0.2 ? 'blink' : 'sit', sx: s * 0.9, sy: s * 0.9, q: s }); }
    c.strokeStyle = INK; c.lineWidth = 0.9; c.beginPath(); c.moveTo(W / 2 - 74, ny + 23); c.quadraticCurveTo(W / 2, ny + 24.6, W / 2 + 74, ny + 22.6); c.stroke();
    const w = textWidth(c, this.word, 22); drawText(c, this.word, W / 2 + sway, ny + 1, this.fresh ? '#8f8794' : mix(col, INK, 0.35), 22, 'center');
    if (!this.busy && this.t % 1 < 0.55) { c.fillStyle = INK; c.fillRect(W / 2 + (this.fresh ? -w / 2 - 3 : w / 2 + 2), ny + 4, 1.2, 16); }
    if (this.busy) return; const l = currentList(); if (!l) return;
    l.items.forEach((it, i) => { const [rx, ry, rw, rh] = it.rects[0], x = rx + 1, y = ry + 1, ww = rw - 2, h = rh - 2, on = l.down === i || (showFocus() && l.i === i), wide = !it.k; panel(c, x, y + (l.down === i ? 1.2 : 0), ww, h, wide ? (it.id === 'done' ? '#d9a21f' : '#8f86b8') : '#b3a98f', on ? '#ffe58a' : it.id === 'done' ? '#ffe9a8' : '#fffaf0'); const z = wide ? 13 : Math.min(17, h * 0.7); drawText(c, it.k || it.label, x + ww / 2, y + h / 2 - z * 0.55 + (l.down === i ? 1.2 : 0), INK, z, 'center'); });
  }
}
export const named = () => !!(game.settings.names?.me && game.settings.names?.sis);
/** Ask for both names (or just one, in the middle of the story), then carry on to `next`, or back to where you were. */
export async function nameThem(next, only) {
  const back = game.scene, old = game.settings.names || {}, got = { ...old };
  for (const who of only ? [only] : ['me', 'sis']) { const sc = new Naming(who, old[who] || DEFAULTS[who], !!only); sc.other = who === 'me' ? got.sis : got.me; await transition(() => { setScene(sc); play('page'); }); got[who] = await sc.done; }
  game.settings.names = got; setNames(got); applySettings(); showPad('none');
  await transition(() => (next ? next() : setScene(back)));
}
