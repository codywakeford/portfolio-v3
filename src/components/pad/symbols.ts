// The tree's icons for parts that aren't drawn on the rocket, placed a pixel at a time on one 22 by 22
// grid (0,0 at the top left). One light for all of them, up and to the left: a block has its lit top and
// left edges and its dark right and bottom ones, a ball three tones, and icon.ts draws the outline. Each
// shows what the part does before what it is, in few colours, bright where it matters.
type Hue = readonly [number, number, number]
type Pen = {
	block: (x: number, y: number, w: number, h: number, c: Hue) => void   // lit top left, dark bottom right
	flat: (x: number, y: number, w: number, h: number, c: Hue, k?: number) => void
	ball: (x: number, y: number, r: number, c: Hue) => void
	ring: (x: number, y: number, r: number, thick: number, c: Hue, from?: number, to?: number) => void
	line: (x0: number, y0: number, x1: number, y1: number, c: Hue, thick?: number) => void
}
export type Symbol = (p: Pen) => void

const RED: Hue = [226, 72, 60]
const GOLD: Hue = [245, 200, 74]
const STEEL: Hue = [168, 178, 198]
const DARK: Hue = [62, 68, 86]
const WHITE: Hue = [240, 240, 236]
const BLUE: Hue = [92, 158, 255]
const ICE: Hue = [150, 214, 255]
const GREEN: Hue = [88, 190, 112]
const ORANGE: Hue = [255, 146, 58]
const VIOLET: Hue = [170, 130, 255]
const BROWN: Hue = [158, 106, 64]
const BLACK: Hue = [34, 37, 48]

export function pen(ctx: CanvasRenderingContext2D): Pen {
	const dot = (x: number, y: number, c: Hue, k: number) => {
		ctx.fillStyle = `rgb(${c.map(v => Math.min(255, Math.round(v * k))).join(',')})`
		ctx.fillRect(x, y, 1, 1)
	}
	return {
		block(x, y, w, h, c) {
			for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) dot(x + i, y + j, c, j === 0 || i === 0 ? 1.2 : j === h - 1 || i === w - 1 ? 0.62 : 0.92)
		},
		flat(x, y, w, h, c, k = 1) {
			for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) dot(x + i, y + j, c, k)
		},
		ball(x, y, r, c) {
			for (let i = Math.floor(x - r); i <= x + r; i++) for (let j = Math.floor(y - r); j <= y + r; j++) {
				const dx = i + 0.5 - x
				const dy = j + 0.5 - y
				if (dx * dx + dy * dy > r * r) continue
				const lit = -(dx + dy) / r
				dot(i, j, c, lit > 0.55 ? 1.25 : lit > -0.45 ? 0.92 : 0.6)
			}
		},
		ring(x, y, r, thick, c, from = -Math.PI, to = Math.PI) {
			for (let i = Math.floor(x - r); i <= x + r; i++) for (let j = Math.floor(y - r); j <= y + r; j++) {
				const dx = i + 0.5 - x
				const dy = j + 0.5 - y
				const d = Math.hypot(dx, dy)
				const a = Math.atan2(dy, dx)
				if (d > r || d < r - thick || a < from || a > to) continue
				dot(i, j, c, dx + dy < -r * 0.4 ? 1.2 : dx + dy > r * 0.5 ? 0.66 : 0.95)
			}
		},
		line(x0, y0, x1, y1, c, thick = 1) {
			const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)))
			for (let i = 0; i <= n; i++) for (let u = 0; u < thick; u++) for (let v = 0; v < thick; v++) dot(Math.round(x0 + (x1 - x0) * i / n) + u, Math.round(y0 + (y1 - y0) * i / n) + v, c, u + v === 0 ? 1.12 : 0.85)
		},
	}
}

// a flame standing on its foot at (x, y), h tall: what a fuel is told by
function flame(p: Pen, x: number, y: number, h: number, out: Hue, core: Hue) {
	for (let j = 0; j < h; j++) {
		const k = j / h
		const half = Math.round(Math.sin(Math.PI * Math.min(1, 0.22 + k * 0.8)) * h * 0.3)
		p.flat(x - half, y - j - 1, half * 2 + 1, 1, out, 1 - k * 0.15)
		if (k < 0.55 && half > 1) p.flat(x - half + 2, y - j - 1, Math.max(1, half * 2 - 3), 1, core)
	}
}
// a small rocket, h tall, its foot at y
function rocket(p: Pen, x: number, y: number, h: number, c: Hue = WHITE) {
	p.block(x - 2, y - h + 3, 5, h - 3, c)
	p.flat(x - 1, y - h + 1, 3, 2, RED)
	p.flat(x, y - h, 1, 1, RED)
	p.flat(x - 3, y - 3, 1, 3, RED, 0.8)
	p.flat(x + 3, y - 3, 1, 3, RED, 0.6)
}
function coin(p: Pen, x: number, y: number, r = 3) {
	p.ball(x, y, r, GOLD)
	p.flat(Math.floor(x), Math.floor(y - 1), 1, 2, GOLD, 0.6)
}
function chip(p: Pen, c: Hue, core: Hue) {
	for (const i of [6, 9, 12, 15]) for (const [x, y, w, h] of [[i, 2, 1, 18], [2, i, 18, 1]]) p.flat(x, y, w, h, GOLD, 0.9)
	p.block(4, 4, 14, 14, c)
	p.block(8, 8, 6, 6, core)
}

export const SYMBOLS: Record<string, Symbol> = {
	// money: gold on whatever earns it
	magnet: p => {
		p.ring(8.5, 9, 7, 3.4, RED, -Math.PI, 0)
		p.block(1, 9, 4, 5, RED)
		p.block(12, 9, 4, 5, RED)
		p.block(1, 14, 4, 3, WHITE)
		p.block(12, 14, 4, 3, WHITE)
		coin(p, 17.5, 18, 3.4)
	},
	decals: p => {
		p.block(4, 1, 11, 20, STEEL)
		p.block(6, 5, 7, 7, RED)
		p.flat(8, 7, 3, 3, WHITE)
		p.flat(6, 14, 7, 1, BLUE)
		p.flat(6, 16, 5, 1, BLUE)
		coin(p, 17.5, 17.5, 3.4)
	},
	insurance: p => {
		p.block(3, 1, 13, 18, WHITE)
		for (const y of [4, 7, 10]) p.flat(5, y, y === 10 ? 5 : 9, 1, DARK)
		coin(p, 16, 16, 4.4)
	},

	// staging: what's left flying, and the gap under it
	decoupler: p => {
		rocket(p, 10, 11, 11)
		p.block(7, 15, 7, 6, STEEL)
		for (const x of [4, 16]) p.line(x, 12, x, 14, ORANGE)
		p.flat(7, 13, 7, 1, ORANGE)
	},
	'third-stage': p => {
		rocket(p, 10, 9, 9)
		p.block(7, 11, 7, 4, STEEL)
		p.block(6, 17, 9, 5, STEEL)
		p.flat(7, 10, 7, 1, ORANGE)
		p.flat(6, 16, 9, 1, ORANGE)
	},
	'hot-ring': p => {
		p.block(5, 1, 12, 5, WHITE)
		for (const x of [5, 8, 11, 14]) p.line(x, 7, x + 2, 13, STEEL)
		flame(p, 10, 14, 8, ORANGE, GOLD)
		p.block(4, 14, 14, 7, STEEL)
	},
	'moon-rig': p => {
		p.ring(11, 12, 10, 4, DARK)
		for (const [x, y] of [[4, 8], [10, 4], [16, 8], [16, 15], [10, 19], [4, 15]]) p.flat(x, y, 2, 2, GOLD)
		p.ball(11, 12, 3.4, WHITE)
	},
	restart: p => {
		p.ring(11, 11, 9.5, 2, BLUE, -2.4, 2.4)
		p.flat(2, 4, 5, 2, BLUE)
		p.flat(2, 4, 2, 5, BLUE)
		flame(p, 10, 16, 9, ICE, WHITE)
	},

	// the computer
	timer: p => {
		p.block(9, 0, 4, 3, STEEL)
		p.ball(11, 12, 9, WHITE)
		p.ring(11, 12, 9, 1.4, RED)
		p.line(11, 12, 11, 6, BLACK)
		p.line(11, 12, 15, 12, BLACK)
	},
	board: p => chip(p, GREEN, BLACK),
	'fast-board': p => {
		chip(p, BLUE, WHITE)
		p.flat(10, 9, 2, 2, GOLD)
		p.flat(9, 11, 2, 2, GOLD)
	},
	// a rocket held upright in two rings
	gyro: p => {
		p.ring(11, 11, 10.5, 1.6, STEEL)
		for (let x = 1; x < 21; x++) p.flat(x, 11 + Math.round(Math.sin(x / 21 * Math.PI) * 3), 1, 2, VIOLET)
		rocket(p, 10, 17, 13)
	},
	radar: p => {
		p.ring(9, 9, 8, 2.6, STEEL, Math.PI * 0.2, Math.PI)
		p.ring(9, 9, 8, 2.6, STEEL, -Math.PI, -Math.PI * 0.8)
		p.line(9, 9, 13, 5, WHITE)
		p.block(6, 17, 7, 4, DARK)
		p.ring(13, 6, 5, 1.3, GREEN, -1.5, 0.1)
		p.ring(13, 6, 8, 1.3, GREEN, -1.5, 0.1)
	},

	// fuel: each its own flame, over what it comes in
	powder: p => {
		p.block(4, 12, 14, 9, BROWN)
		p.block(7, 10, 8, 3, BROWN)
		p.ball(11, 17, 3, BLACK)
		flame(p, 10, 10, 9, ORANGE, GOLD)
	},
	cast: p => {
		p.block(5, 9, 12, 12, DARK)
		for (const [x, y, w, h] of [[10, 11, 2, 8], [7, 14, 8, 2]]) p.flat(x, y, w, h, ORANGE)
		flame(p, 10, 9, 8, ORANGE, GOLD)
	},
	apcp: p => {
		p.block(5, 13, 12, 8, WHITE)
		p.flat(5, 16, 12, 2, RED)
		flame(p, 10, 13, 13, GOLD, WHITE)
	},
	ethanol: p => {
		p.block(5, 11, 12, 10, [180, 200, 220])
		p.flat(7, 15, 8, 4, BLUE)
		flame(p, 10, 11, 10, BLUE, ICE)
	},
	hypergolic: p => {
		p.block(2, 12, 8, 9, GOLD)
		p.block(12, 12, 8, 9, [178, 76, 46])
		flame(p, 10, 12, 11, [214, 92, 50], GOLD)
	},
	cans: p => {
		p.block(1, 11, 7, 10, RED)
		p.flat(3, 9, 3, 2, DARK)
		p.block(10, 4, 11, 17, RED)
		p.flat(12, 1, 6, 1, DARK)
		p.flat(12, 1, 1, 3, DARK)
		p.flat(17, 1, 1, 3, DARK)
		p.line(12, 8, 18, 17, WHITE)
		p.line(18, 8, 12, 17, WHITE)
	},
	scoop: p => {
		for (let y = 0; y < 8; y++) p.flat(2 + y, 12 + y, 18 - y * 2, 1, STEEL, 1.15 - y * 0.07)
		p.block(8, 1, 7, 8, RED)
		p.line(4, 3, 4, 8, ICE)
		p.line(18, 3, 18, 8, ICE)
	},
	chill: p => {
		p.block(6, 1, 10, 20, ORANGE)
		p.flat(6, 8, 10, 12, ICE)
		p.flat(8, 10, 1, 1, WHITE)
		p.flat(12, 13, 2, 2, WHITE)
		p.flat(9, 16, 2, 1, WHITE)
		for (const y of [6, 11, 16]) for (const x of [2, 18]) p.flat(x, y, 2, 2, ICE)
	},
	battery: p => {
		p.block(8, 1, 6, 3, STEEL)
		p.block(5, 4, 12, 17, GREEN)
		p.flat(5, 4, 12, 4, DARK)
		for (const [x, y, w] of [[11, 9, 3], [10, 11, 3], [8, 13, 6], [10, 15, 3], [9, 17, 2]]) p.flat(x, y, w, 2, GOLD)
	},
	vanes: p => {
		flame(p, 10, 20, 15, ORANGE, GOLD)
		p.block(4, 1, 14, 5, STEEL)
		p.line(5, 8, 8, 14, WHITE, 2)
		p.line(15, 8, 12, 14, WHITE, 2)
	},

	// defence: blue where nothing gets through
	shield: p => {
		p.block(4, 5, 14, 5, STEEL)
		p.block(2, 9, 18, 4, STEEL)
		p.block(7, 13, 8, 8, WHITE)
		p.flat(8, 1, 1, 3, ORANGE)
		p.flat(13, 1, 1, 3, ORANGE)
	},
	springs: p => {
		p.block(3, 1, 16, 4, STEEL)
		for (const x of [5, 13]) for (let i = 0; i < 4; i++) {
			p.line(x, 6 + i * 2, x + 4, 7 + i * 2, GOLD)
		}
		p.block(3, 14, 16, 7, WHITE)
	},
	armour: p => {
		p.block(8, 1, 6, 20, WHITE)
		for (const x of [2, 14]) for (const y of [3, 12]) {
			p.block(x, y, 6, 8, STEEL)
			p.flat(x + 1, y + 1, 1, 1, WHITE)
			p.flat(x + 4, y + 6, 1, 1, DARK)
		}
	},
	reactive: p => {
		p.block(1, 2, 8, 18, STEEL)
		for (const y of [2, 8, 14]) p.block(8, y, 5, 6, ORANGE)
		for (const [x, y, u, v] of [[15, 10, 20, 10], [15, 6, 19, 2], [15, 14, 19, 18]]) p.line(x, y, u, v, GOLD, 2)
	},
	tiles: p => {
		for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) p.block(1 + i * 7 + (j % 2 ? -2 : 0) + 2, 1 + j * 5, 6, 4, j === 3 ? ORANGE : DARK)
	},
	deflector: p => {
		p.ring(11, 15, 13, 2.4, BLUE, -2.6, -0.55)
		rocket(p, 10, 21, 13)
		p.line(19, 1, 15, 5, ORANGE, 2)
	},
	turret: p => {
		p.block(3, 15, 16, 6, DARK)
		p.ball(10, 13, 5, STEEL)
		p.line(12, 11, 18, 3, STEEL, 3)
		p.flat(18, 1, 3, 3, GOLD)
	},
	bubble: p => {
		p.ring(11, 11, 10.6, 1.8, BLUE)
		p.flat(5, 5, 2, 2, WHITE)
		rocket(p, 10, 17, 12)
	},

	// what throws it on
	polish: p => {
		p.block(3, 1, 9, 20, WHITE)
		p.flat(5, 3, 2, 12, ICE)
		for (const [x, y] of [[16, 5], [18, 14]]) {
			p.flat(x, y - 3, 1, 7, GOLD)
			p.flat(x - 3, y, 7, 1, GOLD)
		}
	},
	bolts: p => {
		for (const [x, y] of [[3, 2], [12, 7], [4, 13]]) {
			p.block(x, y, 7, 5, STEEL)
			p.block(x + 2, y + 5, 3, 4, DARK)
		}
	},
	shock: p => {
		p.ball(11, 11, 4, ORANGE)
		p.ring(11, 11, 7.4, 1.4, GOLD)
		p.ring(11, 11, 10.8, 1.4, ORANGE)
	},

	// jets
	vents: p => {
		p.block(7, 1, 8, 20, WHITE)
		for (const y of [8, 12]) p.flat(7, y, 3, 2, BLACK)
		for (const [x, y] of [[4, 8], [2, 11], [1, 7]]) p.ball(x, y + 1, 2, ICE)
	},
	'cold-gas': p => {
		p.ball(11, 12, 7, STEEL)
		p.block(9, 1, 4, 4, DARK)
		p.flat(8, 10, 7, 4, BLUE)
		for (const s of [0, 19]) p.flat(s, 11, 3, 2, ICE)
	},
	rcs: p => {
		p.block(7, 7, 8, 8, WHITE)
		for (const [x, y, w, h] of [[9, 3, 4, 4], [9, 15, 4, 4], [3, 9, 4, 4], [15, 9, 4, 4]]) p.block(x, y, w, h, DARK)
		for (const [x, y, w, h] of [[10, 0, 2, 3], [10, 19, 2, 3], [0, 10, 3, 2], [19, 10, 3, 2]]) p.flat(x, y, w, h, ICE)
	},
	wheel: p => {
		p.ring(11, 11, 10, 3, STEEL)
		p.line(11, 3, 11, 19, STEEL, 2)
		p.line(3, 11, 19, 11, STEEL, 2)
		p.ball(11.5, 11.5, 3, VIOLET)
	},
	legs: p => {
		p.block(7, 1, 8, 11, STEEL)
		p.line(6, 10, 1, 18, WHITE, 2)
		p.line(15, 10, 19, 18, WHITE, 2)
		p.flat(0, 20, 6, 1, GOLD)
		p.flat(17, 20, 5, 1, GOLD)
		flame(p, 10, 17, 5, ORANGE, GOLD)
	},

	// round the pad
	workshop: p => {
		p.block(2, 10, 18, 11, BROWN)
		for (let y = 0; y < 7; y++) p.flat(10 - y - 2, 3 + y, 6 + y * 2, 1, RED, 1.1 - y * 0.05)
		p.block(8, 14, 6, 7, DARK)
		p.flat(4, 13, 2, 3, GOLD)
		p.flat(16, 13, 2, 3, GOLD)
	},
	depot: p => {
		p.block(1, 6, 9, 15, WHITE)
		p.block(12, 6, 9, 15, WHITE)
		p.flat(1, 10, 9, 2, RED)
		p.flat(12, 10, 9, 2, RED)
		p.line(5, 3, 16, 3, STEEL, 2)
		p.line(5, 3, 5, 6, STEEL)
		p.line(16, 3, 16, 6, STEEL)
	},
}
