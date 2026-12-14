// Mountains as a pixel artist paints them: a few ridges, one in front of another, their faces cut
// into facets lit by which way they turn to the light (sunward warm, the rest in the theme's shade),
// in three crisp tones, a bright rim along a lit crest, and snow on the high ones that breaks up into
// gullies as it comes down. Forested hills wear a canopy of crowns instead.
import { noise } from '../../random'
import { css, mixed, type Layer } from './tiles'
import type { Rgb } from '../../picture'

export type Range = {
	height: (x: number) => number  // px over the foot at x
	color: Rgb                     // the rock, lit flat
	lit: Rgb                       // a face turned to the light
	shade: Rgb                     // one turned away
	rim: Rgb                       // a lit crest
	snow: { line: number, lit: Rgb, shade: Rgb } | null  // px over the foot snow starts, and its colours
	from: -1 | 1                   // the light's side
	ridges: number                 // how many, back to front, each lower and nearer
	below: number                  // px the land goes on under the foot
	seed: number
	px: number                     // CSS px an art pixel
}

export function mountains(r: Range): Layer {
	return (ctx, left, right) => {
		for (let i = 0; i < r.ridges; i++) {
			// further back, higher and fainter; further forward, lower, darker, rougher
			const low = 1 - i * 0.22
			const near = i / Math.max(1, r.ridges - 1)
			const height = (x: number) => r.height(x + i * 173) * low * (0.82 + 0.36 * noise(x / 140 + i * 7, r.seed + i))
			ridge(ctx, left, right, height, { ...r, color: mixed(r.color, r.shade, near * 0.35) }, i)
		}
	}
}

// one ridge, column by column. Down a column, each pixel takes the light of the crest its spur runs
// down from: spurs run downhill and outward, so the light drags diagonally down the faces into
// facets. Light is cut into three tones, crisp, as a pixel artist would pick them
const SPUR = 0.85      // px a spur runs sideways for each px down
const FACE = 0.7       // the share of the ridge's height its facets reach down before the fog takes it
function ridge(ctx: CanvasRenderingContext2D, left: number, right: number, height: (x: number) => number, r: Range, i: number) {
	const px = r.px
	const step = px * 2
	const lightAt = (x: number) => {
		const slope = (height(x + px) - height(x - px)) / (2 * px)
		return 0.5 - slope * r.from * 1.8 + (noise(x / 17, r.seed + 40 + i) - 0.5) * 0.45
	}
	const tone = (l: number) => l < 0.36 ? r.shade : l < 0.64 ? r.color : r.lit
	for (let x = Math.floor(left / px) * px; x < right; x += px) {
		const h = height(x)
		// which way is downhill here, broadly: the side the spurs run out to
		const out = Math.sign(height(x + 30) - height(x - 30)) || 1
		ctx.fillStyle = css(r.color)
		ctx.fillRect(x, -h, px, h + r.below)
		const snow = r.snow && h > r.snow.line ? (h - r.snow.line) * (0.35 + 0.65 * noise(x / 11, r.seed + 9 + i)) + px : 0
		// runs of one tone down the column, each drawn as one rect
		let run = { from: -h, color: '' }
		const flush = (to: number) => {
			if (run.color) {
				ctx.fillStyle = run.color
				ctx.fillRect(x, run.from, px, to - run.from)
			}
		}
		for (let d = 0; d < h * FACE; d += step) {
			const l = lightAt(x + out * d * SPUR)
			const color = css(d < snow ? mixed(r.snow?.shade ?? r.color, r.snow?.lit ?? r.color, l < 0.45 ? 0 : 1) : tone(l))
			if (color !== run.color) {
				flush(-h + d)
				run = { from: -h + d, color: color }
			}
		}
		flush(-h + h * FACE)
		// the crest lit where it faces the light
		if (lightAt(x) > 0.64) {
			ctx.fillStyle = css(snow > 0 ? r.snow?.lit ?? r.rim : r.rim)
			ctx.fillRect(x, -h, px, px)
		}
	}
}

// forested hills: the ridge's body, crowned all along its top by round tree tops, each lit on its
// sunward side, with darker hollows between
export function hills(r: Range & { crown: number }): Layer {
	return (ctx, left, right) => {
		const body = mountains({ ...r, snow: null })
		body(ctx, left, right)
		for (let i = r.ridges - 1; i < r.ridges; i++) {
			const low = 1 - i * 0.22
			const height = (x: number) => r.height(x + i * 173) * low * (0.82 + 0.36 * noise(x / 140 + i * 7, r.seed + i))
			for (let x = Math.floor(left / (r.crown * 1.3)) * r.crown * 1.3; x < right; x += r.crown * (1 + noise(x, r.seed + 5) * 0.6)) {
				const c = r.crown * (0.7 + noise(x * 0.3, r.seed + 7) * 0.6)
				const top = -height(x) - c * 0.3
				ctx.fillStyle = css(r.shade)
				ctx.beginPath()
				ctx.arc(x, top, c, 0, Math.PI * 2)
				ctx.fill()
				ctx.fillStyle = css(r.color)
				ctx.beginPath()
				ctx.arc(x + r.from * c * 0.25, top - c * 0.15, c * 0.75, 0, Math.PI * 2)
				ctx.fill()
			}
		}
	}
}
