# Sprint 7: the junk tier, and hover in the art

The rocket starts as junk a backyard builder could find, the pad starts as dirt, and hovering or
choosing a part traces it in the pixel art itself rather than blurring a box over it.

## Decided

- **Hover and select are baked.** BAKE takes a ring colour: an empty pixel touching the art takes it,
  one art pixel wide. The rocket on the pad is drawn part by part, each baked plain, hovered (white
  ring) and chosen (blue ring), keyed by its mark; a marked part is drawn last so its ring sits on
  top. The HTML targets stay for the pointer but draw nothing. The world learns what's marked from
  the game through `Play.mark`.
- **The junk tier:** a wooden barrel on a holey can (a paint can of sugar fuel, holes punched in its
  bottom), an upturned bucket for a nose, no fins. Then oil drum → water tank → aluminium…; bell
  nozzle → composite…; traffic cone → ogive…; nailed planks → aluminium fins…
- **The pad is a slot:** dirt patch (two bricks, a lantern, a crate, a can of fuel) → timber stage →
  concrete pad → launch tower. Each has its own deck height, which the flight, the pickups, the
  camera's best line and the hangar all read. A pad's stat is its **launch rail**: the rocket can't
  turn until its foot clears it (0, 4, 10, 25 m), so a wobbly rocket gets a clean start.
- **Real scale for the figures:** a barrel rocket can't weigh 490 g. Every mass, thrust and fuel ×56,
  diameters ×√56: the same thrust-to-weight, Δv and drag per kilo, so every flight is the same, and
  the barrel rocket is 27 kg on a 780 N motor.
- **Saves are version 2;** version 1 moves over at the seam (parts renamed, the parachute dropped,
  a dirt pad added), logged.

## Built

- `world/render`: the ring in BAKE and `Box.ring`. `world/art/part.ts` (the part type and shared
  shapes), `junk.ts`, `pads.ts` (replacing `pad.ts`); bodies say the width they're drawn at.
- `world/scene/site.ts`: the pad and the standing rocket, out of `land.ts`, which keeps the ridges.
- `game/parts.ts` rewritten; `Loadout.pad`; `Figures.rail`; the rail in the physics; the save's
  migration; the pad's hit target and icons.

## Learned

- Cutting the old junk out of `rocket.ts` took aluminium, steel and carbon with it (they sat in the
  same block); the body tree's icons threw. Caught headless, restored.

## Next

- Sprint 8: the launch site over a lake, in layers, with the rocket's reflection shimmering.
- The rocket is smaller on screen now (a barrel is ~95 px tall): see it in the site's composition.
- The tree's own look (framed nodes), and planning the tree.
