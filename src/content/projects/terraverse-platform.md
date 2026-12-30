---
title: Platform
summary: "How do you let anyone make a game in your universe, and give it to someone else? Servers, mods and a registry, with an API designed so that you, or your agent, can describe what you want instead of placing it block by block."
years: 2026–
role: Creator, solo
group: terraverse
order: 8.9
links:
  - label: Docs
    href: https://terraverse.arclabs.it/docs
  - label: Registry
    href: https://terraverse.arclabs.it/registry
  - label: Source
    href: https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/cli
media:
  - video: terraverse-game-holdout-first-round
    caption: "Holdout, built only on the public mod API: an early first round."
  - image: terraverse-delve-camp
    caption: "Delve, on the same API: another kind of game altogether."
  - image: terraverse-delve-tree
    caption: "Delve's skill tree, a screen written as a Vue component."
  - image: terraverse-delve-wilds
    caption: "Outside Delve's camp."
  - image: terraverse-llm-lodge
    caption: "A lodge in Holdout, built by a language model."
  - image: terraverse-llm-yard
    caption: "The yard outside, with its watchtower."
  - image: terraverse-game-library
    caption: "Mods in the game's library."
  - image: terraverse-docs-server
    caption: "The docs: how servers, worlds and rules fit together."
---

## What it is

If [Terraverse](/projects/terraverse) is a universe people make games in, this is the making part. There are two things you can build:

- A **mod** adds something: weapons, creatures, furniture, a kind of magic.
- A **server** is a whole game: its rules, the mods it uses and the worlds it starts from.

A command-line tool, `terra`, makes them, runs them in the real game while you edit, and publishes mods to a registry.

```bash
terra mod init kilns --scope @you   # a new mod, installed and typed
cd kilns && terra dev               # play it, reloading on every save
terra publish                       # onto the registry, under your @scope
```

Mods are TypeScript, and their screens are Vue components. They're loaded while the game runs, so nobody has to rebuild an engine or move files between folders.

## A game small enough to share

A server doesn't contain much. Its mods are names and versions, fetched when they're needed. Its worlds are a [short code](/projects/terraverse-game) plus whatever has been changed. So a whole game is a small package.

That's what makes the idea work. I shouldn't have to host Holdout for you to play it. You should be able to press play, have your own copy start on your machine, and invite your friends. One evening it's zombies, the next it's survival.

Mods are published this way today. Publishing whole servers is designed and [documented](https://terraverse.arclabs.it/docs/server/publish), and is the next piece to build.

## Describe it, don't place it

Making a mod easy to *write* isn't enough, because most of a game is content. Somebody has to draw the axe and build the town.

An agent is bad at that if you ask for pixels and coordinates. It's guessing at numbers it can't see. It's much better when it has **a language for the thing itself**. So Terraverse has [one for objects](https://terraverse.arclabs.it/docs/mods/api/shape):

```ts
const pickaxe = shape.union(
    shape.capsule({ from: [3.5, 1], to: [10.6, 10.8], r: 0.85, material: oak }),   // the haft
    shape.arc({ at: [5.7, 4.4], radius: 8, r: 1.35, from: 108, to: -10,            // the head
                taper: 0.75, depth: 0.8, material: bronze }),
)
```

From that one description the engine draws the picture in your inventory and the model in your hand, in the game's own light. There are no image files to make.

And it has [one for places](https://terraverse.arclabs.it/docs/mods/api/game/scenes):

```ts
const hut = scene.building("hut", {
    at: [0, 0], size: [10, 8], storeys: [4, 3], walls: "core:stone_bricks",
    roof: { kind: "gable", block: "core:slate", overhang: 1 },
})
hut.south.door("hut door", { width: 2 })
hut.stairs("hut stairs", { at: [2, 2], toward: "north", width: 2 })
```

It works by **names and relations, not positions**. "A door in the south wall" can't end up floating in a field. Then the scene is [checked](https://terraverse.arclabs.it/docs/cli/view) before it's ever built: can you walk to every room, does each window look out on open ground? It's drawn from several angles too, so whoever wrote it, a person or an agent, can look and try again.

<Figure image="terraverse-llm-house" caption="A house in Holdout, built by a language model through this API." />

The largest scene so far is [a town of thirteen buildings](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/registry/servers/holdout/mods/horde/server/town/index.ts), with an inn, a bank vault and a chapel. That check caught a shop wall standing in front of the sheriff's window.

## Where should a mod run?

**Inside the engine**, it's simple. A mod asks what block is there and gets the answer. But one bad mod can bring the whole server down.

**Outside it**, a crash is contained. But each question now crosses to another process, and by the time an answer comes back the world has moved. Every mod author ends up coping with answers that are out of date.

I wanted both, and got there by giving mods a moment when the world holds still.

<TerraStep />

On each step the engine tells the mods what's happened, then waits. While their code runs, it [answers their questions](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/apps/cli/src/runtime/channel.ts) in order. When they've finished, the world moves on. A mod's author can read a block, change it and read it again, and never think about the other process. If a mod crashes, that process restarts and the server carries on.

The price is that a slow mod slows the server. I took that on purpose, because it keeps every mod simple to write, and that matters most here.

## Proving it's enough

An API designed by the person who also owns the engine has a weakness: whenever it falls short, they can cheat.

So I made games with it. **[Holdout](https://github.com/artificial-cognition-laboratories/terraverse/tree/925326c18a83382859d96802b5cd2db3f6881b4a/registry/servers/holdout)** has its own arena, weapons, points, shop and interface. **[Delve](https://github.com/artificial-cognition-laboratories/terraverse/tree/925326c18a83382859d96802b5cd2db3f6881b4a/registry/servers/poe)** has bosses, spells, levels and a skill tree. Both use only what any mod author has. When the API couldn't do something they needed, the API got fixed.
