// Shared pieces for building places: things to look at, ground, the figure in the distance.
import { put, mix, INK } from './gfx.js';
import { say, wait, setCorner } from './ui.js';
import { dailyOf, ritual } from './rituals.js';
import { game, goQuiet } from './core.js';
import { noticed, coloured, SMALL_THINGS } from './rules.js';

export const T = 16;
/** Something to look at. `re` is what it says every time after the first; `odd` makes the page flinch when it changes. */
export const look = (x, y, art, lines, o = {}) => ({ x, y, art, lines, talk: async () => {
  const seen = (game.state.flags.seen ||= {}), k = o.key || art + x, n = (seen[k] = (seen[k] || 0) + 1);
  if (n === 2 && o.odd) { goQuiet(0.7); await wait(0.35); }
  const f = game.state.flags, id = dailyOf(art, game.state.room), habit = n === 1 && id && !o.plain ? ritual(f, game.state.chapter, id) : null, small = SMALL_THINGS.includes(k);
  setCorner(n === 1 && o.re ? 'more' : n === 2 && small ? 'star' : 'done'); // is there more to this? the corner of the page knows
  try { for (const l of n > 1 && o.re ? o.re : lines) if (typeof l === 'function') l(); else await say(...l); // a function in the list is something that happens
    if (habit) await say('narrator', habit); } finally { setCorner(null); }
}, mark: () => { const n = game.state.flags.seen?.[o.key || art + x] || 0; return !n ? 'new' : n === 1 && o.re ? 'more' : 'done'; }, ...o });
export const shade = () => String(coloured(noticed(game.state.flags)));
/** The one nobody coloured in. Stands a long way off and is gone if you come close. Noticing his small kindnesses colours him in. */
export const blank = (id, x, y) => ({ x, y, a: 0, update(e, dt, W) {
  const d = Math.hypot(W.p.x - x, W.p.y - y), gone = (game.state.flags.left ||= {}); if (d < 78) gone[id] = true;
  e.a = Math.max(0, Math.min(1, e.a + (gone[id] ? -dt * 5 : d < 170 ? dt * 0.5 : -dt)));
}, draw(c, t, e) { if (e.a > 0) put(c, 'blank', x, y, { arg: shade(), alpha: e.a * 0.72 }); } });
export const ground = (p, x, y, w, h, col, o = {}) => {
  p.c.fillStyle = mix(col, '#f3ead8', 0.12); p.c.fillRect(x, y, w, h);
  p.scribble(x, y, w, h, mix(col, INK, 0.16), { gap: 2.6, w: 1.5, alpha: 0.4, angle: -0.9, ...o });
  p.scribble(x, y, w, h, mix(col, '#fff3d0', 0.35), { gap: 5, w: 1.2, alpha: 0.35, angle: -0.6 });
};
export const tufts = (p, x, y, w, h, n, col) => { for (let i = 0; i < n; i++) { const a = x + p.r() * w, b = y + p.r() * h; p.line([[a - 1.6, b - 2.6], [a, b]], col, 0.7); p.line([[a + 1.6, b - 3], [a, b]], col, 0.7); } };
export const lit = [92, '#ffb347', 0, -30];
export const hedgeRow = (row, odd, gap = [7, 8]) => Array.from({ length: 16 }, (_, i) => i).filter((i) => !gap.includes(i)).map((i) => ({ x: i * T + 8, y: row * T + 15, art: 'hedge', arg: odd ? 'odd' : '' }));
/** A place drawn as text: '.' is floor, anything else is not. */
export const plan = (rows) => ({ w: rows[0].length, h: rows.length, rows, floor: (x, y) => rows[y]?.[x] === '.', solid: (x, y) => rows[y]?.[x] !== '.' });
/** Give a keepsake; the first one goes straight into the pocket. */
export function giveKeep(id) { const s = game.state; if (!s.keeps.includes(id)) s.keeps.push(id); s.keep ||= id; }
