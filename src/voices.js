// What each foe is really saying, and what happens when you brush it off.
// cues: a line it says while it waits for you, and the act that answers it. Answer what it said and it feels heard.
// rush: the thing you'd say to get out of it. From Friday on these make it worse, and they're always tempting.
// breathe: what happens when you just stop for a second.
export const VOICES = {
  lamp: { day: 1, cues: [['It\'s so BRIGHT. Who keeps doing that? ...Is it me?', 'shade'], ['It\'s too quiet. I can hear myself buzz.', 'hum'], ['Say something. Anything. Something that isn\'t important.', 'joke']],
    breathe: 'You breathe out. The lamp tries it too. Its light goes in and out, once.' },
  basket: { day: 1, cues: [['None of them match. I\'ve looked and LOOKED.', 'sort'], ['There used to be a house. Do you want to hear about the house?', 'listen'], ['Everybody gets so serious when they see me.', 'joke']],
    breathe: 'You breathe. The basket creaks, in and out. It smells of clean towels.' },
  kettle: { day: 1, cues: [['It\'s too HOT. I can\'t think. I can\'t stop.', 'heat'], ['He\'ll be back. I\'ll just wait. On my own.', 'wait'], ['Nobody\'s made a joke in this kitchen since Tuesday.', 'joke']],
    breathe: 'You breathe out slowly, and it makes a little cloud. The kettle\'s impressed.' },
  chair: { day: 1, cues: [['I can\'t SEE what\'s wrong. It\'s behind me.', 'torch'], ['If I\'m not holding somebody up, what am I for?', 'sit'], ['Everyone else is fine. Is everyone else fine?', 'wobble']],
    breathe: 'You take a breath and lean on nothing. The chair watches how it\'s done.' },
  static: { day: 1, cues: [['tooloudtooloudtooloud', 'breathe'], ['nobody ever stays for the end.', 'listen'], ['WHO ARE YOU LOOKING FOR? WHO?', 'call']],
    breathe: 'You shut your eyes for a second. It\'s only noise. It\'s been only noise the whole time.' },

  casserole: { day: 2, cues: [['It\'s all right. You can say if you don\'t want me.', 'honest'], ['There\'s a name on my lid. Nobody\'s looked.', 'label'], ['Just a taste? She\'ll ask me. She\'ll ASK.', 'taste']],
    rush: { label: '"Looks great"', text: [['"Looks great," you say. "Thanks so much. You shouldn\'t have."', 'The foil tightens. It\'s heard that one six times today.'], ['"No, really. Great." It gets a little colder in the middle.']] },
    breathe: 'You lean on the counter and breathe. It smells of onions and somebody trying.' },
  hand: { day: 2, cues: [['I\'m so sorry for your. For your. YOUR.', 'finish'], ['Is this too long? When do I let go? Do I let go?', 'hold'], ['You\'ll have to be STRONG now. Man of the.', 'real']],
    rush: { label: '"I\'m fine"', text: [['"I\'m fine," you say. "Thanks. I\'m fine."', 'It grips harder. People only say that when they aren\'t.'], ['"Honestly, I\'m fine." It gets hold of your other hand as well.']] },
    breathe: 'You breathe out through your nose. The glove goes up and down, but slower.' },
  weather: { day: 2, cues: [['I\'ve never actually SEEN any weather.', 'window'], ['Let\'s not talk about Sunday. ...Did somebody say Sunday?', 'sunday'], ['Nobody reads it to ME. I do all the reading.', 'fern']],
    rush: { label: 'Change Channel', text: [['You reach for the dial. He\'s on that one, too, talking faster.', '{sis} looks at you. "He was in the _middle,_" she says.'], ['Every channel is him. He\'s started to sweat, which on cardboard is serious.']] },
    breathe: 'You and {sis} breathe in together. She does it louder. She\'s winning.' },
  clock: { day: 2, cues: [['EVERYBODY LEAVES. NOBODY SAYS ANYTHING. KACHUNK.', 'goodnight'], ['NUMBER. I NEED A NUMBER. I CAN\'T CLOSE WITHOUT A NUMBER.', 'tag'], ['YOU ARE LATE. DO YOU KNOW YOU\'RE LATE?', 'late']],
    rush: { label: 'Punch It Out', text: [['You shove any old card in the slot. KACHUNK. It spits it back.', '"THAT ISN\'T HIS," it says. "DON\'T DO THAT."'], ['KACHUNK. "THAT ISN\'T HIS EITHER."']] },
    breathe: 'You count a breath in and a breath out. It counts with you. It can\'t help it.' },
  bus: { day: 2, cues: [['NEXT STOP. IS THERE A NEXT STOP? DOES ANYBODY WANT ONE?', 'cord'], ['FORTY YEARS OF OPENING DOORS. NOT ONE WORD.', 'thank'], ['YOU CAN\'T KEEP UP. NOBODY KEEPS UP.', 'run']],
    rush: { label: '"You\'re Done"', text: [['"You\'re out of service," you tell it. "It says so on the sign."', 'Every light on it comes on at once. *"I KNOW WHAT IT SAYS."*'], ['"It\'s over," you say. It speeds up.']] },
    breathe: 'You stand still on the curb and breathe. It has to go all the way around the block to find you.' },

  talk: { day: 3, cues: [['And what do you want to BE? No, really, what?', 'answer'], ['I feel like I\'m just STANDING here.', 'job'], ['We go way back, him and me. Way back. Nobody\'s asked how.', 'ask']],
    rush: { label: '"Good, You?"', text: [['"Good, you?" "Good! You?" "Good!"', 'It\'s gone round twice before you can stop it. There are more balloons now.'], ['"Good, you?" It could do this till Monday.']] },
    breathe: 'You take one breath before you answer. It\'s astonished. It didn\'t know you could do that.',
    turn: { mood: 'focused', text: ['One of the balloons goes quiet, and the others all lean in to cover for it.', '"So!" they say, much faster. "SO! So, so, so!"'], attacks: ['chat+pulse', 'chat+pinch', 'pinch+chat'] } },
  book: { day: 3, cues: [['AM I THE ONLY ONE WHO FINDS THIS HARD? WHAT DID THE OTHERS PUT?', 'read'], ['FOUR INCHES IS PLENTY. IS IT? IT ISN\'T, IS IT.', 'write'], ['IF THERE\'S NO WORD FOR IT, SAY SO.', 'blank']],
    rush: { label: 'Write "Friend"', text: [['You write "friend", because it\'s short.', 'The book looks at it, and then at you. It turns the page so you can try again.'], ['"Friend," you write. "THAT MAKES TEN," says the book.']] },
    breathe: 'You put the pen down and breathe. The book doesn\'t write anything, either.',
    turn: { mood: 'rattled', text: ['The pen snaps. There\'s ink on both of you.', '"I\'VE GOT THREE HUNDRED NAMES," it says, "AND I DON\'T KNOW WHO ANY OF THEM _WERE._"'], attacks: ['ruled+ink', 'ink+pulse', 'ruled+ink'] } },
  rewind: { day: 3, cues: [['LISTEN. LISTEN TO HOW YOU SAID IT.', 'look'], ['THERE\'S A GAP. RIGHT AFTER. SOMETHING GOES IN THE GAP.', 'say'], ['YOU SHOULD HAVE KNOWN. WHY DIDN\'T YOU KNOW?', 'blame']],
    rush: { label: 'Fast-Forward', text: [['You lean on the arrow. Everything goes by in a squeak. The bag, the door, the bus.', 'It gets to the end, and there\'s no end. It winds itself all the way back.'], ['It squeaks. It winds back. You\'ve lost your place, and so has it.']] },
    breathe: 'You breathe. On the tape, between two clicks, somebody else breathes too.' },
  goodbye: { day: 4, cues: [['WELL. ...Well! WELL.', 'well'], ['It\'s just out here. By the car. In the dark. On its own.', 'walk'], ['You\'ll be glad of the peace! Won\'t you? Be glad?', 'stay']],
    rush: { label: '"Drive Safe"', text: [['"Okay, drive safe! Bye! Bye!" You\'ve got your hand on the door.', 'It takes its coat off. "You know, I _could_ stay for one more coffee."'], ['"Bye now!" It sits down.']] },
    breathe: 'You breathe out, and it hangs there in front of you. It\'s cold with the door open. Nobody shuts it.' },
  calls: { day: 4, cues: [['3:41. BZZZT. IT COULD HAVE BEEN ABOUT MILK.', 'count'], ['3:43. THAT\'S TWO. NOBODY RINGS TWICE ABOUT MILK.', 'ring'], ['3:44. WHERE WERE YOU? I WAS RIGHT HERE. WHERE WERE YOU?', 'where'], ['3:49. SHE LET IT GO ALL THE WAY TO THE BEEP.', 'ring'], ['3:52. I\'VE LOST COUNT. HAVE YOU LOST COUNT?', 'count'], ['3:52. AGAIN. YOU WERE LAUGHING. I COULD HEAR IT THROUGH THE DOOR.', 'where'], ['3:58. I THINK SHE WAS SITTING DOWN FOR THIS ONE.', 'ring'], ['4:01. HOW MANY IS THAT?', 'count'], ['4:06. YOUR BAG WAS ON TOP OF ME BY THEN.', 'where'], ['4:10. SHE ONLY LET IT RING ONCE.', 'ring'], ['4:15. THAT\'S THE ONE WITH THE MESSAGE. THAT\'S ALL OF THEM.', 'count']],
    rush: { label: 'Turn It Off', text: [['You hold the button down. The screen says _goodbye!_ with a little wave.', 'It comes straight back on. *BZZZT.* "FROM THE TOP," it says.'], ['It comes back on. It\'s got a full charge. It\'s had since Tuesday to charge.']] },
    breathe: 'You breathe. It smells like chlorine and somebody\'s old banana. The phone waits between rings.' },
  sign: { day: 4, cues: [['WHAT DOES IT SAY NOW? SOMEBODY TELL ME WHAT I SAY.', 'read'], ['THE LADDER\'S SHAKING. IS THAT ME? IS THAT THE LADDER?', 'ladder'], ['NOBODY EVEN COMPLAINED. THEY JUST BROUGHT LAWN CHAIRS.', 'mad']],
    rush: { label: '"It\'s Just A Sign"', text: [['"It\'s just a sign," you say.', 'Four hundred bulbs turn round and look at you.'], ['"It\'s only letters." A letter lands quite near your foot.']] },
    breathe: 'You breathe in. It\'s lake, and diesel, and somebody\'s coffee. Everybody\'s breath goes up in the light.' },
  low: { day: 4, breathe: 'You breathe. It breathes. You can hear the clock.' },
  sock: { day: 1, breathe: 'You breathe. The sock waits politely.' },
};
/** How much each day asks of you. calm: what an act is worth. again: what it's worth the 2nd and 3rd time running. */
export const DAYS = {
  1: { calm: 0.9, again: [1, 0.75, 0.55], speed: 0.88, density: 0.9, hurt: 1, focus: 1, tell: 0.5 },
  2: { calm: 0.6, again: [1, 0.65, 0.35], speed: 1.1, density: 1.15, hurt: 1.25, focus: 0.75, tell: 0.45 },
  4: { calm: 0.5, again: [1, 0.65, 0.35], speed: 1.12, density: 1.2, hurt: 1.3, focus: 0.75, tell: 0.44 },
  3: { calm: 0.47, again: [1, 0.6, 0.25], speed: 1.22, density: 1.3, hurt: 1.45, focus: 0.62, tell: 0.4 },
};
/** What's particular to one foe, on top of its day. Bosses take longer to talk round. */
const OWN = {
  lamp: { density: 0.92, speed: 0.95 }, basket: { density: 0.95 }, kettle: { speed: 1.05 }, chair: { speed: 1.08, density: 1.1 }, static: { calm: 0.72, speed: 1.12, density: 1.25, hurt: 1.15 },
  casserole: { density: 0.85, speed: 0.95 }, hand: { speed: 1.15, density: 1.6 }, weather: { density: 1.1 }, clock: { speed: 1.1, density: 1.25 }, bus: { calm: 0.7, speed: 1.12, density: 1.4, hurt: 1.3 },
  talk: { density: 1.15, hurt: 1.15 }, book: { density: 0.92, hurt: 1.15 }, rewind: { calm: 0.74, speed: 1.12, density: 1.4, hurt: 1.34 },
  goodbye: { density: 1.1 }, calls: { calm: 0.86, again: [1, 1, 1], density: 1.1 }, sign: { calm: 0.46, speed: 1.05, density: 1.25, hurt: 1.2 }, low: { density: 0.7 },
};
/** The numbers for one foe: its day, and then itself. */
export function paceOf(id, day = 1) { const d = { ...DAYS[day] || DAYS[1] }; for (const [k, v] of Object.entries(OWN[id] || {})) d[k] = Array.isArray(v) ? v : d[k] * v; return d; }
