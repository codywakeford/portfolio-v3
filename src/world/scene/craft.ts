// The flight over the land: the best-height line, coins, what flies in the way (and, for what's still
// off screen, a blinking mark at the edge it'll come in from), the rocket turned to its heading (baked
// a sprite per step of heading that moves its nose one art pixel: finer can't show, and it stays
// pixel art), and every dot it throws off.
import { drawRocket, height, reach, type Build } from '../art'
import { coin, fuel } from '../art/pickups'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'
import { puffed } from './clouds'
import { FLIERS as ART } from '../art/hazards'
import { FLIERS, LARGER } from '../levels/fliers'
import type { FlightView } from '../play'

const COIN = 1.1        // coins at this share of their catalogue size
const CAN = 1.3
const SPIN = 2.094      // s: the coin art's turn
const FRAMES = 8
const BEST = [0.42, 0.66, 1] as [number, number, number]
const EDGE = 14         // px in from the screen's edge a warning sits

export function Craft() {
	return {
		// the record as a dotted line across the sky, wherever it is on screen
		best(p: Picture, cam: Camera, best: number, deck: number) {
			if (best <= 0) return
			const y = cam.y(best + deck)
			if (y < 0 || y > cam.view.h) return
			for (let x = 0; x < cam.view.w; x += 10) p.dot(x, y, 1, BEST, 0.5)
		},
		// over everything, and never in the water
		warnings(p: Picture, cam: Camera, view: FlightView, t: number) {
			warn(p, cam, view, t)
		},
		draw(p: Picture, cam: Camera, view: FlightView, t: number) {
			const m = cam.ppm
			for (const c of view.pickups) {
				if (c.kind === 'fuel') {
					const k = CAN * m
					p.sprite(`can:${m}`, { w: 6 * k, h: 8 * k, x: 3 * k, y: 6.5 * k }, ctx => {
						ctx.scale(k, k)
						fuel(ctx)
					}, cam.x(c.x), cam.y(c.y - 2.5 * CAN))
					continue
				}
				const k = COIN * m
				const frame = ((Math.floor((t - c.phase) * FRAMES / SPIN) % FRAMES) + FRAMES) % FRAMES
				p.sprite(`coin:${frame}:${m}`, { w: 8 * k, h: 8 * k, x: 4 * k, y: 6 * k }, ctx => {
					ctx.scale(k, k)
					coin(ctx, frame / FRAMES * SPIN)
				}, cam.x(c.x), cam.y(c.y - 1.8 * COIN))
			}

			for (const f of view.fliers) flier(p, cam, f)

			for (const d of view.drops) turned(p, cam, d.build, d.x, d.y, d.angle)
			if (!view.gone && !view.blink) turned(p, cam, view.build, view.x, view.y, view.angle)

			for (const d of view.dots) p.dot(cam.x(d.x), cam.y(d.y), d.size, d.color, d.alpha)
			// the billows over the rocket's foot
			for (const b of view.puffs) {
				const r = b.r * m
				p.sprite(`puff:${b.r}:${b.thick}:${b.hot}:${m}`, { w: r * 2 + 4, h: r * 2 + 4, x: r + 2, y: r + 2 }, ctx => puff(ctx, r, b.thick, b.hot), cam.x(b.x), cam.y(b.y))
			}
		},
	}
}

export type Craft = ReturnType<typeof Craft>

// a build turned about its middle at (x, y), baked a sprite per step of heading that moves its nose
// one art pixel
function turned(p: Picture, cam: Camera, build: Build, x: number, y: number, angle: number) {
	const m = cam.ppm
	const tall = height(build)
	const r = Math.hypot(tall / 2, reach(build)) + 2
	const turns = Math.max(72, Math.round(Math.PI * tall * m / p.pixel()))
	const turn = ((Math.round(angle / (Math.PI * 2) * turns) % turns) + turns) % turns
	const a = turn / turns * Math.PI * 2
	p.sprite(`flying:${JSON.stringify(build)}:${m}:${turn}/${turns}`, { w: r * 2 * m, h: r * 2 * m, x: r * m, y: r * m }, ctx => {
		ctx.scale(m, m)
		ctx.rotate(a)
		ctx.translate(0, tall / 2)
		drawRocket(ctx, build, 0, 0)
	}, cam.x(x), cam.y(y))
}

// a flier, facing its way, at its frame
function flier(p: Picture, cam: Camera, f: FlightView['fliers'][number]) {
	const m = cam.ppm * LARGER
	const k = FLIERS[f.id]
	// room round its box for wings, lights and a kite's line
	const w = (k.size.w + 4 + (f.id === 'kite' ? 18 : 0)) * m
	const h = (k.size.h + 4 + (f.id === 'kite' ? 50 : 0)) * m
	p.sprite(`flier:${f.id}:${f.frame}:${f.dir}:${m}`, { w: w, h: h, x: w / 2, y: h / 2 }, ctx => {
		ctx.scale(m * f.dir, m)
		ART[f.id](ctx, f.frame)
	}, cam.x(f.x), cam.y(f.y))
}

// what's off screen and on its way: a mark at the edge it'll come in from, in its light's colour,
// blinking quicker the faster its kind flies, from as far as the rocket's radar reaches. Above the
// rocket only: what's below is behind it
function warn(p: Picture, cam: Camera, view: FlightView, t: number) {
	const { w, h } = cam.view
	for (const f of view.fliers) {
		if (f.struck || f.y < view.y) continue
		const x = cam.x(f.x)
		const y = cam.y(f.y)
		if (x > 0 && x < w && y > 0 && y < h) continue
		if (x < -w * view.radar || x > w * (1 + view.radar) || y < -h * view.radar) continue
		const k = FLIERS[f.id]
		if (Math.sin(t * (4 + k.speed[1] / 12)) < 0) continue
		const ex = Math.min(w - EDGE, Math.max(EDGE, x))
		const ey = Math.min(h - EDGE, Math.max(EDGE, y))
		// a chevron pointing at it
		const a = Math.atan2(y - ey, x - ex)
		const s = p.pixel()
		for (const [u, v] of [[0, 0], [-1, -1], [-2, -2], [-1, 1], [-2, 2]]) {
			p.dot(ex + (u * Math.cos(a) - v * Math.sin(a)) * s * 2, ey + (u * Math.sin(a) + v * Math.cos(a)) * s * 2, 2, k.light, 0.9)
		}
	}
}

const SMOKE_LIT: Rgb = [0.86, 0.88, 0.95]
const SMOKE_MID: Rgb = [0.56, 0.59, 0.7]
const SMOKE_SHADE: Rgb = [0.3, 0.32, 0.42]
const SMOKE_HOT: Rgb = [1, 0.62, 0.28]

// a puff of smoke, r pixels round, layered like the clouds; while the flame's on it its underside
// glows. Thinner puffs are drawn fainter, which the bake turns into a dither
function puff(ctx: CanvasRenderingContext2D, r: number, thick: number, hot: boolean) {
	ctx.globalAlpha = thick / 4
	puffed(ctx, [{ x: 0, y: 0, r: r }], hot ? SMOKE_HOT : SMOKE_SHADE, SMOKE_MID, SMOKE_LIT)
}
