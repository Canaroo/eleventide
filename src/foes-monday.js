// Monday's foes, and one very small one on Tuesday night. Same shape as the ones in enemies.js.
const by = (list) => (n) => list[Math.min(n, list.length - 1)];
const check = (...text) => ({ id: 'check', label: 'Check', sub: 'Look closer', run: () => ({ text, calm: 6 }) });
/** Somebody from earlier in the week turns up. `fight` is how they come if you were rough with them: further off, but they come. */
const guest = (who, turn, mercy, fight, fx = {}, o = {}) => ({ who, turn, ...o, lines: [mercy, fight], run: (was) => was === 'fight' ? { text: fight, calm: fx.calm ? Math.ceil(fx.calm / 2) : 0 } : { text: mercy, ...fx } });

export const GUESTS = {
  clock: [guest('kettle', 3, ['Somewhere behind the gatehouse, a kettle goes. It\'s a small, polite whistle, caught just in time.', '"BREAK," says the clock, before it can stop itself. It has never once skipped a break.'], ['There\'s a smell of something boiled dry. An old kettle is sitting by the gatehouse, not looking at you.', 'It doesn\'t whistle. It just sits there where the clock can see it.'], { calm: 9, ease: true })],
  weather: [guest('static', 3, ['A small television in the corner comes on by itself. It\'s showing him, showing the weather, a second late.', '_"i watch this,"_ it says. _"i always watch this."_ He straightens his tie.'], ['A small television comes on in the corner. It keeps its sound down.'], { calm: 10 })],
  talk: [guest('casserole', 3, ['The Seventh Casserole comes in from the kitchen, already warm, with four spoons.', 'You can\'t talk with your mouth full. _That\'s what it\'s FOR._ You have some too.'], ['The Seventh Casserole is in the doorway. There\'s blue tape all round its dish.', '"I\'m still good," it says, to nobody in particular. Somebody takes a spoon.'], { calm: 9, heal: 14 })],
  book: [guest('hand', 3, ['The Handshake has come in, sideways, wiping its feet. It picks up the pen like a baby bird.', 'NAME: _Sorry._ TOWN: _Sorry._ It signs all the way through to the end, and looks very pleased.'], ['The Handshake is in line behind you. It leaves a gap.', 'It holds the page flat for you. It doesn\'t say anything about Friday.'], { calm: 9, ease: true })],
  rewind: [{ who: 'static', turn: 4, lines: [], run: (was, b) => { const w = [...b.mute][0]; if (w) b.mute.delete(w); const label = w && b.def.acts.find((a) => a.id === w).label; return { calm: 8, focus: 15, text: ['On the shelf behind it, a very small television clicks on. All it\'s got is snow.', '_"i know this one,"_ says the static. _"he stops humming when you find your shoes. i heard it through the wall."_', ...(label ? [`One of your words comes back. _${label}._`] : [])] }; } }],
};

export const MONDAY_FOES = {
  goodbye: {
    name: 'The Long Goodbye', art: 'foe-goodbye', stage: 'main', level: 5, xp: 22, hp: 170, mood: 'mellow', music: 'battle',
    intro: ['It\'s been standing at the front door with its coat on for forty minutes.', '"Well," it says, and slaps both its knees. It doesn\'t go anywhere.'],
    attacks: ['keys', 'lids', 'keys+pulse'],
    taunts: ['WELL. I suppose I SHOULD.', 'We\'ll have to do this again! Not THIS. You know.', 'Watch for deer. Watch for DEER.', 'Did I give you your Tupperware? Did you give me MINE?', 'No, no, don\'t come out! It\'s COLD! ...Are you coming out?'],
    calmTaunts: ['It\'s six hours. There\'s nobody in the car.', 'If I go, then it was the last thing. We were all here for the last thing.', 'I liked it when it was loud.'],
    status: (b) => b.calm >= 100 ? 'It has its keys in its hand. They were there the whole time. (SPARE)' : b.back ? 'It\'s back. It only came back for one thing.' : 'One foot is on the porch and one foot is on the rug.',
    returns: [
      { at: 34, less: 12, mood: 'rattled', text: ['It gets as far as the bottom step. The door shuts.', 'The door opens. "My GLASSES!" They\'re on its head.'] },
      { at: 60, less: 14, mood: 'focused', text: ['You hear the car start. You hear the car stop.', '"I couldn\'t remember if I hugged your mother." It hugs your mother. She\'s been hugged twice already.'] },
      { at: 86, less: 16, mood: 'mellow', text: ['It\'s gone. It\'s really gone this time. You put a hand on the lock.', 'There\'s a knock. "I didn\'t forget anything," it says. "I just came back."'] },
    ],
    acts: [
      check('THE LONG GOODBYE. Has said "well" eleven times. Will say it again.', 'It\'s Mellow. A bit of Rattled honesty gets the coat buttoned. You can\'t rush it. People have tried.'),
      { id: 'well', label: '"Well."', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 24, ease: true, text: by([['"Well," you say. You slap your knees. You\'ve seen it done.', 'It looks at you with enormous respect.'], ['"Welp." It\'s a different word. It means business.'], ['You say it in Dad\'s voice. You didn\'t mean to. It stands up straighter.']])(n) }) },
      { id: 'walk', label: 'Walk It Out', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', foe: n ? 'mellow' : undefined, calm: 25, text: by([['You walk it down the path. You\'re in your socks. That\'s how it\'s done.', 'You both stand by the car and look at the car.'], ['You carry its bag. It weighs nothing. It\'s got one nightgown and half a cake in it.'], ['You knock twice on the roof. You don\'t know why that\'s a thing. It\'s a thing.']])(n) }) },
      { id: 'stay', label: 'Say The Real One', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 22, foe: n ? 'neutral' : undefined, text: by([['"I kind of hated having everybody here," you say, "and I don\'t want you to go."', '"Oh, honey," it says. "That\'s just what a house full of people _is._"'], ['"It\'s going to be really quiet." "You\'ll hate it," it says. "And then you\'ll hate it a bit less."'], ['You don\'t say anything. You just don\'t let go of the bag.']])(n) }) },
    ],
    guests: [guest('hand', 3, ['The Handshake has walked over from the bank to help. It takes one of the bags.', '"SORRY," it says, and opens the car door. It\'s found out it\'s very good at doors.'], ['The Handshake is out on the sidewalk. It didn\'t want to come up the path.', 'It holds the car door open from as far away as it can reach.'], { calm: 9, ease: true })],
    cat: { bat: ['Crouton bats the car keys under the radiator. There was a one in two chance of this helping.', 'It\'s too busy looking to say anything else.'], knock: ['Crouton lies down in the open suitcase, on the good cardigan.', 'Now _nobody\'s_ sure who\'s leaving.'], combo: ['You hold up Crouton\'s paw and wave it. He goes along with it. He has his limits, and this is one inch inside them.', 'It waves back. Somebody has to stop first. It isn\'t the cat.'] },
    spare: ['It gets in the car. It winds the window down. It winds the window up. It drives off at four miles an hour.', 'You both wave until the corner. Then for a bit longer, in case.'],
    notYet: '"Well," it says. It isn\'t the last one. You can tell by now.', beaten: ['You shut the door. It stands on the step for a while, with its coat on.', 'Then there\'s a car, and then there isn\'t.'],
  },
  calls: {
    name: 'The Missed Calls', art: 'foe-calls', stage: 'pool', level: 5, xp: 24, hp: 170, mood: 'rattled', music: 'battle',
    intro: ['Your phone climbs out of the locker by itself. It\'s much too big. It\'s been in there since Tuesday.', '*BZZZT. BZZZT.* "ELEVEN," it says. "I\'VE BEEN SAVING THEM."'],
    attacks: ['pulse', 'ringing', 'ringing+pulse'],
    taunts: ['BZZZT.', 'YOU WERE IN THE FAST LANE. I COULD HEAR YOU KICKING.', 'I RANG AS HARD AS I COULD. I FELL OFF THE SHELF.', 'IT SAID "MOM". IT SAID "MOM" ELEVEN TIMES.', 'SOMEBODY SHUT THE LOCKER ON ME.'],
    calmTaunts: ['i only had the one job.', 'i was in your left shoe. it was nice in there.', 'there\'s a message. i never played it. i didn\'t think i should.'],
    status: (b) => b.calm >= 100 ? 'That was the last one. It isn\'t buzzing. (SPARE)' : `Call ${Math.min(11, 1 + Math.floor(b.calm / 9.1))} of 11. It's going to do them in order.`,
    acts: [
      check('THE MISSED CALLS. Eleven, in order, starting at 3:41. It wants somebody to go through them with it.', 'It\'s Rattled. Being Focused steadies it. Nothing gets old here: every one is a different call.'),
      { id: 'count', label: 'Count It', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 23, focus: 6, text: by([['"One," you say. You put a finger up. "That\'s one."', 'It wasn\'t expecting you to do it _with_ it.'], ['"That\'s the one where I was tying my cap."'], ['"That\'s the one where Coach was yelling about elbows."'], ['You\'ve run out of fingers. You use one of Crouton\'s feet.']])(n) }) },
      { id: 'ring', label: 'Let It Ring', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', foe: n ? 'mellow' : undefined, calm: 23, text: by([['You sit down on the bench and let it ring, all the way to the end.', 'It\'s only six rings. You\'d thought it would be longer.'], ['It rings. You listen to it. Water drips off something.'], ['It rings. You find you know the tune. You picked it. In September.'], ['It rings, and it stops, and you\'re both still there.']])(n) }) },
      { id: 'where', label: 'Say Where You Were', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 23, foe: n ? undefined : 'neutral', text: by([['*"I was SWIMMING!"* It bounces off all four walls. *swimming. swimming.*', '"It was four o\'clock on a Tuesday! I was where I was _supposed to be!_"'], ['"I got my best time. I got my best time, and I came in and I was _happy._"'], ['"Marcus was doing his walrus. I was laughing."'], ['"I didn\'t check. You don\'t check. Nobody checks."']])(n) }) },
    ],
    guests: [guest('talk', 3, ['The Small Talk puts its head round the door. "And how\'s the WATER?" it says. Then it stops.', '"No. Sorry. I\'m practicing. How _are_ you?" It sits down on the bench, and it waits for the answer.'], ['There\'s one small balloon by the door. It isn\'t saying anything. It\'s learned that.', 'It holds up your towel.'], { calm: 9, heal: 10 })],
    cat: { bat: ['Crouton gives it one bat, on SILENT. It takes him four goes.', 'It buzzes softer after that. It\'s embarrassed.'], knock: ['Crouton pushes it off the bench. It\'s used to that.', 'It rings from the floor, a bit more thoughtfully.'], combo: ['You turn it over so it\'s face down. Crouton sits on it. It buzzes. He considers it a feature.', 'That\'s two of them purring.'] },
    spare: ['The screen goes dark, and it\'s just your phone. It\'s got a crack in the corner from falling off the shelf.', '_1 new message,_ it says.'],
    notYet: 'It hasn\'t got to the end yet. It\'d like to get to the end.', beaten: ['The glass goes white. It buzzes once more, on the tiles, and stops.', '_1 new message,_ it says, through the cracks.'],
  },
  sign: {
    name: 'The Sign', art: 'foe-sign', stage: 'sky', fit: 0.88, dx: 9, clear: true, level: 6, xp: 44, hp: 210, mood: 'focused', music: 'sign', boss: true, voice: 'sign', shape: 'sign',
    look: (b) => b.clearing ? 'clear' : String(b.phase),
    intro: ['Wayne reaches up for the first bolt. Every bulb on the sign comes on at once.', 'There hasn\'t been any power up there since 1991.', '*"I AM SIXTY FEET WIDE,"* says the sign. *"HOW WILL ANYBODY FIND YOU?"*'],
    attacks: ['letters', 'bulbs'],
    phases: [
      { attacks: ['letters', 'bulbs'], moods: ['focused', 'rattled', 'focused'] },
      { attacks: ['letters+pulse', 'cables', 'bulbs+letters'], moods: ['rattled', 'mellow', 'focused'] },
      { attacks: ['bulbs+pulse', 'cables+letters', 'letters>bulbs>cables'], moods: ['mellow', 'rattled', 'focused'] },
    ],
    phaseText: [null, ['The first letters come down on ropes. The Eds take the weight. Everybody says "easy" at the same time.', '*"THAT\'S NOT MY NAME ANY MORE. WHAT DOES IT SAY? I CAN\'T SEE IT FROM UP HERE."*'], ['More of it goes. There are only two letters left alight, right in the middle.', '*"I USED TO BE THREE WORDS,"* says the sign.']],
    mortalText: 'You read it out. You have to shout. "It says _WE MET,_" you shout.', humText: 'a man used to come up for my bulbs. *he did the W last, so he could look at the lake.* he hummed that.',
    taunts: ['I CAN BE SEEN FROM CANADA. ON A GOOD NIGHT. BY A TALL CANADIAN.', 'IF THEY CAN\'T SEE ME, THEY\'LL DRIVE STRAIGHT PAST.', 'WHO TOLD YOU I WAS A HAZARD? WAS IT THE LADDER?', 'I HAVE ONLY LOST FOUR BULBS SINCE SPRING. WHO\'S COUNTING? WHO\'S COUNTING THEM NOW?', 'EVERYBODY PROPOSED UNDER ME. NOBODY SAID "UNDER THE BANK".'],
    calmTaunts: ['...is it a nice day? down there?', 'you\'re all looking up. nobody\'s looked up in ages.', 'where do letters go?'],
    status: (b) => b.calm >= 100 ? 'It has turned itself down to a glow. It\'s looking for a way to say it. (SPARE)' : b.phase === 2 ? 'WE, says the sign. That\'s all it says.' : b.phase === 1 ? 'It keeps trying to read itself in the lake.' : 'It\'s so bright you can see the bones in your hand.',
    acts: [
      { id: 'check', label: 'Check', sub: 'Look closer', run: (b) => ({ calm: 5, text: b.phase ? ['THE SIGN. Getting shorter. It\'s started to say things it never got to say.', 'Its mood keeps moving. There are people here. You aren\'t doing this on your own.'] : ['THE SIGN. Twenty letters, eleven feet tall. Told four thousand people a day where they were.', 'It\'s Focused on not falling. Mellow helps it down.'] }) },
      { id: 'ladder', label: 'Hold The Ladder', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', calm: 21, ease: true, text: by([['You lean your whole weight on the ladder. Up top, Wayne says, "Thank you, that\'s much better."', 'It\'s mostly a thing you do so somebody can feel you doing it.'], ['You hold the ladder. Somebody comes and holds the other side.'], ['You hold it. You could hold it all day.']])(n) }) },
      { id: 'read', label: 'Read It Out', sub: 'You: Focused', run: (b, n) => ({ me: 'focused', calm: 21, focus: 8, text: by([['"*WICKETT!*" you shout up at it. "It still says Wickett!"', '"OH, GOOD," it says. "OH, THANK GOODNESS."'], ['You tell it which way round it is. You tell it it\'s straight. It was worried about being straight.'], ['You read it the bits it can\'t see. "There\'s a bird\'s nest in your C."']])(n) }) },
      { id: 'mad', label: '"I Hate This Too"', sub: 'You: Rattled', run: (b, n) => ({ me: 'rattled', calm: 21, text: by([['*"I DON\'T WANT THEM TO TAKE YOU DOWN EITHER!"*', 'The whole crowd goes quiet. Then Pim shouts, *"ME NEITHER!"* and it goes round everybody.'], ['"It\'s STUPID! You\'re the only good thing you can see from the bus!"'], ['You kick the scaffolding. It hurts your foot. The sign says "OW" for you.']])(n) }) },
      { id: 'tune', label: 'Hum The Tune', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', hum: true, calm: n ? 19 : 27, text: by([['You hum it, up into the lights. Somebody behind you joins in. Then somebody else.', 'It turns out half the town\'s been walking round with it stuck in their heads for forty years.'], ['You hum it again. The bulbs come and go with it, a few at a time.']])(n) }) },
    ],
    guests: [
      guest('lamp', 2, ['The streetlamp from Alder Street has come down the hill on its one foot. It\'s wide awake.', '"I can do nights," it tells the sign. "I\'m _really_ good at nights."'], ['There\'s a dark streetlamp at the back of the crowd. It\'s come all this way with no bulb in.', '"Sorry about your light," you call over. It thinks about it. It leans in a bit.'], { calm: 7 }),
      guest('basket', 3, ['The laundry basket runs along underneath with its handles out, in case.', 'It catches a comma. There wasn\'t a comma. It\'s very proud of it.'], ['The laundry basket\'s here, with its handle tied on with string. It catches a bolt.', '"Sorry about the wicker," you say. It shuffles up. There\'s room.'], { calm: 7, ease: true }),
      guest('hand', 4, ['The Handshake takes the rope from the Eds, wraps itself round it once, and holds on.', 'Holding on is the thing it does best.'], ['The Handshake has got hold of the very end of the rope. "Sorry," you say to it.', '"SORRY," it says. It comes one step closer.'], { calm: 7, ease: true }),
      guest('casserole', 5, ['Margie\'s brought the Seventh Casserole, and forty forks.', '"Forty minutes at 350," it tells the sign. "You just have to wait till you\'re done."'], ['The Seventh Casserole\'s on the hood of a car, in a dish that\'s been glued.', 'You take a fork, and you say it\'s good, because it is.'], { calm: 5, heal: 18 }),
      guest('clock', 6, ['The Punch Clock looks up at the sign from the gatehouse. They\'ve known each other a long time.', '"FOUR O\'CLOCK," it says, quite gently. "THAT\'S YOU DONE. YOU\'RE DONE, OLD FRIEND."'], ['The Punch Clock hasn\'t got any hands. It says the time anyway, from memory.', '"FOUR O\'CLOCK. OUT YOU COME."'], { calm: 8 }),
      guest('bus', 7, ['The number 11 is parked across the end of the dock, with its doors open and its heater on.', '_"i was the last one, too,"_ it tells the sign. _"it\'s not as bad as you think. you get to look at things."_'], ['The number 11 is parked across the end of the dock with its lights off.'], { calm: 8, focus: 15 }),
    ],
    cat: { bat: ['Crouton bats a dangling wire. All the vowels go out.', 'It says WCKTT for a while. It sounds like him.'], knock: ['Crouton climbs up as far as the C, and sits in it. It\'s the right shape.', 'Nobody can do anything until he\'s finished. It\'s a very peaceful minute.'], combo: ['You hold the rope. Crouton holds the end of the rope. It isn\'t clear who is helping.', 'The next letter comes down like it weighs nothing.'] },
    notYet: 'It isn\'t ready. It wants to know who\'s going to say where you are.', stubborn: ['You swing at it. It\'s sixty feet of steel. The flashlight says _tink._', 'It was always coming down today. You can only help with how.'],
    dent: '_Tink._ A bulb goes, a long way up. It gets a little darker by the lake.', after: 'The lake\'s just a lake. You can see right across it.',
    async finale(b, { say, wait, sfx, humTune }) {
      await say('sign', ['*IF YOU TURN ME OFF...*', '_...how will anybody know they\'re home?_']); await wait(0.5);
      await say('narrator', 'Everybody looks at everybody else. Nobody\'s got a good answer. Then Mr. Pruitt gets up off his chair, and it takes him a while.');
      await say('pruitt', ':soft:Same as always, I guess. Somebody\'ll be up.'); await wait(0.6);
      await say('sign', ['...', '_oh. that\'s right. i can see the kitchens from here._']); await say('sign', '_would the kid do it? he\'s tall enough now._');
      await say('narrator', 'There\'s a switch on the leg of it, in a gray box. Somebody\'s put a strip of neat blue tape across the box, to keep the rain out.'); await say('narrator', 'You peel it back. You put your thumb where a thumb goes.'); await wait(0.5);
      sfx('off'); humTune('him', 5); b.setFoeMood('mellow'); b.clearing = true; while (b.clear < 1) await wait(0.03); await wait(1.2);
    },
  },
  low: {
    name: 'The Static, Turned Down', art: 'foe-static', stage: 'home', fit: 0.55, level: 1, xp: 5, hp: 60, mood: 'mellow', music: 'battle', minor: true,
    intro: ['The television\'s off. You unplugged it yourself. There\'s one very small bit of snow in the corner of the screen.', '_"it\'s only me,"_ it says. _"i was checking if it was quiet."_'],
    attacks: ['whisper'], taunts: ['_...is it quiet?_', '_i\'ll be quick._', '_you\'ve all got so good at going to bed._'], calmTaunts: ['_oh. there\'s the fridge. i like the fridge._'],
    status: (b) => b.calm >= 100 ? 'It\'s down to one dot. (SPARE)' : 'It hisses, about as loud as a shell.',
    acts: [
      { id: 'check', label: 'Check', sub: 'Look closer', run: () => ({ calm: 10, text: ['THE STATIC, TURNED DOWN. It isn\'t a boss any more. It didn\'t like the hours.'] }) },
      { id: 'sit', label: 'Sit With It', sub: 'You: Mellow', run: () => ({ me: 'mellow', calm: 55, text: ['You sit on the rug, close, the way {sis} does. You can hear the clock, and the pipes, and somebody turning over upstairs.', '_"it isn\'t, is it,"_ says the static. _"it isn\'t quiet at all."_'] }) },
      { id: 'tune', label: 'Hum It The End', sub: 'You: Mellow', run: (b, n) => ({ me: 'mellow', hum: !n, calm: 60, text: n ? ['You hum it the end again. It asked.'] : ['You hum it the last bit. It only ever got as far as the wall.', '_"OH,"_ says the static. _"it goes ^down.^ i\'d been going up."_'] }) },
    ],
    cat: { bat: ['Crouton puts one paw on the dot. It moves. This could go on all night.'], knock: ['Crouton lies down on top of the set, with his tail over the screen.'], combo: ['You and Crouton sit on either side of it, like bookends.'] },
    spare: ['The dot gets smaller, the way they used to. You both watch it go.', '_"night,"_ it says.'], notYet: '_"in a minute,"_ it says.', beaten: ['The dot goes out. The set ticks as it cools.'],
  },
};
