# Sprint 8: the launch site over a lake

The pad stands on a spit of land in a moonlit lake. The world is drawn in layers that part as the
rocket climbs, clouds sit on the horizon and up the sky, a launch throws up billowing smoke, and
the water reflects everything above it, shimmering.

## Decided

- **Depth is a camera.** `cam.depth(k)` is the camera as a layer at depth k sees it: a flight's
  lift above the page's ground line, and its sideways drift, times k. The page's own scrolling
  moves every layer alike, so parallax shows in flight only. Far ridge 0.35, horizon clouds 0.5,
  far shore 0.7, the site 1, sky clouds 0.85 behind the rocket and 1.3 in front.
- **Layers, back to front:** sky and Moon; the lake (the sky shader); the far ridge with a few town
  lights; cloud banks on the horizon; sky clouds behind; the best line; the far shore's pines with
  cabin lights; the spit; the site and the flight; sky clouds in front.
- **The water is the sky shader's.** Below the far shore it draws the sky upside down and dimmed,
  dashes of light drifting along rows, and the Moon's path: a column of glints under the Moon that
  widens towards you.
- **Reflections are real.** `picture.mirror(y)`: while set, every quad drawn is also pushed, flipped
  about y, into a second batch drawn under the first, so a reflection never covers anything above
  the water. The quad shader shimmers a reflection by art-pixel row: rows sway sideways on two
  sines (more the deeper), drop out on a hash that grows with depth, and what's left is blued,
  darkened and dithered. The pines reflect about the far shore; the spit, pad, rocket, exhaust and
  billows about the water round the spit (1.6 m below the ground line).
- **Billows** (`game/flight/billows.ts`): a roll of puffs out across the deck at ignition, fed by
  the exhaust while it's within 30 m of the deck; each grows, slows and thins. A puff is drawn at a
  whole-metre radius and one of four thicknesses, so each is a sprite baked once; it glows orange
  underneath while fresh. The old ignition dots are gone.
- **Clouds are layered like pixel art** (`puffed`): every puff's shaded body, then every lit cap,
  then every highlight, each clipped to its puff, lit from the Moon's side. Thin clouds in front
  are drawn at half alpha, which the bake dithers.
- The near hills and the ground grain are gone; the footer stands on dark water.
- Clouds up the sky sit behind the page, so they are dark (0.3 of the lit colours), and the layer in
  front of the rocket is drawn only in flight.

## Built

- `world/camera.ts`: `base` and `depth(k)`. `world/frame.ts` passes the page's ground as base, and
  the time into `begin(t)`.
- `world/render`: STRIDE 16, a fourth attribute `aFx` (reflection, waterline, width); the `under`
  batch; QUADS' shimmer; SKY's `uWater`, `uMoon`, `uTime`.
- `world/scene/lake.ts` (where the shore and the waterline are), `land.ts` rewritten (back: ridge
  and towns; front: pines, cabins, spit), `clouds.ts`, the scene's new order, billows drawn in
  `craft.ts`.

## Checked

Headless: the pad at rest, ignition, 63 m and 227 m. Flights still reach 230 m. The hangar's hover
rings, buying and the v1 save migration are unchanged; no page errors; the production build carries
no dev strings.

## Next

- The tech tree's plan and its look (framed nodes).
- Sky coins at 5. Kerosene on aluminium still just below composite on aluminium.
