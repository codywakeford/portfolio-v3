// The spit the pad stands on: a low dark island in the lake, its grass catching a thread of light along
// the top, stones showing in its face, its ends running down ragged into the water. In metres from the
// pad, y down from the grass, painted a column of art pixels at a time so its edges are drawn and not
// rounded off. The grass sways, so it's drawn apart (`tufts`), a few frames of it.
import { noise } from '../../random'
import { css, mixed, scaled } from './tiles'
import { BANK, SPIT } from '../lake'
import type { Rgb } from '../../picture'

export const LANTERNS = [-34, 30]          // m: posts along the spit, a lamp on each
export const LAMP = 3.4                    // m up a post its lamp hangs

export type Ground = { grass: Rgb, earth: Rgb, stone: Rgb, rim: Rgb, dark: Rgb, bloom: Rgb[], wood: Rgb, seed: number }

// how far under the grass line the spit's top is at x: level round the pad, then down to the water in steps
function fall(x: number, seed: number) {
	const out = (Math.abs(x) - SPIT.flat) / (SPIT.end - SPIT.flat)
	if (out <= 0) return 0
	return BANK * Math.min(1, out ** 1.6 + (noise(x / 2.2, seed + 1) - 0.5) * 0.22 * Math.min(1, out * 3))
}

// the spit's body: everything but what sways. u: m an art pixel
export function bank(ctx: CanvasRenderingContext2D, g: Ground, u: number) {
	const cell = (color: Rgb, x: number, y: number, h = 1) => {
		ctx.fillStyle = css(color)
		ctx.fillRect(x * u, y * u, u, h * u)
	}
	const deep = Math.round(BANK / u)
	const reach = Math.ceil(SPIT.end / u)
	for (let x = -reach; x < reach; x++) {
		const top = Math.round(fall(x * u, g.seed) / u)
		if (top >= deep) continue
		// the grass over it, hanging down the face in tufts; then earth, darker to the water
		const hang = 2 + Math.floor(noise(x / 2.3, g.seed + 2) * 3.4)
		for (let y = top; y < deep; y++) {
			const down = y / deep
			const line = noise(x / 9 + y * 0.35, g.seed + 3) > 0.7 ? 0.12 : 0
			cell(y - top < hang ? y === top ? mixed(g.grass, g.rim, 0.42) : y === top + 1 ? g.grass : scaled(g.grass, 0.7) : mixed(g.earth, g.dark, Math.min(1, down * 0.9 + line)), x, y)
		}
	}
	// a few stones set in the face, in loose clusters, lit along their tops
	for (let x = -Math.round(SPIT.flat / u); x < SPIT.flat / u; x += 9 + Math.floor(noise(x, g.seed + 4) * 26)) {
		stone(cell, x, 6 + Math.floor(noise(x * 1.7, g.seed + 5) * (deep - 10)), 3 + Math.floor(noise(x * 2.9, g.seed + 6) * 4), 2 + Math.floor(noise(x * 3.7, g.seed + 7) * 1.8), g)
		if (noise(x * 4.1, g.seed + 8) > 0.5) stone(cell, x + 5, 8 + Math.floor(noise(x * 5.3, g.seed + 9) * (deep - 11)), 2, 1, g)
	}
	// boulders at its foot, half in the water
	for (const [m, w, h] of [[-SPIT.end + 7, 9, 5], [-SPIT.end + 13, 5, 3], [-SPIT.flat + 2, 6, 3], [SPIT.flat - 5, 7, 4], [SPIT.end - 11, 5, 3], [SPIT.end - 6, 8, 4]]) stone(cell, Math.round(m / u), deep - h + 1, w, h, g)
}

type Cell = (color: Rgb, x: number, y: number, h?: number) => void
// a stone w by h art pixels, its corners off, its top edge lit and its foot in shade
function stone(cell: Cell, x: number, y: number, w: number, h: number, g: Ground) {
	for (let i = 0; i < w; i++) {
		const inset = h > 1 && (i === 0 || i === w - 1) ? 1 : 0
		for (let j = inset; j < h; j++) cell(j === inset ? mixed(g.stone, g.rim, 0.3) : j === h - 1 ? mixed(g.stone, g.dark, 0.6) : g.stone, x + i, y + j)
	}
}

// what sways: blades along the top, flowers among them, reeds at the ends in the water. `turn` is how
// far round the wind's cycle this frame is: it runs along the grass in waves
export function tufts(ctx: CanvasRenderingContext2D, g: Ground, turn: number, u: number) {
	const put = (color: Rgb, x: number, y: number) => {
		ctx.fillStyle = css(color)
		ctx.fillRect(Math.round(x) * u, Math.round(y) * u, u, u)
	}
	const wind = (x: number) => Math.sin((turn - x / 90) * Math.PI * 2) * 0.7 + Math.sin((turn * 2 + x / 37) * Math.PI * 2) * 0.3
	const blade = (color: Rgb, x: number, foot: number, tall: number, lean: number) => {
		for (let h = 1; h <= tall; h++) put(color, x + lean * (h / Math.max(3, tall)) ** 2, foot - h)
	}
	const reach = Math.floor((SPIT.end - 4) / u)
	for (let x = -reach; x < reach; x++) {
		const n = noise(x / 6, g.seed + 30) * 0.65 + noise(x * 1.9, g.seed + 31) * 0.35
		// trodden short round the rocket
		if (n < 0.42 || Math.abs(x * u) < 10) continue
		const foot = Math.round(fall(x * u, g.seed) / u)
		const tall = 1 + Math.floor((n - 0.42) * 7)
		const lean = wind(x) * tall * 0.45
		blade(n > 0.72 ? mixed(g.grass, g.rim, 0.2) : scaled(g.grass, 0.85 + noise(x * 5, g.seed + 32) * 0.4), x, foot, tall, lean)
		if (noise(x * 4.3, g.seed + 33) > 0.93) put(g.bloom[Math.floor(noise(x * 7, g.seed + 34) * g.bloom.length) % g.bloom.length], x + lean, foot - tall - 1)
	}
	const deep = Math.round(BANK / u)
	for (const s of [-1, 1]) {
		for (let i = 0; i < 11; i++) {
			const x = Math.round(s * (SPIT.end / u - 2 - i * 3.4 - noise(i, g.seed + 35) * 2))
			const tall = 6 + Math.floor(noise(i * 2.7 + s, g.seed + 36) * 9)
			blade(scaled(g.grass, 0.6), x, deep + 1, tall, s * 1.4 + wind(x) * 1.6)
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
	ctx.fillRect(-0.18, -4.2, 0.12, 4.2)
	ctx.fillStyle = css(scaled(g.wood, 0.7))
	ctx.fillRect(0.55, -LAMP - 0.65, 0.8, 0.2)
	ctx.fillStyle = css(lit)
	ctx.fillRect(0.62, -LAMP - 0.45, 0.66, 0.6)
	ctx.fillStyle = css(scaled(g.wood, 0.7))
	ctx.fillRect(0.55, -LAMP + 0.15, 0.8, 0.15)
}
