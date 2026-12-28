---
title: Community
summary: "terraverse.arclabs.it: where the game is downloaded, where accounts are made, where mods and games are published and found, and where the docs live. In the game, a wiki whose pages run the real simulation."
years: 2026–
role: Architect and director, solo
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
  - image: terraverse-site-hero
    caption: "terraverse.arclabs.it, where it's downloaded."
  - image: terraverse-site-registry-discover
    caption: "The registry: mods, server packs and games."
  - image: terraverse-game-library
    caption: "The same registry, in the game's library."
  - image: terraverse-docs
    caption: "The docs: how servers, worlds and rules fit together."
---

## The site

[The site](https://terraverse.arclabs.it) is where the game is downloaded, with the visitor's system detected, and where everything else hangs: the docs, the registry and accounts. The landing page and the docs are pre-rendered; registry pages render on request with a short cache, so a newly published mod shows up within a minute and every page has real HTML for search engines.

The landing page itself came from [a brief](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/landing-brief.md): three agents, each in its own copy of the repo, built a page from scratch, and the best one shipped. The brief's fixed rules were the interesting part to write: claim only what exists, and use only real imagery from the engine, the generator or the game, never mockups or generated art.

<!-- EDIT: check the shipped landing is the one from that brief, and whether to say more about how it was judged. -->

## The registry

Mods, server packs and games are published to [one registry](https://terraverse.arclabs.it/registry) and found from the site or from the game's library. A person can make an account on the site ([the plan](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/sprint-121-the-registry-for-real.md)), choose a name, sign [`terra`](/projects/terraverse-cli) in with a code, [publish a mod](https://terraverse.arclabs.it/docs/mods/publish) with its categories, and see it on Discover, with its readme, versions and source.

The game's own mods are published there like anyone's, under the `@terraverse` name, and CI publishes them, checking the art each one carries against what `terra` would draw.

Accounts are ArcLabs accounts, shared with Axon, so usernames follow one rule across both and ArcLabs stays the judge of what's taken.

## The docs

[The docs](https://terraverse.arclabs.it/docs) explain how [servers](https://terraverse.arclabs.it/docs/server), worlds and rules fit together, and [the mod API](https://terraverse.arclabs.it/docs/mods). They were written before the API was built: the pages were the design, and building the API meant making them true.

## The wiki

In the game, the wiki shows what everything is made of and how it behaves, without telling the player what to do with it. [Its pages](https://terraverse.arclabs.it/wiki) aren't animations: **every scene runs the real engine**, a small box of blocks with the same matter, heat and reactions as the world. Copper carries heat along a rod far faster than wood does; wood burns in air but only chars in nitrogen; ice holds at 0 °C until it has taken in the heat to melt.

Every scene is checked in CI by running it. When the wiki first landed ([the plan and its outcome](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/sprint-16-wiki.md)), all 35 of its demos had to run for a simulated minute and make what they claimed to make; getting there found five real bugs in the chemistry, including a rusting demo with no water in it.

## Friends

Signed in, you see which friends are online and join their worlds from the menu, with no setup; how that works is on [Servers and mods](/projects/terraverse-servers).

<!-- EDIT: a Discord, or anywhere players gather, belongs here if there is one. -->
