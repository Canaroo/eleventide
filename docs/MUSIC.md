# How the music works (mild spoilers)

There is one melody in Eleventide. It's the tune somebody used to hum while doing the dishes, and it's hidden in most of the places you go: slowed down, turned minor, passed to another instrument, or played by something that only ever heard it through a wall.

**It always stops in the same place.** Every version leaves off the last three notes. The full tune is in one track, and that track plays in one ending. A test (`tests/music.test.mjs`) fails if any other track finishes it.

| What you do | What you hear |
| --- | --- |
| Win by force | The street sags: slower, wobbling, with notes missing |
| Calm a foe | Its battle tune gives way to his |
| Fall to your last HP | Everything muffles, as if heard from the next room |
| Notice small things | A hum joins in underneath, a little stronger each time |
| Reach the Static's second half | A stuck record that knows the first half of the tune |

Everything is synthesised in `src/audio.js`; there are no recordings. To write a new track, add it to `TRACKS`, keep each melody a multiple of eight steps, and use `bend(TUNE, ...)` for his part.

## Friday (version 3)

| Track | Where | What it does with the tune |
| --- | --- | --- |
| `town` | Alder Street and Main Street by day | Has it, clipped short, as if whistled by someone busy |
| `dusk`, `evening` | Main Street after dark, the walk with a friend | Leaves it out. Friday evening belongs to the living |
| `past` | Main Street when Walt was fifteen | Plays it up high, as a dance band would |
| `dream` | The town asleep | Very slow, nearly in one piece |
| `channel` | Channel 11 | Leaves it out. Light entertainment |
| `chip` | LAMPLIGHTER | Each lamp you light is the next note |
| `lastbus` | The Last Bus | Stuck on it when angry, plays it once calm |

It still stops before the end. The full tune is only in `eleven`.

## The weekend (version 4)

| Track | Where | What it does with the tune |
| --- | --- | --- |
| `relatives` | The full house on Saturday | Everybody starts something and nobody finishes |
| `carpet` | Halvorsen's, and the church before it begins | An organ asked to keep it down |
| `tuesday` | 7:41, over and over | The song from the house, on something that keeps going back |
| `rewind` | The Rewind | Fourteen seconds long, however many days it takes |
| `sunday` | The walk, and downstairs afterwards | A whole town going the same way at an ordinary speed |

## Monday (version 7)

| Track | Where | What it does with the tune |
| --- | --- | --- |
| `sign` | The Sign | The hum of the works sign, B flat, with the town's own tune over it. It stops where the others stop |

The tune is hummed all the way through twice more: in the church, and on Tuesday night when the last person is in. Both lead into `eleven`.
