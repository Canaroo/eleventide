// The foes of Chapter Two. Same shape as the ones in enemies.js.
const by = (list) => (n) => list[Math.min(n, list.length - 1)];
const check = (...text) => ({ id: 'check', label: 'Check', sub: 'Look closer', run: () => ({ text, calm: 6 }) });

export const FRIDAY_FOES = {
  casserole: {
    name: 'The Seventh Casserole', art: 'foe-casserole', stage: 'kitchen', level: 2, xp: 12, hp: 80, mood: 'mellow', music: 'battle',
    intro: ['The fridge door swings open. A casserole lowers itself to the floor with great dignity.', 'There is a note taped to its lid. The note says "350 for 40 min. So sorry."'],
    attacks: ['noodles', 'peas', 'noodles+pulse'],
    taunts: ['You haven\'t TOUCHED me.', 'I serve eight. There are four of you.', 'There\'s a potato chip crust. It took her an HOUR.', 'She wants the dish back. No rush. But she does.', 'I am made of cream of something.'],
    calmTaunts: ['She didn\'t know what to say. So she made me.', 'It\'s all right. Nobody\'s hungry. I know.'],
    status: (b) => b.calm >= 100 ? 'It has stopped steaming. It would settle for a spoonful. (SPARE)' : b.calm >= 60 ? 'The foil has relaxed.' : b.calm >= 30 ? 'It edges a serving spoon toward you.' : 'It sits there being generous at you.',
    acts: [
      check('THE SEVENTH CASSEROLE. Tuna, noodles, peas, and forty minutes of somebody not knowing what to say.', 'It\'s Mellow. A little Rattled honesty gets through the crust.'),
      { id: 'honest', label: 'Be Honest', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 25, foe: n ? 'neutral' : undefined, text: by([['"I don\'t want you," you say. "I\'m sorry. I want it to be a normal Friday."', 'The casserole is quiet. _"I was going to be for a potluck,"_ it says.'], ['"There are SEVEN of you."', '"I know," says the casserole. "It\'s very awkward in there."'], ['You just make a noise. It understands the noise.']])(n) }) },
      { id: 'taste', label: 'Take A Bite', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', calm: 25, text: by([['You take one bite, cold, standing up.', 'It\'s actually really good. That makes it worse, and then a little better.'], ['Another bite. You find a corner piece. You don\'t tell anyone.'], ['You eat around the peas. It pretends not to see.']])(n) }) },
      { id: 'label', label: 'Read The Lid', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 24, ease: true, text: by([['The masking tape on the lid says MARGIE, 4th ST. You have never met a Margie.', 'She knew how many people live in your house.'], ['Under the tape there\'s older tape. This dish has been to a lot of houses.'], ['You fold the note and put it in your pocket. Somebody will have to write to Margie.']])(n) }) },
    ],
    cat: { bat: ['Crouton bats a pea under the fridge, where peas go.', 'It loses some of its momentum.'], knock: ['Crouton puts one paw in the tuna. He looks you in the eye the entire time.', 'The casserole is, briefly, somebody\'s favorite.'], combo: ['You hold up the foil. Crouton does what he was always going to do.', 'Finally, somebody has seconds.'] },
    spare: ['You find it a spot on the bottom shelf and you write MARGIE on the list by the phone.', 'The casserole tucks its foil in. "Forty minutes," it says. "Whenever you\'re ready."'],
    notYet: 'It hasn\'t finished being offered.', beaten: ['The dish cracks. There\'s tuna on the ceiling.', '_She\'s going to want that back._'],
  },
  hand: {
    name: 'The Handshake', art: 'foe-hand', stage: 'main', fit: 0.92, level: 2, xp: 18, hp: 120, mood: 'rattled', music: 'battle',
    intro: ['A handshake is standing in the middle of Main Street. It\'s the size of a mailbox, and then some.', '"SORRY FOR YOUR," it says. It has been saying it all week. It can\'t find the end.'],
    attacks: ['sorries', 'squeeze', 'sorries+pulse'],
    taunts: ['SORRY FOR YOUR. SORRY FOR YOUR.', 'You\'re the man of the. The man of the.', 'If there\'s ANYTHING. Anything AT ALL. (There isn\'t.)', 'He\'s in a better. In a better.', 'So GROWN UP. Look how GROWN UP.'],
    calmTaunts: ['I never know how long to hold on.', 'What do people usually say?', 'You\'ve got a good grip. Sorry. That\'s not. Sorry.'],
    status: (b) => b.calm >= 100 ? 'It has let go. It doesn\'t know where to put itself. (SPARE)' : b.calm >= 60 ? 'The squeeze has turned into just holding on.' : b.calm >= 30 ? 'The glove is sweating. It\'s nervous.' : 'It pumps your arm up and down like it\'s trying to get water out of you.',
    acts: [
      check('THE HANDSHAKE. Firm. Damp. Means well with its entire body.', 'It\'s Rattled, because it doesn\'t know what comes next. Being Focused steadies it.'),
      { id: 'finish', label: 'Finish It', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 25, ease: true, text: by([['"Sorry for your..." it says.', '"Tuesday," you say. "Sorry for my Tuesday." It nods, hugely grateful.'], ['"If there\'s anything..." "There\'s a lot of dishes," you say.', 'It hadn\'t expected an answer. Nobody ever says one.'], ['"In a better..." "Sweater," you say. It laughs. It\'s mortified. You\'re not.']])(n) }) },
      { id: 'hold', label: 'Hold On', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', foe: n ? 'mellow' : undefined, calm: 25, text: by([['You don\'t pull away. You count to ten.', 'Around seven it stops shaking and is just a hand.'], ['Ten more. It\'s a little weird. It\'s fine.'], ['You\'ve shaken a hundred hands this week. This is the first one you\'ve held.']])(n) }) },
      { id: 'real', label: 'Let Go First', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 20, foe: n ? 'mellow' : 'neutral', text: by([['"I\'m fifteen," you say. "I\'m not the man of anything."', 'It opens its fingers all at once, like it\'s been caught.'], ['"You don\'t have to say it right. I don\'t think there\'s a right."'], ['You put your hands in your pockets. It looks for its pockets. It is all hand.']])(n) }) },
    ],
    cat: { bat: ['Crouton bats a cuff button until it comes off. It\'s his button now.', 'The grip loosens.'], knock: ['Crouton rubs his whole face on the thumb. The thumb was not prepared.', 'It goes up at the end, like a question.'], combo: ['You offer it a paw instead. Crouton allows one shake. One.', 'It holds the paw like it\'s made of glass.'] },
    spare: ['"Sorry," it says, and stops. That\'s the whole sentence. It turns out that was the end.', '"Thanks," you say. It waves with all of itself and goes to stand outside the bank.'],
    notYet: 'It won\'t let go. It doesn\'t know if it\'s allowed.', beaten: ['The glove falls flat in the road, empty.', '_It only wanted to know what to say._'],
  },
  weather: {
    name: 'The Extended Forecast', art: 'foe-weather', stage: 'studio', fit: 0.9, level: 3, xp: 18, hp: 126, mood: 'focused', music: 'battle',
    intro: ['A weatherman steps out from behind the map. He\'s cardboard all the way through.', '"TODAY: no change. TOMORROW: no change. SUNDAY..." He shuffles his papers. He shuffles them again.'],
    attacks: ['front', 'drizzle+pulse', 'front+drizzle'],
    taunts: ['A sixty percent chance of everybody being FINE.', 'Back to you. Back to YOU. Back to you?', 'Expect scattered relatives by evening.', 'SUNDAY will be brought to you by MONDAY.', 'I just read what they HAND me.'],
    calmTaunts: ['I looked out a window once.', 'He used to argue with me. Out loud. I liked that.', 'He carried a coat every time I said clear.'],
    status: (b) => b.calm >= 100 ? 'He has put his pointer down. He\'s looking at the real sky. (SPARE)' : b.calm >= 60 ? 'His smile has come unglued on one side.' : b.calm >= 30 ? 'He keeps glancing at the box marked SUNDAY.' : 'He points at a sun. It is not sunny.',
    acts: [
      check('THE EXTENDED FORECAST. Seven days, six of them filled in.', 'He\'s Focused, on anything except the last box. Mellow gets under that.'),
      { id: 'window', label: 'Look Outside', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', calm: 26, ease: true, text: by([['You point past the map. There\'s no studio there, just weather.', '"Oh," he says. _"It does that by itself?"_'], ['You both watch a cloud. It doesn\'t need presenting.'], ['It\'s raining a little. Neither of you mentions it.']])(n) }) },
      { id: 'sunday', label: 'Ask About Sunday', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 21, foe: n ? 'mellow' : 'neutral', text: by([['"What\'s Sunday going to be like?"', 'He opens his mouth. For the first time in his life there\'s no music under him.'], ['"Nobody\'ll tell me either," you say.'], ['"Bring a jacket," he says finally. "That\'s all I\'ve got. Bring a jacket."']])(n) }) },
      { id: 'fern', label: 'Read It To Him', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 24, focus: 8, text: by([['{sis} reads him the weather the way she reads it to her fern, slowly, so it won\'t be surprised.', 'He takes off his hat to listen. The hat was a cloud.'], ['"Sunday," {sis} reads. "Some of everything."', 'He writes it down.'], ['"And then Monday," says {sis}. "There\'s always a Monday, even when it\'s rude."']])(n) }) },
    ],
    cat: { bat: ['Crouton bats a paper lightning bolt off its string and eats a corner of it.', 'Visibility improves.'], knock: ['Crouton walks through the map. There is now a cat-shaped hole over the lake.', 'He\'s lost his place.'], combo: ['{sis} holds the umbrella. You hold {sis}. Crouton holds still, which is his part.', 'It stops raining in about a four-foot circle.'] },
    spare: ['He peels the blank card off SUNDAY and hands it to {sis}. "You do it," he says. "You\'ll be nicer."', 'She draws a small yellow umbrella and sticks it up.'],
    notYet: 'He isn\'t ready to go off script.', beaten: ['The cardboard folds. The map falls on top of it.', '{sis} picks up the card that says SUNDAY. _She doesn\'t say anything._'],
  },
  clock: {
    name: 'The Punch Clock', art: 'foe-clock', stage: 'works', fit: 0.9, level: 4, xp: 20, hp: 140, mood: 'focused', music: 'battle',
    intro: ['The clock from the gatehouse swings around on its post to look at you.', '"NUMBER ELEVEN," it says. "YOU DID NOT CLOCK OUT."'],
    attacks: ['punch', 'hands', 'hands+pulse'],
    taunts: ['THIRTY-ONE YEARS AND NEVER LATE. AND NOW THIS.', 'THE SHIFT ISN\'T OVER UNTIL EVERYBODY\'S COUNTED.', 'I AM ACCURATE TO THE MINUTE. ASK ANYONE. THERE IS NO ONE.', 'KACHUNK.', 'SOMEBODY\'S CARD IS STILL IN THE RACK.'],
    calmTaunts: ['they turned the lights off. nobody told me what time to stop.', 'he always said goodnight. to a clock.', 'is it... after eleven?'],
    status: (b) => b.calm >= 100 ? 'Its hands have come to rest. It\'s holding out the card. (SPARE)' : b.calm >= 60 ? 'You can hear the seconds now, one at a time.' : b.calm >= 30 ? 'It has stopped shouting the numbers.' : 'It ticks at you like it\'s keeping a list.',
    acts: [
      check('THE PUNCH CLOCK. Counted four hundred people in and out, twice a day. One card is still IN.', 'It\'s Focused to the bone. Mellow slows it down.'),
      { id: 'goodnight', label: 'Say Goodnight', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', calm: 25, ease: true, text: by([['"Goodnight," you say. To a clock.', 'The second hand stumbles. _Somebody else used to do that._'], ['"See you tomorrow," you say. It\'s what you say. It knows it isn\'t true.'], ['"Goodnight." You find you can say it a few times.']])(n) }) },
      { id: 'tag', label: 'Show The Tag', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: n ? 18 : 28, foe: n ? 'mellow' : 'neutral', text: by([['You hold up the brass tag. 11. It\'s worn smooth on one side, where a thumb goes.', '"THAT\'S THE ONE," says the clock. "THAT\'S... where is he?"'], ['It reads the number again. It isn\'t checking. It just likes to see it.']])(n) }) },
      { id: 'late', label: 'Be Late', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 21, foe: n ? 'mellow' : undefined, text: by([['"I didn\'t get here in time," you say. "Tuesday. I was at practice."', 'Every hand on the clock stops. _"NOBODY\'S CARD SAYS THAT,"_ it says.'], ['"Nobody told me it was a day where you had to hurry."'], ['You\'re late. It\'s late. The whole town\'s late. It\'s all right.']])(n) }) },
    ],
    cat: { bat: ['Crouton bats the pendulum. It\'s the best thing that has ever happened to him.', 'It is suddenly 4:15 and also Thursday.'], knock: ['Crouton sits on the lever. KACHUNK. KACHUNK. KACHUNK.', 'According to the record, he has worked nine shifts.'], combo: ['You hold the card. Crouton stamps it with a paw. It\'s official somewhere.', 'The clock says it has never seen neater work.'] },
    spare: ['You slide the card into the slot. KACHUNK. It says 11:00 PM, and under that, OUT.', '"Thank you," says the clock, at a normal volume. "I didn\'t like leaving it open."'],
    notYet: 'It isn\'t finished counting. It\'s one short.', beaten: ['The glass goes. The hands drop off, one after the other.', '_The card is still in the rack. It still says IN._'],
  },
  bus: {
    name: 'The Last Bus', art: 'foe-bus', stage: 'road', fit: 0.95, level: 5, xp: 34, hp: 190, mood: 'rattled', music: 'lastbus', boss: true, voice: 'driver', shape: 'pace', pace: [0.8, 1.1, 1.35],
    intro: ['The number 11 comes around the corner with every light on and nobody driving.', 'It isn\'t slowing down. _If it never stops, it never has to have been the last one._'],
    attacks: ['lanes', 'punch'],
    phases: [
      { attacks: ['lanes', 'punch'], moods: ['rattled', 'focused', 'rattled'] },
      { attacks: ['headlights', 'lanes+pulse', 'punch+sorries'], moods: ['focused', 'rattled', 'mellow'] },
      { attacks: ['lanes+headlights', 'rings+pulse', 'punch>lanes>headlights'], moods: ['mellow', 'rattled', 'focused'] },
    ],
    phaseText: [null, ['*NEXT STOP. NEXT STOP. NEXT STOP.*', 'The windows go by, and go by. There are people in every one of them, looking out.'], ['Somebody inside is humming. The engine drops down to listen.', '"i had a REGULAR," says the bus. *"i had one regular. i held the door for him in the rain."*']],
    mortalText: '*THIS SERVICE HAS BEEN. THIS SERVICE HAS BEEN.*', humText: 'he did that the whole way. every night. *he always got off before the end of it.*',
    dent: 'You swing. A headlight goes. It drives on, a little blinder.', after: 'The engine ticks as it cools.',
    taunts: ['NO STANDING PAST THE YELLOW LINE.', 'IF I STOP, THEN THAT WAS IT.', 'PLEASE HAVE YOUR EXACT FARE. PLEASE HAVE ANYTHING.', 'I CAN DO THIS ALL NIGHT. I CAN ONLY DO THIS ALL NIGHT.', 'WATCH YOUR STEP. WATCH IT GO.', 'EVERYBODY GETS OFF. EVERYBODY ALWAYS GETS OFF.'],
    calmTaunts: ['...is this you?', 'it\'s warm in here, at least.', 'forty years, and nobody ever asked where i go after.'],
    status: (b) => b.calm >= 100 ? 'Its foot is over the brake. It just needs somebody to say it\'s okay. (SPARE)' : b.phase === 2 ? 'It has slowed to a walk. You could keep up with it now.' : b.phase === 1 ? 'Faces in the windows. Its mood changes at every corner. Watch for it.' : 'It goes around the block and comes at you again.',
    acts: [
      { id: 'check', label: 'Check', sub: 'Look closer', run: (b) => ({ calm: 5, text: b.phase ? ['THE LAST BUS. It isn\'t running away from you.', 'Its mood shifts at every corner. Meet it with the feeling that settles it.'] : ['THE LAST BUS. Out of service in the spring. Nobody asked it.', 'It\'s Rattled. Focus steadies it, for now.'] }) },
      { id: 'cord', label: 'Pull The Cord', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 21, focus: 8, text: by([['You reach up and pull the cord. _Ding._', 'STOP REQUESTED. It\'s been a long time since anybody requested anything.'], ['_Ding._ The sign lights up again. The bus pretends not to notice. It noticed.'], ['_Ding._ You\'d know that sound anywhere. It\'s the sound of nearly home.']])(n) }) },
      { id: 'thank', label: 'Thank The Driver', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', calm: 22, text: by([['"Thanks," you say, the way you do, not really looking.', 'Then you look. _There\'s nobody in the seat._ "Thanks," you say again, to the bus.'], ['"Thanks for waiting that time it was raining."', 'You don\'t know if that was you. It might have been.'], ['"Thank you." It gets easier. It\'s a shame how late it gets easier.']])(n) }) },
      { id: 'run', label: 'Run Alongside', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 21, ease: true, text: by([['You run. You bang on the side with your hand. *"HEY! WAIT!"*', 'It\'s the loudest you\'ve been all week. It felt amazing. It felt awful.'], ['"I don\'t want it to be the last one either!"', 'The bus swerves, like someone wiping their eyes.'], ['You run out of breath. So does the bus.']])(n) }) },
      { id: 'tune', label: 'Hum The Tune', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', hum: true, calm: n ? 20 : 29, text: by([['You hum it, the way Pop did, so they\'d know it was you coming.', 'Down the whole length of the bus, the reading lights come on.'], ['You hum it again. It stops where it always stops.', '_The bus idles there with you, at the edge of it._']])(n) }) },
    ],
    cat: { bat: ['Crouton hooks a wiper blade and rides it back and forth twice. By choice.', 'The bus is having trouble seeing the point.'], knock: ['Crouton sits down in the exact middle of the road and washes a foot.', 'Nothing has ever braked so hard for so little cat.'], combo: ['You hold out an arm, like you\'re hailing it. Crouton holds up a paw. He\'s seen it done.', 'Two passengers. It has to at least consider it.'] },
    notYet: 'It can\'t stop yet. It\'s still going around.', stubborn: ['You swing at it. It\'s eleven tons of bus.', 'You can\'t knock a thing out of being over. You have to flag it down.'],
    async finale(b, { say, wait, sfx }) {
      await say('narrator', ['You stop running. You stand at the bus stop, like a person waiting for a bus.', 'Crouton sits down next to you, like a cat waiting for a bus.']); sfx('door'); await wait(0.6);
      await say('driver', ['*IF I OPEN THE DOORS...*', '_...then that\'s the last time i open the doors._']);
      await say('me', [':soft:Yeah.', ':sad:But everybody in there wants to go home.']); await wait(0.7);
      await say('driver', '...', '_would you ride it with me? just to the end._'); await say('me', ':soft:Yeah. Okay.');
      sfx('off'); b.setFoeMood('mellow'); b.clearing = true; while (b.clear < 1) await wait(0.03);
      await say('narrator', 'The doors fold open. It kneels down at the curb with a long, long sigh, the way buses do for old people and for you.');
    },
  },
};
