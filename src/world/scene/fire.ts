// What burns, drawn. A flame is drawn fresh each frame from art pixels, so it flickers and turns with
// the rocket at no cost to the atlas: it leaves the nozzle at the nozzle's width, swells as far as its
// exhaust spreads, and tapers away; white-hot down its middle, its own colour at the edges and on to
// its tip, with brighter bands where it has shock diamonds. A puff of smoke or fire is baked, a sprite
// per size, thickness and heat: white-hot, then orange, then smoke lit from under by the fire, then
// cold smoke lit from above.
import { puffed } from './clouds'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'
import type { Flame, Puff } from '../play'

const WHITE: Rgb = [1, 0.97, 0.88]

export function flame(p: Picture, cam: Camera, f: Flame, t: number) {
	const px = p.pixel()
	const step = px * 0.75
	// back along the rocket's axis on screen (y down), and across it
	const ax = -Math.sin(f.angle)
	const ay = Math.cos(f.angle)
	const flicker = 1 + 0.1 * Math.sin(t * 37 + f.x) + 0.06 * Math.sin(t * 23 + f.y)
	const long = f.long * cam.ppm * flicker
	const mouth = Math.max(px, f.d * cam.ppm / 2)
	const x0 = cam.x(f.x)
	const y0 = cam.y(f.y)
	for (let u = 0; u < long; u += step) {
		const s = u / long
		const half = mouth * (1 + (f.wide - 1) * Math.min(1, s * 3)) * Math.pow(1 - s, 0.6)
		// a shock diamond: the flame pinched and bright, at even steps down its first two thirds
		const band = f.diamonds > 0 ? Math.pow(Math.max(0, Math.cos(s / 0.7 * f.diamonds * Math.PI * 2)), 6) * (s < 0.7 ? 1 : 0) : 0
		const edge = half * (1 - band * 0.25)
		for (let v = -edge; v <= edge; v += step) {
			const r = Math.abs(v) / Math.max(edge, 1e-3)
			const heat = (1 - s) * (1 - r * 0.7) + band * 0.35
			const color = heat > 0.72 ? WHITE : heat > 0.5 ? mixed(f.core, f.color, (0.72 - heat) / 0.22) : f.color
			const alpha = Math.min(1, (1 - s) * 1.8) * (r > 0.75 ? 0.55 : 1) * (0.4 + 0.6 * f.power)
			p.dot(x0 + ax * u + ay * v, y0 + ay * u - ax * v, 1, color, alpha)
		}
	}
}

// a puff of smoke or fire, r pixels round. Thinner puffs are drawn fainter, which the bake dithers
export function puff(ctx: CanvasRenderingContext2D, r: number, b: Puff) {
	const [shade, mid, lit, light] = HEAT[b.heat](b.smoke, b.fire)
	ctx.globalAlpha = b.heat >= 2 ? 1 : b.thick / 4
	puffed(ctx, [{ x: 0, y: 0, r: r }], shade, mid, lit, light)
}

// by heat, the puff's shade, middle and lit colours, and where its light comes from
const UNDER = { dx: 0, dy: 0.5 }
const ABOVE = { dx: 0.34, dy: -0.5 }
const HEAT: ((smoke: Rgb, fire: Rgb) => [Rgb, Rgb, Rgb, { dx: number, dy: number }])[] = [
	(smoke) => [scaled(smoke, 0.5), scaled(smoke, 0.78), smoke, ABOVE],
	(smoke, fire) => [scaled(smoke, 0.45), mixed(scaled(smoke, 0.7), fire, 0.3), fire, UNDER],
	(smoke, fire) => [mixed(scaled(smoke, 0.5), fire, 0.6), fire, mixed(fire, WHITE, 0.6), UNDER],
	(_smoke, fire) => [mixed(fire, WHITE, 0.3), mixed(fire, WHITE, 0.7), WHITE, UNDER],
]

const scaled = (c: Rgb, k: number): Rgb => [c[0] * k, c[1] * k, c[2] * k]
const mixed = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
