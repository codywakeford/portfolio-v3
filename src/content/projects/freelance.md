---
title: Freelance
summary: "Learning to finish things: websites and dashboards for paying clients, built in TypeScript and Vue. Then one client wanted AI, and that project is where everything else starts."
years: 2023–25
role: Freelance
group: earlier
order: 11
media:
  - video: freelance-portfolio
    caption: "My own site as a freelancer, designed and built by me."
  - video: freelance-art-store
    caption: "An artist's online store: browse the paintings, open one, check out."
  - video: freelance-roofing
    caption: "A website for a roofing company."
---

## Learning by shipping

I'd taught myself to program by building [Gourmai](/projects/gourmai). In 2023 I went freelance, and learned the rest from people who were paying for it. About five serious clients, mostly people working on their own:

- **An artist's online store**, with Stripe payments and a dashboard to run it.
- **A website for a roofing company.**
- **A Spanish estate agency's site**, with a dashboard for managing properties.
- **A dashboard for a business running on WordPress.**

TypeScript, Vue, Nuxt and Firebase throughout. It was a fast education in finishing things for someone else: requirements that change, a deadline, and a client who has to be able to run what you built after you hand it over.

I also tried teaming up, twice, thinking a company would reach a different part of the market than one freelancer. Neither lasted, and both taught me to agree who does what, and how we'll know it's working, before starting.

The estate agency's owner, Sarah Carrino, wrote about working with me [on LinkedIn](https://www.linkedin.com/feed/update/urn:li:activity:7297953450833690626/) afterwards:

> I recently had the pleasure of working with Cody Wakeford to build my website from the ground up, and I can't recommend him highly enough!

<Figure narrow image="freelance-prime-property" caption="Prime Property, the estate agency's site." />

## Designing it too

Working alone meant there was no designer to hand me a layout, so I had to learn that part as well. I began by copying. I'd find a design I liked and rebuild it in code from a picture, until I could see why it worked.

<Figure video="practice-coffee" caption="Practice: a coffee shop, rebuilt from someone else's design." />

<Figure video="practice-brainwave" caption="Practice: a company site, for the way things slide in as you scroll." />

<Figure video="practice-animation" caption="Practice: an opening animation for a product page." />

Then I designed my own, over and over, for the client I could experiment on: myself.

<Figure image="freelance-portfolio-design" caption="Page designs for my second portfolio." />

The site at the top of this page was the third. By then I was deciding the layout, the type, the colour and the tone myself, taking ideas from sites I admired, and then building it. I coded all of these by hand, before coding agents.

Most of these sites needed the same things behind them: sign-in, a store, a blog, statistics. So I started a kit for it, on [Nuxt layers](https://nuxt.com/docs/getting-started/layers). You listed the features a client needed in one config file, and each brought its own API and its own page in the dashboard.

<Figure video="freelance-dashboard" caption="The kit's dashboard, with a site's own statistics in it." />

<Figure narrow image="freelance-dashboard-study" caption="A mockup, trying out a denser style of dashboard." />

## In my own time

What I built for myself was usually whatever I wanted to understand. Two of those have their own pages: a [gravity simulator](/projects/gravity) in C++, and a program that [learned to play Pong](/projects/pong).

Another was [hexagonal chess](https://github.com/codywakeford/hex-chess), played online over a websocket. Bishops need three colours, pawns capture along different lines, and every move had to be worked out again for six sides.

<Figure video="own-hex-chess" caption="Gliński's chess, one of two hexagonal variants it plays." />

## The AI project

Then a client wanted something new: a wealth manager with a small team wanted an AI assistant for his business. I built a good part of it: sign-in, a chat window, a panel for connecting his other services, and a first attempt at memory.

<Figure narrow image="freelance-assistant" caption="The assistant, giving me a rundown of the day. One name is blurred." />

It didn't get finished. The client judged it too risky and pulled out after paying for half. Looking back, I undercharged and underestimated the size of it, I was new to how these systems should be run, and the tools were early: thin SDKs, and nothing you could build a customised agent on.

## Where it led

The dashboard was the easy part. What I didn't have was the thing in the middle: something to run the assistant, keep its state, and let me see what it was doing.

I'd already started experimenting with that runtime. When the project ended, I gave myself a few months to find out whether the idea held up. That became [ArcLabs](/projects/arclabs).
