// Pure battle rules. No DOM, no canvas, so they can be unit-tested in Node.
import { carryRituals } from './rituals.js';

export const MOODS = ['neutral', 'focused', 'rattled', 'mellow'];
const BEATS = { focused: 'rattled', rattled: 'mellow', mellow: 'focused' };

/** +1 if mood a beats mood b, -1 if it loses, 0 otherwise. */
export function advantage(a, b) {
  if (BEATS[a] === b) return 1;
  if (BEATS[b] === a) return -1;
  return 0;
}
/** The mood that beats `mood`, or null for neutral. */
export function counterTo(mood) {
  return Object.keys(BEATS).find((k) => BEATS[k] === mood) || null;
}
/** Multiplier for calm or damage dealt by `a` against `b`. */
export const dealtMult = (a, b, deep = false) => (deep ? [0.6, 1, 1.75] : [0.75, 1, 1.5])[advantage(a, b) + 1];
/** What a feeling does to you. Feeling the same thing twice deepens it: stronger, and with a cost. */
export const moodFx = (mood, deep = false) => ({
  focused: { graze: deep ? 1.6 : 1.25, hurt: 1, roll: 1 }, // sees everything, so near misses pay
  rattled: { graze: 1, hurt: 1, roll: deep ? 1.5 : 1.2 }, // the meter runs faster
  mellow: { graze: deep ? 0.5 : 0.75, hurt: deep ? 0.75 : 0.88, roll: 1 }, // softer hits, slower wits
}[mood] || { graze: 1, hurt: 1, roll: 1 });
/** Multiplier for damage taken by `a` from `b`. */
export const takenMult = (a, b) => [1.25, 1, 0.7][advantage(a, b) + 1];

/** Calm gained by an ACT. Repeating the same one is worth less each time; answering what it just said is worth more. */
export const HEARD = 1.4;
export function calmGain(base, timesUsed, mine, theirs, deep = false, { scale = 1, again = [1, 0.75, 0.55], heard = false } = {}) {
  return Math.round(base * scale * again[Math.min(timesUsed, 2)] * dealtMult(mine, theirs, deep) * (heard ? HEARD : 1));
}
/** Where a foe changes on the way to 100. Bosses turn twice; Saturday's foes turn once, halfway. */
export const stagesOf = (def) => (def.boss ? [33, 66] : def.turn ? [50] : []);
/** Calm can carry a foe into its next stage, but never past it: nobody skips the part where it changes. */
export const calmCap = (stages, phase) => (phase >= stages.length ? 100 : phase + 1 < stages.length ? stages[phase + 1] - 1 : 99);
/** Slipping right past something earns a little calm, up to a limit each turn. */
export const CLOSE_CALM = 1, CLOSE_MAX = 6;
/** Swing damage. accuracy is 0..1 from the timing bar. */
export function swingDamage(level, accuracy, mine, theirs, deep = false) {
  return Math.max(1, Math.round((8 + level * 2 + accuracy * 14) * dealtMult(mine, theirs, deep)));
}
export function bulletDamage(base, mine, theirs, cozy) {
  return Math.max(1, Math.round(base * takenMult(mine, theirs) * (cozy ? 0.6 : 1)));
}

export const XP_LEVELS = [0, 10, 22, 60, 84, 120, 160];
export const levelFor = (xp) => XP_LEVELS.filter((n) => xp >= n).length;
export const maxHpFor = (level) => 40 + (level - 1) * 5;
/** Over-leveled encounters resolve on contact when the option is on. */
export const autoWins = (level, foeLevel, on) => !!on && level >= foeLevel + 2;

/**
 * Rolling HP. `target` is where the damage says you are, `shown` is where the
 * odometer has got to. You are only out when `shown` reaches zero.
 */
export class RollingMeter {
  constructor(hp, max, rate = 5) {
    this.max = max; this.target = hp; this.shown = hp; this.rate = rate; this.cap = Infinity;
  }
  hurt(n) { this.target = Math.max(0, this.target - n); }
  heal(n) { this.target = Math.min(this.max, this.target + n); }
  /** Crouton's purr: catch the meter where it is, plus a little. */
  steady(bonus) {
    this.target = Math.min(this.max, Math.max(this.target, Math.ceil(this.shown)) + bonus);
    this.cap = Infinity;
  }
  /** Guarantee at least `seconds` before the meter could run out. */
  stretch(seconds) { this.cap = this.shown / seconds; }
  /** Advances the meter; returns how many whole numbers it ticked past. */
  update(dt, speed = 1) {
    const before = Math.ceil(this.shown);
    if (this.shown > this.target) {
      this.shown = Math.max(this.target, this.shown - Math.min(this.rate, this.cap) * speed * dt);
    } else if (this.shown < this.target) {
      this.shown = Math.min(this.target, this.shown + 24 * dt);
      this.cap = Infinity;
    }
    return Math.abs(before - Math.ceil(this.shown));
  }
  get rolling() { return this.shown > this.target; }
  get mortal() { return this.target <= 0 && this.shown > 0; }
  get empty() { return this.shown <= 0; }
}

/** The small things somebody used to do. Each counts once you have really looked. */
export const SMALL_THINGS = ['photo', 'rack', 'tv128', 'couch128', 'fridge212', 'mailbox44', 'shoes88'];
const DEEDS = ['bowl', 'books', 'dot2', 'gerald2', 'sea', 'mend', 'gladysHome', 'envelope', 'landline'];
export const SMALL_TOTAL = SMALL_THINGS.length + DEEDS.length;
/* ---------- Friday ----------
   Eleven people each have one thing to say about him. Each goes on an index card. */
export const CARDS = ['mom', 'dad', 'rena', 'dot', 'gerald', 'bev', 'pruitt', 'okafor', 'opal', 'dell', 'friend'];
export const cards = (f) => CARDS.filter((k) => f.card?.[k]).length;
/** How each meeting ended, by foe. Saves from before version 7 only have it scattered through their flags, so it gathers those up too. */
const KNOWN = { lamp: 'lamp', basket: 'basket', kettle: 'kettle', chair: 'chair', static: 'boss', casserole: 'casserole', hand: 'hand', weather: 'weather', clock: 'clock', bus: 'bus', talk: 'talk', book: 'book2', rewind: 'rewind', goodbye: 'goodbye', calls: 'calls', sign: 'signs' };
export function ledger(s) {
  const f = s.flags || {}, w = f.was || {}, out = {};
  for (const [id, k] of Object.entries(KNOWN)) for (const v of [w[k], f[k]]) if (['mercy', 'fight', 'sorry'].includes(v)) out[id] = v;
  return { ...out, ...w.foes, ...s.foes };
}
/** What Friday needs to know about Thursday night. */
export const carry = (s) => { const f = s.flags; return { rit: carryRituals(f), foes: ledger(s), ending: f.ending || null, noticed: noticed(f), lamp: f.lamp, basket: f.basket, porch: f.porch, envelope: f.envelope, replied: !!f.replied, gladys: !!f.gladysHome, harsh: harsh(s.stats), headphones: s.items.headphones, keeps: s.keeps, keep: s.keep, level: s.level, xp: s.xp, learned: s.learned || {} }; };
export const ERRANDS = ['jacket', 'urn', 'bulb'];
export const errands = (f) => ERRANDS.filter((k) => f[k]).length;
/** morning, dusk or night: the time of day in Wickett. */
export const hour = (f) => (f.night2 ? 'night' : f.dusk ? 'dusk' : 'day');
/** How Friday goes down in the book. */
export const FRIDAYS = {
  asked: { name: 'The Town That Knew Him', hint: 'You asked nearly everybody. They\'d been waiting for someone to.' },
  rough: { name: 'Exact Change', hint: 'You kept your head down, and you got the list done.' },
  some: { name: 'Friday, More Or Less', hint: 'There were eleven people with something to say. You found some of them.' },
};
export const fridayFor = (f, stats) => (harsh(stats) ? 'rough' : cards(f) >= 8 ? 'asked' : 'some');
/* ---------- The weekend ----------
   Each day hands the next one everything it needs. `was` always holds the days before it, laid flat. */
const kept = (s) => ({ rit: carryRituals(s.flags), foes: ledger(s), keeps: s.keeps, keep: s.keep, level: s.level, xp: s.xp, learned: s.learned || {}, items: s.items, noticed: noticed(s.flags), card: { ...s.flags.card } });
export const carryFriday = (s) => { const f = s.flags; return { ...f.was, ...kept(s), with: f.with, den: f.den, wlt: f.wlt, told: !f.phraseLater, recipe: !!f.recipe, leaf: !!f.leaf, tag: !!f.tag, friday: f.friday, casserole: f.casserole, hand: f.hand, harsh: harsh(s.stats) }; };
export const carrySaturday = (s) => { const f = s.flags; return { ...f.was, ...kept(s), visit: f.visit, sign: f.sign, saturday: f.saturday, stork: !!f.stork, redleaf: !!f.redleaf, rewind: f.rewind, snap: f.snap || null, marcus: f.marcus || null, told: true, harsh: harsh(s.stats) }; };
/** Monday picks up from Sunday evening, for anyone starting the day again from the title page. */
export const carrySunday = (s) => { const f = s.flags; return { ...f.was, ...kept(s), last: f.last, jar: f.jar, food: f.food, harsh: harsh(s.stats) }; };
/** Going in, going as far as the door, or not going: all three are Saturday done properly. */
export const SATURDAYS = {
  in: { name: 'The Banister Knot', hint: 'You went in. You stayed for about as long as one song.' },
  door: { name: 'As Far As The Door', hint: 'You went as far as you could go. That\'s a place, too.' },
  no: { name: 'Fresh Air', hint: 'You didn\'t go in. Somebody came and sat on the step with you.' },
  rough: { name: 'A Firm Grip', hint: 'You held on hard, all day. It was that sort of a day.' },
};
export const saturdayFor = (f, stats) => (harsh(stats) ? 'rough' : f.visit || 'no');
/** What you did with the card. None of them is the right one, because all of them are. */
export const LASTS = {
  read: { name: 'One True Thing', hint: 'You stood up, you said it, and then you sat down.' },
  give: { name: 'In Good Hands', hint: 'You gave it to somebody who could carry it.' },
  keep: { name: 'Kept', hint: 'It\'s in your pocket. It doesn\'t have to be anywhere else.' },
};
export const noticed = (f) => f.was ? Math.max(f.was.noticed || 0, Math.round(cards(f) * 0.8)) : SMALL_THINGS.filter((k) => (f.seen?.[k] || 0) > 1).length + DEEDS.filter((k) => f[k]).length;
/** How much of him has been coloured in, 0 to 3. */
export const coloured = (n) => (n >= 7 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0);

/* ---------- Endings ----------
   long:   you fought your way there
   eleven: a second night, both memories, honest with {sis}, and you opened the door that sticks
   good:   you looked twice at things and told {sis} the truth
   empty:  you got everyone home, and never quite asked */
export const ENDINGS = {
  empty: { name: 'The Other Kind', plate: 'end-empty', hint: 'Some things only show if you look at them twice.' },
  long: { name: 'The Long Night', plate: 'end-long', hint: 'You didn\'t stop for anything until you had her by the hand.' },
  good: { name: 'The Good Quiet', plate: 'end-good', hint: 'There is a door at home that sticks. Try it another night.' },
  eleven: { name: 'Eleventide', plate: 'end-eleven', hint: 'All the lamps are asleep.' },
};
export const harsh = (stats) => stats.fight >= 2 && stats.fight >= stats.mercy;
export const honest = (f) => (f.open || 0) >= 2;
/** What the door that sticks still wants, or null if it will open. */
export function doorNeeds(f, stats, plays) {
  if (!plays) return 'later';
  if (harsh(stats)) return 'gentle';
  if (!f.sea) return 'warm';
  if (!f.mend) return 'mended';
  return honest(f) ? null : 'true';
}
export const endingFor = (f, stats) => (f.eleven ? 'eleven' : harsh(stats) ? 'long' : honest(f) && noticed(f) >= 5 ? 'good' : 'empty');

/** One of these can be carried in your pocket. Each changes how a battle feels. */
export const KEEPSAKES = {
  mug: { label: 'Enamel Mug', sub: 'Cocoa heals 12 more' },
  tape: { label: 'Blue Tape', sub: 'HP rolls down slower' },
  feather: { label: 'Pink Feather', sub: 'Near misses earn more' },
  badge: { label: 'Route Badge', sub: 'Start with 50 Focus' },
  button: { label: 'Cuff Button', sub: 'Acts calm a little more' },
  timecard: { label: 'Time Card', sub: 'Hits land 2 softer' },
  comma: { label: 'The Comma', sub: 'Everything takes a small pause' },
};

export function formatTime(sec) {
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
