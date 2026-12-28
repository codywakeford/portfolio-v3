// What the world needs from a game being played over it: the rocket and the pad it stands on, what's
// hovered or chosen among them, the flight
// to draw when there is one, where the camera should look, the best height, and a tick before each
// frame. In world metres: x from the pad, y up from the ground.
import type { Build } from './art'
import type { Rgb } from './picture'
import type { FlierId } from './levels/fliers'

export type Dot = { x: number, y: number, size: number, color: Rgb, alpha: number }
// a puff of smoke or fire: r in whole metres, thick from 4 (solid) to 1 (nearly gone); heat from 3
// (white-hot) down to 0 (cold smoke), its smoke's colour, and the fire that lights its underside
export type Puff = { x: number, y: number, r: number, thick: number, heat: number, smoke: Rgb, fire: Rgb }
// a lit nozzle's flame: where it leaves (x, y), pointing back along angle; how wide its nozzle is and
// how long its flame, in metres; its colours, shock diamonds and how hard it's burning, 0 to 1
export type Flame = { x: number, y: number, angle: number, d: number, long: number, wide: number, core: Rgb, color: Rgb, diamonds: number, power: number }
// light thrown on everything round it: a flame's, a blast's. r in metres
export type Flash = { x: number, y: number, r: number, color: Rgb, alpha: number }

// a spent stage or booster falling away: drawn turned about its middle
export type Drop = { build: Build, x: number, y: number, angle: number }

export type FlightView = {
	build: Build
	x: number          // the rocket's middle, which it turns about
	y: number
	angle: number      // rad from straight up, clockwise
	roll: number       // rad round its own axis: a dash rolls it once round
	gimbal: number     // rad: the nozzle off its axis
	soot: number       // 0 to 1: how blackened its foot is
	surge: number      // the share more pace a trick has just given it: the air streaks by
	weather: { bolts: { x: number, charge: number, live: boolean, seed: number }[], wind: number, shower: number, storm: number }  // lightning gathering (charge to 1) or live; the jet stream, -1 to 1; how far a meteor shower or a storm has come in
	arrived: number | null   // s since it got to the Moon: the view's from there now
	gone: boolean      // in pieces: draw only the debris
	blink: boolean     // faint this frame: it blinks while nothing can hit it
	radar: number      // screens ahead what's coming is warned of
	fliers: { id: FlierId, x: number, y: number, dir: 1 | -1, frame: number, struck: boolean }[]
	pickups: { x: number, y: number, kind: 'coin' | 'fuel' | 'spanner', phase: number, key: string }[]  // phase: s its spin runs behind
	dots: Dot[]        // exhaust, smoke, sparks, debris
	puffs: Puff[]      // the launch's billows, a blast's fireball and its smoke
	flames: Flame[]    // each lit nozzle
	flashes: Flash[]   // light, added over the rest
	drops: Drop[]      // what it's shed, falling
}

export type Focus = { x: number, y: number, shake: number }

// m the screen shows from the rocket: up to its top, down to its foot, out to either side, so what's
// placed round a flight is there before it comes into view
export type Sight = { up: number, down: number, side: number }

// where a point on the screen is in the world, by the camera of the last frame drawn (CSS pixels from
// the window's top left)
export type Point = (sx: number, sy: number) => { x: number, y: number }

// how a piece of the rocket, or the pad, is marked on the pad: traced when hovered, or chosen
export type Mark = 'hover' | 'open' | null

export type Play = {
	rocket: () => Build
	pad: () => string                          // the pad's art
	ppm: () => number                          // pixels a metre: a tall rocket is drawn smaller
	mark: (socket: string) => Mark             // a piece's socket ('s0.tank', 'nose'…), or 'pad'
	flight: () => FlightView | null
	focus: () => Focus | null
	best: () => number
	tick: (dt: number, sight: Sight, point: Point) => void
}
