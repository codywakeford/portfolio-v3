---
title: I build the runtime around AI agents
summary: "A language model is a powerful part, but it isn't a whole mind. Since 2025 I've been building what goes around one: the engine it runs in, the tools to see inside it, and a world for it to live in. Now I'm looking for a team to build with."
media:
  - video: terraverse-terry-follows
    caption: "Asked in the chat to follow, Terry does. Terry is an Axon agent, with a body in Terraverse like any player's."
  - image: fleet-terry-camera
    caption: "What Terry sees, live in Fleet: me, on a hillside in Terraverse. The conversation is beside it."
  - image: terraverse-game-river
    caption: "Terraverse: evening light over a river."
  - image: terminal-first-reply
    caption: "Axon in the terminal."
---

## What I've built

**[Axon](/projects/axon)** is a runtime and framework for AI agents. You write an agent as a folder, choose a mind for it, and it runs as a process your machine can contain. The hard part was deciding where the agent, its mind and the machine each end.

**[Fleet](/projects/fleet)** is a debugger for minds, in VS Code. You can talk to an agent, see what it senses, and trace any belief back to where it came from.

**[Terraverse](/projects/terraverse)** is an open-source voxel universe that people make games in, and a world for those agents to live in. It's a deep fork of an established C++ engine, with round planets, its own chemistry and physics, and an API designed for agents to build with.

Underneath them:

- **[Cognet](/projects/cognet)**, the engine minds are built in: many small parts running at different speeds, in three languages, in a body they've never seen.
- **[Platform](/projects/platform)**, what makes it a product: accounts, a package registry, docs, and the tool that ships it all.
- **[Locus](/projects/locus)**, research into a memory that can explain itself.

## The question behind it

I've been curious about minds and machines for as long as I can remember, and I've spent years reading about how the brain might work. When language models arrived I looked at them the way I'd look at any new component. What is this good at? What does it need around it?

A model can do almost anything you can put into words. But you can't read what it's holding, you can't step in between a thought and an action, and it runs at one speed. A robot has to balance while it thinks. An agent trusted with real work has to be stoppable.

So I set out to build the part that's missing: something that holds the state where you can see it, runs fast and slow parts together, and doesn't assume what kind of body it has. Nobody knows the right design for a mind yet, so I built an engine for trying them. [ArcLabs](/projects/arclabs) has the full argument.

## How I work

**I look for the shape first.** Most of the hard problems here were about where a line should go: what's the agent and what's the mind, what a mod may touch, what a part may know. When the line is right, a lot of small problems never turn up.

**I test ideas against awkward cases.** If a design works for a chat window, does it work for a lunar rover, or a swarm of drones? If not, I've probably built in an assumption I didn't notice.

**I'll throw away something that works.** The engine is on at least its third design. I measured, built and integrated a round planet, then replaced it days later because the corners were wrong.

**I write it down.** Terraverse has over two hundred design notes, [all public](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/.agents/planning), and Axon's [docs](https://axon.arclabs.it/docs) explain the reasoning before the API.

**I ship.** The runtime, the VS Code extension, the registry and the game are all out there for anyone to install.

## Where I come from

I'm self-taught, and most of it started as curiosity: science, engineering, robotics, psychology, and books about the brain that I read trying to work it out as a machine.

I left school at 16 to get into engineering, and the way in I found was [repairing kitchen equipment](/projects/kitchens). I wanted to be designing things, so in 2023 I moved to software and [freelanced](/projects/freelance), building sites and dashboards until a client asked for an AI assistant. That's when the reading and the work became the same thing.

## What I'm looking for

A team building agents, developer tools or the software around robots, with hard problems and people to work them out with.

I'm in Greater Manchester, open to remote or hybrid, and can start straight away. Email me at [codypwakeford@gmail.com](mailto:codypwakeford@gmail.com).

---

Scroll to the bottom. There's a launch pad down there.
