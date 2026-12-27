// Dialogue lettering: rhythm and feeling. Pure layout and timing, so it can be unit-tested.
// ~wavers~   *trembles*   _trails off_   ^stands out^   and a leading ":mood:" picks the portrait.
import { fill } from './names.js';
const FX = { '~': 'wave', '*': 'shake', _: 'soft', '^': 'bold' };
export const plain = (s) => fill(s).replace(/^:\w+:/, '').replace(/[~*_^]/g, '');
export function parse(s) {
  s = fill(s);
  const m = /^:(\w+):/.exec(s), mood = m ? m[1] : null, chars = [];
  let fx = null;
  for (const ch of m ? s.slice(m[0].length) : s) { if (FX[ch]) fx = fx === FX[ch] ? null : FX[ch]; else chars.push({ ch, fx }); }
  return { mood, chars };
}
/** Break into rows and give every letter an x position. width(string) measures text; maxW can be a function of the row, to keep words clear of the pencil. */
export function layout(chars, maxW, width) {
  const rows = [], max = typeof maxW === 'function' ? maxW : () => maxW; let row = [], word = [];
  const str = (a) => a.map((c) => c.ch).join('');
  const flush = () => { if (row.length && width(str([...row, ...word]).trimEnd()) > max(rows.length)) { rows.push(row); row = []; } row.push(...word); word = []; };
  for (const c of chars) { if (c.ch === '\n') { flush(); rows.push(row); row = []; continue; } word.push(c); if (c.ch === ' ') flush(); }
  flush(); rows.push(row);
  // Letters are drawn one at a time, so pairs a font would join (ff, fi, fl) must keep their full width.
  for (const r of rows) {
    let x = 0; r.w = 0;
    r.forEach((c, i) => {
      const next = r[i + 1]?.ch, joined = c.ch === 'f' && /[fil]/.test(next || '');
      c.x = x; x += next && !joined ? width(c.ch + next) - width(next) : width(c.ch); if (c.ch !== ' ') r.w = x;
    });
  }
  return rows;
}
/** When each letter appears, in seconds. Punctuation breathes; soft words come slower. */
export function schedule(rows, cps) {
  const all = rows.flat(); let t = 0;
  all.forEach((c, i) => {
    c.t = t; t += (c.fx === 'soft' ? 1.8 : c.fx === 'shake' ? 0.8 : 1) / cps;
    const next = all[i + 1]?.ch;
    if (c.ch === '.' && (next === '.' || all[i - 1]?.ch === '.')) t += 0.17;
    else if (/[.!?]/.test(c.ch) && (!next || /[ "')]/.test(next))) t += 0.26;
    else if (/[,;:]/.test(c.ch) && next === ' ') t += 0.13;
  });
  return t;
}
