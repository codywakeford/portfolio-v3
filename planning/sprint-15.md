# Sprint 15: the fan

The research tree read as an org chart: stacked columns climbing off a bus. It's now a fan around the
rocket on the pad, as in the game that inspired it, and the world is drawn smaller so the rocket is a
small part of the screen, with the sky ahead in view.

## Decided

- **The world is 25% smaller.** A metre is 4.5px (`PPM`), and the tallest pad rocket 250px (`FIT`).
  The rocket, clouds, obstacles, pickups and the pad all scale with it; the tree and the panels don't.
- **The rocket flies in the bottom third.** It's held at 72% of the way down the screen (`HOLD`),
  so there's more time to see what's coming.
- **Panels on both sides.** What you have is on the left; the stats and the launch are on the right.
  The middle and the sky are the tree's.
- **One rocket's research at a time, fanned over it** (`components/pad/fan.ts`). The pad rocket is
  the hub. Each branch has a slice of the fan in proportion to its tips. Rings go outward with depth,
  so direction is the kind of upgrade and distance is how far along it is. The rockets it finds stand
  on the rim. Each ring is as near the hub as its most crowded neighbours allow, 250px at the least.
  The fan is as wide as clears the panels; when it doesn't fit it's drawn smaller, then the page pans.
- **Back and forward.** The rocket whose research found this one stands small under the pad, "‹ Back
  to the Junk rocket"; clicking it flies it and shows its research. From there the rocket you came
  from is on the rim, "Yours", the way forward. Flying a rocket and viewing its research are one
  thing, so the hub is always the rocket on the pad.
- **What's known.** What's yours or for sale is shown in full, and what you can afford now glows. A
  step past that, or closed, is dim. Further on is only a dashed shape with a "?". A rocket deep
  down a branch is there to be found, not read off.
- **Bigger nodes, quieter lines.** Parts are 62px, rockets 66×102, and side gadgets are round.
  Lines are 1.5px and faint, drawn as a radial tree draws them: each leaves along its own direction
  and arrives along the other's, bending halfway out. From the rocket they leave nearly straight up
  and part on the way out, so branches spread from it rather than spoke out of it. Hovering a node lights its line back to
  the rocket and puts its name over it; the stats panel shows what it would change.

## Not done

- Panning or zooming the fan by hand: it fits itself, and pans the page if it must.
- Panel text: it's set in px (10–14px, 30px for the coins), not taken from the site's root size, so
  it wasn't changed. Where the 19px seen in the browser comes from wasn't found.
