---
title: Freelance
summary: "How I learned software: websites and dashboards for paying clients, built by hand in TypeScript and Vue. Then one client wanted AI, and that project is where everything else starts."
years: 2023–25
role: Freelance
group: earlier
order: 8
---

<Figure caption="TODO: one or two client dashboards." />

## Learning by shipping

I came to software from engineering in 2023 and learned it by building for people who paid for it. About five serious clients, mostly people working on their own:

- **An artist's online store**, with Stripe payments and a dashboard I built by hand to run it.
- **A Spanish estate agency's site**, with a dashboard for managing properties.
- **A dashboard for a business running on WordPress.**

TypeScript, Vue, Nuxt and Firebase throughout. Modest commercial success, and a fast education in finishing things for someone else.

<!-- EDIT: anything you want to add or cut from the client list. -->

I also tried teaming up, twice, thinking a company would reach a different part of the market than one freelancer. Neither partnership lasted.

## The AI project

Then a client wanted something new: a wealth manager with a small team wanted an AI assistant for his business. I built a good part of it: sign-in, a chat window, a panel for connecting his other services, and a first attempt at memory.

It didn't get finished. The client judged it too risky and pulled out after paying for half. Looking back, I undercharged and underestimated the size of it, I was new to how these systems should be run, and the tools were early: thin SDKs, and nothing you could build a customised agent on.

## Where it led

The dashboard was the easy part. What I didn't have was the thing in the middle: something to run the assistant, keep its state, and let me see what it was doing.

I'd already started experimenting with that runtime. When the project ended, I gave myself three months to find out whether the idea held up. Build it, throw it away, build it again: each round showed where the boundaries had to go. That became [ArcLabs](/projects/arclabs).
