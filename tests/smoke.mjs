// Plays the whole chapter in headless Chromium with a bot. Usage: node tests/smoke.mjs [mercy|fight|ui|offline|trap]...
// Runs every part side by side; each gets its own browser context.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname, normalize } from 'node:path';
import { execSync } from 'node:child_process';
let pw; try { pw = await import('playwright'); } catch { pw = createRequire(join(execSync('npm root -g').toString().trim(), 'x.js'))('playwright'); }
const { chromium, devices } = pw.default || pw;
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(root, 'tests/out');
await mkdir(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer(async (q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); const f = join(root, p === '/' ? 'index.html' : p);
  try { const b = await readFile(f); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); }
}).listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
const check = (ok, msg) => { if (!ok) throw new Error(msg); };

async function open(device, { save, settings, query = '?debug', named = true } = {}) {
  if (named) settings = { names: { me: 'Sam', sis: 'Nell' }, ...settings };
  const ctx = await browser.newContext(device), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.stack)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (save) await page.addInitScript((s) => { if (!localStorage.getItem('quiet-hours.save')) localStorage.setItem('quiet-hours.save', JSON.stringify(s)); }, save);
  if (settings) await page.addInitScript((s) => { if (!localStorage.getItem('quiet-hours.settings')) localStorage.setItem('quiet-hours.settings', JSON.stringify(s)); }, settings);
  await page.goto(base + query); await page.waitForFunction(() => window.__qh?.currentList()?.items[0]?.rects);
  return { ctx, page, errors, shot: (n) => page.screenshot({ path: join(out, n + '.png') }) };
}

/** Helpers inside the page: everything goes through real pointer events on the canvas. */
function helpers() {
  const cv = document.getElementById('screen'), { game, view, currentList } = window.__qh;
  const fire = (type, x, y) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: r.left + x * view.css, clientY: r.top + y * view.css })); };
  const H = (window.__h = { fire, tap(x, y) { fire('pointerdown', x, y); fire('pointerup', x, y); },
    item: (id) => { const l = currentList(), it = l && l.items.find((i) => i.id === id); return it && it.rects && !it.disabled ? it : null; },
    pick(id) { const it = H.item(id); if (!it) return false; const r = it.rects[0]; H.tap(r[0] + r[2] / 2, r[1] + r[3] / 2); return true; },
    first(ids) { return ids.some((id) => H.pick(id)); }, game });
}
function bot(plan) {
  const { game, view, talking, currentList, padMode } = window.__qh, H = window.__h, weekend = ['wander', 'linger', 'quiet'].includes(plan), friday = weekend || ['marcus', 'june', 'theo'].includes(plan), hard = ['fight', 'theo', 'quiet'].includes(plan), kind = !hard && plan !== 'quick' && plan !== 'june'; game.speed = 5;
  const log = (window.__log = []), note = (x) => { if (!log.includes(x)) log.push(x); };
  let rested = false;
  // Where to go next, from what has happened so far. Ask twice: the second look is the one that counts.
  const next = {
    home: (f) => !f.keys ? [204, 116] : !f.bar ? [40, 40] : kind && (f.seen?.photo || 0) < 2 ? [193, 40] : [128, 410],
    street: (f) => !f.dot ? [72, 620] : !f.lamp ? [hard ? 110 : 128, 536] : !f.gerald || (kind && !f.gerald2) ? [200, 426] : !f.basket ? [hard ? 112 : 128, 344] : (kind || hard) && !f.sea ? [34, 296] : kind && f.gladys && !f.gladysHome ? [72, 620] : (kind || hard) && !f.mend ? [226, 120] : !rested ? [200, 168] : [128, 90],
    sea: (f) => !f.steep ? [186, 370] : !f.gladys ? [48, 380] : !f.kettle ? [128, 214] : !f.sea ? [128, 70] : [128, 510],
    shed: (f) => !f.level || (f.letter && !f.badge) ? [172, 356] : !f.chair ? [160, 198] : !f.mend ? [128, 72] : [128, 494],
    // Friday. The chatty run (marcus) collects every card, the quiet one (june) talks to nobody it doesn't have to.
    fhome: (f) => { const c = f.card, n = ['jacket', 'urn', 'bulb'].filter((k) => f[k]).length, mom = [180, 76]; return f.night2 ? (f.tv ? [84, 32] : [128, 48]) : !f.list ? mom : f.dusk ? (f.supper ? [128, 408] : mom) : n === 3 ? mom : kind && !c.mom ? mom : kind && !c.dad ? [60, 84] : kind && !c.rena ? [100, 62] : (kind || hard) && !f.casserole ? [212, 40] : [128, 408]; },
    fside: (f) => f.dusk ? [128, 84] : kind && !f.card.dot ? [72, 614] : kind && !f.card.gerald ? [184, 280] : f.jacket && f.urn && f.bulb ? [128, 734] : [128, 84],
    main: (f) => f.dusk ? [{ marcus: 596, june: 108, theo: 722 }[plan], 186] : !f.urn ? [84, 180] : !f.jacket ? [274, 180] : !f.askedBulb || (f.bulbKey && !f.bulb) ? [183, 180] : f.bulb ? [6, 206] : kind && f.hand && !f.card.dell ? [474, 196] : kind && !f.leaf ? [214, 314] : [905, 204],
    diner: (f) => !f.urn || (kind && !f.card.bev) ? [104, 62] : [104, 203], cleaners: (f) => !f.jacket || (kind && !f.card.okafor) ? [104, 70] : [104, 187], hardware: (f) => !f.askedBulb || (f.bulbKey && !f.bulb) ? [104, 84] : [104, 187], arcade: () => [104, 187],
    lake: (f) => !f.bulbKey || (kind && !f.card.pruitt) ? [206, 204] : kind && !f.card.opal ? [400, 350] : [6, 222], 'with-marcus': () => [128, 690], 'with-june': () => [128, 650], 'with-theo': () => [128, 640],
    channel: (f) => !f.weather ? [150, 546] : kind && !f.recipe ? [178, 352] : !f.quiz ? [128, 146] : [128, 78], past: (f) => kind && (f.met2?.['glad-night'] || 0) < 2 ? [40, 280] : [905, 206], pastlake: () => [166, 202], dream: (f) => !f.clock ? [440, 230] : [90, 306],
    // The weekend. wander sees and says everything, linger isn't sure, quiet does as little as it can.
    shome: (f) => f.tape ? [128, 160] : f.night2 ? [212, 40] : f.dusk ? (f.told ? [128, 160] : [108, 106]) : !f.plan ? [180, 76] : !f.talk ? [128, 162] : kind && !f.card.rena ? [92, 76] : kind && !f.glads ? [176, 244] : [128, 408],
    sside: (f) => !f.visit ? [204, 466] : !f.sign ? [128, 84] : [128, 734], smain: (f) => !f.sign ? [470, 196] : kind && !f.redleaf ? [118, 336] : [6, 206], hal: (f) => !f.book2 ? [120, 160] : !f.visit ? [120, 44] : [120, 252], loop: () => [168, 134],
    uhome: (f) => !f.tie ? [60, 92] : !f.ties ? [128, 228] : !f.pocket ? [180, 76] : [128, 408], uwalk: () => [128, 84], church: (f) => kind && !f.leafed ? [128, 86] : [86, 144], ufood: (f) => !f.jar ? [226, 108] : [48, 66],
    mhome: (f) => f.dusk ? [116, 100] : !f.goodbye ? [128, 148] : [128, 408], mside: (f) => !f.calls ? [150, 546] : [128, 84], mpool: () => [128, 618], mmain: () => [905, 206], mlake: () => [110, 200], tside: () => [128, 84], tmain: (f) => kind && !f.asked ? [764, 300] : [826, 306],
    thome: (f) => !f.night2 ? (f.cocoa ? [128, 150] : [204, 108]) : kind && !f.low ? [128, 44] : !f.plate2 ? [212, 40] : !f.cap ? [88, 124] : !f.light ? [128, 150] : [44, 92],
    corner: () => [128, 112], walk: () => [128, 742], night: () => plan === 'second' ? [84, 32] : [128, 48], back: () => [104, 92],
  };
  const picks = { tell: plan !== 'theo', later: 1, sorry: 1, in: 1, on: 1, kept: kind, open: hard, no: 0, sit: plan === 'second', ask: 1, off: 0, nudge: 1, yes: friday, go: 1, reach: kind || hard, wait: 1, buy: 1, n: 1, more: 1, float: 1, light: 1, job: 1, a: 1, h1: 1, mint: 1, bulb: 1 };
  const wk = { wander: ['go', 'stork', 'light', 'read', 'own', 'bulb', 'off', 'stay', 'bad'], linger: ['maybe', 'hip', 'comma', 'give', 'sis', 'stool', 'off', 'look', 'idk'], quiet: ['mind', 'keep', 'bus', 'off', 'k'] }[plan], visit = { wander: 'in', linger: 'no', quiet: 'door' }[plan], always = ['wash', 'sit', 'yes', 'in'];
  const say = plan === 'quick' ? ['good', 'bill', 'cars', 'yes'] : ['other', 'read', 'swap', 'no', plan === 'linger' ? 'n' : 'y'];
  const FOOD = ['cocoa', 'cup', 'parcel', 'pie', 'bar', 'pop'];
  let room = '', still = 0, last = '', drag = null, sweep = 0;
  const lift = () => { if (drag) { H.fire('pointerup', drag.x, drag.y); drag = null; } };
  window.__bot = setInterval(() => {
    const s = game.scene, name = s.constructor.name, l = currentList(), f = game.state.flags;
    if (window.__pause) return;
    game.speed = s.dodge || s.swing ? 5 : 9;
    if (game.trans) { lift(); return; }
    if (name === 'Plate') note('plate-' + s.id);
    if (talking()) { lift(); H.tap(95, 150); return; }
    if (name === 'Lamplighter' && s.state === 'play') { // keep the finger just below where the little man should go
      const b = s.box, todo = s.lamps.filter((q) => !q.on).sort((p, q) => Math.hypot(p.x - s.me.x, p.y - s.me.y) - Math.hypot(q.x - s.me.x, q.y - s.me.y)), to = todo[0] || s.porch, x = b.x + to.x * b.w, y = b.y + to.y * b.h + 18; note('lamps' + s.n); if (!drag) { drag = { x, y }; H.fire('pointerdown', x, y); } else H.fire('pointermove', drag.x = x, drag.y = y); return;
    }
    if (name === 'Radio' && padMode() === 'rub') { const at = [0.2, 0.5, 0.83][s.got.size]; if (!drag) { drag = { x: view.W / 2, y: view.H / 2 }; H.fire('pointerdown', drag.x, drag.y); } const go = (at - s.x) * view.W * 0.86; if (Math.abs(go) > 1.5) H.fire('pointermove', drag.x += Math.max(-9, Math.min(9, go)), drag.y); note('radio'); return; }
    if (name === 'Windows' && padMode() === 'rub') { const q = s.spots.find((v) => !s.got.has(v)); if (q) { note('windows'); H.tap(q.x * view.W, q.y * view.H); } return; }
    if (name === 'Plate') note('plate-' + s.id);
    if (padMode() === 'rub') { // colour the page in, side to side
      if (!drag) { drag = { x: 10, y: 20 }; H.fire('pointerdown', drag.x, drag.y); note('rub-' + s.id); return; }
      sweep += 0.35; drag.x = view.W * (0.5 + 0.48 * Math.sin(sweep)); drag.y = Math.min(view.H - 5, drag.y + 4); if (drag.y >= view.H - 6) drag.y = 10; H.fire('pointermove', drag.x, drag.y); return;
    }
    if (l) {
      lift();
      if (!l.items[0].rects || performance.now() - l.at < 200) return;
      if (name === 'Title') { H.first(weekend ? ['yes', ['', 'saturday', 'sunday', 'monday'][window.__half], 'days'] : friday ? window.__fri === 2 ? ['go'] : ['yes', 'friday'] : ['go', 'new']); return; }
      if (name === 'DayEnd' && weekend && game.state.chapter === 3) { window.__finished = true; clearInterval(window.__bot); return; }
      if (name === 'Ending' || name === 'DayEnd') { window.__finished = true; clearInterval(window.__bot); return; }
      if (H.item('retry')) { window.__losses = (window.__losses || 0) + 1; H.pick('retry'); return; }
      if (name === 'Battle') {
        if (padMode() === 'battle') {
          if (s.meter.mortal) window.__mortal = (window.__mortal || 0) + 1;
          const last2 = hard && s.def.minor; H.pick(s.meter.mortal && s.focus >= 20 && !s.purred ? 'cat' : s.meter.target < 26 && FOOD.some((k) => game.state.items[k] > 0) ? 'item' : s.calm >= 100 ? 'spare' : s.meter.target < 16 && !hard && s.turn % 2 ? 'breathe' : hard && !last2 && !(s.def.boss && s.swings >= 3) ? 'fight' : s.mute.size > 2 ? 'breathe' : 'act');
        }
        else if (l.items.some((i) => i.id === 'purr')) { (s.meter.mortal && H.pick('purr')) || H.first(['combo', 'knock', 'bat', 'purr']); }
        else if (FOOD.some((k) => H.item(k))) H.first(FOOD);
        else { if (H.item('tune')) note('tune'); if (s.cue && H.item(s.cue.act) && !(s.used[s.cue.act] > 1)) { note('heard'); H.pick(s.cue.act); return; } const best = { rattled: ['shade', 'heat', 'mend', 'breathe', 'fold'], mellow: ['joke', 'call', 'wobble', 'pet'], focused: ['tune', 'listen', 'wait', 'sit', 'hum', 'pet'] }[s.foeMood] || ['fold']; const word = { rattled: 'Focused', mellow: 'Rattled', focused: 'Mellow' }[s.foeMood], fits = l.items.filter((i) => !['check', 'rush'].includes(i.id) && i.sub?.includes(word)), rest = l.items.filter((i) => !['check', 'rush'].includes(i.id) && !s.mute.has(i.id)).sort((p, q) => (s.used[p.id] || 0) - (s.used[q.id] || 0)); if (friday) { H.first([...fits.filter((i) => (s.used[i.id] || 0) < 3), ...rest].map((i) => i.id)); return; } const it = best.filter((b) => (s.used[b] || 0) < 3); H.first([...it, ...best, l.items[1].id]); }
        return;
      }
      if (room === 'street' && H.item('on') && plan !== 'quick' && !f.mend) { H.pick(l.items.find((i) => i.id !== 'on').id); return; } // it isn't time for the corner yet
      if (weekend) { const has = (id) => l.items.some((i) => i.id === id), id = has('door') && has('in') ? visit : has('maybe') && plan === 'quiet' ? 'no' : has('yep') && plan === 'quiet' && !log.includes('yep') ? 'yep' : [...wk, ...always].find(has) || l.items[0].id; note(id); H.pick(id); return; }
      const c = l.items.find((i) => picks[i.id]); if (plan === 'quick' && H.item('off')) { H.pick('off'); return; }
      if (c) { note(c.id); H.pick(c.id); } else H.tap(view.W / 2, view.st + 100); return;
    }
    if (name === 'Battle') {
      if (s.swing) { lift(); if (!s.swing.done && Math.abs(s.swing.pos - 0.5) < 0.16) H.tap(95, 200); return; }
      const d = s.dodge; if (!d) { lift(); return; }
      if (!drag) { drag = { x: view.W / 2, y: view.H - 30 }; H.fire('pointerdown', drag.x, drag.y); return; }
      let best = -1e9, bx = d.x, by = d.y;
      for (let i = 0; i < 17; i++) {
        const a = (i / 16) * 6.283, r = i === 16 ? 0 : 14, x = Math.max(5, Math.min(107, d.x + Math.cos(a) * r)), y = Math.max(5, Math.min(76, d.y + Math.sin(a) * r)); let sc = -Math.hypot(x - 56, y - 48) * 0.05; if (d.pool) sc = -Math.hypot(x - d.pool.x, y - d.pool.y) * 0.2;
        for (const b of d.bullets) for (const t of [0.1, 0.3]) { const g = d.gap.call({ x, y }, { ...b, x: b.x + b.vx * t, y: b.y + b.vy * t }); if (g < 7) sc -= 7 - g; }
        if (sc > best) { best = sc; bx = x; by = y; }
      }
      const z = s.L.z, dx = bx - d.x, dy = by - d.y, m = Math.hypot(dx, dy) || 1, k = Math.min(1, 9 / m); drag.x += dx * k * z; drag.y += dy * k * z; H.fire('pointermove', drag.x, drag.y); return;
    }
    lift();
    if (window.__fri === 1 && f.night2 && s.id === 'fhome') { window.__finished = true; clearInterval(window.__bot); return; }
    if (window.__half === 2 && f.mon) { window.__finished = true; clearInterval(window.__bot); return; }
    if (name === 'World' && s.seat?.t > 0) { note('sat'); H.tap(95, 200); return; }
    if (name !== 'World' || s.busy || !s.cam) return;
    if (s.id !== room) { room = s.id; note(room); }
    if (s.asking) { const o = s.asking.options.find((q) => say.includes(q.id)); if (o?.rect) { note('said-' + o.id); H.tap(o.rect[0] + o.rect[2] / 2, o.rect[1] + o.rect[3] / 2); } return; }
    if (s.id === 'street' && f.basket && s.p.y < 200 && Math.abs(s.p.x - 200) < 30 && game.state.hp > 40) rested = true;
    const w0 = next[room](f), w = (room === 'main' || room === 'smain') && w0[1] < 206 && Math.abs(w0[0] - s.p.x) > 80 ? [w0[0], 206] : w0, pos = `${Math.round(s.p.x)},${Math.round(s.p.y)}`;
    still = pos === last && !s.talkOn ? still + 1 : 0; last = pos;
    if (still > 260) { window.__stuck = `${room} ${pos} heading for ${w}`; clearInterval(window.__bot); return; }
    if (s.goal) return;
    if (Math.hypot(s.cam.x - (s.camAt?.x ?? 1e9), s.cam.y - (s.camAt?.y ?? 1e9)) > 0.5) { s.camAt = { ...s.cam }; return; }
    const onSelf = Math.abs(w[0] - s.p.x) < 13 && w[1] > s.p.y - 36 && w[1] < s.p.y + 6; // that would open the bag: tap past him
    const sx = Math.max(6, Math.min(view.W - 6, w[0] - s.cam.x)), sy = (onSelf ? s.p.y - 44 : w[1]) - s.cam.y;
    if (s.id === 'street' && w[1] === 168 && Math.hypot(200 - s.p.x, 176 - s.p.y) < 45) rested = true;
    H.tap(sx, Math.max(20, Math.min(view.H - 20, sy)));
  }, 30);
}
/** Friday at nine at night, the way each of them would have got there. */
async function nightSave(plan, was) {
  const { fridayState } = await import('../src/state.js'), { CARDS } = await import('../src/rules.js'), s = fridayState(was), hard = plan === 'theo', cards = plan === 'marcus' ? CARDS : ['friend'], end = hard ? 'fight' : 'mercy';
  Object.assign(s.flags, { morning: 1, list: 1, jacket: 1, urn: 1, bulb: 1, tag: 1, askedBulb: 1, bulbKey: 1, hand: end, casserole: plan === 'june' ? undefined : end, sawTown: 1, dusk: true, supper: 1, sawDusk: 1, with: plan, night2: true, wlt: hard ? 'n' : null, card: Object.fromEntries(cards.map((k) => [k, true])) });
  return JSON.parse(JSON.stringify({ ...s, foes: { ...s.foes, hand: end }, room: 'fhome', spawn: 'street' }));
}
/** All of Friday, once with each friend: the day, and then the night. */
async function friday(plan, half) {
  const was = { ending: 'good', noticed: 9, lamp: 'mercy', basket: 'mercy', porch: 'on', gladys: true, level: 4, xp: 60, keeps: ['mug'], keep: 'mug' };
  const g = await open({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }, { ...(plan === 'june' ? {} : { settings: { echo: { plays: 1, ends: ['good'], plates: {}, night: was }, seen: true } }), ...(half === 2 ? { save: await nightSave(plan, was) } : {}) });
  await g.page.evaluate(helpers); await g.page.evaluate((h) => { window.__fri = h; }, half); await g.page.evaluate(bot, plan); const t0 = Date.now(), seen = new Set(); let shots = 0;
  for (;;) {
    await g.page.waitForTimeout(400);
    const s = await g.page.evaluate(() => { const g = window.__qh.game, s = g.scene; return { done: window.__finished, stuck: window.__stuck, tag: s.constructor.name + (s.id || '') + (g.state.flags.dusk && s.id === 'main' ? '-dusk' : '') + (s.full >= 1 ? '-full' : '') + (s.asking ? '-ask' : '') + (s.dodge ? '-dodge' : '') + (s.phase ? '-p' + s.phase : '') + (s.n ?? '') + (s.table ? '-table' : ''), log: window.__log }; });
    if (!seen.has(s.tag)) { seen.add(s.tag); await g.shot(`${plan}${half}-${String(++shots).padStart(2, '0')}-${s.tag}`); }
    check(!g.errors.length, `${plan}: ${g.errors[0]}`); if (s.stuck) await g.shot(`${plan}${half}-stuck`); check(!s.stuck, `${plan}: stuck at ${s.stuck}`); if (s.done) break;
    if (Date.now() - t0 > 300000) { await g.shot(`${plan}${half}-timeout`); throw new Error(`${plan}: timed out in ${s.tag} after ${s.log}`); }
  }
  const r = await g.page.evaluate(() => ({ s: window.__qh.game.state, echo: window.__qh.game.settings.echo, losses: window.__losses || 0, log: window.__log })); await g.page.waitForTimeout(2600); await g.shot(`${plan}${half}-end`);
  const { stats, flags: f } = r.s, n = Object.keys(f.card).length, all = `${plan}: ${JSON.stringify({ stats, f, log: r.log })}`;
  const back = async () => { await g.ctx.close(); return `${n} cards, "${f.friday || f.with}", ${JSON.stringify(stats)} level ${r.s.level}, losses ${r.losses}, real ${Math.round((Date.now() - t0) / 1000)}s`; };
  check(f.with === plan, `evening. ${all}`); check(f.card.friend && (plan === 'marcus' ? n === 11 : plan === 'june' ? n < 3 : n < 4), `${n} cards. ${all}`);
  if (half === 1) { check(stats.mercy + stats.fight === (plan === 'june' ? 1 : 2) && (plan === 'theo' ? stats.fight > 0 : !stats.fight), `fights. ${all}`); if (plan === 'theo') check(r.log.includes('lamps2') && f.wlt === 'n', `arcade. ${all}`); if (plan === 'june') check(r.log.includes('windows'), `tower. ${all}`); return back(); }
  check(f.done && r.echo.with.includes(plan) && !!(plan === 'theo' ? f.phraseLater : f.phrase), `morning. ${all}`); check(f.friday === { marcus: 'asked', june: 'some', theo: 'rough' }[plan], `ending ${f.friday}. ${all}`);
  check(stats.mercy + stats.fight === 3 && (plan === 'theo' ? stats.fight >= 2 : !stats.fight), `fights. ${all}`); check(['radio', 'plate-shift', 'rub-lastin', 'past', 'dream', 'channel'].every((k) => r.log.includes(k)), `night. ${all}`);
  return back();
}
/** Saturday, Sunday and the Tuesday after, in one go: three people who'd each do it differently. */
async function weekend(plan, half) {
  const fri = { ending: plan === 'wander' ? 'eleven' : 'good', noticed: 9, lamp: 'mercy', basket: 'mercy', porch: 'on', gladys: true, level: 5, xp: 90, keeps: ['mug'], keep: 'mug', with: { wander: 'marcus', linger: 'june', quiet: 'theo' }[plan], card: plan === 'quiet' ? {} : { mom: true, dell: true, friend: true, opal: true }, den: 'wait', wlt: 'y', recipe: plan === 'wander', leaf: false, casserole: plan === 'quiet' ? 'fight' : 'mercy', items: { cocoa: 4, headphones: 1, bar: 1, pop: 1, pie: 1 } };
  const one = (m) => m[plan], sat = { ...fri, visit: one({ wander: 'in', linger: 'no', quiet: 'door' }), sign: one({ wander: 'light', linger: 'comma', quiet: 'mind' }), saturday: one({ wander: 'in', linger: 'no', quiet: 'rough' }), rewind: plan === 'quiet' ? 'fight' : 'mercy', stork: plan === 'wander', redleaf: plan !== 'quiet', told: true, foes: plan === 'quiet' ? { lamp: 'fight', basket: 'fight', kettle: 'fight', chair: 'fight', casserole: 'fight', hand: 'fight', talk: 'fight', book: 'fight', clock: 'fight', bus: 'fight', rewind: 'fight' } : { lamp: 'mercy', basket: 'mercy', kettle: 'mercy', chair: 'mercy', casserole: 'mercy', hand: 'mercy', talk: 'mercy', book: 'mercy', clock: 'mercy', bus: 'mercy', rewind: 'mercy' } };
  const g = await open({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }, { settings: { echo: { plays: 1, ends: ['good'], plates: {}, night: {}, fridays: ['some'], with: [fri.with], fri, ...(half > 1 ? { sat, mon: { ...sat, last: one({ wander: 'read', linger: 'give', quiet: 'keep' }), jar: one({ wander: 'bulb', linger: 'stool', quiet: 'bus' }) } } : {}) }, seen: true } });
  await g.page.evaluate(helpers); await g.page.evaluate((h) => { window.__half = h; }, half); await g.page.evaluate(bot, plan); const t0 = Date.now(), seen = new Set(); let shots = 0;
  for (;;) {
    await g.page.waitForTimeout(300);
    const s = await g.page.evaluate(() => { const g = window.__qh.game, s = g.scene, f = g.state.flags; return { done: window.__finished, stuck: window.__stuck, tag: s.constructor.name + (s.id || '') + (s.constructor.name === 'World' && s.busy ? '-busy' : '') + (f.night2 ? '-night' : f.dusk ? '-dusk' : '') + (s.id === 'loop' ? f.loop || 0 : '') + (s.full >= 1 ? '-full' : '') + (s.asking ? '-ask' : '') + (s.dodge ? '-dodge' : '') + (s.phase ? '-p' + s.phase : '') + (s.art ? '-' + s.art : ''), live: document.getElementById('live').textContent, log: window.__log }; });
    if (process.env.V) console.log(Math.round((Date.now() - t0) / 1000), s.tag, '|', s.live);
    if (!seen.has(s.tag)) { seen.add(s.tag); await g.shot(`${plan}${half}-${String(++shots).padStart(2, '0')}-${s.tag}`); }
    check(!g.errors.length, `${plan}: ${g.errors[0]}`); if (s.stuck) await g.shot(`${plan}${half}-stuck`); check(!s.stuck, `${plan}: stuck at ${s.stuck}`); if (s.done) break;
    if (Date.now() - t0 > 300000) { await g.shot(`${plan}${half}-timeout`); throw new Error(`${plan}: timed out in ${s.tag} after ${s.log}`); }
  }
  const r = await g.page.evaluate(() => ({ s: window.__qh.game.state, echo: window.__qh.game.settings.echo, losses: window.__losses || 0, log: window.__log })); await g.page.waitForTimeout(2600); await g.shot(`${plan}${half}-end`);
  const f = r.s.flags, a = f, all = `${plan}: ${JSON.stringify({ f, log: r.log })}`, back = async () => { await g.page.reload(); await g.page.evaluate(helpers); await g.page.waitForFunction(() => window.__h.item('days')); await g.shot(`${plan}${half}-title`); check(!g.errors.length, `${plan}: ${g.errors[0]}`); await g.ctx.close(); return `"${half > 1 ? f.last : a.saturday}", level ${r.s.level}, losses ${r.losses}, real ${Math.round((Date.now() - t0) / 1000)}s`; };
  if (half === 1) { check(a.visit === one({ wander: 'in', linger: 'no', quiet: 'door' }) && a.sign === one({ wander: 'light', linger: 'comma', quiet: 'mind' }) && a.saturday === one({ wander: 'in', linger: 'no', quiet: 'rough' }), `saturday. ${all}`);
  check(a.talk && a.book2 && a.rewind && a.rested && r.s.keeps.includes('comma') && !!a.stork === (plan === 'wander'), `saturday's fights. ${all}`); check(plan === 'quiet' ? r.s.stats.fight > 0 : r.s.stats.mercy === 3 && !r.s.stats.fight, `mercy. ${all}`); check(plan === 'quiet' || a.card.rena, `late card. ${all}`); check(['letters', 'after', ...(plan === 'wander' ? ['knot'] : [])].every((k) => r.log.includes('plate-' + k)), `drawings. ${all}`); return back(); }
  if (half === 2) { check(f.last === one({ wander: 'read', linger: 'give', quiet: 'keep' }) && f.jar && f.was.sign === sat.sign && f.with === fri.with, `sunday. ${all}`); check(['hum', 'wash'].every((k) => r.log.includes('plate-' + k)) && r.log.includes('rub-hum'), `drawings. ${all}`); return back(); }
  check(f.done && r.echo.lasts.includes(f.last) && f.goodbye && f.calls && f.signs && f.heardIt && f.schooled !== false && (plan === 'quiet' ? r.s.stats.fight > 0 : !r.s.stats.fight) && (plan !== 'wander' || f.low && f.asked) && r.s.foes.sign && r.s.foes.goodbye, `monday. ${all}`);
  check(['signdown', 'lighton'].every((k) => r.log.includes('plate-' + k)) && r.log.includes('rub-lighton'), `drawings. ${all}`);
  return back();
}
async function jump() { // start a Friday bot from any state: JUMP='{"room":..,"flags":{..}}' PLAN=june
  const st = JSON.parse(process.env.JUMP), plan = process.env.PLAN || 'june'; const g = await open(notch), pg = g.page; await pg.evaluate(helpers); await pg.evaluate(async (st) => { const S = await import('./src/state.js'), { World } = await import('./src/world.js'), core = await import('./src/core.js'), g = __qh.game; const q = S[st.day || 'fridayState']({ lamp: 'mercy', basket: 'mercy', gladys: true, sign: 'light', ...st.was }); g.state = { ...q, ...st, flags: { ...q.flags, morning: 1, list: 1, sawTown: 1, ...st.flags } }; core.setScene(new World()); }, st); await pg.evaluate(bot, plan);
  let last = '', n = 0; const seen = new Set(), t0 = Date.now(); for (;;) { const s = await Promise.race([pg.evaluate(() => { const s = __qh.game.scene; return { d: window.__finished, k: window.__stuck, t: s.constructor.name + (s.id || '') + (__qh.game.state.flags.dusk && s.id === 'main' ? '-dusk' : '') + (s.full >= 1 ? '-full' : '') + (s.asking ? '-ask' : '') + (s.dodge ? '-dodge' : '') + (s.phase ? '-p' + s.phase : '') + (s.n ?? '') + (s.table ? '-table' : ''), live: document.getElementById('live').textContent, pos: s.lamps ? [s.n, s.state, s.time.toFixed(0), s.lamps.filter((l) => l.on).length, s.aim, s.me.x.toFixed(2), s.me.y.toFixed(2)].join() : s.p ? [Math.round(s.p.x), Math.round(s.p.y), s.busy, !!s.goal, __qh.padMode()].join() : '' }; }), new Promise((r) => setTimeout(() => r(null), 6000))]); if (!s) throw new Error('page froze after: ' + last); if ((s.live !== last || process.env.V > 1) && process.env.V) console.log(s.t, '|', s.live, '|', s.pos); last = s.live; if (!seen.has(s.t)) { seen.add(s.t); await g.shot(`jump-${plan}-${String(++n).padStart(2, '0')}-${s.t}`); } check(!g.errors.length, 'jump: ' + g.errors[0]); check(!s.k, 'jump: stuck ' + s.k); if (s.d) break; if (Date.now() - t0 > (+process.env.SEC || 80) * 1000) return 'ran out of time in ' + s.t + ' | ' + s.live; await pg.waitForTimeout(150); } return 'finished'; }
const WANT = { mercy: 'good', fight: 'long', quick: 'empty', second: 'eleven' };
async function playthrough(plan) {
  const g = await open({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }, plan === 'second' ? { settings: { echo: { plays: 1, ends: ['empty'], plates: {} }, seen: true } } : {});
  await g.page.evaluate(helpers); await g.page.evaluate(bot, plan);
  const t0 = Date.now(); let shots = 0, seen = new Set();
  for (;;) {
    await g.page.waitForTimeout(450);
    const s = await g.page.evaluate(() => { const g = window.__qh.game, s = g.scene; return { talk: window.__qh.talking(), done: window.__finished, stuck: window.__stuck, tag: s.constructor.name + (s.id || '') + (s.full >= 1 ? '-full' : '') + (s.asking ? '-ask' : '') + (s.cut ? '-cut' : '') + (s.dodge ? '-dodge' : '') + (s.swing ? '-swing' : '') + (s.meter?.mortal ? '-mortal' : '') + (s.catX ? '-finale' : '') + (s.clear >= 1 ? '-clear' : '') + (s.art ? '-' + s.art : ''), log: window.__log }; });
    if (!seen.has(s.tag)) { seen.add(s.tag); await g.shot(`${plan}-${String(++shots).padStart(2, '0')}-${s.tag}`); }
    check(!g.errors.length, `${plan}: ${g.errors[0]}`); if (s.stuck) await g.shot(`${plan}-stuck`); check(!s.stuck, `${plan}: stuck at ${s.stuck}`);
    if (s.done) break;
    if (Date.now() - t0 > 300000) { await g.shot(`${plan}-timeout`); throw new Error(`${plan}: timed out in ${s.tag} after ${s.log}`); }
  }
  const r = await g.page.evaluate(() => ({ s: window.__qh.game.state, echo: window.__qh.game.settings.echo, losses: window.__losses || 0, mortal: window.__mortal || 0, log: window.__log }));
  await g.page.waitForTimeout(2600); await g.shot(`${plan}-end`);
  const { stats, flags: f } = r.s, all = `${plan}: ${JSON.stringify({ stats, f, log: r.log })}`;
  check(f.ending === WANT[plan], `ending ${f.ending}, wanted ${WANT[plan]}. ${all}`); check(r.echo.ends.includes(f.ending), `not remembered. ${all}`);
  check(r.log.includes('walk') && r.log.some((x) => x.startsWith('said-')), `never talked on the way home. ${all}`); check(f.bar && f.pop && r.mortal > 0, `missed a pickup or the mortal hit (${r.mortal}). ${all}`);
  check(stats.mercy + stats.fight === (plan === 'quick' ? 3 : 5), `fights. ${all}`); check(plan === 'fight' ? stats.fight === 5 && r.s.tension > 25 : stats.fight === 0 && r.s.tension === 0, `stats. ${all}`);
  if (plan !== 'quick') check(r.log.includes('rub-sea') && r.log.includes('plate-mend') && r.s.keeps.includes('mug') && r.s.keeps.includes('tape'), `memories. ${all}`);
  if (plan === 'second') check(r.log.includes('back') && r.log.includes('rub-end-eleven') && f.gladysHome && f.badge, `second night. ${all}`);
  if (plan === 'mercy') check(r.log.includes('heard'), `never listened. ${all}`);
  await g.ctx.close();
  return `ending "${f.ending}", ${JSON.stringify(stats)} level ${r.s.level}, losses ${r.losses}, real ${Math.round((Date.now() - t0) / 1000)}s`;
}
/** Every spot a fight can leave you on must let you walk away, including in a save that was already stuck. */
async function trap() {
  const save = { v: 1, room: 'street', spawn: 'home', pos: { x: 80, y: 371, dir: 'up' }, flags: { keys: true, cat: true, intro: true, prologue: true, lamp: 'mercy', basket: 'fight', was: { lamp: 'mercy', basket: 'fight', noticed: 5 }, card: {} } };
  const g = await open({ ...devices['iPhone 13'] }, { save }), pg = g.page; await pg.evaluate(helpers); await pg.waitForTimeout(400); await pg.evaluate(() => window.__h.pick('go'));
  await pg.waitForFunction(() => __qh.game.scene.p && !__qh.game.trans); await pg.waitForTimeout(200);
  const moved = await pg.evaluate(async () => {
    const s = __qh.game.scene, best = []; for (const [dx, dy] of [[0, -40], [0, 40], [-40, 0], [40, 0]]) { const a = [s.p.x, s.p.y]; window.__h.fire('pointerdown', 95, 200); window.__h.fire('pointermove', 95 + dx, 200 + dy); await new Promise((r) => setTimeout(r, 250)); window.__h.fire('pointerup', 95 + dx, 200 + dy); best.push(Math.hypot(s.p.x - a[0], s.p.y - a[1])); } return Math.max(...best); });
  check(moved > 8, `trap: a stuck save stays stuck (${moved})`);
  // A finger the browser forgot to lift must not lock the controls
  const lost = await pg.evaluate(async () => { const s = __qh.game.scene; Object.assign(s.p, { x: 128, y: 480 }); window.__h.fire('pointerdown', 95, 200); await new Promise((r) => setTimeout(r, 60)); const y = s.p.y; window.__h.fire('pointerdown', 95, 200); window.__h.fire('pointermove', 95, 240); await new Promise((r) => setTimeout(r, 300)); window.__h.fire('pointerup', 95, 240); return s.p.y - y; });
  check(lost > 8, `trap: a lost finger locks walking (${lost})`);
  const r = await pg.evaluate(() => {
    const s = __qh.game.scene, f = __qh.game.state.flags, bad = []; let n = 0; s.busy = true;
    for (const lamp of [undefined, 'mercy', 'fight']) for (const basket of [undefined, 'mercy', 'fight']) for (const boss of [undefined, 'mercy']) {
      Object.assign(f, { lamp, basket, boss, socks: [false, false] }); s.refresh();
      // Everywhere you can walk to in each of the street's three stretches
      const q = [[32, 178], [32, 120], [32, 60]], ok = new Set(q.map(String)); for (const [i, j] of q) for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (!ok.has(a + ',' + b) && !s.blocked(a * 4, b * 4)) { ok.add(a + ',' + b); q.push([a, b]); }
      for (const e of s.ents.filter((e) => e.touch)) for (let x = Math.max(60, e.touch[0]); x <= Math.min(196, e.touch[2]); x += 3) for (let y = Math.max(100, e.touch[1]); y <= e.touch[3]; y += 3) for (const back of [0, 30, 40]) {
        n++; Object.assign(s.p, { x, y: y + back }); s.unstick();
        const { x: a, y: b } = s.p, i = Math.round(a / 4), j = Math.round(b / 4);
        if (s.blocked(a, b) || ![-1, 0, 1].some((u) => [-1, 0, 1].some((v) => ok.has(i + u + ',' + (j + v))))) bad.push([lamp, basket, x, y + back]);
      }
    }
    return { n, bad: bad.length, eg: bad.slice(0, 4) };
  });
  const more = await pg.evaluate(async () => {
    const s = __qh.game.scene, f = __qh.game.state.flags, bad = []; let n = 0;
    for (const [room, id, x0, y0] of [['sea', 'kettle', 128, 486], ['shed', 'chair', 128, 470]]) for (const v of [undefined, 'mercy', 'fight']) {
      f[id] = v; s.load(room, 'door'); s.busy = true; const q = [[x0 / 4, Math.round(y0 / 4)]], ok = new Set(q.map(String)); for (const [i, j] of q) for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (!ok.has(a + ',' + b) && !s.blocked(a * 4, b * 4)) { ok.add(a + ',' + b); q.push([a, b]); }
      if (v) for (const e of s.ents.filter((e) => e.talk)) { let hit = false; for (const c of ok) { const [i, j] = c.split(',').map(Number); if (s.facingFor(i * 4, j * 4, e)) { hit = true; break; } } n++; if (!hit) bad.push([room, v, e.art, e.x, e.y]); }
      if (v) for (let x = x0 - 60; x < x0 + 60; x += 4) for (let y = 180; y < 290; y += 4) { n++; Object.assign(s.p, { x, y }); s.unstick(); const i = Math.round(s.p.x / 4), j = Math.round(s.p.y / 4); if (s.blocked(s.p.x, s.p.y) || ![-1, 0, 1].some((u) => [-1, 0, 1].some((w) => ok.has(i + u + ',' + (j + w))))) bad.push([room, v, x, y]); }
    }
    // Every room opens and draws from every spot you can arrive at, before and after things happen in it
    const { ROOMS } = await import('./src/rooms.js'), all = { dot: 1, lamp: 'mercy', basket: 'mercy', gerald: 1, kettle: 'mercy', chair: 'mercy', sea: 1, mend: 1, gladys: 1, gladysHome: 1, letter: 1, badge: 1, met: 1, envelope: 'kept', night: 1, open: 3 };
    for (const fl of [{}, all, { ...all, lamp: 'fight', basket: 'fight', kettle: 'fight', chair: 'fight', shadows: 1, porch: 'on', blank: 'named', sisDown: 1, tvOff: 1, eleven: 1 }]) { for (const k in f) delete f[k]; Object.assign(f, { keys: true, cat: true, intro: true, prologue: true, socks: [], was: { lamp: fl.lamp, basket: fl.basket, noticed: 5 }, card: {} }, fl); for (const [id, r] of Object.entries(ROOMS)) for (const sp of Object.keys(r.spawns)) { s.load(id, sp); s.busy = true; s.update(0.02); s.draw(document.createElement('canvas').getContext('2d')); n++; if (s.blocked(s.p.x, s.p.y)) bad.push([id, sp, 'spawn is blocked']); } }
    return { n, bad };
  });
  check(!more.bad.length, `trap: dreams: ${JSON.stringify(more.bad.slice(0, 6))}`);
  check(!r.bad, `trap: ${r.bad} of ${r.n} landing spots are stuck: ${JSON.stringify(r.eg)}`); await g.ctx.close(); return `${r.n + more.n} landing spots all walkable`;
}
/** Friday's own screens fit on every phone: the title, the bag, the phone, all eleven cards, every kind of end card. */
async function pages() {
  const was = { ending: 'good', noticed: 9, lamp: 'mercy', basket: 'mercy', porch: 'on', gladys: true, level: 4, xp: 60, keeps: ['mug'], keep: 'mug' }, all = { iphone: notch, se: devices['iPhone SE'], side: devices['iPhone 13 landscape'], tablet: devices['iPad Mini'] };
  const run = async ([name, dev]) => {
    const g = await open(dev, { settings: { echo: { plays: 1, ends: ['good'], plates: {}, night: was }, seen: true } }), pg = g.page; await pg.evaluate(helpers); await pg.waitForTimeout(500);
    const fits = async (what) => { await pg.waitForFunction(() => __qh.currentList()?.items.some((i) => i.rects)); await pg.waitForTimeout(450); await g.shot(`pages-${name}-${what}`); const bad = await pg.evaluate(() => { const v = __qh.view, r = []; for (const i of __qh.currentList().items) for (const [x, y, w, h] of i.rects || []) if (x < -1 || y < v.st || x + w > v.W + 1 || y + h > v.H + 1 || w * v.css < 40 || h * v.css < 40) r.push(`${i.id} ${[x, y, w, h].map(Math.round)}`); return r; }); check(name === 'side' || !bad.length, `pages: ${name} ${what}: ${bad.join('; ')}`); };
    await fits('1title'); check(await pg.evaluate(() => !!(window.__h.item('friday') || window.__h.item('yes'))), `pages: ${name}: no Friday on the title after finishing Thursday`);
    const load = (flags, room = 'main') => pg.evaluate(async ([flags, room, was]) => { const { fridayState } = await import('./src/state.js'), { World } = await import('./src/world.js'), core = await import('./src/core.js'), { CARDS } = await import('./src/rules.js'), g = __qh.game; const q = fridayState(was); g.state = { ...q, room, spawn: Object.keys((await import('./src/rooms.js')).ROOMS[room].spawns)[0], pos: null, flags: { ...q.flags, morning: 1, list: 1, sawTown: 1, sawDusk: 1, card: Object.fromEntries(CARDS.map((c) => [c.id || c, 1])), ...flags } }; core.setScene(new World()); }, [flags, room, was]);
    await load({ jacket: 1, urn: 1 }); await pg.waitForTimeout(500); await pg.evaluate(() => { const s = __qh.game.scene; s.run(() => s.bag()); }); await fits('2bag');
    await pg.evaluate(() => { import('./src/phone.js').then((m) => m.openCards()); }); await pg.waitForTimeout(900); await g.shot(`pages-${name}-3cards`); await load({ jacket: 1, urn: 1 }); await pg.waitForTimeout(400); await pg.evaluate(() => { import('./src/phone.js').then((m) => m.openPhone()); }); await pg.waitForTimeout(900); await g.shot(`pages-${name}-4phone`);
    await load({ with: 'marcus' }); await pg.waitForTimeout(300); await pg.evaluate(() => { import('./src/screens.js').then((m) => m.showFriday()); }); await pg.waitForFunction(() => __qh.game.scene.constructor.name === 'DayEnd'); await pg.waitForTimeout(3200); await fits('5end');
    const day = async (make, flags, what) => { await pg.evaluate(async ([make, flags, was]) => { const S = await import('./src/state.js'), { World } = await import('./src/world.js'), core = await import('./src/core.js'), { CARDS } = await import('./src/rules.js'), g = __qh.game, q = S[make]({ ...was, with: 'june', sign: 'comma', card: Object.fromEntries(CARDS.map((c) => [c.id || c, 1])) }); g.state = { ...q, flags: { ...q.flags, morning: 1, ...flags } }; core.setScene(new World()); }, [make, flags, was]); await pg.waitForTimeout(500); await pg.evaluate(() => { const s = __qh.game.scene; s.run(() => s.bag()); }); await fits(what + '-bag'); await pg.evaluate(() => { import('./src/phone.js').then((m) => m.openPhone()); }); await pg.waitForTimeout(700); await fits(what + '-phone'); };
    const end = async (fn, what) => { await pg.evaluate((fn) => { import('./src/screens.js').then((m) => m[fn]()); }, fn); for (let i = 0; i < 400 && await pg.evaluate(() => __qh.game.scene.constructor.name !== 'DayEnd' || __qh.game.trans); i++) { await pg.evaluate(() => { __qh.game.speed = 9; if (__qh.talking()) window.__h.tap(95, 150); }); await pg.waitForTimeout(50); } await pg.evaluate(() => { __qh.game.speed = 1; }); await pg.waitForTimeout(3300); await fits(what); };
    await day('saturdayState', { visit: 'door', sign: 'light' }, '6sat'); await end('showSaturday', '7satend'); await day('sundayState', { last: 'read', jar: 'bulb', tue: 1, tueIn: 1 }, '8sun'); await end('showFinale', '9finale');
    await pg.reload(); await pg.evaluate(helpers); await fits('title-after'); await pg.evaluate(() => window.__h.pick('days')); await pg.waitForTimeout(300); await fits('days');
    check(!g.errors.length, `pages: ${name}: ${g.errors[0]}`); await g.ctx.close(); return name;
  };
  const out = []; for (const e of Object.entries(all)) out.push(await run(e)); return out.join(', ');
}
/** Friday, by room and time of day: everyone and everything can be walked up to and tapped, and every way out can be reached. */
async function reach() {
  const g = await open({ ...devices['iPhone 13'] }), r = await g.page.evaluate(async () => {
    const { game } = window.__qh, { fridayState, saturdayState, sundayState } = await import('./src/state.js'), { World } = await import('./src/world.js'), { ROOMS } = await import('./src/rooms.js'), bad = []; let n = 0; const G = 8;
    const day = { list: 1 }, done = { ...day, jacket: 1, urn: 1, bulb: 1, tag: 1, hand: 'mercy', askedBulb: 1, bulbKey: 1 }, dusk = { ...done, dusk: 1, supper: 1 }, night = { ...dusk, night2: 1, porchBulb: 1 }, late = { ...night, tv: 1, quiz: 1, weather: 'mercy', clock: 'fight' }, times = { start: {}, day, done, fought: { ...done, hand: 'fight', casserole: 'fight', den: 'help' }, dusk, night, late };
    const where = { start: ['fhome'], day: ['fhome', 'fside', 'main', 'diner', 'cleaners', 'hardware', 'arcade', 'lake'], dusk: ['fhome', 'fside', 'main', 'diner', 'cleaners', 'hardware', 'arcade', 'lake', 'with-marcus', 'with-june', 'with-theo'], night: ['fhome', 'channel', 'past', 'pastlake', 'dream'], late: ['fhome', 'channel', 'dream'] }; where.done = where.fought = where.day;
    const sat = { sat: 1, plan: 'go' }, sat2 = { ...sat, talk: 'mercy', book2: 'mercy' }, satD = { ...sat2, visit: 'in', sign: 'light', dusk: 1 }, sun = { sun: 1 }, tue = { ...sun, tue: 1, tueIn: 1 }, more = { sat0: { sat: 1 }, sat, sat2, satD, satD2: { ...satD, told: 1 }, satN: { ...satD, night2: 1 }, satT: { ...satD, night2: 1, tape: 1 }, satL: { ...satD, night2: 1, loop: 2 }, sun, sun2: { ...sun, tie: 1, ties: 1, pocket: 1, inside: 1, foodIn: 1 }, tue, tueN: { ...tue, night2: 1, dusk: 1, tnIn: 1 } }; const mon = { ...more.sun2, mon: 1, monIn: 1, lakeIn: 1, food: 1 }; Object.assign(more, { mon, mon2: { ...mon, goodbye: 'mercy' }, mon3: { ...mon, goodbye: 'mercy', calls: 'fight', heardIt: 1 }, monD: { ...mon, goodbye: 'mercy', calls: 'fight', signs: 'mercy', dusk: 1 }, tueM: { ...tue, mon: 1, tsIn: 1, cocoa: 1, left: 1 } });
    Object.assign(times, more); Object.assign(where, { sat0: ['shome'], sat: ['shome', 'sside', 'smain', 'hal'], sat2: ['shome', 'sside', 'smain', 'hal'], satD: ['shome'], satD2: ['shome'], satN: ['shome', 'loop'], satL: ['loop'], sun: ['uhome'], sun2: ['uhome', 'uwalk', 'church', 'ufood'], tue: ['thome'], tueN: ['thome'], satT: ['shome'], mon: ['mhome'], mon2: ['mhome', 'mside', 'mpool', 'mmain'], mon3: ['mhome', 'mside', 'mmain', 'mlake'], monD: ['mhome'], tueM: ['tside', 'tmain'] });
    const { nudge } = await import('/src/journal.js');
    for (const [t, fl] of Object.entries(times)) for (const id of where[t]) {
      game.state = (fl.sat ? saturdayState : fl.sun ? sundayState : fridayState)({ lamp: 'mercy', basket: 'fight', gladys: true, sign: 'light' }); Object.assign(game.state.flags, { morning: 1, sawTown: 1, sawDusk: 1, nightIn: 1, tvIn: 1, past: 1, dreamIn: 1, mainIn: 1, hallIn: 1, loopIn: 1 }, fl.sat || fl.sun ? { with: 'june' } : { with: id.slice(5) }, fl); game.state.room = id; for (const k of ['lamp', 'basket', 'kettle', 'chair', 'casserole', 'hand', 'talk', 'book', 'bus', 'clock']) game.state.foes[k] = 'fight'; const s = new World(); s.busy = true;
      const cx = document.createElement('canvas').getContext('2d'), ok = new Set(), q = [], key = (i, j) => i + ',' + j; s.update(0.02); s.draw(cx); if (/undefined|Get your keys|good quiet/.test(nudge(s) || 'undefined')) bad.push([t, id, 'no goal of its own', nudge(s)]);
      for (const [sp, [x, y]] of Object.entries(ROOMS[id].spawns)) { n++; if (s.blocked(x, y)) bad.push([t, id, sp, 'spawn blocked']); if (t + sp !== 'satTporch' && s.ents.some((e) => e.touch && x > e.touch[0] && x < e.touch[2] && y > e.touch[1] && y < e.touch[3])) bad.push([t, id, sp, 'spawn inside a trigger']); }
      const sp = Object.values(ROOMS[id].spawns)[0], a = [Math.floor(sp[0] / G), Math.floor(sp[1] / G)]; q.push(a); ok.add(key(...a)); const free = (i, j) => !s.blocked(i * G + 4, j * G + 4); // the same grid a tap walks along
      for (const [i, j] of q) for (const [u, v] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (!ok.has(key(u, v)) && u >= 0 && v >= 0 && free(u, v)) { ok.add(key(u, v)); q.push([u, v]); }
      for (const o of Object.keys(ROOMS[id].spawns)) { const [x, y] = ROOMS[id].spawns[o]; if (![0, -1, 1].some((u) => [0, -1, 1].some((v) => ok.has(key(Math.floor(x / G) + u, Math.floor(y / G) + v))))) bad.push([t, id, o, 'spawn cut off']); }
      for (const e of s.ents) { for (const [part, l] of [['lines', e.lines], ['re', e.re]]) if (l) { n++; if (!Array.isArray(l) || !l.length || !l.every((q) => typeof q === 'function' || Array.isArray(q) && q.length > 1 && /^[a-z]+$/.test(q[0]) && q.flat().every((v) => typeof v === 'string'))) bad.push([t, id, e.key || e.art, part, 'malformed line']); }
        if (e.talk) { n++; if (!q.some(([i, j]) => s.facingFor(i * G + 4, j * G + 4, e))) bad.push([t, id, e.who || e.key || e.art, Math.round(e.x), 'cannot be reached']); } if (e.touch) { n++; if (!q.some(([i, j]) => i * G + 4 > e.touch[0] && i * G + 4 < e.touch[2] && j * G + 4 > e.touch[1] && j * G + 4 < e.touch[3])) bad.push([t, id, 'trigger', e.touch, 'cannot be reached']); } }
    }
    return { n, bad };
  });
  check(!g.errors.length, `reach: ${g.errors[0]}`); check(!r.bad.length, `reach: ${r.bad.length}: ${JSON.stringify(r.bad.slice(0, 14))}`); await g.ctx.close(); return `${r.n} people, things and ways out can all be reached`;
}
const notch = { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } };
async function ui() {
  const all = { iphone: notch, browser: devices['iPhone 13'], se: devices['iPhone SE'], tall: { ...devices['Pixel 7'], viewport: { width: 412, height: 915 } }, side: devices['iPhone 13 landscape'], tablet: devices['iPad Mini'] };
  const run = async ([name, dev]) => {
    const save = { v: 1, room: 'street', spawn: 'home', pos: { x: 128, y: 660, dir: 'up' }, flags: { keys: true, cat: true, intro: true, prologue: true } };
    const g = await open(dev, { save }), pg = g.page; await pg.evaluate(helpers); await g.shot(`ui-${name}-1title`);
    check(!(await pg.$('button')), 'there is a button on the page');
    const go = (f, a) => pg.evaluate(f, a), state = (f) => go(new Function(`const s = __qh.game.scene; return ${f}`));
    // Tap where a finger would, through the browser's own touch input
    const css = async (x, y) => go(([x, y]) => { const r = document.getElementById('screen').getBoundingClientRect(), v = __qh.view; return [r.left + x * v.css, r.top + y * v.css]; }, [x, y]);
    const tap = async (x, y) => pg.touchscreen.tap(...(await css(x, y)));
    const pick = async (id) => { await pg.waitForFunction((id) => window.__h.item(id), id, { timeout: 9000 }); await pg.waitForTimeout(280); const r = await go((id) => window.__h.item(id).rects[0], id); await tap(r[0] + r[2] / 2, r[1] + r[3] / 2); };
    const fits = async (what) => {
      await pg.waitForTimeout(260);
      const bad = await go(() => { const v = __qh.view, r = []; for (const i of __qh.currentList().items) for (const [x, y, w, h] of i.rects) if (x < -1 || y < v.st || x + w > v.W + 1 || y + h > v.H + 1 || w * v.css < 40 || h * v.css < 40) r.push(`${i.id} ${[x, y, w, h].map(Math.round)}`); return r; });
      check(name === 'side' || !bad.length, `${name} ${what}: ${bad.join('; ')} of ${await go(() => [__qh.view.W, __qh.view.H, __qh.view.css])}`);
    };
    await fits('title'); await pick('go'); await pg.waitForFunction(() => __qh.padMode() === 'world' && !__qh.game.trans && __qh.game.scene.cam); await pg.waitForTimeout(400);
    // Drag to walk
    const y0 = await state('s.p.y'), [dx, dy] = await css(95, 260); await pg.mouse.move(dx, dy); await pg.mouse.down(); await pg.mouse.move(dx, dy - 50, { steps: 4 }); await pg.waitForTimeout(350); await pg.mouse.up(); await g.shot(`ui-${name}-2walk`);
    check((await state('s.p.y')) < y0 - 12, `${name}: dragging doesn't walk`);
    // Tap Mrs. Dot: walk over and talk
    await pg.waitForTimeout(350); const dot = await state('({ x: 72 - s.cam.x, y: 620 - s.cam.y })'); await tap(dot.x, dot.y); await pg.waitForFunction(() => __qh.talking(), null, { timeout: 6000 }); await pg.waitForTimeout(500); await g.shot(`ui-${name}-3talk`);
    for (let i = 0; i < 60 && await go(() => __qh.game.scene.busy); i++) { if (await go(() => __qh.talking())) await tap(95, 240); await pg.waitForTimeout(60); }
    // Tap yourself: his bag opens
    const me = await state('({ x: s.p.x - s.cam.x, y: s.p.y - 16 - s.cam.y })'); await tap(me.x, me.y); await pg.waitForFunction(() => window.__h.item('help')); await fits('bag'); await g.shot(`ui-${name}-4bag`); await pick('settings'); await pg.waitForFunction(() => window.__h.item('cozy')); await fits('settings'); await pick('done'); await pg.waitForFunction(() => window.__h.item('help')); await pg.waitForTimeout(280); await tap(95, 90); await pg.waitForFunction(() => __qh.padMode() === 'world');
    // Into the lamp
    await go(() => { Object.assign(__qh.game.scene.p, { x: 128, y: 575 }); __qh.game.scene.goTo(128, 545); }); await pg.waitForFunction(() => __qh.game.scene.constructor.name === 'Battle', null, { timeout: 9000 });
    const until = async (f, what) => { for (let i = 0; i < 90; i++) { if (await go(f)) return; if (await go(() => __qh.talking())) await tap(95, 170); await pg.waitForTimeout(80); } throw new Error(`${name}: never reached ${what}`); };
    const battle = () => __qh.padMode() === 'battle' && !!__qh.currentList().items[0].rects;
    await until(battle, 'battle menu'); await fits('battle'); await g.shot(`ui-${name}-5battle`);
    await pick('cat'); await pg.waitForFunction(() => window.__h.item('purr')); await fits('cat'); await g.shot(`ui-${name}-6cat`); await pg.waitForTimeout(200); await tap(95, 100); await until(battle, 'back from cards');
    await pick('act'); await pick('shade'); await until(() => __qh.game.scene.dodge, 'dodge');
    const at = () => state('[s.dodge.x * s.L.z, s.dodge.y * s.L.z, __qh.view.css]'), [px, py] = await css(95, (await state('__qh.view.H')) - 40);
    const a = await at(); await pg.mouse.move(px, py); await pg.mouse.down(); await pg.mouse.move(px + 30, py - 24, { steps: 4 }); await pg.waitForTimeout(50); const b = await at();
    check(Math.abs((b[0] - a[0]) * a[2] - 30) < 3 && Math.abs((b[1] - a[1]) * a[2] + 24) < 3, `${name}: drag isn't 1:1 (${a} to ${b})`);
    await pg.waitForTimeout(1500); await g.shot(`ui-${name}-7dodge`); await pg.mouse.up();
    check(!g.errors.length, `${name}: ${g.errors[0]}`); await g.ctx.close(); return name;
  };
  const e = Object.entries(all), out = []; for (let i = 0; i < e.length; i += 3) out.push(...await Promise.all(e.slice(i, i + 3).map(run)));
  return out.join(', ');
}
/** A phone that says it's taller than it is: nothing may be drawn below what can be seen. */
async function fit() {
  const g = await open(devices['Pixel 7']), pg = g.page, out = []; await pg.waitForFunction(() => __qh.view.H > 100);
  const at = () => pg.evaluate(() => { const r = document.getElementById('screen').getBoundingClientRect(); return [r.top, r.bottom, r.width, __qh.view.W * __qh.view.css, __qh.view.H * __qh.view.css].map(Math.round); }), full = await at();
  check(!(await pg.evaluate(() => document.querySelector('meta[name=viewport]').content)).includes('cover'), 'fit: Android is still asked to cover'); check(full[0] === 0 && full[1] === await pg.evaluate(() => innerHeight), `fit: ${full}`);
  for (const [what, how] of [['visualViewport', () => { Object.defineProperty(visualViewport, 'height', { configurable: true, get: () => innerHeight - 90 }); visualViewport.dispatchEvent(new Event('resize')); }], ['innerHeight', () => { delete visualViewport.height; const h = innerHeight; Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => h - 70 }); dispatchEvent(new Event('resize')); }]]) {
    await pg.evaluate(how); await pg.waitForTimeout(250); const r = await at(), cut = what === 'innerHeight' ? 70 : 90; check(r[1] === full[1] - cut && r[4] === r[1], `fit: ${what}: ${r}, was ${full}`); out.push(what);
  }
  await pg.evaluate(() => { __qh.game.settings.short = true; dispatchEvent(new Event('fit')); }); await pg.waitForTimeout(250); const s = await at(); check(s[1] < full[1] - 120, `fit: shorter: ${s}`);
  check(!g.errors.length, `fit: ${g.errors[0]}`); await g.ctx.close(); return `${out.join(', ')}, and by hand`;
}
async function offline() {
  const g = await open({ ...devices['Pixel 7'], serviceWorkers: 'allow' }, { query: '?debug&sw' });
  await g.page.evaluate(async () => { await navigator.serviceWorker.ready; for (let i = 0; i < 50 && !navigator.serviceWorker.controller; i++) await new Promise((r) => setTimeout(r, 100)); });
  const ready = async (id) => { await g.page.waitForFunction((id) => window.__qh?.currentList()?.items.find((i) => i.id === id)?.rects, id); await g.page.evaluate(helpers); await g.page.waitForTimeout(250); };
  await g.ctx.setOffline(true); await g.page.reload(); await ready('new'); await g.page.evaluate(() => window.__h.pick('new')); await g.page.waitForFunction(() => window.__qh.game.scene.constructor.name === 'World');
  check(await g.page.evaluate(() => document.fonts.check('16px "Patrick Hand"')), 'font missing offline');
  // The save must survive a reload
  await g.page.evaluate(() => { localStorage.setItem('quiet-hours.save', JSON.stringify({ ...window.__qh.game.state, level: 3 })); }); await g.page.reload(); await ready('go');
  // The install card follows beforeinstallprompt
  await g.page.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.__prompted = true; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e); });
  await ready('install'); await g.shot('ui-install'); await g.page.evaluate(() => window.__h.pick('install')); await g.page.waitForFunction(() => window.__prompted); await ready('go'); await g.page.waitForFunction(() => !window.__h.item('install'));
  const man = await (await fetch(base + 'manifest.json')).json(); check(man.display === 'standalone' && man.orientation.startsWith('portrait'), 'manifest');
  await g.ctx.close(); return 'cached, reloads offline, saves, installs';
}

/** Render every track without a speaker: it has to make a sound, stay under the limit, and change when the night does. */
async function music() {
  const g = await open(devices['iPhone 13']), names = await g.page.evaluate(async () => (await import('./src/audio.js')).trackNames), out = [];
  for (const [n, mood] of [...names.map((n) => [n, {}]), ['boss', { phase: 2 }], ['battle', { calm: 1 }], ['street', { tension: 1 }], ['battle', { mortal: true }]]) {
    const r = await g.page.evaluate(async ([n, mood]) => { const d = await (await import('./src/audio.js')).renderTrack(n, 12, mood); let peak = 0, sum = 0, quiet = 0, gap = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (!Number.isFinite(v)) return { bad: true }; peak = Math.max(peak, v); sum += v * v; if (v < 0.0008) { quiet++; gap = Math.max(gap, quiet); } else quiet = 0; } return { peak, rms: Math.sqrt(sum / d.length), gap: gap / 22050 }; }, [n, mood]);
    check(!r.bad && r.peak < 1 && r.rms > 0.003, `music: ${n} ${JSON.stringify(mood)} ${JSON.stringify(r)}`); out.push(`${n} ${r.peak.toFixed(2)}/${r.rms.toFixed(3)}`);
  }
  check(!g.errors.length, `music: ${g.errors[0]}`); await g.ctx.close(); return out.join(', ');
}
/** The marks over things: unread, more to say, finished, and always a star on whatever comes next. */
async function marks() {
  const F = { keys: true, cat: true, intro: true, prologue: true, socks: [true, true] }, g = await open(notch, { save: { v: 1, room: 'home', spawn: 'start', pos: { x: 193, y: 66, dir: 'up' }, flags: { intro: true, prologue: true } } }), pg = g.page;
  await pg.evaluate(helpers); await pg.waitForFunction(() => window.__h.item('go')?.rects); await pg.evaluate(() => window.__h.pick('go')); await pg.waitForFunction(() => __qh.game.scene.p && !__qh.game.trans); await pg.waitForTimeout(300);
  const mark = () => pg.evaluate(() => { const s = __qh.game.scene; return s.markOf(s.ents.find((e) => e.art === 'photo')); }), seen = [await mark()]; await g.shot('marks-1');
  for (let i = 0; i < 2; i++) { // look at the photo by tapping its mark
    await pg.evaluate(() => { const s = __qh.game.scene, e = s.ents.find((q) => q.art === 'photo'); window.__h.tap(e.x - s.cam.x, e.y - e.tall - 8 - s.cam.y); });
    await pg.waitForFunction(() => __qh.talking(), null, { timeout: 5000 }); for (let k = 0; k < 40 && await pg.evaluate(() => __qh.game.scene.busy); k++) { await pg.evaluate(() => window.__h.tap(95, 150)); await pg.waitForTimeout(90); }
    seen.push(await mark()); await g.shot(`marks-${i + 2}`);
  }
  check(seen.join() === 'new,more,done', `marks: photo went ${seen}`);
  const stars = await pg.evaluate((F) => { const s = __qh.game.scene, f = __qh.game.state.flags, out = {}, at = (name, room, fl) => { for (const k in f) delete f[k]; Object.assign(f, { socks: [] }, fl); __qh.game.settings.echo.plays = name === 'door' ? 1 : 0; s.load(room); s.busy = true; out[name] = s.ents.filter((e) => s.markOf(e) === 'star').map((e) => e.art).join(); };
    const a = { ...F, tide: 1, dot: 1 }, b = { ...a, lamp: 'mercy', basket: 'mercy' }, d = { ...b, sea: 1, mend: 1 };
    at('start', 'home', {}); at('keys', 'home', F); at('street', 'street', { ...F, tide: 1 }); at('lamp', 'street', a); at('doors', 'street', b); at('boss', 'street', d); at('kettle', 'sea', b); at('stove', 'sea', { ...b, kettle: 'mercy', gladys: 1 }); at('chair', 'shed', b); at('bench', 'shed', { ...b, chair: 'fight' }); at('sis', 'corner', { ...d, boss: 'mercy' }); at('night', 'night', { ...d, night: 1 }); at('door', 'night', { ...d, night: 1, open: 3 }); at('back', 'back', { ...d, night: 1 }); return out; }, F);
  const want = { start: 'table', keys: 'door', street: 'dot,streetlamp,basket,door-odd,door-odd,foe-static', lamp: 'streetlamp,basket,door-odd,door-odd,foe-static', doors: 'door-odd,door-odd,foe-static', boss: 'foe-static', kettle: 'flamingo,foe-kettle,stove', stove: 'stove', chair: 'foe-chair,workbench', bench: 'workbench', sis: 'sis', night: 'tv', door: 'backdoor', back: 'armchair' };
  for (const k in want) check(stars[k] === want[k], `marks: ${k} stars ${stars[k]}, wanted ${want[k]}`);
  check(!g.errors.length, `marks: ${g.errors[0]}`); await g.ctx.close(); return `photo ${seen.join(' > ')}, a star at all ${Object.keys(want).length} stages`;
}
/** The naming page: tapping, typing, names that are taken, names that are long, and an old save that never had any. */
async function naming() {
  const save = { v: 1, room: 'street', spawn: 'home', pos: { x: 128, y: 660, dir: 'up' }, flags: { keys: true, cat: true, intro: true, prologue: true } }, out = [];
  await Promise.all([['iphone', notch, 1], ['se', devices['iPhone SE'], 1], ['side', devices['iPhone 13 landscape'], 0], ['tablet', devices['iPad Mini'], 0]].map(async ([name, dev, old]) => {
    const g = await open(dev, { named: false, ...(old ? { save } : {}) }), pg = g.page; await pg.evaluate(helpers); await pg.waitForTimeout(300);
    const at = (f, a) => pg.evaluate(f, a), on = (who) => pg.waitForFunction((who) => __qh.game.scene.who === who && !__qh.game.trans && !__qh.game.scene.busy && __qh.currentList(), who), pick = async (id) => { await pg.waitForFunction((id) => window.__h.item(id), id); await pg.waitForTimeout(220); check(await at((id) => window.__h.pick(id), id), `naming: ${name}: no ${id}`); };
    const letters = async (s) => { for (const ch of s) { const l = await at((c) => { const s = __qh.game.scene; if (!window.__h.item('k' + c)) return 0; window.__h.pick('k' + c); return 1; }, ch); check(l, `naming: ${name}: no letter ${ch}`); await pg.waitForTimeout(25); } }, word = () => at(() => __qh.game.scene.word), hush = async () => { for (let i = 0; i < 40; i++) { if (await at(() => __qh.talking())) await at(() => window.__h.tap(95, 60)); else if (i > 3) return; await pg.waitForTimeout(70); } };
    await pick(old ? 'go' : 'new'); const settle = async () => { await pick('done'); await hush(); await pick('yes'); }, story = async (who) => { for (let i = 0; i < 300 && !(await at((w) => __qh.game.scene.who === w, who)); i++) { if (await at(() => __qh.talking())) await at(() => window.__h.tap(95, 60)); await pg.waitForTimeout(60); } await on(who); };
    if (!old) { await story('sis'); await pg.waitForTimeout(300); await g.shot(`naming-${name}-0sis`); await settle(); await story('me'); } // a new game asks inside the story, his sister first
    await on('me'); await pg.waitForTimeout(400); await g.shot(`naming-${name}-1`);
    const bad = await at(() => { const v = __qh.view, r = []; for (const i of __qh.currentList().items) for (const [x, y, w, h] of i.rects) if (x < -1 || y < v.st || x + w > v.W + 1 || y + h > v.H + 1 || (v.css > 1.2 && (w * v.css < 40 || h * v.css < 40))) r.push(`${i.id} ${[x, y, w, h].map(Math.round)}`); return r; }); check(!bad.length, `naming: ${name}: ${bad}`);
    check(await word() === 'Sam', 'naming: Sam is not filled in'); await letters('WALT'); check(await word() === 'Walt', `naming: ${await word()}`); await pick('done'); await hush(); await on('me'); // taken
    for (let i = 0; i < 4; i++) { await pick('rub'); } check(await word() === '', 'naming: rubbing out'); await pick('done'); await hush(); await on('me');
    if (name === 'iphone') { await letters('ZO'); await pick('page'); await pg.waitForTimeout(150); await g.shot('naming-iphone-2marks'); await letters('Ë'); check(await word() === 'Zoë', `naming: ${await word()}`); } else if (name === 'se') { await pg.keyboard.type('maximiliano'); check(await word() === 'Maximiliano', `naming: typed ${await word()}`); } else await letters('ALEXANDRA');
    const me = await word(); await settle(); if (old) { await on('sis'); await pg.waitForTimeout(300); await g.shot(`naming-${name}-3sis`); if (name === 'se') { await pg.keyboard.type('maximiliano'); await pg.keyboard.press('Enter'); await hush(); await on('sis'); for (let i = 0; i < 11; i++) await pg.keyboard.press('Backspace'); await pg.keyboard.type("o'dette"); check(await word() === "O'Dette", `naming: ${await word()}`); }
    await settle(); }
    await pg.waitForFunction(() => __qh.game.scene.constructor.name !== 'Naming' && !__qh.game.trans);
    const r = await at(async () => { const { fill } = await import('./src/names.js'); return [__qh.game.settings.names.me, fill('{me} {sis} {ME} {TAG}'), JSON.parse(localStorage.getItem('quiet-hours.settings')).names.me, __qh.game.state.room]; }); check(r[0] === me && r[2] === me && r[1].startsWith(me) && r[3] === (old ? 'street' : 'home'), `naming: ${name}: ${r}`);
    if (old) { await at(async () => { const { startBattle } = await import('./src/battle.js'); startBattle('lamp'); }); await pg.waitForFunction(() => __qh.game.scene.constructor.name === 'Battle' && !__qh.game.trans); await hush(); await pg.waitForTimeout(700); await g.shot(`naming-${name}-4battle`); }
    await pg.reload(); await pg.waitForFunction(() => __qh?.currentList()?.items[0]?.rects); await pg.evaluate(helpers); await pg.waitForTimeout(300); await g.shot(`naming-${name}-5title`); await pick('settings'); await pick('names'); await on('me'); check(await word() === me, 'naming: old name is not offered'); await pick('done'); await hush(); await pick('yes'); await on('sis'); await pick('done'); await hush(); await pick('yes'); await pg.waitForFunction(() => __qh.game.scene.constructor.name === 'Title' && !__qh.game.trans); await pick('settings'); await pick('done'); await pg.waitForFunction(() => window.__h.item('new'));
    check(!g.errors.length, `naming: ${name}: ${g.errors[0]}`); await g.ctx.close(); out.push(`${name} ${me}`);
  }));
  return out.join(', ');
}
const parts = { naming, marks, mercy: () => playthrough('mercy'), fight: () => playthrough('fight'), quick: () => playthrough('quick'), second: () => playthrough('second'), marcus: () => friday('marcus', 1), marcus2: () => friday('marcus', 2), june: () => friday('june', 1), june2: () => friday('june', 2), theo: () => friday('theo', 1), theo2: () => friday('theo', 2), wander: () => weekend('wander', 1), wander2: () => weekend('wander', 2), wander3: () => weekend('wander', 3), linger: () => weekend('linger', 1), linger2: () => weekend('linger', 2), linger3: () => weekend('linger', 3), quiet: () => weekend('quiet', 1), quiet2: () => weekend('quiet', 2), quiet3: () => weekend('quiet', 3), ui, fit, offline, trap, reach, pages, music, ...(process.env.JUMP ? { jump } : {}) };
const want = process.argv.slice(2), names = Object.keys(parts).filter((n) => !want.length || want.includes(n));
let failed = 0;
const left = [...names], turn = async (n) => { try { console.log(`ok   ${n}: ${await parts[n]()}`); } catch (e) { failed++; console.log(`FAIL ${n}: ${e.message} ${(e.stack || "").match(/smoke.mjs:\d+:\d+/g)?.slice(0, 3).join(" < ") || ""}`); } };
await Promise.all([0, 1, 2, 3].map(async () => { while (left.length) await turn(left.shift()); })); // four at a time, so a small machine keeps up
await browser.close(); server.close(); process.exit(failed ? 1 : 0);
