---
title: Terminal
summary: "The front door to Axon: an agent you can talk to as soon as it's installed. It runs on vterm, a renderer I built so that terminal apps can be written in Vue and CSS."
years: 2025–
role: Creator, solo
group: axon
order: 4
links:
  - label: Docs
    href: https://axon.arclabs.it/docs/v2/tui
  - label: Escalations
    href: https://axon.arclabs.it/docs/v2/tui/escalations
media:
  - image: terminal-first-reply
    caption: "A first conversation."
  - image: terminal-command-palette
    caption: "The command palette."
  - image: terminal-models
    caption: "Models from every provider, with context size and whether a key is set."
  - image: terminal-module-install
    caption: "Installing a module from the registry."
  - image: terminal-escalation
    caption: "An agent asking before it acts, because its policy says so."
  - image: terminal-theme-gruvbox
    caption: "Rethemed: gruvbox."
  - image: terminal-theme-nord
    caption: "Rethemed: nord."
---

## Why a terminal

I had an engine for minds, and very few people wake up wanting to build a mind. But developers had started working with agents in the terminal, so that's where I put one. Install Axon and there's an agent to talk to straight away. The engine underneath can wait until you're curious.

It gave the engine something it needed too: an agent I used every day.

## What it does

Every tool call shows as it happens. One palette reaches everything else: models from any provider, modules, agents, themes, commands. Your keys, commands and themes live in a folder of your own, and you can publish a theme like any other package.

It's a window onto a [running agent](/projects/axon), not the agent itself. Close it and the agent is still there. Open the same conversation in [Fleet](/projects/fleet) and carry on.

## Asking first

This is where a policy meets a person. When an agent tries something that needs approval, it stops, and the terminal shows exactly what it wants to do.

<Gallery>
<Figure image="terminal-escalation" caption="An agent asking to search the web. Its policy says ask first." />
<Figure image="terminal-denied" caption="Denied: the agent explains what it couldn't do and asks how else to help." />
</Gallery>

Allow it once, allow it always, or refuse. "Always" covers that exact action and nothing broader. If nobody is there to ask, the answer is no. A refusal reaches the agent as an ordinary error, so it can explain itself and try another way.

## Why I built a renderer

I built this terminal three or four times on existing libraries, [Ink](https://github.com/vadimdemedes/ink) among them, and hit the same wall each time. Past a handful of interactive parts, state got tangled, layout leaked into everything and it slowed down.

The web solved this with reactive components and a real layout engine. So **vterm** brings those to the terminal. You write ordinary `.vue` files with real CSS, and it handles the rest: [Vue's renderer API](https://vuejs.org/api/custom-renderer.html) for reactivity, its own [flexbox](https://www.w3.org/TR/css-flexbox-1/) layout, then a painter that updates only the cells that changed.

## Keeping something that size under control

A renderer isn't one hard problem. It's a thousand small ones, and the risk is that each fix breaks two others.

What kept it manageable was **building to a specification someone else had written**. CSS already says what should happen, so there was rarely an argument about what "correct" meant. I decided what was in (flexbox, positioning, variables, nesting) and what was out (grid, animation), and wrote the tests topic by topic against that.

It still has rough edges and a list of known bugs. But it's carried every version of the terminal since.
