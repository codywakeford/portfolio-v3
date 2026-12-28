// The light round a lamp. Art says where its lights are as it's drawn (`paint.light`), but a baked
// sprite is solid pixels, and light is a soft thing added over whatever's behind it. So whoever bakes
// a drawing gathers its halos, and adds them as glows each time the sprite's placed. Drawn with nobody
// gathering (the raw view, an icon), a halo is painted where it is.
import type { Rgb } from './picture'

// a halo on the canvas it was drawn on, in that canvas's pixels
export type Halo = { x: number, y: number, rx: number, ry: number, color: Rgb, k: number }

const gathering = new WeakMap<CanvasRenderingContext2D, { halos: Halo[], grain: number }>()

// grain: how many of the canvas's pixels make an art pixel
export function gather(ctx: CanvasRenderingContext2D, grain: number): Halo[] {
	const found: Halo[] = []
	gathering.set(ctx, { halos: found, grain: grain })
	return found
}

// true if it was gathered: the light needn't be painted
export function halo(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: Rgb, k: number): boolean {
	const list = gathering.get(ctx)?.halos
	if (!list) return false
	const m = ctx.getTransform()
	list.push({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, rx: r * Math.hypot(m.a, m.b), ry: r * Math.hypot(m.c, m.d), color: color, k: k })
	return true
}

// an art pixel in the units being drawn in, or 0 if nothing's being baked: a line thinner than this
// would come and go along its length
export function grain(ctx: CanvasRenderingContext2D): number {
	const baking = gathering.get(ctx)
	if (!baking) return 0
	const m = ctx.getTransform()
	return baking.grain / Math.hypot(m.a, m.b)
}
