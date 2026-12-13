// The Moon: the destination, up there from the first page.
import { C } from './palette'
import { rgb } from './paint'

const CRATERS: [number, number, number][] = [[-0.3, -0.25, 0.22], [0.25, 0.1, 0.16], [-0.05, 0.38, 0.12], [0.35, -0.38, 0.1], [-0.5, 0.2, 0.09], [0.05, -0.05, 0.08]]

// a full-ish moon of radius r centred at (0, -r), lit from the right
export function moon(ctx: CanvasRenderingContext2D, r: number) {
	const cy = -r
	// a faint halo in the air, behind the disc
	const halo = ctx.createRadialGradient(0, cy, r * 0.9, 0, cy, r * 2.2)
	halo.addColorStop(0, rgb(C.moon, 0.16))
	halo.addColorStop(1, rgb(C.moon, 0, 0))
	ctx.fillStyle = halo
	ctx.beginPath()
	ctx.arc(0, cy, r * 2.2, 0, Math.PI * 2)
	ctx.fill()

	const g = ctx.createRadialGradient(r * 0.35, cy - r * 0.2, r * 0.1, 0, cy, r)
	g.addColorStop(0, rgb(C.moon, 1.15))
	g.addColorStop(0.7, rgb(C.moon, 0.8))
	g.addColorStop(1, rgb(C.moon, 0.35))
	ctx.fillStyle = g
	ctx.beginPath()
	ctx.arc(0, cy, r, 0, Math.PI * 2)
	ctx.fill()
	for (const [x, y, s] of CRATERS) {
		ctx.fillStyle = rgb(C.moon, 0.45, 0.75)
		ctx.beginPath()
		ctx.arc(x * r, cy + y * r, s * r, 0, Math.PI * 2)
		ctx.fill()
	}
	// the shadowed limb
	const shade = ctx.createLinearGradient(-r, 0, r, 0)
	shade.addColorStop(0, 'rgba(0, 0, 0, 0.75)')
	shade.addColorStop(0.45, 'rgba(0, 0, 0, 0)')
	ctx.fillStyle = shade
	ctx.beginPath()
	ctx.arc(0, cy, r, 0, Math.PI * 2)
	ctx.fill()
}
