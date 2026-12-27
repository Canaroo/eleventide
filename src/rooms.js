// The house, the street and the corner: what they look like, what is in them, and what people say.
import { put, INK } from './gfx.js';
import { say, wait, choose } from './ui.js';
import { game, goQuiet, transition, plays } from './core.js';
import { sfx, play, tapeStop } from './audio.js';
import { startBattle } from './battle.js';
import { interlude } from './interlude.js';
import { plate } from './plates.js';
import { autoWins, maxHpFor, levelFor } from './rules.js';
import { FOES } from './enemies.js';
import { T, look, blank, ground, tufts, lit, hedgeRow } from './roomkit.js';
import { sea, shed, oddDoor } from './dreams.js';
import { makeHome, makeSide, wireMom } from './friday.js';
import { WICKETT } from './wickett.js';
import { FRIENDS } from './friends.js';
import { NIGHT } from './night2.js';
import { satRooms } from './saturday.js';
import { sunRooms } from './sunday.js';
import { makeWalk, makeNight, back, gladys } from './home.js';

/* ---------- Room 1: home and porch ---------- */
const home = {
  name: 'Home, 10:47 PM', w: 16, h: 26, music: 'home', air: 'moths', ambient: ['#80729c', '#5a5c9a'], outside: '#17141f',
  spawns: { start: [128, 138, 'down'], street: [128, 370, 'up'] },
  lights: [[128, 84, 128, '#ffd9a0'], [128, 92, 64, '#7a5c34'], [128, 176, 66, '#ffc266'], [128, 56, 34, '#5a78c8']],
  solid: (x, y, f) => {
    if (y < 3) return true;
    if (y < 10) return x < 1 || x > 14;
    if (y === 10) return !(f.keys && (x === 7 || x === 8));
    if (y === 13) return x !== 7 && x !== 8;
    if (y === 25) return x !== 7 && x !== 8;
    return x < 1 || x > 14;
  },
  spill: (f) => [[162, 183, 44, 84, '#8fa6ff', -0.5, 1.5], [112, 144, 160, 150, '#ffb861', 0, 1.5]], near: [{ art: 'near-branch', x: 326, y: 300, depth: 1.3, flip: true }],
  paint(p) {
    ground(p, 0, 0, 256, 416, '#6f9464');
    ground(p, 0, 0, 256, 48, '#c98f7c', { angle: 1.57, gap: 3 });
    for (let x = 22; x < 240; x += 12) p.line([[x, 2], [x, 43]], '#f0c9a4', 1.6, { alpha: 0.6 });
    { const c = p.c; for (const [x, a] of [[60, 0.5], [128, 1], [204, 0.55]]) { const g = c.createRadialGradient(x, 30, 0, x, 30, 62); g.addColorStop(0, '#ffe2a8' + (a > 0.9 ? '66' : '33')); g.addColorStop(1, '#ffe2a800'); c.fillStyle = g; c.fillRect(0, 0, 256, 46); } const g = c.createLinearGradient(0, 0, 0, 20); g.addColorStop(0, '#2a2152a0'); g.addColorStop(1, '#2a215200'); c.fillStyle = g; c.fillRect(0, 0, 256, 20); }
    for (const [x, y, w, h, q] of [[66, 13, 13, 16, '#7fa6b8'], [82, 17, 10, 11, '#c9a06a'], [150, 12, 11, 14, '#a884a0']]) { p.rect(x + 1.4, y + 1.8, w, h, '#4a2f45', { edge: null, shade: 0 }); p.rect(x, y, w, h, '#8a5a44', { gap: 1.2 }); p.rect(x + 2, y + 2, w - 4, h - 4, q, { gap: 1, ew: 0.4 }); p.oval(x + w / 2, y + h * 0.56, 1.8, 2.2, '#efc9a0', { edge: null, shade: 0 }); }
    p.rect(16, 42, 224, 6, '#7a4f3e', { shade: 0 }); p.line([[16, 42.6], [240, 42.6]], '#d9a57c', 0.8, { alpha: 0.7 });
    ground(p, 16, 48, 224, 112, '#b9815a', { angle: 0.02, gap: 3.4 });
    for (let y = 58; y < 160; y += 11) { p.line([[16, y], [240, y]], '#7a4f38', 0.7, { smooth: false }); for (let i = 0; i < 4; i++) { const x = 20 + p.r() * 216; p.line([[x, y], [x, y + 11]], '#7a4f38', 0.6); } }
    { const c = p.c, edge = (x0, y0, x1, y1, a) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#2a1838' + a); g.addColorStop(1, '#2a183800'); c.fillStyle = g; c.fillRect(16, 48, 224, 112); }; edge(0, 48, 0, 62, 'a0'); edge(16, 0, 40, 0, '90'); edge(240, 0, 212, 0, '90'); edge(0, 160, 0, 146, '70'); // the corners of a room are always a bit darker
      for (let i = 0; i < 30; i++) { const x = 22 + p.r() * 200, y = 52 + p.r() * 104; p.line([[x, y], [x + 10 + p.r() * 20, y + p.j(0.6)]], '#e0ab7c', 0.8, { alpha: 0.35 }); } c.fillStyle = '#2a183848'; c.beginPath(); c.ellipse(129.5, 101, 60, 27, 0, 0, 7); c.fill(); }
    p.oval(128, 98, 58, 26, '#4a7f8c', { gap: 1.8, shade: 0.15 }); p.oval(128, 98, 48, 20, '#d9b266', { gap: 1.8, shade: 0.1 }); p.oval(128, 98, 38, 15, '#4a7f8c', { gap: 1.8, shade: 0.1 });
    p.rect(0, 0, 16, 176, '#5b4860', { shade: 0 }); p.rect(240, 0, 16, 176, '#5b4860', { shade: 0 });
    ground(p, 110, 150, 36, 27, '#a87352', { angle: 0.02, gap: 3.4 });
    p.rect(0, 154, 112, 22, '#b9886a', { gap: 1.9 }); p.rect(144, 154, 112, 22, '#b9886a', { gap: 1.9 });
    for (const y of [161, 168]) { p.line([[0, y], [112, y]], '#7d5842', 0.6); p.line([[144, y], [256, y]], '#7d5842', 0.6); }
    ground(p, 0, 176, 256, 48, '#a98a72', { angle: 1.57, gap: 3.4 });
    for (let x = 8; x < 256; x += 12) p.line([[x, 176], [x, 224]], '#6d5344', 0.8, { smooth: false });
    p.line([[0, 224], [256, 224]], INK, 1);
    { const c = p.c; let g = c.createLinearGradient(0, 176, 0, 192); g.addColorStop(0, '#2a1838b0'); g.addColorStop(1, '#2a183800'); c.fillStyle = g; c.fillRect(0, 176, 256, 16); g = c.createLinearGradient(0, 224, 0, 246); g.addColorStop(0, '#1b1640b8'); g.addColorStop(1, '#1b164000'); c.fillStyle = g; c.fillRect(0, 224, 256, 22); }
    for (const [a, b] of [[4, 108], [148, 252]]) { p.line([[a, 206], [b, 206]], '#f3ead8', 2.6); p.line([[a, 218], [b, 218]], '#f3ead8', 2); for (let x = a; x <= b; x += 13) { p.line([[x, 203], [x, 223]], INK, 3); p.line([[x, 203], [x, 223]], '#f3ead8', 2); } }
    ground(p, 110, 224, 36, 192, '#a9a3a8'); for (let y = 236; y < 416; y += 15) p.line([[110, y], [146, y]], INK, 0.7);
    tufts(p, 6, 230, 100, 180, 80, '#3f6a47'); tufts(p, 150, 230, 100, 180, 80, '#3f6a47');
    for (let i = 0; i < 22; i++) { const x = p.r() * 256; if (x < 104 || x > 152) p.dot(x, 236 + p.r() * 176, 1.4, p.r() < 0.5 ? '#ffd66e' : '#ee8fa6'); }
    for (const x of [30, 82, 170, 196]) { p.dot(x, 244 + p.r() * 30, 1.4, '#ffd66e'); p.dot(x + 5, 240 + p.r() * 40, 1.4, '#ee8fa6'); }
    put(p.c, 'window', 172, 24);
    for (const [x, s] of [[158, -1], [186, 1]]) { p.shape([[x - 4, 8], [x + 4, 8], [x + 3 + s, 24], [x + 4 + s * 2, 40], [x - 4 + s * 2, 40], [x - 3 + s, 24]], '#b8564f', { gap: 1.3 }); p.line([[x, 10], [x + s, 38]], '#7a3440', 0.7, { alpha: 0.7 }); } p.line([[151, 8], [193, 8]], '#5a3a34', 1.8);
    for (let i = 0; i < 90; i++) { const x = p.r() * 256, y = 232 + p.r() * 180; if (x > 104 && x < 152) continue; const near = Math.hypot(x - 196, y - 330) < 60; p.line([[x, y], [x + p.j(1.4), y - 3 - p.r() * 3]], near ? '#c9c46a' : '#8fa6c9', 0.6, { alpha: 0.5 }); } // grass that has caught some light
  },
  ents: (f, w) => [
    look(128, 60, 'tv', [['narrator', 'The TV is stuck between channels. It\'s been hissing since dinner.', 'You try the off switch. It\'s already off.']], { solid: [14, 9], reach: [16, 16], re: [['narrator', 'It was always on too loud. You used to shout for somebody to turn it down.', '_Nobody\'s had to all week._']] }),
    { x: 40, y: 56, art: 'shelf', solid: [15, 8], reach: [17, 18], tall: 60, mark: () => !f.bar ? 'new' : f.books ? 'done' : 'more', talk: async () => {
      if (!f.bar) { f.bar = true; game.state.items.bar++; sfx('item'); await say('narrator', 'Behind the encyclopedias, a granola bar. It predates some of the encyclopedias.', 'Got a Granola Bar!'); } else if (!f.shelf) { f.shelf = true; await say('narrator', '{sis} has shelved the books by "how much they\'d like each other".'); } else { f.books = true; await say('narrator', 'You check behind the encyclopedias again. There was always a granola bar there.', 'You thought they just _came_ with the shelf.'); }
      if (!f.cat) await say('crouton', '...', 'Mrp. (He\'s not coming down for a boy with no keys.)');
    } },
    look(212, 58, 'fridge', [['narrator', 'A note on the fridge, in yellow crayon:', '"Gone to the corner to find the good quiet. Back before the lamps get weird. - {S}"'], ['me', ':worry:The lamps get weird at _eleven_, {sis}.']], { solid: [11, 9], tall: 46, re: [['narrator', 'Behind the note there\'s a calendar.', 'Each day is crossed off in neat blue pen. The crosses stop on Tuesday.']] }),
    look(193, 52, 'photo', [['narrator', 'The beach. All four of you, squinting. It was windy.']], { key: 'photo', draw: (c) => put(c, 'photo', 193, 39, { arg: game.state.flags.seen?.photo ? 'thumb' : '' }), reach: [10, 16], tall: 26, odd: true, re: [['narrator', 'There\'s a thumb in the corner.', 'There\'s a thumb in the corner of _all_ of them.']] }),
    look(88, 146, 'coatrack', [['narrator', 'The coat rack. Yours is the one that\'s fallen off twice today.']], { key: 'rack', solid: [5, 4], reach: [15, 15], tall: 44, re: [['narrator', 'There\'s a brown cap on the end peg.', 'You\'ve been hanging your hoodie over it for years.']] }),
    look(128, 112, 'couch', [['narrator', 'The couch. Population: one cat-shaped dent.', 'You could sit. But you know how that ends. It ends in Sunday.']], { solid: [25, 13], reach: [27, 18], tall: 28, re: [['narrator', 'There\'s another dent, at the end by the window. An older one.', 'Everybody sits around it.']] }),
    { x: 204, y: 124, art: 'table', arg: f.keys ? '' : 'keys', mark: () => !f.keys ? 'star' : !f.bowlSeen ? 'new' : f.bowl ? 'done' : 'more', solid: [12, 8], reach: [17, 17], tall: 22, over: f.keys ? null : (c, t) => put(c, 'sparkle', 206, 109 + Math.sin(t * 3), { alpha: 0.5 + Math.sin(t * 4) * 0.5 }), talk: async (W) => {
      if (f.keys) { if (f.bowlSeen) { f.bowl = true; return say('narrator', 'Under where the keys go: a Band-Aid, a spare battery and a folded five.', 'There\'s always one of each. You\'ve never once put them there.'); } f.bowlSeen = true; return say('narrator', 'A bowl for keys. It has done its job and can rest.'); }
      sfx('item'); f.keys = true; W.refresh();
      await say('narrator', 'You take your keys. Flashlight, thermos and headphones are already in the bag.', 'You are, by any measure, a responsible person.');
      W.look = { x: 100, y: 80 }; await wait(0.5); sfx('meow');
      await say('crouton', ':happy:^MROW.^ (That is the going-out noise.)');
      W.catHop = { x0: 40, y0: 14, x1: 62, y1: 78, t: 0, dur: 0.55 }; f.cat = true; W.refresh();
      while (W.catHop) await wait(0.03);
      Object.assign(W.cat, { x: 62, y: 78, dir: 'right', idle: 0 });
      W.trail = [[62, 78, 'right'], [W.p.x - 18, W.p.y, 'right'], ...Array.from({ length: 22 }, (_, i) => [W.p.x - 21 + i, W.p.y, 'right'])];
      await say('me', ':soft:You\'re coming? It\'s just the corner.'); await say('crouton', ':smug:Mrrp. (It is _never_ just the corner.)');
      W.look = null; W.checkpoint('home', 'start');
    } },
    look(28, 150, 'plant', [['narrator', '{sis}\'s fern. She reads it the weather so it isn\'t surprised.']], { solid: [7, 6] }),
    f.cat ? null : { x: 40, y: 57, draw: (c, t) => put(c, 'crouton', 40, 17, { arg: 'loaf', sy: 1 + Math.sin(t * 2) * 0.02 }) },
    { x: 84, y: 50, art: 'backdoor', arg: plays() ? 'lit' : '', reach: [12, 18], tall: 40, mark: () => !f.knock ? 'new' : f.knock < 2 ? 'more' : 'done', light: plays() ? [24, '#ffd98a', 0, -4] : null, talk: async () => {
      const n = (f.knock = (f.knock || 0) + 1);
      if (plays()) { if (n === 1) { goQuiet(0.8); await wait(0.8); } await say('narrator', 'There\'s a line of light under the back room door.', n === 1 ? '_Was that there last time?_' : 'It sticks. It might not, later.'); return; }
      await say('narrator', n === 1 ? ['The back room. The door sticks.', 'It\'s always stuck. You\'ve never really thought about it.'] : ['You knock.', '_You don\'t know why you knocked._']);
    } },
    { x: 128, y: 177, art: 'door', arg: f.keys ? 'open' : '', mark: () => f.keys && !f.tide ? 'star' : null, reach: [18, 22], reachY: -12, tall: 34, talk: f.keys ? null : () => say('narrator', 'Locked. Your keys are in the bowl on the little table, where they live.') },
    look(88, 196, 'shoes', [['narrator', '{sis}\'s good shoes. So she\'s out there in the rain boots.', 'It isn\'t raining. She likes to be early.']], { reach: [14, 13], tall: 12, re: [['narrator', 'They\'ve been polished. So have yours. They\'re always polished.', 'You never wondered who by.']] }),
    look(214, 200, 'plant', [['narrator', 'A porch plant. It thrives on being ignored. You respect that.']], { solid: [7, 6] }),
    look(44, 262, 'mailbox', plays() ? [['narrator', 'One letter. It\'s postmarked _last time._', 'You put it back. You were surprised.']] : [['narrator', 'One letter. It\'s postmarked tomorrow.', 'You put it back. You\'ll be surprised later.']], { solid: [6, 5], tall: 24, re: [['narrator', 'The hinge squeaks. There\'s a new screw taped inside the lid.', 'A note, in neat blue pen: _"hinge, Weds."_']] }),
    { x: 222, y: 300, art: 'tree', solid: [6, 6] }, { x: 30, y: 376, art: 'tree', solid: [6, 6] },
    ...[14, 38, 62, 88, 168, 194, 218, 242].map((x) => ({ x, y: 414, art: 'bush' })), { x: 160, y: 300, art: 'flamingo' }, { x: 172, y: 372, art: 'streetlamp', solid: [4, 4], light: lit },
    { x: 0, y: 0, exit: true, touch: [100, 384, 156, 430], onTouch: async (W) => {
      if (f.tide) return W.goto('street', 'home');
      f.tide = true; sfx('door'); await plate('tide', { music: 'street', title: ['Eleventide', 'the hour when the lamps get weird'], then: () => { W.load('street', 'home'); W.checkpoint('street', 'home'); } });
    } },
  ],
  onEnter(W) {
    const f = game.state.flags; if (f.intro) return;
    W.run(async () => {
      if (!f.prologue) {
        f.prologue = true;
        await interlude([
          { art: 'page-house', lines: [plays() ? '10:47 PM. _Again._' : '10:47 PM.', 'The house is doing its impression of an empty house.'] },
          { art: 'page-bed', lines: ['{sis}\'s bed is made.', '{sis} has _never once_ made her bed.'] },
          { art: 'page-mat', lines: ['Her rain boots are gone from the mat.'] },
          { art: 'page-steps', lines: ['_...{sis}?_'] },
        ]);
      }
      await wait(0.6);
      await say('me', '...', ':firm:Okay. Keys, cat, sister. In that order.');
      f.intro = true; W.checkpoint('home', 'start');
    });
  },
};

/* ---------- Room 2: the Dimming Side-Street ---------- */
const foeGate = (id, x, y) => async (W) => {
  const r = await startBattle(id);
  if (r === 'retreat') { W.p.y += 40; W.unstick(); W.resetTrail(); W.checkpoint('street', 'home'); return; }
  game.state.flags[id] = r; W.refresh(); W.unstick(); W.resetTrail(); W.checkpoint('street', 'home');
  await W.afterFoe?.(id, r);
  await afterLines(id, r);
};
async function afterLines(id, r) {
  if (id === 'lamp') { if (r === 'mercy') await say('me', ':soft:Night, lamp.'); else await say('crouton', ':worry:... (He steps around the glass, carefully.)'); }
  if (id === 'lamp' && plays()) await say('crouton', ':smug:... (He walked around the wet paint before you did. There isn\'t any wet paint.)');
  if (id === 'basket') { if (r === 'mercy') await say('crouton', ':smug:Mrp. (He has kept one sock. For the paperwork.)'); else await say('me', ':worry:It was just a basket.', ':sad:_...Come on, Crouton._'); if (!game.state.flags.sea) await say('crouton', 'Mrrp. (He has trotted off to a teal door that isn\'t attached to anything. He would like it opened.)'); }
}

const strayTalk = (i) => async (W, e) => {
  const f = game.state.flags, s = game.state;
  if (autoWins(s.level, FOES.sock.level, game.settings.autoWin)) {
    sfx('calm'); f.socks[i] = true; s.xp += FOES.sock.xp; s.level = Math.max(s.level, levelFor(s.xp)); W.refresh(); W.checkpoint('street', 'home');
    await say('narrator', 'A stray sock squares up. Crouton looks at it. The sock remembers an appointment.');
    return;
  }
  const r = await startBattle('sock');
  if (r === 'retreat') { W.p.y += 30; W.unstick(); W.resetTrail(); e.cool = 3; } else { f.socks[i] = true; W.refresh(); }
  W.checkpoint('street', 'home');
};
const stray = (i, x, y) => ({
  x, y, x0: x, art: 'sock', arg: i ? 'b' : '', shadow: 5, cool: 0, touch: null,
  update(e, dt, W) { e.x = e.x0 + Math.sin(W.t * 0.8 + i * 2) * 34; e.rot = Math.sin(W.t * 6) * 0.12; e.cool -= dt; e.touch = e.cool > 0 ? null : [e.x - 13, y - 11, e.x + 13, y + 13]; },
  onTouch: strayTalk(i),
});

const street = {
  name: 'The Dimming Side-Street', w: 16, h: 46, music: 'street', air: 'leaves', ambient: ['#7a6cb0', '#b39cbc'], outside: '#17141f',
  spawns: { home: [128, 712, 'up'], teal: [66, 320, 'right'], red: [190, 146, 'left'] },
  solid: (x, y) => x < 3 || x > 12 || ((y === 33 || y === 21) && x !== 7 && x !== 8) || y < 5,
  paint(p, w, h) {
    const c = p.c;
    ground(p, 0, 0, w, h, '#64875f');
    tufts(p, 0, 340, 48, 396, 70, '#3f6a47'); tufts(p, 208, 340, 48, 396, 70, '#3f6a47');
    ground(p, 48, 0, 16, h, '#a59fae'); ground(p, 192, 0, 16, h, '#a59fae');
    ground(p, 64, 0, 128, h, '#857f94', { gap: 3 });
    for (let y = 10; y < h; y += 22) { p.line([[48, y], [64, y]], INK, 0.6, { alpha: 0.5 }); p.line([[192, y], [208, y]], INK, 0.6, { alpha: 0.5 }); }
    for (const x of [48, 64, 192, 208]) p.line([[x, 0], [x, h]], INK, 0.9, { smooth: false });
    for (let y = 356; y < h; y += 30) p.shape([[126, y], [130, y], [130, y + 15], [126, y + 15]], '#f5d57a', { smooth: false, edge: null, shade: 0 });
    for (let i = 0; i < 14; i++) { const x = 70 + p.r() * 110, y = 340 + p.r() * 380; p.line([[x, y], [x + 6, y + 4], [x + 8, y + 10], [x + 14, y + 12]], '#3f4058', 0.7, { alpha: 0.6 }); }
    // North of the second hedge the street stops pretending
    for (let i = 0; i < 14; i++) { const y = i * 26; c.globalAlpha = 1; p.scribble(0, y, w, 26, '#4b3f86', { gap: 1.7 + i * 0.32, w: 1.6, alpha: Math.max(0.06, 0.62 - i * 0.042), angle: 0.8 }); }
    ground(p, 0, 0, 47, 330, '#27224a'); ground(p, 209, 0, 47, 330, '#27224a');
    for (let i = 0; i < 90; i++) { const l = p.r() < 0.5, x = (l ? 2 : 211) + p.r() * 42, y = p.r() * 326; p.dot(x, y, 0.4 + p.r() * 0.9, p.r() < 0.3 ? '#ffd982' : '#e9e4ff'); }
    p.line([[64, 330], [104, 300], [150, 276], [122, 238], [96, 200], [140, 160], [128, 110]], '#f5d57a', 2.2, { alpha: 0.55 });
    p.oval(92, 262, 19, 9, '#2f3a78', { gap: 1.4 }); for (let i = 0; i < 9; i++) p.dot(79 + p.r() * 26, 257 + p.r() * 10, 0.7, '#fff3c8');
    p.oval(168, 172, 15, 7, '#2f3a78', { gap: 1.4 }); for (let i = 0; i < 6; i++) p.dot(158 + p.r() * 20, 169 + p.r() * 6, 0.7, '#fff3c8');
    for (let i = 0; i < 60; i++) p.dot(66 + p.r() * 124, p.r() * 100, 0.9, p.r() < 0.5 ? '#e9ecff' : INK);
  },
  ents: (f, W) => [
    ...[{ x: 14, y: 716, art: 'house', arg: 'a', light: [38, '#d99a4a', 0, -28] }, { x: 243, y: 690, art: 'house', arg: 'b', light: [38, '#d99a4a', 0, -28] },
    { x: 14, y: 604, art: 'house', arg: 'c' }, { x: 243, y: 582, art: 'house', arg: 'd', light: [38, '#d99a4a', 0, -28] },
    { x: 14, y: 492, art: 'house', arg: 'b', light: [38, '#d99a4a', 0, -28] }, { x: 243, y: 468, art: 'house', arg: 'a', light: [38, '#d99a4a', 0, -28] },
    { x: 18, y: 268, art: 'house', arg: 'tilt', rot: -0.2, light: [36, '#8d6fd0', 0, -28] }, { x: 240, y: 206, art: 'house', arg: 'tilt', rot: 2.9, scale: 0.8 },
    { x: 26, y: 400, art: 'tree' }, { x: 232, y: 384, art: 'tree' }, { x: 230, y: 306, art: 'tree', arg: 'odd', rot: 0.15 }, { x: 24, y: 150, art: 'tree', arg: 'odd', rot: -0.3 },
    ].map((e) => ({ ...e, keepOnWalk: true })),
    ...hedgeRow(33, false), ...hedgeRow(21, true),
    ...[{ x: 58, y: 700, art: 'streetlamp', solid: [4, 4], light: lit }, { x: 198, y: 610, art: 'streetlamp', solid: [4, 4], light: lit },
    { x: 58, y: 470, art: 'streetlamp', solid: [4, 4], light: lit }, { x: 198, y: 392, art: 'streetlamp', solid: [4, 4], light: lit },
    { x: 58, y: 224, art: 'streetlamp', rot: 0.12, solid: [4, 4], light: [54, '#b58cff', 6, -46] },
    ].map((e) => ({ ...e, keepOnWalk: true })),
    look(199, 664, 'sign', [['narrator', 'It says SLOW-ISH. The "ish" has been added in yellow crayon.']], { solid: [4, 4], reach: [16, 16], tall: 36 }),
    { x: 54, y: 642, art: 'flamingo' }, { x: 40, y: 632, art: 'flamingo', flip: true }, { x: 56, y: 622, art: 'flamingo' },
    { x: 72, y: 634, art: 'dot', solid: [7, 6], shadow: 7, tall: 36, reach: [17, 17], mark: () => !f.dot || (f.gladys && !f.gladysHome) ? 'star' : f.dot2 ? 'done' : 'more', talk: async () => {
      if (f.gladys && !f.gladysHome) return gladys(W);
      if (!f.dot) {
        f.dot = true; if (plays()) { await say('dot', ':worry:Have we done this? I have the oddest feeling we\'ve done this.'); tapeStop(0.8); await wait(0.7); }
        await say('dot', 'Evening, {me}. Don\'t mind me. Flamingos drink more after dark.');
        await say('me', ':firm:Those are plastic, Mrs. Dot.'); await say('dot', ':happy:And yet they\'ve never once ^wilted.^');
        await say('dot', ':happy:Don\'t they look well, though? He stood them all back up for me, after the wind.'); goQuiet(0.9); await wait(0.9); await say('me', 'Who did?'); await say('dot', '...', ':soft:Oh, honey.');
        await say('dot', ':worry:Your sister went north, ^yellow as a yolk.^ Things get moody up that way, so here\'s what my grandma told me:', '^Focused^ steadies *Rattled.* *Rattled* shakes up ~Mellow.~ ~Mellow~ melts ^Focused.^', 'Meet a mood with the one that settles it, and you\'ll hardly ever need to hit anything.');
        await say('me', ':soft:That\'s... actually useful.'); await say('dot', ':happy:It\'s mostly about toddlers, but it scales.');
        await say('dot', ':worry:Oh, and if you see Gladys, send her home? Pink. One leg. She\'s been gone since Tuesday.');
      } else if (!f.dot2) { f.dot2 = true; await say('dot', 'I could hear your TV right through the wall, you know. Every word.', ':soft:I\'d give just about anything to bang on that wall again.', 'I don\'t sleep much. It\'s the _not_ hearing it.'); }
      else if (f.lamp === 'fight') await say('dot', 'Little darker out than it was. The flamingos have noticed.');
      else await say('dot', f.lamp ? 'That lamp\'s snoring! Well, bless its heart. You did that kindly.' : 'Focused, Rattled, Mellow, and back around again. Like a clothesline.');
    } },
    { x: 200, y: 440, art: 'gerald', solid: [7, 6], shadow: 7, tall: 36, reach: [17, 17], mark: () => !f.gerald ? 'new' : f.gerald2 ? 'done' : 'more', talk: async () => {
      if (!f.gerald) {
        f.gerald = true; if (plays()) await say('gerald', ':worry:Hold on. I\'ve delivered you. I never forget a delivery.');
        await say('gerald', 'Night mail. I deliver tomorrow\'s. Today\'s is a crowded market.');
        await say('me', 'You\'re a possum.'); await say('gerald', ':firm:I\'m a possum with a ^ROUTE.^');
        await say('gerald', 'Got one for you, actually. No address. Just says "for the boy with the cat, who will be thirsty".');
        game.state.items.pop++; f.pop = true; sfx('item'); await say('narrator', 'Got a Cherry Pop! Drinking it leaves you Rattled, which is handy against anything Mellow.');
        await say('gerald', 'And if the numbers on you start falling, don\'t panic. You\'re not down till they ^STOP^ at nothing. Move quick. Trust the cat.');
      } else if (!f.gerald2) { f.gerald2 = true; await say('gerald', 'There\'s a lot of mail for your house this week. Cards, mostly. White envelopes.', ':worry:...You haven\'t opened them. Right. Forget I said anything.');
        const a = await choose([{ id: 'open', label: 'Open one', sub: 'Here, under the lamp', color: '#ffd66e' }, { id: 'kept', label: 'Keep one', sub: 'For later', color: '#8fd0f0' }, { id: 'no', label: 'Leave them', sub: 'It\'s fine', color: '#b9b2d6' }], { cols: 2 });
        if (a === 'open') { f.envelope = 'open'; await say('narrator', 'A picture of a boat. Inside, in somebody\'s best cursive: _"Thinking of you all."_', 'You read the first line. You put it back in the envelope very carefully, as if it might go off.'); await say('me', ':firm:Wrong house, probably.'); await say('gerald', '...', ':soft:Yeah. Probably.'); }
        else if (a === 'kept') { f.envelope = 'kept'; await say('narrator', 'You put one in your pocket. It weighs nothing at all.'); await say('me', 'I\'ll read it with {sis}.'); }
        else await say('gerald', 'No rush. They keep.');
        f.letter = true; await say('gerald', 'Do me a favor, though? Got one here for "The Shed, Behind Everything". It\'s not on my map.', 'Red door, supposedly. Up where the street gets funny.'); }
      else if (f.basket === 'mercy') await say('gerald', 'Basket passed me at a run. Going home, it said. I couldn\'t have gotten it there till Tuesday.');
      else await say('gerald', 'A yellow raincoat? Yep. Went past the talking laundry. You\'ll hear it before you smell it.');
    } },
    f.lamp ? { x: f.lamp === 'mercy' ? 84 : 86, y: 556, art: 'streetlamp', arg: f.lamp === 'mercy' ? 'nap' : 'off', rot: f.lamp === 'mercy' ? 0.05 : -0.18, solid: [4, 4], tall: 62, light: f.lamp === 'mercy' ? [84, '#ffbf5e', 0, -46] : null, talk: () => say('narrator', f.lamp === 'mercy' ? 'The lamp is asleep. It glows a little when it breathes out.' : 'The lamp is out. There\'s glass on the sidewalk.') }
      : { x: 128, y: 542, art: 'streetlamp', arg: 'face', tall: 58, mark: () => 'star', solid: [17, 12], light: [70, '#fff0a0', 0, -46], touch: [104, 540, 152, 566], onTouch: foeGate('lamp') },
    f.basket ? (f.basket === 'fight' ? look(80, 372, 'basket', [['narrator', 'A broken basket. The socks have gone cold.']], { arg: 'empty', rot: 0.4, solid: [10, 6] }) : null)
      : { x: 128, y: 350, art: 'basket', tall: 34, mark: () => 'star', solid: [17, 12], shadow: 14, touch: [104, 348, 152, 374], onTouch: foeGate('basket') },
    f.basket && !f.socks[0] ? stray(0, 124, 292) : null, f.basket && !f.socks[1] ? stray(1, 134, 212) : null,
    f.lamp ? blank('street', 57, 505) : null, f.basket ? blank('north', 201, 268) : null,
    { x: 34, y: 312, art: 'door-odd', arg: 'a', reach: [32, 18], tall: 38, light: [36, '#4aa79a', 0, -16], mark: () => !f.sea ? 'star' : f.dot && !f.gladys ? 'more' : 'done', talk: (W2) => oddDoor(W2, 'teal') },
    { x: 226, y: 136, art: 'door-odd', arg: 'b', rot: 0.12, reach: [34, 18], tall: 38, light: [36, '#d8705a', 0, -16], mark: () => !f.mend ? 'star' : f.letter && !f.badge ? 'more' : 'done', talk: (W2) => oddDoor(W2, 'red') },
    { x: 92, y: 262, talk: () => say('narrator', 'A puddle full of stars. The sky up there is cloudy.', 'Crouton drinks one. He seems fine.'), reach: [20, 14], tall: 14 },
    { x: 200, y: 176, art: 'bench', solid: [15, 8], reach: [18, 18], tall: 20, mark: () => 'rest', light: [44, '#c08a52', 0, -10], talk: async () => {
      const s = game.state; s.hp = maxHpFor(s.level); if (f.kettle !== 'fight') s.items.cocoa = Math.max(s.items.cocoa, 3); sfx('heal');
      await say('narrator', 'You sit for a minute. Crouton makes himself heavy on your feet.', f.kettle === 'fight' ? 'HP restored. You check the thermos. It\'s cold, and nobody has filled it.' : 'HP restored. The thermos, somehow, is full again.'); W.checkpoint('street', 'home');
    } },
    { x: 150, y: 250, draw: (c, t) => put(c, 'paperplane', 128 + Math.sin(t * 0.5) * 60, 236 + Math.sin(t * 1.1) * 14, { rot: Math.cos(t * 0.5) * 0.3, flip: Math.cos(t * 0.5) < 0 }) },
    { x: 80, y: 92, art: 'tvpile', light: [58, '#7f8fd8', 0, -20] }, { x: 178, y: 90, art: 'tvpile', flip: true, light: [58, '#7f8fd8', 0, -20] },
    f.boss ? null : { x: 128, y: 86, art: 'foe-static', arg: 'rattled', scale: 0.62, tall: 66, mark: () => 'star', light: [70, '#b9a5ff', 0, -24], z: 95 },
    { x: 128, y: 0, touch: f.boss ? null : [48, 80, 208, 124], onTouch: async (W2) => {
      if (!f.sawBoss && !f.askedDoors && !(f.sea && f.mend)) {
        await say('crouton', 'Mrp. (He has stopped. He\'s looking back at ' + (!f.sea && !f.mend ? 'the two doors.' : 'the other door.') + ')');
        const go = await choose([{ id: 'on', label: 'Keep going', sub: '{sis}\'s up ahead', color: '#ffd66e' }, { id: 'no', label: 'Go back and look', sub: 'It might matter', color: '#8fd0f0' }], { cols: 2 });
        if (go === 'no') { W2.p.y = 176; W2.unstick(); W2.resetTrail(); return; } f.askedDoors = true;
      }
      if (!f.sawBoss) {
        play(null);
        W2.look = { x: 128, y: 70 }; await wait(0.6);
        await say('narrator', 'The street ends in televisions. All of them are on. None of them are plugged in.');
        await say('static', '*sssssssshe\'s watching with us now.*');
        await say('narrator', 'Deep in the snow of the biggest screen, somebody small in a yellow raincoat is listening very hard.');
        await plate('screens', { music: 'still', lines: [['me', ':worry:_...{sis}?_'], ['crouton', ':worry:Mrrrow. (His tail has doubled in size.)']] });
        await interlude([
          { art: 'page-tv', sis: [-38, 34], lines: ['When {sis} was six, the television broke.', 'She sat up with it all night, so it wouldn\'t be by itself.'] },
          { art: 'page-tv', sis: [-38, 34], lines: ['You asked her what was on.', '"Shhh," she said. _"It\'s telling me."_'] },
          { art: 'page-tv', sis: [-38, 34], him: [-60, 36], lines: ['In the morning it worked again.', '_Nobody ever said how._'] },
        ]);
        await say('me', ':firm:Come on, Crouton.');
        f.sawBoss = true; W2.look = null;
      }
      const r = await startBattle('static');
      if (r === 'retreat') { W2.p.y = 176; W2.unstick(); W2.resetTrail(); W2.checkpoint('street', 'home'); return; }
      f.boss = r; W2.refresh();
      await say('narrator', 'One by one the televisions click off. Behind them, there\'s a corner. An ordinary one.');
      await interlude([{ art: 'page-dot', lines: ['It is very quiet.', '_Not the empty kind._'] }], () => { W2.load('corner', 'south'); play('finale'); W2.checkpoint('corner', 'south'); });
    } },
  ],
};

/* ---------- Room 3: the corner ---------- */
const corner = {
  name: 'The Corner', w: 16, h: 26, music: 'finale', air: 'leaves', ambient: ['#a58fb0', '#9a86b4'], outside: '#17141f',
  spawns: { south: [128, 366, 'up'] },
  lights: [[128, 118, 120, '#ffc266']],
  solid: (x, y) => y < 5 || x < 3 || x > 12 || y > 24,
  paint(p, w, h) {
    ground(p, 0, 0, w, h, '#6f9464'); tufts(p, 0, 74, 46, 336, 60, '#3f6a47'); tufts(p, 210, 74, 46, 336, 60, '#3f6a47');
    ground(p, 48, 72, 160, 344, '#a59fae'); for (let y = 92; y < h; y += 24) p.line([[48, y], [208, y]], INK, 0.6, { alpha: 0.45 }); for (let x = 72; x < 208; x += 24) p.line([[x, 72], [x, h]], INK, 0.6, { alpha: 0.35 });
    ground(p, 0, 0, w, 64, '#6b6e86', { gap: 3 }); for (let x = 6; x < w; x += 34) p.rect(x, 30, 17, 4, '#f5d57a', { edge: null, shade: 0 });
    p.line([[0, 64], [w, 64]], INK, 1.2); p.line([[0, 70], [w, 70]], INK, 0.8);
    for (let i = 0; i < 26; i++) { const x = 52 + p.r() * 150, y = 90 + p.r() * 310; p.oval(x, y, 2.4, 1.3, p.r() < 0.5 ? '#e8a13a' : '#d8705a', { ew: 0.4, shade: 0 }); }
  },
  ents: (f) => [
    { x: 80, y: 112, art: 'streetlamp', solid: [4, 4], light: [92, '#ffbf5e', 0, -40] }, { x: 178, y: 112, art: 'sign', arg: 'bus', solid: [4, 4], reach: [16, 16], tall: 36, talk: () => say('narrator', 'The number 11. Somebody has taped up a notice: _"This service ends in spring."_') },
    { x: 128, y: 116, art: 'bench', solid: [15, 8] }, { x: 24, y: 130, art: 'tree' }, { x: 234, y: 150, art: 'tree' }, { x: 26, y: 230, art: 'bush' }, { x: 230, y: 244, art: 'bush' }, { x: 16, y: 330, art: 'house', arg: 'a', light: [38, '#d99a4a', 0, -28] }, { x: 240, y: 366, art: 'house', arg: 'd', light: [38, '#d99a4a', 0, -28] }, { x: 58, y: 300, art: 'streetlamp', solid: [4, 4], light: lit },
    f.met ? null : blank('corner', 200, 262),
    { x: 128, y: 124, art: 'sis', arg: f.met ? 'wave' : '', tall: 38, mark: () => f.met ? null : 'star', shadow: 6, solid: [7, 6], over: (c, t) => { const k = (t * 0.6) % 1; put(c, 'note', 141 + Math.sin(t * 2) * 3, 100 - k * 14, { alpha: 1 - k }); },
      touch: [96, 100, 160, 158], onTouch: async (W) => {
        const s = game.state, fights = s.stats.fight;
        W.p.dir = 'up'; f.met = true;
        await say('sis', '_Shhh._', '...', ':happy:Okay. You can talk. It just finished.');
        await say('me', ':worry:{sis}. It\'s nearly midnight. You left a ^NOTE.^'); await say('sis', 'It was a good note.');
        await say('me', ':soft:...It was a pretty good note.');
        W.refresh();
        if (!fights) await say('sis', ':happy:I could hear you the whole way up, you know. You kept being nice to things.', ':soft:That\'s how I knew which way was out.');
        else if (fights === 1) await say('sis', ':worry:I could hear you coming. Something got *loud* back there, and then it got _really quiet._', ':sad:Can we walk home past it? I want to say sorry to it.');
        else await say('sis', ':sad:It got dark, and then it got darker. _Was that you?_', ':worry:You look tired. You don\'t have to win at everything, {me}.');
        await say('crouton', ':happy:Mrow.'); await say('sis', ':happy:And you brought ~CROUTON!~');
        await say('narrator', 'She puts a small cold hand in yours. Crouton walks between you, taking all the credit.');
        await say('sis', 'Listen. _Hear that?_'); await say('me', '...I don\'t hear anything.'); await say('sis', ':happy:Yeah. ~That\'s the good one.~');
        await wait(0.6);
        await say('me', ':soft:Come on. Home.');
        await transition(() => { W.load('walk', 'top'); play('finale'); W.checkpoint('walk', 'top'); });
      } },
  ],
  onEnter() { play('finale'); },
};

const fhome = wireMom(makeHome(home));
export const ROOMS = { ...WICKETT, ...FRIENDS, ...NIGHT, fhome, fside: makeSide(street), home, street, corner, sea, shed, walk: makeWalk(street), night: makeNight(home), back, ...satRooms(home, makeSide(street)), ...sunRooms(home, makeSide(street)) };
