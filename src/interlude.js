// Quiet pages: colour, music and clutter fall away and there is only paper, one drawing and a line of text.
// The single thing allowed to keep its colour is Nell's yellow.
import { game, setScene, transition } from './core.js';
import { view, put, canvas, Pencil, PAPER, clamp } from './gfx.js';
import { say, wait } from './ui.js';
import { showPad } from './touch.js';
import { play } from './audio.js';

/** pages: [{ art, nell, lines: [...] }]. Resolves with the page still showing; `then` swaps in the next scene. */
export async function interlude(pages, then) {
  const back = game.scene, scene = new Pages();
  await transition(() => setScene(scene));
  for (const p of pages) { await scene.turn(p); await say('page', p.lines); }
  showPad('none');
  await transition(() => { setScene(back); then?.(); });
}
class Pages {
  constructor() { this.t = 0; this.art = null; this.age = 0; this.fade = 0; this.want = 0; }
  enter() { play('page'); showPad('none'); }
  resize() { this.paper = null; }
  async turn(p) {
    showPad('none'); this.want = 0; if (this.art) await wait(0.45);
    this.art = p.art; this.nell = p.nell; this.him = p.him; this.age = 0; this.want = 1; await wait(view.still ? 0.5 : 1.25);
  }
  update(dt) { this.t += dt; this.age += dt; this.fade = clamp(this.fade + (this.want ? dt : -dt) * 2.6, 0, 1); }
  draw(c) {
    const W = view.W, H = view.H, x = W / 2, y = H * 0.4;
    if (!this.paper) {
      this.paper = canvas(W * 2, H * 2); const b = this.paper.getContext('2d'); b.scale(2, 2); b.fillStyle = PAPER; b.fillRect(0, 0, W, H);
      const p = new Pencil(b, 8); p.scribble(0, 0, W, H, '#cfc4b0', { gap: 9, w: 0.7, alpha: 0.28, angle: -0.85 });
    }
    c.drawImage(this.paper, 0, 0, W, H);
    if (!this.art) return;
    // The drawing is scribbled in from corner to corner, and rubbed out with a fade
    const k = view.still ? 1 : clamp(this.age / 1.15, 0, 1), n = 13, R = 105;
    c.save(); c.globalAlpha = this.fade; c.beginPath();
    for (let i = 0; i < n; i++) { const f = clamp(k * n - i, 0, 1); if (!f) break; const o = -R + (i + 0.5) * (2 * R / n), w = R / n + 1.5; c.rect(x - R + (i % 2 ? 2 * R * (1 - f) : 0), y + o - w, 2 * R * f, w * 2); }
    c.clip(); put(c, this.art, x, y, { sx: 1.1, sy: 1.1, q: 1.1 });
    if (this.nell) put(c, 'nell', x + this.nell[0], y + this.nell[1], { sx: 1.3, sy: 1.3, q: 1.3 });
    if (this.him) put(c, 'blank', x + this.him[0], y + this.him[1], { sx: 1.2, sy: 1.2, q: 1.2, alpha: clamp((this.age - 1.4) / 2, 0, 0.9) });
    c.restore();
  }
}
