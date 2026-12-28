// A rocket as it's drawn: stages from the bottom up, each an engine under a tank at the stage's own
// width, a pair of boosters beside the first, fins on it, a nose on top. Laid out as pieces, each
// knowing the socket it fills and how to draw itself, so the pad, the flight and a falling stage all
// draw from the one list. An empty half of a stage is laid out at a stand-in size, and draws nothing.
import { C } from './palette'
import { band, light, line, rgb, shade, solid } from './paint'
import { GEAR } from './gear'
import { part } from './rocket'
import type { Family, Slot } from './part'
import type { Rgb } from '../levels'

// d: its diameter at the foot; top: at its top, if it tapers
export type Stage = { tank: string | null, engine: string | null, d: number }

export type Build = {
	stages: Stage[]           // the bottom one first
	boosters: string | null   // a pair, beside the first stage
	nose: string | null
	fins: string | null       // on the first stage
	gear?: string[]           // what's bolted on (gear.ts)
}

export type Piece = {
	socket: string     // 's0.tank', 's1.engine', 'nose', 'fins', 'boosters'
	slot: Slot | 'gear'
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
		const under = i > 0 ? build.stages[i - 1] : null
		const below = under ? topOf(under) : 0
		const engine = stage.engine ? part(stage.engine) : null
		const eh = engine?.h ?? EMPTY.engine
		out.push({
			socket: `s${i}.engine`, slot: 'engine', id: stage.engine, x: 0, y: y, w: d, h: eh, look: `e:${stage.engine}:${d}:${below}`,
			draw: engine ? (ctx, t) => {
				// an upper stage's engine stands on a decoupler ring on the stage below
				if (below) band(ctx, 0, 0, below * 0.7, 0.5, C.dark)
				engine.draw(ctx, d, t, C.hull)
			} : nothing,
		})
		// the skirt between two stages is the lower one's: it hides the engine over it until they part
		if (under?.tank && engine) {
			const skin = skinOf(under)
			out.push({
				socket: `s${i - 1}.skirt`, slot: 'tank', id: under.tank, x: 0, y: y, w: Math.max(below, d), h: eh, look: `k:${under.tank}:${below}:${d}:${eh}`,
				draw: ctx => skirt(ctx, below, d, eh, skin),
			})
		}
		y += eh
		const tank = stage.tank ? part(stage.tank) : null
		const th = tank?.h ?? EMPTY.tank
		out.push({ socket: `s${i}.tank`, slot: 'tank', id: stage.tank, x: 0, y: y, w: d, h: th, look: `t:${stage.tank}:${d}`, draw: tank ? (ctx, t) => tank.draw(ctx, d, t, C.hull) : nothing })
		if (i === 0 && build.fins) {
			const fins = part(build.fins)
			out.push({ socket: 'fins', slot: 'fins', id: build.fins, x: 0, y: y, w: d * 2, h: fins.h, look: `f:${build.fins}:${d}`, draw: (ctx, t) => fins.draw(ctx, d, t, C.hull) })
		}
		y += th
	})
	if (build.boosters && build.stages.length) {
		const b = part(build.boosters)
		const bd = b.d ?? 2
		const d0 = build.stages[0].d
		for (const side of [-1, 1]) {
			out.push({ socket: 'boosters', slot: 'booster', id: build.boosters, x: side * (d0 + bd) / 2, y: 0, w: bd, h: b.h, look: `b:${build.boosters}`, draw: (ctx, t) => b.draw(ctx, bd, t, C.hull) })
		}
	}
	if (build.nose) {
		const nose = part(build.nose)
		const last = build.stages.at(-1)
		const d = last ? topOf(last) : 5
		const skin = last ? skinOf(last) : C.hull
		out.push({ socket: 'nose', slot: 'nose', id: build.nose, x: 0, y: y, w: d * 1.3, h: nose.h, look: `n:${build.nose}:${d}:${skin}`, draw: (ctx, t) => nose.draw(ctx, d, t, skin) })
	}
	// what's bolted on, over the stage it's on: at the top one's tank, or the bottom one's foot
	for (const id of build.gear ?? []) {
		const gear = GEAR[id]
		const stage = gear.at === 'top' ? build.stages.at(-1) : build.stages[0]
		const on = out.find(p => p.socket === (gear.at === 'top' ? `s${build.stages.length - 1}.tank` : 's0.engine'))
		if (!stage?.tank || !on) continue
		const d = gear.at === 'top' ? (stage.d + topOf(stage)) / 2 : stage.d
		out.push({ socket: `gear.${id}`, slot: 'gear', id: id, x: 0, y: on.y, w: d + gear.wide, h: on.h + gear.h, look: `g:${id}:${d}:${on.h}`, draw: ctx => gear.draw(ctx, d, on.h) })
	}
	return out
}

const topOf = (s: Stage) => (s.tank ? part(s.tank).top : undefined) ?? s.d
const skinOf = (s: Stage) => (s.tank ? part(s.tank).skin : undefined) ?? C.hull

// a ring of metal from one width to the next, slotted so the engine inside can light before it's gone
function skirt(ctx: CanvasRenderingContext2D, below: number, d: number, h: number, skin: Rgb) {
	solid(ctx, [[-below / 2, 0], [below / 2, 0], [d / 2, -h], [-d / 2, -h]], shade(skin, 0.86))
	for (let i = -2; i <= 2; i++) line(ctx, [[i * below * 0.17, -h * 0.25], [i * d * 0.17, -h * 0.75]], C.black, 0.6)
	band(ctx, 0, 0, below, 0.6, C.dark)
}

// the length from the foot to the nose's tip
export function height(build: Build) {
	return Math.max(0, ...layout(build).filter(p => p.slot !== 'booster' && p.slot !== 'gear').map(p => p.y + p.h))
}

// how far it reaches either side of its axis
export function reach(build: Build) {
	return Math.max(1, ...layout(build).map(p => Math.abs(p.x) + (p.slot === 'fins' ? p.w : p.w / 2)))
}

// what's left flying once the first `gone` stages have dropped, and the boosters if they have
export function remaining(build: Build, gone: number, strapped: boolean): Build {
	return { stages: build.stages.slice(gone), boosters: strapped && gone === 0 ? build.boosters : null, nose: build.nose, fins: gone === 0 ? build.fins : null, gear: (build.gear ?? []).filter(id => gone === 0 || GEAR[id].at === 'top') }
}

// draws the build standing on y = 0; `burn` lights the bottom engine, 0 to 1; `gimbal` swings that
// engine from its throat (rad); `soot`, 0 to 1, blackens the foot of the bottom tank; `roll` turns it
// round its own axis (rad, a dash's roll): what stands off the body goes round it, and what's behind is hidden
export function drawRocket(ctx: CanvasRenderingContext2D, build: Build, t: number, pose: { burn?: number, roll?: number, gimbal?: number, soot?: number } = {}) {
	const { burn = 0, roll = 0, gimbal = 0, soot = 0 } = pose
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
	for (const p of core) at(p, p.x, () => {
		if (p.slot === 'fins' && roll !== 0) return fins(ctx, p, t, roll)
		if (p.socket === 's0.engine' && gimbal !== 0) {
			ctx.translate(0, -p.h)
			ctx.rotate(gimbal)
			ctx.translate(0, p.h)
		}
		p.draw(ctx, t)
		if (p.socket === 's0.tank' && soot > 0) scorched(ctx, p.w, p.h * 0.34, soot)
	})
	for (const b of boosters.filter(b => b.near > NEAR)) at(b.piece, b.x, () => b.piece.draw(ctx, t))
}

// what the flame's blackened, thinning up the tank
function scorched(ctx: CanvasRenderingContext2D, w: number, h: number, k: number) {
	const g = ctx.createLinearGradient(0, 0, 0, -h)
	g.addColorStop(0, rgb([0.07, 0.06, 0.06], 1, 0.8 * k))
	g.addColorStop(1, rgb([0.07, 0.06, 0.06], 1, 0))
	ctx.fillStyle = g
	ctx.fillRect(-w / 2, -h, w, h)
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
	hydrolox: { long: 22, color: C.core, glow: 0.9 },
	nuclear: { long: 22, color: C.core, glow: 0.7 },
	fusion: { long: 26, color: [0.85, 0.45, 1], glow: 1 },
	antimatter: { long: 30, color: [0.55, 0.9, 1], glow: 1.2 },
}

// the exhaust, by how the engine burns: smoky solid, clean hydrogen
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

// a build to show off in the catalogue: every stage as wide as its tank's drawn
export function stack(stages: [engine: string, tank: string][], nose: string, fins: string | null, boosters: string | null = null, gear: string[] = []): Build {
	return { stages: stages.map(([engine, tank]) => ({ engine: engine, tank: tank, d: part(tank).d ?? 5 })), boosters: boosters, nose: nose, fins: fins, gear: gear }
}
