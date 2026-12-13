// What the world needs from a game being played over it: the rocket and the pad it stands on, what's
// hovered or chosen among them, the flight
// to draw when there is one, where the camera should look, the best height, and a tick before each
// frame. In world metres: x from the pad, y up from the ground.
import type { Build, Slot } from './art'
import type { Rgb } from './picture'

export type Dot = { x: number, y: number, size: number, color: Rgb, alpha: number }
// a puff of launch smoke: r in whole metres, thick from 4 (solid) to 1 (nearly gone), hot while
// the flame still lights it
export type Puff = { x: number, y: number, r: number, thick: number, hot: boolean }

export type FlightView = {
	build: Build
	x: number          // the rocket's middle, which it turns about
	y: number
	angle: number      // rad from straight up, clockwise
	gimbal: number     // rad: the nozzle off its axis
	gone: boolean      // in pieces: draw only the debris
	pickups: { x: number, y: number, kind: 'coin' | 'fuel', phase: number }[]  // phase: s its spin runs behind
	dots: Dot[]        // exhaust, smoke, sparks, debris
	puffs: Puff[]      // the launch's billows
}

export type Focus = { x: number, y: number, shake: number }

// how a part of the rocket, or the pad, is marked on the pad: traced when hovered, or chosen
export type Mark = 'hover' | 'open' | null

export type Play = {
	rocket: () => Build
	pad: () => string                          // the pad's art
	mark: (piece: Slot | 'pad') => Mark
	flight: () => FlightView | null
	focus: () => Focus | null
	best: () => number
	tick: (dt: number) => void
}
