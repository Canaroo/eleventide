// Shared pieces for Wickett: people who say something new at each time of day, doors, plain rooms, and the index cards.
import { put, INK, mix } from './gfx.js';
import { say } from './ui.js';
import { game } from './core.js';
import { sfx } from './audio.js';
import { cards, hour, CARDS } from './rules.js';
import { CAST } from './cast.js';
import { T, ground } from './roomkit.js';

/** What goes on each index card, in your handwriting. */
export const CARD_TEXT = {
  mom: ['Mom', 'He ironed my uniform every night of my first job. I thought it just hung flat.'],
  dad: ['Dad', 'First time I came to dinner he handed me a wrench. That was the whole interview.'],
  rena: ['Aunt Rena', 'He taught me to drive on the lake road. I hit the lake. He said, "Well, now you know where it is."'],
  dot: ['Mrs. Dot', 'I had the flu in March. My driveway was shoveled. There were square footprints.'],
  gerald: ['Gerald', 'Forty years, he met me at the box so I wouldn\'t have to do the steps.'],
  bev: ['Bev', 'End stool. Eggs, dry toast, and a dollar under the plate he thought I didn\'t see.'],
  pruitt: ['Mr. Pruitt', 'Half this town still owes him for something. He asked me not to tell them.'],
  okafor: ['Mrs. Okafor', 'My first winter here he said "you\'ll want a better hat" and came back with one.'],
  opal: ['Miss Opal', 'He asked me to marry him, on this pier. I said no. He said, can I still come fishing.'],
  dell: ['Dell', 'He read my sign every day for nine years. One day he sent me a note: "NICE COMMA."'],
  marcus: ['Marcus', 'He timed all of us. Not just you. He wrote down my times on the back of his hand.'],
  june: ['June', 'He typed my letter for college. All capitals. It said I was GOING PLACES. REGARDS.'],
  theo: ['Theo', 'He fixed the machine every time it broke and never told anyone he was the high score.'],
};
export const cardFor = (k) => CARD_TEXT[k === 'friend' ? game.state.flags.with || 'theo' : k];
/** Somebody has given you one. It goes on a card, and the card goes in your bag for Sunday. */
export async function card(id) {
  const f = game.state.flags; if ((f.card ||= {})[id]) return; f.card[id] = true; sfx('item'); const n = cards(f);
  await say('narrator', n === 1 ? ['You get out one of the index cards. You write it down, the way they said it.', 'One card. _It looks like less than it was._'] : n === CARDS.length ? 'You write it down. That\'s the last blank card.' : `You write it down. (Card ${n} of ${CARDS.length})`);
}
/** Run through a scrap of conversation: [who, ...lines] or a function. */
export async function talkThrough(part, W, f) { if (typeof part === 'function') return part(W, f); for (const p of part) typeof p === 'function' ? await p(W, f) : await say(p[0], ...p.slice(1)); }
/** A person. convo = { day: [first, second, ...], dusk: [...] }; the last one repeats. star(f) says when they move the story on. */
export const person = (id, x, y, convo, o = {}) => {
  const list = () => convo[hour(game.state.flags)] || convo.day, k = () => id + '-' + hour(game.state.flags);
  return { x, y, art: 'folk', arg: `${id}:${o.pose || 'down0'}`, who: id, shadow: o.sit ? 0 : 7, solid: [7, 6], reach: [18, 19], tall: CAST[id]?.kid ? 32 : 42,
    mark: () => { const f = game.state.flags, n = f.met2?.[k()] || 0, l = list(); return o.star?.(f) ? 'star' : !n ? 'new' : n < l.length ? 'more' : 'done'; },
    talk: async (W) => { const f = game.state.flags, m = (f.met2 ||= {}), n = m[k()] || 0, l = list(); m[k()] = n + 1; await talkThrough(l[Math.min(n, l.length - 1)], W, f); W.refresh(); }, ...o };
};
/** A door you tap to go through. */
export const door = (x, y, to, spawn, o = {}) => ({ door: true, x, y, art: null, draw() {}, reach: [11, 20], tall: 40, key: to, mark: () => { const f = game.state.flags; return o.star?.(f) ? 'star' : f.went?.[to + hour(f)] ? 'done' : 'new'; },
  talk: async (W) => { const f = game.state.flags; if (o.shut?.(f)) return talkThrough(o.shut(f), W, f); (f.went ||= {})[to + hour(f)] = true; await W.goto(to, spawn); }, ...o });
/** A plain square room with a way out at the bottom. */
export function inside({ name, wall, floor, w = 13, h = 12, exit, music = 'town', ambient = ['#f3e6d0', '#d9c4b4'], tiles, extra, ents, light = '#ffd9a0' }) {
  const mid = Math.floor(w / 2), cx = (mid + 0.5) * T, H = h * T, W = w * T;
  return { name, w, h, music, ambient, outside: '#17141f', air: 'dust', lights: [[cx, H * 0.45, 120, light]], spawns: { in: [cx, H - 38, 'up'] },
    solid: (x, y) => y < 4 || y > h - 1 || x < 1 || x > w - 2 || (y === h - 1 && x !== mid),
    paint(p) {
      ground(p, 0, 0, W, 64, wall, { angle: 1.57, gap: 3 }); ground(p, 16, 64, W - 32, H - 64, floor, { angle: 0.02, gap: 3.4 });
      if (tiles) { for (let y = 64, r = 0; y < H; y += 16, r++) for (let x = 16 + (r % 2) * 16; x < W - 16; x += 32) p.rect(x, y, 16, 16, tiles, { edge: null, shade: 0.1, gap: 2.4 }); } else for (let y = 74; y < H; y += 11) p.line([[16, y], [W - 16, y]], mix(floor, INK, 0.4), 0.6, { smooth: false });
      p.rect(16, 58, W - 32, 6, mix(wall, INK, 0.45), { shade: 0 }); p.rect(0, 0, 16, H, mix(wall, INK, 0.6), { shade: 0 }); p.rect(W - 16, 0, 16, H, mix(wall, INK, 0.6), { shade: 0 });
      p.rect(0, H - 14, cx - 12, 14, mix(wall, INK, 0.6), { shade: 0 }); p.rect(cx + 12, H - 14, W, 14, mix(wall, INK, 0.6), { shade: 0 }); p.rect(cx - 11, H - 12, 22, 10, '#8f6b52', { gap: 1.6 }); extra?.(p, W, H);
    },
    ents: (f, w2) => [{ x: cx, y: H, touch: [cx - 15, H - 23, cx + 15, H + 4], onTouch: (w3) => w3.goto(...exit) }, ...ents(f, w2)] };
}
