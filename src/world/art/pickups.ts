// What's worth flying into.
import { C } from './palette'
import { flat, light, line, rgb } from './paint'

// a coin turning: a dark rim, a bright face, a notch of light on its upper left that crosses as it turns
export function coin(ctx: CanvasRenderingContext2D, t: number) {
	const turn = Math.cos(t * 3)
	const w = Math.max(0.28, Math.abs(turn)) * 1.8
	const disc = (x: number, k: number, y: number, r: number) => {
		ctx.fillStyle = rgb(C.gold, k)
		ctx.beginPath()
		ctx.ellipse(x, y, Math.max(0.2, w * r), 1.8 * r, 0, 0, Math.PI * 2)
		ctx.fill()
	}
	disc(0, 0.62, -1.8, 1)
	disc(0, 1, -1.85, 0.74)
	if (Math.abs(turn) < 0.4) {
		// edge on: a bright sliver
		ctx.fillStyle = rgb(C.gold, 1.05)
		ctx.fillRect(-0.3, -3.2, 0.6, 2.8)
		return
	}
	disc(0, 0.72, -1.8, 0.36)
	ctx.fillStyle = rgb([1, 0.97, 0.8])
	ctx.fillRect(-w * 0.62 + turn * 0.12, -2.95, 0.5, 0.5)
}

export function fuel(ctx: CanvasRenderingContext2D) {
	flat(ctx, [[-1.6, 0], [1.6, 0], [1.6, -3.6], [0.6, -4.4], [-1.6, -4.4]], C.can)
	line(ctx, [[-1.1, -4.4], [-1.1, -5], [0.2, -5], [0.2, -4.4]], C.can, 0.3, 0.8)
	line(ctx, [[-1.6, 0], [1.6, -3.6]], C.black, 0.2, 1)
	line(ctx, [[-1.6, -3.6], [1.6, 0]], C.black, 0.2, 1)
}

export function crate(ctx: CanvasRenderingContext2D, t: number) {
	light(ctx, 0, -2.2, 4, C.accent, 0.35 + 0.15 * Math.sin(t * 2))
	flat(ctx, [[-2.2, 0], [2.2, 0], [2.2, -4.4], [-2.2, -4.4]], C.crate)
	line(ctx, [[-2.2, -2.2], [2.2, -2.2]], C.black, 0.25)
	flat(ctx, [[-0.7, -1.5], [0.7, -1.5], [0.7, -2.9], [-0.7, -2.9]], C.accent, 1.2)
}

// what mends the hull: a spanner, bright green so it's never taken for a coin
export function spanner(ctx: CanvasRenderingContext2D) {
	const c: [number, number, number] = [0.42, 0.9, 0.55]
	line(ctx, [[-1.3, -0.7], [1, -3.6]], c, 1.1, 0.75)
	line(ctx, [[-1.4, -0.9], [0.8, -3.7]], c, 0.5, 1.1)
	for (const [x, y] of [[0.2, -4.4], [2, -3.2]]) line(ctx, [[1, -3.7], [x, y], [x + 0.5, y - 0.7]], c, 0.8)
	line(ctx, [[-2, -0.5], [-1.2, 0]], c, 0.9, 0.8)
}
