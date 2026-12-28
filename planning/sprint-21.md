# Sprint 21: professional grade

_Planned 2026-12-28._

Everything works and the style is right; now it all has to look like one good artist made it. Same
world, same dusk, same pixel. The lesson taken from Kingdom is restraint: simple shapes, strong light,
calm backgrounds. Its principles, never its look: the place, the rockets and the art are ours.

The site is there to land a job, so the reading pages count as much as the game.

## The rules everything is held to

- **One focus.** On the pad and in flight, the rocket is what you see first.
- **Depth by value.** Far is pale, soft and flat; the middle is readable; the foreground is near black.
- **Light is light.** Glows are smooth and additive. Never a scatter of dots round a thing.
- **Dither is a spice.** Kept where it earns its place, off everywhere else.
- **Outlines only on what you play with.** Never on scenery.
- **Motion flows.** Nothing jumps a row or reshuffles on a tick.
- **One light, one palette.** Sprites, icons and panels share them.
- **Text is always readable**, whatever is behind it.

## What gets revamped

### 1. Light and the renderer
- Real soft glows in place of baked halos: coins, lamps, beacons, running lights, fireflies, the Moon.
- Shading in fewer, cleaner tones; far less dither; outlines chosen per kind of thing.
- The bug that outlines scenery tiles, leaving lines across the mountains.

### 2. The launch scene
- Sky: cleaner bands, the low sun behind the pad, better clouds.
- Mountains, hills, treeline: redrawn as calm layers of haze.
- The spit, trees, grass, rocks, lanterns, foreground corners: redrawn, framing the rocket.
- Water: a calm mirror, slow ripples that swell and fade, a sun path, rings under a firing engine.
- Life: birds, mist, fireflies, wind, all quieter and smoother.
- The pads and tower, and how large the rocket sits in the scene.

### 3. Flight
- Coins, fuel and pickups: crisp sprites, a clean spin, a rare glint.
- Everything that flies, band by band, birds to satellites: a clear silhouette against its sky.
- Edge warnings: smaller, calmer, fewer.
- Exhaust, smoke, explosions, hits and shields, in the new light.
- The climb: each band of sky with its own look, up through the airglow to space.

### 4. The rockets
- Every part and all the rockets checked against the new light, and redrawn where they fall short.

### 5. The tree, as a constellation
- It still rises over the rocket. Undiscovered parts are faint stars; what's in reach is brighter;
  buying one lights it and draws its line. Each lineage is its own figure in the sky.
- Details on hover, in one place. The page's writing fades while it's open.
- Prices, levels, fitting and rival rockets stay as clear as they are now, or clearer.

### 6. Icons
- Every part, gadget and figure redrawn as hand-placed pixels: one set, one palette, one light.

### 7. Panels
- Status, rocket stats, launch, results and the flight HUD: solid pixel instruments in place of
  blurred glass, a readable face for small numbers, no empty gaps, nothing hiding the scene.

### 8. The reading pages
- A quiet sky behind the writing: no dots or stars through text, the Moon clear of the contents list.
- Scrolling down is a descent, from night into dusk.
- The sidebar, page header, contents list, tables, figures and picture viewer polished as one set.
- Project pictures brighter and well cropped; the CW mark and the favicon redrawn.

### 9. Phones
- Tap to launch, a simple flight and a result, in place of "needs a keyboard". Reading pages checked.

### 10. The finish
- Reduced motion, keyboard use, contrast, small laptops to very wide screens, speed on a weak GPU.
- Link previews. Dev tools confirmed absent from the public build.

## Order

1. **Light and the launch scene** (1, 2). Then stop: Cody judges that scene, and it sets the bar.
2. **The game** (3, 4, 5, 6, 7).
3. **The site** (8, 9).
4. **The finish** (10).

Each step is judged from real screenshots and moving captures, before and after, not from the code.

## Not this sprint

- New rockets, parts, rules or balance. The save keeps working.
- Rewriting the pages' words.
- More themes. The scene stays data, so they can follow.
- Sound.

## Needed from Cody

- The real domain and LinkedIn (`src/site.ts` still has placeholders).
- A photo for the card, or a yes to the redrawn mark.
- Whether the mobile number should be public.

## Done when

- The launch scene holds up as a still picture with no interface on it.
- Nothing on the "wrong" list from 2026-12-28 is left: glare, jitter, lines, tacky icons, busy hills.
- Someone hiring can read any page without the background getting in the way.
- A new player understands the tree without being told, and a phone can fly.
- `bun run typecheck` and `bun run build` pass.

## Built

### Step 1: light and the launch scene (2026-12-28, waiting on Cody's eye)

- **Lights are light** (`world/halo.ts`): art still says where its lamps are (`paint.light`), but the
  bake gathers their halos and the renderer adds them as smooth glows wherever the sprite is placed.
- **Three kinds of sprite** (`Box.kind`): a thing (banded, outlined), land (its painter's colours, no
  outline, which also ended the lines round the scenery tiles) and soft (cloud, mist and smoke, really
  see-through). Sprites no longer dither; the sky does, too finely to see.
- **The water is its own pass** (WATER shader): the sky and everything mirrored are drawn upside down
  into a small texture, which is then bent and lit by ripples that are smooth in time. An engine near
  the lake sends rings out.
- **The scene**: a low sun behind the pad, two ranges of peaks either side of a saddle, wooded hills,
  a two-deep treeline, a new spit, pines, blossom tree, corners, streak clouds and coins.
- The page's own clouds are gone: they only lay under the words. A flight's clouds come in as it lifts.

Learned: without dither, a line thinner than an art pixel vanishes, so `line` is never thinner than one.

Left for step 2: the flight's clouds still show their circles; the flying things need redrawing.
