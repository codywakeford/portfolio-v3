---
title: Axon
summary: "A runtime and framework for AI agents. An agent is a folder you write, its mind is a part you can swap, and it runs as a process your machine can contain. The hard part was deciding where each of those ends."
years: 2025–
role: Creator, solo
group: axon
order: 1
links:
  - label: axon.arclabs.it
    href: https://axon.arclabs.it
  - label: Docs
    href: https://axon.arclabs.it/docs
  - label: Source
    href: https://github.com/artificial-cognition-laboratories/axon
media:
  - image: axon-landing
    caption: "axon.arclabs.it: build agents, read their minds."
  - video: terraverse-terry-follows
    caption: "Terry, an Axon agent with a body in Terraverse. Asked in the chat to follow, it does."
  - image: terminal-first-reply
    caption: "Another agent on the same runtime: Zeno, the default, in the terminal."
  - image: fleet-home
    caption: "Zeno again, in Fleet, inside VS Code."
  - image: fleet-terry-camera
    caption: "Terry from the inside, in Fleet: the conversation, and what Terry sees."
---

## What it is

**Axon is for building AI agents, running them, and seeing what they're thinking.** You write an agent as a folder: who it is, what it knows, what tools it has, what it may touch. Axon gives it a mind, connects it to a model and a body, runs it and records what it does.

<AxonParts />

Two agents show the range. **Zeno** is a coding assistant: its body is a chat window, and it lives in your [terminal](/projects/terminal) or your editor. **Terry**, in the clip above, has arms, legs and a pair of eyes in [Terraverse](/projects/terraverse). They're both folders, run by the same runtime, and you can open either one in [Fleet](/projects/fleet) and look inside.

Axon is designed to work for a robot too, and that goal is what shaped it.

I designed and built it alone, and it's open source. This page is about the questions that decided its shape.

## What is an agent?

The obvious answer is a chat: a message comes in, a function runs, a reply goes out. My first runtime worked that way, and it broke as soon as I imagined anything other than a chat window.

I kept a set of awkward examples to test ideas against: a lunar rover, a humanoid butler, a probe that's out of contact for years, a swarm of drones with one mind. None of them waits for a message. If a design only made sense for a chat, it was wrong.

That pushed the idea outwards in steps. First, a message became **one kind of event** among many: a tool finishing, a timer, another agent. Then events became **stimuli**, raw readings from whatever body the agent has. A chat message is what you sense if your body is a chat window.

What's left is something that runs for a long time, senses, acts and can be stopped. Computers already have a word for that. **An agent is a process.**

## What being a process buys

Once an agent is an operating system process, a lot of hard problems turn out to have been solved already. You can run many at once. One crashing doesn't take down the others. The system can say how much memory it gets and which files exist for it.

<AxonProcesses />

A daemon runs in the background and looks after them. It holds the things an agent shouldn't have: the key to the model provider, the final say on approvals, and the log, which an agent can add to but not rewrite. It also means an agent isn't tied to the window you started it from. You can close the terminal, open the same agent in VS Code and carry on talking to it.

Containment follows from the same choice. On Linux, give an agent a containment policy and the whole process is built inside [a box](https://github.com/artificial-cognition-laboratories/axon/blob/15db672d545e4015d61ec8960719845c13054694/libs/axon/packages/link/src/confine/bwrap.ts), made with [bubblewrap](https://github.com/containers/bubblewrap), where a file you didn't grant doesn't exist.

<AxonLayers />

I first drew that box around only the code the model writes. That was the wrong place, because the mind itself is a package from a registry, and it sat outside. Now everything belonging to the agent is inside. Axon's own checks still run in front of it, on every platform, to give clear refusals and to stop and ask a person. But the box is the part that holds ([these tests](https://github.com/artificial-cognition-laboratories/axon/blob/15db672d545e4015d61ec8960719845c13054694/libs/axon/packages/link/tests/integration/wall/escape.test.ts) try to get out of it), and it's Linux only, so the docs and this page treat it that way.

## Who decides what?

This was the hardest problem in the project.

Three people can be involved in one running agent, and they may never meet. Someone wrote the **mind** and published it. Someone else made the **agent** and chose that mind. A third person owns the **machine**.

The mind's author can't know what they'll be running on. Is there a camera? A graphics card that can run a speech model? Is the network locked down? So the mind can't demand things by name. But it can't be vague either, or nothing would ever work.

<AxonOwners />

Operating systems met this problem with hardware, and answered it with [drivers](https://en.wikipedia.org/wiki/Device_driver). A program asks to print. It doesn't ask for your printer.

Axon does the same for minds. **A mind says what it needs by what the thing does**, and marks what it can live without. The agent decides what fills each need. The machine's owner sets limits that neither can raise. If something required is missing, the agent doesn't start, and it says why. [Cognet](/projects/cognet) shows what that looks like in code.

The same split decides the limits. The owner's policy and the agent's are never merged, because combining two lists of permissions can allow something neither meant to. Each action is judged against both, and the stricter answer wins.

## The shell and the brain

With those lines drawn, an agent comes apart cleanly:

| Part | Holds |
|---|---|
| **The agent** | Its identity, instructions, knowledge, tools and policy. The shell. |
| **[The mind](/projects/cognet)** | How it thinks. A package called a cognet, versioned and swappable. |
| **[The kernel](https://axon.arclabs.it/docs/v2/cognets/concepts/kernel)** | The mind's one door to everything outside itself. |
| **The body** | Whatever the agent senses and acts through: a chat, a simulator, a character in [Terraverse](/projects/terraverse). |

<Figure image="axon-docs-agent" caption="The shell, in the docs: an agent is a folder, laid out down the left." />

Swap the mind and the agent keeps its name, its tools and its limits. Put the same mind in another agent and it meets a different body. The mind never reaches past the kernel, so it can't come to depend on what's on the other side.

## Making it something people could use

I was thinking about who would use this from the first working engine. Few people want to build a mind, but a lot of people want an agent. So Axon starts with one that works:

- a **[terminal](/projects/terminal)** with an agent ready to talk to as soon as it's installed;
- **one command** to start your own agent, mind or tool;
- a **[registry](/projects/platform)** to share them, and docs that explain the reasoning as well as the API;
- **[Fleet](/projects/fleet)**, to see what any of them is doing.

<Figure image="axon-registry" caption="The registry: agents, minds, tools and themes, side by side." />

The framework itself came out of this. I'd built it to make my own minds, then saw that people wanted to make their own agents. Turning it around, so that the agent is what you write and the mind is a part of it, took a few weeks and is the shape it still has.

## What I'm working on now

Refining the runtime for robotics, and the tools for debugging a mind with a body, with agents that live in Terraverse as the test.
