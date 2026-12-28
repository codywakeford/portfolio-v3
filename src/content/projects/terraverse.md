---
title: Terraverse
summary: "An open-source voxel universe of round planets, built as somewhere for Axon's agents to live. A fork of Luanti, rebuilt around a new design, and split into apps: the game, terra, the launcher and the site. Released 39 times since 24 October."
years: 2026–
role: Architect and director, solo
group: terraverse
order: 6
links:
  - label: terraverse.arclabs.it
    href: https://terraverse.arclabs.it
  - label: Source
    href: https://github.com/artificial-cognition-laboratories/terraverse
  - label: Planning notes
    href: https://github.com/artificial-cognition-laboratories/terraverse/tree/master/.agents/planning
media:
  - image: terraverse-game-main-menu
    caption: "The game's main menu."
  - image: terraverse-site-hero
    caption: "terraverse.arclabs.it, where it's downloaded."
  - image: terraverse-launcher-hero
    caption: "The launcher: one button, always the latest build."
  - video: terraverse-game-holdout-first-round
    caption: "Holdout, a game made entirely as a server pack: the first round."
---

## Why a game

If you're building minds that are meant to be general, you need somewhere open-ended to try them. A survival game is a good test: an open world, needs to meet, no fixed script.

I first wrote mods for Minecraft and Terraria so Axon agents could play. They worked, but they weren't good enough for research: too many limits, too many things to work around. Then I found [Luanti](https://www.luanti.org) (formerly Minetest), an open-source voxel engine in C++ developed in the open since 2010, and forked it.

It started as a side project for agents. It grew into a game engine of its own, with a survival game planned on top.

## The test for anything added

Every system had to answer one question before it went in ([the project's own rules](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/AGENTS.md)): *what possibilities or decisions does it create, can players work it out by watching and trying, and does it connect to what's already here?* The measure is whether people keep finding things to understand and problems worth solving, not how faithful the simulation is or how many features there are.

A few rules follow from that, and they run through every page below:

- **Emergence over prescription.** A few powerful primitives, not special cases. Water boils away on the Moon because of what water is, not because a rule says so.
- **The world is the game.** Ore sits where the geology put it, crops grow by climate, power comes from rivers and wind.
- **Realism serves play.** A law is modelled only as deep as it changes what a player decides.
- **Open and moddable.** The engine supplies mechanisms; mods, in TypeScript, supply the rules. The game's own content uses only the public API, so the API stays honest.

## The pieces

- **[Game](/projects/terraverse-game):** the engine and the world: round planets from a code, matter with real chemistry, rivers and skies, a body for Axon's agents, and multiplayer with no setup.
- **[CLI](/projects/terraverse-cli):** the command-line tool that makes, runs and publishes servers and mods, and runs every TypeScript mod for the engine.
- **[Launcher](/projects/terraverse-launcher):** installs, updates and runs any version of the game, from releases signed in CI.
- **[Community](/projects/terraverse-community):** the site, the registry, the docs and the in-game wiki.

## How it's built

The new code here was written by agents. What's mine is the design: what the world is made of and how it behaves, how the project is organised, the coding and testing standards, and the research behind each system. Each system started as a written plan, and each plan records what was decided, what was built and what was measured. There are over two hundred of them, and [they're all public](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/.agents/planning): they're the best record of how I work.

The engine at the core is still largely Luanti's code, and the credit is theirs. Around it, the project is reorganised into separate apps: [the game](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/game), [`terra`](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/cli), [the launcher](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/launcher), [the site](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/site), and [a small relay](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/relay) for multiplayer, and the engine's own code is split by what it may depend on, held by a check in the build.

## Where it stands

It runs, and it can be [downloaded](https://terraverse.arclabs.it) for Windows and Linux. It's open source and free to play, multiplayer included. There's no survival loop yet tying the systems together: the pages say what's built and what isn't. If it ever finds players, hosted persistent worlds are how it could pay for itself.
