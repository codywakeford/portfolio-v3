// The sky: its tint and the haze over the horizon (a shader), the stars the air lets through (dots),
// the Moon (a sprite), and far above, the airglow line where space begins. The camera is in the
// squeezed sky (world/squeeze); the air's colour, the airglow and the stars go by the real height, so
// the stars slide by faster as the rocket really climbs faster.
import { Random } from '../random'
import { moon } from '../art'
import { sky as skyAt, type Level } from '../levels'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'
import { shoreline } from './lake'
import { squeeze } from '../squeeze'

type Star = { x: number, y: number, b: number, hue: Rgb, twinkle: number, phase: number }

const MOON = 30
const HAZE = 520
const DRIFT = 0.04    // px the stars slide for each pixel the real sky would

export function Sky(opts: { level: Level }) {
	const random = Random(opts.level.seed)
	// stars at fixed places on a tall strip of sky that slides by slowly as you climb
	const stars: Star[] = Array.from({ length: 650 }, () => ({
		x: random.next(),
		y: random.next(),
		b: random.next() ** 2.6,
		hue: random.next() < 0.2 ? [1, 0.85, 0.7] : random.next() < 0.3 ? [0.75, 0.85, 1] : [0.92, 0.94, 1],
		twinkle: random.range(0.6, 2.4),
		phase: random.range(0, 6.28),
	}))

	return {
		draw(p: Picture, cam: Camera, t: number) {
			const { w, h } = cam.view
			const alt = squeeze.real(Math.max(0, (cam.top() + cam.bottom()) / 2))
			const air = skyAt(opts.level, alt)
			const glow = opts.level.airglow === null ? null : cam.y(squeeze.view(opts.level.airglow))
			const strip = Math.max(h * 1.6, 1400)
			const slide = squeeze.real(cam.top()) * cam.ppm * DRIFT
			const moonAt: [number, number] = [w * 0.955, h * 0.2 + slide * 0.3]
			const shore = shoreline(cam)
			p.sky({
				tint: air.tint,
				haze: air.haze,
				ground: cam.ground,
				hazeHeight: HAZE,
				hazeAlpha: 0.5,
				glow: glow !== null && glow > -60 && glow < h + 60 ? { y: glow, strength: 0.55 } : null,
				water: shore < h ? { y: shore, moon: moonAt } : null,
			})

			// stars: dimmed by the air above you, and more again near the horizon, and none on the water
			for (const s of stars) {
				const y = ((s.y * strip + slide) % strip) - (strip - h) / 2
				if (y < 0 || y > Math.min(h, shore)) continue
				const horizon = Math.min(1, Math.max(0, (cam.ground - y) / 380))
				const shine = (0.15 + s.b * 0.85) * air.stars * horizon * (0.72 + 0.28 * Math.sin(t * s.twinkle + s.phase))
				if (shine < 0.05) continue
				p.dot(s.x * w, y, s.b > 0.8 ? 2 : 1, s.hue, Math.min(1, shine * 1.5))
			}

			// the Moon, high and to the right, sliding a touch slower than the stars
			p.sprite('moon', { w: MOON * 4.6, h: MOON * 4.6, x: MOON * 2.3, y: MOON * 3.3 }, ctx => moon(ctx, MOON), moonAt[0], moonAt[1])
		},
	}
}

export type Sky = ReturnType<typeof Sky>
