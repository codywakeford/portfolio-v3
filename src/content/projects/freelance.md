---
title: Freelance
summary: "How I learned software: websites and dashboards for paying clients, built in TypeScript and Vue. Then one client wanted AI, and that project is where everything else starts."
years: 2023–25
role: Freelance
group: earlier
order: 11
media:
  - video: freelance-art-store
    caption: "An artist's online store: browse the paintings, open one, check out."
  - video: freelance-roofing
    caption: "A website for a roofing company."
---

## Learning by shipping

I moved into software in 2023 and learned it by building for people who paid for it. About five serious clients, mostly people working on their own:

- **An artist's online store**, with Stripe payments and a dashboard to run it.
- **A website for a roofing company.**
- **A Spanish estate agency's site**, with a dashboard for managing properties.
- **A dashboard for a business running on WordPress.**

TypeScript, Vue, Nuxt and Firebase throughout. It was a fast education in finishing things for someone else: requirements that change, a deadline, and a client who has to be able to run what you built after you hand it over.

I also tried teaming up, twice, thinking a company would reach a different part of the market than one freelancer. Neither lasted, and both taught me to agree who does what, and how we'll know it's working, before starting.

## In my own time

Client work taught me to finish things. What I built for myself was usually whatever I wanted to understand.

One was a [gravity simulator](https://github.com/codywakeford/C-Gravity-Sim-v2) in C++. Every particle pulls on every other, so the work grows with the square of the crowd, and the interesting part is not doing most of it. Distant particles are treated as one lump, using the [Barnes–Hut method](https://en.wikipedia.org/wiki/Barnes%E2%80%93Hut_simulation), and a grid means each one only checks its neighbours for collisions.

<Figure video="own-gravity" caption="Moons pulled apart by gravity: 18,432 particles, at 60 frames a second." />

Another was [hexagonal chess](https://github.com/codywakeford/hex-chess), played online over a websocket. Bishops need three colours, pawns capture along different lines, and every move had to be worked out again for six sides.

<Figure video="own-hex-chess" caption="Gliński's chess, one of two hexagonal variants it plays." />

## The AI project

Then a client wanted something new: a wealth manager with a small team wanted an AI assistant for his business. I built a good part of it: sign-in, a chat window, a panel for connecting his other services, and a first attempt at memory.

It didn't get finished. The client judged it too risky and pulled out after paying for half. Looking back, I undercharged and underestimated the size of it, I was new to how these systems should be run, and the tools were early: thin SDKs, and nothing you could build a customised agent on.

## Where it led

The dashboard was the easy part. What I didn't have was the thing in the middle: something to run the assistant, keep its state, and let me see what it was doing.

I'd already started experimenting with that runtime. When the project ended, I gave myself a few months to find out whether the idea held up. That became [ArcLabs](/projects/arclabs).
