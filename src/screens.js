// Title, pause menu, settings, help and the chapter-complete screen.
import { flowSky } from './storybook.js';
import { leafAt } from './mainstreet.js';
import { VERSION } from './version.js';
import { game, setScene, transition, applySettings, save, TEXT_SPEED } from './core.js';
import { view, put, panel, drawText, textWidth, wrapText, canvas, Pencil, mix, INK, PAPER, clamp, stamp } from './gfx.js';
import { say, choose, setTextBox, wait, worldBox, inked } from './ui.js';
import { showPad, currentList } from './touch.js';
import { play, sfx, setHum } from './audio.js';
import { loadState, newState, clearState, fridayState, saturdayState, sundayState, mondayState } from './state.js';
import { openPhone, openSketchbook, openCards } from './phone.js';
import { plate } from './plates.js';
import { interlude } from './interlude.js';
import { formatTime, maxHpFor, noticed, coloured, carry, carryFriday, carrySaturday, cards, fridayFor, saturdayFor, FRIDAYS, SATURDAYS, LASTS, CARDS, SMALL_TOTAL, ENDINGS, KEEPSAKES } from './rules.js';
import { ITEMS } from './battle.js';
import { World } from './world.js';
import { nameThem } from './naming.js';

/** Where a save from Friday onward says you are. */
const PLACES = { fhome: 'Home, Friday', fside: 'Alder Street', main: 'Main Street', diner: 'Bev\'s Diner', cleaners: 'Crisp & Clean', hardware: 'Pruitt\'s', arcade: 'The Filament', lake: 'The Lakefront', channel: 'Channel Eleven', past: 'Another Friday', pastlake: 'The Works', dream: 'Main Street, Asleep', 'with-marcus': 'The Pool', 'with-june': 'The Lake Path', 'with-theo': 'The Alley',
  shome: 'Home, Saturday', sside: 'Alder Street', smain: 'Main Street', hal: 'Halvorsen & Daughter', loop: '7:41 AM', uhome: 'Home, Sunday', uwalk: 'Alder Street', church: 'The Small Church', ufood: 'Downstairs, After', mhome: 'Home, Monday', mside: 'Alder Street', mmain: 'Main Street', mpool: 'The Pool', mlake: 'The Lakefront', thome: 'Home, Tuesday', tside: 'Alder Street', tmain: 'Main Street' };
const COL = ['#ffd66e', '#8fd0f0', '#9fdc9c', '#ff9a7e', '#c9c5da', '#b9b2d6'];

/** How things work, a page at a time. Nobody has to read all of it. */
const HELP = {
  walk: ['Walking', 'And looking at things', COL[1], ['Drag anywhere to walk, or tap where you want to go. Tap people and things to talk or look.', 'Tap {me} for his journal, and Crouton for reasons of your own.', 'Stand still near a way out and it\'ll warm up. On the walk home, people talk while you walk. Tap an answer, or say nothing. That\'s an answer too.']],
  marks: ['The marks', 'Stars, eyes, checks', COL[0], ['A gold star moves the story on. A glint is something you haven\'t looked at.', 'A green eye means look twice: there\'s more in it. A gray check means that\'s all of it.', 'When you\'re reading, an eye on the edge of the page means the same thing: come back and look again.']],
  fights: ['Battles', 'Mostly listening', COL[3], ['Read what it says over its head, then ACT. If you answer what it\'s really asking, it calms much faster. At 100 Calm, SPARE always ends it.', 'While dodging, drag anywhere and the heart follows your thumb. Little arrows show where things will come in. Close calls earn Focus, and calm it a bit.', 'BREATHE when you\'re low. It gives you a little of everything, and you\'ll see the next thing coming sooner. Hold any card down to see what it does.', 'When you\'re hit, HP rolls down like an old meter. You\'re only out if it reaches zero, so heal fast, or let Crouton purr.', 'FIGHT is there, off to the side. It works. You\'ll probably see them again, though.']],
  moods: ['Moods', 'And the Calm bar', COL[2], ['Focused beats Rattled, Rattled beats Mellow, Mellow beats Focused.', 'Acts and items change yours. Feel the same thing twice and it deepens: stronger, but it costs you.', 'The marks on the Calm bar are where it changes how it\'s behaving. The big ones change more than once.', 'There\'s one more you can be, which is Fine. Fine doesn\'t feel much, and nothing you say goes in very far. BREATHE gets you out of it, or a cat.']],
  pages: ['Quiet pages', 'The ones with no color', COL[5], ['Some drawings arrive with no color in them. Rub the page with a finger to color them in.']],
  gentle: ['If it\'s a lot', 'Cozy, and a note', COL[4], ['Turn Cozy on in Settings and it makes everything slower and softer. Nothing in the story changes.', 'This story is mostly gentle. Some of it is about losing someone.']],
};
async function helpMenu() {
  let at; for (;;) {
    const id = await choose([...Object.entries(HELP).map(([k, [label, sub, color]]) => ({ id: k, label, sub, color })), { id: 'back', label: 'Back', color: COL[5] }], { cols: 2, cancel: true, start: at, title: 'What would you like to know?' });
    if (!HELP[id]) return; at = id; await say('narrator', HELP[id][3]);
  }
}
export async function settingsMenu() {
  let at;
  for (;;) {
    const s = game.settings, on = (v) => (v ? 'On' : 'Off'), lit = (v, i) => (v ? COL[i] : '#aba6bd');
    const id = await choose([
      { id: 'cozy', label: `Cozy: ${on(s.cozy)}`, sub: 'Slower and softer', color: lit(s.cozy, 2) },
      { id: 'autoWin', label: `Skip foes: ${on(s.autoWin)}`, sub: 'The weak ones', color: lit(s.autoWin, 0) },
      { id: 'music', label: `Music: ${on(s.music)}`, color: lit(s.music, 1) }, { id: 'sfx', label: `Sounds: ${on(s.sfx)}`, color: lit(s.sfx, 1) },
      { id: 'lessFlash', label: `Steady: ${on(s.lessFlash)}`, sub: 'Less shake, flicker', color: lit(s.lessFlash, 1) }, { id: 'text', label: `Text: ${{ slow: 'Slow', quick: 'Quick' }[s.text] || 'Normal'}`, sub: 'Talking speed', color: COL[0] }, { id: 'short', label: `Screen: ${s.short ? 'Shorter' : 'Full'}`, sub: 'If it\'s cut off below', color: COL[4] }, { id: 'names', label: 'Names', sub: '{me} and {sis}', color: COL[3] }, { id: 'done', label: 'Done', color: COL[5] },
    ], { cols: 2, cancel: true, start: at });
    if (!id || id === 'done') return false;
    if (id === 'names') { await nameThem(); if (game.scene instanceof Title) return true; continue; } // coming back to the title opens its own menu
    at = id; if (id === 'text') { const k = Object.keys(TEXT_SPEED); s.text = k[(k.indexOf(s.text in TEXT_SPEED ? s.text : 'normal') + 1) % k.length]; } else s[id] = !s[id]; applySettings(); if (id === 'short') dispatchEvent(new Event('fit'));
  }
}
/** The pocket journal: what day it is, what you were doing, what you've kept. Tap {me} to open it. The game saves itself. */
export async function openMenu(world) {
  const s = game.state, f = s.flags, two = s.chapter >= 2; world.journal = true; sfx('click');
  try {
    for (;;) {
      const food = Object.entries(s.items).filter(([k, n]) => n > 0 && ITEMS[k].hp), n = food.reduce((a, [, q]) => a + q, 0);
      const id = await choose([
        ...(food.length ? [{ id: 'snacks', label: 'Snacks', sub: s.hp >= maxHpFor(s.level) ? `${n} in the bag` : `${n} in the bag. Have one?`, color: COL[2] }] : []),
        { id: 'phone', label: 'Phone', sub: f.tue ? '1 new message' : f.mon ? '2 phones, for now' : ['14 new messages', '31 new messages', '46 new messages', '3 new messages'][s.chapter - 1], color: COL[5] },
        two ? { id: 'cards', label: 'Index Cards', sub: `${cards(f)} of ${CARDS.length} written`, color: COL[0] } : { id: 'book', label: 'Sketchbook', sub: `${noticed(f)} small thing${noticed(f) === 1 ? '' : 's'}`, color: COL[0] },
        ...(s.chapter === 2 && f.list ? [{ id: 'list', label: 'The List', sub: f.dusk ? 'All crossed out' : 'Three things', color: COL[0] }] : []),
        ...(s.keeps.length ? [{ id: 'pocket', label: 'Pocket', sub: KEEPSAKES[s.keep]?.label || 'Empty', color: COL[3] }] : []),
        { id: 'help', label: 'Notes', sub: 'How things work', color: COL[4] }, { id: 'settings', label: 'Settings', sub: 'Sound, text, cozy', color: COL[1] },
        { id: 'title', label: 'Rest for now', sub: 'Save and stop', color: COL[4] },
      ], { cols: 2, cancel: true });
      if (!id) return;
      if (id === 'settings') await settingsMenu();
      else if (id === 'snacks') await snacks();
      else if (id === 'phone') await openPhone();
      else if (id === 'book') await openSketchbook(); else if (id === 'cards') await openCards();
      else if (id === 'list') { const m = (k, t) => (f[k] ? `^Done:^ ${t}` : `To do: ${t}`); await say('narrator', [m('jacket', 'jacket. Crisp & Clean, the green awning.'), m('urn', 'coffee urn. Bev\'s, the first door on Main.'), m('bulb', f.askedBulb && !f.bulbKey ? 'porch bulb. Mr. Pruitt\'s at the lake, past the end of Main.' : 'porch bulb. Pruitt Hardware, next to Bev\'s.')]); }
      else if (id === 'pocket') { const k = await choose(s.keeps.map((q) => ({ id: q, label: KEEPSAKES[q].label, sub: KEEPSAKES[q].sub, color: s.keep === q ? COL[0] : COL[3], glow: s.keep === q })), { cols: 2, cancel: true, title: 'One fits in your pocket.' }); if (k) { s.keep = k; sfx('item'); } }
      else if (id === 'help') await helpMenu();
      else if (id === 'title') { world.checkpoint(); await transition(() => setScene(new Title())); return; }
    }
  } finally { world.journal = false; }
}
async function snacks() {
  const s = game.state;
  for (;;) {
    const food = Object.entries(s.items).filter(([k, n]) => n > 0 && ITEMS[k].hp); if (!food.length) return;
    const id = await choose([...food.map(([k, n]) => ({ id: k, label: `${ITEMS[k].label} x${n}`, sub: ITEMS[k].sub, color: COL[2] })), { id: 'done', label: 'Back', color: COL[5] }], { cols: 2, cancel: true });
    if (!id || id === 'done') return;
    if (s.hp >= maxHpFor(s.level)) { await say('narrator', 'You\'re already as fine as you get.'); continue; }
    s.items[id]--; s.hp = Math.min(maxHpFor(s.level), s.hp + ITEMS[id].hp); sfx('heal'); await say('narrator', ITEMS[id].text);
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
      const p = new Pencil(b, 11), low = H * 0.8; flowSky(p, 0, 0, W, low + 2, warm ? [[0, '#2a2656'], [0.45, '#6a4a86'], [0.75, '#c97a80'], [1, '#ffc27a']] : [[0, '#1b1a48'], [0.4, '#3a3278'], [0.68, '#7a4f8e'], [0.88, '#d9807a'], [1, '#f7b57a']], { stars: 70, moon: [W * 0.86, Math.max(H * 0.34, 108), 12], swirl: 1.3 });
      const town = (y, s, col, step) => { for (let x = -8; x < W + 20; x += step * (0.8 + p.r() * 0.4)) { const h = (13 + p.r() * 10) * s, w = step * 0.86; p.shape([[x, y], [x, y - h], [x + w / 2, y - h - w * 0.45], [x + w, y - h], [x + w, y]], col, { smooth: false, gap: 1.2, edge: mix(col, '#1b1640', 0.5), ew: 0.6 }); if (p.r() < 0.6) p.rect(x + w * 0.36, y - h * 0.7, w * 0.24, w * 0.26, '#ffd98a', { edge: null, gap: 0.8 }); } }; town(low, 0.8, '#8a6a9a', 15); town(low, 0.55, '#5d4f86', 21);
      { const x = W * 0.42; p.line([[x - 5, low], [x - 3, low - 46]], '#4a3f74', 1.2); p.line([[x + 5, low], [x + 3, low - 46]], '#4a3f74', 1.2); p.oval(x, low - 53, 11, 8.6, '#7a6aa0', { gap: 1.1 }); p.poly([[x - 10, low - 57], [x, low - 68], [x + 10, low - 57]], '#4a3f74', { gap: 1.1 }); p.dot(x, low - 69, 1.1, '#ff8a6a'); } // the water tower
      for (const [x, s, a] of [[W * 0.03, 0.86, 'a'], [W * 0.97, 0.92, 'd'], [W * 0.68, 0.62, 'b']]) stamp(p, 'house', x, low + 3, s, a); for (let x = -4; x < W + 8; x += 8) stamp(p, 'bush', x, low + 4 + p.j(1), 0.5 + p.r() * 0.3);
      p.rect(-4, H * 0.81, W + 8, 7, '#b0a2b6', { gap: 1.3, edge: null }); for (let x = 0; x < W; x += 15) p.line([[x, H * 0.81], [x - 3, H * 0.81 + 7]], '#5a4a72', 0.6); p.line([[0, H * 0.81 + 7], [W, H * 0.81 + 7]], INK, 0.8); b.save(); b.beginPath(); b.rect(0, H * 0.81 + 7, W, F); b.clip(); b.fillStyle = '#5f5684'; b.fillRect(0, H * 0.81, W, F); p.lay(0, H * 0.81 + 7, W, F, '#756c90', { gap: 1.9, len: 15, angle: 0.03, alpha: 0.7, cover: 1.8, spread: 0.18, light: (u, v, x, y) => 0.72 - v * 0.42 - Math.abs(x - W * 0.4) / W * 0.3 }); b.restore();
      for (let i = 0; i < 46; i++) leafAt(p, p.r() * W, H * 0.84 + p.r() ** 1.4 * (F - H * 0.84), 0.8 + p.r() * 0.8);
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
      const e = game.settings.echo, day = daysOf(s), ready = !!day.friday, later = !!day.saturday, over = can ? 'Replaces your save' : null;
      if (later) { // the weekend is open: offer the next day, and keep the rest of the week one tap away
        const up = !day.sunday ? 'saturday' : !e.lasts?.length ? 'sunday' : null; if (up && !can) items.push({ id: up, ...DAYS[up], color: COL[0] });
        items.push({ id: 'days', label: 'Choose a day', sub: 'Thursday to Monday', color: items.length ? COL[2] : COL[0] });
      } else {
        if (!can || s.chapter !== 2) items.push({ id: 'friday', label: 'Friday', sub: ready ? 'Chapter Two' : 'Chapter Two (skip)', color: ready && !can ? COL[0] : COL[3] });
        items.push({ id: 'new', label: ready ? 'Thursday' : 'New game', sub: ready ? 'Chapter One, again' : e.plays ? 'Again' : '10:47 PM', color: can ? COL[2] : COL[0] }); if (!can && !ready) items.reverse(); // the first night first
      }
      items.push({ id: 'settings', label: 'Settings', color: COL[1] }, { id: 'help', label: 'How to play', color: COL[4] });
      if (game.settings.echo.ends.length) items.push({ id: 'ends', label: 'Endings', sub: `${game.settings.echo.ends.length} of ${Object.keys(ENDINGS).length} found`, color: COL[3] });
      if (game.installPrompt) items.push({ id: 'install', label: 'Install app', sub: 'Keep it on this phone', color: COL[5] });
      this.hadPrompt = !!game.installPrompt;
      let id = await choose(items, { cols: 2 });
      if (id === 'days') { id = await choose([...Object.entries(DAYS).map(([k, d]) => ({ id: k, ...d, sub: k === 'new' || day[k] ? d.sub : 'Not yet', disabled: k !== 'new' && !day[k] })), { id: 'back', label: 'Back', color: COL[5] }], { cols: 2, cancel: true, title: 'Every day remembers the one before.' }); if (!id || id === 'back') continue; }
      if (id === null) continue; // the install card has just become available
      if (id === 'install') { const p = game.installPrompt; game.installPrompt = null; p.prompt(); await p.userChoice; continue; }
      if (id === 'settings') { if (await settingsMenu()) return; continue; }
      if (id === 'ends') { await endingsMenu(); continue; }
      if (id === 'help') {
        await helpMenu();
        const ios = /iP(hone|ad|od)/.test(navigator.userAgent) && !navigator.standalone;
        if (ios) await say('narrator', 'To install it on this phone: open the Share menu in Safari, then choose "Add to Home Screen".');
        continue;
      }
      if (id === 'friday') { if (can || !ready) { const ok = await choose([{ id: 'yes', label: 'Start Friday', sub: can ? 'Replaces your save' : 'Thursday comes first, really', color: COL[3] }, { id: 'no', label: 'Not yet', sub: 'Go back', color: COL[2] }], { cols: 2, cancel: true, title: ready ? 'Begin Friday?' : 'You haven\'t finished Thursday.' }); if (ok !== 'yes') continue; } await startFriday(day.friday || {}); return; }
      if (['saturday', 'sunday', 'monday'].includes(id)) { if (over) { const ok = await choose([{ id: 'yes', label: 'Start ' + DAYS[id].label, sub: over, color: COL[3] }, { id: 'no', label: 'Not yet', sub: 'Go back', color: COL[2] }], { cols: 2, cancel: true, title: `Begin ${DAYS[id].label}?` }); if (ok !== 'yes') continue; } await startDay(id, day[id]); return; }
      if (id === 'new' && can) { const ok = await choose([{ id: 'yes', label: 'Start again', sub: 'Replaces your save', color: COL[3] }, { id: 'no', label: 'Keep my save', sub: 'Never mind', color: COL[2] }], { cols: 2, cancel: true, title: 'Begin a new night?' }); if (ok !== 'yes') continue; }
      if (id === 'new') { clearState(); game.state = newState(); } else game.state = s;
      applySettings(); await begin(); return;
    }
  }
  update(dt) { this.t += dt; const l = currentList(); if (!!game.installPrompt !== this.hadPrompt && l?.items[0] && ['go', 'new', 'friday', 'saturday', 'sunday', 'monday', 'days'].includes(l.items[0].id)) { this.hadPrompt = !!game.installPrompt; l.done(null); } }
  draw(c) {
    const W = view.W, H = this.horizon, y = H * 0.9, t = this.t, seen = game.settings.seen, slip = seen && t % 11 > 7 && t % 11 < 7.45, home = game.settings.echo.lasts?.length; this.backdrop(c);
    if (seen && !home) put(c, 'blank', W * 0.93, y - 12, { arg: String(game.settings.shade || 0), alpha: clamp((t - 5) / 6, 0, 0.6) }); // still there after the story ends
    this.glow(c, W * 0.24, y - 50, 74); put(c, 'streetlamp', W * 0.24, y - 4, { arg: seen ? 'nap' : 'face' });
    put(c, 'me', W * 0.52, y + 8, { arg: 'down0', sx: 1.9, sy: 1.9, q: 1.9 });
    put(c, 'crouton', W * 0.76, y + 10, { arg: (t % 4) < 0.2 ? 'blink' : 'sit', sx: 1.9, sy: 1.9, q: 1.9 });
    const b = view.still ? 0 : Math.sin(t * 1.4) * 1.2;
    inked(c, 'Eleventide', W / 2, view.st + 16 + b, 43, '#f8f1e2'); const sub = slip ? 'it is always eleven' : home ? '{me} left the light on' : 'a night with {me} & Crouton'; inked(c, sub, W / 2, view.st + 64 + b, Math.min(14, 14 * (W - 12) / textWidth(c, sub, 14)), '#ffd66e'); inked(c, `Version ${VERSION}${game.updating ? '. Getting a newer one...' : ''}`, W / 2, view.st + 83 + b, 8.5, '#d9cfe6');
  }
}

/** Friday picks up wherever Thursday left the house. */
const START = { friday: fridayState, saturday: saturdayState, sunday: sundayState, monday: mondayState };
async function startDay(day, was) { clearState(); game.state = START[day](was); applySettings(); await begin(); }
const startFriday = (was) => startDay('friday', was);
const DAYS = { new: { label: 'Thursday', sub: 'Chapter One', color: COL[1] }, friday: { label: 'Friday', sub: 'Chapter Two', color: COL[3] }, saturday: { label: 'Saturday', sub: 'Chapter Three', color: COL[2] }, sunday: { label: 'Sunday', sub: 'Chapter Four', color: COL[0] }, monday: { label: 'Monday', sub: 'The last chapter', color: COL[1] } };
/** Which days can be started, and what each would remember. A finished save counts even if nothing else was written down. */
export function daysOf(s, e = game.settings.echo) {
  const done = (n) => s?.flags.done && s.chapter === n;
  return { friday: done(1) ? carry(s) : e.night || null, saturday: done(2) ? carryFriday(s) : e.fri || (e.fridays?.length ? { ...e.night, with: e.with?.at(-1) } : null), sunday: done(3) ? carrySaturday(s) : e.sat || null, monday: e.mon || null };
}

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
    const rows = [['Talked round', s.mercy], ['Fought', s.fight], ['Best graze streak', s.maxGraze], ['Small things noticed', `${noticed(game.state.flags)} of ${SMALL_TOTAL}`], ['Time', formatTime(s.time)], ['Endings found', `${game.settings.echo.ends.length} of ${Object.keys(ENDINGS).length}`]];
    if (t > 2.3) wrapText(c, this.end.hint, pw - 20, 11).slice(0, 2).forEach((r, i) => drawText(c, r, W / 2, top + 147 + i * 10.5, '#6d6678', 10.5, 'center'));
    rows.forEach(([a, b], i) => { if (t < 0.5 + i * 0.28) return; drawText(c, a, x + 12, top + 50 + i * 16.4, INK, 12.5); drawText(c, String(b), x + pw - 12, top + 50 + i * 16.4, i === 5 ? mix('#d9a21f', INK, 0.35) : '#2f6f8f', 12.5, 'right'); });
  }
}

/* ---------- The end of Friday ---------- */
export async function showFriday() { const e = game.settings.echo, f = game.state.flags; game.playing = false; f.done = true; f.friday = fridayFor(f, game.state.stats); (e.fridays ||= []).includes(f.friday) || e.fridays.push(f.friday); (e.with ||= []).includes(f.with) || e.with.push(f.with); e.fri = carryFriday(game.state); game.settings.seen = true; applySettings(); save(); await transition(() => setScene(new DayEnd())); }
const WITH = { marcus: 'Marcus, in the deep end', june: 'June, up the tower', theo: 'Theo, on street three' };
export async function showSaturday() { const e = game.settings.echo, f = game.state.flags; game.playing = false; f.done = true; f.saturday = saturdayFor(f, game.state.stats); e.sat = carrySaturday(game.state); applySettings(); save(); await transition(() => setScene(new DayEnd())); }
/** The very end: a few last pages, and then the porch light. */
export async function showFinale() {
  const e = game.settings.echo, f = game.state.flags, w = f.was, n = cards(f), pal = WITH[f.with] ? f.with[0].toUpperCase() + f.with.slice(1) : 'Marcus';
  await interlude([
    { art: 'page-steps', lines: ['The week after next, your phone buzzes at lunch. It\'s an Arizona number.', '"watermelon"'] },
    { art: 'page-dot', lines: [n >= 8 ? `${n} index cards go in a shoebox. You write WALT on the lid. It doesn\'t quite shut.` : n ? `${n === 1 ? 'One index card goes' : n + ' index cards go'} in a shoebox. You write WALT on the lid. In December, Bev stops you on the street and tells you another one.` : 'The blank index cards go in a shoebox. You write WALT on the lid. In December, somebody tells you a thing about him, and you go home and write it down.', { bulb: 'BULB wins by one check mark. Bev swears she didn\'t count twice. From the lake it looks like a second moon.', stool: 'STOOL wins by one check mark. By December Bev\'s had to open a second jar.', bus: 'BENCH wins by one check mark. It\'s by the mailbox. Gerald says it was a waste of money. He says it from the bench.' }[f.jar] || 'The hinge on the mailbox never squeaks.'] },
    { art: 'page-tv', lines: [`${pal} comes over on Fridays. You mostly watch raccoon videos.`, 'June\'s bus is in August. Or it isn\'t. She\'s got two lists now.', w.wlt === 'y' ? 'WLT is still third on the high score table. You still haven\'t beaten it.' : 'On Wednesdays, somebody shovels Mrs. Dot\'s drive. There are footprints. They\'re about your size.'] },
    { art: 'page-bed', lines: ['On Sundays, at eleven, the phone rings.', '"How\'s your weather?"', '"Oh, it\'s weather."'] },
    { art: 'page-mat', lines: ['And the light on the porch stays on till everybody\'s in.', 'It\'s a small thing. You\'d hardly notice.'] },
  ]);
  game.playing = false; f.done = true; (e.lasts ||= []).includes(f.last) || e.lasts.push(f.last); game.settings.seen = true; applySettings(); save(); await transition(() => setScene(new DayEnd()));
}
const WENT = { in: 'You went in', door: 'To the door', no: 'The front step' }, SIGNED = { light: 'We left the light on', comma: 'Nice comma, Walt', mind: 'Mind how U go' }, JARS = { bulb: 'Lit the big bulb', stool: 'Eggs, for anyone', bus: 'A bench' };
/** The card at the end of Friday, Saturday and Sunday. */
class DayEnd extends Backdrop {
  get horizon() { return view.H * 0.76; }
  get day() { return game.state.chapter; }
  enter() { this.t = 0; play(this.day === 4 ? 'eleven' : 'finale'); this.menu(); }
  get card() { const f = game.state.flags; return this.day === 2 ? FRIDAYS[f.friday || 'some'] : this.day === 3 ? SATURDAYS[f.saturday || 'no'] : LASTS[f.last || 'keep']; }
  rows() {
    const { stats: s, flags: f } = game.state, wrote = ['Cards written', `${cards(f)} of ${CARDS.length}`], tail = [['Talked round', s.mercy], ['Fought', s.fight], ['Time', formatTime(s.time)]];
    if (this.day === 2) return [wrote, ['Evening', WITH[f.with] || '-'], ...tail, ['Tomorrow', 'Saturday']];
    if (this.day === 3) return [wrote, ['Halvorsen\'s', WENT[f.visit] || '-'], ['The Regal', SIGNED[f.sign] || '-'], ...tail, ['Tomorrow', 'Sunday']];
    return [wrote, ['The jar', JARS[f.jar] || 'Still full'], ['Time', formatTime(s.time)], ['Sundays found', `${game.settings.echo.lasts?.length || 1} of ${Object.keys(LASTS).length}`], ['Last one in', 'Mom'], ['The light', 'On']];
  }
  async menu() {
    showPad('none'); await wait(2.6); sfx('win'); const d = this.day, was = game.state.flags.was || {}, back = { id: 'title', label: 'Back to title', color: COL[1] };
    const id = await choose([...(d === 2 ? [{ id: 'saturday', ...DAYS.saturday, color: COL[0] }, { id: 'again', label: 'Friday, again', sub: 'Spend it with someone else', color: COL[3] }] : d === 3 ? [{ id: 'sunday', ...DAYS.sunday, color: COL[0] }, { id: 'again', label: 'Saturday, again', sub: 'There isn\'t a wrong one', color: COL[3] }] : [{ id: 'again', label: 'Sunday, again', sub: 'The card could go elsewhere', color: COL[3] }, { id: 'monday', label: 'Monday, again', sub: 'Hold the ladder', color: COL[0] }]), back], { cols: 2 });
    if (id === 'saturday') await startDay(id, carryFriday(game.state)); else if (id === 'sunday') await startDay(id, carrySaturday(game.state)); else if (id === 'monday') await startDay(id, game.settings.echo.mon || was); else if (id === 'again') await startDay(['friday', 'saturday', 'sunday'][d - 2], was); else await transition(() => setScene(new Title()));
  }
  update(dt) { this.t += dt; }
  draw(c) {
    const W = view.W, H = this.horizon, top = view.st, f = game.state.flags, t = this.t, y = H * 0.97, last = this.day === 4; this.backdrop(c, 1); this.glow(c, W * 0.12, y - 52, 70); put(c, 'streetlamp', W * 0.12, y - 6, { arg: 'nap' });
    const low = currentList()?.y, gap = low ? low - (this.under || 0) : 99, fit = low && low < y + 5 ? clamp((gap - 4) / 58, 0.5, 1) : 1, floor = fit < 1 || low < y + 5 ? low - 2 : y + 5; // on a short screen they stand on the cards, not behind them
    const at = (a, x, arg, k = 1.5) => put(c, a, W * x, floor, { arg, sx: k * fit, sy: k * fit, q: k }), cat = t % 4 < 0.2 ? 'blink' : 'sit';
    if (last) { this.glow(c, W * 0.5, y - 30, 80); at('folk', 0.28, 'mom:down0', 1.35); at('sis', 0.45, '', 1.35); at('me', 0.61, 'down0', 1.35); at('crouton', 0.76, cat, 1.35); at('folk', 0.91, `${f.with || 'marcus'}:down0`, 1.35); } else { at('folk', 0.36, `${this.day === 3 ? 'glads' : f.with || 'theo'}:down0`); at('me', 0.58, 'down0'); at('crouton', 0.78, cat); }
    const card = this.card, rows = this.rows(), n = rows.length; inked(c, card.name, W / 2, top + 10, 21, '#ffd66e'); const pw = Math.min(172, W - 14), x = (W - pw) / 2, hint = wrapText(c, card.hint, pw - 20, 10), thanks = last ? 14 : 0; this.under = top + 56 + n * 16.4 + hint.length * 11 + thanks; panel(c, x, top + 42, pw, 14 + n * 16.4 + hint.length * 11 + thanks, '#d9a21f', PAPER, true);
    rows.forEach(([a, b], i) => { if (t < 0.5 + i * 0.28) return; const wide = String(b).length > 14; drawText(c, a, x + 12, top + 50 + i * 16.4, INK, 12); drawText(c, String(b), x + pw - 12, top + 50 + i * 16.4 + (wide ? 1 : 0), i === n - 1 ? '#c9483f' : '#2f6f8f', wide ? 10 : 12, 'right'); });
    if (t > 2.3) { hint.forEach((r, i) => drawText(c, r, W / 2, top + 51 + n * 16.4 + i * 10.6, '#6d6678', 10, 'center')); if (last) drawText(c, 'Thank you for playing.', W / 2, top + 53 + n * 16.4 + hint.length * 10.6, INK, 11, 'center'); }
  }
}
