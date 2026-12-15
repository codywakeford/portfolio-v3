// The tree's symbols for parts that aren't drawn on the rocket: gadgets, fuels, staging and what's
// built round the pad. Each is drawn in a 10 by 10 box standing on the icon's floor (x from -5 to 5,
// y from -10 to 0), at art-pixel scale, then snapped to pixels by the icon (icon.ts). Simple shapes
// until each has its art: what matters now is telling them apart at a glance.
import { C } from '../../world/art/palette'
import { rgb } from '../../world/art/paint'
import type { Rgb } from '../../world/levels'

type Draw = (ctx: CanvasRenderingContext2D) => void

export const SYMBOLS: Record<string, Draw> = {
	// economy
	magnet: ctx => {
		arc(ctx, C.cap, 0, -5, 3.4, 0, Math.PI, 2.4)
		box(ctx, C.tin, -4.6, -9.4, 2.4, 2.6)
		box(ctx, C.tin, 2.2, -9.4, 2.4, 2.6)
	},
	decals: ctx => {
		box(ctx, C.hull, -4, -9, 8, 8)
		box(ctx, C.cap, -3, -8, 6, 2)
		box(ctx, C.gold, -3, -5, 4, 2)
		box(ctx, C.accent, -3, -2.6, 5, 1)
	},
	salvage: ctx => {
		box(ctx, C.steel, -4.5, -4, 5, 4)
		box(ctx, C.dark, 0.5, -6, 4, 6)
		box(ctx, C.gold, -1.5, -9, 3, 3)
	},
	cargo: ctx => {
		box(ctx, C.crate, -4.5, -8, 9, 8)
		box(ctx, C.timber, -4.5, -4.5, 9, 1)
		box(ctx, C.timber, -0.5, -8, 1, 8)
	},
	insurance: ctx => {
		box(ctx, C.enamel, -3.5, -10, 7, 9)
		for (const y of [-8, -6, -4]) box(ctx, C.dark, -2.5, y, 5, 0.8)
		box(ctx, C.cap, 0.5, -2.6, 2, 1.6)
	},

	// staging: stages stacked with a gap where they part
	decoupler: ctx => stages(ctx, 2),
	'third-stage': ctx => stages(ctx, 3),
	// three stages and a hand on the switch
	'moon-rig': ctx => {
		stages(ctx, 3)
		box(ctx, C.gold, 2.6, -6, 2.4, 2.4)
	},
	pairs: ctx => {
		for (const x of [-4.5, -2, 1.5, 4]) box(ctx, x === -2 || x === 1.5 ? C.hull : C.can, x - 0.6, -9, 1.2, 9)
	},
	kick: ctx => {
		box(ctx, C.can, -4.5, -6, 2, 6)
		box(ctx, C.can, 2.5, -6, 2, 6)
		arrow(ctx, C.hazard, 0, -1, -9)
	},

	// the computer
	timer: ctx => {
		ring(ctx, C.enamel, 0, -5, 4.2, 1.6)
		box(ctx, C.black, -0.4, -7.6, 0.8, 2.8)
		box(ctx, C.black, -0.4, -5.2, 2.4, 0.8)
	},
	board: ctx => chip(ctx, [0.2, 0.55, 0.3], 1),
	'fast-board': ctx => chip(ctx, [0.15, 0.35, 0.6], 2),
	gyro: ctx => {
		ring(ctx, C.steel, 0, -5, 4.4, 1.2)
		ring(ctx, C.accent, 0, -5, 2.2, 1.2)
		box(ctx, C.hull, -0.6, -10, 1.2, 10)
	},
	autopilot: ctx => {
		chip(ctx, [0.15, 0.35, 0.6], 2)
		box(ctx, C.ion, -1, -6, 2, 2)
	},
	// a dish, and the arc of what it hears
	radar: ctx => {
		arc(ctx, C.tin, -1, -3, 5, Math.PI * 0.75, Math.PI * 1.75, 1.6)
		box(ctx, C.tin, -1.6, -3.6, 1.6, 4.6)
		arc(ctx, C.accent, -1, -3, 8.5, Math.PI * 1.55, Math.PI * 1.95, 1.2)
	},

	// fuel
	powder: ctx => sack(ctx, C.dark),
	cast: ctx => {
		box(ctx, C.brick, -3.5, -10, 7, 10)
		box(ctx, C.black, -1, -10, 2, 10)
	},
	apcp: ctx => {
		box(ctx, C.solid, -3.5, -10, 7, 10)
		star(ctx, C.black, 0, -5)
	},
	ethanol: ctx => {
		box(ctx, C.ion, -3, -7, 6, 7)
		box(ctx, C.tin, -1, -10, 2, 3)
		box(ctx, C.hull, -2, -5, 4, 2)
	},
	// two bottles that light on touching: one fuel, one acid, red-brown
	hypergolic: ctx => {
		box(ctx, C.hazard, -4.5, -8, 4, 8)
		box(ctx, [0.62, 0.28, 0.16], 0.5, -8, 4, 8)
		box(ctx, C.tin, -3.5, -10, 2, 2)
		box(ctx, C.tin, 1.5, -10, 2, 2)
	},
	// a pale blue sphere, methane's tank, with its flame's blue under it
	methane: ctx => {
		box(ctx, C.hull, -3.5, -10, 7, 7)
		box(ctx, C.hull, -4.5, -9, 9, 5)
		box(ctx, [0.45, 0.38, 1], -2, -2.6, 4, 2.6)
	},
	cans: ctx => {
		box(ctx, C.can, -4.5, -8, 6, 8)
		box(ctx, C.can, 2, -10, 2.5, 10)
		box(ctx, C.hazard, -3.5, -6, 4, 1)
	},
	scoop: ctx => {
		arc(ctx, C.tin, 0, -6, 4, 0, Math.PI, 2)
		box(ctx, C.can, -1.5, -10, 3, 3.5)
	},

	// defence
	shield: ctx => ring(ctx, C.accent, 0, -5, 4.2, 1.6),
	springs: ctx => {
		box(ctx, C.steel, -4.5, -10, 9, 2)
		for (let y = -7.5; y < 0; y += 2) box(ctx, C.tin, y % 4 === -1.5 ? -3 : -1, y, 4, 1)
	},
	deflector: ctx => arc(ctx, C.ion, 0, 0, 6, Math.PI * 1.1, Math.PI * 1.9, 2),
	turret: ctx => {
		box(ctx, C.steel, -4, -4, 8, 4)
		box(ctx, C.dark, -2.5, -6.5, 5, 2.5)
		box(ctx, C.dark, -0.6, -10, 1.2, 4)
	},
	bubble: ctx => {
		ring(ctx, C.ion, 0, -5, 4.6, 1)
		ring(ctx, C.accent, 0, -5, 3, 0.8)
	},
	// a plate with its rivets
	armour: ctx => plate(ctx, C.tin),
	reactive: ctx => {
		plate(ctx, C.dark)
		box(ctx, C.hazard, -1.2, -6.2, 2.4, 2.4)
	},
	tiles: ctx => {
		for (let y = -9; y < 0; y += 3) for (let x = -4.5; x < 4.5; x += 3) box(ctx, C.black, x + (y % 2 ? 0 : 0.6), y, 2.4, 2.4)
	},
	plating: ctx => plate(ctx, C.steel),
	repair: ctx => {
		box(ctx, C.tin, -0.8, -8, 1.6, 8)
		ring(ctx, C.tin, 0, -8.5, 2, 1.4)
	},

	// manoeuvring
	vents: ctx => {
		box(ctx, C.tin, -1.5, -10, 3, 10)
		for (const y of [-8, -5, -2]) box(ctx, C.hull, 2, y, 2.5, 0.8)
	},
	'cold-gas': ctx => {
		box(ctx, C.enamel, -2, -10, 4, 10)
		box(ctx, C.hull, 2.5, -6, 2.5, 1)
		box(ctx, C.hull, -5, -6, 2.5, 1)
	},
	rcs: ctx => {
		box(ctx, C.dark, -2, -7, 4, 4)
		for (const [x, y] of [[-4, -5.5], [2, -5.5], [-0.5, -9], [-0.5, -3]]) box(ctx, C.hull, x, y, 2, 1)
	},
	// paddles in a flame
	vanes: ctx => {
		box(ctx, C.flame, -1.5, -7, 3, 6)
		box(ctx, C.steel, -4, -9, 1.6, 7)
		box(ctx, C.steel, 2.4, -9, 1.6, 7)
	},
	wheel: ctx => {
		ring(ctx, C.steel, 0, -5, 4.4, 1.6)
		box(ctx, C.steel, -4.4, -5.4, 8.8, 0.8)
		box(ctx, C.steel, -0.4, -9.4, 0.8, 8.8)
	},

	// round the pad
	workshop: ctx => house(ctx, C.timber, C.dark),
	depot: ctx => {
		box(ctx, C.enamel, -4.5, -7, 6, 7)
		box(ctx, C.enamel, 2, -5, 2.5, 5)
		box(ctx, C.cap, -4.5, -5, 6, 1)
	},
	trench: ctx => {
		box(ctx, C.concrete, -5, -4, 10, 4)
		box(ctx, C.black, -1.5, -4, 3, 4)
		box(ctx, C.flame, 1.5, -2.5, 3.5, 1.4)
	},
	comms: ctx => {
		arc(ctx, C.enamel, 0, -6, 4, Math.PI * 0.1, Math.PI * 0.9, 1.6)
		box(ctx, C.steel, -0.6, -6, 1.2, 6)
		box(ctx, C.beacon, -0.6, -9.6, 1.2, 1.2)
	},
}

function box(ctx: CanvasRenderingContext2D, c: Rgb, x: number, y: number, w: number, h: number) {
	ctx.fillStyle = rgb(c)
	ctx.fillRect(x, y, w, h)
}

function ring(ctx: CanvasRenderingContext2D, c: Rgb, x: number, y: number, r: number, width: number) {
	arc(ctx, c, x, y, r, 0, Math.PI * 2, width)
}

function arc(ctx: CanvasRenderingContext2D, c: Rgb, x: number, y: number, r: number, from: number, to: number, width: number) {
	ctx.strokeStyle = rgb(c)
	ctx.lineWidth = width
	ctx.beginPath()
	ctx.arc(x, y, r, from, to)
	ctx.stroke()
}

function stages(ctx: CanvasRenderingContext2D, n: number) {
	const h = 10 / n
	for (let i = 0; i < n; i++) box(ctx, i === n - 1 ? C.accent : C.tin, -2.2, -(i + 1) * h + 0.5, 4.4, h - 1.1)
}

// a circuit board: a green or blue square, its chip, and pins down each side
function chip(ctx: CanvasRenderingContext2D, board: Rgb, chips: number) {
	box(ctx, board, -4.5, -9, 9, 8)
	for (let i = 0; i < chips; i++) box(ctx, C.black, -3 + i * 3.4, -7, 2.6, 2.6)
	for (const y of [-8, -6, -4, -2.5]) {
		box(ctx, C.gold, -5, y, 0.8, 0.6)
		box(ctx, C.gold, 4.2, y, 0.8, 0.6)
	}
}

function plate(ctx: CanvasRenderingContext2D, c: Rgb) {
	box(ctx, c, -4.6, -10, 9.2, 9.6)
	for (const [x, y] of [[-3.4, -8.8], [2.2, -8.8], [-3.4, -2.6], [2.2, -2.6]]) box(ctx, C.cap, x, y, 1.2, 1.2)
}

function sack(ctx: CanvasRenderingContext2D, c: Rgb) {
	box(ctx, C.tape, -3.5, -8, 7, 8)
	box(ctx, C.tape, -1.5, -10, 3, 2)
	box(ctx, c, -2, -5, 4, 3)
}

function star(ctx: CanvasRenderingContext2D, c: Rgb, x: number, y: number) {
	box(ctx, c, x - 0.7, y - 3, 1.4, 6)
	box(ctx, c, x - 3, y - 0.7, 6, 1.4)
}

function arrow(ctx: CanvasRenderingContext2D, c: Rgb, x: number, from: number, to: number) {
	box(ctx, c, x - 0.6, to + 2, 1.2, from - to - 2)
	box(ctx, c, x - 2, to + 1.5, 4, 1)
	box(ctx, c, x - 1, to, 2, 1.5)
}

function house(ctx: CanvasRenderingContext2D, wall: Rgb, roof: Rgb) {
	box(ctx, wall, -4.5, -6, 9, 6)
	box(ctx, roof, -5, -7.5, 10, 1.5)
	box(ctx, roof, -3, -9, 6, 1.5)
	box(ctx, C.lamp, -1, -4, 2, 4)
}
