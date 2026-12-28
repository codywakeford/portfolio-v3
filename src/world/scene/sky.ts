// The sky: the theme's gradient up from the far horizon with the set sun's afterglow and rays behind
// the peaks, and the lake mirroring it (a shader); the stars the air and the glow let through (dots);
// the Moon (a sprite), which from low orbit on comes to the middle and grows until it fills the screen;
// the Earth falling away underneath and the aurora round the edge of space (the shader's); and there, the airglow line where space begins. The camera is in the
// squeezed sky (world/squeeze); the air's thinning, the airglow and the stars go by the real height,
// so the stars slide by faster as the rocket really climbs faster.
import { Random } from '../random'
import { moon } from '../art'
import { sky as skyAt, type Level } from '../levels'
import type { Theme } from '../themes'
import type { Camera } from '../camera'
import type { Picture, Rgb, SkyLook, Stir } from '../picture'
import { horizon, shoreline } from './lake'
import { squeeze } from '../squeeze'

type Star = { x: number, y: number, b: number, hue: Rgb, twinkle: number, phase: number }

const MOON = 22
const DRIFT = 0.04    // px the stars slide for each pixel the real sky would
const SAIL = 0.5      // and past low orbit, where that would be a blur, for each the drawn one does
const OUT = 160_000   // m: low orbit
const LOOM = 0.62     // the Moon's radius when you're there, a share of the screen's height
const AURORA = { from: 62_000, full: 90_000, last: 150_000, gone: 260_000 }   // m
const EARTH = { from: 45_000, full: 110_000, big: 3.4, small: 24, limb: 0.9 }  // m it shows from; its radius from low orbit, in screens, and from the Moon, px; how far down the screen its top edge sits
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
			const over = Math.max(0, cam.top() - squeeze.view(OUT))
			const slide = (squeeze.real(Math.min(cam.top(), squeeze.view(OUT))) * DRIFT + over * SAIL) * cam.ppm
			// how far out of low orbit towards the Moon, 0 to 1
			const way = Math.min(1, Math.max(0, (squeeze.view(alt) - squeeze.view(OUT)) / (squeeze.view(opts.level.destination.alt) - squeeze.view(OUT))))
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
				earth: ball(alt, way, w, h),
				aurora: smooth(AURORA.from, AURORA.full, alt) * (1 - smooth(AURORA.last, AURORA.gone, alt)),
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
			// a sprite for every twentieth it's grown; clear of the page's contents list, at the window's edge
			// if it must be, until it's where you're going
			const loom = way ** 3.6
			const step = Math.round(Math.log(1 + loom * (h * LOOM / MOON - 1)) / Math.log(1.05))
			const r = Math.round(MOON * 1.05 ** step)
			const side = Math.min(w - MOON - 12, Math.max(w * 0.86, w / 2 + SHELL / 2 + 45))
			const x = side + (w * 0.5 - side) * Math.min(1, way * 1.4)
			const y = h * 0.14 - MOON + (h * 0.02 - h * 0.14 + MOON) * way + Math.min(h * 0.1, slide * 0.02) * (1 - way)
			p.glow(x, y, r * 2.4, [0.75, 0.72, 0.6], 0.22 * (1 - way * 0.6))
			p.sprite(`moon:${r}`, { w: r * 2 + 4, h: r * 2 + 4, x: r + 2, y: r * 2 + 2 }, ctx => moon(ctx, r), x, y + r)
		},
	}
}

const SHELL = 1240   // px the page's column and its contents list take

// the Earth: a limb across the foot of the screen as the air gives out, then a ball, smaller and off to
// one side the further it's left behind
function ball(alt: number, way: number, w: number, h: number): SkyLook['earth'] {
	const k = smooth(EARTH.from, EARTH.full, alt)
	if (k <= 0) return null
	const r = EARTH.small * (h * EARTH.big / EARTH.small) ** (1 - Math.min(1, way * 1.15))
	const near = Math.min(1, r / h)
	return { x: w * (0.5 - 0.3 * (1 - near)), y: h * (EARTH.limb + (1 - k) * 0.12) + r - (1 - near) * h * 0.08, r: r, k: k }
}

function smooth(a: number, b: number, v: number) {
	const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
	return t * t * (3 - 2 * t)
}

export type Sky = ReturnType<typeof Sky>
