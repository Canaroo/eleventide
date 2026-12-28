# What makes Omori feel like Omori, and what we did about it

The aim is the same *feeling*, with none of its characters, names, art, music or story.

**Where this comes from.** "Read" marks points from search summaries of the linked pages; the pages themselves could not be opened from the build session. "Known" marks general knowledge of the game, not checked against a source.

| What Omori does | Basis | Ours before | Ours now |
| --- | --- | --- | --- |
| A bright dream world set against a plain, grim real one ([Final Weapon](https://finalweapon.net/2021/03/10/omoris-usage-of-contrast-and-tone-escapism-and-realism-intertwined-feature-draft/), [G\|A\|M\|E journal](https://www.gamejournal.it/i11-06_codamo-rossi/)) | Read | Dream only | The chapter ends back in the same house with the colour gone |
| Hand-drawn art over simple sprites ([Brothers in Gaming](https://www.brothers-in-gaming.com/post/omori)) | Read | Already coloured pencil | Kept |
| Three-frame battle portraits and backgrounds that change with emotion ([modding encyclopedia](https://sites.google.com/view/omori-modding-encyclopedia/home/sprites-art), [portrait list](https://omori.fandom.com/wiki/Category:Battle_Portraits)) | Read | A small word tag | His face, redrawn in three frames, with a different drawing behind each feeling |
| Emotions that stack into stronger versions, with a cost ([battle system](https://omori.fandom.com/wiki/BATTLE_SYSTEM)) | Read | One level, no side effects | Three moods and Fine, one strength each (version 8 took the deeper ones out: nobody could tell them apart) |
| Empty, near-silent, colourless spaces ([SAGE paper](https://journals.sagepub.com/doi/10.1177/15554120231162982)) | Read | Quiet paper pages | One more page, plus moments when colour and music drop out |
| Unease from silence and low sound, not jump scares ([Metacritic reviews](https://www.metacritic.com/game/omori/)) | Read | Little unease | The home tune returns with most of its notes missing |
| A strange figure at the edge of things that nobody explains | Known | None | A figure nobody coloured in, who gains colour as you notice him |
| Friends who chain bonus moves ([follow-ups](https://omori.fandom.com/wiki/FOLLOW-UPS)) | Read | Crouton's moves cost Focus | Answer a foe well and Crouton joins in by himself |

## The secret (spoilers)

The hero's grandfather has died, and it hasn't landed yet. He was always there, and the hero never really looked at him: the game's world is coloured in with pencil, and he is the one person nobody coloured in. The chapter is him slowly noticing. He is named only at the very end, in the good and hidden endings. Nobody ever says that he died. `tests/text.test.mjs` checks both.

**The rule for every clue:** the first reading must be ordinary or funny. The second reading is a kindness somebody did without being thanked.

| Small thing | First look | Look again |
| --- | --- | --- |
| Beach photo | All four of you, squinting | A thumb in the corner. In all of them |
| Bookshelf | A granola bar behind the encyclopedias | There was always one there |
| Key bowl | It can rest now | A Band-Aid, a battery, a folded five. Always one of each |
| Shoes | His sister's good pair | They're always polished |
| Mailbox | A letter from tomorrow | A new screw taped in the lid: "hinge, Weds." |
| Fridge | His sister's note | Days crossed off in neat blue pen, stopping on Tuesday |
| Coat rack | A joke about your hoodie | A brown cap you've hung it over for years |
| Couch | A cat-shaped dent | An older dent. Everybody sits around it |
| Television | Stuck between channels | It was always on too loud |
| Mrs. Dot | "He stood them all back up for me." "Who did?" | She'd give anything to bang on that wall again |
| Gerald | A Cherry Pop | A lot of white envelopes for your house |

Not counted, but part of it: the cocoa that's always still hot, the tape on the headphones, the tune with no name, the lamp that stays on in case someone's late, and "Sunday at eleven" (the couch joke "it ends in Sunday", and the lamps that "get weird at eleven").

**Noticing colours him in.** Two small things: his cap. Four: his cardigan. Seven: his face. The ending counts them, as a reason to play again.

**The game misbehaving**, sparingly: the photo changes; one card in the last battle says something else for half a second; after you finish, the title sometimes reads "Quiet House". It never touches the save or fakes a crash.

**Limits we keep:** no gore, self-harm or jump scares. "How to play" says that some of the story is about losing someone.

## Eleventide: what the second version added (spoilers)

None of this section was looked up: the notes on Oxenfree, Night in the Woods, Undertale and Deltarune are general knowledge.

**Being fifteen is the other half of the story.** The hero is too old to be looked after and too young for everyone shaking his hand. The adults say "you're being so grown up". His friends want to help and don't know how. His phone is full of replies he typed and never sent. Nobody is unkind; they just all hand him something to hold.

| Borrowed feeling | Where it lives here |
| --- | --- |
| Oxenfree: talk that happens while you walk, and silence that counts | The walk home. His sister's questions fade if you don't answer, and she notices |
| Oxenfree: the past leaking through a broken signal, and time that loops | The Midnight Static, "it has been eleven for ages", and a second night that half remembers the first |
| Night in the Woods: tired, funny, small-town people with their own troubles | Mrs. Dot can't sleep without the noise next door. Gerald's route is being cut. The number 11 bus ends in spring |
| Night in the Woods: a sketchbook that says what its owner won't | The Sketchbook in the bag |
| Undertale: the game notices how you treat things | Endings, music and what's left lying in the street |

### The four endings

| Ending | How |
| --- | --- |
| The Other Kind | Be kind, but hurry, or don't say much to your sister |
| The Long Night | End at least two fights by force (three or more swings, on a big one), and no fewer than you spare |
| The Good Quiet | Be mostly gentle, notice at least five small things, and be honest with your sister at least twice |
| Eleventide | On a second night: be gentle, find both dream places, be honest with your sister, then try the back room door before the television |

If the back room won't open, the door says what's missing.
