---
title: CLI
summary: "terra, the Terraverse command-line tool: make servers and mods, play them as you edit, and publish them to the registry. It's also the process that runs every TypeScript mod for the engine, so a broken mod can never take a server down."
years: 2026–
role: Architect and director, solo
group: terraverse
order: 8
links:
  - label: Docs
    href: https://terraverse.arclabs.it/docs/cli
  - label: Source
    href: https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/cli
media:
  - video: terraverse-game-holdout-first-round
    caption: "Holdout, built only on the public mod API: the first round."
  - image: terraverse-game-library
    caption: "Games and mods in the game's library, published with terra."
---

## Three commands

```bash
terra mod init kilns --scope @you   # a new mod, installed and typed
cd kilns && terra dev               # play it, reloading on every save
terra publish                       # onto the registry, under your @scope
```

That's the whole loop for someone writing a mod ([the CLI's docs](https://terraverse.arclabs.it/docs/cli)): make one, play it in the real game while you edit, and publish it. `terra` is the only thing that understands server and mod folders (package files, TypeScript, bundling), so the engine never has to.

## Mods are TypeScript

Luanti's mods are Lua. Terraverse's are TypeScript, and only TypeScript: there's no Lua left in the engine. The API was designed docs-first, so [the pages on the site](https://terraverse.arclabs.it/docs/mods) were the spec and the work was making them true.

**A mod runs in a sidecar, not in the engine** ([the plan](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/sprint-119-ts-mods.md)). The engine starts a separate process, `terra runtime`, and talks to it over one socket. A crash in a mod is a restarted process, never a dead server, and reloading a mod is restarting it.

**Mods touch the world only inside a window** ([a mod's lifecycle](https://terraverse.arclabs.it/docs/mods/lifecycle)). Each server step, the engine sends one message (joins, timers, events) and waits. The sidecar runs the handlers, lets their promises settle and answers that it's idle; until then, the engine answers its calls. So reading the world is synchronous from a mod's side, and a read always sees the write before it, because one ordered channel carries both.

The wire's messages are declared once, in TypeScript, and the C++ side is generated from that declaration, so the two can't disagree.

## What the engine reads

`terra prepare` turns a server folder into [`.terra/`](https://terraverse.arclabs.it/docs/mods/structure/dot-terra): a bundle per mod, the load order and a manifest. That's the contract: the engine reads `.terra/` and the world's save, never a package file or TypeScript. A mod's art (its icons and the shapes it's held as) is drawn once, when it's prepared, never while the game is starting; a published mod carries its art with it.

[`terra serve`](https://terraverse.arclabs.it/docs/cli/serve) runs a [server folder](https://terraverse.arclabs.it/docs/server); the game lists it as running on this machine, and you join it. It's the ground Axon stands on too: an agent's body joins a world `terra` runs, and `terra attach` speaks the same contract for a world the game opened itself.

## One address for every place

Every place is a [`terra://` address](https://terraverse.arclabs.it/docs/cli/ref): a server (`terra://localhost:30000`), a fresh universe from a code, a published server (`terra://@scope/name`), a friend's open world (`terra://friend/name`). One grammar, parsed by `terra` in TypeScript and by the engine in C++, both held to the same table of examples. An address never carries a secret, and a link from outside the game never joins without asking.

## Holdout: proof the API is enough

[Holdout](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/registry/servers/holdout/README.md), the clip at the top, is a round-based zombies game: an arena, rounds that get harder, points to spend, a pistol to start and a shotgun bought off the wall. It's built **only on the public mod API** ([the plan](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/sprint-186-holdout-prototype.md)). The rule was that whatever the API couldn't do got fixed in the API, never worked around in the mod. The arena is built by the mod in code, not shipped as a map, so it can't break when the world's generator changes. The zombies are the same creatures the world uses, and the weapons the same arms a player holds.

It ships with the game: pick it from the list and the game starts its server on your machine and joins it.

## How it's built

Bun, compiled to a single binary and shipped beside the engine. The [commands](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/cli/src/cli/commands) are kept apart from [the work](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/cli/src/terra): one layer takes arguments in and gives output and an exit code back; underneath it, projects, preparing, the dev loop, the engine, the account and the registry are each their own module. Publishing is tested against ArcLabs' staging backend, and the sidecar is tested inside a headless server.
