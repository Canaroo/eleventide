import { maxHpFor, XP_LEVELS, ledger } from './rules.js';

// The old working title stays in these names so nobody loses a save.
const SAVE = 'quiet-hours.save', SETTINGS = 'quiet-hours.settings';

export const newState = () => ({
  v: 1, room: 'home', spawn: 'start', pos: null,
  flags: { keys: false, bar: false, lamp: null, basket: null, boss: null, pop: false, socks: [false, false], done: false },
  xp: 0, level: 1, hp: maxHpFor(1),
  items: { cocoa: 3, headphones: 1, bar: 0, pop: 0 },
  stats: { mercy: 0, fight: 0, swings: 0, graze: 0, maxGraze: 0, time: 0 },
  foes: {}, tension: 0, keep: null, keeps: [], chapter: 1, cash: 0,
});
/** Friday morning, remembering Thursday night (`was` comes from rules.carry, or is empty for anyone starting here). */
export function fridayState(was = {}) {
  const s = newState(), lv = Math.max(3, was.level || 0);
  return { ...s, chapter: 2, room: 'fhome', spawn: 'stairs', xp: Math.max(22, was.xp || 0), level: lv, hp: maxHpFor(lv), learned: was.learned || {}, keeps: [...(was.keeps || [])], keep: was.keep || null,
    foes: ledger({ flags: { was } }), items: { thermos: 1, parcel: 3, headphones: was.headphones ?? 1, bar: 1, pop: 1, pie: 0, mint: 0, leaf: 0 }, // he filled the thermos. It's Friday
    flags: { keys: true, cat: true, intro: true, prologue: true, tide: true, socks: [true, true], card: {}, was: { noticed: 0, ...was } } };
}

/** Saturday and Sunday work the same way: a clean day, with everything before it in `was`. */
const weekend = (was, chapter, room, spawn, least) => {
  const s = newState(), lv = Math.max(least, was.level || 0);
  return { ...s, foes: ledger({ flags: { was } }), chapter, room, spawn, xp: Math.max(XP_LEVELS[least - 1], was.xp || 0), level: lv, hp: maxHpFor(lv), learned: was.learned || {}, keeps: [...(was.keeps || [])], keep: was.keep || null,
    items: { headphones: was.headphones ?? 1, pop: 1, pie: 0, mint: 0, leaf: 0, ...was.items, cocoa: 0, thermos: 1, parcel: Math.max(3, was.items?.parcel || 0), bar: Math.max(1, was.items?.bar || 0) },
    flags: { keys: true, cat: true, intro: true, prologue: true, tide: true, socks: [true, true], card: { ...was.card }, with: was.with || 'marcus', was: { noticed: 0, ...was } } };
};
export const saturdayState = (was = {}) => weekend(was, 3, 'shome', 'stairs', 4);
export const sundayState = (was = {}) => weekend(was, 4, 'uhome', 'stairs', 5);
/** Monday carries on from Sunday in the same chapter, so a save made on Sunday walks straight into it. */
export const mondayState = (was = {}) => { const s = weekend(was, 4, 'mhome', 'stairs', 5); return { ...s, flags: { ...s.flags, tie: true, ties: true, pocket: true, inside: true, sat: true, last: was.last || 'keep', jar: was.jar || 'bulb', food: was.food || was.jar || 'bulb', mon: true } }; };

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } };

export function loadState() {
  const s = read(SAVE);
  if (!s || s.v !== 1) return null;
  const d = newState();
  return { ...d, ...s, foes: ledger(s), flags: { ...d.flags, ...s.flags }, items: { ...d.items, ...s.items }, stats: { ...d.stats, ...s.stats } };
}
export const saveState = (s) => write(SAVE, s);
export const clearState = () => { try { localStorage.removeItem(SAVE); } catch { /* storage blocked */ } };

export function loadSettings() {
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const s = { cozy: false, music: true, sfx: true, autoWin: true, lessFlash: calm, ...read(SETTINGS) };
  s.echo ||= { plays: s.seen ? 1 : 0, ends: s.seen ? ['good'] : [], plates: {} }; // what the game quietly remembers between nights
  return s;
}
export const saveSettings = (s) => write(SETTINGS, s);
