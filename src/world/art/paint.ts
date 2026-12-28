// The few ways the art is painted. Everything is in metres, origin at the base, y up negative.
// Shading matters more than outline: the renderer cuts it into bands, so a lit cylinder becomes a
// bright stripe left of centre stepping down to dark edges, which is what makes it read as round.
// Anything translucent (light, halos, pools) becomes a dither of full-colour pixels.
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
	ctx.lineWidth = width
	ctx.lineCap = 'round'
	ctx.lineJoin = 'round'
	ctx.beginPath()
	points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
	ctx.stroke()
}

// a light: a bright core in a soft halo, which the renderer turns into a glowing knot of glyphs.
// k is how strong it is: it thins the halo, never darkens it, since the bake makes faint art a dither
// of full-colour pixels, and a darkened halo would come out as a ring of dark ones
export function light(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: Rgb, k = 1) {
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
