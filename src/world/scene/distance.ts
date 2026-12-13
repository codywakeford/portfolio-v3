// What flies far off while a rocket climbs: the same things as in its way, from the same bands, but
// in two layers further back, smaller, dimmer and slower for the distance, crossing both ways and
// never in reach. They fill the sky between what matters, and their parallax says how fast it's
// climbing. Nothing is kept: where each is comes from its cell's hash and the time.
import { noise } from '../random'
import { FLIERS as ART } from '../art/hazards'
import { FLIERS, LARGER, type FlierId } from '../levels/fliers'
import { zone, type Level } from '../levels'
import type { Camera } from '../camera'
import type { Picture } from '../picture'

const LAYERS = [
	{ depth: 0.45, dim: 0.55, size: 0.7, seed: 31 },
	{ depth: 0.7, dim: 0.4, size: 0.85, seed: 57 },
]
const CELL = 25       // m of a layer's sky that may hold one thing
const CHANCE = 0.7    // that it does
const ROOM = 60       // m past the screen's sides things wrap round in
const NIGHT = 'rgba(4, 6, 14, 1)'

// what can be seen moving far off: things that cross; what rises or hangs would sit still there
const CROSSING = new Set(['glide', 'flit', 'cross', 'hover', 'circle'])

export function Distance(opts: { level: Level }) {
	return {
		draw(p: Picture, cam: Camera, t: number) {
			for (const layer of LAYERS) {
				const at = cam.depth(layer.depth)
				const m = at.ppm * LARGER * layer.size
				const left = (0 - at.centre) / at.ppm - ROOM
				const span = cam.view.w / at.ppm + ROOM * 2
				for (let i = Math.floor(at.bottom() / CELL); i <= Math.ceil(at.top() / CELL); i++) {
					const h = (k: number) => noise(i, layer.seed + k * 101)
					if (i < 1 || h(0) > CHANCE) continue
					const alt = (i + h(1)) * CELL
					// the band it would be in, seen from the rocket at the height it's level with
					const band = zone(opts.level, alt / layer.depth)
					const kinds = band.fliers.filter(f => CROSSING.has(FLIERS[f.id].motion))
					if (!kinds.length) continue
					const id = kinds[Math.floor(h(2) * kinds.length)].id
					const k = FLIERS[id]
					const dir = h(3) < 0.5 ? 1 : -1
					const speed = (k.speed[0] + (k.speed[1] - k.speed[0]) * h(4)) * (k.motion === 'cross' || k.motion === 'glide' || k.motion === 'flit' ? 1 : 0.5) * layer.depth
					const x = left + (((h(5) * span + dir * speed * t) % span) + span) % span
					const frame = Math.floor(t * k.fps + h(6) * 10) % k.frames
					sprite(p, at.x(x), at.y(alt), id, frame, dir, m, layer.dim)
				}
			}
		},
	}
}

function sprite(p: Picture, x: number, y: number, id: FlierId, frame: number, dir: number, m: number, dim: number) {
	const k = FLIERS[id]
	const w = (k.size.w + 4) * m
	const h = (k.size.h + 4) * m
	p.sprite(`far:${id}:${frame}:${dir}:${m}:${dim}`, { w: w, h: h, x: w / 2, y: h / 2 }, ctx => {
		ctx.save()
		ctx.scale(m * dir, m)
		ART[id](ctx, frame)
		ctx.restore()
		// the night between: darken what was drawn, and only that
		ctx.globalCompositeOperation = 'source-atop'
		ctx.globalAlpha = dim
		ctx.fillStyle = NIGHT
		ctx.fillRect(-w, -h, w * 2, h * 2)
	}, x, y)
}

export type Distance = ReturnType<typeof Distance>
