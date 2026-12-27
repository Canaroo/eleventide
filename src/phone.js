// The hero's phone and sketchbook. Both are ordinary things that are saying more than he is.
import { game, setScene, transition } from './core.js';
import { view, put, panel, canvas, Pencil, PAPER, INK, drawText, wrapText, clamp } from './gfx.js';
import { say, choose, inked } from './ui.js';
import { showPad } from './touch.js';
import { sfx } from './audio.js';
import { SMALL_THINGS, SMALL_TOTAL, noticed, cards, CARDS } from './rules.js';
import { cardFor } from './town.js';

/** Messages by how far the night has got. me = he typed it. */
export const THREADS = {
  lads: { name: 'swim guys (muted)', stages: [
    ['u coming sat', 'dude', 'hes prob busy', { me: 'maybe' }, 'say if u need anything ok', 'yeah just say', 'anyway did u see the raccoon video'],
    ['coach says no rush', 'he said it in his nice voice. was horrible', '{m}??', 'its weird without u doing the bad dives'],
    ['we r all coming sunday btw', 'my mom is making me wear a tie', 'we WANT to come. it just came out like that', { me: 'ok' }, { draft: 'thanks. actually can you stand near me' }],
  ] },
  grown: { name: '4 numbers you don\'t know', stages: [
    ['So proud of how you are holding it all together!!', 'You\'re the one they\'ll lean on now, big guy.', 'Look after your sister!!', { draft: 'who\'s looking after' }],
    ['Be strong for everybody. xo', { draft: 'how' }],
    ['You\'re being SO grown up about it.', { draft: 'my phones still in my locker. this is {sis}\'s old one' }],
  ] },
  landline: { name: 'Landline', key: 'landline', stages: [
    ['DEAR {ME}. YOUR SUPPER IS ON THE STOVE UNDER A PLATE. REGARDS.', { me: 'k' }, 'DEAR {ME}. RAIN AT FOUR. COAT IS ON THE HOOK. REGARDS.', { me: 'k' }, 'DEAR {ME}. WHAT IS THE TELEVISION PASSWORD. REGARDS.', { me: 'its password' }, 'IT SAYS THAT IS WRONG. REGARDS.', { me: 'capital P' }, 'WE ARE IN. NICE WORK. REGARDS.'],
  ] },
};
/** Friday's messages. */
const FRIDAY = {
  lads: { name: 'swim guys (muted)', stages: [['marcus saw u in town!!', 'dont make it weird', 'im not', 'u said "saw him in town" like hes a deer', { me: 'im not a deer' }, 'HE LIVES'], ['who has a tie. asking for me', 'my dad has nine', 'can u tie a tie', 'no one can tie a tie. its a myth', { me: 'i can' }, 'WHAT', { draft: 'he taught me on the banister' }]] },
  grown: { name: '9 numbers you don\'t know', stages: [['Thinking of you Sunday!!', 'Will there be parking?', 'Let me know if you need ANYTHING. Anything at all.', { draft: 'can you come and do the dishes' }], ['Such a comfort to your mother.', 'Do you know if it\'s the big church or the small church?', { me: 'small one' }, 'xo']] },
  landline: { name: 'Landline', key: 'landline', stages: [['DEAR {ME}. PLEASE NOTE I HAVE LEARNED TO SEND A PICTURE. REGARDS.', '[a picture of a thumb]', { me: 'thats your thumb' }, 'CORRECT. REGARDS.', 'DEAR {ME}. YOU LEFT YOUR LUNCH. I AM ON THE 11 BUS WITH IT. DO NOT WORRY. REGARDS.', { me: 'k' }]] },
};
const WEEKEND = {
  3: { lads: { name: 'swim guys (muted)', stages: [['what do u say to his mom', '"hi"', 'u cant just say HI', { me: 'you can just say hi' }, 'ok but in what voice'], ['finn is stuck in a tie', 'this is not a joke', 'ok its kind of a joke', { me: 'come at 10' }]] },
    grown: { name: '17 numbers you don\'t know', stages: [['We are outside. Is it the blue house?', 'We are inside. Is it the blue house?', { me: 'no' }, 'What a lovely family anyway.'], ['Lovely to see you today!! You\'ve got so TALL.', 'He would be so proud.', { draft: 'of what' }]] },
    landline: { name: 'Landline', key: 'landline', stages: [['DEAR {ME}. WHAT IS "LOL". REGARDS.', { me: 'laughing out loud' }, 'AT WHAT. REGARDS.', { me: 'just in general' }, 'LOL. REGARDS.']] } },
  4: { lads: { name: 'swim guys', stages: [['on ur lawn', 'is it weird that were on ur lawn', { me: 'a bit' }, 'should we leave the lawn', { me: 'stay on the lawn' }]] },
    grown: { name: 'Tess', stages: [['this is tess. saving you from the unknown numbers', 'its going to be long and then its going to be over', 'granola bar in the left pocket. trust me', { me: 'already did' }]] },
    landline: { name: 'Landline', key: 'landline', stages: [['DEAR {ME}. I AM IN THE THIRD ROW. I AM THE MAN WITH THE TIE. REGARDS.', { me: 'they ALL have ties' }, 'THE GOOD TIE. REGARDS.', { me: 'ok i see you' }, 'I SEE YOU TOO. REGARDS.']] } },
  6: { lads: { name: 'swim guys', stages: [['they moved ur stuff', 'its in the deep end', 'its RINGING', { me: 'its what' }, 'not in a bad way'], ['did u see them get the K down', 'pim is WINNING this town', { me: 'he wants to climb it' }, 'honestly same']] },
    grown: { name: 'Tess', stages: [['we are at a gas station', 'dad is saying goodbye to the gas station', { me: 'well' }, 'WELL'], ['home. its so quiet', 'i have your cats hair on literally everything', { me: 'he says ur welcome' }]] },
    landline: { name: 'Landline', key: 'landline', stages: [['DEAR {ME}. WHERE IS THE GOOD SCREWDRIVER. REGARDS.', { me: 'didnt touch it' }, 'IT IS IN YOUR ROOM. REGARDS.', { me: 'why were u in my room' }, 'LOOKING FOR THE GOOD SCREWDRIVER. REGARDS.', { me: 'you cant just go in my room' }, 'NOTED. SORRY. REGARDS.']] } },
  5: { lads: { name: 'swim guys', stages: [['PRACTICE THURS', 'coach did the nice voice AGAIN', { me: 'im coming' }, 'HES COMING', 'do the bad dive']] },
    grown: { name: 'Theo', stages: [['ok its me again', 'i know its the same day', { me: 'still bad. still ok' }, 'cool. same']] },
    landline: { name: 'Landline', key: 'landline', stages: [[{ me: 'thank you for supper' }, { me: 'DEAR WALT. IT RAINED. THE FERN IS FINE. REGARDS.' }]] } },
};
/** 1 to 4 for the chapters, 5 for the Tuesday after, 6 for the Monday in between. */
const when = () => (game.state.flags.tue ? 5 : game.state.flags.mon ? 6 : game.state.chapter);
const BATTERY = [0, '1% battery. It has been 1% all night.', '2% battery. It\'s been charging since yesterday.', '9% battery. Somebody\'s aunt has your charger.', '100% battery. Somebody plugged it in for you.', '61% battery. It\'s just a phone.', '40% battery. This is {sis}\'s old one. She\'d like it back.'], CHARGE = [0, '1%', '2%', '9%', '100%', '61%', '40%'], LADS = [0, 'Muted. 14 new', 'Muted. 22 new', 'Muted. 31 new', 'You turned them back on', 'Practice, Thursday', 'Something about your locker'];
const stage = () => { const f = game.state.flags; if (game.state.chapter > 1) return f.dusk ? 1 : 0; return f.met ? 2 : f.lamp || f.basket ? 1 : 0; };
export async function openPhone() {
  const f = game.state.flags;
  for (;;) {
    const id = await choose([
      { id: 'lads', label: 'swim guys', sub: LADS[when()], color: '#8fd0f0' }, { id: 'grown', label: when() > 3 ? WEEKEND[when()].grown.name : 'Numbers you don\'t know', sub: when() > 3 ? 'You know this one' : 'They all have your number', color: '#c9c5da' },
      { id: 'landline', label: 'Landline', sub: 'Last message: Tuesday', color: '#ffd66e' }, { id: 'done', label: 'Put it away', color: '#b9b2d6' }], { cols: 2, cancel: true, title: BATTERY[when()] });
    if (!id || id === 'done') return;
    const T = (WEEKEND[when()] || (game.state.chapter === 2 ? FRIDAY : THREADS))[id], list = T.stages[Math.min(stage(), T.stages.length - 1)];
    await chatScreen(T.name, list);
    if (id !== 'landline') continue;
    if (when() > 2) { await say('narrator', { 3: 'It\'s the longest you\'ve ever kept him talking. _It was four minutes._', 4: 'It\'s from last spring. You\'d looked out past the lights, and there he was. Third row. The good tie.',  6: 'You were pretty annoyed about that. You\'d forgotten. You read it a couple of times.', 5: 'One tick.' }[when()]); continue; }
    if (game.state.chapter === 2) { await say('narrator', f.with === 'theo' && f.night2 ? 'You back it up. All of it. It takes eleven minutes. _You don\'t look away from the bar._' : ['You keep scrolling up. There\'s always more. You\'re a little afraid of the top.', f.was?.replied ? '_"thank you for supper."_ Still one tick.' : 'You don\'t type anything. You just hold it.']); continue; }
    if (!f.landline) { await say('narrator', 'You scroll up. It goes back years. There are hundreds.', 'You\'ve sent him one letter at a time. It\'s nearly always the same letter.'); f.landline = true; }
    if (f.replied) { await say('narrator', 'Under it all: _"thank you for supper."_ One tick.'); continue; }
    const a = await choose([{ id: 'type', label: 'Type something', sub: 'You don\'t have to send it', color: '#9fdc9c' }, { id: 'no', label: 'Close it', color: '#b9b2d6' }], { cols: 2, cancel: true });
    if (a !== 'type') continue;
    await say('narrator', 'You type _"k"._ You delete it.', 'You type _"thank you for supper."_', 'You look at it for quite a long time.');
    const b = await choose([{ id: 'send', label: 'Send', color: '#9fdc9c' }, { id: 'no', label: 'Don\'t', color: '#b9b2d6' }], { cols: 2 });
    if (b === 'send') { f.replied = true; f.open = (f.open || 0) + 0.5; sfx('item'); await say('narrator', 'Somewhere in your house, on a shelf, something buzzes once.'); } else await say('narrator', 'It stays there, in gray, where messages wait.');
  }
}

class Page { // anything you look at and tap away
  constructor() { this.t = 0; this.done = new Promise((r) => { this.close = r; }); }
  enter() { showPad('tap'); } press() { if (this.t > 0.35) { sfx('tick'); this.close(); } } update(dt) { this.t += dt; } resize() { this.paper = null; }
}
const show = async (sc) => { const back = game.scene; await transition(() => setScene(sc)); await sc.done; showPad('none'); await transition(() => setScene(back)); };

class Chat extends Page {
  constructor(name, list) { super(); this.name = name; this.list = list; }
  draw(c) {
    const W = view.W, H = view.H, w = Math.min(W - 16, 190), x0 = (W - w) / 2; c.fillStyle = '#17141f'; c.fillRect(0, 0, W, H); const top = view.st + 8, h = H - top - view.sb - 30;
    panel(c, x0, top, w, h, '#4b4a62', '#2b2a3c'); inked(c, this.name, W / 2, top + 7, 13, '#f3ead8'); drawText(c, CHARGE[when()], x0 + w - 8, top + 9, when() > 3 ? '#9fdc9c' : '#ff9072', 9, 'right');
    // Newest at the bottom, like any phone; older ones slide off the top
    const rows = this.list.map((m) => { const mine = m.me || m.draft, s = m.me || m.draft || m, l = wrapText(c, s, w * 0.62, 12); return { mine, draft: !!m.draft, l, h: l.length * 13 + 9 + (m.draft ? 10 : 0) }; });
    let y = top + 32; const total = rows.reduce((a, r) => a + r.h + 6, 0), over = Math.max(0, total - (h - 42)); c.save(); c.beginPath(); c.rect(x0 + 4, top + 26, w - 8, h - 32); c.clip(); y -= over * clamp((this.t - 1.2) / (1 + over / 50), 0, 1);
    rows.forEach((r, i) => { const a = clamp((this.t - i * 0.16) * 5, 0, 1), bw = Math.max(...r.l.map((s) => { c.font = '12px "Patrick Hand"'; return c.measureText(s).width; })) + 16, x = r.mine ? x0 + w - bw - 10 : x0 + 10; c.globalAlpha = a * (r.draft ? 0.6 : 1); panel(c, x, y, bw, r.l.length * 13 + 8, r.mine ? '#2fa79c' : '#8f86b8', r.mine ? '#cdeee6' : PAPER); r.l.forEach((s, j) => drawText(c, s, x + 8, y + 4 + j * 13, INK, 12)); if (r.draft) drawText(c, 'not sent', x0 + w - 12, y + r.l.length * 13 + 8, '#b9b2d6', 8.5, 'right'); y += r.h + 6; });
    c.restore(); c.globalAlpha = 0.6 + Math.sin(this.t * 3) * 0.3; inked(c, 'Tap to go back', W / 2, H - view.sb - 24, 12, '#f3ead8'); c.globalAlpha = 1;
  }
}
const chatScreen = (n, l) => show(new Chat(n, l));

/* ---------- The sketchbook: one doodle for every small thing ---------- */
const DOODLES = [
  ['photo', 'photo', 'thumb', 'every single one', 1], ['bowl', 'table', '', 'band-aid. battery. five bucks.', 0.8], ['books', 'shelf', '', 'granola bars DON\'T come with shelves', 0.6], ['fridge212', 'fridge', '', 'neat blue crosses', 0.62],
  ['tv128', 'tv', 'off', 'too loud (not loud enough)', 0.75], ['couch128', 'couch', '', 'the older dent', 0.55], ['rack', 'coatrack', '', 'sorry, cap', 0.58], ['shoes88', 'shoes', '', 'always polished??', 1.2],
  ['mailbox44', 'mailbox', '', '"hinge, Weds."', 1], ['dot2', 'dot', '', 'she misses the noise', 0.8], ['gladysHome', 'flamingo', '', 'he moved them AT NIGHT', 1.05], ['gerald2', 'gerald', '', 'white envelopes', 0.8],
  ['envelope', 'paperplane', '', '"thinking of you all"', 1.6], ['landline', 'radio', '', 'REGARDS.', 1], ['sea', 'stove', '', '5:10 AM', 0.62], ['mend', 'workbench', '', 'neat tape', 0.42],
];
class Sketchbook extends Page {
  draw(c) {
    const W = view.W, H = view.H, f = game.state.flags, top = view.st + 6, cols = W > 260 ? 8 : 4, rows = DOODLES.length / cols, cw = (W - 14) / cols, ch = Math.min(82, (H - top - view.sb - 66) / rows), n = noticed(f);
    if (!this.paper) { this.paper = canvas(W * 2, H * 2); const b = this.paper.getContext('2d'); b.scale(2, 2); b.fillStyle = PAPER; b.fillRect(0, 0, W, H); const p = new Pencil(b, 8); p.scribble(0, 0, W, H, '#cfc4b0', { gap: 9, w: 0.7, alpha: 0.28 }); for (let y = top + 34; y < H - 20; y += 13) p.line([[4, y], [W - 4, y]], '#8fa9cf', 0.4, { alpha: 0.35, smooth: false }); }
    c.drawImage(this.paper, 0, 0, W, H); drawText(c, 'Small things', W / 2, top, INK, 20, 'center'); drawText(c, n ? `${n} of ${SMALL_TOTAL}` : 'Nothing yet. Look at things twice.', W / 2, top + 22, '#6d6678', 11, 'center');
    DOODLES.forEach(([k, a, arg, cap, s], i) => {
      const x = 7 + (i % cols + 0.5) * cw, y = top + 42 + Math.floor(i / cols) * ch, got = SMALL_THINGS.includes(k) ? (f.seen?.[k] || 0) > 1 : f[k];
      if (!got) { c.save(); c.setLineDash([2.5, 3]); c.strokeStyle = '#b9b0b8'; c.lineWidth = 0.9; c.beginPath(); c.ellipse(x, y + ch * 0.3, cw * 0.27, ch * 0.22, 0.1 * (i % 3 - 1), 0, 7); c.stroke(); c.restore(); return; }
      put(c, a, x, y + ch * (a === 'paperplane' ? 0.38 : 0.56), { arg, sx: s, sy: s, rot: (i % 3 - 1) * 0.06 }); wrapText(c, cap, cw - 4, 8.4).slice(0, 3).forEach((r, j) => drawText(c, r, x, y + ch * 0.6 + j * 8.4, '#4b465c', 8.4, 'center'));
    });
    if (n >= 7) put(c, 'blank', W - 16, H - view.sb - 10, { arg: '3', alpha: 0.5, sx: 0.9, sy: 0.9 });
    c.globalAlpha = 0.6 + Math.sin(this.t * 3) * 0.3; drawText(c, 'Tap to close', W / 2, H - view.sb - 18, INK, 11, 'center'); c.globalAlpha = 1;
  }
}
export const openSketchbook = () => show(new Sketchbook());

/* ---------- The index cards: what people said, for Sunday ---------- */
class Cards extends Page {
  draw(c) {
    const W = view.W, H = view.H, f = game.state.flags, top = view.st + 8, n = cards(f), two = W > 270, cols = two ? 2 : 1, w = Math.min(W - 14, two ? 380 : 210), cw = w / cols, x0 = (W - w) / 2; c.fillStyle = '#6b4a3c'; c.fillRect(0, 0, W, H);
    if (!this.paper) { this.paper = canvas(W * 2, H * 2); const b = this.paper.getContext('2d'); b.scale(2, 2); b.fillStyle = '#8a5f45'; b.fillRect(0, 0, W, H); const p = new Pencil(b, 8); p.scribble(0, 0, W, H, '#5e3e30', { gap: 4, w: 1.6, alpha: 0.4, angle: 0.03 }); } c.drawImage(this.paper, 0, 0, W, H);
    inked(c, 'Index cards', W / 2, top, 18, '#f8f1e2'); inked(c, n ? `${n} of ${CARDS.length}, for Sunday` : 'All blank. That\'s allowed.', W / 2, top + 21, 11, '#ffd66e');
    const got = CARDS.filter((k) => f.card?.[k]), blanks = CARDS.length - got.length, rows = got.map((k) => { const [a, t] = cardFor(k); return { a, l: wrapText(c, t, cw - 26, 10.6) }; }), hs = rows.map((r) => r.l.length * 10.8 + 20), y = Array(cols).fill(0); const at = hs.map((h) => { const i = y.indexOf(Math.min(...y)), q = [i, y[i]]; y[i] += h + 5; return q; });
    const room = H - top - view.sb - 74, over = Math.max(0, Math.max(...y) - room), off = over * clamp((Math.sin(Math.max(0, this.t - 2) * 0.35 - Math.PI / 2) + 1) / 2, 0, 1); c.save(); c.beginPath(); c.rect(0, top + 38, W, room + 4); c.clip();
    for (let i = 0; i < blanks; i++) { const k = y.indexOf(Math.min(...y)), yy = y[k], h = Math.min(30, room - yy); if (h < 14) break; c.globalAlpha = 0.34; panel(c, x0 + k * cw + 3, top + 41 + yy, cw - 6, h, '#8a6a5a', '#e9dcc4'); y[k] += h + 5; } c.globalAlpha = 1; // the ones still waiting
    rows.forEach((r, i) => { const [col, yy] = at[i], x = x0 + col * cw + 3, a = clamp((this.t - i * 0.07) * 6, 0, 1); c.globalAlpha = a; panel(c, x, top + 41 + yy - off, cw - 6, hs[i], '#c9483f', '#fffdf2'); drawText(c, r.a, x + 8, top + 44 + yy - off, '#c9483f', 11.5); r.l.forEach((s, j) => drawText(c, s, x + 8, top + 56 + yy - off + j * 10.8, INK, 10.6)); }); c.restore(); c.globalAlpha = 1;
    if (blanks) inked(c, blanks === 1 ? 'One still blank' : `${blanks} still blank`, W / 2, H - view.sb - 34, 11, '#e6d2b8'); c.globalAlpha = 0.6 + Math.sin(this.t * 3) * 0.3; inked(c, 'Tap to close', W / 2, H - view.sb - 19, 11.5, '#f3ead8'); c.globalAlpha = 1;
  }
}
export const openCards = () => show(new Cards());
