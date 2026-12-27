// Wickett, on Lake Wickett. We Leave a Light On. One street and one shoreline, each built three ways: now, then, and asleep.
import { put, INK, mix, drawText, wrapText, defineArt } from './gfx.js';
import { paintRich, farRich, strung, drawPage } from './mainstreet.js';
import { wash, cloud, ridge } from './storybook.js';
import { say, wait, choose } from './ui.js';
import { game } from './core.js';
import { sfx } from './audio.js';
import { startBattle } from './battle.js';
import { plate } from './plates.js';
import { errands, hour } from './rules.js';
import { look, ground, tufts, blank, giveKeep } from './roomkit.js';
import { person, door, card, inside } from './town.js';
import { facade } from './props.js';
import { sky, today } from './friday.js';
import { playLamplighter } from './arcade.js';

const cols = { cols: 2, cancel: true }, F = () => game.state.flags;
export const MW = 912, BASE = 190;
/** Main Street from west to east: x, width, colour, and what's painted over the door in each time. */
export const SHOPS = [
  { id: 'bev', x: 34, w: 98, h: 72, wall: '#e8c9a0', sign: '#ffd9c9', name: 'Bev\'s Diner', past: 'Bea\'s Diner', awning: '#c9483f', door: 50 },
  { id: 'pruitt', x: 140, w: 86, h: 84, wall: '#b0705a', sign: '#f3e2b8', name: 'Pruitt Hardware', past: 'Pruitt & Son', brick: 1, tall: 1, door: 43 },
  { id: 'okafor', x: 234, w: 84, h: 66, wall: '#a9cbc4', sign: '#fbf6ea', name: 'Crisp & Clean', past: 'Novak Tailor', awning: '#4aa79a', door: 40 },
  { id: 'bank', x: 326, w: 78, h: 92, wall: '#c9bfae', sign: '#d9d2c0', name: 'Wickett Savings', past: 'Wickett Savings', shut: 1, brick: 1, tall: 1, door: 39 },
  { id: 'regal', x: 436, w: 104, h: 96, wall: '#c98a94', sign: '#f7e6b0', name: 'REGAL', past: 'REGAL', shut: 1, door: 52 },
  { id: 'shoe', x: 548, w: 78, h: 68, wall: '#b8a88c', sign: '#e6d9b8', name: 'Ostrander Shoes', past: 'Ostrander Shoes', shut: 1, awning: '#6f7f4f', door: 38, letters: 9 },
  { id: 'arcade', x: 634, w: 96, h: 74, wall: '#8a7fae', sign: '#ffe08a', name: 'The Filament', past: 'Lake Billiards', door: 48 },
  { id: 'dime', x: 738, w: 88, h: 78, wall: '#d9a68a', sign: '#f3c9b8', name: 'Five & Dime', past: 'Five & Dime', shut: 1, brick: 1, door: 44 },
];
export const dx = (id) => { const s = SHOPS.find((q) => q.id === id); return s.x + s.door; };
/** Dell changes the marquee every morning. Nobody asked him to. */
export const MARQUEE = { day: ['FRIDAY', 'STILL HERE, SO ARE YOU'], dusk: ['FRIDAY, LATE', 'IT GETS DARK EARLY. SO CAN YOU'], night: ['NOW SHOWING', 'EVERYBODY'], past: ['TONIGHT', 'A STAR IS LATE FOR SUPPER'] };

/** What's behind Main Street: the sky, the far shore's hills, then the old end of town, each a little slower than the street. */
const SKIES = {
  day: [[0, '#6fa9cf'], [0.34, '#a3cbdc'], [0.62, '#dfe3cf'], [0.8, '#f6d9ab'], [1, '#f3bd8f']], dusk: [[0, '#3f3f7c'], [0.3, '#7a5a93'], [0.52, '#c9707f'], [0.7, '#f09a68'], [1, '#ffd48a']],
  night: [[0, '#1b1a44'], [0.4, '#332f6c'], [0.72, '#5a4a86'], [1, '#86618f']], past: [[0, '#1f2756'], [0.4, '#454487'], [0.7, '#8a5f8f'], [1, '#e09a80']], dream: [[0, '#1d1a4c'], [0.4, '#43357e'], [0.72, '#7a4f98'], [1, '#b46a9c']],
};
const HILLS = { day: ['#9db8b4', '#7f9f8d', '#6d8a78'], dusk: ['#8f6288', '#694d78', '#4d3d68'], night: ['#403c70', '#33305e', '#282650'], past: ['#5a5484', '#454472', '#363660'], dream: ['#5a4688', '#443a74', '#342e60'] };
const farMain = (mode) => (h) => {
  const m = mode === 'day' ? h || 'day' : mode, hl = HILLS[m] || HILLS.day, dark = m !== 'day' && m !== 'dusk', lit = m === 'day' ? null : '#ffd37a';
  return [
    { depth: 0, h: 192, paint(p, w) { wash(p, 0, 0, w, 192, SKIES[m] || SKIES.day, { stars: dark ? 130 : m === 'dusk' ? 14 : 0, starTo: 0.55 }); if (m === 'day') { cloud(p, w * 0.26, 44, 1.25, '#fff8e8', '#9dbccb'); cloud(p, w * 0.8, 74, 0.8, '#fff3dc', '#b9c6c4'); } if (m === 'dusk') { cloud(p, w * 0.72, 50, 1.2, '#f6a58a', '#6b4c86'); cloud(p, w * 0.2, 78, 0.85, '#ffc08a', '#8f5a88'); } } },
    { depth: 0.18, h: 192, paint(p, w) { ridge(p, w, 192, 112, 9, hl[0], { seed: 1.3 }); ridge(p, w, 192, 130, 7, mix(hl[0], hl[1], 0.6), { seed: 4.1, step: 9, bumps: 5 }); } },
    { depth: 0.42, h: 192, paint(p, w) { // the works, the water tower and other people's roofs
      const c1 = hl[1], c2 = hl[2], o = { gap: 2, edge: mix(c2, INK, 0.45), ew: 0.6, shade: 0.25, base: 0.1 };
      for (let x = -8, i = 0; x < w; i++) { const a = 26 + p.r() * 26, t = 126 - p.r() * 18; if (i % 3 !== 1) p.poly([[x, 192], [x, t + 10], [x + a / 2, t], [x + a, t + 10], [x + a, 192]], mix(c1, c2, p.r()), o); else p.rect(x, t + 6, a, 70, mix(c1, c2, p.r()), o); if (lit) for (let k = 0; k < 3; k++) if (p.r() < 0.6) p.rect(x + 5 + k * 7, t + 15 + p.r() * 8, 3, 4, lit, { edge: null, shade: 0, base: 0 }); x += a + p.r() * 12; }
      for (const x of [w * 0.62, w * 0.62 + 24]) { p.rect(x, 74, 7, 100, mix(c1, c2, 0.4), o); p.rect(x - 1, 72, 9, 4, c2, o); }
      const T = w * 0.36, leg = mix(c2, INK, 0.25); for (const d of [-12, -4, 4, 12]) p.line([[T + d * 0.8, 72], [T + d * 1.35, 160]], leg, 1.6); for (const y of [80, 100, 120]) { p.line([[T - 12, y], [T + 13, y + 15]], leg, 0.7); p.line([[T + 12, y], [T - 13, y + 15]], leg, 0.7); }
      p.shape([[T - 18, 44], [T - 18.5, 62], [T - 11, 72], [T, 75], [T + 11, 72], [T + 18.5, 62], [T + 18, 44]], mix(c1, '#ffffff', 0.2), { ...o, gap: 1.6 }); p.shape([[T - 19, 46], [T - 10, 35], [T, 30], [T + 10, 35], [T + 19, 46]], c2, o); p.line([[T, 30], [T, 23]], leg, 1); p.line([[T - 21, 63], [T + 21, 63]], leg, 1.2); if (lit) p.dot(T, 22, 1.4, '#ff8a70'); p.text('WICKETT', T, 49, mix(c2, INK, 0.5), 8.4);
      ridge(p, w, 192, 158, 4, c2, { seed: 2.2, step: 7, bumps: 8 }); } },
  ];
};
/** The glass in every shop that's open, for lighting it from inside. */
const panes = SHOPS.filter((q) => !q.shut).flatMap((q) => [[6, q.door - 11], [q.door + 11, q.w - 6]].filter(([a, b]) => b - a > 8).map(([a, b]) => ({ x: q.x + a, w: b - a, id: q.id })));
defineArt('pane', [0, 0, 60, 27], (p, arg) => { // somebody's still in there
  const w = +arg.split(':')[0], n = +arg.split(':')[1], c = p.c; c.save(); c.beginPath(); c.rect(0, 0, w, 27); c.clip(); wash(p, 0, 0, w, 27, [[0, '#ffe7a6'], [0.6, '#ffc968'], [1, '#ee9c4c']]);
  const d = '#8a4a3c'; p.line([[w * 0.5, 0], [w * 0.5, 6]], d, 0.7); p.poly([[w * 0.5 - 4, 9], [w * 0.5 - 1.5, 5.4], [w * 0.5 + 1.5, 5.4], [w * 0.5 + 4, 9]], d, { edge: null }); p.rect(-1, 21, w + 2, 8, '#a85c40', { edge: null });
  const x = n % 2 ? w * 0.3 : w * 0.68; if (n % 3 !== 2) { p.oval(x, 14.4, 2.7, 2.9, d, { edge: null }); p.shape([[x - 5, 28], [x - 4, 19.4], [x, 17.6], [x + 4, 19.4], [x + 5, 28]], d, { edge: null }); } else for (let i = 3; i < w; i += 5) p.rect(i, 16 - (i % 3), 3, 6, d, { edge: null });
  p.line([[3, 21], [12, 4]], '#fff6d8', 1.6, { alpha: 0.5 }); c.restore(); p.line([[0, 0], [w, 0], [w, 27], [0, 27], [0, 0]], INK, 0.8, { smooth: false });
});
export const warmPanes = (c, t) => { if (hour(F()) !== 'day') { for (const x of [136, 230, 430, 632, 834]) put(c, 'shine', x, 225); panes.forEach((q) => put(c, 'shine', q.x + q.w / 2, 225, { alpha: 0.7, sy: 0.8 })); panes.forEach((q, i) => put(c, 'pane2', q.x, BASE - 35, { arg: [q.id, q.w, i % 2].join(':') })); for (const q of SHOPS) if (!q.shut) { c.fillStyle = '#ffcf7ad0'; c.fillRect(q.x + q.door - 4.4, BASE - 28.4, 8.8, 11.8); } } strung(c, t, [18, 136, 230, 430, 632, 834, 900], hour(F()) !== 'day'); };
const oldPanes = (c) => { if (hour(F()) === 'day') return; panes.forEach((q, i) => put(c, 'pane', q.x, BASE - 35, { arg: q.w + ':' + i })); for (const q of SHOPS) if (!q.shut) { c.fillStyle = '#ffcf7ad0'; c.fillRect(q.x + q.door - 4.4, BASE - 28.4, 8.8, 11.8); } };
export const paneLight = (f) => hour(f) === 'day' ? [] : panes.flatMap((q) => [[q.x, q.x + q.w, BASE - 36, 27, '#ffe9c0', 0, 1.6], [q.x, q.x + q.w, BASE - 6, 92, '#ffc47a', 0, 1.7]]);

export function paintMain(mode) {
  const paint = (p, w, h) => {
    if (mode === 'day') return paintRich(p, w, h, SHOPS, BASE, hour(F()) !== 'day');
    const c = p.c, past = mode === 'past', dream = mode === 'dream';
    ground(p, 0, BASE - 2, w, 34, '#c4bcc4'); ground(p, 0, 222, w, 70, dream ? '#6f6a92' : '#8d8896', { gap: 3 }); ground(p, 0, 292, w, 26, '#c4bcc4'); ground(p, 0, 318, w, h - 318, dream ? '#5a6f8a' : '#86a86c');
    for (const y of [222, 292, 318]) p.line([[0, y], [w, y]], INK, 0.9, { smooth: false }); for (let x = 6; x < w; x += 24) { p.line([[x, BASE], [x - 3, 222]], INK, 0.5, { alpha: 0.45 }); p.line([[x, 292], [x - 2, 318]], INK, 0.5, { alpha: 0.45 }); } for (let x = 14; x < w; x += 34) p.rect(x, 255, 16, 3, '#f5d57a', { edge: null, shade: 0 });
    { let g = c.createLinearGradient(0, BASE - 2, 0, BASE + 15); g.addColorStop(0, '#2a21528a'); g.addColorStop(1, '#2a215200'); c.fillStyle = g; c.fillRect(0, BASE - 2, w, 18); for (const y of [222, 318]) { g = c.createLinearGradient(0, y, 0, y + 9); g.addColorStop(0, '#2a215266'); g.addColorStop(1, '#2a215200'); c.fillStyle = g; c.fillRect(0, y, w, 9); } } // kerbs and walls sit on the ground
    for (let i = 0; i < 26; i++) { const x = p.r() * w, y = 228 + p.r() * 58; p.line([[x, y], [x + 12 + p.r() * 30, y + p.j(1)]], p.r() < 0.5 ? '#a9a3b2' : '#6d687c', 1.1, { alpha: 0.35 }); }
    tufts(p, 0, 326, w, h - 330, 260, dream ? '#3f5570' : '#5a8450'); if (mode === 'day') for (let i = 0; i < 150; i++) p.oval(p.r() * w, 296 + p.r() * (h - 300), 2, 1.2, ['#e8a13a', '#d8705a', '#c9b04a'][i % 3], { shade: 0, base: 0.8, ew: 0.3 });
    for (const s of SHOPS) facade(p, s.x, BASE, s.w, s.h, { ...s, name: past ? s.past : s.name, mode });
    for (let i = 1; i < SHOPS.length; i++) { const A = SHOPS[i - 1], x = A.x + A.w + 1, g = Math.min(26, SHOPS[i].x - x - 1); p.rect(x, BASE - 25, g, 25, dream ? '#4a4478' : '#8a7568', { gap: 1.8, shade: 0.6 }); for (let k = 3; k < g; k += 5) p.line([[x + k, BASE - 24], [x + k, BASE]], '#4a3f48', 0.6); } // back fences in the gaps
    const r = SHOPS[4]; p.rect(r.x - 6, 134, r.w + 12, 24, past || dream ? '#fff1c0' : '#efe6d8', { gap: 2, shade: 0.1 }); for (let x = r.x - 2; x < r.x + r.w + 6; x += 7) for (const y of [135.6, 156.4]) p.dot(x, y, 1.1, past || dream ? '#ffcf4a' : '#a8a0a8');
    p.oval(290, 376, 44, 17, '#a59fae', { gap: 2 }); // where the bulb stands
    if (mode === 'day') for (const x of [400, 430]) p.line([[x, 226], [x + 12, 240], [x + 6, 258], [x + 20, 280]], '#4b4a5c', 1, { alpha: 0.6 });
  };
  paint.far = mode === 'day' ? farRich : farMain(mode); paint.page = mode === 'day'; paint.sky = 150;
  paint.near = [...Array.from({ length: 6 }, (_, i) => ({ art: 'near-grass', x: i * 238 - 20, depth: 1.25, dy: 4 })), { art: 'near-branch', x: -8, depth: 1.35, top: 1 }, { art: 'near-branch', x: 560, depth: 1.35, top: 1, flip: true }, { art: 'near-branch', x: 830, depth: 1.35, top: 1 }];
  if (mode === 'day') paint.near = paint.near.map((n) => n.top ? { ...n, art: 'bough' } : { ...n, art: 'verge', dy: 0 });
  return paint;
}
export const marquee = (mode, own) => ({ x: 488, y: 168, z: 1, draw(c) { const m = own?.() || MARQUEE[mode || hour(F())] || MARQUEE.day; drawText(c, m[0], 488, 137, '#c9483f', 8, 'center'); wrapText(c, m[1], 104, 7).slice(0, 2).forEach((q, i) => drawText(c, q, 488, 145 + i * 5.6, INK, m[1].length > 26 ? 6.4 : 7.2, 'center')); } });
export const lamps = (mode, xs = [136, 230, 430, 632, 834]) => xs.map((x) => ({ x, y: 218, art: 'streetlamp', arg: mode ? 'on' : F().dusk ? 'on' : 'off', solid: [3, 3], light: mode || F().dusk ? [86, mode === 'past' ? '#ffd98a' : '#ffbf5e', 0, -46] : null }));
const mainRoom = (mode, o) => ({ w: MW / 16, h: 26, outside: '#17141f', paint: paintMain(mode), solid: (x, y) => y < 12 || y > 24, ...o });

/* ---------- Main Street, Friday ---------- */
const shutShop = (id, first, again) => look(dx(id), 194, 'shut', first, { key: 'shop-' + id, draw() {}, reach: [12, 18], tall: 44, re: again });
const hand = { x: 418, y: 262, art: 'foe-hand', scale: 0.72, solid: [26, 12], reach: [34, 26], tall: 74, shadow: 16, mark: () => 'star', touch: [366, 196, 390, 330], onTouch: (W) => shake(W), talk: (W) => shake(W) };
async function shake(W) {
  const f = F(), r = await startBattle('hand'); if (r === 'retreat') { W.p.x = 344; W.resetTrail(); return; }
  f.hand = r; if (r === 'mercy') { giveKeep('button'); sfx('item'); await say('narrator', 'It left something in your palm. A cuff button, still warm.'); } W.refresh(); W.checkpoint();
}
const dell = person('dell', 474, 216, { day: [
  [['dell', ['You\'re reading it! People don\'t, you know. They look at it. It\'s different.', 'Theater closed nine years ago. They never asked for the letters back. So. Every morning.']]],
  [['me', 'Did he ever read it?'], ['dell', [':happy:Walt? Every DAY. Stood right there. Lips moving.', 'Nine years he never said a word about it. Then one morning there\'s a note under the ladder. Typed. ALL capitals.', ':soft:"NICE COMMA." That\'s it. That\'s the whole note.', ':soft:It\'s on my fridge. _It was a really good comma._']], async () => { F().walt = true; await card('dell'); }],
  [['dell', [':worry:I\'ve been trying to think what to put for Sunday. I\'ve got four Es and no Y.', ':soft:If you think of something, tell me. I mean it. You\'ve got till Saturday night.']]]],
dusk: [[['dell', ['I do an evening one, some days. If it\'s that kind of day.', ':soft:Tomorrow\'s going to need an H. I\'ve only got a 4. People are kind about it.']]], [['dell', ':soft:Night. Don\'t read ahead.']]] });
const eds = [person('eds', 100, 354, { day: [
  [['eds', 'That\'s Walt\'s boy.'], ['aed', 'Grandson.'], ['eds', 'That\'s what I said.'], ['aed', 'You said boy.'], ['eds', '_He IS a boy._']],
  [['eds', 'He sat between us. Eleven years on this bench.'], ['aed', 'So we\'ve got a gap.'], ['eds', ':soft:We don\'t know whether to close it up.'], ['me', ':soft:Maybe leave it a while.'], ['aed', ':soft:That\'s what I said.'], ['eds', ':soft:He did. He did say that.']],
  [['eds', 'Works sign comes down Monday.'], ['aed', 'Tuesday.'], ['eds', ':firm:_Monday,_ Ed.']]],
dusk: [[['eds', 'We generally go in at five.'], ['aed', 'It\'s ten of.'], ['eds', ':soft:We\'re not rushing it.']]] }, { sit: 1, pose: 'sit' }), person('aed', 124, 354, { day: [[['aed', 'I\'m Ed as well. He\'s Ed. I\'m Also Ed. It was a whole thing in 1961.']], [['aed', [':soft:He never said much. He\'d just say "Look at that", and there\'d be a bird.', ':soft:I\'ve been looking. I can\'t find a single one of them on my own.']]]], dusk: [[['aed', ':happy:There! Look at that! ...That\'s a bag. It\'s a bag.'], ['eds', ':soft:It was a good one, though.']]] }, { sit: 1, pose: 'sit' })];
const pim = person('pim', 214, 334, { day: [
  [['pim', [':happy:LEAVES! Five cents! I picked them! They\'re all the best one!', 'Aren\'t you gonna buy a leaf? Everybody buys a leaf. NOBODY has bought a leaf.']], async (W) => {
    const f = F(), a = await choose([{ id: 'buy', label: 'One leaf, please', sub: 'Five cents', color: '#9fdc9c' }, { id: 'no', label: 'They\'re all over the ground', color: '#c9c5da' }], cols); if (a !== 'buy') { await say('pim', ':firm:THOSE ones are. These ones are in a SHOP.'); (f.met2 ||= {})['pim-day'] = 0; return; }
    f.leaf = true; game.state.items.leaf++; sfx('item'); await say('pim', [':happy:PLEASURE DOING BUSINESS!', 'You\'re the first person who gave me money! The old man always gave me a _button._ For the till!']); await say('narrator', 'Got A Good Leaf! It\'s a good one. There\'s a cigar box with four buttons in it. They\'re brown.');
  }], [['pim', [':worry:Is he coming? The button man? It\'s Friday. He gets a red one on Fridays.']], ['me', [':sad:...He can\'t come today.']], ['pim', 'Okay. I\'ll save it.'], ['pim', ':soft:You can take it to him. But don\'t bend it.'], () => say('narrator', 'You take the red leaf. You don\'t bend it. _You hold it flat, inside the list, all day._')], [['pim', ':happy:LEAVES!']]],
dusk: [[['pim', [':worry:My mom says I have to come in now. But the shop\'s OPEN.', 'Can you watch the shop?']], ['me', ':soft:Sure. For a minute.'], ['pim', ':happy:If anyone comes, they\'re five cents. If they\'re sad they\'re _free._']]] });
const main = mainRoom('day', {
  under: warmPanes, spill: paneLight, name: (f) => (f.dusk ? 'Main Street, 5 PM' : 'Main Street, Wickett'), task: today, music: 'town', sky, ambient: ['#fff6e6', '#efe3d6'], air: 'leaves',
  spawns: { west: [36, 206, 'right'], bev: [84, 208, 'down'], pruitt: [183, 208, 'down'], okafor: [274, 208, 'down'], arcade: [682, 208, 'down'], east: [872, 250, 'left'] },
  ents: (f, W) => { const d = f.dusk; return [
    { x: 6, y: 250, touch: [0, 192, 18, 400], onTouch: (w) => w.goto('fside', 'main') }, { x: 906, y: 250, touch: [892, 192, 912, 400], onTouch: (w) => w.goto('lake', 'west') },
    marquee(), ...lamps(),
    door(dx('bev'), 194, 'diner', 'in', { star: (q) => q.list && !q.urn }), door(dx('okafor'), 194, 'cleaners', 'in', { star: (q) => q.list && !q.jacket }),
    door(dx('pruitt'), 194, 'hardware', 'in', { star: (q) => q.list && !q.bulb && (!q.askedBulb || q.bulbKey) }), door(dx('arcade'), 194, 'arcade', 'in', { star: (q) => q.dusk && !q.night2 }),
    shutShop('bank', [['narrator', 'Wickett Savings. Closed, for lack of any.', 'You can see the clock through the glass. It\'s stopped at eleven, but it stopped on a _morning,_ so nobody minds.']]),
    shutShop('regal', [['narrator', 'The Regal. The posters are still up. COMING SOON, says one. It has been saying it for nine years.']], [['narrator', 'You cup your hands to the glass. The popcorn machine\'s still there, with one piece of popcorn in it.', '_It must have been the last one._ It must have thought it was just the next one.']]),
    shutShop('shoe', [['narrator', 'Ostrander Shoes. There\'s a wooden foot measurer in the window. SIZE 11 has been worn completely blank.']]),
    shutShop('dime', [['narrator', 'The Five & Dime. The sign says BACK IN TEN MINUTES. The tape on it has gone brown.']], [['narrator', 'You wait a minute. In case.']]),
    look(290, 380, 'bigbulb', [['narrator', 'THE WORLD\'S SECOND-LARGEST LIGHT BULB. Built 1931, Wickett Lamp & Electric.', 'The largest one\'s in New Jersey. Nobody here will tell you that. They\'ll just go quiet.']], { key: 'bigbulb', solid: [18, 9], reach: [26, 24], tall: 104, re: [['narrator', 'There\'s a crack in the glass and a plaque. LIT EVERY NIGHT AT ELEVEN FOR THE SECOND SHIFT.', '_Every night_ has been underlined with a key.']] }),
    look(56, 330, 'townsign', [['narrator', 'WELCOME TO WICKETT. WE LEAVE A LIGHT ON. Pop. 4,112.', 'Somebody\'s painted over the last 2 and made it a 1. It was done very neatly. _It was done Wednesday._']], { key: 'welcome', solid: [18, 5], tall: 38 }),
    { x: 112, y: 352, art: 'bench', scale: 1.4, solid: [24, 5] }, ...eds, { x: 214, y: 344, art: 'leafstand', solid: [17, 5] }, pim, { x: 454, y: 214, art: 'ladder', solid: [6, 4] }, dell,
    f.hand ? look(390, 212, 'foe-hand', [['narrator', f.hand === 'mercy' ? 'The Handshake is outside the bank, holding the door for people. The bank\'s closed. It\'s very patient.' : 'A white glove, the size of a doormat. Somebody has put a traffic cone on it.']], { key: 'hand2', scale: f.hand === 'mercy' ? 0.4 : 0.34, rot: f.hand === 'mercy' ? 0 : 1.5, solid: [9, 5], tall: 42 }) : hand,
    { x: 180, y: 252, art: 'car2', arg: '#c98a94', solid: [28, 9] }, { x: 590, y: 280, art: 'car2', arg: '#8fae9a', flip: true, solid: [28, 9] }, d ? null : { x: 770, y: 246, art: 'car2', arg: '#d9b266', solid: [28, 9] },
    look(560, 318, 'newsbox', [['narrator', 'A free real estate magazine. All the houses are on Alder Street. None of them are yours.', '_You check again._']], { key: 'fbox', solid: [7, 5], tall: 26 }),
    look(826, 330, 'shelter', [['narrator', 'The number 11 stop. "THIS ROUTE NO LONGER RUNS. Thank you for riding."', 'Somebody still sweeps it.']], { key: 'busstop', solid: [24, 6], reach: [28, 20], tall: 50, light: d ? [40, '#ffe2a0', 0, -26] : null, re: [['narrator', 'On the bench, scratched with a key: W.T. + about forty lines. One for every year.', '_He took the bus to work even when it was a ten-minute walk._ He said it was for the company.']] }),
    { x: 380, y: 372, art: 'tree' }, { x: 640, y: 380, art: 'tree' }, { x: 724, y: 366, art: 'tree' }, { x: 470, y: 384, art: 'tree' }, { x: 26, y: 404, art: 'tree' }, look(520, 366, 'bench', [['narrator', 'This bench has a plaque. IN MEMORY OF THE SECOND SHIFT. "Home by eleven."']], { key: 'plaque', solid: [16, 5] }),
    d ? null : person('marcus', 700, 300, { day: [
      [['marcus', [':happy:{ME}! {ME}, DUDE!', ':worry:Oh man. Sorry. That was loud. I was going to be normal. I practiced being normal.', 'The guys wanted to come by the house, and I said no, give him space, and then I thought, what if he doesn\'t _want_ space?']], async () => { const a = await choose([{ id: 'n', label: 'I don\'t want space', color: '#ffd66e' }, { id: 's', label: 'It\'s fine', color: '#c9c5da' }], { cols: 2 }); if (a === 'n') { F().open = (F().open || 0) + 1; await say('marcus', ':soft:Okay. Cool. Okay. I will be so un-spacious.'); } else await say('marcus', [':worry:Fine like fine? Or fine like...', ':soft:Okay. Fine.']); await say('marcus', ['Hey, they drained the pool. For the winter. It\'s just a big blue hole.', ':happy:I\'ve got Coach\'s key. If you\'re out later. We could go stand in the _deep end._']); }],
      [['marcus', [':soft:Later, if you want. School pool. Around the side.', 'Or not. Either is good. I\'m being normal.']]]] }),
    d ? { ...person('marcus', 596, 206, { dusk: [[['marcus', ':happy:You came out! Pool?']]] }, { star: (q) => !q.night2 }), talk: () => pick(W, 'marcus') } : null,
    d ? { ...person('theo', 722, 208, { dusk: [[['theo', 'Hey.']]] }, { star: (q) => !q.night2 }), talk: () => pick(W, 'theo') } : null, d ? { ...person('june', 108, 208, { dusk: [[['june', 'Hey.']]] }, { star: (q) => !q.night2 }), talk: () => pick(W, 'june') } : null,
  ]; },
  onEnter(W) { const f = F(); if (!f.sawTown) { f.sawTown = true; W.run(async () => { await plate('wickett', { title: ['Friday', 'chapter two'], music: 'town', lines: [['narrator', ['Wickett, on Lake Wickett. Population: a few less than there was.', 'You\'ve lived here all your life. You\'ve never once gone down Main Street by yourself with a list.']]] }); W.checkpoint(); }); } else if (f.dusk && !f.sawDusk) { f.sawDusk = true; W.run(async () => { await say('narrator', ['Main Street, with the lamps on. Three people you know are standing around in it, not going home either.', 'June, by the diner. Marcus, by the shoe store. Theo, outside the arcade. _You\'ve only got time for one._']); W.checkpoint(); }); } },
});
const PICK = { marcus: [':happy:Pool? I\'ve got the key and I\'ve got, like, half a bag of chips.', 'Stand in the deep end'], june: ['I\'m off in two minutes. I was going to go up the water tower. You can come if you don\'t talk about colleges.', 'Go up the water tower'], theo: ['Arcade closes at nine. He leaves me the keys. You look like you want something with rules.', 'Play one game'] };
async function pick(W, who) { await say(who, PICK[who][0]); const a = await choose([{ id: 'go', label: PICK[who][1], sub: 'Spend the evening', color: '#ffd66e' }, { id: 'no', label: 'Look around first', color: '#b9b2d6' }], cols); if (a !== 'go') return; F().with = who; await W.goto('with-' + who, 'in'); }

/* ---------- Inside ---------- */
const diner = inside({ name: 'Bev\'s Diner', wall: '#f0d2a8', floor: '#efe6d8', tiles: '#d98a7c', w: 13, h: 13, exit: ['main', 'bev'], extra(p) { for (const x of [40, 104, 168]) { p.rect(x - 18, 12, 36, 28, '#a9cbd6', { shade: 0.1 }); p.line([[x, 12], [x, 40]], INK, 1); } p.rect(72, 44, 64, 12, '#fff6d8'); p.text('PIE $1.80', 104, 44, '#c9483f', 9); }, ents: (f, W) => [
  { x: 104, y: 104, art: 'counter', solid: [51, 14] }, ...[66, 92, 118].map((x) => ({ x, y: 124, art: 'stool', solid: [5, 4] })),
  look(146, 124, 'stool', [['narrator', 'The end stool. The seat\'s been re-covered in a different red.', 'There\'s a cup on the counter in front of it, upside down. _Set for somebody._']], { key: 'endstool', arg: '#a8353f', solid: [5, 4], reach: [12, 16], tall: 34, re: [['narrator', 'You could sit there. You think about it.', '_You take the one next to it._']] }), { x: 146, y: 88, z: 2, draw: (c) => put(c, 'mugboat', 146, 84, { sx: 0.4, sy: 0.4 }) },
  { x: 40, y: 164, art: 'booth', solid: [20, 9] }, { x: 170, y: 168, art: 'booth', solid: [20, 9] }, f.urn ? null : { x: 72, y: 84, art: 'urn' },
  person('bev', 104, 84, { day: [
    [['bev', [':happy:Well, look what the cat dragged in. And look at the cat. He can stay. Health inspector\'s my cousin.', ':soft:Your mom called about the urn. It\'s all yours. Holds sixty cups. It only leaks on people I don\'t like.']], async (W2) => { const f2 = F(); f2.urn = true; sfx('item'); await say('narrator', 'Got the Coffee Urn! It\'s the size of {sis}.'); await say('me', 'How much do I...'); await say('bev', ':firm:Don\'t you even.'); W2.checkpoint(); }],
    [['me', 'Did he come in here? I didn\'t know he came in here.'], ['bev', [':happy:Honey. Every weekday, after the bus. End stool. Two eggs, dry toast. "Dry, Bev. I like to hear it."', 'He\'d leave a dollar under the plate. Like I was still sixteen and pouring for tips.', ':soft:I never told him I saw. I\'ve got a whole pickle jar of them. _I couldn\'t ever think what to spend them on._']], async () => { const f2 = F(); f2.walt = true; await card('bev'); game.state.items.pie++; sfx('item'); await say('bev', ':soft:Here. Pie. It\'s a dollar eighty and it\'s worth two. And put your money _away._'); }],
    [['bev', ':soft:I set his cup out Wednesday. Forty years of my hand doing it. I\'ve just left it there. It\'s not in anybody\'s way.']]],
  dusk: [[['bev', [':soft:Kitchen\'s closed. Coffee\'s not. You\'re fifteen, so it\'s cocoa.', 'You\'d be surprised who\'s come in today and sat _next_ to that stool.']], async () => { game.state.items.cocoa++; sfx('item'); await say('narrator', 'Got a Cocoa! She puts the lid on like she means it.'); }], [['bev', ':soft:Mind how you go. Say hi to your mom. Say it from me, not from everybody.']]] }, { reach: [22, 42], reachY: 26, solid: [0, 0], star: (q) => q.list && !q.urn }),
  f.dusk ? null : person('june', 60, 140, { day: [
    [['june', ['Hey. Table or counter. Kidding. I know you. You\'re the swimmer who doesn\'t swim.', ':worry:That came out weird. Sorry. I\'ve been here since five.']], ['me', ':soft:No, that\'s... pretty accurate, this week.']],
    [['june', ['I\'m saving up. There\'s a bus out of Harlow that goes all the way to the ocean. I\'ve got four hundred and six dollars.', ':firm:Everyone says "you\'ll be back." Like it\'s a nice thing to say.', 'I go up the water tower after my shift. You can see the whole town from there. _It helps to see the edges._']]],
    [['june', ':soft:After my shift. If you\'re around. I\'ll be the one not talking about it.']]] }) ] });
const cleaners = inside({ name: 'Crisp & Clean', wall: '#b9d9d2', floor: '#cfc4b0', exit: ['main', 'okafor'], extra(p) { p.rect(24, 14, 60, 30, '#fbf6ea'); p.text('IN BY 9', 54, 15, '#4aa79a', 10); p.text('OUT BY SOMEDAY', 54, 28, '#4aa79a', 7); }, ents: (f) => [
  { x: 104, y: 112, art: 'counter', arg: '#4aa79a', solid: [51, 14] }, look(40, 88, 'rack', [['narrator', 'Everyone in Wickett\'s good clothes. Every single one of them is black.', 'It\'s been a big week for Mrs. Okafor.']], { key: 'rack2', arg: 'bag', solid: [26, 6], reach: [26, 44], reachY: 24, tall: 42 }), { x: 170, y: 84, art: 'rack', solid: [26, 6] },
  person('okafor', 104, 92, { day: [
    [['okafor', ['{me}. Come here. Stand up straight. No. Straighter than that. There.', 'It was ready last week. He said there was no hurry.']], ['me', ':worry:He said?'], ['okafor', [':soft:He brought it in himself. Two weeks ago. His own jacket, the navy one. "Take it in for the boy, he\'s shooting up."', '"What is the occasion?" I said. He said, "Oh, a concert or something. _He\'ll need one eventually._"']], async (W) => { F().jacket = true; sfx('item'); await say('narrator', ['Got the Jacket! It fits. It fits _now._ He must have guessed.', 'There\'s something in the pocket. Four peppermints, and a brass tag with a number stamped in it. 11.']); game.state.items.mint += 4; F().tag = true; await say('okafor', [':worry:I always empty the pockets. It\'s the first rule. But I thought, no.', ':soft:_No. Those can go back where they were._']); await say('me', 'How much is it?'); await say('okafor', ':firm:It is paid. He paid it. He tipped.'); W.checkpoint(); }],
    [['me', 'How did you know him?'], ['okafor', [':happy:My first winter! I had a coat from the airport. He walked in, he looked at my head, and he said, "You\'ll want a better hat."', 'I thought, what a rude man. And the next day, he came back. _With a hat._', ':soft:It was the ugliest hat I have ever seen. I wore it for nineteen years.']], async () => { F().walt = true; await card('okafor'); }],
    [['okafor', ':soft:He wore that jacket twice. Once to marry your grandmother. Once to say goodbye to her. It is a very good jacket. It only does important things.']]],
  dusk: [[['okafor', [':soft:Twenty-two suits. I have pressed every one of them twice. I ran out of suits, so I pressed the curtains.', 'Go and be young somewhere. That is an order from a professional.']]]] }, { reach: [22, 44], reachY: 28, solid: [0, 0], star: (q) => q.list && !q.jacket }) ] });
const hardware = inside({ name: 'Pruitt Hardware', wall: '#c9a884', floor: '#b08a66', exit: ['main', 'pruitt'], extra(p) { p.rect(70, 12, 68, 32, '#8d6a4c'); for (let i = 0; i < 6; i++) p.line([[78 + i * 11, 18], [78 + i * 11, 36]], ['#e0604c', '#cfd6e6', '#f7c63c'][i % 3], 3); }, ents: (f, W) => [
  { x: 104, y: 112, art: 'counter', arg: '#a8714f', solid: [51, 14] }, look(38, 104, 'bins', [['narrator', 'Two hundred little drawers. Each one has the thing it holds screwed onto the front.', 'One drawer has a button on it. Inside: buttons. All brown. _All gone but six._']], { key: 'bins', solid: [22, 8], reach: [26, 26], tall: 48 }),
  look(172, 156, 'pencilpost', [['narrator', 'A paint display. The colors have names. "Wickett Dusk". "Second Shift". "Somebody\'s Kitchen".']], { key: 'paint', solid: [5, 5] }),
  { x: 104, y: 98, art: 'note', draw(c) { put(c, 'list', 104, 92, { sx: 0.8, sy: 0.8 }); if (!f.bulb) put(c, 'sparkle', 116, 84, {}); }, reach: [26, 30], reachY: 22, tall: 22, mark: () => f.bulb ? (f.book ? 'done' : 'more') : f.bulbKey || !f.askedBulb ? 'star' : 'done', talk: async (W2) => {
    if (!f.askedBulb) { f.askedBulb = true; await say('narrator', ['There\'s nobody here. There\'s a note on the counter, held down with a hinge.', '"AT THE LAKE. THEY ARE LOOKING AT THE SIGN AGAIN. I AM LOOKING AT _THEM._"', 'The lake\'s past the far end of Main.']); W2.checkpoint(); W2.refresh(); return; }
    if (!f.bulbKey) return say('narrator', 'He\'s at the lake, past the far end of Main.');
    if (!f.bulb) { f.bulb = true; sfx('item'); await say('narrator', ['Second drawer, under the counter, like he said. A box of six. Five are gone.', 'Got the Porch Bulb! WICKETT LAMP & ELECTRIC, 60W, WARM. It must be older than you.', 'The account book\'s next to it. It\'s open at T. _He said you\'d want to look._']); W2.checkpoint(); W2.refresh(); }
    f.book = true; await say('narrator', ['It isn\'t a list of what he bought.', '_Dot, gutter. Bev, back step. School, 11 swim caps. Okafor, one hat. Dell, letter E (4). Library, "whatever they need, don\'t say."_', 'It goes on for pages. Every line says PAID.']); await say('me', [':worry:He told us he went to the hardware store because he liked the _smell._']); await wait(0.4); } } ] });
const arcadeCab = (W, f) => ({ x: 104, y: 96, art: 'cabinet', arg: 'lamp', solid: [12, 6], reach: [16, 22], tall: 54, light: [44, '#b8f08a', 0, -30], mark: () => f.lampgame ? 'more' : 'new', talk: async () => {
  if (!f.lampgame) await say('narrator', ['LAMPLIGHTER. (C) 1983 WICKETT LAMP & ELECTRIC. The company made exactly one video game.', 'The high scores are all the same three letters. WLT. WLT. WLT. WLT. WLT.']); f.lampgame = true;
  const a = await choose([{ id: 'play', label: 'Play', sub: 'One coin. It gives it back', color: '#ffd66e' }, { id: 'no', label: 'Leave it', color: '#b9b2d6' }], cols); if (a === 'play') { await playLamplighter({ levels: 2 }); W.checkpoint(); } } });
const arcade = inside({ name: 'The Filament Arcade', wall: '#5f5684', floor: '#4b466a', tiles: '#5a547c', exit: ['main', 'arcade'], ambient: ['#a99cc9', '#8d84b4'], light: '#c9b0ff', extra(p) { p.text('THE FILAMENT', 104, 20, '#ffe08a', 15); for (let i = 0; i < 14; i++) p.dot(30 + i * 11.4, 46, 1.8, ['#ff9fb4', '#8fd0f0', '#ffd66e'][i % 3]); }, ents: (f, W) => [
  arcadeCab(W, f), look(46, 96, 'cabinet', [['narrator', 'DUCK DISPUTE. Two ducks have a disagreement. Neither is ever right.']], { key: 'cab1', arg: '#4f9a57', solid: [12, 6], reach: [16, 22], tall: 54 }), look(162, 96, 'cabinet', [['narrator', 'TAX SEASON II. Out of order. The first one ended on a cliffhanger.']], { key: 'cab2', arg: '#c9685a', solid: [12, 6], reach: [16, 22], tall: 54 }),
  look(40, 156, 'claw', [['narrator', 'The claw machine. It\'s all rubber ducks and one very old man\'s glove.', 'You try. It picks up a duck, thinks about it, and puts it down gently in a better spot.']], { key: 'claw', solid: [13, 7], tall: 52, re: [['narrator', 'It picks up the same duck. _It\'s arranging them._']] }),
  f.dusk ? null : person('theo', 150, 150, { day: [
    [['theo', ['Oh, hey. You\'re the grandson.', 'Sorry. My mom says I\'m supposed to say "sorry for your loss". I think it\'s a weird phrase. It sounds like you left it on a bus.']], ['me', [':happy:...It does, kind of.']], ['theo', [':soft:My grandma, two years ago. Same week as Halloween. People brought casseroles _and_ candy.', 'I\'m not going to be weird about it. I just know what day four is like.']]],
    [['me', 'What\'s day four like?'], ['theo', ['Loud. Then Sunday\'s really loud. Then it\'s Tuesday, and nobody\'s there, and _that\'s_ the one.', ':soft:People stop asking after about two weeks. I\'m just telling you so it isn\'t a surprise.', 'I\'ll ask, though. I put it in my phone. "Ask {me}." It repeats.']]],
    [['theo', 'I\'m here till nine, most nights. He leaves me the keys. If you want to be somewhere with rules.']]] }) ] });

/* ---------- The lake ---------- */
const LW = 704;
function paintLake(mode) {
  return (p, w, h) => {
    const c = p.c, past = mode === 'past', top = past ? ['#2b3566', '#4d4a86'] : ['#a9c9d6', '#dcd9cc'];
    top.forEach((q, i) => { c.fillStyle = q; c.fillRect(0, i * 48, w, 50); p.scribble(0, i * 48, w, 50, mix(q, '#fff', 0.25), { gap: 5, w: 1.8, alpha: 0.4 }); });
    ground(p, 0, 94, w, 98, top[1]); p.shape([[-10, 192], [-10, 150], [30, 128], [300, 120], [360, 140], [360, 192]], past ? '#3f4a5e' : '#8fa88a', { gap: 2.6 });
    // The Works: a long brick wall with a gate in it
    p.rect(20, 52, 260, 140, past ? '#a8604c' : '#96776c', { gap: 2.3 }); for (let y = 60; y < 190; y += 8) p.line([[20, y], [280, y]], '#4b3a3c', 0.5, { alpha: 0.5 }); for (const x of [58, 232]) { p.rect(x, 4, 14, 52, past ? '#8d5a4c' : '#8a7670', { gap: 2 }); if (past) for (let i = 0; i < 4; i++) p.oval(x + 9 + i * 7, 2 + i * 2, 7, 5, '#8d88a8', { shade: 0.1, edge: null, base: 0.4 }); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const x = 28 + i * 28; if (r && i > 2 && i < 6) continue; p.rect(x, 90 + r * 44, 19, 26, past ? '#ffd982' : r ^ (i % 3 === 0) ? '#4a5168' : '#6d7a8c', { shade: past ? 0.08 : 0.4 }); p.line([[x + 9, 90 + r * 44], [x + 9, 116 + r * 44]], INK, 0.8); p.line([[x, 103 + r * 44], [x + 19, 103 + r * 44]], INK, 0.8); }
    p.rect(36, 60, 228, 21, past ? '#fff1c0' : '#cfc6b4', { gap: 2.2 }); drawText(c, 'WICKETT LAMP & ELECTRIC', 150, 62, past ? '#c9483f' : '#7a6a66', 15, 'center'); if (!past) p.line([[36, 60], [264, 84]], '#8a8494', 1, { alpha: 0.5 });
    ground(p, 0, 190, w, 60, '#b5adb0'); p.line([[0, 190], [w, 190]], INK, 0.9); ground(p, 0, 250, w, 52, '#dcc79a'); ground(p, 0, 302, w, h - 302, past ? '#2f4a78' : '#6d9db0', { angle: 0.05, gap: 3 }); if (past) ground(p, 290, 100, w - 290, 92, '#4a5f4e'); else ground(p, 290, 96, w - 290, 96, '#86a86c');
    for (let i = 0; i < 90; i++) { const x = p.r() * w, y = 312 + p.r() * (h - 316), l = 6 + p.r() * 14; p.line([[x, y], [x + l / 2, y - 1.4], [x + l, y]], past ? '#ffdf9a' : '#dcecf0', 1, { alpha: 0.6 }); } p.line([[0, 302], [w * 0.3, 305], [w * 0.6, 300], [w, 303]], '#fbf6ea', 2.4, { alpha: 0.8 });
    p.rect(388, 262, 40, 132, '#b08a66', { gap: 2 }); for (let y = 268; y < 392; y += 9) p.line([[388, y], [428, y]], '#6d5344', 0.8, { smooth: false }); for (const y of [290, 340, 392]) for (const x of [388, 428]) { p.line([[x, y - 8], [x, y + 8]], INK, 5); p.line([[x, y - 8], [x, y + 8]], '#8d6a4c', 3.4); }
  };
}
const lakeSolid = (past) => (x, y) => y < 12 || y > 24 || (y > 18 && (x < 24 || x > 26)) || x > 42 || (y === 12 && false);
const lakeRoom = (mode, o) => ({ w: LW / 16, h: 26, outside: '#17141f', paint: paintLake(mode), solid: lakeSolid(), ...o });
const lake = lakeRoom('day', {
  name: (f) => (f.dusk ? 'The Lakefront, Dusk' : 'The Lakefront'), task: today, music: 'town', sky, ambient: ['#fff6e6', '#efe3d6'], air: 'leaves', spawns: { west: [34, 222, 'right'] },
  ents: (f, W) => { const d = f.dusk; return [
    { x: 4, y: 230, touch: [0, 192, 18, 300], onTouch: (w) => w.goto('main', 'east') },
    look(150, 194, 'gate', [['narrator', 'The Works gate. Chained since before you were born. The chain\'s newer than the lock.', 'Somebody\'s hung a wreath on it. The ribbon says SECOND SHIFT.']], { key: 'gate', solid: [44, 6], reach: [44, 22], tall: 48, re: [['narrator', 'You can see through to the gatehouse. There\'s a punch clock on the wall, and a rack of cards.', 'One card\'s still in the wrong side. _You can\'t read the name from here._']] }),
    look(246, 216, 'tagboard', [['narrator', 'A board of brass tags, one for every man and woman on the last shift. You hung your tag up when you left.', 'There\'s one empty hook.']], { key: 'tags', solid: [16, 5], reach: [18, 18], tall: 38, re: [['narrator', f.tag ? 'You take the brass tag out of the jacket pocket. 11. It\'s the empty hook.' : 'Hook number 11.', '_He walked out with it. He must have just walked out with it, and gone home, and never said._'], ...(f.tag ? [['me', ':worry:He clocked in and he never clocked out.']] : [])] }),
    { x: 292, y: 214, art: 'cone', solid: [5, 4] }, d ? null : { x: 78, y: 206, art: 'ladder', solid: [6, 4] },
    d ? null : person('wayne', 98, 220, { day: [[['wayne', ['Afternoon! Don\'t stand under the L, she\'s loose.', 'Whole sign\'s got to come down Monday. It\'s a hazard. Nice, though. They don\'t make letters like that.']]], [['wayne', [':worry:Every person who\'s walked past today has stopped and told me what their dad did in there.', ':soft:I\'m just the sign guy. I\'m from Harlow. _I\'ve started writing them down._']]], [['wayne', ':soft:What did yours do?'], ['me', [':soft:My... he did the last check. He\'d turn each one on, to see if it worked.', 'He told me that once. I said "that\'s a job?"']]]] }),
    d ? null : person('pruitt', 206, 224, { day: [
      [['pruitt', ['I\'m not blocking the way. I\'m standing. There\'s a difference and I\'ve looked it up.', ':worry:They\'ll have that sign down Monday unless somebody\'s standing here. So.']], async (W2) => { const f2 = F(); if (!f2.askedBulb && !f2.list) return; f2.askedBulb = true; await say('me', 'I need a porch bulb. The warm kind.'); await say('pruitt', ['Porch bulb.', ':soft:For _that_ porch.', 'Second drawer, under the counter. I\'ve got one left of the real ones. Door\'s open. It\'s always open.', ':soft:My book\'s there too. Have a look at T. I was told never to show anybody. _I figure that\'s expired._']); f2.bulbKey = true; W2.checkpoint(); }],
      [['me', 'What do I owe you?'], ['pruitt', [':firm:Owe me.', 'Your Walt came in every Saturday and paid somebody else\'s bill. Never his own. I\'d say, "Walt, you\'ve got a tab here yourself," and he\'d say, "Is it hurting anybody?"', ':soft:Half this town still owes him for something, and they don\'t know it. He made me promise.']], async () => { F().walt = true; await card('pruitt'); }],
      [['pruitt', ':soft:Go on, get your bulb. I\'ve got standing to do.']]] }, { star: (q) => q.list && !q.bulb && !q.bulbKey }),
    d ? person('pruitt', 206, 224, { dusk: [[['pruitt', [':soft:He\'s gone home. The sign fella. Took his ladder.', 'I said, "See you Monday." He said, "You going to be stood here Monday?" I said, "I\'ll bring a chair."']]]] }) : null,
    person('opal', 400, 372, { day: [
      [['opal', ['Shh. You\'ll scare them.', 'There\'s no hook on it, honey. There never is. _I just like to be asked what I\'m doing._']]],
      [['me', 'Did you know him? Walt?'], ['opal', [':happy:Know him! He asked me to marry him. Right there. Where you\'re standing. 1958.', ':soft:I said no. I said, "Walter, you\'d drive me up the wall." He thought about it. He said, "Can I still come fishing?"', ':soft:_Every Sunday for sixty years._ Your grandmother packed the sandwiches.']], async () => { F().walt = true; await card('opal'); }],
      [['opal', [':soft:You\'re worried there\'s a right thing to say. There isn\'t. I\'ve been to a hundred of them.', ':soft:Say one true thing, and then sit down. That\'s all it is.']]]],
    dusk: [[['opal', [':soft:Look at that. That\'s the last of it going. Four fifty-one.', 'He\'d always say the time. As if I didn\'t have a watch.']]], [['opal', ':soft:Sunday I\'ll be a bit late. I\'ll come after I\'ve fished.']]] }, { pose: 'side0' }),
    { x: 472, y: 292, art: 'rowboat', arg: '#a8553f', rot: 0.06, solid: [22, 8] }, { x: 330, y: 350, art: 'buoy' }, { x: 540, y: 366, art: 'buoy' }, { x: 340, y: 176, art: 'tree' }, { x: 420, y: 168, art: 'tree' }, { x: 676, y: 184, art: 'tree' },
    look(472, 296, 'rowboat', [['narrator', 'A rowboat, upside down in its mind. The name on the back is GLADYS.', 'You always thought that was after the flamingo.']], { key: 'boat', draw() {}, reach: [24, 18], tall: 22 }),
    look(570, 192, 'tower', [['narrator', 'The water tower. WICKETT, it says, on the one side everybody can see.']], { key: 'tower', solid: [26, 6], reach: [30, 26], tall: 134, re: [['narrator', 'On the back, the side that faces the lake, somebody\'s painted: "ALSO WICKETT".']] }),
    look(330, 240, 'bench', [['narrator', 'A bench for looking at the lake. Someone\'s left a thermos cup on it.', 'It\'s not one of his. You checked. _You check them all, now._']], { key: 'lbench', solid: [16, 5] }), blank('lake', 628, 268),
  ]; },
});

/* ---------- Seventy years ago, near enough ---------- */
const task56 = (f) => f.metPop ? 'The whistle' : 'Supper for Pop', bag56 = async () => { await say('narrator', 'One supper pail. Ham sandwich, an apple, and a note from Ma that just says "EAT IT."'); };
const past = mainRoom('past', {
  name: 'Main Street, Another Friday', task: task56, nobag: true, pocket: bag56, hero: 'walt', music: 'past', ambient: ['#8d84b8', '#b498a8'], air: 'moths',
  spawns: { home: [36, 212, 'down'], east: [872, 250, 'left'] }, carry: (c, t, W) => { if (!F().metPop) put(c, 'pail', W.p.x + (W.p.dir === 'left' ? -8 : 8), W.p.y - 3, {}); },
  ents: (f, W) => [
    marquee('past'), ...lamps('past'), ...[84, 183, 274, 365, 488, 586, 682, 782].map((x) => ({ x, y: 196, w: 0, draw() {}, light: [44, '#ffd98a', 0, -24] })),
    { x: 906, y: 250, touch: [892, 192, 912, 400], onTouch: (w) => w.goto('pastlake', 'west') },
    person('glad', 40, 300, { day: [[['glad', [':firm:You\'re LATE, Walt. Pop\'s sandwich is going to be a _cold_ sandwich.', 'I\'m standing on one leg. I\'ve been doing it since supper. It\'s because I\'m a flamingo.']], ['walt', ':happy:You\'re a stork, Gladys.'], ['glad', ':firm:I\'m PINK.']], [['glad', [':soft:Leave the porch on when you come back. Ma says it\'s wasteful. I say it\'s how you find the _house._']], ['walt', ':soft:I\'ll leave it on.'], ['glad', ':firm:_Say_ it like you mean it.'], ['walt', ':soft:I\'ll always leave it on, Glad.']], [['glad', ':happy:Still one leg.']]] }),
    person('bea', 108, 210, { day: [[['bea', [':happy:Evening, Walt! Tell your pop his eggs are on the house, and tell him I said so before Ma changes her mind.', 'I\'m naming this place after myself the _minute_ she retires.']]], [['bea', ':happy:We\'re open till the whistle. Everybody\'s open till the whistle.']]] }),
    person('usher', 512, 212, { day: [[['usher', ['Two features and a cartoon! Every seat full. They\'re sitting in the _aisles._', 'You can stand in the back for free if you don\'t breathe loud.']], ['walt', 'Can\'t. Got the pail.'], ['usher', ':soft:You\'ve always got the pail.']]] }),
    look(dx('shoe'), 194, 'shut', [['narrator', 'Ostrander Shoes. Mr. Ostrander measured you on Saturday. "Eleven," he said. "On the nose. That\'s you done, son."']], { key: 'p-shoe', draw() {}, reach: [12, 18], tall: 44 }), look(dx('pruitt'), 194, 'shut', [['narrator', 'Pruitt & Son. The son\'s about six. He\'s behind the counter, standing. He tells you he\'s working.']], { key: 'p-pr', draw() {}, reach: [12, 18], tall: 44 }), look(dx('dime'), 194, 'shut', [['narrator', 'The Five & Dime. They\'ve hung a new sign on the door, the kind with a little clock. BACK IN TEN MINUTES. The tape\'s so white.']], { key: 'p-dime', draw() {}, reach: [12, 18], tall: 44 }),
    { x: 290, y: 380, art: 'bigbulb', arg: 'on', solid: [18, 9], light: [150, '#ffe28a', 0, -60] }, { x: 826, y: 330, art: 'shelter', arg: 'on', solid: [24, 6], light: [60, '#ffe2a0', 0, -26] },
    { x: 180, y: 252, art: 'oldcar', solid: [30, 9] }, { x: 392, y: 282, art: 'oldcar', arg: '#8fc4b8', flip: true, solid: [30, 9] }, { x: 600, y: 248, art: 'oldcar', arg: '#c98a94', solid: [30, 9] }, { x: 744, y: 284, art: 'oldcar', arg: '#5f86a8', flip: true, solid: [30, 9] },
    { x: 380, y: 372, art: 'tree' }, { x: 640, y: 380, art: 'tree' }, { x: 470, y: 384, art: 'tree' },
  ],
  onEnter(W) { const f = F(); if (!f.past) { f.past = true; W.run(async () => { await plate('dial', { title: ['11.0', 'a clear night, no wind'], music: 'past', lines: [['radio', ['...and it\'s a cool, clear Friday here in Wickett, where every lamp is lit...', '...nine-forty, and if you\'ve got a man on the second shift, he\'s getting _hungry..._']]] }); await say('narrator', ['You\'re fifteen. Your name is Walt.', 'You\'ve got a cap that\'s too big, and shoes that just got to be the right size, and your father\'s supper.', 'There\'s a gray and cream cat behind you. _He\'s been around as long as Ma can remember._']); W.checkpoint(); }); } },
});
const pastlake = lakeRoom('past', {
  name: 'The Works, 9:50 PM', task: task56, nobag: true, pocket: bag56, hero: 'walt', music: 'past', ambient: ['#8d84b8', '#a890a8'], air: 'moths', spawns: { west: [34, 222, 'right'] }, carry: past.carry,
  ents: (f, W) => [
    { x: 4, y: 230, touch: [0, 192, 18, 300], onTouch: (w) => w.goto('past', 'east') }, { x: 150, y: 194, art: 'gate', arg: 'open', light: [80, '#ffd98a', 0, -20] }, ...[60, 150, 240].map((x) => ({ x, y: 190, draw() {}, light: [70, '#ffd98a', 0, -60] })),
    look(246, 216, 'tagboard', [['narrator', 'The tag board. Four hundred hooks, near enough. Pop\'s is number 11.', 'You\'ll be on it too, in June. Same number, when he\'s done with it. _That\'s how it works._']], { key: 'p-tags', arg: 'full', solid: [16, 5], reach: [18, 18], tall: 38 }),
    person('guard', 108, 216, { day: [[['guard', ['Evening, Walt. Pail for eleven? He\'s just inside.', 'Nice manners, your father. Says goodnight to the _clock._']]]] }),
    { ...person('pop', 166, 222, { day: [[['pop', '...']]] }, { star: () => true }), talk: (w) => meetPop(w) },
    person('ope', 400, 372, { day: [[['ope', [':happy:Shh! You\'ll scare them.', 'I\'ve got no hook on. Don\'t tell anyone. I just like people to ask what I\'m up to.']], ['walt', ':happy:What are you up to?'], ['ope', ':happy:_Fishing,_ Walter.'], ['narrator', 'You\'re going to ask her something, one day. Right there. You\'ve been practicing it on the bus.']]] }, { pose: 'side0' }), { x: 472, y: 292, art: 'rowboat', arg: '#ee8fa6', solid: [22, 8] }, { x: 570, y: 192, art: 'tower', arg: 'on', solid: [26, 6] }, { x: 330, y: 350, art: 'buoy' }, { x: 340, y: 176, art: 'tree' }, { x: 420, y: 168, art: 'tree' },
  ],
});
async function meetPop(W) {
  const f = F(); f.metPop = true;
  await say('pop', ['There he is.', ':soft:You walked? In those shoes?']); await say('walt', ':happy:They fit now.'); await say('pop', ':soft:So they do.');
  await say('narrator', 'He eats the sandwich standing up. He gives you half the apple without saying anything about it.');
  await say('walt', ['What do you do in there, Pop? Really?']); await say('pop', ['Last check. They come down the line, and I turn each one on, and I see if it works.', ':soft:Then I turn it off, and it goes to somebody.']);
  const a = await choose([{ id: 'job', label: 'That\'s a job?', sub: 'You\'d meant to say something else', color: '#c9c5da' }, { id: 'all', label: 'Every single one?', color: '#ffd66e' }], { cols: 2 }); f.saidJob = a;
  if (a === 'job') { await say('walt', ':happy:That\'s a _job?_'); await say('pop', [':happy:Ha!', ':soft:Somebody\'s sat under it tonight, reading. They don\'t know it was me. _That\'s_ the job.']); } else { await say('walt', 'Every single one?'); await say('pop', ':soft:Well. You wouldn\'t want to be the one somebody didn\'t check.'); }
  await say('pop', [':soft:Stick around. It\'s nearly time. You never saw it from here.']); sfx('warn'); await wait(0.6);
  await plate('shift', { rub: true, music: 'eleven', lines: [['narrator', ['Eleven o\'clock. The whistle goes.', 'And all the way up the hill, one after another, every porch light in Wickett comes on.']], ['walt', ':soft:Who\'s doing that?'], ['pop', [':soft:Everybody. So we can see to get home.', 'There\'s an old word for it. The hour the shift walks back. Your great-grandmother used to say it. _Eleventide._']], ['narrator', 'Four hundred people start up the road in the dark. Somebody starts humming. Then it\'s all of them.', 'It stops where it always stops. _Everybody\'s got to their own front door by then._']], after: async () => {
    await say('pop', [':happy:You coming, kiddo?']); await say('walt', ':soft:You go on ahead, Pop. I\'ll get the lights.'); } });
  f.whistle = true; await W.goto('dream', 'east');
}

/* ---------- What the town dreams about ---------- */
const memory = (id, lines) => ({ ...look(dx(id), 194, 'shut', lines, { key: 'd-' + id, draw() {}, reach: [13, 18], tall: 44 }), light: [50, '#ffcf73', 0, -24] });
const dream = mainRoom('dream', {
  name: 'Main Street, Asleep', task: (f) => f.clock ? 'Catch the bus' : 'Walk home', music: 'dream', ambient: ['#8f84c4', '#a58cbc'], air: 'moths', dream: true, spawns: { east: [872, 254, 'left'], mid: [560, 254, 'left'] },
  ents: (f, W) => [
    marquee('night'), ...lamps('dream'), memory('dime', [['narrator', 'The Five & Dime is asleep, and talking. _"Ten minutes," it says. "I only said ten minutes."_']]), memory('arcade', [['narrator', 'The Filament is dreaming about 1983. It still can\'t believe it.']]), memory('shoe', [['narrator', 'Ostrander Shoes remembers every foot in Wickett, and what they walked out to do.', '_"The boy was an eleven,"_ it says. _"They all think I don\'t remember. I was a floor. It\'s all I did."_']]),
    memory('regal', [['narrator', 'The Regal is showing everything at once, very quietly, to nobody.', 'Every hand that ever got held in the back row. It\'s a long picture. _It isn\'t bored._']]), memory('bank', [['narrator', 'The bank is counting. It doesn\'t have any money. It\'s counting the people who used to come in out of the rain.']]), memory('okafor', [['narrator', 'The dry cleaner\'s only resting its eyes. It has an ugly hat on.']]), memory('pruitt', [['narrator', 'The hardware store is muttering a list. _"Dot, gutter. Bev, back step..."_ It isn\'t supposed to tell.']]), memory('bev', [['narrator', 'The diner has one light on, over the end stool.']]),
    { x: 290, y: 380, art: 'bigbulb', arg: 'on', solid: [18, 9], light: [150, '#ffe28a', 0, -60] },
    ...[[840, 306], [700, 236], [640, 340], [520, 300], [350, 236], [300, 302], [210, 250], [150, 300]].map(([x, y], i) => ({ x, y, z: 0, draw(c, t) { const g = Math.hypot(W.p.x - x, W.p.y - y); put(c, 'blank', x + Math.sin(t * 0.3 + i) * 6, y, { arg: '0', alpha: Math.min(0.6, Math.max(0, (g - 24) / 80)) }); } })),
    f.clock ? { x: 440, y: 236, art: 'foe-clock', scale: 0.55, arg: 'mellow', solid: [16, 6], reach: [20, 20], tall: 60, talk: () => say('narrator', f.clock === 'mercy' ? 'The Punch Clock is ticking quietly to itself. "GOODNIGHT," it says. It likes having someone to say it to.' : 'It isn\'t ticking.') }
      : { x: 440, y: 258, art: 'foe-clock', scale: 0.8, solid: [26, 12], reach: [34, 30], tall: 86, shadow: 16, mark: () => 'star', touch: [462, 192, 486, 400], onTouch: (w) => clock(w), talk: (w) => clock(w), light: [60, '#ffd98a', 0, -40] },
    { x: 90, y: 330, art: 'shelter', arg: 'on', solid: [24, 6], reach: [30, 26], tall: 50, light: [70, '#ffe2a0', 0, -26], mark: () => 'star', talk: (w) => bus(w), touch: f.clock ? [0, 192, 118, 400] : null, onTouch: (w) => bus(w) },
  ],
  onEnter(W) { const f = F(); if (!f.dreamIn) { f.dreamIn = true; W.run(async () => { await say('narrator', ['You\'re {me} again. You\'re standing outside the Works, and the chain\'s back on the gate.', 'Main Street\'s asleep. _You didn\'t know it did that._ Every closed place has its lights on, the way your legs run when you\'re dreaming.']); W.emo('cat', '!'); await say('crouton', 'Mrrow. (He\'s been here before. He\'s been here _often._)'); W.checkpoint(); }); } },
});
async function clock(W) { const f = F(), r = await startBattle('clock'); if (r === 'retreat') { W.p.x = 510; W.resetTrail(); return; } f.clock = r; if (r === 'mercy') { giveKeep('timecard'); sfx('item'); await say('narrator', ['It hands you the card to keep. The name\'s typed. W. TEAGUE. No. 11.', 'IN, IN, IN, IN, IN, all the way down. And at the very bottom, in fresh ink: OUT.']); } W.refresh(); W.checkpoint('dream', 'mid'); }
async function bus(W) {
  const f = F(); if (!f.clock) { await say('narrator', 'The number 11 stop is lit up. It hums a little. _You should get home. But something\'s in the way._'); return; }
  await say('narrator', 'The stop for the number 11. There\'s a bench, and it\'s warm. The timetable says: ELEVEN.'); const r = await startBattle('bus'); if (r === 'retreat') { W.p.x = 160; W.resetTrail(); return; } f.bus = r; W.checkpoint();
  const { lastStop } = await import('./night2.js'); await lastStop(W);
}
for (const r of [diner, cleaners, hardware, arcade]) r.task = today;
export const WICKETT = { main, diner, cleaners, hardware, arcade, lake, past, pastlake, dream };
