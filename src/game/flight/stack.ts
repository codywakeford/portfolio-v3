// How a ship's stack burns: the first stage and the boosters together from the pad, the boosters
// dropping when they're dry, each stage dropping when it runs dry and the next lighting at once.
// What's left in the tanks is a value; a step is a value function. The flight, the prediction and
// the Δv all burn through this, so they can't disagree about staging.
import type { Burn } from '../figures'

const G = 9.81

// the stack as it stands: the stage burning, what's in it, and the boosters if they're still on
export type Tanks = { stage: number, fuel: number, boost: number, strapped: boolean }

// what a burn needs to know of the ship; manual: its stages wait to be dropped
export type Stack = { stages: Burn[], boosters: Burn | null, top: number, manual: boolean }

// when a stage drops: as soon as it's dry; now, dry or not; or not yet, though it's dry (staged by hand)
export type Staging = 'dry' | 'now' | 'hold'

// how a ship stages this step: one staged by hand waits for the word; the rest drop when dry
export const staging = (f: Stack, drop: boolean): Staging => f.manual ? (drop ? 'now' : 'hold') : 'dry'

// whether a stage drops, dry or not
const DROPS: Record<Staging, (dry: boolean) => boolean> = { dry: dry => dry, now: () => true, hold: () => false }

export function full(f: Stack): Tanks {
	return { stage: 0, fuel: f.stages[0]?.fuel ?? 0, boost: f.boosters?.fuel ?? 0, strapped: f.boosters !== null }
}

// kg still flying
export function mass(f: Stack, s: Tanks): number {
	let m = f.top
	for (let i = s.stage; i < f.stages.length; i++) m += f.stages[i].dry + (i === s.stage ? s.fuel : f.stages[i].fuel)
	if (s.strapped && f.boosters) m += f.boosters.dry + s.boost
	return m
}

// a stage with no engine to burn its fuel: its tank is dead weight, and it counts as empty
const dead = (b: Burn | undefined) => !b || b.thrust <= 0 || b.isp <= 0
const empty = (f: Stack, s: Tanks) => s.fuel <= 0 || dead(f.stages[s.stage])

// nothing left to burn anywhere
export const spent = (f: Stack, s: Tanks) => empty(f, s) && s.stage >= f.stages.length - 1 && !(s.strapped && s.boost > 0)

// the engine burning now
export const current = (f: Stack, s: Tanks): Burn | null => f.stages[s.stage] ?? null

export type Burned = {
	tanks: Tanks
	thrust: number     // N, before anything takes its share
	staged: boolean    // a stage dropped this step
	dropped: boolean   // the boosters did
}

// dt of burning at a throttle (only a stage that throttles follows it), staging as told
export function burn(f: Stack, s: Tanks, throttle: number, dt: number, when: Staging): Burned {
	const stage = f.stages[s.stage]
	let thrust = 0
	let fuel = s.fuel
	if (stage && !empty(f, s)) {
		const t = stage.thrust * (stage.throttle ? throttle : 1)
		thrust += t
		fuel = Math.max(0, fuel - t / (stage.isp * G) * dt)
	}
	let boost = s.boost
	let strapped = s.strapped
	if (strapped && f.boosters && boost > 0) {
		thrust += f.boosters.thrust
		boost = Math.max(0, boost - f.boosters.thrust / (f.boosters.isp * G) * dt)
	}
	let dropped = false
	if (strapped && boost <= 0) {
		strapped = false
		dropped = true
	}
	let next = s.stage
	let staged = false
	if (DROPS[when](fuel <= 0 || dead(stage)) && next < f.stages.length - 1) {
		next++
		fuel = f.stages[next].fuel
		staged = true
		// boosters ride on the first stage, so they go with it
		if (strapped) {
			strapped = false
			boost = 0
			dropped = true
		}
	}
	return { tanks: { stage: next, fuel: fuel, boost: boost, strapped: strapped }, thrust: thrust, staged: staged, dropped: dropped }
}

// m/s each stage gives with no air and no gravity, flat out: the ideal Δv, stage by stage
export function vacuum(f: Stack): number[] {
	const legs = f.stages.map(() => 0)
	let s = full(f)
	const dt = 0.02
	for (let i = 0; i < 2_000_000 && !spent(f, s); i++) {
		const m = mass(f, s)
		const b = burn(f, s, 1, dt, 'dry')
		// a stage with fuel and no engine never empties: it gives nothing more
		if (b.thrust === 0 && !b.staged && !b.dropped) break
		legs[s.stage] += b.thrust / m * dt
		s = b.tanks
	}
	return legs
}
