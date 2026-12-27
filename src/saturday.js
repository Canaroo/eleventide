// Saturday: visiting hours, two to four and six to eight. A house full of relatives, a book that wants to know
// what you were to him, a sentence for Dell, and fourteen seconds of Tuesday.
import { put, INK } from './gfx.js';
import { say, wait, choose } from './ui.js';
import { game, goQuiet, transition, how } from './core.js';
import { sfx, play, humTune, tapeStop } from './audio.js';
import { startBattle } from './battle.js';
import { plate } from './plates.js';
import { hour, maxHpFor } from './rules.js';
import { look, giveKeep, shade, again } from './roomkit.js';
import { person, door, card, cardFor, inside } from './town.js';
import { sky, daylight } from './friday.js';
import { warmPanes, paneLight, MW, dx, paintMain, marquee, lamps } from './wickett.js';
import { showSaturday } from './screens.js';
import { hallArt } from './weekend-art.js';
import { cutaway } from './friday-art.js';

const cols = { cols: 2, cancel: true }, F = () => game.state.flags;
export const T = async (...list) => { for (const p of list) await say(p[0], ...p.slice(1)); };
export const opened = (n = 1) => { F().open = (F().open || 0) + n; };
/** Anybody you didn't ask on Friday can still be asked. They say it themselves, and it goes on a card. */
export const late = (id, who = id) => async () => { if (F().card?.[id]) return; await say('me', ':soft:Is there one? For the cards?'); await say(who, ['...', ':soft:' + cardFor(id)[1]]); await card(id); };

/* ---------- What to put on the marquee ---------- */
export const SIGNS = {
  light: { pick: 'We left the light on', sub: 'Uses the 4', lines: ['SUNDAY', 'WE LEFT T4E LIGHT ON'] },
  comma: { pick: 'Nice comma, Walt', sub: 'He\'d get it', lines: ['SUNDAY', 'NICE COMMA, WALT'] },
  mind: { pick: 'Mind how you go', sub: 'There\'s no Y', lines: ['SUNDAY', 'MIND HOW U GO'] },
};
export const satTask = (f) => f.tape ? 'Nobody\'s up. The porch' : f.night2 ? 'The fridge light' : f.dusk ? f.told ? 'Somebody\'s at the door' : 'Aunt Gladys is telling one' : !f.plan ? 'Mom\'s asking' : !f.talk ? 'Past the relatives' : !f.visit && f.plan !== 'no' ? 'Two to four, at Halvorsen\'s' : !f.sign ? 'Dell needs a sentence' : 'Go home';

/* ---------- Saturday, in the house ---------- */
async function morning() {
  await wait(0.6); await say('narrator', ['Saturday.', 'There are fourteen coats on the coat rack. It has begun to lean, the way people do at weddings.', 'Somebody you\'ve met once is cooking bacon. Everybody is saying "no, _you_ sit."']);
  if (F().was.den === 'wait') await say('narrator', 'The back room door is still shut. Somebody has put a chair in front of it. _It\'s the good chair. Rena must have done it._');
}
async function ask(W, f) {
  await T(['mom', [':worry:Okay. So. It\'s two to four, and then six to eight. At Halvorsen\'s. It\'s just down the street, it\'s the white one.', '...']], ['mom', [':soft:Do you want to?', 'There isn\'t a right one. I looked it up. I looked it up at three in the morning, on four different websites.']]);
  const a = await choose([{ id: 'go', label: 'I want to', sub: 'I think I want to', color: '#ffd66e' }, { id: 'maybe', label: 'I don\'t know', sub: 'Can I not know?', color: '#8fd0f0' }, { id: 'no', label: 'I don\'t want to', color: '#c9c5da' }], { cols: 1 });
  f.plan = a; if (a === 'go') await T(['mom', [':soft:Okay. I\'ll be there from two.', 'You can come in and go right back out again. People do. I\'ve seen grown men do it.']]);
  else if (a === 'maybe') { opened(); await T(['mom', [':soft:You can not know all the way up to the door.', 'You can not know after, too. I still don\'t know about 1994.']]); }
  else { opened(); await T(['mom', ['...', ':soft:Okay.', 'Thank you for telling me. I mean it. Everybody else is telling me they\'re fine.']], ['mom', ':soft:If it changes, it\'s a door. It opens from both sides.']); }
  await T(['mom', [':soft:And Dell called. The sign man, from the movie theater? He says you said you\'d think of something. For Sunday.', ':worry:_I didn\'t know you knew Dell._']]); f.told = false; W.checkpoint(); W.refresh();
}
async function smallTalk(W) {
  const f = F(), r = await startBattle('talk'); if (r === 'retreat') { W.p.y = 128; W.resetTrail(); return; }
  f.talk = r; if (r === 'mercy') { game.state.items.pie++; await say('narrator', ['It pressed something on you while it was saying goodbye. Everybody\'s aunt does this.', 'Got a Cherry Pie!']); } else await say('narrator', 'It\'s quiet by the front door now. Nobody quite looks at you.'); W.checkpoint(); W.refresh();
}
const momTalk = { day: [[['mom', [':soft:Go on. I\'m fine. I\'ve got nine people telling me to sit down, I\'m practically _being_ sat.']]]],
  dusk: [[['mom', [':soft:They all want to tell me a story. I didn\'t know about half of them.', ':sad:I keep thinking, oh, I\'ll have to ask him about that.']]], [['mom', ['That back door. Everybody who\'s gone through it tonight has had to _shove._', ':firm:I said, "Oh, you have to shove it." I said it to the _pastor._', 'One afternoon, it would\'ve taken him.']], ['me', '...'], ['mom', ':worry:Has anybody fed the cat?']], [['mom', 'Go sit with your aunt. She\'s telling it properly.']]] };
const dadTalk = { day: [[['dad', ['Forty-three chairs. I found THREE MORE.', ':worry:Now there aren\'t enough people. I\'m kidding. There are so many people.']], async () => { if (!F().card.dad) return late('dad')(); await T(['dad', ':soft:If you don\'t want to go in there, bud, I\'ll sit on the step with you. I\'d take it as a favor.']); }], [['dad', ':soft:I\'m serious about the step.']]],
  dusk: [[['dad', [':soft:Your Uncle Ray\'s been telling the one about the water heater. _My_ one. He\'s telling it like he was there.', ':happy:It\'s better how he tells it. There\'s a flood.']]]] };
const renaTalk = { day: [[['rena', [':worry:That\'s your great-aunt out there on the lawn. She won\'t come in! She\'s come eleven hundred miles and she won\'t come up the steps!', ':soft:Somebody ought to go and stand with her. She doesn\'t like to be _fetched._']], late('rena')], [['rena', ':soft:Go on. She likes a person to turn up sideways.']]],
  dusk: [[['rena', [':happy:Gladys and I have NOT stopped. Did you know he had a STAMMER? Till he was ten!', ':soft:That\'s why he typed everything.']], ['me', ':worry:...Oh.'], ['me', ':soft:_Regards._'], ['rena', ':soft:What, hon?'], ['me', ':soft:Nothing. That\'s just a really good one.']], [['rena', ['I\'d have asked him about it. If I\'d known there was an _it._', '...', 'He missed my eighteenth, you know. Somebody\'s furnace. He came in at ten at night with soot on his ears and a cake from the gas station.']], ['me', 'Was it a good cake?'], ['rena', [':firm:It was a _terrible_ cake.', 'I was so mad. I\'m a bit mad now. Isn\'t that silly?']]], [['rena', ':happy:Gladys! Tell him the one about the goat!']]] };
const rayTalk = { day: [[['ray', ['There he is! The big guy! How\'s school? How\'s the, uh. Swimming? Is it still wet?', ':worry:...']], ['ray', [':worry:Sorry. I had a better one in the car.']], ['me', ':happy:It\'s still wet.'], ['ray', ':happy:HA! It\'s still wet!']], [['ray', [':soft:He lent me four hundred dollars once. When I was... when I wasn\'t doing so hot.', 'I sent him a check every month. He never cashed a one. I found out _today._ They were all in a shoebox. He\'d written "good for you" on every envelope.']]], [['ray', [':worry:Hey. Is this one of yours?', 'I put my shoes on this morning and it was already on my foot.']], ['narrator', 'He\'s got one brown sock on, and one pink one. The pink one\'s looking straight ahead.'], ['me', ':worry:...You can keep it on for now.'], ['ray', 'It\'s real warm, is the thing.']], [['ray', 'Bacon?']]],
  dusk: [[['ray', ':happy:So the water\'s up to HERE, and your dad\'s standing there in his TIE...']]] };
const tessTalk = { day: [[['tess', ['Hey.', 'I\'m Tess. We met at a lake when I was six. I bit you, apparently.']], ['me', ':worry:That was YOU?'], ['tess', ['I\'m told it was about a sandwich.', ':soft:I\'m going to stand here holding this cup. If you need to look like you\'re in a conversation, come stand by me and just move your mouth.']]], [['tess', [':soft:Watermelon, watermelon, watermelon.']], ['me', ':soft:Watermelon.'], ['tess', ':soft:See? Nobody\'s come over.']]],
  dusk: [[['tess', ['I\'ve said "thank you for coming" to forty people. I don\'t live here. I _came._', 'What\'s your number? I\'m going to text you.']], ['me', 'Saying what?'], ['tess', ':happy:Watermelon.']], [['tess', 'Your cat\'s on my coat. I\'m not going to do anything about it.']]] };
/** She\'s on one leg. She has been since the taxi. */
const gladysOut = { day: [
  [['glads', ['Don\'t mind me. I\'m getting used to the house.', 'I\'m not coming in all at once. You go in all at once, and it\'s like cold water.']], ['narrator', 'She\'s about four foot eleven, in a pink coat. She\'s standing on one leg, with a hand on the mailbox.', 'She has done this so long that it doesn\'t look like balance. _It looks like thinking._'],
    async (W) => { const f = F(), a = await choose([{ id: 'stork', label: 'You\'re a stork', sub: 'You don\'t know why you say it', color: '#ffd66e' }, { id: 'hip', label: 'Is it your hip?', sub: 'Politely', color: '#c9c5da' }], { cols: 2 });
      if (a === 'hip') { await T(['glads', [':happy:It\'s the OTHER hip, that\'s why I\'m on this one!', ':soft:He never did believe I could keep it up. I\'ve been doing it since I was six.']]); }
      else { await say('me', ':soft:You\'re a stork.'); goQuiet(0.8); await wait(0.9); await T(['glads', ['...', ':sad:I\'m _pink,_', ':sad:...I\'m _pink,_ Walt. Oh, my goodness.']], ['glads', [':worry:Who told you that? Nobody knows that. That was _sixty-odd years ago_ on a _porch._']]); f.stork = true; await T(['me', [':worry:I don\'t know.', ':soft:I think I heard it on the radio.']], ['glads', [':soft:Well.', 'Then I expect I\'d better come in.']]); }
      f.glads = true; W.checkpoint(); }],
  [['glads', [':soft:I called him every Sunday for forty years, after I moved. Eleven o\'clock his time, when the rates were low.', 'We never said a thing! "How\'s your weather?" "Oh, it\'s weather." An hour of that!', ':sad:I\'ve been trying to remember one single thing he said, and it\'s all just... _the sound of him being there._']], ['me', ':soft:Yeah.'], ['me', ':soft:That\'s what mine is, too.']],
  [['glads', ':soft:Look after that little one in the raincoat. She\'ll be the only one who remembers how you took your oatmeal.']]],
};
const tentTalk = async () => {
  const s = (F().seen ||= {}), n = (s.tent = (s.tent || 0) + 1);
  if (n === 1) { await T(['narrator', 'There\'s a blanket over the table, with a sign taped on it. "CLOSED FOR CHEEK REPAIRS."'], ['sis', [':firm:Password.']], ['me', ':soft:...Regards.'], ['sis', [':soft:You may enter.', 'It\'s okay in here. I\'ve got crackers and the fern. Nine people have touched my face.']]); return; }
  if (n === 2) { await T(['sis', [':worry:Are you going to the visiting?', ':worry:I went this morning with Mom. Before it was open. I wanted to go when it was just _us._']], ['me', ':worry:...Was it okay?'], ['sis', [':soft:It was him, but it was like when you leave your coat on a chair.', 'I put a cracker in his pocket. _Don\'t tell._']], ['me', ':soft:What kind?'], ['sis', ':soft:The good kind.']); return; }
  if (n === 3) return say('sis', [':soft:I told Crouton the whole thing. He told me nothing. It was perfect.', 'You don\'t have to tell me anything, either. You can just eat crackers in here, and I\'ll get it.']);
  await say('sis', ':soft:The tent\'s open till six.');
};
export const makeSatHome = (home) => ({
  under: daylight,
  name: (f) => f.tape ? 'Home, 4:06 AM' : ({ day: 'Home, Saturday', dusk: 'Home, 6 to 8', night: 'Home, 2:11 AM' })[hour(f)], task: satTask, w: 16, h: 26, music: 'relatives', outside: '#17141f', ambient: ['#fff6e6', '#efe3d6'], sky,
  spawns: { stairs: [150, 88, 'down'], street: [128, 370, 'up'], couch: [128, 126, 'down'], porch: [128, 196, 'down'] }, lights: [[128, 70, 110, '#ffd9a0'], [128, 190, 74, '#ffc266']], solid: home.solid, paint: home.paint,
  ents: (f, W) => { const h = hour(f), n = h === 'night', day = h === 'day'; return [
    look(128, 60, 'tv', [['narrator', n ? 'The TV\'s off. It\'s off all the way down.' : 'Somebody has put the ball game on with no sound. Six men are watching it, for something to do with their eyes.']], { key: 'stv' + n, arg: 'off', solid: [14, 9], reach: [16, 16] }),
    look(40, 56, 'shelf', [['narrator', 'Behind the encyclopedias there\'s a granola bar, and a second granola bar.', 'And a note, in crayon. "FOR EMERGENCYS." _She\'s taken over the route._']], { key: 'sshelf', solid: [15, 8], reach: [17, 18], tall: 60, re: [['narrator', 'You leave them both. It isn\'t an emergency yet.']] }),
    n && f.tape ? look(212, 58, 'fridge', [['narrator', 'The clock on the stove says 4:06. You watch it. It says 4:07.']], { key: 'sf4', solid: [11, 9], tall: 46, re: [['narrator', '4:08.']] })
      : n ? { x: 212, y: 58, art: 'fridge', solid: [11, 9], tall: 46, reach: [18, 18], mark: () => 'star', light: [60, '#c4d2ea', -6, -14], talk: () => cantSleep(W, f) }
      : look(212, 58, 'fridge', [['narrator', how('casserole') === 'fight' ? 'Nine casseroles. The seventh one\'s got blue tape round it. It looks at the door while you get the milk.' : 'Nine casseroles. The seventh one winks.', 'On the calendar, under Saturday, there are two small boxes in Mom\'s writing. _Yes_ and _No._ She\'s drawn a third one. It just says _"ok"._']], { key: 'sfridge', solid: [11, 9], tall: 46 }),
    look(193, 52, 'photo', [['narrator', day ? 'The beach photo. Great-aunts keep taking it down to look at it and putting it back crooked.' : 'Somebody\'s stuck a paper arrow on the glass. It points at the thumb. "WALT", it says.']], { key: 'sphoto' + day, draw: (c) => put(c, 'photo', 193, 39, { arg: 'thumb', rot: day ? 0.12 : 0 }), reach: [10, 16], tall: 26, re: [['narrator', day ? 'You straighten it.' : 'It\'s not your writing, or {sis}\'s. _Somebody else knew._']] }),
    look(88, 146, 'coatrack', [['narrator', 'Fourteen coats on four pegs. And one peg with nothing on it.', 'Nobody told them. _They just all sort of went around it._']], { key: 'srack', solid: [5, 4], reach: [15, 15], tall: 44 }),
    n ? null : look(128, 112, 'couch', [['narrator', day ? 'Uncle Ray\'s wife\'s sister is in the older dent. Nobody\'s said anything. She looks like she can tell.' : 'They\'ve all shoved up. There\'s a space. You could sit in it, or you could leave it. You lean on the arm.']], { key: 'scouch' + h, solid: [25, 13], reach: [27, 18], tall: 28 }),
    day ? { x: 204, y: 124, art: 'table', solid: [12, 8], reach: [17, 17], tall: 26, mark: () => { const k = f.seen?.tent || 0; return !k ? 'new' : k < 2 ? 'more' : 'done'; }, draw(c) { put(c, 'table', 204, 124); c.fillStyle = '#f7c63c'; c.strokeStyle = INK; c.lineWidth = 0.9; c.beginPath(); c.moveTo(190, 126); c.lineTo(193, 110); c.lineTo(215, 110); c.lineTo(219, 126); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#5b4860'; c.beginPath(); c.moveTo(201, 126); c.lineTo(204, 114); c.lineTo(208, 126); c.fill(); }, talk: tentTalk } : { x: 204, y: 124, art: 'table', solid: [12, 8], reach: [17, 17], tall: 22, talk: () => say('narrator', 'The bowl for keys. Fourteen sets of keys, and a battery, and a Band-Aid. And a five.') },
    look(28, 150, 'plant', [['narrator', 'The fern has been given nine kinds of advice today.']], { key: 'splant', solid: [7, 6] }),
    { x: 84, y: 50, art: 'backdoor', arg: '', reach: [12, 18], tall: 40, talk: () => say('narrator', ['The back room. Somebody\'s asleep in there, on top of the covers, in their shoes.', 'It\'s Mom. _You shut the door the way he did, with your hand flat, so it wouldn\'t click._']) },
    n ? null : day && !f.plan ? { ...person('mom', 180, 92, momTalk), mark: () => 'star', talk: () => ask(W, f) } : person('mom', 180, 92, momTalk), n ? null : person('dad', 40, 104, dadTalk), n ? null : person('rena', 92, 92, renaTalk),
    n ? null : h === 'dusk' && f.snap ? { ...person('ray', 232, 98, rayTalk), mark: () => f.dried ? 'done' : 'more', talk: () => dishes(W, f) } : person('ray', 62, 128, rayTalk),
    day && how('kettle') ? again('kettle', 232, 100, { arg: '', scale: 0.42, ok: [['narrator', ['There\'s a kettle on the stove that you don\'t own. You last saw it on a ship.', 'It\'s done fourteen cups of tea since six this morning. Somebody\'s aunt told it that it was a _godsend._ It\'s beside itself.']]], more: [['narrator', 'It whistles, very quietly, so nobody jumps. Then it checks to see if you noticed.']], cross: [['narrator', ['There\'s a kettle on the stove. It\'s burned black on one side. You know that kettle.', 'People keep filling it. It keeps nearly boiling.']]], after: [['narrator', ['You get the scouring pad out. It takes a while. It lets you do the spout.', '*FWEEE,* it says. Everybody in the kitchen cheers.']]] }) : null, n ? null : person('tess', 160, 142, tessTalk, { solid: [6, 5] }),
    day && !f.talk && f.plan ? { x: 128, y: 166, z: 179, art: 'foe-talk', scale: 0.5, shadow: 12, mark: () => 'star', reach: [22, 24], tall: 48, touch: [100, 143, 150, 170], onTouch: smallTalk, talk: smallTalk } : null,
    day ? person('glads', 176, 262, gladysOut) : null,
    h === 'dusk' ? { x: 108, y: 122, art: 'folk', arg: 'glads:sit', who: 'glads', solid: [7, 6], reach: [18, 18], tall: 34, mark: () => f.told ? 'done' : 'star', talk: () => story(W, f) } : null,
    h === 'dusk' ? { x: 150, y: 122, art: 'sis', shadow: 6, solid: [6, 5], reach: [14, 16], tall: 34, talk: () => say('sis', [':soft:Aunt Gladys lets me WIN at gin by CHEATING. She cheats _backwards._ I didn\'t know you could.']) } : null,
    ...(n ? [[44, 104, '#5c8a6a,#d09a52'], [44, 124, '#8a7fae,#33262a'], [150, 104, '#f7c63c,#6d4a34'], [96, 124, '#c9685a,#6d5a4a']].map(([x, y, arg], i) => look(x, y, 'sleeper', [['narrator', ['Aunt Rena. She\'s asleep with her shoes on, pointing at the door. In case.', 'Tess. One earbud in. It\'s playing rain.', '{sis}, on the rug, with an arm around the fern.', 'Uncle Ray. He\'s saying "it\'s still wet" in his sleep, and chuckling.'][i]]], { key: 'sleep' + i, arg, solid: [20, 7], reach: [22, 15], tall: 18 })) : []),
    { x: 128, y: 177, art: 'door', reach: [16, 18], tall: 40, mark: () => f.tape || (h === 'dusk' && f.told) ? 'star' : null, talk: f.tape ? () => porch(W, f) : h === 'dusk' && f.told ? () => knock(W, f) : undefined, touch: f.tape ? [108, 176, 148, 214] : null, onTouch: () => porch(W, f) }, { x: 160, y: 176, draw(c) { c.fillStyle = '#fff6c8'; c.strokeStyle = INK; c.lineWidth = 0.8; c.beginPath(); c.ellipse(140, 178, 2.6, 3.2, 0, 0, 7); c.fill(); c.stroke(); }, light: [110, '#ffcf73', -20, -10] },
    { x: 128, y: 414, touch: [96, 394, 160, 416], onTouch: async (w) => {
      if (day && f.talk) return w.goto('sside', 'home');
      w.p.y = 384; await say(day ? 'narrator' : 'me', day ? 'Mom\'s looking for you. She\'s got her "it\'s up to you" face on.' : ':soft:No. It\'s six to eight. I live here.');
    } },
  ]; },
  onEnter(W) { const f = F();
    if (!f.morning) { f.morning = true; W.run(morning); } else if (!f.dusk && f.talk && f.sign && (f.visit || f.plan === 'no')) W.run(() => evening(W, f)); else if (f.night2 && !f.nightIn) { f.nightIn = true; W.run(lateIn); } else if (f.dusk && !f.night2 && !f.snap) W.run(() => snap(W, f)); },
});
async function evening(W, f) {
  f.visit ||= 'no'; await say('narrator', 'You come up the path. Every window\'s lit. It sounds like a party, if you don\'t listen to the words.');
  await transition(() => { f.dusk = true; game.state.hp = maxHpFor(game.state.level); W.load('shome', 'porch'); W.p = { ...W.p, x: 128, y: 146, dir: 'up' }; W.resetTrail(); play('dusk'); W.checkpoint('shome', 'couch'); });
  await say('narrator', ['Six to eight. They gave up on Halvorsen\'s around seven. The whole thing just got up and moved here, with the sandwiches.', f.glads ? 'Your great-aunt Gladys has come in. _All at once, in the end._' : 'Your great-aunt Gladys has come in. It took her four hours and she won\'t discuss it.']);
  await snap(W, f);
}
/** Whichever way he tries to put it, it comes out the same. Nobody tells him off. */
async function snap(W, f) {
  if (f.snap) return; await say('narrator', ['There are so many coats that there\'s one on the end peg.', 'It\'s Uncle Ray\'s. It\'s a big green one. It\'s got a ski pass on the zipper.']);
  const a = await choose([{ id: 'move', label: '"Could you maybe move that?"', color: '#8fd0f0' }, { id: 'fine', label: '"It\'s fine."', color: '#c9c5da' }, { id: 'nice', label: '"Is that your coat?"', color: '#9fdc9c' }], { cols: 1 }); f.snap = a;
  await say('me', { move: 'Could you maybe...', fine: 'It\'s f...', nice: 'Is that your...' }[a]); play(null); goQuiet(0.5); await wait(0.5);
  await say('me', ':firm:*That\'s not YOURS! You can\'t just PUT things there! Can everybody just GO HOME?*'); await wait(1.5);
  await say('narrator', ['It gets very quiet. Six people look at their plates. Somebody\'s fork goes _tink._']); await wait(0.7);
  await say('ray', ['...', 'Yep. You got it, bud.']); await say('narrator', ['He takes his coat down. He folds it over his arm. He looks around for somewhere to put it, and there isn\'t anywhere, so he holds it.', 'Then everybody starts talking again, all at once, about the roads.']); play('dusk'); W.checkpoint(); W.refresh();
}
async function dishes(W, f) {
  if (f.dried) return say('ray', 'I\'m on the pans now. You don\'t want to see the pans.');
  await say('narrator', 'Uncle Ray\'s at the sink with his sleeves up. He\'s got his coat on. There\'s a heap of plates next to him, dripping.');
  const a = await choose([{ id: 'dry', label: 'Pick up a towel', color: '#ffd66e' }, { id: 'no', label: 'Go around him', color: '#c9c5da' }], cols); if (a !== 'dry') return;
  f.dried = true; await say('narrator', ['He washes. You dry. It\'s a long way through the plates and neither of you says anything.', 'Around the gravy boat, he holds up a glass and looks at it, very seriously, against the light.']); await T(['ray', 'It\'s still wet.'], ['me', ['...', ':happy:Give it here.']]); W.checkpoint(); W.refresh();
}
/** What Gladys knows. */
async function story(W, f) {
  if (f.told) return say('glads', ':soft:Go and see who that is, honey. They\'ve knocked twice. They\'re being polite about it.');
  await T(['glads', [':soft:Sit down, sit down. I\'m telling this one about the lights.', 'Our Pop worked second shift. Second shift let out at eleven. And there weren\'t any streetlamps on our road. In a town that _made_ streetlamps!']], ['glads', ['So everybody left their porch on. Every house. And they\'d all walk home, four hundred of them, down the middle of the road, and you could hear them coming, because they\'d be _humming._']]);
  if (f.stork) await T(['glads', [':soft:And I\'d be out on that porch on one leg, and Walt would say, "You\'re a stork, Gladys."', 'And somebody just said it to me today. So there you go. _There you go._']]);
  await T(['sis', ':worry:How does it end? The humming? We only know it up to the bit where it stops.'], ['glads', [':happy:Oh, there\'s more of it!', ':soft:But you don\'t do that part indoors on a Saturday. You do it when you\'re _home._ You\'d stop at your own gate, and you\'d do the last bit, just you, and whoever was up would hear it and put the kettle on.']], ['me', ':worry:Do you remember it?'], ['glads', [':soft:Sweetheart, I\'m seventy-four. I don\'t remember what I had for lunch.', '_Ask me tomorrow._']]);
  f.told = true; sfx('door'); await say('narrator', 'Somebody knocks at the front door. Three knocks, and then, after a think, one more.'); W.checkpoint(); W.refresh();
}
async function knock(W, f) {
  const who = f.with; await say('narrator', 'You go out on the porch and shut the door behind you, and it\'s so quiet it\'s like getting into a pool.');
  if (who === 'marcus') { await T(['marcus', ['Hey. I\'m not here. I\'m just dropping off.', ':worry:So nobody can tie a tie. I\'ve got four ties and me and Dev and Finn, and we watched a video. Finn\'s stuck in his.']], ['me', ':happy:He\'s stuck?'], ['marcus', [':worry:He\'s asleep in it. He says it\'s fine.', ':soft:Can we come by tomorrow? Before? You said you could.']], ['me', ':soft:Yeah. Come at ten.'], ['marcus', [':soft:Cool.', 'I\'m gonna go be near-_ish_ now. I\'ll be over there. By the hedge. For like five minutes. You don\'t have to do anything about it.']], ['narrator', 'He stands by the hedge for five minutes. You sit on the step. Neither of you waves.', 'Then he looks at his phone, and says "okay, bye", to the hedge.']); game.state.items.bar++; }
  else if (who === 'june') { await T(['june', ['I got off early. I didn\'t want to come in. I smell like onions.', ':soft:Bev sent a pie. Bev sent two pies. One of them\'s from the end stool, she says. Don\'t ask me, that\'s just what she said.']], ['me', ':soft:How was it today?'], ['june', [':soft:Somebody sat on it. The stool. Guy from out of town, he didn\'t know. Whole place went quiet.', 'And Bev just walked over and poured him a coffee and said, "Best seat in the house." And then she went in the walk-in for a while.']], ['me', '...'], ['june', [':soft:I\'m doing the breakfast shift tomorrow. I\'ll be late. I\'ll come in the back, in the apron.', 'I\'d rather come late than smell right.']], ['narrator', 'Got a Cherry Pie!']); game.state.items.pie++; sfx('item'); }
  else { await T(['theo', [':worry:Hi. This is weird. I made you something. It\'s a tape. I don\'t know if you\'ve got anything that plays tapes.', 'It\'s just the machine. It\'s forty minutes of Lamplighter, from across the room. With the door open.']], ['me', ':worry:Why?'], ['theo', [':soft:Because on my dad\'s, there\'s a bit where he isn\'t talking. He\'s just in the room, doing something, and he forgot it was on.', 'That\'s the bit I play. Not the talking. So I thought, sounds. You\'d want the _sounds._']], ['me', '...'], ['me', ':soft:That\'s the best thing anyone\'s brought all week. There\'s been nine casseroles.'], ['theo', [':soft:Okay. Cool. I\'m going to go now before I ruin it.', '_My Tuesday alarm\'s still on, by the way._']]); game.state.items.pop++; }
  await say('narrator', 'When you go back in, people have started looking for their coats.'); f.night2 = true; play(null);
  await transition(() => { W.load('shome', 'stairs'); play('still'); W.checkpoint('shome', 'stairs'); }); W.arrive();
}
async function lateIn() { await wait(0.8); await say('narrator', ['The ones who live far away stayed over. They\'re on every flat thing in the house.', 'You had your own bed. You lay in it for a while. Then you got up, and stepped over the stair that creaks.', 'The clock on the stove says 2:11. _Everyone else in the house is breathing._']); }

/* ---------- 7:41 ---------- */
async function cantSleep(W, f) {
  await say('narrator', ['You open the fridge. You aren\'t hungry. It\'s just the only light that doesn\'t wake anybody.', 'You\'ve been doing sums. If you\'d missed the bus. If you\'d turned around. If you\'d had one ear out.', '_If, if, if._ It sounds like a door.']);
  const a = await choose([{ id: 'in', label: 'Go over it again', sub: 'Just once more', color: '#ffd66e' }, { id: 'no', label: 'Drink some milk', sub: 'Put it off a bit', color: '#b9b2d6' }], cols); if (a !== 'in') { await say('narrator', 'You drink some milk. You\'re still doing sums.'); return; }
  goQuiet(1); tapeStop(1); await wait(1); await say('narrator', 'The clock on the stove says 7:41.'); await W.goto('loop', 'stairs');
}
const him = (f, W) => ({ x: 168, y: 154, art: 'blank', arg: '3', shadow: 7, solid: [7, 6], reach: [20, 20], tall: 50, mark: () => 'star', draw(c, t) { put(c, 'blank', 168, 154, { arg: f.loop > 1 ? '3' : shade(), alpha: 0.92, flip: true }); put(c, 'lunch', 155, 138 + Math.sin(t * 2) * 0.6); }, talk: () => meet(W, f) });
async function meet(W, f) {
  const n = f.loop || 0;
  if (!n) { await T(['narrator', ['He\'s holding out your lunch. He\'s saying something.', 'You can see his mouth move. You\'ve got both ears in. It\'s the good part of the song.']], ['him', '_(...)_'], ['me', 'I\'m late. yep']); return round(W, f, 'You take the bag without looking at it. You go out.'); }
  if (n === 1) {
    await say('narrator', 'He\'s holding out your lunch. It\'s the same lunch. You know what comes next.'); const a = await choose([{ id: 'off', label: 'Take one ear out', color: '#ffd66e' }, { id: 'yep', label: '"yep"', sub: 'It\'s how it goes', color: '#c9c5da' }], { cols: 2 });
    if (a === 'yep') { await T(['him', '_(...)_'], ['me', 'yep']); return round(W, f, 'You go out. _It\'s how it goes._', 1); }
    play(null); await wait(0.6); await T(['him', ':soft:Mind how you go.']); await wait(0.6); if (F().was.told === false) { await say('narrator', 'That\'s it. That\'s what it was. It\'s four words long.'); await wait(0.6); } await T(['me', [':sad:...', ':sad:You too.']], ['narrator', ['It\'s out. You said it. You stand there and wait for it to have worked.', 'He looks at you. He looks like somebody in a photograph of somebody looking at you.']]); return round(W, f, 'Behind the front door, something goes *k-chk.*');
  }
  await say('narrator', 'He\'s holding out your lunch.');
  const a = await choose([{ id: 'stay', label: 'I\'m staying home', sub: 'I\'m sick. I\'ve got a thing', color: '#ffd66e' }, { id: 'bus', label: 'Don\'t go out today', color: '#ff9a7e' }, { id: 'look', label: 'Look at him', sub: 'Properly', color: '#8fd0f0' }], { cols: 1 });
  if (a === 'stay') await T(['me', [':worry:I\'m not going in today. I\'m sick. I\'m staying _here._ We can watch the... whatever you watch.']], ['him', ':soft:Mind how you go.'], ['me', '*I\'m not GOING!*'], ['him', ':soft:Mind how you go.']);
  else if (a === 'bus') await T(['me', [':worry:Don\'t go out today. Okay? Don\'t do anybody\'s driveway. Don\'t do anybody\'s _hinge._', ':sad:Just sit down. You\'ve got a really good chair.']], ['him', ':soft:Mind how you go.']);
  else await T(['narrator', ['You look at him. You haven\'t got very much.', 'You\'ve got the cap. You\'ve got the cuff, and the hand with the bag in it. You weren\'t looking. _This is all you kept._']], ['him', ':soft:Mind how you go.']);
  return rewindFight(W, f);
}
async function rewindFight(W, f) {
  goQuiet(0.8); await wait(0.7); await say('tape', '*K-CHK.*'); const r = await startBattle('rewind'); if (r === 'retreat') return;
  f.rewind = r; W.checkpoint(); W.refresh(); await rest(W, f);
}
async function round(W, f, line, hold) { await say('narrator', line); f.loop = hold ? 1 : (f.loop || 0) + 1; tapeStop(0.8); await wait(0.5); await W.goto('loop', 'stairs'); }
/** The part of the tape that\'s after the door. */
async function rest(W, f) {
  await plate('after', { rub: true, music: 'page', lines: [['narrator', ['The door shuts behind you. On the tape, you hear it from the inside.', 'He stands at the window till you\'re around the corner. Then for a bit longer.']], ['narrator', ['Then he washes up your bowl, and he hums.', 'It isn\'t sad. It\'s barely even a tune.']]], after: async () => {
    const t = humTune('him', 7); await wait(Math.max(1.8, t)); await T(['narrator', ['He dries his hands. He sees your lunch, sitting there on the counter. You\'d put it down to do your shoe.', 'And he laughs. "Oh, that boy," he says.']], ['narrator', 'And he gets his cap down off the end peg, and turns off the big light, and leaves the little one, and goes out to see about somebody\'s hinge.']); await wait(0.8);
    await say('me', ':sad:He was in a good mood.'); } });
  await transition(() => { f.tape = true; W.load('shome', 'stairs'); play(null); W.checkpoint('shome', 'stairs'); });
}
/** Nothing in the house needs him. The door's there when he gets to it. */
async function porch(W, f) {
  if (f.rested) return; f.rested = true; sfx('door'); await wait(0.5); await say('narrator', 'It\'s cold out. Somebody\'s already there.');
  await plate('porchtwo', { music: 'page', lines: [['glads', [':soft:Can\'t sleep either? My hip\'s still on Arizona time.', '...']], ['me', [':worry:Aunt Gladys? When you called him. On Sundays. What did you say at the end?']], ['glads', [':soft:At the end? Oh, he\'d say, "Mind how you go," and I\'d say...', '...', ':happy:I\'d say "Yep."']], ['me', ':worry:...You said "yep"?'], ['glads', [':happy:Forty YEARS I said "yep"!', ':soft:Honey, that\'s what it\'s _for._ You only say "yep" to somebody if you\'re sure they\'ll be there next time.']]], after: async () => {
    await wait(1); await T(['me', ':sad:...'], ['glads', ['Scooch over. This leg\'s gone.']]); await wait(0.6);
    await say('narrator', ['The porch light\'s on. You both look at it for a while, like it\'s a view.', 'Across the street, somebody else\'s goes on. Then the one next door to that.']); } });
  await showSaturday();
}
const loop = (home) => ({
  under: (c) => put(c, 'window', 172, 24, { arg: 'day' }),
  name: 'Tuesday, 7:41 AM', task: 'Somebody\'s by the door', w: 16, h: 11, music: 'tuesday', outside: '#0d0c12', ambient: ['#f3e2c4', '#d9c4b4'], air: 'dust', grey: 0.35, spawns: { stairs: [60, 96, 'right'] }, lights: [[168, 120, 90, '#ffe0a0']], paint: home.paint,
  solid: (x, y) => y < 3 || y > 9 || x < 1 || x > 14,
  ents: (f, W) => { const n = f.loop || 0; return [
    look(128, 60, 'tv', [['narrator', ['It\'s the weather. Cool, clear, wind from the west. No change.', 'It\'s the weather. Cool, clear. No change.', 'It\'s the weather. No change. _No change. No change._'][Math.min(n, 2)]]], { key: 'ltv' + n, solid: [14, 9], reach: [16, 16], light: [60, '#c4d2ea', 0, -14] }),
    look(212, 58, 'fridge', [['narrator', ['Neat blue crosses. Today\'s got one already. He does it first thing.', 'Neat blue crosses, up to today. There\'s a chemistry quiz written in. It has a small star next to it. You didn\'t draw the star.', 'Neat blue crosses, up to today. Up to today. _Up to today._'][Math.min(n, 2)]]], { key: 'lcal' + n, solid: [11, 9], tall: 46 }),
    look(40, 56, 'shelf', [['narrator', 'The clock on the shelf says 7:41.']], { key: 'lclock' + n, solid: [15, 8], reach: [17, 18], tall: 60, re: [['narrator', 'The clock on the shelf says 7:41.', '_You watch it for a whole minute. It says 7:41._']] }),
    look(88, 146, 'coatrack', [['narrator', 'A brown cap, on the end peg.']], { key: 'lrack' + n, solid: [5, 4], reach: [15, 15], tall: 44 }), look(128, 112, 'couch', [['narrator', n > 1 ? 'You sit down. You\'ll just stay here. It\'s 7:41. _It isn\'t going to let you stay here._' : 'There isn\'t time. The bus is at quarter to.']], { key: 'lcouch' + n, solid: [25, 13], reach: [27, 18], tall: 28 }),
    look(204, 118, 'table', [['narrator', 'Your oatmeal bowl, with a spoon in it. You left it for somebody.']], { key: 'lbowl' + n, solid: [12, 8], reach: [17, 17], tall: 22 }),
    { x: 128, y: 177, art: 'door' }, f.rewind ? null : him(f, W),
  ]; },
  onEnter(W) { const f = F(), n = f.loop || 0; if (f.tape) return; if (f.rewind) { W.run(() => rest(W, f)); return; } if (!n && !f.loopIn) { f.loopIn = true; W.run(() => say('narrator', ['It\'s a school day. You\'re late. There\'s toast.', 'You\'ve got your headphones on.'])); } else if (n) W.run(async () => { await wait(0.5); await say('narrator', n === 1 ? '7:41. There\'s toast.' : '7:41. *7:41. 7:41.*'); }); },
});

/* ---------- The white house on Alder Street ---------- */
const far = async (W) => {
  const f = F(); if (f.visit) return say('narrator', { in: 'The door\'s open. You\'ve been. _You don\'t have to do it twice._', door: 'You stand where you stood before. It\'s a good spot. You can see the flowers, and the lamp.', no: 'You look at the door for a bit, from here. That\'s fine. The door doesn\'t mind.' }[f.visit]);
  await T(['narrator', ['It\'s a room with a lamp on. That\'s all you can see from here. A lamp, and a lot of flowers, and the corner of something polished.', 'Mom\'s standing by the door. She\'s leaving exactly enough room for one more person.']], ['mom', [':soft:Hi, sweetie.', 'You came to look at the door. It\'s a pretty good door.']]);
  const a = await choose([{ id: 'in', label: 'Go in', sub: 'With Mom', color: '#ffd66e' }, { id: 'door', label: 'Stay by the door', sub: 'As far as you can go', color: '#8fd0f0' }, { id: 'no', label: 'Go outside', sub: 'You need some air', color: '#9fdc9c' }, { id: 'wait', label: 'In a minute', color: '#b9b2d6' }], { cols: 2, cancel: true }); if (!a || a === 'wait') return;
  if (a === 'in') {
    await say('narrator', ['You go in. You hold Mom\'s sleeve. You\'re taller than she is, and you hold her sleeve.', 'It\'s very quiet, and it isn\'t scary. It just isn\'t him. It\'s his good suit, and his hands, and somebody has done his tie.']); await T(['me', [':worry:...That\'s wrong.', ':worry:The tie. That\'s not how he does it. That\'s a, that\'s a _bank_ knot.']], ['mom', [':soft:So fix it.']]);
    await plate('knot', { rub: true, music: 'page', lines: [['narrator', ['Over, and around, and up through, and don\'t strangle it.', 'You were nine. You had a concert. He tied it on the banister first, so you could see it from the front. Then he undid it, and said, "Now you."', 'It took all evening. He sat on the third stair and said "nearly".']], ['me', [':sad:...Nearly.', ':soft:There.']]] });
    await T(['mom', [':sad:That\'s it. That\'s him.', ':soft:I looked at it for two hours. I couldn\'t think what it was.']], ['narrator', 'You stay about as long as a song. Then you\'re done.']); opened(2);
  } else if (a === 'door') {
    await plate('doorway', { music: 'page', lines: [['narrator', ['You get as far as the edge of the good carpet. Your feet stop. It isn\'t a decision. It\'s just where the floor ends.']], ['mom', ':soft:That\'s as far as I got. This morning. I stood right there for forty minutes.'], ['me', ':worry:What did you do?'], ['mom', [':soft:I told him about the chairs.']], ['narrator', 'So you stand in the doorway, the two of you, and you tell him about the chairs. Forty-three. And the piano bench.', 'Mom does the voice he\'d do, about the piano bench. It\'s a pretty good one.']] }); opened(2);
  } else {
    await plate('step', { music: 'page', lines: [['narrator', 'You go and sit on the front step. It\'s cold, and it\'s bright, and there\'s a whole street out here, just going on.', 'After a minute somebody comes out and sits down next to you. She\'s got a cup of nothing.'], ['tess', [':soft:Watermelon.']], ['me', ':soft:...Watermelon.'], ['tess', [':soft:I never went in, for ours. I told everyone I had. I carried it around for like a year.', 'And then I told my dad, and he said, "Oh, honey, I just went in and stared at the _curtains._"']]] }); opened(1);
  }
  f.visit = a; if (a === 'no') await W.goto('sside', 'hal'); W.checkpoint(); W.refresh();
};
async function guestBook(W) { const f = F(), r = await startBattle('book'); if (r === 'retreat') { W.p.y = 214; W.p.x = 120; W.resetTrail(); return; } f.book2 = r; if (r === 'mercy') { game.state.items.mint += 2; await say('narrator', 'There\'s a glass bowl next to the book. Peppermints. It nudges it toward you with a corner.'); } W.checkpoint(); W.refresh(); }
const hall = inside({ name: 'Halvorsen & Daughter', task: satTask, wall: '#b9a6b6', floor: '#96606e', w: 15, h: 16, exit: ['sside', 'hal'], music: 'carpet', light: '#ffe6c0', ...hallArt, around: cutaway('#f3eee2', 'Halvorsen & Daughter', { roof: 'gable', sign: '#efe6d6' }), ents: (f, W) => [
  { x: 120, y: 66, art: null, draw(c) { put(c, 'flowers', 108, 56, { sx: 0.7, sy: 0.7 }); put(c, 'streetlamp', 128, 58, { arg: 'nap', sx: 0.5, sy: 0.5 }); }, light: [80, '#ffdf9a', 0, -20], reach: [18, 22], tall: 52, mark: () => f.visit ? 'done' : 'star', talk: () => far(W) },
  f.book2 ? look(56, 206, 'foe-book', [['narrator', f.book2 === 'mercy' ? ['You turn to your own line. Somebody\'s drawn a small star next to it.', 'In blue pen. It must be that kind of pen. _It must come with the book._'] : 'It\'s closed. There\'s a ribbon holding the pages in.']], { key: 'gb', scale: 0.4, draw(c) { put(c, 'foe-book', 56, 206, { arg: 'mellow', sx: 0.42, sy: 0.42 }); }, solid: [10, 5], reach: [18, 18], tall: 36 })
    : { x: 120, y: 176, art: 'foe-book', scale: 0.5, shadow: 10, solid: [16, 7], reach: [24, 24], tall: 44, mark: () => 'star', touch: [16, 160, 224, 189], onTouch: guestBook, talk: guestBook },
  look(52, 118, 'photoboard', [['narrator', ['Somebody\'s made a board of photographs. There are sixty-one. Your birthdays. The lake. Rena\'s graduation. {sis} asleep in a laundry basket.', 'He\'s in four of them.']]], { key: 'board', solid: [22, 6], reach: [26, 20], tall: 48, re: [['narrator', ['You look again. Everybody in every one of them is looking straight at the camera, and laughing at something.', '_They\'re looking at him._ He\'s in all sixty-one. You just have to turn around.']]] }),
  person('hal', 178, 214, { day: [[['hal', [':soft:Good afternoon. You\'d be {me}. I\'m Ms. Halvorsen. The "& Daughter".', 'There are no rules in here. There\'s a book, and it\'ll ask you things. You needn\'t answer it.']]], [['hal', [':soft:He used to do our bulbs, you know. All of them. He said a place like this ought to have warm ones.', 'He told my father, "They\'ve had a hard enough day without looking green."']]], [['hal', ':soft:Take a peppermint. Everybody takes a peppermint. I\'ve never seen anyone eat one.']]] }),
  person('okafor', 186, 116, { day: [[['okafor', [':firm:Who ironed that collar? _You_ ironed it. It is not bad. Do not iron it again. Bring it to me at nine.']], late('okafor')], [['okafor', [':soft:I wore the hat. I have it here. It is a man\'s hat. It is two sizes too big. I have had four other hats since.', '_This is the hat._']]]] }),
  person('eds', 60, 152, { day: [[['eds', 'We\'ve been sat here since two.'], ['aed', 'Since ten of.'], ['eds', ':soft:We thought we\'d keep him company. We generally do.']], [['aed', ':soft:Look at that.'], ['eds', 'What?'], ['aed', ':soft:Nothing. I was just doing it for him.']]] }, { sit: 1, pose: 'sit' }), { x: 84, y: 152, art: 'folk', arg: 'aed:sit', who: 'aed', solid: [7, 6] },
  { x: 150, y: 80, art: 'folk', arg: 'mom:down0', who: 'mom', shadow: 7, solid: [6, 5], reach: [14, 14], tall: 42, talk: () => say('mom', f.visit ? ':soft:I\'m okay here, sweetie. Go get some air. Have a cookie. There are cookies.' : ':soft:No hurry. It\'s till four. And then it\'s six again.') },
] });
hall.onEnter = (W) => { const f = F(); if (f.hallIn) return; f.hallIn = true; W.run(() => say('narrator', ['It\'s a house, but too much. The carpet\'s so thick you can\'t hear yourself. Everybody\'s talking like there\'s a baby asleep.', 'The good news is that Crouton has walked straight in, and nobody has stopped him.'])); };

/* ---------- Alder Street, Saturday ---------- */
const whiteHouse = { x: 238, y: 480, draw(c) { put(c, 'house', 240, 482, { arg: 'c', sx: 1.5, sy: 1.5 }); }, light: [40, '#ffe2a6', -14, -20] };
export const makeSatSide = (side) => ({ ...side, name: 'Alder Street, Saturday', task: satTask, spawns: { home: [128, 684, 'up'], main: [128, 116, 'down'], hal: [186, 502, 'left'] }, onEnter: undefined,
  ents: (f) => [
    ...[[14, 716, 'a'], [243, 690, 'b'], [14, 604, 'c'], [243, 582, 'd'], [14, 492, 'b'], [14, 350, 'd'], [243, 330, 'c'], [14, 220, 'a'], [243, 200, 'b']].map(([x, y, arg]) => ({ x, y, art: 'house', arg })), whiteHouse,
    { x: 26, y: 400, art: 'tree' }, { x: 232, y: 266, art: 'tree' }, { x: 24, y: 134, art: 'tree' }, { x: 84, y: 556, art: 'streetlamp', arg: ['fight', 'sorry'].includes(how('lamp')) ? 'off' : 'nap', solid: [4, 4], reach: [14, 16], tall: 54, talk: () => say('narrator', how('lamp') === 'fight' ? 'The streetlamp\'s still dark. A cousin\'s parked too close to it.' : how('lamp') === 'sorry' ? 'The streetlamp. Somebody from the county\'s hung a tag on it. "BULB, MON."' : 'The streetlamp\'s asleep. It was up all night, seeing cars in.') },
    ...[[84, 516, '#6a7f9a'], [84, 460, '#a85a4a'], [84, 404, '#cfc8b4'], [172, 404, '#5c8a6a'], [172, 566, '#8a7fae']].map(([x, y, arg], i) => look(x, y, 'car', [['narrator', ['Arizona plates. No, a rental. There\'s a pink scarf on the back seat.', 'There\'s a bumper sticker. "ASK ME ABOUT MY WATER HEATER".', 'Nine people got out of this car. You counted.', 'A casserole dish is belted into the front seat. Safely.', 'Harlow Sign Co. You\'ve met Wayne once.'][i]]], { key: 'car' + i, arg, solid: [19, 9], reach: [22, 18], tall: 30 })),
    { x: 196, y: 452, art: 'sign', shadow: 0, solid: [4, 4], draw(c) { c.fillStyle = '#5f7f86'; c.fillRect(195, 430, 2.4, 22); c.fillStyle = '#fffdf2'; c.strokeStyle = INK; c.lineWidth = 0.9; c.beginPath(); c.rect(180, 420, 32, 14); c.fill(); c.stroke(); c.fillStyle = INK; c.font = '6px "Patrick Hand"'; c.textAlign = 'center'; c.fillText('HALVORSEN', 196, 426.4); c.fillText('2-4  6-8', 196, 432.4); c.textAlign = 'left'; }, reach: [14, 14], tall: 36, talk: () => say('narrator', ['HALVORSEN & DAUGHTER. 2 TO 4. 6 TO 8.', 'It\'s the same kind of sign as the dentist\'s.']) },
    door(204, 484, 'hal', 'in', { star: (q) => !q.visit && q.plan !== 'no', reach: [22, 20] }),
    person('dot', 72, 634, { day: [[['dot', [':soft:I\'ve been, honey. I went at two on the dot. That\'s a joke he used to make.', 'I told him about the flamingos. I said I\'d keep moving them. _Somebody ought to._']], late('dot')], [['dot', ':soft:They\'re going to do the whole street tonight, you know. Everybody\'s porch. Nobody organized it. I just heard it off somebody who heard it.']]] }, { art: 'dot', arg: '', tall: 36 }),
    ...[60, 46, 84].map((x, i) => ({ x, y: [646, 628, 616][i], art: 'flamingo', flip: i === 1 })), f.was.gladys ? { x: 96, y: 642, art: 'flamingo', flip: true } : null,
    person('gerald', 184, 300, { day: [[['gerald', [':soft:No post tomorrow, it\'s Sunday. So I thought I\'d bring you today\'s by hand.', 'It\'s eighty-one cards. I\'ve put them in order of size. I didn\'t know what else to do for you.']], late('gerald')], [['gerald', ':soft:I did the box at eleven-fifteen last night. I know I\'m on days. I just stood there. It was a nice night for it.']]] }, { art: 'gerald', arg: '', tall: 36 }),
    look(68, 212, 'mailbox', [['narrator', 'The mailbox. It doesn\'t squeak.', 'Somebody\'s left a small can of oil on top, with a note. "WEDS." It\'s not his writing.']], { key: 'smail', solid: [5, 4] }),
    { x: 128, y: 80, touch: [64, 76, 192, 99], onTouch: (w) => w.goto('smain', 'west') }, { x: 128, y: 750, touch: [48, 700, 208, 740], onTouch: (w) => w.goto('shome', 'street') },
  ].filter(Boolean) });

/* ---------- Main Street, Saturday ---------- */
const leafCheck = async (W, f) => {
  if (f.was.leaf) await T(['pim', [':worry:You\'ve still got the red one, right? You\'ve got it _flat?_']], ['me', ':soft:It\'s inside the list. It\'s flat.'], ['pim', ':firm:GOOD.']);
  else { sfx('item'); await T(['pim', [':soft:This one\'s his. It\'s a red one. He gets a red one on Fridays, but he didn\'t come.', ':firm:Don\'t BEND it.']], ['narrator', 'You take the red leaf. You put it inside the visiting hours card, flat.']); }
  f.redleaf = true;
};
const closed = (id, lines, re) => look(dx(id), 194, 'shut', lines, { key: 'sat-' + id, draw(c) { c.save(); c.translate(dx(id) + 9, 172); c.rotate(-0.06); c.fillStyle = '#fffdf2'; c.strokeStyle = INK; c.lineWidth = 0.7; c.beginPath(); c.rect(-6, -5, 12, 10); c.fill(); c.stroke(); c.fillStyle = '#c9483f'; c.fillRect(-4, -2.6, 8, 1); c.fillStyle = INK; c.fillRect(-4, 0, 8, 0.8); c.fillRect(-4, 2, 5, 0.8); c.restore(); }, reach: [12, 18], tall: 44, re });
async function dellSign(W, f) {
  if (f.sign) return say('dell', ':soft:Don\'t look at it now. Look at it tomorrow, when you\'re not expecting it.');
  await T(['dell', [':worry:Oh, thank goodness. I\'ve been up and down this ladder since six.', 'Everything I put up sounds like a mattress sale. "FOREVER". "ONE DAY ONLY". I had "GOODBYE" up there for a whole minute and I nearly fell off.']], ['dell', [':soft:You think of anything? I\'ve got four Es. I\'ve got no Y. I\'ve got a 4 I can turn around, if you squint.']]);
  if (!f.card.dell) await late('dell')();
  const a = await choose([...Object.entries(SIGNS).filter(([id]) => id !== 'mind' || f.was.told !== false).map(([id, s], i) => ({ id, label: s.pick, sub: s.sub, color: ['#ffd66e', '#ff9a7e', '#8fd0f0'][i] })), { id: 'no', label: 'Still thinking', color: '#b9b2d6' }], { cols: 1, cancel: true }); if (!SIGNS[a]) return say('dell', ':soft:Take your time. I\'ll be up here, being wrong.');
  await say('me', { light: ':soft:"We left the light on."', comma: ':soft:"Nice comma, Walt."', mind: ':soft:"Mind how you go."' }[a]); await wait(0.6);
  await say('dell', { light: ['...', ':sad:Oh, that\'s it. That\'s just what it _is._', ':soft:Three Es. I\'ll have one left over. I\'ll keep it in my pocket.'], comma: ['...', ':happy:HA!', ':sad:Ha. Oh, boy. Nobody\'s going to know what it means.', ':soft:_That\'s the best one I ever did,_ and nobody\'s going to know what it means.'], mind: ['...', ':soft:He said that to me every day. I thought he meant the ladder.', ':sad:I think he _did_ mean the ladder.', ':soft:I haven\'t got a Y. "U". He\'d hate that. He\'d write me a note about it.'] }[a]);
  f.sign = a; await plate('letters', { rub: true, music: 'page', lines: [['narrator', ['He goes up. You pass him the letters one at a time. He tells you a thing about each of them. The L came from Harlow. The O used to be a Q.', 'It takes a long time to spell something properly.']], ['dell', ':soft:How\'s it look?'], ['me', a === 'comma' ? ':soft:Bring the comma down a bit.' : ':soft:Left a bit. There.']] });
  giveKeep('comma'); sfx('item'); await say('narrator', 'He gives you something from the bottom of the box. It\'s a comma. It\'s the size of your hand.'); W.checkpoint(); W.refresh();
}
const friendLine = { marcus: [['marcus', [':worry:Do I wear my letter jacket or is that like, showing off? At a, at one of these?']], ['me', ':soft:Wear it.'], ['marcus', ':soft:Okay. Cool. It\'s the only thing I own with buttons.']], june: [['june', [':soft:We\'re closed tomorrow, ten to one. All of us. Bev wrote the signs. She wrote them for the whole _street._']], ['me', ':worry:For shops that are already shut?'], ['june', ':soft:She said they\'d want to be asked.']], theo: [['theo', ['The Filament\'s closing for it too. It\'s never closed. There isn\'t a key.', ':soft:I\'m just going to stand a chair in front of it.']]] };
const smain = { w: MW / 16, h: 26, outside: '#17141f', paint: paintMain('day'), under: warmPanes, spill: paneLight, solid: (x, y) => y < 12 || y > 24, name: 'Main Street, Saturday', task: satTask, music: 'town', sky, ambient: ['#fff6e6', '#efe3d6'], air: 'leaves',
  spawns: { west: [36, 206, 'right'], east: [872, 250, 'left'] },
  ents: (f, W) => [
    { x: 6, y: 250, touch: [0, 192, 18, 400], onTouch: (w) => w.goto('sside', 'main') }, { x: 906, y: 250, touch: [892, 192, 912, 400], onTouch: async (w) => { w.p.x = 878; w.resetTrail(); await say('narrator', 'The lake\'s down there. It\'ll be there Sunday, too. It\'s good like that.'); } },
    marquee('day', () => f.sign ? SIGNS[f.sign].lines : ['SUNDAY', '...']), ...lamps(),
    closed('bev', [['narrator', '"CLOSED SUN. 10 TO 1. You know why. Coffee after." The dot on the I is a small egg.']]), closed('pruitt', [['narrator', '"CLOSED SUN. 10 TO 1. You know why. Coffee after." It\'s in Bev\'s handwriting.']], [['narrator', 'Under it, in very small capitals: "IF URGENT, IT CAN WAIT. P."']]),
    closed('okafor', [['narrator', '"CLOSED SUN. 10 TO 1. You know why. Coffee after."', 'Mrs. Okafor has ironed the sign.']]), closed('arcade', [['narrator', '"CLOSED SUN. 10 TO 1. You know why. Coffee after." Under it: "(there\'s no lock pls just be cool)"']]),
    closed('bank', [['narrator', '"CLOSED SUN. 10 TO 1. You know why. Coffee after."', 'The bank\'s been shut for six years. _She did it anyway._']]), closed('shoe', [['narrator', 'Ostrander Shoes. "CLOSED SUN. 10 TO 1." There\'s one sign on every door in the street.', 'You read all of them. They\'re all the same. You read every one.']]), closed('dime', [['narrator', '"CLOSED SUN. 10 TO 1." It\'s taped next to BACK IN TEN MINUTES.', 'For a second it reads like one long sentence.']]),
    { x: 290, y: 372, art: 'bigbulb', solid: [18, 8], reach: [24, 22], tall: 60, talk: () => say('narrator', ['The biggest light bulb in the Midwest. It hasn\'t been lit since the Works shut.', 'There\'s a moth asleep on it. It\'s an optimist.']) },
    { x: 440, y: 212, art: 'ladder', solid: [6, 4] }, { ...person('dell', 470, 216, { day: [[]] }), mark: () => f.sign ? 'done' : 'star', talk: () => dellSign(W, f) },
    person('bev', 108, 214, { day: [[['bev', ['You eaten? Don\'t answer that, I can see you haven\'t.', ':soft:I\'ve been round with the signs. I did the bank. I did the shoe place. Old Ostrander\'s in Florida! I called him! He said, _"Put it up."_']], late('bev')], [['bev', [':soft:I\'ve got that pickle jar. All those dollars he thought I didn\'t see. I counted it last night.', ':worry:Two thousand, eight hundred and sixty. I\'ve got to do something with it, honey. I can\'t _spend_ it. It\'s his eggs.']], () => { F().jar = true; }], [['bev', ':soft:You think of something, you tell me. You seem to be the one thinking of things.']]] }),
    person('eds', 100, 354, { day: [[['eds', 'We\'re off to Halvorsen\'s at two.'], ['aed', 'Ten of.'], ['eds', ':soft:The kid\'s in the gap.']], [['eds', ':soft:We said she could. Till Sunday.'], ['aed', 'He\'d have said she could.'], ['eds', ':firm:_I_ said she could, Ed.']]] }, { sit: 1, pose: 'sit' }), person('aed', 136, 354, { day: [[['aed', [':soft:She pointed at a bird. First thing she did. Sat down, pointed at a bird.', '_It was a really good bird._']]]] }, { sit: 1, pose: 'sit' }),
    person('pim', 118, 354, { day: [[['pim', [':happy:I\'m sitting! In the GAP! I\'m minding it!', ':soft:Is it tomorrow? When he gets his leaf?']], ['me', ':soft:Yeah. It\'s tomorrow.'], leafCheck], [['pim', ':happy:My legs don\'t touch the ground!']]] }, { sit: 1, pose: 'sit', reach: [12, 22] }),
    person('pruitt', 206, 226, { day: [[['pruitt', [':soft:Not standing by the sign today. Wayne\'s got it. He says he\'ll stand there for me.', 'Nice fella. Never met your... never met Walt. He\'s got a whole notebook of him.']], late('pruitt')], [['pruitt', ['How many chairs has your dad got?', ':worry:Forty-three. Hm. I\'ll bring one. _You always want one more than you need._']]]] }),
    person(f.with === 'theo' ? 'theo' : f.with === 'june' ? 'june' : 'marcus', 684, 222, { day: [friendLine[f.with] || friendLine.marcus, [[f.with, ':soft:See you tomorrow. Or tonight. Or whenever. I\'m around.']]] }),
    person('opal', 820, 236, { day: [[['opal', [':soft:I\'m only up here for bread. I don\'t care for sidewalks.', 'They\'ll want people to talk tomorrow. They\'ll ask you, being a boy with a face like that. You can say no.']], late('opal')], [['opal', ['If you do, say one true thing, and then sit down.', 'Folks go wrong when they try for two.']]]] }),
    f.with !== 'marcus' ? person('marcus', 600, 224, { day: [
      [['marcus', 'Oh, hey.'], ['me', 'Hey.'], ['marcus', ['I was at the pool till ten. Last night.', 'It\'s fine. I had chips.']], async () => { const a = await choose([{ id: 'didnt', label: 'I didn\'t say I\'d come', color: '#c9c5da' }, { id: 'should', label: 'I should\'ve texted', color: '#8fd0f0' }], { cols: 1 }); F().marcus = a;
        if (a === 'didnt') await T(['me', 'I didn\'t say I was coming.'], ['marcus', ['No. I know. You didn\'t.', '...', 'It\'s your week, dude. You can go wherever.']]); else await T(['me', 'I should\'ve texted you.'], ['marcus', ['Yeah.', 'I mean, no. You\'ve got stuff. It\'s your week.', '...', 'Yeah, though. Kinda.']]); }],
      [['marcus', 'I gotta go find a tie. See you, I guess.']]] }) : null,
    f.with !== 'june' ? person('june', 60, 240, { day: [[['june', ['He\'s got a letter in the diner. In the frame, by the register. "TO WHOM IT MAY CONCERN."', 'That\'s mine, that he typed. For college. Bev had a copy _framed._ I have to look at it every shift. GOING PLACES.']]]] }) : null,
  ].filter(Boolean),
  onEnter(W) { const f = F(); if (!f.mainIn) { f.mainIn = true; W.run(() => say('narrator', ['Main Street. There\'s a piece of white paper on every door.', 'Every door. Even the ones that haven\'t opened in years.'])); } },
};

export const satRooms = (home, side) => ({ shome: makeSatHome(home), sside: makeSatSide(side), smain, hal: hall, loop: loop(home) });
