// The few ways the art is painted. Everything is in metres, origin at the base, y up negative.
// Shading matters more than outline: the renderer cuts it into bands, so a lit cylinder becomes a
// bright stripe left of centre stepping down to dark edges, which is what makes it read as round.
// Light isn't painted: it's gathered as halos and added over the scene.
import { grain, halo } from '../halo'
import type { Rgb } from '../levels'

export function rgb(c: Rgb, k = 1, a = 1) {
	const f = (v: number) => Math.round(Math.min(1, Math.max(0, v * k)) * 255)
	return `rgba(${f(c[0])}, ${f(c[1])}, ${f(c[2])}, ${a})`
}

// a round body seen side-on: dark edges, a highlight left of centre
export function cylinder(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: Rgb) {
	const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0)
	g.addColorStop(0, rgb(c, 0.32))
	g.addColorStop(0.34, rgb(c, 1.05))
	g.addColorStop(0.62, rgb(c, 0.78))
	g.addColorStop(1, rgb(c, 0.22))
	ctx.fillStyle = g
	ctx.fillRect(x - w / 2, y - h, w, h)
}

export const shade = (c: Rgb, k: number): Rgb => [c[0] * k, c[1] * k, c[2] * k]

// a band round a body: a stripe shaded the same way
export function band(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: Rgb) {
	cylinder(ctx, x, y, w, h, c)
}

// a shape from points, shaded across its width like a cylinder
export function solid(ctx: CanvasRenderingContext2D, points: [number, number][], c: Rgb, span?: [number, number]) {
	const xs = points.map(p => p[0])
	const [lo, hi] = span ?? [Math.min(...xs), Math.max(...xs)]
	const g = ctx.createLinearGradient(lo, 0, hi, 0)
	g.addColorStop(0, rgb(c, 0.3))
	g.addColorStop(0.36, rgb(c, 1))
	g.addColorStop(1, rgb(c, 0.22))
	ctx.fillStyle = g
	path(ctx, points)
	ctx.fill()
}

export function flat(ctx: CanvasRenderingContext2D, points: [number, number][], c: Rgb, k = 1) {
	ctx.fillStyle = rgb(c, k)
	path(ctx, points)
	ctx.fill()
}

export function line(ctx: CanvasRenderingContext2D, points: [number, number][], c: Rgb, width: number, k = 1) {
	ctx.strokeStyle = rgb(c, k)
	ctx.lineWidth = Math.max(width, grain(ctx) * 0.9)
	ctx.lineCap = 'round'
	ctx.lineJoin = 'round'
	ctx.beginPath()
	points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
	ctx.stroke()
}

// a light: a small bright core, and a halo round it (halo.ts), which is light and not paint. k is how
// strong it is
export function light(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: Rgb, k = 1) {
	pool(ctx, x, y, r, c, k * 0.5)
	const core = r * 0.22
	ctx.fillStyle = rgb([c[0] * 0.5 + 0.5, c[1] * 0.5 + 0.5, c[2] * 0.5 + 0.5], 1, Math.min(1, 0.45 + k))
	ctx.beginPath()
	ctx.arc(x, y, core, 0, Math.PI * 2)
	ctx.fill()
}

// light with no lamp in it: what a lamp throws on the ground. Squash it with the canvas's own scale
export function pool(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: Rgb, k = 1) {
	if (halo(ctx, x, y, r, c, k)) return
	const g = ctx.createRadialGradient(x, y, 0, x, y, r)
	g.addColorStop(0, rgb(c, 1.4, Math.min(1, k)))
	g.addColorStop(0.25, rgb(c, 1, 0.8 * Math.min(1, k)))
	g.addColorStop(1, rgb(c, 1, 0))
	ctx.fillStyle = g
	ctx.beginPath()
	ctx.arc(x, y, r, 0, Math.PI * 2)
	ctx.fill()
}

export function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: Rgb) {
	const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r)
	g.addColorStop(0, rgb(c, 1.1))
	g.addColorStop(0.7, rgb(c, 0.6))
	g.addColorStop(1, rgb(c, 0.2))
	ctx.fillStyle = g
	ctx.beginPath()
	ctx.arc(x, y, r, 0, Math.PI * 2)
	ctx.fill()
}

function path(ctx: CanvasRenderingContext2D, points: [number, number][]) {
	ctx.beginPath()
	points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
	ctx.closePath()
}
