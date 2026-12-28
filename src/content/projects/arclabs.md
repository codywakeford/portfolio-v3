---
title: ArcLabs
summary: "Why I built an agent engine at all. ArcLabs was my one-person lab for a single question: if a language model is only part of a mind, what should the rest be made of? Axon, cognets and Terraverse came out of it."
years: 2025–
role: Founder, solo
group: arclabs
order: 1
links:
  - label: arclabs.it
    href: https://arclabs.it
media:
  - image: arclabs-site-hero
    caption: "arclabs.it: intelligent machines, built to be understood."
  - image: arclabs-site-research-locus
    caption: "Research on arclabs.it: the Locus working paper."
---

## The question

Language models were still early when I first built one into a client's product, and the same question kept coming back: is this a new kind of part, and if it is, what can we build from it?

My answer was yes, it is new. A model that can read, reason roughly and write code changes what's possible when building a mind. But a single model as the whole agent didn't look like the end state to me.

Take a robot working in a kitchen. It has to keep track of where things are, what it's doing and what it's been told not to touch, and do it at several speeds at once: balance every few milliseconds, the next grasp in a second, the meal over an hour. Put all of that inside one model's context and you can't see it, can't check it, and can't correct one part without retraining the whole.

## Implicit and explicit state

The thesis is a hybrid. The agent's high-level state (what it believes, what it's doing, what it's allowed to do) lives in a representation we program, like a blackboard or a world of components. A runtime moves that state between models and ordinary code, and many parts of the mind are classical systems, not models at all.

It's an argument between implicit and explicit state. Explicit state costs more: there's a runtime to build, and the mind gets more complicated to write. What it buys is control, safety and observability: you can see what the agent believes, stop it at a line, and change one part without touching the rest.

There are cases where a single model might be enough: models that act on vision directly, or ones fast enough that a harness adds little. Even then, granular control and seeing inside matter more as the machine gets more capable, not less.

<!-- EDIT: one or two sentences on the vision-language-action models, if you want to name the comparison directly. -->

## Testing my own idea

For the first couple of months I was very sceptical of it. I was early, I had no formal training in the field, and it's easy to fall for your own idea. So I attacked it for as long as I could, from as many sides as I could find. It held. I believe it more strongly now than when I started.

## Why a lab, and why products

The plan had two halves. ArcLabs would be the research: the engine and the systems a mind needs. A product arm would find people to use it and pay for the research.

The engine is niche, because not many people are going to build a brain. But nearly every developer now works with an agent of some kind, so the products were aimed at them: a terminal, a way to write agents, a registry to share them, a debugger to see inside them. That's [Axon](/projects/axon).

It's me alone. There's no team behind the name.

## What came out of it

- **[Axon](/projects/axon):** the platform. Agents as folders, a runtime and a terminal.
- **[Cognet](/projects/cognet):** the engine for minds inside Axon, built on an entity component system.
- **[Fleet](/projects/fleet):** a debugger that shows a running mind, down to which system just fired.
- **[The terminal and vterm](/projects/terminal):** a terminal client on a renderer of my own.
- **[Terraverse](/projects/terraverse):** an open world to put minds in.
- **[Locus](/projects/locus):** a memory you can read, and the most developed piece of research.
- **Terry:** an experimental embodied agent, on the [Cognet](/projects/cognet) page.

## What I read

I came to this from psychology, not computer science, and read my way in: Max Bennett's *A Brief History of Intelligence*, predictive processing, Ray Kurzweil's *How to Create a Mind*, Peter Gärdenfors's *Conceptual Spaces*. I'm not a trained researcher. What the reading gave me was a sense of what a mind has to do, which is a good brief for an engineer.

<!-- EDIT: add or swap titles; only ones you'd happily talk about in an interview. -->

## What it taught me

- **A thesis is something to attack, not defend.** The months spent trying to break the idea are why I trust it.
- **Engines need users before they need features.** The products didn't find their market: about a dozen people used Axon. Building the platform before finding the person with the problem was the expensive mistake.
- **Explicit state pays for itself in debugging.** Every time the mind's state was something I could see, problems that would have taken days took minutes.

<!-- EDIT: these are my reading of the year. Replace with yours where they differ. -->
