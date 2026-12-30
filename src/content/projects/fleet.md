---
title: Fleet
summary: "What do you need to see to understand what an agent is thinking? Fleet is my answer so far: a VS Code extension where you can talk to an agent, watch what it senses, and trace any belief back to where it came from."
years: 2025–
role: Creator, solo
group: axon
order: 3
links:
  - label: Docs
    href: https://axon.arclabs.it/docs/v2/fleet/management
  - label: Marketplace
    href: https://marketplace.visualstudio.com/items?itemName=arclabs.axon-fleet
media:
  - image: fleet-home
    caption: "An agent's home in Fleet: start a session, or open its files."
  - image: fleet-terry-camera
    caption: "What Terry sees, live in Fleet: me, on a hillside in Terraverse. The conversation is beside it."
  - image: fleet-terry-events
    caption: "Everything the agent does, arriving live: senses, ticks and actions on one clock."
  - image: fleet-terry-brain
    caption: "The whole of Terry's mind as a circuit, beside the conversation."
  - image: fleet-terry-sense
    caption: "One step further in: the two parts that sense."
  - video: fleet-glade
    caption: "An earlier version: a creature in a grid world, with everything it senses on one timeline."
---

## The question

When a web server misbehaves, you look at the request that broke it. A mind has no such thing. Senses stream in, beliefs change many times a second, a model is off thinking about something from a moment ago, and actions are going out. Then it does something strange, and you want to know why.

So what do you actually need to see? **I couldn't reason my way to the answer.** With the runtime I can usually think about a problem until a design holds up. The debugger has been closer to a random walk: draw the data one way, live with it, delete the panel, try another. Some of the best views came from seeing what I kept reaching for.

It began as a small table of events arriving live, because early agents failed silently. Then it was a desktop app. That grew a sidebar, tabs and a console until it looked just like VS Code, so I moved it there, next to the code it was debugging.

## What I've found you need

**What it sensed.** An agent's senses belong on one clock. If a jump in pressure lines up with a jolt in balance, that's one event. In two separate logs you'd never notice. You can see its camera, hear its audio and check exactly what it was looking at when it decided.

**What it believed.** Usually this is where the answer is. The mind acted sensibly on something that wasn't true.

**Why it believed it.** Pick any belief and walk back through whatever produced it, to the sensor reading where it started.

**What it did, and when.** The run laid out against time, as a [flame graph](https://www.brendangregg.com/flamegraphs.html), shows what overlapped, and what everything else was waiting for.

**A way to ask it.** Fleet has its own chat, so you can talk to an agent and look inside it in the same place. You can start a conversation in the terminal and pick it up here, even while the agent is walking around in [Terraverse](/projects/terraverse).

## Following a belief

<FleetWhy />

Each time a part of the mind runs, the engine [records what it read](https://github.com/artificial-cognition-laboratories/axon/blob/15db672d545e4015d61ec8960719845c13054694/libs/axon/cognet/src/schedule/lineage.ts), down to the exact version of each value, and what it wrote. Fleet turns that into a chain you can walk. Backwards answers *why does it think this?* Forwards answers *what did this affect?*

There was a tempting shortcut. Every part already declares what it reads, so I could have drawn the chain from those declarations. But a declaration says what a part *might* read, and debugging needs what it *did* read. So the chain comes only from what was recorded.

It claims no more than that. Fleet knows what a run read. It can't know which reading tipped the decision, and when a chain ends it says why it ended.

## The circuit diagram

My favourite view was an accident. The parts of a [cognet](/projects/cognet) declare what they read and write so the engine can put them in order. Those same declarations describe the whole mind, so Fleet can draw it: parts as boxes, beliefs as the wires between them.

<Figure image="fleet-terry-brain" caption="The whole of Terry's mind, in three groups. Senses feed control, and control moves the body." />

You don't have to look at all of it. Pick a few parts and see how they connect. While the agent runs, each lights up as it fires, and you watch information move through a mind like current through a circuit.

<Figure image="fleet-terry-sense" caption="Inside one group: the two parts that sense, each running about twenty times a second." />

## Live and finished are the same thing

You're rarely watching when an agent goes wrong. If a debugger only works live, you spend your time trying to make the failure happen again.

<FleetPipeline />

So Fleet never reads from the agent. The runtime writes everything to files, and every view reads the files. A live run is a file that's still growing, and last week's run is one that has stopped. There's one way in, so a run you missed opens like one you're watching, even if the agent crashed.

The price is that you have to be good at reading files. A mind thinking twenty times a second can write more than a thousand records a second, and one early log reached 3.2 GB. Opening it took the editor to about 10 GB of memory.

That forced a better question: **which of this is worth keeping?** What was said and done is kept for good. The dense detail, such as every tick and every belief written, goes into a fixed amount of space where the newest replaces the oldest. Reading happens away from the editor, so a busy agent can't freeze it.

## What the runtime had to give up

A debugger like this can't be added afterwards. It works because of choices made elsewhere, each of which costs the runtime something: every belief has one writer, every part declares what it touches, and senses arrive as one of four kinds of data, so Fleet can draw a body nobody had thought of when it was built.

I see it the other way round now. If I can't see how to debug something, it probably isn't designed right yet.

## What I'm working on now

Debugging for bodies: seeing the world through an agent's eyes with its beliefs drawn over the picture, next to what was really there.
