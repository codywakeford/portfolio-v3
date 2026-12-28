// The Moon: the destination, up there from the first page, and closer every time you look. Its craters
// come in as it's drawn bigger: a small one shows its seas, one that fills the screen its rims and rays.
import { C } from './palette'
import { line, rgb } from './paint'
import { Random } from '../random'
import type { Rgb } from '../levels'

const SEA: Rgb = [0.42, 0.41, 0.42]
// the seas, as shares of its radius from its middle: where, and how wide and tall
const SEAS = [[-0.34, -0.3, 0.3, 0.22], [-0.06, -0.16, 0.2, 0.16], [0.3, -0.12, 0.16, 0.2], [-0.42, 0.08, 0.24, 0.3], [-0.12, 0.3, 0.18, 0.12], [0.5, -0.32, 0.1, 0.13]]
const CRATERS = 90
const DETAIL = 1.4   // px: a crater smaller than this isn't drawn

// a full-ish Moon of radius r centred at (0, -r), lit from the right
export function moon(ctx: CanvasRenderingContext2D, r: number) {
	const cy = -r
	// its halo in the air isn't painted here: the sky adds it as light (Picture.glow), which only brightens
	ctx.save()
	ctx.beginPath()
	ctx.arc(0, cy, r, 0, Math.PI * 2)
	ctx.clip()
	ctx.fillStyle = rgb(C.moon, 0.98)
	ctx.fillRect(-r, cy - r, r * 2, r * 2)
	for (const [x, y, w, h] of SEAS) {
		for (const [k, a] of [[1.15, 0.45], [0.9, 0.8]]) {
			ctx.fillStyle = rgb(SEA, 1, a)
			ctx.beginPath()
			ctx.ellipse(x * r, cy + y * r, w * r * k, h * r * k, x * 2, 0, Math.PI * 2)
			ctx.fill()
		}
	}
	const random = Random(11)
	for (let i = 0; i < CRATERS; i++) {
		const a = random.range(0, Math.PI * 2)
		const out = Math.sqrt(random.next()) * 0.94
		const size = (0.012 + random.next() ** 3 * 0.09) * r
		const rays = random.next() < 0.06
		if (size < DETAIL) continue
		const x = Math.cos(a) * out * r
		const y = cy + Math.sin(a) * out * r
		// flattened towards the edge, as a hole in a ball is
		const flat = Math.sqrt(1 - out * out * 0.8)
		ctx.save()
		ctx.translate(x, y)
		if (rays) for (let k = 0; k < 9; k++) line(ctx, [[0, 0], [Math.cos(k * 0.7) * size * 4, Math.sin(k * 0.7) * size * 4]], C.moon, size * 0.18, 1.12)
		ctx.rotate(a)
		ctx.scale(flat, 1)
		ctx.rotate(-a)
		// the far wall lit, the near one in its own shadow
		disc(ctx, size * 0.1, 0, size, rgb(C.moon, 1.14))
		disc(ctx, -size * 0.08, 0, size * 0.9, rgb(C.moon, 0.62))
		disc(ctx, size * 0.12, 0, size * 0.74, rgb(C.moon, 0.8))
		ctx.restore()
	}
	// the shadowed limb, and the ball's own roundness
	const shade = ctx.createRadialGradient(r * 0.42, cy - r * 0.28, r * 0.2, r * 0.2, cy - r * 0.1, r * 1.28)
	shade.addColorStop(0, 'rgba(6, 7, 14, 0)')
	shade.addColorStop(0.55, 'rgba(6, 7, 14, 0.12)')
	shade.addColorStop(0.85, 'rgba(6, 7, 14, 0.66)')
	shade.addColorStop(1, 'rgba(6, 7, 14, 0.9)')
	ctx.fillStyle = shade
	ctx.fillRect(-r, cy - r, r * 2, r * 2)
	ctx.restore()
}

// what lands there: foil below, a pressed-metal cabin above, on four splayed legs. Stands on y = 0
export function lander(ctx: CanvasRenderingContext2D) {
	for (const s of [-1, 1]) {
		line(ctx, [[s * 2.6, -4.6], [s * 5.2, -0.3]], C.gold, 0.6, s > 0 ? 1 : 0.6)
		line(ctx, [[s * 2.2, -2.8], [s * 4.6, -1.4]], C.steel, 0.4)
		line(ctx, [[s * 4.3, -0.2], [s * 6.1, -0.2]], C.steel, 0.6)
	}
	const box = (points: [number, number][], c: Rgb, k: number) => {
		ctx.fillStyle = rgb(c, k)
		ctx.beginPath()
		points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
		ctx.fill()
	}
	box([[-1.1, -2.4], [1.1, -2.4], [1.7, -0.9], [-1.7, -0.9]], C.dark, 1)
	box([[-3.4, -5.4], [3.4, -5.4], [3.4, -2.4], [-3.4, -2.4]], C.gold, 0.62)
	box([[-0.4, -5.4], [3.4, -5.4], [3.4, -2.4], [-0.4, -2.4]], C.gold, 1)
	box([[-2.6, -5.4], [2.6, -5.4], [3, -7.4], [1.7, -9.6], [-1.7, -9.6], [-3, -7.4]], C.steel, 0.7)
	box([[0.3, -5.4], [2.6, -5.4], [3, -7.4], [1.7, -9.6], [0.3, -9.6]], C.hull, 1)
	box([[0.8, -7.2], [2, -7.2], [1.6, -8.6], [0.8, -8.6]], C.black, 1)
	line(ctx, [[-1.6, -9.6], [-2.4, -11.6]], C.tin, 0.4)
	line(ctx, [[-3.1, -11.8], [-1.7, -11.2]], C.tin, 0.5)
}

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
	ctx.fillStyle = color
	ctx.beginPath()
	ctx.arc(x, y, r, 0, Math.PI * 2)
	ctx.fill()
}
