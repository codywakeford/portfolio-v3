---
title: Cognet
summary: "An engine for building minds, the way a game engine is for building games. You write small parts that say what they read and write. The engine works out the order, runs fast and slow parts together, and lets the same mind meet a body it has never seen."
years: 2025–
role: Designer, solo
group: axon
order: 2
links:
  - label: Docs
    href: https://axon.arclabs.it/docs/v2/cognets
  - label: Source
    href: https://github.com/artificial-cognition-laboratories/axon/tree/main/libs/axon/cognet
  - label: The default cognet
    href: https://github.com/artificial-cognition-laboratories/axon/tree/main/registry/cognets/default-mk2
media:
  - video: terraverse-terry-follows
    caption: "A mind with a body in Terraverse. Terry's cognet is five small systems: they sense, decide and move."
  - video: fleet-braitenberg
    caption: "The smallest useful mind: two light sensors, two wheels, steering towards the light. No language model; the mind is arithmetic."
  - video: fleet-glade
    caption: "Glade: a creature surviving in a grid world, with you as the monster."
---

## What it is

A **cognet** is a mind you can program. It's the part of an [Axon](/projects/axon) agent that senses, believes and decides.

I built the engine because nobody knows the right design for a mind yet, me included. [ArcLabs](/projects/arclabs) has that argument. An engine lets you try a design, watch it run and change it, without rebuilding everything underneath.

Two questions shaped it. How do you program something that does many things at once, at different speeds? And how does it work in a body its author has never seen?

## Many things at once

Most agents are a loop: sense, think, act, repeat. That holds until thinking takes three seconds and balance can't wait that long.

So you split it up, and then the parts need connecting. My first answer was endpoints inside the brain, parts that call each other. The calls became the problem. Every new part had to be wired to the others by hand, and soon no one could follow a decision through the callbacks. Next I tried loops over arrays of what had just changed. That was closer, but I was still arranging who ran when.

What I needed was a way to describe **many things continuously happening to shared state**, instead of a chain of steps.

Games have had one for years, called an **[entity component system](https://en.wikipedia.org/wiki/Entity_component_system)**. I'd never built a game with one. Coming from web development it seems odd at first, because nothing calls anything. I spent a while working out why games do it before I trusted it here. Then it clicked:

- Everything the mind believes sits in one **world**, as plain data.
- Each piece of logic is a small **[system](https://axon.arclabs.it/docs/v2/cognets/concepts/systems)**, which declares what it reads and what it writes.
- The engine works out the order from those declarations.

<CognetGraph />

Games usually pick this design for speed. I picked it because **you write less code, and nothing gets lost**. To add a part, you say what it needs and what it produces. There's no list of calls to update.

Here's a whole system, from a thermostat:

```ts
export default defineSystem({
    reads: ["temperature"],
    writes: ["heating"],

    run() {
        for (const room of ecs.query({ components: ["temperature"] })) {
            const on = room.temperature.celsius < TARGET
            ecs.set({ id: room.id, components: { heating: { on } } })
        }
    },
})
```

One rule keeps it honest: **each belief has exactly one writer**. If two systems both write `heating`, [the engine refuses](https://github.com/artificial-cognition-laboratories/axon/blob/15db672d545e4015d61ec8960719845c13054694/libs/axon/cognet/src/schedule/access.ts) to run the mind and names them both. It's strict, and sometimes means writing a third system to weigh two sources against each other. But "where did this belief come from?" always has one answer, and [Fleet](/projects/fleet) is built on that.

## Fast and slow, in one mind

A reflex has to run now. A question to a language model might take seconds. If they share a clock, either the reflex waits or the thought is cut short.

<CognetRates />

So a system can run in the tick, on another core, over several ticks, or beside them entirely. When a slow answer comes back it lands at the start of a later tick, as a belief about the moment it was asked about. The reflexes carry on throughout, using what the mind already believes.

I also took something out. The engine used to let each system set how often it ran. That looked helpful, but **how often to look at something is a decision a mind should make**, and change when things get busy. Now the engine only says "this changed", and pace belongs to the mind.

## A mind that doesn't know its body

Imagine one mind for a lunar rover, a butler and a drone. It can't assume legs, a camera or a graphics card. It can only ask what's there, and either work with the answer or say it can't run.

**What it senses [arrives as data](https://axon.arclabs.it/docs/v2/cognets/api/input), by kind.** There are four: text, audio, pictures and numbers. I tried naming inputs by what they were for, such as "chat message", and every new body needed a new name. With four kinds, a joint angle and a chat message come through the same door. The mind looks for "a picture" or "an inner ear", never for a particular channel.

**What it needs is asked for by what it does.** This is the driver idea from [Axon](/projects/axon), and it took me longer than anything else to get right.

<CognetServices />

```ts
uses: {
    main:  { interface: "chat@1", requires: { context: { min: 100_000 } } },
    depth: { interface: "depth-metric@1", optional: true },
    hear:  { interface: "speech-to-text@1", optional: true },
}
```

The mind says it needs to chat, and could use depth and hearing. It never learns which model answers, where it runs or what it costs. Those belong to whoever owns the agent. If depth isn't there, the mind can see that and take a simpler path.

Some choices in there took a lot of thought:

- **An interface fixes meaning, not only shape.** Depth in metres and "nearer or further" are both a grid of numbers. They're two different interfaces ([metric](https://github.com/artificial-cognition-laboratories/axon/blob/15db672d545e4015d61ec8960719845c13054694/libs/axon/cognet/interfaces/depth-metric@1.interface.ts) and [relative](https://github.com/artificial-cognition-laboratories/axon/blob/15db672d545e4015d61ec8960719845c13054694/libs/axon/cognet/interfaces/depth-relative@1.interface.ts)), because a mind that needs one must never be handed the other. Each interface can carry [test cases](https://github.com/artificial-cognition-laboratories/axon/blob/15db672d545e4015d61ec8960719845c13054694/libs/axon/cognet/interfaces/depth-metric@1.conformance/cases.json) that any provider has to pass.
- **A mind can require what would break it, never what's "good".** It can insist on enough context to work. It can't insist on an expensive model, because quality is a trade-off for the person paying.
- **The machine loads a model once** and shares it between the agents allowed to use it.

## Three languages, one world

Perception wants Rust, machine learning lives in Python, and most of the rest is pleasant in TypeScript. A system can be written in [any of them](https://axon.arclabs.it/docs/v2/cognets/overview/languages). You declare a type once, and the engine generates it for the other two.

The world itself stays in one place. Rust and Python get a snapshot of what they asked for and hand back their changes, so the same rules apply to every system. Copying costs a little, and it's worth it for heavy work: aligning a depth picture took 12–15 ms in TypeScript and about 3 ms in Rust, copying included. Python support is built and tested, but none of my minds use it yet.

## What's been built in it

- **[The default mind](https://github.com/artificial-cognition-laboratories/axon/tree/15db672d545e4015d61ec8960719845c13054694/registry/cognets/default-mk2)**, which most Axon agents run. It sleeps until something reaches it.
- **Terry**, my attempt at a general embodied mind, written to assume nothing about its body. The first version explored layered perception, mapping and attention. I've started again from the smallest loop that works, and it's what's being tested in [Terraverse](/projects/terraverse) now.
- **A voice agent** that tries to predict when you're about to finish speaking, so it can start its answer early. An experiment.
- **[Locus](/projects/locus)**, a memory a mind can explain. Research.
