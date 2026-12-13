// The land: far ridges with a few lit towns, the near hills flattening towards the pad,
// the ground itself, and the pad with the rocket on it.
import { fractal, noise } from '../random'
import { DECK, STARTER, drawPad, drawRocket } from '../art'
import type { Level } from '../levels'
import type { Camera } from '../camera'
import type { Brushes, Put } from '../brush'

const FAR: [number, number, number] = [0.07, 0.09, 0.14]
const NEAR: [number, number, number] = [0.1, 0.11, 0.13]
const DIRT: [number, number, number] = [0.07, 0.07, 0.08]

export function Land(opts: { level: Level }) {
	const seed = opts.level.seed

	return {
		draw(b: Brushes, cam: Camera, t: number) {
			const ctx = b.land.ctx
			const { w, h } = cam.view
			const g = cam.ground
			if (g > h + 400) return

			// far ridges slide by slower than the ground: they're far
			ridge(ctx, cam, x => 50 + fractal(x / 900, seed, 4) * 150, 0.3, FAR, [0.16, 0.22, 0.34])
			towns(b.land.put, cam, seed, t)
			// near hills, flat where the pad was built
			ridge(ctx, cam, x => {
				const flat = Math.min(1, Math.max(0, (Math.abs(x) - 70) / 160))
				return (8 + fractal(x / 260, seed + 7, 4) * 60) * flat
			}, 1, NEAR, [0.2, 0.21, 0.24])

			// the ground: dirt with a grain the glyphs can pick up
			ctx.fillStyle = color(DIRT)
			ctx.fillRect(0, g, w, h - g + 10)
			const step = 6
			for (let y = g + 4; y < h; y += step) {
				for (let x = 0; x < w; x += step) {
					const m = Math.round((x - cam.centre) / step)
					const n = noise(m * 0.71 + y * 0.13, seed + Math.round(y))
					if (n > 0.7) {
						ctx.fillStyle = color(DIRT, 1, 1.6 + n * 1.4)
						ctx.fillRect(x, y, step * 0.6, step * 0.5)
					}
				}
			}

			// the pad and the rocket standing on it, in metres, in fine detail
			const d = b.detail.ctx
			d.save()
			d.translate(cam.x(0), g)
			d.scale(cam.ppm, cam.ppm)
			drawPad(d, t)
			d.translate(0, -DECK)
			drawRocket(d, STARTER, t, 0)
			d.restore()
		},
	}
}

export type Land = ReturnType<typeof Land>

// a ridgeline: height in pixels at each world x, scrolled by its parallax, with a lit edge
function ridge(ctx: CanvasRenderingContext2D, cam: Camera, height: (m: number) => number, parallax: number, fill: [number, number, number], edge: [number, number, number]) {
	const { w } = cam.view
	const points: [number, number][] = []
	for (let x = -8; x <= w + 8; x += 6) points.push([x, cam.ground - height((x - cam.centre) / cam.ppm * parallax)])
	ctx.fillStyle = color(fill)
	ctx.beginPath()
	ctx.moveTo(-8, cam.ground + 2)
	for (const [x, y] of points) ctx.lineTo(x, y)
	ctx.lineTo(w + 8, cam.ground + 2)
	ctx.fill()
	ctx.strokeStyle = color(edge)
	ctx.lineWidth = 2
	ctx.beginPath()
	points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
	ctx.stroke()
}

// a few warm lights along the far ridge
function towns(put: Put, cam: Camera, seed: number, t: number) {
	const { w } = cam.view
	for (let i = 0; i < 40; i++) {
		const x = noise(i * 3.7, seed + 50) * w
		if (noise(i * 1.3, seed + 51) < 0.55) continue
		const base = cam.ground - (50 + fractal((x - cam.centre) / cam.ppm * 0.3 / 900, seed, 4) * 150)
		const y = base + 4 + noise(i * 2.1, seed + 52) * (cam.ground - base - 8)
		const flicker = 0.7 + 0.3 * Math.sin(t * (0.5 + noise(i, seed + 53)) + i)
		put(x, y, 8, '.', [1, 0.77, 0.47], 0.9 * flicker)
	}
}

function color(c: [number, number, number], a = 1, k = 1) {
	return `rgba(${Math.round(Math.min(1, c[0] * k) * 255)}, ${Math.round(Math.min(1, c[1] * k) * 255)}, ${Math.round(Math.min(1, c[2] * k) * 255)}, ${a})`
}
