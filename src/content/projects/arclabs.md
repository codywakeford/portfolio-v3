---
title: ArcLabs
summary: "Why I built an agent runtime at all. ArcLabs was my one-person lab for a single question: if a language model is only part of a mind, what should the rest be made of? Axon, Cognet and Terraverse came out of it. It's paused while I join a team."
years: 2025–26
role: Founder, solo
group: arclabs
order: 9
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

Language models were still early when I first built one into a client's product, and the same question kept coming back: is this a new kind of part, and if it is, what do you build around it? A model gave me something that could read and write. The rest of the mind was still missing.

## The argument

Take a machine that's meant to act in the world for long stretches: a robot in a kitchen, say, or an agent running a business process for a week. Four requirements follow from what it has to do.

**It runs at many speeds.** The robot keeps its balance every few milliseconds, tracks what it sees many times a second, chooses its next grasp within a second, and remembers the meal over an hour. A single model in a single loop runs at one speed. So the mind needs a runtime that runs its parts at their own rates, and lets the slow parts think without holding up the fast ones.

**Its state lives outside the model.** What it believes, what it's doing and what it's been told not to touch: inside a model's context, nobody can read, check or correct any of it, and safety comes down to asking the model to behave. So the important state has to be explicit data that a program holds and rules can be enforced on.

**You can't fix what you can't see.** When it does something wrong, the question is why: what did it believe, and where did that come from? With explicit state, those questions have answers. Observability is a property of how the mind is built, not a tool added later.

**Behaviour needs fine-grained control.** You'll want to swap the model behind one role, tighten what it may do for one task, or replace a learned habit with a rule where a rule is safer. That needs separate parts with declared contracts, not one opaque whole.

Put the four together and you get a hybrid: models where they're strongest (perception, language, judgement), ordinary code where it's stronger (control, memory, rules), and a runtime between them that holds the state, schedules the parts, enforces what each may touch, and records everything. Games went through the same change decades ago, from one loop to an engine.

The strongest case against it is models that act on what they see directly, end to end, with little around them. They may well win on capability. But the more capable the machine, the more it matters to see inside it and stop it, and that's what a runtime gives you.

## Why a lab, and why products

The plan had two halves. ArcLabs would be the research: the engine and the systems a mind needs. A product arm would find people to use it and pay for the research, the way Bell Labs was paid for, but by products of its own.

The engine is niche, because not many people are going to build a mind. But nearly every developer now works with an agent of some kind, so the products were aimed at them: a terminal, a way to write agents, a registry to share them, a debugger to see inside them. That's [Axon](/projects/axon).

It was me alone. There was no team behind the name.

## What it taught me

- **I hid the distinctive part.** The engine was always the point, and for most of the year it sat behind products anyone could have built. The interesting thing should be the first thing people see.
- **I built instead of finding users.** About a dozen people used Axon. Building the platform before finding the person with the problem was the expensive mistake.
- **Working alone was the root of both.** No one to tell me early that the products weren't landing, and no one to share the work with. It's the main reason I want to join a team now.
- **A product needs a result to stand on.** A spin-off from a lab with no result yet has nothing distinctive to sell.

## Where it stands

Paused. The engine is stable and open source, [Locus](/projects/locus) is a working idea with its measurements written down, and the next experiments are planned. They'll keep, as a hobby, while I find a team to build with.
