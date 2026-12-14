# Sprint 18: the look

The game should look like Kingdom at dusk: a breathtaking launch from a spectacular landscape. Every
part should read on the rocket, and a failure in the sky should explode like one. The portfolio will
later take its colours from the scene (a theme picker in the sidebar), so the scene's look is data
from the start: a theme.

## Decisions

- **Dusk.** The sun has just set behind the far mountains: a warm afterglow along the horizon, deep blue
  overhead with the first stars. The docs keep their night above, and the launch gets its colour.
- **Themes are data** (`world/themes`): the sky's gradient, the sun, the light and shadow tints, the fog
  each layer fades into, the water, the land's and the clouds' colours. A theme switch rebakes every
  sprite. One theme this sprint (dusk) establishes the pattern; three or four later, with the site's
  colours following.
- **Shading shifts hue.** The bake still cuts light into dithered bands, but shadows lean to the theme's
  shade (cool) and lights to its key (warm), so the whole scene shares one light.
- **The landscape is built, not baked from a picture.** Procedural layers at their own depths, each
  faded into the fog by its distance, so they part as the camera climbs. A picture can't parallax or
  change with the theme.
- **One pixel size everywhere.** Everything goes through the bake at the look's pixel.
- Optimising waits for a later pass, once the look is settled; build it sensibly now.

## Plan

1. Themes, hue-shifted shading, and look settings the assets page and the game share.
2. The dusk sky: gradient, the sun's afterglow behind the peaks, rays, first stars; darkening to space
   as you climb.
3. The landscape: far snowy peaks, nearer mountains, forested hills with mist at their feet, the far
   shore's forest, the lake, the near bank (Kingdom's earth wall with grass), trees by the pad,
   foreground framing; life (grass, mist, fireflies, birds).
4. The water: a steadier, richer reflection, ripple bands, the afterglow's path on it.
5. Glow (additive, dithered) and the launch plume: shaped and coloured by the engine, sized by its
   thrust; smoke billows lit from below; the pad decides what's thrown up.
6. Explosions in the sky: flash, fireball, shock ring, the rocket's own pieces tumbling with smoke
   trails, lingering smoke.
7. The rocket art: every part and upgrade visible (clusters, turret, radar, jets, shields, computers),
   clean futurism with lit running lights, and a glint on the hull towards the light.

## Built (steps 1 to 6; step 7 waits on a look at these)

- **Themes** (`world/themes`): dusk, as data: the sky's stops, the sun, the light (shade, key, rim and
  where it comes from), fog, water, land and cloud colours. The bake leans shadows to the shade and
  lights to the key (`shaded()` in the shaders). The assets page's dials change the look the game uses.
- **The sky** (SKY shader): a 4-stop gradient up from the horizon, the set sun's glow and broad rays
  behind the peaks, thinning to space; stars only above the glow; a moon. The level keeps only the
  sky's physics (air, stars by height).
- **The landscape** (`world/scene/land/`): peaks, range and hills as window-wide tiles at their own
  depths, each faded into the fog and carried down to the shore by a plain rect (`skirt`), never over
  the water. Mountains faceted in three crisp tones down diagonal spurs, snow breaking into gullies,
  lit crests. Forested hills, the far treeline, pines and a blossom tree by the pad, the earth bank
  with grass, stones and roots, lanterns, foreground corners, mist, birds, fireflies.
- **Clouds** (`world/scene/clouds.ts`): streaks lying over the horizon lit from under by the glow;
  clouds up the sky behind and in front of the rocket. Soft sprites (`Box.soft`) have no outline.
- **The water**: the reflection held steady near the shore, rows swaying in bands of two, more further
  out; short ripple dashes drifting along bands; the water's tint, sinking into its deep colour and
  dithering away with distance; the sun's glint path.
- **The plume** (`game/flight/plume.ts`, `world/scene/fire.ts`): a flame per engine, drawn fresh each
  frame from art pixels (flickers, turns, costs no atlas): white core, the exhaust's own colour,
  shock diamonds where it has them, longer the harder each engine pushes. Each exhaust's flame and
  smoke are in its row of `EXHAUST`. Its light on the rocket and, while low, on the deck.
- **Billows by pad**: a pad says what a launch throws up (`thrown`: dirt's dust, the steam off a
  concrete pad's water), with the exhaust's smoke through it, more and further for a bigger engine,
  lit from under while fresh.
- **Explosions in the sky** (`game/flight/blast.ts`): a flash lighting everything round it, a fireball
  white-hot to orange rolling up into smoke that hangs, a shock ring, sparks every way, and the
  rocket's stages flung apart, tumbling and trailing smoke (`drops.fling`). A crash on the ground
  keeps its burst and gains the flash.
- **Fixed on the way**: buying a rocket's own part while another rocket was on the pad fitted it to
  the wrong rocket, and the hangar threw (`fit: "boiler" is picked as two-step's body`). A part is now
  fitted to the rocket whose research it is.

Left for the optimising pass: the atlas is 4096 (TEMP, 2026-12-14) while the land is whole-window
tiles; flames as dots are a few hundred quads each.
