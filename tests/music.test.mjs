// One tune runs through the score. These keep it there, and keep its ending back until it's earned.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TUNE, LAST, TUNE_NOTES, TUNE_SHORT, bend, bendFor, melodies, trackNames } from '../src/audio.js';
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = (n) => SEMI[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) + (+n.at(-1) + 1) * 12;
const notes = (l) => l.filter((n) => n !== '-' && n !== '.').map(midi), steps = (l) => l.slice(1).map((n, i) => n - l[i]).join();
const has = (mel, part) => (',' + steps(notes(mel)) + ',').includes(',' + steps(notes(part)) + ',');
test('melodies fill whole bars', () => { for (const [k, l] of Object.entries(melodies())) for (const m of l) assert.equal(m.length % 8, 0, k); });
test('his tune is hidden in every place, bent to fit', () => {
  const m = melodies(), minor = bend(TUNE, { minor: true });
  for (const k of ['street', 'sea', 'shed', 'finale', 'eleven', 'long', 'battle', 'boss']) assert.ok(m[k].some((x) => has(x, TUNE) || has(x, minor)), k);
});
test('it is finished in one track only, on the home note', () => {
  const whole = [...TUNE, ...LAST], minor = bend(whole, { minor: true });
  for (const k of trackNames) assert.equal(melodies()[k].some((x) => has(x, whole) || has(x, minor)), k === 'eleven', k);
  assert.equal(notes(LAST).at(-1) % 12, 0); assert.equal(notes(melodies().eleven[0]).at(-1) % 12, 0); assert.equal(TUNE_NOTES - TUNE_SHORT, 3);
});
test('the music sags with cruelty, softens with calm, and muffles at the edge', () => {
  const plain = bendFor({}), cruel = bendFor({ tension: 1 }), hit = bendFor({ mortal: true }), stuck = bendFor({ phase: 2 }), healed = bendFor({ phase: 2, calm: 1 });
  assert.deepEqual(plain, { rate: 1, wow: 0, drop: 0, drive: 0, low: 0 }); assert.ok(cruel.rate < 0.85 && cruel.wow > 0.5 && cruel.drop > 0.1 && cruel.drive > 0); assert.equal(hit.low, 1); assert.ok(stuck.drive > 0.5 && healed.drive === 0 && healed.wow === 0); assert.ok(bendFor({ stop: 1 }).rate < 0.5);
});
