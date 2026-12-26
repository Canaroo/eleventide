import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/rules.js';
import { FOES, allLines } from '../src/enemies.js';
import { ATTACKS } from '../src/dodge.js';

test('emotion triangle is a full loop', () => {
  for (const [a, b] of [['focused', 'rattled'], ['rattled', 'mellow'], ['mellow', 'focused']]) {
    assert.equal(R.advantage(a, b), 1); assert.equal(R.advantage(b, a), -1); assert.equal(R.counterTo(b), a);
    assert.ok(R.dealtMult(a, b) > 1 && R.takenMult(a, b) < 1);
  }
  assert.equal(R.advantage('neutral', 'rattled'), 0); assert.equal(R.advantage('mellow', 'mellow'), 0);
});
test('HP rolls down instead of dropping, and a lethal hit can be healed in time', () => {
  const m = new R.RollingMeter(40, 40, 5);
  m.hurt(99); assert.equal(m.shown, 40); assert.ok(m.mortal && !m.empty);
  m.update(2); assert.equal(m.shown, 30);
  m.heal(12); m.update(100); assert.equal(m.shown, 12); assert.ok(!m.empty);
  m.hurt(99); m.update(100); assert.ok(m.empty);
});
test('purr catches the meter where it is', () => {
  const m = new R.RollingMeter(40, 40, 5); m.hurt(999); m.update(4); m.steady(8);
  assert.equal(m.target, 28); m.update(9); assert.equal(m.shown, 28); assert.ok(!m.rolling);
});
test('a stretched meter leaves the promised time', () => {
  const m = new R.RollingMeter(6, 40, 5); m.hurt(999); m.stretch(12); m.update(11.9); assert.ok(!m.empty); m.update(0.2); assert.ok(m.empty);
});
test('repeating an act is worth less', () => assert.ok(R.calmGain(20, 0, 'neutral', 'neutral') > R.calmGain(20, 1, 'neutral', 'neutral')));
test('levels and auto-win', () => {
  assert.deepEqual([0, 9, 10, 22, 60].map(R.levelFor), [1, 1, 2, 3, 4]);
  assert.ok(R.autoWins(3, 1, true)); assert.ok(!R.autoWins(3, 1, false)); assert.ok(!R.autoWins(2, 1, true));
  assert.equal(R.levelFor(FOES.lamp.xp + FOES.basket.xp), 3);
});
test('every foe can be spared by acts alone', () => {
  for (const [id, f] of Object.entries(FOES)) {
    let calm = 0, me = 'neutral', foe = f.mood; const used = {};
    let turns = 0;
    for (; calm < 100 && turns < 30; turns++) {
      const a = f.acts.filter((x) => x.id !== 'check')[turns % (f.acts.length - 1)], n = used[a.id] || 0; used[a.id] = n + 1;
      const r = a.run({ phase: 0 }, n); me = r.me || me; calm += R.calmGain(r.calm, n, me, foe); foe = r.foe || foe;
    }
    assert.ok(turns <= 9, `${id} took ${turns} turns`);
  }
});
test('attacks exist and every line fits a dialogue page', () => {
  for (const f of Object.values(FOES)) for (const a of [...f.attacks, ...(f.phases || []).flatMap((p) => p.attacks)]) assert.ok(ATTACKS[a], a);
  for (const l of allLines()) assert.ok(l && l.length < 125, `too long: ${l}`);
});
test('a feeling gets stronger when it deepens, and always costs something', () => {
  assert.ok(R.dealtMult('focused', 'rattled', true) > R.dealtMult('focused', 'rattled')); assert.ok(R.dealtMult('rattled', 'focused', true) < R.dealtMult('rattled', 'focused'));
  assert.ok(R.moodFx('focused', true).graze > R.moodFx('focused').graze); assert.ok(R.moodFx('rattled', true).roll > R.moodFx('rattled').roll && R.moodFx('rattled').roll > 1);
  const m = R.moodFx('mellow', true); assert.ok(m.hurt < R.moodFx('mellow').hurt && m.graze < 1); assert.deepEqual(R.moodFx('neutral'), { graze: 1, hurt: 1, roll: 1 });
});
test('noticing small things colours him in', () => {
  assert.equal(R.noticed({}), 0); assert.equal(R.noticed({ seen: { photo: 1 } }), 0); assert.equal(R.noticed({ seen: { photo: 2, rack: 5 }, dot2: true }), 3);
  assert.equal(R.noticed({ seen: Object.fromEntries(R.SMALL_THINGS.map((k) => [k, 2])), bowl: true, books: true, dot2: true, gerald2: true, sea: true, mend: true, gladysHome: true, envelope: 'kept', landline: true }), R.SMALL_TOTAL); assert.deepEqual([0, 2, 4, 7, 11].map(R.coloured), [0, 1, 2, 3, 3]);
});
test('every ending can be reached, and only one at a time', () => {
  const kind = { mercy: 3, fight: 0 }, cruel = { mercy: 1, fight: 2 }, saw = { seen: { photo: 2, rack: 2 }, dot2: true, sea: true, mend: true };
  assert.equal(R.endingFor({}, kind), 'empty'); assert.equal(R.endingFor({ ...saw }, kind), 'empty'); assert.equal(R.endingFor({ open: 3 }, kind), 'empty');
  assert.equal(R.endingFor({ ...saw, open: 2 }, kind), 'good'); assert.equal(R.endingFor({ ...saw, open: 4 }, cruel), 'long'); assert.equal(R.endingFor({ ...saw, open: 2, eleven: true }, kind), 'eleven');
  assert.equal(R.endingFor({ ...saw, open: 2 }, { mercy: 3, fight: 2 }), 'good'); // two bad moments don't undo a good night
});
test('the door that sticks says what it is missing', () => {
  const kind = { mercy: 5, fight: 0 }, f = { sea: true, mend: true, open: 2 };
  assert.equal(R.doorNeeds(f, kind, 0), 'later'); assert.equal(R.doorNeeds(f, kind, 1), null); assert.equal(R.doorNeeds({ ...f, sea: false }, kind, 1), 'warm'); assert.equal(R.doorNeeds({ ...f, mend: false }, kind, 1), 'mended'); assert.equal(R.doorNeeds({ ...f, open: 1 }, kind, 1), 'true'); assert.equal(R.doorNeeds(f, { mercy: 1, fight: 4 }, 1), 'gentle');
});
