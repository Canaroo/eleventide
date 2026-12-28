# The refinement pass (version 5)

What was getting in the way, what changed, and how to check it. Spoilers for how fights work, not for the story.

## What the audit found

**Finding things and getting around**
- Every nearby object wore the same small badge, so a mailbox, a neighbor and a doorway all looked alike.
- "Look twice" was the most rewarding thing in the game and nothing on the page said so while you were reading.
- Tapping a far spot gave a ripple that vanished before you'd set off.
- Ways out weren't marked. The edge of a street looked like the edge of the drawing.

**Menus**
- FIGHT, SPARE, ACT, ITEM and CAT were drawings you had to know to tap. Nothing labeled them as choices of equal weight.
- Calm was a thin line with no number and no marks, so a boss changing its behavior came as a surprise.
- The bag mixed food in with settings, and didn't say what day it was or what you'd been doing.

**Difficulty** (measured with simulated players, see below)
- Every foe on every day was beaten on the first try by all three simulated players, in four or five turns.
- It was upside down: Thursday's attacks landed more often than Saturday's, and an average player finished the hardest boss with 90% of their HP.
- Which act you picked barely mattered. Nothing a foe said helped you choose.
- After a knock-out you sat through two lines and the whole introduction again.

## What changed

**In the world.** A glint for things, an eye for look twice, a bubble for people, an arrow for doors and a paw for Crouton, only when you're close. The nearest thing wobbles slightly. A ring stays on the ground until you reach it. Stand still near a way out and it warms up, with a few steps pointing there. A folded page corner means there's more to come back for; a check or a star means there isn't.

**In battle.** Five labeled paper cards with their own shapes, at least 48 px tall. SPARE is the widest, fills up with Calm, and pulses at 100. FIGHT still works, but stands apart. Hold a card to read what it does, slide off to change your mind. The Calm bar has a number, and marks where the foe will change.
- **Listening.** Each foe says something before your turn. The act that answers it counts for 40% more. Check makes the right card glow.
- **BREATHE.** +15 Focus, +6 HP, and the next attack is pointed out for longer.
- **Close calls.** A near miss chimes, gives Focus and adds 1 Calm, up to 6 a turn.
- **Rushing.** From Friday on, each foe has a "get it over with" act, and it loses Calm.
- **Warnings.** Everything that comes in from the edge is marked for 0.4 seconds or so first. A test fails if any warning drops below a third of a second at top speed.
- **Getting up again.** Straight back in after a loss, from the stage you'd reached, with full HP and a new tip each time.

**The journal.** Tap the hero. Day, place, a nudge, HP, what you've kept, then snacks, phone, sketchbook, notes and settings (now with text speed). Nothing is drawn over the world.

**The days.** Look at the same thing in the house on two, three or four days and he notices he's doing it. Crouton has places he purrs, waits, or plays with nobody. His sister has new things to say on Friday, Saturday and Sunday. Leaves build up from Thursday to Saturday, and somebody has raked by Sunday. When everything small has been noticed, soft bells join the music, but they never play the end of the tune.

## How hard it is now

`node tests/lab/lab.mjs` plays every fight with three pretend players: new, average and sharp. They see late, miss a little, and can only watch a few things at once. They are not people, so treat the numbers as a comparison, not a promise.

| Fight | New | Average | Sharp |
| --- | --- | --- | --- |
| Every fight, before | 100% | 100% | 100% |
| Thursday's ordinary foes | 100% | 100% | 100% |
| Thursday's boss, the Static | 94% | 100% | 100% |
| Friday's ordinary foes | 100% | 100% | 100% |
| Friday's boss, the Last Bus | 14% | 97% | 100% |
| Saturday, the Small Talk | 75% | 97% | 100% |
| Saturday, the Guest Book | 94% | 100% | 100% |
| Saturday's boss, the Rewind | 3% | 47% | 100% |

These are first-try wins, from 36 fights each. On the Rewind a new player loses about three times before winning, and an average one 0.6 times. From the second knock-out on, a foe eases off by 8% each time, up to three times, and nothing on screen says so.

In Cozy mode a new player won all five of the hardest fights first time (20 tries each).

The numbers for each day, and for each foe on top of it, are at the bottom of `src/voices.js`.

## Version 7

Same tool, first-try wins, 36 or more fights each. "By force" is a player who has fought everyone all week.

| Fight | New player | Average | Sharp |
| --- | --- | --- | --- |
| The Last Bus (now needs you to stand in the light) | 27 to 35% | 73 to 75% | 100% |
| The Small Talk | 50 to 60% | 100% | 100% |
| The Guest Book | 95% | 100% | 100% |
| The Rewind (now takes your words) | 0% | 35 to 55% | 95 to 100% |
| The Long Goodbye | 95% | 100% | 100% |
| The Missed Calls | 100% | 100% | 100% |
| The Sign | 97% | 100% | 100% |
| The Sign, by force all week | 94% | 94% | 100% |

A new player loses to the Rewind about 2.8 times before winning. That's meant: the tape is supposed to come round again, and it eases off each time.

## Version 8

A full audit asked two questions: is the fight the same thing as the story, and does anything keep score that shouldn't? This is what changed. Where it disagrees with the notes above, this is right.

**Fights**
- **Listening is the strategy.** The act that answers what a foe just said is worth 1.55 times its Calm, every time. Anything else is worth 0.55, and less each time you repeat it. The mood chart still nudges the number, and no more than that.
- **FIGHT doesn't solve the big ones.** Swinging at a boss makes its next attack weaker, but it stops talking to you for a turn and never calms down. Three swings or more, and that's how the meeting is remembered.
- **Gone:** deeper moods, Calm from close calls, XP, levels from winning, skipping foes, win music, the Calm number, and choosing Crouton's follow-up. He joins in by himself.
- **One big card.** ACT runs across the page. At 100 Calm, SPARE takes over the row underneath.
- **The Sign has no HP to lose.** You're catching letters.
- After a second knock-out a foe eases off by 8% each time, up to five times now. If you've been hitting a big one, Crouton says what's wrong with that.
- Moods and Calm each have a sound now. Being hit is a thud. The win is silent.

**The story**
- The night starts on a made bed. The names are asked for inside it: what you shout up the stairs, and what's on your key tag.
- Lines that explained the scene are gone, and so are a lot of last lines in italics.
- After the shouting on Saturday there's no music for ten seconds.
- Only six pictures are rubbed in by hand: the sea, the knot, the hum, the last one in, the porch light, and the last page of the fourth ending.
- End pages keep one thing and count nothing. The counts are in the journal.

**The page**
- Three marks: a star, a glint, a check.
- What you could say on a walk fades as the moment goes, and saying nothing gets a look.
- You can't open the journal by accident while walking.
- 60 frames a second at most, 30 on still pages. If a phone struggles the drawing softens, and it goes back when the phone recovers.

**How hard it is now** (`RUNS=30 node tests/lab/lab.mjs`, first-try wins)

| Fight | New player | Average | Sharp |
| --- | --- | --- | --- |
| Thursday, all five | 93 to 100% | 100% | 100% |
| Friday's ordinary foes | 90 to 100% | 100% | 100% |
| The Last Bus | 43% | 73% | 100% |
| The Small Talk | 90% | 100% | 100% |
| The Guest Book | 90% | 100% | 100% |
| The Rewind | 33% | 100% | 100% |
| Monday, all three | 100% | 100% | 100% |

`PLAY=same` always presses the same card and `PLAY=random` presses anything, to check that listening pays.
