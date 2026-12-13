// A rocket as it's drawn: stages from the bottom up, each an engine under a tank at the stage's own
// width, a pair of boosters beside the first, fins on it, a nose on top. Laid out as pieces, each
// knowing the socket it fills and how to draw itself, so the pad, the flight and a falling stage all
// draw from the one list. An empty half of a stage is laid out at a stand-in size, and draws nothing.
import { C } from './palette'
import { band, light, rgb } from './paint'
import { part } from './rocket'
import type { Family, Slot } from './part'

export type Stage = { tank: string | null, engine: string | null, d: number }

export type Build = {
	stages: Stage[]           // the bottom one first
	boosters: string | null   // a pair, beside the first stage
	nose: string | null
	fins: string | null       // on the first stage
}

export type Piece = {
	socket: string     // 's0.tank', 's1.engine', 'nose', 'fins', 'boosters'
	slot: Slot
	id: string | null  // null: an empty half of a stage
	x: number          // m from the rocket's axis to the piece's
	y: number          // m from the rocket's foot to the piece's
	w: number
	h: number
	look: string       // what its pixels depend on: a sprite key
	draw: (ctx: CanvasRenderingContext2D, t: number) => void
}

// stand-in lengths for an empty half of a stage
const EMPTY = { tank: 6, engine: 2 }
const nothing = () => {}

export function layout(build: Build): Piece[] {
	const out: Piece[] = []
	let y = 0
	build.stages.forEach((stage, i) => {
		const d = stage.d
		const below = i > 0 ? build.stages[i - 1].d : 0
		const engine = stage.engine ? part(stage.engine) : null
		const eh = engine?.h ?? EMPTY.engine
		out.push({
			socket: `s${i}.engine`, slot: 'engine', id: stage.engine, x: 0, y: y, w: d, h: eh, look: `e:${stage.engine}:${d}:${below}`,
			draw: engine ? (ctx, t) => {
				// an upper stage's engine stands on a decoupler ring on the stage below
				if (below) band(ctx, 0, 0, below * 0.7, 0.5, C.dark)
				engine.draw(ctx, d, t)
			} : nothing,
		})
		y += eh
		const tank = stage.tank ? part(stage.tank) : null
		const th = tank?.h ?? EMPTY.tank
		out.push({ socket: `s${i}.tank`, slot: 'tank', id: stage.tank, x: 0, y: y, w: d, h: th, look: `t:${stage.tank}:${d}`, draw: tank ? (ctx, t) => tank.draw(ctx, d, t) : nothing })
		if (i === 0 && build.fins) {
			const fins = part(build.fins)
			out.push({ socket: 'fins', slot: 'fins', id: build.fins, x: 0, y: y, w: d * 2, h: fins.h, look: `f:${build.fins}:${d}`, draw: (ctx, t) => fins.draw(ctx, d, t) })
		}
		y += th
	})
	if (build.boosters && build.stages.length) {
		const b = part(build.boosters)
		const bd = b.d ?? 2
		const d0 = build.stages[0].d
		for (const side of [-1, 1]) {
			out.push({ socket: 'boosters', slot: 'booster', id: build.boosters, x: side * (d0 + bd) / 2, y: 0, w: bd, h: b.h, look: `b:${build.boosters}`, draw: (ctx, t) => b.draw(ctx, bd, t) })
		}
	}
	if (build.nose) {
		const nose = part(build.nose)
		const d = build.stages.at(-1)?.d ?? 5
		out.push({ socket: 'nose', slot: 'nose', id: build.nose, x: 0, y: y, w: d, h: nose.h, look: `n:${build.nose}:${d}`, draw: (ctx, t) => nose.draw(ctx, d, t) })
	}
	return out
}

// the length from the foot to the nose's tip
export function height(build: Build) {
	return Math.max(0, ...layout(build).filter(p => p.socket !== 'boosters').map(p => p.y + p.h))
}

// how far it reaches either side of its axis
export function reach(build: Build) {
	return Math.max(1, ...layout(build).map(p => Math.abs(p.x) + (p.slot === 'fins' ? p.w : p.w / 2)))
}

// what's left flying once the first `gone` stages have dropped, and the boosters if they have
export function remaining(build: Build, gone: number, strapped: boolean): Build {
	return { stages: build.stages.slice(gone), boosters: strapped && gone === 0 ? build.boosters : null, nose: build.nose, fins: gone === 0 ? build.fins : null }
}

// draws the build standing on y = 0; `burn` lights the bottom engine, 0 to 1
export function drawRocket(ctx: CanvasRenderingContext2D, build: Build, t: number, burn = 0) {
	const first = build.stages[0]
	if (burn > 0 && first?.engine) plume(ctx, part(first.engine).family, first.d, t, burn)
	const pieces = layout(build)
	// boosters behind the core
	pieces.sort((a, b) => Number(b.slot === 'booster') - Number(a.slot === 'booster'))
	for (const piece of pieces) {
		ctx.save()
		ctx.translate(piece.x, -piece.y)
		piece.draw(ctx, t)
		ctx.restore()
	}
}

// the exhaust, by how the engine burns: smoky solid, clean hydrogen, a blue ion wisp
export function plume(ctx: CanvasRenderingContext2D, family: Family, d: number, t: number, burn: number) {
	const flicker = 1 + 0.08 * Math.sin(t * 31) + 0.05 * Math.sin(t * 17)
	const long = (family === 'ion' ? 6 : family === 'hydrolox' ? 22 : 18) * burn * flicker
	const color = family === 'ion' ? C.ion : family === 'hydrolox' ? C.core : C.flame
	const g = ctx.createLinearGradient(0, 0, 0, long)
	g.addColorStop(0, rgb(C.core, 1.4))
	g.addColorStop(0.25, rgb(color, 1.1, 0.95))
	g.addColorStop(1, rgb(color, 0.6, 0))
	ctx.fillStyle = g
	ctx.beginPath()
	ctx.moveTo(-d * 0.3, 0)
	ctx.quadraticCurveTo(-d * 0.55, long * 0.4, 0, long)
	ctx.quadraticCurveTo(d * 0.55, long * 0.4, d * 0.3, 0)
	ctx.fill()
	light(ctx, 0, d * 0.3, d * (family === 'ion' ? 0.5 : 0.9), color, 0.6 * burn)
}

// a build to show off in the catalogue: every stage at one width
export function stack(d: number, stages: [string, string][], nose: string, fins: string | null, boosters: string | null = null): Build {
	return { stages: stages.map(([engine, tank]) => ({ engine: engine, tank: tank, d: d })), boosters: boosters, nose: nose, fins: fins }
}

export const STARTER: Build = stack(8, [['kerosene-bell', 'kerosene'], ['hydrolox-bell', 'hydrolox']], 'ogive', 'fins')
