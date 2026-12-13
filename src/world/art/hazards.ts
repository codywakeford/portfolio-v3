// What's in the way on the way up, lowest first. The fliers of the first 10 km (FLIERS) are drawn
// round their middle, facing right, one frame of their animation at a time; it's night, so each is
// a dark shape picked out by the Moon and its own lights.
import { C } from './palette'
import { ball, cylinder, flat, light, line, rgb, solid } from './paint'
import type { FlierId } from '../levels/fliers'
import type { Rgb } from '../levels'

type Frame = (ctx: CanvasRenderingContext2D, frame: number) => void

const GULL: Rgb = [0.82, 0.84, 0.88]
const DUSK: Rgb = [0.24, 0.23, 0.27]
const GOOSE: Rgb = [0.42, 0.4, 0.38]
const RED: Rgb = [1, 0.2, 0.18]
const GREEN: Rgb = [0.3, 1, 0.45]
const WARM: Rgb = [1, 0.7, 0.3]
const STRIPES: Rgb[] = [[0.85, 0.25, 0.22], [0.95, 0.8, 0.3], [0.25, 0.45, 0.8]]
const PARTY: Rgb[] = [[0.95, 0.3, 0.5], [0.4, 0.6, 1], [0.98, 0.8, 0.3]]

// a wing's beat: frame of frames round to a lift from -1 (down) to 1 (up)
const beat = (frame: number, frames: number) => Math.sin(frame / frames * Math.PI * 2)
// a light that's on for the first frame of every cycle
const flash = (frame: number) => frame === 0 ? 1.2 : 0.15

export const FLIERS: Record<FlierId, Frame> = {
	gull(ctx, f) {
		const up = beat(f, 6) * 0.7
		line(ctx, [[-1.5, -up], [-0.6, -0.2 - up * 0.3], [0, 0], [0.6, -0.2 - up * 0.3], [1.5, -up]], GULL, 0.32, 1.2)
		flat(ctx, [[-0.5, -0.1], [0.7, -0.15], [0.9, 0.05], [-0.4, 0.15]], GULL, 1.1)
		line(ctx, [[0.9, 0], [1.1, 0.05]], WARM, 0.15)
	},
	bat(ctx, f) {
		const up = beat(f, 4) * 0.35
		ctx.scale(1.5, 1.5)
		flat(ctx, [[0, 0], [-0.7, -up], [-0.5, 0.1], [-0.25, 0.05], [0, 0.25], [0.25, 0.05], [0.5, 0.1], [0.7, -up]], DUSK, 1.5)
	},
	kite(ctx, f) {
		// the line down to whoever's flying it, slack and swaying
		const sway = beat(f, 4) * 0.4
		line(ctx, [[0, 1.6], [-2 + sway, 8], [-5, 16], [-8, 24]], [0.7, 0.7, 0.75], 0.08, 0.8)
		flat(ctx, [[0, -1.6], [1.3, -0.3], [0, 1.6], [-1.3, -0.3]], STRIPES[0])
		flat(ctx, [[0, -1.6], [1.3, -0.3], [0, -0.3]], STRIPES[1])
		flat(ctx, [[0, 1.6], [-1.3, -0.3], [0, -0.3]], STRIPES[1], 0.8)
		line(ctx, [[0, 1.6], [0.4 + sway, 2.4], [-0.2 - sway, 3.2], [0.3 + sway, 4]], STRIPES[2], 0.12)
		for (const [x, y] of [[0.4 + sway, 2.4], [-0.2 - sway, 3.2]]) flat(ctx, [[x - 0.25, y - 0.15], [x + 0.25, y + 0.15], [x + 0.25, y - 0.15], [x - 0.25, y + 0.15]], STRIPES[0])
	},
	party(ctx) {
		for (const [i, [x, y]] of [[-0.6, -0.8], [0.6, -0.9], [0, -1.6]].entries()) {
			line(ctx, [[x, y + 0.6], [0, 1.7]], [0.8, 0.8, 0.85], 0.06)
			ball(ctx, x, y, 0.62, PARTY[i])
		}
	},
	drone(ctx, f) {
		flat(ctx, [[-0.5, -0.15], [0.5, -0.15], [0.4, 0.25], [-0.4, 0.25]], [0.18, 0.19, 0.22], 1.2)
		line(ctx, [[-1, -0.1], [1, -0.1]], [0.3, 0.31, 0.35], 0.12)
		for (const x of [-1, 1]) {
			line(ctx, [[x, -0.1], [x, -0.3]], [0.3, 0.31, 0.35], 0.1)
			const w = f % 2 ? 0.25 : 0.55
			line(ctx, [[x - w, -0.32], [x + w, -0.32]], [0.6, 0.62, 0.68], 0.06, 0.8)
		}
		light(ctx, -1, -0.05, 0.35, RED, f < 2 ? 1.2 : 0.3)
		light(ctx, 1, -0.05, 0.35, GREEN, f < 2 ? 0.3 : 1.2)
	},
	goose(ctx, f) {
		// wings spread like a gull's, darker, the long black neck reaching ahead
		const up = beat(f, 6) * 0.8
		line(ctx, [[-1.6, -up], [-0.7, -0.25 - up * 0.3], [-0.1, 0], [0.5, -0.25 - up * 0.3], [1.3, -up]], GOOSE, 0.38, 1.1)
		flat(ctx, [[-1.3, 0.05], [0.3, -0.15], [1, -0.15], [1, 0.15], [0.3, 0.3], [-1.1, 0.25]], GOOSE, 1.2)
		flat(ctx, [[0.9, -0.12], [1.8, -0.3], [2.05, -0.22], [1.9, -0.1], [0.95, 0.12]], [0.1, 0.1, 0.11])
		flat(ctx, [[1.65, -0.24], [1.85, -0.27], [1.8, -0.17]], [0.9, 0.9, 0.88])
	},
	lantern(ctx, f) {
		light(ctx, 0, 0, 1.6, WARM, f ? 0.7 : 0.55)
		flat(ctx, [[-0.5, -0.9], [0.5, -0.9], [0.62, 0.6], [-0.62, 0.6]], [1, 0.62, 0.28], 1.1)
		flat(ctx, [[-0.3, 0.6], [0.3, 0.6], [0.2, 0.9], [-0.2, 0.9]], [1, 0.9, 0.6], 1.3)
	},
	hotair(ctx, f) {
		// the envelope, in gores, over a basket hung on lines
		const top = -10.5
		ctx.save()
		ctx.beginPath()
		ctx.ellipse(0, top + 6.5, 7, 7.5, 0, 0, Math.PI * 2)
		ctx.clip()
		for (let i = -4; i < 4; i++) flat(ctx, [[i * 2, top - 2], [i * 2 + 2, top - 2], [i * 1.2 + 1.2, 6], [i * 1.2, 6]], STRIPES[(i + 4) % 3], 0.55 + ((i + 4) % 2) * 0.15)
		ctx.restore()
		for (const x of [-1.4, 1.4]) line(ctx, [[x * 2, top + 12.5], [x * 0.6, 8.4]], [0.5, 0.45, 0.4], 0.1)
		flat(ctx, [[-1, 8.4], [1, 8.4], [0.9, 10.5], [-0.9, 10.5]], [0.5, 0.36, 0.22])
		light(ctx, 0, 7.6, 1.5 + (f % 2) * 0.8, WARM, f ? 1.2 : 0.6)
	},
	plane(ctx, f) {
		solid(ctx, [[-4.5, -0.3], [3, -0.6], [4.6, -0.2], [4.6, 0.5], [3, 0.7], [-4, 0.4], [-4.8, -1.6], [-4.2, -1.6]], [0.7, 0.72, 0.76])
		flat(ctx, [[-1.5, -0.75], [2, -0.75], [2, -0.55], [-1.5, -0.55]], [0.55, 0.57, 0.62])
		flat(ctx, [[2.2, -0.4], [3, -0.45], [3, -0.05], [2.2, 0]], [0.25, 0.4, 0.6], 0.9)
		line(ctx, [[4.75, f % 2 ? -0.9 : -0.3], [4.75, f % 2 ? 1.1 : 0.5]], [0.7, 0.7, 0.72], 0.1, 0.7)
		light(ctx, -4.6, -1.6, 0.6, RED, flash(f))
		light(ctx, 0.2, -0.65, 0.4, GREEN, 0.9)
	},
	glider(ctx, f) {
		solid(ctx, [[-4.4, -0.1], [2.6, -0.35], [4, 0], [2.6, 0.35], [-4, 0.15], [-4.4, -1.3], [-3.9, -1.3]], [0.9, 0.91, 0.94])
		line(ctx, [[-4.8, -1.35], [-3.5, -1.35]], [0.9, 0.91, 0.94], 0.12)
		flat(ctx, [[1.6, -0.35], [2.8, -0.3], [2.6, -0.1], [1.5, -0.15]], [0.25, 0.4, 0.6])
		line(ctx, [[-1, -0.3], [1, -0.3]], [0.95, 0.95, 0.97], 0.16)
		light(ctx, -4.2, -1.3, 0.35, [1, 1, 1], flash(f))
	},
	weather(ctx, f) {
		ball(ctx, 0, -2.4, 2.2, [0.9, 0.9, 0.94])
		line(ctx, [[0, -0.2], [0, 3.8]], [0.75, 0.75, 0.8], 0.06)
		flat(ctx, [[-0.6, 2.6], [0.6, 2.6], [0, 3.1]], [0.95, 0.45, 0.25], 0.9)
		flat(ctx, [[-0.3, 3.8], [0.3, 3.8], [0.3, 4.4], [-0.3, 4.4]], [0.85, 0.85, 0.82])
		light(ctx, 0, 4.4, 0.3, RED, flash(f))
	},
	heli(ctx, f) {
		ball(ctx, 1.6, 0, 1.6, [0.5, 0.53, 0.6])
		flat(ctx, [[0, -0.5], [-5.4, -0.2], [-5.4, 0.15], [0, 0.6]], [0.42, 0.45, 0.52])
		flat(ctx, [[-5.4, -1.2], [-4.9, -1.2], [-4.9, 0.2], [-5.4, 0.2]], [0.42, 0.45, 0.52])
		flat(ctx, [[2, -0.9], [3.1, -0.4], [3, 0.3], [2.2, 0]], [0.5, 0.65, 0.8], 0.8)
		line(ctx, [[0, 1.8], [3, 1.8]], [0.4, 0.41, 0.45], 0.12)
		line(ctx, [[1.4, -1.6], [1.4, -2]], [0.4, 0.41, 0.45], 0.15)
		const w = [6, 2, 4.5, 1][f]
		line(ctx, [[1.4 - w, -2.05], [1.4 + w, -2.05]], [0.7, 0.71, 0.75], 0.1, 0.7)
		light(ctx, 0.2, 0.7, 0.5, RED, flash(f))
	},
	airliner(ctx, f) {
		ctx.save()
		ctx.translate(1, 4)
		solid(ctx, [[-20, -3], [16, -3], [20, -4.5], [16, -6], [-18, -6], [-22, -11], [-24, -11], [-22, -4.5]], C.hull)
		flat(ctx, [[-4, -4], [6, -4], [-2, 0.5], [-6, 0.5]], C.steel, 0.8)
		for (let x = -14; x < 12; x += 2.2) flat(ctx, [[x, -5.2], [x + 0.9, -5.2], [x + 0.9, -4.5], [x, -4.5]], [1, 0.85, 0.55], 0.9)
		light(ctx, -23, -11, 1.6, RED, flash(f))
		light(ctx, -1, -6.2, 1.2, [1, 1, 1], f === 2 ? 1.4 : 0)
		light(ctx, -6, 0.5, 1.2, GREEN, 0.7)
		ctx.restore()
	},
}



export function meteor(ctx: CanvasRenderingContext2D, t: number) {
	const g = ctx.createLinearGradient(0, 0, 26, -26)
	g.addColorStop(0, rgb(C.core, 1.2))
	g.addColorStop(0.2, rgb(C.meteor, 1, 0.8))
	g.addColorStop(1, rgb(C.meteor, 0.5, 0))
	ctx.fillStyle = g
	ctx.beginPath()
	ctx.moveTo(-1.5, 1)
	ctx.lineTo(26, -27)
	ctx.lineTo(28, -24)
	ctx.lineTo(1, 1.5)
	ctx.fill()
	light(ctx, 0, 0, 3.5 + Math.sin(t * 20) * 0.4, C.core, 1.2)
}

export function satellite(ctx: CanvasRenderingContext2D, t: number) {
	cylinder(ctx, 0, -2, 4, 5, C.hazard)
	for (const s of [-1, 1]) {
		line(ctx, [[s * 2, -4.5], [s * 4, -4.5]], C.steel, 0.25)
		flat(ctx, [[s * 4, -2.5], [s * 13, -2.5], [s * 13, -6.5], [s * 4, -6.5]], C.panel)
		for (let x = 5.5; x < 13; x += 1.5) line(ctx, [[s * x, -2.5], [s * x, -6.5]], C.black, 0.12)
	}
	line(ctx, [[0, -7], [0, -9]], C.steel, 0.2)
	light(ctx, 0, -9.2, 0.9, C.beacon, Math.sin(t * 3) > 0.7 ? 1 : 0.2)
}

export function station(ctx: CanvasRenderingContext2D) {
	line(ctx, [[-30, -8], [30, -8]], C.steel, 0.8)
	for (let x = -28; x <= 28; x += 4) line(ctx, [[x, -7.6], [x + 2, -8.4]], C.steel, 0.2)
	for (const x of [-26, -18, 18, 26]) {
		flat(ctx, [[x - 2.5, -9], [x + 2.5, -9], [x + 2.5, -22], [x - 2.5, -22]], C.panel, 0.9)
		flat(ctx, [[x - 2.5, -7], [x + 2.5, -7], [x + 2.5, 6], [x - 2.5, 6]], C.panel, 0.9)
	}
	cylinder(ctx, 0, -3, 4, 10, C.hull)
	flat(ctx, [[-10, -6.2], [10, -6.2], [10, -9.8], [-10, -9.8]], C.hull, 0.9)
}

export function debris(ctx: CanvasRenderingContext2D, t: number) {
	ctx.save()
	ctx.rotate(t * 0.8)
	solid(ctx, [[-2.5, -0.5], [-1, -2.5], [1.8, -2], [2.6, 0.4], [0.6, 2.2], [-2, 1.6]], C.steel)
	line(ctx, [[0.6, 2.2], [2.2, 4]], C.steel, 0.25)
	ctx.restore()
}
