// The foreground: what stands between you and the lake at the screen's bottom corners, nearer than
// the pad, so on a launch it slides away fastest. Dark shapes with the light on their sunward edges:
// rocks in the water with grass, a low bush and reeds on them. In px, standing in the water.
import { noise } from '../../random'
import { css, mixed } from './tiles'
import type { Rgb } from '../../picture'

export type Near = { dark: Rgb, rock: Rgb, grass: Rgb, rim: Rgb, from: -1 | 1, seed: number }

export const CORNERS = { left: { w: 300, h: 150 }, right: { w: 260, h: 150 } }

// the left corner, its right edge at x = 0, standing on y = 0
export function leftCorner(ctx: CanvasRenderingContext2D, n: Near) {
	rocks(ctx, [[-230, -20, 80, 50], [-150, -14, 64, 36], [-80, -6, 46, 22]], n)
	blob(ctx, -250, -64, 36, n)
	blob(ctx, -205, -52, 26, n)
	blades(ctx, -270, -40, 150, n)
	reeds(ctx, -120, 10, n)
}

// the right corner, its left edge at x = 0, standing on y = 0
export function rightCorner(ctx: CanvasRenderingContext2D, n: Near) {
	rocks(ctx, [[60, -8, 50, 26], [150, -16, 76, 42], [225, -10, 50, 28]], n)
	blob(ctx, 190, -60, 34, n)
	blob(ctx, 220, -48, 28, n)
	blades(ctx, 20, 120, 110, n)
	reeds(ctx, 30, 12, n)
}

// reeds standing in the water from x, `count` of them
function reeds(ctx: CanvasRenderingContext2D, x0: number, count: number, n: Near) {
	ctx.strokeStyle = css(n.dark)
	ctx.lineWidth = 2
	for (let i = 0; i < count; i++) {
		const x = x0 + i * 8 + noise(i, n.seed) * 6
		const tall = 40 + noise(i * 3 + x0, n.seed + 1) * 70
		ctx.beginPath()
		ctx.moveTo(x, 4)
		ctx.quadraticCurveTo(x, -tall * 0.6, x - 6 + noise(i * 5, n.seed + 2) * 12, -tall)
		ctx.stroke()
	}
}

function rocks(ctx: CanvasRenderingContext2D, list: number[][], n: Near) {
	for (const [x, y, w, h] of list) {
		ctx.fillStyle = css(n.dark)
		ctx.beginPath()
		ctx.ellipse(x, y, w / 2, h / 2 + 6, 0, Math.PI, 0)
		ctx.lineTo(x + w / 2, 8)
		ctx.lineTo(x - w / 2, 8)
		ctx.fill()
		ctx.fillStyle = css(n.rock)
		ctx.beginPath()
		ctx.ellipse(x + n.from * w * 0.12, y - h * 0.12, w * 0.32, h * 0.3, 0, 0, Math.PI * 2)
		ctx.fill()
		ctx.fillStyle = css(mixed(n.rock, n.rim, 0.6))
		ctx.fillRect(x + n.from * w * 0.28 - 4, y - h * 0.48, 8, 2)
	}
}

// a mass of leaves: a dark body, a lighter middle, its sunward edge lit
function blob(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, n: Near) {
	for (const [dx, dy, k, color] of [[0, 0, 1, n.dark], [n.from * 0.18, -0.18, 0.7, mixed(n.dark, n.grass, 0.35)], [n.from * 0.45, -0.42, 0.3, mixed(n.grass, n.rim, 0.35)]] as const) {
		ctx.fillStyle = css(color)
		for (let i = 0; i < 5; i++) {
			const a = i / 5 * Math.PI * 2
			ctx.beginPath()
			ctx.arc(x + dx * r + Math.cos(a) * r * 0.45, y + dy * r + Math.sin(a) * r * 0.3, r * k * 0.62, 0, Math.PI * 2)
			ctx.fill()
		}
	}
}

// grass along a run of the corner, from x for `long` px, over y
function blades(ctx: CanvasRenderingContext2D, x0: number, y: number, long: number, n: Near) {
	ctx.lineWidth = 2
	for (let x = x0; x < x0 + long; x += 3) {
		const tall = 8 + noise(x * 0.4, n.seed + 5) * 22
		ctx.strokeStyle = css(noise(x * 0.9, n.seed + 6) > 0.75 ? mixed(n.grass, n.rim, 0.5) : mixed(n.dark, n.grass, 0.4))
		ctx.beginPath()
		ctx.moveTo(x, y + 6)
		ctx.lineTo(x + (noise(x, n.seed + 7) - 0.5) * 8, y - tall)
		ctx.stroke()
	}
}
