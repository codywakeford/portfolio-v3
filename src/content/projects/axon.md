---
title: Axon
summary: "An agent runtime with a terminal on the front. An agent is a folder; its mind is another folder you can swap; a kernel decides what either may touch; and every step can be watched. Built alone, open source."
years: 2025–
role: Creator, solo
group: axon
order: 3
links:
  - label: axon.arclabs.it
    href: https://axon.arclabs.it
  - label: Source
    href: https://github.com/artificial-cognition-laboratories/axon
media:
  - image: terminal-first-reply
    caption: "Axon on first launch: Zeno, a real agent cloned from the registry."
  - image: fleet-overview
    caption: "Fleet, the debugger: a running agent and its event log."
  - image: terminal-command-palette
    caption: "The terminal's command palette."
  - image: terminal-escalation
    caption: "An agent asking before it acts, because its policy says so."
  - image: fleet-io
    caption: "A simulated robot's sensors and outputs on one clock."
  - image: fleet-engine
    caption: "Exactly what the model was sent."
  - image: terminal-module-install
    caption: "Installing a module from the registry."
---

## Why it exists

Most agents are one loop around a model: read the input, call the model, run a tool, repeat. Everything the agent knows lives in the model's context, where nobody can inspect or correct it. That works for a chat. It doesn't scale to a mind that has to run for days, do several things at different speeds, and be trusted with a machine.

Axon is the program around the model instead. It holds the agent's state where you can see it, runs models and ordinary code side by side, decides through a kernel what the agent may touch, and records every step. [ArcLabs](/projects/arclabs) has the thinking behind that.

To reach people, it comes with things any developer can pick up: install it, and you have an agent in the terminal you already live in, one you can talk to, watch, retheme, extend and publish.

## The pieces

| Piece | What it is |
|---|---|
| **Agent** | A folder Axon knows how to read. You write the identity, tools, scripts and policy; the loop, context, tool dispatch and sessions are Axon's. It runs the same in the terminal, in CI or in a container. |
| **[Cognet](/projects/cognet)** | The agent's mind: another folder, compiled, versioned and swappable. Change it and the agent thinks differently without a line of the agent changing. |
| **Kernel** | The trusted core. Each agent is its own OS process; the kernel mediates every call to the outside and enforces policy. |
| **[Terminal](/projects/terminal)** | The client people actually use, on a terminal renderer I built for it. |
| **[Fleet](/projects/fleet)** | A debugger, in VS Code, for any running agent. |
| **Registry** | Where agents, cognets, modules, prompts and terminal extensions are published, and installed with one command. |
| **CLI** | One tool for every kind of project: `axon init`, `axon cognet init`, `axon module init`. |

<Figure caption="TODO: a diagram of how the pieces sit. The body, the agent folder, the cognet inside, the kernel around it, Fleet watching." />

## Decisions

### Model events, not chats

The first runtime reacted to a message: a bit of text came in, a function ran. Everything was shaped like a chat with a user.

But a chat is one case of something more general: a sequence of things happening in order. A message, a tool result, a timer, a file changing, another agent finishing: all events. Once the loop is modelled as a stream of events, not a conversation, it works for agents that never talk to a person at all, and everything the agent does has a place in one record.

What the model sees follows from it. Every call renders a context from the agent's state in a fixed order: the environment it can act in (as TypeScript declarations), its identity, the grammar it may answer in, the current state, and a timeline of everything that happened. The timeline isn't a chat log either. It's a causal sequence of typed turns: messages, code the agent ran, what that code printed.

### Make the runtime visible

Early on the runtime broke often and failed quietly. I couldn't see what it was doing, so I couldn't tell why it stopped.

Researching that, I found event-driven systems and rebuilt the runtime around them, by hand: one event map covering the boot sequence, the run loop and every call out. I built a small table to watch the events arrive live. From then on, every failure left an event behind, and the runtime went from working sometimes to working all the time. That table is the ancestor of [Fleet](/projects/fleet).

For a while the events were also the source of truth (event sourcing), with replay and stepping through a run in mind. I never built those far enough to pay for the discipline, so it went back to plain events.

### A mind written by someone else

An agent's owner and its mind's author are usually different people. The mind comes from the registry; the agent is yours; the machine it runs on has its own hardware, drivers and rules. So where does the mind end and the machine begin? This was the hardest boundary in the system to find. The [Cognet](/projects/cognet) page has the answer: something like drivers, with a kernel in between.

### Safety in the runtime, not the prompt

Most agent safety is a system prompt asking the model to behave: instructions it can ignore, forget or be talked out of. In Axon the model is treated as untrusted, full stop. Agent code runs in a mediated scope inside the process, and every call passes through the kernel, which checks it against the agent's policy before anything runs. The capsule can *request*; only the kernel can *take*.

There are two layers, driven by one policy. The mediator runs everywhere: it gates every tool call and command, returns typed denials, and can pause to ask a person. On Linux the operating system is the wall behind it: a path you didn't grant doesn't exist inside the box (a forbidden read fails as "no such file", not "permission denied"), the network is a namespace that drops what isn't allowed, and resource limits cover the whole process tree, so spawning helpers can't multiply the budget. Where the two overlap, the OS is the truth and the mediator is the polite error in front of it.

A single request can narrow the policy further, never widen it. That's the standard move for anything handling untrusted input.

### An agent never stops without seeing its results

The loop ends only when the model has said it's finished *and* has seen the results of everything it ran. No inferred stopping, no abandoned tool calls. Telling "done" from "waiting" from "stuck" is one of the harder problems in agent design, so it isn't configuration: when the handling improves, every agent gets it on the next runtime version without changing a line.

### Tool calls as TypeScript

Agents act by writing TypeScript against an API, with the shell reached through it, so every call can be type-checked before it runs. It works. I'm no longer sure it was needed: giving an agent a shell and letting it run whatever code it likes is simpler, and may be better.

## Hand-built, then directed

The runtime's core, the event map and the early engine were written by hand. Later pieces, the terminal renderer in particular, were written by agents to a design and spec I set, and reviewed by me. The repository holds the brief I give them.

Size, as tracked in git: the kernel about 5,000 lines, the cognet engine about 13,000, the runtime core about 16,000, the terminal about 53,000, Fleet about 58,000, the renderer about 72,000.

<!-- EDIT: say roughly which of these you wrote by hand. -->

## What happened

The first plan was to sell minds: a terminal through which ArcLabs would offer its engines as "models", models plus classical code, swappable by name. Later it was `axon deploy`, a managed agent in the cloud for $10 a month.

Neither found a market. About a dozen people used Axon, two or three in a typical week, me included.

<!-- EDIT: what you learned about why. Your words, not mine. -->

## What I'd do differently

<!-- EDIT: the first is my guess at the lesson. Keep it only if it's yours. -->

- Put it in front of users before building the platform around it.
- Give agents a shell before building a typed API for them.
- Decide early whether events are the source of truth, and hold to it.
