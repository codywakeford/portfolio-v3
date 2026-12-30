---
title: Engine
summary: "How do you make a round planet out of square blocks? One too big to store, with rivers that run to a sea and materials that behave. The harder design problems inside Terraverse, and what I settled on."
years: 2026–
role: Creator, solo
group: terraverse
order: 7
links:
  - label: Source
    href: https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/game
  - label: Play it
    href: https://terraverse.arclabs.it
media:
  - image: terraverse-game-planetarium
    caption: "The planetarium: from orbit down to a single block."
  - image: terraverse-game-river
    caption: "Evening light over a river."
  - image: terraverse-game-far-view
    caption: "Forest out to the horizon. Land further off is drawn in less detail."
  - image: terraverse-game-armour
    caption: "In the forest, in armour."
  - image: terraverse-floragen
    caption: "Floragen, the tool that grows plant species: an apricot."
  - image: terraverse-game-create-world-earth
    caption: "Choosing a world."
  - image: terraverse-game-wiki
    caption: "The wiki runs real reactions, with the same chemistry as the world."
---

## Why a globe

Most voxel worlds are flat, and it would have been easy to leave this one flat too. But on a flat map you end up faking everything that comes from a planet's shape. Day and night are a timer. Weather, climate and biomes are painted on. A river has no reason to run anywhere.

Make the world a ball and those start to follow from it. The sun rises because the planet turns. Seasons depend on the date and how far north you are. Land is pushed up where plates meet, so rivers have a real slope to run down and a sea to reach. Gravity pulls towards the centre and weakens as you climb, so with enough speed you can leave the ground and **[go into orbit](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/.agents/planning/sprint-59-orbit.md)**.

It's also where a lifelong interest in science finally had somewhere to go.

## Round, and made of squares

The catch is that square blocks don't fit on a ball. Other games have tried hexagons or triangles, but I think something important is lost. Few games have let people reshape a world as easily as Minecraft, and I'm convinced the plain square block is why. So the blocks had to stay square, and I had to find out whether that was even possible.

**My first answer was a cube**, puffed up into a sphere: six square faces, a [well-known trick](https://en.wikipedia.org/wiki/Quadrilateralized_spherical_cube). I measured several ways of doing it, picked the best and built it in. But three faces meet at each of a cube's eight corners, and blocks there lean badly out of square. I'd hidden each corner under a mountain, and the horizon near one still looked wrong. I dropped it days after finishing it.

The planet today is cut like an orange: **[24 long segments](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/apps/game/library/universe/worlds/gen/terra/terragen/src/out/atlas.h)** from pole to pole, with a small cap at each end.

<TerraGlobe />

Two things make it work, and it needs both:

- **Curve it.** Each segment is a square grid bent to follow the ground, almost the whole way round.
- **Then cut it.** Bending can't close the last of the gap, so where two segments meet, the overlapping blocks are [trimmed to fit](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/.agents/planning/sprint-34-seams.md).

Cutting alone would leave harsh edges, and stretching alone would warp every block nearby. Together, the leftover is small and shared out over many seams.

It has a bonus I like a lot: **the grid lines up with the compass**. Build a wall along the blocks and it runs north–south or east–west. Walk east near a pole and now and then the grid turns a few degrees beneath you. Nearer the equator the seams are hard to find at all, and the bigger the planet, the harder it gets.

## A planet from a code

A planet has far too much land to store, or to send to everyone playing on it. So a world isn't stored. **It's a short code, and the land is worked out from it.** Ask what's at any spot on the globe and the generator can tell you, without having made the rest.

<TerraLand />

If your game and the server can each make the land, the server doesn't need to send it. It sends a short hash, your game checks its own version, and only a difference is sent in full. In [one test](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/.agents/planning/sprint-145-ground-at-speed.md), flying at 90 metres a second, 3,407 blocks went as hashes and 31 had to be sent whole.

That only works if both arrive at *exactly* the same land. Ordinary decimal arithmetic can round differently from one machine to the next, so everything that decides the land uses [whole numbers](https://en.wikipedia.org/wiki/Fixed-point_arithmetic) instead. That's a real cost: every published method has to be reworked to fit, and any change to the generator changes every world, so it needs a new version.

It also has to come out the same whatever order the work is done in. It once didn't: the same code gave three different results in twelve runs, because threads were sharing work they shouldn't have. [One test](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/apps/game/library/universe/worlds/gen/terra/terragen/tests/regions.cpp) now makes the land on one thread, then again on eight in the opposite order, and compares them.

## Land that looks lived in

My first land was shaped noise, and it looked like it. Real landscapes have a history, so I gave it one. Plates carry the crust, mountains rise where they meet, and rain wears them down.

It still wasn't right, and looking harder didn't tell me why. But rivers follow [a law](https://en.wikipedia.org/wiki/Stream_power_law): the more land a river drains, the gentler its slope, in a known proportion. Mine didn't.

So I **stopped tuning by eye** and took a trusted [scientific erosion model](https://fastscapelib.readthedocs.io) as a reference. It isn't in the game. It was there to be compared against. I [rebuilt the core of the erosion](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/.agents/planning/sprint-116-land-by-the-book.md) until the two agreed: a slope figure of −0.57 against the reference's −0.56.

It's my favourite example of a habit I try to keep. If you can't tell whether something is right, find something that already is and measure the distance.

## Rivers that keep running

Simulate a river block by block and it goes flat, like a pond. Its slope only holds while water keeps arriving at the top, and a small patch of simulation has no idea there's a mountain upstream.

So there are two models. Weather feeds a **[river network for the whole planet](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/.agents/planning/sprint-122-water.md)**, which knows how much water each channel should carry. The blocks near you are a detailed window onto it, fed at one edge and drained at the other. Dam a valley and it fills. Droughts and storms reach you from upstream.

## Matter, not block types

Most block games have a rule for each material. Here a block knows what it's **made of**, down to its elements. Its weight, how it melts and what it reacts with come from that.

[Reactions are data](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/apps/game/assets/matter/reactions.json), and the engine **[refuses to load one that doesn't balance](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/apps/game/library/universe/matter/matter/src/matter.cpp)**. If the atoms going in don't match those coming out, or someone types in a heat that should have been worked out, it's refused. That's stricter than a game needs, but it means a mistake can't quietly become a law of nature. I do set the speeds for play, though: nobody wants to wait a real week for rust.

The sky follows the same idea. Its colour is worked out from what the air contains, so a different atmosphere gives a different sky.

## Playing together

I wanted a friend to click Join and land in your world, with no ports, addresses or passwords.

Behind that click, ArcLabs checks you're allowed in and gives you a ticket that works once. Then both games try to [reach each other directly](https://en.wikipedia.org/wiki/Hole_punching_(networking)) through their home routers. If neither can get through, a small relay carries the traffic. If it still fails, it tells you why in plain words.

## Still to come

Boats, swimming, electricity and better aircraft. I'd also like to compare worlds across different operating systems automatically, since so much rests on them being the same.
