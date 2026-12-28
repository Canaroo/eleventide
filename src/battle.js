// Turn-based battles: commands, rolling HP, emotions, dodging, and Crouton.
import { plain } from './richtext.js';
import { game, setScene, transition, changeTension, applySettings, plays, how } from './core.js';
import { view, put, panel, meter, drawText, textWidth, clamp, lerp, rng, canvas, Pencil, MOOD, INK, PAPER, mix, rand, wrapText } from './gfx.js';
import { paintStage } from './storybook.js';
import { STAGES } from './stages.js';
import { say, choose, wait, setTextBox, drawNote, inked, abortAll, ABORT, talking } from './ui.js';
import { showPad, setDrag, dir, slowHeld, padMode, currentList, showFocus } from './touch.js';
import { play, sfx, setScore, tapeStop, humTune } from './audio.js';
import { FOES } from './enemies.js';
import { Dodge, BOX } from './dodge.js';
import { RollingMeter, advantage, calmGain, swingDamage, bulletDamage, moodFx, maxHpFor, stagesOf, calmCap } from './rules.js';
import { paceOf } from './voices.js';

const CARD = { fight: '#ff9a7e', act: '#ffd66e', item: '#9fdc9c', cat: '#c9c5da', spare: '#8fd0f0' };
export const PURR = 20;
/** A shape for each card. Drawn at (x, y), about 16 across. */
const pen = (c, col, w = 1.5) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); };
const ICONS = {
  act(c, x, y, col) { pen(c, col); c.ellipse(x, y - 1.5, 8, 6.4, 0, 2.1, 7.9); c.lineTo(x - 5, y + 9); c.closePath(); c.fillStyle = '#fffaf0'; c.fill(); c.stroke(); c.fillStyle = col; for (const o of [-3.4, 0, 3.4]) { c.beginPath(); c.arc(x + o, y - 1.5, 1.05, 0, 7); c.fill(); } },
  cat(c, x, y, col) { pen(c, col); c.ellipse(x, y + 3, 5, 4, 0, 0, 7); c.fill(); for (const [a, b] of [[-6, -2], [-2.3, -5.4], [2.3, -5.4], [6, -2]]) { c.beginPath(); c.ellipse(x + a, y + b, 1.8, 2.4, a * 0.05, 0, 7); c.fill(); } },
  item(c, x, y, col) { pen(c, col); c.rect(x - 5, y - 3, 10, 11); c.fillStyle = '#fffaf0'; c.fill(); c.stroke(); c.beginPath(); c.rect(x - 3.6, y - 7.4, 7.2, 4.4); c.fillStyle = col; c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 5, y + 1.6); c.lineTo(x + 5, y + 1.6); c.stroke(); },
  breathe(c, x, y, col, t) { for (const [o, w, q] of [[-4.4, 6, 0], [0, 8, 1], [4.4, 5, 2]]) { pen(c, col, 1.7); const s = Math.sin(t * 1.7 + q) * 0.8; c.moveTo(x - 8 + s, y + o); c.lineTo(x - 8 + w + s, y + o); c.arc(x - 8 + w + s, y + o - 2.6, 2.6, Math.PI / 2, -Math.PI * 0.75, true); c.stroke(); } },
  spare(c, x, y, col, t, o) { const s = o.ready ? 1.05 + Math.sin(t * 5) * 0.08 : 0.95; c.save(); c.translate(x, y); c.scale(s, s); pen(c, col); c.moveTo(0, 7.5); c.bezierCurveTo(-12, -1, -7, -9.5, 0, -4); c.bezierCurveTo(7, -9.5, 12, -1, 0, 7.5); c.fillStyle = o.ready ? '#ff8f8f' : '#fffaf0'; c.fill(); c.stroke(); c.restore(); },
};
/** What Crouton's face seems to be saying after you've been knocked down. One each time, so they add up. */
const TIPS = ['Crouton is waiting. (Listen to what it says before you ACT.)', 'Crouton blinks slowly. (Its mood has a color. So does yours.)', 'Crouton kneads your arm. (BREATHE when you\'re low. It helps.)', 'Crouton yawns. (The little arrows show where things come in.)', 'Crouton is still here. (He was always going to be.)'];
const CATS = [
  { id: 'purr', label: 'Purr', cost: PURR, sub: 'Stops HP rolling' },
  { id: 'bat', label: 'Bat Wires', cost: 25, sub: 'Weakens attack', calm: 15 },
  { id: 'knock', label: 'Topple', cost: 40, sub: 'Calms, Rattles', calm: 27 },
  { id: 'combo', label: 'Cat-Combo', cost: 60, sub: 'Big calm, +10 HP', calm: 44 },
];
export const ITEMS = {
  cocoa: { label: 'Thermos Cocoa', sub: '+24 HP, Mellow', hp: 24, mood: 'mellow', text: 'You take a sip of cocoa. It\'s still hot. It\'s always still hot.' },
  cup: { label: 'Paper-Cup Cocoa', sub: '+24 HP, Mellow', hp: 24, mood: 'mellow', text: 'Somebody else made this one. It\'s too sweet, and you drink all of it.' },
  parcel: { label: 'Foil Parcel', sub: '+24 HP', hp: 24, text: ['You eat some of it cold, out of the foil, standing up.', 'It\'s good. They\'ve all been good. You keep forgetting to be hungry.'] },
  thermos: { label: 'The Thermos', sub: 'It\'s light', keep: true, free: true, text: ['You unscrew the lid. It\'s empty. You knew that.', 'It still smells of cocoa. You put the lid back on so it keeps smelling of it.'] },
  headphones: { label: 'Headphones', sub: 'Focused, +12 Focus', focus: 12, mood: 'focused', keep: true, text: 'You put one ear on. The world gets a tidy edge around it. The neat blue tape still holds.' },
  bar: { label: 'Granola Bar', sub: '+16 HP', hp: 16, text: 'You eat the granola bar. It fights back a little.' },
  pie: { label: 'Cherry Pie', sub: '+34 HP, Mellow', hp: 34, mood: 'mellow', text: 'You eat the pie. It\'s a dollar eighty and worth two.' },
  mint: { label: 'Peppermint', sub: '+10 HP, Focused', hp: 10, mood: 'focused', text: 'It\'s the kind that comes in a crinkly wrapper. The whole world hears you open it.' },
  leaf: { label: 'A Good Leaf', sub: '+5 HP, somehow', hp: 5, text: 'You don\'t eat it. You just hold it a minute. Fine. That helped.' },
  pop: { label: 'Cherry Pop', sub: 'Rattled, +25 Focus', focus: 25, mood: 'rattled', text: 'You drink the pop. Your eyebrows vibrate.' },
};

/** Two short lines share a page where they fit, so there's less tapping between you and your turn. */
const fold = (lines) => { const out = []; for (const l of [].concat(lines)) { const last = out.at(-1); if (last && (last + l).length < 112 && !/^:\w+:/.test(l)) out[out.length - 1] = `${last} ${l}`; else out.push(l); } return out; };
/** Swing at something that can't be knocked down this many times, and that's how you'll both remember it. */
const ROUGH = 3;

export async function startBattle(id) {
  const back = game.scene, b = new Battle(id);
  sfx('encounter');
  await transition(() => setScene(b), 'scribble');
  const result = await b.result; if (result !== 'retreat') (game.state.foes ||= {})[id] = result;
  await transition(() => setScene(back));
  return result;
}

export class Battle {
  inPlay = true;
  constructor(id) {
    this.id = id; this.def = FOES[id];
    this.result = new Promise((r) => { this.finish = r; });
    this.startItems = { ...game.state.items };
    this.reset();
  }
  /** at: which stage to pick up from after a knock-out. */
  reset(at = 0) {
    const s = game.state; this.pace = paceOf(this.id, this.def.day); this.stages = stagesOf(this.def);
    this.over = false; this.caught = false; this.t = 0;
    this.meter = new RollingMeter(s.hp, maxHpFor(s.level), game.settings.cozy ? 3.4 : 5);
    this.keep = s.keep; this.cut = null; this.motes = [];
    this.focus = this.keep === 'badge' ? 50 : 25; this.mood = 'neutral'; this.foeMood = this.def.mood; this.foeHp = this.def.hp; this.calm = 0; this.calmShown = 0;
    this.used = {}; this.phase = at; if (at) { this.calm = this.calmShown = this.stages[at - 1]; this.focus = Math.max(this.focus, 40); } this.cue = null; this.fine = false; this.back = 0; this.guests = []; this.mute = (at && this.mute) || new Set(); this.shut = false; this.leant = -9; this.steady = false; if (at && this.def.turn) this.foeMood = this.def.turn.mood; this.turn = 0; this.stop = 0; this.ease = false; this.purred = false; this.swings = at || this.tries ? this.swings || 0 : 0;
    this.dodge = null; this.swing = null; this.pops = []; this.shake = 0; this.foeShake = 0; this.bubble = null; this.hop = { cat: 0, boy: 0 };
    this.catX = null; this.clear = 0; this.gone = 0; this.note = ''; this.bgMix = 1; this.bgFrom = this.bgMood = this.foeMood; this.koFade = 0;
  }
  /** The Rewind takes these away, and BREATHE gives them back one at a time. */
  words() { return new Set(this.def.shape === 'yep' ? this.def.acts.filter((a) => a.id !== 'check' && !a.rush).map((a) => a.id) : []); }
  enter() {
    setTextBox(() => this.noteBox);
    setDrag((kind, x, y, type) => this.drag(kind, x, y, type));
    this.bg = {}; this.stage = null; play(this.def.music); showPad('tap'); this.run();
  }
  resize() { this.bg = {}; this.stage = null; }
  /** Where everything goes: header, meters, foe, note or dodge box, then the party and your cards close to the thumb. */
  get L() {
    const top = view.st + 3, bot = view.H - view.sb, extra = Math.max(0, bot - top - 324), hud = top + 33, foot = hud + 120 + extra * 0.26;
    const z = Math.min((view.W - 14) / BOX.w, 1.5, (bot - foot - 72) / BOX.h), ch = Math.min(38, Math.max(31, 50 / view.css) + extra * 0.05), deck = bot - 5 - ch * 2 - 6;
    return { top, hud, foot, bot, z, box: [(view.W - BOX.w * z) / 2, foot + 12], ch, deck, party: deck + 24, S: clamp((deck - foot - 42) / 26, 1.45, 2.1) };
  }
  get noteBox() { return { x: 5, y: this.L.foot + 9, w: view.W - 10, h: 56 }; }
  /** Your cards, and everything in the scene that does the same thing if you tap it instead. */
  hits() {
    const W = view.W, { hud, foot, deck, ch } = this.L, g = 5, full = W - 10, w = (full - g * 2) * 0.31, ready = this.calm >= 100, row = (i) => deck + i * (ch + 6), up = Math.max(foot + 66, deck - 50), h = deck - up - 2;
    return { act: [[5, row(0), full, ch], [W / 2 - 55, hud + 38, 110, foot - hud - 34]], cat: [...(ready ? [] : [[5, row(1), w, ch]]), [W * 0.52, up, W * 0.28, h]], item: [...(ready ? [] : [[5 + w + g, row(1), w, ch]]), [W * 0.24, up, W * 0.27, h]],
      breathe: [[5 + (w + g) * 2, row(1), full - (w + g) * 2, ch]], spare: [[5, row(1), full, ch]], fight: [[2, deck - 6 - Math.max(30, 49 / view.css), Math.max(38, 49 / view.css), Math.max(30, 49 / view.css)]] };
  }

  /* ---------- Flow ---------- */
  /** Has this hint been given before, any day? If not, it has now. */
  told(k) { const s = game.state; if (s.learned?.[k]) return true; s.learned = { ...s.learned, [k]: true }; return false; }
  async run() {
    try {
      await wait(this.tries ? 0.15 : 0.45); if (this.tries === 1 && this.def.back) await say('narrator', this.def.back);
      if (!this.tries) { await say('narrator', this.def.intro); if (plays() && this.def.again) await say('narrator', this.def.again); }
      for (;;) { const end = await this.playerTurn(); if (end) return this.finish(end); await this.foeTurn(); }
    } catch (e) {
      if (e !== ABORT) throw e;
      this.caught = true;
      await this.knockedOut();
    }
  }
  /** What it says next. Never the same thing twice running, except for the one that's going through a list. */
  nextCue() {
    const q = this.def.cues; if (!q?.length || this.calm >= 100 || this.def.minor) return null;
    const from = this.def.inOrder ? [q[(this.turn - 1) % q.length]] : this.turn === 1 && !this.tries ? [q[0]] : q.filter((x) => x !== this.lastCue), cue = from[Math.floor(Math.random() * from.length)]; return (this.lastCue = cue);
  }
  async playerTurn() {
    this.turn++; this.purred = false; await this.visit(); this.cue = this.shut ? null : this.nextCue(); this.shut = false;
    for (;;) {
      this.note = this.meter.mortal ? 'Mortal hit! You\'re only out if the meter rolls to zero. Quick, tap Crouton!' : this.def.status(this);
      const cmds = [{ id: 'act', label: 'ACT' }, { id: 'fight', label: 'FIGHT' }, { id: 'item', label: 'ITEM' }, { id: 'cat', label: 'CAT', glow: this.meter.mortal && this.focus >= PURR }, this.calm >= 100 ? { id: 'spare', label: 'SPARE', glow: true } : { id: 'breathe', label: 'BREATHE' }];
      const rects = this.hits(); for (const i of cmds) i.rects = rects[i.id];
      const cmd = await choose(cmds, { battle: true, start: this.lastCmd || 'act' });
      this.lastCmd = cmd === 'spare' ? 'act' : cmd;
      const r = await this[cmd + 'Cmd']();
      if (r === 'back') continue;
      if (r) return r;
      this.cue = null; await this.checkPhase();
      return null;
    }
  }

  /** Somebody you've met before turns up to help. How near they stand depends on how you left it. */
  async visit() {
    for (;;) {
      const g = this.def.guests?.find((x) => !this.came?.has(x.who) && this.turn >= x.turn && (this.calm < 96 || this.def.letters) && (x.any || how(x.who))); if (!g) return;
      (this.came ||= new Set()).add(g.who); const was = g.any ? 'mercy' : how(g.who), far = was === 'fight', r = g.run(was, this);
      this.guests.push({ art: g.art || FOES[g.who]?.art, arg: g.arg ?? 'mellow', far, t: 0, side: this.guests.length % 2 ? 1 : -1, slot: this.guests.length >> 1 }); sfx('item');
      await say('narrator', fold(r.text)); if (r.calm) this.addCalm(r.calm); if (r.ease) this.ease = true; if (r.focus) this.addFocus(r.focus); if (r.heal) { this.meter.heal(r.heal); this.pop(`+${r.heal}`, '#93dd9c', 'boy'); }
      if (r.calm) { await wait(0.3); await this.checkPhase(); if (this.scripted) this.scripted = false; }
    }
  }
  async fightCmd() {
    this.swings++; game.state.stats.swings++;
    this.swing = { t: 0, done: false, acc: 0 }; showPad('tap');
    while (!this.swing.done) await wait(0.016);
    const acc = this.swing.acc; sfx('swing'); this.hop.boy = 1;
    await wait(0.4); this.swing = null;
    const dmg = swingDamage(game.state.level, acc, this.mood, this.foeMood);
    this.foeHp = Math.max(this.def.boss ? 1 : 0, this.foeHp - dmg); this.foeShake = 0.5; sfx('hit'); this.pop(`${dmg}`, '#ff9a7e', 'foe'); changeTension(this.def.minor ? 1 : 4);
    await wait(0.6);
    if (this.def.boss) { // a swing never calms anything down. It takes the edge off what's coming, and the thing stops talking to you
      this.ease = this.shut = true; const said = { 1: this.def.stubborn, 2: this.def.dent, 4: 'You could do this all night. So could it.' }[this.swings]; if (said) await say('narrator', fold(said));
      return null;
    }
    if (this.foeHp <= 0) return this.win('fight');
    if (this.calm > 0) { this.calm = Math.max(0, this.calm - 12); }
    await say('narrator', acc > 0.8 ? 'A clean hit. The flashlight buzzes in your hand.' : acc > 0.35 ? 'The flashlight connects. The foe flinches.' : 'You mostly hit the evening.');
    return null;
  }
  /** Do nothing, on purpose. It costs the turn and gives you back a little of everything. */
  async breatheCmd() {
    this.hop.boy = 0.6; sfx('breathe'); this.addFocus(15); if (!this.def.letters) { this.meter.heal(6); this.pop('+6', '#93dd9c', 'boy'); } this.steady = true; const fine = this.unfine(), word = [this.cue?.act, 'look', 'say', 'tune', 'blame'].find((k) => this.mute.has(k)), first = !this.breaths; this.breaths = true;
    if (first) await say('narrator', this.def.breathe || 'You breathe in, and you breathe out.'); else await wait(0.7);
    if (fine) { if (this.told('unfine')) this.pop('Not fine', '#8fd0f0', 'boy'); else await say('narrator', 'You aren\'t Fine any more. It\'s sort of a relief.'); }
    if (word) { this.mute.delete(word); sfx('heard'); const label = this.def.acts.find((a) => a.id === word).label; if (this.told('word')) this.pop(label, '#ffe58a', 'boy'); else await say('narrator', `One of your words comes back. _${label}._`); }
    if (this.def.letters) this.letter();
    if (!this.told('breath')) await say('narrator', 'You feel steadier. You\'ll see the next thing coming sooner.');
    return null;
  }
  /** The sign comes down a word at a time, whatever you do to help. */
  letter() { this.addCalm(20); }
  async actCmd() {
    const cards = this.def.acts.filter((a) => !a.need || game.state.flags[a.need]).map((a) => this.mute.has(a.id) ? { id: a.id, label: 'yep', sub: 'yep', color: '#c9c5da' } : { id: a.id, label: a.label, sub: a.sub, color: a.rush ? '#c9c5da' : CARD.act, glow: this.seen && this.cue?.act === a.id });
    if (this.id === 'static' && this.phase === 2 && !this.slipped) { // once, for a moment, a card says something else
      this.slipped = true; const it = cards.find((x) => x.id === 'listen'), was = [it.label, it.sub];
      wait(0.8).then(() => { it.label = 'Turn It Down'; it.sub = 'He\'s asleep'; return wait(0.55); }).then(() => { [it.label, it.sub] = was; }, () => {});
    }
    const id = await choose(cards,
      { cols: 2, cancel: true, inNote: true, title: 'What do you do?' });
    if (!id) return 'back';
    if (this.mute.has(id)) { this.hop.boy = 0.4; this.yeps = (this.yeps || 0) + 1; await say('narrator', this.yeps === 1 ? ['You know exactly what you want to say. You open your mouth.', '"yep," you say.'] : this.yeps === 2 ? ['"yep."', '_It\'s got all your words on there. You\'d have to stop and breathe to get one back._'] : '"yep."'); this.addCalm(2); return null; }
    const act = this.def.acts.find((a) => a.id === id), n = this.used[id] || 0, heard = this.cue?.act === id; this.used[id] = n + 1; this.seen = id === 'check';
    const r = act.run(this, n); if (r.hum) { await this.cutIn('me', act.label, 'soft'); humTune('boy'); }
    if (r.me && !this.fine) this.setMood(r.me);
    this.hop.boy = 1;
    const edge = advantage(this.mood, this.foeMood), mood = this.mood, theirs = this.foeMood, gain = r.calm < 0 ? r.calm : calmGain(r.calm, n, mood, theirs, { scale: this.def.minor ? 1 : this.pace.calm, again: this.pace.again, heard: this.cue && id !== 'check' ? heard : null });
    await say('narrator', fold(r.text));
    if (r.focus) this.addFocus(r.focus);
    if (heard) { sfx('heard'); this.pop('Heard', '#ffe58a', 'foe'); }
    const dull = this.fine && gain > 0; if (this.def.letters) { if (!act.rush) this.letter(); } else this.addCalm(dull ? Math.max(1, Math.round(gain * 0.4)) : gain + (this.keep === 'button' && gain > 0 ? 3 : 0));
    const later = game.state.chapter > 1; // on Thursday nobody explains it. He says it, and it works, and that's that
    if (act.rush && !this.fine) { this.fine = true; this.mood = 'neutral'; sfx('neutral'); this.pop('Fine', '#c9c5da', 'boy'); await wait(0.4); if (later && !this.told('fine')) await say('narrator', ['You feel Fine. Things only hurt half as much. Nothing you say gets through, either.', 'BREATHE, or anything Crouton does, will get you out of it.']); }
    else if (dull && later && !this.told('dull')) await say('narrator', 'You say it from a long way off. It can hardly hear you. (You\'re still Fine.)');
    if (heard && !this.told('heard')) { await wait(0.3); await say('narrator', 'You answered what it said, so it felt heard. That calms it much more.'); }
    if (id === 'check' && this.cue && !this.told('check')) await say('narrator', 'You think you know what it needs next. (Watch for the glowing card.)');
    if (r.foe) this.setFoeMood(r.foe);
    if (r.ease) this.ease = true;
    await wait(0.4);
    if (edge > 0) await this.followUp(mood, theirs);
    if (edge < 0 && !this.told('loss')) await say('narrator', `${MOOD[mood].name} doesn't do much for ${MOOD[theirs].name}. Another feeling might land better.`);
    return null;
  }
  /** Meet its mood and Crouton joins in by himself. He leans on you if you need it, and sits on it if you don't. */
  async followUp(mood, theirs) {
    if (this.def.minor || this.calm >= 100 || this.turn - this.leant < 2) return;
    this.leant = this.turn; this.unfine(); this.hop.cat = 1; sfx('meow'); const low = !this.def.letters && this.meter.target < this.meter.max * 0.55;
    if (low) { this.meter.heal(8); this.pop('Crouton leans. +8', '#93dd9c', 'boy'); } else { this.ease = true; this.pop('Crouton sits on it', '#c9c5da', 'foe'); }
    await wait(0.6); if (!this.told('edge')) await say('narrator', `${MOOD[mood].name} settles ${MOOD[theirs].name}, so that worked extra well. Crouton saw it, too.`);
  }
  /** What the card under your finger would do. Slide off it to change your mind. */
  held(cards) {
    const l = currentList(), it = l && l.down >= 0 ? l.items[l.down] : null; if (!it) return '';
    if (cards) return it.sub ? `${it.label}: ${it.sub}.` : it.label;
    return { act: 'ACT: say or do something. Answer what it just said and it calms much faster.', cat: `CROUTON: he has ${Math.floor(this.focus)} Focus to spend.`, item: 'ITEM: food for HP, and things that change how you feel.', breathe: 'BREATHE: +15 Focus, +6 HP, and you see the next attack sooner.', spare: 'SPARE: let it go, kindly. This ends it.', fight: 'FIGHT: swing the flashlight.' }[it.id];
  }
  /** A slanted close-up slides across the page. */
  async cutIn(who, text, mood = 'firm') { this.cut = { who, text, mood, t: 0 }; sfx('cut'); await wait(1.05); }
  async itemCmd() {
    const bag = Object.entries(game.state.items).filter(([, n]) => n > 0);
    const id = await choose([...bag.map(([k, n]) => ({ id: k, label: ITEMS[k].label + (ITEMS[k].keep ? '' : ` x${n}`), sub: ITEMS[k].sub, color: CARD.item }))], { cols: 2, cancel: true, inNote: true, title: 'What\'s in the bag?' });
    if (!id) return 'back';
    const it = ITEMS[id]; if (it.free) { await say('narrator', it.text); return 'back'; } if (!it.keep) game.state.items[id]--;
    const hp = it.hp + ((id === 'cocoa' || id === 'cup') && this.keep === 'mug' ? 12 : 0);
    if (it.hp) { this.meter.heal(hp); this.pop(`+${hp}`, '#93dd9c', 'boy'); sfx('heal'); }
    if (it.mood) this.setMood(it.mood);
    if (it.focus) this.addFocus(it.focus);
    await say('narrator', fold(it.text));
    return null;
  }
  async catCmd() {
    const id = await choose([...CATS.map((m) => {
      const spent = m.id === 'purr' && this.purred, poor = this.focus < m.cost;
      return { id: m.id, label: `${m.label} (${m.cost})`, sub: spent ? 'Once per turn' : m.sub, color: CARD.cat, disabled: spent || poor, glow: m.id === 'purr' && this.meter.mortal && !poor };
    })], { cols: 2, cancel: true, inNote: true, start: this.meter.rolling ? 'purr' : undefined, title: `${Math.floor(this.focus)} Focus. Purring doesn't use up your turn.` });
    if (!id) return 'back';
    const m = CATS.find((x) => x.id === id);
    this.focus -= m.cost; this.hop.cat = 1; this.unfine();
    if (id === 'purr') {
      const saved = this.meter.mortal;
      this.meter.steady(8); this.purred = true; sfx('purr'); this.pop('steady', '#93dd9c', 'boy');
      await say('crouton', saved ? ':happy:~Mrrrrrrrrrr.~ (The meter stops dead. So, crucially, do you not.)' : ':soft:~Mrrrrrrrrrr.~ (Your heartbeat borrows the rhythm.)');
      return 'back';
    }
    sfx('meow'); await this.cutIn('crouton', m.label + '!', id === 'combo' ? 'happy' : 'smug');
    if (!(this.did ||= new Set()).has(id)) { this.did.add(id); await say('narrator', fold(this.def.cat[id])); }
    if (this.def.letters) this.letter(); else this.addCalm(this.worth(m.calm));
    if (id === 'bat') this.ease = true;
    if (id === 'knock') this.setFoeMood('rattled');
    if (id === 'combo') { this.meter.heal(10); this.pop('+10', '#93dd9c', 'boy'); this.setMood('focused'); this.hop.boy = 1; }
    await wait(0.5);
    return null;
  }
  async spareCmd() {
    return this.def.finale ? this.finale() : this.win('mercy');
  }
  async checkPhase() {
    const b = this.def.returns?.[this.back]; if (b && this.calm >= b.at) { this.back++; this.foeShake = 0.8; sfx('door'); await say('narrator', b.text); this.addCalm(-b.less); if (b.mood) this.setFoeMood(b.mood); return; }
    if (!this.stages.length || this.over || this.phase >= this.stages.length || this.calm < this.stages[this.phase]) return;
    this.phase++; this.foeShake = 0.8; sfx('off'); const again = (this.met ||= new Set()).has(this.phase); this.met.add(this.phase);
    if (this.def.turn) { if (!again) await say('narrator', fold(this.def.turn.text)); this.setFoeMood(this.def.turn.mood); return; }
    if (!again) await say(this.def.voice, fold(this.def.phaseText[this.phase]));
    if (this.phase === 1 && this.def.shape) {
      if (!again && this.def.mortalText) await say(this.def.voice, this.def.mortalText); this.shake = 0.6;
      if (this.def.shape === 'yep') { this.mute = this.words(); sfx('mortal'); await say('narrator', 'You go to answer it, and every single thing you were going to say is "yep". It hasn\'t got you breathing, though.'); }
    } else if (this.phase === 1) {
      await say(this.def.voice, this.def.mortalText);
      this.meter.hurt(999); this.meter.stretch(game.settings.cozy ? 18 : 12); this.focus = Math.max(this.focus, PURR + 5);
      sfx('mortal'); this.shake = 1; this.pop('MORTAL', '#ff6f86', 'boy');
      this.scripted = true;
      await wait(0.9);
    } else if (this.phase === 2 && this.def.humText) { tapeStop(0.9); humTune('him', 5); await wait(1.7); if (!again) await say(this.def.voice, this.def.humText); }
  }
  async foeTurn() {
    if (this.scripted) { // the sign-off hit is the whole turn: go straight back to the menu so Crouton can help
      this.scripted = false; this.setFoeMood('focused'); return;
    }
    const phase = this.def.phases?.[this.phase];
    if (phase) this.setFoeMood(phase.moods[this.turn % phase.moods.length]);
    const calmNow = this.calm >= 60, lines = calmNow ? this.def.calmTaunts : this.def.taunts, soft = this.def.letters;
    const done = this.calm >= 100, list = phase?.attacks || (this.phase && this.def.turn?.attacks) || this.def.attacks;
    const attack = done && this.def.boss ? 'whisper' : list[(this.turn - 1) % list.length], P = this.pace, late = (this.def.turn && this.phase ? 1.08 : 1) * 0.92 ** Math.min(5, Math.max(0, (this.tries || 0) - 1)); // from the second knock-out on, it eases off a little each time
    this.bubble = { text: plain(lines[(this.turn - 1) % lines.length]), t: 2.4 }; if (this.bubble.text.length > 36) this.bubble.t = 3.2;
    const cozy = game.settings.cozy, mood = { rattled: 1.12, mellow: 0.88 }[this.foeMood] || 1;
    const worn = this.def.boss ? 1 - 0.25 * (1 - this.foeHp / this.def.hp) : 1;
    const density = (this.ease ? 0.62 : 1) * (cozy ? 0.75 : 1) * worn * (done ? 0.7 : 1) * P.density * late, speed = mood * P.speed * late * (cozy ? 0.76 : 1) * (this.ease ? 0.9 : 1) * (this.keep === 'comma' ? 0.92 : 1);
    const tell = P.tell * (cozy ? 1.25 : 1) * (this.steady ? 1.4 : 1); this.ease = this.steady = false;
    showPad('dodge');
    await wait(0.35);
    const room = this.def.pace && !done; let kept = 0; if (room && !this.told('pace')) { await say('narrator', ['Its lights make one warm patch on the road, and the patch keeps moving.', 'You can\'t outrun it. _You could keep up with it, though. Stay in the light._']); showPad('dodge'); }
    this.dodge = new Dodge(attack, { speed, density, tell, mood: this.foeMood, pool: room ? { r: cozy ? 21 : 17, v: this.def.pace[this.phase] || 1, onKeep: () => { if (kept < 9) { kept++; this.calm = Math.min(calmCap(this.stages, this.phase), 99, this.calm + 1); this.near = 0.7; } } } : null,
      onHit: (b) => {
        this.shake = soft ? 0.15 : 0.35; sfx('hurt'); this.stop = 0.06; if (!game.settings.lessFlash) globalThis.navigator?.vibrate?.(24); if (soft) return; // up there it only frightens you
        const dmg = Math.max(1, Math.round(bulletDamage(b.dmg || 5, this.mood, this.foeMood, cozy) * moodFx(this.mood).hurt * P.hurt * (this.fine ? 0.5 : 1)) - (this.keep === 'timecard' ? 2 : 0));
        this.meter.hurt(dmg); const { box, z } = this.L; this.pop(`-${dmg}`, '#ff6f86', 'heart'); Object.assign(this.pops.at(-1), { x: box[0] + this.dodge.x * z, y: box[1] + this.dodge.y * z - 18, dx: 0 });
      },
      onGraze: () => { this.addFocus(4 * P.focus * moodFx(this.mood).graze * (this.keep === 'feather' ? 1.4 : 1)); game.state.stats.graze++; } });
    while (!this.dodge.done) await wait(0.016);
    const { hits, grazes } = this.dodge; this.dodge = null; this.bubble = null;
    showPad('none');
    if (this.turn > 1) this.told('thumb'); if (grazes >= 3 && !this.told('graze')) await say('narrator', 'You slipped right past a few of those. _Near misses give Crouton Focus._');
    if (hits === 0 && grazes >= 5) this.setMood('focused'); else if (hits >= 3) this.setMood('rattled');
  }

  /* ---------- Endings ---------- */
  async finale() {
    this.won = 'mercy'; showPad('none'); play(null);
    await this.def.finale(this, { say, wait, sfx, humTune });
    return this.win(this.swings >= ROUGH ? 'fight' : 'mercy', true);
  }
  /** No fanfare, and nothing goes up. It stops, and there's a bit of quiet. */
  async win(how, quiet = false) {
    const s = game.state, minor = this.def.minor;
    showPad('none'); this.won = how; play(null);
    if (!quiet) await say('narrator', fold(how === 'mercy' ? this.def.spare : this.def.beaten)); changeTension(how === 'mercy' ? (minor ? -3 : -10) : minor ? 4 : 22);
    this.leaving = true; await wait(minor ? 0.7 : 1.9);
    if (!minor) s.stats[how]++;
    if (quiet) await say('narrator', this.def.after);
    s.hp = Math.min(maxHpFor(s.level), Math.max(1, Math.ceil(this.meter.shown), Math.round(maxHpFor(s.level) * 0.6)));
    return how;
  }
  async knockedOut() {
    const s = game.state;
    play(null); sfx('lose'); this.dodge = null; this.swing = null; this.bubble = null; this.cue = null; showPad('none'); this.dark = true; const first = !s.losses; s.losses = (s.losses || 0) + 1; this.tries = (this.tries || 0) + 1;
    const at = this.phase; await wait(first ? 0.8 : 0.3); // the first time gets a moment; after that, straight back up
    if (first) await say('narrator', ['The meter rolls to zero. Your knees make a decision without you.', 'Something small and warm headbutts your chin until you open your eyes.']);
    if (this.def.lost && !this.lostOnce) { this.lostOnce = true; await say(this.def.voice, this.def.lost); }
    const opts = [{ id: 'retry', label: this.def.lost ? 'Again' : 'Get up', sub: at ? 'From where it changed' : 'Try this again', color: CARD.act }];
    if (!game.settings.cozy && this.tries >= 2 && !this.told('cozy')) opts.push({ id: 'cozy', label: 'Get up, Cozy', sub: 'Slower bullets, softer hits', color: CARD.item });
    opts.push({ id: 'leave', label: 'Step back', sub: 'Catch your breath', color: '#b9b2d6' });
    const pick = await choose(opts, { title: this.def.boss && this.swings > 1 ? 'Crouton looks at the flashlight. (Hitting this one doesn\'t calm it down.)' : TIPS[(this.tries - 1) % TIPS.length] });
    s.hp = maxHpFor(s.level);
    this.dark = false;
    if (pick === 'leave') return this.finish('retreat');
    if (pick === 'cozy') { game.settings.cozy = true; applySettings(); }
    s.items = { ...this.startItems }; this.reset(at); play(this.def.music); this.run();
  }

  /* ---------- Small helpers ---------- */
  addCalm(n) { this.calm = Math.max(this.phase ? this.stages[this.phase - 1] : 0, Math.min(this.stages.length ? calmCap(this.stages, this.phase) : 100, this.calm + n)); if (n) sfx(n < 0 ? 'back' : 'calm', this.calm); this.pop(n < 0 ? 'Less calm' : n >= 24 ? 'Much calmer' : n >= 10 ? 'Calmer' : 'A bit calmer', n < 0 ? '#ff9a7e' : '#8fd0f0', 'foe'); }
  /** What Crouton's moves are worth today. He gets less out of the harder ones, too, but not by as much as you. */
  worth(n) { return Math.round(n * (this.def.minor ? 1 : (1 + this.pace.calm) / 2)); }
  addFocus(n) { this.focus = Math.min(100, this.focus + n); }
  setMood(m) { if (m === this.mood) return; this.mood = m; sfx(m); this.pop(this.feels, MOOD[m].color, 'boy'); }
  /** Stop being Fine. Returns true if he was. */
  unfine() { const was = this.fine; this.fine = false; return was; }
  get feels() { return this.fine ? 'Fine' : MOOD[this.mood].name; }
  setFoeMood(m) { if (m !== this.foeMood) { this.bgFrom = this.foeMood; this.bgMix = 0; this.foeMood = m; this.pop(MOOD[m].name, MOOD[m].color, 'foe'); } }
  pop(text, color, who) { this.pops.push({ text, color, who, t: 0, dx: rand(-6, 6), slot: this.pops.filter((p) => p.who === who && p.t < 0.35).length }); }
  press(k) { if (this.swing && !this.swing.done && k === 'a') this.stopSwing(); }
  stopSwing() { const s = this.swing; s.acc = Math.max(0, 1 - Math.abs(s.pos - 0.5) * 2.6); s.done = true; if (s.acc > 0.8) this.pop('Nice!', '#ffe58a', 'boy'); }

  drag(kind, x, y, type) {
    const d = this.dodge; if (!d) return;
    const { z, box } = this.L;
    if (kind === 'move') { d.move(x / z, y / z); return; } // the heart travels exactly as far as the finger
    if (kind !== 'start' || type === 'mouse') return;
    // If a finger lands on the heart, lift the heart clear of the thumb.
    const hx = box[0] + d.x * z, hy = box[1] + d.y * z;
    if (Math.abs(x - hx) < 24 && Math.abs(y - hy) < 24) this.lift = (26 - (y - hy)) / z;
  }

  /* ---------- Update ---------- */
  update(dt) {
    this.t += dt; if (this.cut && (this.cut.t += dt) > 1.15) this.cut = null;
    setScore({ calm: this.clearing ? 1 : this.calmShown / 100, phase: this.def.boss ? this.phase : 0, mood: this.foeMood, mortal: this.meter.mortal && !this.won });
    const mode = padMode(), held = this.meter.cap < Infinity; // it waits while you read or choose, and hurries when it's the last of you
    if (!this.over && !this.won) {
      const ticks = this.meter.update(dt, (mode === 'list' || talking() ? 0 : mode === 'battle' ? (held ? 1 : 0.6) : this.dodge ? 0.55 : 0.35) * (this.scripted || held ? 1 : moodFx(this.mood).roll * (this.keep === 'tape' ? 0.68 : 1)));
      if (ticks) sfx('tick');
      if (this.meter.empty) { this.over = true; abortAll(); }
    } else if (this.won) this.meter.update(dt, 0);
    if (this.over && !this.caught) abortAll();
    if (this.swing && !this.swing.done) {
      const s = this.swing; s.t += dt; s.pos = 0.5 - 0.5 * Math.cos(s.t * 2.9);
      if (s.t > 5) { s.acc = 0; s.done = true; }
    }
    if (this.dodge) {
      const v = dir(), sp = (slowHeld() ? 34 : 78) * dt;
      if (v.x || v.y) this.dodge.move(v.x * sp, v.y * sp);
      if (this.lift > 0) { const m = Math.min(this.lift, 140 * dt); this.dodge.move(0, -m); this.lift -= m; }
      if (this.stop > 0) this.stop -= dt; else this.dodge.update(dt);
    } else this.lift = 0;
    this.near = Math.max(0, (this.near || 0) - dt); this.calmShown = lerp(this.calmShown, this.calm, Math.min(1, dt * 5));
    this.bgMix = Math.min(1, this.bgMix + dt * 1.4);
    this.shake = Math.max(0, this.shake - dt * 1.6); this.foeShake = Math.max(0, this.foeShake - dt);
    for (const k of ['cat', 'boy']) this.hop[k] = Math.max(0, this.hop[k] - dt * 2);
    if (this.bubble && (this.bubble.t -= dt) <= 0) this.bubble = null;
    for (const g of this.guests) g.t += dt; for (const p of this.pops) p.t += dt; this.pops = this.pops.filter((p) => p.t < 1.3);
    if (this.catX && this.catX.t < 1) this.catX.t = Math.min(1, this.catX.t + dt / 2.6);
    if (this.clearing) this.clear = Math.min(1, this.clear + dt / 1.8);
    if (this.leaving && !this.def.boss) this.gone = Math.min(1, this.gone + dt * 1.5);
    const away = this.dodge || mode === 'dodge' || this.dark ? 1 : 0; this.away = clamp((this.away || 0) + (away ? dt : -dt) * 4, 0, 1);
    this.koFade = clamp(this.koFade + (this.dark ? dt : -dt) * 1.5, 0, 0.8);
  }

  /* ---------- Draw ---------- */
  /** A tall page of pencilled geometry for one mood; rows are slid sideways when drawn. */
  page(mood) {
    if (this.bg[mood]) return this.bg[mood];
    const m = MOOD[mood], k = Math.min(2, view.k), T = 48, w = view.W + T * 2, h = T * 2, cv = canvas(w * k, h * k), c = cv.getContext('2d');
    c.scale(k, k); c.fillStyle = m.a; c.fillRect(0, 0, w, h);
    const p = new Pencil(c, 40), hue = m.b;
    const boss = this.def.boss;
    for (let y = 0; y < h; y += T) for (let x = 0; x < w + T; x += T) {
      const cx = x + T / 2, cy = y + T / 2;
      for (const dy of [0]) {
        const R = T / 2, dia = (r) => [[cx, cy - r + dy], [cx + r, cy + dy], [cx, cy + r + dy], [cx - r, cy + dy]];
        const o = { edge: hue, ew: 0.9, shade: 0, base: 0, paper: m.a, gap: 2.2, hatch: 0.55 };
        p.poly(dia(R - 1.5), mix(m.a, hue, 0.35), { ...o, hatch: 0.5 });
        if (boss) { p.poly(dia(R * 0.55), mix(m.a, hue, 0.75), o); } else p.oval(cx, cy, R * 0.42, R * 0.42, mix(m.a, hue, 0.8), o);
      }
      p.dot(x, y, 2.4, mix(m.a, hue, 0.9)); p.dot(x, y + T, 2.4, mix(m.a, hue, 0.9));
    }
    return (this.bg[mood] = { cv, T, h, k });
  }
  /** The page behind it all is only redrawn twenty or thirty times a second, at half size, and nobody has ever noticed. */
  drawBg(c) {
    const k0 = Math.min(view.k, 3) / 2, now = this.t, b = this.back2 ||= {}; if (!b.cv || b.key !== view.W + '|' + view.H) Object.assign(b, { cv: canvas(view.W * k0, view.H * k0), key: view.W + '|' + view.H, at: -9 });
    if (now - b.at >= (this.dodge || this.bgMix < 1 ? 1 / 30 : 1 / 20) - 0.004 || now < b.at) { b.at = now; const q = b.cv.getContext('2d'); q.setTransform(k0, 0, 0, k0, 0, 0); this.drawWaves(q); }
    c.drawImage(b.cv, 0, 0, view.W, view.H);
    this.drawStage(c);
  }
  drawWaves(c) {
    const one = (mood, alpha) => {
      const { cv, T, h, k } = this.page(mood), t = this.t * (game.settings.lessFlash ? 0.35 : 1), amp = game.settings.lessFlash ? 3 : { rattled: 11, mellow: 8, focused: 5 }[mood] || 6;
      const fr = { rattled: 0.05, mellow: 0.03, focused: 0.04 }[mood] || 0.04, S = 2;
      c.globalAlpha = alpha;
      for (let y = 0; y < Math.min(view.H, this.L.foot + 4); y += S) {
        const sx = T / 2 + ((t * 7) % T) * 0.5 + Math.sin(y * fr + t * 1.7) * amp, sy = (((y + t * 9 + Math.sin(y * 0.03 + t) * 5) % h) + h) % h;
        const src = Math.min(sy, h - S);
        c.drawImage(cv, sx * k, src * k, view.W * k, S * k, 0, y, view.W, S + 0.5);
      }
      c.globalAlpha = 1;
    };
    if (this.bgMix < 1) one(this.bgFrom, 1);
    one(this.foeMood, this.bgMix);
  }
  drawStage(c) {
    const foot = this.L.foot, key = foot + '|' + view.W + '|' + view.H;
    if (this.stage?.key !== key) { const k = Math.min(view.k, 3), cv = canvas(view.W * k, view.H * k), q = cv.getContext('2d'); q.scale(k, k); const kind = this.def.stage || 'street', p = new Pencil(q, 77); paintStage(p, view.W, view.H, foot, kind); STAGES[kind]?.(p, view.W, foot - 17, foot); this.stage = { cv, key }; }
    c.drawImage(this.stage.cv, 0, 0, view.W, view.H);
    // The one you're facing is the brightest thing in the room
    const pulse = game.settings.lessFlash ? 1 : 1 + Math.sin(this.t * 1.7) * 0.05, col = mix(MOOD[this.foeMood].color, '#000000', 0.5), cy = foot - 46; c.save(); c.globalCompositeOperation = 'screen';
    let g = c.createRadialGradient(view.W / 2, cy, 6, view.W / 2, cy, 92 * pulse); g.addColorStop(0, col); g.addColorStop(0.5, mix(col, '#000000', 0.62)); g.addColorStop(1, '#000000'); c.fillStyle = g; c.fillRect(0, 0, view.W, foot - 12);
    c.translate(view.W / 2, foot + 4); c.scale(1, 0.24); g = c.createRadialGradient(0, 0, 4, 0, 0, 96 * pulse); g.addColorStop(0, mix(col, '#000000', 0.15)); g.addColorStop(1, '#000000'); c.fillStyle = g; c.fillRect(-100, -100, 200, 200); c.restore();
  }
  drawScreen(c, x, y, s) { // the picture on the Midnight Static's screen
    c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.rect(-34, -62, 54, 48); c.clip();
    const still = game.settings.lessFlash, r = rng(Math.floor(this.t * (still ? 2.5 : 10)) + 1), noise = 1 - this.clear;
    if (this.clear > 0) { c.globalAlpha = this.clear; c.fillStyle = '#ffcf73'; c.fillRect(-36, -66, 60, 60); put(c, 'sis', -7, -15, { sx: 1.35, sy: 1.35, alpha: this.clear }); c.globalAlpha = 1; }
    c.globalAlpha = noise * (still ? 0.45 : 0.75);
    const cols = ['#e9ecff', '#8c86ad', MOOD[this.foeMood].color];
    for (let i = 0; i < 150; i++) { c.fillStyle = cols[Math.floor(r() * 3)]; c.fillRect(-34 + r() * 54, -62 + r() * 48, 1 + r() * 3.4, 0.9); }
    c.globalAlpha = noise; c.strokeStyle = PAPER; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
    const wob = Math.sin(this.t * 3), m = this.foeMood;
    for (const e of [-17, 3]) { if (m === 'mellow') { c.moveTo(e - 4, -43); c.quadraticCurveTo(e, -39, e + 4, -43); } else if (m === 'focused') { c.moveTo(e - 4, -44); c.lineTo(e + 4, -44); c.moveTo(e, -44); c.lineTo(e, -40); } else { c.moveTo(e - 3, -47); c.lineTo(e + 3, -41); c.moveTo(e + 3, -47); c.lineTo(e - 3, -41); } }
    c.moveTo(-18, -26 + wob); c.quadraticCurveTo(-12, -30 - wob * 2, -7, -26); c.quadraticCurveTo(-1, -22 + wob * 2, 4, -26 - wob);
    c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.strokeStyle = PAPER; c.lineWidth = 2.6; c.stroke();
    c.restore();
  }
  chip(c, x, y, mood, align = 'left', name = MOOD[mood].name) {
    const m = MOOD[mood], w = textWidth(c, name, 9.5) + 10; if (align === 'right') x -= w;
    panel(c, x, y, w, 13, m.color, mix(m.color, PAPER, 0.35)); drawText(c, name, x + 5, y + 1.6, INK, 9.5);
    return w;
  }
  draw(c) {
    const W = view.W, H = view.H, L = this.L, still = game.settings.lessFlash, sh = this.shake > 0 && !still ? Math.sin(this.t * 60) * this.shake * 4 : 0;
    const menu = padMode() === 'battle', cards = padMode() === 'list';
    c.save(); c.translate(sh, 0);
    this.drawBg(c);
    // Foe
    const base = L.foot - Math.max(0, 22 - (L.foot - L.hud - 120)), s = Math.min(1.32, (base - L.hud - 37) / 88) * (this.def.fit || 1), fx = W / 2 + (this.def.dx || 0) + (this.foeShake > 0 ? Math.sin(this.t * 45) * 3 * this.foeShake : 0);
    c.fillStyle = '#0f0d18'; c.globalAlpha = 0.45; c.beginPath(); c.ellipse(W / 2, base + 1, 46, 6, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    const rattled = this.foeMood === 'rattled', sway = still ? 0 : Math.sin(this.t * (rattled ? 4.4 : 1.6)) * (rattled ? 0.025 : 0.035), sy = s * (1 + Math.sin(this.t * 2) * 0.012);
    this.drawAura(c, fx, base, s, still);
    if (this.gone < 1) put(c, this.def.art, fx, base, { arg: this.foeMood + (this.def.look ? ':' + this.def.look(this) : ''), rot: sway, sx: s, sy, alpha: 1 - this.gone, q: 1.15 });
    for (const g of this.guests) { const k = Math.min(1, g.t * 1.4) * (1 - this.gone), z = s * (g.far ? 0.3 : 0.42), x = W / 2 + g.side * (g.far ? W * 0.43 : W * (0.36 - g.slot * 0.03)) - g.side * g.slot * 2, y = base - 2 - g.slot * 9 - (g.far ? 12 : 0); put(c, g.art, x, y, { arg: g.arg, sx: g.art.startsWith('foe') ? z : z * 2.2, sy: g.art.startsWith('foe') ? z : z * 2.2, alpha: k, rot: still ? 0 : Math.sin(this.t * 1.5 + g.slot * 2 + g.side) * 0.03, q: 1 }); }
    if (this.def.art === 'foe-static') { c.save(); c.translate(fx, base); c.rotate(sway); this.drawScreen(c, 0, 0, s); c.restore(); }

    // What it's saying goes under its feet, and the page moves down to make room, if there is any
    const talkingNow = talking(), idle = (menu || cards) && !talkingNow, said = this.bubble || (this.cue && idle ? (this.cue.plain ??= { text: plain(this.cue.text) }) : null), note = this.noteBox, held = cards && !talkingNow ? this.held(cards) : null; let hint = held || (cards ? currentList()?.title || '' : plain(this.note));
    const under = cards && !talkingNow ? currentList()?.y : null; // on a short screen the cards reach up over the page: fold it to what it has to say, and sit it on top of them
    if (under && under < note.y + note.h + 3) { if (!held) hint = hint.replace(/\s*\([^)]*\)$/, ''); note.h = 11 + wrapText(c, hint, note.w - 20, 12.5).slice(0, 3).length * 13.2; note.y = Math.min(note.y, under - 4 - note.h); }
    const rows = said ? wrapText(c, said.text, Math.min(W - 30, 190), 11.5) : [], bh = said ? 6 + rows.length * 12 : 0; let by = Math.min(L.foot + 7, note.y - 2) - bh;
    if (said && idle && !(under && note.h < 56) && !this.dodge && !this.swing) { const room = clamp(L.party - 37 * L.S - note.y - note.h, 0, bh); note.y += room; by = note.y - bh - 2; }
    // The page in the middle: note, timing bar or dodge box
    if (this.dodge) this.dodge.draw(c, L.box[0], L.box[1], L.z, MOOD[this.foeMood].color, still);
    else if (this.swing) this.drawSwing(c);
    else if (!talkingNow && (menu || cards) && !this.over) drawNote(c, hint, this.meter.mortal ? '#ff6f86' : MOOD[this.foeMood].color, note);
    if (this.dodge && !game.state.learned?.thumb) { const y = L.box[1] + BOX.h * L.z + 16, by = Math.min(y + 30, view.H - view.sb - 26); c.globalAlpha = 0.5; c.strokeStyle = PAPER; c.lineWidth = 1.2; c.setLineDash([3, 3]); c.beginPath(); c.ellipse(W / 2, by, 17, 21, 0, 0, 7); c.stroke(); c.setLineDash([]); c.globalAlpha = 0.9; inked(c, 'Rest your thumb down here and drag', W / 2, y - 9, 11.5, '#f8f1e2'); c.globalAlpha = 1; }
    this.drawParty(c, W, L, menu);

    if (said) {
      const w = Math.max(...rows.map((q) => textWidth(c, q, 11.5))) + 16, tx = clamp(W / 2 - w / 2, 4, W - w - 4);
      panel(c, tx, by, w, bh, MOOD[this.foeMood].color, '#fffaf0'); rows.forEach((q, i) => drawText(c, q, W / 2, by + 2.6 + i * 12, INK, 11.5, 'center'));
    }
    this.drawHud(c, W, L);
    for (const p of this.pops) {
      const foe = p.who === 'foe', x = p.x ?? (foe ? W / 2 + p.dx : this.away > 0.5 ? 40 : W * 0.36), y = (p.y ?? (foe ? base - 48 : this.away > 0.5 ? L.hud + 56 : L.party - 78)) - p.t * 16 - p.slot * 14;
      c.globalAlpha = clamp((1.3 - p.t) * 3, 0, 1); inked(c, p.text, x, y, 15, p.color); c.globalAlpha = 1;
    }
    this.drawCut(c, W, H);
    c.restore();
    if (this.koFade > 0) { c.globalAlpha = this.koFade; c.fillStyle = INK; c.fillRect(0, 0, W, H); c.globalAlpha = 1; put(c, 'crouton', W / 2, base - 10, { arg: Math.sin(this.t * 2) > 0.9 ? 'blink' : 'sit', sx: 2.4, sy: 2.4, q: 2.4 }); }
  }
  /** What the foe's mood does to the air around it. */
  drawAura(c, x, y, s, still) {
    if (this.gone >= 1) return; const m = this.foeMood, col = MOOD[m].color, t = still ? 0.6 : this.t, cy = y - 44 * s; c.save(); c.globalAlpha = (1 - this.gone) * 0.8; c.strokeStyle = col; c.lineCap = 'round';
    if (m === 'rattled') { const f = Math.floor(t * 8), r = rng(f + 7); c.lineWidth = 1.7; for (let i = 0; i < 9; i++) { const a = i * 0.7 + r() * 0.3, R = (50 + r() * 7) * s; c.beginPath(); for (let k = 0; k < 4; k++) { const q = R + k * 5 * s, b = a + (k % 2 ? 0.06 : -0.06); c.lineTo(x + Math.cos(b) * q, cy + Math.sin(b) * q * 0.86); } c.stroke(); } }
    else if (m === 'focused') { for (let i = 0; i < 26; i++) { const a = i * 0.2417 + Math.sin(i * 7) * 0.05, R = (54 + 5 * Math.sin(t * 3 + i * 2)) * s; c.lineWidth = 0.7 + (i % 3) * 0.6; c.beginPath(); c.moveTo(x + Math.cos(a) * R, cy + Math.sin(a) * R * 0.88); c.lineTo(x + Math.cos(a) * 125 * s, cy + Math.sin(a) * 112 * s); c.stroke(); } }
    else if (m === 'mellow') { c.lineWidth = 1.4; for (let i = 0; i < 7; i++) { const k = (t * 0.16 + i / 7) % 1, q = x + ((i * 37) % 110 - 55) * s + Math.sin(t + i) * 5, yy = y - k * 98 * s, r = (3 + (i % 3) * 1.6) * s; c.globalAlpha = (1 - this.gone) * Math.sin(k * Math.PI) * 0.85; c.beginPath(); c.arc(q, yy, r, 0.4, 6.2); c.stroke(); } }
    c.restore();
  }
  drawCut(c, W, H) {
    const k = this.cut; if (!k) return; const a = clamp(k.t * 7, 0, 1), z = clamp((1.15 - k.t) * 7, 0, 1), e = 1 - (1 - a) ** 3, y = H * 0.3, h = 92 * z, left = k.who === 'crouton', col = left ? '#c9c5da' : '#2fa79c', dx = (1 - e) * (left ? -W : W);
    c.save(); c.beginPath(); c.moveTo(-9, y - h / 2 + 10); c.lineTo(W + 9, y - h / 2 - 10); c.lineTo(W + 9, y + h / 2 - 10); c.lineTo(-9, y + h / 2 + 10); c.closePath(); c.fillStyle = mix(col, INK, 0.35); c.fill(); c.save(); c.clip();
    const f = view.still ? 0 : Math.floor(k.t * 16), r = rng(f + 3); c.strokeStyle = mix(col, PAPER, 0.55); for (let i = 0; i < 26; i++) { const yy = y - 56 + r() * 112, x0 = r() * W; c.lineWidth = 0.7 + r() * 2.4; c.globalAlpha = 0.3 + r() * 0.4; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0 + 40 + r() * 70, yy - 7); c.stroke(); } c.globalAlpha = 1;
    put(c, 'face-' + k.who, W * (left ? 0.34 : 0.64) + dx + k.t * (left ? 7 : -7), y + 66, { arg: k.mood, sx: 2.5, sy: 2.5, q: 2.5 }); c.restore();
    for (const [col2, lw] of [[INK, 3.4], [PAPER, 1.4]]) { c.strokeStyle = col2; c.lineWidth = lw; for (const o of [-h / 2, h / 2]) { c.beginPath(); c.moveTo(-9, y + o + 10); c.lineTo(W + 9, y + o - 10); c.stroke(); } } if (z >= 1) inked(c, k.text, W * (left ? 0.7 : 0.3) - dx, y + 8, 21, '#ffe58a'); c.restore();
  }
  /** The hero and Crouton stand behind the cards. The flashlight is off to one side, on its own. */
  drawParty(c, W, L, menu) {
    const y = L.party + this.away * 170, hop = (k) => -Math.sin(this.hop[k] * Math.PI) * 12, S = L.S, list = currentList(), sel = menu && showFocus() ? list.items[list.i].id : null, down = menu && list.down >= 0 ? list.items[list.down].id : null;
    const breathe = view.still ? 0 : Math.sin(this.t * 2.2) * 0.012, wag = (id) => (down === id ? 1.05 : 1), purr = this.meter.mortal && this.focus >= PURR;
    if (this.away < 1) {
      const sh = c.createLinearGradient(0, y - 70, 0, y); sh.addColorStop(0, '#12101c00'); sh.addColorStop(1, '#12101cd0'); c.fillStyle = sh; c.fillRect(-9, y - 70, W + 18, view.H - y + 70);
      put(c, 'me', W * 0.37, y + hop('boy'), { arg: 'up' + (this.hop.boy > 0 ? 1 : 0), sx: S * wag('item'), sy: S * (1 + breathe) * wag('item'), q: S });
      if (!this.catX) put(c, 'crouton', W * 0.66, y - 6 + hop('cat'), { arg: this.hop.cat > 0 ? 'up1' : 'back', sx: S * wag('cat'), sy: S * (1 - breathe) * wag('cat'), q: S });
    }
    if (this.catX) { const t = this.catX.t, k = lerp(S, 1.25, t); put(c, 'crouton', lerp(W * 0.66, W / 2 + 12, t), lerp(L.party, L.foot + 7, t), { arg: t < 1 ? 'up' + (Math.floor(this.t * 7) % 4) : 'back', sx: k, sy: k, q: S }); }
    if (menu) this.drawDeck(c, sel, down, purr);
  }
  /** Four paper cards and a flashlight. Each has its own shape on it, so you can find it without reading. */
  drawDeck(c, sel, down, purr) {
    const W = view.W, h = this.hits(), ready = this.calm >= 100, t = view.still ? 0 : this.t, food = Object.entries(game.state.items).filter(([k, n]) => n > 0 && !ITEMS[k].keep).reduce((a, [, n]) => a + n, 0);
    const card = (id, label, sub, col, o = {}) => {
      const [x, y0, w, ch] = h[id][0], on = down === id || sel === id, y = y0 + (down === id ? 1.5 : 0);
      if (o.glow || on) { c.fillStyle = o.halo || '#ffe58a'; c.globalAlpha = on ? 0.95 : view.still ? 0.8 : 0.5 + 0.4 * Math.sin(this.t * 5); c.fillRect(x - 2.5, y - 2.5, w + 5, ch + 5); c.globalAlpha = 1; }
      c.fillStyle = '#12101caa'; c.fillRect(x + 1.5, y + 2.5, w, ch); panel(c, x, y, w, ch, mix(col, INK, 0.3), mix(col, PAPER, 0.42));
      const wide = w > W * 0.6, room = w - 28; let size = wide ? 15 : 13; while (size > 9 && textWidth(c, label, size) > room) size -= 0.5; const lw = textWidth(c, label, size), x0 = wide ? x + (w - lw - 21) / 2 - 4 : x + Math.max(2, (w - lw - 21) / 2 - 2), cy = y + (sub ? ch / 2 - 4.5 : ch / 2);
      ICONS[id](c, x0 + 10, cy, mix(col, INK, 0.45), t, o); drawText(c, label, x0 + 21, cy - size * 0.62, INK, size); if (!sub) return; let s2 = 9.4; while (s2 > 7.6 && textWidth(c, sub, s2) > w - 6) s2 -= 0.3; drawText(c, sub, x + w / 2, y + ch - 12.2, '#3a3448', s2, 'center');
    };
    card('act', 'ACT', 'Answer it', CARD.act);
    if (ready) card('spare', 'SPARE', 'Let it go', '#ffd66e', { glow: true, ready });
    else { card('cat', 'CAT', purr ? 'Purr. Now!' : `${Math.floor(this.focus)} Focus`, purr ? '#ff9fb4' : CARD.cat, { glow: purr, halo: '#ff9fb4' }); card('item', 'ITEM', food ? `${food} left` : 'Headphones', CARD.item); card('breathe', 'BREATHE', 'Steady yourself', '#a9d8d0'); }
    const [x, y, w, fh] = h.fight[0], on = down === 'fight' || sel === 'fight'; if (on) { c.fillStyle = '#ffe58a'; c.globalAlpha = 0.8; c.fillRect(x, y, w, fh); c.globalAlpha = 1; }
    put(c, 'flashlight', x + w / 2, y + fh - 6, { sx: 0.6, sy: 0.6, rot: 0.25 }); const tw = textWidth(c, 'FIGHT', 10) + 8; panel(c, x + (w - tw) / 2, y + fh - 12.5, tw, 13, mix(CARD.fight, INK, 0.3), mix(CARD.fight, PAPER, on ? 0.2 : 0.6)); drawText(c, 'FIGHT', x + w / 2, y + fh - 11.2, INK, 10, 'center');
  }
  drawSwing(c) {
    const b = this.noteBox, s = this.swing, x0 = b.x + 14, w = b.w - 28, y = b.y + 26;
    panel(c, b.x, b.y, b.w, b.h, MOOD[this.mood].color, PAPER);
    drawText(c, 'Tap when it\'s in the bright middle!', view.W / 2, b.y + 7, INK, 12, 'center');
    c.fillStyle = INK; c.fillRect(x0 - 1, y - 1, w + 2, 17);
    for (const [f, col] of [[1, '#6b7fb0'], [0.55, '#f2a35e'], [0.16, '#ffe26a']]) { c.fillStyle = col; c.fillRect(x0 + w * (0.5 - f / 2), y, w * f, 15); }
    c.save(); c.beginPath(); c.rect(x0, y, w, 15); c.clip(); c.strokeStyle = '#1a182440'; c.lineWidth = 0.7; c.beginPath(); for (let i = -8; i < w; i += 4) { c.moveTo(x0 + i, y + 15); c.lineTo(x0 + i + 5, y); } c.stroke(); c.restore();
    const px = x0 + w * (s.pos ?? 0); c.fillStyle = INK; c.fillRect(px - 2.5, y - 4, 5, 23); c.fillStyle = '#ff6f86'; c.fillRect(px - 1.3, y - 3, 2.6, 21);
  }
  drawHud(c, W, L) {
    const full = this.calm >= 100, mx = 38, mw = W - 50, my = L.top + 19.5; panel(c, 4, L.top, W - 8, 31, MOOD[this.foeMood].color); drawText(c, this.def.name, 10, L.top + 2.4, INK, 11.5); this.chip(c, W - 9, L.top + 3.4, this.foeMood, 'right');
    drawText(c, 'Calm', 10, L.top + 16, INK, 11); if (this.near > 0) { c.fillStyle = '#ffe58a'; c.globalAlpha = Math.min(1, this.near * 2); c.fillRect(mx - 2.5, my - 2.5, mw + 5, 11); c.globalAlpha = 1; }
    meter(c, mx, my, mw, 6, this.calmShown / 100, full ? '#ffd66e' : '#5fb3e0');
    for (const k of this.def.letters ? [20, 40, 60, 80] : this.stages) { const x = mx + mw * k / 100, past = this.calmShown >= k; c.fillStyle = INK; c.fillRect(x - 0.9, my - 2.2, 1.8, 10.4); c.fillStyle = past ? '#ffd66e' : PAPER; c.fillRect(x - 0.4, my - 1.6, 0.8, 9.2); } // the marks are where it changes
    const y = L.hud, m = MOOD[this.mood], lw = Math.round(W * 0.54), mortal = this.meter.mortal;
    panel(c, 4, y, lw, 34, mortal ? '#ff6f86' : m.color);
    drawText(c, '{me}', 10, y + 2.6, INK, 11.5); this.chip(c, lw, y + 3.4, this.mood, 'right', this.feels); this.drawFeeling(c, 4, y + 37);
    if (this.def.letters) drawText(c, 'It\'s only coming down', 10, y + 18.4, '#5a5266', 10.5);
    else { drawText(c, 'HP', 10, y + 18, INK, 11); this.odometer(c, 25, y + 17.5, this.meter.shown, mortal); drawText(c, `/${this.meter.max}`, 47, y + 18, INK, 10.5); if (this.meter.rolling) drawText(c, `to ${Math.max(0, Math.ceil(this.meter.target))}`, lw - 3, y + 18, mortal ? '#b3203f' : '#a4482f', 11.5, 'right'); }
    const x = lw + 7, rw = W - x - 4;
    panel(c, x, y, rw, 34, '#8b8a9c'); drawText(c, 'Focus', x + 6, y + 2.6, INK, 11.5);
    meter(c, x + 7, y + 21, rw - 14, 6, this.focus / 100, '#ffd66e');
    for (const cost of [20, 40, 60]) { c.fillStyle = this.focus >= cost ? INK : '#6d6790'; c.fillRect(x + 7 + (rw - 14) * cost / 100, y + 21, 0.8, 6); }
    // Who has the emotional upper hand
    const e = advantage(this.mood, this.foeMood);
    if (e && !this.dodge && !this.swing && !this.won) {
      const text = e > 0 ? 'You have the edge' : 'It has the edge', tw = textWidth(c, text, 10) + 10;
      panel(c, W - tw - 4, y + 36, tw, 14, e > 0 ? '#93dd9c' : '#ff9072', '#fffaf0'); drawText(c, text, W - tw + 1, y + 38, INK, 10);
    }
  }
  /** How he feels, on his face: the drawing behind him changes as much as he does. */
  drawFeeling(c, x, y) {
    if (this.won || this.dark) return;
    const m = MOOD[this.mood], S = 40, mortal = this.meter.mortal, still = game.settings.lessFlash, ow = this.shake > 0.05, f = Math.floor(this.t * 12), j = still ? 0 : ow || mortal ? 1.5 : 0;
    const face = ow || mortal ? 'worry' : { focused: 'firm', rattled: 'worry', mellow: 'soft' }[this.mood] || 'calm', drift = this.mood === 'mellow' && !still ? Math.sin(this.t * 1.5) * 1.1 : 0;
    panel(c, x, y, S, S, mortal ? '#ff6f86' : m.color);
    c.save(); c.beginPath(); c.rect(x + 2.5, y + 2.5, S - 5, S - 5); c.clip();
    put(c, 'feeling', x + S / 2, y + S / 2, { arg: this.mood });
    put(c, 'face-me', x + S / 2 + Math.sin(f * 12.9) * j, y + S + 1 + Math.sin(f * 7.7) * j + drift, { arg: face, sx: 0.76, sy: 0.76 });
    c.restore();
  }
  /** Mechanical digits that roll past each other. */
  odometer(c, x, y, v, hot) {
    const frac = v - Math.floor(v), ones = v % 10, tens = Math.floor(v / 10) + (ones > 9 ? ones - 9 : 0);
    [tens, ones].forEach((pos, i) => {
      const dx = x + i * 10.5, d = Math.floor(pos), f = i ? frac : pos - d;
      c.fillStyle = INK; c.fillRect(dx, y - 1, 9.8, 14); c.fillStyle = hot ? '#5a1f33' : '#2f2b46'; c.fillRect(dx + 0.8, y - 0.2, 8.2, 12.4);
      c.save(); c.beginPath(); c.rect(dx, y, 9.8, 12); c.clip();
      const col = hot ? '#ffb3bf' : '#fff3d6';
      drawText(c, String(d % 10), dx + 4.9, y + 0.6 + f * 12, col, 12.5, 'center'); drawText(c, String((d + 1) % 10), dx + 4.9, y + 0.6 + (f - 1) * 12, col, 12.5, 'center');
      c.restore();
    });
  }
}
