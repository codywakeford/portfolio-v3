# Sprint 3: the renderer, properly

Sprint 2's renderer read as about 320p: one 6×10 grid for everything, a glyph picked by brightness
alone, and a glow that greyed the night. The references (an ASCII MMORPG) look sharper for three
reasons, and this sprint takes all three, plus true black and 60 fps.

## Decided

- **Glyphs by shape.** Each glyph's ink is measured in six areas (2×3) from the font; a cell takes
  the glyph nearest the scene's six samples there, sharpened, so edges and curves pick `/ ( _ ~` by
  themselves. No special case for edges.
- **Layers at their own cell size.** Sky 8×14 (calm), land 5×9, detail 4×7 (the rocket, pad, Moon,
  hazards: what you look at). Back to front; each hides what's behind where it's solid.
- **Free glyphs** (`pen.put`): any place, size, angle and colour, one instanced draw a layer. Stars
  and town lights now; sparks, exhaust and dust in flight.
- **True black.** Light spills round bright things only, above a floor, never under them: the gaps
  between glyphs stay black.
- **60 fps:** the loop runs every animation frame, asleep while hidden; the dev page shows the cost.

## Built

- `render/glyphs.ts`: the glyph set (no digits or thin uprights: in a fill they read as binary) and
  their shapes. `render/gl.ts`: programs, textures, render targets.
- `render/shaders.ts`: CELLS (a texel a cell: glyph and colour), DRAW (glyphs on screen over the
  layer's light, hiding what's behind by the layer's alpha), FREE (instanced glyph quads).
- `render/layer.ts`, `render/pen.ts`, `render/renderer.ts`: the passes, layer by layer.
- `world/brush.ts`: what a scene draws with, a canvas and a pen per layer; `raw()` paints the same
  calls onto one canvas for the dev page.
- The look's knobs, all on `/dev/assets`: glow, floor, sharp, density, vary, mottle, detail cell.

## Learned

- Matching ink to brightness one-for-one fills bright shapes solid: they read as a dithered image.
  `density` caps the ink and lets colour carry the light.
- A flat fill always picks the most uniform glyph (`O`, `0`). A small fixed nudge per cell and glyph
  (`vary`) lets near-equal glyphs take turns, and `mottle` varies each cell's brightness: surfaces
  get grain without the art changing.
- Glow under a shape erases its glyphs; glow belongs outside.

## Next

- The art needs material, not just gradients: panel seams, rivets, scorch, lit and unlit faces. The
  renderer now shows whatever detail is there.
- Measure the frame on a real GPU, and on integrated graphics.

## Then: pixel art

ASCII's ceiling was too low for clean shapes: at 4×7 a glyph is noise, at 8×14 the rocket is five
cells wide. Pixel art keeps everything above (layers, pen, true black, art from code) and changes
only the last step. It's now the default (`look.style`); ASCII stays one select away until we drop it.

- `PIXEL` in `render/shaders.ts`: the scene on a fixed art-pixel grid (3 CSS px), each pixel solid or
  empty by a Bayer threshold (soft light dithers, never fades), shading cut into bands spaced by eye
  (`sqrt`, so the night dithers softly), dithered between, and a darker rim where a shape meets nothing.
- The pen's free glyphs become squares of art pixels on the grid: stars, lights, later sparks.
- `/dev/assets`: Style, pixel size, bands, dither, outline.

Learned: bands spaced linearly put the first step above black far too bright, and the whole night
became a checkerboard. Thin parts under an art pixel wide (the tower's lattice) average to grey:
art meant for pixels draws its fine members at least one art pixel wide.

## Next

- **Bake.** The lag is ours: every frame redraws the whole screen in Canvas2D, uploads three
  full-screen textures and rebuilds their mipmaps. Parts, pad, hazards and pickups become sprites
  baked once at their pixel size into one atlas and drawn as quads; the land redraws only when the
  view moves; only what animates is drawn each frame.
- Art for pixels: the lattice and other thin members a pixel wide, a cleaner ground than noise.
- Remove ASCII once pixel is settled.
