// What every layer of the land is drawn with: tiles a window wide on a shared grid, so a layer three
// windows across bakes as a few sprites that meet without a seam, only the ones on screen drawn; and
// the colour arithmetic the painters share.
import type { Picture, Rgb } from '../../picture'

export type Layer = (ctx: CanvasRenderingContext2D, left: number, right: number) => void

// a layer whose land reaches `rise` px over its foot at y and `below` px under it, centred at x =
// centre; each tile drawn with x from the layer's middle, y up from its foot (negative)
export function tiles(p: Picture, key: string, view: { w: number, h: number }, at: { centre: number, foot: number, rise: number, below: number }, draw: Layer) {
	const { w, h } = view
	if (at.foot - at.rise > h || at.foot + at.below < 0) return
	for (const i of [-1, 0, 1]) {
		const left = Math.floor((i * w - w / 2 - 8) / 6) * 6
		const right = left + w + 18
		if (at.centre + right < 0 || at.centre + left > w) continue
		p.sprite(`${key}:${w}:${h}:${i}`, { w: right - left, h: at.rise + at.below, x: -left, y: at.rise, kind: 'land' }, ctx => draw(ctx, left, right), at.centre, at.foot)
	}
}

export const mixed = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
export const times = (a: Rgb, b: Rgb): Rgb => [a[0] * b[0], a[1] * b[1], a[2] * b[2]]
export const scaled = (a: Rgb, k: number): Rgb => [a[0] * k, a[1] * k, a[2] * k]
export const css = (c: Rgb, a = 1) => `rgba(${Math.round(Math.min(1, c[0]) * 255)}, ${Math.round(Math.min(1, c[1]) * 255)}, ${Math.round(Math.min(1, c[2]) * 255)}, ${a})`

// the layer faded into the fog: by `top` at its highest, `foot` at its foot; and under its foot one
// colour, `under`, so the rect that carries it on further down (`skirt`) meets it without a seam
export function fog(ctx: CanvasRenderingContext2D, left: number, right: number, rise: number, below: number, color: Rgb, top: number, foot: number, under: Rgb) {
	ctx.save()
	ctx.globalCompositeOperation = 'source-atop'
	const g = ctx.createLinearGradient(0, -rise, 0, 0)
	g.addColorStop(0, css(color, top))
	g.addColorStop(0.55, css(color, top + (foot - top) * 0.3))
	g.addColorStop(1, css(color, foot))
	ctx.fillStyle = g
	ctx.fillRect(left, -rise, right - left, rise)
	ctx.globalCompositeOperation = 'source-over'
	ctx.fillStyle = css(under)
	ctx.fillRect(left, 0, right - left, below)
	ctx.restore()
}

// a layer's land on down from its baked skirt to `to`: where it would show between it and the nearer
// layers as they part, and never over the water
export function skirt(p: Picture, view: { w: number }, from: number, to: number, color: Rgb) {
	if (to > from) p.rect(0, from, view.w, to - from, color)
}
