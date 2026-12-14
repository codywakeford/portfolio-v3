// A rocket as it's drawn: stages from the bottom up, each an engine under a tank at the stage's own
// width, a pair of boosters beside the first, fins on it, a nose on top. Laid out as pieces, each
// knowing the socket it fills and how to draw itself, so the pad, the flight and a falling stage all
// draw from the one list. An empty half of a stage is laid out at a stand-in size, and draws nothing.
import { C } from './palette'
import { band, light, rgb } from './paint'
import { part } from './rocket'
import type { Family, Slot } from './part'
import type { Rgb } from '../levels'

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

// draws the build standing on y = 0; `burn` lights the bottom engine, 0 to 1; `roll` turns it round its
// own axis (rad, a dash's roll): what stands off the body goes round it, and what's behind is hidden
export function drawRocket(ctx: CanvasRenderingContext2D, build: Build, t: number, burn = 0, roll = 0) {
	const first = build.stages[0]
	if (burn > 0 && first?.engine) plume(ctx, part(first.engine).family, first.d, t, burn)
	const pieces = layout(build)
	const core = pieces.filter(p => p.slot !== 'booster')
	// a booster is round the body at a quarter turn either side, so rolled it swings across: behind the
	// core first, then the core, then those in front
	const boosters = pieces.filter(p => p.slot === 'booster').map(p => {
		const a = Math.sign(p.x) * Math.PI / 2 + roll
		return { piece: p, x: Math.abs(p.x) * Math.sin(a), near: Math.cos(a) }
	})
	const at = (p: Piece, x: number, draw: () => void) => {
		ctx.save()
		ctx.translate(x, -p.y)
		draw()
		ctx.restore()
	}
	const NEAR = 0.01   // in front of the core by more than this: at no roll they're beside it, behind it as drawn
	for (const b of boosters.filter(b => b.near <= NEAR)) at(b.piece, b.x, () => b.piece.draw(ctx, t))
	for (const p of core) at(p, p.x, () => p.slot === 'fins' && roll !== 0 ? fins(ctx, p, t, roll) : p.draw(ctx, t))
	for (const b of boosters.filter(b => b.near > NEAR)) at(b.piece, b.x, () => b.piece.draw(ctx, t))
}

// fins rolled: four round the body, each drawn as the right-hand fin squeezed by how much of it faces
// sideways (mirrored past the front), darker turned away, and one behind the body shows only past its
// edges. At no roll it's the fins as drawn: two at the sides, the front and back edge-on
const FINS = 4
function fins(ctx: CanvasRenderingContext2D, p: Piece, t: number, roll: number) {
	const body = p.w / 4   // the fins piece is twice the stage's width: the body's half-width is a quarter
	for (let i = 0; i < FINS; i++) {
		const a = i / FINS * Math.PI * 2 + roll
		const across = Math.sin(a)
		if (Math.abs(across) < 0.02) continue
		ctx.save()
		if (Math.cos(a) < 0) {
			ctx.beginPath()
			ctx.rect(-1e3, -1e3, 1e3 - body, 2e3)
			ctx.rect(body, -1e3, 1e3, 2e3)
			ctx.clip()
		}
		ctx.filter = `brightness(${(0.7 + 0.3 * Math.max(0, Math.cos(a))).toFixed(2)})`
		ctx.scale(across, 1)
		ctx.beginPath()
		ctx.rect(0, -1e3, 1e3, 2e3)
		ctx.clip()
		p.draw(ctx, t)
		ctx.restore()
	}
}

// the flame under a lit engine, by how it works: how long, its colour, how wide its glow
const PLUME: Record<Family, { long: number, color: Rgb, glow: number }> = {
	structure: { long: 18, color: C.flame, glow: 0.9 },
	solid: { long: 18, color: C.flame, glow: 0.9 },
	kerosene: { long: 18, color: C.flame, glow: 0.9 },
	air: { long: 18, color: C.flame, glow: 0.9 },
	hydrolox: { long: 22, color: C.core, glow: 0.9 },
	nuclear: { long: 22, color: C.core, glow: 0.7 },
	ion: { long: 6, color: C.ion, glow: 0.5 },
	fusion: { long: 26, color: [0.85, 0.45, 1], glow: 1 },
	antimatter: { long: 30, color: [0.55, 0.9, 1], glow: 1.2 },
}

// the exhaust, by how the engine burns: smoky solid, clean hydrogen, a blue ion wisp
export function plume(ctx: CanvasRenderingContext2D, family: Family, d: number, t: number, burn: number) {
	const flicker = 1 + 0.08 * Math.sin(t * 31) + 0.05 * Math.sin(t * 17)
	const look = PLUME[family]
	const long = look.long * burn * flicker
	const color = look.color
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
	light(ctx, 0, d * 0.3, d * look.glow, color, 0.6 * burn)
}

// a build to show off in the catalogue: every stage at one width
export function stack(d: number, stages: [string, string][], nose: string, fins: string | null, boosters: string | null = null): Build {
	return { stages: stages.map(([engine, tank]) => ({ engine: engine, tank: tank, d: d })), boosters: boosters, nose: nose, fins: fins }
}

export const STARTER: Build = stack(8, [['kerosene-bell', 'kerosene'], ['hydrolox-bell', 'hydrolox']], 'ogive', 'fins')
