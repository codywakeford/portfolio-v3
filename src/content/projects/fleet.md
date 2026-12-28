---
title: Fleet
summary: "A debugger for agents and the minds inside them, in VS Code. Every agent on the machine, every process running, every run on disk, read six ways, from what the model was sent to what a robot's sensors were feeling at a given millisecond."
years: 2025–
role: Creator, solo
group: axon
order: 5
links:
  - label: Docs
    href: https://axon.arclabs.it/docs/v2/fleet/management
  - label: Marketplace
    href: https://marketplace.visualstudio.com/items?itemName=arclabs.axon-fleet
media:
  - image: fleet-overview
    caption: "An agent selected in Fleet: what it is above, the console below, the event log open."
  - video: fleet-glade
    caption: "Glade: a creature surviving in a grid world, with you as the monster. Its channels are what it can perceive."
  - image: fleet-agents
    caption: "Agents: every agent project on the machine."
  - image: fleet-sessions
    caption: "Sessions: every run on disk, searchable by name, agent or id."
  - image: fleet-events
    caption: "Events: every module setup, tool call and result, timestamped and filterable."
  - image: fleet-event-log-open
    caption: "An event opened: its full payload."
  - image: fleet-trace
    caption: "Trace: where the seconds went, and what nested inside what."
  - image: fleet-registry
    caption: "The registry in the sidebar: agents, modules, cognets, benches."
---

## Why it exists

In the early runtime I couldn't see what was happening, so I couldn't tell why it failed. The first fix was a small table of events arriving live. Seeing them was what made the runtime work reliably, and it changed how I build: the tool to see inside comes first.

A mind is harder to watch than a web server. A web server answers requests; a mind is a process with sensors streaming in, beliefs changing many times a second, models being called beside the loop, and actions going out. The question Fleet exists to answer is how to show that so a person can tell when it's going wrong, and why.

## From an app to an extension

The first version was a desktop app, built with Tauri. Feature by feature it grew a sidebar, tabs, panes and a console, which is VS Code's layout. Once it looked like VS Code it might as well live in VS Code, where the agent's source already is, so I rewrote it as an extension.

## Source, live, history

The sidebar has three drawers, and the split is the whole model:

| Drawer | Answers |
|---|---|
| **Agents** | what I have: every agent project on disk, its version, whether it's running |
| **Instances** | what is running: every agent process, with subagents nested under the agent that started them |
| **Sessions** | what has run: every conversation and run on disk, searchable |

Nothing nests except subagents, and they nest because the runtime nested them.

Fleet doesn't own the agents it shows. Every booted agent registers itself on the machine, and the CLI, the terminal and Fleet all read that same registry. Start an agent from a terminal and it appears in Instances; nothing had to launch it from here. **Open in TUI** jumps your terminal to that conversation, and from the terminal, `:open flame` puts the flame graph in front of you, pointed at the run you're having.

## One run, read six ways

Selecting anything opens the console on it, with six panes:

| Pane | Reads |
|---|---|
| **Logs** | what the process wrote, as a terminal would show it |
| **Events** | everything that happened, in order |
| **I/O** | the sensory timeline: stimuli in, actions out |
| **Capsule** | what ran in the sandbox, and what policy allowed |
| **Trace** | the same run laid against time, as a flame graph |
| **Engine** | what the model actually received |

They aren't summaries. Each is the run's own log read a different way, which is why none of them can disagree with another.

Every pane reads from a **source**: a running instance, or a log file on disk. That's the only difference, and it's invisible in the panes. A finished run opens exactly like a live one, so **a run you missed is as debuggable as one you were watching**, and reproducing a bug is never a prerequisite for looking at it.

The panes read the runtime's own telemetry, the meter around every model call, tool and command, not anything from inside the mind. So a mind someone else wrote gets the same Trace and Engine views as mine, and never has to know a debugger exists.

<Figure image="fleet-engine" caption="Engine: the assembled context the model received, split into its parts, with the raw completion beneath." />

The Engine pane is the one I'd keep if I could only keep one. When an agent does something you didn't expect, the answer is usually not in what it said. It's in what it was given.

## Built for bodies, not chats

An Axon agent isn't restricted to a chat box. It's a process with any number of **channels** attached, sensors in and actuators out, streaming whether or not anyone is talking to it. The I/O pane draws them all against one clock.

<Figure image="fleet-io" caption="I/O: a simulated robot's channels (balance, joints, pressure, temperature, network) on one time axis." />

That shared axis is the point. A spike in `/body/pressure` and a jump in temperature are one event when they line up vertically, and a coincidence when they don't. That question is nearly unanswerable when each feed lives in its own log. Outputs share the clock too, so the delay between a stimulus arriving and the agent acting on it is a horizontal distance you can measure.

Hover a video channel and the frame from that instant appears, with its timestamp, how long it took and its sequence number. *What was it actually looking at?* gets answered at a specific millisecond, not in general.

<Figure image="fleet-io-frame" caption="Hovering a video channel: the frame the agent received at 09:49:47.844." />

The view is only possible because of a decision in the runtime. Channels are typed by **data type**, not by intent: a closed set of four kinds, so four renderers cover every mind anyone will write. Had the interface been typed by intent ("chat message", "tool result"), the debugger would need to know what kind of agent it was looking at.

## Watching beliefs change

For a [cognet](/projects/cognet), the logs above aren't enough. The interesting part is the world inside: what the mind believes, and how that changes. Fleet folds the run's log back into that world, keeping its whole history, and answers the questions debugging a mind actually asks:

- **What happened to this belief?** One lane per belief, a mark per write, coloured by the system that wrote it. A lane of one colour has one writer; a lane that changes colour has a boundary worth reading.
- **Why does it hold this value?** Follow the chain backward: the exact values its writer read in the run that produced it, and theirs, down to the sensor reading where the chain leaves the mind.
- **So what?** Follow it forward: every run that read it, what each wrote, and onward.
- **Is the mind what it says it is?** Each system's declarations are a claim; the writes Fleet saw are what happened. Comparing the two catches what the runtime can't: a system writing a belief it never declared is invisible in the declared graph, so anyone reasoning from that graph is reasoning about a different mind.

Two small rules matter here. The chains are observed, not inferred, and they claim exactly what was recorded: the runtime knows what a run read, not which read produced which write, so "caused" means "made by a run that read this", never more. And a log entry Fleet can't read is counted and shown, not skipped, because a debugger that quietly drops what it can't read is showing a different mind from the one that ran.

<Figure caption="TODO: the world pane: lanes of beliefs over time, coloured by writer, with a why-chain open." />

<!-- EDIT: confirm the world pane, the chains and the declared-vs-observed check have shipped, and how they're used on the robotics work. -->

## The circuit diagram

Because every system in a cognet declares what it reads and writes, the structure of a mind can be read straight from its source. A system that writes a belief feeds every system that reads it, so the declarations draw the wiring: systems as processes, beliefs as data, folders as groups.

Fleet draws that wiring as a graph. You don't have to look at the whole brain at once: pick a few systems and see only how they connect. While the agent runs, the graph lights up as each system fires, so you watch data flow through the mind like current through a circuit.

Feedback is drawn apart. A system that reads last tick's value closes a loop, and those edges are kept out of the layout, so a loop can never reorder the pipeline on screen.

<Figure caption="TODO: the circuit diagram of a cognet, firing live." />

It's my favourite piece of the project, and it exists because of a decision made for another reason. The reads and writes were there to schedule the systems. They turned out to describe the mind as well.

<!-- EDIT: your part versus agents' part in Fleet. -->
