// The launch pad: the deck over its flame trench, the tower with its arms, lights on poles,
// and the water tank that quiets the launch. The rocket stands at x = 0 on the deck.
import { C } from './palette'
import { ball, cylinder, flat, light, line, rgb } from './paint'

export const DECK = 5  // the deck's height: the rocket stands this far up

export function drawPad(ctx: CanvasRenderingContext2D, t: number) {
	// lit ground under the lights, before anything stands on it
	for (const x of [-34, 30]) {
		const g = ctx.createRadialGradient(x, 0, 0, x, 0, 30)
		g.addColorStop(0, rgb(C.lamp, 0.22))
		g.addColorStop(1, rgb(C.lamp, 0, 0))
		ctx.fillStyle = g
		ctx.fillRect(x - 30, -30, 60, 34)
	}

	// the deck, with the trench's mouth under the rocket
	flat(ctx, [[-30, 0], [30, 0], [27, -DECK], [-27, -DECK]], C.concrete)
	flat(ctx, [[-27, -DECK], [27, -DECK], [27, -DECK + 0.6], [-27, -DECK + 0.6]], C.concrete, 1.5)
	flat(ctx, [[-4.5, -DECK + 0.6], [4.5, -DECK + 0.6], [3.5, 0], [-3.5, 0]], C.black)

	tower(ctx, -14, -DECK, t)

	// the water tank, on legs
	ball(ctx, 40, -18, 5, C.steel)
	for (const x of [36.5, 43.5]) line(ctx, [[x, -15], [x + (x < 40 ? -1 : 1), 0]], C.tower, 0.5)

	// lights on poles, aimed at the rocket
	for (const [x, h] of [[-34, 20], [30, 18]]) {
		line(ctx, [[x, 0], [x, -h]], C.tower, 0.5)
		light(ctx, x, -h, 5, C.lamp)
	}
}

function tower(ctx: CanvasRenderingContext2D, x: number, base: number, t: number) {
	const w = 7
	const h = 72
	// a lattice: two legs, rungs, and a cross in each bay
	cylinder(ctx, x, base, w, h, C.tower)
	ctx.fillStyle = rgb(C.black, 1, 0.55)
	for (let y = 0; y < h - 1; y += 4) ctx.fillRect(x - w / 2 + 0.6, base - y - 3.4, w - 1.2, 2.8)
	for (let y = 0; y < h - 1; y += 4) {
		line(ctx, [[x - w / 2 + 0.6, base - y], [x + w / 2 - 0.6, base - y - 4]], C.tower, 0.25, 0.9)
		line(ctx, [[x + w / 2 - 0.6, base - y], [x - w / 2 + 0.6, base - y - 4]], C.tower, 0.25, 0.9)
	}
	// arms out to the rocket
	for (const y of [18, 40, 60]) flat(ctx, [[x + w / 2, base - y], [x + 11, base - y], [x + 11, base - y - 1.4], [x + w / 2, base - y - 1.4]], C.steel, 0.9)
	// the lightning mast and its beacon, blinking
	line(ctx, [[x, base - h], [x, base - h - 9]], C.steel, 0.4)
	light(ctx, x, base - h - 9, 3, C.beacon, 0.35 + 0.65 * (Math.sin(t * 2.4) > 0.2 ? 1 : 0.15))
}
