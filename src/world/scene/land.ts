// The land round the lake, back to front: far ridges with a few lit towns; the far shore's pines with
// a cabin light or two, reflected in the water; and the spit of land the pad stands on, its bank
// down to the water, reflected too. Each layer is window-wide tiles, baked when the window changes,
// moved at its own depth as the camera climbs.
import { fractal, noise } from '../random'
import { shoreline, waterline, BANK } from './lake'
import type { Level } from '../levels'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'

const FAR: Rgb = [0.09, 0.11, 0.19]
const FAR_EDGE: Rgb = [0.16, 0.2, 0.32]
const PINES: Rgb = [0.025, 0.03, 0.05]
const EARTH: Rgb = [0.1, 0.09, 0.08]
const GRASS: Rgb = [0.13, 0.17, 0.11]
const ROCK: Rgb = [0.22, 0.22, 0.24]
const WARM: Rgb = [1, 0.77, 0.47]
const RIDGE = { depth: 0.35, rise: 170 }  // the far ridge: its layer, and how high it reaches, pixels
const SPIT = { flat: 52, end: 70 }        // m: the spit is level to here either side, and ends here

type Light = { x: number, y: number, rate: number, phase: number }

export function Land(opts: { level: Level }) {
	const seed = opts.level.seed
	let towns: { key: string, at: Light[] } = { key: '', at: [] }
	let cabins: { key: string, at: Light[] } = { key: '', at: [] }

	const far = (x: number) => 30 + fractal(x / 380, seed, 4) * (RIDGE.rise - 30)
	const pines = (x: number) => 6 + noise(x / 9, seed + 3) * 10 + noise(x / 2.3, seed + 4) * 7

	return {
		// the far ridge and its towns: behind the clouds that sit on the horizon
		back(p: Picture, cam: Camera, t: number) {
			const { w, h } = cam.view
			const shore = shoreline(cam)
			if (shore - RIDGE.rise > h) return
			const key = `${w}:${h}:${cam.ppm}`

			// the far ridge, its foot behind the pines
			const ridgeAt = cam.depth(RIDGE.depth)
			tiles(p, `ridge:${key}`, w, h, RIDGE.rise, ridgeAt.x(0), shore + 4, (ctx, left, right) => {
				ridge(ctx, left, right, far, FAR, FAR_EDGE)
			})
			if (towns.key !== key) towns = { key: key, at: lights(w, far, seed + 50, 0.55) }
			for (const town of towns.at) p.dot(ridgeAt.x(0) + town.x, shore - town.y, 1, WARM, 0.85 * flicker(town, t))
		},
		// the far shore's pines and the spit, both reflected
		front(p: Picture, cam: Camera, t: number) {
			const { w, h } = cam.view
			const shore = shoreline(cam)
			if (shore - 30 > h) return
			const key = `${w}:${h}:${cam.ppm}`

			// the far shore: pines on a dark strip of bank, mirrored in the water below it
			const shoreAt = cam.depth(0.7)
			p.mirror(shore + 4)
			tiles(p, `pines:${key}`, w, h, 30, shoreAt.x(0), shore + 4, (ctx, left, right) => {
				treeline(ctx, left, right, pines)
			})
			if (cabins.key !== key) cabins = { key: key, at: lights(w, () => 8, seed + 60, 0.86) }
			for (const cabin of cabins.at) p.dot(shoreAt.x(0) + cabin.x, shore + 1 - (cabin.y % 3), 1, WARM, flicker(cabin, t))

			// the spit the pad stands on: level ground, its bank down to the water, reeds at its ends
			const m = cam.ppm
			p.mirror(waterline(cam))
			p.sprite(`spit:${m}`, { w: (SPIT.end * 2 + 8) * m, h: (BANK + 3) * m, x: (SPIT.end + 4) * m, y: 2 * m }, ctx => {
				ctx.scale(m, m)
				spit(ctx, seed)
			}, cam.x(0), cam.ground)
			p.mirror(null)
		},
	}
}

export type Land = ReturnType<typeof Land>

// a layer three windows wide, in tiles a window wide on a shared grid so they meet without a seam,
// its foot at y; only the tiles on screen are drawn
function tiles(p: Picture, key: string, w: number, h: number, rise: number, centre: number, foot: number, draw: (ctx: CanvasRenderingContext2D, left: number, right: number) => void) {
	if (foot - rise > h) return
	for (const i of [-1, 0, 1]) {
		const left = Math.floor((i * w - w / 2 - 8) / 6) * 6
		const right = left + w + 18
		if (centre + right < 0 || centre + left > w) continue
		p.sprite(`${key}:${i}`, { w: right - left, h: rise + 8, x: -left, y: rise }, ctx => draw(ctx, left, right), centre, foot)
	}
}

// a ridgeline from left to right, height in pixels at each x, with a moonlit edge
function ridge(ctx: CanvasRenderingContext2D, left: number, right: number, height: (x: number) => number, fill: Rgb, edge: Rgb) {
	const points: [number, number][] = []
	for (let x = left; x <= right + 6; x += 6) points.push([x, -height(x)])
	ctx.fillStyle = color(fill)
	ctx.beginPath()
	ctx.moveTo(left, 8)
	for (const [x, y] of points) ctx.lineTo(x, y)
	ctx.lineTo(right + 6, 8)
	ctx.fill()
	ctx.strokeStyle = color(edge)
	ctx.lineWidth = 2
	ctx.beginPath()
	points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
	ctx.stroke()
}

// pines along the shore: a spire each, of stacked tiers, on a dark strip of bank; gaps where the
// noise dips, so it reads as trees and not a hedge
function treeline(ctx: CanvasRenderingContext2D, left: number, right: number, height: (x: number) => number) {
	ctx.fillStyle = color(PINES)
	ctx.fillRect(left, -3, right - left, 11)
	for (let x = Math.floor(left / 5) * 5; x < right; x += 5) {
		const tall = height(x)
		if (tall < 9) continue
		const lean = (noise(x * 0.37, 91) - 0.5) * 2
		for (let tier = 0; tier < 3; tier++) {
			const top = -tall + tier * tall * 0.26
			const wide = 2.2 + tier * 1.6
			ctx.beginPath()
			ctx.moveTo(x + lean, top)
			ctx.lineTo(x - wide, top + tall * 0.42)
			ctx.lineTo(x + wide, top + tall * 0.42)
			ctx.fill()
		}
	}
}

// the spit, in metres from the pad: level grass ending in a bank of earth and rock, reeds at its ends
function spit(ctx: CanvasRenderingContext2D, seed: number) {
	const { flat, end } = SPIT
	ctx.fillStyle = color(EARTH)
	ctx.beginPath()
	ctx.moveTo(-end, BANK)
	ctx.quadraticCurveTo(-flat - 4, 0.2, -flat, 0)
	ctx.lineTo(flat, 0)
	ctx.quadraticCurveTo(flat + 4, 0.2, end, BANK)
	ctx.closePath()
	ctx.fill()
	ctx.fillStyle = color(GRASS)
	ctx.fillRect(-flat, -0.15, flat * 2, 0.5)
	for (let x = -flat; x < flat; x += 1.3) {
		const n = noise(x * 0.8, seed + 70)
		if (n > 0.55) ctx.fillRect(x, -0.15 - n * 0.6, 0.35, n * 0.6)
	}
	ctx.fillStyle = color(ROCK)
	for (const x of [-end + 3, -flat - 6, flat + 5, end - 4]) {
		ctx.beginPath()
		ctx.ellipse(x, BANK - 0.5, 1.3, 0.8, 0, 0, Math.PI * 2)
		ctx.fill()
	}
	ctx.strokeStyle = color(GRASS, 1.3)
	ctx.lineWidth = 0.25
	for (const s of [-1, 1]) {
		for (let i = 0; i < 7; i++) {
			const x = s * (end - 1.5 - i * 1.1)
			ctx.beginPath()
			ctx.moveTo(x, BANK)
			ctx.lineTo(x + s * 0.4, BANK - 1.8 - noise(i, seed + 71) * 2)
			ctx.stroke()
		}
	}
}

// warm lights somewhere up a profile, x from the pad, a height above its foot
function lights(w: number, top: (x: number) => number, seed: number, rarity: number): Light[] {
	const at: Light[] = []
	for (let i = 0; i < 120; i++) {
		if (noise(i * 1.3, seed + 1) < rarity) continue
		const x = (noise(i * 3.7, seed) - 0.5) * w * 3
		const high = top(x)
		at.push({ x: x, y: high - 4 - noise(i * 2.1, seed + 2) * Math.max(0, high - 8), rate: 0.5 + noise(i, seed + 3), phase: i })
	}
	return at
}

const flicker = (l: Light, t: number) => 0.7 + 0.3 * Math.sin(t * l.rate + l.phase)

function color(c: Rgb, k = 1) {
	return `rgb(${Math.round(Math.min(1, c[0] * k) * 255)}, ${Math.round(Math.min(1, c[1] * k) * 255)}, ${Math.round(Math.min(1, c[2] * k) * 255)})`
}
