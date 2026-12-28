---
title: Website
summary: "axon.arclabs.it: the docs, the registry and the account behind Axon. Docs written to a house style that puts the argument before the API, a registry where every package shows its own source, and the same docs served to agents as plain text."
years: 2025–
role: Creator, solo
group: axon
order: 5
links:
  - label: axon.arclabs.it
    href: https://axon.arclabs.it
  - label: Docs
    href: https://axon.arclabs.it/docs
  - label: Registry
    href: https://axon.arclabs.it/registry
media:
  - image: axon-site-hero
    caption: "The landing: build agents, read their minds."
  - image: axon-site-docs-intro
    caption: "The docs open on what Axon is, with the terminal as it really looks."
  - image: axon-site-cognets-intro
    caption: "Cognets in the docs: what the engine is, then why, then how."
  - image: axon-site-cli-intro
    caption: "The CLI's docs: a day with an agent, in five commands."
  - image: axon-site-registry-discover
    caption: "The registry: everything an agent can install."
  - image: axon-site-registry-browse
    caption: "Browsing the registry by kind: agents, modules, prompts, extensions, cognets."
  - image: axon-site-registry-details-page-fs-tool
    caption: "A package's page shows its own source: the filesystem module's tools."
  - image: axon-site-details-page-ember-theme
    caption: "A terminal theme's page, previewed as it renders."
  - image: axon-site-dashboard
    caption: "The dashboard: what you've published, your keys, your organisations."
---

## What it's for

[Axon](/projects/axon) is something developers install and build on, so most of what it needs from a website is what a developer reaches for: how it works, what's already been built, and where to publish their own. The site is those three things: [the docs](https://axon.arclabs.it/docs), [the registry](https://axon.arclabs.it/registry), and an account to publish under.

The landing page makes the pitch in four words, *build agents, read their minds*, and then gets out of the way: one install command, and the first idea, [an agent is a folder](https://axon.arclabs.it/docs/v2/agent).

## Docs with a house style

The docs are held to a written style guide, and every page is checked against it: *"When a page and this file disagree, the page is wrong."* Its rules are the ones I write by:

- **The argument comes first.** A page opens with what the thing is and why it's shaped that way; the API comes after, as the consequence. A reader who stops after three paragraphs should already have the idea.
- **Define by what it's denied.** "It has no filesystem. No network. No clock of its own." says more about a cognet than a list of what it can do.
- **Contrast, then commit.** Name the wrong model the reader probably holds, then replace it: *how fast frames arrive is a property of a sensor; how often it's worth thinking about them is a property of a mind.*
- **Code is real.** Every code block runs, lifted from a real cognet or written against the current API. Never a pseudo-API.

Pictures of the terminal in the docs are the real terminal, not mock-ups. [The cognet docs](https://axon.arclabs.it/docs/v2/cognets) and [the CLI docs](https://axon.arclabs.it/docs/v2/cli) are good places to judge the result.

## Docs for agents too

The people reading Axon's docs are increasingly reading them through an agent. So the site serves [`llms.txt`](https://axon.arclabs.it/llms.txt): what Axon is and how it works in plain text, then every docs page and everything public in the registry, built from the same content as the pages. An agent asked to build on Axon can read the same docs a person does.

Every docs page is also pre-rendered to static HTML. The sidebar is built from data, so crawling the links alone found only two pages; the build now walks the docs folder and renders every route it finds.

## A registry that shows its source

Agents, cognets, modules, prompts and terminal extensions are published to one registry, from a folder, with [one command](https://axon.arclabs.it/docs/v2/cli/publish), and installed with one more. [Discover](https://axon.arclabs.it/registry) shows what's new and most installed; Browse filters by kind.

A package's page is meant to answer "should I install this?" without leaving it:

- **Its source**, as a tree you can open file by file. [The filesystem module's page](https://axon.arclabs.it/@axon/fs) shows the tools an agent would be given, as they're written.
- **What it's built on and what it depends on**, with registry packages linked, so you can walk the ecosystem from any page. The framework itself shows as a version badge rather than a row on every page.
- **Its readme, versions and install command.** A theme's page previews the theme as the terminal draws it ([ember](https://axon.arclabs.it/@axon/ember-theme)).

## The account

Signing in gives you a dashboard: what you've published under your name or an organisation's, your API keys, and the connections your agents use. The CLI signs in to the same account with a device code, so publishing from a terminal is one command after the first sign-in.

The same accounts sign in [Terraverse](/projects/terraverse-community): the game, its CLI and its site. One identity runs across both products.

## How it's built

Nuxt, with its content module for the docs, rendered on the server and pre-rendered where it can be, behind ArcLabs' own backend for accounts and the registry. Code is highlighted with Shiki. Markdown in the docs can use the site's own components, like the real-terminal image or the install command, by name.
