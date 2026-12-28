---
title: Terminal
summary: "Axon's terminal client: every tool call visible, every conversation navigable, nearly everything retheme-able. It runs on vterm, a renderer I designed so terminal apps could be written in Vue and CSS."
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
    caption: "A first conversation: the six-line header, the reply, the status bar."
  - image: terminal-command-palette
    caption: "The command palette."
  - image: terminal-models
    caption: "Models from every provider, with context size and whether a key is set."
  - image: terminal-module-install
    caption: "Installing a module from the registry."
  - image: terminal-escalation
    caption: "An agent asking before it acts, because its policy says so."
  - image: terminal-open-debug
    caption: "Opening this conversation's log, flame graph or engine view in Fleet."
  - image: terminal-theme-gruvbox
    caption: "Rethemed: gruvbox."
  - image: terminal-theme-nord
    caption: "Rethemed: nord."
---

## Why a terminal

When Axon needed a front door, coding agents in the terminal were how developers had started working. A terminal client meant meeting them where they already were.

## The client

The header is the terminal's whole state in six lines: which agent you're talking to, the model behind it, and how many modules and tools it loaded and how long that took. The bar at the bottom holds the working directory and the conversation's token count. Every tool call is shown as it happens, and any model from any provider is a few keystrokes away.

Everything else goes through [one palette](https://axon.arclabs.it/docs/v2/tui/anatomy): commands, models, modules, agents, themes. Type to narrow, and each level says what it does before you commit to it.

Each user has a profile: a folder with their own plugins, keys, commands, themes and settings, so nearly everything on screen can be changed. Themes are published to the registry like anything else ([ember](https://axon.arclabs.it/@axon/ember-theme), [and its source](https://github.com/artificial-cognition-laboratories/axon/tree/main/registry/extensions/ember-theme)).

## Asking before acting

The terminal is also where policy meets a person. When an agent tries something its policy marks as needing approval, the run pauses and the terminal shows exactly what it wants to do, with the arguments, and waits: allow once, allow always, or deny. Allowing always writes a grant, so the same call stops asking. With no terminal attached, an unanswered request fails closed after thirty seconds.

A denied call comes back to the agent as an ordinary error it can reason about, not a crash, so the conversation carries on.

<Gallery>
<Figure image="terminal-escalation" caption="An agent asking to search the web. Its policy says ask first." />
<Figure image="terminal-denied" caption="Denied: the agent explains what it couldn't do and asks how else to help." />
</Gallery>

## Why I built a renderer

I built the terminal three or four times on the existing libraries, Ink among them. Each time I hit the same wall. Past a handful of interactive parts, state gets hard to manage, layout logic leaks everywhere, and it got slow.

The web solved this years ago with reactive components. So vterm brings that model to the terminal properly: a Vue custom renderer, Vue's reactivity, a CSS flexbox layout engine, scoped styles and file-based routing. You write real `.vue` files with real CSS, and they render to the terminal.

## How it was built

vterm wasn't a hard problem so much as a large one. The hard part was building a system that size without wrecking it.

I chose the architecture and technology and set the boundaries: the parser, the layout engine, the renderer, the CLI. Agents (an early Haiku model) wrote it, against the CSS spec. The code is rough in places. But because it implements a spec, it was clear what correct meant, the bugs could be found and fixed, and it's been stable since. It doesn't need to change.

