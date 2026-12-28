# Sprint 23: the game loop

_Planned and built 2026-12-28, ahead of sprint 22, whose remap builds on it._

**Pace is the difficulty.** How fast the sky comes at you is set by design, not left over from thrust
and weight. It rises with height and with every rocket, and upgrades are how you keep up.

## Why

Every rocket was flown through the real flight code by a simple autopilot:

- New rockets were slower. Three seconds up, a mid-tree junk rocket did 122 m/s on screen; the
  specialists it was saving for did 33 to 50.
- Speed never built, the sky held 4 to 5 things at any height, and about 4% of them mattered.
- Hull ran from 1 hit to over 30.
- 22% of a new player's flights ended in the first 5 s, whether they steered or not.

## The rules now

1. **Pace** is the rocket's own, lifted by better engines, fuel and noses, and by height. Weight never slows it.
2. **Weight** costs turning and burn time. Fuel and efficient engines buy burn time; burn time is height.
3. **The sky is patterns**: a wall with a gap, a slalom, a crossing flock, a giant to go round, a
   corridor, things falling. A breather between each. Higher up they tighten, follow quicker and overlap.
4. **Coins mark the way through.** Fuel cans sit off the line in the breathers.
5. **Hull is 2 to 6**, and a hit costs pace too.
6. **A near miss pays.**
7. **Going again is one key.** The result shows the moment there's nothing left to burn, and goes away if
   a glide reaches a can.
8. A rocket as bought is never slower than the one that found it, at its best: checked at every build.

## Built

- **Pace** (`rockets.ts`, `figures.ts`, `flight/physics.ts`): each rocket has its own; engines, fuel,
  noses and boosters lift it, stages add to it, height adds up to 45%. The pad shows pace and burn in
  place of thrust / weight, Δv and drag. The prediction flies the flight's own physics.
- **Patterns** (`flight/patterns.ts`), laid by `flight/sky.ts` from each band's cast (`levels/earth.ts`),
  up into orbit, where nothing flew before: space junk, satellites and a station.
- **Every way, not just up.** Patterns are laid ahead of wherever the rocket is heading, turned to face it,
  with more off to either side to turn into. Its own line is kept clear of the side ones, and the breather
  between patterns still holds along it. Flown sideways, what crosses comes at you.
- **Trails, cans, near misses**, worth more the higher you are. Fewer coins off the line.
- **Edge warnings** only for what's flying in from the side, and the nearest fuel can.
- **A faster rocket is drawn smaller**, so more of the sky ahead shows. It's set per rocket, not live.
- **The result** comes up while gliding and just after a crash. Space launches again; Enter is the pad.
- **The way home** (the Steel ship) rebuilt on the new physics, better flaps falling slower.
- **The balance check** (`balance.ts`): a rocket the day it's bought flies at least as fast and burns at
  least as long as the one that found it, both with everything owned by then.

Measured by test pilots, which aren't people: a new rocket held straight crashes about 7 times in 10, and
one steered hardly ever. The first specialist
comes after 25 to 31 flights, 11 to 22 minutes.
What's fun is for playing to say; the dev panel turns every number live.

Left for sprint 22: the specialists' own gear, the Needle's near misses, cargo.
