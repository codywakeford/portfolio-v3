# Sprint 9: parts and building

Research unlocks; the hangar builds. A part, once researched, can be put anywhere it fits, as many
times as there are sockets. The rocket is a stack of stages the player puts together by dragging
or clicking parts onto sockets, never by positioning anything.

## Decided

- **Two modes at the pad**, tabs over the right panel: **Build** (the drawer of researched parts,
  the ship's sockets) and **Research** (a kind's tree in the sky; researching and upgrading only).
  One row of kinds serves both: in Build it fills the drawer, in Research it opens that tree.
  Clicking a part on the ship chooses its kind. What's newly researched gets a dot until it's
  picked up.
- **The ship** (`game/ship.ts`): stages from the bottom (a tank and an engine each, either possibly
  empty), a pair of boosters beside the first, fins on the first, a nose, gadget mounts, the pad.
  Sockets are named as the art's pieces are (`s0.tank`, `s1.engine`, `nose`, `fins`, `boosters`,
  `g0`, `pad`, and `stage` for a new one under the nose).
- **Rules that keep it from being KSP:** everything fits everything (each stage is drawn at its own
  tank's width; an upper engine stands on a decoupler ring); boosters come as a pair; fins go on
  the first stage, gadgets ride to the end; stages fire automatically when the one below runs dry.
  The nose and pad can be swapped, never emptied. A stage left with neither half goes.
- **Research gives sockets:** the Decoupler (second stage) and Third stage are `rig` parts, which
  are researched and never fitted; owning any booster gives the booster socket.
- **Holding** (`components/pad/hold.ts`): press and move to drag; press and let go to pick up by
  click, then click a socket. A held part follows the pointer; sockets that take it light up; the
  world draws the ship *as it would be* with the part let go there, and every figure shows its
  change. Dropping on a filled socket swaps when the old part fits where the new one came from;
  lifting a part off the ship and letting go over nothing removes it.
- **Never unlaunchable without saying why:** the launch button carries the reason ("Stage 2 needs
  an engine", "Too heavy to lift off"), and the socket at fault pulses.
- **One stack, three readers** (`game/flight/stack.ts`): the flight, the prediction and the Δv all
  burn through the same step, so they can't disagree about staging. The first stage and boosters
  burn together; boosters drop when dry, or with the first stage; an engineless stage is dead
  weight and counts as empty.
- **Spent stages and boosters fall** (`game/flight/drops.ts`), tumbling, and splash into the lake
  (or raise dust on the spit). Spectacle only, for now.
- **A tall rocket zooms the world out** (`Play.ppm`), in half-pixel steps, from the ship as it
  stands, so a preview never zooms under the pointer.
- **The right column never changes height with what's hovered** (a fixed header, a stage-bar row
  for every stage the research allows): otherwise the drawer jumps under the pointer.
- Saves are version 3 (the ship); 1 and 2 walk up a version at a time.

## Built

- `game/`: `ship.ts`, `figures.ts`, `hangar.ts` (research, holding, the preview), `flight/stack.ts`,
  `flight/drops.ts`; `rocket.ts` gone; `predict.ts`, `physics.ts`, `run.ts`, `effects.ts` (several
  nozzles, splashes) and `save.ts` on the ship. New parts: Fireworks and Strap-on solids
  (boosters), Decoupler and Third stage (rigging).
- `world/art/build.ts`: a build laid out as pieces, each knowing its socket and drawing itself;
  the pad, the flight and falling stages draw from it. `boosters.ts`: their art.
- `components/pad/`: `Drawer.vue`, `hold.ts`, `kinds.ts`; `Rocket.vue` as sockets; `Stats.vue` with
  stage bars; `Status.vue` with stage and booster gauges.

## Checked

Headless: research by clicking nodes, a barrel dragged onto `+ stage`, a can clicked onto the empty
engine, fireworks dragged onto the booster socket; launched, the fireworks and stage 1 dropped and
fell, stage 2 lit: 395 m against 397 predicted. Swapping, lifting off (a stage with nothing goes),
the nose staying put. A three-stage steel/carbon/aluminium ship with solids on the tower fits the
pad. Saves from versions 1 and 2 migrate; broken ships are refused. The single barrel still flies
228 m; two barrels 350; with fireworks 297. No page errors; the build prerenders clean and carries
no dev strings.

## Next

- Sprint 10: the radial tree, with branches and the forks (solid or liquid, big or light, stable or
  agile). The current per-kind chains are a stand-in; on a tall rocket the tree grows beside it.
- Gadgets beyond the magnet and bumper; four strap-ons; parachute recovery.
