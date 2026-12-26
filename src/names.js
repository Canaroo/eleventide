// The two people the player gets to name. Lines are written with {me} and {sis} in them, and the names go in at the last moment.
export const DEFAULTS = { me: 'Sam', sis: 'Nell' };
export const MAX = 11;
let now = { ...DEFAULTS };
export const names = () => now;
/** Letters only (plus ' and -), first letter of each part large. Whatever is in storage, the text markup never sees anything odd. */
export const tidy = (s) => String(s ?? '').normalize('NFC').replace(/[^\p{L}'-]/gu, '').replace(/^['-]+/, '').slice(0, MAX).replace(/(^|[-'])(\p{L})/gu, (m, a, b) => a + b.toLocaleUpperCase('en'));
export function setNames(n) { now = { me: tidy(n?.me) || DEFAULTS.me, sis: tidy(n?.sis) || DEFAULTS.sis }; }
const up = (s) => s.toLocaleUpperCase('en');
/** {me} Sam, {ME} SAM, {m} sam, {M} S, {TAG} SAM (three letters, for high scores), and the same for {sis}. */
const TOKENS = {
  me: () => now.me, ME: () => up(now.me), m: () => now.me.toLocaleLowerCase('en'), M: () => up([...now.me][0]), TAG: () => up([...now.me].slice(0, 3).join('')).padEnd(3, '.'),
  sis: () => now.sis, SIS: () => up(now.sis), S: () => up([...now.sis][0]),
};
export const fill = (s) => (typeof s === 'string' && s.includes('{') ? s.replace(/\{(\w+)\}/g, (m, k) => TOKENS[k]?.() ?? m) : s);

/** What the page says about a name before you settle on it. ok: false means it has to be a different one. */
const TOWN = ['june', 'marcus', 'theo', 'bev', 'dell', 'wayne', 'pim', 'gerald', 'opal', 'ed', 'rena', 'gladys', 'dot'];
export function reply(who, raw, other) {
  const n = tidy(raw), k = n.toLowerCase();
  if (!n) return { ok: false, say: ['narrator', 'It can be any name. It can be a borrowed one.'] };
  if (k === 'crouton') return { ok: false, say: ['crouton', 'Mrp. (That one\'s taken. He\'s sitting right here.)'] };
  if (k === 'walt' || k === 'walter') return { ok: false, say: ['narrator', 'You write it down, and then you rub it out.', '_Somebody\'s already got that one._'] };
  if (['mom', 'mum', 'dad', 'grandpa', 'grandad', 'pop'].includes(k)) return { ok: false, say: ['narrator', 'That\'s somebody else\'s job.'] };
  if (who === 'sis' && k === other?.toLowerCase()) return { ok: false, say: ['narrator', 'You\'d both answer. _Every single time._'] };
  if (k === 'gladys') return { ok: true, say: ['narrator', 'Like the flamingo. That\'s a lot to live up to.'] };
  if (TOWN.includes(k)) return { ok: true, say: ['narrator', `There's already a ${n} in town. It's a town. It happens.`] };
  if (k === DEFAULTS.me.toLowerCase() && who === 'me') return { ok: true, say: ['narrator', `${n}. It's a good plain name. It fits in most pockets.`] };
  if (k === DEFAULTS.sis.toLowerCase() && who === 'sis') return { ok: true, say: ['narrator', `${n}. It sounds like somebody who'd find the good quiet.`] };
  return { ok: true, say: ['narrator', who === 'me' ? `${n}. Yeah. _That's him._` : `${n}. She'd want it spelled right, so check.`] };
}
