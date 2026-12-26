// The two places behind the doors on the street: a warm sea at ten past five, and a shed with everything in it.
import { INK } from './gfx.js';
import { say, wait, choose } from './ui.js';
import { game, goQuiet, plays } from './core.js';
import { sfx, humTune } from './audio.js';
import { startBattle } from './battle.js';
import { plate } from './plates.js';
import { T, look, blank, ground, plan, giveKeep } from './roomkit.js';

const gate = (id, room, spawn, after) => async (W) => {
  const r = await startBattle(id);
  if (r === 'retreat') { W.p.y += 40; W.unstick(); W.resetTrail(); W.checkpoint(room, spawn); return; }
  game.state.flags[id] = r; W.refresh(); W.unstick(); W.resetTrail(); W.checkpoint(room, spawn); await after(r, W);
};
const leave = (x, y, spawn) => ({ x, y, touch: [x - 24, y - 6, x + 24, y + 30], onTouch: (W) => W.goto('street', spawn) });

/* ---------- The Warm Sea ---------- */
const S = plan([
  '###.......######', '################', '################', '################',
  '###..........###', '###..........###', '###..........###', '####........####', '####........####', '#####......#####',
  '#######..#######', '#######..#######', '#######..#######',
  '####........####', '##............##', '##............##', '##............##', '###..........###', '####........####',
  '#######..#######', '#######..#######', '#######..#######',
  '###.......######', '##............##', '##............##', '###....#.....###', '#########...####',
  '######......####', '#####........###', '#####........###', '######......####', '#######..#######', '###.......######']);
const tiles = (p, M, a, b, edge) => {
  for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.floor(x, y)) { const X = x * T, Y = y * T; ground(p, X, Y, T, T, (x + y) % 2 ? a : b, { gap: 2.2 }); }
  for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.floor(x, y)) {
    const X = x * T, Y = y * T, o = { smooth: false, wob: 0.5 };
    if (!M.floor(x, y + 1)) { p.rect(X, Y + T, T, 7, edge, { gap: 1.8, ew: 0.6 }); p.line([[X, Y + T], [X + T, Y + T]], INK, 1.2, o); }
    if (!M.floor(x, y - 1)) p.line([[X, Y], [X + T, Y]], INK, 1.2, o); if (!M.floor(x - 1, y)) p.line([[X, Y], [X, Y + T]], INK, 1.2, o); if (!M.floor(x + 1, y)) p.line([[X + T, Y], [X + T, Y + T]], INK, 1.2, o);
  }
};
export const sea = {
  name: 'The Warm Sea, 5:10 AM', w: S.w, h: S.h, music: 'sea', ambient: ['#d9a88f', '#a98098'], outside: '#5a3626', air: 'steam', dream: true,
  spawns: { door: [128, 486, 'up'], top: [128, 120, 'up'] }, solid: S.solid, map: S,
  paint(p, w, h) {
    ground(p, 0, 0, w, h, '#a9653c', { gap: 3.4, angle: 0.08 });
    for (let i = 0; i < 150; i++) { const x = p.r() * w, y = p.r() * h, n = 7 + p.r() * 10; p.line([[x, y], [x + n * 0.5, y - 2.4], [x + n, y]], p.r() < 0.35 ? '#ffe0b0' : '#7c4527', 1, { alpha: 0.6 }); }
    for (let i = 0; i < 40; i++) p.dot(p.r() * w, p.r() * 70, 0.5 + p.r(), '#fff0c4');
    for (const [x, y, r] of [[26, 100, 13], [232, 180, 16], [18, 330, 11], [238, 440, 13], [30, 480, 17]]) { p.oval(x, y, r, r * 0.5, '#fbeed6', { gap: 1.6, shade: 0.1 }); p.oval(x + r * 0.7, y + 4, r * 0.6, r * 0.32, '#fbeed6', { gap: 1.6, shade: 0.1 }); } // marshmallow, probably
    tiles(p, S, '#f0e0c2', '#cf7f63', '#8a4a35');
  },
  under(c, t) { // slow bright ripples, only on the water
    c.strokeStyle = '#ffdca4'; c.lineWidth = 1; c.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const x = (i * 61) % 250, y = (i * 97) % 520, k = (t * 0.25 + i * 0.13) % 1; if (S.floor(Math.floor(x / T), Math.floor(y / T)) || S.floor(Math.floor((x + 12) / T), Math.floor(y / T))) continue; c.globalAlpha = Math.sin(k * Math.PI) * 0.55; c.beginPath(); c.moveTo(x, y + k * 5); c.quadraticCurveTo(x + 5, y - 3 + k * 5, x + 11, y + k * 5); c.stroke(); } c.globalAlpha = 1;
  },
  ents: (f, W) => [
    { ...leave(128, 508, 'teal'), art: 'door-odd', arg: 'a', light: [44, '#4aa79a', 0, -16] },
    { x: 20, y: 236, art: 'seachair', update: (e, dt, w) => { e.rot = Math.sin(w.t * 0.9) * 0.1; e.y = 236 + Math.sin(w.t * 1.1) * 2; } }, { x: 236, y: 300, art: 'seachair', flip: true, update: (e, dt, w) => { e.rot = Math.sin(w.t * 0.8 + 2) * 0.12; e.y = 300 + Math.sin(w.t + 2) * 2; } },
    { x: 214, y: 120, art: 'mugboat', x0: 214, update: (e, dt, w) => { e.x = 222 + Math.sin(w.t * 0.2) * 12; e.rot = Math.sin(w.t * 1.3) * 0.07; } }, { x: 28, y: 430, art: 'mugboat', update: (e, dt, w) => { e.y = 432 + Math.sin(w.t) * 2; e.rot = Math.sin(w.t * 1.2) * 0.06; } },
    { x: 186, y: 384, art: 'steep', mark: () => !f.steep ? 'new' : f.sea && !f.steep2 ? 'more' : 'done', solid: [7, 6], shadow: 6, tall: 32, reach: [17, 17], talk: async (W2) => {
      if (!f.steep) {
        f.steep = true;
        await say('steep', ':worry:Oh. You\'re not him.', 'Sorry. That was rude. I\'m Steep. I\'ve been steeping since four.');
        await say('sam', 'It\'s eleven.'); await say('steep', ':soft:Is it? It\'s always ten past five in here.');
        await say('steep', 'He does the two. One for the thermos, one he says is for himself.', '_His one\'s always gone cold by the time he remembers it._');
        await say('sam', ':worry:Who does?'); W2.emo('cat', '...'); await wait(0.9); await say('steep', 'Mind the kettle, going up. It\'s been left on.');
      } else if (f.sea) { f.steep2 = true; await say('steep', ':happy:You saw, then. Good. Somebody should.', ':soft:I can come out now, I think. I\'m _very_ strong.'); }
      else await say('steep', f.kettle ? 'It\'s gone quiet up there. I kept thinking I\'d miss the noise less.' : 'Up the steps, past the kettle. Watch your ears.');
    } },
    look(150, 262, 'pencilpost', [['narrator', 'A post with a clock face drawn on it, in ballpoint. It says 5:10.', 'The hands are painted on.']], { key: 'seapost', arg: '#c9746a', solid: [4, 4], tall: 58, re: [['narrator', 'Under the clock, in neat blue pen: _"C. swim. Thermos."_', 'Under that: _"C. swim. Thermos."_ And under that. And under that.']] }),
    f.gladys ? null : { x: 48, y: 392, art: 'flamingo', mark: () => f.dot ? 'star' : 'new', shadow: 5, tall: 26, reach: [16, 16], talk: async () => {
      await say('narrator', 'A plastic flamingo is standing at the edge of the cocoa, looking out.'); if (f.dot) await say('sam', ':soft:...Gladys?');
      f.gladys = true; sfx('item'); W.refresh(); await say('narrator', 'You put her under your arm. She\'s warm. Got a Flamingo!');
    } },
    f.kettle ? { x: 104, y: 226, art: 'stove', arg: 'cold', scale: 0.6, solid: [12, 8], tall: 28, talk: () => say('narrator', f.kettle === 'mercy' ? 'The kettle is off the heat. It ticks to itself as it cools, like a clock with nowhere to be.' : 'The kettle has boiled dry. The sea has started to go cold around the edges.') }
      : { x: 128, y: 214, art: 'foe-kettle', arg: 'rattled', scale: 0.42, tall: 44, mark: () => 'star', light: [64, '#ffb347', 0, -16], solid: [17, 12], touch: [104, 212, 152, 236], onTouch: gate('kettle', 'sea', 'door', async (r) => { if (r === 'mercy') await say('sam', ':soft:Somebody\'s coming. Promise.', '...I don\'t know why I said that.'); else await say('crouton', ':worry:... (He sniffs the puddle. It isn\'t warm any more.)'); }) },
    blank('sea', 74, 96),
    { x: 128, y: 84, art: 'stove', mark: () => f.sea ? null : 'star', solid: [22, 10], tall: 52, reach: [26, 20], light: [90, '#ffc266', 0, -26], talk: async (W2) => {
      if (f.sea) return say('narrator', 'Two cups. One of them has gone cold.', 'You drink it anyway.');
      await say('narrator', 'A stove, standing by itself. A pan of milk, just starting to move.', 'There\'s a drawing on the wall behind it. Nobody has colored it in.');
      await plate('sea', { rub: true, music: 'page', lines: [['sam', 'That\'s our kitchen.', ':worry:That\'s _me._ I\'m asleep.'], ['narrator', 'Early practice. You\'d come down at five thirty and the thermos would be on the counter, full.', 'You used to think it was a really good thermos.'], ['sam', ':sad:_...It\'s always still hot._']] });
      f.sea = true; giveKeep('mug'); W2.refresh(); sfx('item'); await say('narrator', 'You put the enamel mug in your pocket. It\'s chipped where a thumb goes.', 'Got the Enamel Mug! Cocoa works better now. You also know a little more of a tune.');
      humTune('boy', 9); await wait(2.6); await say('crouton', ':soft:Mrp. (He knows that one. He\'s not saying from where.)'); W2.checkpoint('sea', 'top');
    } },
  ],
};

/* ---------- The Shed, Behind Everything ---------- */
const M = plan([
  '###.......######', '################', '################', '################',
  '###..........###', '###..........###', '###..........###', '###..........###', '####........####',
  '#########..#####', '#########..#####', '#########..#####',
  '#####........###', '##............##', '##............##', '##............##', '###.........####',
  '###.......######', '####..##########', '####..##########',
  '###......#######', '###...........##', '##............##', '##............##', '###..........###', '####........####',
  '#######..#######', '#######..#######', '######....######', '#####......#####', '######....######', '###.......######']);
/** Every tool has its outline painted on the board, so you can see what's missing. */
const outline = (p, pts, on, col) => { if (on) p.poly(pts, col, { gap: 1.8 }); else { const c = p.c; c.save(); c.setLineDash([3, 2.4]); c.strokeStyle = '#f3ead8'; c.lineWidth = 1.3; c.globalAlpha = 0.85; c.stroke(p.path(pts, { smooth: false, wob: 0.2 })); c.restore(); } };
export const shed = {
  name: 'The Shed, Behind Everything', w: M.w, h: M.h, music: 'shed', ambient: ['#b59a94', '#7c7a9c'], outside: '#241f38', air: 'dust', dream: true,
  spawns: { door: [128, 470, 'up'], top: [128, 118, 'up'] }, solid: M.solid, map: M,
  paint(p, w, h) {
    ground(p, 0, 0, w, h, '#4e6a78', { angle: 1.57, gap: 3.4 }); for (let y = 6; y < h; y += 13) for (let x = 6; x < w; x += 13) p.dot(x, y, 1.1, '#26384a');
    outline(p, [[14, 96], [22, 96], [22, 156], [14, 156]], true, '#a87a5a'); outline(p, [[4, 84], [34, 84], [34, 98], [4, 98]], true, '#aab2c4');
    outline(p, [[226, 70], [236, 70], [236, 110], [240, 150], [222, 150], [226, 110]], false);
    outline(p, [[210, 236], [248, 252], [246, 260], [208, 246]], true, '#aab2c4'); outline(p, [[196, 330], [250, 330], [250, 344], [230, 344], [214, 338], [196, 340]], false); outline(p, [[8, 300], [18, 300], [20, 366], [6, 366]], true, '#e0604c'); outline(p, [[204, 420], [214, 410], [236, 440], [228, 450]], true, '#e6c23a');
    // One outline isn't a tool
    outline(p, [[20, 480], [18, 446], [12, 436], [14, 414], [24, 408], [24, 398], [38, 398], [38, 408], [48, 414], [50, 436], [44, 446], [42, 480]], false); { const c = p.c; c.save(); c.setLineDash([3, 2.4]); c.strokeStyle = '#f3ead8'; c.lineWidth = 1.3; c.globalAlpha = 0.85; c.beginPath(); c.ellipse(31, 388, 9, 10, 0, 0, 7); c.moveTo(20, 384); c.lineTo(46, 382); c.stroke(); c.restore(); }
    tiles(p, M, '#c79562', '#b98352', '#6b4630');
    for (const [x0, y0, x1, y1] of [[128, 460, 128, 380], [128, 380, 78, 330], [78, 330, 78, 250], [78, 250, 160, 220], [160, 220, 160, 140]]) p.line([[x0, y0], [x1, y1]], '#5fb3e0', 5, { alpha: 0.7, smooth: false });
  },
  over(c, t) { // one bulb on a long wire, swinging
    const a = Math.sin(t * 0.9) * 0.16, x = 128 + Math.sin(a) * 190, y = 30 + Math.cos(a) * 60; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(128, -60); c.lineTo(x, y - 6); c.stroke(); c.fillStyle = '#fff2b8'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.stroke();
  },
  ents: (f, W) => [
    { ...leave(128, 492, 'red'), art: 'door-odd', arg: 'b', light: [44, '#d8705a', 0, -16] },
    { x: 58, y: 420, art: 'bolt', solid: [6, 6] }, { x: 204, y: 374, art: 'pencilpost', solid: [4, 4] }, { x: 44, y: 252, art: 'bolt', arg: 'b', solid: [6, 6] }, { x: 196, y: 208, art: 'bolt', solid: [6, 6] }, { x: 58, y: 130, art: 'pencilpost', arg: '#5fb3e0', solid: [4, 4] },
    { x: 172, y: 366, art: 'level', mark: () => !f.level ? 'new' : f.letter && !f.badge ? 'more' : 'done', solid: [12, 6], shadow: 9, tall: 30, reach: [20, 17], talk: async (W2) => {
      if (!f.level) {
        f.level = true;
        await say('level', 'Stop. Stand there. ...No. You\'re leaning.'); await say('sam', ':firm:I\'m not leaning.'); await say('level', 'Everybody\'s leaning a _little,_ bud. That\'s not a criticism.');
        await say('level', 'I\'m Level. It\'s a name and a job. He\'d set me on a thing and then he\'d _wait._', ':sad:Nobody waits for a bubble these days.'); goQuiet(0.6); await wait(0.5);
        await say('level', 'Chair\'s up ahead. It won\'t let anyone past till it\'s fixed, and it won\'t let anyone fix it.');
      }
      if (f.letter && !f.badge) {
        await say('sam', 'I\'ve got a letter for "The Shed, Behind Everything".'); f.badge = true;
        await say('level', 'That\'s us! Give it here. ...It\'s a parts invoice. One hinge. _"Paid with thanks."_', ':soft:He\'d want that filed. Here, there\'s a pin in it for whoever carried it.');
        giveKeep('badge'); sfx('item'); await say('narrator', 'Got the Route Badge! It goes in your pocket with the rest.'); W2.checkpoint('shed', 'door');
      } else if (f.level !== true || f.mend) await say('level', f.mend ? ':soft:You\'re nearly straight, you know. Give it time.' : 'Mind the third step.');
      else if (f.levelSaid) await say('level', f.chair ? 'Listen to that. Nothing creaking. I don\'t care for it.' : 'If it wobbles, don\'t tell it. It knows.'); f.levelSaid = true;
    } },
    look(68, 236, 'list', [['narrator', 'A list, taped to the floor. _"Hinge. Fern shelf. Lamp out front. Flamingos (wind)."_', 'They\'re all ticked.']], { key: 'shedlist', tall: 16, re: [['narrator', 'There\'s one at the bottom that isn\'t ticked.', '_"Teach C. how the end of it goes."_'], ['sam', ':worry:The end of what?']] }),
    f.chair ? { x: 208, y: 246, art: 'seachair', solid: [10, 7], tall: 34, talk: () => say('narrator', f.chair === 'mercy' ? 'The chair is standing on all four feet. It looks astonished.' : 'Three legs and some splinters. The blue tape is still holding on to its bit.') }
      : { x: 160, y: 200, art: 'foe-chair', arg: 'focused', scale: 0.42, tall: 46, mark: () => 'star', light: [50, '#ffcf7a', 0, -16], solid: [17, 12], touch: [140, 198, 180, 222], onTouch: gate('chair', 'shed', 'door', async (r) => {
        if (r === 'mercy') return say('crouton', ':smug:Mrp. (He has sat on it. It is officially a chair again.)');
        const s = game.state; if (s.items.headphones) { s.items.headphones = 0; await say('narrator', 'Something cracks in your bag. It\'s the headphones, right across the tape.'); await say('sam', ':sad:...No. No, no. _He only just..._', ':worry:Who only just?'); }
      }) },
    blank('shed', 196, 92),
    { x: 128, y: 88, art: 'workbench', mark: () => f.mend ? null : 'star', solid: [40, 10], tall: 42, reach: [42, 20], light: [90, '#ffcf7a', 0, -34], talk: async (W2) => {
      if (f.mend) return say('narrator', 'The roll of tape has a little flag folded in the end, so the next person can find it.');
      await say('narrator', 'A workbench. Everything on it has been put back where it lives.', 'There\'s another drawing pinned above it. This one\'s only lines, too.');
      await plate('mend', { rub: true, music: 'page', lines: [['sam', 'My headphones. They snapped in October.', 'I left them on the stairs. I was going to get new ones.'], ['narrator', 'They were back on your door handle in the morning, with tape around them. Neat tape. Somebody used a ruler.', 'You remember what you said. You said _"oh, they still work."_'], ['sam', ':sad:_I said it to nobody. I said it to the stairs._']] });
      f.mend = true; giveKeep('tape'); W2.refresh(); sfx('item'); await say('narrator', 'Got the Blue Tape! It holds things together longer than it should.', 'A little more of the tune comes back, too. It still stops in the same place.');
      humTune('boy'); await wait(5.4); W2.emo('cat', '?'); await say('sam', ':worry:How does the _end_ go?'); W2.checkpoint('shed', 'top');
    } },
  ],
};

/** The doors on the street that lead here. */
export async function oddDoor(W, which) {
  const f = game.state.flags, [room, flag, first, smell] = which === 'teal'
    ? ['sea', 'sea', ['A door with no house. There\'s a light on inside.', 'You knock. Someone knocks back, exactly as politely.'], 'It smells of warm milk and five in the morning.']
    : ['shed', 'mend', ['A red door, leaning on nothing. The handle\'s been mended. More than once.', 'Something on the other side is being sanded.'], 'It smells of sawdust and peppermints.'];
  if (!f['door-' + which]) { f['door-' + which] = true; await say('narrator', first); if (plays()) await say('sam', ':worry:...I _know_ this smell.'); }
  await say('narrator', smell);
  const id = await choose([{ id: 'in', label: 'Go in', sub: f[flag] ? 'Once more' : 'Just for a minute', color: '#9fdc9c' }, { id: 'no', label: 'Not now', sub: 'Nell\'s waiting', color: '#b9b2d6' }], { cols: 2, cancel: true });
  if (id === 'in') { await W.goto(room, 'door'); }
}
