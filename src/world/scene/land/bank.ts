// The spit the pad stands on, as Kingdom draws its ground: a grass top overhanging an earth face with
// stones set in it, roots hanging down and the strata showing, its ends curving down into the lake,
// rocks at its foot. In metres from the pad, y down from the grass. The grass itself, the flowers and
// the reeds sway, so they're drawn apart (`tufts`), a few frames of it.
import { noise } from '../../random'
import { css, mixed, scaled } from './tiles'
import { BANK, SPIT } from '../lake'
import type { Rgb } from '../../picture'

export const LANTERNS = [-34, 30]          // m: posts along the spit, a lamp on each
export const LAMP = 3.4                    // m up a post its lamp hangs

export type Ground = { grass: Rgb, earth: Rgb, stone: Rgb, rim: Rgb, shade: Rgb, bloom: Rgb[], wood: Rgb, from: -1 | 1, seed: number }

// the spit's body: everything but what sways
export function bank(ctx: CanvasRenderingContext2D, g: Ground) {
	const { flat, end } = SPIT
	const outline = () => {
		ctx.beginPath()
		ctx.moveTo(-end, BANK)
		ctx.bezierCurveTo(-end + 6, BANK * 0.4, -flat - 6, 0, -flat, 0)
		ctx.lineTo(flat, 0)
		ctx.bezierCurveTo(flat + 6, 0, end - 6, BANK * 0.4, end, BANK)
		ctx.closePath()
	}
	outline()
	ctx.fillStyle = css(g.earth)
	ctx.fill()
	ctx.save()
	outline()
	ctx.clip()
	// strata: darker bands running along it
	for (let i = 0; i < 3; i++) {
		ctx.fillStyle = css(mixed(g.earth, g.shade, 0.25 + i * 0.12))
		for (let x = -end; x < end; x += 0.5) {
			const y = 1.3 + i * 1.7 + (noise(x / 7, g.seed + i) - 0.5) * 0.7
			ctx.fillRect(x, y, 0.5, 0.18 + noise(x, g.seed + 20 + i) * 0.15)
		}
	}
	// stones set in the face, lit along their tops
	for (let x = -end + 2; x < end; x += 2.6 + noise(x, g.seed + 3) * 2.6) {
		for (const row of [0, 1, 2]) {
			if (noise(x * 1.7 + row * 9, g.seed + 4) < 0.5) continue
			const w = 1.3 + noise(x * 3.1 + row, g.seed + 5) * 1.3
			const h = 0.8 + noise(x * 2.3 + row, g.seed + 6) * 0.6
			const y = 1.4 + row * 1.75 + noise(x * 0.9 + row, g.seed + 7) * 0.5
			stone(ctx, x + row * 0.8, y, w, h, g)
		}
	}
	// roots hanging from under the grass
	ctx.strokeStyle = css(mixed(g.earth, g.shade, 0.7))
	ctx.lineWidth = 0.14
	for (let x = -flat; x < flat; x += 2.3 + noise(x, g.seed + 8) * 4) {
		const long = 0.6 + noise(x * 2.1, g.seed + 9) * 2.4
		ctx.beginPath()
		ctx.moveTo(x, 0.3)
		ctx.quadraticCurveTo(x + (noise(x, g.seed + 10) - 0.5) * 0.8, 0.3 + long * 0.6, x + (noise(x * 3, g.seed + 11) - 0.5) * 0.6, 0.3 + long)
		ctx.stroke()
	}
	// the grass: a lit top, a dark underside, and tufts hanging over the edge
	ctx.fillStyle = css(mixed(g.grass, g.shade, 0.5))
	ctx.fillRect(-end, -0.1, end * 2, 1.3)
	ctx.fillStyle = css(g.grass)
	ctx.fillRect(-end, -0.1, end * 2, 0.8)
	ctx.fillStyle = css(mixed(g.grass, g.rim, 0.45))
	ctx.fillRect(-end, -0.1, end * 2, 0.25)
	ctx.fillStyle = css(mixed(g.grass, g.shade, 0.35))
	for (let x = -end; x < end; x += 0.45) {
		const hang = noise(x * 1.9, g.seed + 12)
		if (hang > 0.45) ctx.fillRect(x, 1.1, 0.45, (hang - 0.45) * 2.4)
	}
	ctx.restore()
	// rocks at its foot, half in the water
	for (const [x, r] of [[-end + 2, 1.3], [-end + 4.5, 0.8], [-flat - 9, 1], [flat + 8, 1.1], [end - 3, 1.4], [end - 0.5, 0.7]]) stone(ctx, x, BANK - r * 0.35, r * 1.5, r, g)
}

function stone(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, g: Ground) {
	ctx.fillStyle = css(mixed(g.stone, g.shade, 0.55))
	ctx.beginPath()
	ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2)
	ctx.fill()
	ctx.fillStyle = css(g.stone)
	ctx.beginPath()
	ctx.ellipse(x + g.from * w * 0.08, y - h * 0.1, w * 0.4, h * 0.36, 0, 0, Math.PI * 2)
	ctx.fill()
	ctx.fillStyle = css(mixed(g.stone, g.rim, 0.5))
	ctx.fillRect(x + g.from * w * 0.22 - 0.15, y - h * 0.42, 0.3, 0.12)
}

// what sways: grass blades along the top, flowers among them, reeds at the ends in the water; `lean`
// is the wind this frame, -1 to 1
export function tufts(ctx: CanvasRenderingContext2D, g: Ground, lean: number) {
	const { end } = SPIT
	ctx.lineCap = 'butt'
	for (let x = -end + 4; x < end - 4; x += 0.42) {
		const n = noise(x * 0.9, g.seed + 30)
		if (n < 0.3 || Math.abs(x) < 9) continue
		const tall = 0.2 + (n - 0.3) * 0.9
		const bend = lean * tall * 0.35 * (0.6 + noise(x * 2, g.seed + 31) * 0.8)
		ctx.strokeStyle = css(n > 0.86 ? mixed(g.grass, g.rim, 0.3) : scaled(g.grass, 0.8 + noise(x * 5, g.seed + 32) * 0.45))
		ctx.lineWidth = 0.22
		ctx.beginPath()
		ctx.moveTo(x, 0)
		ctx.quadraticCurveTo(x, -tall * 0.6, x + bend, -tall)
		ctx.stroke()
		if (noise(x * 4.3, g.seed + 33) > 0.86) {
			ctx.fillStyle = css(g.bloom[Math.floor(noise(x * 7, g.seed + 34) * g.bloom.length) % g.bloom.length])
			ctx.fillRect(x + bend - 0.18, -tall - 0.18, 0.36, 0.36)
		}
	}
	ctx.strokeStyle = css(mixed(g.grass, g.earth, 0.4))
	ctx.lineWidth = 0.2
	for (const s of [-1, 1]) {
		for (let i = 0; i < 9; i++) {
			const x = s * (end - 1 - i * 1.2)
			const tall = 1.6 + noise(i, g.seed + 35 + s) * 2.4
			ctx.beginPath()
			ctx.moveTo(x, BANK)
			ctx.quadraticCurveTo(x, BANK - tall * 0.6, x + s * 0.3 + lean * 0.4, BANK - tall)
			ctx.stroke()
		}
	}
}

// a lantern post, standing on y = 0: a post, an arm, and the lamp hanging from it (its light is a glow
// the scene adds)
export function lantern(ctx: CanvasRenderingContext2D, g: Ground, lit: Rgb) {
	ctx.fillStyle = css(g.wood)
	ctx.fillRect(-0.18, -4.2, 0.36, 4.2)
	ctx.fillRect(-0.18, -4.2, 1.2, 0.25)
	ctx.fillStyle = css(mixed(g.wood, g.rim, 0.4))
	ctx.fillRect(g.from < 0 ? -0.18 : 0.06, -4.2, 0.12, 4.2)
	ctx.fillStyle = css(scaled(g.wood, 0.7))
	ctx.fillRect(0.55, -LAMP - 0.65, 0.8, 0.2)
	ctx.fillStyle = css(lit)
	ctx.fillRect(0.62, -LAMP - 0.45, 0.66, 0.6)
	ctx.fillStyle = css(scaled(g.wood, 0.7))
	ctx.fillRect(0.55, -LAMP + 0.15, 0.8, 0.15)
}
