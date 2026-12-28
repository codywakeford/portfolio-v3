---
title: I build the runtime around AI agents
summary: "Self-taught engineer. Since 2025 I've built Axon on my own, an open-source agent runtime: the agent's state lives outside the model where you can read it, a kernel decides what the agent may touch, and a debugger shows every step. Before software, five years as an engineer on commercial kitchen equipment, including running a service workshop. Now looking for a team to build with."
---

## What I built

**[Axon](/projects/axon)** is an agent runtime with a terminal on the front. An agent is a folder; Axon owns the loop, the context, tool dispatch, sessions and policy. The decisions I'd defend at a whiteboard:

- **The model is untrusted.** Every call an agent makes goes through a kernel that checks it against policy before it runs. On Linux the operating system is the wall behind it: a path you didn't grant doesn't exist, so a forbidden read fails as "no such file", not "permission denied".
- **Policy only narrows.** A single request can tighten what an agent may do, never widen it, and a denial can pause to ask a person.
- **An agent never stops blind.** The loop ends only when the model has said it's finished *and* has seen the results of everything it ran.
- **Events, not chats.** Everything an agent does is a typed event in one record. Once every failure left an event behind, the runtime stopped failing quietly.
- **The mind is swappable.** An agent's reasoning is a separate, versioned package, so you can change how it thinks without touching the agent.

Around it:

- **[Fleet](/projects/fleet):** a debugger for agents, in VS Code. Every agent on the machine, every run, read six ways, down to which part of a mind just fired.
- **[Cognet](/projects/cognet):** the engine an agent's mind runs on. Parts in TypeScript, Rust or Python, each declaring what it reads and writes, checked before the first tick.
- **[Terminal](/projects/terminal):** the client people use, where every tool call is visible and an agent can be made to ask before acting.
- **[Terraverse](/projects/terraverse):** an open-source game of round planets, built as a world to put agents in, with bodies they lease and senses they choose. Released 39 times since October.

## How I work

**I write the plan first.** Every system starts as a written note: what's being decided, what's built, what was measured. For Terraverse there are over two hundred, and [they're public](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/.agents/planning).

**I wrote the core by hand, and now I mostly direct agents.** The runtime's core and its event map were written line by line, before coding agents could carry much weight; that's where I learned where boundaries go and how systems fail. Since then I set the architecture, the contracts and the standards, review what comes back, and hold it to tests.

**I ship.** Signed releases, a published VS Code extension, a registry, docs for each project, and the source [in the open](https://github.com/artificial-cognition-laboratories/axon).

**I say what's true.** About a dozen people used Axon. Building the platform before finding the person with the problem was the expensive mistake, and the pages say so.

## Before software

I started as a trainee engineer at 16 and spent five years on commercial kitchen equipment: running a service workshop for over a year, training a colleague, and fault-finding live machines in busy kitchens, often mid-service, with a chef waiting. [The kitchen years](/projects/kitchens) have their own page. Then two years [freelancing](/projects/freelance), building sites and dashboards for clients, before agents.

## Why agents

Agents are being trusted with longer tasks, real tools and, soon, bodies. The more they can do, the more it matters what they believe, what they're allowed to touch, and why they did what they did. I don't think that can live inside a model's context, where nobody can read or correct it. It needs a runtime around the model: state you can see, limits the model can't talk its way past, and parts that run at their own speeds. [ArcLabs](/projects/arclabs) has the full argument.

## What I'm looking for

A role on a team building agents, developer tools or the software around robots. I'd like to work inside a team's codebase and standards, and see what we build reach people. ArcLabs is paused while I find that team.

I'm in Greater Manchester, open to remote or hybrid, and can start straight away. Email me at [codypwakeford@gmail.com](mailto:codypwakeford@gmail.com).

---

Scroll to the bottom. There's a launch pad down there.
