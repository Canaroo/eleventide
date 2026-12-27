// Fairness: a player with ordinary reflexes should mostly get through; standing still should hurt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Dodge, ATTACKS, BOX } from '../src/dodge.js';

function sim(name, bot, opts = {}) {
  const d = new Dodge(name, { onHit() {}, onGraze() {}, ...opts }), dt = 1 / 60;
  let tx = d.x, ty = d.y, think = 0;
  while (!d.done) {
    if (bot && (think -= dt) <= 0) { // re-plans about 7 times a second
      think = 0.14; let best = -1e9;
      for (let i = 0; i < 17; i++) {
        const a = (i / 16) * 6.283, r = i === 16 ? 0 : i % 2 ? 9 : 20;
        const x = Math.max(5, Math.min(BOX.w - 5, d.x + Math.cos(a) * r)), y = Math.max(5, Math.min(BOX.h - 6, d.y + Math.sin(a) * r));
        let s = -Math.hypot(x - BOX.w / 2, y - BOX.h * 0.6) * 0.05;
        for (const b of d.bullets) for (const t of [0.12, 0.3, 0.5]) {
          const k = Math.min(1, t * 3.5), px = d.x + (x - d.x) * k, py = d.y + (y - d.y) * k, go = Math.max(0, t - Math.max(0, b.tell || 0)), q = { ...b, r: b.orb || b.r, x: b.x + b.vx * go, y: b.y + b.vy * go };
          const sx = d.x, sy = d.y; d.x = px; d.y = py; const g = d.gap(q); d.x = sx; d.y = sy;
          if (g < 7) s -= (7 - g) * (g < 2.5 ? 9 : 1.5);
        }
        if (s > best) { best = s; tx = x; ty = y; }
      }
    }
    const dx = tx - d.x, dy = ty - d.y, m = Math.hypot(dx, dy), step = Math.min(m, 85 * dt);
    if (bot && m > 0.01) d.move((dx / m) * step, (dy / m) * step);
    d.update(dt);
    assert.ok(d.bullets.length < 200 && d.bullets.every((b) => Number.isFinite(b.x + b.y)), name);
    assert.ok(d.x >= 0 && d.x <= BOX.w && d.y >= 0 && d.y <= BOX.h);
  }
  return d;
}
const avg = (n, f) => Array.from({ length: n }, f).reduce((a, b) => a + b, 0) / n;
for (const name of Object.keys(ATTACKS)) {
  test(`${name} is fair`, (t) => {
    const good = avg(30, () => sim(name, true).hits), idle = avg(30, () => sim(name, false).hits), graze = avg(30, () => sim(name, true).grazes);
    const cozy = avg(30, () => sim(name, true, { speed: 0.76, density: 0.75 }).hits);
    t.diagnostic(`${name}: bot ${good.toFixed(2)} hits, cozy ${cozy.toFixed(2)}, idle ${idle.toFixed(2)}, grazes ${graze.toFixed(1)}`);
    assert.ok(good <= 2, `too hard: ${good}`); assert.ok(idle > 0.2, `harmless: ${idle}`);
  });
}

test('nothing can hurt you until it has been pointed at for a third of a second, even at its fastest', () => {
  for (const name of Object.keys(ATTACKS)) {
    const d = new Dodge(name, { speed: 1.7, density: 1.6, tell: 0.4, onHit() {}, onGraze() {} }), seen = new Map(), warned = new Map(); let bits = 0;
    for (let t = 0; !d.done; t += 1 / 60) {
      for (const b of d.bullets) { if (!seen.has(b)) { seen.set(b, t); if (!b.tell && !b.delay) bits++; } if ((b.tell0 || b.delay) && !(b.tell > 0) && b.age >= b.delay && !warned.has(b)) warned.set(b, t - seen.get(b)); }
      d.update(1 / 60);
    }
    const least = Math.min(...warned.values()); assert.ok(least >= 0.33, `${name}: ${least.toFixed(2)}`); if (bits) assert.ok(['drops', 'ink'].includes(name), `${name} has ${bits} things with no warning`); // those two only splash, from something you've watched land
  }
});
