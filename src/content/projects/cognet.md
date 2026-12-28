---
title: Cognet
summary: "An engine for minds, the way a game engine is an engine for games. A mind is one world of plain data and many small systems that each say what they read and write; the engine works out the rest."
years: 2025–
role: Designer, solo
group: axon
order: 4
links:
  - label: Docs
    href: https://axon.arclabs.it
media:
  - video: fleet-braitenberg
    caption: "A Braitenberg vehicle: two light sensors, two wheels, steering towards the light. No language model anywhere; the mind is arithmetic."
---

<Figure caption="TODO: a cognet's folder beside Fleet's graph of the same systems." />

## What it is

A game engine holds a game's world, runs its logic many times a second and draws the result. A cognet does the same for something that senses, believes and acts: a chat agent, a thermostat, a robot mapping a room.

The **body** is whatever the mind is attached to: a chat window, a simulator, a robot. It sends what it senses and does what it's told. The cognet never touches it directly, which is why the same mind can run in all three.

The name went Hexi, then Cognos ("cognitive operating system", a name that promised too much), then cognet: cognitive network.

## Four ways to write a brain

Most minds start as one loop: read the sensors, call a model, decide, act. That works until the mind grows. Perception, memory, maps and planning run at different speeds and depend on each other, and the loop becomes a tangle nobody can trace.

I went through several shapes before this one, each thrown away when it stopped fitting:

1. **Endpoints.** Parts of the brain called like a web API. The calls between them had to be wired by hand, and that wiring was the tangle.
2. **Loops over changes.** Each step, an array of what changed in the senses, which any module could read. Closer, but who ran when was still mine to arrange.
3. **An entity component system.** What games settled on decades ago. I didn't reach for it on sight: I spent a long time checking it fitted before committing.

## Why an entity component system

Games use ECS for cache locality. That's not why it's here. It's here because you write less code.

- Everything the mind believes lives in **one world**, as plain data: components.
- Every piece of logic is a small **system** that declares what it reads and what it writes.
- From those declarations the engine works out the order, and runs a system when what it reads has changed, or on a beat it names.

Nobody wires the call graph by hand. It falls out of the declarations. That also gives **multi-rate cognition** for free: different parts of the mind run at their own speeds.

In Terry, the experimental embodied agent, a `rhythm` system written in Rust strikes each beat at its own rate, and attention caps the rates. When the scene is mapped and quiet, perception slows; when something changes or moves, it speeds up.

```ts
// a system says what it reads and writes; the engine decides when it runs
export const focus = defineSystem({
	reads: [Salience],
	writes: [Focus],
	run(world) {
		// look closely where it's most worth looking, and not looked at lately
	},
})
```

<!-- EDIT: the snippet shows the shape, not the exact API. Swap in a real system from Terry. -->

### Three languages, one API

Any part of a mind can be written in TypeScript, Rust or Python: not three APIs, one, spoken three ways. Types are declared once, in whichever language you like, and the other two are generated, so every system sees the same components natively. The engine runs each where it belongs: Python in its own process, so a slow model never holds up a tick; Rust in-process, its arrays crossing as memory, not copies. The debugger answers the same questions whatever a system is written in.

### Checked before the first tick, enforced every run

Before anything runs, every declaration is checked and every problem reported at once: two systems writing one component, a component read that nothing writes (it would read nothing forever), a system started by something nothing writes (it would never run), a cycle. A cycle is refused with its fix: make one side read last tick's value instead.

Then every run is watched. Reading or writing anything a system didn't declare fails that run, every time, whether or not it mattered, and the failure is recorded with the values it read. The declarations aren't documentation; they're enforced.

### Fast and slow, in one mind

A mind has reflexes and it has thought. A depth model that takes forty milliseconds can't sit in a tick that has fifty. So systems come in three speeds: plain ones run in the tick, in order; worker ones run in the tick on another core; async ones run beside the tick and their writes land when they finish, on a later tick, about the picture they were asked about. The slow never holds up the fast.

## The mind and the machine

An agent's owner and its mind's author are usually different people. The mind comes from the registry, written by someone else. The agent belongs to its user. The machine has its own hardware and drivers, and rules about what may be touched. One mind may not fit every machine.

The answer ended up looking like drivers:

- **A cognet names roles, not models.** It asks for a class of model ("a fast one that sees", say), never a particular one. Which model fills a role is decided at boot, from the providers the user declared.
- **The agent says what's allowed:** which providers, which hardware, what permissions.
- **The kernel is the only door out.** Every call to the outside goes through it. A machine's profile sets the ceiling, an agent can only narrow within it, and the operating system confines the process too (namespaces and cgroups).

I call it a kernel because it does a kernel's job a level up: it mediates access to resources for programs it doesn't trust, and uses the Linux kernel to do it.

## Research on top of it

Both are experimental, and I'd describe them that way in any conversation.

- **Terry** is an attempt at a general embodied agent: perception in layers (measure, align, detect, group, enrich), attention, rhythm, and three kinds of memory (long-term on disk, short-term in the world, working memory as the focus).
- **[Locus](/projects/locus)** is a memory system: every memory at a point in a space of named, graded properties, so it can be filtered, ranked and merged, and says why it matched. It has its own page.
