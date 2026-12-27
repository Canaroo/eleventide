// LAMPLIGHTER, (C) 1983 Wickett Lamp & Electric. One finger, one little man, one street that has to be lit before eleven.
import { fill } from './names.js';
import { game, setScene, transition } from './core.js';
import { view, clamp, rng } from './gfx.js';
import { say, wait, choose, setTextBox, worldBox } from './ui.js';
import { showPad, setDrag, dir } from './touch.js';
import { play, sfx, tuneNote } from './audio.js';

const LEVELS = [{ lamps: 7, dims: 0, sec: 34 }, { lamps: 9, dims: 1, sec: 42 }, { lamps: 9, dims: 2, sec: 50, porch: true }];
const G = '#b8f08a', D = '#3d6b45', A = '#ffd66e';
class Lamplighter {
  constructor(levels) { this.levels = levels; this.t = 0; this.n = 0; this.state = 'title'; this.result = new Promise((r) => { this.finish = r; }); }
  enter() { setTextBox(worldBox); showPad('none'); setDrag((k, x, y) => { if (k === 'rub') this.aim = [x, y]; }); play('chip'); this.run(); }
  get box() { const W = view.W, top = view.st + 58, h = Math.min(view.H - top - view.sb - 34, 330), w = Math.min(W - 14, 210); return { x: (W - w) / 2, y: top, w, h }; }
  setup(n) {
    const l = LEVELS[n], r = rng(11 + n * 7); this.n = n; this.time = 0; this.awake = false; this.sec = l.sec * (game.settings.cozy ? 1.5 : 1); this.aim = null; this.me = { x: 0.5, y: 0.92, s: 0 }; this.lamps = [];
    for (let i = 0; i < l.lamps; i++) { const row = Math.floor(i / 3), c = i % 3; this.lamps.push({ x: 0.17 + c * 0.33 + (r() - 0.5) * 0.12, y: 0.2 + row * 0.24 + (r() - 0.5) * 0.08, on: 0 }); }
    this.dims = Array.from({ length: l.dims }, (_, i) => ({ x: i ? 0.9 : 0.1, y: 0.1, a: i * 2 })); this.porch = l.porch ? { x: 0.5, y: 0.075, on: 0 } : null; this.state = 'play'; showPad('rub');
  }
  async run() {
    await wait(0.8); await say('cab', ['LAMPLIGHTER', 'THE SHIFT ENDS AT ELEVEN. LIGHT EVERY LAMP BEFORE THEY WALK HOME.', 'SLIDE YOUR FINGER. HE FOLLOWS.']);
    for (let i = 0; i < this.levels;) {
      this.setup(i); await new Promise((r) => { this.end = r; }); showPad('none');
      if (this.state === 'late') { sfx('off'); await say('cab', i === 2 ? 'THE WHISTLE GOES. THEY WALK HOME IN THE DARK. THEY KNOW THE WAY. THEY DO NOT MIND.' : 'THE WHISTLE GOES. SOME OF THEM TRIP A LITTLE. IT IS OK.'); const a = await choose([{ id: 'more', label: 'Try again', color: '#9fdc9c' }, { id: 'quit', label: 'Let it be', color: '#c9c5da' }], { cols: 2 }); if (a === 'quit') { this.finish('quit'); return; } continue; }
      sfx('win'); await wait(0.7);
      if (i === 0) await say('cab', ['STREET ONE IS LIT. GOOD WORK, LAMPLIGHTER.', 'NOTE: THE DARK WALKS AROUND ON STREET TWO. IT ISN\'T MEAN. IT JUST LEANS ON THINGS.']);
      else if (i === 1) await say('cab', this.levels > 2 ? ['STREET TWO IS LIT.', 'YOU\'RE UP LATE, _{M}._'] : ['STREET TWO IS LIT.', 'THERE IS A STREET THREE. IT ONLY COMES OUT AT NIGHT.']);
      i++;
    }
    this.state = 'over'; this.finish('done');
  }
  update(dt) {
    this.t += dt; if (this.state !== 'play') return; const b = this.box, m = this.me, v = dir(); this.time += dt;
    let dx = 0, dy = 0; if (v.x || v.y) { dx = v.x; dy = v.y; } else if (this.aim) { dx = this.aim[0] - (b.x + m.x * b.w); dy = this.aim[1] - 18 - (b.y + m.y * b.h); const d = Math.hypot(dx, dy); if (d < 2) dx = dy = 0; else { dx /= d; dy /= d; } }
    m.x = clamp(m.x + dx * 78 * dt / b.w, 0.03, 0.97); m.y = clamp(m.y + dy * 78 * dt / b.h, 0.04, 0.97); if (dx || dy) m.s += dt * 8;
    const near = (o, r) => Math.hypot((o.x - m.x) * b.w, (o.y - m.y) * b.h) < r;
    for (const l of this.lamps) if (!l.on && near(l, 11)) { l.on = 1; sfx('tick'); tuneNote(this.lamps.filter((q) => q.on).length - 1); }
    for (const d of this.dims) { // the dark wanders toward whatever's lit
      const lit = this.lamps.filter((l) => l.on), to = lit.sort((p, q) => Math.hypot(p.x - d.x, p.y - d.y) - Math.hypot(q.x - d.x, q.y - d.y))[0] || { x: 0.5 + Math.cos(this.t + d.a) * 0.4, y: 0.4 }; const ex = (to.x - d.x) * b.w, ey = (to.y - d.y) * b.h, q = Math.hypot(ex, ey) || 1, s = this.awake || near(d, 34) ? -26 : 13;
      d.x = clamp(d.x + (ex / q) * s * dt / b.w, 0.02, 0.98); d.y = clamp(d.y + (ey / q) * s * dt / b.h, 0.02, 0.98); for (const l of lit) if (Math.hypot((l.x - d.x) * b.w, (l.y - d.y) * b.h) < 6 && !this.awake) { l.on = 0; sfx('hiss'); }
    }
    const all = this.lamps.every((l) => l.on); if (all && this.porch && !this.awake) { this.awake = true; sfx('win'); } if (this.porch && all && near(this.porch, 13)) { this.porch.on += dt; if (this.porch.on > 1.6) return this.stop('lit'); } else if (this.porch) this.porch.on = Math.max(0, this.porch.on - dt); else if (all) return this.stop('lit');
    if (this.time > this.sec) this.stop('late');
  }
  stop(s) { this.state = s; showPad('none'); this.end(); }
  draw(c) {
    const W = view.W, H = view.H, b = this.box, u = 1.7; c.fillStyle = '#101513'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'top'; const txt = (s, x, y, z = 12, col = G) => { c.font = `${z}px "Patrick Hand"`; c.fillStyle = col; c.fillText(fill(s), x, y); };
    c.textAlign = 'center'; txt('LAMPLIGHTER', W / 2, view.st + 12, 19, A); const px = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
    if (this.lamps) {
      const k = clamp(this.time / this.sec, 0, 1), mins = Math.floor(k * 60); txt(k >= 1 ? '11:00' : `10:${String(mins).padStart(2, '0')}`, W / 2, view.st + 32, 17, k > 0.8 ? '#ff9072' : G);
      c.strokeStyle = D; c.lineWidth = 1; c.strokeRect(b.x, b.y, b.w, b.h); for (let i = 1; i < 6; i++) px(b.x + 2, b.y + i * b.h / 6, b.w - 4, 1, '#1b2a20'); for (let i = 1; i < 4; i++) px(b.x + i * b.w / 4, b.y + 2, 1, b.h - 4, '#1b2a20');
      const at = (o) => [b.x + o.x * b.w, b.y + o.y * b.h];
      if (this.porch) { const [x, y] = at(this.porch), ready = this.lamps.every((l) => l.on), g = this.porch.on / 1.6; px(x - 13, y - 9, 26, 15, D); px(x - 16, y - 12, 32, 4, G); px(x - 3, y - 3, 6, 9, '#101513'); px(x + 6, y - 4, 4, 4, ready ? (g > 0 || Math.sin(this.t * 6) > 0 ? A : D) : '#101513'); if (g > 0) { c.globalAlpha = g * 0.6; c.fillStyle = A; c.beginPath(); c.arc(x + 8, y - 2, 6 + g * 20, 0, 7); c.fill(); c.globalAlpha = 1; } }
      for (const l of this.lamps) { const [x, y] = at(l); if (l.on) { c.globalAlpha = 0.25; c.fillStyle = A; c.beginPath(); c.arc(x, y - 9, 16, 0, 7); c.fill(); c.globalAlpha = 1; } px(x - 1, y - 8, 2, 12, l.on ? G : D); px(x - 4, y - 13, 8, 6, l.on ? A : D); px(x - 3, y + 4, 6, 2, D); }
      for (const d of this.dims) { const [x, y] = at(d), o = Math.sin(this.t * 3 + d.a) * 1.5; px(x - 7, y - 6 + o, 14, 11, '#4a3f6e'); px(x - 4, y - 9 + o, 8, 4, '#4a3f6e'); px(x - 4, y - 3 + o, 2, 3, G); px(x + 2, y - 3 + o, 2, 3, G); }
      const [x, y] = at(this.me), f = Math.floor(this.me.s) % 2; px(x - 2 * u, y - 7 * u, 4 * u, 3 * u, G); px(x - 3 * u, y - 8 * u, 6 * u, u, A); px(x - 2 * u, y - 4 * u, 4 * u, 4 * u, G); px(x - 2 * u, y, u, (f ? 2 : 1) * u, G); px(x + u, y, u, (f ? 1 : 2) * u, G); px(x + 3 * u, y - 5 * u, u, 5 * u, A);
      txt(this.awake ? 'GO HOME' : `STREET ${this.n + 1}`, W / 2, b.y + b.h + 6, 12, D);
    } else { txt('(C) 1983', W / 2, H * 0.3, 12, D); ['WLT', 'WLT', 'WLT', 'WLT', 'WLT'].forEach((s, i) => { txt(`${i + 1}.  ${s}  ${(1100 - i * 1)}`, W / 2, H * 0.36 + i * 20, 15, i ? G : A); }); }
    if (this.table) { px(b.x, b.y, b.w, b.h, '#101513'); txt('HIGH SCORES', W / 2, b.y + 18, 17, A); this.table.forEach((s, i) => txt(`${i + 1}.  ${s}`, W / 2, b.y + 54 + i * 24, 16, s.startsWith('WLT') ? G : A)); }
    c.globalAlpha = 0.12; for (let y = 0; y < H; y += 3) px(0, y, W, 1, '#000000'); c.globalAlpha = 1;
    { const g = c.createRadialGradient(W / 2, H * 0.45, W * 0.3, W / 2, H * 0.45, H * 0.62); g.addColorStop(0, '#8fe0a014'); g.addColorStop(0.7, '#00000000'); g.addColorStop(1, '#000000b0'); c.fillStyle = g; c.fillRect(0, 0, W, H); } // the bulge of the glass
    c.lineJoin = 'round'; for (const [w, col] of [[11, '#3f3670'], [7, '#5f5490'], [1.6, '#8a7fc0']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.roundRect(1, 1, W - 2, H - 2, 16); c.stroke(); }
  }
}
export async function playLamplighter({ levels = 2, after } = {}) {
  const back = game.scene, sc = new Lamplighter(levels); let r; await transition(() => setScene(sc)); r = await sc.result; if (after) await after(sc, r); showPad('none'); await transition(() => setScene(back)); return r;
}
