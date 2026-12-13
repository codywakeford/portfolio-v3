# Sprint 10: the sky fills up

The first 10 km get things in the way: what's up there changes as the rocket climbs, each band its
own sky, things crossing at their own speeds, some sailing, some rising, some still, and far behind
them more of the same, never in reach. Parts wait for sprint 11 (the radial tree); the Moon, at
300 000 km, waits for a ship that gets there.

## The bands (`world/levels/earth.ts`, data)

Each band is a zone the flight's panel names as it's entered, and a table of what flies in it, how
thickly, and how much of it comes close to the rocket's path. It's night, so each thing is a shape
picked out by the Moon and its own lights.

| From | Band | What's in it | Per 100 m | Aimed |
|---|---|---|---|---|
| 0 m (things from 110 m) | Over the lake | Gulls in pairs, bats | 0.6 | none |
| 150 m | Low sky | Kites on lines, party balloons, drones, gulls | 0.8 | 10% |
| 1 km | The cloud deck | Geese in a V, sky lanterns, hot-air balloons | 0.3 | 15% |
| 3 km | Open sky | Light aircraft, gliders circling, weather balloons | 0.16 | 10% |
| 6 km | Airways | Airliners, helicopters | 0.07 | 20% |

## Decided

- **What flies is data** (`world/levels/fliers.ts`): per kind its size (the hit box), speed, motion
  (`glide`, `flit`, `rise`, `hang`, `hover`, `circle`, `cross`), flock, how hard it knocks, whether
  it bursts when hit or flies on, its light (the warning's colour), its bits, its animation. The art
  is `world/art/hazards.ts`' `FLIERS` under the same id, drawn round its middle facing right.
- **Larger than life** (`LARGER`, 2.5): the rockets are drawn far larger than life (a barrel rocket
  is 7 m across), so the sky's things are too, or a gull is a pixel. Hit boxes are 70% of the drawn
  size: a near miss looks like a miss.
- **Placed ahead, aimed by the band** (`game/flight/sky.ts`): as the rocket climbs, things are put
  up to 3 s of climb ahead (at least a screen), seeded by the flight. Crossing things start where
  they'll be on the band's spread when the rocket gets there; things that rise start low enough to
  be. The lake band aims nothing: a slow rocket at its top is a sitting duck for anything crossing.
- **Every hit costs a hull point**, sprays the thing's bits and sparks, shoves the rocket away from
  it and sets it turning (harder for bigger things), then 2.5 s of grace while the rocket blinks and
  passes through everything. At no hull left it breaks up: a burst, the rocket falling as one piece,
  and the result says "Hit by a drone". A break-up banks half, as a crash does.
- **Warnings:** something off screen above the rocket, within a screen and a half, shows a blinking
  chevron at the edge it'll come from, in its light's colour, quicker the faster its kind.
- **The camera holds a flying rocket lower** (62% down the screen), so more of the sky ahead shows.
- **The distance** (`world/scene/distance.ts`): two layers further back (depths 0.45 and 0.7) fly
  the same bands' crossing kinds, smaller, darker and slower, both ways, never hit. Nothing is kept:
  each comes from its cell's hash and the time. They fill the sky between threats, and their parallax
  says how fast it's climbing.
- **The prediction ignores the sky**: it says how high the ship *could* go.

## Built

- `world/levels/fliers.ts`; the zones gain `density`, `aimed` and `fliers`.
- `world/art/hazards.ts`: thirteen fliers (the old bird, plane and balloon gone; the meteor,
  satellites and debris kept for later); each is on the Assets page with its band and speed.
- `game/flight/sky.ts`; `run.ts` (hull, grace, the knock, the break-up); `effects.struck`;
  `End.by`, `Result.by`; the HUD's `zone` and `hull`.
- `world/scene/craft.ts` (fliers, the blink, warnings drawn last and never in the water),
  `world/scene/distance.ts`, `world/frame.ts` (the hold).
- `components/pad/Status.vue` (the band's name over the altitude; hull pips going dark),
  `Result.vue` ("Hit by …").

## Checked

A simulation of 30 flights for each of five ships, flown straight and by a pilot who leans away from
what's ahead (`scratchpad/t/sky.ts`):

| Ship | Hull | Broken, straight | Broken, dodging |
|---|---|---|---|
| Barrel | 1 | 8/30 | 7/30 |
| Drum, bell, cone, planks | 2 | 9/30 | 1/30 |
| Drum and barrel, fireworks | 2 | 13/30 | 3/30 |
| Aluminium two-stager | 3 | 23/30 | 19/30 |
| Steel and carbon, strap-on solids | 6 | 24/30 | 18/30 |

Early ships live by dodging; fast late ones can't dodge enough and need what sprint 11 brings
(shields, armour). Headless flights in the browser: the bands named as they're entered, kites,
balloons, drones, hot-air balloons and the distance seen; a hit bursting a balloon, the blink, the
hull going from 2 to 1. The old flight check passes; no page errors; the build prerenders clean.
Not seen headless: a break-up's result screen (the simulation shows `by` set), airliners on screen.

## After

- **Rockets on the Assets page fly** (`dev/fly.ts`): clicking one matches each piece of its art to
  the part drawn with it, researches those parts (and the staging) for free, puts it on the pad on
  the pad you have, and goes down to it. Art with no parts yet says so. A third single-stage tier
  joined the catalogue: aluminium tube, composite solid, ogive, aluminium fins.
- **Pickups everywhere** (`game/flight/pickups.ts`): the sky is cut into 80 m cells, each holding at
  most one group kept inside it, filled from its hash when the rocket comes within 400 m, forgotten
  past 700 m, and what's caught stays caught. The chance a cell holds one falls with height, as the
  old rows thinned: about 2.4 groups a screen at 150 m, 1.1 at 1 km, 0.5 at 3 km.

## Next

- Sprint 11: the radial tree and the forks; parts tuned against the sky (shields, a bumper nose,
  four strap-ons).
- Above 12 km: the stratosphere, orbit, the Moon.
