// The things you do every day without deciding to, and the places Crouton keeps going back to.

/** Which of the house's objects are part of a day, whatever that day calls them. */
const DAILY = { photo: 'photo', coatrack: 'rack', couch: 'couch', plant: 'fern', tv: 'tv', shelf: 'shelf' };
const HOUSE = new Set(['home', 'night', 'fhome', 'shome', 'uhome', 'mhome', 'thome']);
export const dailyOf = (art, room) => (HOUSE.has(room) ? DAILY[art] || null : null);
/** What you say to yourself once you've looked at the same thing on two, three and four days running. Never a score: nobody's counting but you. */
export const LINES = {
  photo: ['You checked the thumb yesterday, too. It hasn\'t moved.', 'This is just something you do now. You come down, and you say hello to a thumb.', 'You don\'t look for the thumb any more. _You just know where it is._'],
  rack: ['You looked at the end peg. You do that when you come in, apparently.', 'You look at the end peg before you look at your own.', 'You nod at the end peg. _It isn\'t a big deal. It\'s only manners._'],
  couch: ['You go around the older dent again. Your knees have learned it.', 'You\'ve never once discussed it. Everyone just knows how to walk around that end.', 'You touch the arm of it on your way past. _It\'s only a couch. You do it anyway._'],
  fern: ['You tell the fern it\'s doing fine. That\'s two days in a row. It\'ll expect it now.', 'You say good morning to the fern. It isn\'t morning. The fern is very polite about it.', 'You tell the fern the weather. _You\'ve got quite good at the weather._'],
  tv: ['You check that it\'s off. You checked yesterday. It was off then as well.', 'You check the television the way other people check the stove.', 'You don\'t check the television. Then you go back, and you check it.'],
  shelf: ['You run a finger along the encyclopedias. A to Ce, still. Nobody\'s bought D.', 'A to Ce. You know a great deal about aardvarks and almost nothing about dogs.', 'A to Ce. _You could get D. It could be your thing. You could be the one who got D._'],
};
/** Every day you've looked at this, today included. */
export const daysLooked = (f, id) => [...new Set([...(f.was?.rit?.[id] || []), ...(f.rit?.[id] || [])])];
/** Note today's look. Returns the extra line, or null if this is the first day (or not the first look today). */
export function ritual(f, day, id) {
  const before = daysLooked(f, id); if (before.includes(day)) return null;
  (f.rit ||= {})[id] = [...(f.rit[id] || []), day]; return before.length ? LINES[id][Math.min(before.length, 3) - 1] : null;
}
/** Everything looked at so far, flat, for tomorrow. */
export const carryRituals = (f) => Object.fromEntries(Object.keys(LINES).map((id) => [id, daysLooked(f, id)]).filter(([, d]) => d.length));

/* ---------- Crouton ----------
   He goes quiet near some places, and he plays with nobody in others. He never explains, and neither does the game. */
const P = 'purr', B = 'bat', S = 'sit', home = [[104, 132, P, 'couch'], [88, 158, S, 'peg'], [204, 140, B, 'chair'], [84, 72, S, 'door']];
export const SPOTS = {
  home, night: home, fhome: home, shome: home, uhome: home, thome: home, loop: home, back: [[128, 120, P, 'chair2']],
  street: [[56, 640, S, 'mailbox'], [128, 600, B, 'lamp']], fside: [[56, 640, S, 'mailbox']], sside: [[56, 640, S, 'mailbox']], uwalk: [[104, 500, B, 'side']], walk: [[104, 500, B, 'side']],
  diner: [[146, 140, P, 'stool']], main: [[560, 262, S, 'bus']], smain: [[560, 262, S, 'bus']], lake: [[300, 240, B, 'pier']], shed: [[128, 120, P, 'bench']], sea: [[128, 160, P, 'stove']], church: [[100, 140, P, 'pew']], ufood: [[128, 130, B, 'under']],
};
export const spotNear = (room, x, y, r = 34) => { let best = null, bd = r; for (const s of SPOTS[room] || []) { const d = Math.hypot(s[0] - x, s[1] - y); if (d < bd) { bd = d; best = { x: s[0], y: s[1], act: s[2], id: s[3] }; } } return best; };
/** What happens if you go to him while he's at it. */
export const SPOT_LINES = {
  purr: [['narrator', 'He\'s purring at nothing. It\'s the good purr, the one like a boat.'], ['narrator', 'He pushes his head against the air, at about the height of a hand. _Then he looks at you as if you\'d interrupted._']],
  bat: [['narrator', 'He bats at the empty air. He misses. He looks delighted.'], ['narrator', 'Pat. Pat. It\'s the shoelace game. _There isn\'t a shoelace._']],
  sit: [['narrator', 'He\'s sitting very straight, looking up. He only does that when he thinks somebody\'s about to come in.'], ['narrator', 'You wait with him for a bit. _Nobody comes in. He doesn\'t seem to mind._']],
};
