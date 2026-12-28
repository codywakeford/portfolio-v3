// Coming back, for a ship with flaps: the rules physics flies its return by, and where a touchdown
// counts. Going up its engine stops short of dry, keeping the fuel to land on; falling unpowered it
// lies flat on its flaps, the air slowing it hard and A/D gliding it sideways; lit again on the way
// down it swings upright, and touching down slowly and upright is a landing, not a crash.
import { SPIT } from '../../world/scene/lake'

export const LANDING = {
	reserve: 0.18,          // the share of the stage's fuel kept to land on
	gravity: 26,            // drawn m/s² it's pulled down at
	push: 90,               // drawn m/s² its engine gives, lit on the way down
	fall: 70,               // drawn m/s it falls at, flat on its first flaps
	glide: 0.8,             // × gravity it slides sideways on its flaps
	flip: 3,                // 1/s it swings flat on its flaps, or upright when lit
	soft: 9,                // m/s it can touch down at
	upright: 20 * Math.PI / 180,   // rad off upright it can touch down at
	pad: 20,                // m either side of the pad's middle that's the pad
	warp: { above: 1500, by: 8 },  // falling unlit above this, the fall plays this many times quicker
} as const

// where a touchdown was: the pad, the spit round it, or the lake
export type Ground = 'pad' | 'spit' | 'lake'
export const ground = (x: number): Ground => Math.abs(x) <= LANDING.pad ? 'pad' : Math.abs(x) <= SPIT.flat ? 'spit' : 'lake'

// the angle a falling ship works towards: flat on its flaps, the way it already leans; or upright while
// it burns
export const lie = (angle: number, burning: boolean) => burning ? 0 : (angle >= 0 ? 1 : -1) * Math.PI / 2
