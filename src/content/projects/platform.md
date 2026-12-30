---
title: Platform
summary: "Everything around the runtime that makes it a product: accounts, a package registry, two websites, docs and the tool that ships it all. One backend serves both Axon and Terraverse, and I run it on my own."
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
  - image: axon-site-hero2
    caption: "The landing: build agents, read their minds."
  - image: axon-site-docs-home
    caption: "The docs on agents: what one is, how to make one, and what's in the folder."
  - image: axon-site-cognets-intro
    caption: "Cognets in the docs: what the engine is, then why, then how."
  - image: axon-site-registry-discover
    caption: "The registry: everything an agent can install."
  - image: axon-site-registry-details-page-fs-tool
    caption: "A package's page shows its own source."
  - image: axon-site-dashboard
    caption: "The dashboard: what you've published, your keys, your organisations."
  - image: axon-site-connections
    caption: "Connect a model provider once, and use it from any machine you're signed in on."
---

## What it is

A runtime isn't a product until someone else can sign up, find a package, install it, and get an update that works. This is the part that does that: a backend on Bun and Postgres, a registry, the Axon and ArcLabs websites, and a release tool called Arc.

I run it alone, so one question decided a lot of it: **what will still be safe on a day I'm not paying attention?**

## Don't write a package manager

Agents, minds, tools and themes all need publishing and installing. My first installer did it all itself: downloads, integrity checks, lockfiles, linking. Each of those is a place to be subtly wrong, and I was.

So I deleted it and made the registry **speak [npm's protocol](https://github.com/npm/registry/blob/main/docs/REGISTRY-API.md)**. An ordinary package manager can now install an Axon package, with the lockfiles and checks people already trust. The cost is that my backend has to serve every download, and Axon's own details need an API beside npm's.

One thing npm's version numbers can't say is whether a mind will run on a given version of the kernel. So a package can record the kernel contract it was built for, and the registry answers with the newest one that fits.

## One account, separate powers

The same account signs in to Axon, to a game and to that game's modding tool. That's convenient until you think about where the keys end up. A key sitting on a gaming PC shouldn't be able to spend money or publish code.

So each program gets its own key with fixed powers. The game's key can play. The modding tool's can also publish mods. Neither can touch anything in Axon. You approve each one in the browser with a short code, and a code requested by the game can't be used to approve anything else.

## Make forgetting visible

The access bug I worry about isn't a check written wrongly. It's a check that was never written, because there's nothing on the page to notice.

So a test reads every route in the backend. Each one must check who's asking, or be on a short list of public routes with a written reason. Add a route and forget, and the release stops. It can't prove a check is *right*, but it turns something missing into something you can see.

## Shipping

<PlatformRelease />

Some of what I ship can't be taken back. A version on npm or in the VS Code marketplace is there for good, so everything has to be checked beforehand.

Arc runs those checks on my own machine against a real database and backend, not stand-ins, then publishes, then checks what users will actually get. Every attempt leaves a receipt, including the failures and anything I chose to override.

For one person that's faster than waiting on hosted CI, but it's a trade: one machine is a single point of failure, and nobody independent confirms the result. On a team I'd want shared CI, with Arc's habits kept.

## Two lessons about other people's systems

**"Accepted" isn't "available".** npm accepts a package some time before anyone can download it. Usually that's minutes; once it was hours. A release that didn't know that could leave the command-line tool pointing at libraries nobody could fetch. Now the libraries go first, the release waits until each one really downloads, and the tool that needs them goes last.

**A build that isn't pinned isn't yours.** The website once started crashing in some browsers when none of its code had changed. The build was fetching fresh versions of its dependencies each time, and one of them had moved on. Builds now install exactly what was tested.

## Docs that argue

The [docs](https://axon.arclabs.it/docs) follow a style guide I wrote for them. Its first rule is that **the argument comes before the API**: a page opens with what a thing is and why it has that shape. If you stop after three paragraphs, you should already have the idea.

A few of the others:

- Say what a thing *can't* do. It often explains more than a list of what it can.
- Name the wrong idea the reader probably has, then replace it.
- Use real code, never a sketch of an API that doesn't exist.

There's also an [index for agents](https://axon.arclabs.it/llms.txt), because plenty of people now read documentation through one.
