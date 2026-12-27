// Shared game object: state, settings, current scene and transitions.
import { loadSettings, saveSettings, saveState, newState } from './state.js';
import { setAudio, setTension, duck } from './audio.js';
import { setNames } from './names.js';
import { view } from './gfx.js';
import { setPace } from './ui.js';

/** How fast lettering is drawn. Anything missing or odd reads at the usual speed. */
export const TEXT_SPEED = { slow: 0.65, normal: 1, quick: 2.2 };

export const game = { state: newState(), settings: loadSettings(), scene: null, trans: null, installPrompt: null, playing: false };

/** How you left things with somebody: 'mercy', 'fight', 'sorry' (you've said so since), or nothing if you never met. */
export const how = (id) => game.state.foes?.[id];
export function setScene(s) { game.scene?.leave?.(); game.scene = s; s.enter?.(); }

/** Cover the screen, run mid(), then uncover. kind: 'fade' or 'scribble' (battles). */
let running = Promise.resolve();
export function transition(mid, kind = 'fade') {
  const start = () => new Promise((resolve) => { game.trans = { t: 0, dur: kind === 'scribble' ? 0.75 : 0.32, kind, phase: 'in', mid, resolve }; });
  return (running = game.trans ? running.then(start) : start());
}
export function updateTransition(dt) {
  const t = game.trans; if (!t) return;
  t.t += dt;
  if (t.t < t.dur) return;
  if (t.phase === 'in') { t.phase = 'out'; t.t = 0; t.dur = 0.35; t.mid(); } else { game.trans = null; t.resolve(); }
}
/** How many nights have already been finished. */
export const plays = () => game.settings.echo.plays;
/** Colour and music drop out for a moment, as if the page forgot itself. */
export const hush = { t: 0, a: 0 };
export function goQuiet(sec = 0.5) { hush.t = sec; duck(sec); }
export function save() { saveState(game.state); }
export function applySettings() {
  const s = game.settings;
  setNames(s.names); setPace(TEXT_SPEED[s.text]); setAudio(s); view.still = s.lessFlash; setTension(game.state.tension); saveSettings(s);
}
export function changeTension(d) { game.state.tension = Math.max(0, Math.min(100, game.state.tension + d)); setTension(game.state.tension); }
