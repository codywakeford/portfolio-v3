# Sprint 17: the level 1 tree, and the pad's

The junk rocket's research becomes the game's first real decision space: ten branches around the
rocket, each a few nodes to a split. Every split is where a rocket will later be found. The rockets
aren't built yet: each split's tip is a "?" until we've played the base rocket's branches and can
define the niches properly.

## Niches, roughly (to be defined once the base plays)

| Rocket | Niche | Found at |
|---|---|---|
| Dart (exists) | Speed: fast, nimble, fragile, topples hard | Fins → swept |
| Brute (Steel can, exists) | Toughness: heavy, lots of hull, rams | Fuselage → armour |
| Stack (Two-step, exists) | Altitude: drops stages | Side rockets → staging |
| Swarm (?) | Many small engines: redundant, steers by thrust | Engine → cluster |
| Big bell (?) | One huge engine: raw, efficient | Engine → big bell |
| Torch (?) | Solid fuel: enormous short burn | Fuel → solid |
| Cruiser (?) | Liquid fuel: throttles, sips, long burn | Fuel → liquid |
| Drone (?) | Precision: holds itself, nudges round hazards | Computer → autopilot |
| Gunship (?) | Fighting: shoots what's ahead | Defence → turret |
| Skipper (?) | Dodging: rolling dash | Manoeuvring → RCS |
| Hauler (?) | Money: cargo pays on arrival | Economy → cargo bay |

## The branches

Each node has 3-5 levels, and each level changes how the part looks.

| Branch | Path to the split | Splits into | Off the side |
|---|---|---|---|
| Nose | bucket → cone → ogive | spike (least drag) / ram nose (hits from below cost no hull) | |
| Fins | planks → aluminium | swept → Dart / grid fins (grip at speed) | |
| Fuselage | barrel → banded drum → riveted boiler | armour → Brute / light tube | repair kit |
| Engine | holey can → bell | cluster of small engines / one big bell | |
| Side rockets | fireworks → bundles | staging → Stack / more pairs | separation kick |
| Computer | kitchen timer → 20 Hz → 100 Hz | autopilot / radar suite | gyro (fights the topple) |
| Fuel | sugar → black powder | solid / liquid | bigger cans, fuel scoop |
| Defence | bumper → spring bumper | turret / shield bubble | deflector |
| Manoeuvring | side vents → cold gas | RCS quad / reaction wheel (faster dash recovery) | |
| Economy | magnet → sponsor decals | cargo bay / insurance | salvage |

## The pad tree (click the tower)

dirt → timber → concrete → tower (pad levels 1-4, rail as now), with flame trench (a boost off the
pad), water deluge (the launch costs no hull), fuel depot (tanks start fuller), workshop (parts
cheaper), comms dish (later: mission control). Rockets are gated by pad level and say so in the tree:
"needs pad level 3".

## The rolling dash

Q and E dash sideways, the rocket rolling about its long axis as it goes. Side-on, a roll is drawn by
modelling each part as a cylinder with its features at angles round the axis: fins, vents, bands and
decals move across the body as `r·sin(φ + roll)`, are hidden behind it on the far side, and are shaded
by `cos`. Each part's drawing takes a roll angle, and the sprite cache bakes 8-12 roll frames per part
and scale, so it costs nothing per frame once baked.

## Order

1. The tree's structure: the branches, splits and side leaves as data, each part's figures, the "?"
   tips; placeholder icons. Tune by playing.
2. Mechanics the branches need that don't exist yet, simplest first: repair kit, gyro, fuel scoop,
   deflector, salvage, insurance; then the dash (with roll frames), then the turret and shield.
3. Art, branch by branch: fuselage and fins first, the two most seen on the pad. A level is a change
   to the same drawing (bands, plugged holes, paint, rivets), not a new picture.
4. The pad tree and the gating.

## Built: step 1, the trees

- **The backyard** is ten branches round the junk rocket: nose, fins, fuselage, engine, side rockets, computer, fuel, defence, manoeuvring, economy. Each splits about three nodes up. Dart moved to the fins' split (swept fins), the Steel can to the fuselage's (bolted plating), and the Two-step to the side rockets' (the decoupler, now in the backyard, so the junk rocket can be two-staged).
- **Eight "?" rockets** (the open lineage) stand at the other splits, planned: Swarm, Thumper, Torch, Cruiser, Drone, Gunship, Skipper, Hauler.
- **Coming parts.** A part whose mechanic isn't built is `planned` and shows as Coming: ram nose, repair kit, more pairs, separation kick, autopilot, deflector, turret, shield bubble, all of manoeuvring, salvage, cargo bay, flame trench, comms dish.
- **Wired now:**
  - the computer (how quickly the nose answers);
  - the gyro (holds off part of the topple);
  - fuel (thrust and isp; liquid makes every engine throttle);
  - bigger cans and the fuel scoop;
  - sponsor decals (coins pay more);
  - insurance (a crash pays more);
  - bolted plating and the spring bumper (hull);
  - the depot (tanks start fuller);
  - the workshop (prices less).
- **The pad's tree**, opened by clicking the pad or tower (the rocket opens its research): dirt → timber → concrete → tower, with workshop, depot, trench and comms off it. Each rocket needs a pad: Dart timber, Steel can concrete, Two-step the tower, and the tree says "Locked" until it's built.
- **Saves** are version 6. A version 5 save keeps everything, owns the dirt pad, and has parts filled in at the top of their levels under anything that moved (a Dart owner gets swept fins and the fins under them).
- **Symbols** (`components/pad/symbols.ts`) for every part not drawn on the rocket: simple shapes until the art pass.

## Built: the fan packed, the pad's panels in pixels

- **The fan packs itself** (`components/pad/fan.ts`). Its rings are no longer fixed. Each depth starts as near the hub as its own nodes allow, the first ring staggers every other branch half a step out, and overlapping nodes push apart: the outer one moves out and both lean sideways within their slice. The tree now sits close over the rocket and finds its own fit.
- **The veil** behind an open tree is a light tint (0.25, was 0.9), so the scene stays visible.
- **Pixel glyphs** (`glyphs.ts`, `Glyph.vue`): one 8 by 9 icon per figure (coins, best, fuel, boosters, hull, mass, thrust, Δv, drag, turning, rail, height, time), each with its colour. The HUD's fuel can and shield moved there too.
- **The pad's panels** match the result card: the pixel font, coloured values, the HUD's segmented bars for fuel and hull, and every figure with its own icon and colour. The Launch button is drawn like "Back to the pad". The part notes stay in the body font, for reading.
