# Sprint 19: the second tier, each with its own trick

The three lineages each found one rocket at their foot (Dart, Steel can, Two-step) and one more past
it (Edge, Heavy). Four more were planned and never built: Black needle, Ironclad, Steel ship and
Moonshot. Each is a rival of another (owning one closes the other), so each needs something the other
can't do, not a bigger number.

## Decided

| Rocket | Rival | Its trick | What makes it |
|---|---|---|---|
| Black needle | Edge | **Vectored thrust**: nine gimballed engines steer it, so it turns as hard in thin air as thick, and turns harder under power | `vector` on an engine (°/s more turn while burning; the path follows the nose at any height) |
| Ironclad | Steel ship | **Ram**: what it meets nose-on is smashed aside and pays a bounty, costing no hull but some speed | `ram` on a nose (° either side), a knock's new cost in `guard.ts` |
| Steel ship | Ironclad | **Comes back**: no end when the tanks run dry. It falls belly-first on its flaps, you steer it home, relight to slow, and a landing pays more, most on the pad | `flap` on fins, a `landed` end, the fall played quicker |
| Moonshot | Heavy | **You fly the stages**: a stage that runs dry waits for Space to drop it and light the next, so you choose to coast; Space drops one early too | `manual` on a rig |

- **Each rocket brings its trick**: the part that gives it is in its own research and in its frame,
  so it comes with the rocket, and levels make it stronger. One more node over each to buy.
- **The backyard's ram nose is built too** (it was planned): the same `ram`, narrower.
- **The thrust floor holds** (`balance.ts`): each is at least 2 as bought, 1.8 with everything.
- **Art**: each new part drawn in the rockets' style: the nine-engine ring, black carbon, the iron
  ram, stainless steel and flaps, the Moonshot's white and black stages and a lander.

## Not this sprint

- **The Moonshot's landing on the Moon.** The trip is 384,000 km: real time at 11 km/s is ten hours,
  so arriving needs its own design (a cut, a warp, or the Moon as a band reached by Δv). The
  touchdown it would use is the Steel ship's, built here.
- The open lineage's eight "?" rockets: still waiting on the backyard being played.

## Built

- **Black needle** (`electron`): black carbon, the nine-engine ring (`vector` 40°/s) and the spike;
  jet vanes over it add steering to any engine. Measured: 1 s of steering turns its path ~65° at 2,
  10 and 25 km alike; the Edge's goes 35°, 18°, 4°.
- **Ironclad**: the iron hull (hull 9) and the iron ram (35° either side); reactive plate over it.
  A ram costs no hull, throws what it met, pays 10 coins (× coin upgrades) and takes 12% of speed.
  The backyard's ram nose is real now (20°).
- **Steel ship**: stainless steel, the methane engine, flaps (`flap` 8); heat tiles over the flaps.
  Going up it shuts down at 18% fuel; falling unlit it lies flat on its flaps, A/D glide it, Up
  lights it and swings it upright. Touching down under 9 m/s and within 20° is a landing: ×2 on the
  pad (20 m either side), ×1.5 on the spit, a wreck in the lake. The fall plays 6× quicker above
  1.5 km. A pilot script took it to 47 km and landed it upright at 8 m/s, ~4 minutes to watch.
- **Moonshot**: the white and black stage in all three, kerosene then hydrogen twice, and the rig
  "Stage by hand" (`manual`): a dry stage waits for Space, Space drops one early too, and the HUD
  says "Space next stage" while one waits. The lander over it is planned.
- **Flight code**: `run.ts` split to stay under the limit: catching pickups (`catch.ts`), and the
  nozzles and shed pieces as values (`pieces.ts`); the fall's rules in `landing.ts`; staging as
  `dry | now | hold` in `stack.ts`.
- **Tuning locked in** from the panel: steady 20, gusts 0.5, knock 0, coins 2.5, fuel 0.45; the
  junk's thrust 3, turn 0.75, drag 1.7, lean 1.55. A ram throws what it hits by the flier's own
  knock, so knock 0 doesn't stop it.

| Rocket | Thrust/weight (bought / everything) | Δv | Straight up, as bought |
|---|---|---|---|
| Black needle | 3.45 / 2.78 | 3.1 km/s | 31 km |
| Ironclad | 2.23 / 2.44 | 1.3 km/s | 7.8 km |
| Steel ship | 2.39 / 2.29 | 3.1 km/s | 41 km (to its reserve) |
| Moonshot | 2.11 / 2.26 | 5.8 km/s | 237 km |
