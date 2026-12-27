// Friday at the house: a full kitchen, a list, and everybody being very normal. Then the side street in daylight.
import { put, INK } from './gfx.js';
import { say, wait, choose } from './ui.js';
import { game, goQuiet, transition, how } from './core.js';
import { sfx, play } from './audio.js';
import { startBattle } from './battle.js';
import { plate } from './plates.js';
import { errands, cards, hour, maxHpFor } from './rules.js';
import { look, ground, hedgeRow, giveKeep, again, seat } from './roomkit.js';
import { person, door, card } from './town.js';
import { radio } from './toys.js';
import { paintSide } from './friday-art.js';

const cols = { cols: 2, cancel: true }, F = () => game.state.flags;
export const dayTint = { day: ['#fff6e6', '#efe3d6'], dusk: ['#c79a9e', '#a68bb4'], night: ['#6f6c9e', '#7d6f9c'] };
export const sky = (f) => dayTint[hour(f)];
export const today = (f) => !f.list ? 'Mom\'s got a list' : !f.hand && errands(f) < 3 && f.askedBulb ? 'Past the handshake' : !f.dusk ? errands(f) < 3 ? `${errands(f)} of 3 on the list` : 'Take it all home' : !f.night2 ? f.supper ? 'Somebody to sit with, on Main' : 'Go home' : 'The TV\'s still on';

/* ---------- Friday morning ---------- */
async function morning(W) {
  await wait(0.6); const w = F().was || {};
  await say('narrator', ['Friday.', 'You come downstairs. There are nine people\'s coats on the coat rack and six people in no part of the house you can see.']);
  if (w.porch === 'on') await say('narrator', 'The porch light is still on, in broad daylight. Nobody has turned it off. _Everybody has noticed._');
  else if (w.porch) await say('narrator', 'The porch light is off. Somebody has been standing out there flicking the switch. You can tell from Mom\'s face.');
  await say('mom', ':soft:Morning, sweetie. There\'s... casserole.');
}
async function getList(W, f) {
  await say('mom', [':worry:Okay. I made a list. I\'m a person who makes lists now.', 'Your jacket, from Mrs. Okafor. The big coffee urn from Bev. And a bulb for the porch, from Pruitt\'s.']);
  if (f.was?.porch === 'on') await say('mom', ':soft:It went about six this morning. I was looking right at it.'); else await say('mom', ':soft:It won\'t come on. I tried it a few times. I tried it... a lot of times.');
  await say('me', 'I can do that.'); await say('mom', [':soft:Here\'s some money. And these.', ':worry:They\'re just index cards. Somebody could say a few words, Sunday. If somebody wanted to.', ':soft:_You don\'t have to._ They\'re blank. They\'re allowed to stay blank.']);
  sfx('item'); f.list = true; await say('narrator', ['Got the List, eleven dollars and a stack of blank cards!', 'She\'s put three foil parcels in your bag, too. They all say "tuna?" on them.', 'Your thermos is in there. You pick the bag up, and it weighs nothing.']); W.checkpoint(); W.refresh();
}
async function backHome(W, f) {
  await say('mom', ':happy:You got everything? You got _everything._'); await say('me', 'Here\'s your change.');
  await say('mom', f.leaf ? [':worry:Honey, this is ten dollars and ninety-five cents.'] : [':worry:Honey, this is eleven dollars.']);
  await say('me', f.leaf ? [':soft:Nobody would take it. Except Pim.'] : [':soft:Nobody would take it.']); await wait(0.5);
  await say('mom', [':sad:...No. No, I guess they wouldn\'t.', 'Put it in the bowl. Under the keys.']); f.fiver = true;
  await say('narrator', 'She counts out chairs with Dad. They count them again. They get a different number.');
  await transition(() => { f.dusk = true; game.state.hp = maxHpFor(game.state.level); W.load('fhome', 'mom'); play('dusk'); W.checkpoint('fhome', 'mom'); });
  await say('narrator', 'It gets dark at half past four now. It got dark while you were holding a chair.');
}
async function supper(W, f) {
  await say('mom', ':soft:Supper\'s in the fridge. All of the suppers are in the fridge.'); f.supper = true;
  await say('mom', ['You\'ve been so good today. Go be fifteen for an hour. Somebody must be doing something.', ':worry:Back by nine. Take the cat. I know how that sounds.']); W.refresh(); W.checkpoint();
}
const momTalk = {
  day: [[['mom', ':soft:You look tall. When did you do that?'], async () => {
    await say('me', 'Do you want to... is there one? For the cards?'); await say('mom', [':worry:Oh. Oh, I don\'t know, I\'m doing the napkins.', '...', ':soft:He ironed my uniform. When I had the lunch counter, the first job I ever had. Every night. I never saw him do it.', ':sad:I thought it just hung flat. I was thirty-four before I bought an iron and found out.']); await card('mom');
  }], [['mom', [':soft:Take your time. Really. I like knowing somebody\'s out getting a thing.']]],
  [['mom', ['Can you get that? The back room. Give it a shove. Up by the top.', ':firm:He did every door in this town. He did the _bank._ That one\'s been sticking since 1996.', 'I asked him every spring. "I\'ll get to it." He was round at Dot\'s!']], ['me', ':worry:He showed me how to shove it.'], ['mom', [':firm:I don\'t want to know how to _shove_ it.', '...', 'It\'s fine. Go on. Get my urn.']]], [['mom', ':soft:Urn. Bulb. Jacket.']]],
  dusk: [[['mom', [':soft:Go on. I\'ll be right here.', '_I\'m not even going to sit down._']]]],
};
const dadTalk = {
  day: [[['dad', ['Forty chairs. The church says forty. I have got thirty-one chairs and a piano bench.', ':soft:Hey, bud. How are you doing? You don\'t have to say. I\'m supposed to ask.']], async () => {
    const a = await choose([{ id: 'ok', label: 'I\'m okay', sub: 'The usual one', color: '#c9c5da' }, { id: 'no', label: 'I don\'t know', sub: 'The other one', color: '#ffd66e' }, { id: 'you', label: 'How are you doing?', color: '#8fd0f0' }], cols);
    if (a === 'no') { F().open = (F().open || 0) + 1; await say('dad', [':soft:Yeah.', ':soft:That\'s the right answer, I think. I keep saying "hanging in there". I don\'t even know what I\'m hanging from.']); }
    else if (a === 'you') { F().open = (F().open || 0) + 1; await say('dad', [':worry:Me? He wasn\'t my...', ':sad:Twenty years I called him "sir" as a joke. It wasn\'t a joke.']); } else await say('dad', ':soft:Okay. Good. Me too.');
  }], [['me', 'What was he like? When you met him?'], ['dad', [':happy:Terrifying. I came to dinner in a tie. He opened the door, looked at the tie, and handed me a wrench.', 'We did the whole water heater. He never asked me a single question.', ':soft:At the end he said, "Well, you can hold a light." _Your mother says that was him crying._']], async () => card('dad')], [['dad', 'Thirty-one. And the piano bench.']]],
  dusk: [[['dad', [':soft:I found nine chairs. They were at the Elks. They were on his _tab._', 'The man had a tab for _chairs._']]], [['dad', ':soft:Get some air, bud. It\'s good air. It\'s right outside.']]],
};
const renaTalk = {
  day: [[['rena', [':happy:There he IS! Look at you! Look at those SHOULDERS! Have you eaten? There\'s seven casseroles!', ':worry:Now. I thought I\'d make a start on the back room. While I\'m here. While I\'ve got the boxes.']], async (W) => {
    const f = F(), a = await choose([{ id: 'wait', label: 'Not yet', sub: 'Leave it how it is', color: '#ffd66e' }, { id: 'help', label: 'I\'ll help you', sub: 'Just one box', color: '#8fd0f0' }, { id: 'sure', label: 'If you want', color: '#c9c5da' }], { cols: 2 });
    f.den = a; if (a === 'wait') { f.open = (f.open || 0) + 1; await say('me', [':firm:Can you not? Yet?']); await say('rena', [':worry:Oh, sweetheart. I only thought...', ':sad:I have to be doing something with my hands. If I stop, I\'m just in a house.']); await say('me', ':soft:You could do the chairs. Dad can\'t count.'); await say('rena', ':soft:...He really can\'t, can he.'); }
    else if (a === 'help') { await say('narrator', ['You fill one box together. Three sweaters, a shoehorn, and forty-one pens that don\'t work.', 'Rena smells one of the sweaters when she thinks you\'re looking at the pens.', 'She writes KEEP on the box. She hasn\'t brought any other kind of label.']); }
    else await say('rena', [':worry:Well, somebody\'s got to.', '_She doesn\'t move._']); W.refresh();
  }], [['rena', [':happy:Did your mother ever tell you he taught me to drive? The lake road! I was fifteen, same as you!', 'I put the Buick straight in the lake. Straight in! Water up to HERE.', ':soft:He sat there with his hat floating, and he said, "Well, now you know where it is."']], async () => card('rena')], [['rena', ':soft:You eat something, now. Eat anything.']]],
  dusk: [[['rena', ['I\'m not doing the back room. I went in and sat on the bed a minute.', ':sad:It still smells like him in there. I put the lid back on.']]], [['rena', ':happy:Go! Go on! I\'ve got gin rummy with your sister and she CHEATS!']]],
};
const sisTalk = {
  day: [[['sis', ['I\'m on fridge duty. I\'m doing the labels.', ':firm:You can\'t just say "tuna". There\'s _four_ tunas. They\'re all different people.']]], [['sis', [':worry:Aunt Rena keeps saying he\'s "at peace".', ':firm:He was already at peace. He was at _home._ He had a _chair._']]], [['sis', [':firm:I yelled at a casserole.', ':worry:It didn\'t do anything. I just had a yell, and it was closest.']], ['me', 'Did it help?'], ['sis', ['A bit.', 'I\'m going to do the lasagna next.']]], [['sis', ':soft:If you go by the hardware store, get the yellow kind. Not the white kind. White\'s for hospitals.']]],
  dusk: [[['sis', ['Aunt Rena is letting me win and I\'m letting her think I didn\'t notice.', ':soft:Are you going out? Is it the kind of going out where you come back?']], ['me', ':soft:That\'s the only kind I do.'], ['sis', ':soft:Okay. Nine o\'clock. I can tell time now. _So watch out._']], [['sis', ['If you see a sock, it\'s ours. There\'s two missing.', 'They were in the basket. Then they had a _fight._ You were there.']]], [['sis', ':happy:Gin.']]],
};
const fridge = { x: 212, y: 58, art: 'fridge', solid: [11, 9], tall: 46, reach: [18, 18], mark: () => { const f = F(); return f.casserole ? 'done' : f.list ? 'more' : 'new'; }, talk: async (W) => {
  const f = F(); if (f.casserole) return say('narrator', f.casserole === 'mercy' ? 'Six casseroles, asleep. The seventh one is snoring, a little.' : 'Six casseroles. They\'ve all turned to face the back.');
  await say('narrator', ['You open the fridge. It is casseroles all the way back.', 'Somebody\'s stacked them by size, and then by how well they know you.']);
  if (!f.list) return; const a = await choose([{ id: 'reach', label: 'Reach for the milk', sub: 'It\'s behind the seventh one', color: '#ffd66e' }, { id: 'no', label: 'Close the door', sub: 'You weren\'t thirsty', color: '#b9b2d6' }], cols); if (a !== 'reach') return;
  const r = await startBattle('casserole'); if (r === 'retreat') return; f.casserole = r; if (r === 'mercy') { game.state.items.pie++; await say('narrator', 'Behind it there\'s the milk, and behind the milk, one slice of cherry pie with your name on it in blue pen.', 'Got a Cherry Pie! It\'s his writing. He must have hidden it Monday.'); } W.checkpoint(); W.refresh();
} };
const urnAt = (f) => f.dusk && { x: 176, y: 74, art: 'urn', solid: [7, 5] };

/* ---------- Friday night, in the house ---------- */
async function nightHome(W) {
  await wait(0.8); const f = F();
  await say('narrator', ['Nine o\'clock, nearly. The house has its shoes off.', 'Mom\'s asleep at the table with the list under her hand. Everything on it is crossed out, except the last thing. The last thing\'s "sleep".']);
  if (f.porchBulb) return; await say('narrator', 'The new bulb\'s still in its box, on the arm of the couch.');
  sfx('click'); await say('me', ':soft:I can do that one.'); f.porchBulb = true; await say('narrator', ['You stand on the porch rail, the way you\'re not supposed to. It takes two turns and then it catches.', 'Warm. _The yellow kind._']); W.refresh(); W.checkpoint();
}
/** The kitchen window is painted for Thursday night; by day it needs some daylight in it. */
export const daylight = (c) => { if (hour(F()) === 'day') put(c, 'window', 172, 24, { arg: 'day' }); };
export const makeHome = (home) => ({
  under: daylight,
  name: (f) => ({ day: 'Home, Friday', dusk: 'Home, 4:40 PM', night: 'Home, 8:58 PM' })[hour(f)], task: today, w: 16, h: 26, music: 'town', outside: '#17141f', ambient: ['#fff6e6', '#efe3d6'], sky,
  spawns: { stairs: [150, 88, 'down'], street: [128, 370, 'up'], mom: [176, 124, 'right'], tv: [128, 82, 'down'], den: [84, 74, 'down'] },
  lights: [[128, 70, 110, '#ffd9a0'], [128, 190, 74, '#ffc266']], solid: home.solid, paint: home.paint,
  ents: (f, W) => { const h = hour(f), n = h === 'night'; return [
    n ? { x: 128, y: 60, art: 'tv', arg: f.tv ? 'off' : '', mark: () => f.tv ? 'done' : 'star', solid: [14, 9], reach: [16, 16], light: f.tv ? null : [92, '#c4d2ea', 0, -14], talk: () => tvOn(W, f) }
      : look(128, 60, 'tv', [['narrator', 'The TV\'s off. Somebody has dusted it.', 'It looks smaller without anything on.']], { key: 'ftv', arg: 'off', solid: [14, 9], reach: [16, 16], re: [['narrator', 'You can see yourself in it. And the room behind you. _And the chair by the window._']] }),
    look(40, 56, 'shelf', [['narrator', 'You check behind the encyclopedias.', 'There\'s a granola bar. _{sis}\'s standing very still on the other side of the room, not looking at you._']], { key: 'fshelf', solid: [15, 8], reach: [17, 18], tall: 60, re: [['narrator', 'You leave it there. Somebody in this house is about to look very pleased with herself.']] }),
    n ? look(212, 58, 'fridge', [['narrator', 'On the calendar, in crayon, somebody\'s crossed off Wednesday, Thursday and Friday.', 'The crosses are yellow. They\'re very neat.']], { key: 'fcal', solid: [11, 9], tall: 46 }) : fridge,
    look(193, 52, 'photo', [['narrator', 'The beach photo. The nail\'s been moved, so it\'s at the height people look.']], { key: 'fphoto', draw: (c) => put(c, 'photo', 193, 39, { arg: 'thumb' }), reach: [10, 16], tall: 26, re: [['narrator', 'Everybody who comes in says "oh, look at you all".', 'You say, "that\'s his thumb."']] }),
    look(88, 146, 'coatrack', [['narrator', n ? 'All the visitors\' coats have gone. It\'s back to four pegs. _Five._' : 'Nine coats, all on top of each other. There\'s one peg free. You see a man you don\'t know look at it, and then put his coat on the floor.']], { key: 'frack' + n, solid: [5, 4], reach: [15, 15], tall: 44 }),
    look(128, 112, 'couch', [['narrator', n ? 'The older dent has a cushion in it. Somebody\'s been sitting next to it.' : 'There\'s a stranger\'s casserole dish on the couch. It has the good seat.']], { key: 'fcouch' + n, solid: [25, 13], reach: [27, 18], tall: 28 }),
    { x: 204, y: 124, art: 'table', solid: [12, 8], reach: [17, 17], tall: 22, talk: () => say('narrator', f.fiver ? ['The bowl. Your keys. Under the keys, the money, give or take a leaf.', 'So that\'s how it gets in there.'] : 'The bowl for keys. Battery, Band-Aid, a folded five. Nobody\'s moved them.') },
    look(28, 150, 'plant', [['narrator', '{sis}\'s fern has a little card in it. "SORRY FOR YOUR LOSS", it says. _"To the fern."_']], { key: 'fplant', solid: [7, 6] }),
    n ? { x: 176, y: 104, art: 'folk', arg: 'mom:sit', who: 'mom', solid: [7, 6], reach: [16, 18], tall: 34, talk: () => say('narrator', ['You put your hoodie around her shoulders. She doesn\'t wake up.', 'She says, "Did you lock the..." and you say, "Yeah."']) } : person('mom', 180, 96, momTalk, { star: (q) => !q.list || (errands(q) === 3 && !q.dusk) || (q.dusk && !q.supper), talkIn: 1 }),
    n ? null : person('dad', 60, 104, dadTalk), n ? null : person('rena', 100, 82, renaTalk), n ? null : f.dusk ? null : { x: 64, y: 134, art: 'boxes', arg: 'KEEP', solid: [13, 8] },
    n && f.tv ? null : sisEnt(f, n), urnAt(f),
    f.dusk ? { x: 26, y: 100, art: 'casseroles', solid: [9, 5] } : null, h === 'day' && how('chair') ? again('chair', 226, 104, { art: 'foe-chair', scale: 0.36, reach: [16, 18], ok: [['narrator', ['It\'s the chair from the shed. It\'s come up to the house to be counted. There\'s a bit of blue tape on its back that says 32.', 'It\'s standing on all four legs, with a lot of concentration.']], ['me', ':happy:Look at you.']], more: [['narrator', 'It creaks, in a dignified way. Dad\'s promised it a good spot.']], cross: [['narrator', ['It\'s the chair from the shed, with a stick for a leg. Somebody\'s written 32 on it. Then a question mark.', 'It leans away from you, a bit. It hasn\'t got a lot of lean left.']]], after: [['narrator', ['You find the good glue. You hold the leg on for as long as it says on the tube.', 'You rub out the question mark.']]] }) : null,
    f.dusk && !n ? look(226, 100, 'casseroles', [['narrator', 'Overflow casseroles.']], { key: 'fover', solid: [9, 5] }) : null,
    { x: 84, y: 50, art: 'backdoor', arg: n && f.tv ? 'lit' : '', mark: () => n && f.tv ? 'star' : null, reach: [12, 18], tall: 40, light: n && f.tv ? [26, '#ffd98a', 0, -4] : null, talk: () => den(W, f, n) },
    f.den === 'help' ? { x: 60, y: 62, art: 'boxes', arg: 'KEEP', solid: [13, 7] } : null,
    { x: 128, y: 177, art: 'door' }, { x: 160, y: 176, w: 0, draw(c) { if (!f.porchBulb) return; c.fillStyle = '#fff6c8'; c.strokeStyle = INK; c.lineWidth = 0.8; c.beginPath(); c.ellipse(140, 178, 2.6, 3.2, 0, 0, 7); c.fill(); c.stroke(); }, light: f.porchBulb ? [110, '#ffcf73', -20, -10] : null },
    { x: 128, y: 414, touch: [96, 394, 160, 416], onTouch: async (w) => {
      if (n) { w.p.y = 384; await say('me', ':soft:No. I\'m in for the night.'); return; }
      if (!f.list || (f.dusk && !f.supper)) { w.p.y = 384; await say('narrator', 'Mom hasn\'t said what she wants yet. She\'s been working up to it.'); return; }
      await w.goto('fside', 'home');
    } },
  ]; },
  onEnter(W) { const f = F(); if (!f.morning) { f.morning = true; W.run(morning); } else if (f.night2 && !f.nightIn) { f.nightIn = true; W.run(nightHome); } },
});
const sisEnt = (f, n) => n ? { x: 104, y: 92, art: 'sis', shadow: 6, solid: [6, 5], reach: [16, 16], mark: () => 'new', talk: async () => { await say('sis', [':soft:I\'m not up. I\'m just down here.', 'Mom fell asleep, so I\'m on watch.', ':worry:The TV\'s doing the thing again. But it\'s _nice_ this time. I think it wants to show us something.']); } }
  : (() => { const e = person('mom', 0, 0, sisTalk); return { ...e, x: 156, y: 134, art: 'sis', arg: '', who: 'sis', shadow: 6, tall: 34, solid: [6, 5], mark: () => { const k = 'sis-' + hour(F()), m = F().met2?.[k] || 0, l = sisTalk[hour(F())]; return !m ? 'new' : m < l.length ? 'more' : 'done'; }, talk: async (W) => { const m = (F().met2 ||= {}), k = 'sis-' + hour(F()), l = sisTalk[hour(F())], i = m[k] || 0; m[k] = i + 1; for (const [w, x] of l[Math.min(i, l.length - 1)]) await say(w, x); W.refresh(); } }; })();
/** Mom's story beats come before her small talk. */
export function wireMom(room) { const ents = room.ents; room.ents = (f, W) => ents(f, W).map((e) => { if (e?.who !== 'mom' || f.night2) return e; const t = e.talk; return { ...e, talk: async (w) => !f.list ? getList(w, f) : errands(f) === 3 && !f.dusk ? backHome(w, f) : f.dusk && !f.supper ? supper(w, f) : t(w) }; }); return room; }
async function tvOn(W, f) {
  if (f.tv) return say('narrator', 'It\'s off. It says goodnight in its own way, which is by being off.');
  await say('narrator', 'It\'s channel eleven. Wickett\'s own. They closed the studio when you were six.'); await say('sis', [':soft:It\'s just being on. It doesn\'t want anything.', 'You have to sit close. I\'ll hold your sleeve.']);
  const a = await choose([{ id: 'in', label: 'Sit close', sub: 'Just until Mom wakes up', color: '#ffd66e' }, { id: 'no', label: 'In a minute', color: '#b9b2d6' }], cols); if (a !== 'in') return; goQuiet(0.8); await wait(0.6); await W.goto('channel', 'in');
}
async function den(W, f, n) {
  if (!n) return say('narrator', f.den === 'wait' ? ['The back room. The door\'s shut. Rena has moved her boxes to the hall.'] : ['The back room. You put your hand on the door.', 'It isn\'t locked. It just sticks.']);
  if (!f.tv) return say('narrator', 'There\'s a radio on in there. Very low. _You\'ll check in a minute._');
  await say('narrator', ['There\'s a radio on in there. Very low, between stations.', 'You put your shoulder to the door, up near the top where it sticks. He showed you that.']);
  const back = await radio(); if (!back) return; await W.goto('past', 'home');
}

/* ---------- The side street, by day ---------- */
const lampLines = { ok: [['narrator', 'The streetlamp by the hydrant. It\'s asleep. It moves over a little, to give you room.']], cross: [['narrator', ['The streetlamp by the hydrant. It\'s dark, and it leans.', 'There\'s still a bit of glass in the grass.']]], after: [['narrator', ['You pick the glass up, all of it, and put it in the bag Mom gave you for the change.', 'The lamp doesn\'t come on. But it straightens up some.']]] };
const lampTalk = (W, f) => { const m = how('lamp') || f.was.lamp; return f.dusk && m !== 'fight' ? say('narrator', ['The lamp comes on a second before all the others. Then it leans out, and lights the sidewalk in front of you.', 'You take a step. So does the light. It sees you as far as the next one.']) : again('lamp', 0, 0, lampLines).talk(W); };
export const makeSide = (street) => ({
  name: (f) => (f.dusk ? 'Alder Street, Dusk' : 'Alder Street'), task: today, w: 16, h: 46, music: 'town', outside: '#17141f', ambient: ['#fff6e6', '#efe3d6'], sky, air: 'leaves',
  spawns: { home: [128, 684, 'up'], main: [128, 116, 'down'] }, solid: (x, y, f) => (x < 3 || x > 12 || y < 5),
  paint: paintSide,
  ents: (f, W) => [
    ...[[14, 716, 'a'], [243, 690, 'b'], [14, 604, 'c'], [243, 582, 'd'], [14, 492, 'b'], [243, 468, 'a'], [14, 350, 'd'], [243, 330, 'c'], [14, 220, 'a'], [243, 200, 'b']].map(([x, y, arg]) => ({ x, y, art: 'house', arg, light: f.dusk ? [38, '#ffcf73', 0, -28] : null })),
    { x: 26, y: 400, art: 'tree' }, { x: 232, y: 266, art: 'tree' }, { x: 24, y: 134, art: 'tree' },
    { x: 84, y: 556, art: 'streetlamp', arg: how('lamp') === 'fight' ? 'off' : how('lamp') === 'sorry' && !f.dusk ? 'off' : 'nap', rot: how('lamp') === 'fight' ? -0.18 : 0, solid: [4, 4], reach: [14, 16], tall: 54, light: how('lamp') !== 'fight' ? [90, '#ffbf5e', 0, -46] : null, talk: (w) => lampTalk(w, f) },
    look(174, 420, 'boxes', [['narrator', 'A cardboard box by the blue door, where the laundry basket used to be. "GONE TO WORK," it says on the flap. "BACK AT 5."']], { key: 'fbasket', arg: 'WASH', solid: [10, 6], tall: 22 }),
    person('dot', 72, 634, { day: [
      [['dot', [f.was.gladys ? ':happy:Good morning, honey! Four flamingos! All present! Look at them!' : ':soft:Good morning, honey. Three flamingos. I count them now. It\'s something to do.', ':soft:You\'re off to town? Good. They\'ll all want to see you. Let them. It\'s more for them than for you.']]],
      [['me', 'Mrs. Dot? I\'m sort of collecting things. About him.'], ['dot', [':soft:Are you. Well.', 'I had the flu in March. Flat on my back. A foot of snow, and when I got up, my driveway was clear to the road.', ':happy:I said, "Walt, was that you?" He said, "Must have been the wind." Well! The wind wears galoshes with _square toes._']], ['me', ':worry:...Walt?'], ['dot', [':soft:Walt. Walter. That\'s his name, sweetheart.', '_...What did you think it was?_']], ['narrator', 'You knew that. You\'ve seen it on envelopes.', 'You try it, in your head. It sounds like somebody who\'d have a brother.'], async () => { F().walt = true; await card('dot'); }],
      [['dot', ':soft:Tell Bev I said hello. Tell her I said it _nicely._']]],
    dusk: [[['dot', [':soft:I was out here at four with the shovel, and there isn\'t any snow yet.', ':soft:I just thought I\'d know where it was.']]], [['dot', ':soft:I\'ll listen for your door.']]] }, { art: 'dot', arg: '', tall: 36 }),
    ...[54, 40, 56].map((x, i) => ({ x, y: [642, 632, 622][i], art: 'flamingo', flip: i === 1 })), f.was.gladys ? { x: 86, y: 646, art: 'flamingo', flip: true } : null,
    person('gerald', 184, 300, { day: [
      [['gerald', [':worry:{me}? Is that you? Sorry. I\'m on days now. It\'s very... _bright,_ isn\'t it?', 'I\'ve walked this street forty years and I had no idea that house was green.']]],
      [['me', 'Did you know him? Walt?'], ['gerald', [':happy:Know him! I\'ve got a bad knee, see. And your place has the steps.', 'He was at the box. Every night, eleven-fifteen, coat over his pajamas. "Just getting some air, Gerald."', ':soft:Forty years. It took me about thirty to work out he hadn\'t needed the air.']], async () => { F().walt = true; await card('gerald'); }],
      [['gerald', ':soft:There\'s dogs, in the daytime. Nobody warned me. They\'re _lovely._']]],
    dusk: [[['gerald', [':happy:Ah! There we go! Now I can see!', ':soft:I clocked off at four. I thought I\'d just... stay out till it\'s right.']]], [['gerald', ':soft:Evening, {me}. Feels better, that. "Evening."']]] }, { art: 'gerald', arg: '', tall: 36 }),
    look(68, 212, 'mailbox', [['narrator', 'The Alder Street mailbox. The hinge doesn\'t squeak. It\'s Friday.', '_It was fixed on a Wednesday._ You\'ve started noticing hinges.']], { key: 'fmail', solid: [5, 4] }),
    look(182, 134, 'newsbox', [['narrator', 'THE WICKETT LANTERN. Yesterday\'s. "SIGN TO COME DOWN MONDAY. Works lettering \'a hazard\', says man with ladder."']], { key: 'fnews', solid: [7, 5], tall: 26, re: [['narrator', 'Page six has a small square with a black line around it, and a photo.', 'It\'s from about 1970. He\'s _squinting._ You close the paper. _You open it again and take the page._']] }),
    { x: 128, y: 80, touch: [64, 76, 192, 99], onTouch: (w) => w.goto('main', 'west') }, { x: 128, y: 750, touch: [48, 700, 208, 740], onTouch: (w) => w.goto('fhome', 'street') },
  ],
});
