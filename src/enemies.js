// Foes: numbers, moods and every line they inspire.
// act(b, n): n = times this act was used before. Returns { text, calm, me, foe, ease, focus, heal }.
//   calm = base calm, me/foe = new moods, ease = weakens the next attack.

const by = (list) => (n) => list[Math.min(n, list.length - 1)];

import { FRIDAY_FOES } from './foes-friday.js';
import { WEEKEND_FOES } from './foes-weekend.js';
import { MONDAY_FOES, GUESTS } from './foes-monday.js';
import { VOICES } from './voices.js';

export const FOES = {
  lamp: {
    name: 'Insomniac Streetlamp', art: 'foe-lamp', level: 1, xp: 10, hp: 62, mood: 'rattled', music: 'battle',
    intro: ['A streetlamp bends down into your personal space.', 'It has not blinked since 1987.'],
    again: 'It peers at you. "Have we done this? I feel like I slept, once."',
    attacks: ['beams', 'shards', 'moths'],
    taunts: ["I'm not tired. YOU'RE tired.", 'Is that a moth? THAT\'S A MOTH.', 'What if morning forgets?', 'I counted sheep. They unionized.', 'Bzzt. I\'m fine. Bzzzt.'],
    calmTaunts: ['...is it always this quiet?', 'I stay on in case someone\'s late home.', 'Somebody has to.', 'My filament feels... soft.'],
    status: (b) => b.calm >= 100 ? 'The lamp is dimming itself. You could let it rest. (SPARE)' : b.calm >= 60 ? 'The buzzing has dropped to a hum.' : b.calm >= 30 ? 'The lamp sags a little. Its bulb looks heavy.' : 'The lamp buzzes like it owes someone money.',
    acts: [
      { id: 'check', label: 'Check', sub: 'Look closer', run: () => ({ text: ['INSOMNIAC STREETLAMP. Hates the dark. Is, professionally, the dark\'s nemesis.', 'It\'s Rattled. Being Focused steadies it. So does a little shade.'], calm: 6 }) },
      { id: 'shade', label: 'Shade It', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 26, ease: true, text: by([['You pull up your hood and cup your hands around the bulb.', 'It\'s warm. The light goes ~the color of tea.~'], ['You shade the bulb again. It leans into your hands.'], ['Shade. Quiet. The lamp sighs through its bolts.']])(n) }) },
      { id: 'hum', label: 'Hum', sub: 'Soothe: Mellow', run: (b, n) => ({ me: 'mellow', foe: 'mellow', calm: 25, text: by([['You hum a tune. The lamp ~buzzes along,~ a half-step flat.', 'You don\'t know its name. Somebody used to hum it doing the dishes.'], ['Second verse. You make up the words. One is "bulb".']])(n) }) },
      { id: 'joke', label: 'Joke', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', foe: n ? 'rattled' : 'neutral', calm: 18, text: by([['"How many streetlamps does it take to change a lightbulb?"', '"None. You\'re all doing great."', 'The lamp makes a sound like a kettle being polite.'], ['You tell it again, slower. This does not help either of you.']])(n) }) },
    ],
    cat: {
      bat: ['Crouton bats the loose wire until it stops being loose.', 'The flickering gets a lot less ambitious.'],
      knock: ['Crouton climbs up and knocks the lamp\'s one bolt onto the sidewalk. Tink.', 'The lamp is too confused to be anxious.'],
      combo: ['You hold the light steady. Crouton curls up on the warm hood.', 'The lamp has never been somebody\'s favorite spot before.'],
    },
    spare: ['You step back and let it have the dark for a while.', 'The lamp dims, bows a little, and starts to ~snore~ in 60 hertz.'],
    notYet: 'The lamp isn\'t ready. It insists it is WIDE awake.',
    beaten: ['The bulb pops. The street gets a little darker.', 'Crouton looks at the glass, then at you.'],
  },
  basket: {
    name: 'Lost Laundry Basket', art: 'foe-basket', level: 1, xp: 12, hp: 74, mood: 'mellow', music: 'battle',
    intro: ['A laundry basket shuffles out, overflowing with single socks.', 'It has the look of someone on their third bus stop.'],
    again: 'It flinches before you\'ve done anything. Or it leans in. It can\'t decide which it remembers.',
    attacks: ['pins', 'socks', 'tumble'],
    taunts: ['Is this yours? Is THIS yours?', 'I was only on the porch a minute.', 'Every sock is somebody\'s other sock.', 'Warm cycle. That was the good life.', 'Careful! That one\'s delicates.'],
    calmTaunts: ['You folded that really nicely.', 'I think I remember a hallway...'],
    status: (b) => b.calm >= 100 ? 'Everything is folded. The basket looks light. (SPARE)' : b.calm >= 60 ? 'Some of the socks have found partners.' : b.calm >= 30 ? 'The basket is watching your hands, hopeful.' : 'The basket sulks. It smells of lavender and regret.',
    acts: [
      { id: 'check', label: 'Check', sub: 'Look closer', run: () => ({ text: ['LOST LAUNDRY BASKET. Contains 41 socks, zero pairs. Doesn\'t want to talk about it.', 'It\'s Mellow, in a sad way. Something Rattled, like a silly joke, gets through.'], calm: 6 }) },
      { id: 'joke', label: 'Joke', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 23, foe: n ? 'neutral' : undefined, text: by([['"I had a pun about laundry," you say, "but it needs airing out."', 'The basket creaks. It might be laughing. It might be wicker.'], ['"What do you call a sock with no partner?" "A sock."', 'It thinks about that for a while.'], ['You just say "pants". It works. It always works.']])(n) }) },
      { id: 'sort', label: 'Sort Socks', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', foe: 'focused', calm: 34, ease: true, text: by([['You kneel down and start matching. Stripe to stripe. Dot to dot.', 'The basket goes very still and lets you.'], ['Three more pairs. One is a mitten. You allow it.'], ['You are, apparently, good at this.']])(n) }) },
      { id: 'listen', label: 'Listen', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', calm: 25, text: by([['It tells you about a house with a blue door and a dog who stole things.', 'Somebody paired up all the socks there, every Sunday night. _It never saw who._'], ['It gets to the part about the dryer. You both need a moment.']])(n) }) },
    ],
    cat: {
      bat: ['Crouton wrestles a sock to the ground and wins.', 'The others take note.'],
      knock: ['Crouton tips the whole basket over, climbs in, and sits.', 'It seems the basket has always wanted to hold something warm.'],
      combo: ['You fold. Crouton sits on each pile to certify it.', 'It is the most professional laundry has ever been.'],
    },
    spare: ['You point up the road. "Blue door. Two blocks. I\'ve seen it."', 'The basket straightens its handles and trots off, humming.'],
    notYet: 'It isn\'t ready to go. There are still loose socks.',
    beaten: ['The wicker cracks. Socks roll out across the road and stop.', '_Nobody is going to come looking for them now._'],
  },
  sock: {
    name: 'Stray Sock', art: 'foe-sock', stage: 'home', level: 1, xp: 3, hp: 24, mood: 'neutral', music: 'battle', minor: true,
    intro: ['A stray sock hops up, spoiling for a fight. It has no fists.'],
    attacks: ['tossed'], taunts: ['Hup!', 'I had a brother.', 'Size 6! Fear me!'], calmTaunts: ['...oh.'],
    status: (b) => b.calm >= 100 ? 'The sock has rolled itself up. (SPARE)' : 'The sock bounces on its heel.',
    acts: [
      { id: 'check', label: 'Check', sub: 'Look closer', run: () => ({ text: ['STRAY SOCK. 80% cotton, 20% nerve.'], calm: 10 }) },
      { id: 'pet', label: 'Pet', sub: 'You: Mellow', run: () => ({ me: 'mellow', calm: 60, text: ['You pat it on the toe. It wasn\'t expecting kindness.'] }) },
      { id: 'fold', label: 'Fold', sub: 'You: Focused', run: () => ({ me: 'focused', calm: 70, text: ['You fold it neatly. It feels, for once, organized.'] }) },
    ],
    cat: { bat: ['Crouton bats it. It enjoys that, honestly.'], knock: ['Crouton knocks it over. It\'s a sock. It was barely up.'], combo: ['You roll it into a ball. Crouton takes it from there.'] },
    spare: ['The sock hops off into the hedge, standing a little taller.'], notYet: 'It still has some bounce in it.', beaten: ['The sock unravels. It\'s just thread now.'],
  },
  kettle: {
    name: 'The Kettle That Was Left On', art: 'foe-kettle', stage: 'sea', level: 2, xp: 14, hp: 88, mood: 'rattled', music: 'battle',
    intro: ['A kettle the size of a car is boiling in the middle of the floor.', 'It has been boiling for days. Nobody has come.'],
    again: 'Its lid lifts, just slightly. "You came back. People don\'t."',
    attacks: ['drops', 'steam', 'whistle'],
    taunts: ['ANY MINUTE NOW.', 'He just stepped out.', 'I\'m READY. I\'ve been READY.', 'Two cups! It\'s always two cups!', 'If I stop, it means he isn\'t coming.'],
    calmTaunts: ['...is it cold out?', 'He never let me whistle. He\'d catch me just before.', 'So as not to wake anybody.'],
    status: (b) => b.calm >= 100 ? 'It has gone off the boil. You could take it off the heat. (SPARE)' : b.calm >= 60 ? 'The whistle has dropped to a sort of sigh.' : b.calm >= 30 ? 'The lid is rattling less.' : 'It\'s screaming, politely, through its spout.',
    acts: [
      { id: 'check', label: 'Check', sub: 'Look closer', run: () => ({ calm: 6, text: ['THE KETTLE THAT WAS LEFT ON. Very good at one thing. Has been doing it alone.', 'It\'s Rattled. Being Focused steadies it.'] }) },
      { id: 'heat', label: 'Turn It Down', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 25, ease: true, text: by([['You find the dial. You turn it one notch. Not off. Just down.', 'The kettle looks at you as if nobody has ever thought of that.'], ['Another notch. The flames go from yellow to blue.'], ['One more. You can hear the clock again.']])(n) }) },
      { id: 'wait', label: 'Wait With It', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', foe: n ? 'mellow' : undefined, calm: 26, text: by([['You sit down on the tiles. "I\'ll wait too, then," you say.', 'It wasn\'t expecting company. It doesn\'t know what to do with its handle.'], ['You both watch the door. ~Nothing comes through it.~ It\'s a little easier with two.'], ['Still nothing. You stay anyway.']])(n) }) },
      { id: 'joke', label: 'Joke', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 19, foe: n ? 'mellow' : 'neutral', text: by([['"You seem a little steamed," you say.', 'There\'s a terrible pause. Then the lid goes _clonk._ That was a laugh.'], ['"Tea-riffic." It\'s so bad it comes all the way back around.']])(n) }) },
    ],
    cat: { bat: ['Crouton bats at the steam. He misses, because it\'s steam. He considers this a draw.', 'The kettle is distracted.'], knock: ['Crouton pushes a teaspoon off the counter. Then another. Then he looks for a third.', 'The kettle tuts so hard it forgets to boil.'], combo: ['You hold the lid. Crouton sits on it. He is exactly heavy enough.', 'Nobody has ever kept it warm before. It\'s always been the other way around.'] },
    spare: ['You lift it off the heat with your sleeve, just before it whistles.', 'You don\'t know how you knew when. _You just knew._'],
    notYet: 'It can\'t stop yet. What if he comes in and it isn\'t ready?',
    beaten: ['The kettle boils itself dry. There\'s a smell like a burnt-out fuse.', '_It had been ready the whole time._'],
  },
  chair: {
    name: 'The Wobbly Chair', art: 'foe-chair', stage: 'shed', fit: 0.84, level: 2, xp: 14, hp: 92, mood: 'focused', music: 'battle',
    intro: ['A chair steps out in front of you, on three good legs and a folded matchbook.', 'It is concentrating extremely hard on not falling over.'],
    again: 'It looks at your hands first this time. "Did you bring the tape?"',
    attacks: ['tape', 'screws', 'saw'],
    taunts: ['I\'m FINE. I\'m load-bearing.', 'Don\'t LEAN on me. Everyone LEANS on me.', 'He said Thursday. He said he\'d do me Thursday.', 'It\'s only a wobble.', 'If I sit down, who\'s the chair?'],
    calmTaunts: ['...it does hurt a little, actually.', 'He was going to get around to me.', 'You\'re holding the light in the right place.'],
    status: (b) => b.calm >= 100 ? 'It\'s standing on all four feet, amazed. (SPARE)' : b.calm >= 60 ? 'It has let you hold one of its legs.' : b.calm >= 30 ? 'The wobble is out in the open now. That\'s a start.' : 'It\'s holding itself so stiffly it\'s humming.',
    acts: [
      { id: 'check', label: 'Check', sub: 'Look closer', run: () => ({ calm: 6, text: ['THE WOBBLY CHAIR. Everyone says how well it\'s coping.', 'It\'s Focused, and it won\'t let go of it. Mellow melts that.'] }) },
      { id: 'sit', label: 'Sit On Floor', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', calm: 25, ease: true, text: by([['You sit on the floor next to it. "You don\'t have to be a chair right now," you say.', '_"...What would I be?"_'], ['You stay on the floor. It\'s a good floor. The chair ~sags~ a little.'], ['Neither of you is holding anything up. It\'s kind of nice.']])(n) }) },
      { id: 'torch', label: 'Hold The Light', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 24, focus: 8, foe: n ? 'mellow' : undefined, text: by([['You point the flashlight at the bad leg and keep it very still.', 'You used to be bored stiff doing this. You used to say _"are we done?"_'], ['You hold the light. You could do this for hours, it turns out.'], ['Little to the left. There. You don\'t need telling.']])(n) }) },
      { id: 'wobble', label: 'Wobble Too', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 20, foe: n ? 'mellow' : 'neutral', text: by([['"I\'ve had these socks on since Tuesday," you say. It comes out louder than you meant.', 'The chair stops creaking, to listen.'], ['"I put my cereal in the fridge and the milk in the cupboard."', '_"Oh,"_ says the chair. _"I do that with my weight."_'], ['You wobble. It wobbles. For a moment you wobble in time.']])(n) }) },
    ],
    cat: { bat: ['Crouton bats a loose screw across the floor and chases it into the dark.', 'That was a load-bearing screw. The chair goes easier on you.'], knock: ['Crouton leans on the bad leg with his whole face.', 'The chair wobbles, right out in public, and nothing terrible happens.'], combo: ['You wrap the tape. Crouton puts a paw on the end so it won\'t lift.', 'It\'s the neatest job either of you has ever done.'] },
    spare: ['You tear the tape with your teeth and smooth it down with a thumb. All four feet touch the floor.', '"Oh," says the chair. "Oh, that\'s _much_ better. Who taught you that?"'],
    notYet: 'It won\'t let you near the leg yet. It\'s FINE.',
    beaten: ['The leg goes. The chair comes down all at once, in pieces, still apologizing.', '_Thursday, it says. He said Thursday._'],
  },
  static: {
    name: 'The Midnight Static', art: 'foe-static', stage: 'home', level: 3, xp: 38, hp: 170, mood: 'rattled', music: 'boss', boss: true,
    intro: ['Every dead television on the street turns to face you.', 'The noise between stations has found a shape. It\'s holding something yellow.'],
    again: 'For a second, every screen shows you walking up this street. You\'re wearing the same hoodie. It\'s not tonight.',
    attacks: ['snow', 'scan'],
    phases: [
      { attacks: ['snow', 'scan'], moods: ['rattled', 'rattled', 'mellow'] },
      { attacks: ['channels', 'antenna', 'scan'], moods: ['focused', 'rattled', 'mellow'] },
      { attacks: ['rings', 'channels', 'everything'], moods: ['mellow', 'focused', 'rattled'] },
    ],
    phaseText: [null,
      ['The screen *folds in on itself.* The picture gets sharper, and so do the edges.', 'For half a second there\'s a raincoat in it.'],
      ['The dial spins past the end of the numbers.', '"he always left me ^ON,^" says the static. *"so the house wouldn\'t be so quiet."*']],
    taunts: ['STAY TUNED. STAY. STAY.', 'nothing\'s on. nothing\'s ever on.', 'DO NOT ADJUST YOUR SISTER.', 'ssshhhhhhhhhhh', 'WE ARE EXPERIENCING FEELINGS.', 'is anyone still watching?', 'IT WAS NEVER THIS QUIET BEFORE.', 'he always fell asleep in front of me.'],
    calmTaunts: ['...hello?', 'you\'re still here?', 'nobody\'s stayed up this late before.'],
    status: (b) => b.calm >= 100 ? 'It has run out of noise. Crouton is already walking over. (SPARE)' : b.phase === 2 ? 'The static is coming in waves. There\'s a voice under it.' : b.phase === 1 ? 'The picture sharpens. Watch its color: its mood keeps changing.' : 'The hiss fills up the whole street.',
    acts: [
      { id: 'check', label: 'Check', sub: 'Look closer', run: (b) => ({ calm: 5, text: b.phase ? ['THE MIDNIGHT STATIC. Made of every show that ever ended.', 'Its mood keeps moving. Meet it with the one that settles it.'] : ['THE MIDNIGHT STATIC. What\'s left on when everyone\'s gone to bed.', 'It isn\'t angry. It\'s just really, really loud about being lonely.'] }) },
      { id: 'breathe', label: 'Breathe', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 21, focus: 10, text: by([['In for four. Out for four. Crouton does it too, by accident.', 'The hiss starts to keep time with you.'], ['In. Out. The static misses a beat and has to catch up.'], ['You breathe. It breathes. Fine. Good, actually.']])(n) }) },
      { id: 'listen', label: 'Listen', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', calm: 21, text: by([['You stop trying to hear past the noise, and just hear it.', 'There\'s a weather report in there. A laugh track. _Someone laughing along, a little late._'], ['_"...and that\'s all we have time for,"_ it whispers. It has been whispering that for years.'], ['You nod along. It turns itself down one notch, to be polite.']])(n) }) },
      { id: 'tune', need: 'sea', label: 'Hum The Tune', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', hum: true, calm: n ? 20 : 30, ease: true, text: by([['You hum the dishes tune, as far as it goes.', 'The static hums it back. It stops in the same place you do. _Neither of you knows the end._'], ['You hum it again. This time it comes in on the second bar, very quietly, like somebody through a wall.']])(n) }) },
      { id: 'mend', need: 'mend', label: 'Fix The Antenna', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: n ? 18 : 30, text: by([['You hold the bent antenna straight and tape it, neatly, twice around.', '"He did that," says the static. "He always did it ^just like that.^"'], ['You press the tape down again with your thumb. It didn\'t need it. It likes it.']])(n) }) },
      { id: 'call', label: 'Call {sis}', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 21, text: by([['*"{SIS}!"* Your voice cracks in the middle. You leave it that way.', 'Behind the snow, something yellow turns around.'], ['"{sis}, it\'s me! I brought the cat!"', 'From very far away: _"...you brought CROUTON?"_'], ['You call again. The static flinches and lets a little more of her through.']])(n) }) },
    ],
    cat: {
      bat: ['Crouton hooks a cable out of the back and is thrilled with it.', 'Half the picture drops out.'],
      knock: ['Crouton pushes a smaller television off a bigger one, maintaining eye contact.', 'The static loses its train of thought.'],
      combo: ['You turn the dial, slowly. Crouton stands on the volume.', 'For one whole second the street is ~actually quiet.~'],
    },
    voice: 'static', mortalText: '*WE NOW END OUR BROADCAST DAY.*', humText: 'i know that one. *i know that one.* i only ever got it through the *wall.*', dent: 'The flashlight beam cuts a stripe out of the picture. It gets weaker, not calmer.', after: 'The static clears.',
    async finale(b, { say, wait, sfx }) {
      await say('narrator', ['Before you can say anything, Crouton stands up.', 'He walks straight through the noise like it\'s tall grass.']);
      b.catX = { t: 0 }; while (b.catX.t < 1) await wait(0.03);
      await say('static', '*dont.* please. if you turn me off its just. _quiet._'); sfx('meow'); await say('crouton', ':soft:Mrow.');
      await say('me', ':soft:He says he doesn\'t mind quiet. He\'s a cat. He\'s quiet at people all day.');
      await say('static', ['...', '_will someone be here in the morning?_']); await say('me', ':worry:...', ':soft:It\'s our street. We\'re always here in the morning.');
      await say('narrator', 'Crouton sits down in front of the screen, tucks in his paws, and starts to purr.'); sfx('purr'); await wait(0.9);
      await say('narrator', 'Then he reaches out one gray paw, and very gently, presses the button.');
      sfx('off'); b.setFoeMood('mellow'); b.clearing = true; while (b.clear < 1) await wait(0.03); await wait(0.7);
    },
    notYet: 'It can\'t hear you yet. There\'s too much noise in the way.',
    stubborn: ['You swing. The picture tears, then knits itself back together.', 'You can\'t break a noise. Somebody has to turn it off, gently.'],
  },
  ...FRIDAY_FOES, ...WEEKEND_FOES, ...MONDAY_FOES,
};
for (const [id, g] of Object.entries(GUESTS)) FOES[id].guests = g;
// Give every foe its voice: what it says while it waits, the tempting wrong answer, and how much its day asks of you.
for (const [id, v] of Object.entries(VOICES)) {
  const f = FOES[id]; Object.assign(f, { day: v.day, cues: (v.cues || []).map(([text, act]) => ({ text, act })), breathe: v.breathe, turn: v.turn });
  if (v.rush) f.acts.push({ id: 'rush', label: v.rush.label, sub: 'Get it over with', rush: true, run: (b, n) => ({ calm: -9, foe: 'rattled', text: by(v.rush.text)(n) }) });
}
/** Flat list of all the text, for tests. */
export function allLines() {
  const out = [];
  const walk = (v) => { if (typeof v === 'string') out.push(v); else if (!v) return; else if (Array.isArray(v)) v.forEach(walk); };
  for (const f of Object.values(FOES)) {
    [f.intro, f.taunts, f.calmTaunts, f.spare, f.notYet, f.beaten, f.phaseText, f.stubborn, f.dent, f.breathe, f.turn?.text, f.cues.map((q) => q.text), f.mortalText, f.humText, f.after, f.lost, f.returns?.map((r) => r.text), f.guests?.map((g) => g.lines), ...Object.values(f.cat)].forEach(walk);
    for (const a of f.acts) for (const n of [0, 1, 2, 3]) for (const phase of [0, 1]) walk(a.run({ phase, calm: 0 }, n).text);
  }
  return out;
}
