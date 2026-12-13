# Sprint 11: the single-stage ladder

One stage reaches space, never orbit: each tier of a single-stage rocket reaches the next band, the
last crosses the airglow line at 100 km fully upgraded, and beyond that is staging's. Past the
third tier every step is a fork: a trade-off, not a bigger number.

## Decided

- **Why the big rockets stalled:** drag ate 60–65% of their Δv. A 2.2 m carbon tank is nearly 4 m²
  of drag for 525 kg; a real sounding rocket carries ~50 times more mass per square metre, and that
  is what makes bigger rockets go higher. The tanks past the third tier are slender now (0.7–0.8 m)
  in their `diameter`, which only the air sees: the art draws them as wide as ever. Drag's share of
  the hydrogen rocket's Δv went from 64% to 21%.
- **The ladder** (predicted, straight up, as bought; upgrades add more):

| Tier | Build | Δv | Reaches | Band |
|---|---|---|---|---|
| 1 Junk | barrel, holey can, bucket | 280 m/s | 230 m | Over the lake |
| 2 Backyard | oil drum, bell, cone, planks | 497 m/s | 1.0 km | Low sky |
| 3 Tube | aluminium, composite solid, ogive, aluminium fins | 1.4 km/s | 4.8 km | Open sky |
| 4 High-power | fibreglass, high-power solid, von Kármán, carbon fins | 2.2 km/s | 12.9 km | through the airways |
| 4 (liquid) | fibreglass, pressure-fed kerosene | 2.1 km/s | 16.5 km | |
| 4 Tough | welded steel, either engine | 1.4 km/s | 9 km | hull 6 |
| 5 Liquid | carbon, kerosene engine | 3.0 km/s | 38 km | Stratosphere |
| 6 To the edge | carbon, hydrogen engine | 4.3 km/s | 89 km, past 100 upgraded | The airglow line |

- **The forks:** tanks after aluminium are fibreglass (light, hull 2, leads on to carbon) or welded
  steel (heavy, hull 6); engines after the composite solid are a high-power solid (huge push, no
  throttle, cheaper) or a pressure-fed kerosene engine (throttles, more efficient, leads on to the
  kerosene and hydrogen engines). The von Kármán nose follows the ogive beside the fairing; carbon
  fins follow aluminium beside grid fins.
- **Gadgets that answer the sky:** armour plate (+2 hull, 30 kg, after the bumper) and radar (a
  root of its own: warnings from 3 screens off instead of 1.2, further each level).
- **Prices** follow what the tier before earns: about five flights of a tier buy the next.
- **Rockets on the Assets page** for each tier (High-power, Tough, Liquid, To the edge), each
  flyable with a click.

## Built

- `game/parts.ts`: fibreglass, high-power solid, pressure-fed engine, von Kármán nose, carbon fins,
  radar, armour; steel, carbon, kerosene and hydrogen retuned and re-parented. `radar` is a stat and
  a figure (`figures.ts`), carried to the flight's warnings (`FlightView.radar`).
- `world/art/sounding.ts`: the fourth tier's art.

## Checked

Predictions per tier (above); the staged ladder unchanged below the top (the big staged ship now
reaches 105 km). The sky simulation, dodging, 30 flights each: a bare fibreglass tier 4 breaks in
half its flights and averages 8.5 km; with armour it averages 10.6 km and breaks 2 in 30; steel
takes four hits a flight and breaks 7 in 30. Headless: the new rockets drawn and flown from the
Assets page; a fibreglass tier 4 brought down by a hot-air balloon at 1.4 km (the break-up result
seen for the first time); the engine and tank trees showing their forks. Saves still migrate and
refuse what they should; no page errors; the build is clean.

Not done: the radar's gain isn't measured (the simulated pilot looks a fixed 2 s ahead). The trees
are cramped with forks: they grow beside the rocket and their labels touch.

## Next

- Above 12 km: the stratosphere and mesosphere's sky (high balloons, jets, meteors) and heat, with
  the ablative nose; tiers 5 and 6 have nothing to meet yet.
- The radial tree, which forks need.
