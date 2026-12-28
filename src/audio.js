// All sound is synthesised here: a tiny step sequencer, voice blips and effects.
// One melody runs through the whole score: HIS TUNE, the thing somebody used to hum over the washing-up.
// Every place plays it bent to its own mood, and every time it stops before the last bar.
// It is only ever finished in 'eleven' (see docs/MUSIC.md).
let ac = null, master, musicBus, crush, muffle, sfxBus, noiseBuf;
let track = null, trackName = null, step = 0, nextT = 0;
/** How the music is being bent right now, and where it is heading. rate = tape speed, wow = warble, drop = missing notes, drive = crunch, low = muffling. */
const warp = { rate: 1, wow: 0, drop: 0, drive: 0, low: 0 }, want = { ...warp };
const live = { tension: 0, calm: 0, phase: 0, mood: 'neutral', mortal: false, hum: 0, stop: 0 };
const on = { music: true, sfx: true };

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freq = (n) => {
  const m = /^([A-G])([#b]?)(\d)$/.exec(n);
  return 440 * 2 ** ((SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12);
};
const seq = (s) => s.trim().split(/[\s|]+/);
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const midi = (n) => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; };
const named = (n) => NAMES[n % 12] + (Math.floor(n / 12) - 1);
/** The tune in C. The last bar is the part nobody can remember. */
export const TUNE = seq('E5 - G5 - B4 - - - | C5 - E5 - A4 - - - | A4 - C5 - E5 - D5 -'), LAST = seq('D5 - B4 - C5 - - -');
/** Bend the tune: move it, darken it (minor), clip its notes short, or play it at half speed. */
export function bend(list, { by = 0, minor = false, short = false, slow = 1 } = {}) {
  return list.flatMap((n) => {
    if (n === '.' || n === '-') return Array(slow).fill(short ? '.' : n);
    let m = midi(n); if (minor && [4, 9, 11].includes(m % 12)) m--;
    return [named(m + by), ...Array(slow - 1).fill(short ? '.' : '-')];
  });
}
const NONE = seq('. . . . . . . .');

// One token per eighth note. "-" holds the note, "." rests.
const TRACKS = {
  home: {
    bpm: 76, swing: 0.16, lead: { type: 'triangle', vol: 0.15 }, pad: 0.035, bass: 0.13, drums: 0.35,
    chords: ['C3 E4 G4 B4', 'A2 E4 G4 C5', 'F2 E4 A4 C5', 'G2 D4 F4 B4', 'E2 D4 G4 B4', 'A2 C4 E4 G4', 'D3 C4 F4 A4', 'G2 D4 F4 B4'],
    mel: seq('E5 - G5 - B4 - - . | C5 - E5 - A4 - - . | A4 - C5 - E5 - D5 - | B4 - - - . . G4 - | B4 - D5 - G5 - - . | E5 - - C5 - A4 - . | F4 A4 C5 - D5 - C5 - | B4 - - - - . . .'),
    bassline: seq('1 . . . 1 . . .'), kick: 'x...x...', hat: '..x...x.', snare: '........',
  },
  street: {
    bpm: 88, swing: 0.2, lead: { type: 'triangle', vol: 0.14 }, pad: 0.035, bass: 0.17, drums: 0.7,
    chords: ['D3 F4 A4 C5', 'G2 F4 A4 B4', 'C3 E4 G4 B4', 'A2 E4 G4 C#5', 'D3 F4 A4 C5', 'Bb2 D4 F4 A4', 'C3 E4 G4 D5', 'A2 E4 G4 C#5', 'D3 F4 A4 C5', 'Bb2 D4 F4 A4', 'G2 D4 F4 Bb4', 'A2 E4 G4 C#5', 'D3 F4 A4 C5', 'Bb2 D4 F4 A4', 'G2 D4 F4 Bb4', 'A2 E4 G4 C#5'],
    mel: [...seq('A4 - . D5 - C5 A4 - | B4 - - G4 - . . . | G4 - . C5 - B4 G4 - | A4 - - - . . E4 F4 | A4 - . D5 - E5 F5 - | D5 - - C5 - A4 - . | G4 - E4 - G4 - D5 - | C#5 - - - - . . .'), ...bend(TUNE, { by: 2, minor: true }), ...seq('A4 - - - - . . .'), ...bend(TUNE, { by: 2, minor: true }), ...seq('C#5 - - - - . . .')],
    bassline: seq('1 . . 1 . . 5 .'), kick: 'x..x....', hat: 'x.x.x.x.', snare: '..x...x.',
  },
  page: { // almost nothing: a few notes with room round them
    bpm: 58, swing: 0, lead: { type: 'sine', vol: 0.13 }, pad: 0.016, bass: 0.05, drums: 0,
    chords: ['C3 G3 E4 B4', 'A2 E3 C4 G4', 'F2 C4 E4 A4', 'F2 C4 D4 G4'],
    mel: seq('E5 - - - B4 - - - | G4 - - - - - . . | A4 - - - E5 - - - | D5 - - - - - . .'),
    bassline: seq('1 . . . . . . .'), kick: '........', hat: '........', snare: '........',
  },
  still: { // the tune from home with most of the notes missing, over a television nobody is watching
    bpm: 52, swing: 0, lead: { type: 'sine', vol: 0.1 }, pad: 0, bass: 0.045, drums: 0, hiss: 0.02,
    chords: ['C3 E4 G4 B4', 'A2 E4 G4 C5', 'F2 E4 A4 C5', 'G2 D4 F4 B4'],
    mel: seq('E5 - - . . . . . | . . . . A4 - - . | . . . . . . . . | B4 - - - . . . .'),
    bassline: seq('1 - . . . . . .').map((x) => (x === '-' ? '.' : x)), kick: '........', hat: '........', snare: '........',
  },
  sea: { // a slow rocking waltz of a tune, warm and a little lost
    bpm: 66, swing: 0.3, lead: { type: 'triangle', vol: 0.13 }, pad: 0.045, bass: 0.12, drums: 0.15,
    chords: ['F2 A3 E4 G4', 'E2 G3 D4 B4', 'D3 F3 C4 A4', 'C3 G3 E4 B4', 'Bb2 F3 D4 A4', 'A2 E3 C#4 G4', 'D3 F3 A3 E4', 'G2 F3 B3 D4', 'F2 A3 C4 E4', 'D3 F3 A3 D4', 'Bb2 F3 A3 D4', 'C3 G3 Bb3 E4', 'F2 A3 C4 E4', 'D3 F3 A3 D4', 'Bb2 F3 A3 D4', 'C3 G3 Bb3 E4'],
    mel: [...seq('E5 - - G5 - E5 C5 - | B4 - - D5 - - - . | A4 - C5 - F5 - E5 - | D5 - - - B4 - - . | D5 - - F5 - D5 A4 - | C#5 - - E5 - - G5 - | F5 - E5 - A4 - - - | B4 - - - . . . .'), ...bend(TUNE, { by: 5 }), ...seq('G5 - E5 - - - . .'), ...bend(TUNE, { by: -7 }), ...seq('G4 - E4 - - - . .')],
    bassline: seq('1 . . . 5 . . .'), kick: '........', hat: '....x...', snare: '........',
  },
  shed: { // small tools, one of them keeping time
    bpm: 104, swing: 0.24, lead: { type: 'square', vol: 0.035 }, pad: 0.026, bass: 0.13, drums: 0.55,
    chords: ['G2 B3 D4 A4', 'E2 G3 B3 F#4', 'C3 E4 G4 B4', 'D3 F#4 A4 C5', 'G2 B3 D4 A4', 'B2 D4 F#4 A4', 'C3 E4 G4 B4', 'D3 F#4 A4 E5', 'G2 B3 D4 F#4', 'E2 G3 B3 E4', 'C3 E4 G4 B4', 'D3 F#4 A4 C5', 'G2 B3 D4 F#4', 'E2 G3 B3 E4', 'C3 E4 G4 B4', 'D3 F#4 A4 C5'],
    mel: [...seq('D5 . B4 . A4 B4 . G4 | . . B4 . F#4 - . . | E5 . G5 . E5 D5 . B4 | C5 - A4 - . . . . | D5 . B4 . A4 B4 . D5 | F#5 - . D5 - . B4 . | E5 . D5 . B4 G4 . E4 | A4 - - - . . . .'), ...bend(TUNE, { by: 7, short: true }), ...NONE, ...bend(TUNE, { by: -5, short: true }), ...seq('A4 . F#4 . . . . .')],
    bassline: seq('1 . 5 . 1 . 5 .'), kick: 'x.......', hat: 'x.xxx.x.', snare: '....x...',
  },
  eleven: { // the tune, with every note where it belongs, and at last the end of it
    bpm: 62, swing: 0.1, lead: { type: 'sine', vol: 0.16 }, pad: 0.045, bass: 0.1, drums: 0, hum: 3,
    chords: ['C3 E4 G4 B4', 'A2 E4 G4 C5', 'F2 E4 A4 C5', 'G2 D4 F4 B4', 'E2 D4 G4 B4', 'A2 C4 E4 G4', 'F2 C4 F4 A4', 'C3 G3 E4 G4'],
    mel: [...TUNE, ...seq('B4 - - - - - - -'), ...TUNE, ...LAST],
    bassline: seq('1 . . . 5 . . .'), kick: '........', hat: '........', snare: '........',
  },
  long: { // the tune played too slowly by something that is running down
    bpm: 46, swing: 0, lead: { type: 'triangle', vol: 0.12 }, pad: 0.03, bass: 0.1, drums: 0, hiss: 0.012, wow: 0.9,
    chords: ['C2 D#4 G4 A#4', 'C2 D#4 G4 A#4', 'G#2 C4 D#4 G4', 'G#2 C4 D#4 G4', 'F2 C4 D#4 G#4', 'F2 C4 D#4 G#4', 'G2 C4 D4 G4', 'G2 B3 D4 G4'],
    mel: [...bend(TUNE, { by: -12, minor: true, slow: 2 }), ...NONE, ...NONE],
    bassline: seq('1 . . . . . . .'), kick: '........', hat: '........', snare: '........',
  },
  battle: {
    bpm: 134, swing: 0, lead: { type: 'square', vol: 0.055 }, pad: 0.022, bass: 0.17, drums: 1,
    chords: ['A2 C4 E4 A4', 'F2 C4 F4 A4', 'D3 D4 F4 A4', 'E2 B3 E4 G#4', 'A2 C4 E4 A4', 'C3 C4 E4 G4', 'F2 C4 F4 A4', 'E2 B3 E4 G#4'],
    gentle: [...bend(TUNE, { by: -3, minor: true }), ...seq('B4 - G#4 - - - - .')],
    mel: seq('A4 . C5 . E5 - D5 C5 | A4 - . F4 A4 - C5 - | D5 . D5 E5 F5 - E5 D5 | B4 - - G#4 - . E4 - | A4 . C5 . E5 - A5 - | G5 - E5 - C5 D5 E5 - | F5 - E5 D5 C5 - A4 - | B4 - G#4 - E4 - . .'),
    bassline: seq('1 . 1 8 . 1 5 8'), kick: 'x...x.x.', hat: 'xxxxxxxx', snare: '..x...x.',
  },
  boss: {
    bpm: 146, swing: 0, lead: { type: 'sawtooth', vol: 0.05 }, pad: 0.024, bass: 0.18, drums: 1.1,
    chords: ['E2 B3 E4 G4', 'E2 Bb3 E4 G4', 'C3 C4 E4 G4', 'B2 B3 D#4 F#4', 'E2 B3 E4 G4', 'G2 B3 D4 G4', 'A2 C4 E4 A4', 'B2 B3 D#4 A4'],
    // the television has heard the tune through a wall for years. It has the notes, and it's stuck on them
    broken: seq('G5 - B5 - D5 D5 D5 D5 | E5 - G5 - C5 C5 . C5 | C5 - E5 - G5 - F#5 F#5 | F#5 . F#5 . F#5 . . .'),
    gentle: [...bend(TUNE, { by: 4, minor: true }), ...seq('F#5 - - - D#5 - - .')],
    mel: seq('E5 - B4 E5 - G5 F#5 E5 | Bb4 - - E5 - D#5 E5 - | G5 - E5 C5 - E5 G5 - | F#5 - D#5 - B4 - - . | E5 E5 . B4 G5 - F#5 E5 | D5 - B4 - G4 - B4 D5 | C5 - E5 - A5 - G5 E5 | F#5 - A5 - D#5 - B4 .'),
    bassline: seq('1 1 8 1 1 8 5 8'), kick: 'x..xx..x', hat: 'x.xxx.xx', snare: '..x...x.',
  },
  /* ---- Friday ---- */
  town: { // a small town in the daytime, with places to be
    bpm: 98, swing: 0.24, lead: { type: 'triangle', vol: 0.13 }, pad: 0.03, bass: 0.15, drums: 0.5,
    chords: ['G2 B3 D4 F#4', 'C3 E4 G4 B4', 'G2 B3 D4 F#4', 'D3 F#4 A4 C5', 'E2 B3 D4 G4', 'C3 E4 G4 B4', 'A2 C4 E4 G4', 'D3 F#4 A4 C5', 'G2 B3 D4 F#4', 'E2 B3 D4 G4', 'C3 E4 G4 B4', 'D3 F#4 A4 C5'],
    mel: [...seq('D5 . B4 D5 . G5 - . | E5 - D5 . B4 . . . | D5 . B4 D5 . A5 - . | F#5 - - - . . D5 . | G5 . F#5 E5 . D5 B4 . | C5 - E5 . G4 . . . | A4 . C5 E5 . D5 C5 . | A4 - - . . . . .'), ...bend(TUNE, { by: 7, short: true }), ...seq('A4 . D5 . . . . .')],
    bassline: seq('1 . 5 . 1 . 5 .'), kick: 'x...x...', hat: '..x...x.', snare: '........',
  },
  dusk: { // the same street with its coat on
    bpm: 72, swing: 0.2, lead: { type: 'sine', vol: 0.14 }, pad: 0.038, bass: 0.11, drums: 0.2,
    chords: ['G2 B3 D4 F#4', 'E2 B3 D4 G4', 'C3 E4 G4 B4', 'D3 F#4 A4 C5', 'B2 D4 F#4 A4', 'E2 B3 D4 G4', 'A2 C4 E4 G4', 'D3 F#4 A4 C5'],
    mel: seq('D5 - - B4 - - . . | G4 - - B4 - D5 - . | E5 - - D5 - B4 - . | A4 - - - - . . . | D5 - - F#5 - - . . | E5 - - D5 - B4 - . | C5 - B4 - A4 - G4 - | A4 - - - - . . .'),
    bassline: seq('1 . . . 5 . . .'), kick: '........', hat: '....x...', snare: '........',
  },
  evening: { // walking somewhere with somebody
    bpm: 84, swing: 0.18, lead: { type: 'triangle', vol: 0.11 }, pad: 0.036, bass: 0.14, drums: 0.42,
    chords: ['F2 A3 C4 E4', 'D3 F3 A3 C4', 'Bb2 F3 A3 D4', 'C3 G3 Bb3 E4', 'F2 A3 C4 E4', 'A2 G3 C4 E4', 'Bb2 F3 A3 D4', 'C3 G3 Bb3 E4'],
    mel: seq('A4 - C5 - . . E5 - | D5 - C5 - A4 - . . | F4 - A4 - D5 - C5 - | G4 - - - . . . . | A4 - C5 - . . F5 - | E5 - - C5 - . . . | D5 - C5 - A4 - F4 - | G4 - - - . . . .'),
    bassline: seq('1 . . 5 . . 8 .'), kick: 'x.....x.', hat: 'x.x.x.x.', snare: '....x...',
  },
  past: { // a dance band two streets away, and it is somebody's best night
    bpm: 108, swing: 0.3, lead: { type: 'triangle', vol: 0.13 }, pad: 0.034, bass: 0.16, drums: 0.55, wow: 0.35,
    chords: ['C3 E4 G4 A4', 'A2 E4 G4 C5', 'D3 F4 A4 C5', 'G2 F4 A4 B4', 'E2 D4 G4 B4', 'A2 E4 G4 C#5', 'D3 F4 A4 C5', 'G2 F4 B4 D5', 'C3 E4 G4 A4', 'A2 E4 G4 C5', 'D3 F4 A4 C5', 'G2 F4 A4 B4'],
    mel: [...seq('G5 - E5 . G5 A5 . G5 | E5 - . C5 . D5 E5 . | F5 - D5 . F5 G5 . F5 | D5 - - - . . . . | G5 - B5 . A5 G5 . E5 | C#5 - E5 . A5 - . . | F5 . E5 . D5 . C5 . | B4 - D5 - G5 - . .'), ...bend(TUNE, { by: 12 }), ...seq('B5 - G5 - - . . .')],
    bassline: seq('1 . 3 . 5 . 6 .').map((x) => (['1', '5', '8', '.'].includes(x) ? x : '5')), kick: 'x...x...', hat: 'x.xxx.xx', snare: '..x...x.',
  },
  dream: { // what the streetlamps hear
    bpm: 58, swing: 0, lead: { type: 'sine', vol: 0.13 }, pad: 0.042, bass: 0.1, drums: 0, wow: 0.5,
    chords: ['C3 G3 D4 E4', 'A2 E3 B3 C4', 'F2 C4 E4 G4', 'G#2 C4 D#4 G4', 'C3 G3 D4 E4', 'A2 E3 B3 C4', 'F2 C4 D#4 G#4', 'G2 D4 F4 C5'],
    mel: [...seq('E5 - - - . . D5 - | C5 - - - . . . . | A4 - - C5 - - E5 - | D#5 - - - - - . .'), ...bend(TUNE, { by: 0 }), ...seq('D5 - - - . . . .')],
    bassline: seq('1 . . . . . 5 .'), kick: '........', hat: '........', snare: '........',
  },
  channel: { // light entertainment, a long way from anybody
    bpm: 116, swing: 0.26, lead: { type: 'square', vol: 0.04 }, pad: 0.026, bass: 0.14, drums: 0.45, wow: 0.6, hiss: 0.008,
    chords: ['Bb2 D4 F4 G4', 'G2 D4 F4 Bb4', 'C3 Eb4 G4 Bb4', 'F2 Eb4 A4 C5', 'Bb2 D4 F4 G4', 'G2 D4 F4 B4', 'C3 Eb4 G4 Bb4', 'F2 Eb4 A4 C5'].map((c) => c.replace(/Eb/g, 'D#')),
    mel: seq('F5 . D5 . F5 G5 . F5 | D5 . . Bb4 . D5 . . | D#5 . C5 . D#5 F5 . D#5 | C5 - - . . . . . | F5 . D5 . F5 Bb5 . A5 | G5 . . F5 . D5 . . | D#5 . D5 . C5 . A4 . | Bb4 - . . . . . .'),
    bassline: seq('1 . 5 . 1 . 5 .'), kick: 'x...x...', hat: '..x...x.', snare: '........',
  },
  chip: { // one speaker the size of a cookie, doing its best
    bpm: 132, swing: 0, lead: { type: 'square', vol: 0.045 }, pad: 0, bass: 0.08, drums: 0.25,
    chords: ['C3 E4 G4 C5', 'A2 E4 A4 C5', 'F2 C4 F4 A4', 'G2 D4 G4 B4', 'C3 E4 G4 C5', 'A2 E4 A4 C5', 'F2 C4 F4 A4', 'G2 D4 G4 B4'],
    mel: seq('C5 . E5 . G5 . E5 . | A5 . G5 . E5 . C5 . | F5 . A5 . F5 . C5 . | D5 . B4 . G4 . . . | C5 . E5 . G5 . C6 . | B5 . A5 . E5 . . . | F5 . E5 . D5 . C5 . | D5 . . . G5 . . .'),
    bassline: seq('1 . 8 . 1 . 8 .'), kick: 'x...x...', hat: '..x...x.', snare: '........',
  },
  lastbus: { // it has the tune too. It only ever had to carry it as far as Alder Street
    bpm: 140, swing: 0, lead: { type: 'sawtooth', vol: 0.045 }, pad: 0.026, bass: 0.18, drums: 1.05,
    chords: ['D3 F4 A4 D5', 'D3 F4 A4 C5', 'Bb2 D4 F4 A4', 'C3 E4 G4 C5', 'D3 F4 A4 D5', 'F2 C4 F4 A4', 'G2 D4 G4 Bb4', 'A2 E4 G4 C#5'],
    broken: seq('A5 - - F5 - - A5 - | G5 - - E5 - - . . | F5 - - D5 - - F5 - | E5 - - - - . . .'),
    gentle: [...bend(TUNE, { by: 2, minor: true }), ...seq('C#5 - - - A4 - - .')],
    mel: seq('D5 - A4 D5 - F5 E5 D5 | C5 - A4 - F4 - A4 C5 | Bb4 - D5 - F5 - A5 G5 | E5 - G5 - C5 - - . | D5 D5 . A4 F5 - E5 D5 | C5 - F5 - A5 - G5 F5 | G5 - Bb5 - A5 - G5 F5 | E5 - A5 - C#5 - A4 .'),
    bassline: seq('1 1 8 1 5 1 8 5'), kick: 'x.x.x.x.', hat: 'xxxxxxxx', snare: '..x...x.',
  },
  /* ---- The weekend ---- */
  relatives: { // everybody talking at once, and nobody finishing
    bpm: 112, swing: 0.28, lead: { type: 'triangle', vol: 0.12 }, pad: 0.028, bass: 0.15, drums: 0.45,
    chords: ['F2 A3 C4 E4', 'D3 F3 A3 C4', 'G2 F3 Bb3 D4', 'C3 E3 G3 Bb3', 'F2 A3 C4 E4', 'D3 F3 A3 C4', 'G2 F3 Bb3 D4', 'C3 E3 G3 Bb3', 'Bb2 D4 F4 A4', 'A2 C4 E4 G4', 'G2 Bb3 D4 F4', 'C3 E4 G4 Bb4'],
    mel: [...seq('C5 . A4 C5 . . F5 . | E5 . D5 . C5 . . . | D5 . Bb4 D5 . . G5 . | E5 - - . . . . . | F5 F5 . E5 . D5 . C5 | A4 . C5 . F5 . . . | D5 . D5 E5 F5 . D5 . | C5 - - . . . . .'), ...bend(TUNE, { by: 5, short: true }), ...seq('D5 . C5 . . . . .')],
    bassline: seq('1 . 5 . 8 . 5 .'), kick: 'x...x...', hat: '..x..xx.', snare: '........',
  },
  carpet: { // very good carpet. An organ, asked to keep it down
    bpm: 54, swing: 0, lead: { type: 'sine', vol: 0.1 }, pad: 0.04, bass: 0.06, drums: 0,
    chords: ['F2 C4 F4 A4', 'C3 C4 E4 G4', 'D3 A3 D4 F4', 'Bb2 Bb3 D4 F4'],
    mel: seq('A4 - - - - - C5 - | G4 - - - - - . . | F4 - - - - - A4 - | Bb4 - - - - - . .'),
    bassline: seq('1 . . . . . . .'), kick: '........', hat: '........', snare: '........',
  },
  tuesday: { // the song from the house, played on something that keeps going back
    bpm: 70, swing: 0.1, lead: { type: 'triangle', vol: 0.11 }, pad: 0.03, bass: 0.08, drums: 0.12, hiss: 0.02, wow: 0.8,
    chords: ['C3 E4 G4 B4', 'A2 E4 G4 C5', 'C3 E4 G4 B4', 'A2 E4 G4 C5', 'F2 E4 A4 C5', 'G2 D4 F4 B4', 'F2 E4 A4 C5', 'G2 D4 F4 B4'],
    mel: seq('E5 - G5 - B4 - - . | C5 - E5 - . . . . | E5 - G5 - B4 - - . | C5 - E5 - . . . . | A4 - C5 - E5 - D5 - | . . . . . . . . | A4 - C5 - E5 - D5 - | . . . . . . . .'),
    bassline: seq('1 . . . 1 . . .'), kick: 'x.......', hat: '..x...x.', snare: '........',
  },
  rewind: { // four days wide, fourteen seconds long
    bpm: 142, swing: 0, lead: { type: 'square', vol: 0.05 }, pad: 0.024, bass: 0.18, drums: 1.05, wow: 0.25,
    chords: ['C3 D#4 G4 C5', 'G#2 C4 D#4 G4', 'F2 C4 D#4 G#4', 'G2 B3 D4 G4', 'C3 D#4 G4 C5', 'G#2 C4 D#4 G4', 'F2 C4 F4 G#4', 'G2 B3 F4 G4'],
    broken: seq('D5 D5 . D5 D5 . D5 D5 | C5 . D#5 . G4 G4 . G4 | G#4 - C5 - D#5 D5 D5 D5 | D5 . D5 . D5 . . .'),
    gentle: [...bend(TUNE, { by: 0, minor: true }), ...seq('B4 - - - G4 - - .')],
    mel: seq('C5 - G4 C5 D#5 - D5 C5 | G#4 - C5 - D#5 - G5 - | F5 D#5 D5 C5 D5 - G#4 - | B4 - D5 - G4 . G4 . | C5 - G4 C5 D#5 - D5 C5 | G#4 - C5 - D#5 - G#5 - | G5 F5 D#5 D5 F5 - C5 - | D5 - B4 - G4 . G4 .'),
    bassline: seq('1 8 1 8 1 8 5 8'), kick: 'x..x..x.', hat: 'xxxxxxxx', snare: '..x...x.',
  },
  sign: { // twenty letters and a marching band, coming down one at a time
    bpm: 126, swing: 0.1, lead: { type: 'square', vol: 0.045 }, pad: 0.03, bass: 0.17, drums: 0.95,
    chords: ['G2 B3 D4 G4', 'E2 B3 E4 G4', 'C3 E4 G4 C5', 'D3 F#4 A4 D5', 'B2 D4 F#4 B4', 'E2 B3 E4 G4', 'A2 C4 E4 A4', 'D3 F#4 A4 C5'],
    broken: seq('G5 - - D5 - - B4 - | E5 - - B4 - - . . | C5 - - E5 - - G5 - | F#5 - - - - . . .'),
    gentle: [...bend(TUNE, { by: 7 }), ...seq('D5 - - - A4 - - .')],
    mel: seq('G5 - D5 G5 - A5 B5 - | G5 - E5 - B4 - - . | C5 - E5 - G5 - E5 C5 | D5 - F#5 - A5 - - . | B5 - A5 F#5 - D5 F#5 - | G5 - E5 - B4 - E5 - | C5 - E5 - A5 - G5 E5 | F#5 - D5 - A4 - . .'),
    bassline: seq('1 . 5 1 8 . 5 .'), kick: 'x..xx...', hat: 'x.xxx.xx', snare: '..x...xx',
  },
  sunday: { // a whole town, walking the same way at an ordinary speed
    bpm: 76, swing: 0.14, lead: { type: 'triangle', vol: 0.13 }, pad: 0.045, bass: 0.13, drums: 0.3,
    chords: ['C3 E4 G4 B4', 'F2 C4 E4 A4', 'G2 D4 G4 B4', 'C3 E4 G4 C5', 'A2 C4 E4 G4', 'F2 C4 F4 A4', 'D3 F4 A4 C5', 'G2 D4 F4 B4', 'C3 E4 G4 B4', 'A2 E4 G4 C5', 'F2 E4 A4 C5', 'G2 D4 F4 B4'],
    mel: [...seq('G4 - C5 - E5 - D5 C5 | A4 - - - C5 - - . | B4 - D5 - G5 - F5 D5 | E5 - - - - - . . | E5 - G5 - E5 - C5 - | A4 - C5 - F5 - E5 - | D5 - F5 - A4 - C5 - | B4 - - - - - . .'), ...bend(TUNE, {}), ...seq('D5 - B4 - - - . .')],
    bassline: seq('1 . . . 5 . . .'), kick: 'x...x...', hat: '..x...x.', snare: '........',
  },
  finale: {
    bpm: 70, swing: 0.12, lead: { type: 'sine', vol: 0.17 }, pad: 0.04, bass: 0.13, drums: 0.2,
    chords: ['F2 A3 C4 E4', 'C3 G3 C4 E4', 'D3 A3 D4 F4', 'Bb2 F3 Bb3 D4', 'F2 A3 C4 E4', 'A2 G3 C4 E4', 'Bb2 F3 A3 D4', 'C3 G3 Bb3 E4', 'F2 A3 C4 E4', 'D3 F3 A3 D4', 'Bb2 F3 A3 D4', 'C3 G3 Bb3 E4'],
    mel: [...seq('C5 - A4 - C5 - F5 - | E5 - - - G4 - - . | A4 - D5 - F5 - A5 - | G5 - F5 - D5 - - . | C5 - A4 - C5 - F5 - | G5 - - E5 - C5 - - | D5 - F5 - A5 - G5 - | F5 - - - - - . .'), ...bend(TUNE, { by: 5 }), ...seq('G5 - - - - - . .')],
    bassline: seq('1 . . . 5 . . .'), kick: 'x.......', hat: '....x...', snare: '........',
  },
};

export function unlock() {
  if (!ac) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0.85;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    musicBus = ac.createGain(); musicBus.gain.value = on.music ? 1 : 0;
    wire();
    sfxBus = ac.createGain(); sfxBus.gain.value = on.sfx ? 1 : 0; sfxBus.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (trackName) nextT = ac.currentTime + 0.08;
  }
  if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
}
/** Music path: bus, then a crunch, then a muffler. */
function wire() {
  crush = ac.createWaveShaper(); muffle = ac.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 3600;
  musicBus.connect(crush); crush.connect(muffle); muffle.connect(master);
}
let crunched = -1;
function setCrunch(d) {
  d = Math.round(d * 5) / 5; if (d === crunched) return; crunched = d;
  if (!d) { crush.curve = null; return; }
  const n = 257, cv = new Float32Array(n), steps = 34 - d * 20; // softly squashed, and in fewer steps, like a tired speaker
  for (let i = 0; i < n; i++) { const x = (i / 128 - 1), y = Math.tanh(x * (1 + d * 2.2)) / Math.tanh(1 + d * 2.2); cv[i] = (y * (1 - d) + (Math.round(y * steps) / steps) * d) / (1 + d * 1.3); }
  cv[128] = 0; crush.curve = cv;
}
export function setAudio({ music, sfx }) {
  on.music = music; on.sfx = sfx;
  if (ac) { musicBus.gain.setTargetAtTime(music ? 1 : 0, ac.currentTime, 0.05); sfxBus.gain.setTargetAtTime(sfx ? 1 : 0, ac.currentTime, 0.02); }
}
export function duck(sec) { if (!ac || !on.music) return; const g = musicBus.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.setTargetAtTime(1, t + sec, 0.25); }
export function suspend(hide) { if (ac) (hide ? ac.suspend() : ac.resume()).catch(() => {}); }

function tone(bus, type, f, t, dur, vol, { to = 0, attack = 0.005, vib = 0, cents = 0 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = cents;
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vib; lg.gain.value = f * 0.05; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.02, dur));
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05);
}
function noise(bus, t, dur, vol, hz, type = 'highpass') {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.value = hz;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}

export function play(name) {
  if (name === trackName) return;
  Object.assign(live, { calm: 0, phase: 0, mood: 'neutral', mortal: false });
  trackName = name; track = name ? TRACKS[name] : null; step = 0;
  if (ac) nextT = ac.currentTime + 0.08;
}
export const setTension = (v) => { live.tension = v / 100; };
/** What the scene feels like, told to the band every frame: { calm 0..1, phase, mood, mortal }. */
export const setScore = (o) => Object.assign(live, o);
/** How much of him has been noticed (0 to 3): that is how loudly somebody hums along underneath. */
export const setHum = (n) => { live.hum = n; };
/** The tape slows to a halt, then picks itself up again. */
export function tapeStop(sec = 1.2) { live.stop = sec; }
/** Where the music should be heading, from everything that is going on. Pure, so it can be tested. */
export function bendFor({ tension = 0, calm = 0, phase = 0, mood = 'neutral', mortal = false, stop = 0 }, base = 0) {
  return {
    rate: stop > 0 ? 0.34 : (1 - tension * 0.2) * ({ rattled: 1.05, mellow: 0.95 }[mood] || 1) * (1 - calm * 0.1),
    wow: Math.max(base, tension * 0.7, mortal ? 0.5 : 0, phase === 2 ? 0.55 * (1 - calm) : 0, stop > 0 ? 1 : 0),
    drop: Math.max(tension * 0.16, phase === 2 ? 0.12 * (1 - calm) : 0),
    drive: Math.max(tension > 0.5 ? 0.35 : 0, phase * 0.38 * (1 - calm)),
    low: mortal ? 1 : 0,
  };
}
function bendNow(dt) {
  live.stop = Math.max(0, live.stop - dt); Object.assign(want, bendFor(live, track?.wow));
  const k = Math.min(1, dt * (live.stop > 0 ? 5 : 2.2)); for (const n in warp) warp[n] += (want[n] - warp[n]) * k;
  setCrunch(warp.drive); muffle.frequency.setTargetAtTime(3600 * 0.13 ** warp.low, ac.currentTime, 0.05);
}

function playStep(t, len) {
  const T = track, bar = Math.floor(step / 8) % T.chords.length, s = step % 8, soft = live.calm, fierce = !!T.gentle;
  const at = t + (s % 2 ? len * T.swing : 0), chord = T.chords[bar].split(' '), drums = T.drums * (fierce ? 1 - soft * 0.85 : 1);
  const detune = 1200 * Math.log2(warp.rate) + Math.sin(at * 3.1) * warp.wow * 34 + Math.sin(at * 7.7) * warp.wow * 14;
  const b = T.bassline[s];
  if (b !== '.' && !(fierce && soft > 0.6 && b !== '1')) tone(musicBus, 'triangle', freq(chord[0]) * { 1: 1, 5: 1.5, 8: 2 }[b], at, len * 1.5, T.bass, { cents: detune });
  if (T.pad && (s === 0 || s === 3)) chord.slice(1).forEach((n, i) => tone(musicBus, 'triangle', freq(n), at + i * 0.018, len * (s ? 4.5 : 3), T.pad * (1 + (fierce ? soft : 0)), { attack: 0.03, cents: detune + i * 4 }));
  // A fight changes its tune as it calms down: the battle melody gives way to his
  const mel = fierce && soft >= 0.55 && T.gentle ? T.gentle : T.broken && live.phase === 2 ? T.broken : T.mel;
  const i = step % mel.length, n = mel[i];
  if (n !== '-' && n !== '.' && Math.random() >= warp.drop) {
    let hold = 1; while (mel[i + hold] === '-') hold++;
    const kind = mel === T.gentle ? 'sine' : T.lead.type, vol = mel === T.gentle ? 0.13 : T.lead.vol;
    tone(musicBus, kind, freq(n), at, len * hold * 0.95, vol, { attack: 0.012, cents: detune });
    tone(musicBus, 'sine', freq(n) * 2, at, len * hold * 0.6, vol * 0.18, { attack: 0.01, cents: detune + 6 });
  }
  // Somebody humming along underneath, as clearly as he has been noticed
  const hum = fierce || T === TRACKS.long || T === TRACKS.page ? 0 : Math.max(T.hum || 0, live.hum);
  if (hum && (s === 0 || s === 4)) { const f = freq(chord[s ? 2 : 1]) / 2; tone(musicBus, 'sine', f, at, len * 4.2, 0.03 + hum * 0.022, { attack: 0.14, cents: detune + Math.sin(at * 5) * 6 }); if (hum > 1) tone(musicBus, 'triangle', f, at, len * 3.8, hum * 0.008, { attack: 0.2, cents: detune - 7 }); }
  // And when all of him has been noticed, small warm bells under everything. They only play the chords: the tune still isn't theirs to finish
  if (hum >= 3 && s % 2 === 1 && T !== TRACKS.eleven) tone(musicBus, 'sine', freq(chord[(s >> 1) % chord.length]) * 2, at, len * 1.9, 0.026, { attack: 0.006, cents: detune });
  if (T.hiss) noise(musicBus, at, len * 1.25, T.hiss, 3200, 'bandpass');
  if (drums > 0.02) {
    if (T.kick[s] === 'x') tone(musicBus, 'sine', 120, at, 0.16, 0.24 * drums, { to: 42 });
    if (T.snare[s] === 'x') noise(musicBus, at, 0.13, 0.09 * drums, 1500, 'bandpass');
    if (T.hat[s] === 'x') noise(musicBus, at, 0.04, 0.035 * drums, 7000);
  }
  if (live.mortal && s % 4 < 2) tone(musicBus, 'sine', s % 4 ? 52 : 62, at, 0.2, 0.42, { to: 38 }); // a heartbeat
}
let lastTick = 0;
export function tickAudio() {
  if (!ac || !track || ac.state !== 'running') return;
  bendNow(Math.min(0.1, Math.max(0, ac.currentTime - lastTick))); lastTick = ac.currentTime;
  const len = 30 / track.bpm / warp.rate;
  if (nextT < ac.currentTime - 0.3) nextT = ac.currentTime + 0.05;
  while (nextT < ac.currentTime + 0.22) { playStep(nextT, len); nextT += len; step++; }
}

/* ---------- The tune inside the story ---------- */
const NOTES = [...TUNE, ...LAST].filter((n) => n !== '-' && n !== '.'), END = LAST.filter((n) => n !== '-').length;
export const TUNE_NOTES = NOTES.length, TUNE_SHORT = NOTES.length - END;
/** One note of the tune, by number. Colouring a picture in plays it a note at a time. */
export function tuneNote(i, who = 'box') {
  if (!ac || !on.music || ac.state !== 'running') return;
  const f = freq(NOTES[i % NOTES.length]), t = ac.currentTime;
  if (who === 'box') { tone(master, 'triangle', f * 2, t, 0.9, 0.08); tone(master, 'sine', f, t, 1.3, 0.1); } else { tone(master, 'sine', f / (who === 'him' ? 4 : 2), t, 0.5, 0.17, { attack: 0.06, vib: 5.5 / 2 }); tone(master, 'triangle', f / (who === 'him' ? 4 : 2), t, 0.45, 0.04, { attack: 0.08 }); }
}
/** Somebody hums it out loud, as far as they know it. Resolves the length in seconds. */
export function humTune(who = 'boy', to = TUNE_SHORT, from = 0) {
  if (!ac || !on.music || ac.state !== 'running') return 0;
  const k = who === 'him' ? 0.25 : 0.5, L = 0.21, all = [...TUNE, ...LAST]; let t = ac.currentTime + 0.05, n = 0, first = null, end = 0;
  all.forEach((x, i) => { if (x === '-' || x === '.') return; const at = i * L; if (n >= from && n < to) { first ??= at; let hold = 1; while (all[i + hold] === '-') hold++; tone(master, 'sine', freq(x) * k, t + at - first, L * hold * 0.92, 0.2, { attack: 0.05 }); tone(master, 'triangle', freq(x) * k, t + at - first, L * hold * 0.8, 0.045, { attack: 0.07, cents: 5 }); end = at - first + L * hold; } n++; });
  return end;
}

/** Render a track to samples without playing it, for tests and previews. */
export async function renderTrack(name, sec, mood = {}) {
  const was = { ac, master, musicBus, crush, muffle, sfxBus, noiseBuf, track, step, live: { ...live }, warp: { ...warp }, crunched }, rate = 22050;
  try {
    ac = new OfflineAudioContext(1, sec * rate, rate); master = ac.createGain(); master.connect(ac.destination); musicBus = ac.createGain(); sfxBus = ac.createGain(); sfxBus.connect(master); crunched = -1; wire();
    noiseBuf = ac.createBuffer(1, rate, rate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    track = TRACKS[name]; step = 0; Object.assign(live, { tension: 0, calm: 0, phase: 0, mood: 'neutral', mortal: false, hum: 0, stop: 0 }, mood); Object.assign(warp, bendFor(live, track.wow));
    setCrunch(warp.drive); muffle.frequency.value = 3600 * 0.13 ** warp.low;
    const len = 30 / track.bpm / warp.rate; for (let t = 0.05; t < sec; t += len) { playStep(t, len); step++; }
    return (await ac.startRendering()).getChannelData(0);
  } finally { ({ ac, master, musicBus, crush, muffle, sfxBus, noiseBuf, track, step, crunched } = was); Object.assign(live, was.live); Object.assign(warp, was.warp); }
}
export const trackNames = Object.keys(TRACKS);
export const melodies = () => Object.fromEntries(Object.entries(TRACKS).map(([k, t]) => [k, [t.mel, t.gentle, t.broken].filter(Boolean)]));

const VOICES = {
  none: null, me: ['triangle', 235, 0.11], sis: ['triangle', 520, 0.09], dot: ['sine', 330, 0.14], gerald: ['square', 170, 0.035],
  lamp: ['square', 620, 0.022], basket: ['triangle', 200, 0.12], sock: ['sine', 700, 0.08], static: ['sawtooth', 110, 0.04], wall: ['sine', 128, 0.1], him: ['sine', 146, 0.15], steep: ['triangle', 300, 0.1], level: ['square', 420, 0.028],
};
export const addTone = (who, v) => { VOICES[who] = v; };
export function voice(who, ch) {
  if (!ac || !on.sfx || !/[a-z0-9]/i.test(ch)) return;
  const t = ac.currentTime;
  if (who === 'crouton') { const f = 780 + (ch.charCodeAt(0) % 6) * 45; tone(sfxBus, 'sine', f, t, 0.1, 0.09, { to: f * 1.22, vib: 26 }); return; }
  if (who === 'page') { noise(sfxBus, t, 0.05, 0.05, 2600 + (ch.charCodeAt(0) % 5) * 300, 'bandpass'); return; } // pencil on paper
  if (who === 'narrator') return; // the page doesn't make a noise
  const v = VOICES[who]; if (!v) return;
  tone(sfxBus, v[0], v[1] * (1 + ((ch.charCodeAt(0) % 7) - 3) * 0.035), t, 0.055, v[2]);
  if (who === 'static') noise(sfxBus, t, 0.04, 0.05, 2400);
}

const FX = {
  click: (t) => tone(sfxBus, 'triangle', 620, t, 0.05, 0.12, { to: 820 }),
  back: (t) => tone(sfxBus, 'triangle', 520, t, 0.07, 0.1, { to: 340 }),
  tick: (t) => tone(sfxBus, 'square', 1500, t, 0.018, 0.022),
  hurt: (t) => { tone(sfxBus, 'sine', 150, t, 0.2, 0.3, { to: 48 }); noise(sfxBus, t, 0.12, 0.2, 420, 'lowpass'); }, // a soft, low thud: that was you
  hit: (t) => { noise(sfxBus, t, 0.035, 0.22, 3400, 'bandpass'); tone(sfxBus, 'triangle', 520, t, 0.06, 0.07, { to: 330 }); }, // a dry click: that was it
  graze: (t, n) => tone(sfxBus, 'sine', 880 * 2 ** (Math.min(n, 14) / 12), t, 0.12, 0.09),
  swing: (t) => { noise(sfxBus, t, 0.12, 0.18, 1800, 'bandpass'); tone(sfxBus, 'square', 240, t + 0.06, 0.12, 0.06, { to: 90 }); },
  calm: (t, n = 0) => { const k = 2 ** ([0, 2, 4, 7, 9, 12][Math.min(5, Math.floor(n / 18))] / 12); [392, 494].forEach((f, i) => tone(sfxBus, 'sine', f * k, t + i * 0.08, 0.34, 0.08)); }, // two notes, a step higher the calmer it gets
  heal: (t) => [440, 587, 740, 880].forEach((f, i) => tone(sfxBus, 'triangle', f, t + i * 0.06, 0.2, 0.09)),
  purr: (t) => { for (let i = 0; i < 16; i++) tone(sfxBus, 'triangle', i % 2 ? 74 : 62, t + i * 0.055, 0.05, 0.22); },
  meow: (t) => { tone(sfxBus, 'triangle', 620, t, 0.14, 0.12, { to: 980 }); tone(sfxBus, 'triangle', 980, t + 0.13, 0.24, 0.12, { to: 560, vib: 9 }); },
  item: (t) => [659, 784, 1047].forEach((f, i) => tone(sfxBus, 'triangle', f, t + i * 0.08, 0.22, 0.1)),
  win: (t) => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(sfxBus, 'triangle', f, t + i * 0.11, 0.26, 0.12)),
  encounter: (t) => { for (let i = 0; i < 6; i++) tone(sfxBus, 'square', 260 + i * 90, t + i * 0.06, 0.07, 0.05); },
  mortal: (t) => { tone(sfxBus, 'sawtooth', 330, t, 0.7, 0.13, { to: 55 }); noise(sfxBus, t, 0.6, 0.25, 900, 'lowpass'); },
  lose: (t) => [392, 349, 311, 262].forEach((f, i) => tone(sfxBus, 'triangle', f, t + i * 0.22, 0.4, 0.11)),
  door: (t) => { noise(sfxBus, t, 0.1, 0.16, 500, 'lowpass'); tone(sfxBus, 'sine', 150, t + 0.08, 0.12, 0.16, { to: 90 }); },
  focused: (t) => tone(sfxBus, 'triangle', 988, t, 0.16, 0.08),
  rattled: (t) => { for (let i = 0; i < 3; i++) tone(sfxBus, 'triangle', i % 2 ? 330 : 370, t + i * 0.055, 0.05, 0.1); },
  mellow: (t) => tone(sfxBus, 'sine', 330, t, 0.45, 0.11, { to: 247, attack: 0.06 }),
  neutral: (t) => tone(sfxBus, 'sine', 294, t, 0.12, 0.05),
  breathe: (t) => { noise(sfxBus, t, 0.7, 0.05, 900, 'bandpass'); noise(sfxBus, t + 0.8, 0.9, 0.045, 520, 'bandpass'); },
  heard: (t) => [587, 880].forEach((f, i) => tone(sfxBus, 'triangle', f, t + i * 0.1, 0.35, 0.1)),
  tell: (t) => tone(sfxBus, 'triangle', 740, t, 0.04, 0.02),
  warn: (t) => tone(sfxBus, 'square', 980, t, 0.05, 0.025),
  rub: (t) => noise(sfxBus, t, 0.09, 0.045, 1900 + Math.random() * 1400, 'bandpass'),
  cut: (t) => { noise(sfxBus, t, 0.2, 0.14, 2600, 'bandpass'); tone(sfxBus, 'triangle', 392, t + 0.05, 0.25, 0.1, { to: 784 }); },
  hiss: (t) => noise(sfxBus, t, 1, 0.05, 3200, 'bandpass'),
  off: (t) => { tone(sfxBus, 'sine', 1400, t, 0.35, 0.14, { to: 50 }); noise(sfxBus, t, 0.2, 0.12, 3000); },
};
export function sfx(name, n) { if (ac && on.sfx && ac.state === 'running') FX[name](ac.currentTime, n); }
export const audioInfo = () => ({ state: ac?.state, track: trackName, step, warp: { ...warp }, live: { ...live } });
