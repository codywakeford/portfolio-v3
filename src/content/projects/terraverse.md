---
title: Terraverse
summary: "An open-source voxel universe of round planets, where rivers can be dammed, skies take the colour of their air, and agents built in Axon can be spawned into the world. A fork of Luanti, rebuilt around a new design."
years: 2026–
role: Architect and director, solo
group: terraverse
order: 7
links:
  - label: terraverse.arclabs.it
    href: https://terraverse.arclabs.it
media:
  - image: terraverse-game-create-world-earth
    caption: "Creating a world: the planet you'll stand on, chosen from its solar system."
  - video: terraverse-game-holdout-first-round
    caption: "Holdout, a game made entirely as a server pack: the first round."
  - image: terraverse-game-main-menu
    caption: "The game's main menu."
  - image: terraverse-game-library
    caption: "The library in game: games and mods from the registry."
  - image: terraverse-site-hero
    caption: "terraverse.arclabs.it, where it's downloaded."
  - image: terraverse-site-registry-discover
    caption: "The registry: mods, server packs and games, made by anyone."
  - image: terraverse-launcher-hero
    caption: "The launcher: one button, always the latest build."
  - image: terraverse-launcher-versions
    caption: "Every release, with its notes. Any version can be pinned."
  - image: terraverse-launcher-settings
    caption: "Launcher settings: builds, what happens when the game starts, storage."
  - image: terraverse-docs
    caption: "The docs: how servers, worlds and rules fit together."
---

## Why a game

If you're building minds that are meant to be general, you need somewhere open-ended to try them. A survival game is a good test: an open world, needs to meet, no fixed script.

I first wrote mods for Minecraft and Terraria so Axon agents could play. They worked, but they weren't good enough for research: too many limits, too many things to work around. Then I found Luanti (formerly Minetest), an open-source voxel engine in C++ developed in the open since 2010, and forked it.

It started as a side project. It turned into a universe where games are played, one of them a survival game in the line of Minecraft.

## Shipped, not a prototype

Terraverse is something people can download and play. It has a site, docs, a launcher that keeps it up to date, a library of games and mods, and a release most days: 39 game releases since 24 October, each with notes. The pictures at the top of the page are all from what's shipped.

<Figure caption="TODO: an Axon agent spawned in the world from the # menu." />

## Built for agents

- **Axon is built in.** Press `#` in game for a list of your agents, spawn one, and change its mind or its senses.
- **Mods are TypeScript.** The Lua modding layer is replaced by a TypeScript API. Mods and server packs (whole games) are published to the same registry as Axon's. One pack, Holdout, is a round-based zombies game (the clip at the top) with its own map, weapons and interface.

- **An API made for language models.** Objects are described by shape and size, not pixels. The engine renders the description, photographs it for the icons and keeps the 3D shape as the real item. I once left a model running overnight on furniture and came back to a full set, as good as a popular furniture mod.

## Round planets

The world is a sphere. It's cut into segments, each its own grid of blocks, curved north to south and east to west. That keeps building on blocks playable while horizons curve and the distances stay large.

A round planet gives you a lot for free that a flat world has to fake. Day and night, seasons and years come from the planet's spin and orbit. How much sunlight reaches a place depends on where it is on the globe.

Press `V` for the planetarium: the whole solar system, every planet visitable, zooming from orbit down to a single block.

## Water

Rivers form a network across the whole globe, and how much water a river carries depends on the rain upstream. Dam a valley and it fills; downstream runs dry. Plants and animals downstream dying off is designed in, not yet built.

## Matter

Everything is made of elements and compounds, blocks and air alike. Because a block's composition is known, chemistry between materials follows from it. Because the air's composition is known, the sky's colour is worked out from it, so a sulphurous moon gets a yellow sky.

<Figure caption="TODO: a sunset on two worlds with different air." />

## Also in the world

- **Terrain:** mountains, deserts, coastlines. Still buggy in places.
- **Movement:** poses generated offline by an AI model, mapped onto the game's skeleton and blended. Running uphill, drawing a bow, boxing, free running: rough, but there. Many sounds are generated the same way.
- **Plants:** classical generators turn a set of traits into a species, so a mod, or a model, can describe a tree and get a believable one.
- **Blocks:** a quarter of a metre for playing on. The ground is ray-marched, so the size is chosen for editing, not to save compute.
- **Interface:** built on CEF, in frosted glass: square, with a two-pixel edge.

## How it's built

The new code here was written by agents. What's mine is the design: what the world is made of and how it behaves, how the project is organised, the coding and testing standards, and the research behind each system.

The engine at the core is still largely Luanti's code, and the credit is theirs. Around it the project is reorganised into separate apps: the engine, the game, a server, a CLI that can start any server, a launcher, a relay and the site. Multiplayer runs on my own servers.

## Where it stands

It runs, and it can be downloaded for Windows and Linux. It's open source and free to play, multiplayer included. If it ever finds players, hosted persistent worlds are a way for it to pay for the lab.
