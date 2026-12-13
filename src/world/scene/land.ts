// The land: far ridges with a few lit towns, the near hills flattening towards the pad, the ground,
// and the pad with the rocket on it. The ridges and ground are three window-wide sprites centred on
// the pad, baked when the window changes; scrolling and a flight drifting sideways only move them.
import { fractal, noise } from '../random'
import { BEACON, DECK, blink, drawBeacon, drawPad, drawRocket, height, type Build } from '../art'
import type { Level } from '../levels'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'

const FAR: Rgb = [0.07, 0.09, 0.14]
const NEAR: Rgb = [0.1, 0.11, 0.13]
const DIRT: Rgb = [0.07, 0.07, 0.08]
const WARM: Rgb = [1, 0.77, 0.47]
const RISE = 230  // CSS pixels the land reaches above the ground line

type Town = { x: number, y: number, rate: number, phase: number }

export function Land(opts: { level: Level, rocket: () => Build | null }) {
	const seed = opts.level.seed
	let towns: { key: string, at: Town[] } = { key: '', at: [] }

	return {
		draw(p: Picture, cam: Camera, t: number) {
			const { w, h } = cam.view
			const g = cam.ground
			if (g - RISE > h) return
			const ppm = cam.ppm
			const far = (x: number) => 50 + fractal(x / ppm * 0.3 / 900, seed, 4) * 150

			// x is from the pad, y up from the ground line
			const key = `land:${w}:${h}:${ppm}`
			const pad = cam.x(0)
			// three tiles a window wide, on the grain's grid so they meet without a seam; only
			// those on screen are drawn
			for (const i of [-1, 0, 1]) {
				const left = Math.floor((i * w - w / 2 - 8) / 6) * 6
				const right = left + w + 18
				if (pad + right < 0 || pad + left > w) continue
				p.sprite(`${key}:${i}`, { w: right - left, h: RISE + h, x: -left, y: RISE }, ctx => {
					ridge(ctx, left, right, far, FAR, [0.16, 0.22, 0.34])
					ridge(ctx, left, right, x => {
						const m = x / ppm
						const flat = Math.min(1, Math.max(0, (Math.abs(m) - 70) / 160))
						return (8 + fractal(m / 260, seed + 7, 4) * 60) * flat
					}, NEAR, [0.2, 0.21, 0.24])
					grain(ctx, left, right, h, seed)
				}, pad, g)
			}

			// a few warm lights along the far ridge, flickering
			if (towns.key !== key) towns = { key: key, at: place(w, far, seed) }
			for (const town of towns.at) {
				p.dot(pad + town.x, g - town.y, 1, WARM, 0.9 * (0.7 + 0.3 * Math.sin(t * town.rate + town.phase)))
			}

			// the pad and the rocket on it, drawn in metres
			p.sprite(`pad:${ppm}`, { w: 130 * ppm, h: 96 * ppm, x: 66 * ppm, y: 92 * ppm }, ctx => {
				ctx.scale(ppm, ppm)
				drawPad(ctx)
			}, cam.x(0), g)
			const on = blink(t)
			p.sprite(`beacon:${ppm}:${on}`, { w: 8 * ppm, h: 8 * ppm, x: 4 * ppm, y: 4 * ppm }, ctx => {
				ctx.scale(ppm, ppm)
				drawBeacon(ctx, on)
			}, cam.x(BEACON.x), g + BEACON.y * ppm)
			// the rocket as the player built it: its parts are its key, so a swap bakes it anew
			const rocket = opts.rocket()
			if (!rocket) return
			const tall = height(rocket)
			const wide = rocket.diameter * 5
			p.sprite(`rocket:${JSON.stringify(rocket)}:${ppm}`, { w: wide * ppm, h: (tall + 2) * ppm, x: wide / 2 * ppm, y: (tall + 1) * ppm }, ctx => {
				ctx.scale(ppm, ppm)
				drawRocket(ctx, rocket, 0, 0)
			}, cam.x(0), g - DECK * ppm)
		},
	}
}

export type Land = ReturnType<typeof Land>

// a ridgeline from left to right, height in pixels at each x, with a lit edge
function ridge(ctx: CanvasRenderingContext2D, left: number, right: number, height: (x: number) => number, fill: Rgb, edge: Rgb) {
	const points: [number, number][] = []
	for (let x = left; x <= right + 6; x += 6) points.push([x, -height(x)])
	ctx.fillStyle = color(fill)
	ctx.beginPath()
	ctx.moveTo(left, 2)
	for (const [x, y] of points) ctx.lineTo(x, y)
	ctx.lineTo(right + 6, 2)
	ctx.fill()
	ctx.strokeStyle = color(edge)
	ctx.lineWidth = 2
	ctx.beginPath()
	points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
	ctx.stroke()
}

// the ground: dark dirt with sparse lighter specks
function grain(ctx: CanvasRenderingContext2D, left: number, right: number, depth: number, seed: number) {
	ctx.fillStyle = color(DIRT)
	ctx.fillRect(left, 0, right - left, depth)
	const step = 6
	for (let y = 4; y < depth; y += step) {
		for (let x = left; x < right; x += step) {
			const n = noise(Math.round(x / step) * 0.71 + y * 0.13, seed + y)
			if (n > 0.7) {
				ctx.fillStyle = color(DIRT, 1.6 + n * 1.4)
				ctx.fillRect(x, y, step * 0.6, step * 0.5)
			}
		}
	}
}

// where the towns are: on the far ridge, x from the pad, a height above the ground line
function place(w: number, far: (x: number) => number, seed: number): Town[] {
	const at: Town[] = []
	for (let i = 0; i < 120; i++) {
		if (noise(i * 1.3, seed + 51) < 0.55) continue
		const x = (noise(i * 3.7, seed + 50) - 0.5) * w * 3
		const top = far(x)
		at.push({ x: x, y: top - 4 - noise(i * 2.1, seed + 52) * (top - 8), rate: 0.5 + noise(i, seed + 53), phase: i })
	}
	return at
}

function color(c: Rgb, k = 1) {
	return `rgb(${Math.round(Math.min(1, c[0] * k) * 255)}, ${Math.round(Math.min(1, c[1] * k) * 255)}, ${Math.round(Math.min(1, c[2] * k) * 255)})`
}
