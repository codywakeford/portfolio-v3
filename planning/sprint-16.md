# Sprint 16: tuning, and the flight's edges

## What changed

- **Tuning** (`game/tune.ts`). The numbers the feel and balance turn on are in one place:
  - the laws: gravity, the air and how it thins, how hard a rocket topples, finless and finned, how the air turns a path, what flying finless costs;
  - the sky: each band's density and aimed share (the level's are the defaults), flier speed, knock, coins and fuel;
  - each rocket's feel: thrust, mass, turn, drag and topple, as multipliers on what its parts give.

  Figures, the prediction, the physics, the sky and the pickups read them live, so a change shows on the pad's stats at once and is felt mid-flight.
- **The tune panel** (`dev/Tune.vue`, dev only). A "tune" button at the left of the screen opens sliders for Laws, Rocket (the pad's, or any picked) and Sky (it says which band the flight's in).
  - It's kept in the browser (`launch.tune`).
  - "Copy n changes" gives a line for each number that differs, e.g. `rockets.dart.thrust: 1 → 1.2`, to write back into the defaults.
- **Sight.** The frame says how far the screen reaches round the rocket (`Sight`). The sky places things past the top of the screen, and the pickups fill cells past its edges, so nothing pops in, at any zoom.
- **Warnings** are pressed against the screen's edges, outside the HUD. They fade in as what they warn of comes closer: 15% at the radar's edge, full about to arrive.
- **Esc to return** is at the top left.
- **Topple, not wobble.** Off the rail a rocket leans one way (its tilt, or its flight's seed when it's straight up) and keeps falling that way. It starts at a fifth of its strength and has all of it 45° over, so hands-off it arcs to the side and comes down, and flying it is holding it up. Caught early, steering beats it; past the tilt where the topple outruns the turn rate, it's gone. `lean` (finless) and `steady` (finned) set how hard, in °/s, `gusts` how much it varies, and each rocket's `lean` feel multiplies them. Simulated: bare junk hands-off tips 48-92° by burnout, held within 1° by steering back early.
- **Reset** (dev only): a button beside the coin grants puts the save back to fresh (no coins, no best, the bare Junk rocket), to buy back up to an early rocket and test it.

## Not done

- The tuned defaults aren't written back automatically: copy the changes and put them in `tune.ts` (or the level's bands).
- The pickup and sky reach were checked by reading the code and a still frame, not by watching for pop-in frame by frame.
