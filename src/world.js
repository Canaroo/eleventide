// The overworld: walking, following, talking, lighting and room changes.
import { game, transition, save } from './core.js';
import { view, put, defBox, canvas, Pencil, clamp, lerp, mix, drawText, panel, textWidth, wrapText, INK } from './gfx.js';
import { plain } from './richtext.js';
import { say, voiceColor, setTextBox, talking, worldBox, inked, ABORT } from './ui.js';
import { showPad, dir, padMode, setDrag, walkStick } from './touch.js';
import { play, sfx, voice, setHum } from './audio.js';
import { ROOMS } from './rooms.js';
import { openMenu } from './screens.js';
import { noticed, coloured, hour, maxHpFor } from './rules.js';
import { drawMarks, drawGoal, drawExits, glint, isPerson } from './cues.js';
import { spotNear, SPOT_LINES } from './rituals.js';
import { drawJournal } from './journal.js';
import { drawPage, leafAt } from './mainstreet.js';
import { bakeFar, drawFar, cast, fall, spill, drawNear } from './storybook.js';

const T = 16, SPEED = 80, GAP = 21;

const kept = new Map();
export class World {
  constructor() { this.busy = false; this.t = 0; this.load(game.state.room, game.state.spawn); if (game.state.pos) Object.assign(this.p, game.state.pos); this.unstick(); this.resetTrail(); }
  enter() {
    setTextBox(worldBox); this.goal = null; setDrag((kind) => { if (kind === 'walk') { this.goal = null; this.learn('drag'); } });
    play(this.room.music); showPad('world'); game.playing = true;
    if (!this.started) { this.started = true; this.arrive(); }
  }
  leave() { game.playing = false; }
  resize() { this.baked = null; }
  get grey() { this.greyNow = lerp(this.greyNow ?? (this.room.grey || 0), this.warm ? 0.15 : this.room.grey || 0, 0.03); return this.room.grey ? this.greyNow : (this.greyNow = 0); }

  load(id, spawn) {
    this.room = ROOMS[id]; this.id = id; this.baked = null; this.banner = 2.6;
    const [x, y, d] = this.room.spawns[spawn] || Object.values(this.room.spawns)[0];
    this.p = { x, y, dir: d, step: 0, moving: false };
    this.hero = this.room.hero; this.palWho = this.room.pal; this.pal = this.room.pal ? { x, y: y - 40, dir: d, step: 0, idle: 0 } : null; this.palSide = 1; this.balloons = []; this.asking = null; this.talkOn = null; this.fence = 0; this.roof = 0; this.emotes = []; this.crowd = null; this.warm = false; this.dark = false;
    this.refresh(); this.resetTrail();
  }
  /** Rebuild the room's objects from the save flags. */
  refresh() { setHum(coloured(noticed(game.state.flags))); this.ents = this.room.ents(game.state.flags, this).filter(Boolean); }
  resetTrail() {
    const p = this.p, back = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[p.dir];
    this.trail = [];
    for (let i = GAP; i >= 0; i--) this.trail.push([p.x + back[0] * i, p.y + back[1] * i, p.dir]);
    this.cat = { x: this.trail[0][0], y: this.trail[0][1], dir: p.dir, step: 0, idle: 0, moving: false };
  }
  /** Run a scripted moment; the player can't move until it ends. */
  async run(fn) {
    if (this.busy) { if (this.arriving) this.next = fn; return; } // a room's own scene waits for the one that brought you here
    this.busy = true; this.p.moving = false; this.goal = null;
    try { await fn(this); } catch (e) { if (e !== ABORT) throw e; } finally { this.busy = false; if (game.scene === this && padMode() !== 'world') showPad('world'); }
    const next = this.next; this.next = null; if (next && game.scene === this) await this.run(next);
  }
  arrive() { this.arriving = true; try { this.room.onEnter?.(this); } finally { this.arriving = false; } }
  async goto(id, spawn) {
    sfx('door');
    await transition(() => { this.load(id, spawn); play(this.room.music); });
    this.checkpoint(id, spawn);
    this.arrive();
  }
  checkpoint(id = this.id, spawn = game.state.spawn) {
    const s = game.state; s.room = id; s.spawn = spawn; s.pos = { x: this.p.x, y: this.p.y, dir: this.p.dir }; save();
  }

  solid(x, y) {
    if ((this.fence && y > this.fence) || (this.roof && y < this.roof)) return true;
    const r = this.room, tx = Math.floor(x / T), ty = Math.floor(y / T);
    if (tx < 0 || ty < 0 || tx >= r.w || ty >= r.h || r.solid(tx, ty, game.state.flags)) return true;
    return this.ents.some((e) => e.solid && Math.abs(x - e.x) < e.solid[0] && y > e.y - e.solid[1] && y < e.y + (e.solid[2] ?? 2));
  }
  blocked(x, y) { return this.solid(x - 5, y) || this.solid(x + 5, y) || this.solid(x - 5, y - 5) || this.solid(x + 5, y - 5) || this.solid(x, y) || this.solid(x, y - 5); }

  /** Never leave the player inside something solid: step to the nearest spot that connects to the way in. */
  unstick() {
    const p = this.p; if (!this.blocked(p.x, p.y)) return false;
    const G = 4, w = this.room.w * 4, h = this.room.h * 4, at = (n) => [(n % w) * G + 2, Math.floor(n / w) * G + 2], seen = new Set(), q = [];
    for (const [x, y] of Object.values(this.room.spawns)) { const n = Math.floor(y / G) * w + Math.floor(x / G); seen.add(n); q.push(n); }
    let best = null, bd = 1e9;
    for (let k = 0; k < q.length; k++) {
      const n = q[k], [x, y] = at(n), d = Math.hypot(x - p.x, y - p.y), i = n % w;
      if (d < bd && !this.blocked(x, y)) { bd = d; best = [x, y]; }
      for (const m of [i > 0 ? n - 1 : -1, i < w - 1 ? n + 1 : -1, n - w, n + w]) if (m >= 0 && m < w * h && !seen.has(m) && !this.blocked(...at(m))) { seen.add(m); q.push(m); }
    }
    if (!best) best = Object.values(this.room.spawns)[0];
    p.x = best[0]; p.y = best[1]; this.goal = null; this.resetTrail(); return true;
  }

  update(dt) {
    if (!this.busy && !game.trans && this.unstick()) this.checkpoint();
    this.t += dt; this.banner -= dt; if (this.seat) { const s = game.state, q = this.seat; q.t += dt; if ((q.n = (q.n || 0) + dt) > 0.5 && s.hp < maxHpFor(s.level)) { q.n = 0; s.hp++; } } if (this.ring) this.ring.t += dt * 2.2;
    const p = this.p; let v = this.busy || game.trans ? { x: 0, y: 0 } : dir();
    if (v.x || v.y) this.goal = null; else if (this.goal && !this.busy) v = this.follow(dt);
    p.moving = false;
    if (v.x || v.y) {
      p.dir = Math.abs(v.x) > Math.abs(v.y) + 0.01 ? (v.x > 0 ? 'right' : 'left') : Math.abs(v.y) > Math.abs(v.x) + 0.01 ? (v.y > 0 ? 'down' : 'up') : (['left', 'right'].includes(p.dir) ? (v.x > 0 ? 'right' : 'left') : (v.y > 0 ? 'down' : 'up'));
      const s = SPEED * (this.room.pace || 1) * dt, ox = p.x, oy = p.y;
      if (!this.blocked(p.x + v.x * s, p.y)) p.x += v.x * s;
      else if (!v.y) for (const o of [4, -4, 8, -8]) if (!this.blocked(p.x + v.x * s, p.y + o)) { if (!this.blocked(p.x, p.y + Math.sign(o) * s * 0.7)) p.y += Math.sign(o) * s * 0.7; break; }
      if (!this.blocked(p.x, p.y + v.y * s)) p.y += v.y * s;
      else if (!v.x) for (const o of [4, -4, 8, -8]) if (!this.blocked(p.x + o, p.y + v.y * s)) { if (!this.blocked(p.x + Math.sign(o) * s * 0.7, p.y)) p.x += Math.sign(o) * s * 0.7; break; }
      const d = Math.hypot(p.x - ox, p.y - oy);
      if (this.goal) this.goal.still = d < 0.15 ? this.goal.still + dt : 0;
      if (d > 0.01) { p.moving = true; p.step += d; this.pushTrail(); }
    }
    if (!p.moving) p.step = 0; this.rest = p.moving || this.busy ? 0 : (this.rest || 0) + dt;
    this.updateCat(dt); this.updatePal(dt); this.updateTalk(dt);
    for (const e of this.ents) e.update?.(e, dt, this);
    this.near = this.busy ? null : this.findNear();
    if (!this.busy && !game.trans) {
      for (const e of this.ents) {
        if (e.touch && p.x > e.touch[0] && p.x < e.touch[2] && p.y > e.touch[1] && p.y < e.touch[3]) { this.run(() => e.onTouch(this, e)); break; }
      }
    }
  }
  pushTrail() {
    const last = this.trail[this.trail.length - 1], p = this.p, d = Math.hypot(p.x - last[0], p.y - last[1]), n = Math.floor(d);
    for (let i = 1; i <= n; i++) this.trail.push([lerp(last[0], p.x, i / d), lerp(last[1], p.y, i / d), p.dir]);
    if (this.trail.length > 120) this.trail.splice(0, this.trail.length - 120);
  }
  updateCat(dt) {
    const c = this.cat;
    if (this.catHop) { const h = this.catHop; h.t = Math.min(1, h.t + dt / h.dur); if (h.t >= 1) { this.catHop = null; } return; }
    const goal = this.trail[Math.max(0, this.trail.length - 1 - GAP)], dx = goal[0] - c.x, dy = goal[1] - c.y, d = Math.hypot(dx, dy);
    if (d > 0.6) {
      const s = Math.min(d, SPEED * 1.12 * dt); c.x += (dx / d) * s; c.y += (dy / d) * s; c.step += s; c.moving = true; c.idle = 0;
      c.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    } else { c.moving = false; c.idle += dt; }
    // Leave him alone for a moment near one of his places, and he gets on with whatever it is he does there
    const s = !c.moving && !this.busy && this.hasCat && c.idle > 1.4 ? spotNear(this.id, c.x, c.y) : null; if (s && !this.catAct) { sfx(s.act === 'purr' ? 'purr' : 'tick'); s.t = 0; this.catAct = s; } else if (!s) this.catAct = null; if (this.catAct) this.catAct.t += dt;
  }
  /** Your sister walks beside you, half a step behind, on whichever side she's been given. */
  updatePal(dt) {
    const k = this.pal; if (!k) return;
    const goal = this.trail[Math.max(0, this.trail.length - 1 - 12)]; let gx = goal[0] + 17 * this.palSide; if (this.blocked(gx, goal[1])) gx = goal[0];
    const dx = gx - k.x, dy = goal[1] - 2 - k.y, d = Math.hypot(dx, dy);
    if (d > 1.2) { const s = Math.min(d, SPEED * 1.1 * dt * (d > 30 ? 1.5 : 1)); k.x += (dx / d) * s; k.y += (dy / d) * s; k.step += s; k.idle = 0; k.dir = Math.abs(dx) > Math.abs(dy) * 1.4 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; } else k.idle += dt;
  }
  /** Say something in a balloon without stopping anyone. Resolves when there has been time to read it. */
  says(who, text) { return new Promise((done) => { this.balloons = this.balloons.filter((b) => b.who !== who); const t = plain(text); document.getElementById('live').textContent = t; this.balloons.push({ who, text: t, t: 0, dur: 1.15 + t.length * (game.settings.cozy ? 0.075 : 0.058), done, heard: 0 }); }); }
  /** Offer a few things to say. Resolves with an id, or null if you say nothing at all. */
  ask(options) { return new Promise((done) => { this.asking = { options, t: 0, dur: game.settings.cozy ? 16 : 9, done }; }); }
  answer(id) { const a = this.asking; if (!a) return; this.asking = null; sfx(id ? 'click' : 'back'); if (!id && this.pal) this.emo(this.palWho, '...'); a.done(id); } // saying nothing gets noticed too
  emo(who, kind) { this.emotes.push({ who, kind, t: 0 }); }
  updateTalk(dt) {
    for (const e of this.emotes) e.t += dt; this.emotes = this.emotes.filter((e) => e.t < 1.5);
    if (this.busy || game.trans) return;
    for (const b of this.balloons) { b.t += dt; const n = Math.min(b.text.length, Math.floor(b.t * 34)); if (n > b.heard && n % 2) voice(b.who === 'boy' ? this.hero || 'me' : b.who, b.text[n - 1]); b.heard = n; if (b.t > b.dur && !b.over) { b.over = true; b.done(); } }
    this.balloons = this.balloons.filter((b) => b.t < b.dur + 0.5);
    const a = this.asking; if (a && (a.t += dt) > a.dur) this.answer(null);
  }
  headOf(who) { const k = who === 'cat' ? this.cat : who === 'boy' ? this.p : who === this.palWho && this.pal ? this.pal : this.ents.find((e) => e.art === who || e.who === who) || this.p; return k && [k.x, k.y - (who === 'cat' ? 24 : who === 'sis' ? 31 : 37)]; }
  drawTalk(c, X, Y, W, H) {
    for (const e of this.emotes) { const h = this.headOf(e.who); if (!h) continue; const k = Math.min(1, e.t * 6), y = h[1] - Y - 3 - Math.sin(Math.min(1, e.t * 3) * Math.PI) * 5; c.globalAlpha = Math.min(1, (1.5 - e.t) * 4); panel(c, h[0] - X - 8, y - 13 * k, 16, 14, '#d9a21f', '#fffaf0'); drawText(c, e.kind, h[0] - X, y - 13, INK, 12, 'center'); c.globalAlpha = 1; }
    if (this.busy || game.trans) return;
    // Her words go on one side, his on the other, so they never cover each other
    let floor = 1e9;
    for (const b of [...this.balloons].reverse()) {
      const h = this.headOf(b.who); if (!h) continue;
      const rows = wrapText(c, b.text, Math.min(118, W * 0.62), 12.5), w = Math.max(...rows.map((r) => textWidth(c, r, 12.5))) + 16, hh = rows.length * 13 + 9, side = b.who !== 'boy' ? this.palSide : -this.palSide;
      const x = clamp(h[0] - X - w / 2 + side * 26, 5, W - w - 5); let y = Math.max(view.st + 6, h[1] - Y - hh - 8); if (y + hh > floor) y = Math.max(view.st + 6, floor - hh - 5); floor = y;
      const a = Math.min(1, b.t * 6, (b.dur + 0.5 - b.t) * 3), col = b.who === 'boy' ? '#2fa79c' : voiceColor(b.who), shown = Math.floor(b.t * 34); let n = 0;
      c.globalAlpha = Math.max(0, a); panel(c, x, y, w, hh, col, '#fffaf0');
      c.fillStyle = '#fffaf0'; c.strokeStyle = INK; c.lineWidth = 0.8; const tx = clamp(h[0] - X, x + 8, x + w - 8); c.beginPath(); c.moveTo(tx - 4, y + hh - 1.6); c.lineTo(clamp(h[0] - X, 4, W - 4), Math.min(h[1] - Y, y + hh + 7)); c.lineTo(tx + 4, y + hh - 1.6); c.fill(); c.stroke();
      rows.forEach((r, i) => { drawText(c, r.slice(0, Math.max(0, shown - n)), x + 8, y + 4.5 + i * 13, INK, 12.5); n += r.length + 1; }); c.globalAlpha = 1;
    }
    const q = this.asking; if (!q) return;
    const k = Math.min(1, q.t * 5), left = 1 - q.t / q.dur; let y = Math.min(H - view.sb - 24 - q.options.length * 33, this.p.y - Y + 20);
    for (const [i, o] of q.options.entries()) { // things he could say, hanging in the air until the moment passes
      const w = Math.min(W - 16, textWidth(c, o.text, 14.5) + 26), x = clamp(this.p.x - X - w / 2 + (i % 2 ? 14 : -14), 8, W - w - 8), yy = y + i * 33 + (1 - k) * 10 + (view.still ? 0 : Math.sin(this.t * 2 + i * 1.7) * 1.4);
      o.rect = [x - 4, yy - 3, w + 8, 32]; c.globalAlpha = k * Math.min(1, 0.12 + left * 2.2); panel(c, x, yy, w, 26, '#2fa79c', mix('#2fa79c', '#fffaf0', 0.86)); drawText(c, o.text, x + w / 2, yy + 5, INK, 14.5, 'center');
      c.globalAlpha = 1;
    }
  }
  /** What's in the air: leaves, moths, steam or dust, plus slow cloud shadows outdoors. */
  drawAir(c, W, H, X, Y) {
    const kind = this.room.air, t = view.still ? this.t * 0.3 : this.t; if (!kind) return;
    if (kind === 'leaves') { for (let i = 0; i < 9; i++) { const k = (t * (0.045 + (i % 3) * 0.012) + i * 0.137) % 1, x = (((i * 83 + t * 13 + Math.sin(t * 1.3 + i) * 12 - X) % (W + 30)) + W + 30) % (W + 30) - 15, y = k * (H + 40) - 20; c.save(); c.translate(x, y); c.rotate(t * 1.6 + i); c.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + i))); c.fillStyle = ['#e8a13a', '#d8705a', '#c9b04a'][i % 3]; c.globalAlpha = 0.85; c.beginPath(); c.ellipse(0, 0, 2.8, 1.6, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.4; c.stroke(); c.restore(); } }
    if (kind === 'leaves' || kind === 'moths') {
      for (const e of this.ents) { if (e.art !== 'streetlamp' || !e.light) continue; const lx = e.x - X, ly = e.y - Y - 48; if (ly < -30 || ly > H + 30) continue; for (let i = 0; i < 3; i++) { const a = t * (1.5 + i * 0.4) + e.x + i * 2.1; c.fillStyle = '#fff3c8'; c.globalAlpha = 0.85; c.beginPath(); c.ellipse(lx + Math.cos(a) * (9 + i * 4), ly + Math.sin(a * 1.4) * (6 + i * 2), 1.1, 0.6 + Math.abs(Math.sin(t * 16 + i)) * 0.7, a, 0, 7); c.fill(); } }
      if (!view.still) { const cx = ((t * 5) % (W + 260)) - 130; for (const [ox, oy, r] of [[0, 90, 86], [-70, 260, 104]]) { const g = c.createRadialGradient(cx + ox, oy, 0, cx + ox, oy, r); g.addColorStop(0, '#0f0d2438'); g.addColorStop(1, '#0f0d2400'); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(cx + ox - r, oy - r, r * 2, r * 2); } }
    }
    if (kind === 'steam') for (let i = 0; i < 9; i++) { const k = (t * 0.07 + i * 0.11) % 1, x = ((i * 71 - X * 1.1) % (W + 60) + W + 60) % (W + 60) - 30 + Math.sin(t * 0.6 + i) * 9, y = H * (1.05 - k * 1.1), r = 13 + k * 20, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#fff1d8'); g.addColorStop(1, '#fff1d800'); c.globalAlpha = Math.sin(k * Math.PI) * 0.2; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    if (kind === 'dust') for (let i = 0; i < 22; i++) { const x = (((i * 53 + Math.sin(t * 0.4 + i) * 16 - X) % W) + W) % W, y = (((i * 91 - t * 5 - Y) % H) + H) % H; c.globalAlpha = 0.25 + 0.3 * Math.sin(t + i); c.fillStyle = '#ffeec0'; c.beginPath(); c.arc(x, y, 0.8, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
  /** What an object still has for you: 'star' moves the story on, 'new' is unread, 'more' has something else to say, 'done' has nothing left, 'rest' is always useful. */
  markOf(e) {
    const own = e.mark?.(); if (own) return own;
    return e.talk ? (game.state.flags.read?.[this.id + (e.art || '') + e.x] ? 'done' : 'new') : null;
  }
  hear(e) {
    if (this.markOf(e) === 'star') this.learn('star');
    (game.state.flags.read ||= {})[this.id + (e.art || '') + e.x] = true;
    return this.run(() => e.talk(this, e));
  }
  findNear() {
    const p = this.p, [fx, fy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.dir];
    let best = null, bd = 1e9;
    for (const e of this.ents) {
      if (!e.talk) continue;
      const [rx, ry] = e.reach || [15, 15], ex = e.x, ey = e.y + (e.reachY || 0), dx = p.x + fx * 7 - ex, dy = p.y + fy * 7 - ey;
      if (Math.abs(dx) < rx && Math.abs(dy) < ry) { const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = e; } }
    }
    return best;
  }
  /* ---------- Touch: tap to go, talk, pet or open the bag ---------- */
  learn(what) { const s = game.state; s.learned = { ...s.learned, [what]: true }; }
  tap(sx, sy) {
    if (this.busy || game.trans) return;
    for (const o of this.asking?.options || []) if (o.rect && sx > o.rect[0] && sx < o.rect[0] + o.rect[2] && sy > o.rect[1] && sy < o.rect[1] + o.rect[3]) { this.answer(o.id); return; }
    const x = sx + this.cam.x, y = sy + this.cam.y, p = this.p, f = game.state.flags;
    let best = null, bd = 1e9;
    const offer = (kind, e, ex, top, bottom, half) => {
      if (Math.abs(x - ex) > half || y < top || y > bottom) return;
      const d = Math.hypot(x - ex, (y - (top + bottom) / 2) * 0.7); if (d < bd) { bd = d; best = { kind, e }; }
    };
    for (const e of this.ents) if (e.talk) offer('talk', e, e.x, e.y - (e.tall || 30) - 16, e.y + 9, Math.max(13, (e.reach || [15])[0]));
    if (f.cat) offer('cat', null, this.cat.x, this.cat.y - 22, this.cat.y + 5, 13);
    if (!p.moving && !this.goal && (!this.room.nobag || this.room.pocket)) offer('bag', null, p.x, p.y - 34, p.y + 4, 11);
    this.ring = { x, y, t: 0 };
    if (best?.kind === 'bag') { this.learn('bag'); this.run(() => this.bag()); return; }
    if (best?.kind === 'cat') { this.learn('tap'); if (Math.hypot(p.x - this.cat.x, p.y - this.cat.y) < 40) { this.run(() => this.petCat()); return; } }
    if (best?.kind === 'talk') { this.learn('tap'); this.goTo(best.e.x, best.e.y, best.e); } else this.goTo(x, y);
  }
  facingFor(x, y, e, slack = -1) {
    for (const [d, fx, fy] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]]) {
      const [rx, ry] = e.reach || [15, 15], dx = x + fx * 7 - e.x, dy = y + fy * 7 - (e.y + (e.reachY || 0));
      const facing = fx ? Math.sign(e.x - x) === fx && Math.abs(e.x - x) > 4 : Math.sign(e.y + (e.reachY || 0) - y) === fy;
      if (facing && Math.abs(dx) < rx + slack && Math.abs(dy) < ry + slack) return d;
    }
    return null;
  }
  /** Breadth-first walk on an 8-unit grid to the nearest reachable spot. */
  goTo(x, y, e = null) {
    const G = 8, w = this.room.w * 2, h = this.room.h * 2, p = this.p, here = e && this.facingFor(p.x, p.y, e);
    if (here) { p.dir = here; this.hear(e); return; }
    const pos = (i) => [(i % w) * G + 4, Math.floor(i / w) * G + 5], free = new Map(), ok = (i) => { if (!free.has(i)) { const [a, b] = pos(i); free.set(i, !this.blocked(a - 2, b) && !this.blocked(a + 2, b) && !this.blocked(a, b + 2) && !this.blocked(a, b - 2)); } return free.get(i); };
    let start = -1, sd = 1e9;
    const cx = Math.floor(p.x / G), cy = Math.floor(p.y / G);
    for (let j = cy - 2; j <= cy + 2; j++) for (let i = cx - 2; i <= cx + 2; i++) { const n = j * w + i; if (i < 0 || j < 0 || i >= w || j >= h || !ok(n)) continue; const [a, b] = pos(n), d = Math.hypot(a - p.x, b - p.y); if (d < sd) { sd = d; start = n; } }
    if (start < 0) return;
    const from = new Map([[start, -1]]), q = [start]; let best = start, bd = 1e9;
    for (let k = 0; k < q.length; k++) {
      const n = q[k], [a, b] = pos(n), d = e && this.facingFor(a, b, e) ? -1000 + k * 0.01 : Math.hypot(a - x, b - y);
      if (d < bd) { bd = d; best = n; if (d < 0) break; }
      const i = n % w, j = Math.floor(n / w), L = i > 0 && ok(n - 1), R = i < w - 1 && ok(n + 1), U = j > 0 && ok(n - w), D = j < h - 1 && ok(n + w);
      for (const [can, m] of [[L, n - 1], [R, n + 1], [U, n - w], [D, n + w], [L && U && ok(n - w - 1), n - w - 1], [R && U && ok(n - w + 1), n - w + 1], [L && D && ok(n + w - 1), n + w - 1], [R && D && ok(n + w + 1), n + w + 1]]) if (can && !from.has(m)) { from.set(m, n); q.push(m); }
    }
    const path = []; for (let n = best; n >= 0; n = from.get(n)) path.unshift(pos(n));
    this.goal = { path, e, still: 0, end: path.at(-1) };
  }
  follow() {
    const g = this.goal, p = this.p;
    while (g.path.length && Math.hypot(g.path[0][0] - p.x, g.path[0][1] - p.y) < 2.2) g.path.shift();
    if (!g.path.length || g.still > 0.5) {
      this.goal = null;
      const d = g.e && this.ents.includes(g.e) && this.facingFor(p.x, p.y, g.e, 4);
      if (d) { p.dir = d; this.hear(g.e); }
      return { x: 0, y: 0 };
    }
    const dx = g.path[0][0] - p.x, dy = g.path[0][1] - p.y, m = Math.hypot(dx, dy), k = Math.min(1, m / 2.5); return { x: (dx / m) * k, y: (dy / m) * k };
  }
  /** Sit for as long as you like. HP comes back a little at a time, it saves, and a tap gets you up again. */
  async sit(x, y) {
    const p = this.p, from = [p.x, p.y, p.dir]; this.checkpoint(); p.x = x; p.y = y; p.dir = 'down'; this.trail = [[x + 17, y + 5, 'down']]; showPad('tap');
    await new Promise((up) => { this.seat = { t: 0, up }; }); this.seat = null; [p.x, p.y, p.dir] = from; this.trail = [[this.cat.x, this.cat.y, 'down']]; this.resetTrail(); showPad('none');
  }
  press(k) {
    if (this.seat) { if (this.seat.t > 0.8) this.seat.up(); return; }
    if (this.busy || game.trans) return;
    if (k === 'a') {
      const e = this.near;
      if (e) this.hear(e);
      else if (game.state.flags.cat && Math.hypot(this.p.x - this.cat.x, this.p.y - this.cat.y) < 26 && this.cat.idle > 0.3 && this.facingCat()) this.run(() => this.petCat());
    } else if (k === 'b') this.run(() => this.bag());
  }
  bag() { return this.room.pocket ? this.room.pocket(this) : openMenu(this); }
  get hasCat() { return !!game.state.flags.cat; }
  facingCat() { const p = this.p, dx = this.cat.x - p.x, dy = this.cat.y - p.y; return { up: dy < -6, down: dy > 6, left: dx < -6, right: dx > 6 }[p.dir]; }
  async petCat() {
    sfx('purr'); const at = this.catAct, f = game.state.flags;
    if (at) { const m = (f.spots ||= {}), n = m[at.id] || 0; if (n < 2) { m[at.id] = n + 1; await say(...SPOT_LINES[at.act][n]); return; } }
    game.state.pets = (game.state.pets || 0) + 1;
    const lines = [':soft:~Prrrp.~ (He permits this.)', ':happy:~Mrrrrr.~ (He would like it noted that he was already warm.)', ':smug:Mrow. (A gray paw is placed on your shoe. A contract, probably.)'];
    await say('crouton', lines[(game.state.pets - 1) % lines.length]);
  }

  /* ---------- Draw ---------- */
  /** Paint the room, or bring back the last painting of it. Two are kept, so stepping into a shop and out again is quick. */
  bake() {
    const r = this.room, k = Math.min(view.k, 4.2), w = r.w * T, h = r.h * T, key = [this.id, hour(game.state.flags), game.state.chapter, view.k, view.W].join(), old = kept.get(key);
    kept.delete(key); if (old) { kept.set(key, old); [this.baked, this.far, this.farSky] = old; return; }
    this.baked = canvas(w * k, h * k);
    const c = this.baked.getContext('2d'); c.scale(k, k);
    const p = new Pencil(c, 21), far = r.far || r.paint.far; r.paint(p, w, h); this.far = far ? bakeFar(far(hour(game.state.flags)), w) : null; this.farSky = far && r.paint.sky;
    // It's autumn, and nobody's raked since Thursday. By Sunday somebody has: it's all in neat piles by the hedges
    const day = game.state.chapter, piles = day >= 4; kept.set(key, [this.baked, this.far, this.farSky]); while (kept.size > 2) kept.delete(kept.keys().next().value); if (r.air !== 'leaves' || this.hero) return;
    const leaf = (x, y) => leafAt(p, x, y, 0.8 + p.r() * 0.4), open = (x, y) => !r.solid(Math.floor(x / T), Math.floor(y / T), game.state.flags) && y > 40;
    const n = Math.round((w * h) / 16000 * (piles ? 3 : [0.8, 2.4, 5][day - 1] || 1)); for (let i = 0; i < n * 4; i++) { const x = p.r() * w, y = p.r() * h; if (open(x, y)) leaf(x, y); }
    if (piles) for (let i = 0; i < 9; i++) { const x = p.r() < 0.5 ? 26 + p.r() * 14 : w - 26 - p.r() * 14, y = h * (0.12 + i * 0.09); if (open(x, y)) for (let k = 0; k < 46; k++) { const a = p.r() * 6.3, q = Math.sqrt(p.r()); leaf(x + Math.cos(a) * q * 11, y + Math.sin(a) * q * 4 - (1 - q) * 5); } }
  }
  /** A room smaller than the page gets the rest of its building drawn round it. */
  surround(c, X, Y, W, H, mw, mh) {
    const w = Math.max(W, mw), x0 = (mw - w) / 2, y0 = (mh - H) / 2, night = hour(game.state.flags) !== 'day', key = [w, H, view.k, this.id, night].join();
    if (this.roundKey !== key) { const k = Math.min(view.k, 3), cv = this.round = canvas(w * k, H * k), q = cv.getContext('2d'); this.roundKey = key; q.scale(k, k); q.translate(-x0, -y0); this.room.around(new Pencil(q, 9), mw, mh, { x0, y0, x1: x0 + w, y1: y0 + H }, night); }
    c.drawImage(this.round, x0, y0, w, H);
  }
  draw(c) {
    if (this.id === 'home' && !game.state.flags.intro && !game.state.flags.prologue) { c.fillStyle = INK; c.fillRect(0, 0, view.W, view.H); return; }
    if (this.dark) { c.fillStyle = '#0d0c12'; c.fillRect(0, 0, view.W, view.H); return; }
    if (!this.baked) this.bake();
    const r = this.room, W = view.W, H = view.H, mw = r.w * T, mh = r.h * T, p = this.p, focus = this.look || p;
    const cx = mw < W ? (mw - W) / 2 : clamp(focus.x - W / 2, 0, mw - W), cy = mh < H ? (mh - H) / 2 : clamp(focus.y - 12 - H / 2, 0, mh - H);
    this.cam = this.cam && this.camRoom === this.id ? { x: lerp(this.cam.x, cx, this.look ? 0.08 : 0.35), y: lerp(this.cam.y, cy, this.look ? 0.08 : 0.35) } : { x: cx, y: cy };
    this.camRoom = this.id;
    const X = this.cam.x, Y = this.cam.y, tense = game.state.tension / 100;
    c.fillStyle = r.outside || '#1d1a2c'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(-X, -Y);
    if (r.around && mh < H) this.surround(c, X, Y, W, H, mw, mh); if (this.far) drawFar(c, this.far, X, Y); c.drawImage(this.baked, 0, 0, mw, mh); r.under?.(c, this.t); if (!this.busy && !game.trans) drawGoal(c, this);
    const list = this.ents.filter((e) => e.y > Y - 20 && e.y < Y + H + 95 && (e.draw || !e.art || (e.x > X - 170 && e.x < X + W + 170)));
    list.push({ y: p.y, draw: () => { const f = p.moving ? Math.floor(p.step / 7) % 4 : 0, side = p.dir === 'left' || p.dir === 'right'; const pose = this.seat && !this.hero ? 'sit' : p.moving || (this.rest ||= this.t) < 0 ? (this.rest = 0, (side ? 'side' : p.dir) + f) : this.standing(p.dir, side); this.ground(c, this.hero ? 'folk' : 'me', this.hero ? this.hero + ':' + pose : pose, p.x, p.y, 6, p.dir === 'left'); put(c, this.hero ? 'folk' : 'me', p.x, p.y, { arg: this.hero ? this.hero + ':' + pose : pose, flip: p.dir === 'left' }); r.carry?.(c, this.t, this); } });
    if (game.state.flags.cat || this.catHop) list.push({ y: this.catHop ? this.catHop.y1 + 1 : this.cat.y, draw: () => this.drawCat(c) });
    if (this.pal) list.push({ y: this.pal.y, draw: () => { const k = this.pal; const side = k.dir === 'left' || k.dir === 'right'; const pose = (side ? 'side' : k.dir) + (k.idle > 0.1 ? 0 : Math.floor(k.step / 6) % 4), who = this.palWho; this.ground(c, who === 'sis' ? 'sis' : 'folk', who === 'sis' ? pose : who + ':' + pose, k.x, k.y, 6, k.dir === 'left'); put(c, who === 'sis' ? 'sis' : 'folk', k.x, k.y, { arg: who === 'sis' ? pose : who + ':' + pose, flip: k.dir === 'left' }); } });
    this.lampsNow = this.ents.filter((e) => e.light && e.light[0] > 50);
    list.sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y));
    for (const e of list) if (e.draw) e.draw(c, this.t, e); else if (e.art) { const wob = e === this.closest && !view.still && !this.busy ? (Math.floor(this.t * 5) % 3 - 1) * 0.014 : 0; if (e.shadow) this.ground(c, e.art, e.arg || '', e.x, e.y, e.shadow, e.flip, e.scale || 1); else if (e.solid && !e.rot) this.foot(c, e); put(c, e.art, e.x, e.y, { arg: e.arg || '', flip: e.flip, rot: (e.rot || 0) + wob, sx: e.scale || 1, sy: e.scale || 1, alpha: this.seeThrough(e, p) }); }
    c.restore();
    this.light(c, X, Y, W, H, tense); if (r.over) { c.save(); c.translate(-X, -Y); r.over(c, this.t); c.restore(); } const near = r.near || r.paint.near; if (near) drawNear(c, near, X, Y, W, H, mh, this.t); this.drawAir(c, W, H, X, Y); { const f = game.state.flags, small = !r.around && (mh < H - 24 || mw < W - 24), when = hour(f); drawPage(c, r.page || (small && (r.grey || !r.sky) ? '#4a4058' : game.state.chapter === 1 ? '#d9c8b2' : when === 'day' ? '#f3e8d3' : when === 'dusk' ? '#ecd9c0' : '#d9c8b2'), mh < H && !r.around ? -Y : 0, mh < H && !r.around ? mh - Y : H, mw < W ? -X : 0, mw < W ? mw - X : W); }
    c.save(); c.translate(-X, -Y);
    if (!this.busy && !game.trans) { drawExits(c, this); drawMarks(c, this); if (this.catAct?.act === 'bat') glint(c, this.cat.x + 11, this.cat.y - 17, this.t * 1.6, '#dff1ff'); }
    for (const e of this.ents) e.over?.(c, this.t, e);
    c.restore();
    if (this.banner > 0 && !this.busy && !game.trans) {
      const name = typeof r.name === 'function' ? r.name(game.state.flags) : r.name, a = clamp(Math.min(this.banner, 2.6 - this.banner) * 3, 0, 1), w = textWidth(c, name, 13) + 24;
      c.globalAlpha = a; panel(c, W / 2 - w / 2, view.st + 8, w, 22, '#d9a21f'); drawText(c, name, W / 2, view.st + 12, INK, 13, 'center'); c.globalAlpha = 1;
    }
    this.drawTalk(c, X, Y, W, H); this.drawHints(c, W, H); if (this.seat?.t > 3) { c.globalAlpha = Math.min(1, (this.seat.t - 3) / 2) * 0.8; inked(c, 'Tap to get up', W / 2, H - view.sb - 26, 12, '#f3ead8'); c.globalAlpha = 1; }
    if (this.busy && this.journal && padMode() === 'list' && !talking()) drawJournal(c, this, W);
  }
  /** Anything big enough to lose him behind thins out while he's back there. */
  seeThrough(e, p) {
    const k = e.scale || 1, [bx, by, bw, bh] = defBox(e.art); if (bh * k < 46 || isPerson(e)) return 1;
    const over = (e.z ?? e.y) > p.y + 3 && p.x > e.x + (e.flip ? -bx - bw : bx) * k + 4 && p.x < e.x + (e.flip ? -bx : bx + bw) * k - 4 && p.y - 12 > e.y + by * k;
    return (e.thin = lerp(e.thin ?? 1, over ? 0.42 : 1, view.still ? 1 : 0.16));
  }
  drawHints(c, W, H) {
    const st = walkStick();
    if (st) { // a faint pencil line from thumb-down to thumb
      c.lineCap = 'round'; c.globalAlpha = 0.55; c.strokeStyle = '#fff3d6'; c.lineWidth = 1.2; c.beginPath(); c.arc(st.ax, st.ay, 11, 0.3, 6.4); c.stroke(); c.beginPath(); c.moveTo(st.ax, st.ay); c.lineTo(st.x, st.y); c.stroke(); c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(st.x, st.y, 5, 0, 7); c.fill(); c.globalAlpha = 1;
    }
    if (this.busy || game.trans) return;
    const l = game.state.learned || {}, hint = !l.drag ? 'Drag anywhere to walk' : !l.tap ? 'Tap things to look or talk' : !l.star && this.id === 'home' && !game.state.flags.keys ? 'The star moves the story on' : !l.bag && game.state.flags.cat && !this.room.pocket ? 'Tap {me} to open his journal' : '';
    if (hint) { c.globalAlpha = 0.75 + Math.sin(this.t * 3) * 0.25; inked(c, hint, W / 2, H - view.sb - 34, 16, '#ffe9a8'); c.globalAlpha = 1; }
  }
  /** How he stands about once he's stopped: hands away first, then a look round, then the headphones. */
  standing(dir, side) {
    const q = this.t - this.rest, t = q % 15, base = (side ? 'side' : dir) + 0; if (view.still || this.busy || dir === 'up') return base; if (q > 0.4 && this.t % 4.3 < 0.13) return side ? base : 'blink';
    return q < 1.4 ? base : side ? 'sidep' : t < 5 ? 'pocket' : t < 6.6 ? 'look' : t < 9 || this.hero ? 'pocket' : 'phones';
  }
  /** A figure's shadow: a dark spot underfoot, and a long one falling away from the light. */
  ground(c, name, arg, x, y, r, flip, s = 1) {
    this.shadow(c, x, y, r); const day = this.room.sky && hour(game.state.flags) === 'day' && this.room.air === 'leaves', to = fall(x, y, this.lampsNow || [], day);
    if (to) cast(c, name, arg, x, y, to[0], to[1], to[2], { flip, s });
  }
  /** Furniture, trees and signs: where they meet the ground, and their own shadow if there's a sun or a lamp. */
  foot(c, e) {
    const w = e.solid[0] * 1.15; c.fillStyle = '#1b164050'; c.beginPath(); c.ellipse(e.x + 1.5, e.y + 0.6, w, Math.max(2.2, w * 0.2), 0, 0, 7); c.fill();
    if (this.room.air !== 'leaves') return; const day = this.room.sky && hour(game.state.flags) === 'day', to = fall(e.x, e.y, e.light ? [] : this.lampsNow || [], day); if (to) cast(c, e.art, e.arg || '', e.x, e.y, to[0], to[1], to[2] * 0.85, { flip: e.flip, s: e.scale || 1 });
  }
  shadow(c, x, y, r) { c.fillStyle = '#1a182455'; c.beginPath(); c.ellipse(x, y, r, r * 0.36, 0, 0, 7); c.fill(); }
  drawCat(c) {
    const h = this.catHop, k = this.cat;
    if (h) { const x = lerp(h.x0, h.x1, h.t), y = lerp(h.y0, h.y1, h.t) - Math.sin(h.t * Math.PI) * 16; put(c, 'crouton', x, y, { arg: 'side1' }); return; }
    this.ground(c, 'crouton', 'sit', k.x, k.y, 6, false);
    const act = this.catAct; if (act) { const q = view.still ? 0 : act.t; put(c, 'crouton', k.x, k.y, act.act === 'bat' ? { arg: q % 1.3 < 0.3 ? 'side1' : 'sit', rot: q % 1.3 < 0.3 ? -0.16 : 0 } : { arg: act.act === 'purr' ? (q > 4 ? 'loaf' : 'blink') : 'back', sx: 1 + (act.act === 'purr' ? Math.sin(q * 22) * 0.012 : 0) }); return; }
    const f = Math.floor(k.step / 6) % 4, side = k.dir === 'left' || k.dir === 'right';
    if (!k.moving && k.idle > 0.7) { const blink = (this.t % 3.7) < 0.18; put(c, 'crouton', k.x, k.y, { arg: k.idle > 11 ? 'loaf' : k.dir === 'up' && k.idle < 3 ? 'back' : k.idle > 9.4 && k.idle < 10.4 ? 'stretch' : k.idle > 8.6 && k.idle < 9.4 ? 'yawn' : k.idle > 4 && k.idle < 7 && k.idle % 0.7 < 0.45 ? 'wash' : blink ? 'blink' : 'sit' }); } else put(c, 'crouton', k.x, k.y, { arg: (side ? 'side' : k.dir) + (k.moving ? f : 0), flip: k.dir === 'left' });
  }
  light(c, X, Y, W, H, tense) {
    const q = 0.5, r = this.room;
    if (!this.lc || this.lc.width !== Math.ceil(W * q) || this.lc.height !== Math.ceil(H * q)) this.lc = canvas(W * q, H * q);
    const l = this.lc.getContext('2d'); l.setTransform(q, 0, 0, q, 0, 0);
    l.globalCompositeOperation = 'source-over';
    // Peace keeps the twilight warm; fighting drains it to a cold blue.
    const g = l.createLinearGradient(0, -Y, 0, r.h * T - Y), amb = r.sky?.(game.state.flags) || r.ambient, day = r.sky && hour(game.state.flags) === 'day';
    g.addColorStop(0, mix(amb[0], '#4a527e', tense * (day ? 0.3 : 0.8))); g.addColorStop(1, mix(amb[1], '#555c86', tense * (day ? 0.3 : 0.8)));
    l.fillStyle = g; l.fillRect(0, 0, W, H);
    if (this.farSky) { const s = l.createLinearGradient(0, -Y, 0, this.farSky - Y); s.addColorStop(0, '#ffffffff'); s.addColorStop(0.5, '#fff6eaf0'); s.addColorStop(1, '#ffe9d400'); l.fillStyle = s; l.fillRect(0, 0, W, Math.max(0, this.farSky - Y)); } // the sky is its own light
    l.globalCompositeOperation = 'screen';
    if (!day) for (const s of r.spill?.(game.state.flags) || []) spill(l, s[0] - X, s[1] - X, s[2] - Y, s[3], mix(s[4], '#5a5f78', tense * 0.6), s[5] || 0, s[6] || 1);
    const lamp = (x, y, rad, col, a = 1) => {
      x -= X; y -= Y; if (y < -rad || y > H + rad || x < -rad || x > W + rad) return;
      const gr = l.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, col); gr.addColorStop(0.45, mix(col, '#000000', 0.45)); gr.addColorStop(1, '#000000');
      l.globalAlpha = a; l.fillStyle = gr; l.fillRect(x - rad, y - rad, rad * 2, rad * 2); l.globalAlpha = 1;
    };
    if (day) { c.globalCompositeOperation = 'multiply'; c.imageSmoothingEnabled = true; c.drawImage(this.lc, 0, 0, W, H); c.globalCompositeOperation = 'source-over'; return; } // nobody needs a lamp at noon
    for (const s of [...(r.lights || []), ...this.ents.filter((e) => e.light).map((e) => [e.x + (e.light[2] || 0), e.y + (e.light[3] || 0), e.light[0], e.light[1]])]) lamp(s[0], s[1], s[2] * (1 - tense * 0.3) * (view.still ? 1 : 1 + Math.sin(this.t * 2.3 + s[0]) * 0.025 + Math.sin(this.t * 9.1 + s[1]) * 0.01), mix(s[3], '#5a5f78', tense * 0.6));
    lamp(this.p.x, this.p.y - 12, 46, '#6b5f52', 0.8);
    c.globalCompositeOperation = 'multiply'; c.imageSmoothingEnabled = true; c.drawImage(this.lc, 0, 0, W, H);
    // A soft bloom around anything that is lit
    c.globalCompositeOperation = 'screen';
    for (const e of this.ents) {
      if (!e.light) continue;
      const x = e.x - X + (e.light[2] || 0), y = e.y - Y + (e.art === 'streetlamp' ? -47 : e.light[3] || 0), rad = e.light[0] * (e.art === 'streetlamp' ? 0.62 : 0.5);
      if (y < -rad || y > H + rad || x < -rad || x > W + rad) continue;
      const gr = c.createRadialGradient(x, y, 0, x, y, rad), col = mix(e.light[1], '#000000', 0.35 + tense * 0.4);
      gr.addColorStop(0, col); gr.addColorStop(0.3, mix(col, '#000000', 0.55)); gr.addColorStop(1, '#000000'); c.fillStyle = gr; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    c.globalCompositeOperation = 'source-over';
  }
}
