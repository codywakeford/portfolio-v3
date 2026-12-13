// The flight over the land: the best-height line, coins, the rocket turned to its heading (baked a
// sprite per step of heading that moves its nose one art pixel: finer can't show, and it stays
// pixel art), and every dot it throws off.
import { drawRocket, height } from '../art'
import { coin, fuel } from '../art/pickups'
import type { Camera } from '../camera'
import type { Picture } from '../picture'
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
			const y = cam.y(best + deck)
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

			if (!view.gone) {
				const tall = height(view.build)
				const r = Math.hypot(tall / 2, view.build.diameter * 2.5) + 2
				const turns = Math.max(72, Math.round(Math.PI * tall * m / p.pixel()))
				const turn = ((Math.round(view.angle / (Math.PI * 2) * turns) % turns) + turns) % turns
				const a = turn / turns * Math.PI * 2
				// the rocket's middle: it turns about that
				const mx = view.x
				const my = view.y
				p.sprite(`flying:${JSON.stringify(view.build)}:${m}:${turn}/${turns}`, { w: r * 2 * m, h: r * 2 * m, x: r * m, y: r * m }, ctx => {
					ctx.scale(m, m)
					ctx.rotate(a)
					ctx.translate(0, tall / 2)
					drawRocket(ctx, view.build, 0, 0)
				}, cam.x(mx), cam.y(my))
			}

			for (const d of view.dots) p.dot(cam.x(d.x), cam.y(d.y), d.size, d.color, d.alpha)
		},
	}
}

export type Craft = ReturnType<typeof Craft>
