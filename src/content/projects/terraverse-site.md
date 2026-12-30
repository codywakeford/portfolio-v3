---
title: Site
summary: "Where you download Terraverse, browse everything people have published for it, and learn to make something of your own."
years: 2026–
role: Creator, solo
group: terraverse
order: 8.6
links:
  - label: terraverse.arclabs.it
    href: https://terraverse.arclabs.it
  - label: Registry
    href: https://terraverse.arclabs.it/registry
  - label: Docs
    href: https://terraverse.arclabs.it/docs
  - label: Source
    href: https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/site
media:
  - image: terraverse-landing
    caption: "terraverse.arclabs.it: a universe to play in."
  - image: terraverse-registry
    caption: "The registry."
  - image: terraverse-mod-page
    caption: "A mod's page: what it does, its versions and its source."
  - image: terraverse-docs-intro
    caption: "The docs start with three things: server, world, mod."
  - image: terraverse-docs-server
    caption: "Each part of the docs opens with what the thing is."
---

## What's there

**The download.** [The front page](https://terraverse.arclabs.it) shows you the game, works out which system you're on and gives you the right build. Every picture on it was taken in the game.

**The registry.** [Everything published](https://terraverse.arclabs.it/registry) for Terraverse, to search and browse, each with its own page. It's where mods are shared today, and where whole games will be. The same registry can be browsed from inside the game.

**The docs.** [How to make a mod](https://terraverse.arclabs.it/docs), run a server or connect an agent. I wrote most of the modding pages before the API existed, as its design, and building it meant making them true.

There's also an early [wiki](https://terraverse.arclabs.it/wiki) of small experiments that run on the game's own chemistry.

## How it's built

It's a Nuxt site drawn in the game's own style. Accounts and the registry come from the same backend as [Axon's](/projects/platform), so one account covers both, with separate powers in each.
