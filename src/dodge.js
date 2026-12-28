// The dodge box: a yarn-bell heart, bullets, near-miss grazes. Coordinates are relative to the box.
import { put, rand, pick, clamp, INK, PAPER, mix } from './gfx.js';
import { sfx } from './audio.js';

export const BOX = { w: 112, h: 82 };
const HIT = 2.2, GRAZE = 8;
/** Nothing can hurt you until you've had this long to see it coming (seconds). */
export const TELL = 0.42;
const TAU = Math.PI * 2;

export class Dodge {
  constructor(attack, { speed = 1, density = 1, dur = null, tell = TELL, pool = null, mood = 'neutral', onHit, onGraze }) {
    this.mood = mood; this.pool = pool && { ...pool, x: BOX.w / 2, y: BOX.h * 0.62, a: Math.random() * 6.3, t: 0 };
    this.attack = attackFor(attack); this.speed = speed; this.density = density; this.tell = tell; this.mems = {}; this.scope = ''; this.from = 0; this.lastTell = -1;
    this.dur = (dur ?? this.attack.dur) + tell; this.until = this.dur; this.onHit = onHit; this.onGraze = onGraze;
    this.x = BOX.w / 2; this.y = BOX.h * 0.62; this.vx = 0;
    this.t = 0; this.bullets = []; this.sparks = []; this.clocks = {}; this.inv = 0; this.hits = 0; this.grazes = 0; this.done = false;
  }
  /** What a pattern remembers. Patterns running side by side each keep their own. */
  get mem() { return (this.mems[this.scope] ??= {}); }
  /** Run fn every `sec` seconds (scaled by density). */
  every(key, sec, fn, first = 0.1) {
    key = this.scope + key; const c = (this.clocks[key] ??= this.from + first);
    if (this.t >= c && this.t < this.until - 0.9) { this.clocks[key] = c + sec / this.density; fn(); }
  }
  /** Everything waits a moment at the edge of the box before it moves, with a mark where it will come in. */
  add(b) {
    b = { age: 0, vx: 0, vy: 0, r: 2.6, rot: 0, delay: 0, life: 99, grazeT: 0, tell: b.delay ? 0 : this.tell, ...b };
    if (b.tell) { b.tell0 = b.tell; if (!b.ay) b.step?.(b, 0, this); if (this.t - this.lastTell > 0.34) { this.lastTell = this.t; sfx('tell'); } }
    this.bullets.push(b);
  }
  aim(x, y, v) { const a = Math.atan2(this.y - y, this.x - x); return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: a }; }
  move(dx, dy) {
    const x = clamp(this.x + dx, 5, BOX.w - 5), y = clamp(this.y + dy, 5, BOX.h - 6);
    this.vx = x - this.x; this.x = x; this.y = y;
  }
  /** Distance from the heart to the bullet's edge. */
  gap(b) {
    if (b.w) {
      const dx = Math.max(b.x - this.x, 0, this.x - (b.x + b.w)), dy = Math.max(b.y - this.y, 0, this.y - (b.y + b.h));
      return Math.hypot(dx, dy);
    }
    return Math.hypot(b.x - this.x, b.y - this.y) - b.r;
  }
  update(dt) {
    this.t += dt; this.inv = Math.max(0, this.inv - dt);
    this.attack.tick(this, dt * this.speed); this.keepUp(dt);
    for (const b of this.bullets) {
      if (b.tell > 0) { b.tell -= dt; continue; }
      b.age += dt; b.grazeT -= dt;
      if (b.age < b.delay) { if (b.ghost) b.step(b, 0, this); continue; }
      const s = dt * this.speed;
      if (b.ay) b.vy += b.ay * s;
      b.x += b.vx * s; b.y += b.vy * s; if (b.spin) b.rot += b.spin * s;
      b.step?.(b, s, this);
      if (b.life - (b.age - b.delay) < 0) { b.dead = true; continue; }
      if (b.orb) b.r = b.orb * Math.sin(Math.min(1, (b.age - b.delay) / b.life) * Math.PI) ** 0.6;
      const g = this.gap(b);
      if (g < HIT) { if (this.inv <= 0) { this.inv = 0.95; this.hits++; this.burst('#ff6f86', 8); this.onHit(b); if (!b.w && !b.orb) b.dead = true; } }
      else if (g < GRAZE && this.inv <= 0 && b.grazeT <= 0) {
        b.grazeT = b.w || b.orb ? 0.55 : 99; this.grazes++; this.burst('#ffe26a', 4); sfx('graze', this.grazes); this.onGraze(b);
      }
    }
    this.bullets = this.bullets.filter((b) => !b.dead && (b.w || (b.x > -26 && b.x < BOX.w + 26 && b.y > -34 && b.y < BOX.h + 26)));
    for (const s of this.sparks) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; }
    this.sparks = this.sparks.filter((s) => s.t > 0);
    if (this.t >= this.dur) this.done = true;
  }
  /** A patch of light that wanders about. Being in it counts. */
  keepUp(dt) {
    const q = this.pool; if (!q || this.t < this.tell) return; q.a += dt * q.v * 0.55;
    const tx = BOX.w / 2 + Math.sin(q.a * 1.1) * 38, ty = BOX.h / 2 + Math.sin(q.a * 1.7 + 1) * 23, k = Math.min(1, dt * 1.6); q.x += (tx - q.x) * k; q.y += (ty - q.y) * k;
    q.in = Math.hypot(this.x - q.x, this.y - q.y) < q.r; if (q.in && (q.t += dt) > 0.55) { q.t = 0; q.onKeep(); }
  }
  burst(color, n) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(18, 46); this.sparks.push({ x: this.x, y: this.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: rand(0.2, 0.42), color }); } }

  /** What the other one is feeling shows in how its things move. Only to look at: it never moves what can touch you by more than a pencil's width. */
  sway(b, still) { const k = still ? 0 : { rattled: 0.8, mellow: 1 }[this.mood] || 0, r = b.x0r ??= Math.random() * 9; return !k ? [0, 0] : this.mood === 'rattled' ? [Math.sin(this.t * 41 + r) * k, Math.cos(this.t * 37 + r) * k] : [Math.sin(this.t * 2.1 + r) * k, Math.cos(this.t * 1.7 + r) * k]; }
  draw(c, ox, oy, z, tint, still) {
    c.save(); c.translate(ox, oy); c.scale(z, z);
    c.fillStyle = INK; c.fillRect(-3, -3, BOX.w + 6, BOX.h + 6);
    c.fillStyle = tint; c.fillRect(-2, -2, BOX.w + 4, BOX.h + 4);
    c.fillStyle = '#17142380'; c.fillRect(0, 0, BOX.w, BOX.h); c.fillStyle = '#171423'; c.globalAlpha = 0.86; c.fillRect(0, 0, BOX.w, BOX.h); c.globalAlpha = 1;
    c.save(); c.beginPath(); c.rect(0, 0, BOX.w, BOX.h); c.clip();
    if (this.pool) { const q = this.pool; c.globalAlpha = q.in ? 0.5 : 0.28; c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); c.globalAlpha = 0.9; c.strokeStyle = '#fff3c8'; c.lineWidth = q.in ? 1.4 : 0.8; c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    for (const b of this.bullets) if (b.w) { if (b.tell > 0) this.drawTell(c, b, still); else this.drawZone(c, b); }
    c.restore();
    for (const b of this.bullets) if (!b.w) {
      if (b.tell > 0) { this.drawTell(c, b, still); continue; }
      if (b.orb) { this.drawOrb(c, b); continue; }
      if (b.age < b.delay) { c.globalAlpha = 0.45; }
      const [wx, wy] = this.sway(b, still); put(c, b.art, b.x + wx, b.y + wy, { rot: b.rot, arg: b.art === 'b-moth' ? String(Math.floor(b.age * 9) % 2) : b.arg || '', sx: b.scale || 1, sy: b.scale || 1, q: 1.5 });
      c.globalAlpha = 1;
    }
    for (const s of this.sparks) { c.strokeStyle = s.color; c.lineWidth = 1; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * 0.07, s.y - s.vy * 0.07); c.stroke(); }
    const a = this.inv > 0 ? (still ? 0.5 : 0.45 + 0.4 * Math.sin(this.t * 22)) : 1;
    put(c, 'heart', this.x, this.y, { rot: clamp(this.vx * 0.09, -0.4, 0.4), alpha: a, q: 1.5 });
    c.restore();
  }
  /** Where something is about to come in: a pencil arrow at the edge, or a dashed line the width of a wall. */
  drawTell(c, b, still) {
    const k = 1 - b.tell / b.tell0; c.save(); c.globalAlpha = 0.45 + 0.55 * k; c.strokeStyle = c.fillStyle = b.dmg >= 6 ? '#ffb46a' : '#ffe58a'; c.lineCap = 'round';
    if (b.w) {
      c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); const tall = Math.abs(b.vx) > Math.abs(b.vy);
      if (tall) { const x = b.vx > 0 ? 1.5 : BOX.w - 1.5; c.moveTo(x, b.y); c.lineTo(x, b.y + b.h); } else { const y = b.vy > 0 ? 1.5 : BOX.h - 1.5; c.moveTo(b.x, y); c.lineTo(b.x + b.w, y); } c.stroke();
    } else {
      const x = clamp(b.x, 2, BOX.w - 2), y = clamp(b.y, 2, BOX.h - 2), a = Math.atan2(b.vy, b.vx || 0.001), z = still ? 3 : 1.8 + k * 2; c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(z * 1.5, 0); c.lineTo(-z * 0.6, -z); c.lineTo(-z * 0.6, z); c.closePath(); c.fill();
    }
    c.restore();
  }
  /** A bubble that swells where it says it will. The dashed ring is as big as it gets. */
  drawOrb(c, b) {
    const warn = b.age < b.delay; c.save(); c.translate(b.x, b.y); c.strokeStyle = b.color; c.lineWidth = 1; c.setLineDash([3, 3]); c.globalAlpha = 0.75; c.beginPath(); c.arc(0, 0, b.orb, 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = b.color; if (warn) { c.globalAlpha = 0.28; c.beginPath(); c.arc(0, 0, b.orb * (b.age / b.delay), 0, TAU); c.fill(); } else {
      c.globalAlpha = 0.8; c.beginPath(); c.arc(0, 0, Math.max(0.1, b.r), 0, TAU); c.fill(); c.clip(); c.globalAlpha = 0.6; c.strokeStyle = mix(b.color, PAPER, 0.6); c.beginPath(); for (let i = -24; i < 24; i += 4) { c.moveTo(i, 12); c.lineTo(i + 12, -12); } c.stroke(); }
    c.restore();
  }
  drawZone(c, b) {
    const warn = b.age < b.delay;
    c.fillStyle = b.color; c.globalAlpha = warn ? 0.13 + 0.12 * (b.age / b.delay) : 0.78;
    c.fillRect(b.x, b.y, b.w, b.h);
    c.save(); c.beginPath(); c.rect(b.x, b.y, b.w, b.h); c.clip();
    c.strokeStyle = warn ? b.color : mix(b.color, PAPER, 0.5); c.globalAlpha = warn ? 0.4 : 0.75; c.lineWidth = 0.9; c.beginPath();
    for (let i = -b.h; i < b.w; i += 4.5) { c.moveTo(b.x + i, b.y + b.h); c.lineTo(b.x + i + b.h, b.y); }
    c.stroke(); c.restore();
    c.globalAlpha = warn ? 0.7 : 1; c.strokeStyle = b.color; c.lineWidth = 1; if (warn) c.setLineDash([3, 3]);
    c.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1); c.setLineDash([]); c.globalAlpha = 1;
  }
}

/** 'a+b' runs two patterns at once, each a little thinner. 'a>b>c' runs them one after another, faster than you'd like. */
const made = {};
export function attackFor(name) {
  if (ATTACKS[name]) return ATTACKS[name]; if (made[name]) return made[name];
  const side = name.includes('+'), parts = name.split(side ? '+' : '>').map((n) => ATTACKS[n]); if (parts.some((p) => !p)) throw new Error(`no attack called ${name}`);
  const EACH = 3.5;
  return (made[name] = side
    ? { dur: Math.max(...parts.map((p) => p.dur)), tick(d, s) { const q = d.density; d.density = q * 0.72; parts.forEach((p, i) => { d.scope = i + ':'; p.tick(d, s); }); d.scope = ''; d.density = q; } }
    : { dur: EACH * parts.length + 0.9, tick(d, s) { const i = Math.min(parts.length - 1, Math.floor(d.t / EACH)); d.scope = i + ':'; d.from = i * EACH; d.until = (i + 1) * EACH + 0.7; parts[i].tick(d, s); d.scope = ''; } });
}
export const ATTACKS = {
  /* ---- Bubbles that swell in time ---- */
  pulse: { dur: 7.4, tick(d) {
    d.every('o', 1.5, () => { sfx('warn'); const m = d.mem, col = (m.n = (m.n || 0) + 1) % 2 ? '#ffb48a' : '#a9d8c4', near = [clamp(d.x + rand(-12, 12), 12, BOX.w - 12), clamp(d.y + rand(-10, 10), 12, BOX.h - 12)]; for (const [x, y] of [near, ...Array.from({ length: d.density >= 0.8 ? 2 : 1 }, () => [rand(12, BOX.w - 12), rand(12, BOX.h - 12)])]) d.add({ orb: 13, x, y, r: 0, delay: 0.95 / d.speed, life: 0.95, color: col, dmg: 5 }); });
  } },
  /* ---- Streetlamp ---- */
  beams: { dur: 7.4, tick(d) {
    d.every('b', 1.45, () => {
      const n = 5, w = BOX.w / n, mine = clamp(Math.floor(d.x / w), 0, n - 1), cols = new Set([mine]);
      while (cols.size < (d.density >= 1 ? 3 : 2)) cols.add(Math.floor(rand(0, n)));
      sfx('warn');
      for (const i of cols) d.add({ x: i * w + 1.5, y: 0, w: w - 3, h: BOX.h, delay: 0.85 / d.speed, life: 0.42, color: '#ffe26a', dmg: 6 });
    });
  } },
  moths: { dur: 7, tick(d) {
    d.every('m', 0.46, () => {
      const l = Math.random() < 0.5, y0 = rand(8, BOX.h - 8), ph = rand(0, TAU), amp = rand(8, 17), v = rand(30, 42);
      d.add({ art: 'b-moth', x: l ? -10 : BOX.w + 10, y: y0, vx: l ? v : -v, r: 3, dmg: 5, step: (b) => { b.y = y0 + Math.sin(b.age * 3 + ph) * amp; } });
    });
  } },
  shards: { dur: 7, tick(d) {
    d.every('f', 0.2, () => d.add({ art: 'b-spark', x: rand(0, BOX.w), y: -5, vy: rand(30, 50), vx: rand(-9, 9), spin: rand(-4, 4), r: 2.3, dmg: 5 }));
    d.every('a', 1.7, () => d.add({ art: 'b-spark', ...d.aim(BOX.w / 2, -5, 52), scale: 1.5, spin: 5, r: 3.2, dmg: 6 }), 1);
  } },
  /* ---- Laundry ---- */
  socks: { dur: 7.2, tick(d) {
    d.every('s', 0.52, () => {
      const l = Math.random() < 0.5, tx = clamp(d.x + rand(-26, 26), 8, BOX.w - 8), x = l ? -6 : BOX.w + 6, T = rand(1.5, 1.9), ay = 74, y = BOX.h - rand(0, 16);
      d.add({ art: 'b-sock', arg: String(Math.floor(rand(0, 4))), x, y, vx: (tx - x) / T, vy: (rand(-8, 6) + d.y - y) / T - 0.5 * ay * T, ay, spin: rand(-4, 4), r: 3.8, dmg: 5 });
    });
  } },
  tumble: { dur: 7.6, tick(d, s) {
    const m = d.mem; m.a = (m.a || 0) + s * 0.8;
    if (!m.init) {
      m.init = 1; const n = d.density >= 1 ? 9 : 7;
      for (let i = 0; i < n; i++) d.add({ art: 'b-sock', arg: String(i % 4), x: 0, y: -20, r: 3.6, delay: 0.7, ghost: 1, dmg: 5, spin: 3, life: 6.2,
        step: (b) => { const R = 27 + Math.sin(b.age * 1.25) * 13, a = m.a + (i / (n + 1.6)) * TAU; b.x = BOX.w / 2 + Math.cos(a) * R * 1.3; b.y = BOX.h / 2 + Math.sin(a) * R; } });
    }
    d.every('p', 1.15, () => d.add({ art: 'b-pin', ...d.aim(pick([-6, BOX.w + 6]), rand(6, BOX.h - 6), 36), spin: 5, r: 2.8, dmg: 4 }), 1.4);
  } },
  pins: { dur: 7, tick(d) {
    d.every('p', 0.95, () => {
      const n = 8, g = Math.floor(rand(0, n - 1)), off = rand(-6, 6);
      for (let i = 0; i < n; i++) if (i !== g && i !== g + 1) d.add({ art: 'b-pin', x: (i + 0.5) * (BOX.w / n) + off, y: -9 - Math.abs(i - g) * 2.2, vy: 41, r: 3, dmg: 5 });
    });
  } },
  tossed: { dur: 5, tick(d) {
    d.every('s', 0.85, () => d.add({ art: 'b-sock', arg: '1', x: rand(8, BOX.w - 8), y: -8, vy: 34, spin: 3, r: 3.8, dmg: 3 }));
  } },
  /* ---- The Midnight Static ---- */
  snow: { dur: 7, tick(d) {
    d.every('s', 0.105, () => d.add({ art: 'b-snow', x: rand(-14, BOX.w + 14), y: -4, vy: rand(27, 50), r: 1.8, dmg: 4, step: (b, s, D) => { b.x += Math.sin(D.t * 1.4) * 17 * s; } }));
  } },
  scan: { dur: 7.6, tick(d) {
    d.every('b', 1.24, () => {
      const m = d.mem; m.g = clamp((m.g ?? 40) + rand(-34, 34), 4, BOX.w - 38); m.up = !m.up;
      const gap = d.density >= 1 ? 31 : 36, y = m.up ? BOX.h : -7, vy = m.up ? -31 : 31, z = { y, h: 6, vy, life: 4, color: '#8ff0dc', dmg: 6 };
      if (m.g > 1) d.add({ ...z, x: 0, w: m.g }); d.add({ ...z, x: m.g + gap, w: Math.max(1, BOX.w - m.g - gap) });
    });
  } },
  channels: { dur: 8, tick(d) {
    d.every('c', 1.75, () => {
      const cols = 4, rows = 3, w = BOX.w / cols, h = BOX.h / rows, cells = [];
      for (let i = 0; i < cols * rows; i++) cells.push(i);
      const mine = clamp(Math.floor(d.x / w), 0, 3) + clamp(Math.floor(d.y / h), 0, 2) * 4;
      const near = cells.filter((i) => i !== mine && Math.abs((i % 4) - (mine % 4)) + Math.abs(Math.floor(i / 4) - Math.floor(mine / 4)) === 1);
      const safe = new Set([pick(near)]);
      while (safe.size < (d.density >= 1 ? 4 : 5)) { const i = pick(cells); if (i !== mine) safe.add(i); }
      sfx('warn');
      for (const i of cells) if (!safe.has(i)) d.add({ x: (i % 4) * w + 1, y: Math.floor(i / 4) * h + 1, w: w - 2, h: h - 2, delay: 1.1 / d.speed, life: 0.36, color: '#c9a5ff', dmg: 7 });
    });
  } },
  antenna: { dur: 7.4, tick(d) {
    d.every('a', 0.92, () => {
      const x = pick([-3, BOX.w + 3]), y = pick([-3, BOX.h * 0.4]), a = d.aim(x, y, 1).rot;
      for (const o of [-0.3, 0, 0.3]) d.add({ art: 'b-sig', x, y, vx: Math.cos(a + o) * 45, vy: Math.sin(a + o) * 45, r: 2.6, dmg: 5 });
    });
    d.every('s', 0.42, () => d.add({ art: 'b-snow', x: rand(0, BOX.w), y: -4, vy: 25, r: 1.8, dmg: 4 }), 0.6);
  } },
  rings: { dur: 8, tick(d) {
    d.every('r', 0.95, () => {
      const n = 18, g = Math.floor(rand(0, n)), ph = rand(0, 1), left = (d.mem.k = !d.mem.k), x = left ? BOX.w * 0.12 : BOX.w * 0.88;
      for (let i = 0; i < n; i++) if ((i - g + n) % n > 2) { const a = ((i + ph) / n) * TAU; d.add({ art: 'b-sig', x, y: -8, vx: Math.cos(a) * 35, vy: Math.sin(a) * 35, r: 2.5, dmg: 5 }); }
    });
  } },
  /* ---- The Kettle ---- */
  steam: { dur: 7.2, tick(d) {
    d.every('p', 0.3, () => { const x0 = rand(4, BOX.w - 4), ph = rand(0, TAU), amp = rand(4, 11); d.add({ art: 'b-puff', x: x0, y: BOX.h + 8, vy: -rand(26, 38), r: 4, dmg: 4, scale: rand(0.85, 1.2), step: (b) => { b.x = x0 + Math.sin(b.age * 2.2 + ph) * amp; } }); });
    d.every('c', 1.9, () => { sfx('warn'); const w = 24; d.add({ x: clamp(d.x - w / 2, 0, BOX.w - w), y: 0, w, h: BOX.h, delay: 0.9 / d.speed, life: 0.4, color: '#ffd9a8', dmg: 6 }); }, 0.9);
  } },
  drops: { dur: 7, tick(d) { // each drop splashes when it lands
    d.every('d', 0.5, () => d.add({ art: 'b-drop', x: clamp(d.x + rand(-34, 34), 5, BOX.w - 5), y: -6, vy: 34, ay: 26, r: 2.8, dmg: 5, step: (b) => {
      if (b.y < BOX.h - 3) return; b.dead = true;
      for (const vx of [-26, 26]) d.add({ art: 'b-drop', x: b.x, y: BOX.h - 5, tell: 0, vx: vx + rand(-7, 7), vy: -44, ay: 76, r: 1.8, scale: 0.65, dmg: 3 });
    } }));
  } },
  whistle: { dur: 7.4, tick(d) {
    d.every('w', 0.2, () => { const m = d.mem; m.a = (m.a ?? rand(0, 6)) + rand(0.3, 0.6); for (const o of [0, Math.PI]) d.add({ art: 'b-note', x: BOX.w / 2, y: -4, vx: Math.cos(m.a + o) * 32, vy: Math.abs(Math.sin(m.a + o)) * 30 + 9, r: 2.2, dmg: 5 }); });
  } },
  /* ---- The Wobbly Chair ---- */
  screws: { dur: 7.2, tick(d) { // they line up, then go
    d.every('s', 0.84, () => { const side = pick([0, 1, 2]), x = side === 0 ? 4 : side === 1 ? BOX.w - 4 : rand(8, BOX.w - 8), y = side === 2 ? 4 : rand(6, BOX.h * 0.7); d.add({ art: 'b-screw', ...d.aim(x, y, 74), delay: 0.65 / d.speed, r: 2.6, dmg: 5 }); });
  } },
  saw: { dur: 7.6, tick(d) { // whole planks at once, back and forth
    d.every('r', 1.5, () => { const n = 4, h = BOX.h / n, mine = clamp(Math.floor(d.y / h), 0, n - 1), rows = new Set([mine]); if (d.density >= 1) while (rows.size < 2) rows.add(Math.floor(rand(0, n))); sfx('warn'); for (const i of rows) d.add({ x: 0, y: i * h + 1, w: BOX.w, h: h - 2, delay: 0.95 / d.speed, life: 0.4, color: '#ffb46a', dmg: 6 }); });
    d.every('d', 0.55, () => d.add({ art: 'b-dust', x: pick([-5, BOX.w + 5]), y: rand(6, BOX.h - 6), vx: 0, r: 1.8, dmg: 3, step: (b, s) => { b.dirn ??= b.x < 0 ? 1 : -1; b.x += b.dirn * 36 * s; } }), 0.8);
  } },
  tape: { dur: 7.2, tick(d) {
    d.every('t', 0.5, () => { const x = clamp(d.x + rand(-40, 40), 0, BOX.w - 7); d.add({ x, y: -34, w: 7, h: 32, vy: rand(44, 58), life: 3.2, color: '#5fb3e0', dmg: 5 }); });
    d.every('b', 1.7, () => d.add({ art: 'b-screw', ...d.aim(pick([-4, BOX.w + 4]), rand(10, BOX.h - 10), 40), r: 2.6, dmg: 4 }), 1.2);
  } },
  everything: { dur: 8.4, tick(d, s) {
    ATTACKS.scan.tick(d, s);
    d.every('q', 0.52, () => d.add({ art: 'b-snow', x: rand(0, BOX.w), y: -4, vy: rand(22, 34), r: 1.8, dmg: 4 }), 0.4);
  } },
  /* ---- Friday: the casserole, the handshake, the forecast, the clock and the bus ---- */
  peas: { dur: 7, tick(d) {
    d.every('p', 0.34, () => { const x = rand(8, BOX.w - 8), tx = clamp(d.x + rand(-30, 30), 6, BOX.w - 6), T = rand(1.5, 1.9), ay = 78; d.add({ art: 'b-pea', x, y: BOX.h + 5, vx: (tx - x) / T, vy: -ay * T * 0.62, ay, r: 2.3, dmg: 4 }); });
  } },
  noodles: { dur: 7.2, tick(d) {
    d.every('n', 0.62, () => { const l = Math.random() < 0.5, y0 = rand(10, BOX.h - 10), ph = rand(0, TAU); d.add({ art: 'b-noodle', x: l ? -10 : BOX.w + 10, y: y0, vx: l ? 34 : -34, r: 3, dmg: 5, step: (b) => { b.y = y0 + Math.sin(b.age * 2.4 + ph) * 13; b.rot = Math.cos(b.age * 2.4 + ph) * 0.4; } }); });
    d.every('p', 1.1, () => d.add({ art: 'b-pea', ...d.aim(rand(10, BOX.w - 10), -5, 42), r: 2.3, dmg: 4 }), 0.8);
  } },
  sorries: { dur: 7.4, tick(d) { // cards of sympathy, one lane at a time
    d.every('s', 0.72, () => { const n = 5, h = BOX.h / n, i = Math.random() < 0.55 ? clamp(Math.floor(d.y / h), 0, n - 1) : Math.floor(rand(0, n)), l = (d.mem.l = !d.mem.l); d.add({ art: 'b-sorry', arg: String(Math.floor(rand(0, 4))), x: l ? -13 : BOX.w + 13, y: (i + 0.5) * h, vx: l ? 40 : -40, r: 5, dmg: 5 }); });
  } },
  squeeze: { dur: 7.6, tick(d) { // both sides close in, and let go
    d.every('q', 2.1, () => { sfx('warn'); const gap = d.density >= 1 ? 34 : 42, g = clamp(d.x + rand(-22, 22) - gap / 2, 6, BOX.w - gap - 6), z = { y: 0, h: BOX.h, delay: 1.15 / d.speed, life: 0.7, color: '#f3ede2', dmg: 6 }; d.add({ ...z, x: 0, w: g }); d.add({ ...z, x: g + gap, w: BOX.w - g - gap }); });
    d.every('s', 0.8, () => d.add({ art: 'b-snow', x: rand(4, BOX.w - 4), y: -4, vy: 34, r: 1.8, dmg: 3 }), 0.5);
  } },
  drizzle: { dur: 7, tick(d) {
    d.every('r', 0.17, () => { const w = Math.sin(d.t * 0.9) * 24; d.add({ art: 'b-drop', x: rand(-16, BOX.w + 16), y: -6, vx: w, vy: rand(40, 54), r: 1.9, scale: 0.8, dmg: 4 }); });
  } },
  front: { dur: 7.8, tick(d) { // a cold front with one gap in it
    d.every('f', 1.6, () => { const l = (d.mem.l = !d.mem.l), gap = d.density >= 1 ? 27 : 32, m = d.mem; m.g = clamp((m.g ?? 26) + rand(-24, 24), 3, BOX.h - gap - 3); const z = { x: l ? -8 : BOX.w, w: 8, vx: l ? 34 : -34, vy: 0, life: 4.2, color: '#9fc4e0', dmg: 6 }; d.add({ ...z, y: 0, h: m.g }); d.add({ ...z, y: m.g + gap, h: BOX.h - m.g - gap }); });
  } },
  hands: { dur: 7.8, tick(d, s) { // the minute hand and the hour hand, going round
    const m = d.mem; m.a = (m.a ?? -1.57) + s * 0.62; if (m.init) return; m.init = 1;
    for (const [n, k, r0] of [[6, 1, 13], [4, -0.55, 13]]) for (let i = 0; i < n; i++) d.add({ art: 'b-dust', x: BOX.w / 2, y: -20, r: 3, scale: 1.7, delay: 0.8, ghost: 1, life: 6.4, dmg: 5, step: (b) => { const a = k > 0 ? m.a : m.a * k + 2.4, R = r0 + i * 8.4; b.x = BOX.w / 2 + Math.cos(a) * R; b.y = BOX.h / 2 + Math.sin(a) * R; } });
  } },
  punch: { dur: 7.4, tick(d) {
    d.every('c', 1.35, () => { const n = 4, w = BOX.w / n, mine = clamp(Math.floor(d.x / w), 0, n - 1), cols = new Set([mine]); if (d.density >= 1) cols.add(Math.floor(rand(0, n))); sfx('warn'); for (const i of cols) d.add({ x: i * w + 1, y: 0, w: w - 2, h: BOX.h, delay: 0.85 / d.speed, life: 0.34, color: '#d9b266', dmg: 6 }); });
    d.every('k', 0.6, () => d.add({ art: 'b-card', x: rand(6, BOX.w - 6), y: -8, vy: 33, spin: rand(-2, 2), r: 3.2, dmg: 4 }), 0.6);
  } },
  lanes: { dur: 7.8, tick(d) { // it goes past without stopping
    d.every('l', 1.4, () => { const n = 3, h = BOX.h / n, mine = clamp(Math.floor(d.y / h), 0, n - 1); sfx('warn'); d.add({ x: 0, y: mine * h + 1, w: BOX.w, h: h - 2, delay: 0.95 / d.speed, life: 0.4, color: '#7fa6f0', dmg: 7 }); });
    d.every('c', 0.62, () => { const l = Math.random() < 0.5; d.add({ art: 'b-card', x: l ? -6 : BOX.w + 6, y: rand(6, BOX.h - 6), vx: l ? 36 : -36, spin: 2, r: 3, dmg: 4 }); }, 0.7);
  } },
  headlights: { dur: 7.8, tick(d) { // two beams sweep the road
    const m = d.mem; d.every('h', 0.29, () => { m.k = (m.k || 0) + 1; for (const s of [-1, 1]) { const a = 1.57 + s * (0.25 + 0.75 * Math.abs(Math.sin(d.t * 0.7))); d.add({ art: 'b-spark', x: BOX.w / 2 + s * 17, y: -5, vx: Math.cos(a) * 50, vy: Math.sin(a) * 50, r: 2.1, dmg: 5 }); } });
    d.every('a', 1.5, () => d.add({ art: 'b-card', ...d.aim(BOX.w / 2, -6, 44), rot: 0, spin: 3, r: 3, dmg: 5 }), 1.1);
  } },
  /* ---- Saturday: The Small Talk ---- */
  chat: { dur: 7, tick(d) { // questions bob past at different heights, all of them quite interested in you
    d.every('c', 0.62, () => { const l = Math.random() < 0.5, y0 = rand(8, BOX.h - 8), ph = rand(0, TAU), v = rand(26, 38); d.add({ art: 'b-chat', arg: String(Math.floor(rand(0, 4))), x: l ? -12 : BOX.w + 12, y: y0, vx: l ? v : -v, r: 4.4, dmg: 5, step: (b) => { b.y = y0 + Math.sin(b.age * 2 + ph) * 7; } }); });
    d.every('a', 1.9, () => d.add({ art: 'b-chat', arg: '0', ...d.aim(rand(10, BOX.w - 10), -8, 36), rot: 0, r: 4.4, dmg: 5 }), 1.2);
  } },
  pinch: { dur: 7.4, tick(d) { // both cheeks
    d.every('p', 1.7, () => { const h = 34, y = clamp(d.y - h / 2, 0, BOX.h - h), w = BOX.w * 0.42, side = d.density >= 1 ? [0, 1] : [Math.random() < 0.5 ? 0 : 1]; sfx('warn'); for (const s of side) d.add({ x: s ? BOX.w - w : 0, y, w, h, delay: 1 / d.speed, life: 0.36, color: '#ff9ab0', dmg: 6 }); });
    d.every('s', 0.7, () => d.add({ art: 'b-chat', arg: String(Math.floor(rand(0, 4))), x: rand(10, BOX.w - 10), y: -8, vy: rand(24, 34), r: 4.4, dmg: 4 }), 0.5);
  } },
  /* ---- Saturday: The Guest Book ---- */
  ruled: { dur: 7.4, tick(d) { // a page of lines comes down, and there's one space left to sign
    d.every('r', 1.35, () => { const m = d.mem, gap = d.density >= 1 ? 32 : 38; m.g = clamp((m.g ?? BOX.w / 2 - 16) + rand(-36, 36), 3, BOX.w - gap - 3); const z = { y: -5, h: 4, vy: 30, life: 4.4, color: '#c98aa0', dmg: 6 }; d.add({ ...z, x: 0, w: m.g }); d.add({ ...z, x: m.g + gap, w: BOX.w - m.g - gap }); });
    d.every('b', 1.5, () => d.add({ art: 'b-blot', ...d.aim(pick([-5, BOX.w + 5]), rand(6, BOX.h * 0.6), 34), rot: 0, r: 2.8, dmg: 4 }), 1);
  } },
  ink: { dur: 7, tick(d) { // drips, and what the drips do when they land
    d.every('i', 0.6, () => d.add({ art: 'b-blot', x: clamp(d.x + rand(-40, 40), 5, BOX.w - 5), y: -5, vy: 30, ay: 16, r: 2.8, dmg: 5, step: (b) => { if (b.y < BOX.h - 3) return; b.dead = true; for (const vx of [-18, 18]) d.add({ art: 'b-blot', scale: 0.7, x: b.x, y: BOX.h - 5, tell: 0, vx: vx + rand(-6, 6), vy: -38, ay: 70, r: 1.8, dmg: 3 }); } }));
  } },
  /* ---- Saturday: The Rewind ---- */
  rewind: { dur: 8, tick(d) { // everything falls, thinks better of it, and goes back up
    d.every('r', 0.42, () => { const x = rand(5, BOX.w - 5), v = rand(30, 42), turn = rand(1.1, 2.1); d.add({ art: 'b-reel', x, y: -5, vy: v, r: 2.6, dmg: 5, spin: 3, step: (b) => { if (b.age > turn && !b.back) { b.back = 1; b.vy = -v * 1.15; b.spin = -5; } } }); });
  } },
  spools: { dur: 8, tick(d) { // two reels, turning
    d.every('s', 0.34, () => { const m = d.mem; m.a = (m.a ?? rand(0, 6)) + 0.52; for (const s of [0, 1]) { const a = s ? -m.a : m.a; d.add({ art: 'b-reel', x: BOX.w * (s ? 0.84 : 0.16), y: -4, vx: Math.cos(a) * 27, vy: 18 + Math.abs(Math.sin(a)) * 20, spin: s ? -4 : 4, r: 2.4, dmg: 5 }); } });
  } },
  again: { dur: 8.2, tick(d) { // the same fourteen seconds, from the other side
    d.every('w', 1.55, () => { const m = d.mem, n = 7, h = BOX.h / n; m.flip = !m.flip; const g = clamp(Math.round(d.y / h - 1) + Math.round(rand(-1, 1)), 0, n - 2); for (let i = 0; i < n; i++) if (i !== g && i !== g + 1) d.add({ art: 'b-reel', x: m.flip ? -6 : BOX.w + 6, y: (i + 0.5) * h, vx: m.flip ? 37 : -37, spin: 4, r: 2.6, dmg: 5 }); });
    d.every('t', 1.8, () => d.add({ x: clamp(d.x + rand(-34, 34), 0, BOX.w - 6), y: -30, w: 6, h: 28, vy: 42, life: 3.2, color: '#a8713a', dmg: 5 }), 0.8);
  } },
  /* ---- Monday: The Long Goodbye ---- */
  keys: { dur: 7.4, tick(d) { // they go most of the way across, and come back for something
    d.every('k', 0.62, () => { const l = Math.random() < 0.5, y = clamp(d.y + rand(-22, 22), 6, BOX.h - 6), v = rand(40, 50), turn = rand(1.2, 2); d.add({ art: 'b-key', x: l ? -8 : BOX.w + 8, y, vx: l ? v : -v, r: 3, dmg: 5, spin: l ? 5 : -5, step: (b) => { if (b.age > turn && !b.back) { b.back = 1; b.vx *= -1; b.vy = rand(-8, 8); b.spin *= -1; } } }); });
  } },
  lids: { dur: 7.2, tick(d) { // Tupperware. It bounces
    d.every('l', 0.78, () => { const l = Math.random() < 0.5; d.add({ art: 'b-lid', arg: String(Math.floor(rand(0, 3))), x: l ? -7 : BOX.w + 7, y: rand(8, 26), vx: (l ? 1 : -1) * rand(26, 40), vy: 0, ay: 82, spin: 3, r: 3.6, dmg: 5, step: (b) => { if (b.y > BOX.h - 5 && b.vy > 0) { b.vy = -Math.abs(b.vy) * 0.84; b.y = BOX.h - 5; } } }); });
    d.every('t', 1.5, () => d.add({ art: 'b-lid', arg: '1', ...d.aim(rand(10, BOX.w - 10), -6, 40), rot: 0, spin: 4, r: 3.6, dmg: 4 }), 1);
  } },
  /* ---- Monday: The Missed Calls ---- */
  ringing: { dur: 7.6, tick(d) { // it rings out from where it is, in rings
    d.every('r', 1.15, () => { const m = d.mem; m.n = (m.n || 0) + 1; const x = m.n % 2 ? 10 : BOX.w - 10, n = 13, g = Math.floor(rand(0, n)); for (let i = 0; i < n; i++) if ((i - g + n) % n > 1) { const a = (i / n) * TAU; d.add({ art: 'b-sig', x, y: -6, vx: Math.cos(a) * 39, vy: Math.sin(a) * 39, r: 2.5, dmg: 5 }); } });
    d.every('b', 2.3, () => { sfx('warn'); const h = 20; d.add({ x: 0, y: clamp(d.y - h / 2, 0, BOX.h - h), w: BOX.w, h, delay: 1 / d.speed, life: 0.36, color: '#8fd0f0', dmg: 6 }); }, 1);
  } },
  /* ---- Monday: The Sign ---- */
  letters: { dur: 7.4, tick(d) {
    d.every('l', 0.56, () => { const m = d.mem, w = 'WICKETTLAMP&ELECTRIC'; m.i = ((m.i ?? -1) + 1) % w.length; const x = Math.random() < 0.45 ? d.x : rand(8, BOX.w - 8); d.add({ art: 'b-letter', arg: w[m.i], x: clamp(x, 8, BOX.w - 8), y: -10, vy: 22, ay: 17, spin: rand(-0.7, 0.7), r: 4.8, dmg: 6 }); });
  } },
  bulbs: { dur: 7.6, tick(d) { // rows of them, on and off, the way it used to do on Saturdays
    d.every('b', 1.5, () => { const m = d.mem, cols = 7, rows = 5; m.k = (m.k || 0) + 1; const gap = Math.floor(rand(0, 2)); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if ((m.k % 2 ? i : j) % 2 === gap && (d.density >= 0.8 || (i + j) % 3)) d.add({ orb: 6.2, x: (i + 0.5) * (BOX.w / cols), y: (j + 0.5) * (BOX.h / rows), r: 0, delay: 0.95 / d.speed, life: 0.5, color: '#ffd66e', dmg: 5 }); sfx('warn'); });
  } },
  cables: { dur: 7.4, tick(d) { // things swinging on ropes
    d.every('c', 1.75, () => { const l = (d.mem.l = !d.mem.l), px = rand(30, BOX.w - 30), R = rand(46, 74); d.add({ art: 'b-letter', arg: l ? 'E' : 'T', x: l ? -10 : BOX.w + 10, y: 10, r: 4.8, dmg: 6, life: 2.6, step: (b) => { const a = (l ? -1 : 1) * Math.cos(b.age * 1.2) * 1.5; b.x = px + Math.sin(a) * R; b.y = -12 + Math.cos(a) * R; b.rot = -a; } }); });
    d.every('s', 0.7, () => d.add({ art: 'b-spark', x: rand(4, BOX.w - 4), y: -5, vy: rand(26, 38), spin: 4, r: 2.3, dmg: 4 }), 0.5);
  } },
  whisper: { dur: 5, tick(d) { d.every('s', 0.3, () => d.add({ art: 'b-snow', x: rand(0, BOX.w), y: -4, vy: 22, r: 1.8, dmg: 2 })); } },
};
