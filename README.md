# Eleventide

A story RPG drawn in colored pencil, about a fifteen-year-old you name yourself, a cat, a street that won't settle down, and the person who always left the light on. The whole story, in four days: Thursday night (four endings), Friday (three evenings to choose from), Saturday, and Sunday through to the Tuesday after. Plain HTML canvas and JavaScript modules: no build step, no dependencies.

## Run it

    npm start          # then open http://localhost:8080

It's made for a phone and played entirely by touch, with no buttons on screen:

- Drag anywhere to walk, or tap a spot to go there. Tap people and things to talk or look.
- Marks over things: a gold star moves the story on, a glint is something you haven't heard yet, and a gray check is finished.
- Tap Crouton to pet him. Tap yourself for the journal: the day, what you've kept, snacks, phone, notes and settings.
- In battle, read what the foe says, then ACT and answer it. CAT, ITEM and BREATHE help. At 100 Calm, SPARE takes over the bottom row. FIGHT is a paper tag off to the side, and the big foes can't be beaten that way. Hold a card to see what it does. Tap the picture to back out.
- While dodging, drag anywhere.
- On the walk home people talk while you walk. Tap an answer, or let the moment pass.
- When a drawing has no color, rub it in with a finger.

You name the hero and his little sister in the first minute of the story (Sam and Nell are filled in). Change them any time in Settings.

For testing on a computer, a mouse works the same way, and so do the arrow keys with Z and X.

The town, its people and how each day goes (spoilers) are in `docs/TOWN.md`. The design notes, including the hidden story and how to reach every ending (spoilers), are in `docs/OMORI-VIBE.md`. How the music works is in `docs/MUSIC.md`. What versions 5 to 8 changed and why is in `docs/REFINEMENT.md`.

## Change it

| To change | Edit |
| --- | --- |
| Foes: lines, moods, acts, HP, which attacks they use | `src/enemies.js` |
| What foes say, which act answers it, BREATHE lines, and how hard each day and foe is | `src/voices.js` |
| Things noticed day after day, Crouton's places | `src/rituals.js` |
| Marks, glints, walk rings and exit arrows | `src/cues.js` |
| The journal page | `src/journal.js` |
| Dodge patterns | `src/dodge.js` |
| Rolling HP, moods, damage, how much listening is worth, nerve | `src/rules.js` |
| The house, the street and the corner | `src/rooms.js` |
| The Warm Sea and the Shed | `src/dreams.js` |
| The walk home, the back room and the endings | `src/home.js` |
| Friday: the house, Alder Street | `src/friday.js` |
| Main Street, the shops, the lake, Walt's Friday, the town asleep | `src/wickett.js` |
| The evening with Marcus, June or Theo | `src/friends.js` |
| Channel 11 and the last stop | `src/night2.js` |
| LAMPLIGHTER | `src/arcade.js` |
| The radio and the lit windows | `src/toys.js` |
| Saturday: the relatives, Halvorsen's, Dell's sign, 7:41 | `src/saturday.js` |
| Sunday, and Tuesday at home | `src/sunday.js` |
| Monday: the goodbyes, the locker, the sign; and Tuesday's streets | `src/monday.js` |
| The end cards, choosing a day, the last pages | `src/screens.js` |
| Friday's, Saturday's and Monday's foes | `src/foes-friday.js`, `src/foes-weekend.js`, `src/foes-monday.js` |
| Who comes back, and how they've changed | `docs/RETURNS.md`; `ledger` in `src/rules.js`, `again` in `src/roomkit.js` |
| Townspeople: looks and voices | `src/cast.js` |
| Index cards, talking to people | `src/town.js` |
| Big story drawings | `src/plates.js`, `src/plates-friday.js`, `src/plates-weekend.js` |
| The phone and the sketchbook | `src/phone.js` |
| Which ending you get, small things, keepsakes | `src/rules.js` |
| Quiet paper pages | `src/interlude.js` |
| How text appears: speed, pauses, wavering and trembling words | `src/richtext.js` (markup), `src/ui.js` (drawing) |
| Touch input | `src/touch.js` |
| Who the hero and his sister are called: `{me}` and `{sis}` in any line, taken names, the naming page | `src/names.js`, `src/naming.js` |
| Drawings | `src/art.js`, `src/props.js` (the pencil itself is `src/gfx.js`) |
| Music and sounds | `src/audio.js` |
| Battle flow, Crouton's moves, items | `src/battle.js` |

After any change run `npm run stamp`, so installed copies pick up the new version.

## Test it

- `npm test`: rules, plus a simulation of every dodge pattern that fails if one is unfair or harmless.
- `node tests/lab/lab.mjs`: how hard every fight is, for three kinds of pretend player, in under a minute. Add `dodge` for single patterns; set `FOES=bus,rewind`, `RUNS=40` or `COZY=1` to narrow it down. Run it after changing any number in a fight.
- `npm run e2e`: a bot plays Thursday four times (once for each ending) Friday three times (once with each friend) and the weekend through to Tuesday three times (each kind of Saturday and Sunday), then checks the layout on six screens, offline play, every spot you could be left standing, and that every track makes sense as sound. Pictures land in `tests/out/`. Add `naming`, `marks`, `mercy`, `fight`, `quick`, `second`, `ui`, `fit`, `offline`, `trap`, `reach`, `pages`, `music`, `marcus`, `june`, `theo`, `wander`, `linger` or `quiet` to run one part.

## Credits

Everything is drawn and synthesized in code, except the lettering: Patrick Hand by Patrick Wagesreiter, SIL Open Font License (`fonts/OFL.txt`).
