// The foes of Saturday. There are none on Sunday. Same shape as the ones in enemies.js.
const by = (list) => (n) => list[Math.min(n, list.length - 1)];
const check = (...text) => ({ id: 'check', label: 'Check', sub: 'Look closer', run: () => ({ text, calm: 6 }) });

export const WEEKEND_FOES = {
  talk: {
    name: 'The Small Talk', art: 'foe-talk', stage: 'hall', level: 4, xp: 20, hp: 150, mood: 'rattled', music: 'battle',
    intro: ['Four conversations are standing in front of the door. They see you at the same time.', '"There he IS!" says all of it. "And what grade are we in NOW?"'],
    attacks: ['chat', 'pinch', 'chat+pulse'],
    taunts: ['Look at the HEIGHT on you!', 'And do we have a GIRLFRIEND? Do we have a HOBBY?', 'How was the DRIVE? You live here? How was the STAIRS?', 'Well! Some weather! There it is! WEATHER!', 'You must be so. You must all be SO.'],
    calmTaunts: ['If I stop, it goes quiet.', 'I drove six hours. I practiced the whole way. This is what I came up with.', 'Is there anything I can carry?'],
    status: (b) => b.calm >= 100 ? 'It has run out of questions. It looks relieved. (SPARE)' : b.calm >= 60 ? 'Two of the balloons have popped. Nobody minded.' : b.calm >= 30 ? 'It\'s starting to leave gaps.' : 'It is asking you three things and answering two of them.',
    acts: [
      check('THE SMALL TALK. Mostly air. Came a very long way.', 'It\'s Rattled. Being Focused steadies it. It would love a job to do.'),
      { id: 'answer', label: 'Really Answer', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 25, ease: true, text: by([['"Tenth," you say. "I\'m bad at chemistry. I like the smell of the pool."', 'It had the next question ready. It puts it down.'], ['"How are you holding up?" "Like a shelf," you say.', '_"Oh,"_ it says. _"Me too."_'], ['"I\'m tall because I\'m older," you say. "It just keeps happening."']])(n) }) },
      { id: 'job', label: 'Hand It A Plate', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', foe: n ? 'mellow' : undefined, calm: 25, text: by([['You hand it a stack of plates. It stops mid-word.', 'It holds them to its chest. It has never been so useful in its life.'], ['You give it a dish towel. It nearly cries.'], ['"Could you take the coats up?" It takes the coats up like they\'re medals.']])(n) }) },
      { id: 'ask', label: 'Ask It Back', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 21, foe: n ? 'neutral' : undefined, text: by([['"How did YOU know him?" you say, louder than you meant to.', 'All four balloons go blank. Then one fills up, slowly, in different handwriting.'], ['"Did he ever make YOU hold the flashlight?"', '"_...Every time,_" it says. "I was always pointing it wrong."'], ['"Do you miss him?" It turns out that\'s allowed. You can just ask that.']])(n) }) },
    ],
    cat: { bat: ['Crouton bats a balloon. It says "SO" all the way down to the floor.', 'That\'s one fewer.'], knock: ['Crouton lies down across both shoes. The conversation can\'t move its feet.', 'It has to pet him. That\'s the rule. That\'s everyone\'s rule.'], combo: ['You point at the cat. "That\'s Crouton." Everybody is saved.', 'They\'ll talk about the cat till the coffee\'s gone.'] },
    spare: ['"Well," it says. "We should let you go." It steps aside, and it _does_ let you go.', 'On the way past, one of them squeezes your arm, once, and says nothing at all. It goes and stands by the coats.'],
    notYet: 'It isn\'t finished. It\'s afraid of what happens when it\'s finished.', beaten: ['The balloons go down, one by one, all over the rug.', '_Somewhere in the kitchen, somebody very quietly starts drying the same plate again._'],
  },
  book: {
    name: 'The Guest Book', art: 'foe-book', stage: 'hall', level: 5, xp: 22, hp: 160, mood: 'focused', music: 'battle',
    intro: ['A book on a stand turns itself to face you and uncaps its own pen.', '"NAME," it says, in beautiful handwriting. "TOWN. _RELATIONSHIP._"'],
    attacks: ['ruled', 'ink', 'ruled+pulse'],
    taunts: ['PLEASE USE ONE LINE.', 'RELATIONSHIP: that isn\'t a relationship, that\'s a _smudge._', 'NINE PEOPLE HAVE WRITTEN "FRIEND". WERE THEY ALL?', 'WE ASK THAT YOU PRESS HARD.', 'NEXT TO "TOWN" YOU HAVE WRITTEN "HERE".'],
    calmTaunts: ['I only have the one question. I know it isn\'t a big enough line.', 'A little boy drew a dog on page four. I kept it.', 'Nobody ever comes back to read me.'],
    status: (b) => b.calm >= 100 ? 'The book has moved the pen to where you can reach it. (SPARE)' : b.calm >= 60 ? 'It has stopped underlining.' : b.calm >= 30 ? 'A page turns by itself. It\'s looking for more room.' : 'It taps the word RELATIONSHIP with the end of the pen.',
    acts: [
      check('THE GUEST BOOK. Forty lines to a page. Four inches to a line.', 'It\'s Focused. Mellow gets it to loosen the margins.'),
      { id: 'read', label: 'Read The Others', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', calm: 26, ease: true, text: by([['You turn back a page. "NEIGHBOR." "CUSTOMER." "HE LENT ME A LADDER IN 1988 AND I STILL HAVE IT."', 'The book holds itself open for you.'], ['"SAT NEXT TO HIM." "SAT NEXT TO HIM ALSO." The writing\'s nearly the same.'], ['One line only says "Tuesdays". You look at that one for a while.']])(n) }) },
      { id: 'write', label: 'Write Something Long', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 22, foe: n ? 'mellow' : 'neutral', text: by([['You write _he made my lunch_ and run off the end of the line, up the side, and round the corner.', 'The book tilts itself, so you can keep going.'], ['You write _he was in the kitchen_. It takes the whole page. You don\'t know why that\'s the one.'], ['You cross something out so hard it goes through to Wednesday.']])(n) }) },
      { id: 'blank', label: 'Leave It Blank', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 23, focus: 8, text: by([['You write your name, and your town, and you stop.', '"RELATIONSHIP?" "Yes," you say.'], ['"There isn\'t a word," you tell it. It turns to the back, where the words are. It looks too.'], ['You leave the line open. It\'s the only honest thing on the page.']])(n) }) },
    ],
    cat: { bat: ['Crouton bats the pen under a very expensive curtain.', 'It has to wait. Waiting suits it.'], knock: ['Crouton walks across the wet ink, once each way. Page nine is now mostly him.', 'NAME: four small feet.'], combo: ['You press Crouton\'s paw onto the page, next to your name.', 'RELATIONSHIP: _ours._'] },
    spare: ['You write one word on the line. It\'s the right one, and it fits. You don\'t tell anybody what it was.', 'The book blows on the ink until it\'s dry.'],
    notYet: 'It isn\'t satisfied with your answer. It\'s not sure it asked it right.', beaten: ['Pages all over the good carpet. You pick them up. They\'re out of order now.', '_"TOWN: HERE,"_ says the one on top.'],
  },
  rewind: {
    name: 'The Rewind', art: 'foe-rewind', stage: 'tape', fit: 0.9, level: 6, xp: 40, hp: 156, mood: 'rattled', music: 'rewind', boss: true, voice: 'tape', shape: 'yep', lost: ['*K-CHK.*', '*"AGAIN."*'],
    intro: ['The kitchen clock runs backwards. Something behind the door goes *k-chk.*', '*"AND WHAT IF YOU\'D TURNED AROUND?"* It has fourteen seconds of Tuesday, and it plays them again.'],
    attacks: ['rewind', 'again'],
    phases: [{ attacks: ['rewind', 'again'], moods: ['rattled', 'focused'] }, { attacks: ['beams>pins>scan', 'spools+rewind', 'drops>saw>channels', 'again'], moods: ['focused', 'rattled', 'mellow'] }, { attacks: ['lanes>front>headlights', 'again+pulse', 'spools+rewind', 'beams>lanes>again'], moods: ['mellow', 'rattled', 'focused'] }],
    phaseText: [null, ['*AGAIN. AGAIN. AGAIN. AGAIN.*', '*"I\'LL GO FURTHER BACK. I\'LL GO ALL THE WAY BACK TO THURSDAY."*', '*"IF YOU\'D STAYED HOME. IF YOU\'D MISSED THE BUS. IF YOU\'D BEEN _NICE._"*'], ['The tape goes slack. Under the hiss, somebody\'s humming, a long way back from the microphone.', '_"...that isn\'t you,"_ says the tape. _"who is that?"_']],
    taunts: ['*AGAIN.* From "yep".', 'What if you\'d said ANYTHING ELSE.', 'Eleven missed calls. Let\'s count them AGAIN.', 'I\'m not being cruel! I\'m LOOKING for it! It\'s in here SOMEWHERE!', 'One more time. This time he\'ll stay.'],
    calmTaunts: ['...if i stop, then that\'s how it went.', 'i thought if i was careful enough.', 'i\'ve never played past the door.', 'you sounded so ordinary.'],
    status: (b) => b.calm >= 100 ? 'The reels are barely turning. There\'s some tape left you\'ve never heard. (SPARE)' : b.calm >= 60 ? 'It missed its cue. It let a second go by without grabbing it.' : b.calm >= 30 ? 'It plays "yep" again, but quieter.' : '"yep," says the tape, in your voice. *K-chk.* "yep."',
    acts: [
      check('THE REWIND. Fourteen seconds long. Four days wide.', 'It isn\'t against you. It\'s you, looking for the place where it could have gone differently.'),
      { id: 'look', label: 'Look At Him', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 21, ease: true, text: by([['You stop listening to yourself, and look at the other person in the room.', 'He\'s got jam on his cuff. He\'s in a good mood. _You\'d never noticed he was in a good mood._'], ['He\'s folded the top of the bag over twice, so it\'s easier to hold.'], ['He isn\'t sad. It\'s not that kind of morning. It\'s only that kind of _tape._']])(n) }) },
      { id: 'say', label: 'Say It Back', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', foe: n ? 'mellow' : undefined, calm: 21, text: by([['"Mind how you go," you tell him.', 'The tape shivers. That isn\'t on it. _You can\'t put it on it._ You said it anyway.'], ['"Thanks for my lunch."', 'He can\'t hear you. It\'s all right. It turns out it was never only for him.'], ['"You too," you say. "You too, you too."']])(n) }) },
      { id: 'blame', label: '"I Was Fifteen"', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 20, text: by([['*"I DIDN\'T KNOW IT WAS TUESDAY!"* you shout.', 'It was just a day. It had a chemistry quiz in it.'], ['"I said yep because I thought there\'d be _more!_"', 'The reels slow down to listen to that one.'], ['"I\'m still fifteen. It\'s only been four days."']])(n) }) },
      { id: 'tune', label: 'Hum The Tune', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', hum: true, calm: n ? 18 : 26, text: by([['You hum it. From the tape, very faint, underneath the "yep", somebody\'s already humming it.', '_He was humming. You had your headphones in._'], ['You hum along with him. It\'s a strange duet. It\'s four days wide.']])(n) }) },
    ],
    cat: { bat: ['Crouton hooks a loop of tape and runs. Tuesday goes three times round the table legs.', 'It has some trouble finding its place.'], knock: ['Crouton sits on STOP. He isn\'t making a point. It\'s warm.', 'It\'s quiet for one whole second.'], combo: ['You hold the loose end. Crouton stands on the other. Between you there\'s a straight line.', 'It only goes the one way. It looks better like that.'] },
    notYet: 'It isn\'t ready to hear the rest.', stubborn: ['You swing at it. "yep," it says. *K-chk.* "yep."', 'You can\'t break it. It\'s the only recording there is.'],
    mortalText: '*AND THE PHONE IN YOUR LOCKER. AND THE PHONE IN YOUR LOCKER.*', humText: 'he was humming. *you had your headphones in, so i never thought to say.*',
    dent: 'You swing. A reel jumps, and settles. It plays on, with a click in it.', after: 'The tape runs on, very softly. It isn\'t looking for anything now.',
    async finale(b, { say, wait, sfx }) {
      await say('narrator', ['You reach past the red button, and past the arrows. There\'s one on the end that nobody\'s pressed. It just says PLAY.']);
      await say('tape', ['*if it goes past the door...*', '_...then that\'s how it went._']); await say('me', [':sad:Yeah.', ':sad:I think that\'s how it went.']); await wait(0.7);
      await say('tape', '_...is it bad? the rest of it?_'); await say('me', ':soft:I don\'t know. I wasn\'t there. Let\'s see.');
      sfx('click'); b.setFoeMood('mellow'); b.clearing = true; while (b.clear < 1) await wait(0.03); await wait(0.5);
    },
  },
};
