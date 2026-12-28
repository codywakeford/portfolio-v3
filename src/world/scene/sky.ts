// The sky: the theme's gradient up from the far horizon with the set sun's afterglow and rays behind
// the peaks, and the lake mirroring it (a shader); the stars the air and the glow let through (dots);
// the Moon (a sprite); and far above, the airglow line where space begins. The camera is in the
// squeezed sky (world/squeeze); the air's thinning, the airglow and the stars go by the real height,
// so the stars slide by faster as the rocket really climbs faster.
import { Random } from '../random'
import { moon } from '../art'
import { sky as skyAt, type Level } from '../levels'
import type { Theme } from '../themes'
import type { Camera } from '../camera'
import type { Picture, Rgb, Stir } from '../picture'
import { horizon, shoreline } from './lake'
import { squeeze } from '../squeeze'

type Star = { x: number, y: number, b: number, hue: Rgb, twinkle: number, phase: number }

const MOON = 22
const DRIFT = 0.04    // px the stars slide for each pixel the real sky would
const DUSK = 0.45     // the share of the gradient's height, up from the horizon, still too bright for stars

export function Sky(opts: { level: Level, theme: Theme }) {
	const random = Random(opts.level.seed)
	const theme = opts.theme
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
		draw(p: Picture, cam: Camera, t: number, stir: Stir) {
			const { w, h } = cam.view
			const alt = squeeze.real(Math.max(0, (cam.top() + cam.bottom()) / 2))
			const air = skyAt(opts.level, alt)
			const glow = opts.level.airglow === null ? null : cam.y(squeeze.view(opts.level.airglow))
			const strip = Math.max(h * 1.6, 1400)
			const slide = squeeze.real(cam.top()) * cam.ppm * DRIFT
			const far = horizon(cam) - theme.sky.lift
			const span = h * theme.sky.span
			const shore = shoreline(cam)
			const s = theme.sky
			p.sky({
				stops: [s.horizon, s.low, s.high, s.zenith],
				space: s.space,
				horizon: far,
				span: span,
				air: air.air,
				sun: { x: w * theme.sun.x, y: far + theme.sun.below, color: theme.sun.color, glow: theme.sun.glow, rays: theme.sun.rays, disc: theme.sun.disc },
				glow: glow !== null && glow > -60 && glow < h + 60 ? { y: glow, strength: 0.55 } : null,
				water: shore < h ? { y: shore, tint: theme.water.tint, deep: theme.water.deep, glint: theme.water.glint, stir: stir } : null,
			})

			// stars: as many as the air lets through, none in the glow low over the horizon, none on the water
			const through = theme.stars + (air.stars - theme.stars) * (1 - air.air)
			for (const star of stars) {
				const y = ((star.y * strip + slide) % strip) - (strip - h) / 2
				if (y < 0 || y > Math.min(h, shore)) continue
				const up = Math.min(1, Math.max(0, ((far - y) / span - DUSK * air.air) / 0.3))
				const shine = (0.15 + star.b * 0.85) * through * up * (0.72 + 0.28 * Math.sin(t * star.twinkle + star.phase))
				if (shine < 0.05) continue
				p.dot(star.x * w, y, star.b > 0.8 ? 2 : 1, star.hue, Math.min(1, shine * 1.5))
			}

			// the Moon, high and to the right, over the dusk, sliding a touch slower than the stars
			const moonY = h * 0.14 + slide * 0.3
			p.glow(w * 0.86, moonY - MOON, MOON * 2.4, [0.75, 0.72, 0.6], 0.22)
			p.sprite('moon', { w: MOON * 4.6, h: MOON * 4.6, x: MOON * 2.3, y: MOON * 3.3 }, ctx => moon(ctx, MOON), w * 0.86, moonY)
		},
	}
}

export type Sky = ReturnType<typeof Sky>
