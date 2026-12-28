// What moves in the still evening: mist drifting along the hills' feet, a flock crossing far off now
// and then, and fireflies over the bank and the water, each a tiny light that blinks.
import { Random } from '../../random'
import { css } from './tiles'
import type { Camera } from '../../camera'
import type { Picture, Rgb } from '../../picture'

const MIST = { count: 5, w: 560, h: 30, drift: 5 }   // px wide and high, px a second
const FLOCK = { birds: 7, every: 46, cross: 30, depth: 0.25 }  // s between flocks, s to cross, the layer
const FLIES = 26

type Fly = { x: number, y: number, rx: number, ry: number, rate: number, phase: number, blink: number }

export function Life(opts: { seed: number, fog: Rgb, dark: Rgb, glow: Rgb }) {
	const random = Random(opts.seed + 700)
	const mists = Array.from({ length: MIST.count }, (_, i) => ({ x: random.range(0, 1), y: random.range(-14, 10), speed: random.range(0.6, 1.4), i: i }))
	const flies: Fly[] = Array.from({ length: FLIES }, () => ({
		x: random.range(-80, 80), y: random.range(0.6, 7), rx: random.range(1, 4), ry: random.range(0.4, 1.6),
		rate: random.range(0.2, 0.6), phase: random.range(0, 6.28), blink: random.range(0.4, 1.3),
	}))

	return {
		// mist along a layer's foot, at its depth's centre
		mist(p: Picture, cam: Camera, centre: number, foot: number, t: number) {
			const span = cam.view.w * 1.6
			for (const m of mists) {
				const x = ((m.x * span + t * MIST.drift * m.speed) % span) - span / 2
				p.sprite(`mist:${m.i}`, { w: MIST.w, h: MIST.h, x: MIST.w / 2, y: MIST.h / 2, kind: 'soft' }, ctx => wisp(ctx, opts.fog, m.i), centre + x, foot + m.y)
			}
		},
		// a flock now and then, far off over the hills, beating their wings
		birds(p: Picture, cam: Camera, t: number) {
			const k = t % FLOCK.every
			if (k > FLOCK.cross) return
			const at = cam.depth(FLOCK.depth)
			const w = cam.view.w
			const lead = { x: -w * 0.6 + (k / FLOCK.cross) * w * 1.2, y: at.ground - 330 - Math.sin(k * 0.2) * 12 }
			for (let i = 0; i < FLOCK.birds; i++) {
				const back = Math.ceil(i / 2) * (i % 2 ? 1 : -1)
				const x = at.centre + lead.x - Math.abs(back) * 14
				const y = lead.y + back * 9
				const up = Math.sin(t * 9 + i) > 0
				p.dot(x - 2, y + (up ? -2 : 0), 1, opts.dark, 0.9)
				p.dot(x, y, 1, opts.dark, 0.9)
				p.dot(x + 2, y + (up ? -2 : 0), 1, opts.dark, 0.9)
			}
		},
		// fireflies over the bank and the near water, in metres from the pad
		fireflies(p: Picture, cam: Camera, t: number) {
			for (const f of flies) {
				const on = Math.sin(t * f.blink + f.phase)
				if (on < 0.2) continue
				const x = cam.x(f.x + Math.sin(t * f.rate + f.phase) * f.rx)
				const y = cam.y(f.y + Math.sin(t * f.rate * 1.7 + f.phase * 2) * f.ry)
				p.glow(x, y, 9, opts.glow, on * 0.45)
				p.dot(x, y, 1, opts.glow, on)
			}
		},
	}
}

export type Life = ReturnType<typeof Life>

// a long wisp: soft at both ends and its edges, which the bake dithers
function wisp(ctx: CanvasRenderingContext2D, color: Rgb, i: number) {
	const g = ctx.createRadialGradient(0, 0, 0, 0, 0, MIST.w / 2)
	g.addColorStop(0, css(color, 0.5 - (i % 2) * 0.12))
	g.addColorStop(1, css(color, 0))
	ctx.fillStyle = g
	ctx.scale(1, MIST.h / MIST.w)
	ctx.beginPath()
	ctx.arc(0, 0, MIST.w / 2, 0, Math.PI * 2)
	ctx.fill()
}
