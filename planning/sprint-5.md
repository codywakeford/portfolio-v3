# Sprint 5: the hangar

The pad becomes the game's hangar. No flight yet: this sprint is the rocket you build, what it adds
up to, and the trees you climb, all saved in the browser.

## Decided

- **The rocket is the menu.** Hover a part on the pad and it lights and names itself; click it and
  that slot's tree grows into the open sky beside the rocket, joined to its nose. Esc or the sky
  closes it. Empty slots (fins, extras) show dashed where a part would go.
- **Start with junk:** a backyard rocket of a candy motor, a cardboard tube and a bottle cap, no
  fins. Its first flight is 33 m and 6.7 s. Each slot climbs real history: bodies cardboard → drainpipe
  → aluminium → steel or carbon; engines candy → black powder → composite → kerosene or hydrogen;
  noses cap → cone → ogive → fairing; fins plywood → aluminium → grid; extras parachute, magnet, bumper.
- **Real units, readable:** a part's stats are kg, N, s of Isp, Cd, °/s. The rocket's figures
  (mass, thrust, TWR, Δv, drag, turning) and a predicted apogee and flight time show on the right;
  hovering a part in a tree shows every figure before → after, green or red by what's better.
- **Three upgrade pips a part**, each raising its main stat (fuel, thrust, drag, turning…).
- **Fins earn their place:** a finless rocket wobbles, wasting 30% of its thrust sideways and meeting
  the air askew. So fins cost mass and Δv but double the apogee, and the panel shows both.
- **The art's metres are the pad's**, for looks; the figures are what flies. The junk rocket stands
  ~25 m on a pad built for the real thing, which is the joke and the goal.
- **Desktop only:** under 900 px the pad says it needs a keyboard and a wider screen.

## Built

- `src/game/`: `parts.ts` (the trees as data, stats, upgrades), `rocket.ts` (a loadout, its figures,
  its art), `predict.ts` (1D flight: thrust, drag in thinning air, gravity, the wobble), `save.ts`
  (versioned, checked on the way in; a broken save is kept aside as `launch.save.broken` and said),
  `index.ts` (the store: offers, take, preview, load).
- `src/components/pad/`: `Pad.vue` (where the rocket stands on screen; the dock), `Rocket.vue`
  (targets over the rocket's parts, from `layout()` of its art), `Tree.vue` (tidy tree, lines, nodes
  with pips and offers), `Status.vue` (coins, best, fuel, hull), `Stats.vue` (figures, prediction,
  before → after), `icon.ts` (part icons drawn small and snapped to pixels).
- Art: cap, cardboard, drainpipe, aluminium, steel and carbon bodies, candy and powder motors,
  plywood fins. The world draws the player's rocket; its parts are its sprite key.
- Dev only, not in the build: `+100 coins` (`dev/Grant.vue`) to try the trees before flight earns.

## Learned

- A `v-if` on a constant keeps its branch in the build; dev-only UI is an async component behind
  `import.meta.env.DEV`, like the perf readout.
- A 1D model punishes fins: their worth is stability, so the model has to know what instability costs.

## Next

- Sprint 6: the flight. Launch takes over the page; Space to thrust, steer, stage; the predictor's
  physics along the nose; coins and the first hazards; crash or land; the result; coins earned.
