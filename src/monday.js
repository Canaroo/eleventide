// Monday: everybody goes home, there's something in a locker, and at four o'clock the sign comes down.
// And then Tuesday morning's street, with nobody gathered in it.
import { put, INK } from './gfx.js';
import { say, wait, choose } from './ui.js';
import { game, goQuiet, transition, applySettings, how } from './core.js';
import { sfx, play, humTune } from './audio.js';
import { startBattle } from './battle.js';
import { plate } from './plates.js';
import { hour, carrySunday, maxHpFor } from './rules.js';
import { look, again, seat } from './roomkit.js';
import { person } from './town.js';
import { sky, daylight } from './friday.js';
import { T, opened } from './saturday.js';
import { schoolDay, sunTask } from './sunday.js';
import { paintMain, marquee, lamps, MW, dx, lakeRoom } from './wickett.js';
import { paintPool } from './friday-art.js';

const cols = { cols: 2, cancel: true }, F = () => game.state.flags;
const rough = (id) => ['fight', 'sorry'].includes(how(id));
export const monTask = (f) => f.dusk ? 'The couch' : !f.goodbye ? 'Everybody\'s going home' : !f.calls ? f.poolAsk ? 'The deep end' : 'Marcus is outside' : 'Four o\'clock, at the lake';
/** Called when Sunday's dishes are done. */
export async function startMonday(W) {
  const f = F(); game.settings.echo.mon = carrySunday(game.state); applySettings();
  await transition(() => { f.mon = true; f.met2 = {}; f.went = {}; game.state.hp = maxHpFor(game.state.level); W.load('mhome', 'stairs'); play('relatives'); W.checkpoint('mhome', 'stairs'); }); W.arrive();
}

/* ---------- Monday, in the house ---------- */
async function morning() { await wait(0.7);
  await say('narrator', ['Monday.', 'There are suitcases on the stairs. There\'s a line for the bathroom, and it goes past the toaster.', 'Somebody\'s made sandwiches for the road. Somebody else has made sandwiches for the road.']);
  await say('mom', ':soft:You don\'t have to go in till tomorrow. I called. They said, "Whenever."');
}
async function goodbye(W) {
  const f = F(), r = await startBattle('goodbye'); if (r === 'retreat') { W.p.y = 128; W.resetTrail(); return; } f.goodbye = r; W.checkpoint(); W.refresh();
  play('page'); await say('narrator', ['The cars go one at a time. Everybody honks at the corner, as if the corner had asked.', 'Uncle Ray\'s is last. He\'s got the window down. "IT\'S STILL WET!" he shouts, at the whole street.']); if (f.was.snap && !f.wetBack) { f.wetBack = true; await say('me', ':happy:IT\'S STILL WET!'); }
  await wait(0.6); await say('narrator', ['And there\'s the house. You can hear which clock is which.', 'There\'s one bag of road sandwiches left on the stairs. Everybody thought it was everybody else\'s. You eat one.']); game.state.hp = maxHpFor(game.state.level); game.state.items.parcel = (game.state.items.parcel || 0) + 1; sfx('heal'); play('still');
}
const book = () => look(204, 124, 'table', [['narrator', ['The guest book\'s on the table. Halvorsen\'s sent it home in a box with tissue paper.', '_Sorry. Sorry. So sorry. Sorry for your loss. Sorry. Thinking of you. Sorry._', 'And then on page six, in very neat pen: _"One jacket, let down at the cuff. PAID. E. Okafor."_']]], { key: 'mbook', solid: [12, 8], reach: [17, 17], tall: 26,
  re: [['narrator', [how('book') === 'fight' ? 'It opens itself, a bit warily, at the page with your name on.' : 'It opens itself at the page with your name on. It\'s been wanting to show you.', 'Somebody\'s written in the space next to it. There isn\'t a name. "NICE HANDWRITING."', 'It isn\'t his. He\'d have put REGARDS. You check it for ages, though.']]] });
export const makeMonHome = (home) => ({
  under: daylight,
  name: (f) => f.dusk ? 'Home, 6 PM' : 'Home, Monday', task: monTask, w: 16, h: 26, music: 'relatives', outside: '#17141f', ambient: ['#fff6e6', '#efe3d6'], sky, spawns: { stairs: [150, 88, 'down'], street: [128, 370, 'up'], couch: [128, 136, 'up'] }, lights: [[128, 70, 110, '#ffd9a0'], [128, 190, 74, '#ffc266']], solid: home.solid, paint: home.paint,
  ents: (f, W) => { const here = !f.goodbye, d = f.dusk; return [
    look(128, 60, 'tv', [['narrator', here ? 'Somebody\'s nephew is watching it with the sound off, out of habit. It isn\'t on.' : 'It\'s off.']], { key: 'mtv' + here, arg: 'off', solid: [14, 9], reach: [16, 16] }),
    look(40, 56, 'shelf', [['narrator', 'Behind the encyclopedias there\'s a granola bar, and a napkin with a phone number on it. "RAY. ANY TIME. (NOT 5AM)"']], { key: 'mshelf', solid: [15, 8], reach: [17, 18], tall: 60 }),
    look(212, 58, 'fridge', [['narrator', ['Mom\'s cleared out the casseroles. The seventh one\'s gone in the freezer, for later.', '{sis} did the label. "tuna (Margie). EMERGENCYS."']]], { key: 'mfridge', solid: [11, 9], tall: 46, re: [['narrator', how('casserole') === 'fight' ? 'You open the freezer. "I\'m fine," says the casserole. "It\'s nice in here. It\'s nice and quiet."' : 'You open the freezer. It\'s asleep already. It\'s got peas in for a pillow.']] }),
    look(193, 52, 'photo', [['narrator', 'The nail, and a clean square on the wall. The photo\'s still in Dad\'s car, in a box marked SUNDAY.']], { key: 'mphoto', draw() {}, reach: [10, 16], tall: 26 }),
    look(88, 146, 'coatrack', [['narrator', here ? 'The coats are going down one by one, like a clock.' : 'Four coats. And a hanger, going back and forth.']], { key: 'mrack' + here, solid: [5, 4], reach: [15, 15], tall: 44 }),
    d ? { x: 128, y: 112, art: 'couch', solid: [25, 13], reach: [27, 18], tall: 28 } : look(128, 112, 'couch', [['narrator', here ? 'There\'s a suitcase in the older dent. It\'s got its seat belt on.' : 'You could lie down on it. You could lie down on _all_ of it.']], { key: 'mcouch' + here, solid: [25, 13], reach: [27, 18], tall: 28 }), book(),
    look(28, 150, 'plant', [['narrator', 'The fern\'s still got its bow tie on. It\'s been a long weekend for the fern.']], { key: 'mplant', solid: [7, 6] }),
    { x: 84, y: 50, art: 'backdoor', arg: '', reach: [12, 18], tall: 40, talk: () => say('narrator', here ? 'You hear somebody on the other side of the back room door. *Thump.* "It\'s stuck!" *Thump.* "You have to SHOVE it!" shouts everyone.' : 'The back room door. Nine people learned how to open it this weekend. It took them all a different way.') },
    d ? { x: 116, y: 121, art: 'folk', arg: 'mom:sit', who: 'mom', solid: [7, 6], reach: [20, 18], tall: 36, mark: () => 'star', talk: () => couch(W, f) } : person('mom', 180, 92, { day: here ? [[['mom', ['I\'ve said goodbye to your aunt four times. She keeps finding a different door.', ':soft:Go on and help. They won\'t leave unless somebody carries something.']]], [['mom', 'Somebody\'s taken my good scissors to Arizona. I can feel it.']]] : [[['mom', ['...', 'Do you hear that?', ':soft:Me neither.']], ['mom', 'I\'m going to stand here a minute and not make anybody a sandwich.']], [['mom', 'They\'re doing the sign at four. Your dad said we should all walk down. Everybody\'s walking down.']]] }),
    d ? { x: 160, y: 140, art: 'sis', shadow: 6, solid: [6, 5], reach: [15, 15], tall: 34, talk: () => say('sis', ['I got the L. It was the loose one.', 'It\'s in my room. It doesn\'t fit in my room.']) } : { x: 178, y: 128, art: 'sis', who: 'sis', shadow: 6, solid: [6, 5], reach: [15, 15], tall: 34, mark: () => f.seen?.['msis' + here] ? 'done' : 'new', talk: async () => { (f.seen ||= {})['msis' + here] = 1; await T(here ? ['sis', ['Tess taught me a card game where you just hit the table.', ':worry:They\'re taking the good noise with them.']] : ['sis', ['I went in every room. There\'s just us in them.', 'I shouted in the bathroom. It was _fine._']]); } },
    person('dad', 40, 104, { day: here ? [[['dad', ['Forty-four chairs, back to the Elks. Then nine to the school. Then these two aren\'t anybody\'s. Nobody knows who these are.', 'I might just drive around until a chair says something.']]]] : [[['dad', [':worry:I\'m one short. I counted at the Elks and I\'m one short.', 'I\'m not looking very hard.']]]] }),
    here ? { ...person('ray', 62, 128, { day: [[]] }), mark: () => f.seen?.mray ? 'done' : 'new', talk: () => ray(W, f) } : null,
    here ? person('rena', 92, 92, { day: [[['rena', [':happy:I\'ve left you all my boxes! Flat! They\'re very good boxes!', 'And there\'s soup. And there\'s a list of the soup.']], ['me', 'Thanks, Aunt Rena.'], ['rena', [':sad:Oh, come here. No. Don\'t. I\'ll be on the road and I won\'t be able to see it.']]], [['rena', 'Go carry something, hon. Not that. That\'s Gladys.']]] }) : null,
    here ? person('tess', 196, 156, { day: [[['tess', ['My dad\'s been saying "well" since eight.', 'I\'ve been sitting in the car. I got out to see if we\'d left.']], ['me', 'Have you?'], ['tess', 'I honestly couldn\'t tell you.']], [['tess', 'If your cat\'s in my bag, he\'s mine now. Those are the rules.']]] }, { solid: [6, 5] }) : null,
    d ? null : { x: 108, y: 122, art: 'folk', arg: 'glads:sit', who: 'glads', solid: [7, 6], reach: [18, 18], tall: 34, mark: () => f.seen?.mglads ? 'done' : 'new', talk: async () => { (f.seen ||= {}).mglads = 1; await say('glads', here ? ['I\'m not till Wednesday. I\'m staying put. If I stand up, somebody will hug me.'] : ['Well, that\'s better. Put the radio on, would you? Low.', 'I don\'t want to hear it. I just want it to be on.']); } },
    here ? { x: 128, y: 166, z: 179, art: 'foe-goodbye', scale: 0.5, shadow: 12, mark: () => 'star', reach: [22, 24], tall: 50, touch: [100, 143, 150, 170], onTouch: goodbye, talk: goodbye } : null,
    { x: 128, y: 177, art: 'door' }, { x: 160, y: 176, draw(c) { c.fillStyle = '#fff6c8'; c.strokeStyle = INK; c.lineWidth = 0.8; c.beginPath(); c.ellipse(140, 178, 2.6, 3.2, 0, 0, 7); c.fill(); c.stroke(); }, light: [70, '#ffcf73', -20, -10] },
    { x: 128, y: 414, touch: [96, 394, 160, 416], onTouch: async (w) => { if (f.goodbye && !d) return w.goto('mside', 'home'); w.p.y = 384; await say(d ? 'me' : 'narrator', d ? ':soft:No. I\'m in.' : 'There\'s a car blocking the car that\'s blocking the car. Somebody has to go first.'); } },
  ]; },
  onEnter(W) { const f = F(); if (!f.monIn) { f.monIn = true; W.run(morning); } },
});
async function ray(W, f) {
  const s = (f.seen ||= {}), n = (s.mray = (s.mray || 0) + 1); if (n > 1) return say('ray', 'Is it six hours? It feels like six hours and I\'m still in the house.');
  await T(['ray', ['Hey, bud. I washed your sock. That kid gave me the other one.']], ['narrator', 'It\'s the pink one and the blue one, rolled up in a ball. They\'re holding on pretty tight.']); f.socksHome = true;
  if (!f.was.snap) return say('ray', 'You look after your mom. No, wait, don\'t. She hates that.');
  await T(['me', ':worry:Uncle Ray? On Saturday...'], ['ray', ['Nah.', 'It was a dumb peg. I saw it was the only one with nothing on it, and I thought, well, there\'s a bit of luck.', '...', 'It\'s a big coat.']], ['me', 'It\'s a really big coat.']);
}
/** The evening. Nobody turns the light on for a while. */
async function couch(W, f) {
  await say('mom', ['I\'m sitting down. Look at me go.']); Object.assign(W.p, { x: 144, y: 121, dir: 'down' }); W.seat = { t: -999 }; play('page');
  await T(['me', 'I got my phone back. It was in my locker.'], ['mom', ['...', ':worry:Oh, honey. I was going to get to that first.']], ['me', ['You rang eleven times.']], ['mom', 'I know. I was counting.']); await wait(0.8);
  await say('me', ':sad:I was swimming.'); await wait(1.2); await say('mom', ':soft:I know you were.'); await wait(1.4);
  await T(['mom', 'What was your time?'], ['me', 'What?'], ['mom', 'Tuesday. What was your time?']); await wait(0.8); await T(['me', ['...', 'Fifty-nine one.']], ['mom', [':soft:That\'s _fast._']]);
  await say('narrator', ['She gets up, and she gets the pen, and she goes back to last Tuesday on the calendar.', 'There\'s a blue cross in it. She writes it next to the cross. _59.1._']); await wait(0.6); opened();
  await transition(() => { W.seat = null; f.dusk = false; f.tue = true; f.met2 = {}; f.went = {}; W.load('thome', 'stairs'); play('still'); W.checkpoint('thome', 'stairs'); }); W.arrive();
}

/* ---------- Alder Street, Monday ---------- */
const HOUSES = [[14, 716, 'a'], [243, 690, 'b'], [14, 604, 'c'], [243, 582, 'd'], [14, 492, 'b'], [243, 468, 'a'], [14, 350, 'd'], [243, 330, 'c'], [14, 220, 'a'], [243, 200, 'b']].map(([x, y, arg]) => ({ x, y, art: 'house', arg }));
const TREES = [{ x: 26, y: 400, art: 'tree' }, { x: 232, y: 266, art: 'tree' }, { x: 24, y: 134, art: 'tree' }];
const flock = (f) => [...[60, 46, 84].map((x, i) => ({ x, y: [646, 628, 616][i], art: 'flamingo', flip: i === 1 })), f.was.gladys ? { x: 96, y: 642, art: 'flamingo', flip: true } : null];
export const makeMonSide = (side) => ({ ...side, name: 'Alder Street, Monday', task: monTask, music: 'town', spawns: { home: [128, 684, 'up'], main: [128, 116, 'down'] }, onEnter: undefined,
  ents: (f, W) => [...HOUSES, ...TREES, ...flock(f),
    { x: 84, y: 556, art: 'streetlamp', arg: 'nap', solid: [4, 4], reach: [14, 16], tall: 54, talk: () => say('narrator', rough('lamp') ? ['There\'s a new bulb in the streetlamp. The county came at eight.', 'It opens one eye. It looks at you, and then at your hands. Then it goes back to sleep.'] : 'The streetlamp\'s asleep. There\'s a note taped to it, at about flamingo height. "4:00. LAKE. WAKE ME."') },
    !f.calls ? { ...person('marcus', 150, 566, { day: [[]] }), mark: () => 'star', talk: () => lockers(W, f) } : null,
    person('dot', 72, 634, { day: [[['dot', ['They\'ve all gone, haven\'t they? I counted the cars.', 'I\'ve made a lasagna. I know. I _know._ My hands just did it.']]], [['dot', 'I\'ll be down at four. I\'m bringing my own chair. Don\'t tell your father, he\'ll count it.']]] }, { art: 'dot', arg: '', tall: 36 }),
    person('gerald', 184, 300, { day: [[['gerald', ['Morning! Bills, mostly. Isn\'t it nice? Look. A _coupon._', 'That\'s the first thing all week that hasn\'t had a flower on the front.']]], [['gerald', 'I\'ve asked to go back on nights. They said, "But Gerald, you\'ve got such a nice tan."']]] }, { art: 'gerald', arg: '', tall: 36 }),
    look(68, 212, 'mailbox', [['narrator', 'The mailbox. The oil\'s still on top. Somebody\'s used a bit.']], { key: 'mmail', solid: [5, 4] }),
    { x: 128, y: 80, touch: [64, 76, 192, 99], onTouch: (w) => w.goto('mmain', 'west') }, { x: 128, y: 750, touch: [48, 700, 208, 740], onTouch: (w) => w.goto('mhome', 'street') },
  ].filter(Boolean) });
async function lockers(W, f) {
  if (!f.poolAsk) { f.poolAsk = true; if (f.with === 'marcus') await T(['marcus', ['Dude. Coach says we\'ve gotta clear the lockers. They\'re painting the pool. It\'s going to be blue.', ':worry:So they just took everybody\'s stuff out and put it in the deep end. And yours is, um.', 'Yours is _ringing._']]);
    else await T(['marcus', ['Hey. So, Coach sent me. He wants the lockers cleared. They\'re painting.', 'They put everybody\'s stuff in the deep end. Yours is kind of...', '...ringing. I didn\'t touch it.']]); }
  const a = await choose([{ id: 'go', label: 'Okay', sub: 'The school pool', color: '#ffd66e' }, { id: 'no', label: 'In a bit', color: '#b9b2d6' }], cols); if (a === 'go') await W.goto('mpool', 'in'); else await say('marcus', 'Cool. I\'ll be here. I\'ve got, like, nothing on till four.');
}

/* ---------- The pool ---------- */
const stretch = (id, y, fence, fn) => ({ x: 0, y, update(e, dt, W) { const d = (F().walked3 ||= {}); if (d[id] || W.busy || W.talkOn || game.trans || W.p.y < y) return; d[id] = true; W.talkOn = id; W.fence = fence; fn(W, F()).then(() => { W.talkOn = null; W.fence = 0; W.checkpoint('mpool', 'in'); }); } });
const talk2 = async (W, list) => { for (const [w, t] of list) await W.says(w === 'me' ? 'boy' : 'marcus', t); };
const mpool = { name: 'School Pool, Drained', w: 16, h: 44, task: monTask, music: 'evening', ambient: ['#e6e2ea', '#cfd6da'], outside: '#17141f', air: 'dust', pal: 'marcus', pace: 0.66, spawns: { in: [128, 84, 'down'] }, solid: (x, y) => x < 3 || x > 12 || y < 3 || y > 42, paint: paintPool,
  ents: (f, W) => [
    ...[30, 56, 200, 226].map((x) => ({ x, y: 132, art: 'locker' })), look(200, 134, 'locker', [['narrator', 'Your locker. It\'s empty. There\'s a strip of blue tape on the inside of the door, very straight, holding nothing up.']], { key: 'mlocker', solid: [11, 5], tall: 42 }),
    stretch('one', 160, 300, async (W2, f2) => {
      if (f2.with === 'marcus') { await talk2(W2, [['x', 'I told my dad about the top row. The stopwatch and everything.'], ['x', 'He\'s coming Thursday. He says.'], ['me', 'Do you want me to look up and check?'], ['x', 'Nah.'], ['x', '...Yeah.']]); return; }
      await talk2(W2, [['x', 'Okay so.'], ['x', 'I waited for you a bit, Friday. I had two bags of chips.'], ['x', 'I ate both the bags of chips.']]);
      const a = await W2.ask([{ id: 'sorry', text: 'I should\'ve come.' }, { id: 'true', text: 'I didn\'t want to be cheered up.' }]);
      if (a === 'sorry') await talk2(W2, [['me', 'I should\'ve come.'], ['x', 'It\'s cool.'], ['x', 'It wasn\'t, like, SUPER cool. But it\'s cool.']]); else if (a) await talk2(W2, [['me', 'I didn\'t want to be cheered up.'], ['x', '...Is that what I do?'], ['me', 'You did a walrus, Marcus.'], ['x', 'It was a GOOD walrus.'], ['x', 'I could\'ve not done the walrus.']]); else await talk2(W2, [['x', 'Anyway. That\'s it. That was the whole thing.']]);
      if (a) { opened(0.5); f2.marcusOk = true; }
    }),
    stretch('two', 360, 560, async (W2) => { await talk2(W2, [['me', 'It should\'ve run out by now.'], ['x', 'What?'], ['me', 'My phone. It\'s been in there since Tuesday.'], ['x', 'Yeah, it\'s not plugged in. I looked.'], ['x', 'I didn\'t love it.']]); }),
    ...(f.calls ? [] : [{ x: 82, y: 616, art: 'boxes', arg: 'LOST', solid: [13, 8] }, { x: 176, y: 610, art: 'boxes', arg: 'CAPS', solid: [13, 8] }, { x: 128, y: 640, art: 'foe-calls', scale: 0.5, shadow: 12, light: [60, '#c4d2ea', 0, -24], mark: () => 'star', reach: [24, 24], tall: 54, touch: [44, 612, 212, 650], onTouch: calls, talk: calls }]),
  ],
  onEnter(W) { const f = F(); if (f.calls && !f.heardIt) W.run(() => message(W, f)); } };
async function calls(W) { const f = F(), r = await startBattle('calls'); if (r === 'retreat') { W.p.y = 570; W.resetTrail(); return; } f.calls = r; W.checkpoint(); W.refresh(); await message(W, f); }
async function message(W, f) {
  play(null); await say('marcus', 'Do you want me to go stand over there?'); const a = await choose([{ id: 'stay', label: 'Stay', color: '#ffd66e' }, { id: 'over', label: 'Over there', sub: 'Not far', color: '#8fd0f0' }], { cols: 2 });
  await say(a === 'stay' ? 'narrator' : 'marcus', a === 'stay' ? 'He sits down on the tiles. He looks at the drain as if it\'s about to do something.' : 'I\'ll be by the five-foot. I\'ll be reading the "no running".'); f.near2 = a;
  await say('narrator', ['One new message. Tuesday, 4:52.', 'You press it.']); await wait(1);
  await say('mom', ['Hi, sweetie. It\'s me.', '...', ':soft:Call me when you get this. It\'s, um. It\'s nothing to rush for. Just call me, sweetie.']); await wait(1.4);
  await say('narrator', 'She doesn\'t hang up. You can hear the kitchen clock. You can hear her put the phone down on the counter, the way she does, without pressing the button.'); await wait(0.9);
  await say('dad', '_Do you want me to go get him?_'); await wait(1); await say('mom', ['...', '_No._', '_No, he\'s at practice. Let him have practice._']); await wait(1.6);
  sfx('off'); await wait(1.4); await say('narrator', 'It\'s one minute and nine seconds long.'); await wait(1); opened();
  await say('narrator', a === 'stay' ? 'Marcus doesn\'t say anything. He pulls his sleeve down over his hand, and he holds it out, and you both look at it. You use it. It\'s a letter jacket. It isn\'t absorbent.' : 'After a while there\'s a very small noise from the five-foot end. *"echo,"* it says.');
  if (a !== 'stay') await say('me', ':soft:echo.'); play('evening'); await wait(0.4);
  await say('marcus', ['...', 'It\'s nearly four. Do you want to go see them take a sign down?']); f.heardIt = true; await W.goto('mmain', 'mid');
}

/* ---------- Main Street, Monday ---------- */
const shutter = (id, lines, re) => look(dx(id), 194, 'shut', lines, { key: 'mon-' + id, draw() {}, reach: [12, 18], tall: 44, re });
const street = { w: MW / 16, h: 26, outside: '#17141f', paint: paintMain('day'), solid: (x, y) => y < 12 || y > 24, sky, music: 'town', ambient: ['#fff6e6', '#efe3d6'], air: 'leaves', spawns: { west: [36, 206, 'right'], mid: [600, 230, 'right'], east: [872, 250, 'left'] } };
const CARS = [{ x: 180, y: 252, art: 'car2', arg: '#c98a94', solid: [28, 9] }, { x: 400, y: 284, art: 'car2', arg: '#8fae9a', flip: true, solid: [28, 9] }];
const TREES2 = [380, 640, 724, 470].map((x, i) => ({ x, y: [372, 380, 366, 384][i], art: 'tree' }));
const mmain = { ...street, name: 'Main Street, Monday', task: monTask,
  ents: (f, W) => [
    { x: 6, y: 250, touch: [0, 192, 18, 400], onTouch: (w) => w.goto('mside', 'main') },
    { x: 906, y: 250, touch: [892, 192, 912, 400], onTouch: async (w) => { if (f.calls) return w.goto('mlake', 'west'); w.p.x = 878; w.resetTrail(); await say('narrator', ['There are people going by with chairs already. It isn\'t till four.', 'You\'ve got something at the pool. Marcus is on Alder Street. He\'s pretending to look at a hedge.']); } },
    marquee('day', () => ['MONDAY', 'LOOK UP WHILE YOU CAN']), ...lamps(), ...CARS, ...TREES2,
    shutter('bev', [['narrator', '"BACK AT 5. GONE TO SEE THE SIGN." It\'s the back of Sunday\'s piece of paper.']]), shutter('okafor', [['narrator', '"CLOSED 3:30 TO 5. BRING A COAT."']]), shutter('pruitt', [['narrator', ['Pruitt Hardware. There\'s a chair missing out of the window display.', 'It\'s got a tag where the chair was. It says SOLD, and then that\'s crossed out, and it says ME.']]]),
    shutter('bank', [['narrator', 'The bank. Somebody\'s come and taken the "closed" sign away. Now it doesn\'t say anything.']]), shutter('regal', [['narrator', 'The Regal. COMING SOON. The one piece of popcorn is still there.']]), shutter('shoe', [['narrator', 'Ostrander Shoes. There\'s a postcard from Florida taped inside the glass. "SAVE ME A LETTER. O."']]), shutter('arcade', [['narrator', 'There\'s a chair in front of the door of The Filament. Somebody\'s stuck a note on it. "gone 2 lake. chair is locked"']]), shutter('dime', [['narrator', 'BACK IN TEN MINUTES. You check your phone. You\'ve got it, now. You could actually time it.']]),
    { x: 290, y: 372, art: 'bigbulb', solid: [18, 8], reach: [24, 22], tall: 60, talk: () => say('narrator', 'The biggest light bulb in the Midwest. The moth\'s still on it. Somebody\'s left a jar lid of water out, for the moth.') },
    person('bev', 108, 214, { day: [[['bev', ['I put a bit of paper on the jar. BULB, STOOL, BENCH. Everybody gets a check mark.', { bulb: 'Somebody\'s already put four checks on BULB. I know it\'s Wayne. It\'s in _pencil._', stool: 'Somebody\'s put a check on STOOL and then stood there blushing for ten minutes. I don\'t say who.', bus: 'Gerald says BENCH is a waste of money. He\'s said it three times. He keeps coming back to say it.' }[f.jar] || 'It\'s neck and neck.']], ['me', 'Which one are you doing?'], ['bev', 'Oh, honey. I\'m not deciding _today._']], [['bev', 'I went to pour his coffee this morning. I got as far as the cup.']]] }),
    f.with === 'june' || !f.calls ? person('june', 60, 236, { day: [[['june', ['She keeps introducing me. "This is June, she got in." I\'m _standing_ there. In the apron.']], ['me', 'Did you decide?'], ['june', ['No.', 'I made a list. The "stay" side\'s got more on it. The "go" side\'s only got one thing.']], ['me', 'What is it?'], ['june', 'The ocean.']], [['june', 'I\'m not deciding today, either. We\'re all not deciding.']]] }) : null,
    how('basket') ? again('basket', 274, 216, { arg: '', scale: 0.5, tall: 34, ok: [['narrator', ['The laundry basket\'s been promoted. It\'s got a new sticker. LOST PROPERTY.', 'It\'s got one glove, one glove, one glove, a scarf, and somebody\'s retainer.']], ...(f.socksHome ? [['narrator', 'You show it the two socks. It has to put everything down for a second.']] : [])], cross: [['narrator', 'The laundry basket\'s outside the cleaner\'s, on one good handle. LOST PROPERTY, it says. It turns so you\'re on the other side.']], after: [['narrator', ['You\'ve still got the bit of wicker. You get down on the sidewalk and thread it back in. It takes ages.', 'When you\'re done it gives you a glove. It isn\'t yours. It\'s a present.']]] }) : null,
    how('hand') ? again('hand', dx('bank') + 26, 214, { scale: 0.4, tall: 42, ok: [['narrator', 'The Handshake\'s on the bank door. A woman with a stroller goes "Oh! Thank you!" and it has to go and stand round the side for a minute.']], cross: [['narrator', 'The Handshake\'s on the bank door. It holds it open for you, but only as far as it has to.']], after: [['narrator', 'It gives you a thumbs up. It needs a run-up for it.']] }) : null,
    { x: 112, y: 352, art: 'bench', scale: 1.4, solid: [24, 5] },
    f.calls ? null : person('eds', 100, 354, { day: [[['eds', ['The kid\'s in school.', 'We\'ve left it. The gap.']], ['aed', 'It\'s drafty.'], ['eds', ':firm:It\'s _meant_ to be drafty, Ed.']], [['aed', 'Look at that.'], ['eds', 'I saw it, Ed.']]] }, { sit: 1, pose: 'sit' }), f.calls ? null : { x: 136, y: 354, art: 'folk', arg: 'aed:sit', who: 'aed', solid: [7, 6] },
    f.calls ? null : { x: 454, y: 214, art: 'ladder', solid: [6, 4] }, f.calls ? null : person('dell', 476, 216, { day: [[['dell', ['I\'ve only got so many letters, and they\'re about to have a whole lot going spare.', 'I asked Wayne. He said they\'re eleven feet tall. I said, "I\'ll make room."']]]] }),
    seat(520, 366, 'bench', ['Somebody goes past with a chair on their head. "Afternoon," says the chair.', 'You get your own phone out and look at it. It\'s got a crack in the corner. The background\'s a raccoon.', 'It\'s not a bad street, if you sit still in it.'], { key: 'mplaque' }),
  ].filter(Boolean) };

/* ---------- The lake, at four ---------- */
const crowd = (id, x, y, convo, o) => person(id, x, y, { day: convo }, o);
const mlake = lakeRoom('day', { name: 'The Lakefront, 4 PM', task: monTask, music: 'town', sky, ambient: ['#fff1dc', '#ecd9cc'], air: 'leaves', spawns: { west: [34, 236, 'right'], sign: [196, 246, 'left'] },
  ents: (f, W) => [
    { x: 4, y: 230, touch: [0, 192, 18, 300], onTouch: async (w) => { w.p.x = 34; w.resetTrail(); await say('sis', 'You can\'t go NOW. They\'ve got a _crane._'); } },
    { x: 78, y: 206, art: 'ladder', solid: [6, 4] }, { x: 208, y: 208, art: 'ladder', solid: [6, 4] },
    { ...crowd('wayne', 110, 222, [[]]), mark: () => 'star', talk: () => sign(W, f) },
    how('clock') ? again('clock', 150, 200, { scale: 0.36, tall: 44, ok: [['narrator', ['Through the gate, in the gatehouse, the Punch Clock\'s got its Sunday face on.', '"I THOUGHT I MIGHT STOP," it says. "AFTER. IF NOBODY MINDS. I\'VE GOT AS FAR AS I WANTED TO."']], ['me', ':soft:Nobody minds.']], cross: [['narrator', 'The Punch Clock\'s in the gatehouse, with its glass gone. It keeps its hands in.']], after: [['narrator', ['"HM," it says. "NOTED." It stamps something, and pushes it out under the gate.', 'It\'s a blank card. Under REASON, it says: _"First week."_']]] }) : null,
    { x: 256, y: 246, art: 'chair', solid: [7, 5] }, crowd('pruitt', 256, 250, [[['pruitt', ['I said I\'d bring a chair.', 'I had a whole speech. I was going to stand in front of the ladder and give it.']], ['me', 'What happened?'], ['pruitt', ['He held the door for me. Wayne. At the diner.', 'You can\'t stand in front of a fella\'s ladder after that.']]], [['pruitt', 'I\'m not getting up until I have to.']]], { sit: 1, pose: 'sit' }),
    how('chair') ? again('chair', 284, 246, { scale: 0.36, tall: 32, ok: [['narrator', 'So this is where Dad\'s last chair got to. It\'s next to Mr. Pruitt\'s. It\'s got a blanket.']], cross: [['narrator', 'So this is where Dad\'s last chair got to. It came on three legs and a stick. It\'s got a blanket.']], after: [['narrator', 'You sit down on the ground next to it, instead of on it. It creaks, and shuffles up.']] }) : null,
    crowd('eds', 178, 276, [[['eds', 'I was at the top when they put it up. 1961.'], ['aed', 'You were at the _bottom._ I was at the top.'], ['eds', ['...', 'Somebody was at the top, Ed.']]], [['aed', 'We\'re on the rope. Don\'t let us be on our own on the rope.']]]), { x: 200, y: 280, art: 'folk', arg: 'aed:up0', who: 'aed', solid: [7, 6] },
    crowd('dad', 66, 262, [[['dad', ['There were forty-four chairs at the Elks an hour ago. Look at this. They\'re all _here._', 'I\'m not even mad.']]]]), crowd('mom', 90, 290, [[['mom', ['He proposed to your grandmother under that sign. She said, "Walter, I can\'t hear you, it\'s buzzing."']], ['me', 'I thought he proposed to Miss Opal.'], ['mom', [':worry:_What?_']]], [['mom', '...When was this?']]]), { x: 116, y: 266, art: 'sis', who: 'sis', shadow: 6, solid: [6, 5], reach: [15, 15], tall: 34, mark: () => f.seen?.lsis ? 'done' : 'new', talk: () => { (f.seen ||= {}).lsis = 1; return say('sis', ['It says WICKETT AMP. The L\'s holding on with one screw.', 'I\'ve been talking to it.']); } },
    crowd('opal', 330, 244, [[['opal', ['I\'ve been looking at the back of that thing for sixty years. From the pier it says TTEKCIW.', 'It\'s going to be very strange, only having a sky.']]]]), crowd('bev', 232, 290, [[['bev', 'Coffee. Coffee. Who hasn\'t got coffee? _You_ can have half.']]]), crowd('okafor', 296, 292, [[['okafor', ['The day I came, I got off the bus at night, and I could read one word. I thought, well. At least it has a _name._']]]]), crowd('dell', 356, 274, [[['dell', [':happy:I\'ve bagged the E. I\'ve got it in writing.', 'I don\'t know where I\'m going to _put_ it. It\'s bigger than my house.']]]]),
    crowd('gerald', 382, 246, [[['gerald', 'I\'m on the clock, strictly speaking. I\'ve got a letter for it. "Works Sign, Lake Road." It\'s from the county. I didn\'t like to not deliver it.']]], { art: 'gerald', arg: '', tall: 36 }), crowd('dot', 40, 288, [[['dot', 'I\'ve brought Gladys. The other Gladys. She can see over people.']]], { art: 'dot', arg: '', tall: 36 }),
    crowd('margie', 326, 296, [[['margie', ['Is this the line? Is there a line? I brought a dish.', ':worry:I don\'t know what I thought people were going to do with a _dish._']]]]), crowd('pim', 146, 292, [[['pim', [':firm:I want the K.', 'It\'s the best one for climbing on. I checked in the alphabet.']]]]),
    crowd('marcus', 424, 262, [[['marcus', f.marcusOk || f.with === 'marcus' ? 'I\'m going to yell "TIMBER". Is that okay? I feel like somebody should.' : 'I\'m just gonna hang back here. It\'s a good view. It\'s fine.']]]), crowd('theo', 456, 246, [[['theo', ['I brought a tape recorder. I\'m getting the hum.', 'It\'s B flat. It\'s been B flat the whole time.']]]]), crowd('june', 392, 296, [[['june', ['If I go, I won\'t be able to find it from the bus. That\'s how you know you\'re home, from the bus.', 'I\'m putting that on the "stay" side.']]]]),
    { x: 540, y: 250, art: 'shelter', arg: 'on', solid: [24, 6], light: [60, '#ffe2a0', 0, -26], reach: [28, 20], tall: 50, talk: () => say('narrator', how('bus') === 'fight' ? 'There\'s a bus parked down there with one headlight. The driver\'s got a newspaper up. You can\'t see a driver.' : 'There\'s a bus parked down there. Nobody mentions it. A lady gives it a sandwich.') },
    { x: 472, y: 296, art: 'rowboat', arg: '#a8553f', rot: 0.06, solid: [22, 8] }, { x: 340, y: 176, art: 'tree' }, { x: 420, y: 168, art: 'tree' }, { x: 570, y: 192, art: 'tower', solid: [26, 6] },
  ].filter(Boolean),
  onEnter(W) { const f = F(); if (!f.lakeIn) { f.lakeIn = true; W.run(async () => { W.look = { x: 150, y: 70 }; await wait(1.2); await say('narrator', ['It\'s ten to four. Everybody\'s come. Everybody\'s brought a chair, and nobody\'s sitting in them.', 'Up on the roof of the Works, the sign\'s got a rope around its middle.']); W.look = null; W.checkpoint(); }); } else if (f.signs) W.run(() => after(W, f)); },
});
async function sign(W, f) {
  if (!f.wayned) { f.wayned = true; await T(['wayne', ['Oh, hey. It\'s the boy.', 'I\'ve been up and down three times. I keep getting as far as the first bolt.', ':worry:I do gas stations. I did a carpet place last week. Nobody comes to _watch._']], ['me', 'Do you want somebody to hold the ladder?'], ['wayne', ['...', 'I really would, yeah.']]); }
  const a = await choose([{ id: 'go', label: 'Hold the ladder', sub: 'It\'s four o\'clock', color: '#ffd66e' }, { id: 'no', label: 'Look around first', color: '#b9b2d6' }], cols); if (a !== 'go') return;
  const r = await startBattle('sign'); if (r === 'retreat') { W.p.x = 196; W.p.y = 246; W.resetTrail(); return; } f.signs = r; W.checkpoint(); await after(W, f);
}
async function after(W, f) {
  play(null); goQuiet(1); await wait(1.4); await say('narrator', 'Nobody claps. Somebody\'s baby says "ba".'); await wait(0.6);
  await plate('signdown', { rub: true, music: 'page', lines: [['narrator', ['There are twenty letters on the grass, face up. They\'re a lot bigger than they looked, and a lot more dented.', 'Wayne\'s supposed to take them to Harlow. He\'s got a form. He looks at the form, and he looks at everybody.']], ['wayne', ['...', 'I\'m going to go check on my truck. I\'ll be about twenty minutes.', 'I haven\'t counted these.']]], after: async () => {
    await say('narrator', ['Pim gets the K. Dell gets his E, and an E. Mr. Pruitt has the P, and he won\'t let anybody help.', 'The T goes on Miss Opal\'s pier, on its side, for a bench. The Eds each take one end of the M and set off in different directions.']); const t = humTune('him', 7); await wait(Math.max(1.6, t));
    await say('narrator', 'You go home up the middle of the road, with everybody, in the dark. {sis}\'s got the front of the L. You\'ve got the back.'); } });
  await transition(() => { f.dusk = true; W.load('mhome', 'couch'); W.p.x = 128; W.p.y = 146; W.resetTrail(); play('still'); W.checkpoint('mhome', 'couch'); }); W.arrive();
}

/* ---------- Tuesday, a quarter to eight ---------- */
const socks = { x: 212, y: 392, art: null, draw(c, t) { c.strokeStyle = '#6d5a4a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(194, 392); c.lineTo(194, 364); c.moveTo(230, 392); c.lineTo(230, 364); c.stroke(); c.lineWidth = 0.7; c.beginPath(); c.moveTo(194, 366); c.quadraticCurveTo(212, 371, 230, 366); c.stroke(); put(c, 'sock', 205, 384, { rot: Math.sin(t * 1.3) * 0.08 }); put(c, 'sock', 219, 384, { arg: 'b', rot: Math.sin(t * 1.3 + 0.5) * 0.08 }); } };
export const makeTueSide = (side) => ({ ...side, name: 'Alder Street, Tuesday', task: () => sunTask(F()), music: 'town', spawns: { home: [128, 684, 'up'], main: [128, 116, 'down'] }, onEnter: undefined,
  ents: (f, W) => [...HOUSES, ...TREES, ...flock(f),
    { x: 84, y: 556, art: 'streetlamp', arg: 'nap', solid: [4, 4], reach: [14, 16], tall: 54, talk: () => say('narrator', rough('lamp') ? 'The streetlamp. It\'s still on from last night. New bulb. It hasn\'t worked out the switch.' : 'The streetlamp\'s asleep. "Night," you tell it. It\'s a quarter to eight in the morning.') },
    person('dot', 72, 634, { day: [[['dot', ['Morning, honey! Can\'t stop! I\'ve got a man coming about the gutter.', 'I\'ve got to pay him and _everything._']]], [['dot', 'Off you go! You\'ll be late!']]] }, { art: 'dot', arg: '', tall: 36 }),
    { ...look(212, 392, null, [['narrator', ['There\'s a washing line outside the blue door. One pink sock and one blue sock, on two pegs.', 'They don\'t match. They\'re very close together.']]], { key: 'tsocks', solid: [18, 3], reach: [24, 20], tall: 34 }), draw: socks.draw },
    how('basket') ? again('basket', 208, 424, { arg: 'full', scale: 0.5, tall: 30, ok: [['narrator', 'The laundry basket\'s on its porch. It\'s its day off. It\'s folding.']], cross: [['narrator', 'The laundry basket\'s on its porch, on its good handle, having a day off.']], after: [['narrator', 'You put the bit of wicker down where it can find it. There\'s a small, dignified rustle.']] }) : null,
    person('gerald', 184, 300, { day: [[['gerald', ['Morning! Got to run, I\'ve got the whole of Fourth Street!', 'Nothing for you today! Isn\'t that good? _Nothing!_']]], [['gerald', 'Must dash!']]] }, { art: 'gerald', arg: '', tall: 36 }),
    look(68, 212, 'mailbox', [['narrator', 'The mailbox. It\'s only Tuesday. You open it and shut it. It\'s fine.']], { key: 'tmail', solid: [5, 4] }),
    { x: 128, y: 80, touch: [64, 76, 192, 99], onTouch: (w) => w.goto('tmain', 'west') }, { x: 128, y: 750, touch: [48, 700, 208, 740], onTouch: async (w) => { w.p.y = 690; w.resetTrail(); await say('me', 'It\'s a school day.'); } },
  ].filter(Boolean),
  onEnter(W) { const f = F(); if (!f.tsIn) { f.tsIn = true; W.run(() => say('narrator', ['Alder Street, on a Tuesday.', 'It\'s got nobody in the middle of it. There\'s a car with its hazards on, and a man eating toast.'])); } } });
const tmain = { ...street, name: 'Main Street, Tuesday', task: () => sunTask(F()),
  ents: (f, W) => [
    { x: 6, y: 250, touch: [0, 192, 18, 400], onTouch: (w) => w.goto('tside', 'main') }, { x: 906, y: 250, touch: [892, 192, 912, 400], onTouch: async (w) => { w.p.x = 878; w.resetTrail(); await say('narrator', 'You can see the lake from here, now. You couldn\'t before. There was a sign.'); } },
    marquee('day', () => ['TUESDAY', 'TWO EGGS, 1.99. (BEV PAID ME)']), ...lamps(), ...CARS, ...TREES2, { x: 290, y: 372, art: 'bigbulb', solid: [18, 8] },
    shutter('bev', [['narrator', ['You look in at Bev\'s. It\'s packed. Nobody looks up. Somebody\'s on the end stool, reading the sports.', 'The jar\'s by the register, with a bit of paper on it. There are a _lot_ of check marks. Bev sees you, and points at a plate, and points at you, and raises her eyebrows.']]], [['narrator', 'You point at your wrist. You don\'t have a watch. She flaps a towel at you.']]),
    shutter('pruitt', [['narrator', ['There\'s a page of notebook paper in the window at Pruitt\'s. It\'s Wayne\'s writing.', '"PAGE ONE. A lady in a green hat says her mom did filaments. Says you could tell who\'d been on filaments because they never blinked."', 'Somebody\'s stopped to read it. They\'re late for something. They read it anyway.']]]),
    shutter('okafor', [['narrator', 'Mrs. Okafor\'s doing a wedding dress. She\'s got pins in her mouth. She looks at your collar through the glass, for one second. She goes back to the dress.']]), shutter('bank', [['narrator', 'The bank. It\'s still shut.']]), shutter('regal', [['narrator', 'There\'s an E in the lobby of the Regal. It doesn\'t fit. It\'s on a slant, with its feet out of the ticket window.']]), shutter('shoe', [['narrator', 'Ostrander Shoes. There\'s a gap on the postcard rack where the postcard was. There\'s a different postcard.']]), shutter('arcade', [['narrator', 'The Filament doesn\'t open till three. The chair\'s been moved.']]), shutter('dime', [['narrator', 'BACK IN TEN MINUTES.']]),
    how('hand') ? again('hand', dx('bank') + 26, 214, { scale: 0.4, tall: 42, ok: [['narrator', 'The Handshake waves at you, from the bank. You wave back. It\'s a very normal amount of hand.']], cross: [['narrator', 'The Handshake\'s busy with a delivery. It gives you a nod. You didn\'t know it could nod.']], after: [['narrator', 'It gives you a nod. Then a bigger one.']] }) : null,
    person('dell', 474, 216, { day: [[['dell', ['Hey! Can\'t talk, I\'ve got a P the wrong way round!', 'It\'s good! It\'s good to see you! Go to school!']]]] }), { x: 454, y: 214, art: 'ladder', solid: [6, 4] },
    { x: 112, y: 352, art: 'bench', scale: 1.4, solid: [24, 5] }, person('eds', 100, 354, { day: [[['eds', 'Morning.'], ['aed', 'Morning.']], [['aed', 'Are you sitting or are you standing?'], ['me', 'I\'ve got chemistry.'], ['eds', 'It\'ll be there.'], ['aed', 'The bench, he means.'], ['eds', 'He knows what I mean, Ed.']]] }, { sit: 1, pose: 'sit' }), { x: 136, y: 354, art: 'folk', arg: 'aed:sit', who: 'aed', solid: [7, 6] },
    seat(520, 366, 'bench', ['A truck goes by, and a different truck. Somebody\'s laughing in the cleaner\'s.', 'It isn\'t for you, any of it. It\'s just going.', 'You\'re going to be so late.'], { key: 'tplaque' }),
    how('talk') ? { x: 764, y: 320, art: 'foe-talk', arg: 'mellow', scale: 0.4, shadow: 9, solid: [9, 5], reach: [20, 20], tall: 40, mark: () => f.asked ? 'done' : 'new', talk: () => howAre(W, f) } : null,
    { x: 826, y: 330, art: 'shelter', solid: [24, 6], reach: [28, 20], tall: 50, mark: () => 'star', talk: async () => { const a = await choose([{ id: 'go', label: 'Wait for the bus', sub: 'The school one', color: '#ffd66e' }, { id: 'no', label: 'Not yet', color: '#b9b2d6' }], cols); if (a !== 'go') return; await say('narrator', 'You wait for it with four kids you don\'t know and a cello. It\'s six minutes late. Nobody says anything about it.'); await schoolDay(W, f); } },
  ].filter(Boolean) };
/** It has been practicing. */
async function howAre(W, f) {
  if (f.asked) return say('narrator', 'The Small Talk\'s reading the timetable for a bus that doesn\'t run. "Did you know it used to go to the _beach?"_ it says.');
  await say('narrator', 'It\'s the Small Talk, waiting at the stop. "How are you?" it says. And then it doesn\'t say anything.'); const seen = new Set();
  for (;;) {
    const a = await choose([{ id: 'fine', label: 'Fine, thanks', color: '#c9c5da', disabled: seen.has('fine') }, { id: 'bad', label: 'Not great', color: '#8fd0f0' }, { id: 'idk', label: 'It\'s Tuesday', color: '#9fdc9c' }], { cols: 1 });
    if (a === 'fine') { seen.add(a); await say('narrator', 'It nods. It doesn\'t go anywhere. It\'s still got its eyebrows up.'); continue; }
    await say('me', a === 'bad' ? ':soft:Not great.' : ':soft:It\'s Tuesday.'); await wait(0.8); await say('narrator', ['"Yeah," it says.', 'You both look at the road.', '"It rained," it says.']); await say('me', 'I know. I saw.'); f.asked = true; opened(0.5); W.checkpoint(); W.refresh(); return;
  }
}
export const monRooms = (home, side) => ({ mhome: makeMonHome(home), mside: makeMonSide(side), mpool, mmain, mlake, tside: makeTueSide(side), tmain });
