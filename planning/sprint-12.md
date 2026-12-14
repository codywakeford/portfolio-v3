# Sprint 12: game feel

The faster rockets made the sky undodgeable: a tier 4 at 450 m/s crossed the screen ten times faster
than a tier 2. Speed should be felt in the numbers and the stars, never in what you have to dodge.

## Decided

- **The squeezed sky** (`world/squeeze.ts`). The body flies in real metres, so heights, speeds,
  the bands, the prediction and the pay are all true. What it meets and where it's drawn is the real
  sky squeezed: the first 150 m as they are, then `150 + 1200·ln(1 + (h − 150)/1200)`, so each
  kilometre is drawn shorter than the last. Its sideways motion squeezes by the same rate at its
  height. It's a function of height, not of speed, so the ground drawn is the real ground and a
  falling rocket lands where it should. A tier 4 at 10 km crosses the screen at about 40 m/s, a tier
  6 at 80 km at about 25.
- **The stars slide by the real height**, so they go by faster as the rocket does. Streaks behind
  them were tried and taken out: at speed they filled the screen. Other cues for speed come later.
  The air's colour and the airglow line go by the real height too.
- **The bands' densities are per 100 m of the screen**, not of the real sky, and were retuned to
  it: the cloud deck 0.45, open sky 0.35, the airways 0.2. The light aircraft are slower (32–42 m/s
  on screen), as fast crossers were most of the damage.
- **Arrows for what's coming** (`world/scene/warnings.ts`): danger (a chevron in the flier's
  colour and a red "!", blinking faster for faster things), coins (gold, with a coin) and fuel (red,
  with a can), where each will come in. Danger shows within the radar's reach, coins and fuel within
  half of it; a group of coins is one arrow, aimed at its first coin. They keep below the HUD's top row.
- **A game HUD in flight** (`components/pad/Hud.vue`), in the Silkscreen pixel face, as wide as the
  site and centred on it. The gauges are chunky game pieces (hard borders, drop shadows); what's read
  (the keys, the way out, the result) is the site's glass in the pixel face, so the game stays part
  of the site:
  - top: the height, the band and the speed;
  - top right: the coins in gold, with each catch popping in, and "Press Esc to return";
  - bottom left: fuel (and boosters) as segmented gauges from red to green, the hull as pips;
  - bottom: the throttle, for engines that have one, and the keys.

  The pad keeps its glass panels; in flight they're gone.
- **Coins are money**: `$` before every amount, and always in the coin gold (`--coin`), on the
  pad, in the trees' prices, in the HUD and the result.

- **The sky from 12 km to 100 km**, three bands, each about 800 m of the squeezed screen:

| Band | From | Density | What's there |
|---|---|---|---|
| Stratosphere | 12 km | 0.16 | spy planes (fast crossers), solar drones (20 m of wing, slow), weather balloons |
| High stratosphere | 25 km | 0.15 | research balloons (huge, rising slowly), airships, weather balloons |
| Mesosphere | 50 km | 0.22 | meteors, burning junk (in threes), someone's falling stage, tumbling |

  What's in the mesosphere falls: a new motion, `fall`, down and forward from above, so it's always
  ahead of the rocket and warned of. How each motion sets off is a table (`VELOCITY` in
  `game/flight/sky.ts`), and each flier carries the room its art needs round its box (`room`), so
  the kite's and the meteor's sprites aren't special cases. Their art is `world/art/high.ts`; the
  old standalone meteor is gone.

- **Always something to dodge, more as you climb.** Each band is denser than the one below (0.8
  things per 100 m of screen at the lake up to 1.4 in the mesosphere), but what's *aimed* at the
  rocket's line climbs slower, from 3 per km to 7. The rest keep a clear lane: each is placed at
  least its own half-width plus 14 m off the path, within 105 m of it (the screen at its usual zoom),
  so it fills the screen and only meets a rocket that steers into it. Crossers placed that way pass
  in front or behind. The aim is the one dial for how hard a band is; a coasting rocket, which can
  turn but not move aside, is aimed at a quarter as often. Balloons fill the extra, crossers stay few
  (airliners now 30 m and 80–100 m/s, light aircraft 26–34). On screen: 1–3 things before, about
  4.4 now.
- **The squeeze eases off with height** (`EASE = 0.3`), so things come at higher tiers a little
  faster: a tier 4's top closing speed went from about 100 to 118 m/s on screen, tier 6's from 93 to
  110.

## Checked

The sky simulation in the squeezed sky, dodging, 30 flights per ship:

| Ship | Average | Broke |
|---|---|---|
| barrel | 201 m | 9/30 |
| drum | 1.0 km | 0/30 |
| tube | 4.3 km | 7/30 |
| fibreglass tier 4 | 7.4 km | 21/30 (hull 2) |
| with armour | 10.3 km | 4/30 |
| steel tier 4 | 9.3 km | 0/30 |
| carbon kerosene | 24.7 km | 14/30 |
| carbon hydrogen | 49.9 km | 14/30 |

With the sky to 100 km (most hits are still below 12 km, where these hull-3 rockets meet the same
sky as tier 4):

| Ship | Average | Broke |
|---|---|---|
| carbon kerosene | 19.6 km | 19/30 |
| carbon hydrogen | 37.0 km | 24/30 |
| with armour | 68.1 km | 8/30 |

Headless: steel and fibreglass rockets flown with the HUD, the throttle bar, arrows for coins, fuel
and a kite; a break-up's result card; the pad's glass panels back after. No page errors; the
build is clean and carries nothing dev-only.

After the busier sky, the same simulation (its pilot now leads what crosses):

| Ship | Average | Broke | On screen |
|---|---|---|---|
| tube | 4.8 km | 2/30 | 4.5 |
| fibreglass tier 4 | 8.9 km | 20/30 | 4.3 |
| with armour | 10.8 km | 4/30 | 4.3 |
| carbon hydrogen | 25.8 km | 30/30 | 4.2 |
| with armour | 46.4 km | 23/30 | 4.2 |

The top tiers are harder than before (the armoured hydrogen rocket averaged 68 km, breaking in 8 of
30). The simulated pilot dodges one thing at a time and often into the next; with nothing aimed it
takes about one hit a flight, so the aim rate is what's measured. How it plays in hand decides it.

Not done: the new fliers were seen on the Assets page, not in a flight: the headless rockets break
low. A bare fibreglass tier 4 breaks in two of three flights: hull 2 is meant to need armour, but
it may be too harsh.

## Next

- The stratosphere's sky and heat, for tiers 5 and 6.
- The radial tree.
