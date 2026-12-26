// Title, pause menu, settings, help and the chapter-complete screen.
import { game, setScene, transition, applySettings, save } from './core.js';
import { view, put, panel, drawText, textWidth, wrapText, canvas, Pencil, mix, INK, PAPER, clamp } from './gfx.js';
import { say, choose, setTextBox, wait, worldBox, inked } from './ui.js';
import { showPad, currentList } from './touch.js';
import { play, sfx, setHum } from './audio.js';
import { loadState, newState, clearState, fridayState } from './state.js';
import { openPhone, openSketchbook, openCards } from './phone.js';
import { plate } from './plates.js';
import { formatTime, maxHpFor, noticed, coloured, carry, cards, fridayFor, FRIDAYS, CARDS, SMALL_TOTAL, ENDINGS, KEEPSAKES } from './rules.js';
import { ITEMS } from './battle.js';
import { World } from './world.js';
import { nameThem } from './naming.js';

/** Where Friday's save says you are. */
const PLACES = { fhome: 'Home, Friday', fside: 'Alder Street', main: 'Main Street', diner: 'Bev\'s Diner', cleaners: 'Crisp & Clean', hardware: 'Pruitt\'s', arcade: 'The Filament', lake: 'The Lakefront', channel: 'Channel Eleven', past: 'Another Friday', pastlake: 'The Works', dream: 'Main Street, Asleep', 'with-marcus': 'The Pool', 'with-june': 'The Lake Path', 'with-theo': 'The Alley' };
const COL = ['#ffd66e', '#8fd0f0', '#9fdc9c', '#ff9a7e', '#c9c5da', '#b9b2d6'];

const HELP = [
  'Drag anywhere to walk, or tap where you want to go. Tap people and things to talk or look. Tap {me} for his bag, and Crouton for reasons of your own.',
  'A gold star moves the story on. Dots mean something you haven\'t looked at. A question mark means there\'s more to it, so look again. A gray check means you\'ve heard everything it has to say.',
  'In a battle, tap the foe to ACT until it\'s calm, then tap the paper heart to SPARE it. The flashlight is there if you must FIGHT, but the street remembers.',
  'Tap Crouton for his moves and {me} for the bag. Changed your mind? Tap the picture above the cards.',
  'Moods: Focused beats Rattled, Rattled beats Mellow, Mellow beats Focused. Acts and items change yours. Feel the same thing twice and it deepens: stronger, but it costs you.',
  'When you\'re hit, HP rolls down like an old meter. You\'re only out if it reaches zero, so heal fast, or let Crouton purr.',
  'While dodging, drag anywhere and the heart follows your thumb. Skimming close to things earns Focus, which powers Crouton\'s moves.',
  'When Crouton sees an opening he\'ll offer to follow up. Keepsakes go in your pocket, one at a time, and each changes how a battle feels.',
  'Some drawings arrive with no color in them. Rub the page with a finger to color them in.',
  'On the walk home, people talk while you walk. Tap an answer, or say nothing. That\'s an answer too.',
  'There\'s more than one way for the night to end. The question marks are worth a second look.',
  'This story is mostly gentle. Some of it is about losing someone.',
];
export async function settingsMenu() {
  let at;
  for (;;) {
    const s = game.settings, on = (v) => (v ? 'On' : 'Off');
    const id = await choose([
      { id: 'cozy', label: `Cozy mode: ${on(s.cozy)}`, sub: 'Slower bullets, softer hits', color: COL[2] },
      { id: 'autoWin', label: `Skip weak foes: ${on(s.autoWin)}`, sub: 'They wander off on contact', color: COL[0] },
      { id: 'music', label: `Music: ${on(s.music)}`, color: COL[1] }, { id: 'sfx', label: `Sounds: ${on(s.sfx)}`, color: COL[1] },
      { id: 'lessFlash', label: `Calm visuals: ${on(s.lessFlash)}`, sub: 'Less shaking and flicker', color: COL[4] }, { id: 'names', label: 'Names', sub: '{me} and {sis}', color: COL[3] }, { id: 'done', label: 'Done', color: COL[5] },
    ], { cols: 2, cancel: true, start: at });
    if (!id || id === 'done') return false;
    if (id === 'names') { await nameThem(); if (game.scene instanceof Title) return true; continue; } // coming back to the title opens its own menu
    at = id; s[id] = !s[id]; applySettings();
  }
}
/** Your bag: food, notes, settings. The game saves itself. */
export async function openMenu(world) {
  const s = game.state, two = s.chapter === 2;
  for (;;) {
    const food = Object.entries(s.items).filter(([k, n]) => n > 0 && ITEMS[k].hp);
    const id = await choose([
      ...food.map(([k, n]) => ({ id: k, label: `${ITEMS[k].label} x${n}`, sub: ITEMS[k].sub, color: COL[2] })),
      ...(two && s.flags.list ? [{ id: 'list', label: 'The List', sub: s.flags.dusk ? 'All crossed out' : 'Three things', color: COL[0] }] : []), { id: 'phone', label: 'Phone', sub: two ? '31 new messages' : '14 new messages', color: COL[5] }, two ? { id: 'cards', label: 'Index Cards', sub: `${cards(s.flags)} of ${CARDS.length} written`, color: COL[0] } : { id: 'book', label: 'Sketchbook', sub: `${noticed(s.flags)} small things`, color: COL[0] },
      ...(s.keeps.length ? [{ id: 'pocket', label: 'Pocket', sub: KEEPSAKES[s.keep]?.label || 'Empty', color: COL[3] }] : []),
      { id: 'help', label: 'Notes', sub: 'How things work', color: COL[0] }, { id: 'settings', label: 'Settings', sub: 'Cozy mode, sound', color: COL[1] },
      { id: 'title', label: 'Rest for now', sub: 'Save and go to the title', color: COL[4] },
    ], { cols: 2, cancel: true });
    if (!id) return;
    if (id === 'settings') await settingsMenu();
    else if (id === 'phone') await openPhone();
    else if (id === 'book') await openSketchbook(); else if (id === 'cards') await openCards();
    else if (id === 'list') { const f = s.flags, m = (k, t) => (f[k] ? `^Done:^ ${t}` : `To do: ${t}`); await say('narrator', [m('jacket', 'jacket. Crisp & Clean, the green awning.'), m('urn', 'coffee urn. Bev\'s, the first door on Main.'), m('bulb', f.askedBulb && !f.bulbKey ? 'porch bulb. Mr. Pruitt\'s at the lake, past the end of Main.' : 'porch bulb. Pruitt Hardware, next to Bev\'s.')]); }
    else if (id === 'pocket') { const k = await choose(s.keeps.map((q) => ({ id: q, label: KEEPSAKES[q].label, sub: KEEPSAKES[q].sub, color: COL[3], glow: s.keep === q })), { cols: 2, cancel: true, title: 'One fits in your pocket.' }); if (k) { s.keep = k; sfx('item'); } }
    else if (id === 'help') await say('narrator', HELP);
    else if (id === 'title') { world.checkpoint(); await transition(() => setScene(new Title())); return; }
    else if (s.hp >= maxHpFor(s.level)) await say('narrator', 'You\'re already as fine as you get.');
    else { s.items[id]--; s.hp = Math.min(maxHpFor(s.level), s.hp + ITEMS[id].hp); sfx('heal'); await say('narrator', ITEMS[id].text); }
  }
}

/** Shared night backdrop for the title and ending. */
class Backdrop {
  resize() { this.bg = null; }
  get horizon() { return view.H * 0.66; }
  backdrop(c, warm = 0) {
    const W = view.W, F = view.H, H = this.horizon; // H = where the scene ends and the pavement begins
    if (!this.bg) {
      const k = Math.min(view.k, 4); this.bg = canvas(W * k, F * k); const b = this.bg.getContext('2d'); b.scale(k, k);
      const p = new Pencil(b, 11), g = b.createLinearGradient(0, 0, 0, H * 0.8);
      g.addColorStop(0, '#2a2656'); g.addColorStop(0.55, warm ? '#8a5a86' : '#5b4a8a'); g.addColorStop(1, warm ? '#f0a266' : '#d98a72'); b.fillStyle = g; b.fillRect(0, 0, W, F);
      p.scribble(0, 0, W, H * 0.8, '#1f1c45', { gap: 2.4, w: 1.4, alpha: 0.35 }); for (let i = 0; i < 9; i++) p.scribble(0, H * (0.3 + i * 0.056), W, H * 0.057, '#ffc48a', { gap: 6.5 - i * 0.45, w: 1.5, alpha: 0.06 + i * 0.035, angle: -0.7 });
      for (let i = 0; i < 46; i++) p.dot(p.r() * W, p.r() * H * 0.45, 0.4 + p.r() * 0.8, '#fff3c8');
      p.oval(W * 0.85, H * 0.36, 12, 12, '#ffeeb0', { shade: 0.15, base: 0.1 });
      const roof = (x, y, w, h, col) => { p.poly([[x, H * 0.8], [x, y], [x + w / 2, y - h], [x + w, y], [x + w, H * 0.8]], col, { gap: 2.2 }); for (const q of [0.2, 0.6]) p.rect(x + w * q, y + 9, w * 0.2, 10, '#ffd375', { shade: 0.1, ew: 0.6 }); };
      roof(-14, H * 0.63, 56, 24, '#4a4378'); roof(W * 0.26, H * 0.66, 44, 18, '#3f3a6b'); roof(W * 0.52, H * 0.62, 54, 26, '#4f4680'); roof(W * 0.82, H * 0.65, 50, 20, '#433d70');
      p.rect(-4, H * 0.79, W + 8, F, '#6a6d86', { gap: 2.4 }); p.line([[0, H * 0.82], [W, H * 0.82]], '#c9c2d2', 1.6);
    }
    c.drawImage(this.bg, 0, 0, W, F);
  }
  glow(c, x, y, r) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#ffcf7a99'); g.addColorStop(1, '#ffcf7a00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
}

/** Into the game, by way of the naming page if nobody has been named yet. */
const begin = () => (game.settings.names ? transition(() => setScene(new World())) : nameThem(() => setScene(new World())));

export class Title extends Backdrop {
  enter() { this.t = 0; play('home'); setHum(game.settings.shade || 0); setTextBox(worldBox); this.menu(); }
  async menu() {
    for (;;) {
      const s = loadState(), can = s && !s.flags.done;
      const items = [];
      if (can) items.push({ id: 'go', label: 'Continue', sub: `${{ home: 'Home', street: 'The Side-Street', corner: 'The Corner', night: 'Home', back: 'The Back Room', sea: 'The Warm Sea', shed: 'The Shed', walk: 'The Walk Home', ...PLACES }[s.room]}, ${formatTime(s.stats.time)}`, color: COL[0] });
      const e = game.settings.echo, ready = !!e.night || (s?.flags.done && s.chapter !== 2); if (!can || s.chapter !== 2) items.push({ id: 'friday', label: 'Friday', sub: ready ? 'Chapter Two' : 'Chapter Two (skip ahead)', color: ready && !can ? COL[0] : COL[3] });
      items.push({ id: 'new', label: ready ? 'Thursday' : 'New game', sub: ready ? 'Chapter One, again' : game.settings.echo.plays ? 'Again' : '10:47 PM', color: can ? COL[2] : COL[0] }, { id: 'settings', label: 'Settings', color: COL[1] }, { id: 'help', label: 'How to play', color: COL[4] });
      if (game.settings.echo.ends.length) items.push({ id: 'ends', label: 'Endings', sub: `${game.settings.echo.ends.length} of ${Object.keys(ENDINGS).length} found`, color: COL[3] });
      if (game.installPrompt) items.push({ id: 'install', label: 'Install app', sub: 'Keep it on this phone', color: COL[5] });
      this.hadPrompt = !!game.installPrompt;
      const id = await choose(items, { cols: 2 });
      if (id === null) continue; // the install card has just become available
      if (id === 'install') { const p = game.installPrompt; game.installPrompt = null; p.prompt(); await p.userChoice; continue; }
      if (id === 'settings') { if (await settingsMenu()) return; continue; }
      if (id === 'ends') { await endingsMenu(); continue; }
      if (id === 'help') {
        await say('narrator', HELP);
        const ios = /iP(hone|ad|od)/.test(navigator.userAgent) && !navigator.standalone;
        if (ios) await say('narrator', 'To install it on this phone: open the Share menu in Safari, then choose "Add to Home Screen".');
        continue;
      }
      if (id === 'friday') { if (can || !ready) { const ok = await choose([{ id: 'yes', label: 'Start Friday', sub: can ? 'Replaces your save' : 'Thursday comes first, really', color: COL[3] }, { id: 'no', label: 'Not yet', sub: 'Go back', color: COL[2] }], { cols: 2, cancel: true, title: ready ? 'Begin Friday?' : 'You haven\'t finished Thursday.' }); if (ok !== 'yes') continue; } await startFriday(s?.flags.done && s.chapter !== 2 ? carry(s) : e.night || {}); return; }
      if (id === 'new' && can) { const ok = await choose([{ id: 'yes', label: 'Start again', sub: 'Replaces your save', color: COL[3] }, { id: 'no', label: 'Keep my save', sub: 'Never mind', color: COL[2] }], { cols: 2, cancel: true, title: 'Begin a new night?' }); if (ok !== 'yes') continue; }
      if (id === 'new') { clearState(); game.state = newState(); } else game.state = s;
      applySettings(); await begin(); return;
    }
  }
  update(dt) { this.t += dt; const l = currentList(); if (!!game.installPrompt !== this.hadPrompt && l?.items[0] && ['go', 'new'].includes(l.items[0].id)) { this.hadPrompt = !!game.installPrompt; l.done(null); } }
  draw(c) {
    const W = view.W, H = this.horizon, y = H * 0.9, t = this.t, seen = game.settings.seen, slip = seen && t % 11 > 7 && t % 11 < 7.45; this.backdrop(c);
    if (seen) put(c, 'blank', W * 0.93, y - 12, { arg: String(game.settings.shade || 0), alpha: clamp((t - 5) / 6, 0, 0.6) }); // still there after the story ends
    this.glow(c, W * 0.24, y - 50, 74); put(c, 'streetlamp', W * 0.24, y - 4, { arg: seen ? 'nap' : 'face' });
    put(c, 'me', W * 0.52, y + 8, { arg: 'down0', sx: 1.9, sy: 1.9, q: 1.9 });
    put(c, 'crouton', W * 0.76, y + 10, { arg: (t % 4) < 0.2 ? 'blink' : 'sit', sx: 1.9, sy: 1.9, q: 1.9 });
    const b = view.still ? 0 : Math.sin(t * 1.4) * 1.2;
    inked(c, 'Eleventide', W / 2, view.st + 16 + b, 43, '#f8f1e2'); const sub = slip ? 'it is always eleven' : 'a night with {me} & Crouton'; inked(c, sub, W / 2, view.st + 64 + b, Math.min(14, 14 * (W - 12) / textWidth(c, sub, 14)), '#ffd66e');
  }
}

/** Friday picks up wherever Thursday left the house. */
async function startFriday(was) { clearState(); game.state = fridayState(was); applySettings(); await begin(); }

async function endingsMenu() {
  const e = game.settings.echo;
  for (;;) {
    const id = await choose([...Object.entries(ENDINGS).map(([k, v]) => ({ id: k, label: e.ends.includes(k) ? v.name : '?', sub: e.ends.includes(k) ? 'Look at the drawing' : 'Not yet', color: COL[e.ends.includes(k) ? 0 : 4], disabled: !e.ends.includes(k) })), { id: 'done', label: 'Back', color: COL[5] }], { cols: 2, cancel: true });
    if (!id || id === 'done') return;
    await plate(ENDINGS[id].plate, { lines: [['narrator', ENDINGS[id].name + '.', ENDINGS[id].hint]], then: () => play('home') }); return;
  }
}
export async function showEnding(id = 'good') { const e = game.settings.echo; e.plays++; if (!e.ends.includes(id)) e.ends.push(id); game.playing = false; game.state.flags.done = true; game.state.flags.ending = id; e.night = carry(game.state); save(); game.settings.seen = true; game.settings.shade = Math.max(game.settings.shade || 0, coloured(noticed(game.state.flags))); applySettings(); await transition(() => setScene(new Ending())); }

class Ending extends Backdrop {
  get horizon() { return view.H * 0.76; }
  enter() { this.t = 0; game.playing = false; const id = game.state.flags.ending || 'good'; this.end = ENDINGS[id]; this.id = id; play({ long: 'long', empty: 'still', eleven: 'eleven' }[id] || 'finale'); this.menu(); }
  async menu() {
    showPad('none'); await wait(2.4); sfx('win');
    const id = await choose([{ id: 'friday', label: 'Friday', sub: 'Chapter Two', color: COL[0] }, { id: 'again', label: 'Thursday, again', sub: 'The street half remembers', color: COL[3] }, { id: 'title', label: 'Back to title', color: COL[1] }], { cols: 2 });
    if (id === 'friday') { await startFriday(carry(game.state)); return; }
    if (id === 'again') { clearState(); game.state = newState(); applySettings(); await transition(() => setScene(new World())); } else await transition(() => setScene(new Title()));
  }
  update(dt) { this.t += dt; }
  draw(c) {
    const W = view.W, H = this.horizon, top = view.st, s = game.state.stats, t = this.t, y = H * 0.97; this.backdrop(c, 1);
    this.glow(c, W * 0.12, y - 52, 70); put(c, 'streetlamp', W * 0.12, y - 6, { arg: s.fight ? '' : 'nap' });
    const step = view.still ? 0 : Math.floor(t * 4) % 4, sway = clamp(t / 6, 0, 1) * 10;
    put(c, 'sis', W * 0.42 + sway, y + 4, { sx: 1.5, sy: 1.5, q: 1.5 }); put(c, 'me', W * 0.6 + sway, y + 5, { arg: 'side' + step, sx: 1.5, sy: 1.5, q: 1.5 }); put(c, 'crouton', W * 0.79 + sway, y + 6, { arg: 'side' + step, sx: 1.5, sy: 1.5, q: 1.5 });
    inked(c, this.end.name, W / 2, top + 8, 25, '#ffd66e');
    if (this.id === 'eleven') put(c, 'grandpa', W * 0.24, y + 4, { arg: 'face', alpha: clamp((t - 3) / 3, 0, 1), sx: 1.4, sy: 1.4, q: 1.4 }); else if (t > 9) put(c, 'blank', W * 0.25, y + 4, { arg: String(game.settings.shade || 0), alpha: clamp((t - 9) / 5, 0, 0.6), sx: 1.4, sy: 1.4, q: 1.4 });
    const pw = Math.min(168, W - 14), x = (W - pw) / 2; panel(c, x, top + 42, pw, 128, '#d9a21f', PAPER, true);
    const rows = [['Mercy', s.mercy], ['Fights won by force', s.fight], ['Best graze streak', s.maxGraze], ['Small things noticed', `${noticed(game.state.flags)} of ${SMALL_TOTAL}`], ['Time', formatTime(s.time)], ['Endings found', `${game.settings.echo.ends.length} of ${Object.keys(ENDINGS).length}`]];
    if (t > 2.3) wrapText(c, this.end.hint, pw - 20, 11).slice(0, 2).forEach((r, i) => drawText(c, r, W / 2, top + 147 + i * 10.5, '#6d6678', 10.5, 'center'));
    rows.forEach(([a, b], i) => { if (t < 0.5 + i * 0.28) return; drawText(c, a, x + 12, top + 50 + i * 16.4, INK, 12.5); drawText(c, String(b), x + pw - 12, top + 50 + i * 16.4, i === 5 ? mix('#d9a21f', INK, 0.35) : '#2f6f8f', 12.5, 'right'); });
  }
}

/* ---------- The end of Friday ---------- */
export async function showFriday() { const e = game.settings.echo, f = game.state.flags; game.playing = false; f.done = true; f.friday = fridayFor(f, game.state.stats); (e.fridays ||= []).includes(f.friday) || e.fridays.push(f.friday); (e.with ||= []).includes(f.with) || e.with.push(f.with); game.settings.seen = true; applySettings(); save(); await transition(() => setScene(new FridayEnd())); }
const WITH = { marcus: 'Marcus, in the deep end', june: 'June, up the tower', theo: 'Theo, on street three' };
class FridayEnd extends Backdrop {
  get horizon() { return view.H * 0.76; }
  enter() { this.t = 0; play('finale'); this.menu(); }
  async menu() {
    showPad('none'); await wait(2.6); sfx('win');
    const id = await choose([{ id: 'again', label: 'Friday, again', sub: 'Spend it with someone else', color: COL[0] }, { id: 'title', label: 'Back to title', sub: 'Saturday is still being drawn', color: COL[1] }], { cols: 2 });
    if (id === 'again') await startFriday(game.state.flags.was || {}); else await transition(() => setScene(new Title()));
  }
  update(dt) { this.t += dt; }
  draw(c) {
    const W = view.W, H = this.horizon, top = view.st, s = game.state, f = s.flags, t = this.t, y = H * 0.97; this.backdrop(c, 1); this.glow(c, W * 0.12, y - 52, 70); put(c, 'streetlamp', W * 0.12, y - 6, { arg: 'nap' });
    put(c, 'folk', W * 0.36, y + 4, { arg: `${f.with || 'theo'}:down0`, sx: 1.5, sy: 1.5, q: 1.5 }); put(c, 'me', W * 0.58, y + 5, { arg: 'down0', sx: 1.5, sy: 1.5, q: 1.5 }); put(c, 'crouton', W * 0.78, y + 6, { arg: t % 4 < 0.2 ? 'blink' : 'sit', sx: 1.5, sy: 1.5, q: 1.5 });
    inked(c, FRIDAYS[f.friday || 'some'].name, W / 2, top + 10, 21, '#ffd66e'); const pw = Math.min(172, W - 14), x = (W - pw) / 2; const hint = wrapText(c, FRIDAYS[f.friday || 'some'].hint, pw - 20, 10); panel(c, x, top + 42, pw, 108 + hint.length * 11, '#d9a21f', PAPER, true);
    const rows = [['Cards written', `${cards(f)} of ${CARDS.length}`], ['Evening', WITH[f.with] || '-'], ['Mercy', s.stats.mercy], ['Fights won by force', s.stats.fight], ['Time', formatTime(s.stats.time)], ['Tomorrow', 'Saturday']];
    rows.forEach(([a, b], i) => { if (t < 0.5 + i * 0.28) return; drawText(c, a, x + 12, top + 50 + i * 16.4, INK, 12); drawText(c, String(b), x + pw - 12, top + 50 + i * 16.4, i === 5 ? '#c9483f' : '#2f6f8f', i === 1 ? 10.5 : 12, 'right'); });
    if (t > 2.3) hint.forEach((r, i) => drawText(c, r, W / 2, top + 146 + i * 10.6, '#6d6678', 10, 'center'));
  }
}
