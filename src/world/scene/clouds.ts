// Clouds: banks of moonlit cumulus sitting on the horizon behind the far shore, and clouds up the
// sky that a flight climbs past, some behind the rocket and some, thinner, in front of it. Each is
// baked once from puffs; where it is follows its layer's depth.
import { Random } from '../random'
import { shoreline } from './lake'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'

type Cloud = { x: number, alt: number, w: number, h: number, depth: number, thin: boolean, seed: number }

const LIT: Rgb = [0.5, 0.55, 0.76]
const MID: Rgb = [0.3, 0.34, 0.52]
const SHADE: Rgb = [0.14, 0.16, 0.27]
const DIM = 0.72      // banks on the horizon are further off, and darker
const FAINT = 0.3     // clouds up the sky sit behind the page: dark shapes the Moon barely lights
const BANK_DEPTH = 0.5
const BEHIND = 0.85   // the sky's clouds behind the rocket
const AHEAD = 1.3     // and in front of it

export function Clouds(opts: { seed: number }) {
	const random = Random(opts.seed + 400)
	// banks along the horizon, x in pixels from the pad's line
	const banks: Cloud[] = Array.from({ length: 7 }, (_, i) => ({
		x: (i - 3) * 520 + random.range(-160, 160), alt: 0, w: random.range(200, 340), h: random.range(44, 84),
		depth: BANK_DEPTH, thin: false, seed: i,
	}))
	// up the sky: further apart the higher they are, in metres
	const sky: Cloud[] = []
	for (let alt = 140; alt < 9000; alt += 90 + alt * 0.25) {
		const ahead = random.next() < 0.35
		sky.push({
			x: random.range(-140, 140), alt: alt + random.range(-30, 30), w: random.range(140, 320), h: random.range(40, 90),
			depth: ahead ? AHEAD : BEHIND, thin: ahead, seed: 100 + sky.length,
		})
	}

	return {
		// the banks on the horizon: their feet behind the far shore's pines
		banks(p: Picture, cam: Camera) {
			const at = cam.depth(BANK_DEPTH)
			const foot = shoreline(cam) + 6
			if (foot - 100 > cam.view.h) return
			for (const c of banks) draw(p, c, at.x(0) + c.x, foot)
		},
		// the clouds up the sky behind the rocket, or (ahead) in front of it
		sky(p: Picture, cam: Camera, ahead: boolean) {
			const at = cam.depth(ahead ? AHEAD : BEHIND)
			for (const c of sky) {
				if (c.thin !== ahead) continue
				const y = at.y(c.alt)
				if (y < -c.h || y - c.h > cam.view.h) continue
				draw(p, c, at.x(c.x), y)
			}
		},
	}
}

export type Clouds = ReturnType<typeof Clouds>

function draw(p: Picture, c: Cloud, x: number, foot: number) {
	p.sprite(`cloud:${c.seed}:${c.thin}`, { w: c.w + 8, h: c.h + 8, x: c.w / 2 + 4, y: c.h + 4 }, ctx => puffs(ctx, c), x, foot)
}

// a cloud from overlapping puffs along a flat-ish base, lit from above and to the right where the
// Moon is: each puff a shaded body, a lit cap and a highlight, as a pixel artist would layer them.
// Thin ones are drawn faint, which the bake turns into a dither
function puffs(ctx: CanvasRenderingContext2D, c: Cloud) {
	const random = Random(c.seed * 13 + 7)
	if (c.thin) ctx.globalAlpha = 0.55
	const k = c.alt === 0 ? DIM : FAINT
	const n = Math.max(4, Math.round(c.w / 36))
	const list = Array.from({ length: n }, (_, i) => {
		const f = (i + 0.5) / n
		// tallest in the middle
		const r = (c.h * 0.3 + c.h * 0.4 * Math.sin(Math.PI * f)) * random.range(0.75, 1.1)
		return { x: (f - 0.5) * (c.w - r * 1.4) + random.range(-6, 6), y: -r * random.range(0.7, 0.95), r: r }
	})
	puffed(ctx, list, scale(SHADE, k), scale(MID, k), scale(LIT, k))
	// a flat underside
	ctx.fillStyle = css(scale(SHADE, k * 0.9))
	ctx.fillRect(-c.w * 0.42, -c.h * 0.08, c.w * 0.84, c.h * 0.08)
}

// puffs drawn in three layers: every body, then every lit cap, then every highlight, each clipped to
// its own puff, so the light reads across the whole cloud and not as rings round each ball
export function puffed(ctx: CanvasRenderingContext2D, list: { x: number, y: number, r: number }[], shade: Rgb, mid: Rgb, lit: Rgb) {
	const layer = (color: Rgb, dx: number, dy: number, size: number) => {
		ctx.fillStyle = css(color)
		for (const b of list) {
			ctx.save()
			ctx.beginPath()
			ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
			ctx.clip()
			ctx.beginPath()
			ctx.arc(b.x + b.r * dx, b.y + b.r * dy, b.r * size, 0, Math.PI * 2)
			ctx.fill()
			ctx.restore()
		}
	}
	layer(shade, 0, 0, 1)
	layer(mid, 0.22, -0.3, 0.82)
	layer(lit, 0.34, -0.5, 0.48)
}

const scale = (c: Rgb, k: number): Rgb => [c[0] * k, c[1] * k, c[2] * k]
const css = (c: Rgb) => `rgb(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)})`
