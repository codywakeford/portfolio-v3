# Sprint 4: sprites and the perf baseline

Sprint 3's pixel art looked right and cost far too much: every frame redrew the whole window in
Canvas2D (the ground's grain alone was ~40 000 noise calls), uploaded three window-sized textures
and rebuilt their mipmaps. The dev page read 153 ms a frame on a real GPU.

## Decided

- **Bake at load, not into files.** Art stays code. Each piece is drawn once with Canvas2D at four
  texels an art pixel, turned into pixel art by the BAKE pass (hard edges, bands, dither, outline),
  and packed into one atlas. The look's dials are part of the key: turning one rebakes everything.
- **A frame is two passes:** the sky as a shader (tint, horizon haze, airglow, banded and dithered
  like the sprites), then every sprite and dot in one instanced draw, back to front in call order.
- **A sprite's key names what its drawing depends on:** `land:<w>:<h>:<ppm>`, `beacon:<ppm>:<on>`.
  What moves is a few frames, not a redraw.
- **Everything lands on the art-pixel grid**, so sprites, dots and sky dither line up.
- **ASCII is gone.** A second pipeline for a look we've left isn't worth keeping.

## Built

- `render/`: `atlas.ts` (shelves; wiped and refilled when full), `sprites.ts` (bake by key),
  `batch.ts` (instanced quads), `timer.ts` (GPU time, where the browser says), `shaders.ts`
  (BAKE, SKY, QUADS), `renderer.ts` (`begin`, draw on `picture`, `render`).
- `world/picture.ts`: what scenes draw on (`sky`, `sprite`, `dot`); `raw()` paints the same calls
  onto a canvas for the dev page's Raw view.
- The land (ridges, ground) is one sprite as wide as the window; the pad, rocket, Moon and beacon
  are sprites; stars and town lights are dots.
- `dev/Perf.vue`: CPU ms, GPU ms, fps, quads and sprites, on every page in `bun dev` and on
  `/dev/assets`. Not in the build.
- Art for pixels: the lattice members wider, the lamp pools light on the ground, not dark paint.

## Baseline

Headless Chromium on software GL (SwiftShader), 1440×1000, the page's bottom (sky, land, pad,
rocket, 650 stars): **CPU 0.8 ms a frame**, 226 quads, 6 sprites. Was: the full Canvas2D redraw,
tens of ms on CPU before the GPU started. Frames and GPU time there are SwiftShader's, so they say
nothing; the real numbers come from `bun dev` on a real GPU (GPU ms in Chrome and Edge only).

On the developer's machine (2026-12-13), the page's bottom: **CPU 0.25 ms, 142 fps** (the display's
rate: the frame is never the limit), 251 quads, 6 sprites. GPU time n/a in that browser. Super smooth.

## Learned

- Translucent paint becomes a dither of full-colour pixels: a pool of light painted as dark colour
  turns into dark blotches. Light is drawn as its colour, faded by alpha.
- The dev gallery's cost is its copies out of WebGL into each tile, not drawing; it skips tiles
  off screen.

## Next

- Sprint 5: the first flight (Launch takes over the page; space, steer, stage; physics; the result).
