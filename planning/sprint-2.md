# Sprint 2: the renderer, the art and the sky

_Started 2026-12-13._

## The game, decided (built over sprints 5–7)

- **For engineers, not kids.** The trade-offs can be real and a little deep: thrust against efficiency,
  mass against fuel, what works in air and what only works in vacuum.
- **Space to thrust,** steer left and right, a key to stage. More control than auto-thrust, still simple.
- **The goal is the Moon,** 384,400 km. Orbital mechanics are ignored; what the player feels is kept:
  air thins with height (drag falls away), gravity weakens, fuel has mass, so staging works for the real
  reason, the rocket equation.
- **Zones on the way:** the page (0–~1 km), troposphere, stratosphere, mesosphere, the airglow line
  at 100 km (space), low orbit, high orbit, the Moon. Each has its own hazards and a label in the site's
  style (`03 // STRATOSPHERE`).
- **Levels are data.** A level is a start body, a destination and its zones. Reaching the Moon saves in
  the browser, and a later level can start from the Moon's surface going elsewhere, with no code change
  beyond a new level file (`src/world/levels/`).
- **Upgrades: a tree unlocks parts, the pad has slots** (engine, stages, nose, hull, fins, extra). One part
  per slot, so engines compete by construction, and a build is chosen per launch. Engine families fork
  by real trade-off: chemical (solid → kerosene → hydrolox), air-breathing (scramjet: efficient low,
  dead above ~30 km), nuclear thermal (efficient, heavy, can't light low), ion (tiny thrust, endless
  burn, vacuum only). Stages mix families.
- **Pickups:** coins to spend, fuel cans, a rare part that opens a branch. Hazards cost hull.
  A dashed line marks the personal best.
- **About 30 minutes** to the Moon, as 25–35 launches of 30–90 s. A small simulation of the progression
  curve checks this rather than a guess.
- **The hangar is the launch pad.** Clicking the pad dims the page and rings the rocket with its parts.

Sprints: 2 renderer, art and sky · 3 the renderer, properly · 4 sprites and the perf baseline · 5 flight to 100 km · 6 the hangar, tree and saves · 7 to the Moon.

## This sprint

- **The renderer:** a scene is drawn normally (shapes, gradients, glow) into a small canvas, then a
  WebGL pass turns each cell into a character: brightness picks the glyph, edges pick `| / - \`,
  colour carries through, and a blurred copy underneath gives the glow.
- **The art, drawn from code:** rocket parts by family, the launch pad, hazards, pickups, the Moon. No
  bought or borrowed assets; the renderer gives them one style.
- **The sky behind the site:** night, most stars hidden by the air at the page's altitude, the Moon up
  there from the start, the airglow line far above.
- **The ground:** more room at the bottom, a bigger pad and rocket, lit, drawn by the renderer.
- **Dev pages,** in `bun dev` only and never shipped: every asset raw and rendered, and the sky at any
  altitude.

## Built

- `src/world/render`: the renderer. A scene canvas at two pixels a cell, mipmapped; one WebGL2 pass
  picks a glyph per cell from `RAMP` by brightness (with a fixed per-cell grain so even fills don't
  rule into lines), swaps in `| / - \` along strong edges, tints it the cell's hue, and lays it over
  a blurred copy of the scene (the glow). Cells are 6×10 CSS px.
- `src/world/art`: everything drawn from code in metres: rocket parts by slot and family, five builds,
  plumes, the pad, seven hazards, three pickups, the Moon. `catalogue` lists them all.
- `src/world/levels`: Earth to the Moon as data (zones, the sky by altitude, the airglow line).
- `src/world/scene`: the sky (stars thinned by the air, the Moon, horizon haze, airglow) and the land
  (far ridges with town lights, near hills flattening at the pad, ground grain, the pad and rocket).
- The page's footer is now room for the ground (85vh); `Ground` tells the world where its line is.
- `/dev/assets`, in `bun dev` only: every asset raw or rendered, the world from any altitude, and
  the renderer's knobs (cell size, glow, fill, edges). Checked absent from the build.

## Learned

- Draw stars as whole cells: anything smaller averages into two half-bright neighbours.
- A halo drawn after its body covers it; light goes behind.
- Light radii need to stay small: the glow pass already spreads them.
