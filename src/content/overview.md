---
title: I build engines for AI agents
summary: "The program around the model: it holds what the agent believes, runs models and ordinary code side by side at their own speeds, decides what the agent may touch, and lets you watch it think. I've spent since 2025 building one on my own, because I think this is how general machines will have to be built if we want them safe."
---

## The case

We don't yet have machines that are generally intelligent: that can learn almost anything, the way a young person can, and act on it in the world. But the pieces are arriving quickly. Models already read, see, write code and act through tools, and they're being put in charge of longer tasks and given bodies. How these machines are built is being decided now, while they're still small enough to change.

If we get it wrong, the most capable machines we build will be the ones we understand least. I think getting it right follows from what such a machine has to do. Take one step at a time.

### 1. A mind runs at many speeds

A robot in a kitchen has to keep its balance every few milliseconds, track what it sees many times a second, choose its next grasp within a second, and remember the meal it's making over an hour. A single model in a single loop runs at one speed, the speed of the model. So the mind needs a **runtime that runs many parts at their own rates**, and lets the slow parts think without holding up the fast ones.

### 2. Its state has to live outside the model

What the machine believes, what it's doing and what it's been told not to touch: if all of that lives inside a model's context, nobody can read it, check it or correct it. Safety then comes down to asking the model to behave, and a model can ignore, forget or be talked out of an instruction. So the important state has to be **explicit and external**: data a program holds, that rules can be enforced on, outside the model's reach.

### 3. You can't fix what you can't see

When a machine like this does something wrong, the question is always why: what did it believe, where did that belief come from, what was it given? With state held explicitly, those questions have answers. So **observability isn't a tool added later**. It's a property of how the mind is built: every belief, who wrote it, and what it was made from.

### 4. Behaviour needs fine-grained control

You'll want to change one part of a mind without retraining all of it: swap the model behind one role, tighten what it may do for one task, replace a learned habit with a rule where a rule is safer. That needs a mind made of **separate parts with declared contracts**, not one opaque whole.

### Where that leads

Put the four together and you arrive at a hybrid: models where they're strongest (perception, language, judgement), classical code where it's stronger (control, memory, rules), and a runtime between them that holds the state, schedules the parts at their own rates, enforces what each may touch, and records everything. Games went through the same change decades ago, from one loop to an engine. Minds will need their engine too.

There's a fair counter-argument: a fast enough model might need little around it. Models acting directly on vision are heading that way. But the more capable the machine, the more control and visibility matter, not less. I spent months trying to break this argument before building on it, and it held.

## Why me

I've been interested in minds and machines for as long as I can remember: how a brain works, how we'll eventually build one, and how we'll solve robotics. As a teenager, before Alexa, I designed a home-assistant network that signalled passive nodes over the house's mains wiring. Later I read my way into psychology and neuroscience, and spent five years as an engineer fault-finding commercial kitchen machinery, often mid-service, where the lesson is that a good machine tells you what it's doing.

I moved to software in 2023, and learned it shipping websites and dashboards for clients. When language models arrived, the question I'd carried for years suddenly had a new part to work with. So I built the runtime to find out.

## What I built to test it

- **[ArcLabs](/projects/arclabs):** the one-person lab where this argument was worked out, and **[Locus](/projects/locus)**, a memory you can read.
- **[Axon](/projects/axon):** the platform. An agent runtime with a terminal on the front, a kernel that enforces policy outside the model, and a registry. Open source, built alone.
- **[Cognet](/projects/cognet):** the engine for minds inside it. Systems in TypeScript, Rust or Python, each declaring what it reads and writes, each running at its own rate.
- **[Fleet](/projects/fleet):** the debugger. Every running agent, every event, a robot's sensors on one clock, and a live circuit diagram of the mind.
- **[Terraverse](/projects/terraverse):** the sandbox. A voxel universe of round planets that agents can be dropped into.

## How I work

The early runtime was written by hand, line by line, before coding agents could carry much weight. That's where I learned how the parts fit: where the boundaries go, how a system fails, what it needs to tell you.

Since then I mostly direct agents. I decide the architecture, the contracts between parts and the standards, and I review what comes back. Each page says plainly which parts I wrote and which I directed, because knowing where that line sits is now part of the job.

And I say what's true. Axon didn't find enough users to sustain it. The pages say so, and what I learned.

## What I'm looking for

A team building hard technical things: agents, developer tools, simulation, robotics. I'd like to own a system end to end and see it reach people.

The fastest way to reach me is by email.

---

Scroll to the bottom. There's a launch pad down there.
