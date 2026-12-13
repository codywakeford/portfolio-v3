// What the world looks like from a camera, back to front: the sky and the lake, the far ridge,
// clouds on the horizon, what flies far off while a rocket flies, clouds up the sky, the best line,
// the far shore and the spit, the launch site, the flight, and while it flies, the clouds in front of
// it and warnings of what's coming. The site and the flight are reflected in the lake.
import { Sky } from './sky'
import { Land } from './land'
import { Clouds } from './clouds'
import { Craft } from './craft'
import { Distance } from './distance'
import { Site } from './site'
import { waterline } from './lake'
import { pad } from '../art'
import type { Level } from '../levels'
import type { Camera } from '../camera'
import type { Picture } from '../picture'
import type { Play } from '../play'

export function Scene(opts: { level: Level, play: Play }) {
	const sky = Sky({ level: opts.level })
	const land = Land({ level: opts.level })
	const clouds = Clouds({ seed: opts.level.seed })
	const site = Site({ play: opts.play })
	const craft = Craft()
	const distance = Distance({ level: opts.level })
	return {
		sky: sky,
		land: land,
		draw(p: Picture, cam: Camera, t: number) {
			sky.draw(p, cam, t)
			land.back(p, cam, t)
			clouds.banks(p, cam)
			const flight = opts.play.flight()
			if (flight) distance.draw(p, cam, t)
			clouds.sky(p, cam, false)
			craft.best(p, cam, opts.play.best(), pad(opts.play.pad()).deck)
			land.front(p, cam, t)
			p.mirror(waterline(cam))
			site.draw(p, cam, t)
			if (flight) craft.draw(p, cam, flight, t)
			p.mirror(null)
			// clouds in front only while something's flying: over the page they'd cover the words
			if (flight) clouds.sky(p, cam, true)
			if (flight) craft.warnings(p, cam, flight, t)
		},
	}
}

export type Scene = ReturnType<typeof Scene>
