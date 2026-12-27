# Eleventide: visual review and direction

Chosen direction: **storybook depth**. Still colored pencil, with the same people and proportions.

## What was holding it back

| Seen in the game | Why it matters | Answer |
| --- | --- | --- |
| Skies in three or four hard stripes | The biggest shape on the screen looked unfinished | One blended sky, with strokes that borrow colors from above and below |
| Everything on one plane | The town felt small | Hills, the old end of town and the water tower drift behind the street; branches and grass pass close to the eye |
| Every outline the same black weight | Nothing led the eye | Outlines carry some of their own color and press harder away from the light |
| Lamps glowed, but lit nothing | Evening scenes had no mood | Shadows fall away from the sun or nearest lamp; shop windows and the front door spill light |
| The same diagonal hatching on every surface | Large areas went flat | Worn and shaded patches, darker corners, contact shadows |
| Faces hatched as heavily as coats | Expressions got lost | Softer skin, eyes with a catch of light, a firmer silhouette |
| Fights happened in a pattern, not a place | Battles felt separate from the story | A stage for each fight; the pattern stays as the wallpaper |
| Shut-shop look on open shops at dusk | The town looked empty when it should feel kept | Lit windows with somebody still inside |

## What similar games suggested

- **OMORI**: hand-drawn art is saved for fights, objects and key scenes, and each area has its own palette. Here: fights get their own drawn stage, and each hour gets its own sky.
- **Oxenfree**: a muted palette is protected. Its art lead changed a character's bright boots because they were too loud for it. Here: bright yellow stays for lamps, the sister's coat and story stars.
- **EarthBound**: fight backgrounds are two moving layers with a slow warp. Here: the warp stays, behind a still room.
- **Colored pencil practice**: many light layers, with heavy pressure left until last. Here: skies and ground are built the same way.

Published detail on how Night in the Woods and Oxenfree build depth was thin, so the layering here comes from looking at the scenes, not from a source.

## Samples and rollout

Repainted so far: Main Street (day and dusk), the house and yard, the Midnight Static fight. The shared drawing code (`src/storybook.js`) already affects outlines, shadows and figures everywhere.

Still to do, by day: Thursday's street and dreams; Friday's shops, lake and past; Saturday; Sunday; then portraits, story pictures, the title and the menus.

## The repaint, day by day

Everything is now drawn one pencil stroke at a time. `Pencil.lay` in `src/gfx.js` colours any shape with strokes that follow its form, warm where the light lands and cool where it doesn't, so every prop gets the look for free. `strokes` in `src/mainstreet.js` is the finer tool for whole places.

**Thursday (done).** Each place is built around one idea (`src/thursday-art.js`):

| Place | The idea |
| --- | --- |
| Home | Warm grain and small repairs: blue tape on the fence, pencil marks up the door frame that stop |
| Side-street | It forgets to be a street the further you go: the paving comes loose and there's evening underneath. The chalk family has one more than you'd count |
| The corner | Every line in the paving goes round her |
| The Warm Sea | A gingham cloth, hemmed and fringed, afloat on stirred cocoa |
| The shed | Planks over a wall of pegboard, tape torn off in arm's lengths, shavings |
| Back room | Drawings held up with blue tape, a rug somebody wove |

Also done: the people (with ways of standing about), Crouton, portraits, foes, a stage for each Thursday fight, the title page and the skies in the story pictures.

**Friday, Saturday and Sunday (done).** Places are in `src/friday-art.js` and `src/weekend-art.js`; the town's props are in `src/props.js`, furniture in `src/furniture.js`, and each later foe has its own stage in `src/stages.js`.

**Story pictures (done).** All twenty-six share one kit, `src/plate-kit.js` (skies, windows, houses, lamplight, planks, streets), so a new picture is mostly a matter of deciding what it's about. Anything drawn with the kit also works as an outline (`p.bare`) for the pages you rub to color in. The marquee picture shows the sentence the player chose.

## The ease-of-play check

What was looked at: every menu, a battle, talking, and walking, at 360x600, 390x844, 430x932, 820x1180 and sideways.

| Found | Now |
| --- | --- |
| On a fresh install the first card was "Friday (skip ahead)" | New game comes first |
| How to play was fourteen pages in a row | Six short topics, pick the one you want |
| Settings wrapped, and on looked the same as off | Shorter names, and anything switched off goes gray |
| Markers sat on the hero, or vanished when he stood close | They step to one side |
| He could be lost behind trees, houses and the big bulb | Tall things thin out while he's behind them |
| A foe's speech covered its face | It sits under its feet |
| An empty sketchbook and card box gave no clue | A hint in one, the blank cards showing in the other |
| The moon ran into the subtitle on short phones | It keeps below it |
