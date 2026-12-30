---
title: Gourmai
summary: "The project that taught me to program: a recipe generator on GPT-3.5. Getting a language model to write one good recipe turned out to be a question of how to divide the work."
years: 2023–25
role: Creator, solo
group: earlier
order: 12
media:
  - video: gourmai-tour
    caption: "From the front door to a plate of tacos."
  - video: gourmai-recipe
    caption: "Asking for a recipe and getting one. The clip is edited; the real wait was longer."
  - video: gourmai-page
    caption: "One recipe, top to bottom: method, history, drinks to go with it."
  - video: gourmai-landing
    caption: "A later landing page, for the rewrite."
---

## Why recipes

I'd wanted to program for years. I'd followed tutorials, made Asteroids in GameMaker as a teenager and put together a few websites. While I was still working as a technician I built **Atlas**, a voice assistant on an early GPT model, which thought for about five seconds before it said anything.

What I hadn't had was something I wanted badly enough to learn everything it needed. Gourmai was that. You say what you have, what you can't eat and how good a cook you are, and it writes you a recipe: ingredients, method, nutrition, a picture, even the history of the dish.

I learned HTML and CSS by building its pages, and Python, Flask and Postgres by building what was behind them. I designed it and wrote it by hand, before there were coding agents.

## One prompt isn't enough

The first version asked the model for the whole recipe at once. The recipes were often inaccurate, and with everything in one prompt it was hard to see why.

A person writing a recipe doesn't do it all in one breath either. So I split it up: one call to name the dish, one for the ingredients, one for the method, one for the nutrition, each with its own instructions and its own shape of answer. A small question gets a better answer than a big one, and when something's wrong you know which part to fix.

## What has to wait?

Fourteen calls, one after another, is a long time to look at a spinner. But most of them don't need each other.

You can't list ingredients before you know the dish, and you can't list equipment before you have a method. The history of the dish only needs its name. So I worked out **what each part really depends on**, and ran everything else side by side.

<GourmaiRounds />

The name, the cuisine and the diet and allergen tags went to GPT-4, and the picture to DALL·E. The rest ran on GPT-3.5.

I still think about systems this way. In [Cognet](/projects/cognet), each part of a mind declares what it reads and writes, and the engine works out what can go when. Here I did it by hand.

## Surprise me

The hardest input was no input. Leave the form empty and the model would offer the same few dishes again and again. One of my prompts pleads with it: *"you may not use the recipe coq au vin. Choose recipes you dont think you will choose!"*

The rewrite had a better answer, and it wasn't in the prompt at all. If you name a dish, the model runs at a low temperature and stays close to it. If you don't, the temperature goes up and it wanders.

## Where it went

I built a phone app for it too, which ran on my iPhone but never reached the App Store, and later began rewriting the back end in TypeScript. A lot of the earliest code is gone, because I hadn't learned git yet.

It was my first real go at getting a language model to do what you want. Next I started [building for other people](/projects/freelance).
