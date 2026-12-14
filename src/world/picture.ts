// What a scene draws on: the sky, sprites and dots, back to front, in CSS pixels. The renderer's
// picture bakes sprites once and draws a frame in two GPU passes; `raw` paints the same calls
// straight onto a canvas, so the dev pages can show the art before it becomes pixel art.
import type { Box, Draw } from './render/sprites'

export type Rgb = [number, number, number]
export type { Box, Draw }

export type SkyLook = {
	tint: Rgb                                       // the sky's own colour
	haze: Rgb                                       // over the horizon
	ground: number                                  // the horizon's y
	hazeHeight: number                              // how far up the haze reaches
	hazeAlpha: number                               // how thick it is at the horizon
	glow: { y: number, strength: number } | null    // the airglow line, when it's on screen
	// a lake from this y down, mirroring the sky, with the Moon's light glittering on it under the Moon
	water: { y: number, moon: [number, number] } | null
}

export type Picture = {
	// CSS pixels to an art pixel: what art finer than that can't show
	pixel(): number
	sky(look: SkyLook): void
	// while set, everything drawn is also reflected in water about this y; null ends it
	mirror(y: number | null): void
	// art under a key, drawn once; it lands with its anchor at x, y
	sprite(key: string, box: Box, draw: Draw, x: number, y: number, alpha?: number): void
	// a square of art pixels, size across
	dot(x: number, y: number, size: number, color: Rgb, alpha?: number): void
}

const AIRGLOW: Rgb = [0.3, 0.95, 0.5]

export function raw(ctx: CanvasRenderingContext2D, pixel: number, view: { w: number, h: number }): Picture {
	return {
		pixel: () => pixel,
		// the raw view is for checking the drawings themselves: no water, no reflections
		mirror() {},
		sky(look) {
			ctx.fillStyle = css(look.tint)
			ctx.fillRect(0, 0, view.w, view.h)
			const g = ctx.createLinearGradient(0, look.ground, 0, look.ground - look.hazeHeight)
			g.addColorStop(0, css(look.haze, look.hazeAlpha))
			g.addColorStop(1, css(look.haze, 0))
			ctx.fillStyle = g
			ctx.fillRect(0, look.ground - look.hazeHeight, view.w, look.hazeHeight)
			if (look.glow) {
				const a = ctx.createLinearGradient(0, look.glow.y - 40, 0, look.glow.y + 40)
				a.addColorStop(0, css(AIRGLOW, 0))
				a.addColorStop(0.5, css(AIRGLOW, look.glow.strength))
				a.addColorStop(1, css(AIRGLOW, 0))
				ctx.fillStyle = a
				ctx.fillRect(0, look.glow.y - 40, view.w, 80)
			}
		},
		// the raw view is for checking the drawings themselves: it draws no rings
		sprite(_key, _box, draw, x, y, alpha = 1) {
			ctx.save()
			ctx.globalAlpha = alpha
			ctx.translate(x, y)
			draw(ctx)
			ctx.restore()
		},
		dot(x, y, size, color, alpha = 1) {
			ctx.fillStyle = css(color, alpha)
			ctx.fillRect(x, y, size * pixel, size * pixel)
		},
	}
}

function css(c: Rgb, a = 1) {
	return `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${a})`
}
