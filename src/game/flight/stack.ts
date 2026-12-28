// How a ship's stack burns: the first stage and the boosters together from the pad, the boosters
// dropping when they're dry, each stage dropping when it runs dry and the next lighting at once.
// What's left in the tanks is a value; a step is a value function.
import type { Burn } from '../figures'

const IDLE = 0.4  // of its flow an engine throttled right down still burns: going slowly is safer, not free

// the stack as it stands: the stage burning, what's in it, and the boosters if they're still on
export type Tanks = { stage: number, fuel: number, boost: number, strapped: boolean }

// what a burn needs to know of the ship
export type Stack = { stages: Burn[], boosters: Burn | null, top: number }

// when a stage drops: on its own once it's dry, or now, a moment before (a clean drop: run.ts)
export type Staging = 'dry' | 'now'

// whether a stage drops, dry or not
const DROPS: Record<Staging, (dry: boolean) => boolean> = { dry: dry => dry, now: () => true }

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
const dead = (b: Burn | undefined) => !b || b.burns <= 0
const empty = (f: Stack, s: Tanks) => s.fuel <= 0 || dead(f.stages[s.stage])

// nothing left to burn anywhere
export const spent = (f: Stack, s: Tanks) => empty(f, s) && s.stage >= f.stages.length - 1 && !(s.strapped && s.boost > 0)

// the engine burning now
export const current = (f: Stack, s: Tanks): Burn | null => f.stages[s.stage] ?? null

export type Burned = {
	tanks: Tanks
	lit: boolean       // something burned this step
	staged: boolean    // a stage dropped this step
	dropped: boolean   // the boosters did
}

// dt of burning at a throttle (only a stage that throttles follows it), staging as told
export function burn(f: Stack, s: Tanks, throttle: number, dt: number, when: Staging): Burned {
	const stage = f.stages[s.stage]
	let lit = false
	let fuel = s.fuel
	if (stage && !empty(f, s) && throttle > 0) {
		lit = true
		fuel = Math.max(0, fuel - stage.fuel / stage.burns * (stage.throttle ? IDLE + (1 - IDLE) * throttle : 1) * dt)
	}
	let boost = s.boost
	let strapped = s.strapped
	if (strapped && f.boosters && boost > 0) {
		lit = true
		boost = Math.max(0, boost - f.boosters.fuel / f.boosters.burns * dt)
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
	return { tanks: { stage: next, fuel: fuel, boost: boost, strapped: strapped }, lit: lit, staged: staged, dropped: dropped }
}
