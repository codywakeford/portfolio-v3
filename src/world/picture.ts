// What a scene draws on: the sky, sprites and dots, back to front, in CSS pixels. The renderer's
// picture bakes sprites once and draws a frame in two GPU passes; `raw` paints the same calls
// straight onto a canvas, so the dev pages can show the art before it becomes pixel art.
import type { Box, Draw } from './render/sprites'

export type Rgb = [number, number, number]
export type { Box, Draw }

// the sky as the theme paints it: a gradient up from the horizon, the set sun's glow and rays behind
// it, fading to space as the air thins; the airglow line; and the lake, mirroring it
export type SkyLook = {
	stops: [Rgb, Rgb, Rgb, Rgb]                     // horizon, low, high, zenith
	space: Rgb
	horizon: number                                 // the far horizon's y
	span: number                                    // px from the horizon to the zenith's colour
	air: number                                     // 1 at the ground, 0 in space
	sun: { x: number, y: number, color: Rgb, glow: number, rays: number, disc: number }
	glow: { y: number, strength: number } | null    // the airglow line, when it's on screen
	// the world left behind, seen from outside its air: a ball of radius r, fading in with k
	earth: { x: number, y: number, r: number, k: number } | null
	aurora: number                                  // how strong it hangs, 0 to 1
	// a lake from this y down, mirroring the sky, the sun's light on it under the sun
	water: { y: number, tint: Rgb, deep: Rgb, glint: Rgb, stir: Stir } | null
}

// an engine's blast on the water: where it meets it, and how hard, 0 to 1
export type Stir = { x: number, y: number, k: number }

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
	// light added over what's drawn: r px round (x, y), falling away smoothly; `flat` squashes it, for
	// light lying on the ground, and `steps` cuts it into that many dithered bands, as the sky is
	glow(x: number, y: number, r: number, color: Rgb, alpha?: number, flat?: number, steps?: number): void
	// a plain rectangle of colour: what a layer's land is under where it's drawn
	rect(x: number, y: number, w: number, h: number, color: Rgb): void
}

const AIRGLOW: Rgb = [0.3, 0.95, 0.5]

export function raw(ctx: CanvasRenderingContext2D, pixel: number, view: { w: number, h: number }): Picture {
	return {
		pixel: () => pixel,
		// the raw view is for checking the drawings themselves: no water, no reflections
		mirror() {},
		sky(look) {
			const g = ctx.createLinearGradient(0, look.horizon, 0, look.horizon - look.span)
			look.stops.forEach((c, i) => g.addColorStop(i / 3, css(c)))
			ctx.fillStyle = g
			ctx.fillRect(0, 0, view.w, view.h)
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
		rect(x, y, w, h, color) {
			ctx.fillStyle = css(color)
			ctx.fillRect(x, y, w, h)
		},
		glow(x, y, r, color, alpha = 1) {
			const g = ctx.createRadialGradient(x, y, 0, x, y, r)
			g.addColorStop(0, css(color, alpha))
			g.addColorStop(1, css(color, 0))
			ctx.save()
			ctx.globalCompositeOperation = 'lighter'
			ctx.fillStyle = g
			ctx.fillRect(x - r, y - r, r * 2, r * 2)
			ctx.restore()
		},
	}
}

function css(c: Rgb, a = 1) {
	return `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${a})`
}
