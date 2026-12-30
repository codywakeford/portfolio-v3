---
title: Terraverse
summary: "An open-source voxel universe that people make games in, and a world for Axon's agents to live in. Real planets, one engine, and any game you can describe running on top of it."
years: 2026–
role: Creator, solo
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
  - video: terraverse-terry-follows
    caption: "Asked in the chat to follow, Terry does. Terry is an Axon agent, with a body in Terraverse like any player's."
  - image: terraverse-game-planetarium
    caption: "A planet from orbit. Every part of it is a place you can stand."
  - image: terraverse-game-river
    caption: "Down on the ground: evening light over a river."
  - image: terraverse-delve-camp
    caption: "Delve, a dungeon crawler made as a Terraverse server. That's a monster in the camp."
  - video: terraverse-game-holdout-first-round
    caption: "Holdout, a zombies game made as a Terraverse server: an early first round."
  - image: terraverse-llm-house
    caption: "A house in Holdout, built by a language model."
---

## Somewhere to put a mind

While I was building the engine that became [Axon](/projects/axon), one question kept coming back: where will these minds live? You can knock up a small 2D simulator in an afternoon, and I did. But sooner or later you need somewhere open-ended, with a wide world, things to need, other people and no script.

The best design I know for that is a game like Minecraft or Terraria. I wrote mods so my agents could play both. They worked, but I was always working around somebody else's limits. I wanted to decide what an agent senses, plug its body straight into my [debugger](/projects/fleet), and change the world itself when an experiment needed it.

So I tried writing a voxel engine of my own, in Rust. I got far enough to learn how they work, and far enough to see how much was left. It was slow and full of bugs, and I shelved it.

Then I came across [Luanti](https://www.luanti.org) for the second time. It's an open-source voxel engine in C++, in development since 2010, and this time I understood what I was looking at. I forked it, spent a while poking at it to see how it worked, and then took it a long way from where it started.

## A universe, not a game

I've had ideas about how Minecraft could be better for years, and the fork gave me somewhere to put them. It became a hobby as much as a lab.

The idea it settled on is this. Minecraft is a wonderful engine with **one game** packaged in it. Everything else people have made with it, and they've made astonishing things, had to be fought for. I've written a Minecraft mod, and it still isn't easy.

Terraverse starts from the other end. The engine supplies a universe: planets, matter, physics, movement, multiplayer. **The game is something you put on top.**

<TerraUniverse />

A game is a **[server](https://terraverse.arclabs.it/docs/server)**: a set of rules, the mods it uses, and the worlds it starts from. Two very different ones run today as prototypes. [*Holdout*](https://github.com/artificial-cognition-laboratories/terraverse/tree/925326c18a83382859d96802b5cd2db3f6881b4a/registry/servers/holdout) is a round-based zombies game with guns, points and a shop. [*Delve*](https://github.com/artificial-cognition-laboratories/terraverse/tree/925326c18a83382859d96802b5cd2db3f6881b4a/registry/servers/poe) is a dungeon crawler with bosses, magic and a skill tree. They share an engine, a character and the way you move, and they feel nothing alike. Survival is the next one, and to the engine it isn't special. It's a server like the others.

## Made to be changed

I'm a fan of [Omarchy](https://omarchy.org) and the idea of **[malleable software](https://www.inkandswitch.com/essay/malleable-software/)**: programs their users are expected to reshape. It used to be hard to offer that. Give people hundreds of controls and somebody has to learn them all.

Agents change that. You can offer a deep, well-made set of controls and let people say what they want, while their agent does the work. That decided how Terraverse's modding is designed. The API is written for a person to read and **for an agent to be good at**: you describe an axe or a house, and never place a pixel or a block.

Where I'd like it to end up is a prompt inside the game, where you ask for something and it appears. The [Platform](/projects/terraverse-platform) page covers how far along that is.

## An agent with a body

The easy way to put an agent in a game is to give it commands: teleport here, place that. But then nothing it learns is about having a body.

So an Axon agent joins Terraverse **the way a player does**. Its body is a real copy of the game with no window, connected to the same server and moved by the same code as yours. It falls, climbs and gets stuck like you do.

<TerraBody />

You can be in the game with it, have it follow you, and talk to it in the chat, from a terminal or in Fleet.

What I like most is that **[what an agent may know](https://terraverse.arclabs.it/docs/agents/fit) is a setting**. It can have raw senses only: a picture, balance, touch. It can be handed the names of the blocks around it. Or it can have [skills](https://terraverse.arclabs.it/docs/agents/skills), such as finding its way somewhere, and those use only what the body has actually seen. The exact truth is recorded beside each run and never told to the mind. So Terraverse can be a laboratory: set up a situation, drop a mind in, and measure how much came from thinking and how much from being told.

## What's Luanti's, and what's new

I kept what Luanti is very good at: storing a huge world, sending it to players and drawing it. I replaced what makes a world itself: how the land is made, what it's made of, how things move, what you see on screen and how you write mods.

<TerraInherited />

Counting the engine and its libraries, about a third of today's code is still Luanti's, or about half with the graphics library included. The project wouldn't exist without it.

## Taking on a large codebase

An engine this old has grown together. The parts that simulate the world, host it and draw it were all reaching into each other, so you couldn't test any one of them alone.

There was no fixing that in one go. I decided what each part was allowed to know about, then had [a check](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/apps/game/scripts/check/boundaries.ts) **write down every existing violation and refuse any new one**. The number could only fall. It went from 139 to 21, and along the way the world could be started and tested without a server around it, which hadn't been possible before.

New systems start as a written note: the problem, the options, the choice, and later what was measured. There are over two hundred, and [they're public](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/.agents/planning).

## Where it is

You can [download it](https://terraverse.arclabs.it) for Windows and Linux. It's free, open source and updated often. The universe is in place, and it's now becoming what I wanted at the start: somewhere to put a mind.
