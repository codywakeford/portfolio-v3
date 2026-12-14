// The launch pads, from a patch of dirt to the tower. Each says how high its deck stands (the rocket
// stands there, at x = 0), draws everything of it that stands still, and has a beacon if it's tall
// enough to need one; the beacon blinks, so it's drawn apart.
import { C } from './palette'
import type { Rgb } from '../picture'
import { ball, cylinder, flat, light, line, rgb } from './paint'

export type Pad = {
	id: string
	deck: number                         // m: the rocket's foot stands this high
	size: { w: number, h: number }       // m: what to fit when it's shown alone, centred on x = 0
	beacon: { x: number, y: number } | null
	thrown: Rgb                          // what a launch throws up off it: dust, or the steam off its water
	draw: (ctx: CanvasRenderingContext2D) => void
}

const TOWER = { x: -14, h: 72 }

export const pads: Pad[] = [
	{ id: 'dirt', deck: 1, size: { w: 34, h: 8 }, beacon: null, thrown: [0.56, 0.46, 0.38], draw: dirt },
	{ id: 'timber', deck: 3, size: { w: 30, h: 12 }, beacon: null, thrown: [0.62, 0.56, 0.5], draw: timber },
	{ id: 'concrete', deck: 5, size: { w: 90, h: 24 }, beacon: null, thrown: [0.9, 0.9, 0.94], draw: ctx => concrete(ctx) },
	{
		id: 'tower', deck: 5, size: { w: 90, h: 88 }, beacon: { x: TOWER.x, y: -(5 + TOWER.h + 9) }, thrown: [0.94, 0.94, 0.97],
		draw: ctx => {
			concrete(ctx)
			tower(ctx, TOWER.x, -5)
		},
	},
]

export const pad = (id: string) => {
	const found = pads.find(p => p.id === id)
	if (!found) throw new Error(`pads: no pad "${id}"`)
	return found
}

export const blink = (t: number) => Math.sin(t * 2.4) > 0.2

export function drawBeacon(ctx: CanvasRenderingContext2D, on: boolean) {
	light(ctx, 0, 0, 3, C.beacon, on ? 1 : 0.4)
}

// trodden earth, two bricks to stand it on, a lantern on a stick, a crate and a can of fuel
function dirt(ctx: CanvasRenderingContext2D) {
	pool(ctx, -9, 14, 0.7)
	flat(ctx, [[-17, 0], [-12, -0.7], [12, -0.7], [17, 0]], C.dirt)
	for (const [x, y] of [[-10, -0.6], [-6, -0.8], [7, -0.7], [11, -0.6], [3, -0.9]]) flat(ctx, [[x, y], [x + 0.8, y], [x + 0.6, y - 0.4], [x + 0.1, y - 0.4]], C.concrete, 1.6)
	for (const x of [-2.6, 0.2]) {
		flat(ctx, [[x, 0], [x + 2.4, 0], [x + 2.4, -1], [x, -1]], C.brick)
		line(ctx, [[x + 0.2, -0.5], [x + 2.2, -0.5]], C.brick, 0.1, 0.6)
	}
	line(ctx, [[-9, 0], [-9, -6]], C.timber, 0.35)
	line(ctx, [[-9, -6], [-8, -6], [-8, -5.4]], C.steel, 0.15)
	light(ctx, -8, -5, 2.2, C.lamp, 0.9)
	flat(ctx, [[7, 0], [10, 0], [10, -2.6], [7, -2.6]], C.crate)
	line(ctx, [[7, 0], [10, -2.6]], C.crate, 0.2, 0.7)
	line(ctx, [[7, -2.6], [10, 0]], C.crate, 0.2, 0.7)
	flat(ctx, [[11, 0], [12.6, 0], [12.6, -2], [11.6, -2.3], [11, -2.3]], C.can, 0.85)
}

// a timber stage on posts, braced, with a ladder up and a lamp on a pole
function timber(ctx: CanvasRenderingContext2D) {
	pool(ctx, -13, 22, 0.8)
	flat(ctx, [[-14, 0], [-10, -0.5], [10, -0.5], [14, 0]], C.dirt)
	for (const x of [-6.5, -2, 2, 6.5]) cylinder(ctx, x, 0, 0.8, 2.4, C.timber)
	line(ctx, [[-6.5, 0], [-2, -2.4]], C.timber, 0.3, 0.8)
	line(ctx, [[2, -2.4], [6.5, 0]], C.timber, 0.3, 0.8)
	flat(ctx, [[-7.5, -2.4], [7.5, -2.4], [7.5, -3], [-7.5, -3]], C.timber, 1.15)
	for (let x = -7; x < 7.5; x += 1.5) line(ctx, [[x, -2.45], [x, -2.95]], C.black, 0.08, 1)
	line(ctx, [[8.6, 0], [8, -3]], C.timber, 0.25)
	line(ctx, [[10, 0], [9.4, -3]], C.timber, 0.25)
	for (let y = 0.6; y < 3; y += 0.7) line(ctx, [[8.6 - y * 0.2, -y], [10 - y * 0.2, -y]], C.timber, 0.15)
	for (const x of [-10.5, -9.2, 10.8]) {
		ctx.fillStyle = rgb(C.sandbag)
		ctx.beginPath()
		ctx.ellipse(x, -0.5, 0.8, 0.5, 0, 0, Math.PI * 2)
		ctx.fill()
	}
	line(ctx, [[-13, 0], [-13, -11]], C.timber, 0.45)
	light(ctx, -13, -11, 3.5, C.lamp)
}

// a concrete deck over its flame trench, floodlights on poles, and the water tank that quiets it
function concrete(ctx: CanvasRenderingContext2D) {
	for (const x of [-34, 30]) pool(ctx, x, 30, 0.9)
	flat(ctx, [[-30, 0], [30, 0], [27, -5], [-27, -5]], C.concrete)
	flat(ctx, [[-27, -5], [27, -5], [27, -4.4], [-27, -4.4]], C.concrete, 1.5)
	flat(ctx, [[-4.5, -4.4], [4.5, -4.4], [3.5, 0], [-3.5, 0]], C.black)
	ball(ctx, 40, -18, 5, C.steel)
	for (const x of [36.5, 43.5]) line(ctx, [[x, -15], [x + (x < 40 ? -1 : 1), 0]], C.tower, 0.5)
	for (const [x, h] of [[-34, 20], [30, 18]]) {
		line(ctx, [[x, 0], [x, -h]], C.tower, 0.5)
		light(ctx, x, -h, 5, C.lamp)
	}
}

// lit ground under a lamp: light, not paint, so it fades out as a scatter of warm pixels
function pool(ctx: CanvasRenderingContext2D, x: number, r: number, k: number) {
	ctx.save()
	ctx.translate(x, 0)
	ctx.scale(1, 0.3)
	const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
	g.addColorStop(0, rgb(C.lamp, 0.9, 0.45 * k))
	g.addColorStop(1, rgb(C.lamp, 0.9, 0))
	ctx.fillStyle = g
	ctx.beginPath()
	ctx.arc(0, 0, r, 0, Math.PI * 2)
	ctx.fill()
	ctx.restore()
}

function tower(ctx: CanvasRenderingContext2D, x: number, base: number) {
	const w = 7
	const h = TOWER.h
	// a lattice: two legs, rungs, and a cross in each bay
	cylinder(ctx, x, base, w, h, C.tower)
	ctx.fillStyle = rgb(C.black, 1, 0.55)
	for (let y = 0; y < h - 1; y += 4) ctx.fillRect(x - w / 2 + 0.6, base - y - 3.4, w - 1.2, 2.8)
	for (let y = 0; y < h - 1; y += 4) {
		line(ctx, [[x - w / 2 + 0.6, base - y], [x + w / 2 - 0.6, base - y - 4]], C.tower, 0.4, 0.9)
		line(ctx, [[x + w / 2 - 0.6, base - y], [x - w / 2 + 0.6, base - y - 4]], C.tower, 0.4, 0.9)
	}
	// arms out to the rocket
	for (const y of [18, 40, 60]) flat(ctx, [[x + w / 2, base - y], [x + 11, base - y], [x + 11, base - y - 1.4], [x + w / 2, base - y - 1.4]], C.steel, 0.9)
	// the lightning mast; its beacon is drawBeacon
	line(ctx, [[x, base - h], [x, base - h - 9]], C.steel, 0.4)
}
