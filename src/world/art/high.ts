// What's in the way from 12 km to the edge of space, drawn round its middle, facing right, as the
// first 10 km's fliers are (hazards.ts): in the stratosphere a spy plane, a solar drone, an airship and
// the research balloons; in the mesosphere what falls, meteors, someone's spent stage and burning junk.
import { C } from './palette'
import { ball, cylinder, flat, light, line, rgb, solid } from './paint'
import type { Rgb } from '../levels'

type Frame = (ctx: CanvasRenderingContext2D, frame: number) => void

const RED: Rgb = [1, 0.2, 0.18]
const GREEN: Rgb = [0.3, 1, 0.45]
const WHITE: Rgb = [1, 1, 1]
const FILM: Rgb = [0.86, 0.88, 0.94]
const flash = (frame: number) => frame === 0 ? 1.2 : 0.15

export const HIGH = {
	// a torn panel and its strut, tumbling
	scrap(ctx, f) {
		ctx.rotate(f / 8 * Math.PI * 2)
		solid(ctx, [[-1.9, -0.9], [0.4, -1.5], [1.5, -0.3], [0.9, 1.2], [-1.2, 0.9]], [0.62, 0.66, 0.74])
		flat(ctx, [[-1.3, -0.5], [0.2, -0.9], [0.5, 0.3], [-0.9, 0.4]], [0.3, 0.42, 0.75])
		line(ctx, [[0.9, 0.3], [1.9, 1.5]], [0.85, 0.7, 0.4], 0.35)
	},
	// a gold body between two blue wings
	satellite(ctx, f) {
		for (const s of [-1, 1]) {
			solid(ctx, [[s * 1.6, -1.1], [s * 5.9, -1.1], [s * 5.9, 1.1], [s * 1.6, 1.1]], [0.24, 0.36, 0.72])
			for (const x of [2.9, 4.3]) line(ctx, [[s * x, -1.1], [s * x, 1.1]], [0.6, 0.72, 0.95], 0.2)
			line(ctx, [[s * 0.9, 0], [s * 1.6, 0]], [0.7, 0.72, 0.78], 0.3)
		}
		solid(ctx, [[-0.95, -1.3], [0.95, -1.3], [0.95, 1.3], [-0.95, 1.3]], [0.9, 0.7, 0.34])
		light(ctx, 0, -1.4, 0.6, RED, flash(f))
	},
	// modules on a truss, with its wings out
	station(ctx, f) {
		line(ctx, [[-14.6, 0], [14.6, 0]], [0.72, 0.75, 0.82], 0.5)
		for (const x of [-12.6, -8.6, 8.6, 12.6]) {
			solid(ctx, [[x - 1.5, -4.8], [x + 1.5, -4.8], [x + 1.5, -0.6], [x - 1.5, -0.6]], [0.24, 0.36, 0.72])
			solid(ctx, [[x - 1.5, 0.6], [x + 1.5, 0.6], [x + 1.5, 4.8], [x - 1.5, 4.8]], [0.24, 0.36, 0.72])
			line(ctx, [[x, -4.8], [x, 4.8]], [0.62, 0.74, 0.95], 0.22)
		}
		solid(ctx, [[-5.6, -1.4], [5.6, -1.4], [6.2, 0], [5.6, 1.4], [-5.6, 1.4], [-6.2, 0]], FILM)
		solid(ctx, [[-1.2, 1.4], [1.2, 1.4], [1.2, 4.4], [-1.2, 4.4]], [0.76, 0.79, 0.87])
		for (const x of [-3.6, 0, 3.6]) flat(ctx, [[x - 0.5, -0.4], [x + 0.5, -0.4], [x + 0.5, 0.4], [x - 0.5, 0.4]], [1, 0.82, 0.45])
		light(ctx, 6.2, 0, 0.6, GREEN, flash(f))
		light(ctx, -6.2, 0, 0.6, RED, flash((f + 2) % 4))
	},
	spy(ctx, f) {
		// long and black, a glider's wings on a jet
		solid(ctx, [[-6, -0.2], [3.6, -0.45], [6, 0], [3.6, 0.4], [-5.5, 0.3], [-6.1, -1.5], [-5.4, -1.5]], [0.4, 0.42, 0.48])
		flat(ctx, [[-1.4, -0.75], [1.2, -0.7], [1.2, -0.35], [-1.4, -0.35]], [0.5, 0.52, 0.58])
		// the Moon along its back
		line(ctx, [[-5.4, -0.25], [3.6, -0.47], [5.6, -0.1]], [0.78, 0.8, 0.86], 0.12)
		line(ctx, [[-3, 0.05], [3, 0.05]], [0.3, 0.31, 0.35], 0.18)
		flat(ctx, [[3.4, -0.45], [4.6, -0.3], [4.4, -0.1], [3.3, -0.2]], [0.3, 0.4, 0.55], 0.8)
		light(ctx, -1.6, -0.6, 0.5, [1, 0.55, 0.3], 0.6 + (f % 2) * 0.4)
		light(ctx, -6, -1.5, 0.5, RED, flash(f))
	},
	solar(ctx, f) {
		// drawn at 20 m, flown at 14
		ctx.scale(0.7, 1)
		// all wing, seen from a little above: a strip of cells, pods hung under it, props turning
		flat(ctx, [[-10, -0.3], [10, -0.3], [9.4, 0.4], [-9.4, 0.4]], [0.12, 0.14, 0.2])
		for (let x = -9.4; x < 9; x += 1.4) flat(ctx, [[x, -0.2], [x + 1.15, -0.2], [x + 1.1, 0.3], [x + 0.05, 0.3]], C.panel, 0.75)
		for (const x of [-6, 0, 6]) {
			flat(ctx, [[x - 0.3, 0.4], [x + 0.3, 0.4], [x + 0.2, 1.3], [x - 0.2, 1.3]], [0.7, 0.72, 0.78])
			const w = f % 2 ? 0.3 : 0.8
			line(ctx, [[x + 0.45, 0.9 - w], [x + 0.45, 0.9 + w]], [0.75, 0.76, 0.8], 0.08, 0.8)
		}
		light(ctx, -10, 0, 0.5, RED, 0.9)
		light(ctx, 10, 0, 0.5, GREEN, 0.9)
	},
	airship(ctx, f) {
		ctx.scale(0.72, 0.76)
		ctx.save()
		ctx.beginPath()
		ctx.ellipse(0, 0, 20, 4.6, 0, 0, Math.PI * 2)
		ctx.clip()
		const g = ctx.createLinearGradient(0, -4.6, 0, 4.6)
		g.addColorStop(0, rgb([0.72, 0.74, 0.8], 1.1))
		g.addColorStop(0.45, rgb([0.72, 0.74, 0.8], 0.7))
		g.addColorStop(1, rgb([0.72, 0.74, 0.8], 0.22))
		ctx.fillStyle = g
		ctx.fillRect(-20, -4.6, 40, 9.2)
		for (let x = -16; x < 18; x += 4) line(ctx, [[x, -4.6], [x, 4.6]], [0.4, 0.42, 0.48], 0.12)
		ctx.restore()
		for (const s of [-1, 1]) flat(ctx, [[-15, s * 2], [-20.5, s * 5], [-19.5, s * 1.2]], [0.5, 0.52, 0.58])
		flat(ctx, [[-2.5, 4.3], [2.5, 4.3], [2, 5.6], [-2, 5.6]], [0.3, 0.31, 0.35])
		for (let x = -1.8; x < 2; x += 0.9) flat(ctx, [[x, 4.6], [x + 0.5, 4.6], [x + 0.5, 5.1], [x, 5.1]], [1, 0.85, 0.55], 0.9)
		light(ctx, 19.6, 0, 0.8, WHITE, flash(f))
		light(ctx, -20, 5, 0.6, RED, 0.9)
	},
	research(ctx, f) {
		// drawn at 19 m, flown at 14
		ctx.scale(0.74, 0.72)
		// a vast thin film, full and flattened up here, its gores catching the Moon; a long line down to
		// a parachute and the instruments
		ctx.save()
		ctx.beginPath()
		ctx.ellipse(0, 0, 10, 7.5, 0, 0, Math.PI * 2)
		ctx.clip()
		const g = ctx.createRadialGradient(-3, -3, 1, 0, 0, 11)
		g.addColorStop(0, rgb(FILM, 1.1))
		g.addColorStop(0.6, rgb(FILM, 0.6))
		g.addColorStop(1, rgb(FILM, 0.25))
		ctx.fillStyle = g
		ctx.fillRect(-10, -7.5, 20, 15)
		for (let x = -8; x <= 8; x += 2.6) line(ctx, [[x * 0.4, -7.5], [x, 0], [x * 0.5, 7.5]], [0.55, 0.58, 0.66], 0.1)
		ctx.restore()
		line(ctx, [[0, 7.4], [0, 15]], [0.8, 0.8, 0.85], 0.18)
		flat(ctx, [[-1.3, 15.6], [0, 14.8], [1.3, 15.6]], [0.95, 0.45, 0.25], 0.9)
		line(ctx, [[0, 15.4], [0, 17.2]], [0.8, 0.8, 0.85], 0.14)
		flat(ctx, [[-0.8, 17.2], [0.8, 17.2], [0.8, 18.4], [-0.8, 18.4]], [0.85, 0.82, 0.7])
		light(ctx, 0, 18.4, 0.4, RED, flash(f))
	},
	meteor(ctx, f) {
		// falling down and forward, its trail back up the way it came: a tongue of fire narrowing to nothing,
		// hot down its middle, with a few bits shed along it
		const flick = f % 2 ? 1 : 0.86
		const tongue = (wide: number, long: number, c: Rgb, k: number) => flat(ctx, [[wide * 0.8, -wide * 0.6], [-0.62 * long, -0.78 * long], [-wide * 0.8, wide * 0.6], [wide * 0.3, wide * 0.7]], c, k)
		tongue(1.25, 13 * flick, [0.92, 0.36, 0.14], 1)
		tongue(0.9, 9.5 * flick, C.meteor, 1)
		tongue(0.55, 5.5, C.core, 1.1)
		for (const [x, y] of [[-6.4, -6.2], [-8.4, -11.6], [-4.4, -7.4]]) line(ctx, [[x, y + f * 0.7], [x - 0.3, y - 0.3 + f * 0.7]], C.meteor, 0.4)
		light(ctx, 0, 0, 2.4 + (f % 2) * 0.4, C.core, 1.2)
		ball(ctx, 0.1, 0.1, 0.95, [0.62, 0.44, 0.34])
	},
	stage(ctx, f) {
		// someone's spent stage, tumbling end over end
		ctx.save()
		ctx.rotate(f / 8 * Math.PI * 2)
		cylinder(ctx, 0, 4.5, 2.4, 9, C.hull)
		flat(ctx, [[-1.2, -2.6], [1.2, -2.6], [1.2, -2.1], [-1.2, -2.1]], [0.85, 0.3, 0.22])
		flat(ctx, [[-0.8, 4.5], [0.8, 4.5], [1.1, 5.6], [-1.1, 5.6]], [0.3, 0.31, 0.35])
		ctx.restore()
	},
	junk(ctx, f) {
		// a shard of something burning up, its glow streaming behind
		light(ctx, -1.6, -2.2, 2.4, C.meteor, 0.55)
		ctx.save()
		ctx.rotate(f / 6 * Math.PI * 2)
		solid(ctx, [[-1.2, -0.3], [-0.5, -1.2], [0.9, -1], [1.3, 0.2], [0.3, 1.1], [-1, 0.8]], C.steel)
		ctx.restore()
		light(ctx, 0.3, 0.3, 0.9, C.core, 0.9)
	},
	// a lump of the solar system, lit from one side, turning
	rock(ctx, f) {
		ctx.rotate(f / 8 * Math.PI * 2)
		solid(ctx, [[-2, -0.5], [-1.1, -1.8], [0.6, -1.9], [1.9, -0.7], [1.6, 1.1], [0.1, 1.9], [-1.6, 1.2]], [0.66, 0.61, 0.54])
		flat(ctx, [[-0.7, -0.7], [0.3, -0.9], [0.5, -0.1], [-0.4, 0.1]], [0.34, 0.31, 0.28])
		flat(ctx, [[0.4, 0.7], [1, 0.5], [0.9, 1.1]], [0.34, 0.31, 0.28])
	},
	boulder(ctx, f) {
		ctx.rotate(Math.sin(f / 8 * Math.PI * 2) * 0.12)
		solid(ctx, [[-10, -1], [-7.4, -6], [-2, -8], [4, -6.8], [8.6, -4], [10, 1.4], [6.4, 6], [0, 7.8], [-6.6, 6], [-9.4, 3]], [0.6, 0.55, 0.49])
		for (const [x, y, r] of [[-3.4, -2.6, 2.2], [3.6, 1.8, 2.8], [-4.6, 3.4, 1.3], [4.4, -3.8, 1.2]]) {
			ball(ctx, x, y, r, [0.4, 0.36, 0.33])
			line(ctx, [[x - r * 0.7, y + r * 0.7], [x, y + r], [x + r * 0.7, y + r * 0.7]], [0.82, 0.77, 0.68], 0.4)
		}
	},
	// long out of touch: a dish, a boom, a gold box
	probe(ctx, f) {
		line(ctx, [[-4.4, 0.8], [4.2, -0.6]], [0.7, 0.72, 0.78], 0.35)
		solid(ctx, [[-1.1, -0.9], [1, -1.1], [1.1, 0.8], [-1, 1]], C.gold)
		solid(ctx, [[0.8, -2.4], [2.4, -1.2], [2.8, 0.9], [1.6, 0.4]], C.hull)
		line(ctx, [[1.6, -0.6], [3.4, -1.2]], C.steel, 0.3)
		flat(ctx, [[-4.4, 0], [-2.8, -0.2], [-2.8, 1.6], [-4.4, 1.8]], C.panel, 1)
		light(ctx, -4.4, 0.8, 0.6, RED, flash(f))
	},
} satisfies Record<string, Frame>
