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

## Built: fitting, the floor, and defence

- **Owning isn't flying** (`game/fit.ts`). Each choice holds one part: a slot (nose, tank, engine, boosters, fins, rigging, fuel) or a group of extras (computer, defence, jets). With nothing picked it's the furthest owned, so buying a part fits it.
  - A rocket's own pieces are chosen for it alone. Fuel and the groups are the player's, for every rocket.
  - Other extras switch on and off. What's round the pad is always there.
  - In the tree, a part you own that's off the ship is dashed and greyed, and says Fit. A click fits it for nothing, and hovering it previews the ship with it on. A right-click takes a fitted part off (back to the frame's own) or puts one on.
  - Saves are version 7. A version 6 save has nothing picked, so it flies what it did.
- **The floor** (`game/balance.ts`). Every built rocket has thrust / weight of at least 2 as bought and 1.8 with everything bought and on. It's checked as the game loads, so the site's build fails on a part that breaks it. The tune panel shows the picked rocket's two numbers against the floor.
  - To meet it, a stage carries an engine for each stage it lifts: the bottom of two has two.
  - An engine's level adds 20% thrust, up from 12%, against a tank's 15% fuel.
  - Big motor 3300 N (was 2240), cluster 3000 (2000), high-power solid 7500 (4500), pressure-fed 5000 (3000).
- **Defence** (`game/flight/guard.ts`), one fitted at a time:
  - **Deflector:** a knock met within 30° of the nose (57° at the top level) glances off. It costs no hull, and gives four tenths of the shove.
  - **Shield bubble:** takes a knock whole while it's up, drawn as a ring of dots round the rocket, then charges back in 8 s (3.2 s at the top level). The HUD shows it charging.
  - **Turret:** hold the mouse button to fire at the pointer, 5 shots a second. It has 24 shots a flight (60 at the top level), and the HUD counts them. A hit knocks the thing clear, or bursts it. While it flies, a crosshair layer over the sky takes the mouse, so clicks don't reach the page.
- Still coming: the Gunship at the turret's tip, aiming that leads by itself (radar or autopilot), and the ram nose.

## Built: the rolling dash

- **The dash** (`game/flight/dash.ts`). Q and E move the drawn rocket sideways, across its own axis, by the jets' reach, eased over 0.32 s, rolling it once round. It's a move, not a shove: the air turns a sideways speed back to the nose within a few metres, so a shove would barely dodge. For its first 0.25 s nothing can hit it. Gas puffs from the far side. The dash's time, its untouchable window and a reach multiplier are laws in the tune panel.
- **The jets:**

  | Part | Reach | Dashes | Recharge | Levels |
  |---|---|---|---|---|
  | Side vents | 6 m | 1 | 4 s | reach |
  | Cold gas jets | 10 m | 2 | 3 s | recharge |
  | RCS quads | 14 m | 3 | 2 s | recharge |

  The reaction wheel, a switch, takes 30% off the recharge, 90% at the top level. With no jets there's no dash. The HUD shows dashes ready, the next filling.
- **The roll, drawn** (`world/art/build.ts`). `drawRocket` takes a roll. Fins are four round the body: each is the right-hand fin squeezed by `sin(angle + roll)`, mirrored past the front, darker turned away, and one behind shows only past the body's edges. Boosters swing round, the far one drawn behind the core. At no roll it's the old picture exactly. The flight bakes 12 roll steps per heading, only as a dash needs them.
- To meet the floor with the jets on board: high-power solid 7800 N, pressure-fed 5200.
- **Not yet:** off-centre features rolling round the body (plates, the can's holes, decals, rivets), each part as it's next drawn; a roll strip in the assets page; Skipper at the RCS tip.

## Built: two needs, exhaust by propellant, the radar, late engines, two shields

- **A node can need two branches** (`tree.ts`, `also`). It's drawn from its parent, and a dashed second line comes in from what else it needs, lit with it on hover and hidden while the node is still fog. Locked shows whichever need is missing. At load each extra need is checked: it must exist, sit in the same fan, and never need the node back.

  | Rocket | Grows from | Also needs |
  |---|---|---|
  | Dart | swept fins | needle spike |
  | Steel can | plating | big motor |
  | Two-step | decoupler | aluminium tube |
  | Drone | autopilot | cold gas |
  | Gunship | turret | plating |
  | Hauler | cargo | water tank |
  | Skipper | RCS | swept fins |

- **Exhaust is what's burnt** (`game/exhaust.ts`), coloured as the real thing:

  | Exhaust | Burnt by | Looks |
  |---|---|---|
  | sugar | the junk and early solids | orange in grey-white smoke |
  | powder | black powder, fireworks | sparks |
  | perchlorate | APCP, high-power solid, strap-ons | white-hot, dense white |
  | alcohol | alcohol and oxygen | pale blue tipped orange |
  | kerosene | pressure-fed, kerosene | yellow-orange to soot |
  | methane | methane and oxygen | blue-violet |
  | hydrogen | hydrolox | faint blue |
  | hypergolic | hydrazine and acid | red-brown |

  A fitted fuel decides a chemical engine's exhaust. An engine past chemistry (nuclear, fusion, antimatter) keeps its own exhaust and ignores the fuel's multipliers too. The pad plume is a table by family.
- **The radar is the arrows.** With no radar there are no edge arrows at all. The radar now hangs off the timer, costs $120 and reaches 1.2 screens, plus 40% a level.
- **New fuels:** hydrazine and acid (a side node off alcohol; burn 1.2, reach 1.2, throttles) and methane and oxygen (burn 1.05, reach 1.45, throttles).
- **The Heavy's research** is nuclear thermal → fusion drive → antimatter drive (isp 550, 800 and 1200). The fusion and antimatter drives have new art in `world/art/deep.ts`. A Heavy loaded with antimatter has about 11.7 km/s of Δv, against the Edge's 6.9.
- **Two shields:** the front shield (was the deflector) is strong but narrow. It's drawn as an arc over the nose and flares on a glance. The shield bubble is weak but all round.
