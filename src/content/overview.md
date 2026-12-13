---
title: Cody Wakeford
summary: "I build complex systems and the tools to see inside them. Placeholder copy; this page also shows every style a page can use."
---

<Callout label="Placeholder">
Everything on this page is stand-in text, written to exercise the layout. The real overview comes once the structure is settled.
</Callout>

I spent five years fault-finding commercial kitchen machinery, often mid-service, before I wrote software for a living. I still think of code as building machines: parts with clear contracts, joined so you can see what each one is doing.

## Who I am

Self-taught, from Greater Manchester. Left school at sixteen to train as an engineer, and moved to software in 2023. Since then: freelance web work, an agency, and a year building **ArcLabs**, a lab for machines you can understand.

> Readable in seconds, deep if you dig.

That line started as a design rule for a game. It's become how I judge most things I build.

## How I think

### Purpose first

I work from a tree: a north star at the top, the goals that serve it underneath, and the next thing to do at the leaves. When I'm unsure what to do, I do the highest thing not yet covered.

### Make it visible

- Every system should be able to explain what it's doing.
- Failures should say why, in words a person can act on.
- Tools to see inside come early, not after the first outage.

1. Find the contract between two parts.
2. Write it down as a type.
3. Build the tool that shows it being kept, or broken.

## What I've built

| Project | Years | What it is |
|---|---|---|
| ArcLabs | 2025– | A lab for intelligent machines built to be understood |
| Axon | 2025– | An open framework for agents and the minds inside them |
| Terraverse | 2026– | A voxel universe on real planets |

A short example, because some pages will show code:

```ts
// a system declares what it reads and writes; the scheduler works out the order
export const steer = system({
	reads: [Pose, Goal],
	writes: [Command],
	rate: 50,
	run(world) {
		for (const [pose, goal, command] of world.query(Pose, Goal, Command)) {
			command.heading = bearing(pose, goal)
		}
	},
})
```

Inline code like `axon init` sits in a sentence without shouting.

<Figure caption="A figure: a screenshot, a diagram, or later a live scene from the project itself." />

## Get in touch

The fastest way to reach me is by email. I'm looking for a team doing hard technical work.

---

Scroll to the bottom. There's a launch pad down there, and one day it'll have a rocket on it.
