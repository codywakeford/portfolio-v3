# Sprint 10: the sky fills up (plan)

The first 10 km get things in the way: what's up there changes as the rocket climbs, each band its
own sky, things crossing sideways at their own speeds, some sailing, some rising, some still.
Parts wait for sprint 11 (the radial tree); the Moon, at 300 000 km, waits for a ship that gets
there.

## The bands (`world/levels/earth.ts`, data)

Each band is a zone the HUD names as it's entered, and a table of what flies in it. It's night, so
everything is a silhouette with its own lights: that's what makes each readable at a glance.

| From | Band | What's in it | How it moves |
|---|---|---|---|
| 0 m | Over the lake | Gulls, bats round the tower lights | Gulls glide slow, a flock at a time; bats flit |
| 150 m | Low sky | Kites on strings, party balloons, a drone or two | Kites hang still on a line down to the ground (the line hits too); balloons rise and drift; drones hover, then dart |
| 1 km | The cloud deck | Geese in a V, lantern balloons, a hot-air balloon | Geese cross at speed in formation; the hot-air balloon is huge, slow, its burner flaring |
| 3 km | Open sky | Light aircraft, a glider, weather balloons | Planes cross fast with nav lights; gliders circle; weather balloons rise straight up |
| 6 km | Airways | Airliners, a helicopter low in the band | Airliners are long, very fast, strobing; one at a time, warned |

The 10–12 km gap tops out under the stratosphere, which stays empty until a later sprint.

## Decided (to build)

- **Hazards are data.** A band lists its kinds with a weight, a size, a speed range, a motion
  (`cross`, `rise`, `hang`, `hover`, `circle`, `flock`) and how hard it hits. Art in
  `world/art/hazards.ts` (gulls, kites, balloons, drones, geese, the hot-air balloon, planes,
  airliners); the motion is one function per kind of motion, read from the table.
- **Spawned ahead, never on top of you** (`game/flight/hazards.ts`): as the rocket climbs, things
  are placed above the top of the view, entering from either side or rising from below the band,
  seeded by the flight so a run can be replayed. Denser as a band goes on; the first 110 m (the
  tower) stays clear, as the coins do.
- **Every hit costs a hull point**, then a few seconds of grace: the rocket blinks and passes
  through things until it's over. With no hull left it breaks up and the flight ends. Big things
  shove harder than small ones, so a hit also knocks the rocket off its line.
- **Readable before it reaches you.** A fast thing coming from off screen shows a small arrow at the
  edge first, its own light colour, its speed in how fast it blinks. Things behind the flight (depth
  0.85) and in front (1.3) drift past at their own speeds as scenery, dimmed, and never hit: only
  what's at the rocket's depth is lit sharp.
- **Steering matters.** Turning and fins (already stats) are how you get round things; the knock
  from a hit is something good fins recover from.
- **Failures say what happened.** The result reads "Hit by an airliner at 7.2 km", and the best line
  keeps the record.
- **The prediction ignores the sky**: it says how high the ship *could* go.

## Checked by

Headless flights through each band, at each band's density; hits, the grace after one, a break-up; the
ladder's ships at their reach (barrel ~230 m, drum ~1 km, aluminium into the airways) seeing the
bands they should; a page of each hazard's art in the dev Assets page.

## Next

- Sprint 11: the radial tree and the forks; parts tuned against the sky (shields, a bumper nose,
  four strap-ons).
- Above 12 km: the stratosphere, orbit, the Moon.
