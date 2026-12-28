// Clouds, as the theme lights them: long thin streaks lying across the glow on the horizon, and clouds
// up the sky that a flight climbs past, some behind the rocket and some, thinner, in front of it. At
// dusk the sun's below them, so they're lit from underneath: warm undersides, the theme's shade on
// top. Each is baked once; where it is follows its layer's depth.
import { Random, noise } from '../random'
import { horizon } from './lake'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'
import type { Theme } from '../themes'

type Cloud = { x: number, alt: number, w: number, h: number, thin: boolean, seed: number }
// where the light comes from, as a share of a puff's radius: its side, and up (negative) or down
type Light = { dx: number, dy: number }

const STREAKS = { count: 9, depth: 0.08, alpha: 0.7 }
const BEHIND = 0.85   // the sky's clouds behind the rocket
const AHEAD = 1.3     // and in front of it
const UP_SKY = 0.85   // clouds up the sky are further from the light than the streaks: dimmer

export function Clouds(opts: { seed: number, theme: Theme }) {
	const random = Random(opts.seed + 400)
	const c = opts.theme.clouds
	const light: Light = { dx: 0, dy: 0.45 }
	// streaks over the horizon: x in px from the middle, `alt` px over the horizon
	const streaks: Cloud[] = Array.from({ length: STREAKS.count }, (_, i) => ({
		x: random.range(-1.2, 1.2), alt: random.range(60, 320), w: random.range(240, 620), h: random.range(10, 22), thin: false, seed: i,
	}))
	// up the sky: further apart the higher they are, in metres
	const sky: Cloud[] = []
	for (let alt = 140; alt < 9000; alt += 90 + alt * 0.25) {
		const ahead = random.next() < 0.35
		sky.push({ x: random.range(-140, 140), alt: alt + random.range(-30, 30), w: random.range(140, 320), h: random.range(40, 90), thin: ahead, seed: 100 + sky.length })
	}
	// up the sky they're further from the glow: their shade lifted toward their middle so they don't
	// read as holes in the sky, and all a little dimmer
	const dim = (k: number): [Rgb, Rgb, Rgb] => [scale(mixed(c.shade, c.mid, 0.55), k), scale(c.mid, k), scale(mixed(c.mid, c.lit, 0.6), k)]

	return {
		// the streaks over the far horizon, lit from under by the afterglow, mirrored in the lake
		banks(p: Picture, cam: Camera) {
			const at = cam.depth(STREAKS.depth)
			const foot = horizon(at)
			for (const s of streaks) {
				const y = foot - s.alt
				if (y > cam.view.h + 20 || y < -40) continue
				p.sprite(`streak:${s.seed}`, { w: s.w + 8, h: s.h * 2 + 8, x: s.w / 2 + 4, y: s.h + 4, kind: 'soft' }, ctx => streak(ctx, s, c.mid, c.lit, mixed(c.lit, [1, 0.95, 0.85], 0.35)), at.centre + s.x * cam.view.w * 0.5, y, STREAKS.alpha)
			}
		},
		// the clouds up the sky behind the rocket, or (ahead) in front of it. Only a flight meets them: over
		// the page they'd lie under the words. `shown` is how far they've come in, 0 to 1
		sky(p: Picture, cam: Camera, ahead: boolean, shown: number) {
			if (shown <= 0) return
			const at = cam.depth(ahead ? AHEAD : BEHIND)
			const [shade, mid, lit] = dim(UP_SKY)
			for (const cloud of sky) {
				if (cloud.thin !== ahead) continue
				const y = at.y(cloud.alt)
				if (y < -cloud.h || y - cloud.h > cam.view.h) continue
				p.sprite(`cloud:${cloud.seed}:${cloud.thin}`, { w: cloud.w + 8, h: cloud.h * 2 + 8, x: cloud.w / 2 + 4, y: cloud.h * 1.6 + 4, kind: 'soft' }, ctx => puffs(ctx, cloud, shade, mid, lit, light), at.x(cloud.x), y, shown)
			}
		},
	}
}

export type Clouds = ReturnType<typeof Clouds>

// a long thin streak, drawn a column at a time: a smooth, slowly swelling line that tapers to nothing at
// both ends, its top close to the sky's own colour and its underside lit where the glow catches it
function streak(ctx: CanvasRenderingContext2D, s: Cloud, body: Rgb, lit: Rgb, core: Rgb) {
	const step = 2
	const seed = s.seed * 31 + 3
	for (let x = -s.w / 2; x < s.w / 2; x += step) {
		const f = x / s.w + 0.5
		const taper = Math.pow(Math.sin(Math.PI * f), 0.8)
		const swell = 0.3 + 0.7 * noise(x / 70, seed) * (0.6 + 0.4 * noise(x / 24, seed + 1))
		const h = s.h * taper * swell
		if (h < 1.5) continue
		// its underside is nearly flat; the swell is all on top
		const foot = (noise(x / 110, seed + 2) - 0.5) * s.h * 0.35
		ctx.fillStyle = css(body)
		ctx.fillRect(x, foot - h, step, h)
		ctx.fillStyle = css(lit)
		ctx.fillRect(x, foot - h * 0.5, step, h * 0.5)
		if (h > s.h * 0.4) {
			ctx.fillStyle = css(core)
			ctx.fillRect(x, foot - 2, step, 2)
		}
	}
}

// a cloud from overlapping puffs along a flat-ish base, lit from where the light is; thin ones are
// drawn faint, so the sky shows through
function puffs(ctx: CanvasRenderingContext2D, c: Cloud, shade: Rgb, mid: Rgb, lit: Rgb, light: Light) {
	const random = Random(c.seed * 13 + 7)
	if (c.thin) ctx.globalAlpha = 0.55
	const n = Math.max(4, Math.round(c.w / 36))
	const list = Array.from({ length: n }, (_, i) => {
		const f = (i + 0.5) / n
		// tallest in the middle
		const r = (c.h * 0.3 + c.h * 0.4 * Math.sin(Math.PI * f)) * random.range(0.75, 1.1)
		return { x: (f - 0.5) * (c.w - r * 1.4) + random.range(-6, 6), y: -r * random.range(0.7, 0.95), r: r }
	})
	puffed(ctx, list, shade, mid, lit, light)
}

// puffs drawn in three layers: every body, then every lit side, then every highlight, each clipped to
// its own puff, so the light reads across the whole cloud and not as rings round each ball. The light
// is up and to the right unless it's said to be elsewhere
export function puffed(ctx: CanvasRenderingContext2D, list: { x: number, y: number, r: number }[], shade: Rgb, mid: Rgb, lit: Rgb, light: Light = { dx: 0.34, dy: -0.5 }) {
	const layer = (color: Rgb, k: number, size: number) => {
		ctx.fillStyle = css(color)
		for (const b of list) {
			ctx.save()
			ctx.beginPath()
			ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
			ctx.clip()
			ctx.beginPath()
			ctx.arc(b.x + b.r * light.dx * k, b.y + b.r * light.dy * k, b.r * size, 0, Math.PI * 2)
			ctx.fill()
			ctx.restore()
		}
	}
	layer(shade, 0, 1)
	layer(mid, 0.65, 0.82)
	layer(lit, 1, 0.48)
}

const scale = (c: Rgb, k: number): Rgb => [c[0] * k, c[1] * k, c[2] * k]
const mixed = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const css = (c: Rgb) => `rgb(${Math.round(Math.min(1, c[0]) * 255)}, ${Math.round(Math.min(1, c[1]) * 255)}, ${Math.round(Math.min(1, c[2]) * 255)})`
