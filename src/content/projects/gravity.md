---
title: Gravity simulator
summary: "Thousands of particles, all pulling on each other, in C++. The project where I first got properly into algorithms and data structures."
years: "2024"
role: Experiment, solo
group: small
order: 14
links:
  - label: Source
    href: https://github.com/codywakeford/C-Gravity-Sim-v2
  - label: The first version
    href: https://github.com/codywakeford/gravity-sim
media:
  - video: own-gravity
    caption: "Moons pulled apart by gravity: 18,432 particles, drawn at 60 frames a second."
  - video: own-gravity-first
    caption: "The first version, with a few bodies and a lot of debris."
---

## The problem is the crowd

Gravity is one short equation. The trouble is that everything pulls on everything else. A hundred particles make about ten thousand pulls to work out each step, and twenty thousand make four hundred million.

I wanted moons made of thousands of particles that could collide and tear each other apart, while I watched. So the real question was: **which of those pulls can you skip?**

## Far away, a crowd is one thing

If you're far enough from a cluster, you can't tell it from a single heavy particle at its centre. That's the idea behind the [Barnes–Hut method](https://en.wikipedia.org/wiki/Barnes%E2%80%93Hut_simulation), and it needs a data structure to work: a **quadtree**.

You put the whole scene in a square. Wherever a square holds more than one particle you cut it in four, and keep cutting. Then every square is given its total mass and its centre of mass.

<GravityTree />

To move a particle you walk down from the top. If a square is small for its distance, you take it as one pull and stop. If it isn't, you look inside. One number sets how fussy to be, trading accuracy for speed.

## Close by, only the neighbours matter

Collisions are the opposite problem. A particle can only touch what's right beside it, so distance doesn't blur anything; it rules it out. For those I used a plain grid, with cells the size of a particle. Each one checks its own cell and the eight around it.

Two problems about the same particles, and two different structures. That was the lesson that stuck: **the shape of the question picks the structure.**

## Making it quick

With the algorithm right, the rest was finding out where the time went. I split the work across the processor's cores, put a timer on each stage, and profiled it. The tree is rebuilt every step, so I kept its squares in a pool to be used again, instead of asking for new memory each time.

It got to about twenty thousand particles in real time. I wrote it by hand, in a language I was still learning, over two weeks in December 2024.
