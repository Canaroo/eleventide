// The top half of the pocket journal: the day, a nudge, how you're doing, and what you've kept.
import { view, drawText, panel, textWidth, wrapText, meter, INK } from './gfx.js';
import { game } from './core.js';
import { maxHpFor, KEEPSAKES } from './rules.js';
import { currentList } from './touch.js';

const DAYS = ['Thursday', 'Friday', 'Saturday', 'Sunday'], INKS = { mug: '#c9483f', tape: '#4f78c4', feather: '#ee8fa6', badge: '#d9a21f', button: '#77727e', timecard: '#b5793f', comma: '#2fa79c' };
/** What you were in the middle of. A nudge, not an order. */
export function nudge(W) {
  const f = game.state.flags; if (W.room.task) { const t = typeof W.room.task === 'function' ? W.room.task(f) : W.room.task; return /on the list/.test(t) ? `${t}. ${!f.urn ? 'Bev\'s is the first door on Main.' : !f.jacket ? 'The cleaners has a green awning.' : f.askedBulb && !f.bulbKey ? 'Mr. Pruitt will be at the lake.' : 'The hardware store\'s next to Bev\'s.'}` : t; }
  if (W.id === 'night' || W.id === 'back') return 'Turn the television off. Go to bed.';
  if (W.id === 'walk') return 'Walk {sis} home.'; if (W.room.dream) return 'Look around. Something here is for you.';
  return f.keys ? 'Find {sis}. She went looking for the good quiet.' : 'Get your keys. Get your cat. Find {sis}.';
}
export const dayName = (s) => (s.flags.tue || s.room === 'thome' ? 'Tuesday' : s.flags.mon ? 'Monday' : DAYS[(s.chapter || 1) - 1] || 'Thursday');
export function drawJournal(c, W, w) {
  const s = game.state, f = s.flags, top = view.st + 6, first = currentList()?.items[0]?.rects?.[0]?.[1] ?? view.H * 0.6, h = Math.min(132, first - top - 24), x = 6, wide = w - 12, col = '#d9a21f'; if (h < 40) return;
  panel(c, x, top, wide, h, col, '#fbf3df', true); c.fillStyle = '#c9483f'; c.fillRect(x + 16, top + 3, 0.8, h - 6); // a margin, ruled in red
  const L = x + 22, R = x + wide - 9, place = (typeof W.room.name === 'function' ? W.room.name(f) : W.room.name || '').replace(/^Home, (Friday|Saturday|Sunday|Monday|Tuesday)$/, 'Home');
  drawText(c, dayName(s), L, top + 5, INK, 17); let q = 11; while (q > 8 && textWidth(c, place, q) > R - L - textWidth(c, dayName(s), 17) - 10) q -= 0.5; drawText(c, place, R, top + 10, '#6d6678', q, 'right');
  let y = top + 27; for (const r of wrapText(c, nudge(W), R - L, 12.5).slice(0, 2)) { drawText(c, r, L, y, INK, 12.5); y += 13.5; }
  y = Math.max(y + 3, top + 57); if (y + 14 > top + h) return;
  drawText(c, `HP ${s.hp}/${maxHpFor(s.level)}`, L, y, INK, 11.5); meter(c, L + 58, y + 4, 44, 5, s.hp / maxHpFor(s.level), '#e0785c'); drawText(c, `Nerve ${s.level}`, R, y, INK, 11.5, 'right'); y += 19;
  if (y + 32 > top + h) return;
  drawText(c, s.keeps.length ? 'Kept:' : 'Pocket: empty, for now.', L, y, '#6d6678', s.keeps.length ? 11 : 9.6); if (!s.keeps.length) return;
  s.keeps.forEach((k, i) => { const X = L + 7 + i * 18, Y = y + 24, on = s.keep === k; if (on) { c.fillStyle = '#ffe58a'; c.beginPath(); c.arc(X, Y, 9.5, 0, 7); c.fill(); } KEEP[k]?.(c, X, Y, INKS[k]); });
  if (s.keep) drawText(c, KEEPSAKES[s.keep].label, R, y, INK, 11, 'right');
}
const P = (c, w = 1.3) => { c.strokeStyle = INK; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); }, both = (c, col) => { c.fillStyle = col; c.fill(); c.stroke(); };
/** Little drawings of each keepsake, about 14 across. */
const KEEP = {
  mug(c, x, y, q) { P(c); c.arc(x + 5, y, 3, -1.4, 1.4); c.stroke(); P(c); c.rect(x - 5, y - 5, 9, 10); both(c, q); },
  tape(c, x, y, q) { P(c); c.arc(x, y, 6, 0, 7); both(c, q); P(c); c.arc(x, y, 2.6, 0, 7); both(c, '#fbf3df'); },
  feather(c, x, y, q) { P(c); c.ellipse(x, y - 1, 2.8, 6.4, 0.5, 0, 7); both(c, q); P(c, 1); c.moveTo(x + 2.6, y - 6); c.lineTo(x - 4.4, y + 7); c.stroke(); },
  badge(c, x, y, q) { P(c); c.moveTo(x - 5, y - 5); c.lineTo(x, y - 7); c.lineTo(x + 5, y - 5); c.lineTo(x + 4, y + 2); c.lineTo(x, y + 6.5); c.lineTo(x - 4, y + 2); c.closePath(); both(c, q); },
  button(c, x, y, q) { P(c); c.arc(x, y, 5.4, 0, 7); both(c, q); c.fillStyle = '#fbf3df'; for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) { c.beginPath(); c.arc(x + a, y + b, 0.9, 0, 7); c.fill(); } },
  timecard(c, x, y, q) { P(c); c.rect(x - 4.5, y - 7, 9, 14); both(c, '#f0dcb0'); P(c, 1); for (const o of [-3, 0, 3]) { c.moveTo(x - 2.6, y + o); c.lineTo(x + 2.6, y + o); } c.strokeStyle = q; c.stroke(); },
  comma(c, x, y, q) { P(c); c.arc(x, y - 2, 3.2, 0.6, 6.3); c.quadraticCurveTo(x + 3.6, y + 4, x - 2.6, y + 6.5); c.quadraticCurveTo(x + 0.6, y + 3, x - 0.4, y + 1.2); both(c, q); },
};
