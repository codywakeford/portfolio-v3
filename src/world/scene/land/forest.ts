// Trees: the far shore's treeline, two stands of pines, the further one paler; and the big trees by
// the pad, drawn in metres at the pad's scale and in art pixels, a tall pine in ragged boughs and a
// broadleaf in bloom. All of it is shape first: dark, with a thread of light on the side to the sun.
import { noise } from '../../random'
import { css, type Layer } from './tiles'
import { pines } from './mountains'
import type { Rgb } from '../../picture'

export type Woods = { color: Rgb, back: Rgb, seed: number, px: number, tall: number }

// a treeline along the foot, `tall` px at its highest, on a dark strip of shore
export function treeline(w: Woods): Layer {
	return (ctx, left, right) => {
		for (const [i, color] of [w.back, w.color].entries()) {
			ctx.fillStyle = css(color)
			for (let x = Math.floor(left / w.px) * w.px; x < right; x += w.px) {
				// the stands rise and fall, and open here and there down to the shore
				const stand = noise(x / 90 + i * 40, w.seed + i) * 0.7 + noise(x / 31, w.seed + 5 + i) * 0.3
				const tall = w.tall * (i ? 0.62 : 1) * Math.min(1, Math.max(0.12, (stand - 0.18) * 1.7))
				const top = Math.round((tall * 0.45 + pines(x, tall * 0.62 + 3, w.seed + i * 13)) / w.px) * w.px
				ctx.fillRect(x, -top, w.px, top + 6)
			}
		}
	}
}

export type Tree = { trunk: Rgb, leaf: Rgb, dark: Rgb, lit: Rgb, rim: Rgb, from: -1 | 1, seed: number }

// a tall pine by the pad, `tall` m, a row of art pixels at a time: boughs that spread, droop and break
// back to the trunk, over and over, each wider than the last; u: m an art pixel. Stands on y = 0
export function bigPine(ctx: CanvasRenderingContext2D, tall: number, t: Tree, u: number) {
	const rows = Math.round(tall / u)
	const trunk = Math.round(rows * 0.07)
	const boughs = Math.round(tall / 2.3)
	const put = (color: Rgb, x: number, y: number, w: number) => {
		ctx.fillStyle = css(color)
		ctx.fillRect(x * u, -(rows - y) * u, w * u, u)
	}
	for (let y = 0; y < rows; y++) {
		if (y >= rows - trunk) {
			put(t.trunk, -1, y, 2)
			continue
		}
		const f = y / (rows - trunk)
		const at = Math.pow(f, 0.85) * boughs
		const bough = Math.floor(at)
		const out = at - bough
		const spread = rows * 0.2 * Math.pow(f, 0.8) + 0.6
		const half = (side: number) => Math.max(0, Math.round(spread * (0.42 + 0.58 * out) * (0.78 + 0.4 * noise(bough * 3.1 + side * 9, t.seed)) + (noise(y * 1.7 + side * 31, t.seed + 1) - 0.5) * 1.6))
		const l = half(-1)
		const r = half(1)
		put(t.dark, -l, y, l + r + 1)
		// the needles turned to the sun, and light along the tips of the lower half of each bough
		const w = t.from > 0 ? r : l
		const inner = Math.round(w * 0.55)
		if (w > 2) put(t.leaf, t.from > 0 ? w - inner : -w, y, inner + (t.from > 0 ? 1 : 0))
		if (out > 0.5 && w > 1 && noise(y * 2.3, t.seed + 2) > 0.3) put(t.rim, t.from * w, y, 1)
	}
}

// a broadleaf by the pad, `tall` m, in art pixels like the pine: a leaning trunk under a wide crown of
// clusters, each lit towards the sun, with sky between the lowest of them
export function bigTree(ctx: CanvasRenderingContext2D, tall: number, t: Tree, u: number) {
	const rows = Math.round(tall / u)
	const put = (color: Rgb, x: number, y: number, w = 1) => {
		ctx.fillStyle = css(color)
		ctx.fillRect(x * u, -(y + 1) * u, w * u, u)
	}
	const lean = (y: number) => Math.round(Math.sin(y / rows * 3.4) * rows * 0.05)
	for (let y = 0; y < rows * 0.62; y++) put(t.trunk, lean(y) - 1, y, y < 2 ? 4 : y < rows * 0.3 ? 3 : 2)
	for (const s of [-1, 1]) for (let i = 0; i < rows * 0.24; i++) put(t.trunk, lean(rows * 0.4) + s * i, Math.round(rows * 0.4 + i * 0.75), 2)
	// clusters, the back ones first: across, up (shares of its height) and round
	const crown = [[-0.3, 0.6, 0.13], [0.32, 0.62, 0.13], [-0.16, 0.76, 0.17], [0.18, 0.78, 0.17], [0.01, 0.86, 0.14], [-0.38, 0.7, 0.1], [0.4, 0.73, 0.1], [0, 0.68, 0.16]]
	for (const [cx, cy, cr] of crown) {
		const r = cr * rows
		for (let y = -Math.ceil(r); y <= r; y++) {
			for (let x = -Math.ceil(r * 1.25); x <= r * 1.25; x++) {
				const rough = noise(x * 0.9 + cx * 90, t.seed + Math.round(y * 0.8) + 50) * 0.3
				const d = Math.hypot(x / 1.25, y) / r + rough
				if (d > 1.06) continue
				const light = (x / 1.25 * t.from * 0.6 + y * 0.8) / r + (rough - 0.15) * 0.9
				put(light > 0.62 ? t.rim : light > 0.18 ? t.lit : light > -0.35 ? t.leaf : t.dark, Math.round(cx * rows) + x, Math.round(cy * rows) + y)
			}
		}
	}
}
