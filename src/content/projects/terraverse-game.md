---
title: Game
summary: "The engine and the game: a fork of Luanti that keeps its rendering, networking and map storage, and replaces its interface, world generation, movement and much of its simulation. Round planets from a code, matter with real chemistry, a body for Axon's agents, and multiplayer with no setup."
years: 2026–
role: Architect and director, solo
group: terraverse
order: 7
links:
  - label: Source
    href: https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/game
  - label: Play it
    href: https://terraverse.arclabs.it
media:
  - image: terraverse-game-main-menu
    caption: "The main menu, drawn in the game's own interface."
  - image: terraverse-game-create-world-earth
    caption: "Choosing a world: every planet and moon in the system is a place you can stand."
---

## What's Luanti's, and what's new

[Luanti](https://www.luanti.org) is an open-source voxel engine in C++, developed in the open since 2010. Terraverse keeps its rendering, meshing, networking and map storage. It replaces the menus and HUD with a Vue interface in embedded Chromium, the map generators with a planet, the movement with a physical body on Jolt, the liquids with the world's matter, the sky with space seen from where you stand, and the logins with ArcLabs accounts. It's diverged hard and doesn't track upstream.

The [engine's own code](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/game/src) is split three ways (the world alone, hosting it, and the client that draws it), and what each part may include is held by a check in the build. The [pure libraries](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/game/library) (the planet generator, matter, physics, creatures) have no engine dependencies at all, and the build fails if one reaches past its boundary.

## A body for an agent

The easy way to put an agent in a game is to give it an API: teleport here, place that. Its experience then has nothing in common with a player's, and what it learns doesn't carry anywhere else.

So an agent in Terraverse gets a **body**: a real game client with no window, joining the server as a player and moving through the same movement code a person's character uses. It falls, climbs and gets stuck the way you do. Its controls are the same as Axon's Minecraft body's, so agents written for one move to the other.

### How a body is leased

The pieces are [Axon](/projects/axon)'s ([its docs on worlds](https://axon.arclabs.it/docs/v2/concepts/agents-world)): the daemon runs worlds as labs, and an agent's mind asks it for a body.

1. The mind asks the daemon for a body, naming the senses it wants and the size of its vision.
2. The daemon asks the world's server, through `terra`, to place one. A warm body is reused if there is one; otherwise a new client starts and joins by the server's run secret.
3. The mind gets back an address and a single-use token, connects, and receives the body's manifest: its frames, senses and controls, and its skeleton as a URDF taken from the figure the game draws.
4. Readings flow one way and commands the other. On release, the body goes back to the warm pool and its controls lapse.

Every world speaks the same contract to the daemon, whether the daemon started it or it's the world you opened from the game.

### Senses, chosen

A body computes only what was leased. The [plan for bodies](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/sprint-126-axon-bodies.md) has every sense, the handshake and each phase as it was built.

- **Raw, as a player has them:** vision, depth, balance and acceleration, contact, posture, hunger and health, hearing.
- **Labelled:** the blocks around the body, named and with their matter; the creatures and players nearby; where it is on the planet.
- **Truth:** exact position and velocity, recorded for checking a run but never given to the mind.

Pictures are written to a ring of files in shared memory, not sent down the socket. A reading carries a reference to the file, and the mind's body module hands that file straight to the model, which wants an encoded image anyway.

### Measured

Each stage of the build was measured before the next was planned ([the numbers, as recorded](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/sprint-126-axon-bodies.md#built)):

- **A blind body** (no vision) took about 245 MB of private memory and about 10% of a core. Most of that was the client preparing textures and meshes it never draws, which is the next thing to cut.
- **A seeing body** at 320×240 took about 424 MB and about half a core, most of it meshing the blocks around it and drawing them.
- **A first lease** took about 4.4 seconds, most of it the first join downloading the server's content; about a second after that.
- In the first test, a body walked, sprinted about 8 metres in 3 seconds, turned exactly as commanded and spoke in chat. Terry, the Cognet agent, walked and turned in a world from the player's own list.

The plan had a fallback ready: if fifty seeing bodies cost too much, the next step was one process hosting many bodies over a shared map. It's to be done only if the numbers call for it.

### From inside the game

The other way in is from the game ([its plan](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/sprint-127-agents-in-your-world.md)). Open the palette's agents list and you see your agents: each one idle, starting, here or elsewhere. Pick one and the daemon attaches to the world you're playing and launches it into a body there. It's a player like any other: it shows in the player list and you talk to it in chat. Leave the world and the agents you brought go with you.


**Left to do:** depth isn't wired; a body sees only the near world (no far view, space or water in its eye yet); a blind body's cost is to be cut before measuring ten and fifty bodies.

## A planet from a code

A world is a code: a seed, the land settings that differ from the default, and its solar system. Everything about the land is a function of that code and a place on the sphere, never of a block's x and z.

**It's deterministic.** Anything that decides the land is worked in fixed-point numbers, so the same code makes the same planet on any machine; floats are only for what's drawn. A code must never quietly change meaning: a change to the generator bumps its version, and a test pins what each version makes.

That one decision pays for a lot. A client can make the distant land itself instead of being sent it, and a server never has to store land nobody has touched.

## Round, and still made of blocks

Blocks want a square grid; a sphere doesn't have one. The planet is six square faces laid round the sphere. Inside each face, blocks stay as close to ordinary square blocks as the sphere allows, and the distortion is spread through bands along the edges and corners, so there's no seam, gap or step to walk over.

I didn't pick a tolerance up front. The plan was to measure every cell's edge, angle, area and height against an ordinary block across every planet size, then set the budget from what the measurements showed.

A round planet gives a lot for free that a flat world has to fake: day and night, seasons and years come from the spin and the orbit, and how much sunlight reaches a place depends on where it is on the globe. Press `V` for the planetarium: the whole solar system, zooming from orbit down to a single block.

## Land with a history

At first the land was noise, and erosion wore down shapes nothing had built. You could see it in the numbers: river profiles fell far more gently than rivers on uplifted land do. So the land became the product of a history instead ([the plan](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/sprint-89-plates.md)).

The planet's grid (64,002 cells round the sphere) holds crust: continental or oceanic, its thickness and age, the plate it rides, and how it formed (a craton, a mountain belt, an arc, a rift, ocean floor). Plates move, mountains rise where they meet, erosion wears them down, and climate and rivers follow. The method draws on published work on procedural tectonics, read as papers; nothing was copied.

<!-- EDIT: an in-game shot of mountains or a coastline from the air would carry this section. -->

## Water

A river's sloped surface only holds while water keeps arriving at the top and leaving at the bottom. Simulate it locally and it levels out like a pond. So **a river is a channel with a known discharge, and the local simulation is a window onto it** ([the plan](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/sprint-115-rivers.md)). Each scale reads only the edges of the scale above: the sea is a reservoir held at its level, a river a flow set by the rain upstream.

The aim is one water system from the planet down to the ripple, where what you do upstream reaches downstream: block a river and it overflows; dam a valley and the valley fills; cut an outlet and a new river finds its own way.

## Matter

Everything is made of elements and compounds, blocks and air alike. The data covers [all 118 elements](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/game/assets/matter) and the substances the game models; given a temperature and pressure, the engine says what state a substance is in.

Reactions are data too ([the plan](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/sprint-08-reactions.md)): reactants and products, the heat each releases, and rates by Arrhenius. **The engine refuses any reaction that doesn't balance**, element by element. Because a block's composition is known, its weight, strength, grip and transparency come from what it's made of, and chemistry between materials follows from it. The engine never knows "coal" or "bronze" by name.

The same simulation runs the scenes in [the game's wiki](/projects/terraverse-community), each checked in CI by running it.

## Air you can see

Each body's sky is worked out from its air: the gases, dust and haze on its card, and the colour of its star. Rayleigh and Mie scattering are kept in small tables (after Hillaire's 2020 paper on sky rendering; [the plan](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/arc-atmosphere.md)), so drawing the sky is a lookup. Earth's coefficients are checked against published values in a test; a body with no air gets no sky. A sulphurous moon gets a yellow sky because of what its air is, not because anyone painted it.

## Cheap where it can be

The world is far bigger than any machine can step in full, so every simulated thing runs at the cheapest tier that stays honest ([the design note](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/simulation-scales.md)):

- **Live** near a player: everything, step by step.
- **Settled** further out: rates, not steps, measured from the live model rather than written separately, so the two can't drift apart.
- **Scheduled** far away: nothing runs; the next event waits on a timer.
- **Frozen** at rest: nothing, until touched.

Handovers between tiers conserve matter, energy and time: a boiler that ran unseen for an hour burned exactly an hour of coal. It's the same idea as Cognet's many speeds, met from the other side.

## Playing together

There are no server passwords: everyone is their ArcLabs account. A world played alone lets its one player in at once; a hosted world admits by a single-use ticket; a server on this machine admits whoever holds its run's secret. Permissions are named (`core:fly`, a mod's `commands:kick`), roles are sets of them, and the world's owner is always its admin.

The goal: a friend clicks Join and lands in your world ([the plan, with what was checked](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/sprint-24-join.md)). No ports, no addresses, no passwords.

- **Hosting.** Signed in, your world runs as a real server. In the background, it asks your router to open a port and finds its public address. In the first live test that address was known 63 ms after the server started, and the world never waits on it.
- **Joining.** The joiner's game asks ArcLabs, which checks you're friends and the world is open to them, then hands back a single-use ticket and the host's address.
- **Hole punching.** The host hears of the join within a second and sends packets toward the joiner while the joiner keeps knocking, so each side's router expects the other.
- **The relay.** When neither side's network allows a direct connection, traffic goes through a relay.

When it fails, it says why in plain words ("your games can't reach each other directly"), rather than hanging. Builds must match, or both sides are told which they're on.

The relay is its own small app, [`apps/relay`](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/relay), running on a small VM of my own.

## Also in the world

- **The far view:** the land out to the horizon, made by the client from the same code, at coarser grain further out.
- **Plants:** species grown from a set of traits, so a mod, or a model, can describe a tree and get a believable one. Species are picked by eye in a lab of their own.
- **Creatures:** bodies from a plan (four legs, a bird, two legs) and genes, each walking by its own gait. The first wildlife and enemies are in; behaviour is early.
- **Movement:** poses generated offline by an AI model, mapped onto the game's skeleton and blended: running uphill, drawing a bow, climbing. Rough, but there.
- **Machines:** parts, joints, suspension and engines on Jolt physics; cars that drive.

**Not there yet:** boats, aircraft, swimming, breaking things by tool and material, electricity, and a survival loop tying it all together.
