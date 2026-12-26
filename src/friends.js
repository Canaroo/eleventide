// Friday evening, with one of three people. You walk, and they talk, and you can answer or not.
import { put, INK, mix } from './gfx.js';
import { say, wait, choose } from './ui.js';
import { game, transition } from './core.js';
import { sfx, play, humTune } from './audio.js';
import { plate } from './plates.js';
import { look, ground, tufts, lit } from './roomkit.js';
import { card } from './town.js';
import { windows } from './toys.js';
import { playLamplighter } from './arcade.js';

const F = () => game.state.flags, open = (n = 1) => { F().open = (F().open || 0) + n; };
/** A stretch of talk that starts when you reach y and holds the path ahead until it's finished. */
const stretch = (room, id, y, fence, fn) => ({ x: 0, y, update(e, dt, W) {
  const did = (F().walked2 ||= {}), k = room + id; if (did[k] || W.busy || W.talkOn || game.trans || W.p.y < y) return;
  did[k] = true; W.talkOn = id; W.fence = fence; fn(W, F()).then(() => { W.talkOn = null; W.fence = 0; W.checkpoint(room, 'in'); });
} });
const swap = (W, who) => async (list) => { for (const [w, t] of list) await W.says(w === 'me' ? 'boy' : who, t); };
/** The end of the evening: the card, the walk back, and nine o'clock. */
async function goHome(W, who, last) {
  const f = F(); f.with = who; await card('friend'); await say(who, last); f.night2 = true; play(null);
  await transition(() => { W.load('fhome', 'street'); play('still'); W.checkpoint('fhome', 'street'); }); W.arrive();
}
const base = (who, name, paint, ents) => ({ name, w: 16, h: 44, task: () => 'Back by nine', music: 'evening', ambient: ['#7f78b0', '#8f7fae'], outside: '#17141f', air: 'leaves', pal: who, pace: 0.66, spawns: { in: [128, 84, 'down'] }, solid: (x, y) => x < 3 || x > 12 || y < 3 || y > 42, paint, ents });
const pathPaint = (path, side, extra) => (p, w, h) => { ground(p, 0, 0, w, h, side); tufts(p, 0, 0, 46, h, 120, mix(side, INK, 0.35)); tufts(p, 210, 0, 46, h, 120, mix(side, INK, 0.35)); ground(p, 64, 0, 128, h, path, { gap: 3 }); for (const x of [64, 192]) p.line([[x, 0], [x, h]], INK, 0.9); for (let i = 0; i < 70; i++) p.oval(50 + p.r() * 156, p.r() * h, 2, 1.2, ['#e8a13a', '#d8705a', '#c9b04a'][i % 3], { shade: 0, base: 0.8, ew: 0.3 }); extra?.(p, w, h); };

/* ---------- Marcus, and the deep end ---------- */
const pool = base('marcus', 'School Pool, Drained', (p, w, h) => {
  ground(p, 0, 0, w, 150, '#8fa0ac'); for (let y = 0; y < 150; y += 12) p.line([[0, y], [w, y]], '#5f6f7c', 0.6); ground(p, 0, 150, w, h - 150, '#a9b9c0'); for (const x of [16, 214]) { ground(p, x, 150, 26, h, '#d3d9da'); }
  for (let y = 180; y < h; y += 1) { p.c.fillStyle = mix('#9fd0dc', '#3f6f98', (y - 180) / (h - 180)); p.c.fillRect(44, y, 168, 1); } for (let y = 180; y < h; y += 11) p.line([[44, y], [212, y]], '#d9eef2', 0.6, { alpha: 0.6 }); for (let x = 44; x <= 212; x += 12) p.line([[x, 180], [x, h]], '#d9eef2', 0.5, { alpha: 0.5 });
  for (const x of [86, 128, 170]) for (let y = 186; y < h; y += 22) p.rect(x - 3, y, 6, 17, '#2b4a7a', { edge: null }); p.line([[44, 180], [212, 180], [212, h]], INK, 1.6, { smooth: false }); p.line([[44, 180], [44, h]], INK, 1.6); [['3 FT', 210], ['5 FT', 380], ['9 FT', 560], ['11 FT', 664]].forEach(([s, y]) => p.text(s, 60, y, INK, 9));
}, (f, W) => { const say2 = swap(W, 'marcus'); return [
  { x: 30, y: 132, art: 'locker' }, { x: 56, y: 132, art: 'locker' }, { x: 200, y: 132, art: 'locker' }, { x: 226, y: 132, art: 'locker' }, look(200, 134, 'locker', [['narrator', 'Your locker. The combination\'s your birthday. _He picked it. He said you\'d never forget it. You forgot it twice._']], { key: 'mylocker', solid: [11, 5], tall: 42 }),
  stretch('with-marcus', 'loud', 160, 262, async (W2, f2) => {
    await say2([['x', 'Okay so. Three foot. This is where we were BABIES.'], ['x', 'Sorry. It echoes.'], ['x', 'ECHO!'], ['me', 'echo'], ['x', 'Dude, that was so sad. Do a real one.']]);
    const a = await W2.ask([{ id: 'yell', text: 'ECHO!!!' }, { id: 'no', text: 'I\'m good.' }]); if (a === 'yell') { open(0.5); await W2.says('boy', 'ECHO!!!'); W2.emo('cat', '!'); await W2.says('marcus', 'THERE he is!'); } else await W2.says('marcus', 'That\'s cool. I\'ll do yours. ECHO!');
  }),
  stretch('with-marcus', 'miss', 300, 420, async (W2) => {
    await say2([['x', 'You missed Tuesday practice. Obviously.'], ['me', 'I didn\'t, though.'], ['x', 'What?'], ['me', 'I was there. I was in the pool. My phone was in my locker.'], ['x', '...Oh.']]);
    const a = await W2.ask([{ id: 'eleven', text: 'There were eleven missed calls.' }, { id: 'fine', text: 'Anyway.' }]);
    if (a === 'eleven') { open(); await say2([['me', 'There were eleven missed calls.'], ['x', 'Dude.'], ['x', 'You were doing the butterfly. I remember. You were really good.'], ['me', 'I know.'], ['x', 'I don\'t know what to say to that.'], ['me', 'Me neither.']]); } else await say2([['x', 'Yeah. Anyway.'], ['x', 'You can un-anyway it, though. Whenever.']]);
  }),
  stretch('with-marcus', 'timer', 470, 590, async (W2) => {
    await say2([['x', 'You know he timed all of us?'], ['me', 'Who did?'], ['x', 'Your guy! Walt! Bleachers, top row.'], ['x', 'Not just you. Me. Everybody. Stopwatch. Wrote it on his hand.'], ['x', 'My dad\'s never been to one. So I\'d look up there.']]);
    const a = await W2.ask([{ id: 'he', text: 'He never told me that.' }, { id: 'sorry', text: 'Sorry about your dad.' }]); if (a === 'he') await say2([['me', 'He never told me that.'], ['x', 'He told ME not to tell you. He said you\'d go faster for them than for him.']]); else if (a) await say2([['me', 'Sorry about your dad.'], ['x', 'Nah. I had a guy.']]); else await W2.says('marcus', 'Fifty-eight four. He had it on his hand. My best ever.');
  }),
  f.with === 'marcus' && !f.night2 ? { x: 128, y: 680, touch: [44, 652, 212, 700], onTouch: async (W2) => {
    await plate('pool', { rub: true, music: 'page', lines: [['narrator', 'You lie down on the bottom of the deep end. The tiles are freezing. You can see the whole sky, in a rectangle.'], ['marcus', [':soft:It\'s so weird that we\'re allowed to just breathe down here.']], ['sam', ':soft:...Yeah.']], after: async () => {
      const a = await choose([{ id: 'float', label: 'I keep forgetting', sub: 'then I remember', color: '#ffd66e' }, { id: 'quiet', label: 'Say nothing', sub: 'It\'s a good nothing', color: '#8fd0f0' }], { cols: 2 }); if (a === 'float') { open(); await say('sam', [':sad:I keep forgetting. For, like, a minute. I laughed at that raccoon video. And then I remember, and it\'s like it\'s _new._']); await say('marcus', [':sad:...', ':soft:It was a really good raccoon, though.']); await say('sam', ':happy:It WAS.'); } else await say('narrator', 'You say nothing. He says nothing. For Marcus, that\'s about the kindest thing there is.');
    } });
    await goHome(W2, 'marcus', [':soft:Hey. Sunday. I\'m going to stand near you. I won\'t say anything. I\'ll just be, like, _near._']);
  } } : null,
]; });

/* ---------- June, and the water tower ---------- */
const who = (x, y, name, ...l) => ({ x, y, name, lines: l });
const townPaint = (p, W, H) => {
  const c = p.c, s = ['#1d1c42', '#2b2a5c', '#4a4080', '#7a5a8e', '#c0788a']; s.forEach((q, i) => { c.fillStyle = q; c.fillRect(0, i * H * 0.075, W, H * 0.08); p.scribble(0, i * H * 0.075, W, H * 0.08, mix(q, '#fff', 0.2), { gap: 4, w: 1.6, alpha: 0.35 }); }); for (let i = 0; i < 70; i++) p.dot(p.r() * W, p.r() * H * 0.25, 0.4 + p.r() * 0.8, '#fff3c8');
  p.rect(-4, H * 0.36, W + 8, H, '#2e3a5a', { gap: 2.6 }); c.fillStyle = '#4d6c9a'; c.fillRect(0, H * 0.36, W, H * 0.07); p.scribble(0, H * 0.36, W, H * 0.07, '#8fb0d0', { gap: 4, w: 1, alpha: 0.6, angle: 0.02 });
  for (let r = 0; r < 7; r++) for (let i = 0; i < 6; i++) { const k = 0.6 + r * 0.13, x = (i + (r % 2) * 0.5) * W / 5 - 16 + p.r() * 10, y = H * (0.47 + r * 0.068), w = 24 * k, h = 14 * k; p.rect(x, y - h, w, h, ['#4a4a78', '#54486e', '#3f4a6e'][(i + r) % 3], { gap: 2 }); p.poly([[x - 3, y - h], [x + w / 2, y - h - 9 * k], [x + w + 3, y - h]], '#2f2b50', { gap: 1.9 }); }
};
const towerSpots = [
  who(0.24, 0.52, 'a', ['june', 'That one\'s the diner. Bev\'s still in there. She pretends she\'s doing the books.', ':soft:She\'s just keeping the light on so nobody walks past a dark one.']),
  who(0.7, 0.56, 'b', ['june', 'Mr. Pruitt. Over the store. He eats dinner standing up.', 'I waved once. He waved back with a _fork._']),
  who(0.45, 0.63, 'c', ['june', ':soft:That\'s mine. The blue one. My mom works nights, so I leave the TV on. So it looks like somebody.'], ['sam', ':soft:Does it work?'], ['june', 'You\'re the first person who\'s ever asked.']),
  who(0.8, 0.7, 'd', ['june', 'I don\'t know that one.'], ['sam', 'That\'s Gerald. That\'s his kitchen.', ':soft:He\'s up. He\'s supposed to be on days.']),
  who(0.2, 0.74, 'e', ['june', 'And that\'s Alder Street, right? So yours is...'], ['sam', ':worry:The dark one. The porch bulb\'s out.', '...'], ['june', ':soft:Huh. I always knew which one was yours. It was the one that was _on._']),
];
const tower = base('june', 'The Lake Path', pathPaint('#b8a88c', '#5f7f66', (p, w, h) => { for (let y = 40; y < h; y += 90) p.oval(128 + (p.r() - 0.5) * 60, y, 20, 6, '#cbbd9f', { edge: null }); }), (f, W) => { const s2 = swap(W, 'june'); return [
  ...[[30, 120], [226, 190], [24, 300], [230, 360], [28, 470], [232, 540]].map(([x, y]) => ({ x, y, art: 'tree' })), { x: 128, y: 690, art: 'tower', solid: [26, 6] }, { x: 82, y: 300, art: 'streetlamp', arg: 'on', solid: [3, 3], light: lit }, { x: 176, y: 520, art: 'streetlamp', arg: 'on', solid: [3, 3], light: lit },
  stretch('with-june', 'colleges', 130, 236, async (W2) => {
    await s2([['x', 'Everybody asks me two questions.'], ['x', '"Where are you applying" and "but who\'ll do Saturdays."'], ['me', 'What do they ask me?'], ['x', '"How\'s your mother."']]);
    const a = await W2.ask([{ id: 'how', text: 'So how are YOU?' }, { id: 'true', text: 'That\'s so accurate.' }]); if (a === 'how') { open(0.5); await s2([['me', 'So how are you?'], ['x', '...Tired. Weird. Nice of you.']]); } else await s2([['x', 'I hear everything. I\'m holding a coffee pot. People think it\'s a disguise.']]);
  }),
  stretch('with-june', 'leave', 290, 410, async (W2) => {
    await s2([['x', 'I got in. Last week. I haven\'t told anybody.'], ['me', 'That\'s great! Isn\'t it?'], ['x', 'It\'s eleven hours away.'], ['x', 'If I say it, then it starts being the last everything.'], ['x', 'Last Halloween at the diner. Last time I hate this hill.']]);
    const a = await W2.ask([{ id: 'didnt', text: 'I didn\'t get told which was the last one.' }, { id: 'go', text: 'You should go.' }]);
    if (a === 'didnt') { open(); await s2([['me', 'I didn\'t get told which one was the last one.'], ['x', '...'], ['x', 'What was it?'], ['me', 'Oatmeal. Tuesday. I said "I\'m late."'], ['x', 'Was it good oatmeal?'], ['me', 'It was always good oatmeal.']]); } else if (a) await s2([['me', 'You should go.'], ['x', 'You\'re the first one who didn\'t say "but."']]); else await s2([['x', 'It\'s fine. You don\'t have to have a thing to say. Nobody does.']]);
  }),
  stretch('with-june', 'letter', 460, 570, async (W2) => {
    await s2([['x', 'He wrote my letter, you know. For the college.'], ['me', 'Who, Walt?'], ['x', 'All capitals. One page. "TO WHOM IT MAY CONCERN. SHE REMEMBERS EVERYONE\'S ORDER. REGARDS."'], ['x', 'My English teacher wrote four paragraphs. The college called and asked about HIS.']]);
  }),
  f.with === 'june' && !f.night2 ? { x: 128, y: 660, touch: [48, 634, 208, 672], onTouch: async (W2) => {
    await say('narrator', 'You climb. It\'s a hundred and eleven rungs. June counts them out loud, in a waitress voice.'); await windows(townPaint, towerSpots, 5, async () => {
      await say('june', [':soft:That\'s it. That\'s everybody. I can do the whole town from here in about a minute.', ':sad:How do you leave a place that you can _do in a minute?_']);
      const a = await choose([{ id: 'light', label: 'Leave a light on', sub: 'So you can find it', color: '#ffd66e' }, { id: 'dunno', label: 'I don\'t know', sub: 'I\'m just staying in it', color: '#8fd0f0' }], { cols: 2 }); if (a === 'light') await say('sam', ':soft:You leave a light on, I guess. It\'s on the sign.'); else await say('sam', ':sad:I don\'t know. I\'m trying to work out how to stay in one with a _hole_ in it.');
      await say('june', ':soft:...Yeah. Okay. That\'s going on a napkin.'); });
    await plate('tower', { music: 'page', lines: [['narrator', 'The eleven o\'clock bus used to come over that hill. You both look for it anyway.']] }); await goHome(W2, 'june', [':soft:I\'m working Sunday morning. Then I\'m coming. I asked Bev. She said, "Who do you think\'s _driving_ you?"']);
  } } : null,
]; });

/* ---------- Theo, and street three ---------- */
const alley = base('theo', 'The Alley Behind Main', pathPaint('#7f7a8c', '#4f4a62', (p, w, h) => { for (const x of [0, 206]) { p.rect(x, 0, 50, h, '#7d5a58', { gap: 2.4 }); for (let y = 0; y < h; y += 8) p.line([[x, y], [x + 50, y]], '#4b3a3c', 0.5, { alpha: 0.5 }); for (let y = 60; y < h; y += 120) p.rect(x + 14, y, 20, 26, (y / 60) % 4 === 1 ? '#ffd375' : '#3a3654', { shade: 0.1 }); } }), (f, W) => { const s2 = swap(W, 'theo'); return [
  { x: 74, y: 240, art: 'boxes', arg: 'CUPS', solid: [13, 8] }, { x: 180, y: 430, art: 'boxes', arg: 'DUCKS', solid: [13, 8] }, { x: 80, y: 500, art: 'streetlamp', arg: 'on', solid: [3, 3], light: lit },
  stretch('with-theo', 'day4', 120, 220, async (W2) => { await s2([['x', 'We have to go in the back. The front door has a jingle.'], ['x', 'I\'m not being mysterious. It\'s just an annoying jingle.'], ['x', 'How\'s day four?']]); const a = await W2.ask([{ id: 'loud', text: 'Loud.' }, { id: 'fine', text: 'Fine.' }]); if (a === 'loud') { open(0.5); await s2([['me', 'Loud.'], ['x', 'Yep.']]); } else await s2([['x', 'That\'s what I said, on day four. I said it so much my mom made a jar.']]); }),
  stretch('with-theo', 'gran', 280, 400, async (W2) => {
    await s2([['x', 'Can I tell you the bad part? People don\'t tell you.'], ['me', 'Okay.'], ['x', 'I forgot her voice. Not all at once. It took about a year.'], ['x', 'Then I found her on an old answering machine. She was ordering a pizza.'], ['x', 'I\'ve listened to that pizza order like four hundred times.']]);
    const a = await W2.ask([{ id: 'what', text: 'What was on the pizza?' }, { id: 'type', text: 'He only ever texted. All capitals.' }]); if (a === 'what') { open(0.5); await s2([['me', 'What was on the pizza?'], ['x', 'Pineapple. She was a monster.'], ['x', 'Thanks for asking. Nobody asks.']]); } else if (a) { open(); await s2([['me', 'He only ever texted. All capitals.'], ['x', 'Then you\'ve got a LOT of him. Back it up tonight.'], ['x', 'I mean it. Tonight. Don\'t be polite about it.']]); } else await s2([['x', 'It\'s okay. It\'s sort of a lot. I did warn you.']]);
  }),
  stretch('with-theo', 'wlt', 470, 580, async (W2) => { await s2([['x', 'So Lamplighter. It breaks about once a month.'], ['x', 'And then it\'s just fixed. There\'s always blue tape in it somewhere.'], ['me', '...Neat tape?'], ['x', 'REALLY neat tape.'], ['x', 'And I only just thought about the high scores.']]); }),
  { x: 128, y: 676, art: 'cabinet', arg: 'lamp', solid: [12, 6], light: [60, '#b8f08a', 0, -30] },
  f.with === 'theo' && !f.night2 ? { x: 128, y: 650, touch: [48, 624, 208, 672], onTouch: async (W2) => {
    await say('theo', ['Street three only comes up after eight. I\'ve never beaten it. I don\'t think anybody has. Well.', ':soft:_One_ person.']);
    await playLamplighter({ levels: 3, after: async (sc, r) => {
      const f2 = F(); if (r !== 'done') { f2.wlt = 'left'; await say('theo', ':soft:That\'s okay. It\'ll be here. It\'s always here. That\'s sort of its whole thing.'); return; }
      sc.table = ['WLT  1100', '---  1099', 'WLT  1099', 'WLT  1098', 'WLT  1097']; await say('cab', ['LAST ONE IN GETS THE LIGHT.', 'NEW HIGH SCORE: 2ND PLACE. YOU MISSED FIRST BY _ONE._']); await say('theo', 'By _one!_'); await say('sam', ':happy:He\'d have been so annoying about that.');
      await say('cab', 'ERASE WLT AND TAKE HIS PLACE? Y/N'); const a = await choose([{ id: 'y', label: 'Y', sub: 'It\'s only a game', color: '#ffd66e' }, { id: 'n', label: 'N', sub: 'He can have it', color: '#8fd0f0' }], { cols: 2 }); f2.wlt = a;
      if (a === 'n') { sc.table[1] = 'CHR  1099'; await say('cab', ['OK. KEEPING IT WARM.', 'CHR IS NEXT TO WLT.']); await say('sam', ':soft:Yeah. That\'s good. Leave it like that.'); } else { sc.table = ['CHR  1101', 'WLT  1100', 'WLT  1099', 'WLT  1098', 'WLT  1097']; await say('cab', ['OK.', 'THIS MACHINE DOES NOT KNOW HOW TO ERASE. IT JUST MOVES EVERYBODY DOWN ONE.']); await say('theo', ':soft:...I like this machine a normal amount.'); }
    } });
    await plate('arcade', { music: 'page', lines: [['narrator', 'You open up the back. There\'s blue tape on the wiring, so neat it looks printed. There\'s a date on it.', '_It\'s from last Friday._']] }); await goHome(W2, 'theo', [':soft:I\'ll ask you Tuesday. How it is. It\'s already in my phone.']);
  } } : null,
]; });
export const FRIENDS = { 'with-marcus': pool, 'with-june': tower, 'with-theo': alley };
