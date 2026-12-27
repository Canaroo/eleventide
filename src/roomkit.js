// Shared pieces for building places: things to look at, ground, the figure in the distance.
import { put, mix, INK } from './gfx.js';
import { say, wait, choose, setCorner } from './ui.js';
import { dailyOf, ritual } from './rituals.js';
import { game, goQuiet, how } from './core.js';
import { sfx } from './audio.js';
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
/** A stretch of ground, coloured in the way it lies: `angle` is the way it runs, `sway` how much it wanders. */
export const ground = (p, x, y, w, h, col, { angle = -0.5, gap = 2, sway = 0.25, len = 9, tone = 0.12 } = {}) => {
  const c = p.c, a = p.r() * 9; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = mix(col, '#efdfc6', 0.26); c.fillRect(x, y, w, h);
  p.lay(x, y, x + w, y + h, col, { gap: Math.min(gap, 2), angle, len, alpha: 0.7, cover: 2.1, spread: 0.14, light: (u, v, X, Y) => 0.54 + Math.sin(X * 0.045 + a) * Math.sin(Y * 0.06 + a * 2) * tone + Math.sin((X + Y) * 0.021 + a) * tone * 0.7 });
  if (sway && w * h > 3000) p.lay(x, y, x + w, y + h, col, { gap: 1.5, angle: angle + sway, len: len * 1.2, alpha: 0.16, cover: 1.2, spread: 0.3 }); c.restore();
};
export const tufts = (p, x, y, w, h, n, col) => {
  const c = p.c, tones = [col, mix(col, '#d9c26a', 0.45), mix(col, '#2f2560', 0.35), mix(col, '#b8d08a', 0.4)], paths = tones.map(() => new Path2D());
  for (let i = 0; i < n * 5; i++) { const a = x + p.r() * w, b = y + p.r() * h, q = paths[i % 4], L = 2 + p.r() * 4.4, d = p.j(1.7); q.moveTo(a, b); q.quadraticCurveTo(a + d * 0.2, b - L * 0.6, a + d, b - L); }
  c.save(); c.beginPath(); c.rect(x - 2, y - 8, w + 4, h + 9); c.clip(); paths.forEach((q, i) => { c.strokeStyle = tones[i]; c.lineWidth = 0.65; c.globalAlpha = 0.8; c.stroke(q); }); c.restore(); c.globalAlpha = 1;
};
export const lit = [92, '#ffb347', 0, -30];
export const hedgeRow = (row, odd, gap = [7, 8]) => Array.from({ length: 16 }, (_, i) => i).filter((i) => !gap.includes(i)).map((i) => ({ x: i * T + 8, y: row * T + 15, art: 'hedge', arg: odd ? 'odd' : '' }));
/** A place drawn as text: '.' is floor, anything else is not. */
export const plan = (rows) => ({ w: rows[0].length, h: rows.length, rows, floor: (x, y) => rows[y]?.[x] === '.', solid: (x, y) => rows[y]?.[x] !== '.' });
/** Somewhere to sit for as long as you like. `lines` is a thing you notice each time, in turn; the last one repeats. */
export const seat = (x, y, art, lines, o = {}) => ({ x, y, art, solid: [16, 5], reach: [20, 18], tall: 22, mark: () => 'rest', talk: async (W) => {
  const s = (game.state.flags.seen ||= {}), k = o.key || art + x, n = s[k] || 0, l = lines[Math.min(n, lines.length - 1)]; s[k] = n + 1; await W.sit(x + (o.sitX || 0), y + (o.sitY ?? 1)); if (l) await say(...(Array.isArray(l) ? l : ['narrator', l]));
}, ...o });
/**
 * Somebody from earlier in the week, turning up again. `ok` is what they say if it ended kindly. If it didn't, they say
 * `cross`, and you can apologise (`after`) or leave it. Nobody asks you to, and nothing depends on it.
 */
export const again = (id, x, y, { ok, more, cross, after, art = 'foe-' + id, arg = 'mellow', ...o }) => ({ x, y, art, arg, shadow: 8, solid: [9, 5], reach: [18, 18], tall: 36, scale: 0.42, who: 'back-' + id, ...o,
  mark: () => (o.mark ? o.mark() : !game.state.flags.back?.[id + game.state.room] ? 'new' : 'done'), talk: async (W) => {
    const f = game.state.flags, b = (f.back ||= {}), k = id + game.state.room, first = !b[k]; b[k] = true;
    if (how(id) !== 'fight') { const l = !first && more ? more : how(id) === 'sorry' && first && after ? after : ok; for (const q of l) await say(...q); W.refresh(); return; }
    for (const q of cross) await say(...q); const a = await choose([{ id: 'sorry', label: 'Say sorry', color: '#8fd0f0' }, { id: 'leave', label: 'Leave it', color: '#c9c5da' }], { cols: 2, cancel: true });
    if (a === 'sorry') { game.state.foes[id] = 'sorry'; sfx('calm'); await say('me', ':soft:Sorry about before.'); for (const q of after) await say(...q); } W.refresh();
  } });
/** Give a keepsake; the first one goes straight into the pocket. */
export function giveKeep(id) { const s = game.state; if (!s.keeps.includes(id)) s.keeps.push(id); s.keep ||= id; }
