// The Moon, once a flight's got there: the lander coming down on its flame in the dust, setting down
// among the craters, and a flag beside it, with the Earth small in a black sky. t counts from arriving;
// it's drawn on the screen, not in the world the flight climbed through.
import { lander } from '../art'
import { C } from '../art/palette'
import { rgb } from '../art/paint'
import { Random, fractal } from '../random'
import { flame } from './fire'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'

const DOWN = 3.4     // s till it touches
const FLAG = 4.4     // s till there's a flag
const FADE = 0.7     // s out of the flight's black
const SCALE = 7      // px a metre of lander
const LINE = 0.76    // where the ground is, a share of the screen
const SKY: Rgb = [0.004, 0.005, 0.012]

// the ground, back to front: how far over the line it stands, how rough it is, how bright
const LAYERS = [
	{ up: 0.13, rough: 90, over: 420, k: 0.3 },
	{ up: 0.05, rough: 46, over: 240, k: 0.52 },
	{ up: -0.015, rough: 14, over: 180, k: 0.86 },
]

export function Arrival(opts: { seed: number }) {
	const random = Random(opts.seed + 5)
	const stars = Array.from({ length: 420 }, () => ({ x: random.next(), y: random.next(), b: random.next() ** 2 }))
	const dust = Array.from({ length: 90 }, () => ({ side: random.next() < 0.5 ? -1 : 1, v: random.range(60, 240), up: random.range(0, 34), at: random.next() }))
	return {
		draw(p: Picture, cam: Camera, since: number, t: number) {
			const { w, h } = cam.view
			p.sky({
				stops: [SKY, SKY, SKY, SKY], space: SKY, horizon: h, span: h, air: 0,
				sun: { x: w / 2, y: h * 4, color: [0, 0, 0], glow: 1, rays: 0, disc: 0 },
				glow: null, water: null, aurora: 0,
				earth: { x: w * 0.27, y: h * 0.24, r: Math.min(w, h) * 0.075, k: 1 },
			})
			const line = h * LINE
			for (const s of stars) if (s.y * h < line) p.dot(s.x * w, s.y * h, s.b > 0.85 ? 2 : 1, [0.92, 0.94, 1], 0.2 + s.b * 0.8)
			for (const [i, l] of LAYERS.entries()) {
				p.sprite(`moonscape:${i}:${w}:${h}`, { w: w, h: h * 0.5, x: 0, y: h * 0.2, kind: 'land' }, ctx => ground(ctx, l, w, h, i, p.pixel()), 0, line)
			}

			// down on its engine, slower and slower, and a small sink as the legs take it
			const x = w * 0.5
			const left = Math.max(0, 1 - since / DOWN)
			const y = line + 6 - left ** 2 * h * 0.62 + (since > DOWN ? Math.max(0, Math.sin((since - DOWN) * 9)) * Math.exp(-(since - DOWN) * 5) * 3 : 0)
			if (since < DOWN) {
				const near = 1 - Math.min(1, left * 2.4)
				const from = { x: 0, y: 0 }
				flame(p, { ...cam, x: () => x + from.x, y: () => y - 1.2 * SCALE, ppm: SCALE }, { x: 0, y: 0, angle: 0, d: 2, long: 6, wide: 1.4, core: [1, 0.96, 0.85], color: [1, 0.7, 0.4], diamonds: 2, power: 0.9 }, t)
				p.glow(x, y, 90 + 70 * near, [1, 0.8, 0.55], 0.4)
				// dust with no air to hang in: straight out, low, and gone
				for (const d of dust) {
					const age = (since * 1.6 + d.at) % 1
					p.dot(x + d.side * (18 + age * d.v), line + 8 - d.up * age * (1 - age) * 3, 2, rgbOf(0.95), near * 0.7 * (1 - age))
				}
			}
			p.sprite('lander', { w: 16 * SCALE, h: 14 * SCALE, x: 8 * SCALE, y: 13 * SCALE }, ctx => {
				ctx.scale(SCALE, SCALE)
				lander(ctx)
			}, x, y)
			if (since > FLAG) flag(p, x + 86, line + 10, Math.min(1, (since - FLAG) / 0.7))

			const dark = 1 - Math.min(1, since / FADE)
			if (dark > 0) p.dot(0, 0, Math.ceil(Math.max(w, h) / p.pixel()), [0, 0, 0], dark)
		},
	}
}

export type Arrival = ReturnType<typeof Arrival>

const rgbOf = (k: number): Rgb => [C.moon[0] * k, C.moon[1] * k, C.moon[2] * k]

// a layer of ground in columns: its lit face just under the skyline, craters where it's flat enough
function ground(ctx: CanvasRenderingContext2D, l: typeof LAYERS[number], w: number, h: number, i: number, px: number) {
	const top = (x: number) => -h * l.up - (fractal(x / l.over + i * 20, 40 + i, 4) - 0.5) * l.rough * 2
	for (let x = 0; x < w; x += px) {
		const y = Math.round(top(x) / px) * px
		const slope = (top(x + 6) - top(x - 6)) / 12
		// the slope shows only near the skyline; further down it's all one plain, speckled with stones
		const face = l.k * Math.min(1.2, Math.max(0.62, 0.95 + slope * 0.8))
		ctx.fillStyle = rgb(C.moon, l.k * 0.95)
		ctx.fillRect(x, y, px, h)
		for (let d = 0; d < 9; d++) {
			ctx.fillStyle = rgb(C.moon, face + (l.k * 0.95 - face) * d / 9)
			ctx.fillRect(x, y + d * px * 2, px, px * 2)
		}
		ctx.fillStyle = rgb(C.moon, face * 1.25)
		ctx.fillRect(x, y, px, px * 2)
	}
	const random = Random(300 + i)
	const near = i === 2
	for (let n = 0; n < (near ? 900 : 160); n++) {
		const x = random.range(0, w)
		const down = random.range(10, near ? h * 0.25 : 70)
		ctx.fillStyle = rgb(C.moon, l.k * (random.next() < 0.5 ? 0.8 : 1.1))
		ctx.fillRect(Math.round(x / px) * px, Math.round((top(x) + down) / px) * px, px * (random.next() < 0.3 ? 2 : 1), px)
	}
	for (let n = 0; n < (near ? 22 : 9); n++) {
		const x = random.range(0, w)
		const down = random.range(8, near ? h * 0.24 : 40)
		const r = (near ? 5 + down * 0.16 : 5) * random.range(0.6, 1.8)
		const y = top(x) + down
		for (const [dy, k, size] of [[1.5, 1.2, 1], [0, 0.56, 0.96], [1.5, 0.78, 0.74]]) {
			ctx.fillStyle = rgb(C.moon, l.k * k)
			ctx.beginPath()
			ctx.ellipse(x, y + dy * px * 0.7, r * size * 2.1, r * size * 0.62, 0, 0, Math.PI * 2)
			ctx.fill()
		}
	}
}

// a flag, run up its pole: a rail holds it out, as there's no wind to
function flag(p: Picture, x: number, y: number, up: number) {
	const px = p.pixel()
	for (let i = 0; i < 27; i++) p.dot(x, y - i * px, 1, [0.85, 0.87, 0.92])
	const foot = y - (8 + 17 * up) * px
	for (let u = 0; u < 15; u++) for (let v = 0; v < 9; v++) {
		const ripple = Math.round(Math.sin(u * 0.8) * 0.6)
		p.dot(x + (u + 1) * px, foot - 1 + (v + ripple) * px, 1, v < 3 ? [0.42, 0.66, 1] : v < 6 ? [0.93, 0.94, 0.97] : [1, 0.6, 0.38])
	}
}
