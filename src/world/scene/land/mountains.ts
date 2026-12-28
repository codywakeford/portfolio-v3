// The far land, as calm shapes: peaks set out by hand's rules rather than found in noise, low in the
// middle where the sun sits and higher to either side, so the range leads down to the pad. Each peak
// is split by one ridge winding down from its top: the side turned to the sun is lit, the other in
// shade, with a few broken spurs and, on the high ones, snow. Nothing is outlined and the tones are
// close, so it all stays back. Wooded hills are a plain shape with a ragged edge of pines.
import { Random, noise } from '../../random'
import { css, mixed, type Layer } from './tiles'
import type { Rgb } from '../../picture'

type Peak = { x: number, h: number, left: number, right: number, seed: number }

export type Range = {
	peaks: Peak[]
	foot: number      // px the land between the peaks stands
	color: Rgb        // the side in shade
	lit: Rgb          // the side turned to the sun
	snow: { line: number, lit: Rgb, shade: Rgb } | null  // px over the foot snow starts, and its colours
	below: number     // px the land goes on under the foot
	seed: number
	px: number        // CSS px an art pixel
}

const REACH = 5200    // px either side of the middle the land's set out to: past the widest screen's tiles

// peaks out to either side of a low saddle `gap` px wide: every `every` px or so, from `low` to `high`
export function peaks(o: { seed: number, gap: number, every: number, low: number, high: number }): Peak[] {
	const random = Random(o.seed)
	const list: Peak[] = []
	for (const side of [-1, 1]) {
		let x = o.gap * random.range(0.8, 1.15)
		for (let i = 0; x < REACH; i++) {
			// one great peak among lesser ones, over and over
			const great = i % 3 === 1
			const h = great ? o.high * random.range(0.82, 1) : random.range(o.low, (o.low + o.high) / 2)
			const wide = h * random.range(1.15, 1.6)
			list.push({ x: side * x, h: h, left: wide * random.range(0.85, 1.2), right: wide * random.range(0.85, 1.2), seed: o.seed + list.length * 17 })
			x += o.every * random.range(0.65, 1.25)
		}
	}
	return list
}

export function mountains(r: Range): Layer {
	const px = r.px
	const mid = mixed(r.color, r.lit, 0.5)
	// the tallest stand furthest back, so where two meet the nearer one's slope runs down over the other
	const order = [...r.peaks].sort((a, b) => b.h - a.h)
	return (ctx, left, right) => {
		for (const p of order) {
			if (p.x + p.right < left || p.x - p.left > right) continue
			const from = Math.floor(Math.max(left, p.x - p.left) / px) * px
			for (let x = from; x < Math.min(right, p.x + p.right); x += px) face(ctx, r, p, x, mid)
		}
		// rolling land at their feet
		ctx.fillStyle = css(r.color)
		for (let x = Math.floor(left / px) * px; x < right; x += px) {
			const top = Math.round(r.foot * (0.5 + 0.7 * noise(x / 120, r.seed)) / px) * px
			ctx.fillRect(x, -top, px, top + r.below)
		}
	}
}

// one column of a peak, in runs of one colour
function face(ctx: CanvasRenderingContext2D, r: Range, p: Peak, x: number, mid: Rgb) {
	const px = r.px
	const top = Math.round(side(p, x) / px) * px
	const off = x - p.x
	const sunward = p.x < 0 ? 1 : -1
	let from = 0
	let last = css(r.color)
	const flush = (to: number) => {
		ctx.fillStyle = last
		ctx.fillRect(x, -top + from, px, to - from)
	}
	for (let d = 0; d < top; d += px) {
		// how far down from the summit this is: the ridge winds wider the lower it gets
		const down = p.h - top + d
		const wind = (noise(down / 30, p.seed) - 0.5) * Math.min(80, down * 0.8) + (noise(down / 8, p.seed + 1) - 0.5) * Math.min(12, down * 0.3)
		const lit = (off - wind) * sunward > 0
		// spurs: slivers running down and outward on both faces, breaking up as they go
		const along = off - Math.sign(off - wind) * down * 0.6
		const spur = noise(along / 13, p.seed + 2) + (noise(down / 21, p.seed + 3) - 0.5) * 0.45
		const sliver = down > p.h * 0.12 && down < p.h * 0.8 && (lit ? spur < 0.27 : spur > 0.8)
		// snow lies along the spurs too, so its edge runs down the slope and not in fringes
		const snowy = r.snow !== null && p.h - down > r.snow.line + (noise(along / 24, p.seed + 4) - 0.5) * 90 + (noise(along / 9, p.seed + 5) - 0.5) * 22
		const color = css(snowy && r.snow ? lit !== sliver ? r.snow.lit : r.snow.shade : sliver ? mid : lit ? r.lit : r.color)
		if (color === last) continue
		flush(d)
		from = d
		last = color
	}
	flush(top + r.below)
}

// how high a peak stands at x: a steep top easing out to its foot, its edge roughened
function side(p: Peak, x: number) {
	const f = Math.abs(x - p.x) / (x < p.x ? p.left : p.right)
	if (f >= 1) return 0
	const rough = (noise(x / 23, p.seed + 6) - 0.5) * 0.13 + (noise(x / 8, p.seed + 7) - 0.5) * 0.05
	return p.h * ((1 - f) * (1 - f * 0.32) + rough * Math.min(1, f * 5) * (1 - f))
}

export type Hills = { color: Rgb, back: Rgb, height: (x: number) => number, teeth: number, below: number, seed: number, px: number }

// two wooded hills, one behind the other, each a plain shape whose edge is the tops of its pines
export function hills(h: Hills): Layer {
	return (ctx, left, right) => {
		for (const [i, color] of [h.back, h.color].entries()) {
			const body = (x: number) => h.height(x + i * 911) * (i ? 0.62 : 1)
			ctx.fillStyle = css(color)
			for (let x = Math.floor(left / h.px) * h.px; x < right; x += h.px) {
				const top = Math.round((body(x) + pines(x, h.teeth, h.seed + i * 31)) / h.px) * h.px
				ctx.fillRect(x, -top, h.px, top + h.below)
			}
		}
	}
}

// the tops of a stand of pines at x, up to `tall` px: points of uneven height, closer than they're tall
export function pines(x: number, tall: number, seed: number) {
	const wide = tall * 0.62
	let top = 0
	const at = Math.floor(x / wide)
	for (const i of [at - 1, at, at + 1]) {
		const mid = (i + 0.5 + (noise(i * 3.7, seed) - 0.5) * 0.7) * wide
		const h = tall * (0.35 + 0.65 * noise(i * 5.3, seed + 1))
		top = Math.max(top, h - Math.abs(x - mid) * 2.1)
	}
	return top
}
