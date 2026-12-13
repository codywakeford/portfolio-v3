# Sprint 6: the flight

Launch, fly until the fuel's gone, bank the coins, and straight back to the pad. Retry is one key.

## Decided

- **One click and Space.** Space launches once the pad has the bottom of the screen (the Launch
  button too). The result card's one button (Enter, R or Space) sets the pad again; Space is off.
  Esc abandons a flight and banks nothing.
- **Controls:** A/D swing the nozzle 6° off the axis, which turns the rocket about its middle,
  sluggishly when it's junk: 18°/s bare, just above its 12°/s drift; fins 30, 50, 90;
  W/S throttle. Solids can't throttle or shut down: the
  candy motor burns until it's spent, and the panel says so. Throttle arrives with kerosene.
- **The page steps aside:** in flight the writing and footer fade, scrolling locks, the panels stay
  on screen: altitude, speed, best, fuel draining, coins caught; the keys on the right.
- **Physics in 2D** (`game/flight/physics.ts`, one pure step): thrust along the nose, drag against
  the motion in thinning air, gravity, propellant burning off. The nose is arcade, not
  aerodynamics: without fins it drifts (up to ~34°/s) and you correct it; with fins it holds its
  heading, and turns into its fall once it's coasting. Flying finless costs 30% of thrust and 60%
  more drag, one rule shared by the flight and the prediction, so a well-flown rocket reaches what
  was predicted. **A flight ends a second after the tank runs dry** (a fuel can caught in that second keeps it going);
  nothing falls back down, and the rocket coasts on under the result. Hitting the ground is a crash.
- **Pay:** height^0.85 coins (227 m → 101), 2 a coin caught; a crash banks half.
- **Pickups come in groups,** as One More Launch does: a row, a column, a ring, a diagonal, a V, a
  block, placed clear of each other up the likely path; about one group in six is a fuel can (30% of a
  tank). Coins are twice the size they were. A dotted line
  across the sky marks the best.
- **Effects are dots:** exhaust by engine (smoke, flame, clear hydrogen), a ground cloud at
  ignition, sparkles on a coin, a burst and falling debris on a crash, the camera's shake.

## Built

- `game/flight/`: `physics.ts`, `run.ts` (one flight stepped at 120 Hz, coins scattered up the likely
  path and caught along the rocket's length or drawn in by a magnet), `effects.ts`.
- `world/play.ts`: the seam between game and world (the rocket on the pad, the flight to draw,
  where to look, the best, a tick before each frame). `world/scene/craft.ts` draws the flight: the
  rocket baked a sprite per 5° of heading so it stays pixel art, its canopy, coins, dots, best line.
- The camera follows the flight above the middle of the screen; the land is three window-wide tiles
  on the grain's grid, so steering sideways never shows its edge (one sprite three windows wide
  didn't fit the atlas on a wide screen).
- `components/pad/Result.vue`; the store has phases (pad, flight, result), held keys, the live readout.

## Learned

- The first cut was uncontrollable: steering at 8°/s against a wobble of ~130°/s. A/D must win.
- The junk rocket has to clear the 72 m tower: it now reaches 240 m in 20 s flown well (fuel 80 g,
  candy 14 N at Isp 120), ~100–190 m hands-off; banks ~60 coins a crash. Prices rose to match
  (fins 60, cone 60, parachute 80, drainpipe 150…) and every buy on the main path climbs: fins
  376 m, powder pvc cone fins 1.1 km, composite alu 4.8 km, kerosene steel 9.5 km, hydrogen carbon
  30 km. Small rockets are drag-bound: more thrust into thick air often loses.
- Steering felt wrong for three reasons: the rocket turned about its foot (so it swung and the
  camera slid), the whole thrust line turned with a fast nose, and nothing made the path follow the
  nose, so a turn under power was a sideways slide. Now: the middle is the body, the thrust leaves
  the axis only by the gimbal, and under power the air turns the path to the nose (not when coasting:
  a falling tube that keeps its speed while turning glides like a wing).
- Falling back down was dead time: a parachute made a 357 m flight 82 s long. Ending a second after
  fuel-out makes the first flight 227 m in 7.7 s, and the parachute is retired (a save that owns one
  loses it at the seam rather than being refused).

## Next

- Feel in a real browser: wobble strength, steering, camera lead, shake.
- The late ladder (liquids, steel, carbon) is a first pass: flights of 4–8 minutes, and no orbit yet.
- Hull: it does nothing yet. Hazards (birds first) and what a hit costs.
- The pad's own upgrade tree. Extras drawn on the rocket.
