// The balance lab: plays the real battles, at computer speed, with players who have human hands.
// node tests/lab/lab.mjs            every foe, three kinds of player
// node tests/lab/lab.mjs dodge      hits per attack only
// RUNS=60 FOES=rewind,bus           narrow it down
// PLAY=same|random|fight            somebody who isn't listening
const el = { textContent: '', style: {}, classList: { toggle() {}, add() {}, remove() {} }, setAttribute() {}, getBoundingClientRect: () => ({ width: 390, height: 844 }) };
globalThis.document ??= { getElementById: () => el, createElement: () => el, documentElement: el, body: el, addEventListener() {}, querySelector: () => el };
const { game } = await import('../../src/core.js'), { Battle } = await import('../../src/battle.js'), { FOES } = await import('../../src/enemies.js'), { Dodge, ATTACKS, BOX } = await import('../../src/dodge.js');
const ui = await import('../../src/ui.js'), touch = await import('../../src/touch.js'), rules = await import('../../src/rules.js'), { newState } = await import('../../src/state.js'), { MOOD } = await import('../../src/gfx.js');
process.on('unhandledRejection', (e) => { if (e !== ui.ABORT) throw e; });
ui.setMeasure({ measureText: (s) => ({ width: s.length * 5 }), set font(_) {} });

/** eyes: how many things they can keep track of at once. lag: how old the picture in their head is. think: how often they change their mind. miss: how far off the finger lands. */
export const HANDS = { new: { lag: 0.36, think: 0.28, miss: 6, v: 95, eyes: 3 }, player: { lag: 0.27, think: 0.2, miss: 4, v: 125, eyes: 4 }, sharp: { lag: 0.16, think: 0.11, miss: 1.8, v: 165, eyes: 7 } };
export function hands(kind) {
  const H = HANDS[kind], past = [], was = new WeakMap(); let think = 0, tx = null, ty = null;
  return (d, dt) => {
    past.push({ t: d.t, b: d.bullets.map((b) => { const p = was.get(b), live = p && !(b.tell > 0) && !b.orb; was.set(b, [b.x, b.y]); return { x: b.x, y: b.y, vx: live ? (b.x - p[0]) / dt : b.vx * d.speed, vy: live ? (b.y - p[1]) / dt : b.vy * d.speed, ay: b.ay || 0, w: b.w, h: b.h, r: b.orb || b.r, wait: Math.max(0, b.delay - b.age) + Math.max(0, b.tell || 0) }; }) });
    while (past.length > 2 && past[1].t < d.t - H.lag) past.shift();
    if ((think -= dt) <= 0) {
      think = H.think * (0.8 + Math.random() * 0.4); const seen = past[0], old = d.t - seen.t, close = seen.b.map((b) => [b, d.gap(b)]).sort((p, q) => p[1] - q[1]).slice(0, H.eyes).map((q) => q[0]); let best = -1e9; const sx = d.x, sy = d.y;
      for (let i = 0; i < 49; i++) {
        const a = (i / 16) * 6.283, r = i === 48 ? 0 : i < 16 ? 10 : i < 32 ? 24 : 42, x = Math.max(5, Math.min(BOX.w - 5, sx + Math.cos(a) * r)), y = Math.max(5, Math.min(BOX.h - 6, sy + Math.sin(a) * r)); let s = -Math.hypot(x - BOX.w / 2, y - BOX.h * 0.58) * 0.05; if (d.pool) { const k = Math.min(1, (0.4 * H.v) / Math.max(1, r)), g = Math.hypot(sx + (x - sx) * k - d.pool.x, sy + (y - sy) * k - d.pool.y); s -= Math.max(0, g - d.pool.r * 0.6) * 0.16; }
        for (const b of close) for (const t of [0.1, 0.25, 0.45, 0.7]) {
          const go = Math.max(0, t + old - b.wait), k = Math.min(1, (t * H.v) / Math.max(1, r)); if (b.wait > t + old + 0.35) continue;
          d.x = sx + (x - sx) * k; d.y = sy + (y - sy) * k; const g = d.gap({ ...b, x: b.x + (b.vx || 0) * go, y: b.y + (b.vy || 0) * go + 0.5 * b.ay * go * go }); if (g < 7.5) s -= (7.5 - g) * (g < 2.6 ? 9 : 1.4) * (b.wait > t + old ? 0.6 : 1);
        }
        if (s > best) { best = s; tx = x; ty = y; }
      }
      d.x = sx; d.y = sy; tx += (Math.random() - 0.5) * 2 * H.miss; ty += (Math.random() - 0.5) * 2 * H.miss;
    }
    if (tx === null) return; const dx = tx - d.x, dy = ty - d.y, m = Math.hypot(dx, dy); if (m > 0.4) { const s = Math.min(m, H.v * dt); d.move((dx / m) * s, (dy / m) * s); }
  };
}
const DT = 1 / 60;
export function volley(name, kind, opts = {}) {
  let grazes = 0; const d = new Dodge(name, { onHit() {}, onGraze: () => grazes++, ...opts }), h = kind && hands(kind);
  while (!d.done) { h?.(d, DT); d.update(DT); } return { hits: d.hits, grazes };
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

const flush = () => new Promise((r) => setImmediate(r));
/** One real battle. Returns how it went. */
export async function fight(id, kind, { level, items, cozy = false, keep = null } = {}) {
  const st = (game.state = newState()); st.learned = {}; st.chapter = DAY[id] || 1; st.level = level; st.hp = rules.maxHpFor(level); st.items = { ...items }; st.keep = keep; st.foes = { ...WEEK }; game.settings.cozy = cozy; game.settings.sfx = game.settings.music = false;
  const b = new Battle(id); game.scene = b; let out = null, h = null, t = 0, hits = 0, losses = 0, mortal = 0, seenMortal = false; b.result.then((r) => { out = r; }); b.enter();
  while (!out && t < 2400) {
    await flush(); const l = touch.currentList();
    if (ui.talking()) { ui.updateUi(9); ui.uiPress('a'); continue; }
    if (l) {
      const has = (id) => l.items.find((i) => i.id === id && !i.disabled), pick = (...ids) => { const i = ids.map(has).find(Boolean) || l.items.find((x) => !x.disabled); touch.showPad('none'); l.done(i.id); };
      const think = kind === 'sharp' ? 0.7 : kind === 'player' ? 1.3 : 2; for (let k = 0; k < think / DT && touch.currentList(); k++) { ui.updateUi(DT); b.update(DT); if (b.meter.mortal && !seenMortal) { seenMortal = true; mortal++; } if (!b.meter.mortal) seenMortal = false; t += DT; if (b.over) break; }
      await flush(); if (has('retry')) { if (++losses >= 9) { out = 'lost'; break; } l.done('retry'); await flush(); continue; } if (b.over || touch.currentList() !== l) continue;
      const m = b.meter, max = m.max, food = has('cocoa') || has('cup') || has('parcel') || has('pie') || has('bar') || has('mint') || has('leaf');
      if (l.fixed) { if (m.mortal && b.focus >= 20 && !b.purred) pick('cat'); else if (m.target < max * 0.42 && ['cocoa', 'cup', 'parcel', 'pie', 'bar', 'mint'].some((k) => st.items[k] > 0)) pick('item'); else if (b.calm >= 100) pick('spare'); else if (process.env.PLAY === 'fight') pick('fight'); else if (b.focus >= 60) pick('cat'); else if (b.mute.size && (b.mute.size > 2 || (kind !== 'new' && b.cue && b.mute.has(b.cue.act)))) pick('breathe'); else if (kind !== 'new' && m.target < max * 0.55 && b.focus < 40) pick('breathe'); else pick('act'); }
      else if (l.items.some((i) => i.id === 'purr')) m.mortal && has('purr') ? pick('purr') : pick('combo', 'knock', 'bat');
      else if (food) pick('cocoa', 'cup', 'parcel', 'pie', 'bar', 'mint', 'leaf');
      else {
        const want = rules.counterTo(b.foeMood), word = want && MOOD[want].name, how = process.env.PLAY || 'listen', acts = l.items.filter((i) => i.id !== 'check' && !b.mute.has(i.id) && !b.def.acts.find((a) => a.id === i.id)?.rush), cue = b.cue && acts.find((i) => i.id === b.cue.act), smart = Math.random() < { new: 0.45, player: 0.75, sharp: 0.95 }[kind];
        const fit = acts.filter((i) => i.sub?.includes(word)).sort((p, q) => (b.used[p.id] || 0) - (b.used[q.id] || 0)); pick((how === 'same' ? acts[0] : how === 'random' ? acts[Math.floor(Math.random() * acts.length)] : smart && cue ? cue : smart && fit[0] ? fit[0] : acts[Math.floor(Math.random() * acts.length)]).id);
      }
      continue;
    }
    if (b.dodge) { if (!b.dodge.h) b.dodge.h = hands(kind); const n = b.dodge.hits; b.dodge.h(b.dodge, DT); b.update(DT); if (b.dodge && b.dodge.hits > n) hits++; } else b.update(DT);
    if (b.swing && !b.swing.done && b.swing.t > 0.3) { b.swing.pos = 0.5 + (Math.random() - 0.5) * 0.16; b.stopSwing(); } ui.updateUi(DT); t += DT; if (b.meter.mortal && !seenMortal) { seenMortal = true; mortal++; } if (!b.meter.mortal) seenMortal = false;
  }
  ui.abortAll(); await flush(); touch.showPad('none');
  return { won: !losses, losses, turns: b.turn, hits, mortal, left: Math.max(0, b.meter.target) / b.meter.max, t };
}
/** What somebody has with them by the time they meet each foe. */
const early = { cocoa: 2, headphones: 1, bar: 1, pop: 1 }, fri = { parcel: 3, bar: 1, pop: 1, headphones: 1 }, sat = { parcel: 2, bar: 1, pop: 1, pie: 1, headphones: 1 };
/** How the week went, for whoever turns up to help. */
const WEEK = Object.fromEntries(['lamp', 'basket', 'kettle', 'chair', 'static', 'casserole', 'hand', 'weather', 'clock', 'bus', 'talk', 'book', 'rewind', 'goodbye', 'calls'].map((k) => [k, process.env.ROUGH ? 'fight' : 'mercy']));
const DAY = Object.fromEntries([['kettle', 1], ...['casserole', 'hand', 'weather', 'clock', 'bus'].map((k) => [k, 2]), ...['talk', 'book', 'rewind'].map((k) => [k, 3]), ...['goodbye', 'calls', 'sign'].map((k) => [k, 4])]);
export const BILL = Object.fromEntries([['lamp', { cocoa: 3, headphones: 1 }], ['basket', early], ['kettle', early], ['chair', early], ['static', early], ['casserole', fri], ['hand', fri], ['weather', fri], ['clock', fri], ['bus', fri], ['talk', sat], ['book', sat], ['rewind', sat], ['goodbye', sat], ['calls', sat], ['sign', sat]].map(([k, items]) => [k, [rules.nerve(DAY[k] || 1), items]]));
export async function table(ids, kinds, runs, opts = {}) {
  const rows = {}; for (const id of ids) for (const k of kinds) { const [level, items] = BILL[id], r = []; for (let i = 0; i < runs; i++) r.push(await fight(id, k, { level, items, ...opts })); (rows[id] ||= {})[k] = { win: mean(r.map((x) => +x.won)), losses: mean(r.map((x) => x.losses)), turns: mean(r.map((x) => x.turns)), hits: mean(r.map((x) => x.hits / Math.max(1, x.turns))), left: mean(r.map((x) => x.left)), secs: mean(r.map((x) => x.t)) }; } return rows;
}
if (import.meta.url === `file://${process.argv[1]}` && !process.env.PART) { // share the list out between processes, so it all finishes together
  const { spawn } = await import('node:child_process'), os = await import('node:os'), dodge = process.argv[2] === 'dodge', all = (process.env.FOES || (dodge ? Object.keys(ATTACKS) : Object.keys(BILL)).join()).split(','), n = Math.min(all.length, Math.max(1, os.cpus().length)), out = {};
  await Promise.all(Array.from({ length: n }, (_, i) => new Promise((done) => { const k = spawn(process.execPath, process.argv.slice(1), { env: { ...process.env, PART: '1', FOES: all.filter((_, j) => j % n === i).join() } }); k.stdout.on('data', (d) => { for (const l of String(d).split('\n')) if (l.trim()) out[l.split(/\s/)[0]] = l; }); k.stderr.pipe(process.stderr); k.on('close', done); }))); for (const id of all) console.log(out[id] || `${id} gave no answer`); process.exit(0);
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const runs = +(process.env.RUNS || 24), kinds = (process.env.KINDS || 'new,player,sharp').split(',');
  if (process.argv[2] === 'dodge') { for (const n of (process.env.FOES || Object.keys(ATTACKS).join()).split(',')) console.log(n.padEnd(12), kinds.map((k) => { const r = Array.from({ length: runs }, () => volley(n, k)); return `${k} ${mean(r.map((x) => x.hits)).toFixed(2)}`; }).join('  '), ` still ${mean(Array.from({ length: runs }, () => volley(n, null).hits)).toFixed(2)}`); }
  else { const ids = (process.env.FOES || Object.keys(BILL).join()).split(','), all = await table(ids, kinds, runs, { cozy: !!process.env.COZY }); for (const id of ids) console.log(id.padEnd(10), kinds.map((k) => { const r = all[id][k]; return `${k} ${String(Math.round(r.win * 100)).padStart(3)}% first, ${r.losses.toFixed(1)} lost, ${r.hits.toFixed(2)} hits x ${r.turns.toFixed(1)}t, ${String(Math.round(r.left * 100)).padStart(3)}% hp, ${Math.round(r.secs)}s`; }).join(' | ')); }
  process.exit(0);
}
