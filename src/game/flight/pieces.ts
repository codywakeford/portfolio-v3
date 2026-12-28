// What the rocket's pieces are doing, worked out from where it is: which nozzles are burning, and what
// let go when a stage or the boosters dropped. Values in, values out; the run draws and drops them.
import type { Body } from './physics'
import type { Nozzle } from './plume'
import { current } from './stack'
import { height, type Build, type Piece } from '../../world/art'
import type { Figures } from '../figures'

// the rocket as built: its art, its figures, where the boosters sit, its widest half, and its length
// with each stage still on
export type Frame = { build: Build, figures: Figures, booster: Piece | null, girth: number, lengths: number[] }

// where it is, as drawn: its foot and middle, along its axis (a) and across it to the right (r), and
// its velocity
export type Pose = { foot: { x: number, y: number }, middle: { x: number, y: number }, axes: { ax: number, ay: number, rx: number, ry: number }, v: { x: number, y: number } }

// something let go, to fall: where, which way up, how fast, and which side it came off
export type Let = { build: Build, x: number, y: number, angle: number, vx: number, vy: number, side: number }

export const pieces = {
	// what's burning: the stage's engine, the boosters' while they're on and have fuel, and a dash's
	// gas, puffed from the side it pushes away from (puff: -1 or 1, null for none)
	nozzles(frame: Frame, body: Body, pose: Pose, puff: number | null): Nozzle[] {
		const f = frame.figures
		const out: Nozzle[] = []
		const { foot: at, axes: { rx, ry }, v } = pose
		const base = { angle: body.angle + body.gimbal, vx: v.x, vy: v.y }
		const stage = current(f, body.tanks)
		const d = frame.build.stages[body.tanks.stage]?.d ?? 0
		if (stage && body.tanks.fuel > 0) out.push({ ...at, ...base, d: d, engines: Math.max(stage.bells, Math.min(3, stage.engines)), thrust: stage.thrust, power: stage.throttle ? body.throttle : 1, exhaust: stage.exhaust })
		if (puff) out.push({ x: pose.middle.x - rx * puff * frame.girth, y: pose.middle.y - ry * puff * frame.girth, vx: v.x, vy: v.y, angle: body.angle + puff * Math.PI / 2, d: 1, engines: 1, thrust: 0, power: 1, exhaust: 'gas' })
		const booster = frame.booster
		if (booster && f.boosters && body.tanks.strapped && body.tanks.boost > 0) {
			for (const side of [-1, 1]) out.push({ x: at.x + rx * side * Math.abs(booster.x), y: at.y + ry * side * Math.abs(booster.x), ...base, angle: body.angle, d: booster.w, engines: 1, thrust: f.boosters.thrust / 2, power: 1, exhaust: f.boosters.exhaust })
		}
		return out
	},

	// what let go in a step, as it was the step before: the bottom stage (boosters and fins with it),
	// or the boosters alone
	shed(frame: Frame, b: Body, pose: Pose, stage: boolean): Let[] {
		const { foot: at, axes: { ax, ay, rx, ry }, v } = pose
		const build = frame.build
		if (stage) {
			const i = b.tanks.stage
			const piece: Build = { stages: [build.stages[i]], boosters: b.tanks.strapped ? build.boosters : null, nose: null, fins: i === 0 ? build.fins : null }
			const half = (frame.lengths[i] - (frame.lengths[i + 1] ?? 0)) / 2
			return [{ build: piece, x: at.x + ax * half, y: at.y + ay * half, angle: b.angle, vx: v.x, vy: v.y, side: 0 }]
		}
		const booster = frame.booster
		if (!booster || !build.boosters) return []
		const one: Build = { stages: [{ tank: build.boosters, engine: null, d: booster.w }], boosters: null, nose: null, fins: null }
		const half = height(one) / 2
		return [-1, 1].map(side => {
			const off = side * Math.abs(booster.x)
			return { build: one, x: at.x + rx * off + ax * half, y: at.y + ry * off + ay * half, angle: b.angle, vx: v.x, vy: v.y, side: side }
		})
	},
}
