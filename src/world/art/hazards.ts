// What's in the way on the way up, lowest first.
import { C } from './palette'
import { ball, cylinder, flat, light, line, rgb, solid } from './paint'

export function bird(ctx: CanvasRenderingContext2D, t: number) {
	const flap = Math.sin(t * 9) * 0.6
	line(ctx, [[-1.6, -1 - flap], [-0.6, -0.4], [0, -0.7], [0.6, -0.4], [1.6, -1 - flap]], C.bird, 0.35, 1.3)
}

export function plane(ctx: CanvasRenderingContext2D, t: number) {
	solid(ctx, [[-20, -3], [16, -3], [20, -4.5], [16, -6], [-18, -6], [-22, -11], [-24, -11], [-22, -4.5]], C.hull)
	flat(ctx, [[-4, -4], [6, -4], [-2, 0.5], [-6, 0.5]], C.steel, 0.8)
	for (let x = -14; x < 12; x += 2.2) flat(ctx, [[x, -5.2], [x + 0.9, -5.2], [x + 0.9, -4.5], [x, -4.5]], C.black)
	light(ctx, -23, -11, 1.6, C.beacon, Math.sin(t * 5) > 0.6 ? 1 : 0.2)
	light(ctx, -6, 0.5, 1.2, [0.3, 1, 0.4], 0.7)
}

export function balloon(ctx: CanvasRenderingContext2D) {
	ball(ctx, 0, -14, 6.5, C.balloon)
	line(ctx, [[0, -7.5], [0, -2]], C.steel, 0.2)
	flat(ctx, [[-1.2, -2], [1.2, -2], [1.2, 0], [-1.2, 0]], C.can, 0.9)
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
