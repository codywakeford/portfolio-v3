// Clouds, as the theme lights them: long thin streaks lying across the glow on the horizon, and clouds
// up the sky that a flight climbs past, some behind the rocket and some, thinner, in front of it. At
// dusk the sun's below them, so they're lit from underneath: warm undersides, the theme's shade on
// top. Each is baked once; where it is follows its layer's depth.
import { Random, noise } from '../random'
import { horizon } from './lake'
import { squeeze } from '../squeeze'
import type { Level } from '../levels'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'
import type { Theme } from '../themes'

type Cloud = { x: number, alt: number, w: number, h: number, thin: boolean, dark?: boolean, seed: number }
// where the light comes from, as a share of a puff's radius: its side, and up (negative) or down
type Light = { dx: number, dy: number }

const STREAKS = { count: 9, depth: 0.08, alpha: 0.7 }
const TOP = 4200      // drawn m the last cloud's at
const BEHIND = 0.85   // the sky's clouds behind the rocket
const AHEAD = 1.3     // and in front of it
const UP_SKY = 0.85   // clouds up the sky are further from the light than the streaks: dimmer

export function Clouds(opts: { level: Level, theme: Theme }) {
	const random = Random(opts.level.seed + 400)
	const storm = opts.level.zones.findIndex(z => z.weather === 'storm')
	const deck = storm < 0 ? { from: 0, to: 0 } : { from: squeeze.view(opts.level.zones[storm].from), to: squeeze.view(opts.level.zones[storm + 1].from) }
	const c = opts.theme.clouds
	// streaks over the horizon: x in px from the middle, `alt` px over the horizon
	const streaks: Cloud[] = Array.from({ length: STREAKS.count }, (_, i) => ({
		x: random.range(-1.2, 1.2), alt: random.range(60, 320), w: random.range(240, 620), h: random.range(10, 22), thin: false, seed: i,
	}))
	// up the sky, in the squeezed sky's metres: a scatter low down, thick and dark through the storm's
	// deck, thin again over it, and none past the air
	const sky: Cloud[] = []
	for (let alt = 130; alt < TOP;) {
		const storm = alt > deck.from && alt < deck.to
		const ahead = random.next() < (storm ? 0.3 : 0.25)
		sky.push({ x: random.range(-150, 150), alt: alt, w: random.range(150, 340) * (storm ? 1.35 : 1), h: random.range(44, 92) * (storm ? 1.3 : 1), thin: ahead, dark: storm, seed: 100 + sky.length })
		alt += storm ? random.range(28, 52) : random.range(70, 130) + alt * 0.05
	}
	// up the sky they're further from the glow: their shade lifted toward their middle so they don't
	// read as holes in the sky, and all a little dimmer
	const dim = (k: number): [Rgb, Rgb, Rgb] => [scale(mixed(c.shade, c.mid, 0.55), k), scale(c.mid, k), scale(mixed(c.mid, c.lit, 0.6), k)]

	return {
		// the streaks over the far horizon, lit from under by the afterglow, mirrored in the lake
		// air: 1 at the ground to 0 in space, where there's nothing to hold them up
		banks(p: Picture, cam: Camera, air: number) {
			const shown = STREAKS.alpha * Math.min(1, Math.max(0, (air - 0.42) / 0.3))
			if (shown <= 0) return
			const at = cam.depth(STREAKS.depth)
			const foot = horizon(at)
			for (const s of streaks) {
				const y = foot - s.alt
				if (y > cam.view.h + 20 || y < -40) continue
				p.sprite(`streak:${s.seed}`, { w: s.w + 8, h: s.h * 2 + 8, x: s.w / 2 + 4, y: s.h + 4, kind: 'soft' }, ctx => streak(ctx, s, c.mid, c.lit, mixed(c.lit, [1, 0.95, 0.85], 0.35)), at.centre + s.x * cam.view.w * 0.5, y, shown)
			}
		},
		// the clouds up the sky behind the rocket, or (ahead) in front of it. Only a flight meets them: over
		// the page they'd lie under the words. `shown` is how far they've come in, 0 to 1
		sky(p: Picture, cam: Camera, ahead: boolean, shown: number) {
			if (shown <= 0) return
			const at = cam.depth(ahead ? AHEAD : BEHIND)
			const [shade, mid, lit] = dim(UP_SKY)
			const grey = (c: Rgb, k: number): Rgb => [c[0] * k * 0.8, c[1] * k * 0.92, c[2] * k * 1.12]
			const px = p.pixel()
			for (const cloud of sky) {
				if (cloud.thin !== ahead) continue
				const y = at.y(cloud.alt)
				if (y < -cloud.h || y - cloud.h > cam.view.h) continue
				p.sprite(`cloud:${cloud.seed}:${cloud.thin}`, { w: cloud.w + 8, h: cloud.h * 2 + 8, x: cloud.w / 2 + 4, y: cloud.h * 1.6 + 4, kind: 'soft' }, ctx => heap(ctx, cloud, px, cloud.dark ? [grey(shade, 0.6), grey(shade, 0.95), grey(mid, 0.62), grey(lit, 0.62)] : [shade, mixed(shade, mid, 0.6), mid, lit]), at.x(cloud.x), y, shown)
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

// a cloud, an art pixel at a time: a heap of balls with small ones crowding its edge, each pixel lit by
// the way the ball in front of it faces, in four tones that dither where they meet; its edge ragged and
// its foot flat. Lit from under, as everything is at dusk. Thin ones are faint, so the sky shows through
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
function heap(ctx: CanvasRenderingContext2D, c: Cloud, px: number, tones: Rgb[]) {
	const random = Random(c.seed * 13 + 7)
	const n = Math.max(4, Math.round(c.w / 34))
	const balls = Array.from({ length: n }, (_, i) => {
		const f = (i + 0.5) / n
		const r = (c.h * 0.26 + c.h * 0.4 * Math.sin(Math.PI * f)) * random.range(0.72, 1.12)
		return { x: (f - 0.5) * (c.w - r * 1.5) + random.range(-6, 6), y: -r * random.range(0.62, 0.9), r: r }
	})
	for (const b of [...balls]) for (let k = 0; k < 4; k++) {
		const a = -Math.PI * random.range(0.02, 0.98)
		const r = b.r * random.range(0.24, 0.44)
		balls.push({ x: b.x + Math.cos(a) * (b.r - r * 0.35), y: b.y + Math.sin(a) * (b.r - r * 0.35), r: r })
	}
	const css4 = tones.map(css)
	if (c.thin) ctx.globalAlpha = 0.5
	for (let y = -c.h * 1.6; y < 0; y += px) {
		for (let x = -c.w / 2; x < c.w / 2; x += px) {
			const wobble = (noise(x / 9 + y / 7, c.seed) - 0.5) * 5
			let front = -1
			let nx = 0
			let ny = 0
			for (const b of balls) {
				const dx = x - b.x
				const dy = y - b.y + wobble
				const z = b.r * b.r - dx * dx - dy * dy
				if (z <= 0) continue
				const up = Math.sqrt(z)
				if (up <= front) continue
				front = up
				nx = dx / b.r
				ny = dy / b.r
			}
			if (front < 0) continue
			const tone = 0.42 + ny * 0.42 + nx * 0.14 + (1 + y / (c.h * 1.4)) * 0.16
			const bayer = BAYER[(Math.abs(Math.round(y / px)) % 4) * 4 + Math.abs(Math.round(x / px)) % 4] / 16 - 0.5
			ctx.fillStyle = css4[Math.min(3, Math.max(0, Math.floor(tone * 4 + bayer * 0.7)))]
			ctx.fillRect(x, y, px, px)
		}
	}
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
