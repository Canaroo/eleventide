// Two small things to do with one finger: tune an old radio, and pick out the lit windows of a town.
import { game, setScene, transition } from './core.js';
import { view, canvas, Pencil, PAPER, INK, clamp, mix, put, drawText } from './gfx.js';
import { say, wait, setTextBox, worldBox, inked } from './ui.js';
import { showPad, setDrag, dir } from './touch.js';
import { play, sfx, humTune } from './audio.js';
import { strokes, box, round, flat } from './mainstreet.js';

/* ---------- The radio ---------- */
const STATIONS = [
  { at: 0.2, name: '6.2', lines: ['...the _Harlow Polka Hour,_ and this one goes out to Margie, on Fourth Street, from everybody who ever ate her tuna noodle...'] },
  { at: 0.5, name: '8.5', lines: ['...bottom of the ninth, two out, and I\'ll tell you, folks, nobody\'s left their seat...', '_...nobody wants to be the one who goes home early..._'] },
  { at: 0.83, name: '11.0', lines: ['...', '_...and it\'s a cool, clear Friday here in Wickett..._'] },
];
class Radio {
  constructor() { this.t = 0; this.x = 0.04; this.got = new Set(); this.hold = 0; this.done = new Promise((r) => { this.finish = r; }); }
  enter() { setTextBox(worldBox); play('still'); this.open(); }
  open() { showPad('rub'); setDrag((k, x, y, start) => { if (k !== 'rub') return; if (start) this.px = x; this.x = clamp(this.x + (x - (this.px ?? x)) / (view.W * 0.86), 0, 1); this.px = x; this.moved = true; }); }
  resize() { this.bg = null; }
  get near() { return STATIONS.find((s) => Math.abs(s.at - this.x) < 0.035); }
  update(dt) {
    this.t += dt; if (this.busy) return; const v = dir(); if (v.x) { this.x = clamp(this.x + v.x * dt * 0.3, 0, 1); this.moved = true; }
    const s = this.near; if (!s || this.got.has(s)) { this.hold = 0; if (this.moved && this.t > (this.hissAt || 0)) { this.hissAt = this.t + 0.8; sfx('hiss'); } return; }
    if (s.at > 0.8 && this.got.size < 2) { this.hold = 0; this.faint = 1; return; }
    this.hold += dt; if (this.hold > 0.9) this.listen(s);
  }
  async listen(s) { this.busy = true; showPad('none'); sfx('tick'); this.x = s.at; await say('radio', ...s.lines); this.got.add(s); this.hold = 0; if (this.got.size === 3) { const n = humTune('him', 5); await wait(Math.max(1.4, n)); this.finish(true); return; } this.busy = false; this.open(); }
  draw(c) {
    const W = view.W, H = view.H, cy = H * 0.46, w = Math.min(W - 16, 200), x0 = (W - w) / 2, warm = this.got.size / 3, s = this.near;
    if (!this.bg) { this.bg = canvas(W * 2, H * 2); const b = this.bg.getContext('2d'); b.scale(2, 2); b.fillStyle = '#4a4478'; b.fillRect(0, 0, W, H); const p = new Pencil(b, 5), up = () => 1.52, S = (pts, col, q) => strokes(p, pts, col, { len: 9, ...q }), B = (x, y, a, h, col, q) => S(box(x, y, a, h), col, q);
      B(-4, -4, W + 8, cy + 80, '#4a4478', { edge: 0, angle: up, light: (u, v, x, y) => 0.95 - Math.hypot(x - W / 2, y - cy) / 210 }); for (let x = 6; x < W; x += 24) for (let y = 12 + (x % 48 ? 18 : 0); y < cy + 60; y += 36) { p.dot(x, y, 1.3, '#9a86b8'); p.line([[x, y + 2], [x, y + 7]], '#7a6aa0', 0.8); }
      B(-5, cy + 70, W + 10, H, '#a8714a', { angle: flat, len: 14, light: (u, v, x) => 0.95 - v * 0.7 - Math.abs(x - W / 2) / W * 0.5 }); for (let y = cy + 104, h = 26; y < H; y += h, h *= 1.3) p.line([[-4, y], [W + 4, y]], '#6a4230', 0.9); S(round(W / 2, cy + 80, w * 0.56, 11), '#4a2f3a', { edge: 0, alpha: 0.6 }); for (const e of [0.14, 0.86]) B(x0 + w * e - 7, cy + 70, 14, 9, '#5a3426');
      S([[x0, cy + 74], [x0, cy - 34], [x0 + 8, cy - 58], [x0 + 26, cy - 76], [x0 + 46, cy - 82], [x0 + w - 46, cy - 82], [x0 + w - 26, cy - 76], [x0 + w - 8, cy - 58], [x0 + w, cy - 34], [x0 + w, cy + 74]], '#b06a40', { edge: 1.6, angle: up, len: 13, light: (u, v) => 0.95 - Math.abs(u - 0.42) * 0.7 - v * 0.2 }); S([[x0 + 16, cy - 6], [x0 + 16, cy - 40], [x0 + 30, cy - 62], [x0 + 50, cy - 70], [x0 + w - 50, cy - 70], [x0 + w - 30, cy - 62], [x0 + w - 16, cy - 40], [x0 + w - 16, cy - 6]], '#d9a860', { angle: flat, len: 3, light: (u, v) => 0.9 - v * 0.35 }); for (let i = 0; i < 9; i++) { const q = i / 8, x = x0 + 30 + q * (w - 60), a = Math.sin(q * 3.14) * 14; B(x - 2.4, cy - 50 - a, 4.8, 42 + a, '#8a4f34', { angle: up, edge: 0.8 }); }
      B(x0 + 8, cy - 1, w - 16, 31, '#6a3d2a', { angle: flat }); B(x0 + 11, cy + 2, w - 22, 25, '#ffefb8', { dens: 0.4, edge: 0.8 }); for (const q of [0.22, 0.78]) { const x = x0 + w * q, y = cy + 51; S(round(x, y, 16, 16), '#6a3d2a', {}); S(round(x, y, 13, 13), '#f0d9a0', { angle: (a, b2) => Math.atan2(b2 - y, a - x) + 1.57, len: 4 }); p.line([[x, y], [x + (q < 0.5 ? -5 : 6), y - 9]], INK, 1.8); } B(W / 2 - 24, cy + 44, 48, 13, '#e6c05a', { angle: flat }); p.text('HARLOW', W / 2, cy + 45.6, '#6a3d2a', 9); }
    c.drawImage(this.bg, 0, 0, W, H); const g = c.createRadialGradient(W / 2, cy + 14, 0, W / 2, cy + 14, 130); g.addColorStop(0, '#ffcf73' + (warm > 0.6 ? 'aa' : warm > 0.3 ? '88' : '55')); g.addColorStop(1, '#ffcf7300'); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
    for (let i = 0; i <= 20; i++) { c.fillStyle = INK; c.fillRect(x0 + 16 + i * (w - 32) / 20, cy + 6, 1, i % 5 ? 5 : 9); } STATIONS.forEach((q) => { const x = x0 + 16 + q.at * (w - 32), on = this.got.has(q); drawText(c, q.name, x, cy + 15, on ? '#c9483f' : mix(INK, '#fff0c0', 0.3), 10, 'center'); if (on) { c.fillStyle = '#c9483f'; c.beginPath(); c.arc(x, cy + 5, 2, 0, 7); c.fill(); } });
    const x = x0 + 16 + this.x * (w - 32) + (s ? 0 : (view.still ? 0 : Math.sin(this.t * 40) * 0.5)); c.fillStyle = '#c9483f'; c.fillRect(x - 1, cy + 1, 2.2, 28);
    if (!s && !view.still) { c.strokeStyle = '#d9d2ea'; c.globalAlpha = 0.35; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = x0 + i * w / 40, b = cy - 96 + Math.sin(i * 9.1 + this.t * 30) * 7 * Math.sin(this.t * 7 + i); i ? c.lineTo(a, b) : c.moveTo(a, b); } c.stroke(); c.globalAlpha = 1; } else if (s) put(c, 'note', W / 2 + 40, cy - 92 + Math.sin(this.t * 3) * 3, {});
    if (!this.busy) inked(c, this.faint && s?.at > 0.8 && this.got.size < 2 ? 'Too faint. Warm it up on the others first' : 'Slide a finger to turn the dial', W / 2, H - view.sb - 44, 13.5, '#ffe9a8');
  }
}
/** Resolves true once all three stations have been found. */
export async function radio() { const back = game.scene, sc = new Radio(); await transition(() => setScene(sc)); const ok = await sc.done; showPad('none'); await transition(() => setScene(back)); return ok; }

/* ---------- Tap the lit windows ---------- */
class Windows {
  constructor(paint, spots, need) { this.paint = paint; this.spots = spots; this.need = need; this.t = 0; this.got = new Set(); this.done = new Promise((r) => { this.finish = r; }); }
  enter() { setTextBox(worldBox); this.open(); }
  open() { showPad('rub'); this.at = null; setDrag((k, x, y, start) => { if (k === 'rub' && start) this.tap(x, y); }); }
  resize() { this.bg = null; }
  pos(s) { return [s.x * view.W, s.y * view.H]; }
  tap(x, y) { if (this.busy) return; let b = null, bd = 26; for (const s of this.spots) { const [a, q] = this.pos(s), d = Math.hypot(a - x, q - y); if (d < bd && !this.got.has(s)) { bd = d; b = s; } } if (b) this.tell(b); }
  async tell(s) { this.busy = true; showPad('none'); sfx('tick'); this.got.add(s); for (const [who, ...l] of s.lines) await say(who, ...l); this.busy = false; if (this.got.size >= this.need) this.finish(); else this.open(); }
  update(dt) { this.t += dt; if (!this.busy && dir().x && !this.key) { this.key = 1; const s = this.spots.find((q) => !this.got.has(q)); if (s) this.tell(s); } else if (!dir().x) this.key = 0; }
  draw(c) {
    const W = view.W, H = view.H, k = Math.min(3, view.k); if (!this.bg) { this.bg = canvas(W * k, H * k); const b = this.bg.getContext('2d'); b.scale(k, k); this.paint(new Pencil(b, 23), W, H); } c.drawImage(this.bg, 0, 0, W, H);
    for (const s of this.spots) { const [x, y] = this.pos(s), on = this.got.has(s), r = on ? 26 : 13 + Math.sin(this.t * 2.4 + s.x * 9) * 3, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, on ? '#ffd98acc' : '#ffc26699'); g.addColorStop(1, '#ffc26600'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.fillStyle = on ? '#fff3c8' : '#ffd36e'; c.fillRect(x - 2.6, y - 3.2, 5.2, 6.4); c.strokeStyle = INK; c.lineWidth = 0.7; c.strokeRect(x - 2.6, y - 3.2, 5.2, 6.4); }
    if (!this.busy) inked(c, `Tap a lit window (${this.got.size} of ${this.need})`, W / 2, H - view.sb - 40, 14, '#ffe9a8');
  }
}
export async function windows(paint, spots, need, after) { const back = game.scene, sc = new Windows(paint, spots, need); await transition(() => setScene(sc)); await sc.done; await after?.(sc); showPad('none'); await transition(() => setScene(back)); }
