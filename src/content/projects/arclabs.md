---
title: ArcLabs
summary: "The argument behind everything here. A language model is a powerful part, but it isn't a whole mind. What's missing is something to run it in: a runtime that holds the state, sets the pace and lets you see inside."
years: 2025–
role: Founder, solo
group: arclabs
order: 9
links:
  - label: arclabs.it
    href: https://arclabs.it
media:
  - image: arclabs-landing
    caption: "arclabs.it: intelligent machines, built to be understood."
  - image: arclabs-lineage
    caption: "The history it builds on: earlier attempts at a whole mind, and where each one stopped."
  - image: arclabs-approach
    caption: "The approach: half of a mind should be an ordinary program."
  - image: arclabs-tools
    caption: "The three tools: Cognet, Axon and Terraverse."
  - image: arclabs-locus-paper
    caption: "Research: the Locus working paper."
---

## Where it started

I've always wanted to know how minds work. Long before I wrote software I was reading about robotics and psychology in my own time: Ray Kurzweil's [*How to Create a Mind*](https://en.wikipedia.org/wiki/How_to_Create_a_Mind), Max Bennett's [*A Brief History of Intelligence*](https://www.abriefhistoryofintelligence.com), books on [predictive processing](https://en.wikipedia.org/wiki/Predictive_coding). I'd watch my own thinking and try to work it out as if it were a machine.

Then, just as I was learning to build software, language models arrived. Here was a new component. It could read and write, and take on almost any task you could put into words.

I asked what I'd ask of any component. What does it need around it?

On its own, a model has hard limits. Its state is sealed inside, so you can read what it says but not what it holds, and you can't step in between a thought and an action. It doesn't learn from its day. It runs at one speed, and a slow one.

None of that is an argument against models. It's an argument for **models plus a runtime**.

## What the runtime has to do

Picture a robot in a kitchen. Its balance needs correcting many times a second. It has to follow what's moving, decide what to do next and remember how you like your eggs. One model in one loop can't do all of that, and it shouldn't try.

So you split the work, and four problems arrive together:

- **State.** If several parts share one mind, what they believe has to live somewhere they can all reach, outside any one model.
- **Pace.** You choose how often perception runs, how often planning does, and make sure the slow parts don't hold up the fast ones.
- **Sight.** Once parts affect each other, you have to be able to watch them do it.
- **Repair.** When it goes wrong, you need to find out which part, and why.

Owning the state costs you something. You take on work a single model would have hidden from you. In return you can read it, correct it and put limits on it.

## Build the engine, not the brain

[Cognitive architectures](https://en.wikipedia.org/wiki/Cognitive_architecture) have been tried for decades. Many were fixed structures, built by hand, because every component had to be. They were hard to change, so they were hard to learn from.

I didn't know what the right architecture for a mind was, and I don't think anyone does yet. So I didn't want to build *a* brain. I wanted **something programmable, that any brain could be built in**, so you could try one, watch it, learn and try another.

That's what a game engine is for games. It doesn't know what your game is. It gives you a world, a clock and tools to see what's happening.

A mind turns out to be a game engine running backwards:

<ReverseEngine />

A game holds a world and works out what the camera sees. A mind gets the camera's view, along with sound, touch and balance, and has to work out the world: what's there, what can be done with it, and how to get what it wants.

## How it got here

- **August 2025: Hexi.** A small TypeScript runtime for one agent. Within its first week it had gone from handling messages to handling events.
- **November 2025: Cognos.** The runtime became a framework for orchestrating more than one model, with one in charge and others working under it.
- **Early 2026: Axon.** People didn't only want agents, they wanted to build their own. I turned the framework inside out, so that the agent was the thing you made and the mind was a part you could swap. In February I moved the engine to its current design, an [entity component system](/projects/cognet).
- **October 2026: Terraverse.** The minds needed somewhere open-ended to live, so I started building a world.

Each round showed where a boundary was wrong. Nobody has written the book on where the lines go in a system like this, and finding them was most of the work.

## Research and product, together

ArcLabs had two halves from the start. One was the engine and the questions behind it. The other was putting it in people's hands: a [terminal](/projects/terminal) straight after the first engine worked, then a [framework](/projects/axon), a [debugger](/projects/fleet), docs and a [registry](/projects/platform).

They fed each other. A library only I used could have stayed vague. Making it work for someone else's mind, on someone else's machine, forced the hardest design questions into the open.

## What I'm working on now

Getting the engine ready for robotics, along with the tools for debugging a mind that has a body. Axon agents can already join [Terraverse](/projects/terraverse), and that's where I'm testing it.
