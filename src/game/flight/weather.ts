// What the sky itself does to a flight, by the band it's in (levels/earth). A storm: lightning, each bolt
// warned of by the air crackling down the line it'll take, then there and gone. A jet stream: a wind
// that carries the rocket to one side, then the other. A shower: meteors by the dozen, far behind, with
// the odd one near (those are the patterns'). All of it in the squeezed sky.
import type { Weather as Kind } from '../../world/levels'
import { Random } from '../../world/random'

const STORM = { warn: 1.15, live: 0.22, gap: [2.2, 3.8], wide: 3, near: 20 } as const   // s of warning, s it can hit, s between bolts, m either side of its line that's struck, m off the rocket's line it aims
const JET = { push: 15, turn: 9 }    // drawn m/s it carries, and s between its changes of mind
const EASE = 0.6                     // 1/s weather comes and goes

export type Bolt = { x: number, charge: number, live: boolean, seed: number }

export function Weather(opts: { seed: number }) {
	const random = Random(opts.seed * 7 + 11)
	const strength: Record<Kind, number> = { storm: 0, jet: 0, shower: 0 }
	let bolt: { x: number, t: number, seed: number, spent: boolean } | null = null
	let wait = 1.5
	let blowing = 0

	return {
		// kind: what this band has, if anything; rocket: its middle and velocity, as drawn. What it does to
		// the rocket: m/s carried sideways, whether a bolt has just struck home, and whether one's just gone off
		step(dt: number, kind: Kind | null, rocket: { x: number, y: number, vx: number, girth: number }): { push: number, struck: boolean, clap: boolean } {
			for (const k of ['storm', 'jet', 'shower'] as const) strength[k] += ((k === kind ? 1 : 0) - strength[k]) * Math.min(1, EASE * dt)
			blowing += dt
			const push = strength.jet * JET.push * Math.sin(blowing / JET.turn * Math.PI + 0.6)
			if (!bolt) {
				if (kind !== 'storm') return { push: push, struck: false, clap: false }
				wait -= dt
				if (wait <= 0) bolt = { x: rocket.x + rocket.vx * STORM.warn + random.range(-STORM.near, STORM.near), t: 0, seed: Math.floor(random.next() * 1e6), spent: false }
				return { push: push, struck: false, clap: false }
			}
			const was = bolt.t
			bolt.t += dt
			const clap = was < STORM.warn && bolt.t >= STORM.warn
			const live = bolt.t >= STORM.warn && bolt.t < STORM.warn + STORM.live
			const struck = live && !bolt.spent && Math.abs(rocket.x - bolt.x) < STORM.wide + rocket.girth
			if (struck) bolt.spent = true
			if (bolt.t >= STORM.warn + STORM.live) {
				bolt = null
				wait = random.range(STORM.gap[0], STORM.gap[1])
			}
			return { push: push, struck: struck, clap: clap }
		},
		// for the scene: the bolt gathering or going off, how hard the jet blows and which way, the shower
		view(): { bolts: Bolt[], wind: number, shower: number, storm: number } {
			return {
				bolts: bolt ? [{ x: bolt.x, charge: Math.min(1, bolt.t / STORM.warn), live: bolt.t >= STORM.warn, seed: bolt.seed }] : [],
				wind: strength.jet * Math.sin(blowing / JET.turn * Math.PI + 0.6),
				shower: strength.shower,
				storm: strength.storm,
			}
		},
	}
}

export type Weather = ReturnType<typeof Weather>
