---
title: Learning Pong
summary: "A small neural network that taught itself to hit a ball. It got to about 55%, and I got a first look at what it takes for a machine to learn."
years: "2024"
role: Experiment, solo
group: small
order: 15
media:
  - video: own-pong
    caption: "Practising against a wall that never misses. The learner is on the right."
  - video: own-pong-match
    caption: "The same game with two paddles."
---

## Nobody tells it the rules

I wanted to see a machine learn something from nothing, so I wrote Pong in Python and gave one paddle to a small neural network in PyTorch.

It's told where things are and can go up, go down or stay put. Nobody tells it that the ball matters. All it gets is a reward, and it has to work out which of its moves earned it. That's called **[Q-learning](https://en.wikipedia.org/wiki/Q-learning)**: learning to guess how well things will go from here for each move you could make.

## Three ideas that make it work

- **Practise against a wall.** The other paddle fills its whole side, so the ball always comes back and there's always something to learn from.
- **Remember, then study.** Each moment goes into a memory, and the network trains on a random handful of them. Learning only from what just happened makes it forget everything else.
- **Don't chase yourself.** The network learns from its own guesses, which shift as it learns. A second copy, updated less often, holds the target still.

## How good did it get?

It hit the ball about 55% of the time. That's far better than flailing at random, and it still usually missed after a couple of hits.

I thought the reward was the place to look next. A program like this learns exactly what you pay it for, and working out what to pay for is most of the job.

It's a long way from there to [an agent with a body](/projects/cognet), but it's the same curiosity: what does something need, to get better at being in a world?
