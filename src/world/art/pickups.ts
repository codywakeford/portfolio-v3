// What's worth flying into.
import { C } from './palette'
import { flat, light, line, rgb } from './paint'

export function coin(ctx: CanvasRenderingContext2D, t: number) {
	// spinning: its width follows the turn, and it shines face-on
	const turn = Math.cos(t * 3)
	const w = Math.max(0.35, Math.abs(turn)) * 1.8
	light(ctx, 0, -1.8, 3.2, C.gold, 0.25 + 0.3 * Math.abs(turn))
	ctx.fillStyle = rgb(C.gold, 0.55 + 0.6 * Math.abs(turn))
	ctx.beginPath()
	ctx.ellipse(0, -1.8, w, 1.8, 0, 0, Math.PI * 2)
	ctx.fill()
	ctx.fillStyle = rgb(C.gold, 1.2)
	ctx.beginPath()
	ctx.ellipse(0, -1.8, w * 0.55, 1.05, 0, 0, Math.PI * 2)
	ctx.fill()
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
