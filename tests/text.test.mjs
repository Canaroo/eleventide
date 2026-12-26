import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse, plain, layout, schedule } from '../src/richtext.js';
import { allLines } from '../src/enemies.js';
const w = (s) => s.length * 5;
test('markup is parsed and never shown', () => {
  const { mood, chars } = parse(':happy:And ~CROUTON!~ _oh_'); assert.equal(mood, 'happy'); assert.equal(chars.map((c) => c.ch).join(''), 'And CROUTON! oh');
  assert.equal(chars[4].fx, 'wave'); assert.equal(chars[0].fx, null); assert.equal(plain(':sad:*a* b'), 'a b');
});
test('rows fit, keep every word, and reveal in order with pauses', () => {
  for (const l of allLines()) {
    const rows = layout(parse(l).chars, 160, w), all = rows.flat();
    assert.equal(all.map((c) => c.ch).join(''), plain(l)); assert.ok(rows.every((r) => r.w <= 160 || !r.slice(0, -1).some((c) => c.ch === ' ')), l);
    schedule(rows, 40); for (let i = 1; i < all.length; i++) assert.ok(all[i].t > all[i - 1].t);
  }
  const gap = (s) => { const r = layout(parse(s).chars, 999, w); schedule(r, 40); return r[0][3].t - r[0][1].t; };
  assert.ok(gap('a. b') > gap('a, b') && gap('a, b') > gap('ab b'));
});
test('markup is balanced in every script', () => {
  for (const f of ['rooms', 'dreams', 'home', 'phone', 'enemies', 'battle', 'world', 'screens', 'friday', 'wickett', 'friends', 'night2', 'arcade', 'toys', 'town']) for (const m of readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8').matchAll(/say\((?:'\w+'|this)[^\n]*/g)) for (const s of m[0].matchAll(/'((?:[^'\\]|\\.)*)'/g)) for (const ch of '~*_^') assert.equal(s[1].split(ch).length % 2, 1, `${f}: ${s[1]}`);
});
test('joined letters keep the space after them', () => {
  const lig = (s) => s.replace(/f[fil]/g, 'f').length * 5; // a font that draws ff, fi and fl as one letter
  const [row] = layout(parse('off its').chars, 999, lig); assert.deepEqual(row.map((c) => c.x), [0, 5, 10, 15, 20, 25, 30]);
});
test('nobody spells it out, and only the end of the night says who he is', () => {
  const src = (f) => readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8'), all = ['rooms', 'dreams', 'home', 'phone', 'enemies', 'battle', 'interlude', 'screens', 'plates', 'friday', 'wickett', 'friends', 'night2', 'arcade', 'toys', 'town', 'foes-friday', 'plates-friday'];
  for (const f of all) { assert.ok(!/\b(funeral|died|dead|death|grave|cemetery|passed away|grandad|granddad|grandfather)\b/i.test(src(f).replace(/dead television|stops dead/g, '')), f); if (f !== 'home') assert.ok(!/'[^'\n]*Grandpa[^'\n]*'/.test(src(f)), f); }
  assert.equal(src('home').match(/Grandpa/g).length, 2); // once in the good ending, once in the hidden one
});
