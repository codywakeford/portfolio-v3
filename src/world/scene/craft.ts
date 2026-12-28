// The flight over the land: the best-height line, coins, what flies in the way (and, for what's still
// off screen, a blinking mark at the edge it'll come in from), the rocket turned to its heading (baked
// a sprite per step of heading that moves its nose one art pixel: finer can't show, and it stays
// pixel art), its flames, every dot and puff it throws off, and the light of what burns.
import { drawRocket, height, reach, type Build } from '../art'
import { coin, fuel } from '../art/pickups'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'
import { flame, puff } from './fire'
import { squeeze } from '../squeeze'
import { FLIERS as ART } from '../art/hazards'
import { FLIERS, LARGER } from '../levels/fliers'
import type { FlightView } from '../play'

const COIN = 1.1        // coins at this share of their catalogue size
const CAN = 1.3
const SPIN = 2.094      // s: the coin art's turn
const FRAMES = 8
const BEST = [0.42, 0.66, 1] as [number, number, number]

export function Craft() {
	return {
		// the record as a dotted line across the sky, wherever it is on screen
		best(p: Picture, cam: Camera, best: number, deck: number) {
			if (best <= 0) return
			const y = cam.y(squeeze.view(best + deck))
			if (y < 0 || y > cam.view.h) return
			for (let x = 0; x < cam.view.w; x += 10) p.dot(x, y, 1, BEST, 0.5)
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
			// the flames from under the nozzles, so the bells sit over them
			for (const f of view.flames) flame(p, cam, f, t)
			if (!view.gone && !view.blink) turned(p, cam, view.build, view.x, view.y, view.angle, view.roll)

			for (const d of view.dots) p.dot(cam.x(d.x), cam.y(d.y), d.size, d.color, d.alpha)
			// the billows over the rocket's foot, a blast's fire and smoke
			for (const b of view.puffs) {
				const r = b.r * m
				p.sprite(`puff:${b.r}:${b.thick}:${b.heat}:${b.smoke}:${b.fire}:${m}`, { w: r * 2 + 4, h: r * 2 + 4, x: r + 2, y: r + 2, kind: 'soft' }, ctx => puff(ctx, r, b), cam.x(b.x), cam.y(b.y))
			}
			for (const f of view.flashes) p.glow(cam.x(f.x), cam.y(f.y), f.r * m, f.color, f.alpha)
		},
	}
}

export type Craft = ReturnType<typeof Craft>

// a build turned about its middle at (x, y), baked a sprite per step of heading that moves its nose
// one art pixel, and per twelfth of a turn rolled about its axis (a dash)
const ROLLS = 12
function turned(p: Picture, cam: Camera, build: Build, x: number, y: number, angle: number, roll = 0) {
	const m = cam.ppm
	const tall = height(build)
	const r = Math.hypot(tall / 2, reach(build)) + 2
	const turns = Math.max(72, Math.round(Math.PI * tall * m / p.pixel()))
	const turn = ((Math.round(angle / (Math.PI * 2) * turns) % turns) + turns) % turns
	const a = turn / turns * Math.PI * 2
	const rolled = ((Math.round(roll / (Math.PI * 2) * ROLLS) % ROLLS) + ROLLS) % ROLLS
	p.sprite(`flying:${JSON.stringify(build)}:${m}:${turn}/${turns}:${rolled}`, { w: r * 2 * m, h: r * 2 * m, x: r * m, y: r * m }, ctx => {
		ctx.scale(m, m)
		ctx.rotate(a)
		ctx.translate(0, tall / 2)
		drawRocket(ctx, build, 0, 0, rolled / ROLLS * Math.PI * 2)
	}, cam.x(x), cam.y(y))
}

// a flier, facing its way, at its frame
function flier(p: Picture, cam: Camera, f: FlightView['fliers'][number]) {
	const m = cam.ppm * LARGER
	const k = FLIERS[f.id]
	// with the room round its box it's drawn in: wings, lights, a kite's line, a meteor's trail
	const w = (k.size.w + k.room.w) * m
	const h = (k.size.h + k.room.h) * m
	p.sprite(`flier:${f.id}:${f.frame}:${f.dir}:${m}`, { w: w, h: h, x: w / 2, y: h / 2 }, ctx => {
		ctx.scale(m * f.dir, m)
		ART[f.id](ctx, f.frame)
	}, cam.x(f.x), cam.y(f.y))
}
