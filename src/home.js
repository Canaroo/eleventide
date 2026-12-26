// The end of the night: the walk home with Nell, the house without its colours, the door that sticks, and four ways it can go.
// This is the only file that says who he is.
import { put } from './gfx.js';
import { say, wait, choose } from './ui.js';
import { game, transition, plays, goQuiet } from './core.js';
import { sfx, play, humTune, tapeStop, TUNE_NOTES, setScore } from './audio.js';
import { plate } from './plates.js';
import { interlude } from './interlude.js';
import { showEnding } from './screens.js';
import { harsh, doorNeeds, endingFor, noticed } from './rules.js';
import { look, shade, hedgeRow, lit } from './roomkit.js';

/* ---------- The walk home. Nobody stops walking to talk. ---------- */
const opened = (n = 1) => { const f = game.state.flags; f.open = (f.open || 0) + n; };
/** A stretch of conversation that starts when you reach y and holds the road ahead until it's done. */
const stretch = (id, y, fence, fn) => ({ x: 0, y, update(e, dt, W) {
  const did = (game.state.flags.walked ||= {}); if (did[id] || W.busy || W.talkOn || game.trans || W.p.y < y) return;
  did[id] = true; W.talkOn = id; W.fence = fence;
  fn(W, game.state.flags).then(() => { W.talkOn = null; W.fence = 0; W.checkpoint('walk', 'top'); });
} });
const walkTalk = [
  stretch('kind', 142, 236, async (W, f) => {
    const cross = harsh(game.state.stats);
    if (plays()) { await W.says('nell', 'Didn\'t we do this bit?'); await W.says('boy', 'What bit?'); await W.says('nell', '...Never mind.'); }
    await W.says('nell', 'Is it still quiet at home?'); await W.says('boy', 'Yeah.'); await W.says('nell', 'Which kind, though.');
    const a = await W.ask([{ id: 'good', text: 'The good kind.' }, { id: 'other', text: 'The other kind.' }]);
    if (a === 'other') { opened(); await W.says('boy', 'The other kind.'); await W.says('nell', 'Yeah.'); await W.says('nell', 'I thought it was just me.'); }
    else if (a === 'good') { await W.says('boy', 'The good kind, Nell.'); await W.says('nell', '...Okay.'); await W.says('nell', 'You did your phone voice.'); }
    else { await W.says('nell', cross ? 'You don\'t have to say.' : 'That\'s what I thought.'); if (!cross) opened(0.5); }
  }),
  stretch('basket', 300, 420, async (W, f) => {
    if (f.basket === 'mercy') { await W.says('nell', 'There was a basket here. It said "excuse me".'); await W.says('boy', 'It was going home. Blue door.'); await W.says('nell', 'Good. Everybody should.'); }
    else { await W.says('nell', 'Whose socks are these?'); await W.says('boy', 'Nobody\'s.'); await W.says('nell', 'They\'re all _ones._ I\'m taking them.'); W.emo('nell', '...'); }
    if (f.envelope === 'kept') {
      await W.says('nell', 'What\'s the white one? In your pocket.');
      const a = await W.ask([{ id: 'read', text: 'Read it with me?' }, { id: 'bill', text: 'It\'s just a bill.' }]);
      if (a === 'read') { opened(); await W.says('boy', 'Read it with me?'); await W.says('nell', '"He talked about you both all day long."'); await W.says('nell', '"He said the boy swims like an otter."'); await W.says('boy', '...He never said that to me.'); await W.says('nell', 'He said it to _everybody._'); } else { if (a) await W.says('boy', 'It\'s just a bill.'); await W.says('nell', 'Bills have windows.'); }
    } else if (f.sea || f.mend) { await W.says('nell', 'You smell like ' + (f.sea ? 'the kitchen' : 'the shed') + '.'); await W.says('boy', 'Do I?'); await W.says('nell', 'Early. You smell early.'); }
  }),
  stretch('side', 446, 560, async (W, f) => {
    await W.says('nell', 'He always walked on that side.'); await W.says('boy', 'Which side?'); await W.says('nell', 'The car side. So I wasn\'t.');
    const a = await W.ask([{ id: 'swap', text: '(Swap sides.)' }, { id: 'cars', text: 'There aren\'t any cars.' }]);
    if (a === 'swap') { opened(); W.palSide = -1; await W.says('nell', '...'); await W.says('nell', 'You\'re not as tall.'); await W.says('boy', 'I know.'); await W.says('nell', 'It\'s okay. It still works.'); }
    else if (a === 'cars') { await W.says('boy', 'There aren\'t any cars.'); await W.says('nell', 'There weren\'t any _then._'); } else { await W.says('nell', 'You don\'t have to. I\'m just saying.'); }
  }),
  stretch('grown', 604, 690, async (W, f) => {
    await W.says('nell', 'Are you a grown-up now?'); await W.says('boy', 'I\'m fifteen.'); await W.says('nell', 'That\'s not what I asked.');
    const a = await W.ask([{ id: 'no', text: 'Not really. I\'m making it up.' }, { id: 'yes', text: 'I sort of have to be.' }]);
    if (a === 'no') { opened(0.5); await W.says('boy', 'Not really. I\'m making it up.'); await W.says('nell', 'You\'re pretty good at it.'); await W.says('boy', 'I did the laundry with a phone in it.'); await W.says('nell', 'Yeah, but you put the washing _on._'); }
    else if (a) { await W.says('boy', 'I sort of have to be.'); await W.says('nell', 'Who said?'); await W.says('boy', 'Everyone. They shake my hand now.'); await W.says('nell', 'You can stop when it\'s just me.'); }
    else { await W.says('nell', 'You can say you don\'t know.'); await W.says('boy', '...I don\'t know.'); }
  }),
];
const hugLamp = { x: 0, y: 0, touch: [40, 566, 216, 600], onTouch: async (W) => {
  const f = game.state.flags; if (f.shadows) return; f.shadows = true; W.refresh();
  if (f.lamp === 'fight') { await say('narrator', 'It\'s very dark on this bit. Nell takes hold of your sleeve.'); await say('nell', ':sad:There used to be a lamp here. It used to _say hello._'); await say('sam', ':sad:...I know. Sorry.'); W.checkpoint('walk', 'top'); return; }
  await say('narrator', 'The sleeping lamp turns itself up a little as you go past. It doesn\'t wake.');
  await plate('shadows', { lines: [['nell', 'Look. We\'re _giants._'], ['sam', ':soft:Yeah. You, me, Crouton...'], ['narrator', 'You count them again.']], after: async () => { tapeStop(1.6); goQuiet(1.4); await wait(1.6); await say('nell', ':soft:_I always get four, too._'); } });
  W.checkpoint('walk', 'top');
} };

/** Built from the street, so the road home is the road you came by, plus whatever you did to it. */
export const makeWalk = (street) => ({
  name: 'The Side-Street, 11:52 PM', w: street.w, h: street.h, music: 'finale', ambient: ['#7d72ae', '#a990b4'], outside: '#17141f', air: 'leaves', pal: 'nell', pace: 0.62,
  spawns: { top: [128, 136, 'down'] }, solid: (x, y) => street.solid(x, y) || y < 7 || y > 45, paint: street.paint,
  ents: (f, W) => [
    ...street.ents(f, W).filter((e) => e?.keepOnWalk), ...hedgeRow(33, false), ...hedgeRow(21, true),
    { x: 80, y: 92, art: 'tvpile' }, { x: 178, y: 90, art: 'tvpile', flip: true },
    ...walkTalk, f.shadows ? null : hugLamp,
    f.lamp === 'mercy' ? { x: 84, y: 556, art: 'streetlamp', arg: 'nap', solid: [4, 4], light: [96, '#ffbf5e', 0, -46] } : { x: 86, y: 556, art: 'streetlamp', arg: 'off', rot: -0.18, solid: [4, 4] },
    f.basket === 'fight' ? { x: 80, y: 372, art: 'basket', arg: 'empty', rot: 0.4, solid: [10, 6] } : { x: 176, y: 380, art: 'sock' },
    { x: 200, y: 440, art: 'gerald', solid: [7, 6], shadow: 7, tall: 36, reach: [19, 19], talk: async () => { await say('gerald', f.nell ? 'Evening, miss. Get home safe.' : ':happy:There she is. Yellow raincoat, delivered.'); await say('gerald', 'Last week of the night route, this. They\'re folding it in with days.', ':soft:Forty years. You don\'t notice a thing\'s a _thing_ till they give you the date.'); f.nell = true; } },
    { x: 72, y: 634, art: 'dot', mark: () => f.gladys && !f.gladysHome ? 'star' : f.dotHome ? 'done' : 'new', solid: [7, 6], shadow: 7, tall: 36, reach: [19, 19], talk: async () => {
      if (f.gladys && !f.gladysHome) return gladys(W);
      if (!f.dotHome) { f.dotHome = true; await say('dot', ':happy:Found her! Oh, good for you.', ':soft:I leave my kitchen light on till I hear your door go. Silly. I\'ve only just started doing it.'); await say('nell', 'Somebody has to.'); await say('dot', '...', ':soft:Yes, honey. That\'s about the size of it.'); } else await say('dot', ':soft:Night, you two. I\'ll listen for the door.');
    } },
    ...[54, 40, 56].map((x, i) => ({ x, y: [642, 632, 622][i], art: 'flamingo', flip: i === 1 })), f.gladysHome ? { x: 86, y: 646, art: 'flamingo', flip: true } : null,
    { x: 128, y: 732, touch: [48, 700, 208, 760], onTouch: async (W2) => {
      await say('narrator', 'Home. The porch light\'s on.'); await say('nell', 'Did you leave that on?'); await say('sam', ':worry:No.'); await wait(0.5);
      await say('nell', ':sad:Can we leave it? Just in case.');
      const a = await choose([{ id: 'on', label: 'Leave it on', sub: 'Just in case', color: '#ffd66e' }, { id: 'off', label: 'Turn it off', sub: 'Everyone\'s in', color: '#b9b2d6' }], { cols: 2 });
      f.porch = a; if (a === 'on') { opened(); await say('sam', ':soft:Yeah. We can leave it.'); } else { sfx('off'); await say('sam', 'Everyone\'s in, Nell.'); await say('nell', '...', ':sad:_Okay._'); }
      play(null); await transition(() => { W2.load('night', 'door'); play('still'); W2.checkpoint('night', 'door'); }); await nightIntro();
    } },
  ],
});
export async function gladys(W) {
  const f = game.state.flags, s = game.state; f.gladysHome = true; W.refresh();
  await say('dot', ':happy:^GLADYS!^ Where on earth?'); await say('sam', 'She was at the beach. Sort of.');
  await say('dot', ':soft:She was his favorite, you know. He said she had a face like his sister.', ':soft:He\'d move her about in the night so I\'d think she was real. _Forty years I pretended not to notice._');
  if (!s.keeps.includes('feather')) s.keeps.push('feather'); s.keep ||= 'feather'; sfx('item'); await say('narrator', 'Got a Pink Feather! It\'s plastic. It\'s lovely.');
}

/* ---------- After: the same house, without the pencils ---------- */
async function nightIntro() {
  await wait(1.2);
  await say('narrator', 'Nell goes up on her own. She skips the stair that creaks.', '_So as not to wake anybody._');
  await say('narrator', 'The television is still on.');
  const f = game.state.flags, need = doorNeeds(f, game.state.stats, plays());
  if (need !== 'later') { await wait(0.4); await say('narrator', need ? 'There\'s a line of light under the back room door.' : 'The back room door is open. Only a crack. Only enough.'); }
  f.night = true;
}
const HINT = { gentle: 'You reach for the handle and see your own knuckles. _Not like this._', warm: 'It\'s cold to the touch. _Something in there would like a warm drink._', mended: 'The handle\'s loose. You haven\'t got anything to mend it with.', true: 'You nearly knock. You nearly say something. _You did that with Nell, too._' };
export const makeNight = (home) => ({
  name: 'Home', w: 16, h: 11, music: 'still', ambient: ['#6d6f88', '#595b74'], outside: '#0d0c12', grey: 0.86, air: 'dust',
  spawns: { door: [128, 146, 'up'], back: [84, 74, 'down'] }, lights: [],
  solid: (x, y) => y < 3 || y > 9 || x < 1 || x > 14,
  paint: home.paint,
  ents: (f, W) => {
    const need = doorNeeds(f, game.state.stats, plays());
    return [
      { x: 128, y: 60, art: 'tv', arg: f.tvOff ? 'off' : '', mark: () => need === null ? 'more' : 'star', light: f.tvOff ? null : [92, '#c4d2ea', 0, -14], solid: [14, 9], reach: [16, 16], talk: () => finish(W) },
      { x: 84, y: 50, art: 'backdoor', arg: need === 'later' ? '' : need ? 'lit' : 'open', mark: () => need === null ? 'star' : null, reach: [12, 18], tall: 40, light: need === 'later' ? null : [need ? 26 : 60, '#ffd98a', 0, -6], talk: async () => {
        if (need === 'later') return say('narrator', 'You put your hand flat on the back room door.', 'It isn\'t locked. It just sticks. _Not tonight._');
        if (need) return say('narrator', HINT[need]);
        await W.goto('back', 'in');
      } },
      look(40, 56, 'shelf', [['narrator', 'You look behind the encyclopedias. There\'s nothing there.', 'Well. There wouldn\'t be.']], { key: 'n1', solid: [15, 8], reach: [17, 18], tall: 60 }),
      look(212, 58, 'fridge', [['narrator', 'Blue crosses, up to Tuesday.', 'Sunday has a circle around it, in somebody else\'s pen.']], { key: 'n2', solid: [11, 9], tall: 46 }),
      look(193, 52, 'photo', [['narrator', 'You look at the thumb for a while.']], { key: 'n3', draw: (c) => put(c, 'photo', 193, 39, { arg: 'thumb' }), reach: [10, 16], tall: 26 }),
      look(128, 112, 'couch', [['narrator', 'You sit in the older dent. It\'s lower than you\'d think.', 'You can see the whole street from here. _You can see your whole walk home._']], { key: 'n4', solid: [25, 13], reach: [27, 18], tall: 28 }),
      look(204, 124, 'table', [['narrator', 'You rinse out the thermos yourself.', f.sea ? 'Milk first. Then you don\'t know. You never watched that bit.' : 'It\'s always been full. You don\'t actually know how he made it.']], { key: 'n5', solid: [12, 8], reach: [17, 17], tall: 22 }),
      look(88, 146, 'coatrack', [['narrator', 'You hang your hoodie on a different peg.']], { key: 'n6', solid: [5, 4], reach: [15, 15], tall: 44 }),
      look(28, 150, 'plant', [['narrator', 'Nell\'s fern. Tomorrow: dry, with long quiet spells.']], { key: 'n7', solid: [7, 6] }),
      { x: 128, y: 177, art: 'door' },
      f.blank ? { x: 66, y: 148, a: 0, update(e, dt) { e.a = Math.max(0, Math.min(1, e.a + (f.blank === 'going' ? -dt * 0.4 : dt * 0.55))); if (f.blank === 'named') e.b = Math.min(1, (e.b || 0) + dt * 0.8); }, draw(c, t, e) { put(c, 'blank', 66, 148, { arg: shade(), alpha: e.a * 0.9 }); if (e.b) put(c, 'grandpa', 66, 148, { arg: 'face', alpha: e.a * e.b }); } } : null,
      f.nellDown ? { x: 150, y: 140, art: 'nell', shadow: 6 } : null,
    ];
  },
  onEnter(W) { if (!game.state.flags.night) W.run(nightIntro); },
});

/* ---------- The back room ---------- */
export const back = {
  name: 'The Back Room', w: 13, h: 11, music: 'still', ambient: ['#cbb49c', '#a88f96'], outside: '#0d0c12', air: 'dust',
  spawns: { in: [104, 146, 'up'] }, lights: [[104, 80, 100, '#ffd9a0']], solid: (x, y) => y < 3 || y > 9 || x < 1 || x > 11,
  paint(p) {
    p.c.fillStyle = '#7f9a86'; p.c.fillRect(0, 0, 208, 48); p.scribble(0, 0, 208, 48, '#5f7c68', { gap: 3, w: 1.5, alpha: 0.5, angle: 1.57 }); for (let x = 20; x < 200; x += 16) for (let y = 8; y < 40; y += 14) p.dot(x + (y % 28 ? 8 : 0), y, 1.3, '#d8e2c8');
    p.c.fillStyle = '#b9815a'; p.c.fillRect(0, 48, 208, 128); p.scribble(0, 48, 208, 128, '#8a5a40', { gap: 3, w: 1.5, alpha: 0.4, angle: 0.02 }); for (let y = 58; y < 176; y += 11) p.line([[16, y], [192, y]], '#7a4f38', 0.7, { smooth: false });
    p.rect(16, 42, 176, 6, '#7a4f3e', { shade: 0 }); p.rect(0, 0, 16, 176, '#5b4860', { shade: 0 }); p.rect(192, 0, 16, 176, '#5b4860', { shade: 0 }); p.rect(0, 160, 84, 16, '#5b4860', { shade: 0 }); p.rect(124, 160, 84, 16, '#5b4860', { shade: 0 });
    p.rect(60, 88, 88, 50, '#a8553f', { gap: 1.8, shade: 0.2 }); p.rect(66, 93, 76, 40, '#d9b266', { gap: 1.8, shade: 0.1 }); put(p.c, 'window', 104, 24);
    for (const [x, y, a] of [[70, 26, -0.05], [140, 22, 0.06], [156, 30, -0.03]]) { p.c.save(); p.c.translate(x, y); p.c.rotate(a); p.rect(-8, -7, 16, 13, '#fbf6ea'); p.line([[-5, 3], [0, -3], [5, 3]], '#f7c63c', 1.6); p.dot(-3, -3, 1.4, '#ea604a'); p.c.restore(); }
  },
  ents: (f, W) => [
    { x: 104, y: 172, touch: [84, 158, 124, 180], onTouch: (W2) => { W2.goto('night', 'back'); } },
    look(42, 96, 'bed', [['narrator', 'The bed\'s made. The corners are perfect.', 'He made Nell\'s this morning, too. No. _Somebody_ did. Somebody\'s been doing it like him.']], { solid: [16, 34], reach: [22, 24], tall: 40 }),
    look(72, 56, 'photo', [['narrator', 'Your swim ribbons. All of them. Even "25 yards, with kickboard".', 'He\'s written the dates on the back. And the weather.']], { key: 'medals', draw() {}, reach: [10, 18], tall: 40 }),
    look(140, 56, 'photo', [['narrator', 'Nell\'s drawings. A television, with a small yellow person sitting next to it.', 'And a tall brown one next to _her._ He sat up as well.']], { key: 'drawings', draw() {}, reach: [10, 18], tall: 40 }),
    look(174, 66, 'radio', [['narrator', 'His radio. It\'s warm, as if it\'s only just gone off.']], { solid: [9, 6], reach: [16, 18], re: [['narrator', 'You don\'t turn it on. You know what it plays.']] }),
    look(172, 118, 'table', [['narrator', 'A roll of blue tape, a thermos lid, and a birthday card for you.', '_It\'s for April. It\'s already written._']], { solid: [12, 8], reach: [17, 17], tall: 22 }),
    { x: 104, y: 104, art: 'armchair', mark: () => f.eleven ? 'done' : 'star', solid: [16, 10], reach: [20, 20], tall: 38, light: [60, '#ffc98a', 0, -18], talk: async () => {
      if (f.eleven) return say('narrator', 'It\'s just a chair. It\'s a really good chair.');
      await say('narrator', 'His chair. There\'s a cushion with a dent in it. The clock says eleven.'); const a = await choose([{ id: 'sit', label: 'Sit down', sub: 'It\'s eleven o\'clock', color: '#ffd66e' }, { id: 'no', label: 'Not yet', color: '#b9b2d6' }], { cols: 2, cancel: true }); if (a !== 'sit') return;
      await eleventide(W);
    } },
  ],
};
async function eleventide(W) {
  const f = game.state.flags;
  await interlude([{ art: 'page-dot', lines: ['You close your eyes.', 'It\'s eleven o\'clock.', '_It has been eleven o\'clock for ages._'] }]);
  await plate('end-eleven', { rub: true, music: 'page', lines: [['sam', ':worry:That\'s the beach. That\'s the photo.', ':sad:But you were never _in_ it. You were always the one who...'], ['him', ':happy:Had my thumb on the lens. Go on. Say it.']], after: async () => {
    play('eleven'); await wait(0.6);
    await say('sam', ':sad:...Grandpa.'); await say('him', ':soft:There he is. You\'re late in.'); await say('sam', ':sad:You waited up.'); await say('him', '\'Course I did. It\'s a good chair.');
    const a = await choose([{ id: 'ask', label: 'I never asked', sub: 'who left the light on', color: '#ffd66e' }, { id: 'see', label: 'I didn\'t see you', sub: 'not properly', color: '#8fd0f0' }], { cols: 2 });
    await say('sam', a === 'ask' ? [':sad:I never even asked who left the light on.'] : [':sad:You were right there. The whole time. And I didn\'t _see_ you.']);
    await say('him', ':soft:You came in. You got warm. You went up to bed.', ':happy:_That\'s it working,_ kiddo. That\'s what it looks like when it works.');
    await say('sam', ':sad:I said "oh, they still work". I said it to the _stairs._'); await say('him', ':happy:I was on the stairs.'); await wait(1);
    await say('sam', 'Nell\'s got the tune stuck in her head. We don\'t know how it ends.'); await say('him', ':soft:Don\'t you? You\'ve been humming it all night.');
    play(null); await wait(0.7); const t = humTune('him', TUNE_NOTES); await wait(Math.max(2, t + 0.6));
    await say('sam', ':soft:...Oh. It just goes _home._'); await say('him', ':happy:It just goes home.'); play('eleven');
    await say('him', ':soft:Okay. Get the overhead when you go up, would you? Leave the little one.'); await say('sam', ':sad:For who?'); await say('him', ':soft:Whoever\'s last in.');
  } });
  f.eleven = true; W.warm = true; await wait(0.8); await say('narrator', 'The chair is just a chair. Your face is wet, and the room smells of peppermints.'); W.emo('cat', '...'); await say('crouton', ':soft:Prrp. (He has been on your lap for some time.)');
  await transition(() => { W.load('night', 'back'); W.checkpoint('night', 'back'); }); play('eleven');
  await say('narrator', 'You go around the house and turn off the television, and the overhead.', 'You leave the little one.');
  f.tvOff = true; W.refresh(); sfx('off'); await wait(1.2); f.nellDown = true; W.refresh(); await say('nell', ':soft:You were humming.'); await say('sam', ':soft:Yeah.'); await say('nell', ':worry:You did the _end._'); await say('sam', ':happy:Come here. I\'ll teach you.');
  await wait(0.8); await showEnding('eleven');
}

/* ---------- Turning off the television ---------- */
async function finish(W) {
  const f = game.state.flags, s = game.state, how = endingFor(f, s.stats);
  if (how === 'long') return longNight(W);
  await say('narrator', 'It\'s hissing away at an empty room. You press the off switch.');
  play(null); sfx('off'); f.tvOff = true; W.refresh(); await wait(1.5);
  await say('narrator', '_It works, this time._'); await wait(1.4);
  await say('wall', '_"...no, they\'re asleep. They\'ve been so good."_', '_"Sunday. Sunday at eleven."_', '_"...I don\'t think it\'s landed yet. Not with Sam."_'); await wait(1.1);
  await say('sam', '...'); f.blank = true; W.refresh(); W.trail = [[84, 153, 'left']]; await wait(2.6);
  await say('crouton', ':soft:Prrp. (He sits by the coats, the way he does when somebody\'s about to come and sit down.)');
  if (how === 'empty') {
    await say('sam', ':worry:Hello?'); await wait(1.2); humTune('him', 5); await wait(2.2); f.blank = 'going'; await wait(2.4);
    await say('sam', ':worry:...I don\'t know why I said that.');
    await plate('end-empty', { music: 'still', lines: [['narrator', noticed(f) >= 5 ? 'You saw it all, tonight. You nearly said so.' : 'There was something you were meant to notice. It\'s right on the tip of the house.', 'You go up. You step on the stair that creaks.', '_Nobody calls out to ask who it is._']] });
    return showEnding('empty');
  }
  await say('narrator', 'Somebody always waited up until you were in.', '_You never once asked who left the light on._'); await wait(0.9);
  await say('sam', ':sad:...Grandpa?'); f.blank = 'named'; W.warm = true; humTune('him', 9); await wait(3.4); f.blank = 'going'; await wait(2.4);
  sfx('door'); f.nellDown = true; W.refresh(); W.emo('nell', '!'); await say('nell', ':sad:You said his _name._'); await say('sam', ':sad:Yeah.'); await say('nell', ':sad:Nobody\'s said it all week.'); await wait(0.6);
  await say('sam', ':soft:Do you want a cocoa? I\'ll probably do it wrong.'); await say('nell', ':soft:Can we do it wrong together?');
  await plate('end-good', { music: 'finale', lines: [['nell', 'It\'s not the same.'], ['sam', 'No.'], ['nell', ':soft:It\'s nice, though.'], ['narrator', 'You leave the older dent free. Nobody says why.'], ['nell', ':soft:Tell me one thing. A little one.'], ['sam', ':soft:...You know the thermos?']] });
  await showEnding('good');
}
async function longNight(W) {
  const f = game.state.flags; setScore({ phase: 0 });
  await say('narrator', 'It\'s hissing. It\'s been hissing _all night._'); await say('sam', ':firm:*Turn it DOWN!*'); goQuiet(1.6); tapeStop(1.8); await wait(1.7);
  await say('narrator', 'You used to shout that every single night.', '_Somebody always did._'); await wait(0.8);
  play(null); sfx('off'); f.tvOff = true; W.refresh(); await wait(1.4); await say('narrator', 'You turn it off yourself. Your elbow catches the coat rack. Something falls off the end peg.');
  await plate('end-long', { music: 'long', lines: [['narrator', 'It\'s a brown cap.', 'It has been there the whole time, under your hoodie.'], ['sam', ':sad:...'], ['narrator', 'You sit down where you are.'], ['crouton', '... (He doesn\'t come over. But he doesn\'t go up, either.)'], ['narrator', 'You won everything tonight. _It would\'ve been nice if somebody had waited up._']] });
  await showEnding('long');
}
