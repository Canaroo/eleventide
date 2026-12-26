// Friday, late. Channel eleven with Nell, and where the last bus goes.
import { put, INK, mix, drawText } from './gfx.js';
import { say, wait, choose } from './ui.js';
import { game, transition, goQuiet } from './core.js';
import { sfx, play, humTune, TUNE_SHORT } from './audio.js';
import { startBattle } from './battle.js';
import { plate } from './plates.js';
import { look, ground } from './roomkit.js';
import { person } from './town.js';
import { showFriday } from './screens.js';
import { cards } from './rules.js';

const F = () => game.state.flags;
/* ---------- Channel eleven: three sets and a sign-off ---------- */
const QUIZ = [
  { q: 'FOR TEN POINTS. WHAT DID HE ALWAYS CARRY IN HIS LEFT POCKET?', a: [['mint', 'Peppermints'], ['key', 'A spare key'], ['tape', 'Blue tape']], right: ['mint', 'key', 'tape'], yes: 'WE\'LL TAKE IT! We\'d have taken any of those! There were a LOT of things in that pocket!' },
  { q: 'FOR TWENTY. WHAT DID HE DO FOR A LIVING?', a: [['bulb', 'He checked that they worked'], ['no', 'I never asked']], right: ['bulb'], yes: 'HE CHECKED THAT THEY WORKED! Eleven thousand bulbs a week, folks, and one at a time!', no: 'Ooh. Well! You asked TODAY, though! The judges say today counts!' },
  { q: 'FOR FIFTY. TUESDAY MORNING. YOU WERE ON YOUR WAY OUT THE DOOR. WHAT DID HE SAY TO YOU?', a: [['h1', 'I had my headphones in'], ['h2', 'I had my headphones in'], ['h3', 'I had my headphones in']], last: true },
];
async function quiz(W) {
  const f = F(); await say('host', [':happy:WELCOME BACK to the only show that\'s ALL about him! It\'s... ^WHAT DID HE SAY?!^', 'I\'m your host! I\'ve got such a lot of teeth! Contestant number one is a boy with a SAD CAT!']); await say('crouton', 'Mrp. (He\'s not sad. It\'s his face.)');
  for (const q of QUIZ) {
    await say('host', q.q); const a = await choose(q.a.map(([id, label], i) => ({ id, label, color: ['#ffd66e', '#8fd0f0', '#ff9a7e'][i] })), { cols: 1, title: 'Your answer?' });
    if (!q.last) { sfx(q.right.includes(a) ? 'win' : 'item'); await say('host', ':happy:' + (q.right.includes(a) ? q.yes : q.no)); continue; }
    goQuiet(1.4); await say('sam', [':sad:I had my headphones in.', ':sad:He said something. He was holding my lunch out. I saw his mouth move. I said "yep".', ':sad:_I don\'t know what it was._']); await wait(0.9);
    await say('host', ['...', '_Oh._', ':soft:Um. It says here... I don\'t have a card for this one, kid. They didn\'t give me a card.']); await say('nell', [':firm:I know what it was.']); await say('sam', ':worry:...You do?'); await say('nell', [':soft:I was on the stairs. It was "Mind how you go."', ':soft:It\'s _always_ "Mind how you go". He says it every day. He said it to the _mailman._']);
    await wait(0.6); await say('sam', ':sad:...'); await say('narrator', 'It was just the ordinary one. He\'d said it four thousand times. _You\'d heard it. You\'d heard it nearly every time._'); await say('host', [':soft:The judges will accept that.', '...That\'s our show.']);
  }
  f.quiz = true; f.open = (f.open || 0) + 1; W.checkpoint(); W.refresh();
}
const channel = {
  name: 'Channel Eleven', w: 16, h: 48, task: (f) => (f.quiz ? 'Sign off' : f.weather ? 'The next show' : 'The weather'), music: 'channel', ambient: ['#a99cd6', '#8fa0cc'], outside: '#0d0b18', pal: 'nell', air: 'dust', dream: true, spawns: { in: [128, 726, 'up'] }, solid: (x, y) => x < 2 || x > 13 || y < 5 || y > 46,
  paint(p, w, h) {
    ground(p, 0, 0, w, h, '#2e2a52'); for (let y = 0; y < h; y += 14) p.line([[0, y], [w, y]], '#4b4580', 0.7, { alpha: 0.5 }); [['#7aa6c9', 480, 700, 'WEATHER'], ['#d9b27a', 290, 460, 'KITCHEN'], ['#b0708a', 100, 270, 'QUIZ']].forEach(([col, a, b, s]) => { ground(p, 26, a, 204, b - a, col); p.rect(26, a, 204, 40, mix(col, '#ffffff', 0.35), { gap: 2.4 }); for (const x of [26, 226]) p.rect(x, a - 8, 5, b - a, '#6d5a4a'); p.line([[26, b], [230, b]], '#f7e6b0', 2); p.text(s, 60, b - 12, mix(col, INK, 0.4), 9); });
    for (let i = 0; i < 12; i++) p.rect(40 + (i % 6) * 32, 104 + Math.floor(i / 6) * 14, 16, 8, ['#ffd66e', '#ff9fb4', '#8fd0f0'][i % 3], { edge: null }); for (const x of [128]) for (let y = 86; y < 740; y += 20) p.dot(x, y, 1.6, '#ffe9a8');
  },
  ents: (f, W) => [
    { x: 76, y: 532, art: 'weathermap', solid: [30, 8] }, f.weather ? look(178, 560, 'foe-weather', [['narrator', f.weather === 'mercy' ? 'The weatherman\'s sitting on the edge of the set with his feet over the side, looking up.' : 'A flat piece of cardboard with half a smile on it.']], { key: 'weather2', scale: f.weather === 'mercy' ? 0.45 : 0.4, arg: 'mellow', rot: f.weather === 'mercy' ? 0 : 1.4, solid: [12, 6], tall: 46 })
      : { x: 150, y: 566, art: 'foe-weather', scale: 0.66, solid: [22, 8], reach: [28, 26], tall: 66, mark: () => 'star', shadow: 14, light: [50, '#a9c4ff', 0, -30], touch: [32, 570, 224, 598], onTouch: (w) => weather(w), talk: (w) => weather(w) },
    look(178, 372, 'stove', [['narrator', '"COOKING WITH NOBODY". There\'s an apron on a hook and something simmering. The recipe card says: "Milk first."', 'The rest of the card is blank.']], { key: 'tvstove', solid: [14, 8], tall: 40, light: [40, '#ffb347', 0, -16], re: [['nell', ':soft:Milk first, then the sugar, then you say "don\'t tell your mother", then the cocoa.'], ['sam', ':worry:You _know_ it?'], ['nell', ':soft:I\'m short. I was always at the height where the stove is.'], ['narrator', 'She tells you all of it. You write it on the back of the list. _It was the one thing you thought was gone._'], () => { if (F().recipe) return; F().recipe = true; game.state.items.cocoa++; sfx('item'); }] }),
    look(66, 378, 'standby', [['narrator', 'PLEASE STAND BY, says the sign. Then, smaller: "You\'re doing it right."']], { key: 'standby', solid: [18, 6], tall: 48 }), { x: 60, y: 190, art: 'podium', solid: [10, 5] }, { x: 196, y: 190, art: 'podium', arg: '#4f78c4', solid: [10, 5] },
    f.weather ? { ...person('host', 128, 168, { day: [[['host', '']]], night: [[['host', '']]] }, { star: () => !f.quiz }), light: [60, '#ffd9a0', 0, -20], touch: f.quiz ? null : [32, 180, 224, 206], onTouch: (w) => quiz(w), talk: async (w) => { if (!f.quiz) return quiz(w); await say('host', ':soft:I\'m still on for another eleven minutes. I don\'t usually get to just... sit.'); } } : null,
    { x: 128, y: 92, art: 'tv', arg: '', mark: () => f.quiz ? 'star' : null, solid: [14, 8], reach: [18, 22], light: [70, '#c4d2ea', 0, -14], talk: (w) => signOff(w) }, { x: 0, y: 0, touch: f.weather ? null : [32, 440, 224, 480], onTouch: () => {} },
  ],
  onEnter(W) { const f = F(); if (!f.tvIn) { f.tvIn = true; W.run(async () => { await say('nell', [':happy:See? I _told_ you it was nice in here.', 'They closed it, but it kept going. It didn\'t have anywhere else to be.']); W.checkpoint(); }); } },
};
async function weather(W) { const f = F(), r = await startBattle('weather'); if (r === 'retreat') { W.p.y = 640; W.resetTrail(); return; } f.weather = r; W.checkpoint(); W.refresh(); }
async function signOff(W) {
  const f = F(); if (!f.quiz) return say('narrator', 'A television, inside the television. It isn\'t your turn yet.');
  await say('narrator', 'The last set is just a chair, a flag, and a small gray sign. SIGN-OFF.'); await say('nell', [':soft:Somebody has to say goodnight. Or it just goes on and on, and it gets _tired._', 'You do the words. I\'ll do the button.']);
  await choose([{ id: 'a', label: 'Goodnight, Wickett', color: '#ffd66e' }, { id: 'b', label: 'Mind how you go', color: '#8fd0f0' }], { cols: 1 }).then((a) => say('sam', a === 'a' ? ':soft:Goodnight, Wickett.' : ':soft:Mind how you go.')); sfx('off'); await wait(0.6);
  f.tv = true; await transition(() => { W.load('fhome', 'tv'); play('still'); W.checkpoint('fhome', 'tv'); }); await say('narrator', ['You\'re on the rug. The TV\'s off. Nell\'s gone up. She skipped the stair that creaks.', 'It\'s very quiet. Except it isn\'t, quite. _There\'s a radio on in the back room._']); W.refresh();
}

/* ---------- The last stop ---------- */
export async function lastStop(W) {
  const f = F(); play('page'); await say('narrator', ['It\'s warm on the bus. Every seat\'s taken, and nobody\'s in them.', 'One by one, along the road, they get off. You hear the bell, and the doors, and then somebody\'s porch.']); if (f.bus === 'fight') await say('narrator', 'One of the headlights is out. It drives slowly, on your account.');
  await say('driver', '_alder street._'); await wait(0.6);
  await plate('lastin', { rub: true, music: 'eleven', lines: [['narrator', ['Somebody in a brown cap gets off ahead of you. He doesn\'t turn around. He\'s humming.', 'He goes up the road with his hands in his pockets, like a person with all the time in the world.', 'The porch light\'s on. The warm one. _You put it there._']], ['sam', [':soft:...Mind how you go.']]], after: async () => { const t = humTune('him', TUNE_SHORT); await wait(Math.max(1.6, t)); await say('narrator', 'He lifts one hand, without looking back. The way you do when you know who it is.'); } });
  await transition(() => { W.load('fhome', 'den'); play('still'); W.checkpoint('fhome', 'den'); }); W.busy = true;
  await say('narrator', ['You wake up on the back room floor, against the door, with the cat on your feet and a brass tag in your hand.', cards(f) >= 8 ? `Your cards have fallen out of your hoodie. ${cards(f)} of them, all in your handwriting, all about somebody you\'d have sworn you knew.` : cards(f) ? `You\'ve got ${cards(f) === 1 ? 'one card' : cards(f) + ' cards'} with writing on. The rest are blank. _There were more people than you thought._` : 'Eleven blank cards. You didn\'t ask anyone. _You weren\'t ready. That\'s a thing that\'s allowed._']);
  await say('narrator', 'It\'s getting light. On the calendar in the kitchen, Saturday\'s square says: "Visiting hours. 2 to 4, and 6 to 8."'); await say('narrator', 'Under it, in your mom\'s smallest writing: _"Do you want to?"_'); await showFriday();
}
export const NIGHT = { channel };
