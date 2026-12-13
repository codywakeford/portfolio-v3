// What the world looks like from a camera: the sky, the best line, the land in front of it, then
// the flight when there is one.
import { Sky } from './sky'
import { Land } from './land'
import { Craft } from './craft'
import { DECK } from '../art'
import type { Level } from '../levels'
import type { Camera } from '../camera'
import type { Picture } from '../picture'
import type { Play } from '../play'

export function Scene(opts: { level: Level, play: Play }) {
	const sky = Sky({ level: opts.level })
	// the rocket stands on the pad only while it isn't flying
	const land = Land({ level: opts.level, rocket: () => opts.play.flight() ? null : opts.play.rocket() })
	const craft = Craft()
	return {
		sky: sky,
		land: land,
		draw(p: Picture, cam: Camera, t: number) {
			sky.draw(p, cam, t)
			craft.best(p, cam, opts.play.best(), DECK)
			land.draw(p, cam, t)
			const flight = opts.play.flight()
			if (flight) craft.draw(p, cam, flight, t)
		},
	}
}

export type Scene = ReturnType<typeof Scene>
