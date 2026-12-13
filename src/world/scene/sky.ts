// The sky: its tint, the stars the air lets through, the Moon, the haze over the horizon,
// and far above, the airglow line where space begins.
import { Random } from '../random'
import { moon } from '../art'
import { sky as skyAt, type Level } from '../levels'
import type { Camera } from '../camera'
import type { Brushes } from '../brush'

type Star = { x: number, y: number, b: number, hue: [number, number, number], twinkle: number, phase: number }

const AIRGLOW: [number, number, number] = [0.3, 0.95, 0.5]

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
		draw(b: Brushes, cam: Camera, t: number) {
			const ctx = b.sky.ctx
			const { w, h } = cam.view
			const alt = Math.max(0, (cam.top() + cam.bottom()) / 2)
			const air = skyAt(opts.level, alt)

			ctx.fillStyle = color(air.tint)
			ctx.fillRect(0, 0, w, h)

			// stars: dimmed by the air above you, and more again near the horizon
			const strip = Math.max(h * 1.6, 1400)
			const slide = cam.top() * cam.ppm * 0.04
			for (const s of stars) {
				const x = s.x * w
				const y = ((s.y * strip + slide) % strip) - (strip - h) / 2
				if (y < 0 || y > h) continue
				const horizon = Math.min(1, Math.max(0, (cam.ground - y) / 380))
				const shine = (0.15 + s.b * 0.85) * air.stars * horizon * (0.72 + 0.28 * Math.sin(t * s.twinkle + s.phase))
				if (shine < 0.05) continue
				// a star is a free glyph: the brightest get a cross, the faint a dot
				const glyph = s.b > 0.8 ? '+' : s.b > 0.45 ? '*' : s.b > 0.2 ? "'" : '.'
				b.sky.put(x, y, 9 + s.b * 6, glyph, s.hue, Math.min(1, shine * 1.5))
			}

			// the Moon, high and to the right, sliding a touch slower than the stars
			const d = b.detail.ctx
			d.save()
			d.translate(w * 0.955, h * 0.2 + slide * 0.3)
			moon(d, 30)
			d.restore()

			// haze over the horizon, where the most air is between you and the sky
			if (cam.ground < h + 600) {
				const g = ctx.createLinearGradient(0, cam.ground, 0, cam.ground - 520)
				g.addColorStop(0, color(air.haze, 0.5))
				g.addColorStop(1, color(air.haze, 0))
				ctx.fillStyle = g
				ctx.fillRect(0, cam.ground - 520, w, 520)
			}

			// the airglow line: a thin green band, the edge of space
			if (opts.level.airglow !== null) {
				const y = cam.y(opts.level.airglow)
				if (y > -60 && y < h + 60) {
					const g = ctx.createLinearGradient(0, y - 40, 0, y + 40)
					g.addColorStop(0, color(AIRGLOW, 0))
					g.addColorStop(0.5, color(AIRGLOW, 0.55))
					g.addColorStop(1, color(AIRGLOW, 0))
					ctx.fillStyle = g
					ctx.fillRect(0, y - 40, w, 80)
				}
			}
		},
	}
}

export type Sky = ReturnType<typeof Sky>

function color(c: [number, number, number], a = 1) {
	return `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${a})`
}
